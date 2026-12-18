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

function readSavedCollectionCount(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = window.localStorage.getItem(SAVED_COLLECTION_STORAGE_KEY);
    if (!raw) return 0;
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return 0;
    const obj = parsed as Record<string, unknown>;
    return (
      countUniqueStrings(obj.plates) +
      countUniqueStrings(obj.comparisons) +
      countUniqueStrings(obj.sources)
    );
  } catch {
    return 0;
  }
}

function subscribeSavedCollectionCount(listener: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === SAVED_COLLECTION_STORAGE_KEY) {
      listener();
    }
  };
  window.addEventListener('storage', onStorage);
  window.addEventListener(SAVED_COLLECTION_CHANGE_EVENT, listener);
  return () => {
    window.removeEventListener('storage', onStorage);
    window.removeEventListener(SAVED_COLLECTION_CHANGE_EVENT, listener);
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
