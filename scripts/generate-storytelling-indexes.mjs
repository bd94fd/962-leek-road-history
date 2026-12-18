import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import * as esbuild from 'esbuild';

const ROOT = path.resolve(import.meta.dirname, '..');

const COMPARISON_PAIRS_PATH = path.join(ROOT, 'src', 'data', 'comparisonPairs.ts');
const COMPARISON_PAIRS_INDEX_PATH = path.join(ROOT, 'src', 'data', 'comparisonPairsIndex.ts');
const LANDMARK_INDEX_PATH = path.join(ROOT, 'src', 'data', 'landmarkIndex.ts');
const MAP_DATA_PATH = path.join(ROOT, 'src', 'data', 'mapData.ts');
const LOCAL_STORIES_INDEX_PATH = path.join(ROOT, 'src', 'data', 'localStoriesIndex.ts');
const WALKTHROUGHS_INDEX_PATH = path.join(ROOT, 'src', 'data', 'walkthroughsIndex.ts');

/**
 * Curated compact button labels for comparison pairs. Any new pair not listed
 * here falls back deterministically to its canonical `pair.title`.
 */
const CURATED_SHORT_LABELS = {
  'trent-terrace-facade': 'Facade (1964 vs 2022–2023)',
  'leek-road-cartography': 'Cartography (1883 vs 2026)',
  'bucknall-northwood-station': 'Station & Trackbed',
  'finney-gardens-corridor': 'Finney Gardens (A52)',
  'river-trent-bucknall-park': 'Bucknall Park Valley',
  'goodwin-ivy-house-foundry': 'Goodwin’s Foundry',
  'ivy-house-lift-bridge': 'Ivy House Lift Bridge',
  'hulton-abbey-ruins': 'Hulton Abbey Ruins',
  'trent-valley-overlook': 'Trent Valley Overlook',
  'abbey-lane-a5009': 'Leek Rd (A5009)',
  'greasley-road-eaves-lane': 'Greasley Rd & Eaves Ln',
  'milton-railway-station': 'Milton Station',
  'st-mary-church-bucknall': 'St Mary’s Church',
  'bucknall-hospital-eaves-lane': 'Bucknall Hospital',
  'ruxley-road-bucknall': 'Ruxley Rd & Flint Mill',
  'werrington-road-methodist-church': 'Werrington Rd Church',
  'newhouse-court-abbey-hulton': 'Newhouse Court',
  'eaton-park-mineral-railway': 'Berry Hill Mineral Line',
  'leek-road-a52-corridor': 'Leek Rd (A52) Approach',
  'st-philip-st-james-milton': 'St Philip & St James',
  'abbey-hulton-canal-rail-bridge': 'Mill Farm Bridge 14A',
  'caldon-canal-milton-narrowboats': 'Milton Narrowboats',
  'adderley-green-colliery-greenway': 'Adderley Green Greenway',
  'northwood-park-terrace': 'Northwood Park Terrace',
  'birches-head-caldon-crossing': 'Birches Head Crossing',
  'carmountside-caldon-canal': 'Carmountside Canal',
  'hanley-park-caldon-canal': 'Hanley Park & Canal',
  'milton-bridge-no18-caldon-canal': 'Milton Bridge No. 18',
  'millrise-road-milton': 'Millrise Road, Milton',
  'lichfield-street-joiners-square-canal': 'Lichfield St & Kilns',
  'bucknall-new-road-hanley': 'Bucknall New Road',
  'trent-sanitary-works-1931-1951-aerials': 'Trent Sanitary Works (1931/37 vs 1951)',
  'bucknall-new-road-hanley-pottery-1937-1951': 'Hanley Pottery & Bucknall New Rd (1937 vs 1951)',
  'trent-terrace-rightmove-frontages': 'Rightmove Frontages (2006 vs 2020–26)',
  'trent-terrace-rightmove-interiors-gardens': 'Interiors & Rear Gardens (2006 vs 2020–26)',
  'caldon-canal-bucknall-trent-valley-1954': 'Trent Valley from Canal (1954 vs 2015)',
  'foxley-lift-bridge-caldon-canal': 'Foxley Lift Bridge (1962 vs 2009–24)',
  'caldon-canal-bedford-botteslow-hanley': 'Bedford St & Botteslow Bridge (1963 vs 2012)',
};

