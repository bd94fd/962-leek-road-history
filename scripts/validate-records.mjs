import fs from 'node:fs';
import path from 'node:path';
import {
  isExcludedHomonym,
  isExcludedTnaId,
  validateCandidateSecondaryLead,
} from './lib/ingestion-gate.mjs';
import {
  DISALLOWED_DOMAIN_REGEX,
  EXCLUDED_HOMONYM_RE as EXCLUDED_HOMONYM_REGEX,
  isModernPersonalBankruptcy,
  parseSourceFiles,
} from './lib/provenance.mjs';
import { validateAgainstSchema } from './lib/schema-validator.mjs';

export { validateAgainstSchema };

const ROOT = path.resolve(import.meta.dirname, '..');

export const DEFAULT_SCHEMA_PATH = path.join(ROOT, 'src', 'data', 'archivalRecords.schema.json');
export const DEFAULT_DATA_PATH = path.join(ROOT, 'src', 'data', 'archivalRecords.json');
export const DEFAULT_SECONDARY_LEADS_SCHEMA_PATH = path.join(
  ROOT,
  'src',
  'data',
  'secondaryLeads.schema.json'
);
export const DEFAULT_SECONDARY_LEADS_PATH = path.join(ROOT, 'src', 'data', 'secondaryLeads.json');
export const DEFAULT_LIME_KILN_SCHEMA_PATH = path.join(
  ROOT,
  'src',
  'data',
  'limeKilnIncidents.schema.json'
);
export const DEFAULT_LIME_KILN_PATH = path.join(ROOT, 'src', 'data', 'limeKilnIncidents.json');
export const DEFAULT_OVERVIEW_SOURCES_PATH = path.join(ROOT, 'src', 'data', 'overviewSources.ts');
export const DEFAULT_SOURCES_PATH = path.join(ROOT, 'src', 'data', 'sources.ts');
export const DEFAULT_OVERVIEW_DATA_PATH = path.join(ROOT, 'src', 'data', 'overviewData.ts');
export const DEFAULT_LANDING_DATA_PATH = path.join(ROOT, 'src', 'data', 'landingData.ts');
export const DEFAULT_IMAGE_MANIFEST_PATH = path.join(ROOT, 'src', 'data', 'imageManifest.json');
export const DEFAULT_IMAGE_VARIANTS_PATH = path.join(ROOT, 'src', 'data', 'imageVariants.json');
export const DEFAULT_COMPARISON_PAIRS_PATH = path.join(ROOT, 'src', 'data', 'comparisonPairs.ts');
export const DEFAULT_STORY_POLISH_PATH = path.join(ROOT, 'src', 'data', 'storyNarrativePolish.ts');

const UNCITED_LEGACY_SPAN_REGEX = /1911[-–]1934\+|c\.\s*1912[-–]1947/i;
const PENDING_VERIFICATION_TEXT_REGEX =
  /pending\s+(?:direct\s+|primary\s+|archival\s+)?verification|verification\s+pending|unverified\s+lead/i;
const ACCESS_NOTE_UNVERIFIED_REGEX =
  /secondary\s+only|not\s+yet\s+verified|pending\s+verification/i;

const VALID_BRIDGE_TYPES = new Set([
  'tna_ir58_ir132',
  'stoke_renumbering_schedule',
  'hmlr_title_register',
]);

const BRIDGE_SOURCE_IDS = new Set([
  'tna_ir58_valuation',
  'tna_ir132_plan',
  'stoke_archives_renumbering',
  'hmlr_search_service',
]);

const REQUIRED_ARCHIVE_REF_PATTERNS = [
  { label: 'TNA IR 58/79861-79936', regex: /IR\s*58\/79861[-–]79936/i },
  { label: 'TNA IR 58/79937-80011', regex: /IR\s*58\/79937[-–]80011/i },
  { label: 'TNA IR 132/6/128', regex: /IR\s*132\/6\/128/i },
  { label: 'Stoke City Archives SD 1085', regex: /\bSD\s*1085\b/i },
  { label: 'Stoke City Archives SD 1222', regex: /\bSD\s*1222\b/i },
  { label: 'HMLR Title Register', regex: /HMLR\s+Title\s+Register/i },
  { label: 'Staffs RO D4452/2/3/1/15', regex: /D4452\/2\/3\/1\/15/i },
  { label: '1911-1939 Censuses', regex: /1911\s+Census|RG\s*14/i },
];

export function loadDefinedSourceIds(
  sourcesPath = [DEFAULT_OVERVIEW_SOURCES_PATH, DEFAULT_SOURCES_PATH]
) {
  const paths = Array.isArray(sourcesPath) ? sourcesPath : [sourcesPath];
  return parseSourceFiles(paths).definedSourceIds;
}

