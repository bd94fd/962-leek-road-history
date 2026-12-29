import fs from 'node:fs';
import path from 'node:path';
import { wgs84ToOsgb36EastNorth } from '../src/utils/osgb.ts';
import { checkStorytellingIndexParity, loadTsModule } from './generate-storytelling-indexes.mjs';
import {
  collectActiveSourceIds,
  validateArchiveHomonymScreening,
  validateCrossStoryUniqueCovers,
  validateDossierLiveSummaryParity,
  validateDossierSection9Parity,
  validateLandingCounts,
  validatePr176StoriesUiRegressions,
  validatePublicIsolationAndWalkCopy,
  validateStatutoryHeritageStoryParity,
  validateStoryCoverPhotographicMedium,
  validateStoryLandmarkHistoricPhotoPairing,
  validateStoryNarrativePolish,
  validateTwoTabDocsParity,
  validateWiderPotteriesIsolation,
} from './lib/archive-parity.mjs';
import { validateComparisonPairsGeoProximity } from './lib/comparison-geo.mjs';
import { hydrateImageVariantsMap } from './lib/image-variant-hydration.mjs';
import { isExcludedBankruptcyReference } from './lib/ingestion-gate.mjs';
import { loadMediaCatalog, MEDIA_CATALOGS, resolveCatalogPath } from './lib/media-catalogs.mjs';
import {
  createDisallowedDomainUrlRegex,
  EXCLUDED_HOMONYM_RE,
  extractQuotedField,
  parseSourceFiles,
  parseSourcesContent,
  readSourcesRegistryContent,
} from './lib/provenance.mjs';
import { loadTsModules } from './lib/ts-module-loader.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');

const SOURCES_PATH = path.join(ROOT, 'src', 'data', 'sources.ts');
const OVERVIEW_SOURCES_PATH = path.join(ROOT, 'src', 'data', 'overviewSources.ts');
const OVERVIEW_DATA_PATH = path.join(ROOT, 'src', 'data', 'overviewData.ts');
const TIMELINE_DATA_PATH = path.join(ROOT, 'src', 'data', 'timelineData.ts');
const RESIDENTS_DATA_PATH = path.join(ROOT, 'src', 'data', 'residentsData.ts');
const PRICES_DATA_PATH = path.join(ROOT, 'src', 'data', 'pricesData.ts');
const CHECKLIST_DATA_PATH = path.join(ROOT, 'src', 'data', 'checklistData.ts');
const MAP_DATA_PATH = path.join(ROOT, 'src', 'data', 'mapData.ts');
const LANDMARK_INDEX_PATH = path.join(ROOT, 'src', 'data', 'landmarkIndex.ts');
const CORRIDOR_CENTER_PATH = path.join(ROOT, 'src', 'data', 'corridorCenter.ts');
const COMMONS_SOURCES_PATH = resolveCatalogPath(MEDIA_CATALOGS[0], ROOT);
const PASTTRACK_SOURCES_PATH = resolveCatalogPath(MEDIA_CATALOGS[1], ROOT);
const LOCAL_STORIES_PATH = path.join(ROOT, 'src', 'data', 'localStories.ts');
const LOCAL_STORIES_INDEX_PATH = path.join(ROOT, 'src', 'data', 'localStoriesIndex.ts');
const LANDING_DATA_PATH = path.join(ROOT, 'src', 'data', 'landingData.ts');
const EVIDENCE_LINKS_PATH = path.join(ROOT, 'src', 'data', 'evidenceLinkFiles.ts');
const OVERVIEW_EVIDENCE_PATH = path.join(ROOT, 'src', 'data', 'overviewEvidence.ts');
const HOUSE_PLATE_STUBS_PATH = path.join(ROOT, 'src', 'data', 'housePlateStubs.ts');
const IMAGE_VARIANTS_PATH = path.join(ROOT, 'src', 'data', 'imageVariants.json');
const COMPARISON_PAIRS_PATH = path.join(ROOT, 'src', 'data', 'comparisonPairs.ts');
const COMPARISON_PAIRS_INDEX_PATH = path.join(ROOT, 'src', 'data', 'comparisonPairsIndex.ts');
const TIMELINE_SPATIAL_LAYERS_PATH = path.join(ROOT, 'src', 'data', 'timelineSpatialLayers.ts');
const LEDGER_PATH = path.join(ROOT, 'src', 'data', 'terraceLedger.ts');
const DERIVE_HISTORY_PATH = path.join(ROOT, 'src', 'data', 'deriveHistory.ts');
const TYPES_PATH = path.join(ROOT, 'src', 'data', 'types.ts');
const MANIFEST_PATH = path.join(ROOT, 'src', 'data', 'imageManifest.json');
const APP_PATH = path.join(ROOT, 'src', 'App.tsx');
const COMPONENTS_DIR = path.join(ROOT, 'src', 'components');
const DOSSIER_PATH = path.join(ROOT, 'docs', '962_leek_road_dossier.md');
const PACKAGE_JSON_PATH = path.join(ROOT, 'package.json');
const README_PATH = path.join(ROOT, 'README.md');
const DESIGN_PATH = path.join(ROOT, 'DESIGN.md');
const AGENTS_PATH = path.join(ROOT, 'AGENTS.md');

const errors = [];
function addError(msg) {
  errors.push(msg);
}

const sourcesContent = readSourcesRegistryContent(SOURCES_PATH);
const overviewSourcesContent = fs.readFileSync(OVERVIEW_SOURCES_PATH, 'utf8');
const overviewContent = fs.readFileSync(OVERVIEW_DATA_PATH, 'utf8');
const timelineContent = fs.readFileSync(TIMELINE_DATA_PATH, 'utf8');
const residentsContent = fs.readFileSync(RESIDENTS_DATA_PATH, 'utf8');
const pricesContent = fs.readFileSync(PRICES_DATA_PATH, 'utf8');
const checklistContent = fs.readFileSync(CHECKLIST_DATA_PATH, 'utf8');
const mapDataContent = fs.readFileSync(MAP_DATA_PATH, 'utf8');
const landmarkIndexContent = fs.existsSync(LANDMARK_INDEX_PATH)
  ? fs.readFileSync(LANDMARK_INDEX_PATH, 'utf8')
  : '';
const corridorCenterContent = fs.existsSync(CORRIDOR_CENTER_PATH)
  ? fs.readFileSync(CORRIDOR_CENTER_PATH, 'utf8')
  : '';
const commonsSourcesContent = fs.existsSync(COMMONS_SOURCES_PATH)
  ? fs.readFileSync(COMMONS_SOURCES_PATH, 'utf8')
  : '';
const pastTrackSourcesContent = fs.existsSync(PASTTRACK_SOURCES_PATH)
  ? fs.readFileSync(PASTTRACK_SOURCES_PATH, 'utf8')
  : '';
const localStoriesContent = fs.readFileSync(LOCAL_STORIES_PATH, 'utf8');
const localStoriesIndexContent = fs.existsSync(LOCAL_STORIES_INDEX_PATH)
  ? fs.readFileSync(LOCAL_STORIES_INDEX_PATH, 'utf8')
  : '';
const landingDataContent = fs.existsSync(LANDING_DATA_PATH)
  ? fs.readFileSync(LANDING_DATA_PATH, 'utf8')
  : '';
const evidenceLinksContent = fs.readFileSync(EVIDENCE_LINKS_PATH, 'utf8');
const comparisonPairsContent = fs.readFileSync(COMPARISON_PAIRS_PATH, 'utf8');
const comparisonPairsIndexContent = fs.existsSync(COMPARISON_PAIRS_INDEX_PATH)
  ? fs.readFileSync(COMPARISON_PAIRS_INDEX_PATH, 'utf8')
  : '';
const timelineSpatialLayersContent = fs.readFileSync(TIMELINE_SPATIAL_LAYERS_PATH, 'utf8');
const ledgerContent = fs.readFileSync(LEDGER_PATH, 'utf8');
const deriveHistoryContent = fs.readFileSync(DERIVE_HISTORY_PATH, 'utf8');
const typesContent = fs.readFileSync(TYPES_PATH, 'utf8');
const manifestContent = fs.readFileSync(MANIFEST_PATH, 'utf8');
const appContent = fs.readFileSync(APP_PATH, 'utf8');
const dossierContent = fs.readFileSync(DOSSIER_PATH, 'utf8');
const packageJsonContent = fs.readFileSync(PACKAGE_JSON_PATH, 'utf8');
const readmeContent = fs.readFileSync(README_PATH, 'utf8');
const designContent = fs.readFileSync(DESIGN_PATH, 'utf8');
const agentsContent = fs.existsSync(AGENTS_PATH) ? fs.readFileSync(AGENTS_PATH, 'utf8') : '';

const dataModules = [
  ['src/data/overviewData.ts', overviewContent],
  ['src/data/landingData.ts', landingDataContent],
  ['src/data/timelineData.ts', timelineContent],
  ['src/data/residentsData.ts', residentsContent],
  ['src/data/pricesData.ts', pricesContent],
  ['src/data/checklistData.ts', checklistContent],
  ['src/data/mapData.ts', mapDataContent],
  ['src/data/localStories.ts', localStoriesContent],
  ['src/data/localStoriesIndex.ts', localStoriesIndexContent],
  ['src/data/comparisonPairs.ts', comparisonPairsContent],
  ['src/data/timelineSpatialLayers.ts', timelineSpatialLayersContent],
];

const componentFiles = fs.existsSync(COMPONENTS_DIR)
  ? fs
      .readdirSync(COMPONENTS_DIR)
      .filter((name) => name.endsWith('.tsx') || name.endsWith('.ts'))
      .map((name) => [
        `src/components/${name}`,
        fs.readFileSync(path.join(COMPONENTS_DIR, name), 'utf8'),
      ])
  : [];

// 1. Parse all defined SourceId keys across src/data/overviewSources.ts and src/data/sources.ts
const parsedOverviewSources = parseSourcesContent(
  overviewSourcesContent,
  'src/data/overviewSources.ts'
);
const parsedSources = parseSourcesContent(sourcesContent, 'src/data/sources.ts');
const mergedSources = parseSourceFiles([
  { path: OVERVIEW_SOURCES_PATH, label: 'src/data/overviewSources.ts' },
  { path: SOURCES_PATH, label: 'src/data/sources.ts' },
]);
const definedSourceIds = mergedSources.definedSourceIds;
if (parsedSources.definedSourceIds.size === 0) {
  addError('src/data/sources.ts: no SourceId entries found in SOURCES');
}
if (parsedOverviewSources.definedSourceIds.size === 0) {
  addError('src/data/overviewSources.ts: no SourceId entries found in OVERVIEW_SOURCES');
}
// 1b. Reject duplicate SourceId definitions within or across overviewSources.ts and sources.ts shards
for (const dup of mergedSources.duplicateIds) {
  if (dup.firstSource === dup.duplicateSource) {
    addError(`Duplicate SourceId "${dup.id}" defined multiple times in ${dup.firstSource}`);
  } else {
    addError(
      `Duplicate SourceId "${dup.id}" defined in both ${dup.firstSource} and ${dup.duplicateSource}`
    );
  }
}

