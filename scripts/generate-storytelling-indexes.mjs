import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import * as esbuild from 'esbuild';
import { compactImageVariant, hydrateImageVariantsMap } from './lib/image-variant-hydration.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');

const COMPARISON_PAIRS_PATH = path.join(ROOT, 'src', 'data', 'comparisonPairs.ts');
const COMPARISON_PAIRS_INDEX_PATH = path.join(ROOT, 'src', 'data', 'comparisonPairsIndex.ts');
const LANDMARK_INDEX_PATH = path.join(ROOT, 'src', 'data', 'landmarkIndex.ts');
const MAP_DATA_PATH = path.join(ROOT, 'src', 'data', 'mapData.ts');
const LOCAL_STORIES_PATH = path.join(ROOT, 'src', 'data', 'localStories.ts');
const LOCAL_STORIES_INDEX_PATH = path.join(ROOT, 'src', 'data', 'localStoriesIndex.ts');
const WALKTHROUGHS_INDEX_PATH = path.join(ROOT, 'src', 'data', 'walkthroughsIndex.ts');
const TIMELINE_SPATIAL_LAYERS_PATH = path.join(ROOT, 'src', 'data', 'timelineSpatialLayers.ts');
const TIMELINE_DATA_PATH = path.join(ROOT, 'src', 'data', 'timelineData.ts');
const RESIDENTS_DATA_PATH = path.join(ROOT, 'src', 'data', 'residentsData.ts');
const SOURCES_DATA_PATH = path.join(ROOT, 'src', 'data', 'sources.ts');
const IMAGE_MANIFEST_PATH = path.join(ROOT, 'src', 'data', 'imageManifest.json');
const IMAGE_VARIANTS_PATH = path.join(ROOT, 'src', 'data', 'imageVariants.json');
const MAP_PLATES_INDEX_PATH = path.join(ROOT, 'src', 'data', 'mapPlatesIndex.json');
const TIMELINE_SPATIAL_PLATES_INDEX_PATH = path.join(
  ROOT,
  'src',
  'data',
  'timelineSpatialPlatesIndex.json'
);
const STORY_PLATES_INDEX_PATH = path.join(ROOT, 'src', 'data', 'storyPlatesIndex.json');
const COMPARISON_PLATES_INDEX_PATH = path.join(ROOT, 'src', 'data', 'comparisonPlatesIndex.json');
const STORY_RESIDENTS_INDEX_PATH = path.join(ROOT, 'src', 'data', 'storyResidentsIndex.ts');
const LANDMARK_TIMELINE_INDEX_PATH = path.join(ROOT, 'src', 'data', 'landmarkTimelineIndex.ts');
const SOURCE_TIER_INDEX_PATH = path.join(ROOT, 'src', 'data', 'sourceTierIndex.json');
const SOURCE_BACKLINKS_UTIL_PATH = path.join(ROOT, 'src', 'utils', 'sourceBacklinks.ts');
const SOURCE_BACKLINKS_DIR = path.join(ROOT, 'src', 'data', 'sourceBacklinks');
const SOURCE_BACKLINKS_INDEX_TS_PATH = path.join(SOURCE_BACKLINKS_DIR, 'index.ts');
const PUBLIC_STORIES_DIR = path.join(ROOT, 'public', 'data', 'stories');
const STORY_MANIFEST_VERSION_PATH = path.join(ROOT, 'src', 'data', 'storyManifestVersion.ts');
export const BACKLINK_BUCKET_COUNT = 32;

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
  const wrappedValueLine = `${indent}  ${quoteStr(value)},`;
  if (wrappedValueLine.length <= maxLineWidth) {
    return `${indent}${formatKey(key)}:\n${wrappedValueLine}`;
  }
  return singleLine;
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
    const label = pair.shortLabel ?? pair.title;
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

