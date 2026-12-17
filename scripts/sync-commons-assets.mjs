import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { mapWithConcurrency } from './lib/concurrency.mjs';
import { syncDossierCaptions } from './sync-dossier-captions.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');

const COMMONS_CATALOG_PATH = path.join(ROOT, 'src', 'data', 'commonsSources.json');
const MANIFEST_PATH = path.join(ROOT, 'src', 'data', 'imageManifest.json');
const PUBLIC_IMAGES_DIR = path.join(ROOT, 'public', 'images');

const DEFAULT_API_BASE_URL = 'https://commons.wikimedia.org/w/api.php';
const USER_AGENT =
  '962-leek-road-history-asset-sync/1.0 (+https://github.com/bd94fd/962-leek-road-history)';
const MAX_EDGE_PX = 4096;
const REQUEST_TIMEOUT_MS = 30_000;
export const MEDIAWIKI_MAX_TITLES_PER_QUERY = 50;
export const DEFAULT_DOWNLOAD_CONCURRENCY = 4;
export const ALLOWED_API_HOSTS = new Set(['commons.wikimedia.org']);
export const ALLOWED_IMAGE_HOSTS = new Set(['upload.wikimedia.org']);
export const MAX_REDIRECTS = 3;
export const MAX_DOWNLOAD_BYTES = 100 * 1024 * 1024;
export const MAX_INPUT_PIXELS = 268_402_689;

