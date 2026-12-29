import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { compactImageVariant, hydrateImageVariantsMap } from './lib/image-variant-hydration.mjs';
import { loadTsModule, loadTsModules } from './lib/ts-module-loader.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');

const COMPARISON_PAIRS_PATH = path.join(ROOT, 'src', 'data', 'comparisonPairs.ts');
const COMPARISON_PAIRS_INDEX_PATH = path.join(ROOT, 'src', 'data', 'comparisonPairsIndex.ts');
const COMPARISON_FILE_MATCH_INDEX_PATH = path.join(
  ROOT,
  'src',
  'data',
  'comparisonFileMatchIndex.ts'
);
const EVIDENCE_LINK_FILES_PATH = path.join(ROOT, 'src', 'data', 'evidenceLinkFiles.ts');
const REPOSITORY_FAMILIES_PATH = path.join(ROOT, 'src', 'utils', 'repositoryFamilies.ts');
const LANDMARK_INDEX_PATH = path.join(ROOT, 'src', 'data', 'landmarkIndex.ts');
const MAP_DATA_PATH = path.join(ROOT, 'src', 'data', 'mapData.ts');
const LOCAL_STORIES_PATH = path.join(ROOT, 'src', 'data', 'localStories.ts');
const LOCAL_STORIES_INDEX_PATH = path.join(ROOT, 'src', 'data', 'localStoriesIndex.ts');
const STORY_NARRATIVE_POLISH_PATH = path.join(ROOT, 'src', 'data', 'storyNarrativePolish.ts');
const WALKTHROUGHS_INDEX_PATH = path.join(ROOT, 'src', 'data', 'walkthroughsIndex.ts');
const TIMELINE_SPATIAL_LAYERS_PATH = path.join(ROOT, 'src', 'data', 'timelineSpatialLayers.ts');
const TIMELINE_DATA_PATH = path.join(ROOT, 'src', 'data', 'timelineData.ts');
const DERIVE_HISTORY_PATH = path.join(ROOT, 'src', 'data', 'deriveHistory.ts');
const SOURCES_DATA_PATH = path.join(ROOT, 'src', 'data', 'sources.ts');
const ARCHIVE_SEARCH_BUILDER_PATH = path.join(ROOT, 'src', 'utils', 'archiveSearchBuilder.ts');
const IMAGE_MANIFEST_PATH = path.join(ROOT, 'src', 'data', 'imageManifest.json');
const IMAGE_VARIANTS_PATH = path.join(ROOT, 'src', 'data', 'imageVariants.json');
const MAP_PLATES_INDEX_PATH = path.join(ROOT, 'src', 'data', 'mapPlatesIndex.json');
const TIMELINE_SPATIAL_PLATES_INDEX_PATH = path.join(
  ROOT,
  'src',
  'data',
  'timelineSpatialPlatesIndex.json'
);
const TIMELINE_PLATES_INDEX_PATH = path.join(ROOT, 'src', 'data', 'timelinePlatesIndex.json');
const SOURCES_SUMMARY_INDEX_PATH = path.join(ROOT, 'src', 'data', 'sourcesSummaryIndex.json');
const STORY_PLATES_INDEX_PATH = path.join(ROOT, 'src', 'data', 'storyPlatesIndex.json');
const COMPARISON_PLATES_INDEX_PATH = path.join(ROOT, 'src', 'data', 'comparisonPlatesIndex.json');
const LANDMARK_TIMELINE_INDEX_PATH = path.join(ROOT, 'src', 'data', 'landmarkTimelineIndex.ts');
const SOURCE_TIER_INDEX_PATH = path.join(ROOT, 'src', 'data', 'sourceTierIndex.json');
const RESIDENTS_SLICE_PATH = path.join(ROOT, 'src', 'data', 'residentsSlice.json');
const BAY_NUMBERING_BRIDGE_PATH = path.join(ROOT, 'src', 'data', 'bayNumberingBridge.json');
const CHECKLIST_SLICE_PATH = path.join(ROOT, 'src', 'data', 'checklistSlice.json');
const ARCHIVE_SLOT_SOURCE_MAP_PATH = path.join(ROOT, 'src', 'data', 'archiveSlotSourceMap.json');
const ARCHIVE_SEARCH_CORE_INDEX_PATH = path.join(
  ROOT,
  'src',
  'data',
  'archiveSearchCoreIndex.json'
);
const ARCHIVE_SEARCH_RESEARCH_INDEX_PATH = path.join(
  ROOT,
  'src',
  'data',
  'archiveSearchResearchIndex.json'
);
const TIMELINE_PLATES_SHARDS_DIR = path.join(ROOT, 'src', 'data', 'timelinePlatesShards');
const COMPARISON_PLATES_SHARDS_DIR = path.join(ROOT, 'src', 'data', 'comparisonPlatesShards');
const MAP_PLATES_SHARDS_DIR = path.join(ROOT, 'src', 'data', 'mapPlatesShards');
const SOURCE_BACKLINKS_UTIL_PATH = path.join(ROOT, 'src', 'utils', 'sourceBacklinks.ts');
const SOURCE_BACKLINKS_DIR = path.join(ROOT, 'src', 'data', 'sourceBacklinks');
const SOURCE_BACKLINKS_INDEX_TS_PATH = path.join(SOURCE_BACKLINKS_DIR, 'index.ts');
const PUBLIC_STORIES_DIR = path.join(ROOT, 'public', 'data', 'stories');
const STORY_MANIFEST_VERSION_PATH = path.join(ROOT, 'src', 'data', 'storyManifestVersion.ts');
export const BACKLINK_BUCKET_COUNT = 32;
export const BACKLINK_SHARD_FILE_RE = /^(?:b\d+|bucket-.*)\.json$/;
export const PLATE_BUCKET_COUNT = 16;
const PLATE_SHARD_FILE_RE = /^(?:b\d+|era-.*|core)\.json$/;
const TIMELINE_CHAPTER_COVER_FILES = [
  'commons_1962_bucknall_northwood_station.jpg',
  'commons_2018_ivy_house_lift_bridge_no11_5748194.jpg',
  'commons_2014_leek_road_a5009_abbey_hulton_4074856.jpg',
  'pasttrack_1942_bomb_damage_heath_house_lane.png',
  'commons_1979_stoniers_bus_ivy_house_bridge_7449824.jpg',
  'commons_2011_cromer_road_bridge_northwood_2483507.jpg',
  'commons_2017_hulton_abbey_5487625.jpg',
  'commons_2020_st_mary_church_bucknall_6493201.jpg',
  'commons_2009_river_trent_bucknall_park_1501636.jpg',
];

/**
 * Legacy guided-tour stop landmarks that must remain in WALKTHROUGH_LANDMARK_META.
 */
const EXTRA_WALKTHROUGH_LANDMARK_IDS = ['heath-house-1942-bomb'];

/**
 * Re-exported from `scripts/lib/ts-module-loader.mjs` for backward compatibility.
 */
export { loadTsModule };

