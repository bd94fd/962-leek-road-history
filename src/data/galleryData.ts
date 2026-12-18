import { hydrateImageVariantsMap, type RawImageVariantEntry } from '../utils/imageVariantHydration';
import imageManifest from './imageManifest.json';
import imageVariants from './imageVariants.json';
import type { GalleryItem } from './types';

const variantsMap = hydrateImageVariantsMap(
  imageVariants as unknown as Record<string, RawImageVariantEntry>
);

export const GALLERY_ITEMS: GalleryItem[] = (imageManifest as GalleryItem[]).map((item) => ({
  ...item,
  variant: variantsMap[item.file],
}));

export const GALLERY_BY_FILE: ReadonlyMap<string, GalleryItem> = new Map<string, GalleryItem>(
  GALLERY_ITEMS.map((item) => [item.file, item])
);
