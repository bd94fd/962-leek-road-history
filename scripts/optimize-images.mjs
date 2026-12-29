import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import sharp from 'sharp';
import { mapWithConcurrency } from './lib/concurrency.mjs';
import { compactImageVariantsMap } from './lib/image-variant-hydration.mjs';
import { resolveSafeAssetPath } from './lib/safe-asset-path.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');

const DEFAULT_PUBLIC_IMAGES_DIR = path.join(ROOT, 'public', 'images');
const DEFAULT_OPTIMIZED_DIR = path.join(DEFAULT_PUBLIC_IMAGES_DIR, 'optimized');
const DEFAULT_MANIFEST_PATH = path.join(ROOT, 'src', 'data', 'imageManifest.json');
const DEFAULT_VARIANTS_PATH = path.join(ROOT, 'src', 'data', 'imageVariants.json');
const DEFAULT_HERO_VARIANT_PATH = path.join(ROOT, 'src', 'data', 'heroVariant.json');
const DEFAULT_HERO_MANIFEST_PATH = path.join(ROOT, 'src', 'data', 'heroManifest.json');
const DEFAULT_LOCAL_STORIES_PATH = path.join(ROOT, 'src', 'data', 'localStoriesIndex.ts');
const DEFAULT_EXPLORE_MEDIA_PATH = path.join(ROOT, 'src', 'data', 'exploreMedia.json');
export const DEFAULT_CACHE_PATH = path.join(
  ROOT,
  'node_modules',
  '.cache',
  'optimize-images-cache.json'
);
const HERO_FILE = 'facade_966_964_962_leek_road.png';

const LOSSLESS_DOCUMENTS = new Set([
  'epc_962_leek_road.png',
  'os_plan_964_962.png',
  'floorplan_956_cellar.png',
  'floorplan_1018.png',
  'ia_1913_john_bull_16_trent_terrace.png',
  'ia_1914_john_bull_41_trent_terrace.png',
  'ia_1925_ceramic_society_38_trent_terrace.png',
  'ia_1930_builder_trent_terrace_repairs.png',
  'michelin_1938_mayor_timmis.png',
  'tithe_1840s_finney_plots.png',
  'tna_ir132_6_bucknall.png',
  'crt_1905_d4099_3_caldon_place_bridge_girder_plan.png',
  'crt_1905_d4099_2_cauldon_bridge_raising_section.png',
  'crt_1890_1947_bw109_1_2_6_caldon_sheet1_shelton_hanley.png',
  'crt_1890_1947_bw109_1_2_6_caldon_sheet2_hanley_bucknall.png',
  'crt_1890_1947_bw109_1_2_6_caldon_sheet3_milton.png',
]);

export const THUMB_WIDTHS = [480, 800, 1200, 1600];
export const WIDER_POTTERIES_UNPINNED_THUMB_WIDTHS = [480, 800];

export function getThumbWidthsForEntry(entry) {
  return entry?.linkageScope === 'wider_potteries_unpinned'
    ? WIDER_POTTERIES_UNPINNED_THUMB_WIDTHS
    : THUMB_WIDTHS;
}
export const MAX_PHOTO_FULL_LONG_EDGE = 2400;
export const MAX_MAP_FULL_LONG_EDGE = 2800;
export const THUMB_QUALITY = 78;
export const PHOTO_FULL_QUALITY = 82;
export const WEBP_EFFORT = 6;
export const AVIF_QUALITY = 55;
export const AVIF_EFFORT = 4;
const CACHE_SCHEMA_VERSION = 8;

/**
 * Explicit, non-destructive build-time crop regions for archival plates captured
 * inside third-party browser/portal chrome (cookie banners, lightbox headers,
 * gallery rails, scrollbars, and chat widgets). Original files in public/images/
 * are never modified. Each entry guards against dimension drift via expectedWidth
 * and expectedHeight before applying the extract region.
 */