export function validateArchivalDataset(dataset, schema, definedSourceIds, sourceMetaById = null) {
  const errors = [];

  // 1. JSON Schema validation
  errors.push(...validateAgainstSchema(dataset, schema, schema, '$'));

  if (!dataset || typeof dataset !== 'object') {
    return errors;
  }

  const checkSourceIds = (sourceIds, loc) => {
    if (!Array.isArray(sourceIds) || sourceIds.length === 0) {
      errors.push(`${loc}: must provide at least one sourceId`);
      return;
    }
    for (const id of sourceIds) {
      if (definedSourceIds && !definedSourceIds.has(id)) {
        errors.push(`${loc}: unknown sourceId "${id}" not defined in src/data/sources.ts`);
      }
    }
  };

  const checkSourceTier = (sourceIds, loc) => {
    if (!sourceMetaById || !Array.isArray(sourceIds) || sourceIds.length === 0) return;
    const tiers = sourceIds.map((id) => sourceMetaById.get(id)?.sourceTier).filter(Boolean);
    if (!tiers.includes('primary') && !tiers.includes('official')) {
      errors.push(
        `${loc}: must cite at least one sourceId with sourceTier "primary" or "official"`
      );
    }
  };

  const checkUrl = (url, loc) => {
    if (!url) return;
    if (DISALLOWED_DOMAIN_REGEX.test(url)) {
      errors.push(`${loc}: disallowed secondary domain in URL "${url}"`);
    }
    if (isExcludedTnaId(url)) {
      errors.push(
        `${loc}: contains excluded Lincolnshire homonym TNA Discovery ID in URL "${url}"`
      );
    }
  };

  const checkSourceUrlParity = (sourceUrl, sourceIds, loc) => {
    if (
      sourceMetaById &&
      typeof sourceUrl === 'string' &&
      sourceUrl.trim() &&
      Array.isArray(sourceIds) &&
      sourceIds.length > 0
    ) {
      const normRecUrl = sourceUrl.trim().toLowerCase().replace(/\/+$/, '');
      const idUrls = sourceIds
        .map((sid) => sourceMetaById.get(sid)?.url)
        .filter((u) => typeof u === 'string' && u.trim())
        .map((u) => u.trim().toLowerCase().replace(/\/+$/, ''));
      if (idUrls.length > 0 && !idUrls.includes(normRecUrl)) {
        errors.push(
          `${loc}.sourceUrl: "${sourceUrl}" does not match any URL in its own sourceIds (${sourceIds.join(', ')})`
        );
      }
    }
  };

  const checkExcludedTnaText = (text, loc) => {
    if (typeof text === 'string' && isExcludedTnaId(text)) {
      errors.push(`${loc}: contains excluded Lincolnshire homonym TNA Discovery ID`);
    }
  };

  // 2. Validate archives templates & decisive offline archive coverage
  const allArchiveRefsText = [];
  const archiveIds = new Set();
  if (Array.isArray(dataset.archives)) {
    dataset.archives.forEach((archive, idx) => {
      const loc = `$.archives[${idx}] (${archive?.id ?? 'unknown'})`;
      if (archive?.id) {
        if (archiveIds.has(archive.id)) {
          errors.push(`${loc}: duplicate archive id "${archive.id}"`);
        }
        archiveIds.add(archive.id);
      }
      checkSourceIds(archive?.sourceIds, loc);
      checkSourceTier(archive?.sourceIds, loc);
      checkUrl(archive?.sourceUrl, loc);
      checkSourceUrlParity(archive?.sourceUrl, archive?.sourceIds, loc);
      const stripDisambiguationCaveat = (text) =>
        text.replace(/\((?:exclude|distinct from)[^)]*\)/gi, '');
      for (const field of [
        'title',
        'repository',
        'archiveReference',
        'sourceCitation',
        'detail',
        'notes',
        'accessNote',
      ]) {
        if (
          typeof archive?.[field] === 'string' &&
          EXCLUDED_HOMONYM_REGEX.test(stripDisambiguationCaveat(archive[field]))
        ) {
          errors.push(
            `${loc}.${field}: contains excluded Norton Green / ST6 8PE / Lincolnshire homonym reference`
          );
        }
      }
      checkExcludedTnaText(archive?.archiveReference, `${loc}.archiveReference`);
      checkExcludedTnaText(archive?.sourceCitation, `${loc}.sourceCitation`);
      checkExcludedTnaText(archive?.detail, `${loc}.detail`);
      allArchiveRefsText.push(archive?.archiveReference ?? '');
      if (Array.isArray(archive?.archiveReferences)) {
        for (const ref of archive.archiveReferences) {
          if (
            typeof ref === 'string' &&
            EXCLUDED_HOMONYM_REGEX.test(stripDisambiguationCaveat(ref))
          ) {
            errors.push(
              `${loc}.archiveReferences: contains excluded Norton Green / ST6 8PE / Lincolnshire homonym reference`
            );
          }
          checkExcludedTnaText(ref, `${loc}.archiveReferences`);
        }
        allArchiveRefsText.push(...archive.archiveReferences);
      }
    });

    const combinedRefs = allArchiveRefsText.join(' | ');
    for (const req of REQUIRED_ARCHIVE_REF_PATTERNS) {
      if (!req.regex.test(combinedRefs)) {
        errors.push(`$.archives: missing required offline archive template for ${req.label}`);
      }
    }
  }

  const HOST_TO_EXPECTED_REPO_CODES = [
    { hostRegex: /(?:^|\.)british-history\.ac\.uk$/i, expected: ['BHO'] },
    { hostRegex: /(?:^|\.)earthwise\.bgs\.ac\.uk$|(?:^|\.)bgs\.ac\.uk$/i, expected: ['BGS'] },
    { hostRegex: /(?:^|\.)keele\.ac\.uk$/i, expected: ['KEELE'] },
    { hostRegex: /(?:^|\.)wikisource\.org$/i, expected: ['WIKISOURCE'] },
    {
      hostRegex: /(?:^|\.)journals\.sagepub\.com$|(?:^|\.)tandfonline\.com$/i,
      expected: ['ACADEMIC'],
    },
    { hostRegex: /(?:^|\.)stoke\.gov\.uk$/i, expected: ['PLANNING', 'SCA'] },
    { hostRegex: /(?:^|\.)collections\.canalrivertrust\.org\.uk$/i, expected: ['CRT'] },
    { hostRegex: /(?:^|\.)archive\.org$/i, expected: ['IA', 'WELLCOME'] },
    { hostRegex: /(?:^|\.)wellcomecollection\.org$/i, expected: ['WELLCOME'] },
    { hostRegex: /(?:^|\.)thegazette\.co\.uk$/i, expected: ['GAZETTE'] },
  ];
  const NON_TNA_DISCOVERY_ID_RE =
    /^\/details\/r\/(?:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}|N\d+)\b/i;

  function parseNormalizedRecordSourceUrl(rawUrl) {
    if (typeof rawUrl !== 'string') return { canonicalUrl: null, host: null };
    const trimmed = rawUrl.trim();
    if (!trimmed) return { canonicalUrl: null, host: null };
    try {
      const parsed = new URL(trimmed);
      const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
      parsed.hash = '';
      parsed.hostname = parsed.hostname.toLowerCase();
      parsed.pathname = parsed.pathname.toLowerCase().replace(/\/+$/, '') || '/';
      if (parsed.search !== '') {
        const sortedParams = [...parsed.searchParams.entries()]
          .filter(([k]) => Boolean(k))
          .sort(([a], [b]) => a.localeCompare(b));
        parsed.search = '';
        for (const [k, v] of sortedParams) {
          parsed.searchParams.append(k.toLowerCase(), v);
        }
      }
      return { canonicalUrl: parsed.toString(), host };
    } catch {
      return { canonicalUrl: trimmed.toLowerCase(), host: null };
    }
  }

  function normalizeRecordSourceUrl(rawUrl) {
    return parseNormalizedRecordSourceUrl(rawUrl).canonicalUrl;
  }

  const CURATED_SCHOLARLY_PORTAL_HOSTS = new Set([
    'british-history.ac.uk',
    'opendomesday.org',
    'nmrs.org.uk',
    'en.wikisource.org',
  ]);
  const secondaryOnlyHosts = new Set();
  const sourcesByCanonicalUrl = new Map();
  if (sourceMetaById) {
    const hostTiers = new Map();
    for (const meta of sourceMetaById.values()) {
      if (!meta?.url) continue;
      const { canonicalUrl: canonUrl, host } = parseNormalizedRecordSourceUrl(meta.url);
      if (canonUrl) {
        const list = sourcesByCanonicalUrl.get(canonUrl);
        if (list) list.push(meta);
        else sourcesByCanonicalUrl.set(canonUrl, [meta]);
      }
      if (!meta?.sourceTier || !host) continue;
      let tiers = hostTiers.get(host);
      if (!tiers) {
        tiers = new Set();
        hostTiers.set(host, tiers);
      }
      tiers.add(meta.sourceTier);
    }
    for (const [host, tiers] of hostTiers.entries()) {
      if (tiers.size === 1 && tiers.has('secondary')) {
        secondaryOnlyHosts.add(host);
      }
    }
  }

  // 3. Validate transcriptions
  if (Array.isArray(dataset.transcriptions)) {
    const recordIds = new Set();
    const quarantinedSourceUrls = new Set();
    for (const rec of dataset.transcriptions) {
      if (rec?.recordType === 'unconfirmed_lead') {
        const normUrl = normalizeRecordSourceUrl(rec?.sourceUrl);
        if (normUrl) quarantinedSourceUrls.add(normUrl);
      }
    }
    dataset.transcriptions.forEach((record, idx) => {
      const loc = `$.transcriptions[${idx}] (${record?.id ?? 'unknown'})`;
      if (record?.id) {
        if (recordIds.has(record.id)) {
          errors.push(`${loc}: duplicate transcription id "${record.id}"`);
        }
        recordIds.add(record.id);
      }

      if (
        !record?.sourceCitation ||
        typeof record.sourceCitation !== 'string' ||
        !record.sourceCitation.trim()
      ) {
        errors.push(`${loc}: missing non-empty sourceCitation`);
      }
      checkSourceIds(record?.sourceIds, loc);
      checkUrl(record?.sourceUrl, loc);

      // Wave 91: verify sourceUrl matches at least one URL in the record's own sourceIds
      checkSourceUrlParity(record?.sourceUrl, record?.sourceIds, loc);

      // Host-to-repositoryCode consistency guardrail
      if (
        typeof record?.sourceUrl === 'string' &&
        record.sourceUrl.trim() &&
        record?.repositoryCode
      ) {
        try {
          const parsedUrl = new URL(record.sourceUrl.trim());
          const host = parsedUrl.hostname.toLowerCase();
          for (const rule of HOST_TO_EXPECTED_REPO_CODES) {
            if (rule.hostRegex.test(host) && !rule.expected.includes(record.repositoryCode)) {
              errors.push(
                `${loc}.repositoryCode: host "${host}" expects repositoryCode ${rule.expected.join(' or ')}, got "${record.repositoryCode}"`
              );
            }
          }
          if (
            /(?:^|\.)discovery\.nationalarchives\.gov\.uk$/i.test(host) &&
            NON_TNA_DISCOVERY_ID_RE.test(parsedUrl.pathname) &&
            record.repositoryCode === 'TNA'
          ) {
            errors.push(
              `${loc}.repositoryCode: Discovery partner/NRA URL "${record.sourceUrl}" cannot use repositoryCode "TNA" (use holding repository code such as PARLIAMENT, CHESHIRE, SCA, SRO, or KEELE)`
            );
          }
        } catch {
          // Malformed URL handled by schema/link checks
        }
      }

      // Cross-record quarantine rule: reject verified archive_slot sharing a normalized sourceUrl with an unconfirmed_lead
      if (
        record?.recordType === 'archive_slot' &&
        (record?.transcriptionStatus === 'verified' || record?.evidenceConfidence === 'verified')
      ) {
        const normUrl = normalizeRecordSourceUrl(record?.sourceUrl);
        if (normUrl && quarantinedSourceUrls.has(normUrl)) {
          errors.push(
            `${loc}.sourceUrl: verified archive_slot shares quarantined URL "${record.sourceUrl}" with an unconfirmed_lead`
          );
        }
      }

      if (record?.relatedArchiveId && !archiveIds.has(record.relatedArchiveId)) {
        errors.push(
          `${loc}.relatedArchiveId: unknown archive id "${record.relatedArchiveId}" not defined in dataset.archives`
        );
      }

      const isVerifiedTranscription =
        record?.transcriptionStatus === 'verified' || record?.evidenceConfidence === 'verified';
      if (isVerifiedTranscription) {
        checkSourceTier(record?.sourceIds, loc);
        if (record?.repositoryCode === 'WEB_SECONDARY') {
          errors.push(
            `${loc}: verified record cannot use repositoryCode "WEB_SECONDARY" (quarantine in src/data/secondaryLeads.json)`
          );
        }
        if (sourceMetaById && typeof record?.sourceUrl === 'string' && record.sourceUrl.trim()) {
          const normalizedRecordUrl = record.sourceUrl.trim();
          const canonicalRecordUrl = normalizeRecordSourceUrl(normalizedRecordUrl);
          const matchingSources = canonicalRecordUrl
            ? (sourcesByCanonicalUrl.get(canonicalRecordUrl) ?? [])
            : [];
          let recordHost = '';
          try {
            recordHost = new URL(normalizedRecordUrl).hostname.replace(/^www\./, '').toLowerCase();
          } catch {
            // Malformed URL handled by schema/link checks
          }
          const isSecondaryOnlyHost = Boolean(recordHost && secondaryOnlyHosts.has(recordHost));
          const allMatchingSecondary =
            matchingSources.length > 0 &&
            matchingSources.every((meta) => meta?.sourceTier === 'secondary');
          if (isSecondaryOnlyHost || allMatchingSecondary) {
            const hasPrimaryOrOfficialCitation =
              Array.isArray(record?.sourceIds) &&
              record.sourceIds.some((sid) => {
                const tier = sourceMetaById.get(sid)?.sourceTier;
                return tier === 'primary' || tier === 'official';
              });
            const isExemptScholarlyPortal =
              CURATED_SCHOLARLY_PORTAL_HOSTS.has(recordHost) && hasPrimaryOrOfficialCitation;
            if (!isExemptScholarlyPortal) {
              errors.push(
                `${loc}.sourceUrl: verified record cannot use a secondary-tier web sourceUrl ("${normalizedRecordUrl}")`
              );
            }
          }
        }
        if (
          typeof record?.sourceCitation === 'string' &&
          PENDING_VERIFICATION_TEXT_REGEX.test(record.sourceCitation)
        ) {
          errors.push(
            `${loc}.sourceCitation: verified record cannot state that verification is still pending`
          );
        }
        if (
          typeof record?.resident?.biography === 'string' &&
          PENDING_VERIFICATION_TEXT_REGEX.test(record.resident.biography)
        ) {
          errors.push(
            `${loc}.resident.biography: verified resident cannot state that verification is still pending`
          );
        }
        if (sourceMetaById && Array.isArray(record?.sourceIds)) {
          const allUnverifiedAccessNotes =
            record.sourceIds.length > 0 &&
            record.sourceIds.every((id) => {
              const note = sourceMetaById.get(id)?.accessNote;
              return typeof note === 'string' && ACCESS_NOTE_UNVERIFIED_REGEX.test(note);
            });
          if (allUnverifiedAccessNotes) {
            errors.push(
              `${loc}: verified record cites only sources whose accessNote marks them unverified / secondary-only`
            );
          }
        }
        if (record.recordType === 'resident_attestation') {
          const excludedFields = [
            ['transcriptionText', record?.transcriptionText],
            ['historicAddress.addressAsRecorded', record?.historicAddress?.addressAsRecorded],
            ['modernAddress.addressAsRecorded', record?.modernAddress?.addressAsRecorded],
            ['modernAddress.postcode', record?.modernAddress?.postcode],
          ];
          let excludedByPolicy = false;
          for (const [fieldName, value] of excludedFields) {
            if (typeof value === 'string' && isExcludedHomonym(value)) {
              excludedByPolicy = true;
              errors.push(
                `${loc}.${fieldName}: verified resident_attestation triggers homonym/modern-bankruptcy exclusion policy and would be dropped by deriveResidents()/deriveModernResidents()`
              );
            }
          }
          const qualifiesHistoric = Boolean(
            record?.resident &&
              typeof record?.sourceCitation === 'string' &&
              record.sourceCitation.trim() &&
              Array.isArray(record?.sourceIds) &&
              record.sourceIds.length > 0 &&
              record?.historicAddress?.pre1950sNumber &&
              typeof record?.historicAddress?.numericOrder === 'number'
          );
          const qualifiesModern = Boolean(
            record?.resident &&
              typeof record?.sourceCitation === 'string' &&
              record.sourceCitation.trim() &&
              Array.isArray(record?.sourceIds) &&
              record.sourceIds.length > 0 &&
              record?.modernAddress?.modernHouseNo &&
              typeof record?.modernAddress?.bayIndexFromRiver === 'number'
          );
          if (!excludedByPolicy && !qualifiesHistoric && !qualifiesModern) {
            errors.push(
              `${loc}: verified resident_attestation would be silently dropped by both deriveResidents() and deriveModernResidents()`
            );
          }
        }
      }

      // Strict Norton Green / ST6 8PE & Lincolnshire homonym exclusion and modern personal bankruptcy guard across address, transcription, and notes
      for (const field of ['archiveReference', 'sourceCitation', 'transcriptionText', 'notes']) {
        if (typeof record?.[field] === 'string' && EXCLUDED_HOMONYM_REGEX.test(record[field])) {
          errors.push(
            `${loc}.${field}: contains excluded Norton Green / ST6 8PE / Lincolnshire homonym reference`
          );
        }
        if (typeof record?.[field] === 'string' && isModernPersonalBankruptcy(record[field])) {
          errors.push(
            `${loc}.${field}: contains excluded modern personal bankruptcy PII reference`
          );
        }
        checkExcludedTnaText(record?.[field], `${loc}.${field}`);
      }
      if (record?.historicAddress) {
        for (const field of ['addressAsRecorded', 'postcode', 'parish']) {
          if (
            typeof record.historicAddress[field] === 'string' &&
            EXCLUDED_HOMONYM_REGEX.test(record.historicAddress[field])
          ) {
            errors.push(
              `${loc}.historicAddress.${field}: contains excluded Norton Green / ST6 8PE address`
            );
          }
        }
      }
      if (record?.modernAddress) {
        for (const field of ['addressAsRecorded', 'postcode', 'parish', 'modernHouseNo']) {
          if (
            typeof record.modernAddress[field] === 'string' &&
            EXCLUDED_HOMONYM_REGEX.test(record.modernAddress[field])
          ) {
            errors.push(
              `${loc}.modernAddress.${field}: contains excluded Norton Green / ST6 8PE address`
            );
          }
        }
      }
      if (record?.resident) {
        for (const field of ['name', 'biography', 'tradeOrRole', 'highlight']) {
          if (
            typeof record.resident[field] === 'string' &&
            EXCLUDED_HOMONYM_REGEX.test(record.resident[field])
          ) {
            errors.push(
              `${loc}.resident.${field}: contains excluded Norton Green / ST6 8PE / Lincolnshire homonym reference`
            );
          }
          checkExcludedTnaText(record.resident[field], `${loc}.resident.${field}`);
        }
      }

      // Guardrail: modern bay links (especially bay 13 / 962 Leek Road) require a verified numbering-bridge source
      if (record?.modernBayLink) {
        const isTarget962 =
          record.modernBayLink.bayIndexFromRiver === 13 ||
          /^962\b/.test(String(record.modernBayLink.modernAddress ?? ''));
        const isVerifiedClaim =
          record.evidenceConfidence === 'verified' || record.transcriptionStatus === 'verified';

        if (isVerifiedClaim) {
          if (record.recordType !== 'numbering_bridge') {
            errors.push(
              `${loc}: verified modern bay link${isTarget962 ? ' (962 Leek Road / bay 13)' : ''} requires recordType "numbering_bridge"`
            );
          }
          if (!VALID_BRIDGE_TYPES.has(record.modernBayLink.bridgeArchiveType)) {
            errors.push(
              `${loc}: verified modern bay link requires a valid numbering-bridge archive type (tna_ir58_ir132, stoke_renumbering_schedule, or hmlr_title_register)`
            );
          }
          const hasBridgeSourceId =
            Array.isArray(record.sourceIds) &&
            record.sourceIds.some((id) => BRIDGE_SOURCE_IDS.has(id));
          if (!hasBridgeSourceId) {
            errors.push(
              `${loc}: verified modern bay link${isTarget962 ? ' for 962 Leek Road' : ''} must cite a numbering-bridge primary sourceId (${[...BRIDGE_SOURCE_IDS].join(', ')})`
            );
          }
        }
      }

      // Guardrail: no uncited legacy spans in verified resident records & ID year-suffix parity
      if (record?.recordType === 'resident_attestation' && record?.resident) {
        if (record?.evidenceConfidence === 'verified') {
          for (const field of [
            'attestedDateDisplay',
            'earliestAttested',
            'latestAttested',
            'biography',
          ]) {
            if (
              typeof record.resident[field] === 'string' &&
              UNCITED_LEGACY_SPAN_REGEX.test(record.resident[field])
            ) {
              errors.push(`${loc}.resident.${field}: contains uncited legacy date span`);
            }
          }
        }

        if (
          typeof record.resident.earliestAttested === 'string' &&
          typeof record.resident.latestAttested === 'string' &&
          record.resident.earliestAttested > record.resident.latestAttested
        ) {
          errors.push(
            `${loc}.resident: earliestAttested (${record.resident.earliestAttested}) must be <= latestAttested (${record.resident.latestAttested})`
          );
        }

        if (typeof record.id === 'string') {
          const earliestYear =
            typeof record.resident.earliestAttested === 'string'
              ? record.resident.earliestAttested.match(/^(\d{4})\b/)?.[1]
              : undefined;
          const latestYear =
            typeof record.resident.latestAttested === 'string'
              ? record.resident.latestAttested.match(/^(\d{4})\b/)?.[1]
              : undefined;
          const suffixRangeMatch = record.id.match(/-(\d{4})-(\d{4})$/);
          const suffixSingleMatch = !suffixRangeMatch ? record.id.match(/-(\d{4})$/) : null;

          if (suffixRangeMatch) {
            const [, idStart, idEnd] = suffixRangeMatch;
            if (earliestYear && idStart !== earliestYear) {
              errors.push(
                `${loc}: resident id year-suffix start (${idStart}) does not match earliestAttested year (${earliestYear})`
              );
            }
            if (latestYear && idEnd !== latestYear) {
              errors.push(
                `${loc}: resident id year-suffix end (${idEnd}) does not match latestAttested year (${latestYear})`
              );
            }
          } else if (suffixSingleMatch) {
            const [, idYear] = suffixSingleMatch;
            if (earliestYear && idYear !== earliestYear) {
              errors.push(
                `${loc}: resident id year-suffix (${idYear}) does not match earliestAttested year (${earliestYear})`
              );
            }
            if (latestYear && idYear !== latestYear) {
              errors.push(
                `${loc}: resident id year-suffix (${idYear}) does not match latestAttested year (${latestYear})`
              );
            }
          }
        }
      }
    });
  }

  // 4. Validate followUpTasks
  if (Array.isArray(dataset.followUpTasks)) {
    const followUpIds = new Set();
    dataset.followUpTasks.forEach((task, idx) => {
      const loc = `$.followUpTasks[${idx}] (${task?.id ?? 'unknown'})`;
      if (task?.id) {
        if (followUpIds.has(task.id)) {
          errors.push(`${loc}: duplicate followUpTask id "${task.id}"`);
        }
        followUpIds.add(task.id);
      }
      checkSourceIds(task?.sourceIds, loc);
      checkUrl(task?.sourceUrl, loc);
      if (typeof task?.sourceUrl === 'string' && task.sourceUrl.trim() && task?.repositoryCode) {
        try {
          const host = new URL(task.sourceUrl.trim()).hostname.toLowerCase();
          for (const rule of HOST_TO_EXPECTED_REPO_CODES) {
            if (rule.hostRegex.test(host) && !rule.expected.includes(task.repositoryCode)) {
              errors.push(
                `${loc}.repositoryCode: host "${host}" expects repositoryCode ${rule.expected.join(' or ')}, got "${task.repositoryCode}"`
              );
            }
          }
        } catch {
          // Malformed URL handled by schema/link checks
        }
      }
      for (const field of ['subject', 'archiveReference', 'sourceCitation', 'notes']) {
        if (typeof task?.[field] === 'string' && EXCLUDED_HOMONYM_REGEX.test(task[field])) {
          errors.push(
            `${loc}.${field}: contains excluded Norton Green / ST6 8PE / Lincolnshire homonym reference`
          );
        }
        if (typeof task?.[field] === 'string' && isModernPersonalBankruptcy(task[field])) {
          errors.push(
            `${loc}.${field}: contains excluded modern personal bankruptcy PII reference`
          );
        }
        checkExcludedTnaText(task?.[field], `${loc}.${field}`);
      }
    });
  }

  return errors;
}