const APPROVED_LICENSE_PATTERNS = [
  /^public domain$/i,
  /^pd\b/i,
  /^no restrictions$/i,
  /^cc0\b/i,
  /^cc[- ]by(?:-sa)?\s*(?:2\.0|3\.0|4\.0)/i,
  /^open government licence/i,
  /^ogl\s*v?(?:1\.0|3\.0)\b/i,
];

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function stripHtml(value) {
  if (!value) return '';
  return String(value)
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

const UK_MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const UK_ARCHIVAL_DATE_REGEX =
  /^(?:(?:[1-9]|[12][0-9]|3[01]) (?:January|February|March|April|May|June|July|August|September|October|November|December) (?:1[6-9][0-9]{2}|20[0-9]{2})|(?:January|February|March|April|May|June|July|August|September|October|November|December) (?:1[6-9][0-9]{2}|20[0-9]{2})|(?:1[6-9][0-9]{2}|20[0-9]{2})(?:–(?:1[6-9][0-9]{2}|20[0-9]{2}))?|c\.(?:1[6-9][0-9]{2}|20[0-9]{2})s?)$/;

export function isApprovedLicense(licenseName) {
  const normalized = String(licenseName || '').trim();
  return APPROVED_LICENSE_PATTERNS.some((pattern) => pattern.test(normalized));
}

export function normalizeLicense(rawLicense, fallbackLicense) {
  const candidate = String(rawLicense || fallbackLicense || '').trim();
  if (/^cc[- ]by\s*2\.0\b/i.test(candidate)) return 'CC BY 2.0';
  if (/^cc[- ]by\s*3\.0\b/i.test(candidate)) return 'CC BY 3.0';
  if (/^cc[- ]by\s*4\.0\b/i.test(candidate)) return 'CC BY 4.0';
  if (/^cc[- ]by-sa\s*2\.0\b/i.test(candidate)) return 'CC BY-SA 2.0';
  if (/^cc[- ]by-sa\s*3\.0\b/i.test(candidate)) return 'CC BY-SA 3.0';
  if (/^cc[- ]by-sa\s*4\.0\b/i.test(candidate)) return 'CC BY-SA 4.0';
  if (/^odbl\s*1\.0/i.test(candidate)) return 'ODbL 1.0 / CC BY-SA 2.0';
  if (/^(?:open government licence|ogl)\s*v?1\.0\b/i.test(candidate))
    return 'Open Government Licence v1.0';
  if (/^(?:open government licence|ogl)\s*v?3\.0\b/i.test(candidate))
    return 'Open Government Licence v3.0';
  if (/^no restrictions$/i.test(candidate)) return 'No restrictions';
  if (/^(?:public domain|pd\b|cc0\b)/i.test(candidate)) return 'Public domain';
  return candidate;
}

export function isRawCatalogCreator(rawCreator) {
  const value = String(rawCreator || '').trim();
  if (!value) return false;
  // Bracketed library catalog format, e.g. "[Stevens, Henry] - Draughtsman"
  if (/^\[[^[\]]+,\s*[^[\]]+\]\s*[-–—]\s*\S+/i.test(value)) {
    return true;
  }
  // Unseparated multi-author life-date dump, e.g. "Greenwood, Charles Greenwood, John, 1791-1867 J. & C. Walker (Firm) ..."
  const lifeDateMatches = value.match(/\b\d{4}[-–]\d{4}\b/g);
  const surnameCommaMatches = value.match(/[A-Z][a-z]+,\s+[A-Z][a-z]+/g);
  if (
    ((lifeDateMatches && lifeDateMatches.length >= 2) || /\(Firm\)/i.test(value)) &&
    surnameCommaMatches &&
    surnameCommaMatches.length >= 2 &&
    !value.includes(';')
  ) {
    return true;
  }
  return false;
}

export function normalizeCreator(apiCreator, creatorFallback) {
  const cleanedApi = stripHtml(apiCreator);
  const cleanedFallback = String(creatorFallback || '').trim();
  if (!cleanedApi) {
    return cleanedFallback || 'Unknown';
  }
  if (cleanedFallback && (cleanedApi.length > 140 || isRawCatalogCreator(cleanedApi))) {
    return cleanedFallback;
  }
  return cleanedApi;
}

export function normalizeLicenseUrl(rawUrl, fallbackUrl, normalizedLicense) {
  if (normalizedLicense === 'Public domain') {
    return undefined;
  }
  const candidate = String(rawUrl || fallbackUrl || '').trim();
  if (!candidate) return undefined;
  const httpsUrl = candidate.replace(/^http:\/\//i, 'https://');
  try {
    const parsed = new URL(httpsUrl);
    if (parsed.protocol !== 'https:') {
      return undefined;
    }
    const host = parsed.hostname.toLowerCase();
    let pathname = parsed.pathname;
    if (
      (host === 'creativecommons.org' &&
        /^\/licenses\/by(?:-sa)?\/(?:2\.0|3\.0|4\.0)$/i.test(pathname)) ||
      (host === 'www.nationalarchives.gov.uk' &&
        /^\/doc\/open-government-licence\/version\/(?:1|3)$/i.test(pathname)) ||
      (host === 'www.flickr.com' && /^\/commons\/usage$/i.test(pathname))
    ) {
      pathname = `${pathname}/`;
    } else if (host === 'www.openstreetmap.org' && /^\/copyright\/$/i.test(pathname)) {
      pathname = '/copyright';
    }
    parsed.pathname = pathname;
    return parsed.toString();
  } catch {
    // Ignore invalid URL
  }
  return undefined;
}

function formatIsoDateToUk(isoText) {
  const isoMatch = String(isoText || '').match(/\b(\d{4})-(\d{2})-(\d{2})\b/);
  if (!isoMatch) return null;
  const [, year, monthStr, dayStr] = isoMatch;
  const monthIndex = Number(monthStr) - 1;
  const day = Number(dayStr);
  if (monthIndex >= 0 && monthIndex < 12 && day >= 1 && day <= 31) {
    return `${day} ${UK_MONTHS[monthIndex]} ${year}`;
  }
  return null;
}

function normalizeFallbackDate(fallbackDate) {
  if (!fallbackDate) return fallbackDate;
  const trimmed = String(fallbackDate).trim();
  if (UK_ARCHIVAL_DATE_REGEX.test(trimmed)) return trimmed;
  const converted = formatIsoDateToUk(trimmed);
  return converted ?? trimmed;
}

export function normalizeDate(rawDate, fallbackDate) {
  const normalizedFallback = normalizeFallbackDate(fallbackDate);
  const cleaned = stripHtml(rawDate);
  if (!cleaned) return normalizedFallback;
  const isoMatch = cleaned.match(/\b(\d{4})-(\d{2})-(\d{2})\b/);
  if (isoMatch) {
    const [, year, monthStr, dayStr] = isoMatch;
    if (
      monthStr === '12' &&
      dayStr === '31' &&
      normalizedFallback &&
      /^\d{4}(?:–\d{4})?$/.test(normalizedFallback)
    ) {
      return normalizedFallback;
    }
    const monthIndex = Number(monthStr) - 1;
    const day = Number(dayStr);
    if (monthIndex >= 0 && monthIndex < 12 && day >= 1 && day <= 31) {
      return `${day} ${UK_MONTHS[monthIndex]} ${year}`;
    }
  }
  if (UK_ARCHIVAL_DATE_REGEX.test(cleaned)) {
    return cleaned;
  }
  const yearMatch = cleaned.match(/\b(1[6-9]\d{2}|20\d{2})\b/);
  if (yearMatch) {
    if (normalizedFallback && UK_ARCHIVAL_DATE_REGEX.test(normalizedFallback)) {
      return normalizedFallback;
    }
    return yearMatch[1];
  }
  return normalizedFallback;
}

export function chunkArray(items, chunkSize) {
  if (!Number.isInteger(chunkSize) || chunkSize < 1) {
    throw new RangeError(`Invalid chunkSize "${chunkSize}": expected an integer >= 1`);
  }
  const chunks = [];
  for (let i = 0; i < items.length; i += chunkSize) {
    chunks.push(items.slice(i, i + chunkSize));
  }
  return chunks;
}

class UrlValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = 'UrlValidationError';
  }
}