export function syncLocalStoriesIndexContent(currentSource, localStories, landmarkIndex) {
  const landmarkById = new Map(landmarkIndex.map((lm) => [lm.id, lm]));

  if (!Array.isArray(localStories) || localStories.length === 0) {
    throw new Error('localStoriesIndex generator: LOCAL_STORIES must be a non-empty array');
  }

  const seenIds = new Set();
  const entryBlocks = localStories.map((story) => {
    if (!story?.id) {
      throw new Error('localStoriesIndex generator: encountered story entry without id');
    }
    if (seenIds.has(story.id)) {
      throw new Error(`localStoriesIndex generator: duplicate story id "${story.id}"`);
    }
    seenIds.add(story.id);
    const landmark = landmarkById.get(story.landmarkId);
    if (!landmark) {
      throw new Error(
        `localStoriesIndex generator: landmark "${story.landmarkId}" for story "${story.id}" not found in LANDMARK_INDEX`
      );
    }
    const nextPlateCount = 1 + (story.galleryImageFiles?.length ?? 0);
    return [
      '  {',
      `    id: ${quoteStr(story.id)},`,
      formatStringProperty('    ', 'title', story.title),
      formatStringProperty('    ', 'hook', story.hook),
      `    adventureId: ${quoteStr(story.adventureId)},`,
      `    era: ${quoteStr(story.era)},`,
      `    landmarkId: ${quoteStr(story.landmarkId)},`,
      `    heroImageFile: ${quoteStr(story.heroImageFile)},`,
      `    galleryQuery: ${quoteStr(story.galleryQuery)},`,
      `    plateCount: ${nextPlateCount},`,
      `    lat: ${landmark.lat},`,
      `    lon: ${landmark.lon},`,
      '  },',
    ].join('\n');
  });

  if (seenIds.size !== localStories.length) {
    throw new Error(
      `localStoriesIndex generator: expected ${localStories.length} stories, emitted ${seenIds.size}`
    );
  }

  const generatedBlock = `// BEGIN GENERATED: STORY_SUMMARY_BASES
export const STORY_SUMMARY_BASES: readonly LocalStorySummaryBase[] = [
${entryBlocks.join('\n')}
];
// END GENERATED: STORY_SUMMARY_BASES`;

  return replaceBlock(
    currentSource,
    '// BEGIN GENERATED: STORY_SUMMARY_BASES',
    '// END GENERATED: STORY_SUMMARY_BASES',
    /export const STORY_SUMMARY_BASES: readonly LocalStorySummaryBase\[\] = \[[\s\S]*?\n\];/,
    generatedBlock
  );
}

function loadHydratedGalleryMap() {
  const manifest = JSON.parse(fs.readFileSync(IMAGE_MANIFEST_PATH, 'utf8'));
  const rawVariants = JSON.parse(fs.readFileSync(IMAGE_VARIANTS_PATH, 'utf8'));
  const variants = hydrateImageVariantsMap(rawVariants);
  const byFile = new Map();
  for (const item of manifest) {
    byFile.set(item.file, {
      ...item,
      variant: variants[item.file],
    });
  }
  return byFile;
}

function collectMapPlateFiles(mapMod) {
  const files = new Set();
  for (const plate of Object.values(mapMod.LOCAL_MAP_PLATES ?? {})) {
    if (plate?.imageFile) files.add(plate.imageFile);
    for (const sheet of plate?.sheets ?? []) {
      if (sheet?.imageFile) files.add(sheet.imageFile);
    }
  }
  for (const landmark of mapMod.MAP_LANDMARKS ?? []) {
    if (landmark?.imageFile) files.add(landmark.imageFile);
  }
  for (const tour of mapMod.GUIDED_TOURS ?? []) {
    for (const stop of tour?.stops ?? []) {
      for (const file of stop?.imageFiles ?? []) {
        if (file) files.add(file);
      }
    }
  }
  for (const view of mapMod.HISTORIC_AERIAL_VIEWS ?? []) {
    if (view?.imageFile) files.add(view.imageFile);
  }
  return [...files].sort((a, b) => a.localeCompare(b));
}

function collectTimelineSpatialPlateFiles(timelineSpatialMod) {
  const files = new Set();
  for (const layer of Object.values(timelineSpatialMod.TIMELINE_SPATIAL_LAYERS ?? {})) {
    if (layer?.mapFile) files.add(layer.mapFile);
    for (const file of layer?.alternateMapFiles ?? []) {
      if (file) files.add(file);
    }
    for (const file of layer?.eraPlateFiles ?? []) {
      if (file) files.add(file);
    }
    for (const file of Object.keys(layer?.pinsByMapFile ?? {})) {
      if (file) files.add(file);
    }
    for (const file of Object.keys(layer?.mapHandoffByFile ?? {})) {
      if (file) files.add(file);
    }
  }
  return [...files].sort((a, b) => a.localeCompare(b));
}

