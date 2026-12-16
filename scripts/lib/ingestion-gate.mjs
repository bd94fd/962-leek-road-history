/**
 * Shared ingestion governance gate for archival validation, link checking,
 * open-data research pipelines, and Firecrawl extraction scripts.
 *
 * Enforces:
 *  - Strict exclusion of the Norton Green / Ball Lane (ST6 8PE) homonym
 *  - Rejection of disallowed secondary domains (wikipedia.org, geni.com)
 *  - Candidate TranscriptionRecord validation against src/data/archivalRecords.schema.json
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateAgainstSchema } from './schema-validator.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..', '..');
const DEFAULT_SCHEMA_PATH = path.join(REPO_ROOT, 'src', 'data', 'archivalRecords.schema.json');

export const EXCLUDED_HOMONYM_REGEX = /\bST6\s*8PE\b|\bNorton\s+Green\b|\bBall\s+Lane\b/i;
export const DISALLOWED_DOMAINS = Object.freeze(['wikipedia.org', 'geni.com']);
export const DISALLOWED_DOMAIN_REGEX =
  /\bhttps?:\/\/(?:[a-z0-9-]+\.)*(?:wikipedia\.org|geni\.com)\b/i;

let cachedDefaultSchema = null;

function loadDefaultSchema() {
  if (!cachedDefaultSchema) {
    cachedDefaultSchema = JSON.parse(fs.readFileSync(DEFAULT_SCHEMA_PATH, 'utf8'));
  }
  return cachedDefaultSchema;
}

/**
 * Returns true if the supplied text references the excluded Norton Green /
 * Ball Lane (ST6 8PE) Trent Terrace homonym. Safely handles null/non-strings.
 *
 * @param {unknown} text
 * @returns {boolean}
 */
export function isExcludedHomonym(text) {
  if (typeof text !== 'string' || !text.trim()) {
    return false;
  }
  const normalized = text.replace(/\s+/g, ' ');
  return EXCLUDED_HOMONYM_REGEX.test(normalized);
}

/**
 * Returns true if the supplied URL points to a disallowed secondary domain
 * (wikipedia.org, geni.com, or any subdomain thereof). Safely handles
 * null, non-strings, and malformed URLs.
 *
 * @param {unknown} url
 * @returns {boolean}
 */
export function isDisallowedUrl(url) {
  if (typeof url !== 'string' || !url.trim()) {
    return false;
  }
  const trimmed = url.trim();
  try {
    const parsed = new URL(trimmed);
    const hostname = parsed.hostname.toLowerCase();
    for (const blocked of DISALLOWED_DOMAINS) {
      if (hostname === blocked || hostname.endsWith(`.${blocked}`)) {
        return true;
      }
    }
  } catch {
    // Fall through to regex check for embedded or malformed URL strings
  }
  return DISALLOWED_DOMAIN_REGEX.test(trimmed);
}

const DEFAULT_URL_FIELDS = [
  'url',
  'sourceUrl',
  'detailsUrl',
  'pageUrl',
  'bookReaderSearchUrl',
  'iiifManifestUrl',
  'metadataUrl',
  'licenseUrl',
  'thumbnailUrl',
];

function collectStringValues(obj, fields) {
  if (!obj || typeof obj !== 'object') return [];
  const entries = [];
  if (Array.isArray(fields) && fields.length > 0) {
    for (const field of fields) {
      const val = obj[field];
      if (typeof val === 'string') {
        entries.push([field, val]);
      } else if (Array.isArray(val)) {
        val.forEach((item, idx) => {
          if (typeof item === 'string') entries.push([`${field}[${idx}]`, item]);
        });
      }
    }
    return entries;
  }

  for (const [key, val] of Object.entries(obj)) {
    if (typeof val === 'string') {
      entries.push([key, val]);
    } else if (Array.isArray(val)) {
      val.forEach((item, idx) => {
        if (typeof item === 'string') entries.push([`${key}[${idx}]`, item]);
      });
    } else if (val && typeof val === 'object') {
      for (const [nestedKey, nestedVal] of Object.entries(val)) {
        if (typeof nestedVal === 'string') {
          entries.push([`${key}.${nestedKey}`, nestedVal]);
        }
      }
    }
  }
  return entries;
}

/**
 * Splits raw research hits into `accepted` and `rejected` arrays with explicit
 * rejection reasons. Safely handles null, undefined, or malformed records.
 *
 * @template T
 * @param {Iterable<T>} records
 * @param {{ textFields?: string[], urlFields?: string[] }} [options]
 * @returns {{ accepted: T[], rejected: Array<{ record: T, reasons: string[] }> }}
 */
