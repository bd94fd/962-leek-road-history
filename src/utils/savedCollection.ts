import { useCallback, useMemo, useSyncExternalStore } from 'react';
import {
  SAVED_COLLECTION_CHANGE_EVENT,
  SAVED_COLLECTION_STORAGE_KEY,
} from './savedCollectionCount';

export { SAVED_COLLECTION_STORAGE_KEY };
export const MAX_SHARED_COLLECTION_ITEMS = 50;
export const MAX_COLLECTION_TITLE_LENGTH = 120;
export const MAX_COLLECTION_DESCRIPTION_LENGTH = 500;
export const MAX_SAVED_ITEM_NOTE_LENGTH = 500;
export const MAX_SAVED_ITEM_TAGS = 8;
export const MAX_SAVED_TAG_LENGTH = 32;

export type SavedItemKind = 'plate' | 'comparison' | 'source';

export interface SavedCollectionState {
  readonly plates: readonly string[];
  readonly comparisons: readonly string[];
  readonly sources: readonly string[];
  readonly title?: string;
  readonly description?: string;
  readonly notes?: Readonly<Record<string, string>>;
  readonly tags?: Readonly<Record<string, readonly string[]>>;
}

export function getSavedItemKey(kind: SavedItemKind, id: string): string {
  return `${kind}:${id.trim()}`;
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
let cachedRawStorageString: string | null | undefined;
let cachedRawState: SavedCollectionState = EMPTY_COLLECTION;
let cachedSnapshotKey = '|||';
let cachedSnapshot: SavedCollectionState = EMPTY_COLLECTION;
let cachedPlateSet: ReadonlySet<string> = new Set();
let cachedComparisonSet: ReadonlySet<string> = new Set();
let cachedSourceSet: ReadonlySet<string> = new Set();
let storageListenerAttached = false;

function updateCachedSets(state: SavedCollectionState): void {
  cachedPlateSet = new Set(state.plates);
  cachedComparisonSet = new Set(state.comparisons);
  cachedSourceSet = new Set(state.sources);
}

function notifyListeners(): void {
  for (const listener of listeners) {
    listener();
  }
  if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
    const count = getSavedCollectionCount(memoryFallback);
    window.dispatchEvent(
      typeof CustomEvent === 'function'
        ? new CustomEvent(SAVED_COLLECTION_CHANGE_EVENT, { detail: count })
        : new Event(SAVED_COLLECTION_CHANGE_EVENT)
    );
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

function sanitizeText(raw: unknown, maxLength: number): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim().slice(0, maxLength);
  return trimmed.length > 0 ? trimmed : undefined;
}

function sanitizeTagList(raw: unknown): readonly string[] {
  if (!Array.isArray(raw)) return Object.freeze([]);
  const seenLower = new Set<string>();
  const out: string[] = [];
  for (const entry of raw) {
    if (typeof entry !== 'string') continue;
    const normalized = entry.replace(/\s+/g, ' ').trim().slice(0, MAX_SAVED_TAG_LENGTH);
    if (!normalized) continue;
    const lower = normalized.toLowerCase();
    if (seenLower.has(lower)) continue;
    seenLower.add(lower);
    out.push(normalized);
    if (out.length >= MAX_SAVED_ITEM_TAGS) break;
  }
  return Object.freeze(out);
}

function buildValidItemKeys(
  plates: readonly string[],
  comparisons: readonly string[],
  sources: readonly string[]
): Set<string> {
  const keys = new Set<string>();
  for (const id of plates) keys.add(getSavedItemKey('plate', id));
  for (const id of comparisons) keys.add(getSavedItemKey('comparison', id));
  for (const id of sources) keys.add(getSavedItemKey('source', id));
  return keys;
}

function sanitizeNotesMap(
  raw: unknown,
  validKeys: ReadonlySet<string>
): Readonly<Record<string, string>> | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const out: Record<string, string> = {};
  let count = 0;
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    if (!validKeys.has(key)) continue;
    const clean = sanitizeText(value, MAX_SAVED_ITEM_NOTE_LENGTH);
    if (!clean) continue;
    out[key] = clean;
    count += 1;
  }
  return count > 0 ? Object.freeze(out) : undefined;
}

function sanitizeTagsMap(
  raw: unknown,
  validKeys: ReadonlySet<string>
): Readonly<Record<string, readonly string[]>> | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const out: Record<string, readonly string[]> = {};
  let count = 0;
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    if (!validKeys.has(key)) continue;
    const clean = sanitizeTagList(value);
    if (clean.length === 0) continue;
    out[key] = clean;
    count += 1;
  }
  return count > 0 ? Object.freeze(out) : undefined;
}

