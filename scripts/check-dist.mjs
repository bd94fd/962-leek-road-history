#!/usr/bin/env node
/**
 * Post-build production dist/ output verification script.
 *
 * Ensures Vite's production build and copyFilteredPublicDir() plugin leave:
 * - dist/index.html present and non-empty
 * - dist/_headers present and matching public/_headers (when publicHeadersPath is provided)
 * - dist/images/optimized/ present and containing WebP/AVIF derivatives
 * - Zero raw .png/.jpg/.jpeg files remaining directly inside dist/images/
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { validatePublicArtifactIsolation } from './lib/archive-parity.mjs';
import { hydrateImageVariantsMap } from './lib/image-variant-hydration.mjs';
import { computeIndexHtmlCacheHash, TRAIL_CODE_CHUNK_PREFIXES } from './lib/sw-precache.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const DEFAULT_DIST_DIR = path.join(ROOT, 'dist');
const DEFAULT_PUBLIC_HEADERS_PATH = path.join(ROOT, 'public', '_headers');
const DEFAULT_PUBLIC_SW_PATH = path.join(ROOT, 'public', 'sw.js');
const DEFAULT_PUBLIC_STORIES_DIR = path.join(ROOT, 'public', 'data', 'stories');
const DEFAULT_IMAGE_VARIANTS_PATH = path.join(ROOT, 'src', 'data', 'imageVariants.json');
const DEFAULT_AUDIO_MANIFEST_PATH = path.join(ROOT, 'src', 'data', 'audioManifest.json');
const RAW_IMAGE_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg']);
const OPTIMIZED_EXTENSIONS = new Set(['.webp', '.avif']);
export const MAX_INITIAL_JS_GZIP_BYTES = 115_000;
export const MAX_INSTALL_PRECACHE_GZIP_BYTES = 160 * 1024;
export const MAX_PRERENDER_HTML_RAW_BYTES = 35_000;
export const MAX_PRERENDER_HTML_GZIP_BYTES = 7_000;
export const MAX_DIST_FILE_COUNT = 17_500;
export const CLOUDFLARE_PAGES_MAX_FILE_COUNT = 20_000;
export const HISTORIC_MAP_TAB_MAX_GZIP_BYTES = 450 * 1024;
export const BUDGET_WARNING_HEADROOM_RATIO = 0.1;
export const MAX_SUB_1KB_JS_CHUNKS = 15;
const FORBIDDEN_PRERENDER_BELOW_FOLD_HEADINGS = [
  'Filter stories by distance',
  'Watch Local &amp; Archive Films',
  'Watch Local & Archive Films',
];
const STATIC_CHUNK_CLOSURE_GUARDS = [
  {
    chunkPrefix: 'SourcesTab-',
    label: 'SourcesTab',
    forbiddenMarkers: [
      {
        name: 'imageManifest / galleryData',
        marker: 'bfa_1931_epw036108_hanley_park_caldon_canal.jpg',
        hint: 'keep SourcesTab on sharded src/data/sourceBacklinks/ without importing gallery/imageManifest',
      },
      {
        name: 'deriveHistory',
        chunkPrefix: 'deriveHistory-',
        allowAbsentInDist: true,
        hint: 'lazy-load src/data/archiveSlotSourceMap.json only on archive-slot: queries instead of importing deriveHistory',
      },
      {
        name: 'localStories',
        chunkPrefix: 'localStories-',
        hint: 'keep SourcesTab decoupled from localStories',
      },
      {
        name: 'mapData',
        chunkPrefix: 'mapData-',
        hint: 'keep SourcesTab decoupled from mapData',
      },
      {
        name: 'checklistData',
        chunkPrefix: 'checklistData-',
        hint: 'keep SourcesTab decoupled from checklistData',
      },
    ],
  },
  {
    chunkPrefix: 'TerraceTab-',
    label: 'TerraceTab',
    forbiddenMarkers: [
      {
        name: 'deriveHistory',
        chunkPrefix: 'deriveHistory-',
        allowAbsentInDist: true,
        hint: 'read prebuilt src/data/bayNumberingBridge.json in terraceLedger.ts instead of deriveHistory',
      },
    ],
  },
  {
    chunkPrefix: 'ResidentsTab-',
    label: 'ResidentsTab',
    forbiddenMarkers: [
      {
        name: 'deriveHistory',
        chunkPrefix: 'deriveHistory-',
        allowAbsentInDist: true,
        hint: 'read prebuilt src/data/residentsSlice.json in residentsData.ts instead of deriveHistory',
      },
    ],
  },
  {
    chunkPrefix: 'ChecklistTab-',
    label: 'ChecklistTab',
    forbiddenMarkers: [
      {
        name: 'deriveHistory',
        chunkPrefix: 'deriveHistory-',
        allowAbsentInDist: true,
        hint: 'read prebuilt src/data/checklistSlice.json in checklistData.ts instead of deriveHistory',
      },
    ],
  },
  {
    chunkPrefix: 'GalleryView-',
    label: 'GalleryView',
    forbiddenMarkers: [
      {
        name: 'CitationList',
        chunkPrefix: 'CitationList-',
        hint: 'import PrintModeContext directly from src/components/PrintModeContext.tsx instead of CitationList.tsx',
      },
    ],
  },
  {
    chunkPrefix: 'OverviewTab-',
    label: 'OverviewTab',
    forbiddenMarkers: [
      {
        name: 'dataExport',
        chunkPrefix: 'dataExport-',
        hint: 'lazy-load dataExport.ts inside CitationList copy handler instead of static import',
      },
      {
        name: 'sourceArchives',
        chunkPrefix: 'sourceArchives-',
        hint: 'lazy-load sourceArchives.ts inside CitationList only when expanded',
      },
    ],
  },
  {
    chunkPrefix: 'PricesTab-',
    label: 'PricesTab',
    forbiddenMarkers: [
      {
        name: 'dataExport',
        chunkPrefix: 'dataExport-',
        hint: 'lazy-load dataExport.ts inside CitationList copy handler instead of static import',
      },
      {
        name: 'sourceArchives',
        chunkPrefix: 'sourceArchives-',
        hint: 'lazy-load sourceArchives.ts inside CitationList only when expanded',
      },
    ],
  },
  {
    chunkPrefix: 'LightboxModal-',
    label: 'LightboxModal',
    forbiddenMarkers: [
      {
        name: 'comparisonPairs',
        chunkPrefix: 'comparisonPairs-',
        hint: 'use findComparisonMetaForFile from src/data/comparisonFileMatchIndex.ts instead of comparisonPairs.ts',
      },
      {
        name: 'mapPlatesIndex',
        chunkPrefix: 'mapPlatesIndex-',
        hint: 'use sharded src/data/mapPlatesShards/ instead of monolithic mapPlatesIndex.ts',
      },
    ],
  },
  {
    chunkPrefix: 'archiveSearch-',
    label: 'archiveSearch',
    forbiddenMarkers: [
      {
        name: 'galleryData / imageManifest',
        chunkPrefix: 'galleryData-',
        hint: 'use prebuilt src/data/archiveSearchCoreIndex.json instead of importing imageManifest.json',
      },
      {
        name: 'secondaryLeadsData',
        chunkPrefix: 'secondaryLeadsData-',
        hint: 'use prebuilt src/data/archiveSearchResearchIndex.json instead of importing secondaryLeadsData.ts',
      },
      {
        name: 'deriveHistory',
        chunkPrefix: 'deriveHistory-',
        allowAbsentInDist: true,
        hint: 'use prebuilt src/data/archiveSearchCoreIndex.json instead of importing deriveHistory.ts',
      },
      {
        name: 'sources',
        chunkPrefix: 'sourcesCore-',
        hint: 'use prebuilt src/data/archiveSearchCoreIndex.json instead of importing sources.ts',
      },
    ],
  },
  {
    chunkPrefix: 'SavedCollectionDrawer-',
    label: 'SavedCollectionDrawer',
    forbiddenMarkers: [
      {
        name: 'galleryData / imageManifest',
        marker: 'bfa_1931_epw036108_hanley_park_caldon_canal.jpg',
        hint: 'dynamically import galleryData in SavedCollectionDrawer only when plate items are saved',
      },
      {
        name: 'comparisonPairs',
        marker: 'Bert Bentley’s October 1964 documentary view along the east-side frontage',
        hint: 'dynamically import comparisonPairs in SavedCollectionDrawer only when comparisons are saved',
      },
      {
        name: 'sources',
        marker: 'Charges 1607 4040 0001 / 1514 1196 0001 / SF419010',
        hint: 'dynamically import sources in SavedCollectionDrawer only when sources are saved',
      },
    ],
  },
  {
    chunkPrefix: 'HistoricMapTab-',
    label: 'HistoricMapTab',
    maxGzipBytes: HISTORIC_MAP_TAB_MAX_GZIP_BYTES,
    forbiddenMarkers: [
      {
        name: 'localStories',
        chunkPrefix: 'localStories-',
        hint: 'use lightweight localStoriesIndex helpers in map modules and lazy-load localStories only when opening a story',
      },
      {
        name: 'storyNarrativePolish',
        chunkPrefix: 'storyNarrativePolish-',
        hint: 'import getStoryMapSpotlightContext from src/data/storyMapSpotlightContext.ts instead of storyNarrativePolish.ts',
      },
      {
        name: 'sources',
        marker: 'Charges 1607 4040 0001 / 1514 1196 0001 / SF419010',
        hint: 'resolve sources lazily via CitationList/lazySources instead of static sources import',
      },
      {
        name: 'galleryData / imageVariants',
        chunkPrefix: 'galleryData-',
        hint: 'use scoped mapPlatesIndex instead of full galleryData/imageManifest',
      },
      {
        name: 'secondary-only landmark plates',
        marker: 'property_940_leek_road_floorplan.jpg',
        excludeChunkPrefixes: ['landmarkIndex-'],
        hint: 'lazy-load secondary landmark plates from galleryData when the Plates inspector tab opens',
      },
      {
        name: 'HistoricMapPrintSummary',
        chunkPrefix: 'HistoricMapPrintSummary-',
        hint: 'lazy-load HistoricMapPrintSummary via createRetryableLazy inside HistoricMapTab.tsx',
      },
      {
        name: 'PrintableCorridorMap',
        chunkPrefix: 'PrintableCorridorMap-',
        hint: 'keep PrintableCorridorMap inside the lazy HistoricMapPrintSummary print chunk',
      },
    ],
  },
  {
    chunkPrefix: 'TimelineTab-',
    label: 'TimelineTab',
    forbiddenMarkers: [
      {
        name: 'sources',
        marker: 'Charges 1607 4040 0001 / 1514 1196 0001 / SF419010',
        hint: 'resolve sources lazily via CitationList/lazySources instead of static sources import',
      },
      {
        name: 'galleryData / imageVariants',
        chunkPrefix: 'galleryData-',
        hint: 'use scoped timelineSpatialPlatesIndex instead of full galleryData/imageManifest',
      },
    ],
  },
];
const FORBIDDEN_EAGER_COMPARISON_MARKERS = [
  'Bert Bentley’s October 1964 documentary view along the east-side frontage',
  'Bucknall & Leek Road Cartography (1883 vs 2026)',
  'trent-terrace-facade',
];
const FORBIDDEN_EAGER_ENTRY_CHECKS = [
  {
    label: 'landmarkIndex',
    markers: ['1964 Terrace Rear & Railway', 'bfa_1931_epw036108_hanley_park_caldon_canal.jpg'],
    hint: 'keep walkthroughsIndex.ts decoupled from src/data/landmarkIndex.ts',
  },
  {
    label: 'HouseSubNav',
    markers: ['962 Leek Road Overview', 'OS Sheet XII.14'],
    hint: 'lazy-load src/components/HouseSubNav.tsx via createRetryableLazy',
  },
  {
    label: 'PrintDossierView',
    markers: ['print-overview', 'print-residents'],
    hint: 'lazy-load src/components/PrintDossierView.tsx via createRetryableLazy',
  },
  {
    label: 'searchPredicates',
    markers: ['borehole bgs', 'epc-only'],
    hint: 'dynamically import src/utils/searchPredicates.ts in ExploreTab.tsx',
  },
  {
    label: 'AudioTourMiniPlayer',
    markers: ['Audio tour mini-player', 'Previous audio stop'],
    hint: 'lazy-load src/components/AudioTourMiniPlayer.tsx via createRetryableLazy in App.tsx',
  },
  {
    label: 'AudioTourContext engine',
    markers: ['Read-aloud could not start on this device', 'Bucknall & Caldon Canal Audio Tour'],
    hint: 'defer src/contexts/AudioTourContext.tsx via AudioTourShellProvider in App.tsx',
  },
  {
    label: 'spatialExport',
    markers: ['http://www.topografix.com/GPX/1/1', 'FeatureCollection'],
    hint: 'dynamically import src/utils/spatialExport.ts on GPX/GeoJSON button click in ExploreTab.tsx',
  },
  {
    label: 'offlineTrails',
    markers: ['PRECACHE_TRAIL_RESULT', 'nls_1888_1913_os_six_inch_2nd_ed_corridor.png'],
    hint: 'load src/utils/offlineTrails.ts on demand via offlineTrailStatus.ts',
  },
  {
    label: 'ExploreBelowFold',
    markers: ['explore-first-story-card', 'Watch Local & Archive Films'],
    hint: 'lazy-load src/components/ExploreBelowFold.tsx via createRetryableLazy in ExploreTab.tsx',
  },
  {
    label: 'useActionMenu',
    markers: ['[role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"]'],
    hint: 'keep useActionMenu out of the initial Explore landing shell (lazy-loaded with ExploreBelowFold)',
  },
  {
    label: 'audioTourPersistence',
    markers: ['segmentIndex'],
    hint: 'keep audioTourPersistence.ts out of the initial entry chunk (only check localStorage key presence in AudioTourShellProvider)',
  },
  {
    label: 'localStoriesIndex',
    markers: ['corridor-inns-and-pubs', 'northwood-park-schools-and-loop-line'],
    hint: 'keep src/data/localStoriesIndex.ts out of the initial entry chunk (use src/data/landingData.ts for landing shell stats and featured story)',
  },
  {
    label: 'walkthroughsIndex',
    markers: ['St Chad Church & Bagnall Village', 'Bucknall & Trent Terrace'],
    hint: 'keep src/data/walkthroughsIndex.ts out of the initial entry chunk (lazy-load inside ExploreBelowFold)',
  },
];
const SW_BUILD_CACHE_PLACEHOLDER = '__BUILD_CACHE_VERSION__';
const SW_PRECACHE_CHUNKS_PLACEHOLDER = '__PRECACHE_CORE_CHUNKS__';
const SW_PRECACHE_TRAIL_CHUNKS_PLACEHOLDER = '__PRECACHE_TRAIL_CHUNKS__';
const SW_STAMPED_CACHE_REGEX = /bucknall-archive-app-[0-9a-f]{12}/g;
const SW_STAMPED_AUDIO_CACHE_REGEX = /(bucknall-archive-audio-v\d+)-[0-9a-f]{8}/g;
const SW_STAMPED_CHUNKS_REGEX = /const CORE_CHUNK_URLS = \[[^\]]*\];/g;
const SW_STAMPED_TRAIL_CHUNKS_REGEX = /const TRAIL_CODE_CHUNK_URLS = \[[^\]]*\];/g;

function normalizeSwCacheVersion(swContent) {
  return swContent
    .replace(SW_STAMPED_CACHE_REGEX, `bucknall-archive-app-${SW_BUILD_CACHE_PLACEHOLDER}`)
    .replace(SW_STAMPED_AUDIO_CACHE_REGEX, '$1')
    .replace(
      SW_STAMPED_CHUNKS_REGEX,
      `const CORE_CHUNK_URLS = /* ${SW_PRECACHE_CHUNKS_PLACEHOLDER} */ [];`
    )
    .replace(
      SW_STAMPED_TRAIL_CHUNKS_REGEX,
      `const TRAIL_CODE_CHUNK_URLS = /* ${SW_PRECACHE_TRAIL_CHUNKS_PLACEHOLDER} */ [];`
    );
}

function collectExpectedOptimizedFiles(imageVariantsPath) {
  const rawVariantsMap = JSON.parse(fs.readFileSync(imageVariantsPath, 'utf8'));
  const variantsMap = hydrateImageVariantsMap(rawVariantsMap);
  const expected = new Set();
  for (const variant of Object.values(variantsMap)) {
    if (!variant || typeof variant !== 'object') continue;
    for (const key of ['full', 'thumbNative', 'w480', 'w640', 'w800', 'w1200', 'w1600']) {
      if (typeof variant[key] === 'string' && variant[key].startsWith('/images/optimized/')) {
        expected.add(variant[key].slice('/images/optimized/'.length));
      }
      if (
        variant.avif &&
        typeof variant.avif[key] === 'string' &&
        variant.avif[key].startsWith('/images/optimized/')
      ) {
        expected.add(variant.avif[key].slice('/images/optimized/'.length));
      }
    }
  }
  return expected;
}

function countFilesRecursively(dir) {
  let count = 0;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      count += countFilesRecursively(fullPath);
    } else if (entry.isFile()) {
      count += 1;
    }
  }
  return count;
}

function findRawImagesRecursively(dir, rootImagesDir, leaked = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      findRawImagesRecursively(fullPath, rootImagesDir, leaked);
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name).toLowerCase();
      if (RAW_IMAGE_EXTENSIONS.has(ext)) {
        leaked.push(path.relative(rootImagesDir, fullPath));
      }
    }
  }
  return leaked;
}

function extractLocalIndexHtmlAssets(indexHtml) {
  const assets = [];
  const scriptSrcRegex = /<script\b[^>]*\bsrc=["']([^"']+)["'][^>]*>/gi;
  const linkHrefRegex = /<link\b[^>]*\bhref=["']([^"']+)["'][^>]*>/gi;
  const imgSrcRegex = /<img\b[^>]*\bsrc=["']([^"']+)["'][^>]*>/gi;
  const linkImageSrcSetRegex = /<link\b[^>]*\bimagesrcset=["']([^"']+)["'][^>]*>/gi;
  const imgSrcSetRegex = /<img\b[^>]*\bsrcset=["']([^"']+)["'][^>]*>/gi;
  const sourceSrcSetRegex = /<source\b[^>]*\bsrcset=["']([^"']+)["'][^>]*>/gi;
  const addLocalUrl = (rawUrl) => {
    const trimmed = rawUrl.trim();
    if (!trimmed || /^(?:https?:|data:|mailto:|tel:|\/\/|#)/i.test(trimmed)) return;
    const cleanPath = trimmed.split(/[?#]/)[0];
    if (cleanPath && cleanPath !== '/') {
      assets.push(cleanPath);
    }
  };
  for (const regex of [scriptSrcRegex, linkHrefRegex, imgSrcRegex]) {
    for (const match of indexHtml.matchAll(regex)) {
      addLocalUrl(match[1]);
    }
  }
  for (const regex of [linkImageSrcSetRegex, imgSrcSetRegex, sourceSrcSetRegex]) {
    for (const match of indexHtml.matchAll(regex)) {
      const candidates = match[1].split(',');
      for (const candidate of candidates) {
        // Strip trailing width/density descriptor (e.g. "480w" or "2x")
        const urlPart = candidate.trim().split(/\s+/)[0];
        if (urlPart) {
          addLocalUrl(urlPart);
        }
      }
    }
  }
  return [...new Set(assets)];
}

function extractShellUrls(swContent) {
  const match = swContent.match(/\bSHELL_URLS\s*=\s*\[([\s\S]*?)\]/);
  if (!match) return null;
  return [...match[1].matchAll(/['"]([^'"]+)['"]/g)].map((m) => m[1].trim());
}

function extractInitialJsAssets(indexHtml) {
  const jsUrls = [];
  const entryScriptRegex =
    /<script\b[^>]*\btype=["']module["'][^>]*\bsrc=["']([^"']+\.js)["'][^>]*>/gi;
  const entryScriptAltRegex =
    /<script\b[^>]*\bsrc=["']([^"']+\.js)["'][^>]*\btype=["']module["'][^>]*>/gi;
  const modulePreloadRegex =
    /<link\b[^>]*\brel=["']modulepreload["'][^>]*\bhref=["']([^"']+\.js)["'][^>]*>/gi;
  const modulePreloadAltRegex =
    /<link\b[^>]*\bhref=["']([^"']+\.js)["'][^>]*\brel=["']modulepreload["'][^>]*>/gi;

  for (const regex of [
    entryScriptRegex,
    entryScriptAltRegex,
    modulePreloadRegex,
    modulePreloadAltRegex,
  ]) {
    for (const match of indexHtml.matchAll(regex)) {
      const cleanPath = match[1].trim().split(/[?#]/)[0];
      if (cleanPath && !/^(?:https?:|\/\/)/i.test(cleanPath)) {
        jsUrls.push(cleanPath);
      }
    }
  }
  return [...new Set(jsUrls)];
}

const STATIC_ES_FROM_REGEX =
  /(?:^|[;{}()\s])(?:import|export)\s*[\w$*,\s{}]+?from\s*["'](\.\/[^"']+\.js)["']/g;
const STATIC_ES_SIDE_EFFECT_REGEX = /(?:^|[;{}()\s])import\s*["'](\.\/[^"']+\.js)["']/g;

function extractStaticImportSpecifiers(jsContent) {
  const imports = [];
  for (const regex of [STATIC_ES_FROM_REGEX, STATIC_ES_SIDE_EFFECT_REGEX]) {
    regex.lastIndex = 0;
    for (const match of jsContent.matchAll(regex)) {
      if (match[1]) {
        imports.push(path.posix.normalize(match[1].replace(/^\.\//, '')));
      }
    }
  }
  return [...new Set(imports)];
}

function collectStaticChunkClosure(assetsDir, entryFileName) {
  const visited = new Set();
  const queue = [entryFileName];
  while (queue.length > 0) {
    const fileName = queue.shift();
    if (!fileName || visited.has(fileName)) continue;
    const fullPath = path.join(assetsDir, fileName);
    if (!fs.existsSync(fullPath) || !fs.statSync(fullPath).isFile()) continue;
    visited.add(fileName);
    const content = fs.readFileSync(fullPath, 'utf8');
    for (const dep of extractStaticImportSpecifiers(content)) {
      if (!visited.has(dep)) {
        queue.push(dep);
      }
    }
  }
  return [...visited];
}

function extractIndexStylesheetAssets(indexHtml) {
  const cssUrls = [];
  const stylesheetRegex =
    /<link\b[^>]*\brel=["']stylesheet["'][^>]*\bhref=["']([^"']+\.css)["'][^>]*>/gi;
  const stylesheetAltRegex =
    /<link\b[^>]*\bhref=["']([^"']+\.css)["'][^>]*\brel=["']stylesheet["'][^>]*>/gi;
  for (const regex of [stylesheetRegex, stylesheetAltRegex]) {
    for (const match of indexHtml.matchAll(regex)) {
      const cleanPath = match[1].trim().split(/[?#]/)[0];
      if (cleanPath && !/^(?:https?:|\/\/)/i.test(cleanPath)) {
        cssUrls.push(cleanPath.startsWith('/') ? cleanPath : `/${cleanPath.replace(/^\.\//, '')}`);
      }
    }
  }
  return [...new Set(cssUrls)];
}

