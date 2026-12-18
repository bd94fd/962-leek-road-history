import fs from 'node:fs';
import path from 'node:path';
import {
  AssetUrlValidationError,
  DEFAULT_MAX_REDIRECTS,
  DEFAULT_REQUEST_TIMEOUT_MS,
  fetchWithRetry as fetchWithRetryShared,
  mergeAndWriteImageManifest,
  readBoundedResponseBuffer,
  sleep,
  validateAndNormalizeImageBuffer,
  validateHttpsAllowlistedUrl,
} from './lib/asset-sync.mjs';
import { mapWithConcurrency } from './lib/concurrency.mjs';
import { readBoundedResponseText } from './lib/http-body.mjs';
import { resolveSafeAssetPath } from './lib/safe-asset-path.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');

export const CRT_CATALOG_PATH = path.join(ROOT, 'src', 'data', 'canalRiverTrustSources.json');
export const MANIFEST_PATH = path.join(ROOT, 'src', 'data', 'imageManifest.json');
export const PUBLIC_IMAGES_DIR = path.join(ROOT, 'public', 'images');

export const ALLOWED_CRT_HOSTS = new Set(['collections.canalrivertrust.org.uk']);
export const REQUEST_DELAY_MS = 350;
export const DEFAULT_DOWNLOAD_CONCURRENCY = 4;
export const REQUEST_TIMEOUT_MS = DEFAULT_REQUEST_TIMEOUT_MS;
export const MAX_DOWNLOAD_BYTES = 25 * 1024 * 1024;
export const MAX_PAGE_HTML_BYTES = 2 * 1024 * 1024;
export const MAX_INPUT_PIXELS = 100_000_000;
export const MAX_REDIRECTS = DEFAULT_MAX_REDIRECTS;

class CrtUrlError extends AssetUrlValidationError {
  constructor(message) {
    super(message);
    this.name = 'CrtUrlError';
  }
}

export function validateCrtUrl(
  rawUrl,
  allowedHosts = ALLOWED_CRT_HOSTS,
  { requireImagePath = false } = {}
) {
  return validateHttpsAllowlistedUrl(rawUrl, allowedHosts, {
    allowProtocolRelative: false,
    ErrorClass: CrtUrlError,
    validatePathname(parsed) {
      if (
        requireImagePath &&
        !/^\/assets\/object_images\/.+\/v0_web\.jpg$/i.test(parsed.pathname)
      ) {
        throw new CrtUrlError(
          `Refusing non-archive CRT image path "${parsed.pathname}" in "${parsed.toString()}"`
        );
      }
    },
  });
}