export function validateSecondaryLeadsDataset(
  secondaryDataset,
  secondarySchema,
  archivalDataset = null
) {
  const errors = [];
  errors.push(...validateAgainstSchema(secondaryDataset, secondarySchema, secondarySchema, '$'));

  if (!secondaryDataset || typeof secondaryDataset !== 'object') {
    return errors;
  }

  const archivalRecordIds = new Set(
    Array.isArray(archivalDataset?.transcriptions)
      ? archivalDataset.transcriptions
          .filter(
            (r) => r?.transcriptionStatus === 'verified' || r?.evidenceConfidence === 'verified'
          )
          .map((r) => r?.id)
          .filter(Boolean)
      : []
  );

  if (Array.isArray(secondaryDataset.leads)) {
    const leadIds = new Set();
    secondaryDataset.leads.forEach((lead, idx) => {
      const loc = `$.leads[${idx}] (${lead?.id ?? 'unknown'})`;
      if (lead?.id) {
        if (leadIds.has(lead.id)) {
          errors.push(`${loc}: duplicate secondary lead id "${lead.id}"`);
        }
        leadIds.add(lead.id);
      }

      const gate = validateCandidateSecondaryLead(lead, {
        schema: secondarySchema,
        skipSchemaValidation: true,
      });
      for (const reason of gate.errors) {
        errors.push(`${loc}: ${reason}`);
      }

      if (
        lead?.promotedRecordId &&
        archivalDataset &&
        !archivalRecordIds.has(lead.promotedRecordId)
      ) {
        errors.push(
          `${loc}.promotedRecordId: "${lead.promotedRecordId}" does not exist in src/data/archivalRecords.json`
        );
      }
    });
  }

  return errors;
}

