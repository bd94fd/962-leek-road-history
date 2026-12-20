/**
 * Converts Firecrawl scrape/extract payloads into reviewable JSON drafts
 * compatible with `#/$defs/TranscriptionRecord` in `src/data/archivalRecords.schema.json`,
 * and validates them through the shared ingestion governance gate.
 */
import crypto from 'node:crypto';
import { loadDefinedSourceIds } from '../../validate-records.mjs';
import {
  isDisallowedUrl,
  isExcludedBankruptcyReference,
  isExcludedHomonym,
  isExcludedTnaId,
  validateCandidateSecondaryLead,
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

const CORRIDOR_LOCALITIES = [
  '962 Leek Road',
  'Trent Terrace',
  'Milton',
  'Abbey Hulton',
  'Bucknall',
  'Birches Head',
  'Carmountside',
  'Foxley',
  'Caldon Canal',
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
  return 'WEB_SECONDARY';
}

function makeDraftId(canonicalUrl, prefix = 'firecrawl_lead') {
  const hash = crypto.createHash('sha256').update(canonicalUrl).digest('hex').slice(0, 10);
  return `${prefix}_${hash}`;
}

function formatStringList(items) {
  if (!Array.isArray(items)) return [];
  return items.map((item) => (typeof item === 'string' ? item.trim() : '')).filter(Boolean);
}

/**
 * Formats structured Firecrawl `extracted` payloads (`claims`, `dates`, `names`,
 * `localities`, `primaryCitations`) into readable labelled sections for
 * `transcriptionText`, returning empty string when no structured fields exist.
 */
export function formatStructuredExtraction(extracted) {
  if (!extracted || typeof extracted !== 'object' || Array.isArray(extracted)) {
    return '';
  }

  const sections = [];
  const claims = formatStringList(extracted.claims);
  const dates = formatStringList(extracted.dates);
  const names = formatStringList(extracted.names);
  const localities = formatStringList(extracted.localities);
  const primaryCitations = Array.isArray(extracted.primaryCitations)
    ? extracted.primaryCitations
        .map((c) => {
          if (typeof c === 'string') return c.trim();
          if (c && typeof c === 'object') {
            const repo = String(c.repository ?? '').trim();
            const ref = String(c.reference ?? '').trim();
            const notes = String(c.notes ?? '').trim();
            return [repo, ref, notes].filter(Boolean).join(' — ');
          }
          return '';
        })
        .filter(Boolean)
    : [];

  if (claims.length > 0) {
    sections.push(`Claims:\n- ${claims.join('\n- ')}`);
  }
  if (dates.length > 0) {
    sections.push(`Dates: ${dates.join('; ')}`);
  }
  if (names.length > 0) {
    sections.push(`Names: ${names.join('; ')}`);
  }
  if (localities.length > 0) {
    sections.push(`Localities: ${localities.join('; ')}`);
  }
  if (primaryCitations.length > 0) {
    sections.push(`Primary Citations:\n- ${primaryCitations.join('\n- ')}`);
  }

  return sections.join('\n\n');
}

/**
 * Builds a schema-compatible `#/$defs/TranscriptionRecord` draft from a Firecrawl
 * scrape or extract result, and runs the ingestion governance gate to flag or
 * reject excluded homonyms (ST6 8PE / Norton Green / Ball Lane / Lincolnshire),
 * excluded TNA IDs, disallowed domains, and unregistered `sourceIds`.
 */
export function buildFirecrawlDraft(result, options = {}) {
  const canonicalUrl = result.canonicalUrl;
  const title = String(result.title ?? '').trim() || canonicalUrl;
  const structuredText = formatStructuredExtraction(result.extracted);
  const fallbackMarkdown = typeof result.markdown === 'string' ? result.markdown.trim() : '';
  const fallbackExtracted =
    !structuredText && result.extracted && typeof result.extracted === 'object'
      ? JSON.stringify(result.extracted)
      : '';
  const rawText = structuredText || fallbackMarkdown || fallbackExtracted;

  const excerpt = rawText.slice(0, 2000);
  const repositoryCode = options.repositoryCode ?? inferRepositoryCode(canonicalUrl);
  const archiveReference =
    options.archiveReference ?? `Firecrawl ${result.mode}: ${title.slice(0, 120)}`;
  const sourceCitation = `Firecrawl ${result.mode} draft from ${canonicalUrl} (unconfirmed; requires human archival verification)`;
  const hasExplicitSourceIds = Array.isArray(options.sourceIds) && options.sourceIds.length > 0;
  const sourceIds = hasExplicitSourceIds ? options.sourceIds : ['unverified_firecrawl_draft'];
  const definedSourceIds = options.definedSourceIds ?? loadDefinedSourceIds();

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
      'Auto-generated Firecrawl research draft covering the 962 Leek Road / Trent Terrace, Bucknall, Hanley, Abbey Hulton, Caldon Canal, Milton, Birches Head, Carmountside, and Foxley corridor. Review verbatim against primary archive records before adding to src/data/archivalRecords.json.',
  };

  const gateReasons = [];
  const meta =
    result && typeof result.metadata === 'object' && result.metadata !== null
      ? result.metadata
      : null;
  if (meta) {
    if (meta.error !== undefined && meta.error !== null) {
      const errorText = typeof meta.error === 'string' ? meta.error.trim() : String(meta.error);
      if (errorText) {
        gateReasons.push(`upstream_error (metadata.error): ${errorText}`);
      }
    }
    if (meta.statusCode !== undefined && meta.statusCode !== null && meta.statusCode !== '') {
      const statusCode =
        typeof meta.statusCode === 'number'
          ? meta.statusCode
          : Number(String(meta.statusCode).trim());
      if (!Number.isFinite(statusCode) || statusCode < 200 || statusCode >= 300) {
        gateReasons.push(`upstream_error (metadata.statusCode): HTTP ${meta.statusCode}`);
      }
    }
  }
  if (isDisallowedUrl(canonicalUrl)) {
    gateReasons.push(`disallowed_domain: ${canonicalUrl}`);
  }
  if (isExcludedHomonym(title) || isExcludedHomonym(rawText)) {
    gateReasons.push('excluded_homonym: matched excluded homonym or off-corridor locality');
  }
  if (isExcludedBankruptcyReference(title) || isExcludedBankruptcyReference(rawText)) {
    gateReasons.push('excluded_bankruptcy: matched blocked or modern personal bankruptcy notice');
  }
  if (isExcludedTnaId(canonicalUrl) || isExcludedTnaId(rawText)) {
    gateReasons.push('excluded_tna_id: matched blocked Lincolnshire TNA Discovery ID');
  }

  const validation = validateCandidateTranscription(draft, { definedSourceIds });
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

/**
 * Builds a schema-compatible `#/$defs/SecondaryLead` draft for quarantined
 * storage in `src/data/secondaryLeads.json` (non-archive blogs, heritage sites,
 * parish pages, society pages, and regional articles).
 */
export function buildSecondaryLeadDraft(result, options = {}) {
  const canonicalUrl = result.canonicalUrl;
  const title = String(result.title ?? '').trim() || canonicalUrl;
  const extracted =
    result.extracted && typeof result.extracted === 'object' && !Array.isArray(result.extracted)
      ? result.extracted
      : {};
  const markdown = typeof result.markdown === 'string' ? result.markdown.trim() : '';

  const extractedClaims = formatStringList(extracted.claims);
  const claims =
    extractedClaims.length > 0
      ? extractedClaims
      : [markdown ? markdown.slice(0, 400) : `Unverified web lead from ${title}`];
  const dates = formatStringList(extracted.dates);
  const personalNames = formatStringList(extracted.names);
  const placeNames = formatStringList(extracted.localities);

  const combinedText = `${title} ${markdown} ${claims.join(' ')} ${placeNames.join(' ')}`;
  const matchedLocalities = CORRIDOR_LOCALITIES.filter((loc) =>
    combinedText.toLowerCase().includes(loc.toLowerCase())
  );
  const localityTags =
    Array.isArray(options.localityTags) && options.localityTags.length > 0
      ? options.localityTags
      : matchedLocalities.length > 0
        ? matchedLocalities
        : ['Bucknall'];

  const citedPrimaryReferences = Array.isArray(extracted.primaryCitations)
    ? extracted.primaryCitations
        .map((c) => {
          if (typeof c === 'string' && c.trim()) {
            return { repository: 'Cited in secondary page', reference: c.trim() };
          }
          if (c && typeof c === 'object' && c.reference) {
            return {
              repository: String(c.repository ?? 'Cited in secondary page').trim() || 'Unknown',
              reference: String(c.reference).trim(),
              ...(c.notes ? { notes: String(c.notes).trim() } : {}),
            };
          }
          return null;
        })
        .filter(Boolean)
    : [];

  const lead = {
    id: makeDraftId(canonicalUrl, 'secondary_lead'),
    sourceCategory: options.sourceCategory ?? 'heritage_site',
    sourceTitle: title,
    sourceUrl: canonicalUrl,
    retrievedDate: options.retrievedDate ?? new Date().toISOString().slice(0, 10),
    verificationStatus: 'unverified',
    evidenceConfidence: 'unconfirmed',
    claims,
    dates,
    personalNames,
    placeNames,
    localityTags,
    citedPrimaryReferences,
    notes:
      options.notes ??
      'Auto-generated quarantined secondary lead. Requires primary or official archive verification before promotion.',
  };

  const validation = validateCandidateSecondaryLead(lead);
  return {
    accepted: validation.valid,
    lead,
    errors: validation.errors,
  };
}
