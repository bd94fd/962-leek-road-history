import fs from 'node:fs';
import path from 'node:path';
import {
  DEFAULT_DOWNLOAD_CONCURRENCY,
  DEFAULT_MAX_REDIRECTS,
  DEFAULT_REQUEST_TIMEOUT_MS,
  downloadAndNormalizeAssetImage,
  fetchWithRetry as fetchWithRetryShared,
  loadCatalogAndManifest,
  MANIFEST_PATH,
  PUBLIC_IMAGES_DIR,
  readBoundedResponseBuffer as readBoundedResponseBufferShared,
  runAssetSync,
  runAssetSyncCli,
  validateHttpsAllowlistedUrl,
} from './lib/asset-sync.mjs';
import { mapWithConcurrency } from './lib/concurrency.mjs';
import { DEFAULT_MAX_JSON_BYTES, readBoundedResponseJson } from './lib/http-body.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');

const COMMONS_CATALOG_PATH = path.join(ROOT, 'src', 'data', 'commonsSources.json');

const DEFAULT_API_BASE_URL = 'https://commons.wikimedia.org/w/api.php';
const MAX_EDGE_PX = 4096;
const REQUEST_TIMEOUT_MS = DEFAULT_REQUEST_TIMEOUT_MS;
export const MEDIAWIKI_MAX_TITLES_PER_QUERY = 50;
export { DEFAULT_DOWNLOAD_CONCURRENCY };
export const ALLOWED_API_HOSTS = new Set(['commons.wikimedia.org']);
export const ALLOWED_IMAGE_HOSTS = new Set(['upload.wikimedia.org']);
export const MAX_REDIRECTS = DEFAULT_MAX_REDIRECTS;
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
  /^(?:(?:[1-9]|[12][0-9]|3[01]) (?:January|February|March|April|May|June|July|August|September|October|November|December) (?:1[5-9][0-9]{2}|20[0-9]{2})|(?:January|February|March|April|May|June|July|August|September|October|November|December) (?:1[5-9][0-9]{2}|20[0-9]{2})|(?:1[5-9][0-9]{2}|20[0-9]{2})(?:–(?:1[5-9][0-9]{2}|20[0-9]{2}))?|c\.(?:1[5-9][0-9]{2}|20[0-9]{2})s?)$/;

export function isApprovedLicense(licenseName) {
  const normalized = String(licenseName || '').trim();
  return APPROVED_LICENSE_PATTERNS.some((pattern) => pattern.test(normalized));
}

