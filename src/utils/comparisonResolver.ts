import type { ComparisonPair, GalleryItem } from '../data/types';
import { parseCustomComparisonId } from './savedCollection';

/**
 * Resolves saved comparison IDs (both curated `COMPARISON_PAIRS` and `custom:<before>|<after>`)
 * into concrete `ComparisonPair` objects, preserving saved order.
 */
export function resolveSavedComparisons(
  comparisonIds: readonly string[],
  comparisonById: ReadonlyMap<string, ComparisonPair>,
  galleryByFile: ReadonlyMap<string, GalleryItem> | null
): ComparisonPair[] {
  const out: ComparisonPair[] = [];
  for (const id of comparisonIds) {
    const curated = comparisonById.get(id);
    if (curated) {
      out.push(curated);
      continue;
    }
    const parsedCustom = parseCustomComparisonId(id);
    if (parsedCustom && galleryByFile) {
      const beforeItem = galleryByFile.get(parsedCustom.beforeFile);
      const afterItem = galleryByFile.get(parsedCustom.afterFile);
      if (beforeItem && afterItem) {
        const sourceIds = Array.from(
          new Set(
            [beforeItem.sourceId, afterItem.sourceId].filter(
              (srcId): srcId is NonNullable<typeof srcId> => Boolean(srcId)
            )
          )
        );
        out.push({
          id,
          title: `Custom: ${beforeItem.date} vs ${afterItem.date}`,
          location: 'Custom Two-Plate Comparison',
          beforeLabel: beforeItem.date,
          beforeFile: parsedCustom.beforeFile,
          afterLabel: afterItem.date,
          afterFile: parsedCustom.afterFile,
          notes: `${beforeItem.caption} compared with ${afterItem.caption}.`,
          sourceIds,
        });
      }
    }
  }
  return out;
}

/**
 * Collects unique mapped landmark IDs across saved plates, curated & custom comparisons,
 * saved stories, and saved landmarks.
 */
export function collectPackMappedLandmarkIds(opts: {
  plates: readonly GalleryItem[];
  comparisons: readonly ComparisonPair[];
  storyLandmarkIds?: readonly string[];
  landmarkIds?: readonly string[];
  landmarksByGalleryFile: ReadonlyMap<string, readonly string[]>;
}): string[] {
  const ids = new Set<string>();
  for (const plate of opts.plates) {
    for (const lmId of opts.landmarksByGalleryFile.get(plate.file) ?? []) {
      ids.add(lmId);
    }
  }
  for (const pair of opts.comparisons) {
    if (pair.landmarkId) {
      ids.add(pair.landmarkId);
    }
    for (const lmId of opts.landmarksByGalleryFile.get(pair.beforeFile) ?? []) {
      ids.add(lmId);
    }
    for (const lmId of opts.landmarksByGalleryFile.get(pair.afterFile) ?? []) {
      ids.add(lmId);
    }
  }
  for (const lmId of opts.storyLandmarkIds ?? []) {
    if (lmId) ids.add(lmId);
  }
  for (const lmId of opts.landmarkIds ?? []) {
    if (lmId) ids.add(lmId);
  }
  return Array.from(ids);
}
