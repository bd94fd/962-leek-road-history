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
export const REQUEST_TIMEOUT_MS = DEFAULT_REQUEST_TIMEOUT_MS;
export const MAX_DOWNLOAD_BYTES = 25 * 1024 * 1024;
export const MAX_PAGE_HTML_BYTES = 2 * 1024 * 1024;
export const MAX_INPUT_PIXELS = 100_000_000;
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
  const res = await fetchWithRetry(imageUrl, 3, fetchImpl, { allowedHosts: ALLOWED_CDN_HOSTS });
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

  const { dossierSync } = await mergeAndWriteImageManifest(manifestPath, manifest, syncedEntries, {
    syncDossier,
  });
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
