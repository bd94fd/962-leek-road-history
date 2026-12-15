import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const SOURCES_PATH = path.join(ROOT, 'src', 'data', 'sources.ts');
const OVERVIEW_SOURCES_PATH = path.join(ROOT, 'src', 'data', 'overviewSources.ts');
const OVERVIEW_DATA_PATH = path.join(ROOT, 'src', 'data', 'overviewData.ts');
const TIMELINE_DATA_PATH = path.join(ROOT, 'src', 'data', 'timelineData.ts');
const RESIDENTS_DATA_PATH = path.join(ROOT, 'src', 'data', 'residentsData.ts');
const PRICES_DATA_PATH = path.join(ROOT, 'src', 'data', 'pricesData.ts');
const CHECKLIST_DATA_PATH = path.join(ROOT, 'src', 'data', 'checklistData.ts');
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

const errors = [];
function addError(msg) {
  errors.push(msg);
}

const sourcesContent = fs.readFileSync(SOURCES_PATH, 'utf8');
const overviewSourcesContent = fs.readFileSync(OVERVIEW_SOURCES_PATH, 'utf8');
const overviewContent = fs.readFileSync(OVERVIEW_DATA_PATH, 'utf8');
const timelineContent = fs.readFileSync(TIMELINE_DATA_PATH, 'utf8');
const residentsContent = fs.readFileSync(RESIDENTS_DATA_PATH, 'utf8');
const pricesContent = fs.readFileSync(PRICES_DATA_PATH, 'utf8');
const checklistContent = fs.readFileSync(CHECKLIST_DATA_PATH, 'utf8');
const ledgerContent = fs.readFileSync(LEDGER_PATH, 'utf8');
const deriveHistoryContent = fs.readFileSync(DERIVE_HISTORY_PATH, 'utf8');
const typesContent = fs.readFileSync(TYPES_PATH, 'utf8');
const manifestContent = fs.readFileSync(MANIFEST_PATH, 'utf8');
const appContent = fs.readFileSync(APP_PATH, 'utf8');
const dossierContent = fs.readFileSync(DOSSIER_PATH, 'utf8');
const packageJsonContent = fs.readFileSync(PACKAGE_JSON_PATH, 'utf8');
const readmeContent = fs.readFileSync(README_PATH, 'utf8');
const designContent = fs.readFileSync(DESIGN_PATH, 'utf8');

const dataModules = [
  ['src/data/overviewData.ts', overviewContent],
  ['src/data/timelineData.ts', timelineContent],
  ['src/data/residentsData.ts', residentsContent],
  ['src/data/pricesData.ts', pricesContent],
  ['src/data/checklistData.ts', checklistContent],
];

const componentFiles = fs.existsSync(COMPONENTS_DIR)
  ? fs
      .readdirSync(COMPONENTS_DIR)
      .filter((name) => name.endsWith('.tsx') || name.endsWith('.ts'))
      .map((name) => [`src/components/${name}`, fs.readFileSync(path.join(COMPONENTS_DIR, name), 'utf8')])
  : [];

