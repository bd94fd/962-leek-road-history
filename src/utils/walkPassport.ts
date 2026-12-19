import { useCallback, useMemo, useSyncExternalStore } from 'react';
import {
  LOCAL_STORY_SUMMARIES,
  WALKING_ADVENTURES_INDEX,
  type WalkingAdventureId,
} from '../data/localStoriesIndex';
import {
  ALL_WALKTHROUGH_STAMP_IDS,
  resolveCanonicalStampId,
  WALKTHROUGH_SUMMARIES,
  type WalkthroughKind,
} from '../data/walkthroughsIndex';

const WALK_PASSPORT_STORAGE_KEY = 'bucknall-walk-passport-v1';

const VALID_STORY_IDS = new Set<string>(LOCAL_STORY_SUMMARIES.map((story) => story.id));
const VALID_STAMP_IDS = new Set<string>([
  ...LOCAL_STORY_SUMMARIES.map((story) => story.id),
  ...ALL_WALKTHROUGH_STAMP_IDS,
]);
const TOTAL_WALK_STORIES = LOCAL_STORY_SUMMARIES.length;
const TOTAL_WALKTHROUGH_STAMPS = ALL_WALKTHROUGH_STAMP_IDS.length;

export interface TrailProgress {
  adventureId: WalkingAdventureId;
  title: string;
  shortTitle: string;
  accentColor: string;
  spotted: number;
  total: number;
  completed: boolean;
}

export interface WalkthroughProgress {
  walkthroughId: string;
  kind: WalkthroughKind;
  title: string;
  shortTitle: string;
  accentColor: string;
  spotted: number;
  total: number;
  completed: boolean;
}

const listeners = new Set<() => void>();
let memoryFallbackIds: string[] = [];
let storageFallbackActive = false;
let cachedSnapshotKey = '';
let cachedSnapshot: readonly string[] = [];
let storageListenerAttached = false;

function notifyListeners(): void {
  for (const listener of listeners) {
    listener();
  }
}

function sanitizeStoryIds(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const valid: string[] = [];
  for (const entry of raw) {
    if (typeof entry !== 'string') continue;
    const canonical = VALID_STAMP_IDS.has(entry) ? entry : resolveCanonicalStampId(entry);
    if (canonical && VALID_STAMP_IDS.has(canonical) && !seen.has(canonical)) {
      seen.add(canonical);
      valid.push(canonical);
    }
  }
  return valid;
}

function readRawSpottedIds(): string[] {
  if (typeof window === 'undefined' || storageFallbackActive) {
    return [...memoryFallbackIds];
  }
  try {
    const raw = window.localStorage.getItem(WALK_PASSPORT_STORAGE_KEY);
    if (raw === null) {
      return [];
    }
    const parsed: unknown = JSON.parse(raw);
    const sanitized = sanitizeStoryIds(parsed);
    memoryFallbackIds = sanitized;
    return sanitized;
  } catch {
    return [...memoryFallbackIds];
  }
}

function writeSpottedIds(ids: string[]): void {
  const sanitized = sanitizeStoryIds(ids);
  memoryFallbackIds = sanitized;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(WALK_PASSPORT_STORAGE_KEY, JSON.stringify(sanitized));
      storageFallbackActive = false;
    } catch {
      // Private browsing / storage quota exceeded — keep in-memory fallback
      storageFallbackActive = true;
    }
  }
  notifyListeners();
}

export function isStampableWalkthroughId(storyOrStopOrLandmarkId: string): boolean {
  if (VALID_STAMP_IDS.has(storyOrStopOrLandmarkId)) return true;
  const canonical = resolveCanonicalStampId(storyOrStopOrLandmarkId);
  return Boolean(canonical && VALID_STAMP_IDS.has(canonical));
}

export function readSpottedStoryIds(): readonly string[] {
  const ids = readRawSpottedIds();
  const key = ids.join('|');
  if (key !== cachedSnapshotKey) {
    cachedSnapshotKey = key;
    cachedSnapshot = Object.freeze(ids);
  }
  return cachedSnapshot;
}

function toggleSpottedStory(storyOrStopId: string): boolean {
  const canonical = VALID_STAMP_IDS.has(storyOrStopId)
    ? storyOrStopId
    : resolveCanonicalStampId(storyOrStopId);
  if (!canonical || !VALID_STAMP_IDS.has(canonical)) return false;
  const current = readRawSpottedIds();
  const exists = current.includes(canonical);
  const next = exists ? current.filter((id) => id !== canonical) : [...current, canonical];
  writeSpottedIds(next);
  return !exists;
}

function resetWalkPassport(): void {
  memoryFallbackIds = [];
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(WALK_PASSPORT_STORAGE_KEY);
      storageFallbackActive = false;
    } catch {
      // Private browsing / storage unavailable — memory already cleared
      storageFallbackActive = true;
    }
  }
  notifyListeners();
}