export const PORTAL_CHROME_CROPS = Object.freeze({
  'epc_962_leek_road.png': Object.freeze({
    expectedWidth: 1280,
    expectedHeight: 712,
    left: 120,
    top: 390,
    width: 1024,
    height: 322,
  }),
  'facade_966_964_962_leek_road.png': Object.freeze({
    expectedWidth: 1280,
    expectedHeight: 712,
    left: 440,
    top: 98,
    width: 760,
    height: 530,
  }),
  'os_plan_964_962.png': Object.freeze({
    expectedWidth: 1280,
    expectedHeight: 712,
    left: 440,
    top: 261,
    width: 760,
    height: 244,
  }),
  'facade_958_956_954.png': Object.freeze({
    expectedWidth: 1280,
    expectedHeight: 712,
    left: 214,
    top: 104,
    width: 852,
    height: 568,
  }),
  'rear_elevation_956.png': Object.freeze({
    expectedWidth: 1280,
    expectedHeight: 712,
    left: 214,
    top: 104,
    width: 852,
    height: 568,
  }),
  'outbuilding_956_rear_garden.png': Object.freeze({
    expectedWidth: 1280,
    expectedHeight: 712,
    left: 214,
    top: 104,
    width: 852,
    height: 568,
  }),
  'floorplan_956_cellar.png': Object.freeze({
    expectedWidth: 1280,
    expectedHeight: 820,
    left: 136,
    top: 94,
    width: 1010,
    height: 706,
  }),
  'facade_1018_end_terrace.png': Object.freeze({
    expectedWidth: 1280,
    expectedHeight: 712,
    left: 206,
    top: 65,
    width: 852,
    height: 567,
  }),
  'rear_yard_1018.png': Object.freeze({
    expectedWidth: 1280,
    expectedHeight: 712,
    left: 198,
    top: 65,
    width: 852,
    height: 567,
  }),
  'floorplan_1018.png': Object.freeze({
    expectedWidth: 1280,
    expectedHeight: 1150,
    left: 170,
    top: 105,
    width: 900,
    height: 1045,
  }),
  'osm_terrace_blocks_zoom.png': Object.freeze({
    expectedWidth: 1280,
    expectedHeight: 712,
    left: 0,
    top: 108,
    width: 1230,
    height: 560,
  }),
  'bfa_1931_epw036109_hanley.png': Object.freeze({
    expectedWidth: 1280,
    expectedHeight: 712,
    left: 344,
    top: 322,
    width: 579,
    height: 390,
  }),
  'bfa_map_sj898477_coverage.png': Object.freeze({
    expectedWidth: 1280,
    expectedHeight: 712,
    left: 63,
    top: 339,
    width: 1140,
    height: 373,
  }),
  'potteries_1950s_aerial_goodwin.png': Object.freeze({
    expectedWidth: 1280,
    expectedHeight: 712,
    left: 219,
    top: 31,
    width: 827,
    height: 649,
  }),
  'potteries_1940_os_abbey_hulton.png': Object.freeze({
    expectedWidth: 1280,
    expectedHeight: 712,
    left: 82,
    top: 28,
    width: 1102,
    height: 655,
  }),
  'ia_1914_john_bull_41_trent_terrace.png': Object.freeze({
    expectedWidth: 1280,
    expectedHeight: 712,
    left: 356,
    top: 123,
    width: 910,
    height: 423,
  }),
  'ia_1925_ceramic_society_38_trent_terrace.png': Object.freeze({
    expectedWidth: 1280,
    expectedHeight: 712,
    left: 472,
    top: 327,
    width: 625,
    height: 385,
  }),
  'michelin_1938_mayor_timmis.png': Object.freeze({
    expectedWidth: 1280,
    expectedHeight: 712,
    left: 10,
    top: 258,
    width: 480,
    height: 454,
  }),
  'tithe_1840s_finney_plots.png': Object.freeze({
    expectedWidth: 1280,
    expectedHeight: 712,
    left: 10,
    top: 550,
    width: 1250,
    height: 162,
  }),
  'tna_ir132_6_bucknall.png': Object.freeze({
    expectedWidth: 1280,
    expectedHeight: 712,
    left: 445,
    top: 448,
    width: 790,
    height: 260,
  }),
  'sabre_1951_os25k_leek_road.png': Object.freeze({
    expectedWidth: 1280,
    expectedHeight: 950,
    left: 304,
    top: 145,
    width: 380,
    height: 805,
  }),
  'sabre_1960_one_inch.png': Object.freeze({
    expectedWidth: 1280,
    expectedHeight: 950,
    left: 304,
    top: 145,
    width: 976,
    height: 702,
  }),
  'bgs_geology_st1_6at.png': Object.freeze({
    expectedWidth: 1280,
    expectedHeight: 950,
    left: 290,
    top: 323,
    width: 700,
    height: 627,
  }),
  'coal_mine_entries_2026.png': Object.freeze({
    expectedWidth: 1280,
    expectedHeight: 950,
    left: 305,
    top: 57,
    width: 669,
    height: 893,
  }),
  'coal_shallow_workings_2026.png': Object.freeze({
    expectedWidth: 1280,
    expectedHeight: 950,
    left: 305,
    top: 57,
    width: 669,
    height: 893,
  }),
});

/**
 * Resolves a validated non-destructive portal-chrome crop region for a given
 * source filename and actual pixel dimensions, or returns null when no crop is
 * configured or the source dimensions do not match the verified plate dimensions.
 */