// 1. Parse all defined SourceId keys in src/data/sources.ts
const definedSourceIds = new Set();
const sourceKeyRegex = /^\s{2}([a-z0-9_]+)\s*:\s*\{/gm;
let match;
while ((match = sourceKeyRegex.exec(sourcesContent)) !== null) {
  definedSourceIds.add(match[1]);
}
if (definedSourceIds.size === 0) {
  addError('src/data/sources.ts: no SourceId entries found in SOURCES');
}

// 1b. Verify every key in src/data/overviewSources.ts is defined in src/data/sources.ts
const overviewSourceKeyRegex = /^\s{2}([a-z0-9_]+)\s*:\s*\{/gm;
let overviewSourceCount = 0;
while ((match = overviewSourceKeyRegex.exec(overviewSourcesContent)) !== null) {
  overviewSourceCount += 1;
  if (!definedSourceIds.has(match[1])) {
    addError(`src/data/overviewSources.ts: SourceId "${match[1]}" is not defined in src/data/sources.ts`);
  }
}
if (overviewSourceCount === 0) {
  addError('src/data/overviewSources.ts: no SourceId entries found in OVERVIEW_SOURCES');
}

// 2. Verify every SourceId referenced in data modules and terraceLedger.ts exists in SOURCES
function checkSourceIdReferences(content, fileLabel) {
  const arrayRegex = /\b(?:sourceIds|pendingSources)\s*:\s*\[([\s\S]*?)\]/g;
  let blockCount = 0;
  let m;
  while ((m = arrayRegex.exec(content)) !== null) {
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
  return blockCount;
}

let totalSourceBlocks =
  checkSourceIdReferences(ledgerContent, 'src/data/terraceLedger.ts') +
  checkSourceIdReferences(deriveHistoryContent, 'src/data/deriveHistory.ts');
for (const [label, content] of dataModules) {
  totalSourceBlocks += checkSourceIdReferences(content, label);
}

// 3. Verify zero wikipedia.org or geni.com URLs across data & dossier
const forbiddenDomainRegex = /\bhttps?:\/\/(?:[a-z0-9-]+\.)*(?:wikipedia\.org|geni\.com)\b/gi;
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
    addError(`src/data/terraceLedger.ts: expected 962 at 0-based index 12 (bay 13 from river), got ${idx962}`);
  }
}

// 4b. Terrace ledger single-source-of-truth invariants
if (/\bUNMAPPED_PRE1950S_HOUSEHOLDS\b/.test(ledgerContent)) {
  addError('src/data/terraceLedger.ts: must not reintroduce duplicate UNMAPPED_PRE1950S_HOUSEHOLDS array (use archivalRecords.json via deriveHistory.ts)');
}
if (/\bEXCLUDED_HOMONYMS\b/.test(ledgerContent)) {
  addError('src/data/terraceLedger.ts: must not reintroduce duplicate EXCLUDED_HOMONYMS array (use archivalRecords.json via deriveHistory.ts)');
}
if (!/from\s+['"]\.\/deriveHistory['"]/.test(ledgerContent) || !/\bderiveBayNumberingBridge\s*\(/.test(ledgerContent)) {
  addError('src/data/terraceLedger.ts: must derive bay numbering bridges via deriveBayNumberingBridge from ./deriveHistory');
}

// 5. No stale off-by-one river-end counting phrases (outside disproven audit premise lines)
const staleRiverCountRegex = /\b12th\s+(?:house|plot|bay|door)\s+(?:from\s+the\s+river|from\s+river)|\b12\s+doors\s+north\s+from\s+the\s+river/i;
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
      if (/premise:|Original Brief|making 962 the 12th bay from the river|so 962 is the 12th bay from the river/i.test(line)) {
        return;
      }
      addError(`${label}:${i + 1}: stale off-by-one river-end counting phrase: "${line.trim().slice(0, 120)}"`);
    }
  });
}

// 6. Verify 1018 EPC area is 81 m², 994 EPC record, expired EPC flags, and unit-mix wording
const row1018Match = pricesContent.match(/houseNo:\s*'1018'[\s\S]*?\}/);
if (!row1018Match || !row1018Match[0].includes('81 m²')) {
  addError("src/data/pricesData.ts: TERRACE_SALES entry for 1018 must state '81 m²' official EPC area");
}

for (const requiredHouse of ['990', '994', '996', '1000', '1012']) {
  const reqMatch = pricesContent.match(new RegExp(`houseNo:\\s*'${requiredHouse}'[\\s\\S]*?\\}`));
  if (!reqMatch) {
    addError(`src/data/pricesData.ts: TERRACE_SALES must include HMLR-recorded house ${requiredHouse}`);
  }
}

const row994Match = pricesContent.match(/houseNo:\s*'994'[\s\S]*?\}/);
if (
  !row994Match ||
  !row994Match[0].includes('76 m²') ||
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
    addError(`src/data/pricesData.ts: TERRACE_SALES entry for ${expiredHouse} must set epcStatus: 'expired'`);
  }
}

for (const noEpcHouse of ['958', '1012']) {
  const noEpcMatch = pricesContent.match(new RegExp(`houseNo:\\s*'${noEpcHouse}'[\\s\\S]*?\\}`));
  if (!noEpcMatch || !/epcStatus:\s*'none'/.test(noEpcMatch[0])) {
    addError(`src/data/pricesData.ts: TERRACE_SALES entry for ${noEpcHouse} must set epcStatus: 'none'`);
  }
}