function quoteStr(value) {
  const s = String(value);
  if (s.includes("'") && !s.includes('"')) {
    return `"${s.replace(/\\/g, '\\\\')}"`;
  }
  return `'${s.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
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
  if (wrappedValueLine.length <= maxLineWidth || key.length >= 6) {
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

function matchComparisonPairsForStory(story, comparisonPairs) {
  const matched = [];
  const seen = new Set();
  for (const pair of comparisonPairs) {
    if (!pair?.id || seen.has(pair.id)) continue;
    if (
      (story.landmarkId && pair.landmarkId === story.landmarkId) ||
      (pair.storyId && pair.storyId === story.id) ||
      (Array.isArray(pair.storyIds) && pair.storyIds.includes(story.id))
    ) {
      seen.add(pair.id);
      matched.push(pair);
    }
  }
  return matched;
}

function buildComparisonPairsIndexContent(comparisonPairs, localStories) {
  const byLandmark = new Map();
  for (const pair of comparisonPairs) {
    if (!pair.landmarkId) continue;
    const list = byLandmark.get(pair.landmarkId) ?? [];
    list.push(pair.id);
    byLandmark.set(pair.landmarkId, list);
  }

  const byStory = new Map();
  for (const story of localStories ?? []) {
    const matchedIds = matchComparisonPairsForStory(story, comparisonPairs).map((p) => p.id);
    if (matchedIds.length > 0) {
      byStory.set(story.id, matchedIds);
    }
  }

  const singleLines = [];
  const multiLines = [];
  for (const [landmarkId, pairIds] of byLandmark.entries()) {
    singleLines.push(`  ${quoteStr(landmarkId)}: ${quoteStr(pairIds[0])},`);
    multiLines.push(formatStringArrayEntry('  ', landmarkId, pairIds));
  }

  const storyMultiLines = [];
  for (const [storyId, pairIds] of byStory.entries()) {
    storyMultiLines.push(formatStringArrayEntry('  ', storyId, pairIds));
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
export const COMPARISON_PAIRS_COUNT = ${pairCount};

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
 * Story-keyed eager index mapping Local Story IDs to ALL matching Then & Now
 * comparison pair IDs matched by either exact \`landmarkId\` or explicit
 * \`storyId\` in canonical \`COMPARISON_PAIRS\` order.
 */
const COMPARISON_PAIR_IDS_BY_STORY: Readonly<Record<string, readonly string[]>> = {
${storyMultiLines.join('\n')}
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

/**
 * Returns all matching comparison pair IDs for a given Local Story ID
 * (matched by exact landmarkId and/or explicit ComparisonPair.storyId).
 */
export function findComparisonIdsForStory(storyId: string, landmarkId?: string): readonly string[] {
  if (Object.hasOwn(COMPARISON_PAIR_IDS_BY_STORY, storyId)) {
    return COMPARISON_PAIR_IDS_BY_STORY[storyId];
  }
  return landmarkId ? findComparisonIdsForLandmark(landmarkId) : [];
}
`;
}

function buildComparisonFileMatchIndexContent(comparisonPairs) {
  const pairMetaLines = comparisonPairs.map(
    (pair) =>
      `  ${quoteStr(pair.id)}: [${quoteStr(pair.title)}, ${pair.landmarkId ? quoteStr(pair.landmarkId) : 'undefined'}],`
  );

  // Build file -> [pairId, role ('b'|'a'), beforeIndex, afterIndex] matching comparisonPairs.ts
  const fileMatchMap = new Map();
  for (const pair of comparisonPairs) {
    if (pair.beforeFile && !fileMatchMap.has(pair.beforeFile)) {
      const beforeList = pair.alternates?.before?.length
        ? pair.alternates.before
        : [pair.beforeFile];
      const idx = Math.max(beforeList.indexOf(pair.beforeFile), 0);
      fileMatchMap.set(pair.beforeFile, [pair.id, 'b', idx, 0]);
    }
    if (pair.afterFile && !fileMatchMap.has(pair.afterFile)) {
      const afterList = pair.alternates?.after?.length ? pair.alternates.after : [pair.afterFile];
      const idx = Math.max(afterList.indexOf(pair.afterFile), 0);
      fileMatchMap.set(pair.afterFile, [pair.id, 'a', 0, idx]);
    }
  }
  for (const pair of comparisonPairs) {
    const altBefore = pair.alternates?.before ?? [];
    for (let i = 0; i < altBefore.length; i += 1) {
      if (!fileMatchMap.has(altBefore[i])) {
        fileMatchMap.set(altBefore[i], [pair.id, 'b', i, 0]);
      }
    }
    const altAfter = pair.alternates?.after ?? [];
    for (let i = 0; i < altAfter.length; i += 1) {
      if (!fileMatchMap.has(altAfter[i])) {
        fileMatchMap.set(altAfter[i], [pair.id, 'a', 0, i]);
      }
    }
  }
  const fileMatchLines = [...fileMatchMap.entries()].map(
    ([file, [pairId, role, beforeIndex, afterIndex]]) =>
      `  ${quoteStr(file)}: [${quoteStr(pairId)}, ${quoteStr(role)}, ${beforeIndex}, ${afterIndex}],`
  );

  return `import { getComparisonPairLabel } from './comparisonPairsIndex';

/**
 * Lightbox-only file-to-comparison lookup table.
 *
 * Generated by \`npm run sync:storytelling-indexes\` from \`src/data/comparisonPairs.ts\`
 * and intentionally split out of \`src/data/comparisonPairsIndex.ts\` so landing-page
 * bundles (\`ExploreBelowFold\`) do not download the 40 kB filename map.
 */
export interface ComparisonFileMetaMatch {
  pairId: string;
  role: 'before' | 'after';
  title: string;
  landmarkId?: string;
  beforeIndex: number;
  afterIndex: number;
}

const COMPARISON_PAIR_META_BY_ID: Readonly<Record<string, readonly [string, string | undefined]>> = {
${pairMetaLines.join('\n')}
};

export const COMPARISON_FILE_MATCH_BY_FILE: Readonly<
  Record<string, readonly [string, 'b' | 'a', number, number]>
> = {
${fileMatchLines.join('\n')}
};

/**
 * Resolves compact Then & Now comparison metadata for a gallery filename without
 * statically importing \`src/data/comparisonPairs.ts\`.
 */
export function findComparisonMetaForFile(file: string): ComparisonFileMetaMatch | undefined {
  if (!Object.hasOwn(COMPARISON_FILE_MATCH_BY_FILE, file)) return undefined;
  const [pairId, roleCode, beforeIndex, afterIndex] = COMPARISON_FILE_MATCH_BY_FILE[file];
  const pairMeta = COMPARISON_PAIR_META_BY_ID[pairId];
  return {
    pairId,
    role: roleCode === 'b' ? 'before' : 'after',
    title: pairMeta?.[0] ?? getComparisonPairLabel(pairId),
    landmarkId: pairMeta?.[1],
    beforeIndex,
    afterIndex,
  };
}
`;
}