export function resolveExplicitCrop(file, sourceWidth, sourceHeight) {
  if (typeof file !== 'string' || !Object.hasOwn(PORTAL_CHROME_CROPS, file)) {
    return null;
  }
  const spec = PORTAL_CHROME_CROPS[file];
  if (sourceWidth !== spec.expectedWidth || sourceHeight !== spec.expectedHeight) {
    return null;
  }
  if (
    spec.left < 0 ||
    spec.top < 0 ||
    spec.width <= 0 ||
    spec.height <= 0 ||
    spec.left + spec.width > sourceWidth ||
    spec.top + spec.height > sourceHeight
  ) {
    return null;
  }
  return {
    left: spec.left,
    top: spec.top,
    width: spec.width,
    height: spec.height,
  };
}

function isDarkMattePixel(r, g, b) {
  return (
    r <= 24 &&
    g <= 24 &&
    b <= 24 &&
    Math.abs(r - 14) <= 10 &&
    Math.abs(g - 14) <= 10 &&
    Math.abs(b - 14) <= 10 &&
    Math.max(r, g, b) - Math.min(r, g, b) <= 4
  );
}

/**
 * Detects uniform dark-matte (#0e0e0e) viewer borders on archival screenshots
 * while guarding genuinely dark photographs from accidental trimming.
 */
export async function detectDarkMatteCrop(inputBuffer) {
  const { data, info } = await sharp(inputBuffer)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width: w, height: h, channels: ch } = info;
  if (w < 120 || h < 120) return null;

  const readPixel = (x, y) => {
    const idx = (y * w + x) * ch;
    return [data[idx], data[idx + 1], data[idx + 2]];
  };

  const corners = [
    readPixel(0, 0),
    readPixel(w - 1, 0),
    readPixel(0, h - 1),
    readPixel(w - 1, h - 1),
  ];
  if (!corners.every(([r, g, b]) => isDarkMattePixel(r, g, b))) {
    return null;
  }

  const xStep = Math.max(1, Math.floor(w / 128));
  const rowIsMatte = (y) => {
    let total = 0;
    let matched = 0;
    for (let x = 0; x < w; x += xStep) {
      total += 1;
      const [r, g, b] = readPixel(x, y);
      if (isDarkMattePixel(r, g, b)) matched += 1;
    }
    return total > 0 && matched / total >= 0.99;
  };

  let top = 0;
  let bottom = h - 1;
  while (top < h && rowIsMatte(top)) top += 1;
  while (bottom > top && rowIsMatte(bottom)) bottom -= 1;

  const ySpan = Math.max(1, bottom - top + 1);
  const yStep = Math.max(1, Math.floor(ySpan / 128));
  const colIsMatte = (x) => {
    let total = 0;
    let matched = 0;
    for (let y = top; y <= bottom; y += yStep) {
      total += 1;
      const [r, g, b] = readPixel(x, y);
      if (isDarkMattePixel(r, g, b)) matched += 1;
    }
    return total > 0 && matched / total >= 0.99;
  };

  let left = 0;
  let right = w - 1;
  while (left < w && colIsMatte(left)) left += 1;
  while (right > left && colIsMatte(right)) right -= 1;

  const trimTop = top;
  const trimBottom = h - 1 - bottom;
  const trimLeft = left;
  const trimRight = w - 1 - right;
  const hasOppositeBorderTrim =
    (trimTop >= 4 && trimBottom >= 4) || (trimLeft >= 4 && trimRight >= 4);
  if (!hasOppositeBorderTrim) {
    return null;
  }

  const cropWidth = right - left + 1;
  const cropHeight = bottom - top + 1;
  const areaRatio = (cropWidth * cropHeight) / (w * h);
  if (cropWidth < 100 || cropHeight < 100 || areaRatio < 0.15 || areaRatio > 0.96) {
    return null;
  }

  return { left, top, width: cropWidth, height: cropHeight };
}

function sha256Hex(buffer) {
  return crypto.createHash('sha256').update(buffer).digest('hex');
}

function shortHash(buffer) {
  return sha256Hex(buffer).slice(0, 8);
}

export function getDefaultConcurrency() {
  const available = typeof os.availableParallelism === 'function' ? os.availableParallelism() : 4;
  return Math.max(1, Math.min(available, 4));
}

