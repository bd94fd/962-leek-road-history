/**
 * Converts Firecrawl scrape/extract payloads into reviewable JSON drafts
 * compatible with `#/$defs/TranscriptionRecord` in `src/data/archivalRecords.schema.json`,
 * and validates them through the shared ingestion governance gate.
 */
import crypto from 'node:crypto';
import {
  isDisallowedUrl,
  isExcludedHomonym,
  validateCandidateTranscription,
} from '../ingestion-gate.mjs';

const DOMAIN_REPOSITORY_MAP = [
  ['nationalarchives.gov.uk', 'TNA'],
  ['thegazette.co.uk', 'GAZETTE'],
  ['cwgc.org', 'CWGC'],
  ['archive.org', 'IA'],
  ['maps.nls.uk', 'NLS'],
  ['historicengland.org.uk', 'HE'],
  ['groundstability.com', 'MRA'],
  ['findmypast.co.uk', 'FMP'],
  ['staffordshirehistory.org.uk', 'SHC'],
  ['thepotteries.org', 'POTTERIES'],
  ['search.staffspasttrack.org.uk', 'PASTTRACK'],
  ['staffspasttrack.org.uk', 'PASTTRACK'],
  ['search-property-information.service.gov.uk', 'HMLR'],
];

export function inferRepositoryCode(url) {
  try {
    const hostname = new URL(url).hostname.toLowerCase();
    for (const [domain, code] of DOMAIN_REPOSITORY_MAP) {
      if (hostname === domain || hostname.endsWith(`.${domain}`)) {
        return code;
      }
    }
  } catch {
    // ignore malformed URL
  }
  return 'SHC';
}

function makeDraftId(canonicalUrl) {
  const hash = crypto.createHash('sha256').update(canonicalUrl).digest('hex').slice(0, 10);
  return `firecrawl_lead_${hash}`;
}

/**
 * Builds a schema-compatible `#/$defs/TranscriptionRecord` draft from a Firecrawl
 * scrape or extract result, and runs the ingestion governance gate to flag or
 * reject excluded homonyms (ST6 8PE / Norton Green / Ball Lane) and disallowed
 * domains (wikipedia.org / geni.com).
 *
 * @param {{
 *   canonicalUrl: string,
 *   mode: 'scrape' | 'extract',
 *   title?: string,
 *   markdown?: string,
 *   extracted?: unknown,
 *   fromCache?: boolean,
 * }} result
 * @param {{
 *   sourceIds?: string[],
 *   repositoryCode?: string,
 *   archiveReference?: string,
 * }} [options]
 */
export function buildFirecrawlDraft(result, options = {}) {
  const canonicalUrl = result.canonicalUrl;
  const title = String(result.title ?? '').trim() || canonicalUrl;
  const rawText =
    typeof result.markdown === 'string' && result.markdown.trim()
      ? result.markdown.trim()
      : result.extracted
        ? JSON.stringify(result.extracted)
        : '';

  const excerpt = rawText.slice(0, 2000);
  const repositoryCode = options.repositoryCode ?? inferRepositoryCode(canonicalUrl);
  const archiveReference =
    options.archiveReference ?? `Firecrawl ${result.mode}: ${title.slice(0, 120)}`;
  const sourceCitation = `Firecrawl ${result.mode} draft from ${canonicalUrl} (unconfirmed; requires human archival verification)`;
  const sourceIds =
    Array.isArray(options.sourceIds) && options.sourceIds.length > 0
      ? options.sourceIds
      : ['firecrawl_unverified_lead'];

  const draft = {
    id: makeDraftId(canonicalUrl),
    recordType: 'unconfirmed_lead',
    repositoryCode,
    archiveReference,
    transcriptionStatus: 'pending',
    evidenceConfidence: 'unconfirmed',
    sourceCitation,
    sourceUrl: canonicalUrl,
    sourceIds,
    transcriptionText: excerpt || 'No text extracted — inspect source URL manually.',
    notes:
      'Auto-generated Firecrawl research draft. Review verbatim against primary archive and confirm Bucknall / Hanley (ST1 6AT) provenance before adding to src/data/archivalRecords.json.',
  };

  const gateReasons = [];
  if (isDisallowedUrl(canonicalUrl)) {
    gateReasons.push(`disallowed_domain: ${canonicalUrl}`);
  }
  if (isExcludedHomonym(title) || isExcludedHomonym(rawText)) {
    gateReasons.push('excluded_homonym: matched Norton Green / Ball Lane / ST6 8PE');
  }

  const validation = validateCandidateTranscription(draft);
  const accepted = gateReasons.length === 0 && validation.valid;

  return {
    accepted,
    draft,
    gateReasons,
    schemaErrors: validation.errors,
    metadata: {
      mode: result.mode,
      fromCache: Boolean(result.fromCache),
      canonicalUrl,
    },
  };
}