export function extractCrtImageUrls(html) {
  const text = String(html || '');
  const matches = [
    ...text.matchAll(
      /https:\/\/collections\.canalrivertrust\.org\.uk\/assets\/object_images\/[^"'\s<>]+?\/v0_web\.jpg(?:\?[^"'\s<>]*)?/gi
    ),
  ].map((m) => m[0]);

  const seen = new Set();
  const validated = [];
  for (const rawUrl of matches) {
    const clean = rawUrl.replace(/&amp;/g, '&');
    if (seen.has(clean)) continue;
    seen.add(clean);
    validated.push(validateCrtUrl(clean, ALLOWED_CRT_HOSTS, { requireImagePath: true }));
  }

  if (validated.length === 0) {
    throw new Error('Could not locate any v0_web.jpg archive plates on Canal & River Trust page');
  }
  return validated;
}

export function selectCrtPlateUrl(html, plateIndex = 0) {
  if (!Number.isInteger(plateIndex) || plateIndex < 0) {
    throw new RangeError(`plateIndex must be a non-negative integer, received ${plateIndex}`);
  }
  const urls = extractCrtImageUrls(html);
  if (plateIndex >= urls.length) {
    throw new RangeError(
      `Requested plateIndex ${plateIndex} exceeds available CRT plates (${urls.length})`
    );
  }
  return urls[plateIndex];
}

export async function fetchWithRetry(
  url,
  attempts = 3,
  fetchImpl = fetch,
  { allowedHosts = ALLOWED_CRT_HOSTS, maxRedirects = MAX_REDIRECTS, requireImagePath = false } = {}
) {
  return fetchWithRetryShared(url, attempts, fetchImpl, {
    allowedHosts,
    maxRedirects,
    timeoutMs: REQUEST_TIMEOUT_MS,
    validateUrl: (raw, hosts) => validateCrtUrl(raw, hosts, { requireImagePath }),
    isValidationError: (err) => err instanceof CrtUrlError,
  });
}

export async function downloadCrtImage(
  imageUrl,
  outputPath,
  fetchImpl = fetch,
  { maxBytes = MAX_DOWNLOAD_BYTES, limitInputPixels = MAX_INPUT_PIXELS } = {}
) {
  const res = await fetchWithRetry(imageUrl, 3, fetchImpl, {
    allowedHosts: ALLOWED_CRT_HOSTS,
    requireImagePath: true,
  });
  const rawBuffer = await readBoundedResponseBuffer(res, maxBytes, {
    rejectEmpty: true,
    sourceUrl: imageUrl,
  });
  const { originalWidth, originalHeight, bytes, format } = await validateAndNormalizeImageBuffer(
    rawBuffer,
    outputPath,
    {
      sourceUrl: imageUrl,
      limitInputPixels,
      targetFormat: 'auto',
      jpegQuality: 90,
    }
  );
  return {
    width: originalWidth,
    height: originalHeight,
    bytes,
    format,
  };
}

export async function syncCrtAssets(options = {}) {
  const {
    catalogPath = CRT_CATALOG_PATH,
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
    throw new Error('src/data/canalRiverTrustSources.json must be a non-empty array');
  }

  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  if (!Array.isArray(manifest)) {
    throw new Error('src/data/imageManifest.json must be a JSON array');
  }

  // Validate ALL catalog URLs, plate indices, and filenames fail-closed BEFORE any fetch/write
  const preparedCatalog = catalog.map((item) => {
    const plateIndex = item.plateIndex ?? 0;
    if (!Number.isInteger(plateIndex) || plateIndex < 0) {
      throw new RangeError(`Invalid plateIndex for "${item.file}": ${plateIndex}`);
    }
    const pageUrl = validateCrtUrl(
      item.sourceUrl ?? `https://collections.canalrivertrust.org.uk/${item.recordSlug}`,
      ALLOWED_CRT_HOSTS
    );
    return {
      item,
      plateIndex,
      pageUrl,
      outputPath: resolveSafeAssetPath(publicImagesDir, item.file),
    };
  });

  await fs.promises.mkdir(publicImagesDir, { recursive: true });

  // Deduplicate HTML page fetches when multiple catalog entries reference plates on the same record page
  const pageHtmlPromises = new Map();
  const getPageHtml = (pageUrl) => {
    let promise = pageHtmlPromises.get(pageUrl);
    if (!promise) {
      promise = (async () => {
        const pageRes = await fetchWithRetry(pageUrl, 3, fetchImpl, {
          allowedHosts: ALLOWED_CRT_HOSTS,
        });
        return readBoundedResponseText(pageRes, MAX_PAGE_HTML_BYTES);
      })();
      pageHtmlPromises.set(pageUrl, promise);
    }
    return promise;
  };

  let completedCount = 0;
  const syncedEntries = await mapWithConcurrency(
    preparedCatalog,
    concurrency,
    async ({ item, plateIndex, pageUrl, outputPath }) => {
      if (skipExisting && fs.existsSync(outputPath) && fs.statSync(outputPath).size > 0) {
        completedCount += 1;
        if (!silent) {
          console.log(`[${completedCount}/${catalog.length}] ${item.file} (cached on disk)`);
        }
      } else {
        const html = await getPageHtml(pageUrl);
        const imageUrl = selectCrtPlateUrl(html, plateIndex);
        const dl = await downloadCrtImage(imageUrl, outputPath, fetchImpl);
        completedCount += 1;

        if (!silent) {
          console.log(
            `[${completedCount}/${catalog.length}] ${item.file} (plate #${plateIndex}, ${dl.width}x${dl.height}) · ${(dl.bytes / 1024).toFixed(0)} KiB · ${imageUrl}`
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
        source: item.source ?? 'Canal & River Trust Collections',
        archiveRef: item.archiveRef,
        ...(item.sourceId ? { sourceId: item.sourceId } : {}),
        date: item.date,
        creator: item.creator ?? 'British Waterways Archive / Canal & River Trust Collections',
        license: item.license ?? 'Private archive copy (attributed)',
        sourceUrl: pageUrl,
      };
    }
  );

  const { dossierSync } = await mergeAndWriteImageManifest(manifestPath, manifest, syncedEntries, {
    syncDossier,
  });
  if (!silent) {
    console.log(
      `Synced ${syncedEntries.length} Canal & River Trust assets into public/images/, merged provenance into src/data/imageManifest.json (${manifest.length} total entries), and synced ${dossierSync.updatedCount} dossier caption(s).`
    );
    console.log('Next step: run "npm run optimize:images" to regenerate WebP/AVIF derivatives.');
  }
  return { syncedCount: syncedEntries.length, manifest };
}

if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) {
  const onlyMissing = process.argv.includes('--only-missing');
  syncCrtAssets({ skipExisting: onlyMissing }).catch((err) => {
    console.error(`Canal & River Trust asset sync failed: ${err.message}`);
    process.exit(1);
  });
}