export function normalizeLicense(rawLicense, fallbackLicense) {
  const candidate = String(rawLicense || fallbackLicense || '').trim();
  if (/^cc[- ]by\s*2\.0\b/i.test(candidate)) return 'CC BY 2.0';
  if (/^cc[- ]by\s*2\.5\b/i.test(candidate)) return 'CC BY 2.5';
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
  // Duplicated Unknown author token (e.g. "Unknown author Unknown author ...")
  if (/\bUnknown\s+author\s+Unknown\s+author\b/i.test(value)) {
    return true;
  }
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
  const cleanedApi = stripHtml(apiCreator).replace(/\b(Unknown\s+author)(?:\s+\1)+\b/gi, '$1');
  const cleanedFallback = String(creatorFallback || '')
    .trim()
    .replace(/\b(Unknown\s+author)(?:\s+\1)+\b/gi, '$1');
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
  const yearMatch = cleaned.match(/\b(1[5-9]\d{2}|20\d{2})\b/);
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

export function validateWikimediaUrl(rawUrl, allowedHosts) {
  return validateHttpsAllowlistedUrl(rawUrl, allowedHosts);
}

export async function fetchWithRetry(
  url,
  attempts = 3,
  fetchImpl = fetch,
  { allowedHosts = ALLOWED_API_HOSTS, maxRedirects = MAX_REDIRECTS } = {}
) {
  return fetchWithRetryShared(url, attempts, fetchImpl, {
    allowedHosts,
    maxRedirects,
    timeoutMs: REQUEST_TIMEOUT_MS,
    validateUrl: validateWikimediaUrl,
  });
}

export async function readBoundedResponseBuffer(res, maxBytes = MAX_DOWNLOAD_BYTES) {
  return readBoundedResponseBufferShared(res, maxBytes);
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
    concurrency = DEFAULT_DOWNLOAD_CONCURRENCY,
    maxResponseBytes = DEFAULT_MAX_JSON_BYTES,
  } = options;

  const infoByRequestedTitle = new Map();
  const uniqueTitles = [...new Set(titles)];
  const chunks = chunkArray(uniqueTitles, chunkSize);

  const chunkResults = await mapWithConcurrency(chunks, concurrency, async (chunk) => {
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
    const json = await readBoundedResponseJson(res, maxResponseBytes);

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

    const resolvedEntries = [];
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
      resolvedEntries.push([requestedTitle, page.imageinfo[0]]);
    }
    return resolvedEntries;
  });

  for (const entries of chunkResults) {
    for (const [requestedTitle, imageInfo] of entries) {
      infoByRequestedTitle.set(requestedTitle, imageInfo);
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
  const { originalWidth, originalHeight, finalWidth, finalHeight, resized, bytes } =
    await downloadAndNormalizeAssetImage(imageUrl, outputPath, fetchImpl, {
      allowedHosts: ALLOWED_IMAGE_HOSTS,
      maxBytes,
      limitInputPixels,
      rejectEmpty: false,
      maxEdgePx: MAX_EDGE_PX,
      targetFormat: 'jpeg',
      jpegQuality: 88,
      maxRedirects: MAX_REDIRECTS,
      timeoutMs: REQUEST_TIMEOUT_MS,
      validateUrl: validateWikimediaUrl,
    });
  return { originalWidth, originalHeight, finalWidth, finalHeight, resized, bytes };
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

  // Validate ALL catalog filenames and directory containment fail-closed BEFORE any network fetch
  const { catalog, manifest, outputPathByFile } = loadCatalogAndManifest(
    catalogPath,
    manifestPath,
    publicImagesDir,
    { catalogLabel: 'src/data/commonsSources.json' }
  );

  await fs.promises.mkdir(publicImagesDir, { recursive: true });

  // 1. Batch-fetch MediaWiki imageinfo metadata in chunks of up to 50 titles
  const infoByTitle = await queryCommonsImageInfoBatch(
    catalog.map((item) => item.commonsTitle),
    { apiBaseUrl, fetchImpl, concurrency }
  );

  // 2. Validate ALL licences fail-closed BEFORE downloading any image
  let catalogCoordsUpdated = false;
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

    const parsedLat = Number(stripHtml(meta.GPSLatitude?.value));
    const parsedLon = Number(stripHtml(meta.GPSLongitude?.value));
    if (
      Number.isFinite(parsedLat) &&
      Number.isFinite(parsedLon) &&
      Math.abs(parsedLat) <= 90 &&
      Math.abs(parsedLon) <= 180 &&
      (item.geoLat === undefined || item.geoLon === undefined)
    ) {
      item.geoLat = Number(parsedLat.toFixed(6));
      item.geoLon = Number(parsedLon.toFixed(6));
      catalogCoordsUpdated = true;
    }

    return {
      item,
      outputPath: outputPathByFile.get(item.file),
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

  if (catalogCoordsUpdated) {
    fs.writeFileSync(catalogPath, `${JSON.stringify(catalog, null, 2)}\n`);
  }

  // 3. Download and normalize images with bounded concurrency and merge into imageManifest.json
  return runAssetSync({
    preparedItems,
    manifest,
    manifestPath,
    publicImagesDir,
    concurrency,
    delayMs: 0,
    skipExisting,
    syncDossier,
    silent,
    providerLabel: 'Wikimedia Commons',
    optimizeHint: 'Next step: run "npm run optimize:images" to regenerate WebP derivatives.',
    downloadItem: (prepared) =>
      downloadAndNormalizeImage(prepared.imageUrl, prepared.outputPath, fetchImpl),
    formatCachedLog: ({ completedCount, totalCount, prepared }) =>
      `[${completedCount}/${totalCount}] ${prepared.item.file} (cached on disk) · ${prepared.apiLicense}`,
    formatDownloadedLog: ({ completedCount, totalCount, prepared, downloadResult: dl }) => {
      const resizeNote = dl.resized
        ? ` (downscaled ${dl.originalWidth}x${dl.originalHeight} -> ${dl.finalWidth}x${dl.finalHeight})`
        : ` (${dl.finalWidth}x${dl.finalHeight})`;
      return `[${completedCount}/${totalCount}] ${prepared.item.file}${resizeNote} · ${(dl.bytes / 1024).toFixed(0)} KiB · ${prepared.apiLicense}`;
    },
    buildManifestEntry: (prepared) => prepared.manifestEntry,
  });
}

runAssetSyncCli(import.meta.filename, syncCommonsAssets, 'Commons asset sync failed');