function normalizeCollection(
  raw: unknown,
  validation?: CollectionValidationSets
): SavedCollectionState {
  if (!raw || typeof raw !== 'object') return EMPTY_COLLECTION;
  const obj = raw as Record<string, unknown>;
  const plates = sanitizeIdArray(obj.plates, validation?.validPlates);
  const comparisons = sanitizeIdArray(obj.comparisons, validation?.validComparisons);
  const sources = sanitizeIdArray(obj.sources, validation?.validSources);
  const validKeys = buildValidItemKeys(plates, comparisons, sources);
  const title = sanitizeText(obj.title, MAX_COLLECTION_TITLE_LENGTH);
  const description = sanitizeText(obj.description, MAX_COLLECTION_DESCRIPTION_LENGTH);
  const notes = sanitizeNotesMap(obj.notes, validKeys);
  const tags = sanitizeTagsMap(obj.tags, validKeys);

  return Object.freeze({
    plates,
    comparisons,
    sources,
    ...(title ? { title } : {}),
    ...(description ? { description } : {}),
    ...(notes ? { notes } : {}),
    ...(tags ? { tags } : {}),
  });
}

function collectionKey(state: SavedCollectionState): string {
  const notesKey = state.notes
    ? Object.keys(state.notes)
        .sort()
        .map((k) => `${k}=${state.notes?.[k] ?? ''}`)
        .join('\u001f')
    : '';
  const tagsKey = state.tags
    ? Object.keys(state.tags)
        .sort()
        .map((k) => `${k}=${(state.tags?.[k] ?? []).join(',')}`)
        .join('\u001f')
    : '';
  return `${state.plates.join(',')}|${state.comparisons.join(',')}|${state.sources.join(',')}|${state.title ?? ''}|${state.description ?? ''}|${notesKey}|${tagsKey}`;
}

function readRawCollection(): SavedCollectionState {
  if (typeof window === 'undefined' || storageFallbackActive) {
    return memoryFallback;
  }
  try {
    const raw = window.localStorage.getItem(SAVED_COLLECTION_STORAGE_KEY);
    if (raw === cachedRawStorageString) {
      return cachedRawState;
    }
    cachedRawStorageString = raw;
    if (raw === null) {
      cachedRawState = EMPTY_COLLECTION;
      memoryFallback = EMPTY_COLLECTION;
      return EMPTY_COLLECTION;
    }
    const parsed: unknown = JSON.parse(raw);
    const normalized = normalizeCollection(parsed);
    cachedRawState = normalized;
    memoryFallback = normalized;
    return normalized;
  } catch {
    return memoryFallback;
  }
}

function writeCollection(next: SavedCollectionState): void {
  const normalized = normalizeCollection(next);
  memoryFallback = normalized;
  cachedRawState = normalized;
  if (typeof window !== 'undefined') {
    try {
      const serialized = JSON.stringify(normalized);
      window.localStorage.setItem(SAVED_COLLECTION_STORAGE_KEY, serialized);
      cachedRawStorageString = serialized;
      storageFallbackActive = false;
    } catch {
      // Private browsing / quota exceeded — keep in-memory fallback
      cachedRawStorageString = undefined;
      storageFallbackActive = true;
    }
  }
  notifyListeners();
}

export function readSavedCollection(): SavedCollectionState {
  const state = readRawCollection();
  if (state === cachedSnapshot) {
    return cachedSnapshot;
  }
  const key = collectionKey(state);
  if (key !== cachedSnapshotKey) {
    cachedSnapshotKey = key;
    cachedSnapshot = state;
    updateCachedSets(state);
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
  cachedRawState = EMPTY_COLLECTION;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(SAVED_COLLECTION_STORAGE_KEY);
      cachedRawStorageString = null;
      storageFallbackActive = false;
    } catch {
      // Storage unavailable — memory already cleared
      cachedRawStorageString = undefined;
      storageFallbackActive = true;
    }
  }
  notifyListeners();
}

function setCollectionMeta(meta: { title?: string; description?: string }): void {
  const current = readRawCollection();
  writeCollection({
    ...current,
    title: meta.title !== undefined ? meta.title : current.title,
    description: meta.description !== undefined ? meta.description : current.description,
  });
}