const CALDON_CANAL_STOCKTON_BROOK_CONTEXT_RE = /\bCaldon\s+Canal\b/i;
const STOCKTON_BROOK_ONLY_RE = /\bStockton\s+Brook\b/gi;

/**
 * Validates `src/data/imageManifest.json` entries (filename, title, caption,
 * alt, subject, location, source, archiveRef) against `EXCLUDED_HOMONYM_REGEX`,
 * honoring the explicit Caldon Canal corridor exception for Stockton Brook
 * lock-flight photographs (`stockton-brook-top-lock-group`).
 *
 * @param {unknown} manifest
 * @returns {string[]}
 */
export function validateImageManifestDataset(manifest) {
  const errors = [];
  if (!Array.isArray(manifest)) {
    errors.push('src/data/imageManifest.json: expected a top-level JSON array');
    return errors;
  }

  const stripDisambiguationCaveat = (text) =>
    text.replace(/\((?:exclude|distinct from)[^)]*\)/gi, '');

  const fieldsToCheck = [
    'file',
    'title',
    'caption',
    'alt',
    'subject',
    'location',
    'source',
    'archiveRef',
  ];

  manifest.forEach((entry, idx) => {
    if (!entry || typeof entry !== 'object') {
      errors.push(`$[${idx}]: expected an object`);
      return;
    }
    const label = `$[${idx}] (${entry.file ?? 'unknown'})`;
    const combinedContext = fieldsToCheck
      .map((f) => (typeof entry[f] === 'string' ? entry[f] : ''))
      .join(' ');
    const isCaldonCanalContext = CALDON_CANAL_STOCKTON_BROOK_CONTEXT_RE.test(combinedContext);

    for (const field of fieldsToCheck) {
      const raw = entry[field];
      if (typeof raw !== 'string' || !raw.trim()) continue;
      let cleaned = stripDisambiguationCaveat(raw).replace(/\s+/g, ' ');
      if (field === 'file') {
        cleaned = cleaned.replace(/[_-]+/g, ' ');
      }
      if (isCaldonCanalContext) {
        cleaned = cleaned.replace(STOCKTON_BROOK_ONLY_RE, ' ');
      }
      if (EXCLUDED_HOMONYM_REGEX.test(cleaned)) {
        const match = cleaned.match(EXCLUDED_HOMONYM_REGEX)?.[0] ?? 'excluded homonym';
        errors.push(`${label}.${field}: contains excluded homonym reference ("${match}")`);
      }
    }
  });

  return errors;
}

