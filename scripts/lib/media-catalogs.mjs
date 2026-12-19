import fs from 'node:fs';
import path from 'node:path';

/**
 * Shared media catalog registry covering all structured archival media catalogs
 * mirrored into `src/data/imageManifest.json`.
 *
 * Consumed by:
 * - `scripts/check-assets.mjs`
 * - `scripts/validate-archive.mjs`
 * - `scripts/check-links.mjs`
 * - `scripts/sync-dossier-captions.mjs`
 */
export const MEDIA_CATALOGS = Object.freeze([
  Object.freeze({
    id: 'commons',
    label: 'Wikimedia Commons',
    relativePath: 'src/data/commonsSources.json',
    filePrefix: 'commons_',
    uniqueKeyFields: Object.freeze(['commonsTitle']),
    requiredFields: Object.freeze([
      'file',
      'commonsTitle',
      'caption',
      'alt',
      'category',
      'source',
      'archiveRef',
      'sourceId',
      'date',
      'creatorFallback',
      'licenseFallback',
      'sourceUrl',
    ]),
    parityFields: Object.freeze(['sourceId', 'date', 'archiveRef', 'sourceUrl']),
    urlFields: Object.freeze(['sourceUrl', 'licenseUrlFallback']),
  }),
  Object.freeze({
    id: 'pasttrack',
    label: 'Staffordshire Past Track',
    relativePath: 'src/data/pastTrackSources.json',
    filePrefix: 'pasttrack_',
    uniqueKeyFields: Object.freeze(['itemId']),
    requiredFields: Object.freeze([
      'file',
      'itemId',
      'caption',
      'alt',
      'category',
      'source',
      'archiveRef',
      'sourceId',
      'date',
      'creator',
      'license',
      'sourceUrl',
    ]),
    parityFields: Object.freeze(['sourceId', 'date', 'creator', 'archiveRef', 'sourceUrl']),
    urlFields: Object.freeze(['sourceUrl']),
  }),
  Object.freeze({
    id: 'crt',
    label: 'Canal & River Trust',
    relativePath: 'src/data/canalRiverTrustSources.json',
    filePrefix: 'crt_',
    uniqueKeyFields: Object.freeze(['recordSlug', 'plateIndex']),
    requiredFields: Object.freeze([
      'file',
      'recordSlug',
      'plateIndex',
      'caption',
      'alt',
      'category',
      'source',
      'archiveRef',
      'sourceId',
      'date',
      'creator',
      'license',
      'sourceUrl',
    ]),
    parityFields: Object.freeze(['sourceId', 'date', 'creator', 'archiveRef', 'sourceUrl']),
    urlFields: Object.freeze(['sourceUrl']),
  }),
]);

export function resolveCatalogPath(catalog, rootDir) {
  return path.join(rootDir, ...catalog.relativePath.split('/'));
}

export function loadMediaCatalog(catalog, rootDir) {
  const absPath = resolveCatalogPath(catalog, rootDir);
  if (!fs.existsSync(absPath)) {
    return { exists: false, absPath, entries: [] };
  }
  const entries = JSON.parse(fs.readFileSync(absPath, 'utf8'));
  return { exists: true, absPath, entries };
}

export function getCatalogUniqueKey(catalog, entry) {
  return catalog.uniqueKeyFields.map((field) => String(entry?.[field] ?? '')).join('::');
}

/**
 * Formats the canonical Section 4D summary text synced into `docs/962_leek_road_dossier.md`
 * between `<!-- sync:section-4d-summary:start -->` and `<!-- sync:section-4d-summary:end -->`.
 */
export function formatSection4dSummaryFromCounts(catalogCounts, slideCount) {
  const parts = MEDIA_CATALOGS.map((catalog) => {
    const count = catalogCounts[catalog.id] ?? 0;
    return `**${count} entries** in \`${catalog.relativePath}\``;
  });
  return `including ${parts.join(', ')}, and **${slideCount} numbered credits** below`;
}