function setSavedItemNote(kind: SavedItemKind, id: string, note: string): void {
  const trimmedId = id.trim();
  if (!trimmedId) return;
  const current = readRawCollection();
  const key = getSavedItemKey(kind, trimmedId);
  const nextNotes: Record<string, string> = { ...(current.notes ?? {}) };
  const clean = note.trim().slice(0, MAX_SAVED_ITEM_NOTE_LENGTH);
  if (clean) {
    nextNotes[key] = clean;
  } else {
    delete nextNotes[key];
  }
  writeCollection({
    ...current,
    notes: nextNotes,
  });
}

function setSavedItemTags(kind: SavedItemKind, id: string, tags: readonly string[]): void {
  const trimmedId = id.trim();
  if (!trimmedId) return;
  const current = readRawCollection();
  const key = getSavedItemKey(kind, trimmedId);
  const nextTags: Record<string, readonly string[]> = { ...(current.tags ?? {}) };
  const clean = sanitizeTagList(tags);
  if (clean.length > 0) {
    nextTags[key] = clean;
  } else {
    delete nextTags[key];
  }
  writeCollection({
    ...current,
    tags: nextTags,
  });
}

export function mergeSavedCollection(
  incoming: SavedCollectionState,
  validation?: CollectionValidationSets
): void {
  const current = readRawCollection();
  const cleanIncoming = normalizeCollection(incoming, validation);
  const mergedNotes: Record<string, string> = {
    ...(cleanIncoming.notes ?? {}),
    ...(current.notes ?? {}),
  };
  const mergedTags: Record<string, readonly string[]> = {
    ...(cleanIncoming.tags ?? {}),
    ...(current.tags ?? {}),
  };
  writeCollection({
    plates: [...current.plates, ...cleanIncoming.plates],
    comparisons: [...current.comparisons, ...cleanIncoming.comparisons],
    sources: [...current.sources, ...cleanIncoming.sources],
    title: current.title ?? cleanIncoming.title,
    description: current.description ?? cleanIncoming.description,
    notes: mergedNotes,
    tags: mergedTags,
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
        cachedRawStorageString = undefined;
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

function getServerFalse(): boolean {
  return false;
}

function getServerZero(): number {
  return 0;
}

/**
 * Granular subscription hook for a single saved item's boolean state.
 * Only re-renders the subscribing card/button when that specific item's saved status flips.
 */
export function useIsSavedItem(kind: SavedItemKind, id: string): boolean {
  const getSnapshot = useCallback(() => {
    readSavedCollection();
    if (kind === 'plate') return cachedPlateSet.has(id);
    if (kind === 'comparison') return cachedComparisonSet.has(id);
    return cachedSourceSet.has(id);
  }, [kind, id]);

  return useSyncExternalStore(subscribeCollection, getSnapshot, getServerFalse);
}

const EMPTY_SAVED_SET: ReadonlySet<string> = new Set();

function noopSubscribe(): () => void {
  return () => {};
}

function getEmptySet(): ReadonlySet<string> {
  return EMPTY_SAVED_SET;
}

/**
 * Granular subscription hook for the saved ID set of a single kind.
 * When `enabled` is false, does not subscribe to collection mutations at all.
 */
export function useSavedKindSet(kind: SavedItemKind, enabled: boolean): ReadonlySet<string> {
  const subscribe = enabled ? subscribeCollection : noopSubscribe;
  const getSnapshot = useCallback(() => {
    if (!enabled) return EMPTY_SAVED_SET;
    readSavedCollection();
    if (kind === 'plate') return cachedPlateSet;
    if (kind === 'comparison') return cachedComparisonSet;
    return cachedSourceSet;
  }, [kind, enabled]);

  return useSyncExternalStore(subscribe, getSnapshot, getEmptySet);
}

/**
 * Granular subscription hook for the count of saved items of a single kind.
 * Only re-renders when the count for that kind changes.
 */
export function useSavedKindCount(kind: SavedItemKind): number {
  const getSnapshot = useCallback(() => {
    const state = readSavedCollection();
    if (kind === 'plate') return state.plates.length;
    if (kind === 'comparison') return state.comparisons.length;
    return state.sources.length;
  }, [kind]);

  return useSyncExternalStore(subscribeCollection, getSnapshot, getServerZero);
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
  const setMeta = useCallback(
    (meta: { title?: string; description?: string }) => setCollectionMeta(meta),
    []
  );
  const setItemNote = useCallback(
    (kind: SavedItemKind, id: string, note: string) => setSavedItemNote(kind, id, note),
    []
  );
  const setItemTags = useCallback(
    (kind: SavedItemKind, id: string, tags: readonly string[]) => setSavedItemTags(kind, id, tags),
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
    setMeta,
    setItemNote,
    setItemTags,
  };
}
