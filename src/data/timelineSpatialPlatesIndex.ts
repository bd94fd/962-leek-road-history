import { hydrateImageVariant, type RawImageVariantEntry } from '../utils/imageVariantHydration';
import timelineSpatialPlatesRaw from './timelineSpatialPlatesIndex.json';
import type { GalleryItem } from './types';

type CompactPlateRecord = Omit<GalleryItem, 'variant'> & { v?: RawImageVariantEntry };

const TIMELINE_SPATIAL_PLATE_ITEMS: readonly GalleryItem[] = (
  timelineSpatialPlatesRaw as unknown as CompactPlateRecord[]
).map(({ v, ...item }) => ({
  ...item,
  variant: hydrateImageVariant(item.file, v),
}));

export const TIMELINE_SPATIAL_PLATES_BY_FILE: ReadonlyMap<string, GalleryItem> = new Map<
  string,
  GalleryItem
>(TIMELINE_SPATIAL_PLATE_ITEMS.map((item) => [item.file, item]));

export function resolveTimelineSpatialPlates(files: readonly string[]): GalleryItem[] {
  const resolved: GalleryItem[] = [];
  for (const file of files) {
    const item = TIMELINE_SPATIAL_PLATES_BY_FILE.get(file);
    if (item) resolved.push(item);
  }
  return resolved;
}
