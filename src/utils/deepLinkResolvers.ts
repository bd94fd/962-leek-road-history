import type { GalleryItem } from '../data/types';

export interface DeepLinkImageResult {
  item: GalleryItem;
  items: GalleryItem[];
}

export async function loadDeepLinkImage(imgFile: string): Promise<DeepLinkImageResult | null> {
  const { GALLERY_BY_FILE, GALLERY_ITEMS } = await import('../data/galleryData');
  const found = GALLERY_BY_FILE.get(imgFile);
  return found ? { item: found, items: GALLERY_ITEMS } : null;
}

export async function loadDeepLinkStoryFallback(
  storyId: string,
  allStoryIds: readonly string[]
): Promise<{ storyId: string; storyIds: readonly string[] } | null> {
  const { ENRICHED_LOCAL_STORIES } = await import('../data/localStories');
  const found = ENRICHED_LOCAL_STORIES.find((s) => s.id === storyId);
  if (!found) return null;
  const trailIds = ENRICHED_LOCAL_STORIES.filter((s) => s.adventureId === found.adventureId).map(
    (s) => s.id
  );
  return {
    storyId: found.id,
    storyIds: trailIds.length > 0 ? trailIds : allStoryIds,
  };
}

export async function hasDeepLinkComparePair(compareId: string): Promise<boolean> {
  const { COMPARISON_PAIRS } = await import('../data/comparisonPairs');
  return COMPARISON_PAIRS.some((pair) => pair.id === compareId);
}