export function validateWikimediaUrl(rawUrl, allowedHosts) {
  let parsed;
  try {
    parsed = new URL(String(rawUrl));
  } catch {
    throw new UrlValidationError(`Invalid URL "${rawUrl}"`);
  }
  if (parsed.protocol !== 'https:') {
    throw new UrlValidationError(
      `Disallowed URL scheme "${parsed.protocol}" for "${parsed.toString()}": only https: is permitted`
    );
  }
  if (parsed.username || parsed.password) {
    throw new UrlValidationError(
      `Disallowed credentials in URL "${parsed.origin}${parsed.pathname}"`
    );
  }
  const hostname = parsed.hostname.toLowerCase();
  if (!allowedHosts.has(hostname)) {
    throw new UrlValidationError(
      `Disallowed host "${hostname}": expected one of [${[...allowedHosts].join(', ')}]`
    );
  }
  return parsed.toString();
}

const REDIRECT_STATUSES = new Set([301, 302, 303, 307, 308]);

export async function fetchWithRetry(
  url,
  attempts = 3,
  fetchImpl = fetch,
  { allowedHosts = ALLOWED_API_HOSTS, maxRedirects = MAX_REDIRECTS } = {}
) {
  const validatedInitialUrl = validateWikimediaUrl(url, allowedHosts);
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
          throw new UrlValidationError(
            `Redirect HTTP ${res.status} for ${currentUrl} without Location header`
          );
        }
        if (redirectCount === maxRedirects) {
          throw new UrlValidationError(
            `Exceeded maximum redirects (${maxRedirects}) starting from ${validatedInitialUrl}`
          );
        }
        const resolvedNext = new URL(location, currentUrl).toString();
        currentUrl = validateWikimediaUrl(resolvedNext, allowedHosts);
      }

      if (res.ok) return res;
      if (![429, 502, 503, 504].includes(res.status) || attempt === attempts) {
        throw new Error(`HTTP ${res.status} for ${currentUrl}`);
      }
      const retryAfter = Number(res.headers.get('retry-after')) || attempt * 2;
      await sleep(retryAfter * 1000);
    } catch (err) {
      if (err instanceof UrlValidationError) {
        throw err;
      }
      lastErr = err;
      if (attempt === attempts) throw err;
      await sleep(attempt * 1500);
    }
  }
  throw lastErr;
}

