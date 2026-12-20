import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { syncDossierCaptions } from '../sync-dossier-captions.mjs';
import { mapWithConcurrency } from './concurrency.mjs';
import { readBoundedResponseBuffer as readBoundedResponseBufferBase } from './http-body.mjs';
import { resolveSafeAssetPath } from './safe-asset-path.mjs';

const ROOT = path.resolve(import.meta.dirname, '..', '..');

export const MANIFEST_PATH = path.join(ROOT, 'src', 'data', 'imageManifest.json');
export const PUBLIC_IMAGES_DIR = path.join(ROOT, 'public', 'images');

export const ASSET_SYNC_USER_AGENT =
  '962-leek-road-history-asset-sync/1.0 (+https://github.com/bd94fd/962-leek-road-history)';
export const DEFAULT_DOWNLOAD_CONCURRENCY = 4;
export const DEFAULT_REQUEST_DELAY_MS = 350;
export const DEFAULT_REQUEST_TIMEOUT_MS = 30_000;
export const DEFAULT_MAX_RETRY_DELAY_MS = 30_000;
export const DEFAULT_MAX_DOWNLOAD_BYTES = 25 * 1024 * 1024;
export const DEFAULT_MAX_PAGE_HTML_BYTES = 2 * 1024 * 1024;
export const DEFAULT_MAX_INPUT_PIXELS = 100_000_000;
export const DEFAULT_MAX_REDIRECTS = 3;
export const REDIRECT_STATUSES = new Set([301, 302, 303, 307, 308]);
const RETRYABLE_STATUSES = new Set([429, 502, 503, 504]);

export class AssetUrlValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = 'AssetUrlValidationError';
  }
}

export function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Validates that a URL uses HTTPS, carries no embedded credentials, belongs to
 * `allowedHosts`, and passes optional pathname validation.
 *
 * @param {string} rawUrl
 * @param {Set<string>} allowedHosts
 * @param {{
 *   allowProtocolRelative?: boolean;
 *   validatePathname?: (parsed: URL) => void;
 *   ErrorClass?: typeof Error;
 * }} [options]
 * @returns {string}
 */
