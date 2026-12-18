import { useCallback, useMemo, useSyncExternalStore } from 'react';
import {
  SAVED_COLLECTION_CHANGE_EVENT,
  SAVED_COLLECTION_STORAGE_KEY,
} from './savedCollectionCount';

export { SAVED_COLLECTION_STORAGE_KEY };
export const MAX_SHARED_COLLECTION_ITEMS = 50;

export type SavedItemKind = 'plate' | 'comparison' | 'source';

export interface SavedCollectionState {
  readonly plates: readonly string[];
  readonly comparisons: readonly string[];
  readonly sources: readonly string[];
}

export interface CollectionValidationSets {
  validPlates?: ReadonlySet<string>;
  validComparisons?: ReadonlySet<string>;
  validSources?: ReadonlySet<string>;
}

export interface DecodedCollectionResult {
  collection: SavedCollectionState;
  totalValid: number;
  droppedCount: number;
  truncated: boolean;
}

export interface EncodedCollectionResult {
  param: string;
  includedCount: number;
  totalCount: number;
  truncated: boolean;
}

const EMPTY_COLLECTION: SavedCollectionState = Object.freeze({
  plates: Object.freeze([]),
  comparisons: Object.freeze([]),
  sources: Object.freeze([]),
});

const listeners = new Set<() => void>();
let memoryFallback: SavedCollectionState = EMPTY_COLLECTION;
let storageFallbackActive = false;
let cachedSnapshotKey = '|||';
let cachedSnapshot: SavedCollectionState = EMPTY_COLLECTION;
let storageListenerAttached = false;

function notifyListeners(): void {
  for (const listener of listeners) {
    listener();
  }
  if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
    window.dispatchEvent(new Event(SAVED_COLLECTION_CHANGE_EVENT));
  }
}

function sanitizeIdArray(raw: unknown, validSet?: ReadonlySet<string>): readonly string[] {
  if (!Array.isArray(raw)) return Object.freeze([]);
  const seen = new Set<string>();
  const out: string[] = [];
  for (const entry of raw) {
    if (typeof entry !== 'string') continue;
    const trimmed = entry.trim();
    if (!trimmed || seen.has(trimmed)) continue;
    if (validSet && !validSet.has(trimmed)) continue;
    seen.add(trimmed);
    out.push(trimmed);
  }
  return Object.freeze(out);
}

function normalizeCollection(
  raw: unknown,
  validation?: CollectionValidationSets
): SavedCollectionState {
  if (!raw || typeof raw !== 'object') return EMPTY_COLLECTION;
  const obj = raw as Record<string, unknown>;
  return Object.freeze({
    plates: sanitizeIdArray(obj.plates, validation?.validPlates),
    comparisons: sanitizeIdArray(obj.comparisons, validation?.validComparisons),
    sources: sanitizeIdArray(obj.sources, validation?.validSources),
  });
}

function collectionKey(state: SavedCollectionState): string {
  return `${state.plates.join(',')}|${state.comparisons.join(',')}|${state.sources.join(',')}`;
}

function readRawCollection(): SavedCollectionState {
  if (typeof window === 'undefined' || storageFallbackActive) {
    return memoryFallback;
  }
  try {
    const raw = window.localStorage.getItem(SAVED_COLLECTION_STORAGE_KEY);
    if (raw === null) {
      return EMPTY_COLLECTION;
    }
    const parsed: unknown = JSON.parse(raw);
    const normalized = normalizeCollection(parsed);
    memoryFallback = normalized;
    return normalized;
  } catch {
    return memoryFallback;
  }
}

function writeCollection(next: SavedCollectionState): void {
  const normalized = normalizeCollection(next);
  memoryFallback = normalized;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(SAVED_COLLECTION_STORAGE_KEY, JSON.stringify(normalized));
      storageFallbackActive = false;
    } catch {
      // Private browsing / quota exceeded — keep in-memory fallback
      storageFallbackActive = true;
    }
  }
  notifyListeners();
}

export function readSavedCollection(): SavedCollectionState {
  const state = readRawCollection();
  const key = collectionKey(state);
  if (key !== cachedSnapshotKey) {
    cachedSnapshotKey = key;
    cachedSnapshot = state;
  }
  return cachedSnapshot;
}

export function getSavedCollectionCount(state: SavedCollectionState): number {
  return state.plates.length + state.comparisons.length + state.sources.length;
}