export async function readBoundedResponseBuffer(res, maxBytes = MAX_DOWNLOAD_BYTES) {
  const contentLengthHeader = res.headers?.get?.('content-length');
  if (
    contentLengthHeader !== null &&
    contentLengthHeader !== undefined &&
    contentLengthHeader !== ''
  ) {
    const declaredBytes = Number(contentLengthHeader);
    if (Number.isFinite(declaredBytes) && declaredBytes > maxBytes) {
      if (res.body && typeof res.body.cancel === 'function') {
        await res.body.cancel().catch(() => {});
      }
      throw new Error(
        `Response Content-Length (${declaredBytes} bytes) exceeds maximum allowed (${maxBytes} bytes)`
      );
    }
  }

  if (res.body && typeof res.body.getReader === 'function') {
    const reader = res.body.getReader();
    const chunks = [];
    let totalBytes = 0;
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = Buffer.from(value);
        totalBytes += chunk.byteLength;
        if (totalBytes > maxBytes) {
          await reader.cancel().catch(() => {});
          throw new Error(
            `Downloaded payload (${totalBytes} bytes) exceeds maximum allowed (${maxBytes} bytes)`
          );
        }
        chunks.push(chunk);
      }
    } finally {
      reader.releaseLock();
    }
    return Buffer.concat(chunks, totalBytes);
  }

  const rawBuffer = Buffer.from(await res.arrayBuffer());
  if (rawBuffer.byteLength > maxBytes) {
    throw new Error(
      `Downloaded payload (${rawBuffer.byteLength} bytes) exceeds maximum allowed (${maxBytes} bytes)`
    );
  }
  return rawBuffer;
}

/**
 * Batch-fetches MediaWiki `action=query` imageinfo metadata in chunks of up to 50 titles,
 * reconciling `query.normalized` and `query.redirects` back to each requested title.
 *
 * @param {string[]} titles
 * @param {{ apiBaseUrl?: string; fetchImpl?: typeof fetch; chunkSize?: number }} [options]
 * @returns {Promise<Map<string, any>>}
 */
export async function queryCommonsImageInfoBatch(titles, options = {}) {
  const {
    apiBaseUrl = DEFAULT_API_BASE_URL,
    fetchImpl = fetch,
    chunkSize = MEDIAWIKI_MAX_TITLES_PER_QUERY,
  } = options;

  const infoByRequestedTitle = new Map();
  const uniqueTitles = [...new Set(titles)];
  const chunks = chunkArray(uniqueTitles, chunkSize);

  for (const chunk of chunks) {
    const params = new URLSearchParams({
      action: 'query',
      titles: chunk.join('|'),
      prop: 'imageinfo',
      iiprop: 'url|size|extmetadata',
      redirects: '1',
      format: 'json',
      formatversion: '2',
    });
    const apiUrl = `${apiBaseUrl}?${params.toString()}`;
    const res = await fetchWithRetry(apiUrl, 3, fetchImpl, { allowedHosts: ALLOWED_API_HOSTS });
    const json = await res.json();

    const normalizedMap = new Map();
    for (const entry of json?.query?.normalized ?? []) {
      if (entry?.from && entry?.to) {
        normalizedMap.set(entry.from, entry.to);
      }
    }

    const redirectMap = new Map();
    for (const entry of json?.query?.redirects ?? []) {
      if (entry?.from && entry?.to) {
        redirectMap.set(entry.from, entry.to);
      }
    }

    const pagesByTitle = new Map();
    for (const page of json?.query?.pages ?? []) {
      if (page?.title) {
        pagesByTitle.set(page.title, page);
      }
    }

    for (const requestedTitle of chunk) {
      let resolvedTitle = requestedTitle;
      for (let hop = 0; hop < 5; hop += 1) {
        const nextNormalized = normalizedMap.get(resolvedTitle);
        if (nextNormalized && nextNormalized !== resolvedTitle) {
          resolvedTitle = nextNormalized;
          continue;
        }
        const nextRedirect = redirectMap.get(resolvedTitle);
        if (nextRedirect && nextRedirect !== resolvedTitle) {
          resolvedTitle = nextRedirect;
          continue;
        }
        break;
      }

      const page = pagesByTitle.get(resolvedTitle);
      if (!page || page.missing || !Array.isArray(page.imageinfo) || page.imageinfo.length === 0) {
        throw new Error(`Wikimedia Commons image not found for "${requestedTitle}"`);
      }
      infoByRequestedTitle.set(requestedTitle, page.imageinfo[0]);
    }
  }

  return infoByRequestedTitle;
}

