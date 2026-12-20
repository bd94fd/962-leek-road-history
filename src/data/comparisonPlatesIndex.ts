import { hydrateImageVariant, type RawImageVariantEntry } from '../utils/imageVariantHydration';
import comparisonPlatesRaw from './comparisonPlatesIndex.json';
import type { GalleryItem } from './types';

type CompactPlateRecord = Omit<GalleryItem, 'variant'> & { v?: RawImageVariantEntry };

const COMPARISON_PLATE_ITEMS: GalleryItem[] = (
  comparisonPlatesRaw as unknown as CompactPlateRecord[]
).map(({ v, ...item }) => ({
  ...item,
  variant: hydrateImageVariant(item.file, v),
}));

export const COMPARISON_PLATES_BY_FILE: ReadonlyMap<string, GalleryItem> = new Map<
  string,
  GalleryItem
>(COMPARISON_PLATE_ITEMS.map((item) => [item.file, item]));
