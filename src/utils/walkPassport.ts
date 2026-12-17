import { useCallback, useMemo, useSyncExternalStore } from 'react';
import {
  LOCAL_STORY_SUMMARIES,
  WALKING_ADVENTURES_INDEX,
  type WalkingAdventureId,
} from '../data/localStoriesIndex';

export const WALK_PASSPORT_STORAGE_KEY = 'bucknall-walk-passport-v1';

const VALID_STORY_IDS = new Set<string>(LOCAL_STORY_SUMMARIES.map((story) => story.id));
export const TOTAL_WALK_STORIES = LOCAL_STORY_SUMMARIES.length;

export interface TrailProgress {
  adventureId: WalkingAdventureId;
  title: string;
  accentColor: string;
  spotted: number;
  total: number;
  completed: boolean;
}

const listeners = new Set<() => void>();
let memoryFallbackIds: string[] = [];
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
    if (typeof entry === 'string' && VALID_STORY_IDS.has(entry) && !seen.has(entry)) {
      seen.add(entry);
      valid.push(entry);
    }
  }
  return valid;
}

function readRawSpottedIds(): string[] {
  if (typeof window === 'undefined') {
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
    } catch {
      // Private browsing / storage quota exceeded — keep in-memory fallback
    }
  }
  notifyListeners();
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

export function isStorySpotted(storyId: string): boolean {
  return readSpottedStoryIds().includes(storyId);
}

export function toggleSpottedStory(storyId: string): boolean {
  if (!VALID_STORY_IDS.has(storyId)) return false;
  const current = readRawSpottedIds();
  const exists = current.includes(storyId);
  const next = exists ? current.filter((id) => id !== storyId) : [...current, storyId];
  writeSpottedIds(next);
  return !exists;
}

export function resetWalkPassport(): void {
  memoryFallbackIds = [];
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(WALK_PASSPORT_STORAGE_KEY);
    } catch {
      // Private browsing / storage unavailable — memory already cleared
    }
  }
  notifyListeners();
}

export function restoreSpottedStories(ids: readonly string[]): void {
  writeSpottedIds([...ids]);
}

export function getTrailProgress(spottedSet: ReadonlySet<string>): TrailProgress[] {
  return WALKING_ADVENTURES_INDEX.map((adventure) => {
    const trailStories = LOCAL_STORY_SUMMARIES.filter(
      (story) => story.adventureId === adventure.id
    );
    const spotted = trailStories.filter((story) => spottedSet.has(story.id)).length;
    const total = trailStories.length;
    return {
      adventureId: adventure.id,
      title: adventure.title,
      accentColor: adventure.accentColor,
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

  const isSpotted = useCallback((storyId: string) => spottedIds.has(storyId), [spottedIds]);

  const toggleSpotted = useCallback((storyId: string) => {
    toggleSpottedStory(storyId);
  }, []);

  const resetPassport = useCallback(() => {
    resetWalkPassport();
  }, []);

  const restorePassport = useCallback((ids: readonly string[]) => {
    restoreSpottedStories(ids);
  }, []);

  const trailProgress = useMemo(() => getTrailProgress(spottedIds), [spottedIds]);

  const getTrailCount = useCallback(
    (adventureId: WalkingAdventureId) => {
      const found = trailProgress.find((entry) => entry.adventureId === adventureId);
      return found
        ? { spotted: found.spotted, total: found.total, completed: found.completed }
        : { spotted: 0, total: 0, completed: false };
    },
    [trailProgress]
  );

  const spottedCount = spottedIds.size;
  const totalCount = TOTAL_WALK_STORIES;
  const allCompleted = spottedCount === totalCount && totalCount > 0;

  return {
    spottedIds,
    isSpotted,
    toggleSpotted,
    spottedCount,
    totalCount,
    allCompleted,
    trailProgress,
    getTrailCount,
    resetPassport,
    restorePassport,
  };
}
