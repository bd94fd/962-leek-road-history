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

export const PASTTRACK_CATALOG_PATH = path.join(ROOT, 'src', 'data', 'pastTrackSources.json');
export { DEFAULT_DOWNLOAD_CONCURRENCY, MANIFEST_PATH, PUBLIC_IMAGES_DIR };

export const ALLOWED_PAGE_HOSTS = new Set([
  'www.search.staffspasttrack.org.uk',
  'potteries.staffspasttrack.org.uk',
]);
export const ALLOWED_CDN_HOSTS = new Set(['cdn.staffordshire.gov.uk']);
export const REQUEST_DELAY_MS = DEFAULT_REQUEST_DELAY_MS;
export const REQUEST_TIMEOUT_MS = DEFAULT_REQUEST_TIMEOUT_MS;
export const MAX_DOWNLOAD_BYTES = DEFAULT_MAX_DOWNLOAD_BYTES;
export const MAX_PAGE_HTML_BYTES = DEFAULT_MAX_PAGE_HTML_BYTES;
export const MAX_INPUT_PIXELS = DEFAULT_MAX_INPUT_PIXELS;
export const MAX_REDIRECTS = DEFAULT_MAX_REDIRECTS;

class PastTrackUrlError extends AssetUrlValidationError {
  constructor(message) {
    super(message);
    this.name = 'PastTrackUrlError';
  }
}

export function validatePastTrackUrl(rawUrl, allowedHosts) {
  return validateHttpsAllowlistedUrl(rawUrl, allowedHosts, {
    allowProtocolRelative: true,
    ErrorClass: PastTrackUrlError,
    validatePathname(parsed) {
      if (/\/watermark\//i.test(parsed.pathname)) {
        throw new PastTrackUrlError(
          `Refusing watermarked Past Track asset URL "${parsed.toString()}"`
        );
      }
    },
  });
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
  return fetchWithRetryShared(url, attempts, fetchImpl, {
    allowedHosts,
    maxRedirects,
    timeoutMs: REQUEST_TIMEOUT_MS,
    validateUrl: validatePastTrackUrl,
    isValidationError: (err) => err instanceof PastTrackUrlError,
  });
}

export async function downloadPastTrackImage(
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
      allowedHosts: ALLOWED_CDN_HOSTS,
      maxBytes,
      limitInputPixels,
      rejectEmpty: true,
      targetFormat: 'auto',
      jpegQuality: 90,
      maxRedirects: MAX_REDIRECTS,
      timeoutMs: REQUEST_TIMEOUT_MS,
      validateUrl: validatePastTrackUrl,
      isValidationError: (err) => err instanceof PastTrackUrlError,
    }
  );
  return {
    width: originalWidth,
    height: originalHeight,
    bytes,
    format,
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

  const { catalog, manifest, outputPathByFile } = loadCatalogAndManifest(
    catalogPath,
    manifestPath,
    publicImagesDir,
    { catalogLabel: 'src/data/pastTrackSources.json' }
  );

  const preparedItems = catalog.map((item) => ({
    item,
    pageUrl:
      item.sourceUrl ??
      `https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=${item.resourceId}`,
    outputPath: outputPathByFile.get(item.file),
  }));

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
    providerLabel: 'Staffordshire Past Track',
    downloadItem: async ({ pageUrl, outputPath }) => {
      const pageRes = await fetchWithRetry(pageUrl, 3, fetchImpl, {
        allowedHosts: ALLOWED_PAGE_HOSTS,
      });
      const html = await readBoundedResponseText(pageRes, MAX_PAGE_HTML_BYTES);
      const cdnUrl = extractOgImageUrl(html);
      const dl = await downloadPastTrackImage(cdnUrl, outputPath, fetchImpl);
      return { dl, cdnUrl };
    },
    formatDownloadedLog: ({ completedCount, totalCount, prepared, downloadResult }) =>
      `[${completedCount}/${totalCount}] ${prepared.item.file} (${downloadResult.dl.width}x${downloadResult.dl.height}) · ${(downloadResult.dl.bytes / 1024).toFixed(0)} KiB · ${downloadResult.cdnUrl}`,
    buildManifestEntry: ({ item, pageUrl }) => ({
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
    }),
  });
}

runAssetSyncCli(import.meta.filename, syncPastTrackAssets, 'Past Track asset sync failed');
