import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { mapWithConcurrency } from './lib/concurrency.mjs';
import { readBoundedResponseBuffer, readBoundedResponseText } from './lib/http-body.mjs';
import { resolveSafeAssetPath } from './lib/safe-asset-path.mjs';
import { syncDossierCaptions } from './sync-dossier-captions.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');

export const PASTTRACK_CATALOG_PATH = path.join(ROOT, 'src', 'data', 'pastTrackSources.json');
export const MANIFEST_PATH = path.join(ROOT, 'src', 'data', 'imageManifest.json');
export const PUBLIC_IMAGES_DIR = path.join(ROOT, 'public', 'images');

export const ALLOWED_PAGE_HOSTS = new Set([
  'www.search.staffspasttrack.org.uk',
  'potteries.staffspasttrack.org.uk',
]);
export const ALLOWED_CDN_HOSTS = new Set(['cdn.staffordshire.gov.uk']);
export const REQUEST_DELAY_MS = 350;
export const DEFAULT_DOWNLOAD_CONCURRENCY = 4;
export const REQUEST_TIMEOUT_MS = 30_000;
export const MAX_DOWNLOAD_BYTES = 25 * 1024 * 1024;
export const MAX_PAGE_HTML_BYTES = 2 * 1024 * 1024;
export const MAX_INPUT_PIXELS = 100_000_000;
export const MAX_REDIRECTS = 3;

const USER_AGENT =
  '962-leek-road-history-asset-sync/1.0 (+https://github.com/bd94fd/962-leek-road-history)';
const REDIRECT_STATUSES = new Set([301, 302, 303, 307, 308]);

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

class PastTrackUrlError extends Error {
  constructor(message) {
    super(message);
    this.name = 'PastTrackUrlError';
  }
}

export function validatePastTrackUrl(rawUrl, allowedHosts) {
  const normalized = String(rawUrl || '')
    .trim()
    .replace(/^\/\//, 'https://');
  let parsed;
  try {
    parsed = new URL(normalized);
  } catch {
    throw new PastTrackUrlError(`Invalid URL "${rawUrl}"`);
  }
  if (parsed.protocol !== 'https:') {
    throw new PastTrackUrlError(
      `Disallowed URL scheme "${parsed.protocol}" for "${parsed.toString()}": only https: is permitted`
    );
  }
  if (parsed.username || parsed.password) {
    throw new PastTrackUrlError(
      `Disallowed credentials in URL "${parsed.origin}${parsed.pathname}"`
    );
  }
  const hostname = parsed.hostname.toLowerCase();
  if (!allowedHosts.has(hostname)) {
    throw new PastTrackUrlError(
      `Disallowed host "${hostname}": expected one of [${[...allowedHosts].join(', ')}]`
    );
  }
  if (/\/watermark\//i.test(parsed.pathname)) {
    throw new PastTrackUrlError(`Refusing watermarked Past Track asset URL "${parsed.toString()}"`);
  }
  return parsed.toString();
}

export function extractOgImageUrl(html) {
  const text = String(html || '');
  const match =
    text.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i) ??
    text.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i);
  if (!match?.[1]) {
    throw new Error('Could not locate og:image meta tag on Past Track Details page');
  }
  return validatePastTrackUrl(match[1], ALLOWED_CDN_HOSTS);
}

export async function fetchWithRetry(
  url,
  attempts = 3,
  fetchImpl = fetch,
  { allowedHosts = ALLOWED_PAGE_HOSTS, maxRedirects = MAX_REDIRECTS } = {}
) {
  const validatedInitialUrl = validatePastTrackUrl(url, allowedHosts);
  let lastErr = null;

  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      let currentUrl = validatedInitialUrl;
      let res = null;

      for (let redirectCount = 0; redirectCount <= maxRedirects; redirectCount += 1) {
        res = await fetchImpl(currentUrl, {
          headers: { 'User-Agent': USER_AGENT },
          redirect: 'manual',
          signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
        });

        if (!REDIRECT_STATUSES.has(res.status)) {
          break;
        }

        const location = res.headers?.get?.('location');
        if (!location) {
          throw new PastTrackUrlError(
            `Redirect HTTP ${res.status} for ${currentUrl} without Location header`
          );
        }
        if (redirectCount === maxRedirects) {
          throw new PastTrackUrlError(
            `Exceeded maximum redirects (${maxRedirects}) starting from ${validatedInitialUrl}`
          );
        }
        const resolvedNext = new URL(location, currentUrl).toString();
        currentUrl = validatePastTrackUrl(resolvedNext, allowedHosts);
      }

      if (res.ok) return res;
      if (![429, 502, 503, 504].includes(res.status) || attempt === attempts) {
        throw new Error(`HTTP ${res.status} for ${currentUrl}`);
      }
      await sleep(attempt * 1000);
    } catch (err) {
      if (err instanceof PastTrackUrlError) {
        throw err;
      }
      lastErr = err;
      if (attempt === attempts) throw err;
      await sleep(attempt * 1000);
    }
  }
  throw lastErr;
}

