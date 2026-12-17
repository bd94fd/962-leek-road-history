import { LANDMARK_INDEX } from '../data/landmarkIndex';
import type { GalleryItem, ImageLicense } from '../data/types';

export type GallerySortOrder = 'archive' | 'date-asc' | 'date-desc' | 'caption-asc';

export type LicenceTier = 'All' | 'open' | 'public-domain' | 'private';

export type GalleryEraFacet =
  'All' | 'pre-1900' | '1900-1949' | '1950s-1960s' | '1970s-1990s' | '2000s-2020s';

export const GALLERY_SORT_OPTIONS: readonly { value: GallerySortOrder; label: string }[] = [
  { value: 'archive', label: 'Featured' },
  { value: 'date-asc', label: 'Oldest first' },
  { value: 'date-desc', label: 'Newest first' },
  { value: 'caption-asc', label: 'Caption A–Z' },
];

export const GALLERY_ERA_OPTIONS: readonly { value: GalleryEraFacet; label: string }[] = [
  { value: 'All', label: 'All eras' },
  { value: 'pre-1900', label: 'Pre-1900' },
  { value: '1900-1949', label: '1900-1949' },
  { value: '1950s-1960s', label: '1950s-1960s' },
  { value: '1970s-1990s', label: '1970s-1990s' },
  { value: '2000s-2020s', label: '2000s-2020s' },
];

export const LICENCE_TIER_OPTIONS: readonly { value: LicenceTier; label: string }[] = [
  { value: 'All', label: 'All licences' },
  { value: 'open', label: 'Open & reusable' },
  { value: 'public-domain', label: 'Public domain' },
  { value: 'private', label: 'Private archive' },
];

/**
 * Curated lead filenames placed at the front of the default Featured / Archive order
 * so representative October 1964 Bert Bentley photographs open the gallery ahead of
 * technical document scans such as `epc_962_leek_road.png`.
 */
export const FEATURED_GALLERY_LEAD_FILES: readonly string[] = [
  'pasttrack_1964_trent_terrace_front.png',
  'pasttrack_1964_trent_terrace_rear.png',
  'pasttrack_1964_bucknall_park_view.png',
  'pasttrack_1964_bowling_greens_terrace.png',
];

const FEATURED_LEAD_RANK = new Map<string, number>(
  FEATURED_GALLERY_LEAD_FILES.map((file, idx) => [file, idx])
);

/**
 * Classifies an image licence string into a user-facing filter tier.
 */
export function getLicenceTier(license: ImageLicense): Exclude<LicenceTier, 'All'> {
  if (license === 'Public domain' || license === 'No restrictions') {
    return 'public-domain';
  }
  if (
    license.startsWith('CC ') ||
    license.startsWith('ODbL') ||
    license.startsWith('Open Government Licence')
  ) {
    return 'open';
  }
  return 'private';
}

export function getLicenceShortBadge(license: ImageLicense): string {
  switch (license) {
    case 'CC BY 4.0':
    case 'CC BY-SA 2.0':
    case 'CC BY-SA 4.0':
      return license;
    case 'ODbL 1.0 / CC BY-SA 2.0':
      return 'ODbL / CC';
    case 'Open Government Licence v1.0':
      return 'OGL v1.0';
    case 'Open Government Licence v3.0':
      return 'OGL v3.0';
    case 'No restrictions':
      return 'No restrictions';
    case 'Public domain':
      return 'Public domain';
    default:
      return 'Private archive';
  }
}

/**
 * Deterministically parses a representative 4-digit year from archival date strings
 * such as `'1883–1894'`, `'c.1950s'`, `'October 1964'`, `'6 June 2017'`, `'2022–2023'`.
 * Returns `null` if no 4-digit year is present.
 */
export function parseGalleryDateYear(dateText: string): number | null {
  const match = dateText.match(/\b(1[0-9]{3}|20[0-9]{2})s?\b/);
  return match ? Number(match[1]) : null;
}

/**
 * Returns true if the gallery item's date falls within the selected era facet.
 */
export function matchesGalleryEra(dateText: string, era: GalleryEraFacet): boolean {
  if (era === 'All') return true;
  const year = parseGalleryDateYear(dateText);
  if (year === null) return false;
  switch (era) {
    case 'pre-1900':
      return year < 1900;
    case '1900-1949':
      return year >= 1900 && year <= 1949;
    case '1950s-1960s':
      return year >= 1950 && year <= 1969;
    case '1970s-1990s':
      return year >= 1970 && year <= 1999;
    case '2000s-2020s':
      return year >= 2000;
  }
}