function computeHeadroomPct(used, limit) {
  if (typeof limit !== 'number' || limit <= 0) return null;
  return Number((((limit - used) / limit) * 100).toFixed(2));
}

function isLowHeadroom(used, limit, warningRatio = BUDGET_WARNING_HEADROOM_RATIO) {
  if (typeof limit !== 'number' || limit <= 0) return false;
  if (used > limit) return false;
  return (limit - used) / limit < warningRatio;
}

function collectTopDistDirectories(distDir, limit = 8) {
  const counts = new Map();
  const stack = [{ dir: distDir, rel: '' }];
  while (stack.length > 0) {
    const current = stack.pop();
    if (!current) continue;
    for (const entry of fs.readdirSync(current.dir, { withFileTypes: true })) {
      const fullPath = path.join(current.dir, entry.name);
      if (entry.isDirectory()) {
        const nextRel = current.rel ? `${current.rel}/${entry.name}` : entry.name;
        stack.push({ dir: fullPath, rel: nextRel });
      } else if (entry.isFile()) {
        const key = current.rel || '.';
        counts.set(key, (counts.get(key) ?? 0) + 1);
      }
    }
  }
  return [...counts.entries()]
    .map(([directory, fileCount]) => ({ directory, fileCount }))
    .sort((a, b) => b.fileCount - a.fileCount || a.directory.localeCompare(b.directory))
    .slice(0, limit);
}