function collectStoryPlateFiles(localStoriesMod) {
  const files = new Set();
  for (const story of localStoriesMod.LOCAL_STORIES ?? []) {
    if (story?.heroImageFile) files.add(story.heroImageFile);
    for (const file of story?.galleryImageFiles ?? []) {
      if (file) files.add(file);
    }
  }
  return [...files].sort((a, b) => a.localeCompare(b));
}

function collectComparisonPlateFiles(comparisonMod) {
  const files = new Set();
  for (const pair of comparisonMod.COMPARISON_PAIRS ?? []) {
    if (pair?.beforeFile) files.add(pair.beforeFile);
    if (pair?.afterFile) files.add(pair.afterFile);
    for (const file of pair?.alternates?.before ?? []) {
      if (file) files.add(file);
    }
    for (const file of pair?.alternates?.after ?? []) {
      if (file) files.add(file);
    }
  }
  return [...files].sort((a, b) => a.localeCompare(b));
}

const STORY_RESIDENT_KEYWORDS = {
  'coal-miners-under-bucknall': ['miner', 'collier', 'coal', 'pit'],
  'deep-pit-sneyd-and-mossfield-disasters': ['miner', 'collier', 'coal', 'pit'],
  'steam-trains-down-the-road': ['rail', 'engine', 'guard', 'driver', 'clerk', 'carter'],
  'northwood-park-schools-and-loop-line': ['rail', 'clerk', 'potter', 'teacher', 'northwood'],
  'glowing-steel-ivy-house-foundry': ['iron', 'moulder', 'foundry', 'smith', 'engineer', 'fitter'],
  'waterwheel-flint-mill': ['potter', 'miller', 'flint', 'crusher', 'clay', 'kiln'],
  'narrowboats-caldon-canal': ['boat', 'canal', 'wharf', 'carter', 'labourer'],
  'milton-canal-wharves-and-station': ['boat', 'canal', 'wharf', 'rail', 'carter', 'labourer'],
  'turnpike-road-and-buses': ['driver', 'carrier', 'grocer', 'shop', 'keeper', 'post'],
  'corridor-inns-and-pubs': ['inn', 'publican', 'licensed', 'grocer', 'keeper', 'shop'],
  'potteries-unrest-1842-and-clean-air': ['timmis', 'alderman', 'mayor', 'smoke', 'potter'],
  'hanley-park-and-joiners-square': ['potter', 'hanley', 'clerk', 'painter', 'glazer'],
  'carmountside-and-bucknall-war-memorials': ['soldier', 'war', 'army', 'alderman', 'bucknall'],
};

function buildStoryResidentsMap(localStories, residents) {
  const mapObj = {};
  for (const story of localStories) {
    const keywords = STORY_RESIDENT_KEYWORDS[story.id] ?? [];
    const matched = [];
    if (keywords.length > 0) {
      for (const resident of residents) {
        const haystack = `${resident.tradeOrRole} ${resident.biography}`.toLowerCase();
        if (keywords.some((kw) => haystack.includes(kw))) {
          matched.push(resident);
        }
        if (matched.length >= 2) break;
      }
    }
    if (matched.length < 2) {
      for (const resident of residents) {
        if (!matched.includes(resident)) {
          matched.push(resident);
        }
        if (matched.length >= 2) break;
      }
    }
    mapObj[story.id] = matched;
  }
  return mapObj;
}

function buildStoryResidentsIndexContent(localStories, residents) {
  const mapObj = buildStoryResidentsMap(localStories, residents);

  return `import type { ResidentRecord } from './types';

/**
 * Pre-derived story resident summaries keyed by story ID.
 *
 * Generated by \`npm run sync:storytelling-indexes\` from \`src/data/localStories.ts\`
 * and \`src/data/residentsData.ts\` so StoryReaderModal never statically pulls
 * \`deriveHistory.ts\` or \`archivalRecords.json\`.
 */
export const STORY_RESIDENTS_BY_STORY_ID: Readonly<Record<string, readonly ResidentRecord[]>> = ${JSON.stringify(mapObj, null, 2)};
`;
}