/**
 * Returns a decade label (e.g. '1960s') derived from `parseGalleryDateYear`, or `null` if unavailable.
 */
export function getGalleryItemDecade(dateText: string): string | null {
  const year = parseGalleryDateYear(dateText);
  if (year === null) return null;
  const decadeStart = Math.floor(year / 10) * 10;
  return `${decadeStart}s`;
}

/**
 * Checks whether a specific decade (e.g. '1960s') falls within a coarse era facet.
 */
export function isDecadeCompatibleWithEra(decade: string, era: GalleryEraFacet): boolean {
  if (era === 'All') return true;
  const match = decade.match(/^(\d{4})s$/);
  if (!match) return false;
  const startYear = Number(match[1]);
  switch (era) {
    case 'pre-1900':
      return startYear < 1900;
    case '1900-1949':
      return startYear >= 1900 && startYear <= 1940;
    case '1950s-1960s':
      return startYear >= 1950 && startYear <= 1960;
    case '1970s-1990s':
      return startYear >= 1970 && startYear <= 1990;
    case '2000s-2020s':
      return startYear >= 2000;
  }
}

export interface GalleryFacetOption {
  value: string;
  count: number;
}

/**
 * Returns sorted per-decade options (ascending chronologically) with plate counts.
 */
export function getGalleryDecadeOptions(items: readonly GalleryItem[]): GalleryFacetOption[] {
  const counts = new Map<string, number>();
  for (const item of items) {
    const decade = getGalleryItemDecade(item.date);
    if (!decade) continue;
    counts.set(decade, (counts.get(decade) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([value, count]) => ({ value, count }))
    .sort((a, b) => Number(a.value.slice(0, 4)) - Number(b.value.slice(0, 4)));
}

/**
 * Returns sorted archive-source options (alphabetical en-GB) with plate counts.
 */
export function getGallerySourceOptions(items: readonly GalleryItem[]): GalleryFacetOption[] {
  const counts = new Map<string, number>();
  for (const item of items) {
    const src = item.source.trim();
    if (!src) continue;
    counts.set(src, (counts.get(src) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([value, count]) => ({ value, count }))
    .sort((a, b) => a.value.localeCompare(b.value, 'en-GB'));
}

/**
 * Reverse lookup mapping any gallery filename referenced by `LANDMARK_INDEX`
 * (primary `imageFile` or `secondaryImageFiles`) to its landmark ID.
 */
export const LANDMARK_BY_GALLERY_FILE: ReadonlyMap<string, string> = (() => {
  const map = new Map<string, string>();
  for (const landmark of LANDMARK_INDEX) {
    if (!map.has(landmark.imageFile)) {
      map.set(landmark.imageFile, landmark.id);
    }
    for (const sec of landmark.secondaryImageFiles ?? []) {
      if (!map.has(sec)) {
        map.set(sec, landmark.id);
      }
    }
  }
  return map;
})();

/**
 * Sorts a copy of gallery items according to the selected sort order.
 */
export function sortGalleryItems(
  items: readonly GalleryItem[],
  sortOrder: GallerySortOrder
): GalleryItem[] {
  if (sortOrder === 'archive') {
    const leads: GalleryItem[] = [];
    const regular: GalleryItem[] = [];
    const trailingDocs: GalleryItem[] = [];
    for (const item of items) {
      if (FEATURED_LEAD_RANK.has(item.file)) {
        leads.push(item);
      } else if (item.file === 'epc_962_leek_road.png') {
        trailingDocs.push(item);
      } else {
        regular.push(item);
      }
    }
    leads.sort(
      (a, b) => (FEATURED_LEAD_RANK.get(a.file) ?? 0) - (FEATURED_LEAD_RANK.get(b.file) ?? 0)
    );
    return [...leads, ...regular, ...trailingDocs];
  }
  const copy = [...items];
  if (sortOrder === 'caption-asc') {
    copy.sort((a, b) => a.caption.localeCompare(b.caption, 'en-GB'));
    return copy;
  }
  copy.sort((a, b) => {
    const ya = parseGalleryDateYear(a.date);
    const yb = parseGalleryDateYear(b.date);
    if (ya === null && yb === null) return a.caption.localeCompare(b.caption, 'en-GB');
    if (ya === null) return 1;
    if (yb === null) return -1;
    if (ya === yb) return a.caption.localeCompare(b.caption, 'en-GB');
    return sortOrder === 'date-asc' ? ya - yb : yb - ya;
  });
  return copy;
}
