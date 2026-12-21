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
import { validateAgainstSchema } from './schema-validator.mjs';

const REPO_ROOT = path.resolve(import.meta.dirname, '..', '..');
const DEFAULT_SCHEMA_PATH = path.join(REPO_ROOT, 'src', 'data', 'archivalRecords.schema.json');
const DEFAULT_SECONDARY_LEADS_SCHEMA_PATH = path.join(
  REPO_ROOT,
  'src',
  'data',
  'secondaryLeads.schema.json'
);
const DEFAULT_HOMONYM_EXCLUSIONS_PATH = path.join(
  REPO_ROOT,
  'src',
  'data',
  'homonymExclusions.json'
);

const HOMONYM_POLICY = JSON.parse(fs.readFileSync(DEFAULT_HOMONYM_EXCLUSIONS_PATH, 'utf8'));

export const HOMONYM_EXCLUSIONS = Object.freeze([...HOMONYM_POLICY.homonymPatterns]);

export const EXCLUDED_HOMONYM_REGEX = new RegExp(HOMONYM_POLICY.homonymPatterns.join('|'), 'i');

export const EXCLUDED_TNA_IDS = Object.freeze([
  'C14151353',
  'C18108581',
  'C3117431',
  'C3693585',
  'C3699659',
  'C3708937',
  'C5083351',
  'C5084866',
  'C5234371',
  'C5238084',
  'C5239581',
  'C6071021',
  'C6072124',
  'C6284245',
]);
export const EXCLUDED_TNA_ID_REGEX = new RegExp(`\\b(?:${EXCLUDED_TNA_IDS.join('|')})\\b`, 'i');

const EXCLUDED_BANKRUPTCY_REGEX = new RegExp(
  HOMONYM_POLICY.excludedBankruptcyPatterns.join('|'),
  'i'
);

const MODERN_PERSONAL_BANKRUPTCY_INDICATOR_REGEX = new RegExp(
  HOMONYM_POLICY.modernPersonalBankruptcyIndicators.join('|'),
  'i'
);
const MODERN_PERSONAL_BANKRUPTCY_KEYWORD_REGEX = new RegExp(
  HOMONYM_POLICY.modernPersonalBankruptcyKeywords,
  'i'
);
const MODERN_PERSONAL_BANKRUPTCY_YEAR_REGEX = new RegExp(
  HOMONYM_POLICY.modernPersonalBankruptcyYearPattern,
  'i'
);

export const DISALLOWED_DOMAINS = Object.freeze([
  'wikipedia.org',
  'geni.com',
  '192.com',
  'propertyauctions.io',
  'housesforsaletorent.co.uk',
  'plota.co.uk',
]);
export const DISALLOWED_DOMAIN_REGEX =
  /\bhttps?:\/\/(?:[a-z0-9-]+\.)*(?:wikipedia\.org|geni\.com|192\.com|propertyauctions\.io|housesforsaletorent\.co\.uk|plota\.co\.uk)\b/i;

let cachedDefaultSchema = null;
let cachedSecondaryLeadsSchema = null;

function loadDefaultSchema() {
  if (!cachedDefaultSchema) {
    cachedDefaultSchema = JSON.parse(fs.readFileSync(DEFAULT_SCHEMA_PATH, 'utf8'));
  }
  return cachedDefaultSchema;
}

function loadSecondaryLeadsSchema() {
  if (!cachedSecondaryLeadsSchema) {
    cachedSecondaryLeadsSchema = JSON.parse(
      fs.readFileSync(DEFAULT_SECONDARY_LEADS_SCHEMA_PATH, 'utf8')
    );
  }
  return cachedSecondaryLeadsSchema;
}

/**
 * Returns true if the supplied text or URL references a blocked out-of-county
 * TNA Discovery record ID (e.g. Lincolnshire Bucknall homonyms C6284245, C5083351).
 *
 * @param {unknown} value
 * @returns {boolean}
 */
export function isExcludedTnaId(value) {
  if (typeof value !== 'string' || !value.trim()) {
    return false;
  }
  return EXCLUDED_TNA_ID_REGEX.test(value);
}

/**
 * Returns true if the supplied text references a modern personal insolvency /
 * bankruptcy notice (Insolvency Act 1986, Individual Insolvency Register, Debt
 * Relief Order, Bankruptcy Order, or post-1980 bankruptcy/insolvency notices),
 * while preserving verified 1890–1927 historical trade bankruptcy records.
 *
 * @param {unknown} value
 * @returns {boolean}
 */
const MODERN_BANKRUPTCY_PROXIMITY_CHARS = 160;
const MODERN_PERSONAL_BANKRUPTCY_KEYWORD_GLOBAL_REGEX = new RegExp(
  HOMONYM_POLICY.modernPersonalBankruptcyKeywords,
  'gi'
);
const MODERN_PERSONAL_BANKRUPTCY_YEAR_GLOBAL_REGEX = new RegExp(
  HOMONYM_POLICY.modernPersonalBankruptcyYearPattern,
  'gi'
);