function buildPerStoryManifestOutputs(localStories, comparisonPairs, residents, galleryByFile) {
  const residentsByStoryId = buildStoryResidentsMap(localStories, residents);
  const comparisonsByLandmark = new Map();
  for (const pair of comparisonPairs) {
    if (!pair?.landmarkId) continue;
    const list = comparisonsByLandmark.get(pair.landmarkId) ?? [];
    list.push(pair);
    comparisonsByLandmark.set(pair.landmarkId, list);
  }

  const manifests = [];
  const hasher = crypto.createHash('sha256');
  const sortedStories = [...localStories].sort((a, b) => a.id.localeCompare(b.id));

  for (const story of sortedStories) {
    const matchedPairs = comparisonsByLandmark.get(story.landmarkId) ?? [];
    const plateFiles = new Set();
    if (story.heroImageFile) plateFiles.add(story.heroImageFile);
    for (const file of story.galleryImageFiles ?? []) {
      if (file) plateFiles.add(file);
    }
    for (const pair of matchedPairs) {
      if (pair.beforeFile) plateFiles.add(pair.beforeFile);
      if (pair.afterFile) plateFiles.add(pair.afterFile);
    }

    const plates = [...plateFiles]
      .sort((a, b) => a.localeCompare(b))
      .map((file) => {
        const item = galleryByFile.get(file);
        if (!item) {
          throw new Error(
            `Per-story manifest generator: "${file}" for story "${story.id}" not found in imageManifest.json`
          );
        }
        const { variant, linkageScope: _linkageScope, ...rest } = item;
        return {
          ...rest,
          ...(variant ? { v: compactImageVariant(file, variant) } : {}),
        };
      });

    const payload = {
      story: {
        id: story.id,
        title: story.title,
        hook: story.hook,
        adventureId: story.adventureId,
        era: story.era,
        landmarkId: story.landmarkId,
        heroImageFile: story.heroImageFile,
        galleryImageFiles: story.galleryImageFiles ?? [],
        galleryQuery: story.galleryQuery,
        paragraphs: story.paragraphs,
        spotToday: story.spotToday,
        didYouKnow: story.didYouKnow,
        sourceIds: story.sourceIds,
      },
      plates,
      residents: residentsByStoryId[story.id] ?? [],
      comparisonPairs: matchedPairs,
    };

    const content = JSON.stringify(payload);
    const fileName = `${story.id}.json`;
    hasher.update(`${fileName}\0${content}\n`);
    manifests.push({ storyId: story.id, fileName, content });
  }

  const version = hasher.digest('hex').slice(0, 12);
  const versionTs = `/**
 * Content hash for per-story static JSON manifests under \`public/data/stories/\`.
 *
 * Generated by \`npm run sync:storytelling-indexes\`.
 */
const STORY_MANIFEST_VERSION = '${version}';

export function buildStoryManifestUrl(storyId: string): string {
  return \`/data/stories/\${encodeURIComponent(storyId)}.json?v=\${STORY_MANIFEST_VERSION}\`;
}
`;

  return { manifests, version, versionTs };
}

function buildLandmarkTimelineIndexContent(timeline) {
  const byLandmark = new Map();
  for (const ev of timeline) {
    if (!ev?.landmarkId) continue;
    const list = byLandmark.get(ev.landmarkId) ?? [];
    list.push({ id: ev.id, year: ev.year });
    byLandmark.set(ev.landmarkId, list);
  }
  const obj = Object.fromEntries(byLandmark.entries());
  return `/**
 * Compact lookup mapping Historic Map landmark IDs to linked Timeline event IDs and years.
 *
 * Generated by \`npm run sync:storytelling-indexes\` from \`src/data/timelineData.ts\`
 * so ImageComparisonViewer does not statically import the full 115-event timeline dataset.
 */
export const TIMELINE_EVENTS_BY_LANDMARK_ID: Readonly<
  Record<string, readonly { id: string; year: string }[]>
> = ${JSON.stringify(obj, null, 2)};
`;
}