export function toggleSavedItem(kind: SavedItemKind, id: string): boolean {
  const trimmed = id.trim();
  if (!trimmed) return false;
  const current = readRawCollection();
  const listKey = kind === 'plate' ? 'plates' : kind === 'comparison' ? 'comparisons' : 'sources';
  const existing = current[listKey];
  const exists = existing.includes(trimmed);
  const updated = exists ? existing.filter((entry) => entry !== trimmed) : [...existing, trimmed];
  writeCollection({
    ...current,
    [listKey]: updated,
  });
  return !exists;
}

export function toggleSavedPlate(file: string): boolean {
  return toggleSavedItem('plate', file);
}

export function toggleSavedComparison(pairId: string): boolean {
  return toggleSavedItem('comparison', pairId);
}

export function toggleSavedSource(sourceId: string): boolean {
  return toggleSavedItem('source', sourceId);
}

export function removeSavedItem(kind: SavedItemKind, id: string): void {
  const trimmed = id.trim();
  if (!trimmed) return;
  const current = readRawCollection();
  const listKey = kind === 'plate' ? 'plates' : kind === 'comparison' ? 'comparisons' : 'sources';
  if (!current[listKey].includes(trimmed)) return;
  writeCollection({
    ...current,
    [listKey]: current[listKey].filter((entry) => entry !== trimmed),
  });
}

export function clearSavedCollection(): void {
  memoryFallback = EMPTY_COLLECTION;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(SAVED_COLLECTION_STORAGE_KEY);
      storageFallbackActive = false;
    } catch {
      // Storage unavailable — memory already cleared
      storageFallbackActive = true;
    }
  }
  notifyListeners();
}

export function mergeSavedCollection(
  incoming: SavedCollectionState,
  validation?: CollectionValidationSets
): void {
  const current = readRawCollection();
  const cleanIncoming = normalizeCollection(incoming, validation);
  writeCollection({
    plates: [...current.plates, ...cleanIncoming.plates],
    comparisons: [...current.comparisons, ...cleanIncoming.comparisons],
    sources: [...current.sources, ...cleanIncoming.sources],
  });
}

export function replaceSavedCollection(
  incoming: SavedCollectionState,
  validation?: CollectionValidationSets
): void {
  writeCollection(normalizeCollection(incoming, validation));
}

/**
 * Encodes a saved collection into a compact URL-safe token list (`p:<file>,c:<id>,s:<id>`),
 * enforcing MAX_SHARED_COLLECTION_ITEMS so share URLs stay reliable across browsers.
 */
export function encodeCollectionParam(
  state: SavedCollectionState,
  maxItems: number = MAX_SHARED_COLLECTION_ITEMS
): EncodedCollectionResult {
  const tokens: string[] = [];
  const totalCount = getSavedCollectionCount(state);

  const pushToken = (prefix: 'p' | 'c' | 's', id: string) => {
    if (tokens.length >= maxItems) return;
    const trimmed = id.trim();
    if (!trimmed) return;
    tokens.push(`${prefix}:${encodeURIComponent(trimmed)}`);
  };

  for (const plate of state.plates) pushToken('p', plate);
  for (const comp of state.comparisons) pushToken('c', comp);
  for (const src of state.sources) pushToken('s', src);

  return {
    param: tokens.join(','),
    includedCount: tokens.length,
    totalCount,
    truncated: totalCount > tokens.length,
  };
}

/**
 * Decodes a compact `col` URL hash parameter into a validated SavedCollectionState.
 * Silently drops unknown or malformed IDs and enforces MAX_SHARED_COLLECTION_ITEMS.
 */