export async function downloadPastTrackImage(
  imageUrl,
  outputPath,
  fetchImpl = fetch,
  { maxBytes = MAX_DOWNLOAD_BYTES, limitInputPixels = MAX_INPUT_PIXELS } = {}
) {
  const res = await fetchWithRetry(imageUrl, 3, fetchImpl, { allowedHosts: ALLOWED_CDN_HOSTS });
  const rawBuffer = await readBoundedResponseBuffer(res, maxBytes);
  if (rawBuffer.byteLength === 0) {
    throw new Error(`Empty response body for ${imageUrl}`);
  }
  const metadata = await sharp(rawBuffer, { limitInputPixels }).metadata();
  if (!metadata.width || !metadata.height) {
    throw new Error(`Unable to read image dimensions for ${imageUrl}`);
  }
  if (metadata.width * metadata.height > limitInputPixels) {
    throw new Error(
      `Image dimensions ${metadata.width}x${metadata.height} exceed pixel limit (${limitInputPixels})`
    );
  }

  const targetExt = path.extname(outputPath).toLowerCase();
  const targetFormat = targetExt === '.png' ? 'png' : 'jpeg';
  let outBuffer = rawBuffer;
  if (metadata.format !== targetFormat) {
    const pipeline = sharp(rawBuffer, { limitInputPixels }).rotate();
    outBuffer =
      targetFormat === 'png'
        ? await pipeline.png().toBuffer()
        : await pipeline.jpeg({ quality: 90, mozjpeg: true }).toBuffer();
  }

  await fs.promises.writeFile(outputPath, outBuffer);
  return {
    width: metadata.width,
    height: metadata.height,
    bytes: outBuffer.byteLength,
    format: targetFormat,
  };
}

export async function syncPastTrackAssets(options = {}) {
  const {
    catalogPath = PASTTRACK_CATALOG_PATH,
    manifestPath = MANIFEST_PATH,
    publicImagesDir = PUBLIC_IMAGES_DIR,
    fetchImpl = fetch,
    concurrency = DEFAULT_DOWNLOAD_CONCURRENCY,
    delayMs = REQUEST_DELAY_MS,
    skipExisting = false,
    syncDossier = true,
    silent = false,
  } = options;

  const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
  if (!Array.isArray(catalog) || catalog.length === 0) {
    throw new Error('src/data/pastTrackSources.json must be a non-empty array');
  }

  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  if (!Array.isArray(manifest)) {
    throw new Error('src/data/imageManifest.json must be a JSON array');
  }

  // Validate ALL catalog filenames and directory containment fail-closed BEFORE any fetch/write
  const preparedCatalog = catalog.map((item) => ({
    item,
    pageUrl:
      item.sourceUrl ??
      `https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=${item.resourceId}`,
    outputPath: resolveSafeAssetPath(publicImagesDir, item.file),
  }));

  await fs.promises.mkdir(publicImagesDir, { recursive: true });

  let completedCount = 0;
  const syncedEntries = await mapWithConcurrency(
    preparedCatalog,
    concurrency,
    async ({ item, pageUrl, outputPath }) => {
      if (skipExisting && fs.existsSync(outputPath) && fs.statSync(outputPath).size > 0) {
        completedCount += 1;
        if (!silent) {
          console.log(`[${completedCount}/${catalog.length}] ${item.file} (cached on disk)`);
        }
      } else {
        const pageRes = await fetchWithRetry(pageUrl, 3, fetchImpl, {
          allowedHosts: ALLOWED_PAGE_HOSTS,
        });
        const html = await readBoundedResponseText(pageRes, MAX_PAGE_HTML_BYTES);
        const cdnUrl = extractOgImageUrl(html);

        const dl = await downloadPastTrackImage(cdnUrl, outputPath, fetchImpl);
        completedCount += 1;

        if (!silent) {
          console.log(
            `[${completedCount}/${catalog.length}] ${item.file} (${dl.width}x${dl.height}) · ${(dl.bytes / 1024).toFixed(0)} KiB · ${cdnUrl}`
          );
        }

        if (delayMs > 0) {
          await sleep(delayMs);
        }
      }

      return {
        file: item.file,
        caption: item.caption,
        alt: item.alt,
        category: item.category ?? 'Historic Photographs',
        source: item.source ?? 'Stoke-on-Trent City Archives / Staffordshire Past Track',
        archiveRef: item.archiveRef,
        ...(item.sourceId ? { sourceId: item.sourceId } : {}),
        date: item.date,
        creator: item.creator ?? 'Bert Bentley',
        license: item.license ?? 'Private archive copy (attributed)',
        sourceUrl: pageUrl,
      };
    }
  );

  const manifestIndexByFile = new Map(manifest.map((entry, idx) => [entry.file, idx]));
  for (const manifestEntry of syncedEntries) {
    const existingIdx = manifestIndexByFile.get(manifestEntry.file);
    if (existingIdx !== undefined) {
      const existing = manifest[existingIdx];
      const preservedSourceId = manifestEntry.sourceId ?? existing?.sourceId;
      const preservedCategory = existing?.category ?? manifestEntry.category;
      manifest[existingIdx] = {
        ...manifestEntry,
        ...(preservedCategory ? { category: preservedCategory } : {}),
        ...(preservedSourceId ? { sourceId: preservedSourceId } : {}),
        ...(existing?.focalPosition !== undefined ? { focalPosition: existing.focalPosition } : {}),
        ...(existing?.disableAutoTrim !== undefined
          ? { disableAutoTrim: existing.disableAutoTrim }
          : {}),
      };
    } else {
      manifestIndexByFile.set(manifestEntry.file, manifest.length);
      manifest.push(manifestEntry);
    }
  }

  await fs.promises.writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
  const dossierSync = syncDossier ? syncDossierCaptions() : { updatedCount: 0 };
  if (!silent) {
    console.log(
      `Synced ${syncedEntries.length} Staffordshire Past Track assets into public/images/, merged provenance into src/data/imageManifest.json (${manifest.length} total entries), and synced ${dossierSync.updatedCount} dossier caption(s).`
    );
    console.log('Next step: run "npm run optimize:images" to regenerate WebP/AVIF derivatives.');
  }
  return { syncedCount: syncedEntries.length, manifest };
}

if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) {
  const onlyMissing = process.argv.includes('--only-missing');
  syncPastTrackAssets({ skipExisting: onlyMissing }).catch((err) => {
    console.error(`Past Track asset sync failed: ${err.message}`);
    process.exit(1);
  });
}
