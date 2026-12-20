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