export function validateHttpsAllowlistedUrl(
  rawUrl,
  allowedHosts,
  { allowProtocolRelative = false, validatePathname, ErrorClass = AssetUrlValidationError } = {}
) {
  const input = allowProtocolRelative
    ? String(rawUrl || '')
        .trim()
        .replace(/^\/\//, 'https://')
    : String(rawUrl);

  let parsed;
  try {
    parsed = new URL(input);
  } catch {
    throw new ErrorClass(`Invalid URL "${rawUrl}"`);
  }
  if (parsed.protocol !== 'https:') {
    throw new ErrorClass(
      `Disallowed URL scheme "${parsed.protocol}" for "${parsed.toString()}": only https: is permitted`
    );
  }
  if (parsed.username || parsed.password) {
    throw new ErrorClass(`Disallowed credentials in URL "${parsed.origin}${parsed.pathname}"`);
  }
  const hostname = parsed.hostname.toLowerCase();
  if (!allowedHosts.has(hostname)) {
    throw new ErrorClass(
      `Disallowed host "${hostname}": expected one of [${[...allowedHosts].join(', ')}]`
    );
  }
  if (typeof validatePathname === 'function') {
    validatePathname(parsed);
  }
  return parsed.toString();
}

/**
 * Parses a Retry-After header (seconds or HTTP date) into milliseconds, capped
 * at `maxRetryDelayMs`, or returns `Math.min(fallbackMs, maxRetryDelayMs)` when
 * absent, non-positive, or invalid.
 *
 * @param {string | null | undefined} headerValue
 * @param {number} fallbackMs
 * @param {number} [maxRetryDelayMs]
 * @returns {number}
 */
export function parseRetryAfterMs(
  headerValue,
  fallbackMs,
  maxRetryDelayMs = DEFAULT_MAX_RETRY_DELAY_MS
) {
  const safeMaxMs =
    Number.isFinite(maxRetryDelayMs) && maxRetryDelayMs > 0
      ? maxRetryDelayMs
      : DEFAULT_MAX_RETRY_DELAY_MS;
  const boundedFallback =
    Number.isFinite(fallbackMs) && fallbackMs > 0
      ? Math.min(fallbackMs, safeMaxMs)
      : Math.min(1000, safeMaxMs);

  if (headerValue === null || headerValue === undefined) return boundedFallback;
  const trimmed = String(headerValue).trim();
  if (!trimmed) return boundedFallback;

  const numericSeconds = Number(trimmed);
  if (Number.isFinite(numericSeconds)) {
    if (numericSeconds > 0) {
      const delayMs = numericSeconds * 1000;
      return Number.isFinite(delayMs) ? Math.min(delayMs, safeMaxMs) : safeMaxMs;
    }
    return boundedFallback;
  }

  const targetDateMs = Date.parse(trimmed);
  if (Number.isFinite(targetDateMs)) {
    const deltaMs = targetDateMs - Date.now();
    if (deltaMs > 0) {
      return Math.min(deltaMs, safeMaxMs);
    }
  }
  return boundedFallback;
}

/**
 * Redirect-safe HTTPS fetch with allowlist enforcement on every redirect hop,
 * timeout, User-Agent header, and Retry-After backoff on retryable HTTP statuses.
 *
 * @param {string} url
 * @param {number} [attempts]
 * @param {typeof fetch} [fetchImpl]
 * @param {{
 *   allowedHosts: Set<string>;
 *   maxRedirects?: number;
 *   timeoutMs?: number;
 *   userAgent?: string;
 *   validateUrl?: (rawUrl: string, hosts: Set<string>) => string;
 *   isValidationError?: (err: unknown) => boolean;
 *   sleepImpl?: (ms: number) => Promise<void>;
 * }} [options]
 * @returns {Promise<Response>}
 */
export async function fetchWithRetry(
  url,
  attempts = 3,
  fetchImpl = fetch,
  {
    allowedHosts,
    maxRedirects = DEFAULT_MAX_REDIRECTS,
    timeoutMs = DEFAULT_REQUEST_TIMEOUT_MS,
    userAgent = ASSET_SYNC_USER_AGENT,
    validateUrl = validateHttpsAllowlistedUrl,
    isValidationError = (err) => err instanceof AssetUrlValidationError,
    sleepImpl = sleep,
    maxRetryDelayMs = DEFAULT_MAX_RETRY_DELAY_MS,
  } = {}
) {
  const validatedInitialUrl = validateUrl(url, allowedHosts);
  let lastErr = null;

  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      let currentUrl = validatedInitialUrl;
      let res = null;

      for (let redirectCount = 0; redirectCount <= maxRedirects; redirectCount += 1) {
        res = await fetchImpl(currentUrl, {
          headers: { 'User-Agent': userAgent },
          redirect: 'manual',
          signal: AbortSignal.timeout(timeoutMs),
        });

        if (!REDIRECT_STATUSES.has(res.status)) {
          break;
        }

        const location = res.headers?.get?.('location');
        await res.body?.cancel?.().catch(() => {});
        if (!location) {
          throw new AssetUrlValidationError(
            `Redirect HTTP ${res.status} for ${currentUrl} without Location header`
          );
        }
        if (redirectCount === maxRedirects) {
          throw new AssetUrlValidationError(
            `Exceeded maximum redirects (${maxRedirects}) starting from ${validatedInitialUrl}`
          );
        }
        const resolvedNext = new URL(location, currentUrl).toString();
        currentUrl = validateUrl(resolvedNext, allowedHosts);
      }

      if (res.ok) return res;
      if (!RETRYABLE_STATUSES.has(res.status) || attempt === attempts) {
        await res.body?.cancel?.().catch(() => {});
        throw new Error(`HTTP ${res.status} for ${currentUrl}`);
      }
      const retryAfterHeader = res.headers?.get?.('retry-after');
      await res.body?.cancel?.().catch(() => {});
      const delayMs = parseRetryAfterMs(retryAfterHeader, attempt * 2000, maxRetryDelayMs);
      await sleepImpl(delayMs);
    } catch (err) {
      if (err instanceof AssetUrlValidationError || isValidationError(err)) {
        throw err;
      }
      lastErr = err;
      if (attempt === attempts) throw err;
      await sleepImpl(attempt * 1500);
    }
  }
  throw lastErr;
}