const MAX_STORY_SLIDER_AR_DELTA = 1.45;
const STORY_SLIDER_MAX_BEFORE_YEAR = 1995;
const STORY_SLIDER_MIN_AFTER_YEAR = 2000;

/**
 * Extracts `{ id, beforeFile, afterFile }` entries from `src/data/comparisonPairs.ts`
 * without executing TypeScript.
 *
 * @param {string} source
 * @returns {Map<string, { id: string, beforeFile: string, afterFile: string }>}
 */
export function parseComparisonPairsFromSource(source) {
  const pairs = new Map();
  const blockRe =
    /\{\s*id:\s*'([^']+)'[\s\S]*?beforeFile:\s*'([^']+)'[\s\S]*?afterFile:\s*'([^']+)'/g;
  for (const match of source.matchAll(blockRe)) {
    const [, id, beforeFile, afterFile] = match;
    if (!pairs.has(id)) {
      pairs.set(id, { id, beforeFile, afterFile });
    }
  }
  return pairs;
}

/**
 * Extracts all `{ storyId, pairId }` references from `STORY_SAME_PLACE_COMPARISONS`
 * in `src/data/storyNarrativePolish.ts`.
 *
 * @param {string} source
 * @returns {Array<{ storyId: string, pairId: string }>}
 */
export function parseStorySamePlacePairIdsFromSource(source) {
  const blockMatch = source.match(
    /export const STORY_SAME_PLACE_COMPARISONS[\s\S]*?=\s*\{([\s\S]*?)\n\};/
  );
  if (!blockMatch) return [];
  const body = blockMatch[1];
  const entries = [];
  const storyBlockRe = /^\s{2}'([^']+)':\s*\[([\s\S]*?)^\s{2}\],/gm;
  for (const storyMatch of body.matchAll(storyBlockRe)) {
    const [, storyId, listBody] = storyMatch;
    for (const pairMatch of listBody.matchAll(/pairId:\s*'([^']+)'/g)) {
      entries.push({ storyId, pairId: pairMatch[1] });
    }
  }
  return entries;
}

function parseSliderDateYears(dateStr) {
  if (typeof dateStr !== 'string' || !dateStr.trim()) return null;
  if (/\bundated\b/i.test(dateStr)) return null;
  const years = [...dateStr.matchAll(/(1[789]\d{2}|20\d{2})/g)].map((m) => Number(m[1]));
  if (years.length === 0) return null;
  return { min: Math.min(...years), max: Math.max(...years) };
}

/**
 * Validates every active pair referenced in `STORY_SAME_PLACE_COMPARISONS`
 * against `src/data/imageVariants.json` (`w`, `h`) and `src/data/imageManifest.json`
 * (`date`, `category`). Intentionally scoped to active in-story sliders so
 * orphaned pairs in `COMPARISON_PAIRS` are not rejected.
 *
 * @param {Array<{ storyId: string, pairId: string }>} activeSlots
 * @param {Map<string, { id: string, beforeFile: string, afterFile: string }>} pairsById
 * @param {Record<string, { w?: number, h?: number }>} imageVariants
 * @param {Array<{ file: string, date?: string, category?: string }>} imageManifest
 * @returns {string[]}
 */
