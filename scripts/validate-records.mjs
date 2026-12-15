import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

export const DEFAULT_SCHEMA_PATH = path.join(ROOT, 'src', 'data', 'archivalRecords.schema.json');
export const DEFAULT_DATA_PATH = path.join(ROOT, 'src', 'data', 'archivalRecords.json');
export const DEFAULT_SOURCES_PATH = path.join(ROOT, 'src', 'data', 'sources.ts');
export const DEFAULT_OVERVIEW_DATA_PATH = path.join(ROOT, 'src', 'data', 'overviewData.ts');

const EXCLUDED_HOMONYM_REGEX = /\bST6\s*8PE\b|\bNorton\s+Green\b|\bBall\s+Lane\b/i;
const UNCITED_LEGACY_SPAN_REGEX = /1911[-–]1934\+|c\.\s*1912[-–]1947/i;
const DISALLOWED_DOMAIN_REGEX = /\bhttps?:\/\/(?:[a-z0-9-]+\.)*(?:wikipedia\.org|geni\.com)\b/i;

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

export function loadDefinedSourceIds(sourcesPath = DEFAULT_SOURCES_PATH) {
  const content = fs.readFileSync(sourcesPath, 'utf8');
  const defined = new Set();
  const regex = /^\s{2}([a-z0-9_]+)\s*:\s*\{/gm;
  let match;
  while ((match = regex.exec(content)) !== null) {
    defined.add(match[1]);
  }
  return defined;
}

function resolveRef(ref, rootSchema) {
  if (!ref.startsWith('#/')) {
    throw new Error(`Unsupported $ref "${ref}"`);
  }
  const parts = ref.slice(2).split('/');
  let current = rootSchema;
  for (const part of parts) {
    if (current == null || typeof current !== 'object' || !(part in current)) {
      throw new Error(`Unresolvable $ref "${ref}"`);
    }
    current = current[part];
  }
  return current;
}

function matchesType(value, expectedType) {
  if (expectedType === 'array') return Array.isArray(value);
  if (expectedType === 'object') return value !== null && typeof value === 'object' && !Array.isArray(value);
  if (expectedType === 'integer') return typeof value === 'number' && Number.isInteger(value);
  if (expectedType === 'number') return typeof value === 'number' && !Number.isNaN(value);
  if (expectedType === 'null') return value === null;
  return typeof value === expectedType;
}

export function validateAgainstSchema(value, schemaNode, rootSchema, instancePath = '$') {
  const errors = [];
  if (!schemaNode || typeof schemaNode !== 'object') return errors;

  const node = schemaNode.$ref ? resolveRef(schemaNode.$ref, rootSchema) : schemaNode;

  if (node.type !== undefined) {
    const allowedTypes = Array.isArray(node.type) ? node.type : [node.type];
    if (!allowedTypes.some((t) => matchesType(value, t))) {
      errors.push(`${instancePath}: expected type ${allowedTypes.join(' | ')}, got ${Array.isArray(value) ? 'array' : typeof value}`);
      return errors;
    }
  }

  if ('const' in node && value !== node.const) {
    errors.push(`${instancePath}: expected constant value ${JSON.stringify(node.const)}, got ${JSON.stringify(value)}`);
  }

  if (Array.isArray(node.enum) && !node.enum.includes(value)) {
    errors.push(`${instancePath}: value ${JSON.stringify(value)} is not in enum [${node.enum.join(', ')}]`);
  }

  if (typeof value === 'string') {
    if (typeof node.minLength === 'number' && value.length < node.minLength) {
      errors.push(`${instancePath}: string length ${value.length} is shorter than minLength ${node.minLength}`);
    }
    if (typeof node.pattern === 'string') {
      const re = new RegExp(node.pattern);
      if (!re.test(value)) {
        errors.push(`${instancePath}: string ${JSON.stringify(value)} does not match pattern ${node.pattern}`);
      }
    }
  }

  if (typeof value === 'number') {
    if (typeof node.minimum === 'number' && value < node.minimum) {
      errors.push(`${instancePath}: value ${value} is less than minimum ${node.minimum}`);
    }
    if (typeof node.maximum === 'number' && value > node.maximum) {
      errors.push(`${instancePath}: value ${value} exceeds maximum ${node.maximum}`);
    }
  }

  if (Array.isArray(value)) {
    if (typeof node.minItems === 'number' && value.length < node.minItems) {
      errors.push(`${instancePath}: array length ${value.length} is less than minItems ${node.minItems}`);
    }
    if (node.items) {
      value.forEach((item, idx) => {
        errors.push(...validateAgainstSchema(item, node.items, rootSchema, `${instancePath}[${idx}]`));
      });
    }
  }

  if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
    if (Array.isArray(node.required)) {
      for (const reqKey of node.required) {
        if (!(reqKey in value)) {
          errors.push(`${instancePath}: missing required property "${reqKey}"`);
        }
      }
    }

    if (node.properties) {
      for (const [propKey, propSchema] of Object.entries(node.properties)) {
        if (propKey in value) {
          errors.push(
            ...validateAgainstSchema(value[propKey], propSchema, rootSchema, `${instancePath}.${propKey}`)
          );
        }
      }
    }

    if (node.additionalProperties === false && node.properties) {
      for (const actualKey of Object.keys(value)) {
        if (!(actualKey in node.properties)) {
          errors.push(`${instancePath}: unexpected additional property "${actualKey}"`);
        }
      }
    }
  }

  if (node.not) {
    const subErrors = validateAgainstSchema(value, node.not, rootSchema, instancePath);
    if (subErrors.length === 0) {
      errors.push(`${instancePath}: value ${JSON.stringify(value)} matched disallowed "not" schema`);
    }
  }

  if (Array.isArray(node.allOf)) {
    for (const subSchema of node.allOf) {
      errors.push(...validateAgainstSchema(value, subSchema, rootSchema, instancePath));
    }
  }

  if (node.if) {
    const ifErrors = validateAgainstSchema(value, node.if, rootSchema, instancePath);
    if (ifErrors.length === 0 && node.then) {
      errors.push(...validateAgainstSchema(value, node.then, rootSchema, instancePath));
    } else if (ifErrors.length > 0 && node.else) {
      errors.push(...validateAgainstSchema(value, node.else, rootSchema, instancePath));
    }
  }

  return errors;
}