/**
 * Reads an HTTP Response body into a Buffer with streaming byte bounds and
 * optional empty-body rejection.
 *
 * @param {Response} res
 * @param {number} maxBytes
 * @param {{ rejectEmpty?: boolean; sourceUrl?: string }} [options]
 * @returns {Promise<Buffer>}
 */
export async function readBoundedResponseBuffer(
  res,
  maxBytes,
  { rejectEmpty = false, sourceUrl = '' } = {}
) {
  const buffer = await readBoundedResponseBufferBase(res, maxBytes);
  if (rejectEmpty && buffer.byteLength === 0) {
    throw new Error(sourceUrl ? `Empty response body for ${sourceUrl}` : 'Empty response body');
  }
  return buffer;
}

/**
 * Validates image dimensions and pixel count against `limitInputPixels`,
 * optionally downscales to `maxEdgePx`, normalizes format to JPEG or PNG,
 * and writes the output buffer to `outputPath`.
 *
 * @param {Buffer} rawBuffer
 * @param {string} outputPath
 * @param {{
 *   sourceUrl?: string;
 *   limitInputPixels: number;
 *   maxEdgePx?: number | null;
 *   targetFormat?: 'jpeg' | 'png' | 'auto';
 *   jpegQuality?: number;
 * }} options
 */
export async function validateAndNormalizeImageBuffer(
  rawBuffer,
  outputPath,
  {
    sourceUrl = outputPath,
    limitInputPixels,
    maxEdgePx = null,
    targetFormat = 'jpeg',
    jpegQuality = 88,
  }
) {
  if (!Number.isInteger(limitInputPixels) || limitInputPixels <= 0) {
    throw new RangeError('limitInputPixels must be a positive integer');
  }

  const metadata = await sharp(rawBuffer, { limitInputPixels }).metadata();
  if (!metadata.width || !metadata.height) {
    throw new Error(`Unable to read image dimensions for ${sourceUrl}`);
  }
  if (metadata.width * metadata.height > limitInputPixels) {
    throw new Error(
      `Image dimensions ${metadata.width}x${metadata.height} exceed pixel limit (${limitInputPixels})`
    );
  }

  const resolvedFormat =
    targetFormat === 'auto'
      ? path.extname(outputPath).toLowerCase() === '.png'
        ? 'png'
        : 'jpeg'
      : targetFormat;

  const longestEdge = Math.max(metadata.width, metadata.height);
  const needsResize = maxEdgePx != null && longestEdge > maxEdgePx;
  const needsConvert = metadata.format !== resolvedFormat;

  let outBuffer = rawBuffer;
  let finalWidth = metadata.width;
  let finalHeight = metadata.height;

  if (needsResize || needsConvert) {
    let pipeline = sharp(rawBuffer, { limitInputPixels }).rotate();
    if (needsResize) {
      pipeline = pipeline.resize({
        width: maxEdgePx,
        height: maxEdgePx,
        fit: 'inside',
        withoutEnlargement: true,
      });
    }
    const encoded =
      resolvedFormat === 'png'
        ? await pipeline.png().toBuffer({ resolveWithObject: true })
        : await pipeline
            .jpeg({ quality: jpegQuality, mozjpeg: true })
            .toBuffer({ resolveWithObject: true });
    outBuffer = encoded.data;
    finalWidth = encoded.info.width ?? finalWidth;
    finalHeight = encoded.info.height ?? finalHeight;
  }

  await fs.promises.writeFile(outputPath, outBuffer);
  return {
    originalWidth: metadata.width,
    originalHeight: metadata.height,
    finalWidth,
    finalHeight,
    resized: needsResize,
    bytes: outBuffer.byteLength,
    format: resolvedFormat,
  };
}