export function filterResearchRecords(records, options = {}) {
  const accepted = [];
  const rejected = [];

  if (!records || typeof records[Symbol.iterator] !== 'function') {
    return { accepted, rejected };
  }

  const urlFieldSet = new Set(
    Array.isArray(options.urlFields) && options.urlFields.length > 0
      ? options.urlFields
      : DEFAULT_URL_FIELDS
  );

  for (const record of records) {
    if (record == null || typeof record !== 'object') {
      rejected.push({
        record,
        reasons: ['malformed_record: expected a non-null object'],
      });
      continue;
    }

    const reasons = [];
    const textEntries = collectStringValues(record, options.textFields);
    for (const [field, value] of textEntries) {
      if (isExcludedHomonym(value)) {
        reasons.push(`excluded_homonym (${field}): matched Norton Green / Ball Lane / ST6 8PE`);
      }
      if (DISALLOWED_DOMAIN_REGEX.test(value)) {
        reasons.push(`disallowed_domain (${field}): references disallowed secondary domain`);
      }
    }

    for (const field of urlFieldSet) {
      const val = record[field];
      if (typeof val === 'string' && isDisallowedUrl(val)) {
        const reason = `disallowed_domain (${field}): ${val}`;
        if (!reasons.some((r) => r.startsWith(`disallowed_domain (${field}):`))) {
          reasons.push(reason);
        }
      }
    }

    if (reasons.length > 0) {
      rejected.push({ record, reasons });
    } else {
      accepted.push(record);
    }
  }

  return { accepted, rejected };
}

/**
 * Validates a single candidate Firecrawl or research TranscriptionRecord draft
 * against `#/$defs/TranscriptionRecord` in `src/data/archivalRecords.schema.json`,
 * plus homonym, disallowed-domain, and unconfirmed_lead confidence guardrails.
 *
 * @param {unknown} draft
 * @param {{ schema?: Record<string, unknown>, definedSourceIds?: Set<string> }} [options]
 * @returns {{ valid: boolean, errors: string[] }}
 */
export function validateCandidateTranscription(draft, options = {}) {
  const schema = options.schema ?? loadDefaultSchema();
  const errors = validateAgainstSchema(draft, { $ref: '#/$defs/TranscriptionRecord' }, schema, '$');

  if (!draft || typeof draft !== 'object' || Array.isArray(draft)) {
    return { valid: false, errors };
  }

  const rec = /** @type {Record<string, any>} */ (draft);

  // Explicit unconfirmed_lead guardrail
  if (rec.recordType === 'unconfirmed_lead' && rec.evidenceConfidence !== 'unconfirmed') {
    const msg =
      '$.evidenceConfidence: unconfirmed_lead drafts must set evidenceConfidence to "unconfirmed"';
    if (!errors.some((e) => e.includes('evidenceConfidence'))) {
      errors.push(msg);
    }
  }

  // Disallowed domain check on sourceUrl
  if (typeof rec.sourceUrl === 'string' && isDisallowedUrl(rec.sourceUrl)) {
    errors.push(`$.sourceUrl: disallowed secondary domain in URL "${rec.sourceUrl}"`);
  }

  // Strict Norton Green / Ball Lane / ST6 8PE exclusion across text fields
  for (const field of ['archiveReference', 'sourceCitation', 'transcriptionText', 'notes']) {
    if (typeof rec[field] === 'string' && isExcludedHomonym(rec[field])) {
      errors.push(
        `$.${field}: contains excluded Norton Green / Ball Lane / ST6 8PE homonym reference`
      );
    }
  }
  if (rec.historicAddress && typeof rec.historicAddress === 'object') {
    for (const field of ['addressAsRecorded', 'postcode', 'parish']) {
      if (
        typeof rec.historicAddress[field] === 'string' &&
        isExcludedHomonym(rec.historicAddress[field])
      ) {
        errors.push(
          `$.historicAddress.${field}: contains excluded Norton Green / Ball Lane / ST6 8PE homonym reference`
        );
      }
    }
  }

  // Optional sourceId existence check
  if (options.definedSourceIds instanceof Set && Array.isArray(rec.sourceIds)) {
    for (const id of rec.sourceIds) {
      if (!options.definedSourceIds.has(id)) {
        errors.push(`$.sourceIds: unknown sourceId "${id}" not defined in src/data/sources.ts`);
      }
    }
  }

  return { valid: errors.length === 0, errors };
}