export async function downloadAndNormalizeImage(
  imageUrl,
  outputPath,
  fetchImpl = fetch,
  { maxBytes = MAX_DOWNLOAD_BYTES, limitInputPixels = MAX_INPUT_PIXELS } = {}
) {
  if (!Number.isInteger(limitInputPixels) || limitInputPixels <= 0) {
    throw new RangeError('limitInputPixels must be a positive integer');
  }
  const res = await fetchWithRetry(imageUrl, 3, fetchImpl, { allowedHosts: ALLOWED_IMAGE_HOSTS });
  const rawBuffer = await readBoundedResponseBuffer(res, maxBytes);
  const metadata = await sharp(rawBuffer, { limitInputPixels }).metadata();
  if (!metadata.width || !metadata.height) {
    throw new Error(`Unable to read image dimensions for ${imageUrl}`);
  }
  if (metadata.width * metadata.height > limitInputPixels) {
    throw new Error(
      `Image dimensions ${metadata.width}x${metadata.height} exceed pixel limit (${limitInputPixels})`
    );
  }

  const longestEdge = Math.max(metadata.width, metadata.height);
  const needsResize = longestEdge > MAX_EDGE_PX;
  const needsConvert = metadata.format !== 'jpeg';

  let outBuffer = rawBuffer;
  let finalWidth = metadata.width;
  let finalHeight = metadata.height;

  if (needsResize || needsConvert) {
    let pipeline = sharp(rawBuffer, { limitInputPixels }).rotate();
    if (needsResize) {
      pipeline = pipeline.resize({
        width: MAX_EDGE_PX,
        height: MAX_EDGE_PX,
        fit: 'inside',
        withoutEnlargement: true,
      });
    }
    outBuffer = await pipeline.jpeg({ quality: 88, mozjpeg: true }).toBuffer();
    const outMeta = await sharp(outBuffer, { limitInputPixels }).metadata();
    finalWidth = outMeta.width ?? finalWidth;
    finalHeight = outMeta.height ?? finalHeight;
  }

  await fs.promises.writeFile(outputPath, outBuffer);
  return {
    originalWidth: metadata.width,
    originalHeight: metadata.height,
    finalWidth,
    finalHeight,
    resized: needsResize,
    bytes: outBuffer.length,
  };
}