function buildSourceTierIndexJson(sourcesMap) {
  const p = [];
  const o = [];
  const s = [];
  const sortedIds = Object.keys(sourcesMap).sort((a, b) => a.localeCompare(b));
  for (const id of sortedIds) {
    const tier = sourcesMap[id]?.sourceTier;
    if (tier === 'primary') p.push(id);
    else if (tier === 'official') o.push(id);
    else if (tier === 'secondary') s.push(id);
  }
  return JSON.stringify({ p, o, s });
}

function buildScopedPlateIndexJson({ files, galleryByFile, minify = false }) {
  const items = files.map((file) => {
    const item = galleryByFile.get(file);
    if (!item) {
      throw new Error(`Scoped plate index generator: "${file}" not found in imageManifest.json`);
    }
    const { variant, linkageScope: _linkageScope, ...rest } = item;
    return {
      ...rest,
      ...(variant ? { v: compactImageVariant(file, variant) } : {}),
    };
  });

  return minify ? JSON.stringify(items) : `${JSON.stringify(items, null, 2)}\n`;
}

function formatBucketFileName(index) {
  return `b${String(index).padStart(2, '0')}.json`;
}

function buildSourceBacklinksIndexTs(maxKeys) {
  const switchCases = maxKeys
    .map(
      (_, idx) =>
        `    case ${idx}:\n      return import('./${formatBucketFileName(idx)}').then((m) => m.default as BacklinkBucketPayload);`
    )
    .join('\n');

  return `import type { SourceBacklink } from '../../utils/sourceBacklinks';

/**
 * Generated by \`npm run sync:storytelling-indexes\`.
 * Sharded deduplicated source backlinks loader (32 sorted-key-range buckets).
 */
interface BacklinkBucketPayload {
  t: readonly SourceBacklink[];
  m: Readonly<Record<string, readonly number[]>>;
}

const BACKLINK_BUCKET_MAX_KEYS: readonly string[] = ${JSON.stringify(maxKeys, null, 2)};

function getBacklinkBucketIndex(sourceId: string): number {
  let lo = 0;
  let hi = BACKLINK_BUCKET_MAX_KEYS.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (sourceId.localeCompare(BACKLINK_BUCKET_MAX_KEYS[mid]) <= 0) {
      hi = mid;
    } else {
      lo = mid + 1;
    }
  }
  return lo;
}

function importBacklinkBucket(bucketIndex: number): Promise<BacklinkBucketPayload> {
  switch (bucketIndex) {
${switchCases}
    default:
      return Promise.resolve({ t: [], m: {} });
  }
}

const resolvedBuckets = new Map<number, ReadonlyMap<string, readonly SourceBacklink[]>>();
const inflightBuckets = new Map<number, Promise<ReadonlyMap<string, readonly SourceBacklink[]>>>();

function decodeBucket(payload: BacklinkBucketPayload): ReadonlyMap<string, readonly SourceBacklink[]> {
  const map = new Map<string, readonly SourceBacklink[]>();
  const targets = payload.t ?? [];
  for (const [sourceId, indices] of Object.entries(payload.m ?? {})) {
    const links: SourceBacklink[] = [];
    for (const idx of indices) {
      const target = targets[idx];
      if (target) links.push(target);
    }
    map.set(sourceId, links);
  }
  return map;
}

function getCachedBacklink(sourceId: string): readonly SourceBacklink[] | undefined {
  const bucketIdx = getBacklinkBucketIndex(sourceId);
  const bucket = resolvedBuckets.get(bucketIdx);
  return bucket?.get(sourceId);
}

function loadBacklinkBucket(
  bucketIndex: number
): Promise<ReadonlyMap<string, readonly SourceBacklink[]>> {
  const cached = resolvedBuckets.get(bucketIndex);
  if (cached) return Promise.resolve(cached);
  const existing = inflightBuckets.get(bucketIndex);
  if (existing) return existing;
  const promise = importBacklinkBucket(bucketIndex)
    .then((payload) => {
      const decoded = decodeBucket(payload);
      resolvedBuckets.set(bucketIndex, decoded);
      inflightBuckets.delete(bucketIndex);
      return decoded;
    })
    .catch((err) => {
      inflightBuckets.delete(bucketIndex);
      throw err;
    });
  inflightBuckets.set(bucketIndex, promise);
  return promise;
}

export async function loadBacklinksForSourceIds(
  sourceIds: readonly string[]
): Promise<ReadonlyMap<string, readonly SourceBacklink[]>> {
  const neededBuckets = new Set<number>();
  for (const id of sourceIds) {
    const bucketIdx = getBacklinkBucketIndex(id);
    if (!resolvedBuckets.has(bucketIdx)) {
      neededBuckets.add(bucketIdx);
    }
  }
  if (neededBuckets.size > 0) {
    await Promise.allSettled(Array.from(neededBuckets, (idx) => loadBacklinkBucket(idx)));
  }
  const result = new Map<string, readonly SourceBacklink[]>();
  for (const id of sourceIds) {
    const links = getCachedBacklink(id);
    if (links) result.set(id, links);
  }
  return result;
}
`;
}