export function isModernPersonalBankruptcy(value) {
  if (typeof value !== 'string' || !value.trim()) {
    return false;
  }
  const normalized = value.replace(/\s+/g, ' ');
  if (MODERN_PERSONAL_BANKRUPTCY_INDICATOR_REGEX.test(normalized)) {
    return true;
  }
  if (
    !MODERN_PERSONAL_BANKRUPTCY_KEYWORD_REGEX.test(normalized) ||
    !MODERN_PERSONAL_BANKRUPTCY_YEAR_REGEX.test(normalized)
  ) {
    return false;
  }
  const sentences = normalized.split(/(?<=[.!?])\s+/);
  for (const sentence of sentences) {
    if (
      MODERN_PERSONAL_BANKRUPTCY_KEYWORD_REGEX.test(sentence) &&
      MODERN_PERSONAL_BANKRUPTCY_YEAR_REGEX.test(sentence)
    ) {
      return true;
    }
  }
  const keywordSpans = [];
  for (const m of normalized.matchAll(MODERN_PERSONAL_BANKRUPTCY_KEYWORD_GLOBAL_REGEX)) {
    keywordSpans.push([m.index, m.index + m[0].length]);
  }
  const yearSpans = [];
  for (const m of normalized.matchAll(MODERN_PERSONAL_BANKRUPTCY_YEAR_GLOBAL_REGEX)) {
    yearSpans.push([m.index, m.index + m[0].length]);
  }
  for (const [kStart, kEnd] of keywordSpans) {
    for (const [yStart, yEnd] of yearSpans) {
      const distance = Math.max(0, Math.max(kStart - yEnd, yStart - kEnd));
      if (distance <= MODERN_BANKRUPTCY_PROXIMITY_CHARS) {
        return true;
      }
    }
  }
  return false;
}

/**
 * Returns true if the supplied text or URL references a blocked personal bankruptcy
 * notice (e.g. London Gazette Issue 46732, Receiving Order, Debtor's Petition,
 * or modern post-1980 personal insolvency notices).
 *
 * @param {unknown} value
 * @returns {boolean}
 */
export function isExcludedBankruptcyReference(value) {
  if (typeof value !== 'string' || !value.trim()) {
    return false;
  }
  return EXCLUDED_BANKRUPTCY_REGEX.test(value) || isModernPersonalBankruptcy(value);
}

