import { MAP_LANDMARKS } from '../data/mapData';
import type { GalleryItem, ImageLicense } from '../data/types';

export type GallerySortOrder = 'archive' | 'date-asc' | 'date-desc' | 'caption-asc';

export type LicenceTier = 'All' | 'open' | 'public-domain' | 'private';

export const GALLERY_SORT_OPTIONS: readonly { value: GallerySortOrder; label: string }[] = [
  { value: 'archive', label: 'Archive order' },
  { value: 'date-asc', label: 'Oldest first' },
  { value: 'date-desc', label: 'Newest first' },
  { value: 'caption-asc', label: 'Caption A–Z' },
];

export const LICENCE_TIER_OPTIONS: readonly { value: LicenceTier; label: string }[] = [
  { value: 'All', label: 'All licences' },
  { value: 'open', label: 'Open & reusable' },
  { value: 'public-domain', label: 'Public domain' },
  { value: 'private', label: 'Private archive' },
];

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
 * Reverse lookup mapping any gallery filename referenced by `MAP_LANDMARKS`
 * (primary `imageFile` or `secondaryImageFiles`) to its landmark ID.
 */
export const LANDMARK_BY_GALLERY_FILE: ReadonlyMap<string, string> = (() => {
  const map = new Map<string, string>();
  for (const landmark of MAP_LANDMARKS) {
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
    return [...items];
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