export async function computeSourceBacklinksShards() {
  const backlinksMod = await loadTsModule(SOURCE_BACKLINKS_UTIL_PATH);
  const indexMap = backlinksMod.getSourceBacklinkIndex();
  const sortedKeys = [...indexMap.keys()].sort((a, b) => a.localeCompare(b));
  const perBucket = Math.max(1, Math.ceil(sortedKeys.length / BACKLINK_BUCKET_COUNT));
  const buckets = [];
  const maxKeys = [];

  for (let i = 0; i < BACKLINK_BUCKET_COUNT; i += 1) {
    const slice = sortedKeys.slice(i * perBucket, (i + 1) * perBucket);
    const targets = [];
    const targetIdxByKey = new Map();
    const m = {};
    for (const sourceId of slice) {
      const links = indexMap.get(sourceId) ?? [];
      m[sourceId] = links.map((link) => {
        const key = JSON.stringify(link);
        let idx = targetIdxByKey.get(key);
        if (idx === undefined) {
          idx = targets.length;
          targets.push(link);
          targetIdxByKey.set(key, idx);
        }
        return idx;
      });
    }
    const maxKey = slice.length > 0 ? slice[slice.length - 1] : (maxKeys[i - 1] ?? '');
    maxKeys.push(maxKey);
    buckets.push({
      fileName: formatBucketFileName(i),
      content: JSON.stringify({ t: targets, m }),
    });
  }

  return {
    buckets,
    indexTs: buildSourceBacklinksIndexTs(maxKeys),
  };
}

/**
 * Computes the expected contents of all derived eager storytelling indexes
 * from the canonical data modules without writing to disk.
 */