export function buildWalkthroughLandmarkMetaBlock(landmarkIndex, guidedTours, localStorySummaries) {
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

export function syncLocalStoriesIndexContent(
  currentSource,
  localStories,
  landmarkIndex,
  getInlinePhotosForStory = () => []
) {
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
    const inlineFiles = new Set(
      (getInlinePhotosForStory(story.id) ?? [])
        .map((cue) => cue?.file)
        .filter((file) => Boolean(file) && file !== story.heroImageFile)
    );
    const nextPlateCount = 1 + inlineFiles.size;
    const routeTier = story.routeTier === 'extension' ? 'extension' : 'core';
    const themeIds = Array.isArray(story.themeIds) ? story.themeIds : [];
    const themeIdsLiteral = `[${themeIds.map((id) => quoteStr(id)).join(', ')}]`;
    const timelineEras = Array.isArray(story.timelineEras) ? story.timelineEras : [];
    const timelineErasLiteral = `[${timelineEras.map((era) => quoteStr(era)).join(', ')}]`;
    return [
      '  {',
      `    id: ${quoteStr(story.id)},`,
      formatStringProperty('    ', 'title', story.title),
      formatStringProperty('    ', 'hook', story.hook),
      `    adventureId: ${quoteStr(story.adventureId)},`,
      `    routeTier: ${quoteStr(routeTier)},`,
      `    themeIds: ${themeIdsLiteral},`,
      `    timelineEras: ${timelineErasLiteral},`,
      `    era: ${quoteStr(story.era)},`,
      `    landmarkId: ${quoteStr(story.landmarkId)},`,
      `    heroImageFile: ${quoteStr(story.heroImageFile)},`,
      formatStringProperty('    ', 'spotToday', story.spotToday ?? ''),
      ...(story.preferredHistoricLayerId
        ? [`    preferredHistoricLayerId: ${quoteStr(story.preferredHistoricLayerId)},`]
        : []),
      ...(typeof story.focalMapYear === 'number'
        ? [`    focalMapYear: ${story.focalMapYear},`]
        : []),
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

function collectTimelinePlateFiles(timelineSpatialMod, evidenceLinkFilesMod) {
  const files = new Set(collectTimelineSpatialPlateFiles(timelineSpatialMod));
  for (const file of TIMELINE_CHAPTER_COVER_FILES) {
    if (file) files.add(file);
  }
  for (const list of Object.values(evidenceLinkFilesMod.TIMELINE_EVIDENCE ?? {})) {
    for (const file of list ?? []) {
      if (file) files.add(file);
    }
  }
  return [...files].sort((a, b) => a.localeCompare(b));
}

function buildSourcesSummaryIndexJson(sourcesMap, buildRepositoryFamilyCatalog) {
  const allSources = Object.values(sourcesMap);
  let primary = 0;
  let official = 0;
  let secondary = 0;
  for (const src of allSources) {
    if (src.sourceTier === 'primary') primary += 1;
    else if (src.sourceTier === 'official') official += 1;
    else secondary += 1;
  }
  const catalog = buildRepositoryFamilyCatalog(allSources);
  return JSON.stringify({
    totalCount: allSources.length,
    tierCounts: {
      all: allSources.length,
      primary,
      official,
      secondary,
    },
    repositoryCatalog: {
      options: catalog.options,
      singletonFamilies: [...catalog.singletonFamilies],
      directFamilies: [...catalog.directFamilies],
    },
    firstPage: allSources.slice(0, 25),
  });
}

function collectStoryPlateFiles(localStoriesMod, storyNarrativePolishMod) {
  const files = new Set();
  const getInlinePhotosForStory = storyNarrativePolishMod?.getInlinePhotosForStory ?? (() => []);
  for (const story of localStoriesMod.LOCAL_STORIES ?? []) {
    if (story?.heroImageFile) files.add(story.heroImageFile);
    for (const cue of getInlinePhotosForStory(story.id) ?? []) {
      if (cue?.file) files.add(cue.file);
    }
    for (const film of story?.matchedFilms ?? []) {
      if (film?.kind === 'archive' && film.stillImageFile) {
        files.add(film.stillImageFile);
      }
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

/**
 * Deterministic domain signals grounded strictly in the verified biographies
 * in src/data/residentsData.ts (trade, place, civic role, and era).
 */
function buildResidentProfileSignals(resident) {
  const bioText =
    `${resident.name} ${resident.oldNo} ${resident.dates} ${resident.tradeOrRole} ${resident.biography}`.toLowerCase();
  const weightedTerms = [];

  if (bioText.includes('ceramic society')) {
    weightedTerms.push(
      ['pottery', 6],
      ['potbank', 6],
      ['ceramic', 6],
      ['earthenware', 5],
      ['kiln', 5],
      ['flint mill', 5],
      ['mill', 4],
      ['clay', 4],
      ['bottle oven', 5],
      ['foundry', 4],
      ['iron', 3],
      ['hanley', 2],
      ['eastwood', 4],
      ['botteslow', 4]
    );
  }
  if (bioText.includes("potter's manager") || bioText.includes('grocer')) {
    weightedTerms.push(
      ['pottery', 5],
      ['potbank', 5],
      ['grocer', 6],
      ['pub', 5],
      ['inn', 5],
      ['public house', 5],
      ['shop', 4],
      ['abbey hulton', 5],
      ['leek road', 4],
      ['eastwood', 4],
      ['botteslow', 4],
      ['milton', 3],
      ['wharf', 3],
      ['bridgewater', 4]
    );
  }
  if (bioText.includes('wwi fallen') || bioText.includes('regiment') || bioText.includes('cwgc')) {
    weightedTerms.push(
      ['war', 7],
      ['wwi', 7],
      ['wartime', 7],
      ['bomb', 7],
      ['memorial', 7],
      ['gas depot', 6],
      ['carmountside', 5],
      ['1914', 5],
      ['1918', 5],
      ['1942', 4],
      ['abbey road', 4],
      ['bucknall', 2],
      ['disaster', 4],
      ['colliery', 3]
    );
  }
  if (
    bioText.includes('lord mayor') ||
    bioText.includes('smoke abatement') ||
    bioText.includes('trade union')
  ) {
    weightedTerms.push(
      ['clean-air', 7],
      ['clean air', 7],
      ['smoke', 7],
      ['sanitary', 7],
      ['unrest', 6],
      ['hospital', 6],
      ['infirmary', 6],
      ['ash hall', 5],
      ['health', 6],
      ['school', 5],
      ['methodist', 5],
      ['church', 5],
      ['chapel', 5],
      ['park', 4],
      ['miner', 5],
      ['colliery', 4],
      ['deep pit', 4],
      ['sneyd', 4],
      ['mossfield', 4],
      ['bucknall', 3],
      ['bagnall', 3],
      ['civic', 5],
      ['brass band', 4],
      ['finney', 4]
    );
  }
  if (bioText.includes('abbey rd') || bioText.includes('abbey road')) {
    if (!bioText.includes('wwi fallen')) {
      weightedTerms.push(
        ['abbey road', 6],
        ['turnpike', 6],
        ['leek road', 5],
        ['bus', 5],
        ['railway', 5],
        ['steam train', 5],
        ['station', 5],
        ['loop line', 5],
        ['northwood', 4],
        ['canal', 4],
        ['narrowboat', 4],
        ['aqueduct', 4],
        ['abbey', 4],
        ['river trent', 4],
        ['joiners square', 4],
        ['heritage', 3]
      );
    }
  }
  if (bioText.includes('bullets competition') || bioText.includes('john bull')) {
    if (!bioText.includes('abbey rd')) {
      weightedTerms.push(
        ['finney', 6],
        ['brass band', 6],
        ['gardens', 5],
        ['park', 5],
        ['hanley park', 5],
        ['canal', 4],
        ['winding hole', 4],
        ['milemarker', 4],
        ['river trent', 4],
        ['manor', 4],
        ['medieval', 4],
        ['trent terrace', 4],
        ['hanley', 3],
        ['1913', 5],
        ['village', 3]
      );
    }
  }

  const themeBonuses = new Map();
  if (bioText.includes('ceramic society')) {
    themeBonuses.set('pottery', 5);
    themeBonuses.set('industry', 2);
  }
  if (bioText.includes("potter's manager") || bioText.includes('grocer')) {
    themeBonuses.set('pottery', 4);
    themeBonuses.set('corridor', 2);
  }
  if (bioText.includes('wwi fallen')) {
    themeBonuses.set('corridor', 3);
  }
  if (bioText.includes('lord mayor')) {
    themeBonuses.set('village', 3);
    themeBonuses.set('industry', 2);
  }
  if (bioText.includes('abbey rd') && !bioText.includes('wwi fallen')) {
    themeBonuses.set('corridor', 3);
    themeBonuses.set('canal', 3);
  }
  if (bioText.includes('bullets competition')) {
    themeBonuses.set('canal', 2);
    themeBonuses.set('village', 2);
  }

  return { weightedTerms, themeBonuses };
}

const RESIDENT_STOPWORDS = new Set([
  'about',
  'after',
  'along',
  'before',
  'between',
  'built',
  'century',
  'early',
  'first',
  'from',
  'have',
  'into',
  'local',
  'modern',
  'north',
  'other',
  'over',
  'part',
  'road',
  'since',
  'some',
  'south',
  'still',
  'stoke',
  'street',
  'that',
  'their',
  'there',
  'these',
  'this',
  'through',
  'today',
  'trent',
  'under',
  'until',
  'where',
  'which',
  'while',
  'with',
  'years',
]);

function extractSignificantTokens(text) {
  const tokens = new Set();
  const matches = String(text ?? '')
    .toLowerCase()
    .match(/[a-z]{4,}/g);
  if (!matches) return tokens;
  for (const token of matches) {
    if (!RESIDENT_STOPWORDS.has(token)) {
      tokens.add(token);
    }
  }
  return tokens;
}

function extractYearRange(text) {
  const matches = String(text ?? '').match(/\b(1[0-9]{3}|20[0-9]{2})\b/g);
  if (!matches || matches.length === 0) return null;
  const years = matches.map((y) => Number.parseInt(y, 10));
  return { min: Math.min(...years), max: Math.max(...years) };
}

function scoreResidentForStory(story, resident, residentIndex) {
  const titleHook =
    `${story.title ?? ''} ${story.hook ?? ''} ${story.era ?? ''} ${story.galleryQuery ?? ''}`.toLowerCase();
  const bodyText = [
    ...(Array.isArray(story.paragraphs) ? story.paragraphs : []),
    story.spotToday ?? '',
    story.didYouKnow ?? '',
  ]
    .join(' ')
    .toLowerCase();
  const { weightedTerms, themeBonuses } = buildResidentProfileSignals(resident);

  let score = 0;

  // 1. Shared archival sourceIds between story and resident
  const storySources = new Set(Array.isArray(story.sourceIds) ? story.sourceIds : []);
  for (const srcId of Array.isArray(resident.sourceIds) ? resident.sourceIds : []) {
    if (storySources.has(srcId)) {
      score += 8;
    }
  }

  // 2. Domain profile terms grounded in resident biography
  for (const [term, weight] of weightedTerms) {
    if (titleHook.includes(term)) {
      score += weight * 2;
    } else if (bodyText.includes(term)) {
      score += weight;
    }
  }

  // 3. Direct token overlap between story metadata/body and resident biography
  const residentTokens = extractSignificantTokens(
    `${resident.name ?? ''} ${resident.tradeOrRole ?? ''} ${resident.biography ?? ''} ${resident.highlight ?? ''}`
  );
  const storyMetaTokens = extractSignificantTokens(titleHook);
  const storyBodyTokens = extractSignificantTokens(bodyText);
  let directOverlap = 0;
  for (const token of residentTokens) {
    if (storyMetaTokens.has(token)) {
      directOverlap += 2;
    } else if (storyBodyTokens.has(token)) {
      directOverlap += 1;
    }
  }
  score += Math.min(directOverlap, 12);

  // 4. Overlapping historical date ranges
  const storyRange = extractYearRange(
    `${story.era ?? ''} ${story.title ?? ''} ${story.hook ?? ''}`
  );
  const residentRange = extractYearRange(`${resident.dates ?? ''} ${resident.biography ?? ''}`);
  if (
    storyRange &&
    residentRange &&
    storyRange.min <= residentRange.max &&
    residentRange.min <= storyRange.max
  ) {
    score += 4;
  }

  // 5. Theme bonuses
  for (const themeId of story.themeIds ?? []) {
    score += themeBonuses.get(themeId) ?? 0;
  }

  // Deterministic tie-breaker based on a stable hash of story.id so stories
  // without direct overlaps distribute across verified residents cleanly
  let hash = 2166136261;
  for (const ch of String(story.id ?? '')) {
    hash ^= ch.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  const tieBreaker = (((hash >>> 0) + residentIndex * 7) % 97) * 0.001;
  return score + tieBreaker;
}

export function buildStoryResidentsMap(localStories, residents) {
  const mapObj = {};
  for (const story of localStories) {
    const ranked = residents
      .map((resident, idx) => ({
        resident,
        score: scoreResidentForStory(story, resident, idx),
        idx,
      }))
      .sort((a, b) => b.score - a.score || a.idx - b.idx);
    mapObj[story.id] = ranked.slice(0, 2).map((entry) => entry.resident);
  }
  return mapObj;
}

const PRIVATE_HOUSE_STORY_ID = '962-leek-road-trent-terrace';

export function sanitizePublicStoryPlateText(value) {
  if (
    typeof value !== 'string' ||
    !/(?:\b(?:Trent Terrace|962 Leek Road)\b|#\/*private\/962\b|[?&]view=private-962\b|\bview=private-962\b)/i.test(
      value
    )
  ) {
    return value;
  }
  return value
    .replace(/\bLeek Road\s*\/\s*Trent Terrace\s+corridor\b/gi, 'Leek Road corridor')
    .replace(/\bLeek Road\s*\/\s*Trent Terrace\s+area\b/gi, 'Leek Road area')
    .replace(/\bjust south of the Trent Terrace corridor\b/gi, 'along the Leek Road corridor')
    .replace(/\bimmediately north of Trent Terrace\b/gi, 'along Leek Road in Bucknall')
    .replace(/\bimmediately east of Trent Terrace\b/gi, 'in Bucknall')
    .replace(/\beast of Trent Terrace\b/gi, 'in Bucknall')
    .replace(/\bbehind Trent Terrace\b/gi, 'in Bucknall')
    .replace(
      /\bbefore Trent Terrace was constructed\b/gi,
      'before the Edwardian Leek Road terrace was constructed'
    )
    .replace(
      /\bshowing Trent Terrace rear roofline\b/gi,
      'showing the Leek Road terrace rear roofline'
    )
    .replace(
      /\bcontinuous pitched roofline of Trent Terrace\b/gi,
      'continuous pitched roofline of the Leek Road terrace'
    )
    .replace(/\bTrent Terrace\b/gi, 'the Leek Road terrace')
    .replace(/\b962 Leek Road\b/gi, 'Leek Road in Bucknall')
    .replace(/(?:#\/*private\/962(?:\/[A-Za-z0-9_-]*)?|[?&]?view=private-962\b)/gi, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function buildPerStoryManifestOutputs(
  localStories,
  comparisonPairs,
  galleryByFile,
  getInlinePhotosForStory = () => []
) {
  const manifests = [];
  const hasher = crypto.createHash('sha256');
  const sortedStories = [...localStories].sort((a, b) => a.id.localeCompare(b.id));

  for (const story of sortedStories) {
    const isPrivateStory = story.id === PRIVATE_HOUSE_STORY_ID;
    const matchedPairs = matchComparisonPairsForStory(story, comparisonPairs);
    const plateFiles = new Set();
    if (story.heroImageFile) plateFiles.add(story.heroImageFile);
    for (const cue of getInlinePhotosForStory(story.id) ?? []) {
      if (cue?.file) plateFiles.add(cue.file);
    }
    for (const film of story.matchedFilms ?? []) {
      if (film?.kind === 'archive' && film.stillImageFile) {
        plateFiles.add(film.stillImageFile);
      }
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
        const sanitized = isPrivateStory
          ? rest
          : {
              ...rest,
              caption: sanitizePublicStoryPlateText(rest.caption),
              alt: sanitizePublicStoryPlateText(rest.alt),
            };
        return {
          ...sanitized,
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
        galleryQuery: story.galleryQuery,
        ...(story.tone ? { tone: story.tone } : {}),
        paragraphs: story.paragraphs,
        spotToday: story.spotToday,
        didYouKnow: story.didYouKnow,
        ...(story.openQuestions?.length ? { openQuestions: story.openQuestions } : {}),
        ...(story.matchedFilms?.length ? { matchedFilms: story.matchedFilms } : {}),
        ...(story.preferredHistoricLayerId
          ? { preferredHistoricLayerId: story.preferredHistoricLayerId }
          : {}),
        ...(typeof story.focalMapYear === 'number' ? { focalMapYear: story.focalMapYear } : {}),
        sourceIds: story.sourceIds,
      },
      plates,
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
    list.push({ id: ev.id, year: ev.year, title: ev.title });
    byLandmark.set(ev.landmarkId, list);
  }
  const obj = Object.fromEntries(byLandmark.entries());
  return `/**
 * Compact lookup mapping Historic Map landmark IDs to linked Timeline event IDs, years, and titles.
 *
 * Generated by \`npm run sync:storytelling-indexes\` from \`src/data/timelineData.ts\`
 * so HistoricMapRightRail and ImageComparisonViewer do not statically import the full timeline dataset.
 */
export const TIMELINE_EVENTS_BY_LANDMARK_ID: Readonly<
  Record<string, readonly { id: string; year: string; title: string }[]>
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
function slugifyTimelineEra(era) {
  return String(era)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function buildPlateShards({ files, galleryByFile, bucketCount, exportPrefix }) {
  const sorted = [...files].sort((a, b) => a.localeCompare(b));
  const perBucket = Math.max(1, Math.ceil(sorted.length / bucketCount));
  const buckets = [];
  const maxKeys = [];

  for (let i = 0; i < bucketCount; i += 1) {
    const slice = sorted.slice(i * perBucket, (i + 1) * perBucket);
    const maxKey = slice.length > 0 ? slice[slice.length - 1] : (maxKeys[i - 1] ?? '');
    maxKeys.push(maxKey);
    buckets.push({
      fileName: formatBucketFileName(i),
      content: buildScopedPlateIndexJson({ files: slice, galleryByFile, minify: true }),
    });
  }

  const loaderLines = buckets.map(
    (b, idx) =>
      `  ${idx}: () => import('./${b.fileName}').then((m) => m.default as CompactPlateRecord[]),`
  );

  const indexTs = `/**
 * Auto-generated by \`npm run sync:storytelling-indexes\`.
 * Sharded plate lookup buckets (${bucketCount} sorted-key-range chunks).
 */
import { hydrateImageVariant, type RawImageVariantEntry } from '../../utils/imageVariantHydration';
import type { GalleryItem } from '../types';

type CompactPlateRecord = Omit<GalleryItem, 'variant'> & { v?: RawImageVariantEntry };

const MAX_KEYS: readonly string[] = ${JSON.stringify(maxKeys)};

const BUCKET_LOADERS: Readonly<Record<number, () => Promise<CompactPlateRecord[]>>> = {
${loaderLines.join('\n')}
};

const loadedBuckets = new Map<number, ReadonlyMap<string, GalleryItem>>();
const inflightBuckets = new Map<number, Promise<ReadonlyMap<string, GalleryItem>>>();

function bucketIndexForFile(file: string): number {
  let lo = 0;
  let hi = MAX_KEYS.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (file.localeCompare(MAX_KEYS[mid]) <= 0) {
      hi = mid;
    } else {
      lo = mid + 1;
    }
  }
  return lo;
}

function hydrateBucket(records: readonly CompactPlateRecord[]): ReadonlyMap<string, GalleryItem> {
  const map = new Map<string, GalleryItem>();
  for (const { v, ...item } of records) {
    map.set(item.file, { ...item, variant: hydrateImageVariant(item.file, v) });
  }
  return map;
}

async function loadBucket(idx: number): Promise<ReadonlyMap<string, GalleryItem>> {
  const cached = loadedBuckets.get(idx);
  if (cached) return cached;
  let pending = inflightBuckets.get(idx);
  if (!pending) {
    const loader = BUCKET_LOADERS[idx];
    if (!loader) return new Map();
    pending = loader().then((records) => {
      const hydrated = hydrateBucket(records);
      loadedBuckets.set(idx, hydrated);
      inflightBuckets.delete(idx);
      return hydrated;
    });
    inflightBuckets.set(idx, pending);
  }
  return pending;
}

export function getCached${exportPrefix}Plate(file: string): GalleryItem | undefined {
  return loadedBuckets.get(bucketIndexForFile(file))?.get(file);
}

export async function load${exportPrefix}PlatesByFiles(
  files: readonly string[]
): Promise<ReadonlyMap<string, GalleryItem>> {
  const bucketIds = new Set<number>();
  for (const file of files) {
    if (file) bucketIds.add(bucketIndexForFile(file));
  }
  await Promise.all([...bucketIds].map((id) => loadBucket(id)));
  const result = new Map<string, GalleryItem>();
  for (const file of files) {
    const item = getCached${exportPrefix}Plate(file);
    if (item) result.set(file, item);
  }
  return result;
}
`;

  return { buckets, indexTs };
}

function buildTimelinePlatesShards(timelineSpatialMod, galleryByFile) {
  const layers = timelineSpatialMod.TIMELINE_SPATIAL_LAYERS ?? {};
  const coreFiles = new Set(TIMELINE_CHAPTER_COVER_FILES);
  const allLayer = layers.All;
  if (allLayer) {
    if (allLayer.mapFile) coreFiles.add(allLayer.mapFile);
    for (const f of allLayer.alternateMapFiles ?? []) coreFiles.add(f);
    for (const f of allLayer.eraPlateFiles ?? []) coreFiles.add(f);
    for (const f of Object.keys(allLayer.pinsByMapFile ?? {})) coreFiles.add(f);
    for (const f of Object.keys(allLayer.mapHandoffByFile ?? {})) coreFiles.add(f);
  }
  // Include each era's primary mapFile in core so chapter cards & era headers always resolve immediately
  for (const layer of Object.values(layers)) {
    if (layer?.mapFile) coreFiles.add(layer.mapFile);
  }

  const missingCore = [...coreFiles].filter((f) => !galleryByFile.has(f));
  if (missingCore.length > 0) {
    throw new Error(
      `buildTimelinePlatesShards: referenced timeline plate(s) missing from imageManifest.json: ${missingCore.join(', ')}`
    );
  }
  const coreSorted = [...coreFiles].sort((a, b) => a.localeCompare(b));
  const buckets = [
    {
      fileName: 'core.json',
      content: buildScopedPlateIndexJson({ files: coreSorted, galleryByFile, minify: true }),
    },
  ];

  const eraEntries = [];
  for (const [era, layer] of Object.entries(layers)) {
    if (era === 'All') continue;
    const eraFiles = new Set();
    if (layer?.mapFile) eraFiles.add(layer.mapFile);
    for (const f of layer?.alternateMapFiles ?? []) eraFiles.add(f);
    for (const f of layer?.eraPlateFiles ?? []) eraFiles.add(f);
    for (const f of Object.keys(layer?.pinsByMapFile ?? {})) eraFiles.add(f);
    for (const f of Object.keys(layer?.mapHandoffByFile ?? {})) eraFiles.add(f);
    const missingEra = [...eraFiles].filter((f) => !galleryByFile.has(f));
    if (missingEra.length > 0) {
      throw new Error(
        `buildTimelinePlatesShards (${era}): referenced timeline plate(s) missing from imageManifest.json: ${missingEra.join(', ')}`
      );
    }
    const extraFiles = [...eraFiles]
      .filter((f) => !coreFiles.has(f))
      .sort((a, b) => a.localeCompare(b));
    if (extraFiles.length === 0) continue;
    const fileName = `era-${slugifyTimelineEra(era)}.json`;
    buckets.push({
      fileName,
      content: buildScopedPlateIndexJson({ files: extraFiles, galleryByFile, minify: true }),
    });
    eraEntries.push([era, fileName]);
  }

  const loaderLines = eraEntries.map(
    ([era, fileName]) =>
      `  ${quoteStr(era)}: () => import('./${fileName}').then((m) => m.default as CompactPlateRecord[]),`
  );

  const indexTs = `/**
 * Auto-generated by \`npm run sync:storytelling-indexes\`.
 * Sharded Timeline plate index: eager \`core.json\` (All era + chapter covers)
 * plus per-era dynamic shards loaded on demand.
 */
import { hydrateImageVariant, type RawImageVariantEntry } from '../../utils/imageVariantHydration';
import type { GalleryItem } from '../types';
import coreRaw from './core.json';

type CompactPlateRecord = Omit<GalleryItem, 'variant'> & { v?: RawImageVariantEntry };

function hydratePlates(records: readonly CompactPlateRecord[]): GalleryItem[] {
  return records.map(({ v, ...item }) => ({
    ...item,
    variant: hydrateImageVariant(item.file, v),
  }));
}

export const TIMELINE_CORE_PLATES_BY_FILE: ReadonlyMap<string, GalleryItem> = new Map(
  hydratePlates(coreRaw as unknown as CompactPlateRecord[]).map((item) => [item.file, item])
);

const ERA_LOADERS: Readonly<Record<string, () => Promise<CompactPlateRecord[]>>> = {
${loaderLines.join('\n')}
};

const loadedEraPlates = new Map<string, ReadonlyMap<string, GalleryItem>>();
const inflightEraPlates = new Map<string, Promise<ReadonlyMap<string, GalleryItem>>>();

export async function loadTimelineEraPlates(
  era: string
): Promise<ReadonlyMap<string, GalleryItem>> {
  if (era === 'All' || !Object.hasOwn(ERA_LOADERS, era)) {
    return TIMELINE_CORE_PLATES_BY_FILE;
  }
  const cached = loadedEraPlates.get(era);
  if (cached) return cached;
  let pending = inflightEraPlates.get(era);
  if (!pending) {
    pending = ERA_LOADERS[era]().then((records) => {
      const merged = new Map<string, GalleryItem>(TIMELINE_CORE_PLATES_BY_FILE);
      for (const item of hydratePlates(records)) {
        merged.set(item.file, item);
      }
      loadedEraPlates.set(era, merged);
      inflightEraPlates.delete(era);
      return merged;
    });
    inflightEraPlates.set(era, pending);
  }
  return pending;
}

export async function loadAllTimelinePlates(): Promise<ReadonlyMap<string, GalleryItem>> {
  const maps = await Promise.all(Object.keys(ERA_LOADERS).map((era) => loadTimelineEraPlates(era)));
  const merged = new Map<string, GalleryItem>(TIMELINE_CORE_PLATES_BY_FILE);
  for (const m of maps) {
    for (const [k, v] of m.entries()) {
      merged.set(k, v);
    }
  }
  return merged;
}
`;

  return { buckets, indexTs };
}

export async function computeStorytellingIndexOutputs() {
  const [
    comparisonMod,
    landmarkMod,
    mapMod,
    localStoriesMod,
    timelineSpatialMod,
    timelineMod,
    deriveHistoryMod,
    sourcesMod,
    archiveSearchBuilderMod,
    _sourceBacklinksUtilMod,
    evidenceLinkFilesMod,
    repositoryFamiliesMod,
    storyNarrativePolishMod,
  ] = await loadTsModules([
    COMPARISON_PAIRS_PATH,
    LANDMARK_INDEX_PATH,
    MAP_DATA_PATH,
    LOCAL_STORIES_PATH,
    TIMELINE_SPATIAL_LAYERS_PATH,
    TIMELINE_DATA_PATH,
    DERIVE_HISTORY_PATH,
    SOURCES_DATA_PATH,
    ARCHIVE_SEARCH_BUILDER_PATH,
    SOURCE_BACKLINKS_UTIL_PATH,
    EVIDENCE_LINK_FILES_PATH,
    REPOSITORY_FAMILIES_PATH,
    STORY_NARRATIVE_POLISH_PATH,
  ]);
  const sourceBacklinksShards = await computeSourceBacklinksShards();

  // Fix 2: Prebuilt scoped archival slices from deriveHistory.ts
  const derivedResidents = deriveHistoryMod.deriveResidents();
  const derivedModernResidents = deriveHistoryMod.deriveModernResidents();
  const residentsSlice = `${JSON.stringify(
    {
      residents: derivedResidents,
      modernResidents: derivedModernResidents,
    },
    null,
    2
  )}\n`;

  const bayNumberingBridgeMap = {};
  for (let bayIndex = 1; bayIndex <= 41; bayIndex += 1) {
    bayNumberingBridgeMap[String(bayIndex)] = deriveHistoryMod.deriveBayNumberingBridge(
      bayIndex,
      deriveHistoryMod.ARCHIVAL_DATASET
    );
  }
  const bayNumberingBridge = `${JSON.stringify(bayNumberingBridgeMap, null, 2)}\n`;

  const checklistSlice = `${JSON.stringify(
    {
      checklist: deriveHistoryMod.deriveChecklist(),
      unconfirmedLeads: deriveHistoryMod.deriveUnconfirmedLeads(),
      followUpTasks: deriveHistoryMod.deriveFollowUpTasks(),
      excludedHomonyms: deriveHistoryMod.ARCHIVAL_DATASET.excludedHomonyms ?? [],
    },
    null,
    2
  )}\n`;

  const archiveSlotSourceMapObj = {};
  for (const rec of deriveHistoryMod.deriveArchiveSlots()) {
    archiveSlotSourceMapObj[rec.id.toLowerCase()] = rec.sourceIds;
  }
  const archiveSlotSourceMap = JSON.stringify(archiveSlotSourceMapObj);

  // Fix 1: Compact pre-normalized archive search indexes
  const searchArtifacts = archiveSearchBuilderMod.buildArchiveSearchArtifacts();
  const archiveSearchCoreIndex = JSON.stringify(searchArtifacts.coreProviders);
  const archiveSearchResearchIndex = JSON.stringify(searchArtifacts.researchProviders);

  const galleryByFile = loadHydratedGalleryMap();
  const mapPlateFiles = collectMapPlateFiles(mapMod);
  const timelineSpatialPlateFiles = collectTimelineSpatialPlateFiles(timelineSpatialMod);
  const comparisonPlateFiles = collectComparisonPlateFiles(comparisonMod);

  const mapPlatesIndex = buildScopedPlateIndexJson({
    files: mapPlateFiles,
    galleryByFile,
  });
  const timelineSpatialPlatesIndex = buildScopedPlateIndexJson({
    files: timelineSpatialPlateFiles,
    galleryByFile,
  });
  const timelinePlatesIndex = buildScopedPlateIndexJson({
    files: collectTimelinePlateFiles(timelineSpatialMod, evidenceLinkFilesMod),
    galleryByFile,
    minify: true,
  });
  const sourcesSummaryIndex = buildSourcesSummaryIndexJson(
    sourcesMod.SOURCES,
    repositoryFamiliesMod.buildRepositoryFamilyCatalog
  );
  const storyPlatesIndex = buildScopedPlateIndexJson({
    files: collectStoryPlateFiles(localStoriesMod, storyNarrativePolishMod),
    galleryByFile,
    minify: true,
  });
  const comparisonPlatesIndex = buildScopedPlateIndexJson({
    files: comparisonPlateFiles,
    galleryByFile,
    minify: true,
  });

  // Fix 4: Sharded plate indexes
  const timelinePlatesShards = buildTimelinePlatesShards(timelineSpatialMod, galleryByFile);
  const comparisonPlatesShards = buildPlateShards({
    files: comparisonPlateFiles,
    galleryByFile,
    bucketCount: PLATE_BUCKET_COUNT,
    exportPrefix: 'Comparison',
  });
  const mapPlatesShards = buildPlateShards({
    files: mapPlateFiles,
    galleryByFile,
    bucketCount: PLATE_BUCKET_COUNT,
    exportPrefix: 'Map',
  });

  const storyManifests = buildPerStoryManifestOutputs(
    localStoriesMod.LOCAL_STORIES,
    comparisonMod.COMPARISON_PAIRS,
    galleryByFile,
    storyNarrativePolishMod.getInlinePhotosForStory
  );
  const landmarkTimelineIndex = buildLandmarkTimelineIndexContent(timelineMod.TIMELINE);
  const sourceTierIndex = buildSourceTierIndexJson(sourcesMod.SOURCES);

  const comparisonPairsIndex = buildComparisonPairsIndexContent(
    comparisonMod.COMPARISON_PAIRS,
    localStoriesMod.LOCAL_STORIES
  );
  const comparisonFileMatchIndex = buildComparisonFileMatchIndexContent(
    comparisonMod.COMPARISON_PAIRS
  );

  const currentLocalStoriesIndex = fs.readFileSync(LOCAL_STORIES_INDEX_PATH, 'utf8');
  const localStoriesIndex = syncLocalStoriesIndexContent(
    currentLocalStoriesIndex,
    localStoriesMod.LOCAL_STORIES,
    landmarkMod.LANDMARK_INDEX,
    storyNarrativePolishMod.getInlinePhotosForStory
  );

  const currentWalkthroughs = fs.readFileSync(WALKTHROUGHS_INDEX_PATH, 'utf8');
  const landmarkMetaBlock = buildWalkthroughLandmarkMetaBlock(
    landmarkMod.LANDMARK_INDEX,
    mapMod.GUIDED_TOURS,
    localStoriesMod.LOCAL_STORIES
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
    comparisonFileMatchIndex,
    walkthroughsIndex,
    localStoriesIndex,
    mapPlatesIndex,
    timelineSpatialPlatesIndex,
    timelinePlatesIndex,
    sourcesSummaryIndex,
    storyPlatesIndex,
    comparisonPlatesIndex,
    storyManifests,
    landmarkTimelineIndex,
    sourceTierIndex,
    sourceBacklinksShards,
    residentsSlice,
    bayNumberingBridge,
    checklistSlice,
    archiveSlotSourceMap,
    archiveSearchCoreIndex,
    archiveSearchResearchIndex,
    timelinePlatesShards,
    comparisonPlatesShards,
    mapPlatesShards,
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
    [
      COMPARISON_FILE_MATCH_INDEX_PATH,
      expected.comparisonFileMatchIndex,
      'src/data/comparisonFileMatchIndex.ts',
    ],
    [WALKTHROUGHS_INDEX_PATH, expected.walkthroughsIndex, 'src/data/walkthroughsIndex.ts'],
    [LOCAL_STORIES_INDEX_PATH, expected.localStoriesIndex, 'src/data/localStoriesIndex.ts'],
    [MAP_PLATES_INDEX_PATH, expected.mapPlatesIndex, 'src/data/mapPlatesIndex.json'],
    [
      TIMELINE_SPATIAL_PLATES_INDEX_PATH,
      expected.timelineSpatialPlatesIndex,
      'src/data/timelineSpatialPlatesIndex.json',
    ],
    [TIMELINE_PLATES_INDEX_PATH, expected.timelinePlatesIndex, 'src/data/timelinePlatesIndex.json'],
    [SOURCES_SUMMARY_INDEX_PATH, expected.sourcesSummaryIndex, 'src/data/sourcesSummaryIndex.json'],
    [STORY_PLATES_INDEX_PATH, expected.storyPlatesIndex, 'src/data/storyPlatesIndex.json'],
    [
      COMPARISON_PLATES_INDEX_PATH,
      expected.comparisonPlatesIndex,
      'src/data/comparisonPlatesIndex.json',
    ],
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
    [RESIDENTS_SLICE_PATH, expected.residentsSlice, 'src/data/residentsSlice.json'],
    [BAY_NUMBERING_BRIDGE_PATH, expected.bayNumberingBridge, 'src/data/bayNumberingBridge.json'],
    [CHECKLIST_SLICE_PATH, expected.checklistSlice, 'src/data/checklistSlice.json'],
    [
      ARCHIVE_SLOT_SOURCE_MAP_PATH,
      expected.archiveSlotSourceMap,
      'src/data/archiveSlotSourceMap.json',
    ],
    [
      ARCHIVE_SEARCH_CORE_INDEX_PATH,
      expected.archiveSearchCoreIndex,
      'src/data/archiveSearchCoreIndex.json',
    ],
    [
      ARCHIVE_SEARCH_RESEARCH_INDEX_PATH,
      expected.archiveSearchResearchIndex,
      'src/data/archiveSearchResearchIndex.json',
    ],
    [
      path.join(TIMELINE_PLATES_SHARDS_DIR, 'index.ts'),
      expected.timelinePlatesShards.indexTs,
      'src/data/timelinePlatesShards/index.ts',
    ],
    [
      path.join(COMPARISON_PLATES_SHARDS_DIR, 'index.ts'),
      expected.comparisonPlatesShards.indexTs,
      'src/data/comparisonPlatesShards/index.ts',
    ],
    [
      path.join(MAP_PLATES_SHARDS_DIR, 'index.ts'),
      expected.mapPlatesShards.indexTs,
      'src/data/mapPlatesShards/index.ts',
    ],
  ];
  for (const bucket of expected.timelinePlatesShards.buckets) {
    checks.push([
      path.join(TIMELINE_PLATES_SHARDS_DIR, bucket.fileName),
      bucket.content,
      `src/data/timelinePlatesShards/${bucket.fileName}`,
    ]);
  }
  for (const bucket of expected.comparisonPlatesShards.buckets) {
    checks.push([
      path.join(COMPARISON_PLATES_SHARDS_DIR, bucket.fileName),
      bucket.content,
      `src/data/comparisonPlatesShards/${bucket.fileName}`,
    ]);
  }
  for (const bucket of expected.mapPlatesShards.buckets) {
    checks.push([
      path.join(MAP_PLATES_SHARDS_DIR, bucket.fileName),
      bucket.content,
      `src/data/mapPlatesShards/${bucket.fileName}`,
    ]);
  }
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
  const shardDirChecks = [
    [
      TIMELINE_PLATES_SHARDS_DIR,
      new Set(expected.timelinePlatesShards.buckets.map((b) => b.fileName)),
      'src/data/timelinePlatesShards',
    ],
    [
      COMPARISON_PLATES_SHARDS_DIR,
      new Set(expected.comparisonPlatesShards.buckets.map((b) => b.fileName)),
      'src/data/comparisonPlatesShards',
    ],
    [
      MAP_PLATES_SHARDS_DIR,
      new Set(expected.mapPlatesShards.buckets.map((b) => b.fileName)),
      'src/data/mapPlatesShards',
    ],
  ];
  for (const [dirPath, expectedNames, relLabel] of shardDirChecks) {
    if (!fs.existsSync(dirPath)) continue;
    for (const fileName of fs.readdirSync(dirPath)) {
      if (fileName.endsWith('.json') && !expectedNames.has(fileName)) {
        drifted.push(`${relLabel}/${fileName} (orphaned shard)`);
      }
    }
  }
  if (fs.existsSync(SOURCE_BACKLINKS_DIR)) {
    for (const fileName of fs.readdirSync(SOURCE_BACKLINKS_DIR)) {
      if (BACKLINK_SHARD_FILE_RE.test(fileName) && !expectedBucketNames.has(fileName)) {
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

export function pruneOrphanedFiles(dir, pattern, expectedNames) {
  if (!fs.existsSync(dir)) return [];
  const removed = [];
  for (const fileName of fs.readdirSync(dir)) {
    if (fileName === 'index.ts' || !pattern.test(fileName)) continue;
    if (!expectedNames.has(fileName)) {
      fs.unlinkSync(path.join(dir, fileName));
      removed.push(fileName);
    }
  }
  return removed;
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
    const expectedBucketNames = new Set(shards.buckets.map((bucket) => bucket.fileName));
    let updated = 0;
    if (writeIfChanged(SOURCE_BACKLINKS_INDEX_TS_PATH, shards.indexTs)) updated += 1;
    for (const bucket of shards.buckets) {
      if (writeIfChanged(path.join(SOURCE_BACKLINKS_DIR, bucket.fileName), bucket.content)) {
        updated += 1;
      }
    }
    const removedShards = pruneOrphanedFiles(
      SOURCE_BACKLINKS_DIR,
      BACKLINK_SHARD_FILE_RE,
      expectedBucketNames
    );
    if (updated > 0 || removedShards.length > 0) {
      console.log(
        `Generated sharded source backlinks (${updated} file(s) updated, ${removedShards.length} orphan(s) pruned).`
      );
    }
    return;
  }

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

  const expected = await computeStorytellingIndexOutputs();

  let updated = 0;
  const targets = [
    [COMPARISON_PAIRS_INDEX_PATH, expected.comparisonPairsIndex],
    [COMPARISON_FILE_MATCH_INDEX_PATH, expected.comparisonFileMatchIndex],
    [WALKTHROUGHS_INDEX_PATH, expected.walkthroughsIndex],
    [LOCAL_STORIES_INDEX_PATH, expected.localStoriesIndex],
    [MAP_PLATES_INDEX_PATH, expected.mapPlatesIndex],
    [TIMELINE_SPATIAL_PLATES_INDEX_PATH, expected.timelineSpatialPlatesIndex],
    [TIMELINE_PLATES_INDEX_PATH, expected.timelinePlatesIndex],
    [SOURCES_SUMMARY_INDEX_PATH, expected.sourcesSummaryIndex],
    [STORY_PLATES_INDEX_PATH, expected.storyPlatesIndex],
    [COMPARISON_PLATES_INDEX_PATH, expected.comparisonPlatesIndex],
    [LANDMARK_TIMELINE_INDEX_PATH, expected.landmarkTimelineIndex],
    [SOURCE_TIER_INDEX_PATH, expected.sourceTierIndex],
    [SOURCE_BACKLINKS_INDEX_TS_PATH, expected.sourceBacklinksShards.indexTs],
    [STORY_MANIFEST_VERSION_PATH, expected.storyManifests.versionTs],
    [RESIDENTS_SLICE_PATH, expected.residentsSlice],
    [BAY_NUMBERING_BRIDGE_PATH, expected.bayNumberingBridge],
    [CHECKLIST_SLICE_PATH, expected.checklistSlice],
    [ARCHIVE_SLOT_SOURCE_MAP_PATH, expected.archiveSlotSourceMap],
    [ARCHIVE_SEARCH_CORE_INDEX_PATH, expected.archiveSearchCoreIndex],
    [ARCHIVE_SEARCH_RESEARCH_INDEX_PATH, expected.archiveSearchResearchIndex],
    [path.join(TIMELINE_PLATES_SHARDS_DIR, 'index.ts'), expected.timelinePlatesShards.indexTs],
    [path.join(COMPARISON_PLATES_SHARDS_DIR, 'index.ts'), expected.comparisonPlatesShards.indexTs],
    [path.join(MAP_PLATES_SHARDS_DIR, 'index.ts'), expected.mapPlatesShards.indexTs],
    ...expected.timelinePlatesShards.buckets.map((bucket) => [
      path.join(TIMELINE_PLATES_SHARDS_DIR, bucket.fileName),
      bucket.content,
    ]),
    ...expected.comparisonPlatesShards.buckets.map((bucket) => [
      path.join(COMPARISON_PLATES_SHARDS_DIR, bucket.fileName),
      bucket.content,
    ]),
    ...expected.mapPlatesShards.buckets.map((bucket) => [
      path.join(MAP_PLATES_SHARDS_DIR, bucket.fileName),
      bucket.content,
    ]),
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
  const expectedBucketNames = new Set(
    expected.sourceBacklinksShards.buckets.map((bucket) => bucket.fileName)
  );
  const expectedStoryManifestNames = new Set(
    expected.storyManifests.manifests.map((manifest) => manifest.fileName)
  );
  const removedShards = pruneOrphanedFiles(
    SOURCE_BACKLINKS_DIR,
    BACKLINK_SHARD_FILE_RE,
    expectedBucketNames
  );
  const removedTimelineShards = pruneOrphanedFiles(
    TIMELINE_PLATES_SHARDS_DIR,
    PLATE_SHARD_FILE_RE,
    new Set(expected.timelinePlatesShards.buckets.map((b) => b.fileName))
  );
  const removedComparisonShards = pruneOrphanedFiles(
    COMPARISON_PLATES_SHARDS_DIR,
    PLATE_SHARD_FILE_RE,
    new Set(expected.comparisonPlatesShards.buckets.map((b) => b.fileName))
  );
  const removedMapShards = pruneOrphanedFiles(
    MAP_PLATES_SHARDS_DIR,
    PLATE_SHARD_FILE_RE,
    new Set(expected.mapPlatesShards.buckets.map((b) => b.fileName))
  );
  const removedManifests = pruneOrphanedFiles(
    PUBLIC_STORIES_DIR,
    /\.json$/,
    expectedStoryManifestNames
  );
  const prunedTotal =
    removedShards.length +
    removedTimelineShards.length +
    removedComparisonShards.length +
    removedMapShards.length +
    removedManifests.length;
  console.log(
    updated > 0 || prunedTotal > 0
      ? `Synced storytelling indexes (${updated} file(s) updated, ${prunedTotal} orphan(s) pruned).`
      : 'Storytelling indexes already up to date (0 files changed).'
  );
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