export function decodeCollectionParam(
  raw: string | null | undefined,
  validation?: CollectionValidationSets,
  maxItems: number = MAX_SHARED_COLLECTION_ITEMS
): DecodedCollectionResult {
  if (!raw?.trim()) {
    return {
      collection: EMPTY_COLLECTION,
      totalValid: 0,
      droppedCount: 0,
      truncated: false,
    };
  }

  const plates: string[] = [];
  const comparisons: string[] = [];
  const sources: string[] = [];
  const seenPlates = new Set<string>();
  const seenComparisons = new Set<string>();
  const seenSources = new Set<string>();

  let totalValid = 0;
  let droppedCount = 0;
  let truncated = false;

  const rawTokens = raw.split(',');
  for (const rawToken of rawTokens) {
    const token = rawToken.trim();
    if (!token) continue;
    const colonIdx = token.indexOf(':');
    if (colonIdx !== 1) {
      droppedCount += 1;
      continue;
    }
    const prefix = token[0];
    let decodedId: string;
    try {
      decodedId = decodeURIComponent(token.slice(2)).trim();
    } catch {
      droppedCount += 1;
      continue;
    }
    if (!decodedId) {
      droppedCount += 1;
      continue;
    }

    if (prefix === 'p') {
      if (validation?.validPlates && !validation.validPlates.has(decodedId)) {
        droppedCount += 1;
        continue;
      }
      if (seenPlates.has(decodedId)) continue;
      if (totalValid >= maxItems) {
        truncated = true;
        continue;
      }
      seenPlates.add(decodedId);
      plates.push(decodedId);
      totalValid += 1;
    } else if (prefix === 'c') {
      if (validation?.validComparisons && !validation.validComparisons.has(decodedId)) {
        droppedCount += 1;
        continue;
      }
      if (seenComparisons.has(decodedId)) continue;
      if (totalValid >= maxItems) {
        truncated = true;
        continue;
      }
      seenComparisons.add(decodedId);
      comparisons.push(decodedId);
      totalValid += 1;
    } else if (prefix === 's') {
      if (validation?.validSources && !validation.validSources.has(decodedId)) {
        droppedCount += 1;
        continue;
      }
      if (seenSources.has(decodedId)) continue;
      if (totalValid >= maxItems) {
        truncated = true;
        continue;
      }
      seenSources.add(decodedId);
      sources.push(decodedId);
      totalValid += 1;
    } else {
      droppedCount += 1;
    }
  }

  return {
    collection: Object.freeze({
      plates: Object.freeze(plates),
      comparisons: Object.freeze(comparisons),
      sources: Object.freeze(sources),
    }),
    totalValid,
    droppedCount,
    truncated,
  };
}

function subscribeCollection(listener: () => void): () => void {
  listeners.add(listener);
  if (typeof window !== 'undefined' && !storageListenerAttached) {
    storageListenerAttached = true;
    window.addEventListener('storage', (event) => {
      if (event.key === null || event.key === SAVED_COLLECTION_STORAGE_KEY) {
        storageFallbackActive = false;
        notifyListeners();
      }
    });
  }
  return () => {
    listeners.delete(listener);
  };
}

function getServerSnapshot(): SavedCollectionState {
  return EMPTY_COLLECTION;
}

export function useSavedCollection() {
  const collection = useSyncExternalStore(
    subscribeCollection,
    readSavedCollection,
    getServerSnapshot
  );

  const plateSet = useMemo(() => new Set<string>(collection.plates), [collection.plates]);
  const comparisonSet = useMemo(
    () => new Set<string>(collection.comparisons),
    [collection.comparisons]
  );
  const sourceSet = useMemo(() => new Set<string>(collection.sources), [collection.sources]);

  const isPlateSaved = useCallback((file: string) => plateSet.has(file), [plateSet]);
  const isComparisonSaved = useCallback(
    (pairId: string) => comparisonSet.has(pairId),
    [comparisonSet]
  );
  const isSourceSaved = useCallback((sourceId: string) => sourceSet.has(sourceId), [sourceSet]);

  const togglePlate = useCallback((file: string) => toggleSavedPlate(file), []);
  const toggleComparison = useCallback((pairId: string) => toggleSavedComparison(pairId), []);
  const toggleSource = useCallback((sourceId: string) => toggleSavedSource(sourceId), []);
  const removeItem = useCallback(
    (kind: SavedItemKind, id: string) => removeSavedItem(kind, id),
    []
  );
  const clearAll = useCallback(() => clearSavedCollection(), []);
  const mergeCollection = useCallback(
    (incoming: SavedCollectionState, validation?: CollectionValidationSets) =>
      mergeSavedCollection(incoming, validation),
    []
  );
  const replaceCollection = useCallback(
    (incoming: SavedCollectionState, validation?: CollectionValidationSets) =>
      replaceSavedCollection(incoming, validation),
    []
  );

  const totalCount =
    collection.plates.length + collection.comparisons.length + collection.sources.length;

  return {
    collection,
    plateSet,
    comparisonSet,
    sourceSet,
    totalCount,
    isPlateSaved,
    isComparisonSaved,
    isSourceSaved,
    togglePlate,
    toggleComparison,
    toggleSource,
    removeItem,
    clearAll,
    mergeCollection,
    replaceCollection,
  };
}