export async function computeStorytellingIndexOutputs() {
  const [
    comparisonMod,
    landmarkMod,
    mapMod,
    localStoriesMod,
    storiesIndexMod,
    timelineSpatialMod,
    timelineMod,
    residentsMod,
    sourcesMod,
    sourceBacklinksShards,
  ] = await Promise.all([
    loadTsModule(COMPARISON_PAIRS_PATH),
    loadTsModule(LANDMARK_INDEX_PATH),
    loadTsModule(MAP_DATA_PATH),
    loadTsModule(LOCAL_STORIES_PATH),
    loadTsModule(LOCAL_STORIES_INDEX_PATH),
    loadTsModule(TIMELINE_SPATIAL_LAYERS_PATH),
    loadTsModule(TIMELINE_DATA_PATH),
    loadTsModule(RESIDENTS_DATA_PATH),
    loadTsModule(SOURCES_DATA_PATH),
    computeSourceBacklinksShards(),
  ]);

  const galleryByFile = loadHydratedGalleryMap();
  const mapPlatesIndex = buildScopedPlateIndexJson({
    files: collectMapPlateFiles(mapMod),
    galleryByFile,
  });
  const timelineSpatialPlatesIndex = buildScopedPlateIndexJson({
    files: collectTimelineSpatialPlateFiles(timelineSpatialMod),
    galleryByFile,
  });
  const storyPlatesIndex = buildScopedPlateIndexJson({
    files: collectStoryPlateFiles(localStoriesMod),
    galleryByFile,
    minify: true,
  });
  const comparisonPlatesIndex = buildScopedPlateIndexJson({
    files: collectComparisonPlateFiles(comparisonMod),
    galleryByFile,
    minify: true,
  });
  const storyResidentsIndex = buildStoryResidentsIndexContent(
    localStoriesMod.LOCAL_STORIES,
    residentsMod.RESIDENTS
  );
  const storyManifests = buildPerStoryManifestOutputs(
    localStoriesMod.LOCAL_STORIES,
    comparisonMod.COMPARISON_PAIRS,
    residentsMod.RESIDENTS,
    galleryByFile
  );
  const landmarkTimelineIndex = buildLandmarkTimelineIndexContent(timelineMod.TIMELINE);
  const sourceTierIndex = buildSourceTierIndexJson(sourcesMod.SOURCES);

  const comparisonPairsIndex = buildComparisonPairsIndexContent(comparisonMod.COMPARISON_PAIRS);

  const currentLocalStoriesIndex = fs.readFileSync(LOCAL_STORIES_INDEX_PATH, 'utf8');
  const localStoriesIndex = syncLocalStoriesIndexContent(
    currentLocalStoriesIndex,
    localStoriesMod.LOCAL_STORIES,
    landmarkMod.LANDMARK_INDEX
  );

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
    localStoriesIndex,
    mapPlatesIndex,
    timelineSpatialPlatesIndex,
    storyPlatesIndex,
    comparisonPlatesIndex,
    storyResidentsIndex,
    storyManifests,
    landmarkTimelineIndex,
    sourceTierIndex,
    sourceBacklinksShards,
  };
}

function readFileIfExists(filePath) {
  return fs.existsSync(filePath) ? fs.readFileSync(filePath, 'utf8') : null;
}

/**
 * Verifies that committed eager storytelling indexes match canonical data with zero drift.
 */
export async function checkStorytellingIndexParity() {
  const expected = await computeStorytellingIndexOutputs();
  const checks = [
    [
      COMPARISON_PAIRS_INDEX_PATH,
      expected.comparisonPairsIndex,
      'src/data/comparisonPairsIndex.ts',
    ],
    [WALKTHROUGHS_INDEX_PATH, expected.walkthroughsIndex, 'src/data/walkthroughsIndex.ts'],
    [LOCAL_STORIES_INDEX_PATH, expected.localStoriesIndex, 'src/data/localStoriesIndex.ts'],
    [MAP_PLATES_INDEX_PATH, expected.mapPlatesIndex, 'src/data/mapPlatesIndex.json'],
    [
      TIMELINE_SPATIAL_PLATES_INDEX_PATH,
      expected.timelineSpatialPlatesIndex,
      'src/data/timelineSpatialPlatesIndex.json',
    ],
    [STORY_PLATES_INDEX_PATH, expected.storyPlatesIndex, 'src/data/storyPlatesIndex.json'],
    [
      COMPARISON_PLATES_INDEX_PATH,
      expected.comparisonPlatesIndex,
      'src/data/comparisonPlatesIndex.json',
    ],
    [STORY_RESIDENTS_INDEX_PATH, expected.storyResidentsIndex, 'src/data/storyResidentsIndex.ts'],
    [
      LANDMARK_TIMELINE_INDEX_PATH,
      expected.landmarkTimelineIndex,
      'src/data/landmarkTimelineIndex.ts',
    ],
    [SOURCE_TIER_INDEX_PATH, expected.sourceTierIndex, 'src/data/sourceTierIndex.json'],
    [
      SOURCE_BACKLINKS_INDEX_TS_PATH,
      expected.sourceBacklinksShards.indexTs,
      'src/data/sourceBacklinks/index.ts',
    ],
    [
      STORY_MANIFEST_VERSION_PATH,
      expected.storyManifests.versionTs,
      'src/data/storyManifestVersion.ts',
    ],
  ];
  const expectedBucketNames = new Set(
    expected.sourceBacklinksShards.buckets.map((bucket) => bucket.fileName)
  );
  for (const bucket of expected.sourceBacklinksShards.buckets) {
    checks.push([
      path.join(SOURCE_BACKLINKS_DIR, bucket.fileName),
      bucket.content,
      `src/data/sourceBacklinks/${bucket.fileName}`,
    ]);
  }
  const expectedStoryManifestNames = new Set(
    expected.storyManifests.manifests.map((manifest) => manifest.fileName)
  );
  for (const manifest of expected.storyManifests.manifests) {
    checks.push([
      path.join(PUBLIC_STORIES_DIR, manifest.fileName),
      manifest.content,
      `public/data/stories/${manifest.fileName}`,
    ]);
  }

  const drifted = [];
  for (const [filePath, expectedContent, label] of checks) {
    if (readFileIfExists(filePath) !== expectedContent) {
      drifted.push(label);
    }
  }
  if (fs.existsSync(SOURCE_BACKLINKS_DIR)) {
    for (const fileName of fs.readdirSync(SOURCE_BACKLINKS_DIR)) {
      if (/^bucket-.*\.json$/.test(fileName) && !expectedBucketNames.has(fileName)) {
        drifted.push(`src/data/sourceBacklinks/${fileName} (orphaned shard)`);
      }
    }
  }
  if (fs.existsSync(PUBLIC_STORIES_DIR)) {
    for (const fileName of fs.readdirSync(PUBLIC_STORIES_DIR)) {
      if (fileName.endsWith('.json') && !expectedStoryManifestNames.has(fileName)) {
        drifted.push(`public/data/stories/${fileName} (orphaned story manifest)`);
      }
    }
  }
  return drifted;
}