function restoreSpottedStories(ids: readonly string[]): void {
  writeSpottedIds([...ids]);
}

function getTrailProgress(spottedSet: ReadonlySet<string>): TrailProgress[] {
  return WALKING_ADVENTURES_INDEX.map((adventure) => {
    const trailStories = LOCAL_STORY_SUMMARIES.filter(
      (story) => story.adventureId === adventure.id
    );
    const spotted = trailStories.filter((story) => spottedSet.has(story.id)).length;
    const total = trailStories.length;
    return {
      adventureId: adventure.id,
      title: adventure.title,
      shortTitle: adventure.shortTitle,
      accentColor: adventure.accentColor,
      spotted,
      total,
      completed: total > 0 && spotted === total,
    };
  });
}

function getWalkthroughProgress(spottedSet: ReadonlySet<string>): WalkthroughProgress[] {
  return WALKTHROUGH_SUMMARIES.map((wt) => {
    const uniqueStampIds = Array.from(new Set(wt.stops.map((stop) => stop.stampId)));
    const spotted = uniqueStampIds.filter((stampId) => spottedSet.has(stampId)).length;
    const total = uniqueStampIds.length;
    return {
      walkthroughId: wt.id,
      kind: wt.kind,
      title: wt.title,
      shortTitle: wt.shortTitle,
      accentColor: wt.accentColor,
      spotted,
      total,
      completed: total > 0 && spotted === total,
    };
  });
}

function subscribePassport(listener: () => void): () => void {
  listeners.add(listener);
  if (typeof window !== 'undefined' && !storageListenerAttached) {
    storageListenerAttached = true;
    window.addEventListener('storage', (event) => {
      if (event.key === null || event.key === WALK_PASSPORT_STORAGE_KEY) {
        storageFallbackActive = false;
        notifyListeners();
      }
    });
  }
  return () => {
    listeners.delete(listener);
  };
}

const EMPTY_SNAPSHOT: readonly string[] = Object.freeze([]);
function getServerSnapshot(): readonly string[] {
  return EMPTY_SNAPSHOT;
}

export function useWalkPassport() {
  const spottedList = useSyncExternalStore(
    subscribePassport,
    readSpottedStoryIds,
    getServerSnapshot
  );

  const spottedIds = useMemo(() => new Set<string>(spottedList), [spottedList]);

  const isSpotted = useCallback(
    (storyOrStopId: string) => {
      const canonical = VALID_STAMP_IDS.has(storyOrStopId)
        ? storyOrStopId
        : resolveCanonicalStampId(storyOrStopId);
      return canonical ? spottedIds.has(canonical) : false;
    },
    [spottedIds]
  );

  const toggleSpotted = useCallback((storyOrStopId: string) => {
    toggleSpottedStory(storyOrStopId);
  }, []);

  const resetPassport = useCallback(() => {
    resetWalkPassport();
  }, []);

  const restorePassport = useCallback((ids: readonly string[]) => {
    restoreSpottedStories(ids);
  }, []);

  const trailProgress = useMemo(() => getTrailProgress(spottedIds), [spottedIds]);
  const walkthroughProgress = useMemo(() => getWalkthroughProgress(spottedIds), [spottedIds]);

  const getTrailCount = useCallback(
    (adventureId: WalkingAdventureId) => {
      const found = trailProgress.find((entry) => entry.adventureId === adventureId);
      return found
        ? { spotted: found.spotted, total: found.total, completed: found.completed }
        : { spotted: 0, total: 0, completed: false };
    },
    [trailProgress]
  );

  const getWalkthroughCount = useCallback(
    (walkthroughId: string) => {
      const found = walkthroughProgress.find((entry) => entry.walkthroughId === walkthroughId);
      return found
        ? { spotted: found.spotted, total: found.total, completed: found.completed }
        : { spotted: 0, total: 0, completed: false };
    },
    [walkthroughProgress]
  );

  const spottedCount = useMemo(
    () => spottedList.filter((id) => VALID_STORY_IDS.has(id)).length,
    [spottedList]
  );
  const totalCount = TOTAL_WALK_STORIES;
  const allCompleted = spottedCount === totalCount && totalCount > 0;
  const allWalkthroughSpottedCount = spottedIds.size;
  const totalWalkthroughStampCount = TOTAL_WALKTHROUGH_STAMPS;

  return {
    spottedIds,
    isSpotted,
    toggleSpotted,
    spottedCount,
    totalCount,
    allCompleted,
    allWalkthroughSpottedCount,
    totalWalkthroughStampCount,
    trailProgress,
    walkthroughProgress,
    getTrailCount,
    getWalkthroughCount,
    resetPassport,
    restorePassport,
  };
}
