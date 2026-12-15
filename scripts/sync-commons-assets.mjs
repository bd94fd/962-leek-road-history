import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const COMMONS_CATALOG_PATH = path.join(ROOT, 'src', 'data', 'commonsSources.json');
const MANIFEST_PATH = path.join(ROOT, 'src', 'data', 'imageManifest.json');
const PUBLIC_IMAGES_DIR = path.join(ROOT, 'public', 'images');

const USER_AGENT =
  '962-leek-road-history-asset-sync/1.0 (+https://github.com/bd94fd/962-leek-road-history)';
const MAX_EDGE_PX = 4096;
const RATE_LIMIT_MS = 350;
const REQUEST_TIMEOUT_MS = 30_000;

const APPROVED_LICENSE_PATTERNS = [
  /^public domain$/i,
  /^pd\b/i,
  /^no restrictions$/i,
  /^cc0\b/i,
  /^cc[- ]by(?:-sa)?\s*(?:2\.0|3\.0|4\.0)/i,
  /^open government licence/i,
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

function isApprovedLicense(licenseName) {
  const normalized = String(licenseName || '').trim();
  return APPROVED_LICENSE_PATTERNS.some((pattern) => pattern.test(normalized));
}

function normalizeLicenseUrl(rawUrl, fallbackUrl) {
  const candidate = String(rawUrl || fallbackUrl || '').trim();
  if (!candidate) return undefined;
  const httpsUrl = candidate.replace(/^http:\/\//i, 'https://');
  try {
    const parsed = new URL(httpsUrl);
    if (parsed.protocol === 'https:') {
      return httpsUrl;
    }
  } catch {
    // Ignore invalid URL
  }
  return undefined;
}

function normalizeDate(rawDate, fallbackDate) {
  const cleaned = stripHtml(rawDate);
  if (!cleaned) return fallbackDate;
  const isoMatch = cleaned.match(/\b(\d{4}-\d{2}-\d{2})\b/);
  if (isoMatch) return isoMatch[1];
  const yearMatch = cleaned.match(/\b(1[6-9]\d{2}|20\d{2})\b/);
  if (yearMatch && fallbackDate && fallbackDate.length > 4) {
    return fallbackDate;
  }
  return cleaned.length <= 40 ? cleaned : fallbackDate;
}

async function fetchWithRetry(url, attempts = 3) {
  let lastErr = null;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      const res = await fetch(url, {
        headers: { 'User-Agent': USER_AGENT },
        redirect: 'follow',
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
      if (res.ok) return res;
      if (![429, 502, 503, 504].includes(res.status) || attempt === attempts) {
        throw new Error(`HTTP ${res.status} for ${url}`);
      }
      const retryAfter = Number(res.headers.get('retry-after')) || attempt * 2;
      await sleep(retryAfter * 1000);
    } catch (err) {
      lastErr = err;
      if (attempt === attempts) throw err;
      await sleep(attempt * 1500);
    }
  }
  throw lastErr;
}

async function queryCommonsImageInfo(commonsTitle) {
  const params = new URLSearchParams({
    action: 'query',
    titles: commonsTitle,
    prop: 'imageinfo',
    iiprop: 'url|size|extmetadata',
    format: 'json',
    formatversion: '2',
  });
  const apiUrl = `https://commons.wikimedia.org/w/api.php?${params.toString()}`;
  const res = await fetchWithRetry(apiUrl);
  const json = await res.json();
  const page = json?.query?.pages?.[0];
  if (!page || page.missing || !Array.isArray(page.imageinfo) || page.imageinfo.length === 0) {
    throw new Error(`Wikimedia Commons image not found for "${commonsTitle}"`);
  }
  return page.imageinfo[0];
}

async function downloadAndNormalizeImage(imageUrl, outputPath) {
  const res = await fetchWithRetry(imageUrl);
  const rawBuffer = Buffer.from(await res.arrayBuffer());
  const metadata = await sharp(rawBuffer, { limitInputPixels: false }).metadata();
  if (!metadata.width || !metadata.height) {
    throw new Error(`Unable to read image dimensions for ${imageUrl}`);
  }

  const longestEdge = Math.max(metadata.width, metadata.height);
  const needsResize = longestEdge > MAX_EDGE_PX;
  const needsConvert = metadata.format !== 'jpeg';

  let outBuffer = rawBuffer;
  let finalWidth = metadata.width;
  let finalHeight = metadata.height;

  if (needsResize || needsConvert) {
    let pipeline = sharp(rawBuffer, { limitInputPixels: false }).rotate();
    if (needsResize) {
      pipeline = pipeline.resize({
        width: MAX_EDGE_PX,
        height: MAX_EDGE_PX,
        fit: 'inside',
        withoutEnlargement: true,
      });
    }
    outBuffer = await pipeline.jpeg({ quality: 88, mozjpeg: true }).toBuffer();
    const outMeta = await sharp(outBuffer).metadata();
    finalWidth = outMeta.width ?? finalWidth;
    finalHeight = outMeta.height ?? finalHeight;
  }

  fs.writeFileSync(outputPath, outBuffer);
  return {
    originalWidth: metadata.width,
    originalHeight: metadata.height,
    finalWidth,
    finalHeight,
    resized: needsResize,
    bytes: outBuffer.length,
  };
}

async function run() {
  const catalog = JSON.parse(fs.readFileSync(COMMONS_CATALOG_PATH, 'utf8'));
  if (!Array.isArray(catalog) || catalog.length === 0) {
    throw new Error('src/data/commonsSources.json must be a non-empty array');
  }

  const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
  if (!Array.isArray(manifest)) {
    throw new Error('src/data/imageManifest.json must be a JSON array');
  }

  fs.mkdirSync(PUBLIC_IMAGES_DIR, { recursive: true });

  const manifestIndexByFile = new Map(manifest.map((entry, idx) => [entry.file, idx]));
  let syncedCount = 0;

  for (let i = 0; i < catalog.length; i += 1) {
    const item = catalog[i];
    if (i > 0) {
      await sleep(RATE_LIMIT_MS);
    }

    const info = await queryCommonsImageInfo(item.commonsTitle);
    const meta = info.extmetadata ?? {};

    const apiLicense = stripHtml(meta.LicenseShortName?.value) || item.licenseFallback || '';
    if (!isApprovedLicense(apiLicense)) {
      throw new Error(
        `Fail-closed licence check: "${item.commonsTitle}" has unapproved licence "${apiLicense}"`
      );
    }

    const apiCreator = stripHtml(meta.Artist?.value) || item.creatorFallback || 'Unknown';
    const creator =
      apiCreator.length > 140 && item.creatorFallback ? item.creatorFallback : apiCreator;
    const date = normalizeDate(meta.DateTimeOriginal?.value, item.dateFallback);
    const licenseUrl = normalizeLicenseUrl(meta.LicenseUrl?.value, item.licenseUrlFallback);

    const outputPath = path.join(PUBLIC_IMAGES_DIR, item.file);
    const dl = await downloadAndNormalizeImage(info.url, outputPath);

    const manifestEntry = {
      file: item.file,
      caption: item.caption,
      alt: item.alt,
      category: item.category,
      source: item.source,
      archiveRef: item.archiveRef,
      date,
      creator,
      license: apiLicense,
      ...(licenseUrl ? { licenseUrl } : {}),
      sourceUrl: item.sourceUrl,
    };

    const existingIdx = manifestIndexByFile.get(item.file);
    if (existingIdx !== undefined) {
      manifest[existingIdx] = manifestEntry;
    } else {
      manifestIndexByFile.set(item.file, manifest.length);
      manifest.push(manifestEntry);
    }

    syncedCount += 1;
    const resizeNote = dl.resized
      ? ` (downscaled ${dl.originalWidth}x${dl.originalHeight} -> ${dl.finalWidth}x${dl.finalHeight})`
      : ` (${dl.finalWidth}x${dl.finalHeight})`;
    console.log(
      `[${syncedCount}/${catalog.length}] ${item.file}${resizeNote} · ${(dl.bytes / 1024).toFixed(0)} KiB · ${apiLicense}`
    );
  }

  fs.writeFileSync(MANIFEST_PATH, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
  console.log(
    `Synced ${syncedCount} Wikimedia Commons assets into public/images/ and merged provenance into src/data/imageManifest.json (${manifest.length} total entries).`
  );
  console.log('Next step: run "npm run optimize:images" to regenerate WebP derivatives.');
}

run().catch((err) => {
  console.error(`Commons asset sync failed: ${err.message}`);
  process.exit(1);
});
