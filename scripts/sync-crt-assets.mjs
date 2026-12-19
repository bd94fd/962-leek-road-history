import path from 'node:path';
import {
  AssetUrlValidationError,
  DEFAULT_DOWNLOAD_CONCURRENCY,
  DEFAULT_MAX_DOWNLOAD_BYTES,
  DEFAULT_MAX_INPUT_PIXELS,
  DEFAULT_MAX_PAGE_HTML_BYTES,
  DEFAULT_MAX_REDIRECTS,
  DEFAULT_REQUEST_DELAY_MS,
  DEFAULT_REQUEST_TIMEOUT_MS,
  downloadAndNormalizeAssetImage,
  fetchWithRetry as fetchWithRetryShared,
  loadCatalogAndManifest,
  MANIFEST_PATH,
  PUBLIC_IMAGES_DIR,
  runAssetSync,
  runAssetSyncCli,
  validateHttpsAllowlistedUrl,
} from './lib/asset-sync.mjs';
import { readBoundedResponseText } from './lib/http-body.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');

export const CRT_CATALOG_PATH = path.join(ROOT, 'src', 'data', 'canalRiverTrustSources.json');
export { DEFAULT_DOWNLOAD_CONCURRENCY, MANIFEST_PATH, PUBLIC_IMAGES_DIR };

export const ALLOWED_CRT_HOSTS = new Set(['collections.canalrivertrust.org.uk']);
export const REQUEST_DELAY_MS = DEFAULT_REQUEST_DELAY_MS;
export const REQUEST_TIMEOUT_MS = DEFAULT_REQUEST_TIMEOUT_MS;
export const MAX_DOWNLOAD_BYTES = DEFAULT_MAX_DOWNLOAD_BYTES;
export const MAX_PAGE_HTML_BYTES = DEFAULT_MAX_PAGE_HTML_BYTES;
export const MAX_INPUT_PIXELS = DEFAULT_MAX_INPUT_PIXELS;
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
  const { originalWidth, originalHeight, bytes, format } = await downloadAndNormalizeAssetImage(
    imageUrl,
    outputPath,
    fetchImpl,
    {
      allowedHosts: ALLOWED_CRT_HOSTS,
      maxBytes,
      limitInputPixels,
      rejectEmpty: true,
      targetFormat: 'auto',
      jpegQuality: 90,
      maxRedirects: MAX_REDIRECTS,
      timeoutMs: REQUEST_TIMEOUT_MS,
      validateUrl: (raw, hosts) => validateCrtUrl(raw, hosts, { requireImagePath: true }),
      isValidationError: (err) => err instanceof CrtUrlError,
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

  const { catalog, manifest, outputPathByFile } = loadCatalogAndManifest(
    catalogPath,
    manifestPath,
    publicImagesDir,
    { catalogLabel: 'src/data/canalRiverTrustSources.json' }
  );

  // Validate ALL catalog URLs and plate indices fail-closed BEFORE any fetch/write
  const preparedItems = catalog.map((item) => {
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
      outputPath: outputPathByFile.get(item.file),
    };
  });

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

  return runAssetSync({
    preparedItems,
    manifest,
    manifestPath,
    publicImagesDir,
    concurrency,
    delayMs,
    skipExisting,
    syncDossier,
    silent,
    providerLabel: 'Canal & River Trust',
    downloadItem: async ({ plateIndex, pageUrl, outputPath }) => {
      const html = await getPageHtml(pageUrl);
      const imageUrl = selectCrtPlateUrl(html, plateIndex);
      const dl = await downloadCrtImage(imageUrl, outputPath, fetchImpl);
      return { dl, imageUrl };
    },
    formatDownloadedLog: ({ completedCount, totalCount, prepared, downloadResult }) =>
      `[${completedCount}/${totalCount}] ${prepared.item.file} (plate #${prepared.plateIndex}, ${downloadResult.dl.width}x${downloadResult.dl.height}) · ${(downloadResult.dl.bytes / 1024).toFixed(0)} KiB · ${downloadResult.imageUrl}`,
    buildManifestEntry: ({ item, pageUrl }) => ({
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
    }),
  });
}

runAssetSyncCli(import.meta.filename, syncCrtAssets, 'Canal & River Trust asset sync failed');