export function validateStorySamePlaceSliders(
  activeSlots,
  pairsById,
  imageVariants,
  imageManifest
) {
  const errors = [];
  const manifestByFile = new Map(
    (Array.isArray(imageManifest) ? imageManifest : []).map((entry) => [entry.file, entry])
  );

  for (const slot of activeSlots) {
    const label = `STORY_SAME_PLACE_COMPARISONS[${slot.storyId}] -> ${slot.pairId}`;
    const pair = pairsById.get(slot.pairId);
    if (!pair) {
      errors.push(`${label}: pairId not found in COMPARISON_PAIRS`);
      continue;
    }

    const beforeVar = imageVariants?.[pair.beforeFile];
    const afterVar = imageVariants?.[pair.afterFile];
    const beforeMeta = manifestByFile.get(pair.beforeFile);
    const afterMeta = manifestByFile.get(pair.afterFile);

    if (!beforeVar?.w || !beforeVar.h) {
      errors.push(
        `${label}: missing dimensions in imageVariants.json for beforeFile "${pair.beforeFile}"`
      );
    }
    if (!afterVar?.w || !afterVar.h) {
      errors.push(
        `${label}: missing dimensions in imageVariants.json for afterFile "${pair.afterFile}"`
      );
    }

    if (beforeVar?.w && beforeVar?.h && afterVar?.w && afterVar?.h) {
      const beforeAr = beforeVar.w / beforeVar.h;
      const afterAr = afterVar.w / afterVar.h;
      const arDelta = Math.max(beforeAr / afterAr, afterAr / beforeAr);
      if (arDelta > MAX_STORY_SLIDER_AR_DELTA) {
        errors.push(
          `${label}: aspect-ratio delta ${arDelta.toFixed(3)}x exceeds ${MAX_STORY_SLIDER_AR_DELTA}x (${pair.beforeFile} ${beforeVar.w}x${beforeVar.h} vs ${pair.afterFile} ${afterVar.w}x${afterVar.h})`
        );
      }

      const beforeOrientation = beforeVar.w >= beforeVar.h ? 'landscape' : 'portrait';
      const afterOrientation = afterVar.w >= afterVar.h ? 'landscape' : 'portrait';
      if (beforeOrientation !== afterOrientation) {
        errors.push(
          `${label}: orientation mismatch (${beforeOrientation} ${pair.beforeFile} vs ${afterOrientation} ${pair.afterFile})`
        );
      }
    }

    if (!beforeMeta) {
      errors.push(`${label}: beforeFile "${pair.beforeFile}" missing from imageManifest.json`);
    }
    if (!afterMeta) {
      errors.push(`${label}: afterFile "${pair.afterFile}" missing from imageManifest.json`);
    }

    if (beforeMeta && afterMeta) {
      if (beforeMeta.linkageScope === 'wider_potteries_unpinned') {
        errors.push(
          `${label}: beforeFile "${pair.beforeFile}" has linkageScope "wider_potteries_unpinned" and must not be used in an in-story Then & Now slider`
        );
      }
      if (afterMeta.linkageScope === 'wider_potteries_unpinned') {
        errors.push(
          `${label}: afterFile "${pair.afterFile}" has linkageScope "wider_potteries_unpinned" and must not be used in an in-story Then & Now slider`
        );
      }

      const cats = new Set([beforeMeta.category, afterMeta.category]);
      if (cats.has('Maps & Aerials') && cats.has('Historic Photographs')) {
        errors.push(
          `${label}: incompatible categories ("${beforeMeta.category}" vs "${afterMeta.category}") — do not pair aerials/maps against ground photographs`
        );
      }

      const beforeYears = parseSliderDateYears(beforeMeta.date);
      const afterYears = parseSliderDateYears(afterMeta.date);
      if (!beforeYears) {
        errors.push(
          `${label}: beforeFile "${pair.beforeFile}" has unparseable or undated date "${beforeMeta.date ?? ''}"`
        );
      } else if (beforeYears.max >= STORY_SLIDER_MAX_BEFORE_YEAR) {
        errors.push(
          `${label}: beforeFile "${pair.beforeFile}" date "${beforeMeta.date}" must be historic (< ${STORY_SLIDER_MAX_BEFORE_YEAR})`
        );
      }

      if (!afterYears) {
        errors.push(
          `${label}: afterFile "${pair.afterFile}" has unparseable or undated date "${afterMeta.date ?? ''}"`
        );
      } else if (afterYears.min < STORY_SLIDER_MIN_AFTER_YEAR) {
        errors.push(
          `${label}: afterFile "${pair.afterFile}" date "${afterMeta.date}" must be modern (>= ${STORY_SLIDER_MIN_AFTER_YEAR})`
        );
      }
    }
  }

  return errors;
}

const LIME_KILN_PRIVATE_LEAK_REGEX =
  /\b(?:Trent Terrace|962 Leek Road|No\.\s*962|ST1\s*6AT)\b|#private\/962|view=private-962/i;

/**
 * Compute expected summary totals directly from `incidents[]` for offline parity verification.
 */
function computeExpectedLimeKilnSummary(incidents) {
  const bySeverity = { fatal: 0, serious: 0, slight: 0, damage_only: 0, unknown: 0 };
  const byReliabilityTier = {
    official: 0,
    corroborated_press: 0,
    eyewitness_social: 0,
    unverified_lead: 0,
  };
  const stats19Baseline = {
    collisions: 0,
    casualties: 0,
    vehicles: 0,
    fatal: 0,
    serious: 0,
    slight: 0,
    inDarkness: 0,
    wetDampIcy: 0,
  };
  let stats19Incidents = 0;
  let nonStats19Incidents = 0;
  let unverifiedLeads = 0;
  let totalCasualties = 0;
  let totalVehicles = 0;
  let inDarkness = 0;
  let wetDampIcy = 0;

  for (const inc of incidents) {
    bySeverity[inc.severity] = (bySeverity[inc.severity] ?? 0) + 1;
    byReliabilityTier[inc.reliabilityTier] = (byReliabilityTier[inc.reliabilityTier] ?? 0) + 1;
    totalCasualties += inc.casualties ?? 0;
    totalVehicles += inc.vehicles ?? 0;
    const isDark = inc.lightCondition === 'darkness';
    const isWet =
      inc.roadSurface === 'wet_damp' ||
      inc.roadSurface === 'frost_ice_snow' ||
      inc.roadSurface === 'flood';
    if (isDark) inDarkness += 1;
    if (isWet) wetDampIcy += 1;
    if (inc.stats19CollisionIndex) {
      stats19Incidents += 1;
      stats19Baseline.collisions += 1;
      stats19Baseline.casualties += inc.casualties ?? 0;
      stats19Baseline.vehicles += inc.vehicles ?? 0;
      if (inc.severity === 'fatal') stats19Baseline.fatal += 1;
      if (inc.severity === 'serious') stats19Baseline.serious += 1;
      if (inc.severity === 'slight') stats19Baseline.slight += 1;
      if (isDark) stats19Baseline.inDarkness += 1;
      if (isWet) stats19Baseline.wetDampIcy += 1;
    } else {
      nonStats19Incidents += 1;
    }
    if (inc.reliabilityTier === 'unverified_lead') {
      unverifiedLeads += 1;
    }
  }

  return {
    documentedIncidents: incidents.length,
    stats19Incidents,
    nonStats19Incidents,
    unverifiedLeads,
    totalCasualties,
    totalVehicles,
    bySeverity,
    byReliabilityTier,
    inDarkness,
    wetDampIcy,
    stats19Baseline,
  };
}

/**
 * Validates `src/data/limeKilnIncidents.json` offline against its schema,
 * deduplication invariants, `sourceIds` parity, summary parity, homonym /
 * modern personal bankruptcy guardrails, and strict `#private/962` isolation.
 */