/**
 * Legacy guided-tour stop landmarks that must remain in WALKTHROUGH_LANDMARK_META.
 */
const EXTRA_WALKTHROUGH_LANDMARK_IDS = ['heath-house-1942-bomb'];

/**
 * Loads a TypeScript module into Node ESM in memory via esbuild without writing
 * temporary files to disk.
 */
export async function loadTsModule(absPath) {
  const result = await esbuild.build({
    entryPoints: [absPath],
    bundle: true,
    format: 'esm',
    platform: 'node',
    write: false,
    logLevel: 'silent',
  });
  const code = result.outputFiles[0].text;
  const dataUrl = `data:text/javascript;base64,${Buffer.from(code, 'utf8').toString('base64')}`;
  return import(dataUrl);
}

function quoteStr(value) {
  return `'${String(value).replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
}

function formatKey(key) {
  return /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(key) ? key : quoteStr(key);
}

function formatStringProperty(indent, key, value, maxLineWidth = 100) {
  const singleLine = `${indent}${formatKey(key)}: ${quoteStr(value)},`;
  if (singleLine.length <= maxLineWidth) {
    return singleLine;
  }
  return `${indent}${formatKey(key)}:\n${indent}  ${quoteStr(value)},`;
}

function formatStringArrayEntry(indent, key, items, maxLineWidth = 100) {
  const singleLine = `${indent}${quoteStr(key)}: [${items.map(quoteStr).join(', ')}],`;
  if (singleLine.length <= maxLineWidth) {
    return singleLine;
  }
  const inner = items.map((item) => `${indent}  ${quoteStr(item)},`).join('\n');
  return `${indent}${quoteStr(key)}: [\n${inner}\n${indent}],`;
}

function buildComparisonPairsIndexContent(comparisonPairs) {
  const byLandmark = new Map();
  for (const pair of comparisonPairs) {
    if (!pair.landmarkId) continue;
    const list = byLandmark.get(pair.landmarkId) ?? [];
    list.push(pair.id);
    byLandmark.set(pair.landmarkId, list);
  }

  const singleLines = [];
  const multiLines = [];
  for (const [landmarkId, pairIds] of byLandmark.entries()) {
    singleLines.push(`  ${quoteStr(landmarkId)}: ${quoteStr(pairIds[0])},`);
    multiLines.push(formatStringArrayEntry('  ', landmarkId, pairIds));
  }

  const labelLines = comparisonPairs.map((pair) => {
    const label = Object.hasOwn(CURATED_SHORT_LABELS, pair.id)
      ? CURATED_SHORT_LABELS[pair.id]
      : pair.title;
    return `  ${quoteStr(pair.id)}: ${quoteStr(label)},`;
  });

  const pairCount = comparisonPairs.length;

  return `/**
 * Lightweight eager index mapping Historic Map landmark IDs to their primary
 * Then & Now comparison pair ID.
 *
 * Generated by \`npm run sync:storytelling-indexes\` from \`src/data/comparisonPairs.ts\`.
 * Intentionally avoids importing \`src/data/comparisonPairs.ts\` so the full
 * ${pairCount}-site comparison dataset stays out of the eager landing-page bundle.
 * 1:1 parity (including first-match semantics for duplicate landmarkIds) is
 * enforced by \`src/data/comparisonPairsIndex.test.ts\` and \`npm run check:archive\`.
 */
export const COMPARISON_PAIR_ID_BY_LANDMARK: Readonly<Record<string, string>> = {
${singleLines.join('\n')}
};

/**
 * Multi-pair eager index mapping Historic Map landmark IDs to ALL matching
 * Then & Now comparison pair IDs in canonical \`COMPARISON_PAIRS\` order
 * (covering all ${pairCount} pairs).
 */
export const COMPARISON_PAIR_IDS_BY_LANDMARK: Readonly<Record<string, readonly string[]>> = {
${multiLines.join('\n')}
};

/**
 * Compact display labels for each Then & Now comparison pair so multi-pair
 * landmarks render distinct, concise buttons without pulling
 * \`src/data/comparisonPairs.ts\` into eager chunks.
 */
export const COMPARISON_PAIR_SHORT_LABELS: Readonly<Record<string, string>> = {
${labelLines.join('\n')}
};

/**
 * Returns a compact label for a comparison pair ID without importing \`comparisonPairs.ts\`.
 */
export function getComparisonPairLabel(pairId: string): string {
  return Object.hasOwn(COMPARISON_PAIR_SHORT_LABELS, pairId)
    ? COMPARISON_PAIR_SHORT_LABELS[pairId]
    : pairId;
}

/**
 * Returns all matching comparison pair IDs for a given Historic Map landmark ID.
 */
export function findComparisonIdsForLandmark(landmarkId: string): readonly string[] {
  return Object.hasOwn(COMPARISON_PAIR_IDS_BY_LANDMARK, landmarkId)
    ? COMPARISON_PAIR_IDS_BY_LANDMARK[landmarkId]
    : [];
}
`;
}

function buildWalkthroughLandmarkMetaBlock(landmarkIndex, guidedTours, localStorySummaries) {
  const landmarkById = new Map(landmarkIndex.map((lm) => [lm.id, lm]));
  const neededIds = new Set(EXTRA_WALKTHROUGH_LANDMARK_IDS);
  for (const story of localStorySummaries) {
    if (story.landmarkId) neededIds.add(story.landmarkId);
  }
  for (const tour of guidedTours) {
    for (const stop of tour.stops) {
      if (stop.landmarkId) neededIds.add(stop.landmarkId);
    }
  }

  const sortedIds = [...neededIds].sort((a, b) => a.localeCompare(b));
  const entries = sortedIds.map((id) => {
    const lm = landmarkById.get(id);
    if (!lm) {
      throw new Error(`walkthroughsIndex generator: landmark "${id}" not found in LANDMARK_INDEX`);
    }
    return [
      `  ${quoteStr(id)}: {`,
      formatStringProperty('    ', 'shortTitle', lm.shortTitle),
      `    lat: ${lm.lat},`,
      `    lon: ${lm.lon},`,
      '  },',
    ].join('\n');
  });

  return `// BEGIN GENERATED: WALKTHROUGH_LANDMARK_META
const WALKTHROUGH_LANDMARK_META: Readonly<
  Record<string, { shortTitle: string; lat: number; lon: number }>
> = {
${entries.join('\n')}
};
// END GENERATED: WALKTHROUGH_LANDMARK_META`;
}

function buildGuidedTourSeedsBlock(guidedTours) {
  const tourBlocks = guidedTours.map((tour) => {
    const stopBlocks = tour.stops.map((stop) =>
      [
        '      {',
        `        id: ${quoteStr(stop.id)},`,
        `        landmarkId: ${quoteStr(stop.landmarkId)},`,
        formatStringProperty('        ', 'title', stop.title),
        `        shortTitle: ${quoteStr(stop.shortTitle)},`,
        `        era: ${quoteStr(stop.era)},`,
        '      },',
      ].join('\n')
    );

    return [
      '  {',
      `    id: ${quoteStr(tour.id)},`,
      formatStringProperty('    ', 'title', tour.title),
      `    shortTitle: ${quoteStr(tour.shortTitle)},`,
      formatStringProperty('    ', 'subtitle', tour.subtitle),
      `    accentColor: ${quoteStr(tour.routeColor)},`,
      `    routeDashed: ${Boolean(tour.routeDashed)},`,
      '    stops: [',
      ...stopBlocks,
      '    ],',
      '  },',
    ].join('\n');
  });

  return `// BEGIN GENERATED: GUIDED_TOUR_SEEDS
const GUIDED_TOUR_SEEDS: readonly {
  id: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  accentColor: string;
  routeDashed: boolean;
  stops: readonly GuidedTourStopSeed[];
}[] = [
${tourBlocks.join('\n')}
];
// END GENERATED: GUIDED_TOUR_SEEDS`;
}

function replaceBlock(source, beginMarker, endMarker, fallbackRegex, replacement) {
  const markedRe = new RegExp(
    `${beginMarker.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[\\s\\S]*?${endMarker.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`
  );
  if (markedRe.test(source)) {
    return source.replace(markedRe, replacement);
  }
  if (!fallbackRegex.test(source)) {
    throw new Error(`Could not locate target block for ${beginMarker}`);
  }
  return source.replace(fallbackRegex, replacement);
}

/**
 * Computes the expected contents of both derived eager storytelling indexes
 * from the canonical data modules without writing to disk.
 */
export async function computeStorytellingIndexOutputs() {
  const [comparisonMod, landmarkMod, mapMod, storiesIndexMod] = await Promise.all([
    loadTsModule(COMPARISON_PAIRS_PATH),
    loadTsModule(LANDMARK_INDEX_PATH),
    loadTsModule(MAP_DATA_PATH),
    loadTsModule(LOCAL_STORIES_INDEX_PATH),
  ]);

  const comparisonPairsIndex = buildComparisonPairsIndexContent(comparisonMod.COMPARISON_PAIRS);

  const currentWalkthroughs = fs.readFileSync(WALKTHROUGHS_INDEX_PATH, 'utf8');
  const landmarkMetaBlock = buildWalkthroughLandmarkMetaBlock(
    landmarkMod.LANDMARK_INDEX,
    mapMod.GUIDED_TOURS,
    storiesIndexMod.LOCAL_STORY_SUMMARIES
  );
  const guidedTourSeedsBlock = buildGuidedTourSeedsBlock(mapMod.GUIDED_TOURS);

  let walkthroughsIndex = replaceBlock(
    currentWalkthroughs,
    '// BEGIN GENERATED: WALKTHROUGH_LANDMARK_META',
    '// END GENERATED: WALKTHROUGH_LANDMARK_META',
    /const WALKTHROUGH_LANDMARK_META: Readonly<[\s\S]*?> = \{[\s\S]*?\n\};/,
    landmarkMetaBlock
  );
  walkthroughsIndex = replaceBlock(
    walkthroughsIndex,
    '// BEGIN GENERATED: GUIDED_TOUR_SEEDS',
    '// END GENERATED: GUIDED_TOUR_SEEDS',
    /const GUIDED_TOUR_SEEDS: readonly \{[\s\S]*?\} \[\] = \[[\s\S]*?\n\];|const GUIDED_TOUR_SEEDS: readonly \{[\s\S]*?\}\[\] = \[[\s\S]*?\n\];/,
    guidedTourSeedsBlock
  );

  return {
    comparisonPairsIndex,
    walkthroughsIndex,
  };
}

/**
 * Verifies that committed eager storytelling indexes match canonical data with zero drift.
 */
export async function checkStorytellingIndexParity() {
  const expected = await computeStorytellingIndexOutputs();
  const actualComparison = fs.readFileSync(COMPARISON_PAIRS_INDEX_PATH, 'utf8');
  const actualWalkthroughs = fs.readFileSync(WALKTHROUGHS_INDEX_PATH, 'utf8');
  const drifted = [];
  if (actualComparison !== expected.comparisonPairsIndex) {
    drifted.push('src/data/comparisonPairsIndex.ts');
  }
  if (actualWalkthroughs !== expected.walkthroughsIndex) {
    drifted.push('src/data/walkthroughsIndex.ts');
  }
  return drifted;
}

async function main() {
  const checkOnly = process.argv.includes('--check');
  const expected = await computeStorytellingIndexOutputs();

  if (checkOnly) {
    const drifted = await checkStorytellingIndexParity();
    if (drifted.length > 0) {
      console.error(
        `Storytelling index drift detected in: ${drifted.join(', ')}. Run "npm run sync:storytelling-indexes".`
      );
      process.exit(1);
    }
    console.log('Storytelling indexes are in sync (0 drifted files).');
    return;
  }

  let updated = 0;
  if (fs.readFileSync(COMPARISON_PAIRS_INDEX_PATH, 'utf8') !== expected.comparisonPairsIndex) {
    fs.writeFileSync(COMPARISON_PAIRS_INDEX_PATH, expected.comparisonPairsIndex, 'utf8');
    updated += 1;
  }
  if (fs.readFileSync(WALKTHROUGHS_INDEX_PATH, 'utf8') !== expected.walkthroughsIndex) {
    fs.writeFileSync(WALKTHROUGHS_INDEX_PATH, expected.walkthroughsIndex, 'utf8');
    updated += 1;
  }
  console.log(
    updated > 0
      ? `Synced storytelling indexes (${updated} file(s) updated).`
      : 'Storytelling indexes already up to date (0 files changed).'
  );
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