/**
 * Returns true if the supplied text references an excluded homonym or
 * off-corridor neighboring locality (Norton Green / Ball Lane / ST6 8PE,
 * Lincolnshire, Cambridgeshire, County Carlow, Baddeley Green, Stockton Brook).
 * Safely handles null/non-strings.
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

export const checkHomonymExclusion = isExcludedHomonym;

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
    if (typeof record.hierarchyError === 'string' && record.hierarchyError.trim()) {
      reasons.push(`unresolved_tna_hierarchy (hierarchyError): ${record.hierarchyError.trim()}`);
    }
    if (record.excludedHomonym === true) {
      reasons.push(
        'excluded_homonym (excludedHomonym): flagged as excluded homonym or out-of-county record'
      );
    }
    const textEntries = collectStringValues(record, options.textFields);
    for (const [field, value] of textEntries) {
      if (isExcludedHomonym(value)) {
        reasons.push(
          `excluded_homonym (${field}): matched excluded homonym or off-corridor locality`
        );
      }
      if (isExcludedTnaId(value)) {
        reasons.push(`excluded_tna_id (${field}): references blocked out-of-county TNA ID`);
      }
      if (isExcludedBankruptcyReference(value)) {
        reasons.push(
          `excluded_bankruptcy (${field}): references blocked or modern personal bankruptcy notice`
        );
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
      if (typeof val === 'string' && isExcludedTnaId(val)) {
        const reason = `excluded_tna_id (${field}): ${val}`;
        if (!reasons.some((r) => r.startsWith(`excluded_tna_id (${field}):`))) {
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

function collectAllNestedStrings(value, prefix = '$', out = []) {
  if (typeof value === 'string') {
    out.push([prefix, value]);
  } else if (Array.isArray(value)) {
    value.forEach((item, idx) => {
      collectAllNestedStrings(item, `${prefix}[${idx}]`, out);
    });
  } else if (value && typeof value === 'object') {
    for (const [key, val] of Object.entries(value)) {
      collectAllNestedStrings(val, `${prefix}.${key}`, out);
    }
  }
  return out;
}

/**
 * Validates a single candidate Firecrawl or research TranscriptionRecord draft
 * against `#/$defs/TranscriptionRecord` in `src/data/archivalRecords.schema.json`,
 * plus homonym, excluded TNA ID, disallowed-domain, and unconfirmed_lead guardrails.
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

  // Disallowed domain and excluded TNA ID check on sourceUrl
  if (typeof rec.sourceUrl === 'string') {
    if (isDisallowedUrl(rec.sourceUrl)) {
      errors.push(`$.sourceUrl: disallowed secondary domain in URL "${rec.sourceUrl}"`);
    }
    if (isExcludedTnaId(rec.sourceUrl)) {
      errors.push(`$.sourceUrl: references blocked out-of-county TNA ID in "${rec.sourceUrl}"`);
    }
    if (isExcludedBankruptcyReference(rec.sourceUrl)) {
      errors.push(
        `$.sourceUrl: references blocked personal bankruptcy notice in "${rec.sourceUrl}"`
      );
    }
  }

  // Strict homonym, excluded TNA ID, and personal bankruptcy exclusion across text fields
  for (const field of ['archiveReference', 'sourceCitation', 'transcriptionText', 'notes']) {
    if (typeof rec[field] === 'string') {
      if (isExcludedHomonym(rec[field])) {
        errors.push(`$.${field}: contains excluded homonym reference`);
      }
      if (isExcludedTnaId(rec[field])) {
        errors.push(`$.${field}: references blocked out-of-county TNA ID`);
      }
      if (isExcludedBankruptcyReference(rec[field])) {
        errors.push(`$.${field}: references blocked personal bankruptcy notice or Issue 46732`);
      }
    }
  }
  if (rec.historicAddress && typeof rec.historicAddress === 'object') {
    for (const field of ['addressAsRecorded', 'postcode', 'parish']) {
      if (
        typeof rec.historicAddress[field] === 'string' &&
        isExcludedHomonym(rec.historicAddress[field])
      ) {
        errors.push(`$.historicAddress.${field}: contains excluded homonym reference`);
      }
    }
  }

  // Optional sourceId existence check
  if (options.definedSourceIds instanceof Set && Array.isArray(rec.sourceIds)) {
    for (const id of rec.sourceIds) {
      const isUnverifiedDraftSentinel =
        rec.recordType === 'unconfirmed_lead' && id === 'unverified_firecrawl_draft';
      if (!isUnverifiedDraftSentinel && !options.definedSourceIds.has(id)) {
        errors.push(`$.sourceIds: unknown sourceId "${id}" not defined in src/data/sources.ts`);
      }
    }
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Validates a single candidate SecondaryLead draft against `#/$defs/SecondaryLead`
 * in `src/data/secondaryLeads.schema.json` and scans all nested string fields for
 * excluded homonyms, excluded TNA IDs, and disallowed domains.
 *
 * @param {unknown} draft
 * @param {{ schema?: Record<string, unknown>, skipSchemaValidation?: boolean }} [options]
 * @returns {{ valid: boolean, errors: string[] }}
 */
export function validateCandidateSecondaryLead(draft, options = {}) {
  let errors;
  if (options.skipSchemaValidation) {
    errors = [];
  } else {
    const schema = options.schema ?? loadSecondaryLeadsSchema();
    errors = validateAgainstSchema(draft, { $ref: '#/$defs/SecondaryLead' }, schema, '$');
  }

  if (!draft || typeof draft !== 'object' || Array.isArray(draft)) {
    return { valid: false, errors };
  }

  const rec = /** @type {Record<string, any>} */ (draft);
  if (typeof rec.sourceUrl === 'string' && isDisallowedUrl(rec.sourceUrl)) {
    errors.push(`$.sourceUrl: disallowed secondary domain in URL "${rec.sourceUrl}"`);
  }

  // Enforce verificationStatus <-> promotedRecordId parity
  const hasPromotedRecordId =
    typeof rec.promotedRecordId === 'string' && rec.promotedRecordId.trim().length > 0;
  if (rec.verificationStatus === 'promoted' && !hasPromotedRecordId) {
    const msg =
      '$.promotedRecordId: verificationStatus "promoted" requires a non-empty promotedRecordId';
    if (!errors.some((e) => e.includes('promotedRecordId'))) {
      errors.push(msg);
    }
  } else if (rec.verificationStatus !== 'promoted' && rec.promotedRecordId != null) {
    const msg = `$.promotedRecordId: verificationStatus "${rec.verificationStatus}" must not set promotedRecordId`;
    if (!errors.some((e) => e.includes('promotedRecordId'))) {
      errors.push(msg);
    }
  }

  for (const [fieldPath, str] of collectAllNestedStrings(draft, '$')) {
    if (isExcludedHomonym(str)) {
      errors.push(`${fieldPath}: contains excluded homonym reference`);
    }
    if (isExcludedTnaId(str)) {
      errors.push(`${fieldPath}: references blocked out-of-county TNA ID`);
    }
    if (isExcludedBankruptcyReference(str)) {
      errors.push(`${fieldPath}: references blocked personal bankruptcy notice or Issue 46732`);
    }
    if (fieldPath !== '$.sourceUrl' && DISALLOWED_DOMAIN_REGEX.test(str)) {
      errors.push(`${fieldPath}: references disallowed secondary domain`);
    }
  }

  return { valid: errors.length === 0, errors };
}