export function validateArchivalDataset(dataset, schema, definedSourceIds) {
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

  const checkUrl = (url, loc) => {
    if (!url) return;
    if (DISALLOWED_DOMAIN_REGEX.test(url)) {
      errors.push(`${loc}: disallowed secondary domain in URL "${url}"`);
    }
  };

  // 2. Validate archives templates & decisive offline archive coverage
  const allArchiveRefsText = [];
  if (Array.isArray(dataset.archives)) {
    const archiveIds = new Set();
    dataset.archives.forEach((archive, idx) => {
      const loc = `$.archives[${idx}] (${archive?.id ?? 'unknown'})`;
      if (archive?.id) {
        if (archiveIds.has(archive.id)) {
          errors.push(`${loc}: duplicate archive id "${archive.id}"`);
        }
        archiveIds.add(archive.id);
      }
      checkSourceIds(archive?.sourceIds, loc);
      checkUrl(archive?.sourceUrl, loc);
      allArchiveRefsText.push(archive?.archiveReference ?? '');
      if (Array.isArray(archive?.archiveReferences)) {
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

  // 3. Validate transcriptions
  if (Array.isArray(dataset.transcriptions)) {
    const recordIds = new Set();
    dataset.transcriptions.forEach((record, idx) => {
      const loc = `$.transcriptions[${idx}] (${record?.id ?? 'unknown'})`;
      if (record?.id) {
        if (recordIds.has(record.id)) {
          errors.push(`${loc}: duplicate transcription id "${record.id}"`);
        }
        recordIds.add(record.id);
      }

      if (!record?.sourceCitation || typeof record.sourceCitation !== 'string' || !record.sourceCitation.trim()) {
        errors.push(`${loc}: missing non-empty sourceCitation`);
      }
      checkSourceIds(record?.sourceIds, loc);
      checkUrl(record?.sourceUrl, loc);

      // Strict Norton Green / ST6 8PE exclusion across address, transcription, and notes
      for (const field of ['archiveReference', 'sourceCitation', 'transcriptionText', 'notes']) {
        if (typeof record?.[field] === 'string' && EXCLUDED_HOMONYM_REGEX.test(record[field])) {
          errors.push(`${loc}.${field}: contains excluded Norton Green / ST6 8PE homonym reference`);
        }
      }
      if (record?.historicAddress) {
        for (const field of ['addressAsRecorded', 'postcode', 'parish']) {
          if (
            typeof record.historicAddress[field] === 'string' &&
            EXCLUDED_HOMONYM_REGEX.test(record.historicAddress[field])
          ) {
            errors.push(`${loc}.historicAddress.${field}: contains excluded Norton Green / ST6 8PE address`);
          }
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
            Array.isArray(record.sourceIds) && record.sourceIds.some((id) => BRIDGE_SOURCE_IDS.has(id));
          if (!hasBridgeSourceId) {
            errors.push(
              `${loc}: verified modern bay link${isTarget962 ? ' for 962 Leek Road' : ''} must cite a numbering-bridge primary sourceId (${[...BRIDGE_SOURCE_IDS].join(', ')})`
            );
          }
        }
      }

      // Guardrail: no uncited legacy spans in verified resident records
      if (
        record?.recordType === 'resident_attestation' &&
        record?.evidenceConfidence === 'verified' &&
        record?.resident
      ) {
        for (const field of ['attestedDateDisplay', 'earliestAttested', 'latestAttested', 'biography']) {
          if (
            typeof record.resident[field] === 'string' &&
            UNCITED_LEGACY_SPAN_REGEX.test(record.resident[field])
          ) {
            errors.push(`${loc}.resident.${field}: contains uncited legacy date span`);
          }
        }
      }
    });
  }

  // 4. Validate followUpTasks
  if (Array.isArray(dataset.followUpTasks)) {
    dataset.followUpTasks.forEach((task, idx) => {
      const loc = `$.followUpTasks[${idx}] (${task?.id ?? 'unknown'})`;
      checkSourceIds(task?.sourceIds, loc);
      checkUrl(task?.sourceUrl, loc);
      for (const field of ['subject', 'archiveReference', 'sourceCitation', 'notes']) {
        if (typeof task?.[field] === 'string' && EXCLUDED_HOMONYM_REGEX.test(task[field])) {
          errors.push(`${loc}.${field}: contains excluded Norton Green / ST6 8PE homonym reference`);
        }
      }
    });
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

  const definedSourceIds = loadDefinedSourceIds(DEFAULT_SOURCES_PATH);
  const errors = validateArchivalDataset(dataset, schema, definedSourceIds);

  // Verify precomputed Overview summary values stay in sync with canonical archivalRecords.json
  if (path.resolve(targetPath) === path.resolve(DEFAULT_DATA_PATH) && fs.existsSync(DEFAULT_OVERVIEW_DATA_PATH)) {
    const overviewContent = fs.readFileSync(DEFAULT_OVERVIEW_DATA_PATH, 'utf8');
    const verifiedResidentRecords = (dataset.transcriptions ?? []).filter(
      (r) =>
        r.recordType === 'resident_attestation' &&
        r.transcriptionStatus === 'verified' &&
        r.evidenceConfidence === 'verified' &&
        typeof r.historicAddress?.numericOrder === 'number'
    );
    const nums = verifiedResidentRecords.map((r) => r.historicAddress.numericOrder);
    const expectedCount = verifiedResidentRecords.length;
    const expectedMin = nums.length > 0 ? Math.min(...nums) : 0;
    const expectedMax = nums.length > 0 ? Math.max(...nums) : 0;
    const summaryMatch = overviewContent.match(
      /export const RESIDENT_SUMMARY\s*=\s*\{\s*count:\s*(\d+)\s*,\s*minNo:\s*(\d+)\s*,\s*maxNo:\s*(\d+)\s*,?\s*\}/
    );
    if (!summaryMatch) {
      errors.push('src/data/overviewData.ts: missing precomputed RESIDENT_SUMMARY literal');
    } else if (
      Number(summaryMatch[1]) !== expectedCount ||
      Number(summaryMatch[2]) !== expectedMin ||
      Number(summaryMatch[3]) !== expectedMax
    ) {
      errors.push(
        `src/data/overviewData.ts: RESIDENT_SUMMARY ({ count: ${summaryMatch[1]}, minNo: ${summaryMatch[2]}, maxNo: ${summaryMatch[3]} }) is out of sync with archivalRecords.json ({ count: ${expectedCount}, minNo: ${expectedMin}, maxNo: ${expectedMax} })`
      );
    }

    const expectedAddress = dataset.property?.modernAddress;
    const expectedOsSheet = dataset.property?.osSheet;
    if (expectedAddress && !overviewContent.includes(`'${expectedAddress}'`)) {
      errors.push(`src/data/overviewData.ts: KEY_FACTS Modern Address out of sync with "${expectedAddress}"`);
    }
    if (expectedOsSheet && !overviewContent.includes(`'${expectedOsSheet}'`)) {
      errors.push(`src/data/overviewData.ts: KEY_FACTS OS 25-inch Sheet out of sync with "${expectedOsSheet}"`);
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
    `Archival records validation passed: ${verifiedResidents} verified resident records, ${dataset.archives.length} archive ingestion templates, ${dataset.followUpTasks.length} follow-up tasks, 0 provenance errors.`
  );
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  runCli();
}