export async function syncCommonsAssets(options = {}) {
  const {
    catalogPath = COMMONS_CATALOG_PATH,
    manifestPath = MANIFEST_PATH,
    publicImagesDir = PUBLIC_IMAGES_DIR,
    apiBaseUrl = DEFAULT_API_BASE_URL,
    fetchImpl = fetch,
    concurrency = DEFAULT_DOWNLOAD_CONCURRENCY,
    skipExisting = false,
    syncDossier = true,
    silent = false,
  } = options;

  const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
  if (!Array.isArray(catalog) || catalog.length === 0) {
    throw new Error('src/data/commonsSources.json must be a non-empty array');
  }

  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  if (!Array.isArray(manifest)) {
    throw new Error('src/data/imageManifest.json must be a JSON array');
  }

  await fs.promises.mkdir(publicImagesDir, { recursive: true });

  // 1. Batch-fetch MediaWiki imageinfo metadata in chunks of up to 50 titles
  const infoByTitle = await queryCommonsImageInfoBatch(
    catalog.map((item) => item.commonsTitle),
    { apiBaseUrl, fetchImpl }
  );

  // 2. Validate ALL licences fail-closed BEFORE downloading any image
  const preparedItems = catalog.map((item) => {
    const info = infoByTitle.get(item.commonsTitle);
    const meta = info.extmetadata ?? {};

    const rawApiLicense = stripHtml(meta.LicenseShortName?.value) || item.licenseFallback || '';
    if (!isApprovedLicense(rawApiLicense)) {
      throw new Error(
        `Fail-closed licence check: "${item.commonsTitle}" has unapproved licence "${rawApiLicense}"`
      );
    }
    const apiLicense = normalizeLicense(rawApiLicense, item.licenseFallback);

    const creator = normalizeCreator(meta.Artist?.value, item.creatorFallback);
    const date = normalizeDate(meta.DateTimeOriginal?.value, item.dateFallback);
    const licenseUrl = normalizeLicenseUrl(
      meta.LicenseUrl?.value,
      item.licenseUrlFallback,
      apiLicense
    );

    return {
      item,
      imageUrl: info.url,
      apiLicense,
      manifestEntry: {
        file: item.file,
        caption: item.caption,
        alt: item.alt,
        category: item.category,
        source: item.source,
        archiveRef: item.archiveRef,
        ...(item.sourceId ? { sourceId: item.sourceId } : {}),
        date,
        creator,
        license: apiLicense,
        ...(licenseUrl ? { licenseUrl } : {}),
        sourceUrl: item.sourceUrl,
      },
    };
  });

  // 3. Download and normalize images with bounded concurrency while preserving catalog order
  let completedCount = 0;
  const downloadedItems = await mapWithConcurrency(preparedItems, concurrency, async (prepared) => {
    const outputPath = path.join(publicImagesDir, prepared.item.file);
    if (skipExisting && fs.existsSync(outputPath) && fs.statSync(outputPath).size > 0) {
      completedCount += 1;
      if (!silent) {
        console.log(
          `[${completedCount}/${catalog.length}] ${prepared.item.file} (cached on disk) · ${prepared.apiLicense}`
        );
      }
      return prepared.manifestEntry;
    }
    const dl = await downloadAndNormalizeImage(prepared.imageUrl, outputPath, fetchImpl);
    completedCount += 1;
    if (!silent) {
      const resizeNote = dl.resized
        ? ` (downscaled ${dl.originalWidth}x${dl.originalHeight} -> ${dl.finalWidth}x${dl.finalHeight})`
        : ` (${dl.finalWidth}x${dl.finalHeight})`;
      console.log(
        `[${completedCount}/${catalog.length}] ${prepared.item.file}${resizeNote} · ${(dl.bytes / 1024).toFixed(0)} KiB · ${prepared.apiLicense}`
      );
    }
    if (skipExisting) {
      await sleep(500);
    }
    return prepared.manifestEntry;
  });

  // 4. Merge completed entries into imageManifest.json in original catalog order
  const manifestIndexByFile = new Map(manifest.map((entry, idx) => [entry.file, idx]));
  for (const manifestEntry of downloadedItems) {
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
      `Synced ${downloadedItems.length} Wikimedia Commons assets into public/images/, merged provenance into src/data/imageManifest.json (${manifest.length} total entries), and synced ${dossierSync.updatedCount} dossier caption(s).`
    );
    console.log('Next step: run "npm run optimize:images" to regenerate WebP derivatives.');
  }
  return { syncedCount: downloadedItems.length, manifest };
}

if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) {
  const onlyMissing = process.argv.includes('--only-missing');
  syncCommonsAssets({
    skipExisting: onlyMissing,
    ...(onlyMissing ? { concurrency: 1 } : {}),
  }).catch((err) => {
    console.error(`Commons asset sync failed: ${err.message}`);
    process.exit(1);
  });
}
