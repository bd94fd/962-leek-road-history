import exploreMediaJson from '../data/exploreMedia.json';
import type { ImageVariant } from '../data/types';

export interface ExploreMediaEntry {
  file: string;
  alt: string;
  variant: ImageVariant;
}

const EXPLORE_MEDIA_MAP = exploreMediaJson as Record<string, ExploreMediaEntry | undefined>;

/**
 * Looks up a typed entry in `src/data/exploreMedia.json` by raw image filename.
 */
export function getExploreMediaEntry(imageFile: string): ExploreMediaEntry | undefined {
  return EXPLORE_MEDIA_MAP[imageFile];
}

/**
 * Unwraps the nested `.variant` object from `src/data/exploreMedia.json` for a raw image filename.
 */
export function getExploreMediaVariant(imageFile: string): ImageVariant | undefined {
  return EXPLORE_MEDIA_MAP[imageFile]?.variant;
}