export function parseArgs(argv) {
  const opts = {
    concurrency: getDefaultConcurrency(),
    force: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--force') {
      opts.force = true;
    } else if (arg === '--concurrency' || arg.startsWith('--concurrency=')) {
      const rawValue = arg.includes('=') ? arg.slice('--concurrency='.length) : argv[++i];
      if (rawValue === undefined || !/^\d+$/.test(rawValue)) {
        throw new Error(
          `Invalid --concurrency value "${rawValue ?? ''}": expected an integer >= 1`
        );
      }
      const parsed = Number.parseInt(rawValue, 10);
      if (!Number.isInteger(parsed) || parsed < 1) {
        throw new Error(`Invalid --concurrency value "${rawValue}": expected an integer >= 1`);
      }
      opts.concurrency = parsed;
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  return opts;
}

function buildEncodingConfig(profile, options = {}) {
  return {
    profile,
    photoFullQuality: PHOTO_FULL_QUALITY,
    thumbQuality: THUMB_QUALITY,
    webpEffort: WEBP_EFFORT,
    avifQuality: AVIF_QUALITY,
    avifEffort: AVIF_EFFORT,
    thumbWidths: options.thumbWidths ?? THUMB_WIDTHS,
    maxFullLongEdge: options.maxFullLongEdge ?? null,
    autoTrimDarkMatte: profile === 'photo' && !options.disableAutoTrim,
    ...(options.explicitCrop ? { explicitCrop: options.explicitCrop } : {}),
    ...(options.focalPosition ? { focalPosition: options.focalPosition } : {}),
  };
}

function loadCache(cachePath) {
  if (!cachePath || !fs.existsSync(cachePath)) {
    return { version: CACHE_SCHEMA_VERSION, entries: {} };
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(cachePath, 'utf8'));
    if (
      parsed &&
      parsed.version === CACHE_SCHEMA_VERSION &&
      parsed.entries &&
      typeof parsed.entries === 'object'
    ) {
      return parsed;
    }
  } catch {
    // Ignore corrupt cache and rebuild cleanly
  }
  return { version: CACHE_SCHEMA_VERSION, entries: {} };
}

function extractDerivativePaths(record) {
  const paths = [];
  if (record.full) paths.push({ key: 'full', rel: record.full });
  if (record.thumbNative) paths.push({ key: 'thumbNative', rel: record.thumbNative });
  if (record.w480) paths.push({ key: 'w480', rel: record.w480 });
  if (record.w640) paths.push({ key: 'w640', rel: record.w640 });
  if (record.w800) paths.push({ key: 'w800', rel: record.w800 });
  if (record.w1200) paths.push({ key: 'w1200', rel: record.w1200 });
  if (record.w1600) paths.push({ key: 'w1600', rel: record.w1600 });
  if (record.avif && typeof record.avif === 'object') {
    if (record.avif.full) paths.push({ key: 'avifFull', rel: record.avif.full });
    if (record.avif.thumbNative) {
      paths.push({ key: 'avifThumbNative', rel: record.avif.thumbNative });
    }
    if (record.avif.w480) paths.push({ key: 'avifW480', rel: record.avif.w480 });
    if (record.avif.w640) paths.push({ key: 'avifW640', rel: record.avif.w640 });
    if (record.avif.w800) paths.push({ key: 'avifW800', rel: record.avif.w800 });
    if (record.avif.w1200) paths.push({ key: 'avifW1200', rel: record.avif.w1200 });
    if (record.avif.w1600) paths.push({ key: 'avifW1600', rel: record.avif.w1600 });
  }
  return paths;
}

async function tryReuseCachedEntry(cachedEntry, sourceSha256, encodingConfig, optimizedDir) {
  if (!cachedEntry || cachedEntry.sourceSha256 !== sourceSha256) {
    return null;
  }
  if (JSON.stringify(cachedEntry.encodingConfig) !== JSON.stringify(encodingConfig)) {
    return null;
  }
  if (!cachedEntry.record || typeof cachedEntry.record !== 'object' || !cachedEntry.record.full) {
    return null;
  }

  const derivatives = extractDerivativePaths(cachedEntry.record);
  const generatedFilenames = [];
  const sizesByKey = {};

  for (const { key, rel } of derivatives) {
    if (typeof rel !== 'string' || !rel.startsWith('/images/optimized/')) {
      return null;
    }
    const filename = rel.slice('/images/optimized/'.length);
    const fullPath = path.join(optimizedDir, filename);
    try {
      const stat = await fs.promises.stat(fullPath);
      if (!stat.isFile() || stat.size <= 0) {
        return null;
      }
      generatedFilenames.push(filename);
      sizesByKey[key] = stat.size;
    } catch {
      return null;
    }
  }

  return {
    record: cachedEntry.record,
    generatedFilenames,
    fullBytes: sizesByKey.full,
    bytes480: sizesByKey.w480 ?? sizesByKey.full,
    bytes800: sizesByKey.w800 ?? sizesByKey.full,
    bytes1600: sizesByKey.w1600 ?? sizesByKey.full,
  };
}

export function extractExploreHeroFiles(localStoriesContent) {
  const files = new Set();
  for (const match of localStoriesContent.matchAll(/\bheroImageFile\s*:\s*['"]([^'"]+)['"]/g)) {
    files.add(match[1]);
  }
  return [...files].sort((a, b) => a.localeCompare(b));
}