export function validateLimeKilnIncidentsDataset(dataset, schema, definedSourceIds = new Set()) {
  const errors = [];
  if (!dataset || typeof dataset !== 'object' || Array.isArray(dataset)) {
    return ['root payload must be a JSON object'];
  }

  errors.push(...validateAgainstSchema(dataset, schema, schema, '$'));

  // Counting disclaimer must explicitly state that the true lifetime total is unknown
  const disclaimer = String(dataset.countingDisclaimer ?? '');
  if (!/unknown/i.test(disclaimer)) {
    errors.push(
      '$.countingDisclaimer: must explicitly state that the true lifetime accident total is unknown'
    );
  }

  const checkTextGuardrails = (text, label) => {
    const str = String(text ?? '');
    if (!str) return;
    if (LIME_KILN_PRIVATE_LEAK_REGEX.test(str)) {
      errors.push(`${label}: contains forbidden #private/962 or Trent Terrace reference`);
    }
    if (isExcludedHomonym(str) || EXCLUDED_HOMONYM_REGEX.test(str)) {
      errors.push(`${label}: contains excluded homonym reference`);
    }
    if (isModernPersonalBankruptcy(str)) {
      errors.push(`${label}: contains disallowed modern personal bankruptcy PII`);
    }
  };

  checkTextGuardrails(disclaimer, '$.countingDisclaimer');

  const seenIds = new Set();
  const seenStats19 = new Set();
  const incidents = Array.isArray(dataset.incidents) ? dataset.incidents : [];

  for (let i = 0; i < incidents.length; i += 1) {
    const inc = incidents[i];
    const p = `$.incidents[${i}]`;
    if (inc?.id) {
      if (seenIds.has(inc.id)) {
        errors.push(`${p}.id: duplicate incident id "${inc.id}"`);
      }
      seenIds.add(inc.id);
    }
    if (inc?.stats19CollisionIndex) {
      if (seenStats19.has(inc.stats19CollisionIndex)) {
        errors.push(
          `${p}.stats19CollisionIndex: duplicate STATS19 collision_index "${inc.stats19CollisionIndex}"`
        );
      }
      seenStats19.add(inc.stats19CollisionIndex);
    }
    checkTextGuardrails(inc?.summary, `${p}.summary`);
    checkTextGuardrails(inc?.statusNote, `${p}.statusNote`);
    for (let j = 0; j < (inc?.evidence?.length ?? 0); j += 1) {
      const ev = inc.evidence[j];
      const ep = `${p}.evidence[${j}]`;
      checkTextGuardrails(ev?.title, `${ep}.title`);
      checkTextGuardrails(ev?.notes, `${ep}.notes`);
      if (ev?.sourceId && definedSourceIds.size > 0 && !definedSourceIds.has(ev.sourceId)) {
        errors.push(`${ep}.sourceId: unknown sourceId "${ev.sourceId}"`);
      }
    }
  }

  for (let i = 0; i < (dataset.historicalSummaries?.length ?? 0); i += 1) {
    const item = dataset.historicalSummaries[i];
    const p = `$.historicalSummaries[${i}]`;
    checkTextGuardrails(item?.scope, `${p}.scope`);
    checkTextGuardrails(item?.summary, `${p}.summary`);
    checkTextGuardrails(
      item?.exclusionFromPerEventCountReason,
      `${p}.exclusionFromPerEventCountReason`
    );
    if (item?.sourceId && definedSourceIds.size > 0 && !definedSourceIds.has(item.sourceId)) {
      errors.push(`${p}.sourceId: unknown sourceId "${item.sourceId}"`);
    }
  }

  const seenApproachIds = new Set();
  for (let i = 0; i < (dataset.nearbyApproachContext?.length ?? 0); i += 1) {
    const item = dataset.nearbyApproachContext[i];
    const p = `$.nearbyApproachContext[${i}]`;
    if (item?.id) {
      if (seenApproachIds.has(item.id)) {
        errors.push(`${p}.id: duplicate nearbyApproachContext id "${item.id}"`);
      }
      seenApproachIds.add(item.id);
    }
    if (item?.stats19CollisionIndex && seenStats19.has(item.stats19CollisionIndex)) {
      errors.push(
        `${p}.stats19CollisionIndex: "${item.stats19CollisionIndex}" is already counted in incidents[]`
      );
    }
    checkTextGuardrails(item?.summary, `${p}.summary`);
    checkTextGuardrails(item?.exclusionReason, `${p}.exclusionReason`);
    for (let j = 0; j < (item?.evidence?.length ?? 0); j += 1) {
      const ev = item.evidence[j];
      const ep = `${p}.evidence[${j}]`;
      checkTextGuardrails(ev?.title, `${ep}.title`);
      checkTextGuardrails(ev?.notes, `${ep}.notes`);
      if (ev?.sourceId && definedSourceIds.size > 0 && !definedSourceIds.has(ev.sourceId)) {
        errors.push(`${ep}.sourceId: unknown sourceId "${ev.sourceId}"`);
      }
    }
  }

  for (let i = 0; i < (dataset.councilStudies?.length ?? 0); i += 1) {
    const item = dataset.councilStudies[i];
    const p = `$.councilStudies[${i}]`;
    checkTextGuardrails(item?.title, `${p}.title`);
    checkTextGuardrails(item?.keyFindings, `${p}.keyFindings`);
    if (item?.sourceId && definedSourceIds.size > 0 && !definedSourceIds.has(item.sourceId)) {
      errors.push(`${p}.sourceId: unknown sourceId "${item.sourceId}"`);
    }
  }

  for (let i = 0; i < (dataset.communityDiscussions?.length ?? 0); i += 1) {
    const item = dataset.communityDiscussions[i];
    const p = `$.communityDiscussions[${i}]`;
    checkTextGuardrails(item?.topic, `${p}.topic`);
    checkTextGuardrails(item?.framingNote, `${p}.framingNote`);
  }

  // Verify auto-derived summary parity
  if (dataset.summary && typeof dataset.summary === 'object') {
    const expected = computeExpectedLimeKilnSummary(incidents);
    if (JSON.stringify(dataset.summary) !== JSON.stringify(expected)) {
      errors.push(
        `$.summary: summary counts drifted from incidents[] (expected ${JSON.stringify(expected)}, got ${JSON.stringify(dataset.summary)})`
      );
    }
  }

  return errors;
}

