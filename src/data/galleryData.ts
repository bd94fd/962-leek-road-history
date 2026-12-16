import imageManifest from './imageManifest.json';
import imageVariants from './imageVariants.json';
import type { GalleryItem, ImageVariant } from './types';

const variantsMap = imageVariants as Record<string, ImageVariant>;

export const GALLERY_ITEMS: GalleryItem[] = (imageManifest as GalleryItem[]).map((item) => ({
  ...item,
  variant: variantsMap[item.file],
}));

export const GALLERY_BY_FILE: ReadonlyMap<string, GalleryItem> = new Map<string, GalleryItem>(
  GALLERY_ITEMS.map((item) => [item.file, item])
);