function writeIfChanged(filePath, content) {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (readFileIfExists(filePath) !== content) {
    fs.writeFileSync(filePath, content, 'utf8');
    return true;
  }
  return false;
}

async function main() {
  const checkOnly = process.argv.includes('--check');
  const backlinksOnly = process.argv.includes('--backlinks');

  if (backlinksOnly) {
    const shards = await computeSourceBacklinksShards();
    let updated = 0;
    if (writeIfChanged(SOURCE_BACKLINKS_INDEX_TS_PATH, shards.indexTs)) updated += 1;
    for (const bucket of shards.buckets) {
      if (writeIfChanged(path.join(SOURCE_BACKLINKS_DIR, bucket.fileName), bucket.content)) {
        updated += 1;
      }
    }
    if (updated > 0) {
      console.log(`Generated sharded source backlinks (${updated} file(s) updated).`);
    }
    return;
  }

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
  const targets = [
    [COMPARISON_PAIRS_INDEX_PATH, expected.comparisonPairsIndex],
    [WALKTHROUGHS_INDEX_PATH, expected.walkthroughsIndex],
    [LOCAL_STORIES_INDEX_PATH, expected.localStoriesIndex],
    [MAP_PLATES_INDEX_PATH, expected.mapPlatesIndex],
    [TIMELINE_SPATIAL_PLATES_INDEX_PATH, expected.timelineSpatialPlatesIndex],
    [STORY_PLATES_INDEX_PATH, expected.storyPlatesIndex],
    [COMPARISON_PLATES_INDEX_PATH, expected.comparisonPlatesIndex],
    [STORY_RESIDENTS_INDEX_PATH, expected.storyResidentsIndex],
    [LANDMARK_TIMELINE_INDEX_PATH, expected.landmarkTimelineIndex],
    [SOURCE_TIER_INDEX_PATH, expected.sourceTierIndex],
    [SOURCE_BACKLINKS_INDEX_TS_PATH, expected.sourceBacklinksShards.indexTs],
    [STORY_MANIFEST_VERSION_PATH, expected.storyManifests.versionTs],
    ...expected.sourceBacklinksShards.buckets.map((bucket) => [
      path.join(SOURCE_BACKLINKS_DIR, bucket.fileName),
      bucket.content,
    ]),
    ...expected.storyManifests.manifests.map((manifest) => [
      path.join(PUBLIC_STORIES_DIR, manifest.fileName),
      manifest.content,
    ]),
  ];
  for (const [filePath, content] of targets) {
    if (writeIfChanged(filePath, content)) {
      updated += 1;
    }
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