export function verifyDistDirectory({
  distDir = DEFAULT_DIST_DIR,
  publicHeadersPath = DEFAULT_PUBLIC_HEADERS_PATH,
  publicSwPath = path.resolve(distDir) === path.resolve(DEFAULT_DIST_DIR)
    ? DEFAULT_PUBLIC_SW_PATH
    : null,
  publicStoriesDir = path.resolve(distDir) === path.resolve(DEFAULT_DIST_DIR)
    ? DEFAULT_PUBLIC_STORIES_DIR
    : null,
  imageVariantsPath = path.resolve(distDir) === path.resolve(DEFAULT_DIST_DIR)
    ? DEFAULT_IMAGE_VARIANTS_PATH
    : null,
  audioManifestPath = path.resolve(distDir) === path.resolve(DEFAULT_DIST_DIR)
    ? DEFAULT_AUDIO_MANIFEST_PATH
    : null,
  requirePrerender = path.resolve(distDir) === path.resolve(DEFAULT_DIST_DIR),
  requireFontPreloads = path.resolve(distDir) === path.resolve(DEFAULT_DIST_DIR),
  requirePwaAssets = path.resolve(distDir) === path.resolve(DEFAULT_DIST_DIR),
  requireStaticChunkGuards = path.resolve(distDir) === path.resolve(DEFAULT_DIST_DIR),
  maxInitialJsGzipBytes = MAX_INITIAL_JS_GZIP_BYTES,
  maxInstallPrecacheGzipBytes = MAX_INSTALL_PRECACHE_GZIP_BYTES,
  maxDistFileCount = MAX_DIST_FILE_COUNT,
  budgetWarningHeadroomRatio = BUDGET_WARNING_HEADROOM_RATIO,
} = {}) {
  const errors = [];
  const warnings = [];
  const closureBudgets = [];
  let optimizedCount = 0;
  let totalDistFiles = 0;
  let initialJsGzipBytes = 0;
  let installPrecacheGzipBytes = 0;
  let indexStylesheetAssets = [];
  let initialJsAssets = [];

  if (!fs.existsSync(distDir) || !fs.statSync(distDir).isDirectory()) {
    errors.push(`Missing production dist directory: ${distDir} (run "npm run build:bundle")`);
    return {
      errors,
      warnings,
      optimizedCount,
      totalDistFiles,
      cloudflarePagesRemainingFiles: CLOUDFLARE_PAGES_MAX_FILE_COUNT,
      topDistDirectories: [],
      initialJsGzipBytes,
      installPrecacheGzipBytes,
      closureBudgets,
    };
  }

  totalDistFiles = countFilesRecursively(distDir);
  const cloudflarePagesRemainingFiles = CLOUDFLARE_PAGES_MAX_FILE_COUNT - totalDistFiles;
  const topDistDirectories = collectTopDistDirectories(distDir);
  if (
    typeof maxDistFileCount === 'number' &&
    maxDistFileCount > 0 &&
    totalDistFiles > maxDistFileCount
  ) {
    errors.push(
      `Total dist/ file count (${totalDistFiles}) exceeds the ${maxDistFileCount} file budget (Cloudflare Pages 20,000-file deployment guardrail).`
    );
  } else if (isLowHeadroom(totalDistFiles, maxDistFileCount, budgetWarningHeadroomRatio)) {
    const headroomPct = computeHeadroomPct(totalDistFiles, maxDistFileCount);
    warnings.push(
      `Low dist/ file count headroom: ${totalDistFiles} / ${maxDistFileCount} (${maxDistFileCount - totalDistFiles} files remaining, ${headroomPct}% headroom; ${cloudflarePagesRemainingFiles} files under Cloudflare Pages' ${CLOUDFLARE_PAGES_MAX_FILE_COUNT}-file cap).`
    );
  }

  const indexHtmlPath = path.join(distDir, 'index.html');
  if (!fs.existsSync(indexHtmlPath) || !fs.statSync(indexHtmlPath).isFile()) {
    errors.push(`Missing required production entrypoint: ${indexHtmlPath}`);
  } else if (fs.statSync(indexHtmlPath).size === 0) {
    errors.push(`Empty production entrypoint (0 bytes): ${indexHtmlPath}`);
  } else {
    const indexHtml = fs.readFileSync(indexHtmlPath, 'utf8');
    if (requirePrerender) {
      if (/<div\s+id=["']root["']\s*>\s*<\/div>/i.test(indexHtml)) {
        errors.push(
          'dist/index.html has an empty #root container; expected build-time prerendered Explore landing markup.'
        );
      } else if (!/<div\s+id=["']root["']\s*>[\s\S]*<picture\b/i.test(indexHtml)) {
        errors.push('dist/index.html #root is missing prerendered Explore hero <picture> markup.');
      }
      const inlineScripts = [...indexHtml.matchAll(/<script\b([^>]*)>/gi)].filter(
        (match) => !/\bsrc=/i.test(match[1])
      );
      if (inlineScripts.length > 0) {
        errors.push(
          `dist/index.html contains ${inlineScripts.length} inline <script> tag(s), violating strict CSP (script-src 'self').`
        );
      }
      const htmlRawBytes = Buffer.byteLength(indexHtml, 'utf8');
      const htmlGzipBytes = zlib.gzipSync(Buffer.from(indexHtml, 'utf8')).byteLength;
      if (htmlRawBytes > MAX_PRERENDER_HTML_RAW_BYTES) {
        errors.push(
          `dist/index.html raw size (${(htmlRawBytes / 1000).toFixed(2)} kB) exceeds ${(MAX_PRERENDER_HTML_RAW_BYTES / 1000).toFixed(0)} kB prerender budget.`
        );
      }
      if (htmlGzipBytes > MAX_PRERENDER_HTML_GZIP_BYTES) {
        errors.push(
          `dist/index.html gzipped size (${(htmlGzipBytes / 1000).toFixed(2)} kB) exceeds ${(MAX_PRERENDER_HTML_GZIP_BYTES / 1000).toFixed(0)} kB prerender budget.`
        );
      }
      for (const heading of FORBIDDEN_PRERENDER_BELOW_FOLD_HEADINGS) {
        if (indexHtml.includes(heading)) {
          errors.push(
            `dist/index.html prerendered below-fold Explore section "${heading}"; defer below-fold sections until post-hydration.`
          );
        }
      }
      if (path.resolve(distDir) === path.resolve(DEFAULT_DIST_DIR)) {
        for (const marker of ['tab-explore', 'tab-map', 'bg-paper-bg']) {
          if (!indexHtml.includes(marker)) {
            errors.push(
              `dist/index.html is missing required Stories-first prerender marker "${marker}".`
            );
          }
        }
      }
      if (/(?:#\/*private\/962\b|[?&]view=private-962\b)/i.test(indexHtml)) {
        errors.push(
          'dist/index.html leaked unlisted private route ("#private/962", "#/private/962", or "view=private-962") in prerendered HTML.'
        );
      }
      for (const isolationErr of validatePublicArtifactIsolation({
        label: 'dist/index.html',
        content: indexHtml,
      })) {
        errors.push(isolationErr);
      }
    }
    if (requireFontPreloads) {
      const fontPreloadLinks = [...indexHtml.matchAll(/<link\b[^>]*\bas=["']font["'][^>]*>/gi)].map(
        (m) => m[0]
      );
      for (const fontPrefix of ['inter-latin-wght-normal', 'newsreader-latin-wght-normal']) {
        const matched = fontPreloadLinks.find(
          (tag) =>
            /\brel=["']preload["']/i.test(tag) &&
            /\btype=["']font\/woff2["']/i.test(tag) &&
            /\bcrossorigin\b/i.test(tag) &&
            new RegExp(`href=["']/assets/${fontPrefix}[^"']*\\.woff2["']`, 'i').test(tag)
        );
        if (!matched) {
          errors.push(
            `dist/index.html is missing <link rel="preload" as="font" type="font/woff2" crossorigin href="/assets/${fontPrefix}-*.woff2"> for primary typography.`
          );
        }
      }
    }
    const localAssets = extractLocalIndexHtmlAssets(indexHtml);
    for (const assetUrl of localAssets) {
      const assetRelPath = assetUrl.replace(/^\/+/, '');
      const assetFullPath = path.join(distDir, assetRelPath);
      if (!fs.existsSync(assetFullPath) || !fs.statSync(assetFullPath).isFile()) {
        errors.push(`dist/index.html references missing local asset: ${assetUrl}`);
      } else if (fs.statSync(assetFullPath).size === 0) {
        errors.push(`dist/index.html references empty local asset (0 bytes): ${assetUrl}`);
      }
    }

    initialJsAssets = extractInitialJsAssets(indexHtml);
    indexStylesheetAssets = extractIndexStylesheetAssets(indexHtml);
    for (const jsUrl of initialJsAssets) {
      const jsRelPath = jsUrl.replace(/^\/+/, '');
      const jsFileName = path.basename(jsRelPath);
      if (jsFileName.startsWith('lucide-icons-')) {
        errors.push(
          `Initial JS chunk ${jsRelPath} eagerly loaded lazy lucide-icons bundle; add entry-shell icon names to ENTRY_LUCIDE_ICON_NAMES in vite.config.ts.`
        );
      }
      const jsFilePath = path.join(distDir, jsRelPath);
      if (fs.existsSync(jsFilePath) && fs.statSync(jsFilePath).isFile()) {
        const jsBuffer = fs.readFileSync(jsFilePath);
        initialJsGzipBytes += zlib.gzipSync(jsBuffer).byteLength;
        const jsContent = jsBuffer.toString('utf8');
        const leakedMarkers = FORBIDDEN_EAGER_COMPARISON_MARKERS.filter((marker) =>
          jsContent.includes(marker)
        );
        // `trent-terrace-facade` alone is allowed in the lightweight index; fail if full COMPARISON_PAIRS payload strings leak
        if (
          jsContent.includes(FORBIDDEN_EAGER_COMPARISON_MARKERS[0]) ||
          jsContent.includes(FORBIDDEN_EAGER_COMPARISON_MARKERS[1])
        ) {
          errors.push(
            `Initial JS chunk ${jsRelPath} contains full COMPARISON_PAIRS payload (${leakedMarkers.join(', ')}); import from src/data/comparisonPairsIndex.ts instead.`
          );
        }
        for (const check of FORBIDDEN_EAGER_ENTRY_CHECKS) {
          const hits = check.markers.filter((marker) => jsContent.includes(marker));
          if (hits.length > 0) {
            errors.push(
              `Initial JS chunk ${jsRelPath} leaked ${check.label} (${hits.join(', ')}); ${check.hint}.`
            );
          }
        }
      }
    }
    if (
      typeof maxInitialJsGzipBytes === 'number' &&
      maxInitialJsGzipBytes > 0 &&
      initialJsGzipBytes > maxInitialJsGzipBytes
    ) {
      errors.push(
        `Initial JS gzipped size (${(initialJsGzipBytes / 1000).toFixed(2)} kB across ${initialJsAssets.length} chunk(s)) exceeds the ${(maxInitialJsGzipBytes / 1000).toFixed(0)} kB budget.`
      );
    } else if (
      isLowHeadroom(initialJsGzipBytes, maxInitialJsGzipBytes, budgetWarningHeadroomRatio)
    ) {
      const headroomPct = computeHeadroomPct(initialJsGzipBytes, maxInitialJsGzipBytes);
      warnings.push(
        `Low initial JS gzip headroom: ${(initialJsGzipBytes / 1000).toFixed(2)} / ${(maxInitialJsGzipBytes / 1000).toFixed(0)} kB (${((maxInitialJsGzipBytes - initialJsGzipBytes) / 1000).toFixed(2)} kB remaining, ${headroomPct}% headroom across ${initialJsAssets.length} chunk(s)).`
      );
    }

    const assetsDir = path.join(distDir, 'assets');
    if (fs.existsSync(assetsDir) && fs.statSync(assetsDir).isDirectory()) {
      const assetFiles = fs.readdirSync(assetsDir).filter((file) => file.endsWith('.js'));
      if (requireStaticChunkGuards) {
        const sub1KbChunks = assetFiles.filter(
          (file) => fs.statSync(path.join(assetsDir, file)).size < 1000
        );
        if (sub1KbChunks.length > MAX_SUB_1KB_JS_CHUNKS) {
          errors.push(
            `dist/assets/ contains ${sub1KbChunks.length} sub-1 kB JS chunks (budget <= ${MAX_SUB_1KB_JS_CHUNKS}); consolidate micro-chunks in vite.config.ts manualChunks.`
          );
        }
        if (!assetFiles.some((file) => file.startsWith('lucide-icons-'))) {
          errors.push(
            'Missing required lazy chunk "lucide-icons-*" in dist/assets/; verify lucide-icons codeSplitting group in vite.config.ts.'
          );
        }
        // Self-check: verify every configured forbidden marker or chunkPrefix still matches >= 1 built chunk
        const chunkContents = new Map(
          assetFiles.map((file) => [file, fs.readFileSync(path.join(assetsDir, file), 'utf8')])
        );
        const hasMarkerInAnyChunk = (marker) => {
          for (const content of chunkContents.values()) {
            if (content.includes(marker)) return true;
          }
          return false;
        };
        for (const marker of FORBIDDEN_EAGER_COMPARISON_MARKERS) {
          if (!hasMarkerInAnyChunk(marker)) {
            errors.push(
              `Dead eager-entry guard marker in FORBIDDEN_EAGER_COMPARISON_MARKERS: "${marker}" matched 0 built chunks in dist/assets/.`
            );
          }
        }
        for (const check of FORBIDDEN_EAGER_ENTRY_CHECKS) {
          for (const marker of check.markers) {
            if (!hasMarkerInAnyChunk(marker)) {
              errors.push(
                `Dead eager-entry guard marker in FORBIDDEN_EAGER_ENTRY_CHECKS (${check.label}): "${marker}" matched 0 built chunks in dist/assets/.`
              );
            }
          }
        }
        for (const guard of STATIC_CHUNK_CLOSURE_GUARDS) {
          for (const check of guard.forbiddenMarkers) {
            if (check.chunkPrefix && !check.allowAbsentInDist) {
              if (!assetFiles.some((file) => file.startsWith(check.chunkPrefix))) {
                errors.push(
                  `Dead static-closure chunkPrefix in STATIC_CHUNK_CLOSURE_GUARDS (${guard.label} -> ${check.name}): "${check.chunkPrefix}" matched 0 built chunks in dist/assets/.`
                );
              }
            }
            if (check.marker && !hasMarkerInAnyChunk(check.marker)) {
              errors.push(
                `Dead static-closure marker in STATIC_CHUNK_CLOSURE_GUARDS (${guard.label} -> ${check.name}): "${check.marker}" matched 0 built chunks in dist/assets/.`
              );
            }
          }
        }
      }
      for (const guard of STATIC_CHUNK_CLOSURE_GUARDS) {
        const entryChunk = assetFiles.find((file) => file.startsWith(guard.chunkPrefix));
        if (!entryChunk) {
          if (requireStaticChunkGuards) {
            errors.push(
              `Missing required guarded chunk "${guard.chunkPrefix}*" in dist/assets/ for ${guard.label}.`
            );
          }
          continue;
        }
        const closureFiles = collectStaticChunkClosure(assetsDir, entryChunk);
        if (typeof guard.maxGzipBytes === 'number' && guard.maxGzipBytes > 0) {
          let closureGzipBytes = 0;
          const chunkSizes = [];
          for (const chunkFile of closureFiles) {
            const gzipBytes = zlib.gzipSync(
              fs.readFileSync(path.join(assetsDir, chunkFile))
            ).byteLength;
            closureGzipBytes += gzipBytes;
            chunkSizes.push({ file: chunkFile, gzipBytes });
          }
          chunkSizes.sort((a, b) => b.gzipBytes - a.gzipBytes || a.file.localeCompare(b.file));
          const headroomPct = computeHeadroomPct(closureGzipBytes, guard.maxGzipBytes);
          closureBudgets.push({
            label: guard.label,
            chunkCount: closureFiles.length,
            gzipBytes: closureGzipBytes,
            maxGzipBytes: guard.maxGzipBytes,
            headroomPct,
            topChunks: chunkSizes.slice(0, 8),
          });
          if (closureGzipBytes > guard.maxGzipBytes) {
            errors.push(
              `${guard.label} static chunk closure (${closureFiles.length} chunk(s), ${(closureGzipBytes / 1024).toFixed(2)} KiB gzipped) exceeds the ${(guard.maxGzipBytes / 1024).toFixed(0)} KiB budget.`
            );
          } else if (
            isLowHeadroom(closureGzipBytes, guard.maxGzipBytes, budgetWarningHeadroomRatio)
          ) {
            warnings.push(
              `Low ${guard.label} static closure headroom: ${(closureGzipBytes / 1024).toFixed(2)} / ${(guard.maxGzipBytes / 1024).toFixed(0)} KiB (${((guard.maxGzipBytes - closureGzipBytes) / 1024).toFixed(2)} KiB remaining, ${headroomPct}% headroom across ${closureFiles.length} chunk(s)).`
            );
          }
        }
        for (const check of guard.forbiddenMarkers) {
          for (const chunkFile of closureFiles) {
            if (check.chunkPrefix && chunkFile.startsWith(check.chunkPrefix)) {
              errors.push(
                `${guard.label} static chunk closure (${entryChunk}) pulled in ${check.name} (${chunkFile}); ${check.hint}.`
              );
              break;
            }
            if (check.marker) {
              if (
                Array.isArray(check.excludeChunkPrefixes) &&
                check.excludeChunkPrefixes.some((prefix) => chunkFile.startsWith(prefix))
              ) {
                continue;
              }
              const content = fs.readFileSync(path.join(assetsDir, chunkFile), 'utf8');
              if (content.includes(check.marker)) {
                errors.push(
                  `${guard.label} static chunk closure (${entryChunk} -> ${chunkFile}) leaked ${check.name}; ${check.hint}.`
                );
                break;
              }
            }
          }
        }
      }
    }
  }

  const distHeadersPath = path.join(distDir, '_headers');
  if (!fs.existsSync(distHeadersPath) || !fs.statSync(distHeadersPath).isFile()) {
    errors.push(`Missing Cloudflare Pages headers file: ${distHeadersPath}`);
  } else {
    const distHeadersContent = fs.readFileSync(distHeadersPath, 'utf8');
    if (distHeadersContent.trim().length === 0) {
      errors.push(`Empty Cloudflare Pages headers file: ${distHeadersPath}`);
    } else if (publicHeadersPath && fs.existsSync(publicHeadersPath)) {
      const publicHeadersContent = fs.readFileSync(publicHeadersPath, 'utf8');
      if (distHeadersContent !== publicHeadersContent) {
        errors.push(`dist/_headers does not match ${publicHeadersPath}`);
      }
    }
  }

  if (audioManifestPath) {
    if (!fs.existsSync(audioManifestPath)) {
      errors.push(`Missing audio manifest file: ${audioManifestPath}`);
    } else {
      let audioManifest;
      try {
        audioManifest = JSON.parse(fs.readFileSync(audioManifestPath, 'utf8'));
      } catch (err) {
        errors.push(`Failed to parse audio manifest (${audioManifestPath}): ${err.message}`);
      }
      if (!audioManifest || typeof audioManifest !== 'object' || Array.isArray(audioManifest)) {
        errors.push(`audioManifest (${audioManifestPath}): root payload must be a JSON object`);
      } else {
        const tracks = audioManifest.tracks;
        const distAudioDir = path.join(distDir, 'audio');
        if (!tracks || typeof tracks !== 'object' || Array.isArray(tracks)) {
          errors.push(`audioManifest (${audioManifestPath}): missing required "tracks" object`);
        } else if (Object.keys(tracks).length === 0) {
          errors.push(`audioManifest (${audioManifestPath}): "tracks" object must not be empty`);
        }
        if (!fs.existsSync(distAudioDir) || !fs.statSync(distAudioDir).isDirectory()) {
          errors.push(`Missing production audio directory: ${distAudioDir}`);
        }
        const expectedAudioFiles = new Set();
        if (tracks && typeof tracks === 'object' && !Array.isArray(tracks)) {
          for (const [trackId, voices] of Object.entries(tracks)) {
            for (const voiceKey of ['male', 'female']) {
              const src = voices?.[voiceKey]?.src;
              if (typeof src !== 'string' || !src.startsWith('/audio/')) {
                errors.push(
                  `audioManifest (${trackId}.${voiceKey}): invalid or missing /audio/ src "${src}"`
                );
                continue;
              }
              const relAudio = src.slice('/audio/'.length);
              expectedAudioFiles.add(relAudio);
              const distAudioFile = path.join(distAudioDir, relAudio);
              if (!fs.existsSync(distAudioFile) || !fs.statSync(distAudioFile).isFile()) {
                errors.push(`Missing expected audio MP3 in dist/audio/: ${relAudio}`);
              } else if (fs.statSync(distAudioFile).size === 0) {
                errors.push(`Empty (0-byte) audio MP3 in dist/audio/: ${relAudio}`);
              }
            }
          }
        }
        if (fs.existsSync(distAudioDir) && fs.statSync(distAudioDir).isDirectory()) {
          const walkAudioMp3s = (dir, prefix = '') => {
            for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
              const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
              const full = path.join(dir, entry.name);
              if (entry.isDirectory()) {
                walkAudioMp3s(full, rel);
              } else if (entry.isFile() && entry.name.endsWith('.mp3')) {
                if (!expectedAudioFiles.has(rel)) {
                  errors.push(`Unexpected extra orphan MP3 in dist/audio/: ${rel}`);
                }
              }
            }
          };
          walkAudioMp3s(distAudioDir);
        }
      }
    }
  }

  // Validate dist/data/stories/ manifests against public/data/stories/
  if (publicStoriesDir) {
    if (!fs.existsSync(publicStoriesDir) || !fs.statSync(publicStoriesDir).isDirectory()) {
      errors.push(`Missing configured publicStoriesDir: ${publicStoriesDir}`);
    } else {
      const expectedStoryFiles = new Set(
        fs.readdirSync(publicStoriesDir).filter((file) => file.endsWith('.json'))
      );
      if (expectedStoryFiles.size === 0) {
        errors.push(`Configured publicStoriesDir contains 0 story JSON files: ${publicStoriesDir}`);
      }
      const distStoriesDir = path.join(distDir, 'data', 'stories');
      if (!fs.existsSync(distStoriesDir) || !fs.statSync(distStoriesDir).isDirectory()) {
        errors.push(`Missing production story manifests directory: ${distStoriesDir}`);
      } else {
        const actualStoryFiles = new Set(
          fs.readdirSync(distStoriesDir).filter((file) => file.endsWith('.json'))
        );
        if (actualStoryFiles.size !== expectedStoryFiles.size) {
          errors.push(
            `Story manifest count mismatch: dist/data/stories/ has ${actualStoryFiles.size} JSON file(s), expected ${expectedStoryFiles.size} to match public/data/stories/`
          );
        }
        for (const expectedFile of expectedStoryFiles) {
          const distFile = path.join(distStoriesDir, expectedFile);
          if (!actualStoryFiles.has(expectedFile)) {
            errors.push(`Missing story manifest in dist/data/stories/: ${expectedFile}`);
          } else if (fs.statSync(distFile).size === 0) {
            errors.push(`Empty (0-byte) story manifest in dist/data/stories/: ${expectedFile}`);
          } else {
            const distRaw = fs.readFileSync(distFile, 'utf8');
            try {
              const parsed = JSON.parse(distRaw);
              if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
                errors.push(
                  `Story manifest in dist/data/stories/${expectedFile} must be a JSON object`
                );
              }
            } catch (err) {
              errors.push(
                `Malformed JSON in dist/data/stories/${expectedFile}: ${err instanceof Error ? err.message : String(err)}`
              );
            }
            if (expectedFile !== '962-leek-road-trent-terrace.json') {
              errors.push(
                ...validatePublicArtifactIsolation({
                  label: `dist/data/stories/${expectedFile}`,
                  content: distRaw,
                })
              );
            }
            if (distRaw !== fs.readFileSync(path.join(publicStoriesDir, expectedFile), 'utf8')) {
              errors.push(
                `Story manifest in dist/data/stories/${expectedFile} drifted from public/data/stories/`
              );
            }
          }
        }
        for (const actualFile of actualStoryFiles) {
          if (!expectedStoryFiles.has(actualFile)) {
            errors.push(`Unexpected orphan story manifest in dist/data/stories/: ${actualFile}`);
          }
        }
      }
    }
  }

  // Validate PWA service worker (dist/sw.js) and SHELL_URLS precache targets
  const distSwPath = path.join(distDir, 'sw.js');
  const swExists = fs.existsSync(distSwPath) && fs.statSync(distSwPath).isFile();
  if (!swExists) {
    if (requirePwaAssets) {
      errors.push(`Missing PWA service worker: ${distSwPath}`);
    }
  } else {
    const distSwContent = fs.readFileSync(distSwPath, 'utf8');
    if (distSwContent.trim().length === 0) {
      errors.push(`Empty PWA service worker (0 bytes): ${distSwPath}`);
    } else {
      if (distSwContent.includes(SW_BUILD_CACHE_PLACEHOLDER)) {
        errors.push(
          `dist/sw.js still contains unreplaced ${SW_BUILD_CACHE_PLACEHOLDER} placeholder`
        );
      }
      if (distSwContent.includes(SW_PRECACHE_CHUNKS_PLACEHOLDER)) {
        errors.push(
          `dist/sw.js still contains unreplaced ${SW_PRECACHE_CHUNKS_PLACEHOLDER} placeholder`
        );
      }
      if (distSwContent.includes(SW_PRECACHE_TRAIL_CHUNKS_PLACEHOLDER)) {
        errors.push(
          `dist/sw.js still contains unreplaced ${SW_PRECACHE_TRAIL_CHUNKS_PLACEHOLDER} placeholder`
        );
      }
      let parsedCoreChunkUrls = [];
      const coreChunksMatch = distSwContent.match(/\bCORE_CHUNK_URLS\s*=\s*(\[[^\]]*\])/);
      if (!coreChunksMatch) {
        if (requirePwaAssets) {
          errors.push('dist/sw.js: missing non-empty CORE_CHUNK_URLS array');
        }
      } else {
        try {
          parsedCoreChunkUrls = JSON.parse(coreChunksMatch[1]);
          if (!Array.isArray(parsedCoreChunkUrls) || parsedCoreChunkUrls.length === 0) {
            errors.push('dist/sw.js: CORE_CHUNK_URLS must be a non-empty array');
          } else {
            for (const chunkUrl of parsedCoreChunkUrls) {
              const relChunk = String(chunkUrl).replace(/^\/+/, '');
              const fullChunk = path.join(distDir, relChunk);
              if (!fs.existsSync(fullChunk) || !fs.statSync(fullChunk).isFile()) {
                errors.push(`dist/sw.js CORE_CHUNK_URLS references missing asset: ${chunkUrl}`);
              } else if (fs.statSync(fullChunk).size === 0) {
                errors.push(
                  `dist/sw.js CORE_CHUNK_URLS references empty asset (0 bytes): ${chunkUrl}`
                );
              }
            }
          }
          for (const cssUrl of indexStylesheetAssets) {
            if (!parsedCoreChunkUrls.includes(cssUrl)) {
              errors.push(
                `dist/sw.js CORE_CHUNK_URLS is missing dist/index.html stylesheet: ${cssUrl}`
              );
            }
          }
          if (requirePwaAssets) {
            for (const jsUrl of initialJsAssets) {
              const normalizedJs = jsUrl.startsWith('/') ? jsUrl : `/${jsUrl.replace(/^\.\//, '')}`;
              if (!parsedCoreChunkUrls.includes(normalizedJs)) {
                errors.push(
                  `dist/sw.js CORE_CHUNK_URLS is missing initial JS asset: ${normalizedJs}`
                );
              }
            }
          }
        } catch (err) {
          errors.push(`dist/sw.js CORE_CHUNK_URLS is invalid JSON (${err.message})`);
        }
      }
      const trailChunksMatch = distSwContent.match(/\bTRAIL_CODE_CHUNK_URLS\s*=\s*(\[[^\]]*\])/);
      if (!trailChunksMatch) {
        if (requirePwaAssets) {
          errors.push('dist/sw.js: missing non-empty TRAIL_CODE_CHUNK_URLS array');
        }
      } else {
        try {
          const trailChunkUrls = JSON.parse(trailChunksMatch[1]);
          if (!Array.isArray(trailChunkUrls) || trailChunkUrls.length === 0) {
            if (requirePwaAssets) {
              errors.push('dist/sw.js: TRAIL_CODE_CHUNK_URLS must be a non-empty array');
            }
          } else {
            for (const chunkUrl of trailChunkUrls) {
              const relChunk = String(chunkUrl).replace(/^\/+/, '');
              const fullChunk = path.join(distDir, relChunk);
              if (!fs.existsSync(fullChunk) || !fs.statSync(fullChunk).isFile()) {
                errors.push(
                  `dist/sw.js TRAIL_CODE_CHUNK_URLS references missing asset: ${chunkUrl}`
                );
              } else if (fs.statSync(fullChunk).size === 0) {
                errors.push(
                  `dist/sw.js TRAIL_CODE_CHUNK_URLS references empty asset (0 bytes): ${chunkUrl}`
                );
              }
            }
            if (requirePwaAssets && path.resolve(distDir) === path.resolve(DEFAULT_DIST_DIR)) {
              const coreChunkBaseNames = (() => {
                const m = distSwContent.match(/const\s+CORE_CHUNK_URLS\s*=\s*(\[[^\n;]*\]);/);
                if (!m) return [];
                try {
                  return JSON.parse(m[1]).map((url) => path.posix.basename(String(url)));
                } catch {
                  return [];
                }
              })();
              const precachedBaseNames = [
                ...coreChunkBaseNames,
                ...trailChunkUrls.map((url) => path.posix.basename(String(url))),
              ];
              for (const prefix of TRAIL_CODE_CHUNK_PREFIXES) {
                if (
                  !precachedBaseNames.some(
                    (name) => name.startsWith(`${prefix}-`) || name.startsWith(`${prefix}.`)
                  )
                ) {
                  errors.push(
                    `dist/sw.js precache arrays are missing required trail chunk prefix "${prefix}"`
                  );
                }
              }
            }
          }
        } catch (err) {
          errors.push(`dist/sw.js TRAIL_CODE_CHUNK_URLS is invalid JSON (${err.message})`);
        }
      }
      if (requirePwaAssets && fs.existsSync(indexHtmlPath)) {
        const expectedAppHash = computeIndexHtmlCacheHash(indexHtmlPath);
        const appCacheMatch = distSwContent.match(
          /const\s+APP_CACHE\s*=\s*['"](bucknall-archive-app-[0-9a-f]{12})['"];/
        );
        if (!appCacheMatch) {
          errors.push('dist/sw.js: missing stamped APP_CACHE constant with 12-hex suffix');
        } else if (!appCacheMatch[1].endsWith(`-${expectedAppHash}`)) {
          errors.push(
            `dist/sw.js: APP_CACHE ("${appCacheMatch[1]}") does not match SHA-256 of shipped dist/index.html ("bucknall-archive-app-${expectedAppHash}")`
          );
        }
      }
      if (requirePwaAssets && audioManifestPath && fs.existsSync(audioManifestPath)) {
        const expectedAudioHash = crypto
          .createHash('sha256')
          .update(fs.readFileSync(audioManifestPath))
          .digest('hex')
          .slice(0, 8);
        const audioCacheMatch = distSwContent.match(
          /const\s+AUDIO_CACHE\s*=\s*['"](bucknall-archive-audio-v\d+(?:-[0-9a-f]{8})?)['"];/
        );
        if (!audioCacheMatch) {
          errors.push('dist/sw.js: missing AUDIO_CACHE constant');
        } else if (!audioCacheMatch[1].endsWith(`-${expectedAudioHash}`)) {
          errors.push(
            `dist/sw.js: AUDIO_CACHE ("${audioCacheMatch[1]}") does not carry expected 8-hex audioManifest.json SHA-256 suffix "-${expectedAudioHash}"`
          );
        }
      }
      if (publicSwPath && fs.existsSync(publicSwPath)) {
        const publicSwContent = fs.readFileSync(publicSwPath, 'utf8');
        if (normalizeSwCacheVersion(distSwContent) !== publicSwContent) {
          errors.push(`dist/sw.js does not match ${publicSwPath}`);
        }
      }
      const shellUrls = extractShellUrls(distSwContent);
      if (!shellUrls || shellUrls.length === 0) {
        errors.push('dist/sw.js: missing non-empty SHELL_URLS array');
      } else {
        for (const shellUrl of shellUrls) {
          const cleanUrl = shellUrl.split(/[?#]/)[0];
          const relTarget = cleanUrl === '/' ? 'index.html' : cleanUrl.replace(/^\/+/, '');
          const fullTarget = path.join(distDir, relTarget);
          if (!fs.existsSync(fullTarget) || !fs.statSync(fullTarget).isFile()) {
            errors.push(`dist/sw.js SHELL_URLS references missing asset: ${shellUrl}`);
          } else if (fs.statSync(fullTarget).size === 0) {
            errors.push(`dist/sw.js SHELL_URLS references empty asset (0 bytes): ${shellUrl}`);
          }
        }
        const installPrecacheSet = new Set([...shellUrls, ...parsedCoreChunkUrls]);
        for (const precacheUrl of installPrecacheSet) {
          const cleanUrl = String(precacheUrl).split(/[?#]/)[0];
          const relTarget = cleanUrl === '/' ? 'index.html' : cleanUrl.replace(/^\/+/, '');
          const fullTarget = path.join(distDir, relTarget);
          if (fs.existsSync(fullTarget) && fs.statSync(fullTarget).isFile()) {
            installPrecacheGzipBytes += zlib.gzipSync(fs.readFileSync(fullTarget)).byteLength;
          }
        }
        if (
          typeof maxInstallPrecacheGzipBytes === 'number' &&
          maxInstallPrecacheGzipBytes > 0 &&
          installPrecacheGzipBytes > maxInstallPrecacheGzipBytes
        ) {
          errors.push(
            `dist/sw.js install precache gzipped size (${(installPrecacheGzipBytes / 1024).toFixed(2)} KiB across ${installPrecacheSet.size} asset(s)) exceeds the ${(maxInstallPrecacheGzipBytes / 1024).toFixed(0)} KiB budget.`
          );
        } else if (
          isLowHeadroom(
            installPrecacheGzipBytes,
            maxInstallPrecacheGzipBytes,
            budgetWarningHeadroomRatio
          )
        ) {
          const headroomPct = computeHeadroomPct(
            installPrecacheGzipBytes,
            maxInstallPrecacheGzipBytes
          );
          warnings.push(
            `Low dist/sw.js install precache headroom: ${(installPrecacheGzipBytes / 1024).toFixed(2)} / ${(maxInstallPrecacheGzipBytes / 1024).toFixed(0)} KiB (${((maxInstallPrecacheGzipBytes - installPrecacheGzipBytes) / 1024).toFixed(2)} KiB remaining, ${headroomPct}% headroom across ${installPrecacheSet.size} asset(s)).`
          );
        }
      }
    }
  }

  // Validate PWA web app manifest (dist/manifest.webmanifest) and icons[].src targets
  const distManifestPath = path.join(distDir, 'manifest.webmanifest');
  const manifestExists = fs.existsSync(distManifestPath) && fs.statSync(distManifestPath).isFile();
  if (!manifestExists) {
    if (requirePwaAssets) {
      errors.push(`Missing PWA web app manifest: ${distManifestPath}`);
    }
  } else {
    try {
      const manifestRaw = fs.readFileSync(distManifestPath, 'utf8');
      errors.push(
        ...validatePublicArtifactIsolation({
          label: 'dist/manifest.webmanifest',
          content: manifestRaw,
        })
      );
      const manifest = JSON.parse(manifestRaw);
      if (!manifest || typeof manifest !== 'object' || Array.isArray(manifest)) {
        errors.push('dist/manifest.webmanifest: must be a JSON object');
      } else if (!Array.isArray(manifest.icons) || manifest.icons.length === 0) {
        errors.push('dist/manifest.webmanifest: missing non-empty icons array');
      } else {
        for (const icon of manifest.icons) {
          const iconSrc = typeof icon?.src === 'string' ? icon.src.trim() : '';
          if (!iconSrc) {
            errors.push('dist/manifest.webmanifest: icon entry missing src');
            continue;
          }
          const cleanSrc = iconSrc.split(/[?#]/)[0].replace(/^\/+/, '');
          const iconFullPath = path.join(distDir, cleanSrc);
          if (!fs.existsSync(iconFullPath) || !fs.statSync(iconFullPath).isFile()) {
            errors.push(`dist/manifest.webmanifest references missing icon: ${iconSrc}`);
          } else if (fs.statSync(iconFullPath).size === 0) {
            errors.push(`dist/manifest.webmanifest references empty icon (0 bytes): ${iconSrc}`);
          }
        }
      }
    } catch (err) {
      errors.push(`dist/manifest.webmanifest: invalid JSON (${err.message})`);
    }
  }

  const distImagesDir = path.join(distDir, 'images');
  if (fs.existsSync(distImagesDir) && fs.statSync(distImagesDir).isDirectory()) {
    const leakedRaw = findRawImagesRecursively(distImagesDir, distImagesDir);
    for (const relPath of leakedRaw) {
      errors.push(
        `Leaked raw image in dist/images/: ${relPath} (copyFilteredPublicDir() should skip raw PNG/JPG files under public/images/)`
      );
    }
  }

  const optimizedDir = path.join(distImagesDir, 'optimized');
  const distOptimizedFiles = new Set();
  if (!fs.existsSync(optimizedDir) || !fs.statSync(optimizedDir).isDirectory()) {
    errors.push(`Missing optimized derivatives directory: ${optimizedDir}`);
  } else {
    for (const entry of fs.readdirSync(optimizedDir, { withFileTypes: true })) {
      if (!entry.isFile()) continue;
      const ext = path.extname(entry.name).toLowerCase();
      if (OPTIMIZED_EXTENSIONS.has(ext)) {
        const stat = fs.statSync(path.join(optimizedDir, entry.name));
        if (stat.size === 0) {
          errors.push(
            `Empty optimized derivative (0 bytes): ${path.join(optimizedDir, entry.name)}`
          );
        } else {
          optimizedCount += 1;
          distOptimizedFiles.add(entry.name);
        }
      }
    }
    if (optimizedCount === 0) {
      errors.push(`No WebP/AVIF derivatives found in ${optimizedDir}`);
    }
    if (imageVariantsPath && fs.existsSync(imageVariantsPath)) {
      const expectedOptimized = collectExpectedOptimizedFiles(imageVariantsPath);
      for (const expectedFile of expectedOptimized) {
        if (!distOptimizedFiles.has(expectedFile)) {
          errors.push(
            `Missing expected optimized derivative in dist/images/optimized/: ${expectedFile}`
          );
        }
      }
      for (const actualFile of distOptimizedFiles) {
        if (!expectedOptimized.has(actualFile)) {
          errors.push(
            `Unexpected extra optimized derivative in dist/images/optimized/: ${actualFile}`
          );
        }
      }
    }
  }

  return {
    errors,
    warnings,
    optimizedCount,
    totalDistFiles,
    cloudflarePagesRemainingFiles,
    topDistDirectories,
    initialJsGzipBytes,
    installPrecacheGzipBytes,
    closureBudgets,
  };
}

function logBudgetBreakdowns({ topDistDirectories, closureBudgets }, writer = console.warn) {
  if (topDistDirectories.length > 0) {
    writer('Top dist/ directories by file count:');
    for (const { directory, fileCount } of topDistDirectories) {
      writer(`  - dist/${directory === '.' ? '' : `${directory}/`}: ${fileCount} file(s)`);
    }
  }
  for (const closure of closureBudgets) {
    if (closure.topChunks.length === 0) continue;
    writer(
      `Largest chunks in ${closure.label} static closure (${(closure.gzipBytes / 1024).toFixed(2)} / ${(closure.maxGzipBytes / 1024).toFixed(0)} KiB gzipped):`
    );
    for (const chunk of closure.topChunks) {
      writer(`  - ${chunk.file}: ${(chunk.gzipBytes / 1024).toFixed(2)} KiB gz`);
    }
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) {
  const targetDir = process.argv[2]
    ? path.resolve(process.cwd(), process.argv[2])
    : DEFAULT_DIST_DIR;
  const {
    errors,
    warnings,
    optimizedCount,
    totalDistFiles,
    cloudflarePagesRemainingFiles,
    topDistDirectories,
    initialJsGzipBytes,
    installPrecacheGzipBytes,
    closureBudgets,
  } = verifyDistDirectory({
    distDir: targetDir,
    publicHeadersPath:
      path.resolve(targetDir) === path.resolve(DEFAULT_DIST_DIR)
        ? DEFAULT_PUBLIC_HEADERS_PATH
        : null,
  });

  if (errors.length > 0) {
    console.error(`Dist verification failed with ${errors.length} error(s):`);
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    if (warnings.length > 0) {
      console.warn(`Dist budget warnings (${warnings.length}):`);
      for (const warning of warnings) {
        console.warn(`  - ${warning}`);
      }
    }
    logBudgetBreakdowns({ topDistDirectories, closureBudgets }, console.error);
    process.exit(1);
  }

  if (warnings.length > 0) {
    console.warn(`Dist budget warning(s) (${warnings.length}):`);
    for (const warning of warnings) {
      console.warn(`  - ${warning}`);
    }
    logBudgetBreakdowns({ topDistDirectories, closureBudgets }, console.warn);
  }

  const distFilesHeadroom = computeHeadroomPct(totalDistFiles, MAX_DIST_FILE_COUNT);
  const initialJsHeadroom = computeHeadroomPct(initialJsGzipBytes, MAX_INITIAL_JS_GZIP_BYTES);
  const precacheHeadroom = computeHeadroomPct(
    installPrecacheGzipBytes,
    MAX_INSTALL_PRECACHE_GZIP_BYTES
  );
  const closureSummary = closureBudgets
    .map(
      (c) =>
        `${c.label} ${(c.gzipBytes / 1024).toFixed(2)}/${(c.maxGzipBytes / 1024).toFixed(0)} KiB gz (${c.headroomPct}% headroom)`
    )
    .join(', ');

  console.log(
    `Dist check passed: dist/index.html, dist/_headers, ${optimizedCount} optimized WebP/AVIF derivatives, ${totalDistFiles}/${MAX_DIST_FILE_COUNT} dist/ files (${distFilesHeadroom}% headroom; ${cloudflarePagesRemainingFiles} under Cloudflare Pages' ${CLOUDFLARE_PAGES_MAX_FILE_COUNT}-file cap), ${(initialJsGzipBytes / 1000).toFixed(2)}/${(MAX_INITIAL_JS_GZIP_BYTES / 1000).toFixed(0)} kB initial JS gz (${initialJsHeadroom}% headroom), ${(installPrecacheGzipBytes / 1024).toFixed(2)}/${(MAX_INSTALL_PRECACHE_GZIP_BYTES / 1024).toFixed(0)} KiB precache gz (${precacheHeadroom}% headroom)${closureSummary ? `, ${closureSummary}` : ''}, and 0 leaked raw images.`
  );
}
