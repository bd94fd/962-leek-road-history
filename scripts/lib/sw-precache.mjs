import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Shared precache chunk prefixes imported by vite.config.ts and scripts/check-dist.mjs.
 * Retired public modules (TrailPrintSheet, offlineTrails) are excluded.
 */
export const TRAIL_CODE_CHUNK_PREFIXES = [
  'HistoricMapTab',
  'ExploreBelowFold',
  'LookAroundYouPanel',
  'AppModals',
  'LightboxModal',
  'StoryReaderModal',
  'InlineThenNowCompare',
  'AudioTourMiniPlayer',
  'AudioTourContext',
  'leaflet-vendor',
];

/**
 * Compute the 12-hex SHA-256 cache-version suffix for shipped dist/index.html.
 */
export function computeIndexHtmlCacheHash(indexHtmlPath) {
  return crypto
    .createHash('sha256')
    .update(fs.readFileSync(indexHtmlPath))
    .digest('hex')
    .slice(0, 12);
}

/**
 * Stamp APP_CACHE in dist/sw.js with the 12-hex SHA-256 hash of dist/index.html.
 * Handles both the initial `__BUILD_CACHE_VERSION__` placeholder and re-stamping
 * an already-stamped `bucknall-archive-app-<12hex>` after prerendering overwrites dist/index.html.
 */
export function stampServiceWorkerAppCache(distDir) {
  const indexHtmlPath = path.join(distDir, 'index.html');
  const distSwPath = path.join(distDir, 'sw.js');
  if (!fs.existsSync(indexHtmlPath) || !fs.existsSync(distSwPath)) {
    return null;
  }
  const hash = computeIndexHtmlCacheHash(indexHtmlPath);
  const swContent = fs.readFileSync(distSwPath, 'utf8');
  let stamped = swContent.replaceAll('__BUILD_CACHE_VERSION__', hash);
  stamped = stamped.replace(
    /(const\s+APP_CACHE\s*=\s*['"]bucknall-archive-app-)(?:__BUILD_CACHE_VERSION__|[0-9a-f]{12})(['"];)/,
    `$1${hash}$2`
  );
  if (stamped !== swContent) {
    fs.writeFileSync(distSwPath, stamped, 'utf8');
  }
  return { hash, distSwPath };
}