// 2. Verify every SourceId referenced in data modules and terraceLedger.ts exists in SOURCES
function checkSourceIdReferences(content, fileLabel) {
  const arrayRegex = /\b(?:sourceIds|pendingSources)\s*:\s*\[([\s\S]*?)\]/g;
  let blockCount = 0;
  for (const m of content.matchAll(arrayRegex)) {
    blockCount += 1;
    const items = [...m[1].matchAll(/['"]([a-z0-9_]+)['"]/g)].map((x) => x[1]);
    if (items.length === 0) {
      addError(`${fileLabel}: empty sourceIds/pendingSources array at match #${blockCount}`);
    }
    for (const id of items) {
      if (!definedSourceIds.has(id)) {
        addError(`${fileLabel}: unknown SourceId "${id}" not defined in src/data/sources.ts`);
      }
    }
  }
  const singularRegex = /\bsourceId\s*:\s*['"]([a-z0-9_]+)['"]/g;
  for (const m of content.matchAll(singularRegex)) {
    blockCount += 1;
    const id = m[1];
    if (!definedSourceIds.has(id)) {
      addError(
        `${fileLabel}: unknown singular sourceId "${id}" not defined in src/data/sources.ts`
      );
    }
  }
  return blockCount;
}

let totalSourceBlocks =
  checkSourceIdReferences(ledgerContent, 'src/data/terraceLedger.ts') +
  checkSourceIdReferences(deriveHistoryContent, 'src/data/deriveHistory.ts');
for (const [label, content] of dataModules) {
  totalSourceBlocks += checkSourceIdReferences(content, label);
}

// 2b. Verify src/utils/sourceBacklinks.ts indexes every active dataset that cites SourceIds
{
  const backlinksPath = path.join(ROOT, 'src', 'utils', 'sourceBacklinks.ts');
  if (!fs.existsSync(backlinksPath)) {
    addError('src/utils/sourceBacklinks.ts: missing source backlink index module');
  } else {
    const backlinksContent = fs.readFileSync(backlinksPath, 'utf8');
    const requiredBacklinkDatasets = [
      'TIMELINE',
      'RESIDENTS',
      'MODERN_RESIDENTS',
      'SOLD_PRICES_962',
      'TERRACE_SALES',
      'TERRACE_EPC_ONLY',
      'KEY_FACTS',
      'AUDIT_CORRECTIONS',
      'VIDEOS',
      'GEOLOGY_SOURCE_IDS',
      'CHECKLIST',
      'FOLLOW_UP_TASKS',
      'UNCONFIRMED_LEADS',
      'ENRICHED_LOCAL_STORIES',
      'MAP_LANDMARKS',
      'STATUTORY_HERITAGE_RECORDS',
      'BGS_BOREHOLES',
      'HISTORIC_AERIAL_VIEWS',
      'GALLERY_ITEMS',
      'COMPARISON_PAIRS',
      'deriveArchiveSlots',
    ];
    for (const datasetSymbol of requiredBacklinkDatasets) {
      const symbolRe = new RegExp(`\\b${datasetSymbol}\\b`);
      if (!symbolRe.test(backlinksContent)) {
        addError(
          `src/utils/sourceBacklinks.ts: cited dataset "${datasetSymbol}" is not indexed in buildSourceBacklinkIndex()`
        );
      }
    }
    if (/\bsecondaryLeads\b/.test(backlinksContent)) {
      addError(
        'src/utils/sourceBacklinks.ts: must not index quarantined src/data/secondaryLeads.json'
      );
    }
  }
}

// 3. Verify zero wikipedia.org or geni.com URLs across data & dossier
const forbiddenDomainRegex = createDisallowedDomainUrlRegex();
for (const [label, text] of [
  ['src/data/sources.ts', sourcesContent],
  ['src/data/overviewSources.ts', overviewSourcesContent],
  ...dataModules,
  ['src/data/terraceLedger.ts', ledgerContent],
  ['docs/962_leek_road_dossier.md', dossierContent],
]) {
  const badMatches = text.match(forbiddenDomainRegex);
  if (badMatches) {
    addError(`${label}: found disallowed domain URL(s): ${badMatches.join(', ')}`);
  }
}

// 4. Factual consistency invariants: SOUTH_SPECS (21 bays, 962 at index 12 => bay 13) & NORTH_SPECS (20 bays)
const southMatch = ledgerContent.match(/const SOUTH_SPECS[\s\S]*?=\s*\[([\s\S]*?)\];/);
const northMatch = ledgerContent.match(/const NORTH_SPECS[\s\S]*?=\s*\[([\s\S]*?)\];/);
if (!southMatch || !northMatch) {
  addError('src/data/terraceLedger.ts: could not locate SOUTH_SPECS or NORTH_SPECS');
} else {
  const southLabels = [...southMatch[1].matchAll(/label:\s*'([^']+)'/g)].map((x) => x[1]);
  const northLabels = [...northMatch[1].matchAll(/label:\s*'([^']+)'/g)].map((x) => x[1]);
  if (southLabels.length !== 21) {
    addError(`src/data/terraceLedger.ts: expected 21 southern bays, got ${southLabels.length}`);
  }
  if (northLabels.length !== 20) {
    addError(`src/data/terraceLedger.ts: expected 20 northern bays, got ${northLabels.length}`);
  }
  const idx962 = southLabels.indexOf('962');
  if (idx962 !== 12) {
    addError(
      `src/data/terraceLedger.ts: expected 962 at 0-based index 12 (bay 13 from river), got ${idx962}`
    );
  }
}

// 4b. Terrace ledger single-source-of-truth invariants
if (/\bUNMAPPED_PRE1950S_HOUSEHOLDS\b/.test(ledgerContent)) {
  addError(
    'src/data/terraceLedger.ts: must not reintroduce duplicate UNMAPPED_PRE1950S_HOUSEHOLDS array (use archivalRecords.json via deriveHistory.ts)'
  );
}
if (/\bEXCLUDED_HOMONYMS\b/.test(ledgerContent)) {
  addError(
    'src/data/terraceLedger.ts: must not reintroduce duplicate EXCLUDED_HOMONYMS array (use archivalRecords.json via deriveHistory.ts)'
  );
}
if (
  !/from\s+['"]\.\/bayNumberingBridge\.json['"]/.test(ledgerContent) &&
  (!/from\s+['"]\.\/deriveHistory['"]/.test(ledgerContent) ||
    !/\bderiveBayNumberingBridge\s*\(/.test(ledgerContent))
) {
  addError(
    'src/data/terraceLedger.ts: must derive bay numbering bridges via prebuilt ./bayNumberingBridge.json (or deriveBayNumberingBridge from ./deriveHistory)'
  );
}

// 5. No stale off-by-one river-end counting phrases (outside disproven audit premise lines)
const staleRiverCountRegex =
  /\b12th\s+(?:house|plot|bay|door)\s+(?:from\s+the\s+river|from\s+river)|\b12\s+doors\s+north\s+from\s+the\s+river/i;
for (const [label, text] of [
  ...dataModules,
  ['src/App.tsx', appContent],
  ...componentFiles,
  ['docs/962_leek_road_dossier.md', dossierContent],
]) {
  const lines = text.split(/\r?\n/);
  lines.forEach((line, i) => {
    if (staleRiverCountRegex.test(line)) {
      // Allow explicit disproven premise lines in audit table
      if (
        /premise:|Original Brief|making 962 the 12th bay from the river|so 962 is the 12th bay from the river/i.test(
          line
        )
      ) {
        return;
      }
      addError(
        `${label}:${i + 1}: stale off-by-one river-end counting phrase: "${line.trim().slice(0, 120)}"`
      );
    }
  });
}

// 6. Verify 1018 EPC area is 81 m², 994 EPC record, expired EPC flags, and unit-mix wording
const row1018Match = pricesContent.match(/houseNo:\s*'1018'[\s\S]*?\}/);
if (!row1018Match?.[0].includes('81 m²')) {
  addError(
    "src/data/pricesData.ts: TERRACE_SALES entry for 1018 must state '81 m²' official EPC area"
  );
}

for (const requiredHouse of ['990', '994', '996', '1000', '1012']) {
  const reqMatch = pricesContent.match(new RegExp(`houseNo:\\s*'${requiredHouse}'[\\s\\S]*?\\}`));
  if (!reqMatch) {
    addError(
      `src/data/pricesData.ts: TERRACE_SALES must include HMLR-recorded house ${requiredHouse}`
    );
  }
}

const row994Match = pricesContent.match(/houseNo:\s*'994'[\s\S]*?\}/);
if (
  !row994Match?.[0].includes('76 m²') ||
  !row994Match[0].includes('E (53)') ||
  !/epcStatus:\s*'expired'/.test(row994Match[0]) ||
  !row994Match[0].includes("'epc_994'")
) {
  addError(
    "src/data/pricesData.ts: TERRACE_SALES entry for 994 must state '76 m²', 'E (53)', epcStatus: 'expired', and sourceId 'epc_994'"
  );
}

for (const expiredHouse of ['940', '968', '972', '978', '982', '994', '996', '1000']) {
  const rowMatch = pricesContent.match(new RegExp(`houseNo:\\s*'${expiredHouse}'[\\s\\S]*?\\}`));
  if (!rowMatch || !/epcStatus:\s*'expired'/.test(rowMatch[0])) {
    addError(
      `src/data/pricesData.ts: TERRACE_SALES entry for ${expiredHouse} must set epcStatus: 'expired'`
    );
  }
}

for (const noEpcHouse of ['958', '1012']) {
  const noEpcMatch = pricesContent.match(new RegExp(`houseNo:\\s*'${noEpcHouse}'[\\s\\S]*?\\}`));
  if (!noEpcMatch || !/epcStatus:\s*'none'/.test(noEpcMatch[0])) {
    addError(
      `src/data/pricesData.ts: TERRACE_SALES entry for ${noEpcHouse} must set epcStatus: 'none'`
    );
  }
}

// 6b. Enforce epcValidUntil on all active/expired TERRACE_SALES rows & Dossier Section 15 parity
const terraceSalesMatch = pricesContent.match(
  /export const TERRACE_SALES[\s\S]*?=\s*\[([\s\S]*?)\];/
);
const terraceSalesRows = new Map();
if (!terraceSalesMatch) {
  addError('src/data/pricesData.ts: could not locate TERRACE_SALES array');
} else {
  const rowBlocks = terraceSalesMatch[1].match(/\{[\s\S]*?\}/g) ?? [];
  for (const block of rowBlocks) {
    const houseMatch = block.match(/houseNo:\s*'([^']+)'/);
    if (!houseMatch) continue;
    const houseNo = houseMatch[1];
    const epcStatus = block.match(/epcStatus:\s*'([^']+)'/)?.[1];
    const epcValidUntil = block.match(/epcValidUntil:\s*'([^']+)'/)?.[1];
    terraceSalesRows.set(houseNo, { epcStatus, epcValidUntil });

    if ((epcStatus === 'active' || epcStatus === 'expired') && !epcValidUntil) {
      addError(
        `src/data/pricesData.ts: TERRACE_SALES entry for ${houseNo} (epcStatus: '${epcStatus}') must declare non-empty epcValidUntil`
      );
    }
  }
}

const section15Match = dossierContent.match(
  /### Full Terrace Benchmark[\s\S]*?(\| House No\.[\s\S]*?)(?:\n\*\(Note:|\n---)/
);
if (!section15Match) {
  addError(
    'docs/962_leek_road_dossier.md: could not locate Section 15 Full Terrace Benchmark table'
  );
} else {
  const dossierHouses = new Map();
  const tableLines = section15Match[1].split(/\r?\n/);
  for (const line of tableLines) {
    const rowMatch = line.match(/^\|\s*\*\*(\d+[a-z]?)\*\*\s*\|([^|]*)\|/);
    if (!rowMatch) continue;
    dossierHouses.set(rowMatch[1], { epcCell: rowMatch[2].trim(), fullRow: line });
  }

  for (const [houseNo, meta] of terraceSalesRows.entries()) {
    const dossierRow = dossierHouses.get(houseNo);
    if (dossierRow === undefined) {
      addError(
        `docs/962_leek_road_dossier.md: Section 15 benchmark table is missing TERRACE_SALES house "${houseNo}"`
      );
      continue;
    }
    const { epcCell, fullRow } = dossierRow;
    if (meta.epcStatus === 'expired' && !/expired/i.test(epcCell)) {
      addError(
        `docs/962_leek_road_dossier.md: Section 15 row for house "${houseNo}" must mark EPC as expired`
      );
    }
    if (meta.epcStatus === 'active' || meta.epcStatus === 'expired') {
      if (meta.epcValidUntil && !epcCell.includes(meta.epcValidUntil)) {
        addError(
          `docs/962_leek_road_dossier.md: Section 15 row for house "${houseNo}" is missing epcValidUntil "${meta.epcValidUntil}"`
        );
      }
      if (
        !/https:\/\/find-energy-certificate\.service\.gov\.uk\/energy-certificate\//.test(fullRow)
      ) {
        addError(
          `docs/962_leek_road_dossier.md: Section 15 row for certificated house "${houseNo}" is missing a GOV.UK EPC certificate link`
        );
      }
    }
    const dateInCell = epcCell.match(
      /(?:valid until|expired\*\*)\s+(\d{1,2}\s+[A-Z][a-z]{2}\s+\d{4})/i
    )?.[1];
    if (dateInCell && meta.epcValidUntil && dateInCell !== meta.epcValidUntil) {
      addError(
        `EPC date mismatch for house ${houseNo}: dossier Section 15 has "${dateInCell}" but pricesData.ts has "${meta.epcValidUntil}"`
      );
    }
  }
  for (const houseNo of dossierHouses.keys()) {
    if (!terraceSalesRows.has(houseNo)) {
      addError(
        `src/data/pricesData.ts: TERRACE_SALES is missing Dossier Section 15 house "${houseNo}"`
      );
    }
  }
}

// 6c. Validate mapData.ts gridRef <-> gridSquare <-> lat/lon consistency & compass bearings
function deriveGridSquare(gridRef) {
  const m = String(gridRef || '')
    .trim()
    .match(/^([A-Z]{2})\s*(\d{3,5})\s*(\d{3,5})$/);
  if (!m) return null;
  return `${m[1]}${m[2].slice(0, 2)}${m[3].slice(0, 2)}`;
}

function parseSjGridRefCentre(gridRef) {
  const m = String(gridRef || '')
    .trim()
    .match(/^SJ\s*(\d{3,5})\s*(\d{3,5})$/);
  if (!m || m[1].length !== m[2].length) return null;
  const digits = m[1].length;
  const scale = 10 ** (5 - digits);
  return {
    easting: 300000 + Number(m[1]) * scale + scale / 2,
    northing: 300000 + Number(m[2]) * scale + scale / 2,
    resolutionMeters: scale,
  };
}

function computeBearingDeg(lat1, lon1, lat2, lon2) {
  const rad = Math.PI / 180;
  const phi1 = lat1 * rad;
  const phi2 = lat2 * rad;
  const dLon = (lon2 - lon1) * rad;
  const y = Math.sin(dLon) * Math.cos(phi2);
  const x = Math.cos(phi1) * Math.sin(phi2) - Math.sin(phi1) * Math.cos(phi2) * Math.cos(dLon);
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}

const landmarkIndexById = new Map();
if (landmarkIndexContent) {
  const indexArrayMatch = landmarkIndexContent.match(
    /export const LANDMARK_INDEX[\s\S]*?=\s*(\[[\s\S]*?\n\]);/
  );
  if (indexArrayMatch) {
    try {
      const parsedIndex = JSON.parse(indexArrayMatch[1]);
      for (const entry of parsedIndex) {
        if (entry?.id) landmarkIndexById.set(entry.id, entry);
      }
    } catch {
      // Fall back to regex extraction if landmarkIndex.ts is formatted with JS object syntax
      for (const block of indexArrayMatch[1].split(/\n {2}\{\n/).slice(1)) {
        const id = block.match(/["']?id["']?:\s*["']([^"']+)["']/)?.[1];
        if (!id) continue;
        const lat = Number(block.match(/["']?lat["']?:\s*([\d.-]+)/)?.[1]);
        const lon = Number(block.match(/["']?lon["']?:\s*([\d.-]+)/)?.[1]);
        const imageFile = block.match(/["']?imageFile["']?:\s*["']([^"']+)["']/)?.[1];
        landmarkIndexById.set(id, { id, lat, lon, imageFile });
      }
    }
  }
}

const mapLandmarksBlockMatch =
  mapDataContent.match(/const RAW_MAP_LANDMARKS[\s\S]*?=\s*\[([\s\S]*?)\n\];/) ??
  mapDataContent.match(/export const MAP_LANDMARKS[\s\S]*?=\s*\[([\s\S]*?)\n\];/);
const mapLandmarkIds = new Set();
const parsedMapLandmarks = [];
if (!mapLandmarksBlockMatch) {
  addError('src/data/mapData.ts: could not locate RAW_MAP_LANDMARKS or MAP_LANDMARKS array');
} else {
  const landmarkBlocks = mapLandmarksBlockMatch[1].split(/\n {2}\{\n/).slice(1);
  const corridorSourceText = corridorCenterContent || mapDataContent;
  const corridorLat = Number(
    corridorSourceText.match(/CORRIDOR_CENTER\s*=\s*\{[\s\S]*?lat:\s*([\d.-]+)/)?.[1] ?? 53.0258
  );
  const corridorLon = Number(
    corridorSourceText.match(/CORRIDOR_CENTER\s*=\s*\{[\s\S]*?lon:\s*([\d.-]+)/)?.[1] ?? -2.1538
  );
  for (const block of landmarkBlocks) {
    const id = block.match(/\bid:\s*'([^']+)'/)?.[1];
    if (!id) continue;
    mapLandmarkIds.add(id);
    const indexed = landmarkIndexById.get(id);
    const lat = Number(block.match(/\blat:\s*([\d.-]+)/)?.[1] ?? indexed?.lat);
    const lon = Number(block.match(/\blon:\s*([\d.-]+)/)?.[1] ?? indexed?.lon);
    const gridRef = block.match(/\bgridRef:\s*'([^']+)'/)?.[1];
    const gridSquare = block.match(/\bgridSquare:\s*'([^']+)'/)?.[1];
    const era = block.match(/\bera:\s*'([^']+)'/)?.[1] ?? '';
    const summary = extractQuotedField(block, 'summary') ?? '';
    const imageFile = block.match(/\bimageFile:\s*'([^']+)'/)?.[1] ?? indexed?.imageFile;
    parsedMapLandmarks.push({ id, lat, lon, gridRef, gridSquare, era, summary, imageFile });

    if (gridRef && gridSquare) {
      const expectedSquare = deriveGridSquare(gridRef);
      if (!expectedSquare) {
        addError(`src/data/mapData.ts (${id}): invalid OS gridRef "${gridRef}"`);
      } else if (gridSquare !== expectedSquare) {
        addError(
          `src/data/mapData.ts (${id}): gridSquare "${gridSquare}" does not match gridRef "${gridRef}" (expected "${expectedSquare}")`
        );
      }
      if (Number.isFinite(lat) && Number.isFinite(lon)) {
        const refCentre = parseSjGridRefCentre(gridRef);
        if (refCentre) {
          const { easting, northing } = wgs84ToOsgb36EastNorth(lat, lon);
          const distM = Math.hypot(easting - refCentre.easting, northing - refCentre.northing);
          const maxTolerance = Math.max(150, refCentre.resolutionMeters * 1.5);
          if (distM > maxTolerance) {
            addError(
              `src/data/mapData.ts (${id}): lat/lon (${lat}, ${lon}) projects ${Math.round(distM)}m from gridRef "${gridRef}" (max ${maxTolerance}m)`
            );
          }
        }
      }
    }

    if (Number.isFinite(lat) && Number.isFinite(lon) && summary) {
      const bearing = computeBearingDeg(corridorLat, corridorLon, lat, lon);
      if (/\bdue north\b/i.test(summary) && !(bearing <= 35 || bearing >= 325)) {
        addError(
          `src/data/mapData.ts (${id}): summary claims "due north" but bearing from CORRIDOR_CENTER is ${Math.round(bearing)}°`
        );
      }
      if (/\bdue south\b/i.test(summary) && !(bearing >= 145 && bearing <= 215)) {
        addError(
          `src/data/mapData.ts (${id}): summary claims "due south" but bearing from CORRIDOR_CENTER is ${Math.round(bearing)}°`
        );
      }
      if (/\bdue east\b/i.test(summary) && !(bearing >= 55 && bearing <= 125)) {
        addError(
          `src/data/mapData.ts (${id}): summary claims "due east" but bearing from CORRIDOR_CENTER is ${Math.round(bearing)}°`
        );
      }
      if (/\bdue west\b/i.test(summary) && !(bearing >= 235 && bearing <= 305)) {
        addError(
          `src/data/mapData.ts (${id}): summary claims "due west" but bearing from CORRIDOR_CENTER is ${Math.round(bearing)}°`
        );
      }
    }
  }
}

const mapGridPairRegex = /gridRef:\s*'([^']+)'[\s\S]{0,160}?gridSquare:\s*'([^']+)'/g;
let mapGridCount = 0;
for (const gridMatch of mapDataContent.matchAll(mapGridPairRegex)) {
  mapGridCount += 1;
  const [, gridRef, gridSquare] = gridMatch;
  const expectedSquare = deriveGridSquare(gridRef);
  if (!expectedSquare) {
    addError(`src/data/mapData.ts: invalid OS gridRef "${gridRef}"`);
  } else if (gridSquare !== expectedSquare) {
    addError(
      `src/data/mapData.ts: gridSquare "${gridSquare}" does not match gridRef "${gridRef}" (expected "${expectedSquare}")`
    );
  }
}
const usesComputedOsGrid = mapDataContent.includes('wgs84ToOsGrid(');
if (mapGridCount === 0 && !usesComputedOsGrid) {
  addError(
    'src/data/mapData.ts: expected either literal gridRef/gridSquare pairs or wgs84ToOsGrid() derivation'
  );
}

// 6d. Validate slug-keyed TIMELINE_EVIDENCE keys against TIMELINE.id & monotonic chronology
const timelineIdSet = new Set();
const timelineIdRegex = /\bid:\s*'([a-z0-9-]+)'/g;
for (const tlMatch of timelineContent.matchAll(timelineIdRegex)) {
  if (timelineIdSet.has(tlMatch[1])) {
    addError(`src/data/timelineData.ts: duplicate TimelineEvent id "${tlMatch[1]}"`);
  }
  timelineIdSet.add(tlMatch[1]);
}
if (timelineIdSet.size === 0) {
  addError('src/data/timelineData.ts: no TimelineEvent id slugs found');
}

function parseTimelineStartYear(rawYear) {
  const maMatch = rawYear.match(/~?(\d+(?:\.\d+)?)(?:\s*[–-]\s*\d+(?:\.\d+)?)?\s*Ma\b/i);
  if (maMatch) return -Number(maMatch[1]) * 1_000_000;
  const bcMatch = rawYear.match(/\b(\d{1,4})(?:\s*[–-]\s*\d{1,4})?\s*B\.?C\.?E?\b/i);
  if (bcMatch) return -Number(bcMatch[1]);
  const centuryAdMatch = rawYear.match(
    /\b(\d{1,2})(?:st|nd|rd|th)(?:\s*[–-]\s*\d{1,2}(?:st|nd|rd|th))?\s*c\.?\s*A\.?D\.?\b/i
  );
  if (centuryAdMatch) return (Number(centuryAdMatch[1]) - 1) * 100 + 1;
  const preYearMatch = rawYear.match(/\bPre[-–\s]+(\d{3,4})\b/i);
  if (preYearMatch) return Number(preYearMatch[1]) - 1;
  const fourDigitMatch = rawYear.match(/\b(\d{4})\b/);
  if (fourDigitMatch) return Number(fourDigitMatch[1]);
  return Number.NaN;
}

let prevTimelineYear = -Infinity;
for (const yearMatch of timelineContent.matchAll(/\byear:\s*'([^']+)'/g)) {
  const startYear = parseTimelineStartYear(yearMatch[1]);
  if (!Number.isFinite(startYear)) {
    addError(
      `src/data/timelineData.ts: could not parse chronology start year from "${yearMatch[1]}"`
    );
    continue;
  }
  if (startYear < prevTimelineYear) {
    addError(
      `src/data/timelineData.ts: non-chronological TIMELINE entry "${yearMatch[1]}" (start year ${startYear} < previous ${prevTimelineYear})`
    );
  }
  prevTimelineYear = startYear;
}

const TIMELINE_ERA_BOUNDS = {
  'Deep Time & Early': { min: -Infinity, max: 1065 },
  Medieval: { min: 1066, max: 1485 },
  'Tudor & Stuart': { min: 1485, max: 1714 },
  Georgian: { min: 1714, max: 1837 },
  Victorian: { min: 1837, max: 1901 },
  'Edwardian & WWI': { min: 1900, max: 1918 },
  'Interwar & WWII': { min: 1919, max: 1945 },
  'Post-War': { min: 1945, max: 1979 },
  Modern: { min: 1980, max: 2035 },
};

for (const evMatch of timelineContent.matchAll(
  /\bid:\s*'([a-z0-9-]+)'[\s\S]*?\byear:\s*'([^']+)'[\s\S]*?\bera:\s*'([^']+)'/g
)) {
  const [, evId, rawYear, era] = evMatch;
  const startYear = parseTimelineStartYear(rawYear);
  const bounds = TIMELINE_ERA_BOUNDS[era];
  if (bounds && Number.isFinite(startYear)) {
    if (startYear < bounds.min || startYear > bounds.max) {
      addError(
        `src/data/timelineData.ts (${evId}): era "${era}" expects start year in [${bounds.min}, ${bounds.max}], got ${startYear} ("${rawYear}")`
      );
    }
  }
}

const timelineErasMatch = typesContent.match(
  /export const TIMELINE_ERAS\s*=\s*\[([\s\S]*?)\]\s*as const;/
);
if (timelineErasMatch) {
  const declaredEras = [...timelineErasMatch[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
  const usedEras = new Set([...timelineContent.matchAll(/\bera:\s*'([^']+)'/g)].map((m) => m[1]));
  for (const era of declaredEras) {
    if (!usedEras.has(era)) {
      addError(`src/data/timelineData.ts: TIMELINE has no events for declared era "${era}"`);
    }
  }
}

const section9Match = dossierContent.match(
  /## 9\. (?:Chronological Timeline|Timeline of the Site[^\n]*)([\s\S]*?)(?:\n## \d+\.|\n---)/
);
if (section9Match) {
  let prevDossierYear = -Infinity;
  for (const line of section9Match[1].split(/\r?\n/)) {
    const rowMatch = line.match(/^\|\s*\*\*([^*|]+)\*\*\s*\|/);
    if (!rowMatch) continue;
    const startYear = parseTimelineStartYear(rowMatch[1]);
    if (Number.isFinite(startYear)) {
      if (startYear < prevDossierYear) {
        addError(
          `docs/962_leek_road_dossier.md: Section 9 non-chronological row "${rowMatch[1].trim()}" (start year ${startYear} < previous ${prevDossierYear})`
        );
      }
      prevDossierYear = startYear;
    }
  }
}

const timelineEvidenceBlock = evidenceLinksContent.match(
  /export const TIMELINE_EVIDENCE[\s\S]*?=\s*\{([\s\S]*?)\n\};/
);
if (!timelineEvidenceBlock) {
  addError('src/data/evidenceLinks.ts: could not locate TIMELINE_EVIDENCE');
} else {
  const keyRegex = /^\s*'([a-z0-9-]+)'\s*:/gm;
  const linkedTimelineIds = new Set();
  for (const kMatch of timelineEvidenceBlock[1].matchAll(keyRegex)) {
    linkedTimelineIds.add(kMatch[1]);
    if (!timelineIdSet.has(kMatch[1])) {
      addError(
        `src/data/evidenceLinks.ts: TIMELINE_EVIDENCE key "${kMatch[1]}" does not match any id in TIMELINE`
      );
    }
  }
  for (const tlId of timelineIdSet) {
    if (!linkedTimelineIds.has(tlId)) {
      addError(`src/data/evidenceLinks.ts: TIMELINE_EVIDENCE is missing entry for "${tlId}"`);
    }
  }
}

for (const [label, text] of [...dataModules, ['docs/962_leek_road_dossier.md', dossierContent]]) {
  if (/28\s+certificated\s+houses/i.test(text)) {
    addError(
      `${label}: found inaccurate phrase "28 certificated houses" (should state 28 certificated properties: 26 houses, 1 flat at 938a, 1 shop at 938)`
    );
  }
}

// 7. Verify no ST6 8PE / Norton Green records in verified RESIDENTS & archivalRecords.json parity
const ARCHIVAL_RECORDS_PATH = path.join(ROOT, 'src', 'data', 'archivalRecords.json');
if (!fs.existsSync(ARCHIVAL_RECORDS_PATH)) {
  addError('src/data/archivalRecords.json: missing canonical archival dataset');
} else {
  try {
    const archivalDataset = JSON.parse(fs.readFileSync(ARCHIVAL_RECORDS_PATH, 'utf8'));
    const verifiedResidents = (archivalDataset.transcriptions ?? []).filter(
      (r) =>
        r.recordType === 'resident_attestation' &&
        r.transcriptionStatus === 'verified' &&
        r.evidenceConfidence === 'verified'
    );
    const verifiedHistoricResidents = verifiedResidents.filter(
      (r) => typeof r.historicAddress?.numericOrder === 'number'
    );
    const verifiedModernResidents = verifiedResidents.filter((r) => Boolean(r.modernAddress));
    const residentNumbers = verifiedHistoricResidents.map((r) =>
      Number(r.historicAddress?.numericOrder)
    );
    if (
      residentNumbers.length !== 6 ||
      !residentNumbers.includes(16) ||
      !residentNumbers.includes(81)
    ) {
      addError(
        `src/data/archivalRecords.json: expected 6 verified pre-1950s resident_attestation records including Nos. 16 and 81, got [${residentNumbers.join(', ')}]`
      );
    }
    const modernHouseNumbers = verifiedModernResidents.map((r) =>
      String(r.modernAddress?.modernHouseNo ?? '')
    );
    for (const expectedHouse of ['964', '978', '980']) {
      if (!modernHouseNumbers.includes(expectedHouse)) {
        addError(
          `src/data/archivalRecords.json: missing verified post-1950s resident_attestation for ${expectedHouse} Leek Road`
        );
      }
    }
    for (const r of verifiedResidents) {
      const combined = `${r.historicAddress?.addressAsRecorded ?? ''} ${r.modernAddress?.addressAsRecorded ?? ''} ${r.transcriptionText ?? ''} ${r.resident?.biography ?? ''}`;
      if (EXCLUDED_HOMONYM_RE.test(combined)) {
        addError(
          `src/data/archivalRecords.json (${r.id}): verified resident must not include Norton Green / Ball Lane (ST6 8PE)`
        );
      }
      if (isExcludedBankruptcyReference(combined)) {
        addError(
          `src/data/archivalRecords.json (${r.id}): verified resident must not reference an excluded modern personal bankruptcy notice`
        );
      }
    }
    for (const [lineIdx, line] of dossierContent.split(/\r?\n/).entries()) {
      if (/Wave 92 —|Modern Bankruptcy Privacy Enforcement|strictly excluded/i.test(line)) {
        continue;
      }
      if (isExcludedBankruptcyReference(line)) {
        addError(
          `docs/962_leek_road_dossier.md:${lineIdx + 1}: must not reference an excluded modern personal bankruptcy notice`
        );
      }
    }
    if (/!\[[^\]]*EAW015070[^\]]*\]|\bbfa_eaw015070\.jpg\b|BFA\s+EAW015070/i.test(dossierContent)) {
      addError(
        'docs/962_leek_road_dossier.md: orphaned removed Bristol homonym caption/image (EAW015070) detected'
      );
    }
    if (/D4452\/2\/3\/1(?:\/1)?[^.\n]*south of Trent Terrace/i.test(dossierContent)) {
      addError(
        'docs/962_leek_road_dossier.md: D4452/2/3/1 (Bucknall Saw Mills) must not be described as "south of Trent Terrace"'
      );
    }
    if (!/RESIDENT_SUMMARY\s*=/.test(overviewContent)) {
      addError('src/data/overviewData.ts: missing RESIDENT_SUMMARY export');
    }

    // Dynamic pre-1950s resident span parity across overviewData.ts and dossier
    const spanYears = [];
    for (const r of verifiedHistoricResidents) {
      const s = String(r.resident?.earliestAttested ?? '').match(/^(\d{4})\b/)?.[1];
      const e = String(r.resident?.latestAttested ?? '').match(/^(\d{4})\b/)?.[1];
      if (s) spanYears.push(Number(s));
      if (e) spanYears.push(Number(e));
    }
    if (spanYears.length > 0) {
      const expectedSpan = `${Math.min(...spanYears)}–${Math.max(...spanYears)}`;
      if (!overviewContent.includes(expectedSpan)) {
        addError(
          `src/data/overviewData.ts: missing expected verified resident date span "${expectedSpan}"`
        );
      }
      if (!dossierContent.includes(expectedSpan)) {
        addError(
          `docs/962_leek_road_dossier.md: missing expected verified resident date span "${expectedSpan}"`
        );
      }
    }
  } catch (err) {
    addError(`src/data/archivalRecords.json: failed to parse JSON (${err.message})`);
  }
}

// 8. Reject disproven / misattributed archival references across sources, manifest, data, and dossier
const disprovenRefPatterns = [
  {
    regex: /\bC10467\b/,
    reason: 'misattributed TNA Discovery record C10467 (use C1657094 for IR 132/6/128)',
  },
  {
    regex: /\bD4452\/2\/3\/2\b/,
    reason: 'non-existent Staffs RO deed D4452/2/3/2 (use D4452/2/3/1/2)',
  },
  {
    regex: /\bD4452\/2\/3\/1\/1[-–]18\b/,
    reason: 'truncated Staffs RO deed series D4452/2/3/1/1-18 (use D4452/2/3/1/1–19)',
  },
  {
    regex: /\b(?:C6284245|C5083351|ED\s*2\/294\/13|ED\s*21\/10857)\b/i,
    reason: 'excluded Lincolnshire Bucknall homonym TNA record (not Bucknall, Staffordshire)',
  },
  {
    regex: /\blondon_gazette_1975_tanners_rd_23\b|\bissue\/46732\b|\bIssue\s+46732\b/i,
    reason: 'excluded 1975 personal bankruptcy notice (London Gazette Issue 46732)',
  },
  {
    regex: /\b(?:Receiving Order|Debtor['’]s Petition)\b/i,
    reason: 'excluded personal bankruptcy notice terminology (Receiving Order / Debtor’s Petition)',
  },
  {
    regex: /\bfounded\s+1223\b/i,
    reason:
      'unqualified "founded 1223" Hulton Abbey claim (monks arrived 1219; 1223 charter disputed)',
  },
  {
    regex: /\b0\.3\s+geld\s+units\b/i,
    reason: 'truncated Domesday assessment "0.3 geld units" (use 0.33 geld units)',
  },
  {
    regex:
      /Fenton Manor[^.\n]{0,140}Potteries Loop Line|Potteries Loop Line[^.\n]{0,140}Fenton Manor/i,
    reason:
      'Fenton Manor Station misattributed to Potteries Loop Line (served Biddulph Valley line & Leek branch)',
  },
];
for (const [label, text] of [
  ['src/data/sources.ts', sourcesContent],
  ['src/data/overviewSources.ts', overviewSourcesContent],
  ['src/data/imageManifest.json', manifestContent],
  ...dataModules,
  ['docs/962_leek_road_dossier.md', dossierContent],
]) {
  for (const { regex, reason } of disprovenRefPatterns) {
    if (regex.test(text)) {
      addError(`${label}: found disproven archival reference — ${reason}`);
    }
  }
}

// 9. Validate bare-homepage URLs across merged SOURCES & OVERVIEW_SOURCES for manifest parity
const sourceMetaById = mergedSources.entries;
const sourceIdsByUrl = mergedSources.idsByUrl;
for (const [id, meta] of sourceMetaById.entries()) {
  if (meta.url) {
    try {
      const parsed = new URL(meta.url);
      const isBareHomepage =
        (parsed.pathname === '' || parsed.pathname === '/') && !parsed.search && !parsed.hash;
      if (isBareHomepage && !meta.accessNote) {
        addError(
          `${meta.sourceLabel} (${id}): bare-homepage URL "${meta.url}" must either use a specific deep link or declare an explicit accessNote`
        );
      }
      if (meta.sourceTier === 'primary') {
        if (isBareHomepage) {
          addError(
            `${meta.sourceLabel} (${id}): bare portal homepage "${meta.url}" cannot carry sourceTier "primary"`
          );
        }
        if (/british-history\.ac\.uk\/vch\//i.test(meta.url)) {
          addError(
            `${meta.sourceLabel} (${id}): British History Online VCH secondary article cannot carry sourceTier "primary"`
          );
        }
        const secondaryDomains = [
          'thepotteries.org',
          'opendomesday.org',
          'oldvelodromes.co.uk',
          'tandfonline.com',
          'wikipedia.org',
          'genuki.org.uk',
          'gracesguide.co.uk',
          'visionofbritain.org.uk',
        ];
        const lowerHost = parsed.hostname.toLowerCase();
        if (secondaryDomains.some((dom) => lowerHost === dom || lowerHost.endsWith(`.${dom}`))) {
          addError(
            `${meta.sourceLabel} (${id}): secondary website/compilation domain "${lowerHost}" cannot carry sourceTier "primary"`
          );
        }
        if (
          lowerHost === 'commons.wikimedia.org' ||
          lowerHost === 'geograph.org.uk' ||
          lowerHost.endsWith('.geograph.org.uk')
        ) {
          const descriptor = `${id} ${meta.label ?? ''} ${meta.archiveRef ?? ''}`;
          const hasPre2000Year = /\b1[5-9]\d{2}\b/.test(descriptor);
          const hasPost2000Year = /\b20[0-2]\d\b/.test(descriptor);
          if (hasPost2000Year && !hasPre2000Year) {
            addError(
              `${meta.sourceLabel} (${id}): modern post-2000 Wikimedia Commons/Geograph photograph cannot carry sourceTier "primary"`
            );
          }
        }
      }
      const lowerHostAll = parsed.hostname.toLowerCase();
      if (
        (lowerHostAll === 'stoke.gov.uk' || lowerHostAll.endsWith('.stoke.gov.uk')) &&
        meta.sourceTier === 'secondary'
      ) {
        addError(
          `${meta.sourceLabel} (${id}): official council domain "${lowerHostAll}" should carry sourceTier "official" rather than "secondary"`
        );
      }
    } catch {
      // URL syntax errors are reported by check-links.mjs
    }
  }
}

// 9b. Enforce primary/official sourceTier backing on factual citation arrays & singular sourceIds across data modules
function checkPrimaryOrOfficialBacking(content, fileLabel) {
  const arrayRegex = /\bsourceIds\s*:\s*\[([\s\S]*?)\]/g;
  let idx = 0;
  for (const m of content.matchAll(arrayRegex)) {
    idx += 1;
    const ids = [...m[1].matchAll(/['"]([a-z0-9_]+)['"]/g)].map((x) => x[1]);
    if (ids.length === 0) continue;
    const hasPrimaryOrOfficial = ids.some((id) => {
      const tier = sourceMetaById.get(id)?.sourceTier;
      return tier === 'primary' || tier === 'official';
    });
    if (!hasPrimaryOrOfficial) {
      addError(
        `${fileLabel}: sourceIds block #${idx} ([${ids.join(', ')}]) has no sourceTier "primary" or "official" backing`
      );
    }
  }
  const singularRegex = /\bsourceId\s*:\s*['"]([a-z0-9_]+)['"]/g;
  for (const m of content.matchAll(singularRegex)) {
    const id = m[1];
    const tier = sourceMetaById.get(id)?.sourceTier;
    if (tier && tier !== 'primary' && tier !== 'official') {
      addError(
        `${fileLabel}: singular sourceId "${id}" has sourceTier "${tier}" (expected "primary" or "official")`
      );
    }
  }
}

checkPrimaryOrOfficialBacking(timelineContent, 'src/data/timelineData.ts');
checkPrimaryOrOfficialBacking(mapDataContent, 'src/data/mapData.ts');
checkPrimaryOrOfficialBacking(localStoriesContent, 'src/data/localStories.ts');
checkPrimaryOrOfficialBacking(pricesContent, 'src/data/pricesData.ts');
checkPrimaryOrOfficialBacking(comparisonPairsContent, 'src/data/comparisonPairs.ts');
const overviewWithoutVideos = overviewContent.replace(
  /export const VIDEOS:\s*VideoLink\[\]\s*=\s*\[[\s\S]*?\];/,
  ''
);
checkPrimaryOrOfficialBacking(overviewWithoutVideos, 'src/data/overviewData.ts');

// 9b-ii. Guard against unintended duplicate TNA Discovery URLs across unrelated archiveRef entries
const TNA_DETAILS_URL_RE =
  /^https:\/\/discovery\.nationalarchives\.gov\.uk\/details\/r\/([A-Za-z0-9-]+)\/?$/;
for (const [url, ids] of sourceIdsByUrl.entries()) {
  const tnaMatch = url.match(TNA_DETAILS_URL_RE);
  if (!tnaMatch || ids.length <= 1) continue;
  // Series-level C13339 (1911 Census RG 14) is intentionally shared by secondary census refs
  if (tnaMatch[1] === 'C13339') continue;
  const refs = ids.map((id) => ({
    id,
    ref: String(sourceMetaById.get(id)?.archiveRef ?? '')
      .trim()
      .toLowerCase(),
  }));
  const firstRef = refs[0].ref;
  const allRelated = refs.every(
    (item) =>
      item.ref &&
      firstRef &&
      (item.ref === firstRef || item.ref.startsWith(firstRef) || firstRef.startsWith(item.ref))
  );
  if (!allRelated) {
    addError(
      `src/data/sources.ts: duplicate TNA Discovery URL "${url}" shared across unrelated archiveRef entries (${refs.map((r) => `${r.id}="${r.ref}"`).join(', ')})`
    );
  }
}

// 9b-iii. Guard against colliding landmark coordinates (< 5m separation between distinct MAP_LANDMARKS)
for (let i = 0; i < parsedMapLandmarks.length; i += 1) {
  const a = parsedMapLandmarks[i];
  if (!Number.isFinite(a.lat) || !Number.isFinite(a.lon)) continue;
  const aEn = wgs84ToOsgb36EastNorth(a.lat, a.lon);
  for (let j = i + 1; j < parsedMapLandmarks.length; j += 1) {
    const b = parsedMapLandmarks[j];
    if (!Number.isFinite(b.lat) || !Number.isFinite(b.lon)) continue;
    const bEn = wgs84ToOsgb36EastNorth(b.lat, b.lon);
    const sepM = Math.hypot(aEn.easting - bEn.easting, aEn.northing - bEn.northing);
    if (sepM < 5) {
      addError(
        `src/data/mapData.ts: colliding landmark coordinates (< 5m): "${a.id}" and "${b.id}" are only ${sepM.toFixed(1)}m apart`
      );
    }
  }
}

// 9c. Primary-source metadata & factual regression guards
const individualEpcKeys = [...sourceMetaById.keys()].filter((k) => /^epc_\d+[a-z]?$/.test(k));
if (individualEpcKeys.length < 28 || !sourceMetaById.has('epc_938a')) {
  addError(
    `src/data/sources.ts: expected at least 28 individual epc_* SourceIds including "epc_938a", found ${individualEpcKeys.length}`
  );
}
const staffsD4452Meta = sourceMetaById.get('staffs_ro_d4452');
if (!staffsD4452Meta?.archiveRef || !/^D4452\/2\/3\/1\/15\b/.test(staffsD4452Meta.archiveRef)) {
  addError(
    `src/data/sources.ts (staffs_ro_d4452): expected archiveRef to lead with "D4452/2/3/1/15", got "${staffsD4452Meta?.archiveRef ?? ''}"`
  );
}
const timmisObeMeta = sourceMetaById.get('london_gazette_1946_timmis_obe');
if (
  !timmisObeMeta ||
  !/18\s+June\s+1946/i.test(`${timmisObeMeta.label ?? ''} ${timmisObeMeta.archiveRef ?? ''}`)
) {
  addError(
    'src/data/sources.ts (london_gazette_1946_timmis_obe): expected "18 June 1946" publication date in label or archiveRef'
  );
}

// No pre-1837 'Victorian' era tags in timelineData.ts + spatial layer era header range coverage
const timelineStartYearsByEra = new Map();
for (const tlObjMatch of timelineContent.matchAll(
  /\{\s*id:\s*'([^']+)'[\s\S]*?year:\s*'([^']+)'[\s\S]*?era:\s*'([^']+)'/g
)) {
  const [, id, yearText, era] = tlObjMatch;
  const firstYear = Number(yearText.match(/\b(\d{4})\b/)?.[1]);
  if (era === 'Victorian' && Number.isFinite(firstYear) && firstYear < 1837) {
    addError(
      `src/data/timelineData.ts (${id}): pre-1837 event (${yearText}) must not be tagged with era "Victorian" (use "Georgian")`
    );
  }
  if (Number.isFinite(firstYear)) {
    const years = timelineStartYearsByEra.get(era) ?? [];
    years.push(firstYear);
    timelineStartYearsByEra.set(era, years);
  }
}

for (const layerMatch of timelineSpatialLayersContent.matchAll(
  /era:\s*'([^']+)'[\s\S]{0,120}?heading:\s*'([^']+)'/g
)) {
  const [, era, heading] = layerMatch;
  if (era === 'All') continue;
  const rangeMatch = heading.match(/\((\d{4})[–-](\d{4})\)/);
  const eraYears = timelineStartYearsByEra.get(era) ?? [];
  if (rangeMatch && eraYears.length > 0) {
    const minHeader = Number(rangeMatch[1]);
    const maxHeader = Number(rangeMatch[2]);
    const minEvent = Math.min(...eraYears);
    const maxEvent = Math.max(...eraYears);
    if (minEvent < minHeader || maxEvent > maxHeader) {
      addError(
        `src/data/timelineSpatialLayers.ts (${era}): heading range (${minHeader}–${maxHeader}) does not cover all timelineData.ts start years (${minEvent}–${maxEvent})`
      );
    }
  }
}

// Guard against treating unconfirmed Pte Frank Proctor lead as a confirmed WWI fallen resident in timelineData.ts
const wwiTimelineBlock = timelineContent.match(
  /id:\s*'1913-hanley-attestation-wwi-fallen'[\s\S]*?sourceIds:/
)?.[0];
if (
  wwiTimelineBlock &&
  (!/unconfirmed|pending/i.test(wwiTimelineBlock) ||
    /\b(?:confirmed|recorded)\s+(?:resident|casualty)\s+Pte\.?\s+Frank\s+Proctor/i.test(
      wwiTimelineBlock
    ))
) {
  addError(
    'src/data/timelineData.ts (1913-hanley-attestation-wwi-fallen): Pte Frank Proctor must be described as an unconfirmed lead pending primary verification'
  );
}

// No cheshire_east_biddulph cited on 1859/1860/1864 railway opening claims
for (const [label, content] of [
  ['src/data/timelineData.ts', timelineContent],
  ['src/data/localStories.ts', localStoriesContent],
  ['src/data/mapData.ts', mapDataContent],
]) {
  for (const block of content.split(/\n {2}(?:'[^']+':\s*)?\{\n/)) {
    if (
      /cheshire_east_biddulph/.test(block) &&
      /\b(?:1859|1860|1864)\b/.test(block) &&
      /railway|station|biddulph\s+valley|line\s+opened/i.test(block)
    ) {
      addError(
        `${label}: must not cite cheshire_east_biddulph for 1859/1860/1864 Biddulph Valley Railway opening dates`
      );
    }
  }
}

// Local stories factual regression guards
if (/BT\s*51\/7\/12184[^.\n]*\bpatent\b/i.test(localStoriesContent)) {
  addError(
    'src/data/localStories.ts: must not call BT 51/7/12184 a "patent" (it is a Registered Design)'
  );
}
if (
  /(?:passenger\s+trains?\s+(?:ended|ceased|closed)|closed\s+to\s+passengers)\s+(?:in\s+|on\s+(?:\d+\s+[A-Za-z]+\s+)?)?1962/i.test(
    localStoriesContent
  )
) {
  addError(
    'src/data/localStories.ts: contradicts regular Leek passenger closure date (7 May 1956; station closed completely 4 June 1962)'
  );
}
if (
  /1963[–-]64\s+deeds?\s+(?:pinpoint|give|prove)\s+the\s+exact\s+street[- ]renaming\s+year/i.test(
    localStoriesContent
  )
) {
  addError(
    'src/data/localStories.ts: must not claim 1963–64 deeds give the exact street-renaming year'
  );
}
if (/(?:killed|fatalities|deaths|injured)\s+in\s+the\s+1942\s+bomb/i.test(localStoriesContent)) {
  addError(
    'src/data/localStories.ts: must not overstate 1942 Heath House Lane bomb casualties (no recorded casualties)'
  );
}
const stationLandmark = parsedMapLandmarks.find((lm) => lm.id === 'bucknall-northwood-station');
if (stationLandmark?.era && !stationLandmark.era.includes('1864')) {
  addError(
    `src/data/mapData.ts (bucknall-northwood-station): expected era to include 1864, got "${stationLandmark.era}"`
  );
}

// Dossier Section 6 9-step core archive refs parity & Section 9 no initials-only Sentinel row
const section6Match = dossierContent.match(/## 6\.[^\n]*([\s\S]*?)(?:\n## 7\.|\n---\s*\n## 7\.)/);
if (section6Match) {
  for (const reqRef of [
    'IR 58',
    'IR 132/6/128',
    'SD 1085',
    'SD 1222',
    'HMLR',
    'D4452/2/3/1/15',
    '1911',
    '1939',
    'Q/RUt/3/31/1-51',
  ]) {
    if (!section6Match[1].includes(reqRef)) {
      addError(
        `docs/962_leek_road_dossier.md: Section 6 archive plan is missing core reference "${reqRef}"`
      );
    }
  }
  const qRutLineMatch = section6Match[1].match(/[^\n]*Q\/RUt\/3\/31\/1-51[^\n]*/i);
  if (qRutLineMatch) {
    const qRutLine = qRutLineMatch[0];
    if (!/turnpike/i.test(qRutLine) || !/1822[–-]1875/.test(qRutLine)) {
      addError(
        'docs/962_leek_road_dossier.md: Section 6 entry for Q/RUt/3/31/1-51 must describe Hanley & Bucknall Turnpike Trust annual accounts (1822–1875)'
      );
    }
    if (/railway\s+deposit\s+plans?/i.test(qRutLine)) {
      addError(
        'docs/962_leek_road_dossier.md: Section 6 must not misattribute Q/RUt/3/31/1-51 as railway deposit plans'
      );
    }
  }
}
if (
  /Q\/RUt\/3\/31\/1-51[^\n]*1823[–-]1875|1823[–-]1875[^\n]*Q\/RUt\/3\/31\/1-51/i.test(
    timelineContent
  )
) {
  addError(
    'src/data/timelineData.ts: Q/RUt/3/31/1-51 turnpike account range must be 1822–1875 (not 1823–1875)'
  );
}
if (section9Match && /\bSentinel\b[^\n]*Great War Index/i.test(section9Match[1])) {
  addError(
    'docs/962_leek_road_dossier.md: Section 9 timeline must not retain the initials-only Sentinel Great War Index row (move to Appendix)'
  );
}

// commonsSources.json dateFallback / creatorFallback parity with imageManifest.json
if (commonsSourcesContent) {
  try {
    const commonsEntries = JSON.parse(commonsSourcesContent);
    const manifestEntriesForCommons = JSON.parse(manifestContent);
    const manifestByFileForCommons = new Map(manifestEntriesForCommons.map((e) => [e.file, e]));
    for (const c of commonsEntries) {
      const m = manifestByFileForCommons.get(c.file);
      if (!m) continue;
      if (
        c.dateFallback &&
        m.date &&
        c.dateFallback !== m.date &&
        !String(m.date).includes(c.dateFallback)
      ) {
        addError(
          `src/data/commonsSources.json (${c.file}): dateFallback "${c.dateFallback}" is out of sync with imageManifest.json date "${m.date}"`
        );
      }
      if (
        c.creatorFallback &&
        m.creator &&
        c.creatorFallback !== m.creator &&
        !String(m.creator).includes(c.creatorFallback)
      ) {
        addError(
          `src/data/commonsSources.json (${c.file}): creatorFallback "${c.creatorFallback}" is out of sync with imageManifest.json creator "${m.creator}"`
        );
      }
    }
  } catch (err) {
    addError(`src/data/commonsSources.json: failed to parse JSON (${err.message})`);
  }
}

// pastTrackSources.json parity with imageManifest.json and definedSourceIds
if (pastTrackSourcesContent) {
  try {
    const ptEntries = JSON.parse(pastTrackSourcesContent);
    const manifestEntriesForPt = JSON.parse(manifestContent);
    const manifestByFileForPt = new Map(manifestEntriesForPt.map((e) => [e.file, e]));
    for (const pt of ptEntries) {
      if (pt.sourceId && !definedSourceIds.has(pt.sourceId)) {
        addError(
          `src/data/pastTrackSources.json (${pt.file}): unknown sourceId "${pt.sourceId}" not defined in src/data/sources.ts`
        );
      }
      const m = manifestByFileForPt.get(pt.file);
      if (!m) continue;
      if (pt.date && m.date && pt.date !== m.date) {
        addError(
          `src/data/pastTrackSources.json (${pt.file}): date "${pt.date}" is out of sync with imageManifest.json date "${m.date}"`
        );
      }
      if (pt.creator && m.creator && pt.creator !== m.creator) {
        addError(
          `src/data/pastTrackSources.json (${pt.file}): creator "${pt.creator}" is out of sync with imageManifest.json creator "${m.creator}"`
        );
      }
      if (pt.archiveRef && m.archiveRef && pt.archiveRef !== m.archiveRef) {
        addError(
          `src/data/pastTrackSources.json (${pt.file}): archiveRef "${pt.archiveRef}" is out of sync with imageManifest.json archiveRef "${m.archiveRef}"`
        );
      }
      if (pt.sourceUrl && m.sourceUrl && pt.sourceUrl !== m.sourceUrl) {
        addError(
          `src/data/pastTrackSources.json (${pt.file}): sourceUrl "${pt.sourceUrl}" is out of sync with imageManifest.json sourceUrl "${m.sourceUrl}"`
        );
      }
    }
  } catch (err) {
    addError(`src/data/pastTrackSources.json: failed to parse JSON (${err.message})`);
  }
}

// canalRiverTrustSources.json parity with imageManifest.json and definedSourceIds (via shared MEDIA_CATALOGS)
{
  const crtCatalogDef = MEDIA_CATALOGS.find((c) => c.id === 'crt');
  if (crtCatalogDef) {
    try {
      const { exists, entries: crtEntries } = loadMediaCatalog(crtCatalogDef, ROOT);
      if (!exists) {
        addError(`Missing media catalog: ${crtCatalogDef.relativePath}`);
      } else {
        const manifestEntriesForCrt = JSON.parse(manifestContent);
        const manifestByFileForCrt = new Map(manifestEntriesForCrt.map((e) => [e.file, e]));
        for (const crt of crtEntries) {
          if (crt.sourceId && !definedSourceIds.has(crt.sourceId)) {
            addError(
              `${crtCatalogDef.relativePath} (${crt.file}): unknown sourceId "${crt.sourceId}" not defined in src/data/sources.ts`
            );
          }
          const m = manifestByFileForCrt.get(crt.file);
          if (!m) continue;
          for (const field of crtCatalogDef.parityFields) {
            if (crt[field] && m[field] && crt[field] !== m[field]) {
              addError(
                `${crtCatalogDef.relativePath} (${crt.file}): ${field} "${crt[field]}" is out of sync with imageManifest.json ${field} "${m[field]}"`
              );
            }
          }
        }
      }
    } catch (err) {
      addError(`${crtCatalogDef.relativePath}: failed to parse JSON (${err.message})`);
    }
  }
}

// 9c. Verify no SOURCES entry is completely unreferenced across all data modules
{
  const allCitationCorpus = [
    overviewContent,
    timelineContent,
    residentsContent,
    pricesContent,
    checklistContent,
    mapDataContent,
    localStoriesContent,
    comparisonPairsContent,
    manifestContent,
    fs.existsSync(ARCHIVAL_RECORDS_PATH) ? fs.readFileSync(ARCHIVAL_RECORDS_PATH, 'utf8') : '',
  ].join('\n');
  const referencedQuotedTokens = new Set();
  const quotedLiteralRe = /'([a-z0-9_]+)'|"([a-z0-9_]+)"/g;
  for (
    let match = quotedLiteralRe.exec(allCitationCorpus);
    match !== null;
    match = quotedLiteralRe.exec(allCitationCorpus)
  ) {
    referencedQuotedTokens.add(match[1] ?? match[2]);
  }
  const simpleSourceIdRe = /^[a-z0-9_]+$/;
  for (const id of definedSourceIds) {
    const isReferenced = simpleSourceIdRe.test(id)
      ? referencedQuotedTokens.has(id)
      : allCitationCorpus.includes(`'${id}'`) || allCitationCorpus.includes(`"${id}"`);
    if (!isReferenced) {
      addError(
        `src/data/sources.ts (${id}): unreferenced sourceId has 0 citations across data modules (wire or remove)`
      );
    }
  }
}

// 10. Automatic sourceId foreign-key, URL, and archiveRef parity between imageManifest.json and sources.ts
function normalizeArchiveRef(ref) {
  return String(ref || '')
    .toLowerCase()
    .replace(/[^a-z0-9/]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function archiveRefsCompatible(manifestRef, sourceRef) {
  const m = normalizeArchiveRef(manifestRef);
  const s = normalizeArchiveRef(sourceRef);
  if (!m || !s) return true;
  if (m === s || s.includes(m) || m.includes(s)) return true;
  // Compare significant alphanumeric tokens (e.g., reference codes like "96156552", "35675", "ir 132/6/128")
  const mTokens = m.split(' ').filter((t) => /\d/.test(t) || t.length >= 4);
  const sTokens = s.split(' ').filter((t) => /\d/.test(t) || t.length >= 4);
  return mTokens.some((t) => sTokens.includes(t));
}

try {
  const manifestEntries = JSON.parse(manifestContent);
  const manifestFiles = new Set(manifestEntries.map((entry) => entry.file));

  // Verify every image filename literal across evidence, stories, comparisons, spatial layers, and mapData exists in imageManifest.json
  const evidenceFileRegex = /['"]([a-z0-9_.-]+\.(?:png|jpg))['"]/gi;
  // Gallery-only reference plates intentionally not bound to a single timeline/terrace/resident record
  const accountedManifestFiles = new Set([
    'bfa_map_sj898477_coverage.png',
    'sabre_1960_one_inch.png',
  ]);
  for (const entry of manifestEntries) {
    if (
      entry.linkageScope === 'wider_potteries_unpinned' ||
      entry.linkageScope === 'story_only_corridor'
    ) {
      accountedManifestFiles.add(entry.file);
    }
  }
  const storyNarrativePolishContentForAccount = fs.existsSync(
    path.join(ROOT, 'src', 'data', 'storyNarrativePolish.ts')
  )
    ? fs.readFileSync(path.join(ROOT, 'src', 'data', 'storyNarrativePolish.ts'), 'utf8')
    : '';
  for (const [label, text] of [
    ['src/data/evidenceLinks.ts', evidenceLinksContent],
    ['src/data/localStories.ts', localStoriesContent],
    ['src/data/localStoriesIndex.ts', localStoriesIndexContent],
    ['src/data/storyNarrativePolish.ts', storyNarrativePolishContentForAccount],
    ['src/data/comparisonPairs.ts', comparisonPairsContent],
    ['src/data/timelineSpatialLayers.ts', timelineSpatialLayersContent],
    ['src/data/landmarkIndex.ts', landmarkIndexContent],
    ['src/data/mapData.ts', mapDataContent],
  ]) {
    for (const evMatch of text.matchAll(evidenceFileRegex)) {
      accountedManifestFiles.add(evMatch[1]);
      if (!manifestFiles.has(evMatch[1])) {
        addError(
          `${label}: referenced image "${evMatch[1]}" does not exist in src/data/imageManifest.json`
        );
      }
    }
  }
  for (const file of manifestFiles) {
    if (!accountedManifestFiles.has(file)) {
      addError(
        `src/data/imageManifest.json: image "${file}" is not linked in evidenceLinks.ts, mapData.ts, localStories.ts, comparisonPairs.ts, or timelineSpatialLayers.ts`
      );
    }
  }

  // Verify every landmarkId in mapData.ts, timelineData.ts, localStories.ts, localStoriesIndex.ts, walkthroughsIndex.ts, walkthroughs.ts, comparisonPairs.ts, comparisonPairsIndex.ts, and timelineSpatialLayers.ts exists in MAP_LANDMARKS
  const localStoriesIndexPath = path.join(ROOT, 'src', 'data', 'localStoriesIndex.ts');
  const walkthroughsIndexPath = path.join(ROOT, 'src', 'data', 'walkthroughsIndex.ts');
  const walkthroughsPath = path.join(ROOT, 'src', 'data', 'walkthroughs.ts');
  const landmarkRefSources = [
    ['src/data/mapData.ts', mapDataContent],
    ['src/data/timelineData.ts', timelineContent],
    ['src/data/localStories.ts', localStoriesContent],
    ['src/data/comparisonPairs.ts', comparisonPairsContent],
    ['src/data/timelineSpatialLayers.ts', timelineSpatialLayersContent],
  ];
  if (fs.existsSync(localStoriesIndexPath)) {
    landmarkRefSources.push([
      'src/data/localStoriesIndex.ts',
      fs.readFileSync(localStoriesIndexPath, 'utf8'),
    ]);
  }
  if (fs.existsSync(walkthroughsIndexPath)) {
    landmarkRefSources.push([
      'src/data/walkthroughsIndex.ts',
      fs.readFileSync(walkthroughsIndexPath, 'utf8'),
    ]);
  }
  if (fs.existsSync(walkthroughsPath)) {
    landmarkRefSources.push([
      'src/data/walkthroughs.ts',
      fs.readFileSync(walkthroughsPath, 'utf8'),
    ]);
  }
  for (const [label, text] of landmarkRefSources) {
    for (const lmMatch of text.matchAll(/\blandmarkId:\s*'([^']+)'/g)) {
      if (!mapLandmarkIds.has(lmMatch[1])) {
        addError(
          `${label}: landmarkId "${lmMatch[1]}" does not exist in export const MAP_LANDMARKS in src/data/mapData.ts`
        );
      }
    }
  }
  if (comparisonPairsIndexContent) {
    const indexObjMatch = comparisonPairsIndexContent.match(
      /export const COMPARISON_PAIR_ID_BY_LANDMARK[\s\S]*?=\s*\{([\s\S]*?)\};/
    );
    if (!indexObjMatch) {
      addError(
        'src/data/comparisonPairsIndex.ts: could not locate export const COMPARISON_PAIR_ID_BY_LANDMARK'
      );
    } else {
      for (const entryMatch of indexObjMatch[1].matchAll(/'([^']+)':\s*'([^']+)'/g)) {
        if (!mapLandmarkIds.has(entryMatch[1])) {
          addError(
            `src/data/comparisonPairsIndex.ts: landmark key "${entryMatch[1]}" does not exist in export const MAP_LANDMARKS in src/data/mapData.ts`
          );
        }
      }
    }
  }

  // Verify landmark photo attribution parity with imageManifest.json when summary cites a parenthetical CC credit
  const manifestByFile = new Map(manifestEntries.map((e) => [e.file, e]));
  for (const lm of parsedMapLandmarks) {
    if (!lm.imageFile || !lm.summary) continue;
    const manifestEntry = manifestByFile.get(lm.imageFile);
    if (!manifestEntry?.creator) continue;
    const creditMatch = lm.summary.match(/\(([^(),]+),\s*CC\s+BY/i);
    if (creditMatch) {
      const citedCreator = creditMatch[1].trim().toLowerCase();
      const manifestCreator = String(manifestEntry.creator).trim().toLowerCase();
      if (!manifestCreator.includes(citedCreator) && !citedCreator.includes(manifestCreator)) {
        addError(
          `src/data/mapData.ts (${lm.id}): summary photo credit "${creditMatch[1].trim()}" does not match imageManifest.json creator "${manifestEntry.creator}" for ${lm.imageFile}`
        );
      }
    }
  }

  // Build normalized archiveRef -> sourceId lookup to catch manifest entries omitting sourceId
  const sourceIdsByExactArchiveRef = new Map();
  for (const [id, meta] of sourceMetaById.entries()) {
    const norm = normalizeArchiveRef(meta.archiveRef);
    if (!norm) continue;
    const list = sourceIdsByExactArchiveRef.get(norm) ?? [];
    list.push(id);
    sourceIdsByExactArchiveRef.set(norm, list);
  }

  for (const entry of manifestEntries) {
    if (entry.sourceId) {
      if (!definedSourceIds.has(entry.sourceId)) {
        addError(
          `src/data/imageManifest.json (${entry.file}): unknown sourceId "${entry.sourceId}" not defined in src/data/sources.ts`
        );
        continue;
      }
      const sourceEntry = sourceMetaById.get(entry.sourceId);
      if (sourceEntry?.url && entry.sourceUrl !== sourceEntry.url) {
        addError(
          `URL parity mismatch: imageManifest.json (${entry.file}) has "${entry.sourceUrl}" but sources.ts (${entry.sourceId}) has "${sourceEntry.url}"`
        );
      }
      if (
        entry.archiveRef &&
        sourceEntry?.archiveRef &&
        !archiveRefsCompatible(entry.archiveRef, sourceEntry.archiveRef)
      ) {
        addError(
          `archiveRef parity mismatch: imageManifest.json (${entry.file}) has "${entry.archiveRef}" but sources.ts (${entry.sourceId}) has "${sourceEntry.archiveRef}"`
        );
      }
    } else if (entry.sourceUrl && sourceIdsByUrl.has(entry.sourceUrl)) {
      const candidateIds = sourceIdsByUrl.get(entry.sourceUrl).join(', ');
      addError(
        `src/data/imageManifest.json (${entry.file}): shares sourceUrl "${entry.sourceUrl}" with sources.ts (${candidateIds}) but omits "sourceId"`
      );
    } else if (entry.archiveRef) {
      const normRef = normalizeArchiveRef(entry.archiveRef);
      const exactMatches = sourceIdsByExactArchiveRef.get(normRef);
      if (exactMatches && exactMatches.length === 1) {
        addError(
          `src/data/imageManifest.json (${entry.file}): archiveRef "${entry.archiveRef}" uniquely matches sources.ts (${exactMatches[0]}) but omits "sourceId"`
        );
      }
    }
  }
} catch (err) {
  addError(
    `src/data/imageManifest.json: failed to parse JSON for foreign-key parity check (${err.message})`
  );
}

// 11. Bidirectional Section 5 video URL parity between docs/962_leek_road_dossier.md and src/data/overviewData.ts
const section5Match = dossierContent.match(
  /## 5\. Videos & Archival Films([\s\S]*?)(?:\n## \d+\.|\n---\s*\n## )/
);
if (!section5Match) {
  addError(
    'docs/962_leek_road_dossier.md: could not locate "## 5. Videos & Archival Films" section'
  );
} else {
  const section5Text = section5Match[1];
  const dossierVideoUrls = new Set();
  const mdUrlRegex = /\((https?:\/\/[^)\s]+)\)/g;
  for (const urlMatch of section5Text.matchAll(mdUrlRegex)) {
    const rawUrl = urlMatch[1].trim();
    try {
      const parsed = new URL(rawUrl);
      // Exclude companion BFI mirror links
      if (parsed.hostname === 'player.bfi.org.uk') {
        continue;
      }
      if (
        parsed.hostname.endsWith('macearchive.org') ||
        parsed.hostname.endsWith('youtube.com') ||
        parsed.hostname === 'youtu.be'
      ) {
        dossierVideoUrls.add(rawUrl);
      }
    } catch {
      // Invalid URL syntax is reported by check-links.mjs
    }
  }

  const videosMatch = overviewContent.match(
    /export const VIDEOS:\s*VideoLink\[\]\s*=\s*\[([\s\S]*?)\];/
  );
  if (!videosMatch) {
    addError('src/data/overviewData.ts: could not locate VIDEOS array for dossier parity check');
  } else {
    const appVideoUrls = new Set();
    const urlPropRegex = /\burl\s*:\s*['"`]([^'"`]*)['"`]/g;
    for (const appMatch of videosMatch[1].matchAll(urlPropRegex)) {
      const videoUrl = appMatch[1].trim();
      if (appVideoUrls.has(videoUrl)) {
        addError(`src/data/overviewData.ts: duplicate URL in VIDEOS: "${videoUrl}"`);
      }
      appVideoUrls.add(videoUrl);
    }

    for (const url of dossierVideoUrls) {
      if (!appVideoUrls.has(url)) {
        addError(
          `src/data/overviewData.ts: VIDEOS is missing curated dossier Section 5 URL "${url}"`
        );
      }
    }
    for (const url of appVideoUrls) {
      if (!dossierVideoUrls.has(url)) {
        addError(`docs/962_leek_road_dossier.md: Section 5 is missing VIDEOS URL "${url}"`);
      }
    }
  }
}

// 12. README.md, DESIGN.md, and AGENTS.md structural metadata parity (npm scripts, 2-tab public UI + unlisted #private/962, GalleryCategory, manifests)
let agentsDocContent = '';
if (!fs.existsSync(AGENTS_PATH)) {
  addError('AGENTS.md: missing root agent verification and archive invariants guide');
} else {
  agentsDocContent = fs.readFileSync(AGENTS_PATH, 'utf8');
  for (const requiredRef of [
    'npm run verify',
    'npm run optimize:images',
    'npm run sync:dossier',
    'npm run check:dist',
    'npm run research:secondary',
    'src/data/heroManifest.json',
    'src/data/exploreMedia.json',
  ]) {
    if (!agentsDocContent.includes(requiredRef)) {
      addError(`AGENTS.md: missing required reference "${requiredRef}"`);
    }
  }
}

for (const requiredReadmeRef of [
  'WebP',
  'AVIF',
  'src/data/heroManifest.json',
  'src/data/exploreMedia.json',
]) {
  if (!readmeContent.includes(requiredReadmeRef)) {
    addError(`README.md: missing required asset/manifest reference "${requiredReadmeRef}"`);
  }
}

for (const err of validateTwoTabDocsParity({
  designContent,
  readmeContent,
  agentsContent: agentsDocContent,
})) {
  addError(err);
}

try {
  const pkg = JSON.parse(packageJsonContent);
  const scriptNames = Object.keys(pkg.scripts ?? {});
  for (const scriptName of scriptNames) {
    const documented =
      readmeContent.includes(`npm run ${scriptName}`) ||
      (scriptName === 'test' && readmeContent.includes('npm test'));
    if (!documented) {
      addError(`README.md: missing documentation for package.json script "${scriptName}"`);
    }
  }
} catch (err) {
  addError(`package.json: failed to parse JSON (${err.message})`);
}

const galleryCategoryBlock = typesContent.match(/export type GalleryCategory\s*=([\s\S]*?);/);
if (!galleryCategoryBlock) {
  addError('src/data/types.ts: could not locate GalleryCategory union type');
} else {
  const categories = [...galleryCategoryBlock[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
  if (categories.length === 0) {
    addError('src/data/types.ts: GalleryCategory union type contains no categories');
  }
  for (const cat of categories) {
    if (!designContent.includes(cat)) {
      addError(`DESIGN.md: missing active GalleryCategory label "${cat}" from src/data/types.ts`);
    }
  }
}

// Wave 91: scan all of DESIGN.md for retired UI tab names ("Our House", standalone "Explore")
// and enforce @theme colour token parity against src/index.css
if (/\bOur House\b/.test(designContent)) {
  addError('DESIGN.md: contains retired tab name "Our House" (use "962 & Archive")');
}
for (const line of designContent.split(/\r?\n/)) {
  if (/#tab=explore/i.test(line)) continue;
  if (/\bExplore\b/.test(line) && !/Explore Walking Adventures/.test(line)) {
    addError(`DESIGN.md: contains retired tab name "Explore" in "${line.trim().slice(0, 80)}"`);
  }
}
const indexCssPath = path.join(ROOT, 'src', 'index.css');
if (fs.existsSync(indexCssPath)) {
  const indexCss = fs.readFileSync(indexCssPath, 'utf8');
  const themeBlock = indexCss.match(/@theme\s*\{([\s\S]*?)\}/)?.[1] ?? '';
  for (const m of themeBlock.matchAll(/--color-([a-z0-9-]+)\s*:/g)) {
    const tokenName = m[1];
    if (!designContent.includes(`\`${tokenName}\``)) {
      addError(`DESIGN.md: missing @theme colour token \`${tokenName}\` defined in src/index.css`);
    }
  }
}

// 13. Map landmark / tour structural checks in README.md & DESIGN.md + verified TNA/SRO/SCA citations parity
const coreLandmarkCount = (mapDataContent.match(/isCoreLandmark:\s*true/g) ?? []).length;
const additionalLandmarkCount = (mapDataContent.match(/isCoreLandmark:\s*false/g) ?? []).length;
const totalLandmarkCount = coreLandmarkCount + additionalLandmarkCount;
if (totalLandmarkCount < 120 || coreLandmarkCount < 6) {
  addError(
    `src/data/mapData.ts: expected at least 120 map landmarks including 6 core landmarks (found ${totalLandmarkCount} total, ${coreLandmarkCount} core)`
  );
}
if (!/Historic Map|map landmarks/i.test(readmeContent)) {
  addError('README.md: missing Interactive Historic Map section reference');
}
if (!/Historic Map/i.test(designContent)) {
  addError('DESIGN.md: missing Interactive Historic Map section reference');
}

// 13b. Verify src/data/landingData.ts hardcoded counts match live archive counts (completed with STORIES_COUNT below)
const manifestCountForLanding = JSON.parse(manifestContent).length;
const videosBlockForLanding = overviewContent.match(
  /export const VIDEOS[\s\S]*?=\s*\[([\s\S]*?)\n\];/
);
const liveVideosCountForLanding = videosBlockForLanding
  ? (videosBlockForLanding[1].match(/\btitle:\s*['"]/g) ?? []).length
  : 0;

// 13c. Verify every carousel block in docs/962_leek_road_dossier.md separates each image with <!-- slide -->
const carouselBlocks = [...dossierContent.matchAll(/````carousel\r?\n([\s\S]*?)````/g)];
if (carouselBlocks.length === 0) {
  addError('docs/962_leek_road_dossier.md: expected at least one carousel block');
} else {
  carouselBlocks.forEach((block, idx) => {
    const lines = block[1].split(/\r?\n/).map((line) => line.trim());
    const imageCount = lines.filter((line) => line.startsWith('![')).length;
    const separatorCount = lines.filter((line) => line === '<!-- slide -->').length;
    if (imageCount > 0 && separatorCount !== imageCount - 1) {
      addError(
        `docs/962_leek_road_dossier.md: carousel block #${idx + 1} has ${imageCount} images but ${separatorCount} "<!-- slide -->" separators (expected ${imageCount - 1})`
      );
    }
  });
}

// 13d. Verify live story, landmark, and statutory heritage counts across README.md, DESIGN.md, AGENTS.md, and dossier
const localStoriesBlock = localStoriesIndexContent.match(
  /STORY_SUMMARY_BASES[\s\S]*?=\s*\[([\s\S]*?)\n\];/
);
const liveStoryCount = localStoriesBlock
  ? (localStoriesBlock[1].match(/\bheroImageFile:\s*'/g) ?? []).length
  : 0;
const statutoryBlock = mapDataContent.match(
  /export const STATUTORY_HERITAGE[\s\S]*?=\s*\[([\s\S]*?)\n\];/
);
const liveStatutoryCount = statutoryBlock
  ? (statutoryBlock[1].match(/\bdesignation:\s*'/g) ?? []).length
  : 0;

if (liveStoryCount > 0) {
  const storyPhraseRe = new RegExp(
    `\\b${liveStoryCount}(?:-story|\\s+(?:verified\\s+|curated\\s+|read-aloud\\s+|local\\s+|narrative\\s+)*stor(?:y|ies))\\b`,
    'i'
  );
  const anyStoryCountRe =
    /\b(\d+)(?:-story|\s+(?:verified\s+|curated\s+|read-aloud\s+|local\s+|narrative\s+)*stor(?:y|ies))\b/gi;
  for (const [docLabel, docText] of [
    ['README.md', readmeContent],
    ['DESIGN.md', designContent],
    ['AGENTS.md', agentsContent],
  ]) {
    if (!storyPhraseRe.test(docText)) {
      addError(
        `${docLabel}: missing story-qualified live local story count ("${liveStoryCount} ... stories")`
      );
    }
    for (const m of docText.matchAll(anyStoryCountRe)) {
      const mentioned = Number(m[1]);
      if (mentioned >= 10 && mentioned !== liveStoryCount) {
        addError(`${docLabel}: stale story count mention "${m[0]}" (expected ${liveStoryCount})`);
      }
    }
  }
}

// Wave 91: verify landmark sub-counts and historic overlay counts across README.md, DESIGN.md, AGENTS.md
const historicOverlaysBlock = mapDataContent.match(
  /export const HISTORIC_OVERLAYS[\s\S]*?=\s*\[([\s\S]*?)\n\];/
);
const liveOverlayCount = historicOverlaysBlock
  ? (historicOverlaysBlock[1].match(/\bid:\s*'/g) ?? []).length
  : 0;
for (const [docLabel, docText] of [
  ['README.md', readmeContent],
  ['DESIGN.md', designContent],
  ['AGENTS.md', agentsContent],
]) {
  for (const m of docText.matchAll(/\b(\d+)\s+core[^)\n]{0,30}?\b(\d+)\s+geo-tagged\b/gi)) {
    const cCore = Number(m[1]);
    const cGeo = Number(m[2]);
    if (cCore !== coreLandmarkCount || cGeo !== additionalLandmarkCount) {
      addError(
        `${docLabel}: stale landmark sub-count "${m[0]}" (expected ${coreLandmarkCount} core + ${additionalLandmarkCount} geo-tagged)`
      );
    }
  }
  if (liveOverlayCount > 0) {
    for (const m of docText.matchAll(/\b(\d+)\s+historic\s+(?:map\s+)?overlays\b/gi)) {
      const cOverlays = Number(m[1]);
      if (cOverlays !== liveOverlayCount) {
        addError(
          `${docLabel}: stale historic overlay count "${m[0]}" (expected ${liveOverlayCount})`
        );
      }
    }
  }
}

// Wave 91: verify dossier Section 9 non-empty descriptions, Section 11 live source count, and Wave 81 italic captions
{
  const blankTimelineRows = [
    ...dossierContent.matchAll(/^\|\s*\*\*[^|]+\*\*\s*\|\s*\*\*([^*|]+)\*\*:\s*\|/gm),
  ];
  if (blankTimelineRows.length > 0) {
    addError(
      `docs/962_leek_road_dossier.md: Section 9 has ${blankTimelineRows.length} timeline row(s) with blank descriptions (first: "${blankTimelineRows[0][1]}")`
    );
  }
  const liveSourcesFormatted = definedSourceIds.size.toLocaleString('en-GB');
  const liveImagesCount = JSON.parse(manifestContent).length;
  const liveImagesFormatted = liveImagesCount.toLocaleString('en-GB');
  const liveTimelineCount = (timelineContent.match(/\bid:\s*'/g) ?? []).length;
  const liveArchiveScaleMatch = dossierContent.match(
    /- \*\*Live Archive Scale[\s\S]*?(?=\n- \*\*|\n\n|$)/
  );
  if (!liveArchiveScaleMatch) {
    addError(
      'docs/962_leek_road_dossier.md: Section 11 missing "Live Archive Scale" summary block'
    );
  } else {
    const liveArchiveScaleBlock = liveArchiveScaleMatch[0];
    if (
      !liveArchiveScaleBlock.includes(`${liveSourcesFormatted} total verified sources`) &&
      !liveArchiveScaleBlock.includes(`${definedSourceIds.size} total verified sources`)
    ) {
      addError(
        `docs/962_leek_road_dossier.md: Live Archive Scale block missing live source count (${liveSourcesFormatted} total verified sources)`
      );
    }
    if (
      !liveArchiveScaleBlock.includes(`${liveImagesFormatted} verified images`) &&
      !liveArchiveScaleBlock.includes(`${liveImagesCount} verified images`)
    ) {
      addError(
        `docs/962_leek_road_dossier.md: Live Archive Scale block missing live image count (${liveImagesFormatted} verified images)`
      );
    }
    if (
      liveTimelineCount > 0 &&
      !liveArchiveScaleBlock.includes(`${liveTimelineCount} timeline entries`)
    ) {
      addError(
        `docs/962_leek_road_dossier.md: Live Archive Scale block missing live timeline count (${liveTimelineCount} timeline entries)`
      );
    }
    if (liveOverlayCount > 0) {
      const overlayMatches = [
        ...liveArchiveScaleBlock.matchAll(/\b(\d+)\s+historic\s+(?:[^\n]{0,25}?\s+)?overlays\b/gi),
      ];
      if (overlayMatches.length === 0) {
        addError(
          `docs/962_leek_road_dossier.md: Live Archive Scale block missing live historic overlay count (${liveOverlayCount} historic overlays)`
        );
      } else {
        for (const m of overlayMatches) {
          const cOverlays = Number(m[1]);
          if (cOverlays !== liveOverlayCount) {
            addError(
              `docs/962_leek_road_dossier.md: Live Archive Scale block has stale historic overlay count "${m[0]}" (expected ${liveOverlayCount})`
            );
          }
        }
      }
    }
  }
  const manifestCaptionByFile = new Map(
    JSON.parse(manifestContent).map((e) => [e.file, String(e.caption ?? '').trim()])
  );
  for (const m of dossierContent.matchAll(
    /!\[(?:\\.|[^\]])*\]\(\.\.\/public\/images\/([^)\s]+)\)\n\*(?!\(Note:)([^\n*]+)\*/g
  )) {
    const file = m[1];
    const italicCap = m[2].trim();
    const expectedCap = manifestCaptionByFile.get(file);
    if (expectedCap && italicCap !== expectedCap) {
      addError(
        `docs/962_leek_road_dossier.md: stale italic caption for "${file}" (run "npm run sync:dossier")`
      );
    }
  }
}

// 13e. Node.js minimum engine version & Deep Time (~315–310 Ma) timeline start parity
{
  const pkgPath = path.join(ROOT, 'package.json');
  if (fs.existsSync(pkgPath)) {
    const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
    const nodeEngine = String(pkg?.engines?.node ?? '').trim();
    const minSemver = nodeEngine.match(/(\d+\.\d+\.\d+)/)?.[1];
    if (minSemver) {
      const escaped = minSemver.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const minVerRe = new RegExp(`(?:>=|\\^)${escaped}\\b`);
      for (const [docLabel, docText] of [
        ['README.md', readmeContent],
        ['AGENTS.md', agentsContent],
      ]) {
        if (!minVerRe.test(docText)) {
          addError(
            `${docLabel}: Node.js minimum engine version does not match package.json (>=${minSemver})`
          );
        }
      }
    }
  }
  const exportHfPath = path.join(ROOT, 'scripts', 'export-hf-dataset.mjs');
  const exportHfContent = fs.existsSync(exportHfPath) ? fs.readFileSync(exportHfPath, 'utf8') : '';
  const deepTimeRe = /(?:~?315[–-]310\s*Ma|Deep\s+Time)/i;
  for (const [docLabel, docText] of [
    ['README.md', readmeContent],
    ['DESIGN.md', designContent],
    ['docs/962_leek_road_dossier.md', dossierContent],
    ['scripts/export-hf-dataset.mjs', exportHfContent],
  ]) {
    if (docText && !deepTimeRe.test(docText)) {
      addError(`${docLabel}: missing Deep Time (~315–310 Ma) timeline start description`);
    }
  }
}
for (const [docLabel, docText] of [
  ['README.md', readmeContent],
  ['DESIGN.md', designContent],
  ['AGENTS.md', agentsContent],
]) {
  if (!new RegExp(`\\b${totalLandmarkCount}\\s+map landmarks\\b`, 'i').test(docText)) {
    addError(
      `${docLabel}: missing live map landmark count ("${totalLandmarkCount} map landmarks")`
    );
  }
  for (const m of docText.matchAll(/\b(\d[\d,]*)\s+map landmarks\b/gi)) {
    const mentioned = Number(m[1].replace(/,/g, ''));
    if (mentioned !== totalLandmarkCount) {
      addError(
        `${docLabel}: stale map landmark count "${m[0]}" (expected "${totalLandmarkCount} map landmarks")`
      );
    }
  }
}
if (liveStatutoryCount > 0) {
  for (const [docLabel, docText] of [
    ['README.md', readmeContent],
    ['DESIGN.md', designContent],
    ['AGENTS.md', agentsContent],
    ['docs/962_leek_road_dossier.md', dossierContent],
  ]) {
    if (
      !new RegExp(`\\b${liveStatutoryCount}\\s+(?:statutory heritage|records)\\b`, 'i').test(
        docText
      )
    ) {
      addError(
        `${docLabel}: missing live statutory heritage count (${liveStatutoryCount} statutory heritage records)`
      );
    }
  }
}

for (const requiredCitation of [
  'SD4842/42/72',
  'D4452/2/3/1/3',
  'D4452/2/3/1/13',
  'D4452/2/3/1/15',
  'D4452/2/3/1/16',
]) {
  if (!dossierContent.includes(requiredCitation)) {
    addError(
      `docs/962_leek_road_dossier.md: missing verified archival citation "${requiredCitation}"`
    );
  }
}
if (!sourcesContent.includes('SD4842/42/72')) {
  addError('src/data/sources.ts: missing verified archival citation "SD4842/42/72"');
}
for (const deedSuffix of ['/1/3', '/1/13', '/1/15', '/1/16']) {
  if (!sourcesContent.includes(deedSuffix)) {
    addError(
      `src/data/sources.ts: staffs_ro_d4452 archiveRef is missing verified deed suffix "${deedSuffix}"`
    );
  }
}

// 11. Wave 18 regression checks: source URL uniqueness, zero placeholder sources,
// statutory heritage geodesic invariants, Wave 15 map wiring, and comparisonPairsIndex coverage
{
  // 11a. Unique URLs across sources.ts + overviewSources.ts
  const urlOwners = new Map();
  for (const [id, meta] of sourceMetaById.entries()) {
    if (meta?.url) {
      const owners = urlOwners.get(meta.url) ?? [];
      owners.push(id);
      urlOwners.set(meta.url, owners);
    }
    if (
      id === 'firecrawl_unverified_lead' ||
      (typeof meta?.accessNote === 'string' && /^Placeholder sourceId\b/i.test(meta.accessNote))
    ) {
      addError(`src/data/sources.ts: unreferenced placeholder SourceId "${id}" must be removed`);
    }
  }
  for (const [url, owners] of urlOwners.entries()) {
    if (owners.length > 1) {
      addError(
        `Duplicate source URL "${url}" shared by [${owners.join(', ')}] across sources.ts / overviewSources.ts`
      );
    }
  }

  // 11b. Statutory heritage geodesic distance, coordinate uniqueness, and landmark proximity
  const haversineMeters = (lat1, lon1, lat2, lon2) => {
    const R = 6371000;
    const toRad = (d) => (d * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  };

  const corridorCenterLat = 53.02656;
  const corridorCenterLon = -2.15276;
  const landmarkCoordsById = new Map();
  const landmarkIndexContent = fs.readFileSync(
    path.join(ROOT, 'src', 'data', 'landmarkIndex.ts'),
    'utf8'
  );
  for (const lmMatch of landmarkIndexContent.matchAll(
    /id:\s*'([^']+)'[\s\S]*?lat:\s*([-\d.]+),\s*lon:\s*([-\d.]+)/g
  )) {
    landmarkCoordsById.set(lmMatch[1], {
      lat: Number(lmMatch[2]),
      lon: Number(lmMatch[3]),
    });
  }

  const shrMatch = mapDataContent.match(
    /export const STATUTORY_HERITAGE_RECORDS[\s\S]*?=\s*\[([\s\S]*?)\];/
  );
  if (shrMatch) {
    const heritageEntries = [];
    const recordBlocks = shrMatch[1].split(/\n\s*\{\s*\n\s*id:/);
    for (const rawBlock of recordBlocks) {
      const block = rawBlock.includes("id: '") ? rawBlock : `id:${rawBlock}`;
      const idM = block.match(/id:\s*'([^']+)'/);
      const coordM = block.match(/lat:\s*([-\d.]+),\s*lon:\s*([-\d.]+)/);
      const distM = block.match(/distanceNote:\s*'([^']+)'/);
      if (!idM || !coordM || !distM) continue;
      const lmM = block.match(/landmarkId:\s*'([^']+)'/);
      const srcM = block.match(/sourceId:\s*'([^']+)'/);
      heritageEntries.push({
        id: idM[1],
        lat: Number(coordM[1]),
        lon: Number(coordM[2]),
        distanceNote: distM[1],
        landmarkId: lmM ? lmM[1] : undefined,
        sourceId: srcM ? srcM[1] : undefined,
      });
    }

    const landmarksBySourceId = new Map();
    for (const lm of parsedMapLandmarks) {
      for (const sid of lm.sourceIds ?? []) {
        const list = landmarksBySourceId.get(sid) ?? [];
        list.push(lm.id);
        landmarksBySourceId.set(sid, list);
      }
    }

    for (const rec of heritageEntries) {
      const distCenter = haversineMeters(corridorCenterLat, corridorCenterLon, rec.lat, rec.lon);
      const withinMatch = rec.distanceNote.match(/\bWithin\s+([\d.]+)\s*(km|m)\b/i);
      if (withinMatch) {
        const limitMeters =
          withinMatch[2].toLowerCase() === 'km'
            ? Number(withinMatch[1]) * 1000
            : Number(withinMatch[1]);
        if (distCenter > limitMeters) {
          addError(
            `src/data/mapData.ts (${rec.id}): distanceNote "${rec.distanceNote}" contradicts actual distance ${Math.round(distCenter)} m from CORRIDOR_CENTER`
          );
        }
      }
      if (rec.landmarkId) {
        const boundCoord = landmarkCoordsById.get(rec.landmarkId);
        if (boundCoord) {
          const boundDist = haversineMeters(rec.lat, rec.lon, boundCoord.lat, boundCoord.lon);
          if (boundDist > 500) {
            addError(
              `src/data/mapData.ts (${rec.id}): landmarkId "${rec.landmarkId}" is ${Math.round(boundDist)} m away (> 500 m); bind to a closer corridor landmark or omit landmarkId`
            );
          }
          if (rec.sourceId) {
            const dedicatedLandmarks = landmarksBySourceId.get(rec.sourceId) ?? [];
            if (dedicatedLandmarks.length === 1) {
              const dedicatedId = dedicatedLandmarks[0];
              if (rec.landmarkId !== dedicatedId) {
                addError(
                  `src/data/mapData.ts (${rec.id}): shares sourceId "${rec.sourceId}" with dedicated landmark "${dedicatedId}" but binds to "${rec.landmarkId}"`
                );
              } else if (boundDist > 5) {
                addError(
                  `src/data/mapData.ts (${rec.id}): dedicated landmark "${dedicatedId}" coordinates drift by ${boundDist.toFixed(1)} m (> 5 m)`
                );
              }
            }
          }
        }
      }
    }

    for (let i = 0; i < heritageEntries.length; i += 1) {
      for (let j = i + 1; j < heritageEntries.length; j += 1) {
        const a = heritageEntries[i];
        const b = heritageEntries[j];
        const sep = haversineMeters(a.lat, a.lon, b.lat, b.lon);
        if (sep < 1) {
          addError(
            `src/data/mapData.ts: statutory heritage coordinate collision (${sep.toFixed(1)} m) between "${a.id}" and "${b.id}"`
          );
        }
      }
    }
  }

  // 11c. All 10 Wave 15 historic maps wired in timelineSpatialLayers.ts
  const wave15MapFiles = [
    'commons_1883_1894_os_six_inch_staffs_012_nw.jpg',
    'commons_1883_1894_os_six_inch_staffs_012_ne.jpg',
    'commons_1837_osd_347_cheadle.jpg',
    'commons_1771_grand_canal_trent_mersey.jpg',
    'commons_1828_smith_geological_inland_navigation.jpg',
    'commons_1920_north_staffordshire_railway_map.jpg',
    'nls_1898_1900_os_25inch_staffs_xii_14_corridor.png',
    'nls_1949_1969_os_natgrid_10k_sj84ne_sj94nw_corridor.png',
    'nls_1937_1961_os_25k_first_series_sj84_sj94_corridor.png',
    'nls_1874_1890_os_six_inch_staffs_xii_sw_corridor.png',
  ];
  for (const mapFile of wave15MapFiles) {
    if (!timelineSpatialLayersContent.includes(`'${mapFile}'`)) {
      addError(
        `src/data/timelineSpatialLayers.ts: Wave 15 historic map "${mapFile}" is not wired into any era layer`
      );
    }
  }
  const wave15LocalPlateFiles = [
    'nls_1888_1913_os_six_inch_2nd_ed_corridor.png',
    'nls_1898_1904_os_one_inch_2nd_ed_corridor.png',
    'nls_1874_1890_os_six_inch_staffs_xii_sw_corridor.png',
    'nls_1898_1900_os_25inch_staffs_xii_14_corridor.png',
    'nls_1919_1926_os_one_inch_popular_corridor.png',
    'nls_1930s_land_utilisation_survey_corridor.png',
    'nls_1937_1961_os_25k_first_series_sj84_sj94_corridor.png',
    'nls_1945_1947_os_one_inch_new_popular_corridor.png',
    'nls_1949_1969_os_natgrid_10k_sj84ne_sj94nw_corridor.png',
    'nls_bgs_sheet123_geology_corridor.png',
  ];
  for (const plateFile of wave15LocalPlateFiles) {
    if (!mapDataContent.includes(`'${plateFile}'`)) {
      addError(
        `src/data/mapData.ts: Wave 15 historic map "${plateFile}" is not wired into LOCAL_MAP_PLATES`
      );
    }
  }

  // 11d. Exact landmark-to-pair parity between COMPARISON_PAIRS and comparisonPairsIndex.ts
  if (comparisonPairsIndexContent && comparisonPairsContent) {
    if (/from\s+['"]\.\/comparisonPairs['"]/.test(comparisonPairsIndexContent)) {
      addError(
        'src/data/comparisonPairsIndex.ts: must remain lightweight and not import ./comparisonPairs'
      );
    }
    const expectedByLandmark = new Map();
    const allPairIds = [];
    const pairBlockRe = /\{\s*\n\s{4}id:\s*'([^']+)',[\s\S]*?\n\s{4}landmarkId:\s*'([^']+)',/g;
    for (const pairMatch of comparisonPairsContent.matchAll(pairBlockRe)) {
      const [, pairId, lmId] = pairMatch;
      allPairIds.push(pairId);
      const list = expectedByLandmark.get(lmId) ?? [];
      list.push(pairId);
      expectedByLandmark.set(lmId, list);
    }
    const multiIndexMatch = comparisonPairsIndexContent.match(
      /export const COMPARISON_PAIR_IDS_BY_LANDMARK[\s\S]*?=\s*\{([\s\S]*?)\};/
    );
    const singleIndexMatch = comparisonPairsIndexContent.match(
      /export const COMPARISON_PAIR_ID_BY_LANDMARK[\s\S]*?=\s*\{([\s\S]*?)\};/
    );
    const shortLabelsMatch = comparisonPairsIndexContent.match(
      /export const COMPARISON_PAIR_SHORT_LABELS[\s\S]*?=\s*\{([\s\S]*?)\};/
    );
    if (!multiIndexMatch) {
      addError(
        'src/data/comparisonPairsIndex.ts: missing export const COMPARISON_PAIR_IDS_BY_LANDMARK'
      );
    } else {
      const actualByLandmark = new Map();
      for (const entryMatch of multiIndexMatch[1].matchAll(/'([^']+)':\s*\[([^\]]*)\]/g)) {
        const lmId = entryMatch[1];
        const ids = [...entryMatch[2].matchAll(/'([^']+)'/g)].map((m) => m[1]);
        actualByLandmark.set(lmId, ids);
      }
      for (const [lmId, expectedIds] of expectedByLandmark.entries()) {
        const actualIds = actualByLandmark.get(lmId);
        if (!actualIds) {
          addError(
            `src/data/comparisonPairsIndex.ts: COMPARISON_PAIR_IDS_BY_LANDMARK is missing landmark "${lmId}" (expected [${expectedIds.join(', ')}])`
          );
        } else if (actualIds.join(',') !== expectedIds.join(',')) {
          addError(
            `src/data/comparisonPairsIndex.ts: COMPARISON_PAIR_IDS_BY_LANDMARK["${lmId}"] mismatch: got [${actualIds.join(', ')}], expected [${expectedIds.join(', ')}]`
          );
        }
      }
      for (const lmId of actualByLandmark.keys()) {
        if (!expectedByLandmark.has(lmId)) {
          addError(
            `src/data/comparisonPairsIndex.ts: COMPARISON_PAIR_IDS_BY_LANDMARK has stale landmark "${lmId}" not present in COMPARISON_PAIRS`
          );
        }
      }
      if (singleIndexMatch) {
        const actualSingle = new Map(
          [...singleIndexMatch[1].matchAll(/'([^']+)':\s*'([^']+)'/g)].map((m) => [m[1], m[2]])
        );
        for (const [lmId, expectedIds] of expectedByLandmark.entries()) {
          if (actualSingle.get(lmId) !== expectedIds[0]) {
            addError(
              `src/data/comparisonPairsIndex.ts: COMPARISON_PAIR_ID_BY_LANDMARK["${lmId}"] is "${actualSingle.get(lmId) ?? 'missing'}", expected "${expectedIds[0]}"`
            );
          }
        }
        for (const lmId of actualSingle.keys()) {
          if (!expectedByLandmark.has(lmId)) {
            addError(
              `src/data/comparisonPairsIndex.ts: COMPARISON_PAIR_ID_BY_LANDMARK has stale landmark "${lmId}"`
            );
          }
        }
      }
    }
    if (!shortLabelsMatch) {
      addError(
        'src/data/comparisonPairsIndex.ts: missing export const COMPARISON_PAIR_SHORT_LABELS'
      );
    } else {
      const labelKeys = new Set(
        [...shortLabelsMatch[1].matchAll(/'([^']+)':\s*'[^']+'/g)].map((m) => m[1])
      );
      for (const pairId of allPairIds) {
        if (!labelKeys.has(pairId)) {
          addError(
            `src/data/comparisonPairsIndex.ts: COMPARISON_PAIR_SHORT_LABELS is missing label for pair "${pairId}"`
          );
        }
      }
      const allPairIdSet = new Set(allPairIds);
      for (const labelKey of labelKeys) {
        if (!allPairIdSet.has(labelKey)) {
          addError(
            `src/data/comparisonPairsIndex.ts: COMPARISON_PAIR_SHORT_LABELS has stale key "${labelKey}" not in COMPARISON_PAIRS`
          );
        }
      }
    }
  }

  // 11e. 1:1 lightweight index parity (localStoriesIndex.ts, walkthroughsIndex.ts, hashState.ts)
  const localStoriesIndexFile = path.join(ROOT, 'src', 'data', 'localStoriesIndex.ts');
  const walkthroughsIndexFile = path.join(ROOT, 'src', 'data', 'walkthroughsIndex.ts');
  const hashStateFile = path.join(ROOT, 'src', 'utils', 'hashState.ts');

  if (fs.existsSync(localStoriesIndexFile)) {
    const lsiContent = fs.readFileSync(localStoriesIndexFile, 'utf8');
    if (/from\s+['"]\.\/(?:localStories|landmarkIndex|mapData)['"]/.test(lsiContent)) {
      addError(
        'src/data/localStoriesIndex.ts: must remain lightweight and not import localStories, landmarkIndex, or mapData'
      );
    }
    const summaryBasesBlock = lsiContent.match(
      /export const STORY_SUMMARY_BASES[\s\S]*?=\s*\[([\s\S]*?)\n\];/
    );
    const indexStoryIds = new Set(
      summaryBasesBlock
        ? [...summaryBasesBlock[1].matchAll(/\{\s*\n\s*id:\s*'([^']+)',\s*\n\s*title:/g)].map(
            (m) => m[1]
          )
        : []
    );
    const bodiesBlock = localStoriesContent.match(
      /const LOCAL_STORY_BODIES[\s\S]*?=\s*\{([\s\S]*?)\n\};/
    );
    const bodyStoryIds = new Set(
      bodiesBlock ? [...bodiesBlock[1].matchAll(/\n {2}'([^']+)':\s*\{/g)].map((m) => m[1]) : []
    );
    if (indexStoryIds.size === 0 || bodyStoryIds.size === 0) {
      addError('11e: failed to parse story entries from localStories.ts or localStoriesIndex.ts');
    } else {
      for (const id of indexStoryIds) {
        if (!bodyStoryIds.has(id)) {
          addError(
            `src/data/localStories.ts: missing story body "${id}" from localStoriesIndex.ts`
          );
        }
      }
      for (const id of bodyStoryIds) {
        if (!indexStoryIds.has(id)) {
          addError(
            `src/data/localStories.ts: extra story body "${id}" not in localStoriesIndex.ts`
          );
        }
      }
    }

    await loadTsModules([
      localStoriesIndexFile,
      LOCAL_STORIES_PATH,
      LANDMARK_INDEX_PATH,
      HOUSE_PLATE_STUBS_PATH,
      EVIDENCE_LINKS_PATH,
      path.join(ROOT, 'src', 'data', 'mapRegistry.ts'),
      MAP_DATA_PATH,
      COMPARISON_PAIRS_PATH,
      TIMELINE_SPATIAL_LAYERS_PATH,
      SOURCES_PATH,
      OVERVIEW_SOURCES_PATH,
      TIMELINE_DATA_PATH,
      path.join(ROOT, 'src', 'data', 'storyThemes.ts'),
      RESIDENTS_DATA_PATH,
      path.join(ROOT, 'src', 'data', 'galleryData.ts'),
      OVERVIEW_DATA_PATH,
      PRICES_DATA_PATH,
      path.join(ROOT, 'src', 'utils', 'publicVisibility.ts'),
      path.join(ROOT, 'src', 'utils', 'sourceBacklinks.ts'),
    ]);

    const [lsiMod, lsMod, lmiMod, snpMod, smlMod] = await Promise.all([
      loadTsModule(localStoriesIndexFile),
      loadTsModule(path.join(ROOT, 'src', 'data', 'localStories.ts')),
      loadTsModule(path.join(ROOT, 'src', 'data', 'landmarkIndex.ts')),
      loadTsModule(path.join(ROOT, 'src', 'data', 'storyNarrativePolish.ts')),
      loadTsModule(path.join(ROOT, 'src', 'utils', 'storyMapLayer.ts')),
    ]);
    const fullStoriesById = new Map(lsMod.LOCAL_STORIES.map((story) => [story.id, story]));
    const landmarksByIdForStories = new Map(lmiMod.LANDMARK_INDEX.map((lm) => [lm.id, lm]));
    const seenStoryLandmarkIds = new Map();
    for (const summary of lsiMod.STORY_SUMMARY_BASES) {
      const prevStoryId = seenStoryLandmarkIds.get(summary.landmarkId);
      if (prevStoryId) {
        addError(
          `src/data/localStoriesIndex.ts: duplicate landmarkId "${summary.landmarkId}" shared by "${prevStoryId}" and "${summary.id}" — every Story must link to a unique map landmark`
        );
      } else {
        seenStoryLandmarkIds.set(summary.landmarkId, summary.id);
      }
      const fullStory = fullStoriesById.get(summary.id);
      if (fullStory) {
        const inlineFiles = new Set(
          (snpMod.getInlinePhotosForStory?.(fullStory.id) ?? [])
            .map((cue) => cue?.file)
            .filter((file) => Boolean(file) && file !== fullStory.heroImageFile)
        );
        const expectedPlateCount = 1 + inlineFiles.size;
        if (summary.plateCount !== expectedPlateCount) {
          addError(
            `src/data/localStoriesIndex.ts: story "${summary.id}" plateCount (${summary.plateCount}) !== expected (${expectedPlateCount}) — run "npm run sync:storytelling-indexes"`
          );
        }
      }
      const landmark = landmarksByIdForStories.get(summary.landmarkId);
      if (!landmark) {
        addError(
          `src/data/localStoriesIndex.ts: story "${summary.id}" landmarkId "${summary.landmarkId}" not found in landmarkIndex.ts`
        );
      } else if (summary.lat !== landmark.lat || summary.lon !== landmark.lon) {
        addError(
          `src/data/localStoriesIndex.ts: story "${summary.id}" coords (${summary.lat}, ${summary.lon}) !== landmark "${summary.landmarkId}" (${landmark.lat}, ${landmark.lon}) — run "npm run sync:storytelling-indexes"`
        );
      }
      if (summary.preferredHistoricLayerId) {
        const resolvedLayer = smlMod.selectHistoricLayerForStory({
          era: summary.era,
          lat: summary.lat,
          lon: summary.lon,
          preferredHistoricLayerId: summary.preferredHistoricLayerId,
          focalMapYear: summary.focalMapYear,
        });
        if (resolvedLayer.layerId !== summary.preferredHistoricLayerId) {
          addError(
            `src/data/localStoriesIndex.ts: story "${summary.id}" overrides preferredHistoricLayerId "${summary.preferredHistoricLayerId}" outside its covered plateBounds at (${summary.lat}, ${summary.lon}); remove the override or use "${resolvedLayer.layerId}"`
          );
        }
      }
    }

    const indexAdvBlock = lsiContent.match(
      /export const WALKING_ADVENTURES_INDEX[\s\S]*?=\s*\[([\s\S]*?)\n\];/
    );
    const indexAdvIds = indexAdvBlock
      ? [...indexAdvBlock[1].matchAll(/\bid:\s*'([^']+)'/g)].map((m) => m[1])
      : [];
    if (fs.existsSync(hashStateFile)) {
      const hashContent = fs.readFileSync(hashStateFile, 'utf8');
      const usesCanonicalRegistry =
        hashContent.includes('WALKING_ADVENTURE_IDS') &&
        /(?:export )?const VALID_WALKING_TRAIL_IDS/.test(hashContent);
      const validTrailsMatch = hashContent.match(
        /(?:export )?const VALID_WALKING_TRAIL_IDS(?::[^=]+)?\s*=\s*\[([\s\S]*?)\];/
      );
      if (!usesCanonicalRegistry && validTrailsMatch && indexAdvIds.length > 0) {
        const hashTrailIds = [...validTrailsMatch[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
        if (hashTrailIds.join(',') !== indexAdvIds.join(',')) {
          addError(
            `src/utils/hashState.ts: VALID_WALKING_TRAIL_IDS [${hashTrailIds.join(', ')}] !== WALKING_ADVENTURES_INDEX [${indexAdvIds.join(', ')}]`
          );
        }
      }
    }
  }

  if (fs.existsSync(walkthroughsIndexFile)) {
    const wtiContent = fs.readFileSync(walkthroughsIndexFile, 'utf8');
    if (/from\s+['"]\.\/(?:mapData|landmarkIndex|localStories)['"]/.test(wtiContent)) {
      addError(
        'src/data/walkthroughsIndex.ts: must remain lightweight and not import mapData, landmarkIndex, or localStories'
      );
    }
    const extractStopsFromBlock = (stopsText) => {
      const stops = [];
      const stopBlockRe = /\{([^{}]*)\}/g;
      for (const sb of stopsText.matchAll(stopBlockRe)) {
        const body = sb[1];
        const id = body.match(/\bid:\s*'([^']+)'/)?.[1];
        const era = body.match(/\bera:\s*'([^']+)'/)?.[1];
        const landmarkId = body.match(/\blandmarkId:\s*'([^']+)'/)?.[1];
        if (id && era && landmarkId) {
          stops.push({ id, era, landmarkId });
        }
      }
      return stops;
    };
    const extractMapTours = (fullText, blockText) => {
      const tours = new Map();
      const tourRe =
        /\{\s*\n\s*id:\s*'([^']+)',\s*\n\s*title:\s*'([^']+)',[\s\S]*?\n\s*stops:\s*([A-Z0-9_]+),/g;
      for (const tm of blockText.matchAll(tourRe)) {
        const arrName = tm[3];
        const arrMatch = fullText.match(
          new RegExp(`const\\s+${arrName}[\\s\\S]*?=\\s*\\[([\\s\\S]*?)\\n\\];`)
        );
        const stops = arrMatch ? extractStopsFromBlock(arrMatch[1]) : [];
        tours.set(tm[1], { title: tm[2], stops });
      }
      return tours;
    };
    const extractSeedTours = (blockText) => {
      const tours = new Map();
      const tourRe =
        /\{\s*\n\s*id:\s*'([^']+)',\s*\n\s*title:\s*'([^']+)',[\s\S]*?\n\s*stops:\s*\[([\s\S]*?)\n\s*\],/g;
      for (const tm of blockText.matchAll(tourRe)) {
        tours.set(tm[1], { title: tm[2], stops: extractStopsFromBlock(tm[3]) });
      }
      return tours;
    };
    const mapToursBlock = mapDataContent.match(
      /export const GUIDED_TOURS[\s\S]*?=\s*\[([\s\S]*?)\n\];/
    );
    const seedToursBlock = wtiContent.match(/const GUIDED_TOUR_SEEDS[\s\S]*?=\s*\[([\s\S]*?)\n\];/);
    if (!mapToursBlock || !seedToursBlock) {
      addError(
        '11e: failed to locate GUIDED_TOURS in mapData.ts or GUIDED_TOUR_SEEDS in walkthroughsIndex.ts'
      );
    } else {
      const mapTours = extractMapTours(mapDataContent, mapToursBlock[1]);
      const seedTours = extractSeedTours(seedToursBlock[1]);
      if (mapTours.size === 0 || seedTours.size === 0) {
        addError('11e: parsed 0 guided tours from mapData.ts or walkthroughsIndex.ts');
      } else {
        for (const [tourId, mapTour] of mapTours.entries()) {
          const seedTour = seedTours.get(tourId);
          if (!seedTour) {
            addError(`src/data/walkthroughsIndex.ts: GUIDED_TOUR_SEEDS missing tour "${tourId}"`);
            continue;
          }
          if (seedTour.title !== mapTour.title) {
            addError(
              `src/data/walkthroughsIndex.ts (${tourId}): title "${seedTour.title}" !== mapData.ts "${mapTour.title}"`
            );
          }
          const mapSig = mapTour.stops.map((s) => `${s.id}|${s.era}|${s.landmarkId}`).join(';');
          const seedSig = seedTour.stops.map((s) => `${s.id}|${s.era}|${s.landmarkId}`).join(';');
          if (seedSig !== mapSig) {
            addError(
              `src/data/walkthroughsIndex.ts (${tourId}): stops mismatch vs mapData.ts GUIDED_TOURS`
            );
          }
        }
        for (const tourId of seedTours.keys()) {
          if (!mapTours.has(tourId)) {
            addError(
              `src/data/walkthroughsIndex.ts: GUIDED_TOUR_SEEDS has extra tour "${tourId}" not in mapData.ts`
            );
          }
        }
      }
    }
  }
}

// 11f. Validate lightweight plate stubs in overviewEvidence.ts and housePlateStubs.ts
// against src/data/imageManifest.json and src/data/imageVariants.json so stubs never drift.
{
  const manifestEntries = JSON.parse(manifestContent);
  const manifestByFile = new Map(manifestEntries.map((entry) => [entry.file, entry]));
  const variantsByFile = hydrateImageVariantsMap(
    JSON.parse(fs.readFileSync(IMAGE_VARIANTS_PATH, 'utf8'))
  );

  const validateStubFile = (filePath, label) => {
    if (!fs.existsSync(filePath)) {
      addError(`${label}: file missing`);
      return;
    }
    const content = fs.readFileSync(filePath, 'utf8');
    // Match each stub object literal containing file: '...' and caption: '...'
    const stubRe =
      /\{\s*file:\s*'([^']+)'\s*,\s*caption:\s*(?:'((?:\\'|[^'])*)'|"((?:\\"|[^"])*)")(?:\s*,\s*alt:\s*(?:'((?:\\'|[^'])*)'|"((?:\\"|[^"])*)"))?(?:\s*,\s*archiveRef:\s*(?:'((?:\\'|[^'])*)'|"((?:\\"|[^"])*)"))?/g;
    let count = 0;
    for (const match of content.matchAll(stubRe)) {
      count += 1;
      const file = match[1];
      const caption = (match[2] ?? match[3] ?? '').replace(/\\'/g, "'").replace(/\\"/g, '"');
      const alt = match[4] ?? match[5];
      const archiveRef = match[6] ?? match[7];
      const manifestEntry = manifestByFile.get(file);
      if (!manifestEntry) {
        addError(`${label}: stub "${file}" not found in src/data/imageManifest.json`);
        continue;
      }
      if (caption !== manifestEntry.caption) {
        addError(`${label}: caption mismatch for "${file}" vs src/data/imageManifest.json`);
      }
      if (alt !== undefined) {
        const unescapedAlt = alt.replace(/\\'/g, "'").replace(/\\"/g, '"');
        if (unescapedAlt !== manifestEntry.alt) {
          addError(`${label}: alt mismatch for "${file}" vs src/data/imageManifest.json`);
        }
      }
      if (archiveRef !== undefined) {
        const unescapedRef = archiveRef.replace(/\\'/g, "'").replace(/\\"/g, '"');
        if (unescapedRef !== (manifestEntry.archiveRef ?? '')) {
          addError(`${label}: archiveRef mismatch for "${file}" vs src/data/imageManifest.json`);
        }
      }
    }
    if (count === 0) {
      addError(`${label}: parsed 0 plate stubs`);
    }
    // Also verify any full WebP URLs in housePlateStubs.ts match imageVariants.json
    if (filePath === HOUSE_PLATE_STUBS_PATH) {
      for (const match of content.matchAll(
        /'([^']+\.(?:png|jpe?g))':\s*\{[\s\S]*?full:\s*'(\/images\/optimized\/[^']+\.webp)'/g
      )) {
        const [, file, fullUrl] = match;
        const expectedFull = variantsByFile[file]?.full;
        if (expectedFull !== fullUrl) {
          addError(
            `${label}: variant.full mismatch for "${file}" (${fullUrl} !== ${expectedFull})`
          );
        }
      }
    }
  };

  validateStubFile(OVERVIEW_EVIDENCE_PATH, 'src/data/overviewEvidence.ts');
  validateStubFile(HOUSE_PLATE_STUBS_PATH, 'src/data/housePlateStubs.ts');

  // Deep variant parity for housePlateStubs.ts (all WebP/AVIF URLs, width, height, profile)
  // and RESIDENT_EVIDENCE_STUBS parity against imageManifest.json and RESIDENT_EVIDENCE
  if (fs.existsSync(HOUSE_PLATE_STUBS_PATH)) {
    const [houseStubsMod, evidenceFilesMod] = await Promise.all([
      loadTsModule(HOUSE_PLATE_STUBS_PATH),
      loadTsModule(path.join(ROOT, 'src', 'data', 'evidenceLinkFiles.ts')),
    ]);
    const houseStubsSrc = fs.readFileSync(HOUSE_PLATE_STUBS_PATH, 'utf8');
    const terraceStubKeys = [
      ...houseStubsSrc.matchAll(/'([^']+\.(?:png|jpe?g))':\s*\{\s*\n\s*file:/g),
    ].map((m) => m[1]);
    const VARIANT_URL_KEYS = ['full', 'thumbNative', 'w480', 'w640', 'w800', 'w1200', 'w1600'];
    const resolvedTerraceStubs =
      typeof houseStubsMod.resolveTerracePlateStubs === 'function'
        ? houseStubsMod.resolveTerracePlateStubs(terraceStubKeys)
        : [];
    if (resolvedTerraceStubs.length !== terraceStubKeys.length) {
      addError(
        `src/data/housePlateStubs.ts: expected ${terraceStubKeys.length} terrace plate stubs, resolved ${resolvedTerraceStubs.length}`
      );
    }
    for (const stub of resolvedTerraceStubs) {
      const expected = variantsByFile[stub.file];
      if (!expected) {
        addError(
          `src/data/housePlateStubs.ts: "${stub.file}" missing from src/data/imageVariants.json`
        );
        continue;
      }
      const actual = stub.variant ?? {};
      for (const dimKey of ['width', 'height', 'profile']) {
        if (actual[dimKey] !== expected[dimKey]) {
          addError(
            `src/data/housePlateStubs.ts: variant.${dimKey} mismatch for "${stub.file}" (${actual[dimKey]} !== ${expected[dimKey]})`
          );
        }
      }
      for (const urlKey of VARIANT_URL_KEYS) {
        if ((actual[urlKey] ?? undefined) !== (expected[urlKey] ?? undefined)) {
          addError(
            `src/data/housePlateStubs.ts: variant.${urlKey} mismatch for "${stub.file}" (${actual[urlKey]} !== ${expected[urlKey]})`
          );
        }
        const actualAvif = actual.avif?.[urlKey] ?? undefined;
        const expectedAvif = expected.avif?.[urlKey] ?? undefined;
        if (actualAvif !== expectedAvif) {
          addError(
            `src/data/housePlateStubs.ts: variant.avif.${urlKey} mismatch for "${stub.file}" (${actualAvif} !== ${expectedAvif})`
          );
        }
      }
    }

    const residentStubs = houseStubsMod.RESIDENT_EVIDENCE_STUBS ?? {};
    const residentEvidence = evidenceFilesMod.RESIDENT_EVIDENCE ?? {};
    for (const [residentKey, expectedFiles] of Object.entries(residentEvidence)) {
      const stubList = residentStubs[residentKey];
      if (!Array.isArray(stubList)) {
        addError(
          `src/data/housePlateStubs.ts: RESIDENT_EVIDENCE_STUBS is missing resident key "${residentKey}" from RESIDENT_EVIDENCE`
        );
        continue;
      }
      const actualFiles = stubList.map((s) => s.file);
      if (
        actualFiles.length !== expectedFiles.length ||
        actualFiles.some((f, i) => f !== expectedFiles[i])
      ) {
        addError(
          `src/data/housePlateStubs.ts: RESIDENT_EVIDENCE_STUBS["${residentKey}"] files (${actualFiles.join(', ')}) do not match RESIDENT_EVIDENCE (${expectedFiles.join(', ')})`
        );
      }
      for (const stub of stubList) {
        const manifestEntry = manifestByFile.get(stub.file);
        if (!manifestEntry) {
          addError(
            `src/data/housePlateStubs.ts: RESIDENT_EVIDENCE_STUBS["${residentKey}"] file "${stub.file}" not found in src/data/imageManifest.json`
          );
          continue;
        }
        if (stub.caption !== manifestEntry.caption) {
          addError(
            `src/data/housePlateStubs.ts: RESIDENT_EVIDENCE_STUBS["${residentKey}"] caption mismatch for "${stub.file}"`
          );
        }
        if (stub.archiveRef !== undefined && stub.archiveRef !== (manifestEntry.archiveRef ?? '')) {
          addError(
            `src/data/housePlateStubs.ts: RESIDENT_EVIDENCE_STUBS["${residentKey}"] archiveRef mismatch for "${stub.file}"`
          );
        }
      }
    }
    for (const residentKey of Object.keys(residentStubs)) {
      if (!(residentKey in residentEvidence)) {
        addError(
          `src/data/housePlateStubs.ts: RESIDENT_EVIDENCE_STUBS has stale resident key "${residentKey}" not in RESIDENT_EVIDENCE`
        );
      }
    }
  }
}

// 11. Wave 40/43 Discoverability & spatial provenance invariants: landmark plate resolution, proximity gate, Historic Photographs geo-coverage, and CRT timeline linkage
{
  const manifestPath = path.join(ROOT, 'src/data/imageManifest.json');
  const landmarkIndexPath = path.join(ROOT, 'src/data/landmarkIndex.ts');
  const evidenceFilesPath = path.join(ROOT, 'src/data/evidenceLinkFiles.ts');
  const manifestEntries = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const manifestByFile = new Map(manifestEntries.map((entry) => [entry.file, entry]));
  const manifestFiles = new Set(manifestEntries.map((entry) => entry.file));
  const landmarkContent = fs.readFileSync(landmarkIndexPath, 'utf8');
  const evidenceContent = fs.readFileSync(evidenceFilesPath, 'utf8');

  const MAX_HISTORIC_PHOTO_SITE_DISTANCE_METRES = 350;
  const MAX_COMMONS_PHOTO_SITE_DISTANCE_METRES = 500;
  const MAX_AERIAL_CORRIDOR_DISTANCE_METRES = 1000;

  // Verified site coordinates for distant/corridor-wide plates (preventing re-pinning onto unrelated landmarks)
  const VERIFIED_PLATE_SITE_COORDINATES = new Map([
    ['pasttrack_1916_werrington_windmill_postcard_48496.jpg', { lat: 53.0252, lon: -2.0942 }],
    ['pasttrack_1944_windmill_hotel_werrington_postcard_48753.jpg', { lat: 53.0255, lon: -2.0951 }],
    ['pasttrack_1937_meakin_eagle_pottery_hanley_33292.jpg', { lat: 53.0236, lon: -2.1725 }],
    ['pasttrack_1979_milton_queen_caldon_canal_17662.jpg', { lat: 53.0241, lon: -2.1642 }],
    [
      'commons_1985_loading_johnsons_pottery_imperial_works_3318415.jpg',
      { lat: 53.0241, lon: -2.1642 },
    ],
    ['commons_1999_reclaimed_coal_spoil_heap_hanley_344864.jpg', { lat: 53.0321, lon: -2.1744 }],
    ['commons_1970_bus_leaving_hanley_bus_station_7052508.jpg', { lat: 53.0228, lon: -2.173 }],
    ['commons_1982_bottle_kilns_dresden_mills_hanley_6437845.jpg', { lat: 53.0211, lon: -2.1651 }],
    ['commons_1999_bridgewater_pottery_works_eastwood_344857.jpg', { lat: 53.0214, lon: -2.1668 }],
    ['commons_1993_caldon_canal_hanley_3858.jpg', { lat: 53.0214, lon: -2.1668 }],
    [
      'pasttrack_1950_1959_millfield_junction_adderley_green_21968.jpg',
      { lat: 52.9922, lon: -2.1404 },
    ],
    ['pasttrack_1984_top_staircase_lock_caldon_canal_33643.jpg', { lat: 53.0193, lon: -2.1912 }],
    ['commons_1978_etruria_bottom_lock_caldon_canal_4464810.jpg', { lat: 53.0195, lon: -2.192 }],
    ['commons_1978_bottom_chamber_etruria_locks_6996438.jpg', { lat: 53.0195, lon: -2.192 }],
    ['commons_1978_locks_1_and_2_caldon_canal_2464313.jpg', { lat: 53.0193, lon: -2.1914 }],
    ['commons_1986_shirleys_etruscan_bone_stone_mill_637717.jpg', { lat: 53.0198, lon: -2.1922 }],
    ['commons_1993_etruria_caldon_canal_junction.jpg', { lat: 53.0195, lon: -2.1924 }],
    ['commons_1999_canal_lock_etruria_344859.jpg', { lat: 53.0195, lon: -2.192 }],
    ['crt_1969_bw200_1_18_12_etruria_junction_1.jpg', { lat: 53.0195, lon: -2.1924 }],
    ['crt_1969_bw200_1_18_12_etruria_junction_2.jpg', { lat: 53.0195, lon: -2.1924 }],
    ['crt_1969_bw200_1_52_1_43_etruria_staircase_locks.jpg', { lat: 53.0193, lon: -2.1914 }],
    ['pasttrack_1982_roebuck_hotel_leek_road_435.jpg', { lat: 53.0059, lon: -2.1774 }],
    [
      'pasttrack_1992_royal_mail_sorting_office_leek_road_33627.jpg',
      { lat: 53.0108, lon: -2.1731 },
    ],
  ]);

  const osGridToLatLon = (gridStr) => {
    const clean = gridStr.replace(/\s+/g, '').toUpperCase();
    const match = clean.match(/^([A-Z]{2})(\d+)$/);
    if (!match) return null;
    const [, letters, digits] = match;
    if (digits.length % 2 !== 0 || digits.length < 6) return null;
    const gridOffsets = { SJ: [300000, 300000], SK: [400000, 300000] };
    const origin = gridOffsets[letters];
    if (!origin) return null;
    const half = digits.length / 2;
    const scale = 10 ** (5 - half);
    const E = origin[0] + Number(digits.slice(0, half)) * scale + scale / 2;
    const N = origin[1] + Number(digits.slice(half)) * scale + scale / 2;

    const a = 6377563.396;
    const b = 6356256.909;
    const F0 = 0.9996012717;
    const lat0 = (49 * Math.PI) / 180;
    const lon0 = (-2 * Math.PI) / 180;
    const N0 = -100000;
    const E0 = 400000;
    const e2 = 1 - (b * b) / (a * a);
    const n = (a - b) / (a + b);
    const n2 = n * n;
    const n3 = n2 * n;
    let lat = lat0;
    let M = 0;
    for (let iter = 0; iter < 12; iter += 1) {
      lat = (N - N0 - M) / (a * F0) + lat;
      const Ma = (1 + n + (5 / 4) * n2 + (5 / 4) * n3) * (lat - lat0);
      const Mb = (3 * n + 3 * n2 + (21 / 8) * n3) * Math.sin(lat - lat0) * Math.cos(lat + lat0);
      const Mc =
        ((15 / 8) * n2 + (15 / 8) * n3) * Math.sin(2 * (lat - lat0)) * Math.cos(2 * (lat + lat0));
      const Md = (35 / 24) * n3 * Math.sin(3 * (lat - lat0)) * Math.cos(3 * (lat + lat0));
      M = b * F0 * (Ma - Mb + Mc - Md);
      if (Math.abs(N - N0 - M) < 0.00001) break;
    }
    const cosLat = Math.cos(lat);
    const sinLat = Math.sin(lat);
    const nu = (a * F0) / Math.sqrt(1 - e2 * sinLat * sinLat);
    const rho = (a * F0 * (1 - e2)) / (1 - e2 * sinLat * sinLat) ** 1.5;
    const eta2 = nu / rho - 1;
    const tanLat = Math.tan(lat);
    const tan2 = tanLat * tanLat;
    const tan4 = tan2 * tan2;
    const tan6 = tan4 * tan2;
    const secLat = 1 / cosLat;
    const nu3 = nu ** 3;
    const nu5 = nu ** 5;
    const nu7 = nu ** 7;
    const VII = tanLat / (2 * rho * nu);
    const VIII = (tanLat / (24 * rho * nu3)) * (5 + 3 * tan2 + eta2 - 9 * tan2 * eta2);
    const IX = (tanLat / (720 * rho * nu5)) * (61 + 90 * tan2 + 45 * tan4);
    const X = secLat / nu;
    const XI = (secLat / (6 * nu3)) * (nu / rho + 2 * tan2);
    const XII = (secLat / (120 * nu5)) * (5 + 28 * tan2 + 24 * tan4);
    const XIIA = (secLat / (5040 * nu7)) * (61 + 662 * tan2 + 1320 * tan4 + 720 * tan6);
    const dE = E - E0;
    const latOSGB = lat - VII * dE ** 2 + VIII * dE ** 4 - IX * dE ** 6;
    const lonOSGB = lon0 + X * dE - XI * dE ** 3 + XII * dE ** 5 - XIIA * dE ** 7;
    return {
      lat: (latOSGB * 180) / Math.PI + 0.00045,
      lon: (lonOSGB * 180) / Math.PI - 0.00145,
    };
  };

  const haversineMetres = (lat1, lon1, lat2, lon2) => {
    const R = 6371000;
    const toRad = (deg) => (deg * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  };

  const osGridRegex = /\b(S[JK]\s*\d{3,5}\s*\d{3,5})\b/;
  const commonsSourcesPath = path.join(ROOT, 'src', 'data', 'commonsSources.json');
  const commonsByFile = new Map(
    (fs.existsSync(commonsSourcesPath)
      ? JSON.parse(fs.readFileSync(commonsSourcesPath, 'utf8'))
      : []
    )
      .filter(
        (c) =>
          typeof c?.file === 'string' &&
          Number.isFinite(c?.geoLat) &&
          Number.isFinite(c?.geoLon) &&
          !(c.geoLat === 0 && c.geoLon === 0)
      )
      .map((c) => [c.file, { lat: c.geoLat, lon: c.geoLon }])
  );

  const mappedFiles = new Set();
  const landmarkCoordsByIdLocal = new Map();
  const landmarkBlocks = landmarkContent.split(/\n {2}\{\n/).slice(1);
  for (const block of landmarkBlocks) {
    const id = block.match(/\bid:\s*'([^']+)'/)?.[1];
    if (!id) continue;
    const landmarkLat = Number(block.match(/\blat:\s*([0-9.-]+)/)?.[1]);
    const landmarkLon = Number(block.match(/\blon:\s*([0-9.-]+)/)?.[1]);
    if (Number.isFinite(landmarkLat) && Number.isFinite(landmarkLon)) {
      landmarkCoordsByIdLocal.set(id, { lat: landmarkLat, lon: landmarkLon });
    }
    const filesInBlock = [...block.matchAll(/'([^']+\.(?:png|jpe?g|webp))'/g)].map((m) => m[1]);
    const validFiles = filesInBlock.filter((file) => manifestFiles.has(file));
    if (validFiles.length === 0) {
      addError(`src/data/landmarkIndex.ts (${id}): landmark resolves to 0 valid gallery plates`);
    }
    for (const file of validFiles) {
      mappedFiles.add(file);
      if (!Number.isFinite(landmarkLat) || !Number.isFinite(landmarkLon)) continue;
      const manifestEntry = manifestByFile.get(file);
      let plateCoords = VERIFIED_PLATE_SITE_COORDINATES.get(file) ?? null;
      let isCommonsGeoFallback = false;
      if (!plateCoords && manifestEntry) {
        const text = [manifestEntry.caption, manifestEntry.archiveRef].filter(Boolean).join(' ');
        const gridMatch = text.match(osGridRegex);
        if (gridMatch) {
          plateCoords = osGridToLatLon(gridMatch[1]);
        }
      }
      if (!plateCoords && commonsByFile.has(file)) {
        plateCoords = commonsByFile.get(file);
        isCommonsGeoFallback = true;
      }
      if (plateCoords) {
        const distanceM = Math.round(
          haversineMetres(landmarkLat, landmarkLon, plateCoords.lat, plateCoords.lon)
        );
        const maxAllowedM = isCommonsGeoFallback
          ? manifestEntry?.category === 'Maps & Aerials'
            ? MAX_AERIAL_CORRIDOR_DISTANCE_METRES
            : MAX_COMMONS_PHOTO_SITE_DISTANCE_METRES
          : manifestEntry?.category === 'Historic Photographs'
            ? MAX_HISTORIC_PHOTO_SITE_DISTANCE_METRES
            : MAX_AERIAL_CORRIDOR_DISTANCE_METRES;
        if (distanceM > maxAllowedM) {
          addError(
            `src/data/landmarkIndex.ts (${id}): plate "${file}" is mapped ${distanceM} m from its verified site coordinates (max ${maxAllowedM} m)`
          );
        }
      }
    }
  }

  // Inline summary coordinate parity check against LANDMARK_INDEX
  const mapDataRawForSpatial = fs.readFileSync(path.join(ROOT, 'src/data/mapData.ts'), 'utf8');
  const mapLandmarkBlocks = mapDataRawForSpatial.split(/\n {2}\{\n/).slice(1);
  for (const mBlock of mapLandmarkBlocks) {
    const mId = mBlock.match(/\bid:\s*'([^']+)'/)?.[1];
    if (!mId) continue;
    const pin = landmarkCoordsByIdLocal.get(mId);
    if (!pin) continue;
    const summaryBlock =
      mBlock.match(/summary:\s*([\s\S]*?),\n\s*(?:sourceIds|imageFile|era|category)/)?.[1] ?? '';
    for (const cm of summaryBlock.matchAll(/\b(5[23]\.\d{3,6})[°,\s]+(-2\.\d{3,6})\b/g)) {
      const sLat = Number(cm[1]);
      const sLon = Number(cm[2]);
      const dist = Math.round(haversineMetres(pin.lat, pin.lon, sLat, sLon));
      if (dist > 50) {
        addError(
          `src/data/mapData.ts (${mId}): inline summary coordinates (${sLat}, ${sLon}) drift ${dist} m from landmarkIndex.ts (${pin.lat}, ${pin.lon}) (max 50 m)`
        );
      }
    }
  }

  // Then & Now COMPARISON_PAIRS proximity check against linked landmarkId
  const WIDE_ESTATE_COMPARISON_MAX_DISTANCE_METRES = new Map([
    ['bentilee-ubberley-estate-growth', 700],
  ]);
  const comparisonPairsRaw = fs.readFileSync(
    path.join(ROOT, 'src/data/comparisonPairs.ts'),
    'utf8'
  );
  const pairBlocks = comparisonPairsRaw.split(/\n {2}\{\n/).slice(1);
  for (const pBlock of pairBlocks) {
    const pId = pBlock.match(/\bid:\s*'([^']+)'/)?.[1];
    const lmId = pBlock.match(/\blandmarkId:\s*'([^']+)'/)?.[1];
    if (!pId || !lmId) continue;
    const pin = landmarkCoordsByIdLocal.get(lmId);
    if (!pin) continue;
    const maxDist =
      WIDE_ESTATE_COMPARISON_MAX_DISTANCE_METRES.get(pId) ?? MAX_COMMONS_PHOTO_SITE_DISTANCE_METRES;
    for (const fileMatch of pBlock.matchAll(/(?:beforeFile|afterFile):\s*'([^']+)'/g)) {
      const pFile = fileMatch[1];
      const pCoords = commonsByFile.get(pFile);
      if (!pCoords) continue;
      const dist = Math.round(haversineMetres(pin.lat, pin.lon, pCoords.lat, pCoords.lon));
      if (dist > maxDist) {
        addError(
          `src/data/comparisonPairs.ts (${pId}): photo "${pFile}" is ${dist} m from linked landmark "${lmId}" (max ${maxDist} m)`
        );
      }
    }
  }

  // Wave 84: Declarative linkageScope replaces hardcoded UNMAPPED_HISTORIC_PHOTO_ALLOWLIST.
  const VALID_LINKAGE_SCOPES = new Set(['story_only_corridor', 'wider_potteries_unpinned']);
  const OUT_OF_CORRIDOR_STORY_HOMONYM_RE =
    /\b(hednesford|horncastle|lincolnshire|lindsey|shropshire|cambridgeshire|carlow|milton regis|gnosall|swynnerton|oban|ruislip|middlesex|isle of wight|norton green|baddeley green|stockton brook)\b/i;
  const storyNarrativePolishRaw = fs.existsSync(path.join(ROOT, 'src/data/storyNarrativePolish.ts'))
    ? fs.readFileSync(path.join(ROOT, 'src/data/storyNarrativePolish.ts'), 'utf8')
    : '';
  const localStoriesFileLiterals = new Set();
  for (const src of [localStoriesContent, localStoriesIndexContent, storyNarrativePolishRaw]) {
    for (const match of src.matchAll(/['"]([a-z0-9_.-]+\.(?:jpg|png))['"]/gi)) {
      localStoriesFileLiterals.add(match[1]);
    }
  }
  const comparisonPairFileLiterals = new Set();
  for (const match of comparisonPairsRaw.matchAll(/['"]([a-z0-9_.-]+\.(?:jpg|png))['"]/gi)) {
    comparisonPairFileLiterals.add(match[1]);
  }
  const localStoriesSourceIdLiterals = new Set();
  for (const match of localStoriesContent.matchAll(/['"]([a-z0-9_.-]+)['"]/gi)) {
    localStoriesSourceIdLiterals.add(match[1]);
  }
  for (const err of validateWiderPotteriesIsolation({
    manifestEntries,
    storyFiles: localStoriesFileLiterals,
  })) {
    addError(err);
  }
  for (const entry of manifestEntries) {
    const scope = entry.linkageScope;
    if (scope !== undefined && !VALID_LINKAGE_SCOPES.has(scope)) {
      addError(
        `src/data/imageManifest.json (${entry.file}): invalid linkageScope "${scope}" (expected "story_only_corridor" or "wider_potteries_unpinned")`
      );
    }
    if (scope === 'story_only_corridor') {
      const isReferencedInStories =
        localStoriesFileLiterals.has(entry.file) ||
        comparisonPairFileLiterals.has(entry.file) ||
        (typeof entry.sourceId === 'string' &&
          entry.sourceId.length > 0 &&
          localStoriesSourceIdLiterals.has(entry.sourceId));
      if (!isReferencedInStories) {
        addError(
          `src/data/imageManifest.json (${entry.file}): linkageScope "story_only_corridor" plate is not referenced in src/data/localStories.ts (re-scope to "wider_potteries_unpinned" if gallery-only)`
        );
      }
      const combinedText = [entry.file, entry.caption, entry.alt].filter(Boolean).join(' ');
      const homonymMatch = combinedText.match(OUT_OF_CORRIDOR_STORY_HOMONYM_RE);
      const isCaldonStocktonBrook =
        homonymMatch &&
        /^stockton\s+brook$/i.test(homonymMatch[0]) &&
        /\bCaldon\s+Canal\b/i.test(combinedText);
      if (homonymMatch && !isCaldonStocktonBrook) {
        addError(
          `src/data/imageManifest.json (${entry.file}): linkageScope "story_only_corridor" plate matches out-of-corridor homonym "${homonymMatch[0]}"`
        );
      }
    }
    if (
      (scope === 'story_only_corridor' || scope === 'wider_potteries_unpinned') &&
      mappedFiles.has(entry.file)
    ) {
      addError(
        `src/data/imageManifest.json (${entry.file}): linkageScope "${scope}" contradicts src/data/landmarkIndex.ts — plate is pinned to a map landmark; remove linkageScope`
      );
    }
    if (
      !mappedFiles.has(entry.file) &&
      scope !== 'story_only_corridor' &&
      scope !== 'wider_potteries_unpinned'
    ) {
      addError(
        `src/data/landmarkIndex.ts: ${entry.category} plate "${entry.file}" is not geo-mapped to any landmark and has no declarative linkageScope in src/data/imageManifest.json`
      );
    }
    if (
      /^crt_.*\.(?:jpe?g|png)$/i.test(entry.file) &&
      scope !== 'wider_potteries_unpinned' &&
      scope !== 'story_only_corridor' &&
      !evidenceContent.includes(`'${entry.file}'`)
    ) {
      addError(
        `src/data/evidenceLinkFiles.ts: Wave 37 CRT plate "${entry.file}" is not linked in TIMELINE_EVIDENCE`
      );
    }
  }
}

// 11g. Wave 47 Structured Registry & Cross-Module Parity (via esbuild)
{
  const [mapRegistryMod, mapDataMod, comparisonPairsMod, timelineSpatialMod, localStoriesIndexMod] =
    await Promise.all([
      loadTsModule(path.join(ROOT, 'src', 'data', 'mapRegistry.ts')),
      loadTsModule(MAP_DATA_PATH),
      loadTsModule(COMPARISON_PAIRS_PATH),
      loadTsModule(TIMELINE_SPATIAL_LAYERS_PATH),
      loadTsModule(LOCAL_STORIES_INDEX_PATH),
    ]);

  const manifestEntries = JSON.parse(manifestContent);
  const manifestFiles = new Set(manifestEntries.map((entry) => entry.file));
  const mapLayerIdSet = new Set(mapRegistryMod.ALL_MAP_LAYER_IDS);
  const wmsLayerIdSet = new Set(mapRegistryMod.WMS_LAYER_IDS);
  const mapLandmarkIdSet = new Set(mapDataMod.MAP_LANDMARKS.map((lm) => lm.id));

  // 1) mapRegistry.ts <-> mapData.ts & localStoriesIndex.ts parity
  const declaredMapLayers = mapDataMod.ALL_MAP_LAYERS.map((layer) => layer.id);
  if (declaredMapLayers.join(',') !== mapRegistryMod.ALL_MAP_LAYER_IDS.join(',')) {
    addError(
      `src/data/mapRegistry.ts: ALL_MAP_LAYER_IDS [${mapRegistryMod.ALL_MAP_LAYER_IDS.join(', ')}] !== mapData.ts ALL_MAP_LAYERS [${declaredMapLayers.join(', ')}]`
    );
  }
  const declaredWmsLayers = [
    ...mapDataMod.GEOLOGY_WMS_OVERLAYS,
    ...mapDataMod.ARCGIS_GEOJSON_OVERLAYS,
  ].map((layer) => layer.id);
  if (declaredWmsLayers.join(',') !== mapRegistryMod.WMS_LAYER_IDS.join(',')) {
    addError(
      `src/data/mapRegistry.ts: WMS_LAYER_IDS [${mapRegistryMod.WMS_LAYER_IDS.join(', ')}] !== mapData.ts GEOLOGY_WMS_OVERLAYS + ARCGIS_GEOJSON_OVERLAYS [${declaredWmsLayers.join(', ')}]`
    );
  }
  const declaredAdventures = localStoriesIndexMod.WALKING_ADVENTURES_INDEX.map((adv) => adv.id);
  if (declaredAdventures.join(',') !== mapRegistryMod.WALKING_ADVENTURE_IDS.join(',')) {
    addError(
      `src/data/mapRegistry.ts: WALKING_ADVENTURE_IDS [${mapRegistryMod.WALKING_ADVENTURE_IDS.join(', ')}] !== localStoriesIndex.ts WALKING_ADVENTURES_INDEX [${declaredAdventures.join(', ')}]`
    );
  }
  const declaredTours = mapDataMod.GUIDED_TOURS.map((tour) => tour.id);
  if (declaredTours.join(',') !== mapRegistryMod.GUIDED_TOUR_IDS.join(',')) {
    addError(
      `src/data/mapRegistry.ts: GUIDED_TOUR_IDS [${mapRegistryMod.GUIDED_TOUR_IDS.join(', ')}] !== mapData.ts GUIDED_TOURS [${declaredTours.join(', ')}]`
    );
  }
  const landmarkCategorySet = new Set(mapDataMod.MAP_LANDMARKS.map((lm) => lm.category));
  const pinFilterSet = new Set(mapRegistryMod.MAP_PIN_FILTER_IDS);
  if (!pinFilterSet.has('All')) {
    addError('src/data/mapRegistry.ts: MAP_PIN_FILTER_IDS must include "All"');
  }
  for (const cat of landmarkCategorySet) {
    if (!pinFilterSet.has(cat)) {
      addError(
        `src/data/mapRegistry.ts: MAP_PIN_FILTER_IDS is missing MAP_LANDMARKS category "${cat}"`
      );
    }
  }
  const compositePinFilters = mapRegistryMod.COMPOSITE_MAP_PIN_FILTERS ?? {};
  for (const filterId of mapRegistryMod.MAP_PIN_FILTER_IDS) {
    if (filterId === 'All') continue;
    const compositeMembers = compositePinFilters[filterId];
    if (Array.isArray(compositeMembers) && compositeMembers.length > 0) {
      for (const member of compositeMembers) {
        if (!landmarkCategorySet.has(member)) {
          addError(
            `src/data/mapRegistry.ts: COMPOSITE_MAP_PIN_FILTERS["${filterId}"] references unused category "${member}" not present in MAP_LANDMARKS`
          );
        }
      }
      continue;
    }
    if (!landmarkCategorySet.has(filterId)) {
      addError(
        `src/data/mapRegistry.ts: MAP_PIN_FILTER_IDS contains unused category "${filterId}" not present in MAP_LANDMARKS`
      );
    }
  }

  // 2) LOCAL_MAP_PLATES files, sheets, and numeric bounds
  const localPlateFiles = new Set();
  for (const [layerId, plate] of Object.entries(mapDataMod.LOCAL_MAP_PLATES)) {
    if (!mapLayerIdSet.has(layerId)) {
      addError(
        `src/data/mapData.ts: LOCAL_MAP_PLATES key "${layerId}" is not in ALL_MAP_LAYER_IDS`
      );
    }
    if (!manifestFiles.has(plate.imageFile)) {
      addError(
        `src/data/mapData.ts: LOCAL_MAP_PLATES["${layerId}"].imageFile "${plate.imageFile}" not in imageManifest.json`
      );
    }
    localPlateFiles.add(plate.imageFile);
    const validateBounds = (bounds, label) => {
      if (
        !Array.isArray(bounds) ||
        bounds.length !== 2 ||
        !Array.isArray(bounds[0]) ||
        !Array.isArray(bounds[1])
      ) {
        addError(`src/data/mapData.ts: ${label} has invalid bounds shape`);
        return;
      }
      const [[south, west], [north, east]] = bounds;
      if (
        !Number.isFinite(south) ||
        !Number.isFinite(west) ||
        !Number.isFinite(north) ||
        !Number.isFinite(east) ||
        south >= north ||
        west >= east
      ) {
        addError(
          `src/data/mapData.ts: ${label} has invalid bounds [[${south}, ${west}], [${north}, ${east}]]`
        );
      }
    };
    validateBounds(plate.bounds, `LOCAL_MAP_PLATES["${layerId}"]`);
    if (Array.isArray(plate.sheets)) {
      plate.sheets.forEach((sheet, idx) => {
        if (!manifestFiles.has(sheet.imageFile)) {
          addError(
            `src/data/mapData.ts: LOCAL_MAP_PLATES["${layerId}"].sheets[${idx}].imageFile "${sheet.imageFile}" not in imageManifest.json`
          );
        }
        localPlateFiles.add(sheet.imageFile);
        validateBounds(sheet.bounds, `LOCAL_MAP_PLATES["${layerId}"].sheets[${idx}]`);
      });
    }
  }
  // 2b) Bucknall Hospital 1902 plate bounds containment check
  const bucknallHospitalLandmark = mapDataMod.MAP_LANDMARKS.find(
    (lm) => lm.id === 'bucknall-hospital'
  );
  const bucknallHospitalPlate = mapDataMod.LOCAL_MAP_PLATES['bucknall-hospital-1902'];
  if (bucknallHospitalLandmark && bucknallHospitalPlate?.bounds) {
    const [[south, west], [north, east]] = bucknallHospitalPlate.bounds;
    if (
      bucknallHospitalLandmark.lat < south ||
      bucknallHospitalLandmark.lat > north ||
      bucknallHospitalLandmark.lon < west ||
      bucknallHospitalLandmark.lon > east
    ) {
      addError(
        `src/data/mapData.ts: LOCAL_MAP_PLATES["bucknall-hospital-1902"].bounds [[${south}, ${west}], [${north}, ${east}]] does not contain bucknall-hospital landmark (${bucknallHospitalLandmark.lat}, ${bucknallHospitalLandmark.lon})`
      );
    }
  }

  // 2c) Unified offline WGS84 haversine proximity check for Then & Now comparison pairs against commonsSources.json geoLat/geoLon
  const commonsGeoPath = path.join(ROOT, 'src', 'data', 'commonsSources.json');
  if (fs.existsSync(commonsGeoPath)) {
    const commonsGeoEntries = JSON.parse(fs.readFileSync(commonsGeoPath, 'utf8'));
    const geoByFile = new Map();
    for (const entry of commonsGeoEntries) {
      if (
        entry?.file &&
        typeof entry.geoLat === 'number' &&
        typeof entry.geoLon === 'number' &&
        Number.isFinite(entry.geoLat) &&
        Number.isFinite(entry.geoLon) &&
        !(entry.geoLat === 0 && entry.geoLon === 0)
      ) {
        geoByFile.set(entry.file, {
          lat: Number(entry.geoLat),
          lon: Number(entry.geoLon),
          toleranceMeters: Number.isFinite(entry.geoToleranceMeters)
            ? Number(entry.geoToleranceMeters)
            : 1000,
        });
      }
    }
    const landmarkById = new Map(mapDataMod.MAP_LANDMARKS.map((lm) => [lm.id, lm]));
    for (const geoErr of validateComparisonPairsGeoProximity(
      comparisonPairsMod.COMPARISON_PAIRS,
      landmarkById,
      geoByFile
    )) {
      addError(geoErr);
    }
  }

  const offlineTrailsContent = fs.readFileSync(
    path.join(ROOT, 'src', 'utils', 'offlineTrails.ts'),
    'utf8'
  );
  const offlinePlatesMatch = offlineTrailsContent.match(
    /const CORE_LOCAL_MAP_PLATES\s*=\s*\[([\s\S]*?)\]\s*as const;/
  );
  const coreLocalMapPlateFiles = offlinePlatesMatch
    ? [...offlinePlatesMatch[1].matchAll(/'([^']+)'/g)].map((m) => m[1])
    : [];
  for (const corePlateFile of coreLocalMapPlateFiles) {
    if (!manifestFiles.has(corePlateFile)) {
      addError(
        `src/utils/offlineTrails.ts: CORE_LOCAL_MAP_PLATES entry "${corePlateFile}" not in imageManifest.json`
      );
    }
    if (!localPlateFiles.has(corePlateFile) && corePlateFile !== 'osm_corridor_overview.png') {
      addError(
        `src/utils/offlineTrails.ts: CORE_LOCAL_MAP_PLATES entry "${corePlateFile}" is not registered in LOCAL_MAP_PLATES`
      );
    }
  }

  // 3) COMPARISON_PAIRS structured manifest, optional landmarkId/timelineEventId/storyId, and zero-drift index check
  const localStoriesMod = await loadTsModule(path.join(ROOT, 'src', 'data', 'localStories.ts'));
  const localStoryIdSet = new Set(localStoriesMod.LOCAL_STORIES.map((story) => story.id));
  for (const pair of comparisonPairsMod.COMPARISON_PAIRS) {
    for (const field of ['beforeFile', 'afterFile']) {
      if (!manifestFiles.has(pair[field])) {
        addError(
          `src/data/comparisonPairs.ts (${pair.id}): ${field} "${pair[field]}" not in imageManifest.json`
        );
      }
    }
    for (const side of ['before', 'after']) {
      for (const altFile of pair.alternates?.[side] ?? []) {
        if (!manifestFiles.has(altFile)) {
          addError(
            `src/data/comparisonPairs.ts (${pair.id}): alternates.${side} "${altFile}" not in imageManifest.json`
          );
        }
      }
    }
    if (pair.landmarkId && !mapLandmarkIdSet.has(pair.landmarkId)) {
      addError(
        `src/data/comparisonPairs.ts (${pair.id}): landmarkId "${pair.landmarkId}" not found in MAP_LANDMARKS`
      );
    }
    if (pair.timelineEventId && !timelineIdSet.has(pair.timelineEventId)) {
      addError(
        `src/data/comparisonPairs.ts (${pair.id}): timelineEventId "${pair.timelineEventId}" not found in TIMELINE`
      );
    }
    if (pair.storyId && !localStoryIdSet.has(pair.storyId)) {
      addError(
        `src/data/comparisonPairs.ts (${pair.id}): storyId "${pair.storyId}" not found in LOCAL_STORIES`
      );
    }
    if (Array.isArray(pair.storyIds)) {
      for (const sid of pair.storyIds) {
        if (!localStoryIdSet.has(sid)) {
          addError(
            `src/data/comparisonPairs.ts (${pair.id}): storyIds entry "${sid}" not found in LOCAL_STORIES`
          );
        }
      }
    }
  }

  const driftedIndexes = await checkStorytellingIndexParity();
  for (const driftedFile of driftedIndexes) {
    addError(
      `${driftedFile}: drifted from canonical data modules (run "npm run sync:storytelling-indexes")`
    );
  }

  // 3b) Walking adventure core-stop cap (<= 9 core stops for lossless Google Maps live GPS routing)
  const coreStopCountByAdventure = new Map();
  for (const story of localStoriesMod.LOCAL_STORIES) {
    if (story.routeTier !== 'core' && story.routeTier !== 'extension') {
      addError(
        `src/data/localStories.ts (${story.id}): invalid routeTier "${story.routeTier}" (expected "core" or "extension")`
      );
    }
    if (story.routeTier === 'core') {
      coreStopCountByAdventure.set(
        story.adventureId,
        (coreStopCountByAdventure.get(story.adventureId) ?? 0) + 1
      );
    }
  }
  for (const [adventureId, coreCount] of coreStopCountByAdventure.entries()) {
    if (coreCount > 9) {
      addError(
        `src/data/localStories.ts (${adventureId}): ${coreCount} core stops exceeds the 9-stop Google Maps live GPS cap`
      );
    }
  }

  // 4) TIMELINE_SPATIAL_LAYERS mapHandoff, mapHandoffByFile, pinsByMapFile, and pin bounds
  const baseLayerIdSet = new Set(mapDataMod.BASE_LAYERS.map((layer) => layer.id));
  const historicOverlayIdSet = new Set(mapDataMod.HISTORIC_OVERLAYS.map((layer) => layer.id));
  const timelineLinkedMapFiles = new Set();
  const validateHandoff = (handoff, label) => {
    if (!handoff || typeof handoff !== 'object') {
      addError(`src/data/timelineSpatialLayers.ts (${label}): missing mapHandoff object`);
      return;
    }
    if (handoff.base !== undefined && !baseLayerIdSet.has(handoff.base)) {
      addError(
        `src/data/timelineSpatialLayers.ts (${label}): invalid mapHandoff base "${handoff.base}"`
      );
    }
    if (
      handoff.historic !== undefined &&
      handoff.historic !== 'none' &&
      !historicOverlayIdSet.has(handoff.historic)
    ) {
      addError(
        `src/data/timelineSpatialLayers.ts (${label}): invalid mapHandoff historic "${handoff.historic}"`
      );
    }
    if (Array.isArray(handoff.wms)) {
      for (const wmsId of handoff.wms) {
        if (!wmsLayerIdSet.has(wmsId)) {
          addError(
            `src/data/timelineSpatialLayers.ts (${label}): invalid mapHandoff wms "${wmsId}"`
          );
        }
      }
    }
    if (
      handoff.opacity !== undefined &&
      (!Number.isFinite(handoff.opacity) || handoff.opacity < 0 || handoff.opacity > 100)
    ) {
      addError(
        `src/data/timelineSpatialLayers.ts (${label}): invalid mapHandoff opacity "${handoff.opacity}"`
      );
    }
  };
  const validatePins = (pins, label) => {
    for (const pin of pins ?? []) {
      if (!mapLandmarkIdSet.has(pin.landmarkId)) {
        addError(
          `src/data/timelineSpatialLayers.ts (${label}): pin landmarkId "${pin.landmarkId}" not found in MAP_LANDMARKS`
        );
      }
      if (
        !Number.isFinite(pin.xPercent) ||
        pin.xPercent < 0 ||
        pin.xPercent > 100 ||
        !Number.isFinite(pin.yPercent) ||
        pin.yPercent < 0 ||
        pin.yPercent > 100
      ) {
        addError(
          `src/data/timelineSpatialLayers.ts (${label}): pin "${pin.landmarkId}" out of 0..100 bounds (${pin.xPercent}, ${pin.yPercent})`
        );
      }
    }
  };

  for (const [era, layer] of Object.entries(timelineSpatialMod.TIMELINE_SPATIAL_LAYERS)) {
    if (!manifestFiles.has(layer.mapFile)) {
      addError(
        `src/data/timelineSpatialLayers.ts (${era}): mapFile "${layer.mapFile}" not in imageManifest.json`
      );
    }
    timelineLinkedMapFiles.add(layer.mapFile);
    const altSet = new Set(layer.alternateMapFiles ?? []);
    const eraFileSet = new Set([layer.mapFile, ...altSet]);
    for (const altFile of altSet) {
      if (!manifestFiles.has(altFile)) {
        addError(
          `src/data/timelineSpatialLayers.ts (${era}): alternateMapFile "${altFile}" not in imageManifest.json`
        );
      }
      timelineLinkedMapFiles.add(altFile);
    }
    validateHandoff(layer.mapHandoff, `${era}.mapHandoff`);
    for (const [fileKey, handoff] of Object.entries(layer.mapHandoffByFile ?? {})) {
      if (!eraFileSet.has(fileKey)) {
        addError(
          `src/data/timelineSpatialLayers.ts (${era}): mapHandoffByFile key "${fileKey}" is not in era mapFile/alternateMapFiles`
        );
      }
      validateHandoff(handoff, `${era}.mapHandoffByFile["${fileKey}"]`);
    }
    validatePins(layer.landmarks, `${era}.landmarks`);
    for (const [fileKey, altPins] of Object.entries(layer.pinsByMapFile ?? {})) {
      if (!altSet.has(fileKey)) {
        addError(
          `src/data/timelineSpatialLayers.ts (${era}): pinsByMapFile key "${fileKey}" is not in alternateMapFiles`
        );
      }
      validatePins(altPins, `${era}.pinsByMapFile["${fileKey}"]`);
    }
  }

  // 5) Ensure all Maps & Aerials manifest plates are discoverable via Timeline, Map, Landmarks, Evidence, or Comparisons
  const aerialFiles = new Set(
    (mapDataMod.HISTORIC_AERIAL_VIEWS ?? []).map((view) => view.imageFile)
  );
  const landmarkLinkedFiles = new Set();
  for (const lm of mapDataMod.MAP_LANDMARKS) {
    if (lm.imageFile) landmarkLinkedFiles.add(lm.imageFile);
    for (const sec of lm.secondaryImageFiles ?? []) {
      landmarkLinkedFiles.add(sec);
    }
  }
  const comparisonLinkedFiles = new Set();
  for (const pair of comparisonPairsMod.COMPARISON_PAIRS) {
    comparisonLinkedFiles.add(pair.beforeFile);
    comparisonLinkedFiles.add(pair.afterFile);
    for (const f of pair.alternates?.before ?? []) comparisonLinkedFiles.add(f);
    for (const f of pair.alternates?.after ?? []) comparisonLinkedFiles.add(f);
  }
  for (const entry of manifestEntries) {
    if (
      entry.category === 'Maps & Aerials' &&
      entry.linkageScope !== 'wider_potteries_unpinned' &&
      !timelineLinkedMapFiles.has(entry.file) &&
      !localPlateFiles.has(entry.file) &&
      !aerialFiles.has(entry.file) &&
      !landmarkLinkedFiles.has(entry.file) &&
      !comparisonLinkedFiles.has(entry.file) &&
      !evidenceLinksContent.includes(`'${entry.file}'`)
    ) {
      addError(
        `src/data/timelineSpatialLayers.ts: Maps & Aerials plate "${entry.file}" is not linked in any timeline era, map layer, landmark, evidence link, or comparison pair`
      );
    }
  }

  // 6) Wave 65: All occurrences of historic map overlay counts in README.md / DESIGN.md / AGENTS.md
  const liveHistoricOverlayCount = mapDataMod.HISTORIC_OVERLAYS.length;
  for (const [docLabel, docText] of [
    ['README.md', readmeContent],
    ['DESIGN.md', designContent],
    ['AGENTS.md', agentsContent],
  ]) {
    for (const m of docText.matchAll(/\b(\d[\d,]*)\s+historic map overlays\b/gi)) {
      const mentioned = Number(m[1].replace(/,/g, ''));
      if (mentioned !== liveHistoricOverlayCount) {
        addError(
          `${docLabel}: stale historic map overlay count "${m[0]}" (expected "${liveHistoricOverlayCount} historic map overlays")`
        );
      }
    }
  }

  // 7) Wave 65/87: Archive backlink resolution in sharded src/data/sourceBacklinks/b*.json
  const backlinksDir = path.join(ROOT, 'src', 'data', 'sourceBacklinks');
  if (fs.existsSync(backlinksDir)) {
    const archivalJson = JSON.parse(
      fs.readFileSync(path.join(ROOT, 'src', 'data', 'archivalRecords.json'), 'utf8')
    );
    const verifiedArchiveSlotMap = new Map(
      (archivalJson.transcriptions ?? [])
        .filter((r) => r.recordType === 'archive_slot')
        .map((r) => [r.id.toLowerCase(), new Set(r.sourceIds ?? [])])
    );
    const bucketFiles = fs
      .readdirSync(backlinksDir)
      .filter((name) => /^b\d+\.json$/.test(name))
      .sort();
    for (const bucketFile of bucketFiles) {
      const payload = JSON.parse(fs.readFileSync(path.join(backlinksDir, bucketFile), 'utf8'));
      const targets = payload.t ?? [];
      for (const [sid, indices] of Object.entries(payload.m ?? {})) {
        for (const idx of indices ?? []) {
          const link = targets[idx];
          if (link?.tab !== 'sources' || link.section !== 'Archive') continue;
          const hasCanonicalItem = typeof link.item === 'string' && link.item.startsWith('source-');
          const hasStructuredSlotQ =
            typeof link.q === 'string' && link.q.toLowerCase().startsWith('archive-slot:');
          if (!hasCanonicalItem && !hasStructuredSlotQ) {
            addError(
              `src/data/sourceBacklinks/${bucketFile} (${sid} -> ${link.id}): Archive backlink must use canonical item or archive-slot:<id> filter (got q="${link.q ?? ''}")`
            );
          }
          if (hasStructuredSlotQ) {
            const slotId = link.q.slice('archive-slot:'.length).trim().toLowerCase();
            const slotSources = verifiedArchiveSlotMap.get(slotId);
            if (!slotSources?.has(sid)) {
              addError(
                `src/data/sourceBacklinks/${bucketFile} (${sid} -> ${link.id}): archive-slot query "${link.q}" does not resolve to source "${sid}"`
              );
            }
          }
        }
      }
    }
  }

  // 8) Wave 65: Official repository tier consistency & modern Geograph photo tier guard
  const sourcesMod = await loadTsModule(path.join(ROOT, 'src', 'data', 'sources.ts'));
  const allSourcesList = Object.values(sourcesMod.SOURCES);
  const OFFICIAL_ONLY_REPOS = new Set([
    'The London Gazette',
    'Historic England / Britain from Above (Aerofilms)',
    'UK Parliament Hansard',
    'UK Parliament (Hansard)',
    'legislation.gov.uk (The National Archives)',
    'legislation.gov.uk (UK Local Acts)',
  ]);
  const SECONDARY_PHOTO_REPOS = new Set([
    'Geograph Britain and Ireland / Wikimedia Commons',
    'Wikimedia Commons / Geograph',
  ]);
  for (const src of allSourcesList) {
    if (OFFICIAL_ONLY_REPOS.has(src.repository) && src.sourceTier !== 'official') {
      addError(
        `src/data/sources.ts (${src.id}): repository "${src.repository}" must use sourceTier "official" (got "${src.sourceTier}")`
      );
    }
    if (SECONDARY_PHOTO_REPOS.has(src.repository) && src.sourceTier === 'primary') {
      addError(
        `src/data/sources.ts (${src.id}): modern Geograph/Commons repository "${src.repository}" must not use sourceTier "primary"`
      );
    }
  }

  // 9) Wave 65 & Wave 91: Duplicate normalized URL check across SOURCES + OVERVIEW_SOURCES
  // and secondaryLeads.json deduplication against all verified SOURCES and archivalRecords.json URLs
  const normUrlSimple = (u) =>
    typeof u === 'string' ? u.trim().toLowerCase().replace(/\/+$/, '') : '';
  const allNormalizedSourceUrls = new Map();
  for (const src of allSourcesList) {
    const nu = normUrlSimple(src.url);
    if (!nu) continue;
    if (allNormalizedSourceUrls.has(nu)) {
      addError(
        `src/data/sources.ts: duplicate normalized URL "${src.url}" shared by "${allNormalizedSourceUrls.get(nu)}" and "${src.id}"`
      );
    } else {
      allNormalizedSourceUrls.set(nu, src.id);
    }
  }

  const secondaryLeadsPath = path.join(ROOT, 'src', 'data', 'secondaryLeads.json');
  if (fs.existsSync(secondaryLeadsPath)) {
    const leadsJson = JSON.parse(fs.readFileSync(secondaryLeadsPath, 'utf8'));
    const archivalJson = JSON.parse(
      fs.readFileSync(path.join(ROOT, 'src', 'data', 'archivalRecords.json'), 'utf8')
    );
    const archivalRecordUrls = new Map();
    for (const rec of [...(archivalJson.archives ?? []), ...(archivalJson.transcriptions ?? [])]) {
      const nu = normUrlSimple(rec.sourceUrl);
      if (nu) archivalRecordUrls.set(nu, rec.id);
    }
    for (const lead of leadsJson.leads ?? []) {
      if (lead.verificationStatus !== 'unverified') continue;
      const normUrl = normUrlSimple(lead.sourceUrl);
      if (!normUrl) continue;
      if (allNormalizedSourceUrls.has(normUrl)) {
        addError(
          `src/data/secondaryLeads.json (${lead.id}): unverified lead duplicates verified source URL "${lead.sourceUrl}" (${allNormalizedSourceUrls.get(normUrl)})`
        );
      } else if (archivalRecordUrls.has(normUrl)) {
        addError(
          `src/data/secondaryLeads.json (${lead.id}): unverified lead duplicates archivalRecords.json URL "${lead.sourceUrl}" (${archivalRecordUrls.get(normUrl)})`
        );
      }
    }
  }

  // 10) Wave 65: Borehole stated distance accuracy (within 50 m of haversine from 962 Leek Road)
  const haversineMeters = (lat1, lon1, lat2, lon2) => {
    const toRad = (deg) => (deg * Math.PI) / 180;
    const R = 6371000;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  };
  for (const bh of mapDataMod.BGS_BOREHOLES ?? []) {
    const distMatch = String(bh.location ?? '').match(/~([\d,]+)\s*m\b/i);
    if (!distMatch) continue;
    const statedMeters = Number(distMatch[1].replace(/,/g, ''));
    const actualMeters = Math.round(haversineMeters(53.02656, -2.15276, bh.lat, bh.lon));
    if (Math.abs(statedMeters - actualMeters) > 50) {
      addError(
        `src/data/mapData.ts (${bh.id}): stated distance ~${statedMeters} m differs from haversine distance ${actualMeters} m by more than 50 m`
      );
    }
  }

  // 11) Wave 65: Dossier Section 9 timeline row count & Section 11 live source total
  const timelineMod = await loadTsModule(path.join(ROOT, 'src', 'data', 'timelineData.ts'));
  const liveTimelineCount = timelineMod.TIMELINE.length;
  const liveSourcesCount = allSourcesList.length;
  const sec9Idx = dossierContent.indexOf('## 9. Timeline of the Site');
  const sec10Idx = dossierContent.indexOf('## 10. Trent Terrace Residents');
  if (sec9Idx !== -1 && sec10Idx !== -1) {
    const sec9Body = dossierContent.slice(sec9Idx, sec10Idx);
    const tableRows = sec9Body.split(/\r?\n/).filter((line) => line.startsWith('| **'));
    if (tableRows.length !== liveTimelineCount) {
      addError(
        `docs/962_leek_road_dossier.md (Section 9): expected ${liveTimelineCount} timeline rows matching src/data/timelineData.ts (found ${tableRows.length})`
      );
    }
  }
  const sec11Idx = dossierContent.indexOf('## 11. Geology, Coal Mining & Ground');
  const sec12Idx = dossierContent.indexOf('## 12. Updated Archive Order List');
  if (sec11Idx !== -1 && sec12Idx !== -1) {
    const sec11Body = dossierContent.slice(sec11Idx, sec12Idx);
    const liveSourcesFormatted = liveSourcesCount.toLocaleString('en-GB');
    if (
      !sec11Body.includes(liveSourcesFormatted) &&
      !sec11Body.includes(String(liveSourcesCount))
    ) {
      addError(
        `docs/962_leek_road_dossier.md (Section 11): missing live source total (${liveSourcesFormatted} from src/data/sources.ts)`
      );
    }
  }

  // 12) Wave 77: Built-in Story Coverage Guardrail
  const storyThemesMod = await loadTsModule(path.join(ROOT, 'src', 'data', 'storyThemes.ts'));
  const galleryMod = await loadTsModule(path.join(ROOT, 'src', 'data', 'galleryData.ts'));
  const storyNarrativePolishModForCoverage = await loadTsModule(
    path.join(ROOT, 'src', 'data', 'storyNarrativePolish.ts')
  );
  const manifestList = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'src', 'data', 'imageManifest.json'), 'utf8')
  );
  const manifestFileSet = new Set(manifestList.map((entry) => entry.file));
  const storiesList = localStoriesMod.LOCAL_STORIES ?? [];
  const summariesList = localStoriesIndexMod.LOCAL_STORY_SUMMARIES ?? [];
  const validStoryThemeIds = new Set(
    (storyThemesMod.STORY_THEMES ?? []).map((t) => t.id).filter((id) => id !== 'all')
  );
  const galleryItemsList = galleryMod.GALLERY_ITEMS ?? [];
  const landmarkIdSet = new Set((mapDataMod.MAP_LANDMARKS ?? []).map((lm) => lm.id));

  if (storiesList.length < 30) {
    addError(
      `Story coverage guardrail: expected at least 30 verified local stories, found ${storiesList.length}`
    );
  }
  if (storiesList.length !== summariesList.length) {
    addError(
      `Story coverage guardrail: LOCAL_STORIES (${storiesList.length}) !== LOCAL_STORY_SUMMARIES (${summariesList.length})`
    );
  }

  const requiredStoryIds = [
    'hardmans-tar-works-milton-works',
    'hanley-park-and-joiners-square',
    'corridor-inns-and-pubs',
    'deep-pit-sneyd-and-mossfield-disasters',
    'carmountside-and-bucknall-war-memorials',
    'potteries-unrest-1842-and-clean-air',
    'medieval-buckenhale-manor-and-subsidies',
    'northwood-park-schools-and-loop-line',
  ];
  const storyIdSet = new Set(storiesList.map((s) => s.id));
  for (const reqId of requiredStoryIds) {
    if (!storyIdSet.has(reqId)) {
      addError(
        `Story coverage guardrail: required corridor topic story "${reqId}" is missing from src/data/localStories.ts`
      );
    }
  }

  const linkedStoryFiles = new Set();
  const linkedSourceFamilies = new Set();
  const globalStoryPhotoOwners = new Map();
  for (let i = 0; i < storiesList.length; i++) {
    const story = storiesList[i];
    const summary = summariesList[i];
    if (!Array.isArray(story.themeIds) || story.themeIds.length === 0) {
      addError(
        `Story coverage guardrail (${story.id}): LOCAL_STORIES entry must define a non-empty themeIds array`
      );
    } else {
      for (const themeId of story.themeIds) {
        if (!validStoryThemeIds.has(themeId)) {
          addError(
            `Story coverage guardrail (${story.id}): invalid themeId "${themeId}" in src/data/localStories.ts`
          );
        }
      }
      if (
        !summary ||
        !Array.isArray(summary.themeIds) ||
        JSON.stringify(summary.themeIds) !== JSON.stringify(story.themeIds)
      ) {
        addError(
          `Story coverage guardrail (${story.id}): LOCAL_STORY_SUMMARIES.themeIds drifted from LOCAL_STORIES — run "npm run sync:storytelling-indexes"`
        );
      }
    }
    if (!landmarkIdSet.has(story.landmarkId)) {
      addError(
        `Story coverage guardrail (${story.id}): landmarkId "${story.landmarkId}" not found in MAP_LANDMARKS`
      );
    }
    if (!manifestFileSet.has(story.heroImageFile)) {
      addError(
        `Story coverage guardrail (${story.id}): heroImageFile "${story.heroImageFile}" not found in imageManifest.json`
      );
    } else {
      const priorHeroOwner = globalStoryPhotoOwners.get(story.heroImageFile);
      if (priorHeroOwner && priorHeroOwner !== story.id) {
        addError(
          `Story coverage guardrail (${story.id}): heroImageFile "${story.heroImageFile}" is reused across stories (already used by "${priorHeroOwner}")`
        );
      } else {
        globalStoryPhotoOwners.set(story.heroImageFile, story.id);
      }
      linkedStoryFiles.add(story.heroImageFile);
      linkedSourceFamilies.add(story.heroImageFile.split('_')[0]);
    }
    const perStorySeen = new Set([story.heroImageFile]);
    const heroEntry = galleryItemsList.find((item) => item.file === story.heroImageFile);
    if (heroEntry?.linkageScope === 'wider_potteries_unpinned') {
      addError(
        `Story coverage guardrail (${story.id}): heroImageFile "${story.heroImageFile}" is tagged wider_potteries_unpinned in imageManifest.json`
      );
    }
    const inlineCues = storyNarrativePolishModForCoverage.getInlinePhotosForStory?.(story.id) ?? [];
    for (const cue of inlineCues) {
      const extra = cue.file;
      if (!manifestFileSet.has(extra)) {
        addError(
          `Story coverage guardrail (${story.id}): inline photo "${extra}" not found in imageManifest.json`
        );
      } else if (perStorySeen.has(extra)) {
        addError(
          `Story coverage guardrail (${story.id}): duplicate image "${extra}" within story hero/inline photos`
        );
      } else {
        const priorInlineOwner = globalStoryPhotoOwners.get(extra);
        if (priorInlineOwner && priorInlineOwner !== story.id) {
          addError(
            `Story coverage guardrail (${story.id}): inline photo "${extra}" is reused across stories (already used by "${priorInlineOwner}")`
          );
        } else {
          globalStoryPhotoOwners.set(extra, story.id);
        }
        const extraEntry = galleryItemsList.find((item) => item.file === extra);
        if (extraEntry?.linkageScope === 'wider_potteries_unpinned') {
          addError(
            `Story coverage guardrail (${story.id}): inline photo "${extra}" is tagged wider_potteries_unpinned in imageManifest.json`
          );
        }
        perStorySeen.add(extra);
        linkedStoryFiles.add(extra);
        linkedSourceFamilies.add(extra.split('_')[0]);
      }
    }
    const q = String(story.galleryQuery ?? '').trim();
    if (!q) {
      addError(`Story coverage guardrail (${story.id}): missing non-empty galleryQuery`);
    } else {
      if (summary && summary.galleryQuery !== story.galleryQuery) {
        addError(
          `Story coverage guardrail (${story.id}): localStoriesIndex.ts galleryQuery "${summary.galleryQuery}" differs from localStories.ts "${story.galleryQuery}"`
        );
      }
      const qLower = q.toLowerCase();
      const matchCount = galleryItemsList.filter((item) => {
        const hay =
          `${item.caption ?? ''} ${item.date ?? ''} ${item.source ?? ''} ${item.category ?? ''} ${item.file ?? ''}`.toLowerCase();
        return hay.includes(qLower);
      }).length;
      if (matchCount < 3) {
        addError(
          `Story coverage guardrail (${story.id}): galleryQuery "${q}" matches only ${matchCount} gallery item(s) (minimum 3)`
        );
      }
    }
  }

  const landingHeroMediaPath = path.join(ROOT, 'src', 'data', 'landingHeroMedia.json');
  const landingHeroFile = fs.existsSync(landingHeroMediaPath)
    ? JSON.parse(fs.readFileSync(landingHeroMediaPath, 'utf8'))?.file
    : null;
  for (const err of validateCrossStoryUniqueCovers({
    stories: localStoriesMod.LOCAL_STORIES || [],
    landingHeroFile,
  })) {
    addError(err);
  }

  const manifestByFileForCoverage = new Map(manifestList.map((entry) => [entry.file, entry]));
  for (const err of validateStoryCoverPhotographicMedium({
    stories: storiesList,
    manifestByFile: manifestByFileForCoverage,
    landingHeroFile,
  })) {
    addError(err);
  }
  for (const err of validateStoryLandmarkHistoricPhotoPairing({
    stories: storiesList,
    landmarks: mapDataMod.MAP_LANDMARKS ?? [],
    manifestByFile: manifestByFileForCoverage,
  })) {
    addError(err);
  }

  if (linkedStoryFiles.size < 100) {
    addError(
      `Story coverage guardrail: only ${linkedStoryFiles.size} unique curated cover/inline images linked across stories (minimum 100)`
    );
  }
}

// 13. Wave 86 Historical Research Quality & Cross-Registry Parity Guardrails
{
  const [
    sourcesMod,
    overviewSourcesMod,
    localStoriesMod,
    localStoriesIndexMod,
    mapDataMod,
    timelineMod,
    overviewDataMod,
    pricesDataMod,
    comparisonPairsMod,
    residentsDataMod,
    checklistDataMod,
    terraceLedgerMod,
    storyNarrativePolishMod,
  ] = await Promise.all([
    loadTsModule(path.join(ROOT, 'src', 'data', 'sources.ts')),
    loadTsModule(path.join(ROOT, 'src', 'data', 'overviewSources.ts')),
    loadTsModule(path.join(ROOT, 'src', 'data', 'localStories.ts')),
    loadTsModule(path.join(ROOT, 'src', 'data', 'localStoriesIndex.ts')),
    loadTsModule(MAP_DATA_PATH),
    loadTsModule(path.join(ROOT, 'src', 'data', 'timelineData.ts')),
    loadTsModule(path.join(ROOT, 'src', 'data', 'overviewData.ts')),
    loadTsModule(path.join(ROOT, 'src', 'data', 'pricesData.ts')),
    loadTsModule(path.join(ROOT, 'src', 'data', 'comparisonPairs.ts')),
    loadTsModule(RESIDENTS_DATA_PATH),
    loadTsModule(CHECKLIST_DATA_PATH),
    loadTsModule(LEDGER_PATH),
    loadTsModule(path.join(ROOT, 'src', 'data', 'storyNarrativePolish.ts')),
  ]);

  const manifestEntriesW86 = JSON.parse(manifestContent);
  const combinedSources = [
    ...Object.values(sourcesMod.SOURCES),
    ...Object.values(overviewSourcesMod.OVERVIEW_SOURCES),
  ];

  // 13a. Offline TNA Discovery UUID parity between dossier and sources.ts
  const normalizeTnaCallNumber = (raw) =>
    String(raw ?? '')
      .trim()
      .toUpperCase()
      .replace(/[–—]/g, '-')
      .replace(/\s+/g, ' ')
      .replace(/\s*\/\s*/g, '/');
  const tnaCallNumberRegex = /\b([A-Z]{1,4}\s+\d+\/[A-Z0-9/_-]+|[A-Z][A-Z0-9()]*\/[A-Z0-9/_-]+)\b/g;
  const tnaUuidByRef = new Map();
  const addTnaUuidForRef = (rawRef, uuid) => {
    const key = normalizeTnaCallNumber(rawRef);
    if (!key) return;
    let set = tnaUuidByRef.get(key);
    if (!set) {
      set = new Set();
      tnaUuidByRef.set(key, set);
    }
    set.add(uuid);
  };
  for (const src of combinedSources) {
    const m = String(src.url ?? '').match(
      /^https:\/\/discovery\.nationalarchives\.gov\.uk\/details\/r\/([A-Za-z0-9-]+)\/?$/
    );
    if (m && src.archiveRef) {
      addTnaUuidForRef(src.archiveRef, m[1]);
      for (const tokenMatch of String(src.archiveRef).toUpperCase().matchAll(tnaCallNumberRegex)) {
        addTnaUuidForRef(tokenMatch[1], m[1]);
      }
    }
  }
  const dossierTnaLinkRegex =
    /\[([^\]]+)\]\(https:\/\/discovery\.nationalarchives\.gov\.uk\/details\/r\/([A-Za-z0-9-]+)\/?\)/g;
  for (const match of dossierContent.matchAll(dossierTnaLinkRegex)) {
    const [, linkText, uuid] = match;
    const normalizedLinkText = linkText.toUpperCase().replace(/[–—]/g, '-');
    for (const refMatch of normalizedLinkText.matchAll(tnaCallNumberRegex)) {
      const refKey = normalizeTnaCallNumber(refMatch[1]);
      const validUuids = tnaUuidByRef.get(refKey);
      if (validUuids && !validUuids.has(uuid)) {
        addError(
          `docs/962_leek_road_dossier.md: TNA Discovery link for "${refKey}" uses UUID "${uuid}", expected one of [${[...validUuids].join(', ')}] from src/data/sources.ts`
        );
      }
    }
  }

  // 13b. Full out-of-county homonym checks from src/data/homonymExclusions.json across all archive data modules
  const homonymPolicy = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'src', 'data', 'homonymExclusions.json'), 'utf8')
  );
  const audioNarrationScriptsPath = path.join(ROOT, 'src', 'data', 'audioNarrationScripts.json');
  const audioNarrationScripts = fs.existsSync(audioNarrationScriptsPath)
    ? JSON.parse(fs.readFileSync(audioNarrationScriptsPath, 'utf8'))
    : null;
  const homonymErrors = validateArchiveHomonymScreening({
    manifestEntries: manifestEntriesW86,
    sources: combinedSources,
    stories: localStoriesMod.ENRICHED_LOCAL_STORIES,
    storyNarrativePolish: storyNarrativePolishMod,
    timeline: timelineMod.TIMELINE,
    mapData: mapDataMod,
    comparisonPairs: comparisonPairsMod.COMPARISON_PAIRS,
    overviewData: overviewDataMod,
    audioNarrationScripts,
    homonymPolicy,
  });
  for (const err of homonymErrors) addError(err);

  // 13c. Story-media scope guard for confirmed off-topic attachments
  const BLOCKED_STORY_ATTACHMENTS = {
    'botteslow-eastwood-industrial-corridor': [/^potteries_.*_pot0(?:0[2-9]|1\d|2[0-4])\.jpg$/],
    'young-river-trent': [/^commons_2024_arial_view_of_longton_park/],
    'narrowboats-caldon-canal': [/^va_o1732236_canal_at_longport/],
  };
  for (const story of localStoriesMod.ENRICHED_LOCAL_STORIES) {
    const blockedPatterns = BLOCKED_STORY_ATTACHMENTS[story.id];
    if (!blockedPatterns) continue;
    const curatedFiles = [
      story.heroImageFile,
      ...(storyNarrativePolishMod.getInlinePhotosForStory?.(story.id) ?? []).map((cue) => cue.file),
    ];
    for (const file of curatedFiles) {
      if (blockedPatterns.some((re) => re.test(file))) {
        addError(
          `src/data/localStories.ts (${story.id}): off-topic story image "${file}" violates story-media scope guard`
        );
      }
    }
  }

  // 13d. Unbalanced parentheses in SOURCES labels & synthetic 1 January Flickr dates
  for (const src of combinedSources) {
    const label = String(src.label ?? '');
    let depth = 0;
    let unbalanced = false;
    for (const ch of label) {
      if (ch === '(') depth += 1;
      else if (ch === ')') {
        depth -= 1;
        if (depth < 0) {
          unbalanced = true;
          break;
        }
      }
    }
    if (unbalanced || depth !== 0) {
      addError(`src/data/sources.ts (${src.id}): unbalanced parentheses in label "${label}"`);
    }
  }
  for (const entry of manifestEntriesW86) {
    if (
      String(entry.file ?? '').startsWith('flickr_') &&
      /\b1 January 19\d\d\b/.test(String(entry.date ?? ''))
    ) {
      addError(
        `src/data/imageManifest.json (${entry.file}): synthetic Flickr placeholder date "${entry.date}" must be normalized to year-only or approximate date`
      );
    }
  }

  // 13e. Canonical domain-level sourceTier policy
  const CANONICAL_OFFICIAL_HOSTS = new Set([
    'thegazette.co.uk',
    'hansard.parliament.uk',
    'legislation.gov.uk',
    'britainfromabove.org.uk',
  ]);
  const CANONICAL_PRIMARY_HOSTS = new Set([
    'discovery.nationalarchives.gov.uk',
    'collections.canalrivertrust.org.uk',
    'collection.sciencemuseumgroup.org.uk',
    'collections.vam.ac.uk',
    'wellcomecollection.org',
  ]);
  for (const src of combinedSources) {
    if (!src.url) continue;
    try {
      const host = new URL(src.url).hostname.replace(/^www\./, '').toLowerCase();
      if (CANONICAL_OFFICIAL_HOSTS.has(host) && src.sourceTier !== 'official') {
        addError(
          `src/data/sources.ts (${src.id}): domain "${host}" requires sourceTier "official", got "${src.sourceTier}"`
        );
      } else if (CANONICAL_PRIMARY_HOSTS.has(host) && src.sourceTier !== 'primary') {
        addError(
          `src/data/sources.ts (${src.id}): domain "${host}" requires sourceTier "primary", got "${src.sourceTier}"`
        );
      }
    } catch {
      // Malformed URL caught by check-links
    }
  }

  // 13f. Cross-registry unverified secondaryLeads URL leak check
  const secondaryLeadsPath = path.join(ROOT, 'src', 'data', 'secondaryLeads.json');
  if (fs.existsSync(secondaryLeadsPath)) {
    const normalizeLeadUrl = (raw) => {
      const trimmed = String(raw ?? '').trim();
      if (!trimmed) return '';
      try {
        const parsed = new URL(trimmed);
        parsed.hash = '';
        const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
        const pathname = parsed.pathname.replace(/\/+$/, '');
        return `${parsed.protocol}//${host}${pathname}${parsed.search}`;
      } catch {
        return trimmed.toLowerCase();
      }
    };
    const leadsDoc = JSON.parse(fs.readFileSync(secondaryLeadsPath, 'utf8'));
    const unverifiedLeadUrls = new Map();
    for (const lead of leadsDoc.leads || []) {
      if (lead.verificationStatus === 'unverified' && lead.sourceUrl) {
        const normUrl = normalizeLeadUrl(lead.sourceUrl);
        if (normUrl) unverifiedLeadUrls.set(normUrl, lead.id);
      }
    }
    const activelyCitedSourceIds = collectActiveSourceIds({
      timeline: timelineMod.TIMELINE,
      stories: localStoriesMod.ENRICHED_LOCAL_STORIES,
      mapLandmarks: mapDataMod.MAP_LANDMARKS,
      historicAerialViews: mapDataMod.HISTORIC_AERIAL_VIEWS,
      bgsBoreholes: mapDataMod.BGS_BOREHOLES,
      statutoryHeritageRecords: mapDataMod.STATUTORY_HERITAGE_RECORDS,
      keyFacts: overviewDataMod.KEY_FACTS,
      auditCorrections: overviewDataMod.AUDIT_CORRECTIONS,
      overviewContextItems: overviewDataMod.OVERVIEW_CONTEXT_ITEMS,
      geologySourceIds: overviewDataMod.GEOLOGY_SOURCE_IDS,
      videos: overviewDataMod.VIDEOS,
      soldPrices962: pricesDataMod.SOLD_PRICES_962,
      terraceSales: pricesDataMod.TERRACE_SALES,
      terraceEpcOnly: pricesDataMod.TERRACE_EPC_ONLY,
      comparisonPairs: comparisonPairsMod.COMPARISON_PAIRS,
      residents: residentsDataMod.RESIDENTS,
      modernResidents: residentsDataMod.MODERN_RESIDENTS,
      checklist: checklistDataMod.CHECKLIST,
      followUpTasks: checklistDataMod.FOLLOW_UP_TASKS,
      terraceBays: terraceLedgerMod.TERRACE_BAYS,
    });

    const archivalRecordsPathW86 = path.join(ROOT, 'src', 'data', 'archivalRecords.json');
    if (fs.existsSync(archivalRecordsPathW86)) {
      const archivalDoc = JSON.parse(fs.readFileSync(archivalRecordsPathW86, 'utf8'));
      for (const rec of archivalDoc.transcriptions || []) {
        if (rec?.recordType === 'unconfirmed_lead') continue;
        for (const sid of rec?.sourceIds || []) activelyCitedSourceIds.add(sid);
        if (rec?.sourceUrl) {
          const normUrl = normalizeLeadUrl(rec.sourceUrl);
          if (normUrl && unverifiedLeadUrls.has(normUrl)) {
            addError(
              `Cross-registry lead leak: non-lead archivalRecords.json entry "${rec.id}" uses URL "${rec.sourceUrl}" marked "unverified" in secondaryLeads.json (${unverifiedLeadUrls.get(normUrl)})`
            );
          }
        }
      }
    }
    for (const entry of manifestEntriesW86) {
      if (!entry?.sourceUrl) continue;
      const normUrl = normalizeLeadUrl(entry.sourceUrl);
      if (normUrl && unverifiedLeadUrls.has(normUrl)) {
        // Preserve documented private-archive / local heritage image attributions without flagging
        const isDocumentedPrivateArchive =
          typeof entry.license === 'string' && /private|all rights reserved/i.test(entry.license);
        if (!isDocumentedPrivateArchive) {
          addError(
            `Cross-registry lead leak: src/data/imageManifest.json ("${entry.file}") uses URL "${entry.sourceUrl}" marked "unverified" in secondaryLeads.json (${unverifiedLeadUrls.get(normUrl)})`
          );
        }
      }
    }
    const allSourcesById = { ...overviewSourcesMod.OVERVIEW_SOURCES, ...sourcesMod.SOURCES };
    for (const sid of activelyCitedSourceIds) {
      const src = allSourcesById[sid];
      if (src?.url) {
        const normUrl = normalizeLeadUrl(src.url);
        if (normUrl && unverifiedLeadUrls.has(normUrl)) {
          addError(
            `Cross-registry lead leak: active citation "${sid}" uses URL "${src.url}" marked "unverified" in secondaryLeads.json (${unverifiedLeadUrls.get(normUrl)})`
          );
        }
      }
    }
  }

  // 13g. Story 5 statutory heritage count parity against STATUTORY_HERITAGE_RECORDS (matched by story ID)
  const statutoryRecords = mapDataMod.STATUTORY_HERITAGE_RECORDS || [];
  const totalStatutory = statutoryRecords.length;
  const gradeIICount = statutoryRecords.filter(
    (r) => r.designation === 'Grade II Listed Building'
  ).length;
  const story5 = (localStoriesMod.ENRICHED_LOCAL_STORIES || []).find(
    (s) => s.id === 'statutory-heritage-caldon-and-abbey'
  );
  const story5Summary = (localStoriesIndexMod.LOCAL_STORY_SUMMARIES || []).find(
    (s) => s.id === 'statutory-heritage-caldon-and-abbey'
  );
  const statutoryStoryErrors = validateStatutoryHeritageStoryParity({
    story: story5,
    storySummary: story5Summary,
    statutoryRecords,
  });
  for (const err of statutoryStoryErrors) addError(err);

  // 13h. PR #176 Stories-first UI regression & storyNarrativePolish guards
  const pr176FilesMap = {};
  const walkPr176Components = (dir) => {
    if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) return;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name === 'test' || entry.name === '__tests__') continue;
        walkPr176Components(full);
        continue;
      }
      if (!/\.(?:ts|tsx)$/i.test(entry.name)) continue;
      if (/\.test\.(?:ts|tsx)$/i.test(entry.name) || /\.testUtils\.ts$/i.test(entry.name)) continue;
      const rel = path.relative(ROOT, full).replace(/\\/g, '/');
      pr176FilesMap[rel] = fs.readFileSync(full, 'utf8');
    }
  };
  walkPr176Components(path.join(ROOT, 'src', 'components'));
  for (const relPath of ['src/App.tsx', 'src/data/landingData.ts']) {
    const full = path.join(ROOT, relPath);
    if (fs.existsSync(full)) {
      pr176FilesMap[relPath] = fs.readFileSync(full, 'utf8');
    }
  }
  for (const err of validatePr176StoriesUiRegressions(pr176FilesMap)) {
    addError(err);
  }
  const manifestByFileW86 = new Map(manifestEntriesW86.map((entry) => [entry.file, entry]));
  const comparisonPairIdSetW86 = new Set(
    (comparisonPairsMod.COMPARISON_PAIRS || []).map((pair) => pair.id)
  );
  for (const err of validateStoryNarrativePolish({
    stories: localStoriesMod.LOCAL_STORIES || [],
    manifestByFile: manifestByFileW86,
    comparisonPairIds: comparisonPairIdSetW86,
    storyInlinePhotos: storyNarrativePolishMod.STORY_INLINE_PHOTOS,
    storySamePlaceComparisons: storyNarrativePolishMod.STORY_SAME_PLACE_COMPARISONS,
    getInlinePhotosForStory: storyNarrativePolishMod.getInlinePhotosForStory,
    filterSamePlaceComparisonIdsForStory:
      storyNarrativePolishMod.filterSamePlaceComparisonIdsForStory,
    getSamePlaceComparisonExplanation: storyNarrativePolishMod.getSamePlaceComparisonExplanation,
  })) {
    addError(err);
  }

  // 13g (continued). Public #private/962 isolation & retired walk-copy regression guard
  const publicVisibilityMod = await loadTsModule(
    path.join(ROOT, 'src', 'utils', 'publicVisibility.ts')
  );
  for (const err of validatePublicIsolationAndWalkCopy({
    publicStories: publicVisibilityMod.filterPublicStories(localStoriesMod.LOCAL_STORIES || []),
    publicLandmarks: publicVisibilityMod.filterPublicLandmarks(mapDataMod.MAP_LANDMARKS || []),
    storyInlinePhotos: storyNarrativePolishMod.STORY_INLINE_PHOTOS,
    storySamePlaceComparisons: storyNarrativePolishMod.STORY_SAME_PLACE_COMPARISONS,
    getInlinePhotosForStory: storyNarrativePolishMod.getInlinePhotosForStory,
    getStoryMapSpotlightContext: storyNarrativePolishMod.getStoryMapSpotlightContext,
    uiFilesMap: pr176FilesMap,
  })) {
    addError(err);
  }

  // 13h. Timeline title-year parity check (parenthesized and non-parenthesized ranges + end-year)
  for (const ev of timelineMod.TIMELINE || []) {
    const titleStr = String(ev.title ?? '');
    const yearStr = String(ev.year ?? '');
    const parenRange = titleStr.match(/\((\d{4})[–-](\d{4})\)/);
    const inlineRange = titleStr.match(/\b(1[0-9]{3}|20[0-9]{2})[–-](1[0-9]{3}|20[0-9]{2})\b/);
    const titleRange = parenRange || inlineRange;
    const yearRange = yearStr.match(/^(\d{4})(?:[–-](\d{4}))?/);
    if (titleRange && yearRange) {
      const titleStart = Number(titleRange[1]);
      const titleEnd = Number(titleRange[2]);
      const evStart = Number(yearRange[1]);
      const evEnd = yearRange[2] ? Number(yearRange[2]) : evStart;
      if (parenRange) {
        if (titleStart !== evStart && !titleStr.includes(`(${yearRange[1]})`)) {
          addError(
            `src/data/timelineData.ts (${ev.id}): year "${ev.year}" start (${evStart}) contradicts title range "${titleRange[0]}"`
          );
        }
      } else if (titleStart < evStart) {
        addError(
          `src/data/timelineData.ts (${ev.id}): year "${ev.year}" start (${evStart}) excludes earlier title range "${titleRange[0]}"`
        );
      }
      if (titleEnd > evEnd) {
        addError(
          `src/data/timelineData.ts (${ev.id}): year "${ev.year}" end (${evEnd}) truncates title range "${titleRange[0]}"`
        );
      }
    }
  }

  // 13h-extra. Source registry modern personal bankruptcy check
  for (const src of combinedSources) {
    const combinedSrc = `${src.label ?? ''} ${src.url ?? ''}`;
    if (isExcludedBankruptcyReference(combinedSrc)) {
      addError(
        `src/data/sources.ts (${src.id}): must not reference an excluded modern personal bankruptcy notice`
      );
    }
  }

  // 13b (continued). Verify src/data/landingData.ts hardcoded counts match live archive counts
  if (landingDataContent) {
    for (const err of validateLandingCounts(landingDataContent, {
      sourcesCount: definedSourceIds.size,
      galleryCount: manifestCountForLanding,
      videosCount: liveVideosCountForLanding,
      storiesCount: (localStoriesMod.LOCAL_STORIES || []).length,
    })) {
      addError(err);
    }
  }

  // 13i. Dossier Section 9 date/title parity & Section 11 live-summary parity
  for (const err of validateDossierSection9Parity(dossierContent, timelineMod.TIMELINE || [])) {
    addError(err);
  }

  const audioManifestJson = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'src', 'data', 'audioManifest.json'), 'utf8')
  );
  const audioVersion = Number(audioManifestJson.version);
  if (Number.isFinite(audioVersion)) {
    const readmeText = fs.existsSync(README_PATH) ? fs.readFileSync(README_PATH, 'utf8') : '';
    if (/\b(?:RyanNeural|SoniaNeural)\b/.test(dossierContent)) {
      addError(
        'docs/962_leek_road_dossier.md: must not cite legacy Edge-TTS voices (RyanNeural/SoniaNeural)'
      );
    }
    if (/\b(?:RyanNeural|SoniaNeural)\b/.test(readmeText)) {
      addError('README.md: must not cite legacy Edge-TTS voices (RyanNeural/SoniaNeural)');
    }
    if (
      !new RegExp(`\\b(?:v${audioVersion}|version\\s*:\\s*${audioVersion})\\b`, 'i').test(
        dossierContent
      )
    ) {
      addError(
        `docs/962_leek_road_dossier.md: must reference current audioManifest.json version (v${audioVersion})`
      );
    }
    if (
      readmeText &&
      !new RegExp(`\\b(?:v${audioVersion}|version\\s*:\\s*${audioVersion})\\b`, 'i').test(
        readmeText
      )
    ) {
      addError(`README.md: must reference current audioManifest.json version (v${audioVersion})`);
    }
  }
  const narrationScriptsPath = path.join(ROOT, 'src', 'data', 'audioNarrationScripts.json');
  if (fs.existsSync(narrationScriptsPath)) {
    const narrationScripts = JSON.parse(fs.readFileSync(narrationScriptsPath, 'utf8'));
    const narrationTracks = narrationScripts.tracks || {};
    const frankTrackId = 'guided:industrial-mining-railway:ind-trent-terrace-miners-railmen';
    const frankTrack = narrationTracks[frankTrackId];
    if (!frankTrack || !Array.isArray(frankTrack.segments) || frankTrack.segments.length === 0) {
      addError(
        `src/data/audioNarrationScripts.json (${frankTrackId}): missing guarded narration track or segments array`
      );
    } else {
      const frankScript = frankTrack.segments.join(' ');
      if (/Frank Proctor/i.test(frankScript) && !/\bunconfirmed\b/i.test(frankScript)) {
        addError(
          `src/data/audioNarrationScripts.json (${frankTrackId}): Frank Proctor reference must retain explicit "unconfirmed" secondary-lead caveat`
        );
      }
    }
    const buckenhaleTrackId = 'story:medieval-buckenhale-manor-and-subsidies';
    const buckenhaleTrack = narrationTracks[buckenhaleTrackId];
    if (
      !buckenhaleTrack ||
      !Array.isArray(buckenhaleTrack.segments) ||
      buckenhaleTrack.segments.length === 0
    ) {
      addError(
        `src/data/audioNarrationScripts.json (${buckenhaleTrackId}): missing guarded narration track or segments array`
      );
    } else {
      const buckenhaleScript = buckenhaleTrack.segments.join(' ');
      if (/Earlier still,\s*in November 1302/i.test(buckenhaleScript)) {
        addError(
          `src/data/audioNarrationScripts.json (${buckenhaleTrackId}): must not say "Earlier still, in November 1302" (1302 is later than 1272)`
        );
      }
    }
  }
  const audioTracks = Object.values(audioManifestJson.tracks || {});
  const audioFilesCount = audioTracks.reduce(
    (sum, track) => sum + (track?.male?.src ? 1 : 0) + (track?.female?.src ? 1 : 0),
    0
  );
  const archivalRecordsJson = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'src', 'data', 'archivalRecords.json'), 'utf8')
  );
  const verifiedResidentsCount = (archivalRecordsJson.transcriptions || []).filter(
    (rec) => rec.recordType === 'resident_attestation' && rec.transcriptionStatus === 'verified'
  ).length;
  const conservationAreaCount = statutoryRecords.filter(
    (r) => r.designation === 'Conservation Area'
  ).length;
  const registeredParkCount = statutoryRecords.filter(
    (r) => r.designation === 'Grade II* Registered Park and Garden'
  ).length;
  const gradeIIStarCount = statutoryRecords.filter(
    (r) => r.designation === 'Grade II* Listed Building'
  ).length;
  const scheduledMonumentCount = statutoryRecords.filter(
    (r) => r.designation === 'Scheduled Monument'
  ).length;

  for (const err of validateDossierLiveSummaryParity(dossierContent, {
    storiesCount: (localStoriesMod.LOCAL_STORIES || []).length,
    audioTracksCount: audioTracks.length,
    audioFilesCount,
    verifiedResidentsCount,
    statutoryTotal: totalStatutory,
    conservationAreaCount,
    registeredParkCount,
    gradeIIStarCount,
    gradeIICount,
    scheduledMonumentCount,
  })) {
    addError(err);
  }
}

if (errors.length > 0) {
  console.error(`Archive validation failed with ${errors.length} error(s):`);
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log(
  `Archive validation passed: ${definedSourceIds.size} SourceIds defined, ${totalSourceBlocks} citation arrays verified, 41-bay geometry (962 = bay 13) & factual invariants clean.`
);