for (const [label, text] of [
  ...dataModules,
  ['docs/962_leek_road_dossier.md', dossierContent],
]) {
  if (/28\s+certificated\s+houses/i.test(text)) {
    addError(`${label}: found inaccurate phrase "28 certificated houses" (should state 28 certificated properties: 26 houses, 1 flat at 938a, 1 shop at 938)`);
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
    const residentNumbers = verifiedResidents.map((r) => Number(r.historicAddress?.numericOrder));
    if (residentNumbers.length !== 8 || !residentNumbers.includes(16) || !residentNumbers.includes(81)) {
      addError(
        `src/data/archivalRecords.json: expected 8 verified resident_attestation records including Nos. 16 and 81, got [${residentNumbers.join(', ')}]`
      );
    }
    for (const r of verifiedResidents) {
      const combined = `${r.historicAddress?.addressAsRecorded ?? ''} ${r.transcriptionText ?? ''} ${r.resident?.biography ?? ''}`;
      if (/ST6\s*8PE|Norton Green/i.test(combined)) {
        addError(`src/data/archivalRecords.json (${r.id}): verified resident must not include Norton Green (ST6 8PE)`);
      }
    }
    if (!/RESIDENT_SUMMARY\s*=/.test(overviewContent)) {
      addError('src/data/overviewData.ts: missing RESIDENT_SUMMARY export');
    }
  } catch (err) {
    addError(`src/data/archivalRecords.json: failed to parse JSON (${err.message})`);
  }
}

