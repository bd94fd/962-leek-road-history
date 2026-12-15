import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const SOURCES_PATH = path.join(ROOT, 'src', 'data', 'sources.ts');
const HISTORY_DATA_PATH = path.join(ROOT, 'src', 'data', 'historyData.ts');
const LEDGER_PATH = path.join(ROOT, 'src', 'data', 'terraceLedger.ts');
const APP_PATH = path.join(ROOT, 'src', 'App.tsx');
const DOSSIER_PATH = path.join(ROOT, 'docs', '962_leek_road_dossier.md');

const errors = [];
function addError(msg) {
  errors.push(msg);
}

const sourcesContent = fs.readFileSync(SOURCES_PATH, 'utf8');
const historyContent = fs.readFileSync(HISTORY_DATA_PATH, 'utf8');
const ledgerContent = fs.readFileSync(LEDGER_PATH, 'utf8');
const appContent = fs.readFileSync(APP_PATH, 'utf8');
const dossierContent = fs.readFileSync(DOSSIER_PATH, 'utf8');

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

// 2. Verify every SourceId referenced in historyData.ts and terraceLedger.ts exists in SOURCES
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

const historySourceBlocks = checkSourceIdReferences(historyContent, 'src/data/historyData.ts');
const ledgerSourceBlocks = checkSourceIdReferences(ledgerContent, 'src/data/terraceLedger.ts');

// 3. Verify zero wikipedia.org or geni.com URLs across data & dossier
const forbiddenDomainRegex = /\bhttps?:\/\/(?:[a-z0-9-]+\.)*(?:wikipedia\.org|geni\.com)\b/gi;
for (const [label, text] of [
  ['src/data/sources.ts', sourcesContent],
  ['src/data/historyData.ts', historyContent],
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

// 5. No stale off-by-one river-end counting phrases (outside disproven audit premise lines)
const staleRiverCountRegex = /\b12th\s+(?:house|plot|bay|door)\s+(?:from\s+the\s+river|from\s+river)|\b12\s+doors\s+north\s+from\s+the\s+river/i;
for (const [label, text] of [
  ['src/data/historyData.ts', historyContent],
  ['src/App.tsx', appContent],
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

// 6. Verify 1018 EPC area is 81 m² in TERRACE_SALES
const row1018Match = historyContent.match(/houseNo:\s*'1018'[\s\S]*?\}/);
if (!row1018Match || !row1018Match[0].includes('81 m²')) {
  addError("src/data/historyData.ts: TERRACE_SALES entry for 1018 must state '81 m²' official EPC area");
}

// 7. Verify no ST6 8PE / Norton Green records in verified RESIDENTS
const residentsMatch = historyContent.match(/export const RESIDENTS:\s*ResidentRecord\[\]\s*=\s*\[([\s\S]*?)\];/);
if (!residentsMatch) {
  addError('src/data/historyData.ts: could not locate RESIDENTS array');
} else {
  if (/ST6\s*8PE|Norton Green/i.test(residentsMatch[1])) {
    addError('src/data/historyData.ts: verified RESIDENTS must not include Norton Green (ST6 8PE) records');
  }
  const residentEntries = [...residentsMatch[1].matchAll(/oldNo:\s*'No\.\s*(\d+)'/g)].map((x) => Number(x[1]));
  if (residentEntries.length !== 7 || !residentEntries.includes(81)) {
    addError(`src/data/historyData.ts: expected 7 verified RESIDENTS including No. 81, got [${residentEntries.join(', ')}]`);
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
  `Archive validation passed: ${definedSourceIds.size} SourceIds defined, ${historySourceBlocks + ledgerSourceBlocks} citation arrays verified, 41-bay geometry (962 = bay 13) & factual invariants clean.`
);
