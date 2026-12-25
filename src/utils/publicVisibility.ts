/**
 * Shared public-visibility boundary isolating personal 962 Leek Road and Trent Terrace
 * house-research surfaces behind the unlisted `#private/962` route while keeping
 * underlying archival data, image manifests, and audio narration tracks intact.
 */

const PUBLIC_HIDDEN_STORY_IDS: ReadonlySet<string> = new Set(['962-leek-road-trent-terrace']);

/** Number of personal 962 stories excluded from public Stories counts. */
export const PUBLIC_HIDDEN_STORY_COUNT = PUBLIC_HIDDEN_STORY_IDS.size;

const PUBLIC_HIDDEN_LANDMARK_IDS: ReadonlySet<string> = new Set([
  '962-leek-road',
  '956-leek-road-comparable',
  '1018-leek-road-end-terrace',
  'bentley-1964-front',
  'bentley-1964-rear',
  'mra-shallow-workings-zone',
]);

/** Default public corridor landmark selected when opening or resetting the public Map. */
export const PUBLIC_DEFAULT_LANDMARK_ID = 'bucknall-northwood-station';

export function isPrivateStoryId(storyId: string): boolean {
  return PUBLIC_HIDDEN_STORY_IDS.has(storyId);
}

export function isPrivateLandmarkId(landmarkId: string): boolean {
  return PUBLIC_HIDDEN_LANDMARK_IDS.has(landmarkId);
}

export function filterPublicStoryIds(
  storyIds: readonly string[],
  includePrivate = false
): string[] {
  if (includePrivate) return [...storyIds];
  return storyIds.filter((storyId) => !PUBLIC_HIDDEN_STORY_IDS.has(storyId));
}

export function filterPublicStories<T extends { id: string }>(
  stories: readonly T[],
  includePrivate = false
): T[] {
  if (includePrivate) return [...stories];
  return stories.filter((story) => !PUBLIC_HIDDEN_STORY_IDS.has(story.id));
}

export function filterPublicLandmarks<T extends { id: string }>(
  landmarks: readonly T[],
  includePrivate = false
): T[] {
  if (includePrivate) return [...landmarks];
  return landmarks.filter((landmark) => !PUBLIC_HIDDEN_LANDMARK_IDS.has(landmark.id));
}
