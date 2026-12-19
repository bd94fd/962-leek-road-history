import { useSyncExternalStore } from 'react';

export const SAVED_COLLECTION_STORAGE_KEY = 'bucknall-saved-collection-v1';
export const SAVED_COLLECTIONS_STORAGE_KEY = 'bucknall-saved-collections-v2';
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

function countCollectionObject(obj: Record<string, unknown>): number {
  return (
    countUniqueStrings(obj.plates) +
    countUniqueStrings(obj.comparisons) +
    countUniqueStrings(obj.sources) +
    countUniqueStrings(obj.stories) +
    countUniqueStrings(obj.landmarks)
  );
}

let cachedRawStorageKey: string | null | undefined;
let cachedCount = 0;
let fallbackCountOverride: number | null = null;

function readSavedCollectionCount(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const rawV2 = window.localStorage.getItem(SAVED_COLLECTIONS_STORAGE_KEY);
    const rawV1 = rawV2 === null ? window.localStorage.getItem(SAVED_COLLECTION_STORAGE_KEY) : null;
    if (rawV2 === null && rawV1 === null && fallbackCountOverride !== null) {
      return fallbackCountOverride;
    }
    const cacheSig = rawV2 !== null ? `v2:${rawV2}` : rawV1 !== null ? `v1:${rawV1}` : null;
    if (cacheSig === cachedRawStorageKey) {
      return cachedCount;
    }
    cachedRawStorageKey = cacheSig;

    if (rawV2 !== null) {
      const parsed = JSON.parse(rawV2) as unknown;
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        const store = parsed as Record<string, unknown>;
        const packs = Array.isArray(store.packs) ? store.packs : [];
        const activeId = typeof store.activePackId === 'string' ? store.activePackId : '';
        const activePack =
          packs.find(
            (p): p is Record<string, unknown> =>
              Boolean(p) && typeof p === 'object' && (p as Record<string, unknown>).id === activeId
          ) ??
          (packs[0] && typeof packs[0] === 'object' ? (packs[0] as Record<string, unknown>) : null);
        const col = activePack?.collection;
        if (col && typeof col === 'object' && !Array.isArray(col)) {
          cachedCount = countCollectionObject(col as Record<string, unknown>);
          return cachedCount;
        }
      }
      cachedCount = 0;
      return 0;
    }

    if (!rawV1) {
      cachedCount = 0;
      return 0;
    }
    const parsed = JSON.parse(rawV1) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      cachedCount = 0;
      return 0;
    }
    cachedCount = countCollectionObject(parsed as Record<string, unknown>);
    return cachedCount;
  } catch {
    return fallbackCountOverride ?? cachedCount;
  }
}

function subscribeSavedCollectionCount(listener: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const onStorage = (event: StorageEvent) => {
    if (
      event.key === null ||
      event.key === SAVED_COLLECTION_STORAGE_KEY ||
      event.key === SAVED_COLLECTIONS_STORAGE_KEY
    ) {
      cachedRawStorageKey = undefined;
      fallbackCountOverride = null;
      listener();
    }
  };
  const onCustomChange = (event: Event) => {
    cachedRawStorageKey = undefined;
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
