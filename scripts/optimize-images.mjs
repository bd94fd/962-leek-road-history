import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { mapWithConcurrency } from './lib/concurrency.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const DEFAULT_PUBLIC_IMAGES_DIR = path.join(ROOT, 'public', 'images');
const DEFAULT_OPTIMIZED_DIR = path.join(DEFAULT_PUBLIC_IMAGES_DIR, 'optimized');
const DEFAULT_MANIFEST_PATH = path.join(ROOT, 'src', 'data', 'imageManifest.json');
const DEFAULT_VARIANTS_PATH = path.join(ROOT, 'src', 'data', 'imageVariants.json');
const DEFAULT_HERO_VARIANT_PATH = path.join(ROOT, 'src', 'data', 'heroVariant.json');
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
]);

export const THUMB_WIDTHS = [480, 800, 1600];
export const THUMB_QUALITY = 78;
export const PHOTO_FULL_QUALITY = 82;
export const WEBP_EFFORT = 6;
const CACHE_SCHEMA_VERSION = 1;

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

function buildEncodingConfig(profile) {
  return {
    profile,
    photoFullQuality: PHOTO_FULL_QUALITY,
    thumbQuality: THUMB_QUALITY,
    webpEffort: WEBP_EFFORT,
    thumbWidths: THUMB_WIDTHS,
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
  if (record.w480) paths.push({ key: 'w480', rel: record.w480 });
  if (record.w800) paths.push({ key: 'w800', rel: record.w800 });
  if (record.w1600) paths.push({ key: 'w1600', rel: record.w1600 });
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

export async function optimizeImages(options = {}) {
  const {
    publicImagesDir = DEFAULT_PUBLIC_IMAGES_DIR,
    optimizedDir = DEFAULT_OPTIMIZED_DIR,
    manifestPath = DEFAULT_MANIFEST_PATH,
    variantsPath = DEFAULT_VARIANTS_PATH,
    heroVariantPath = DEFAULT_HERO_VARIANT_PATH,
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
    const inputPath = path.join(publicImagesDir, file);

    let inputBuffer;
    try {
      inputBuffer = await fs.promises.readFile(inputPath);
    } catch {
      throw new Error(`Missing source image: public/images/${file}`);
    }

    const originalBytes = inputBuffer.length;
    const sourceSha256 = sha256Hex(inputBuffer);
    const baseName = path.parse(file).name;
    const isLossless = LOSSLESS_DOCUMENTS.has(file);
    const profile = isLossless ? 'document-lossless' : 'photo';
    const encodingConfig = buildEncodingConfig(profile);

    if (!force) {
      const reused = await tryReuseCachedEntry(
        cache.entries[file],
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
          encodingConfig,
          ...reused,
        };
      }
    }

    const basePipeline = sharp(inputBuffer);
    const metadata = await basePipeline.metadata();
    if (!metadata.width || !metadata.height) {
      throw new Error(`Could not determine dimensions for public/images/${file}`);
    }

    const { width, height } = metadata;

    const fullTask = basePipeline
      .clone()
      .webp(
        isLossless
          ? { lossless: true, effort: WEBP_EFFORT }
          : { quality: PHOTO_FULL_QUALITY, effort: WEBP_EFFORT }
      )
      .toBuffer()
      .then(async (buffer) => {
        const filename = `${baseName}.full.${shortHash(buffer)}.webp`;
        await fs.promises.writeFile(path.join(optimizedDir, filename), buffer);
        return { filename, bytes: buffer.length };
      });

    const thumbTasks = THUMB_WIDTHS.filter((targetWidth) => width > targetWidth).map(
      (targetWidth) =>
        basePipeline
          .clone()
          .resize({ width: targetWidth, withoutEnlargement: true })
          .webp({ quality: THUMB_QUALITY, effort: WEBP_EFFORT })
          .toBuffer()
          .then(async (buffer) => {
            const filename = `${baseName}.${targetWidth}w.${shortHash(buffer)}.webp`;
            await fs.promises.writeFile(path.join(optimizedDir, filename), buffer);
            return { targetWidth, filename, bytes: buffer.length };
          })
    );

    const [fullResult, ...thumbResults] = await Promise.all([fullTask, ...thumbTasks]);

    const record = {
      width,
      height,
      profile,
      full: `/images/optimized/${fullResult.filename}`,
    };

    const generatedFilenames = [fullResult.filename];
    let bytes480 = fullResult.bytes;
    let bytes800 = fullResult.bytes;
    let bytes1600 = fullResult.bytes;

    for (const thumb of thumbResults) {
      generatedFilenames.push(thumb.filename);
      if (thumb.targetWidth === 480) {
        record.w480 = `/images/optimized/${thumb.filename}`;
        bytes480 = thumb.bytes;
      } else if (thumb.targetWidth === 800) {
        record.w800 = `/images/optimized/${thumb.filename}`;
        bytes800 = thumb.bytes;
      } else if (thumb.targetWidth === 1600) {
        record.w1600 = `/images/optimized/${thumb.filename}`;
        bytes1600 = thumb.bytes;
      }
    }

    return {
      file,
      originalBytes,
      cached: false,
      sourceSha256,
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

  // Deterministic sorted output for src/data/imageVariants.json
  const sortedVariants = Object.fromEntries(
    Object.entries(variants).sort(([a], [b]) => a.localeCompare(b))
  );
  await fs.promises.writeFile(
    variantsPath,
    `${JSON.stringify(sortedVariants, null, 2)}\n`,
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
    variants: sortedVariants,
  };

  if (!silent) {
    const mb = (bytes) => (bytes / (1024 * 1024)).toFixed(2);
    console.log(
      `Optimized ${manifest.length} images (${encodedCount} encoded, ${cachedCount} cached, concurrency=${concurrency}) -> ${generatedFiles.size} WebP derivatives in public/images/optimized/ (pruned ${prunedCount} stale).`
    );
    console.log(
      `Size summary: originals ${mb(totalOriginalBytes)} MiB | full WebP ${mb(totalFullWebpBytes)} MiB | 1600w set ${mb(total1600Bytes)} MiB | 800w set ${mb(total800Bytes)} MiB | 480w set ${mb(total480Bytes)} MiB`
    );
    console.log(`Hero variant: ${JSON.stringify(sortedVariants[heroFile])}`);
  }

  return summary;
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const opts = parseArgs(process.argv.slice(2));
  optimizeImages(opts).catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
