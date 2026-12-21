import type { PrimaryNavId } from '../utils/hashState';

/**
 * Canonical user-facing navigation door labels and archive picture nouns.
 * Single source of truth across App navigation, diagnostics, error boundaries,
 * Global Search group prefixes, and GalleryView.
 */
export const PRIMARY_NAV_LABELS: Readonly<Record<PrimaryNavId, string>> = {
  explore: 'Stories',
  map: 'Map',
  house: '962 & Archive',
};

export const ARCHIVE_MEDIA_LABELS = {
  singular: 'picture',
  plural: 'pictures',
  singularTitle: 'Picture',
  pluralTitle: 'Pictures',
} as const;

export function buildNavSectionLabel(door: PrimaryNavId, subsection: string): string {
  const doorLabel = PRIMARY_NAV_LABELS[door];
  return subsection === doorLabel ? doorLabel : `${doorLabel} · ${subsection}`;
}