/**
 * Merges synced manifest entries into `manifest` by `file` while preserving
 * curated `category`, `sourceId`, `focalPosition`, `disableAutoTrim`, and
 * `linkageScope` fields, writes `imageManifest.json`, and optionally syncs
 * dossier captions.
 *
 * @param {string} manifestPath
 * @param {Array<Record<string, any>>} manifest
 * @param {Array<Record<string, any>>} incomingEntries
 * @param {{ syncDossier?: boolean }} [options]
 */
export async function mergeAndWriteImageManifest(
  manifestPath,
  manifest,
  incomingEntries,
  { syncDossier = true } = {}
) {
  const manifestIndexByFile = new Map(manifest.map((entry, idx) => [entry.file, idx]));
  for (const manifestEntry of incomingEntries) {
    const existingIdx = manifestIndexByFile.get(manifestEntry.file);
    if (existingIdx !== undefined) {
      const existing = manifest[existingIdx];
      const preservedSourceId = manifestEntry.sourceId ?? existing?.sourceId;
      const preservedCategory = manifestEntry.category ?? existing?.category;
      const preservedLinkageScope = manifestEntry.linkageScope ?? existing?.linkageScope;
      manifest[existingIdx] = {
        ...manifestEntry,
        ...(preservedCategory ? { category: preservedCategory } : {}),
        ...(preservedSourceId ? { sourceId: preservedSourceId } : {}),
        ...(existing?.focalPosition !== undefined ? { focalPosition: existing.focalPosition } : {}),
        ...(existing?.disableAutoTrim !== undefined
          ? { disableAutoTrim: existing.disableAutoTrim }
          : {}),
        ...(preservedLinkageScope !== undefined ? { linkageScope: preservedLinkageScope } : {}),
      };
    } else {
      manifestIndexByFile.set(manifestEntry.file, manifest.length);
      manifest.push(manifestEntry);
    }
  }

  await fs.promises.writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
  const dossierSync = syncDossier ? syncDossierCaptions() : { updatedCount: 0 };
  return { manifest, dossierSync };
}

/**
 * Loads a provider source catalog and `imageManifest.json`, validating that
 * both have valid array shapes and resolving every catalog `file` fail-closed
 * via `resolveSafeAssetPath` before any network call or file write.
 *
 * @param {string} catalogPath
 * @param {string} manifestPath
 * @param {string} publicImagesDir
 * @param {{ catalogLabel?: string }} [options]
 */
export function loadCatalogAndManifest(
  catalogPath,
  manifestPath,
  publicImagesDir,
  { catalogLabel = path.basename(catalogPath) } = {}
) {
  const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
  if (!Array.isArray(catalog) || catalog.length === 0) {
    throw new Error(`${catalogLabel} must be a non-empty array`);
  }

  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  if (!Array.isArray(manifest)) {
    throw new Error('src/data/imageManifest.json must be a JSON array');
  }

  const outputPathByFile = new Map();
  for (const item of catalog) {
    outputPathByFile.set(item.file, resolveSafeAssetPath(publicImagesDir, item.file));
  }

  return { catalog, manifest, outputPathByFile };
}

/**
 * Fetches an image via `fetchImpl` with allowlist enforcement, reads the body
 * within `maxBytes`, validates pixel bounds, normalizes format/dimensions, and
 * writes the result to `outputPath`.
 */