export async function optimizeImages(options = {}) {
  const {
    publicImagesDir = DEFAULT_PUBLIC_IMAGES_DIR,
    optimizedDir = DEFAULT_OPTIMIZED_DIR,
    manifestPath = DEFAULT_MANIFEST_PATH,
    variantsPath = DEFAULT_VARIANTS_PATH,
    heroVariantPath = DEFAULT_HERO_VARIANT_PATH,
    heroManifestPath = options.manifestPath ? null : DEFAULT_HERO_MANIFEST_PATH,
    localStoriesPath = options.manifestPath ? null : DEFAULT_LOCAL_STORIES_PATH,
    exploreMediaPath = options.manifestPath ? null : DEFAULT_EXPLORE_MEDIA_PATH,
    cachePath = DEFAULT_CACHE_PATH,
    heroFile = HERO_FILE,
    concurrency = getDefaultConcurrency(),
    force = false,
    silent = false,
  } = options;

  if (!Number.isInteger(concurrency) || concurrency < 1) {
    throw new Error(`Invalid concurrency "${concurrency}": expected an integer >= 1`);
  }

  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  if (!Array.isArray(manifest) || manifest.length === 0) {
    throw new Error('src/data/imageManifest.json must be a non-empty array');
  }

  await fs.promises.mkdir(optimizedDir, { recursive: true });
  const cache = force ? { version: CACHE_SCHEMA_VERSION, entries: {} } : loadCache(cachePath);

  const entryResults = await mapWithConcurrency(manifest, concurrency, async (entry) => {
    const file = entry.file;
    const inputPath = resolveSafeAssetPath(publicImagesDir, file);

    let stat;
    try {
      stat = await fs.promises.stat(inputPath);
    } catch {
      throw new Error(`Missing source image: public/images/${file}`);
    }

    const baseName = path.parse(file).name;
    const isLossless = LOSSLESS_DOCUMENTS.has(file);
    const profile = isLossless ? 'document-lossless' : 'photo';
    const focalPosition =
      typeof entry.focalPosition === 'string' && entry.focalPosition.trim()
        ? entry.focalPosition.trim()
        : undefined;
    const disableAutoTrim = Boolean(entry.disableAutoTrim);
    const entryThumbWidths = getThumbWidthsForEntry(entry);
    const maxFullLongEdge = isLossless
      ? null
      : entry.category === 'Maps & Aerials'
        ? MAX_MAP_FULL_LONG_EDGE
        : MAX_PHOTO_FULL_LONG_EDGE;
    const cachedEntry = cache.entries[file];

    // Stat fast path: avoid reading, hashing, and decoding unchanged source files
    if (
      !force &&
      cachedEntry &&
      cachedEntry.sourceSize === stat.size &&
      cachedEntry.sourceMtimeMs === stat.mtimeMs &&
      Number.isInteger(cachedEntry.sourceWidth) &&
      cachedEntry.sourceWidth > 0 &&
      Number.isInteger(cachedEntry.sourceHeight) &&
      cachedEntry.sourceHeight > 0
    ) {
      const fastExplicitCrop = disableAutoTrim
        ? null
        : resolveExplicitCrop(file, cachedEntry.sourceWidth, cachedEntry.sourceHeight);
      const fastEncodingConfig = buildEncodingConfig(profile, {
        focalPosition,
        disableAutoTrim,
        explicitCrop: fastExplicitCrop,
        maxFullLongEdge,
        thumbWidths: entryThumbWidths,
      });
      const reused = await tryReuseCachedEntry(
        cachedEntry,
        cachedEntry.sourceSha256,
        fastEncodingConfig,
        optimizedDir
      );
      if (reused) {
        return {
          file,
          originalBytes: stat.size,
          cached: true,
          sourceSha256: cachedEntry.sourceSha256,
          sourceSize: stat.size,
          sourceMtimeMs: stat.mtimeMs,
          sourceWidth: cachedEntry.sourceWidth,
          sourceHeight: cachedEntry.sourceHeight,
          encodingConfig: fastEncodingConfig,
          ...reused,
        };
      }
    }

    let inputBuffer;
    try {
      inputBuffer = await fs.promises.readFile(inputPath);
    } catch {
      throw new Error(`Missing source image: public/images/${file}`);
    }

    const originalBytes = inputBuffer.length;
    const sourceSha256 = sha256Hex(inputBuffer);
    const metadata = await sharp(inputBuffer).metadata();
    if (!metadata.width || !metadata.height) {
      throw new Error(`Could not determine dimensions for public/images/${file}`);
    }
    const explicitCrop = disableAutoTrim
      ? null
      : resolveExplicitCrop(file, metadata.width, metadata.height);
    const encodingConfig = buildEncodingConfig(profile, {
      focalPosition,
      disableAutoTrim,
      explicitCrop,
      maxFullLongEdge,
      thumbWidths: entryThumbWidths,
    });

    if (!force) {
      const reused = await tryReuseCachedEntry(
        cachedEntry,
        sourceSha256,
        encodingConfig,
        optimizedDir
      );
      if (reused) {
        return {
          file,
          originalBytes,
          cached: true,
          sourceSha256,
          sourceSize: stat.size,
          sourceMtimeMs: stat.mtimeMs,
          sourceWidth: metadata.width,
          sourceHeight: metadata.height,
          encodingConfig,
          ...reused,
        };
      }
    }

    const cropRegion =
      explicitCrop ??
      (profile === 'photo' && !disableAutoTrim ? await detectDarkMatteCrop(inputBuffer) : null);
    const basePipeline = cropRegion ? sharp(inputBuffer).extract(cropRegion) : sharp(inputBuffer);

    const rawWidth = cropRegion ? cropRegion.width : metadata.width;
    const rawHeight = cropRegion ? cropRegion.height : metadata.height;
    const shouldCapFull =
      maxFullLongEdge !== null && Math.max(rawWidth, rawHeight) > maxFullLongEdge;
    const fullPipeline = shouldCapFull
      ? basePipeline.clone().resize({
          width: maxFullLongEdge,
          height: maxFullLongEdge,
          fit: 'inside',
          withoutEnlargement: true,
        })
      : basePipeline.clone();

    const fullWebpTask = fullPipeline
      .clone()
      .webp(
        isLossless
          ? { lossless: true, effort: WEBP_EFFORT }
          : { quality: PHOTO_FULL_QUALITY, effort: WEBP_EFFORT }
      )
      .toBuffer({ resolveWithObject: true })
      .then(async ({ data: buffer, info }) => {
        const filename = `${baseName}.full.${shortHash(buffer)}.webp`;
        await fs.promises.writeFile(path.join(optimizedDir, filename), buffer);
        return { filename, bytes: buffer.length, width: info.width, height: info.height };
      });

    const cappedWidth = shouldCapFull
      ? Math.round(rawWidth * (maxFullLongEdge / Math.max(rawWidth, rawHeight)))
      : rawWidth;
    const needsThumbNative = isLossless && cappedWidth <= 1600;
    const needsFullAvif = !isLossless;

    const fullAvifTask = needsFullAvif
      ? fullPipeline
          .clone()
          .avif({ quality: AVIF_QUALITY, effort: AVIF_EFFORT })
          .toBuffer()
          .then(async (buffer) => {
            const filename = `${baseName}.full.${shortHash(buffer)}.avif`;
            await fs.promises.writeFile(path.join(optimizedDir, filename), buffer);
            return { filename, bytes: buffer.length };
          })
      : Promise.resolve(null);

    const thumbNativeWebpTask = needsThumbNative
      ? basePipeline
          .clone()
          .webp({ quality: THUMB_QUALITY, effort: WEBP_EFFORT })
          .toBuffer()
          .then(async (buffer) => {
            const filename = `${baseName}.thumb.${shortHash(buffer)}.webp`;
            await fs.promises.writeFile(path.join(optimizedDir, filename), buffer);
            return { filename, bytes: buffer.length };
          })
      : Promise.resolve(null);

    const thumbNativeAvifTask = needsThumbNative
      ? basePipeline
          .clone()
          .avif({ quality: AVIF_QUALITY, effort: AVIF_EFFORT })
          .toBuffer()
          .then(async (buffer) => {
            const filename = `${baseName}.thumb.${shortHash(buffer)}.avif`;
            await fs.promises.writeFile(path.join(optimizedDir, filename), buffer);
            return { filename, bytes: buffer.length };
          })
      : Promise.resolve(null);

    const thumbWidthsForImage = entryThumbWidths.filter(
      (targetWidth) => cappedWidth > targetWidth && !(targetWidth === 480 && cappedWidth <= 640)
    );
    const thumbWebpTasks = thumbWidthsForImage.map((targetWidth) =>
      basePipeline
        .clone()
        .resize({ width: targetWidth, withoutEnlargement: true })
        .webp({ quality: THUMB_QUALITY, effort: WEBP_EFFORT })
        .toBuffer()
        .then(async (buffer) => {
          const filename = `${baseName}.${targetWidth}w.${shortHash(buffer)}.webp`;
          await fs.promises.writeFile(path.join(optimizedDir, filename), buffer);
          return { format: 'webp', targetWidth, filename, bytes: buffer.length };
        })
    );

    const thumbAvifTasks = thumbWidthsForImage.map((targetWidth) =>
      basePipeline
        .clone()
        .resize({ width: targetWidth, withoutEnlargement: true })
        .avif({ quality: AVIF_QUALITY, effort: AVIF_EFFORT })
        .toBuffer()
        .then(async (buffer) => {
          const filename = `${baseName}.${targetWidth}w.${shortHash(buffer)}.avif`;
          await fs.promises.writeFile(path.join(optimizedDir, filename), buffer);
          return { format: 'avif', targetWidth, filename, bytes: buffer.length };
        })
    );

    const [fullResult, fullAvifResult, thumbNativeResult, thumbNativeAvifResult, ...thumbResults] =
      await Promise.all([
        fullWebpTask,
        fullAvifTask,
        thumbNativeWebpTask,
        thumbNativeAvifTask,
        ...thumbWebpTasks,
        ...thumbAvifTasks,
      ]);

    const avifRecord = {};

    const record = {
      width: fullResult.width,
      height: fullResult.height,
      profile,
      ...(focalPosition ? { focalPosition } : {}),
      full: `/images/optimized/${fullResult.filename}`,
    };

    const generatedFilenames = [fullResult.filename];
    if (fullAvifResult) {
      avifRecord.full = `/images/optimized/${fullAvifResult.filename}`;
      generatedFilenames.push(fullAvifResult.filename);
    }
    if (thumbNativeResult) {
      record.thumbNative = `/images/optimized/${thumbNativeResult.filename}`;
      generatedFilenames.push(thumbNativeResult.filename);
    }
    if (thumbNativeAvifResult) {
      avifRecord.thumbNative = `/images/optimized/${thumbNativeAvifResult.filename}`;
      generatedFilenames.push(thumbNativeAvifResult.filename);
    }

    let bytes480 = thumbNativeResult?.bytes ?? fullResult.bytes;
    let bytes800 = thumbNativeResult?.bytes ?? fullResult.bytes;
    let bytes1600 = thumbNativeResult?.bytes ?? fullResult.bytes;

    for (const thumb of thumbResults) {
      generatedFilenames.push(thumb.filename);
      const rel = `/images/optimized/${thumb.filename}`;
      const target = thumb.format === 'avif' ? avifRecord : record;
      if (thumb.targetWidth === 480) {
        target.w480 = rel;
        if (thumb.format === 'webp') bytes480 = thumb.bytes;
      } else if (thumb.targetWidth === 640) {
        target.w640 = rel;
      } else if (thumb.targetWidth === 800) {
        target.w800 = rel;
        if (thumb.format === 'webp') bytes800 = thumb.bytes;
      } else if (thumb.targetWidth === 1200) {
        target.w1200 = rel;
      } else if (thumb.targetWidth === 1600) {
        target.w1600 = rel;
        if (thumb.format === 'webp') bytes1600 = thumb.bytes;
      }
    }

    record.avif = avifRecord;

    return {
      file,
      originalBytes,
      cached: false,
      sourceSha256,
      sourceSize: stat.size,
      sourceMtimeMs: stat.mtimeMs,
      sourceWidth: metadata.width,
      sourceHeight: metadata.height,
      encodingConfig,
      record,
      generatedFilenames,
      fullBytes: fullResult.bytes,
      bytes480,
      bytes800,
      bytes1600,
    };
  });

  const variants = {};
  const generatedFiles = new Set();
  const nextCacheEntries = {};
  let totalOriginalBytes = 0;
  let totalFullWebpBytes = 0;
  let total480Bytes = 0;
  let total800Bytes = 0;
  let total1600Bytes = 0;
  let cachedCount = 0;
  let encodedCount = 0;

  for (const res of entryResults) {
    variants[res.file] = res.record;
    for (const filename of res.generatedFilenames) {
      generatedFiles.add(filename);
    }
    nextCacheEntries[res.file] = {
      sourceSha256: res.sourceSha256,
      sourceSize: res.sourceSize,
      sourceMtimeMs: res.sourceMtimeMs,
      sourceWidth: res.sourceWidth,
      sourceHeight: res.sourceHeight,
      encodingConfig: res.encodingConfig,
      record: res.record,
    };
    totalOriginalBytes += res.originalBytes;
    totalFullWebpBytes += res.fullBytes;
    total480Bytes += res.bytes480;
    total800Bytes += res.bytes800;
    total1600Bytes += res.bytes1600;
    if (res.cached) cachedCount += 1;
    else encodedCount += 1;
  }

  // Prune stale files in public/images/optimized/
  let prunedCount = 0;
  for (const existing of await fs.promises.readdir(optimizedDir)) {
    if (!generatedFiles.has(existing)) {
      await fs.promises.unlink(path.join(optimizedDir, existing));
      prunedCount += 1;
    }
  }

  // Deterministic sorted output for src/data/imageVariants.json (compact hash-only format)
  const sortedVariants = Object.fromEntries(
    Object.entries(variants).sort(([a], [b]) => a.localeCompare(b))
  );
  const compactSortedVariants = compactImageVariantsMap(sortedVariants);
  await fs.promises.writeFile(
    variantsPath,
    `${JSON.stringify(compactSortedVariants, null, 2)}\n`,
    'utf8'
  );

  if (!sortedVariants[heroFile]) {
    throw new Error(`Hero image "${heroFile}" not found in manifest`);
  }
  await fs.promises.writeFile(
    heroVariantPath,
    `${JSON.stringify(sortedVariants[heroFile], null, 2)}\n`,
    'utf8'
  );

  if (heroManifestPath) {
    const heroEntry = manifest.find((entry) => entry.file === heroFile);
    if (!heroEntry) {
      throw new Error(`Hero manifest entry "${heroFile}" not found in manifest`);
    }
    await fs.promises.writeFile(
      heroManifestPath,
      `${JSON.stringify(heroEntry, null, 2)}\n`,
      'utf8'
    );
  }

  if (exploreMediaPath && localStoriesPath && fs.existsSync(localStoriesPath)) {
    const localStoriesContent = await fs.promises.readFile(localStoriesPath, 'utf8');
    const exploreFiles = extractExploreHeroFiles(localStoriesContent);
    const manifestByFile = new Map(manifest.map((entry) => [entry.file, entry]));
    const exploreMedia = {};
    for (const file of exploreFiles) {
      const entry = manifestByFile.get(file);
      const variant = sortedVariants[file];
      if (!entry || !variant) {
        throw new Error(`Explore media file "${file}" missing from imageManifest/imageVariants`);
      }
      exploreMedia[file] = {
        file: entry.file,
        alt: entry.alt,
        variant,
      };
    }
    await fs.promises.writeFile(
      exploreMediaPath,
      `${JSON.stringify(exploreMedia, null, 2)}\n`,
      'utf8'
    );
  }

  let landingHeroFile = null;
  let landingHeroAvifSrcSet = null;
  if (localStoriesPath && fs.existsSync(localStoriesPath)) {
    const localStoriesContent = await fs.promises.readFile(localStoriesPath, 'utf8');
    const summaryIdx = localStoriesContent.indexOf('STORY_SUMMARY_BASES');
    const storiesIdx =
      summaryIdx >= 0 ? summaryIdx : localStoriesContent.indexOf('export const LOCAL_STORIES');
    const storiesSlice =
      storiesIdx >= 0 ? localStoriesContent.slice(storiesIdx) : localStoriesContent;
    const firstMatch = storiesSlice.match(/heroImageFile:\s*['"]([^'"]+)['"]/);
    if (firstMatch) {
      landingHeroFile = firstMatch[1];
      const landingVariant = sortedVariants[landingHeroFile];
      const avif = landingVariant?.avif;
      if (landingVariant && avif) {
        const parts = [];
        if (avif.w480) parts.push(`${avif.w480} 480w`);
        if (avif.w640) parts.push(`${avif.w640} 640w`);
        if (avif.w800) parts.push(`${avif.w800} 800w`);
        if (avif.w1200) parts.push(`${avif.w1200} 1200w`);
        if (avif.w1600) parts.push(`${avif.w1600} 1600w`);
        const maxUrl = avif.thumbNative ?? avif.full;
        if (maxUrl) parts.push(`${maxUrl} ${landingVariant.width}w`);
        if (parts.length > 0) {
          landingHeroAvifSrcSet = parts.join(', ');
        }
      }
    }
  }

  if (cachePath) {
    await fs.promises.mkdir(path.dirname(cachePath), { recursive: true });
    const sortedCacheEntries = Object.fromEntries(
      Object.entries(nextCacheEntries).sort(([a], [b]) => a.localeCompare(b))
    );
    await fs.promises.writeFile(
      cachePath,
      `${JSON.stringify({ version: CACHE_SCHEMA_VERSION, entries: sortedCacheEntries }, null, 2)}\n`,
      'utf8'
    );
  }

  const summary = {
    imageCount: manifest.length,
    derivativeCount: generatedFiles.size,
    cachedCount,
    encodedCount,
    prunedCount,
    concurrency,
    totalOriginalBytes,
    totalFullWebpBytes,
    total480Bytes,
    total800Bytes,
    total1600Bytes,
    landingHeroFile,
    landingHeroAvifSrcSet,
    variants: sortedVariants,
  };

  if (!silent) {
    const mb = (bytes) => (bytes / (1024 * 1024)).toFixed(2);
    console.log(
      `Optimized ${manifest.length} images (${encodedCount} encoded, ${cachedCount} cached, concurrency=${concurrency}) -> ${generatedFiles.size} WebP + AVIF derivatives in public/images/optimized/ (pruned ${prunedCount} stale).`
    );
    console.log(
      `Size summary: originals ${mb(totalOriginalBytes)} MiB | full WebP ${mb(totalFullWebpBytes)} MiB | 1600w set ${mb(total1600Bytes)} MiB | 800w set ${mb(total800Bytes)} MiB | 480w set ${mb(total480Bytes)} MiB`
    );
    console.log(`Hero variant: ${JSON.stringify(sortedVariants[heroFile])}`);
    if (landingHeroFile && landingHeroAvifSrcSet) {
      console.log(
        `Explore landing hero (${landingHeroFile}) AVIF imagesrcset: ${landingHeroAvifSrcSet}`
      );
    }
  }

  return summary;
}

if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) {
  const opts = parseArgs(process.argv.slice(2));
  optimizeImages(opts).catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