function runCli() {
  const targetPath = process.argv[2]
    ? path.resolve(process.cwd(), process.argv[2])
    : DEFAULT_DATA_PATH;

  if (!fs.existsSync(DEFAULT_SCHEMA_PATH)) {
    console.error(`Missing schema file: ${DEFAULT_SCHEMA_PATH}`);
    process.exit(1);
  }
  if (!fs.existsSync(targetPath)) {
    console.error(`Missing archival records file: ${targetPath}`);
    process.exit(1);
  }

  let schema;
  let dataset;
  try {
    schema = JSON.parse(fs.readFileSync(DEFAULT_SCHEMA_PATH, 'utf8'));
    dataset = JSON.parse(fs.readFileSync(targetPath, 'utf8'));
  } catch (err) {
    console.error(`Failed to parse JSON: ${err.message}`);
    process.exit(1);
  }

  const parsedSources = parseSourceFiles([DEFAULT_OVERVIEW_SOURCES_PATH, DEFAULT_SOURCES_PATH]);
  const definedSourceIds = parsedSources.definedSourceIds;
  const errors = validateArchivalDataset(dataset, schema, definedSourceIds, parsedSources.entries);
  for (const dup of parsedSources.duplicateIds) {
    if (dup.firstSource === dup.duplicateSource) {
      errors.push(`Duplicate sourceId "${dup.id}" defined multiple times in ${dup.firstSource}`);
    } else {
      errors.push(
        `Duplicate sourceId "${dup.id}" defined in both ${dup.firstSource} and ${dup.duplicateSource}`
      );
    }
  }

  let secondaryLeadCount = 0;
  if (path.resolve(targetPath) === path.resolve(DEFAULT_DATA_PATH)) {
    if (!fs.existsSync(DEFAULT_SECONDARY_LEADS_SCHEMA_PATH)) {
      errors.push(`Missing secondary leads schema: ${DEFAULT_SECONDARY_LEADS_SCHEMA_PATH}`);
    } else if (!fs.existsSync(DEFAULT_SECONDARY_LEADS_PATH)) {
      errors.push(`Missing secondary leads dataset: ${DEFAULT_SECONDARY_LEADS_PATH}`);
    } else {
      try {
        const secondarySchema = JSON.parse(
          fs.readFileSync(DEFAULT_SECONDARY_LEADS_SCHEMA_PATH, 'utf8')
        );
        const secondaryDataset = JSON.parse(fs.readFileSync(DEFAULT_SECONDARY_LEADS_PATH, 'utf8'));
        const secondaryErrors = validateSecondaryLeadsDataset(
          secondaryDataset,
          secondarySchema,
          dataset
        );
        for (const err of secondaryErrors) {
          errors.push(`src/data/secondaryLeads.json ${err}`);
        }
        secondaryLeadCount = Array.isArray(secondaryDataset.leads)
          ? secondaryDataset.leads.length
          : 0;
      } catch (err) {
        errors.push(`Failed to parse secondaryLeads.json or schema: ${err.message}`);
      }
    }

    if (!fs.existsSync(DEFAULT_LIME_KILN_SCHEMA_PATH)) {
      errors.push(`Missing Lime Kiln incidents schema: ${DEFAULT_LIME_KILN_SCHEMA_PATH}`);
    } else if (!fs.existsSync(DEFAULT_LIME_KILN_PATH)) {
      errors.push(`Missing Lime Kiln incidents dataset: ${DEFAULT_LIME_KILN_PATH}`);
    } else {
      try {
        const limeKilnSchema = JSON.parse(fs.readFileSync(DEFAULT_LIME_KILN_SCHEMA_PATH, 'utf8'));
        const limeKilnDataset = JSON.parse(fs.readFileSync(DEFAULT_LIME_KILN_PATH, 'utf8'));
        const limeKilnErrors = validateLimeKilnIncidentsDataset(
          limeKilnDataset,
          limeKilnSchema,
          definedSourceIds
        );
        for (const err of limeKilnErrors) {
          errors.push(`src/data/limeKilnIncidents.json ${err}`);
        }
      } catch (err) {
        errors.push(`Failed to parse limeKilnIncidents.json or schema: ${err.message}`);
      }
    }
  }

  // Verify precomputed Overview summary values stay in sync with canonical archivalRecords.json
  if (
    path.resolve(targetPath) === path.resolve(DEFAULT_DATA_PATH) &&
    fs.existsSync(DEFAULT_OVERVIEW_DATA_PATH)
  ) {
    const overviewContent = fs.readFileSync(DEFAULT_OVERVIEW_DATA_PATH, 'utf8');
    const verifiedResidentRecords = (dataset.transcriptions ?? []).filter(
      (r) =>
        r.recordType === 'resident_attestation' &&
        r.transcriptionStatus === 'verified' &&
        r.evidenceConfidence === 'verified' &&
        typeof r.historicAddress?.numericOrder === 'number'
    );
    const nums = verifiedResidentRecords.map((r) => r.historicAddress.numericOrder);
    const years = verifiedResidentRecords.flatMap((r) => {
      const s = String(r.resident?.earliestAttested ?? '').match(/^(\d{4})\b/)?.[1];
      const e = String(r.resident?.latestAttested ?? '').match(/^(\d{4})\b/)?.[1];
      return [s, e].filter(Boolean).map(Number);
    });
    const expectedCount = verifiedResidentRecords.length;
    const expectedMin = nums.length > 0 ? Math.min(...nums) : 0;
    const expectedMax = nums.length > 0 ? Math.max(...nums) : 0;
    const expectedMinYear = years.length > 0 ? Math.min(...years) : 0;
    const expectedMaxYear = years.length > 0 ? Math.max(...years) : 0;
    const summaryMatch = overviewContent.match(
      /export const RESIDENT_SUMMARY\s*=\s*\{\s*count:\s*(\d+)\s*,\s*minNo:\s*(\d+)\s*,\s*maxNo:\s*(\d+)\s*,\s*minYear:\s*(\d+)\s*,\s*maxYear:\s*(\d+)\s*,?\s*\}/
    );
    if (!summaryMatch) {
      errors.push(
        'src/data/overviewData.ts: missing precomputed RESIDENT_SUMMARY literal with count, minNo, maxNo, minYear, maxYear'
      );
    } else if (
      Number(summaryMatch[1]) !== expectedCount ||
      Number(summaryMatch[2]) !== expectedMin ||
      Number(summaryMatch[3]) !== expectedMax ||
      Number(summaryMatch[4]) !== expectedMinYear ||
      Number(summaryMatch[5]) !== expectedMaxYear
    ) {
      errors.push(
        `src/data/overviewData.ts: RESIDENT_SUMMARY ({ count: ${summaryMatch[1]}, minNo: ${summaryMatch[2]}, maxNo: ${summaryMatch[3]}, minYear: ${summaryMatch[4]}, maxYear: ${summaryMatch[5]} }) is out of sync with archivalRecords.json ({ count: ${expectedCount}, minNo: ${expectedMin}, maxNo: ${expectedMax}, minYear: ${expectedMinYear}, maxYear: ${expectedMaxYear} })`
      );
    }

    const expectedAddress = dataset.property?.modernAddress;
    const expectedOsSheet = dataset.property?.osSheet;
    if (expectedAddress && !overviewContent.includes(`'${expectedAddress}'`)) {
      errors.push(
        `src/data/overviewData.ts: KEY_FACTS Modern Address out of sync with "${expectedAddress}"`
      );
    }
    if (expectedOsSheet && !overviewContent.includes(`'${expectedOsSheet}'`)) {
      errors.push(
        `src/data/overviewData.ts: KEY_FACTS OS 25-inch Sheet out of sync with "${expectedOsSheet}"`
      );
    }
  }

  // Verify src/data/imageManifest.json has zero excluded homonym references
  // and validate active STORY_SAME_PLACE_COMPARISONS sliders
  if (
    path.resolve(targetPath) === path.resolve(DEFAULT_DATA_PATH) &&
    fs.existsSync(DEFAULT_IMAGE_MANIFEST_PATH)
  ) {
    try {
      const imageManifest = JSON.parse(fs.readFileSync(DEFAULT_IMAGE_MANIFEST_PATH, 'utf8'));
      const manifestErrors = validateImageManifestDataset(imageManifest);
      for (const err of manifestErrors) {
        errors.push(`src/data/imageManifest.json ${err}`);
      }

      if (
        fs.existsSync(DEFAULT_IMAGE_VARIANTS_PATH) &&
        fs.existsSync(DEFAULT_COMPARISON_PAIRS_PATH) &&
        fs.existsSync(DEFAULT_STORY_POLISH_PATH)
      ) {
        const imageVariants = JSON.parse(fs.readFileSync(DEFAULT_IMAGE_VARIANTS_PATH, 'utf8'));
        const pairsById = parseComparisonPairsFromSource(
          fs.readFileSync(DEFAULT_COMPARISON_PAIRS_PATH, 'utf8')
        );
        const activeSlots = parseStorySamePlacePairIdsFromSource(
          fs.readFileSync(DEFAULT_STORY_POLISH_PATH, 'utf8')
        );
        const sliderErrors = validateStorySamePlaceSliders(
          activeSlots,
          pairsById,
          imageVariants,
          imageManifest
        );
        for (const err of sliderErrors) {
          errors.push(err);
        }
      }
    } catch (err) {
      errors.push(`Failed to parse imageManifest.json or slider sources: ${err.message}`);
    }
  }

  // Verify landingData.ts SOURCES_COUNT stays in sync with defined sources
  if (
    path.resolve(targetPath) === path.resolve(DEFAULT_DATA_PATH) &&
    fs.existsSync(DEFAULT_LANDING_DATA_PATH)
  ) {
    const landingContent = fs.readFileSync(DEFAULT_LANDING_DATA_PATH, 'utf8');
    const sourcesCountMatch = landingContent.match(/export const SOURCES_COUNT\s*=\s*(\d+)\s*;/);
    if (!sourcesCountMatch) {
      errors.push('src/data/landingData.ts: missing numeric SOURCES_COUNT export');
    } else if (Number(sourcesCountMatch[1]) !== definedSourceIds.size) {
      errors.push(
        `src/data/landingData.ts: SOURCES_COUNT (${sourcesCountMatch[1]}) does not match defined sources count (${definedSourceIds.size})`
      );
    }
  }

  if (errors.length > 0) {
    console.error(`Archival records validation failed with ${errors.length} error(s):`);
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  const verifiedResidents = dataset.transcriptions.filter(
    (r) =>
      r.recordType === 'resident_attestation' &&
      r.transcriptionStatus === 'verified' &&
      r.evidenceConfidence === 'verified'
  ).length;

  console.log(
    `Archival records validation passed: ${verifiedResidents} verified resident records, ${dataset.archives.length} archive ingestion templates, ${dataset.followUpTasks.length} follow-up tasks, ${secondaryLeadCount} quarantined secondary leads, 0 provenance errors.`
  );
}

if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) {
  runCli();
}