export async function downloadAndNormalizeAssetImage(
  imageUrl,
  outputPath,
  fetchImpl = fetch,
  {
    allowedHosts,
    maxBytes = DEFAULT_MAX_DOWNLOAD_BYTES,
    limitInputPixels = DEFAULT_MAX_INPUT_PIXELS,
    rejectEmpty = true,
    maxEdgePx = null,
    targetFormat = 'auto',
    jpegQuality = 90,
    attempts = 3,
    maxRedirects = DEFAULT_MAX_REDIRECTS,
    timeoutMs = DEFAULT_REQUEST_TIMEOUT_MS,
    validateUrl = validateHttpsAllowlistedUrl,
    isValidationError = (err) => err instanceof AssetUrlValidationError,
  } = {}
) {
  if (!Number.isInteger(limitInputPixels) || limitInputPixels <= 0) {
    throw new RangeError('limitInputPixels must be a positive integer');
  }
  const res = await fetchWithRetry(imageUrl, attempts, fetchImpl, {
    allowedHosts,
    maxRedirects,
    timeoutMs,
    validateUrl,
    isValidationError,
  });
  const rawBuffer = await readBoundedResponseBuffer(res, maxBytes, {
    rejectEmpty,
    sourceUrl: imageUrl,
  });
  return validateAndNormalizeImageBuffer(rawBuffer, outputPath, {
    sourceUrl: imageUrl,
    limitInputPixels,
    maxEdgePx,
    targetFormat,
    jpegQuality,
  });
}

/**
 * Shared asset sync runner handling directory creation, bounded concurrency,
 * `skipExisting` disk cache checks, optional request throttling, manifest
 * merging, and summary logging.
 */
export async function runAssetSync({
  preparedItems,
  manifest,
  manifestPath,
  publicImagesDir,
  concurrency = DEFAULT_DOWNLOAD_CONCURRENCY,
  delayMs = 0,
  skipExisting = false,
  syncDossier = true,
  silent = false,
  providerLabel,
  optimizeHint = 'Next step: run "npm run optimize:images" to regenerate WebP/AVIF derivatives.',
  downloadItem,
  buildManifestEntry,
  formatCachedLog = ({ completedCount, totalCount, prepared }) =>
    `[${completedCount}/${totalCount}] ${prepared.item.file} (cached on disk)`,
  formatDownloadedLog,
}) {
  await fs.promises.mkdir(publicImagesDir, { recursive: true });

  const totalCount = preparedItems.length;
  let completedCount = 0;
  const syncedEntries = await mapWithConcurrency(preparedItems, concurrency, async (prepared) => {
    const outputPath = prepared.outputPath;
    if (skipExisting && fs.existsSync(outputPath) && fs.statSync(outputPath).size > 0) {
      completedCount += 1;
      if (!silent) {
        console.log(formatCachedLog({ completedCount, totalCount, prepared }));
      }
    } else {
      const downloadResult = await downloadItem(prepared);
      completedCount += 1;
      if (!silent && formatDownloadedLog) {
        console.log(formatDownloadedLog({ completedCount, totalCount, prepared, downloadResult }));
      }
      if (delayMs > 0) {
        await sleep(delayMs);
      }
    }
    return buildManifestEntry(prepared);
  });

  const { dossierSync } = await mergeAndWriteImageManifest(manifestPath, manifest, syncedEntries, {
    syncDossier,
  });
  if (!silent) {
    console.log(
      `Synced ${syncedEntries.length} ${providerLabel} assets into public/images/, merged provenance into src/data/imageManifest.json (${manifest.length} total entries), and synced ${dossierSync.updatedCount} dossier caption(s).`
    );
    console.log(optimizeHint);
  }
  return { syncedCount: syncedEntries.length, manifest };
}

/**
 * Shared CLI entrypoint guard for `sync-*-assets.mjs` scripts supporting
 * `--only-missing` and provider-specific failure messages.
 */
export function runAssetSyncCli(
  importMetaFilename,
  syncFn,
  failureLabel,
  {
    argv = process.argv,
    buildOptions = ({ onlyMissing }) => ({ skipExisting: onlyMissing }),
    error = console.error,
    exit = (code) => process.exit(code),
  } = {}
) {
  if (!argv[1] || path.resolve(argv[1]) !== importMetaFilename) {
    return undefined;
  }
  const onlyMissing = argv.includes('--only-missing');
  return Promise.resolve()
    .then(() => syncFn(buildOptions({ onlyMissing })))
    .catch((err) => {
      error(`${failureLabel}: ${err instanceof Error ? err.message : String(err)}`);
      exit(1);
    });
}