// 8. Reject disproven / misattributed archival references across sources, manifest, data, and dossier
const disprovenRefPatterns = [
  { regex: /\bC10467\b/, reason: 'misattributed TNA Discovery record C10467 (use C1657094 for IR 132/6/128)' },
  { regex: /\bD4452\/2\/3\/2\b/, reason: 'non-existent Staffs RO deed D4452/2/3/2 (use D4452/2/3/1/2)' },
  { regex: /\bD4452\/2\/3\/1\/1[-–]18\b/, reason: 'truncated Staffs RO deed series D4452/2/3/1/1-18 (use D4452/2/3/1/1–19)' },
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

// 9. Parse SOURCES records for bare-homepage check and manifest URL parity
const sourceMetaById = new Map();
const sourceBlocks = sourcesContent.split(/\n  (?=[a-z0-9_]+:\s*\{)/);
for (const block of sourceBlocks.slice(1)) {
  const idMatch = block.match(/^([a-z0-9_]+)\s*:/);
  if (!idMatch) continue;
  const id = idMatch[1];
  const urlMatch = block.match(/\burl\s*:\s*['"]([^'"]+)['"]/);
  const accessNoteMatch = block.match(/\baccessNote\s*:\s*['"]([^'"]+)['"]/);
  const url = urlMatch ? urlMatch[1].trim() : null;
  const accessNote = accessNoteMatch ? accessNoteMatch[1].trim() : null;
  sourceMetaById.set(id, { url, accessNote });

  if (url) {
    try {
      const parsed = new URL(url);
      const isBareHomepage = (parsed.pathname === '' || parsed.pathname === '/') && !parsed.search && !parsed.hash;
      if (isBareHomepage && !accessNote) {
        addError(
          `src/data/sources.ts (${id}): bare-homepage URL "${url}" must either use a specific deep link or declare an explicit accessNote`
        );
      }
    } catch {
      // URL syntax errors are reported by check-links.mjs
    }
  }
}

// 10. URL parity between src/data/sources.ts and src/data/imageManifest.json for shared archival items
try {
  const manifestEntries = JSON.parse(manifestContent);
  const manifestByFile = new Map(manifestEntries.map((entry) => [entry.file, entry]));
  const sharedUrlPairs = [
    ['tna_ir132_6_bucknall.png', 'tna_ir132_plan'],
    ['potteries_1898_map_finney_gardens.png', 'thepotteries_hanley_bucknall'],
    ['ia_1913_john_bull_16_trent_terrace.png', 'ia_john_bull_1913'],
    ['ia_1914_john_bull_41_trent_terrace.png', 'ia_john_bull_1914'],
    ['ia_1925_ceramic_society_38_trent_terrace.png', 'ia_ceramic_soc_v24'],
    ['ia_1930_builder_trent_terrace_repairs.png', 'ia_builder_1930_trent_terrace'],
    ['pasttrack_1942_bomb_damage_heath_house_lane.png', 'pasttrack_21244'],
    ['pasttrack_1963_bucknall_station_35675.png', 'pasttrack_35675'],
    ['bgs_geology_st1_6at.png', 'bgs_geology'],
    ['coal_mine_entries_2026.png', 'coal_authority_2026'],
    ['coal_shallow_workings_2026.png', 'coal_authority_2026'],
    ['potteries_goodwin_foundry_casting.jpg', 'thepotteries_goodwin'],
    ['tithe_1840s_finney_plots.png', 'tna_tithe_1845'],
  ];
  for (const [file, sourceId] of sharedUrlPairs) {
    const manifestEntry = manifestByFile.get(file);
    const sourceEntry = sourceMetaById.get(sourceId);
    if (!manifestEntry) {
      addError(`src/data/imageManifest.json: missing expected entry "${file}" for URL parity check`);
      continue;
    }
    if (!sourceEntry?.url) {
      addError(`src/data/sources.ts: missing expected URL on "${sourceId}" for URL parity check`);
      continue;
    }
    if (manifestEntry.sourceUrl !== sourceEntry.url) {
      addError(
        `URL parity mismatch: imageManifest.json (${file}) has "${manifestEntry.sourceUrl}" but sources.ts (${sourceId}) has "${sourceEntry.url}"`
      );
    }
  }
} catch (err) {
  addError(`src/data/imageManifest.json: failed to parse JSON for URL parity check (${err.message})`);
}

// 11. Bidirectional Section 5 video URL parity between docs/962_leek_road_dossier.md and src/data/overviewData.ts
const section5Match = dossierContent.match(/## 5\. Videos & Archival Films([\s\S]*?)(?:\n## \d+\.|\n---\s*\n## )/);
if (!section5Match) {
  addError('docs/962_leek_road_dossier.md: could not locate "## 5. Videos & Archival Films" section');
} else {
  const section5Text = section5Match[1];
  const dossierVideoUrls = new Set();
  const mdUrlRegex = /\((https?:\/\/[^)\s]+)\)/g;
  let urlMatch;
  while ((urlMatch = mdUrlRegex.exec(section5Text)) !== null) {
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

  const videosMatch = overviewContent.match(/export const VIDEOS:\s*VideoLink\[\]\s*=\s*\[([\s\S]*?)\];/);
  if (!videosMatch) {
    addError('src/data/overviewData.ts: could not locate VIDEOS array for dossier parity check');
  } else {
    const appVideoUrls = new Set();
    const urlPropRegex = /\burl\s*:\s*['"`]([^'"`]*)['"`]/g;
    let appMatch;
    while ((appMatch = urlPropRegex.exec(videosMatch[1])) !== null) {
      const videoUrl = appMatch[1].trim();
      if (appVideoUrls.has(videoUrl)) {
        addError(`src/data/overviewData.ts: duplicate URL in VIDEOS: "${videoUrl}"`);
      }
      appVideoUrls.add(videoUrl);
    }

    for (const url of dossierVideoUrls) {
      if (!appVideoUrls.has(url)) {
        addError(`src/data/overviewData.ts: VIDEOS is missing curated dossier Section 5 URL "${url}"`);
      }
    }
    for (const url of appVideoUrls) {
      if (!dossierVideoUrls.has(url)) {
        addError(`docs/962_leek_road_dossier.md: Section 5 is missing VIDEOS URL "${url}"`);
      }
    }
  }
}

// 12. README.md and DESIGN.md metadata parity (npm scripts, active tabs, GalleryCategory labels)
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

const navLineMatch = designContent.match(/^.*sticky top navigation bar.*$/im);
if (!navLineMatch) {
  addError('DESIGN.md: missing sticky top navigation bar description');
} else {
  const navLine = navLineMatch[0];
  if (/(?:,\s*|\b)Videos(?:\s*,|\b)/.test(navLine)) {
    addError('DESIGN.md: sticky navigation bar must not list a standalone "Videos" tab (Archival & Local Films renders inside Explore & Overview)');
  }
  for (const requiredTab of [
    'Explore',
    'Our House',
    'Overview',
    'Timeline',
    'Terrace',
    'Residents',
    'Sold Prices',
    'Gallery',
    'Historic Map',
    'Archive Checklist',
  ]) {
    if (!navLine.includes(requiredTab)) {
      addError(`DESIGN.md: sticky navigation bar description is missing active section "${requiredTab}"`);
    }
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
