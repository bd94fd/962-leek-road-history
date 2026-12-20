import { hydrateImageVariant, type RawImageVariantEntry } from '../utils/imageVariantHydration';
import storyPlatesRaw from './storyPlatesIndex.json';
import type { GalleryItem } from './types';

type CompactPlateRecord = Omit<GalleryItem, 'variant'> & { v?: RawImageVariantEntry };

const STORY_PLATE_ITEMS: GalleryItem[] = (storyPlatesRaw as unknown as CompactPlateRecord[]).map(
  ({ v, ...item }) => ({
    ...item,
    variant: hydrateImageVariant(item.file, v),
  })
);

export const STORY_PLATES_BY_FILE: ReadonlyMap<string, GalleryItem> = new Map<string, GalleryItem>(
  STORY_PLATE_ITEMS.map((item) => [item.file, item])
);

export function resolveStoryPlateItems(files: readonly string[]): GalleryItem[] {
  const resolved: GalleryItem[] = [];
  for (const file of files) {
    const item = STORY_PLATES_BY_FILE.get(file);
    if (item) resolved.push(item);
  }
  return resolved;
}
