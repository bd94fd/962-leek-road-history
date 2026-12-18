import { hydrateImageVariant, type RawImageVariantEntry } from '../utils/imageVariantHydration';
import mapPlatesRaw from './mapPlatesIndex.json';
import type { GalleryItem } from './types';

type CompactPlateRecord = Omit<GalleryItem, 'variant'> & { v?: RawImageVariantEntry };

export const MAP_PLATE_ITEMS: GalleryItem[] = (mapPlatesRaw as unknown as CompactPlateRecord[]).map(
  ({ v, ...item }) => ({
    ...item,
    variant: hydrateImageVariant(item.file, v),
  })
);

export const MAP_PLATES_BY_FILE: ReadonlyMap<string, GalleryItem> = new Map<string, GalleryItem>(
  MAP_PLATE_ITEMS.map((item) => [item.file, item])
);

export function resolveMapPlateItems(files: readonly string[]): GalleryItem[] {
  const resolved: GalleryItem[] = [];
  for (const file of files) {
    const item = MAP_PLATES_BY_FILE.get(file);
    if (item) resolved.push(item);
  }
  return resolved;
}
