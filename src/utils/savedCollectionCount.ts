import { useSyncExternalStore } from 'react';

export const SAVED_COLLECTION_STORAGE_KEY = 'bucknall-saved-collection-v1';
export const SAVED_COLLECTION_CHANGE_EVENT = 'bucknall-saved-collection-change';

function countUniqueStrings(raw: unknown): number {
  if (!Array.isArray(raw)) return 0;
  const seen = new Set<string>();
  for (const entry of raw) {
    if (typeof entry !== 'string') continue;
    const trimmed = entry.trim();
    if (trimmed) seen.add(trimmed);
  }
  return seen.size;
}

let cachedRawStorage: string | null | undefined;
let cachedCount = 0;
let fallbackCountOverride: number | null = null;

function readSavedCollectionCount(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = window.localStorage.getItem(SAVED_COLLECTION_STORAGE_KEY);
    if (raw === null && fallbackCountOverride !== null) {
      return fallbackCountOverride;
    }
    if (raw === cachedRawStorage) {
      return cachedCount;
    }
    cachedRawStorage = raw;
    if (!raw) {
      cachedCount = 0;
      return 0;
    }
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      cachedCount = 0;
      return 0;
    }
    const obj = parsed as Record<string, unknown>;
    cachedCount =
      countUniqueStrings(obj.plates) +
      countUniqueStrings(obj.comparisons) +
      countUniqueStrings(obj.sources);
    return cachedCount;
  } catch {
    return fallbackCountOverride ?? cachedCount;
  }
}

function subscribeSavedCollectionCount(listener: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === SAVED_COLLECTION_STORAGE_KEY) {
      cachedRawStorage = undefined;
      fallbackCountOverride = null;
      listener();
    }
  };
  const onCustomChange = (event: Event) => {
    cachedRawStorage = undefined;
    if (event instanceof CustomEvent && typeof event.detail === 'number') {
      fallbackCountOverride = event.detail;
    } else {
      fallbackCountOverride = null;
    }
    listener();
  };
  window.addEventListener('storage', onStorage);
  window.addEventListener(SAVED_COLLECTION_CHANGE_EVENT, onCustomChange);
  return () => {
    window.removeEventListener('storage', onStorage);
    window.removeEventListener(SAVED_COLLECTION_CHANGE_EVENT, onCustomChange);
  };
}

function getServerCount(): number {
  return 0;
}

/**
 * Lightweight hook for the App header badge so the initial bundle does not statically
 * import the full savedCollection store and URL share encoder/decoder.
 */
export function useSavedCollectionCount(): number {
  return useSyncExternalStore(
    subscribeSavedCollectionCount,
    readSavedCollectionCount,
    getServerCount
  );
}
