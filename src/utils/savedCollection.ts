import { useCallback, useMemo, useSyncExternalStore } from 'react';
import {
  SAVED_COLLECTION_CHANGE_EVENT,
  SAVED_COLLECTION_STORAGE_KEY,
  SAVED_COLLECTIONS_STORAGE_KEY,
} from './savedCollectionCount';

export const MAX_SHARED_COLLECTION_ITEMS = 50;
export const MAX_SHARED_COLLECTION_URL_CHARS = 4000;
export const MAX_COLLECTION_IMPORT_BYTES = 512 * 1024;
export const MAX_COLLECTION_TITLE_LENGTH = 120;
export const MAX_COLLECTION_DESCRIPTION_LENGTH = 500;
export const MAX_SAVED_ITEM_NOTE_LENGTH = 500;
export const MAX_SAVED_ITEM_TAGS = 8;
export const MAX_SAVED_TAG_LENGTH = 32;
export const MAX_SAVED_PACKS = 20;

export type SavedItemKind = 'plate' | 'comparison' | 'source' | 'story' | 'landmark';

export interface SavedCollectionState {
  readonly plates: readonly string[];
  readonly comparisons: readonly string[];
  readonly sources: readonly string[];
  readonly stories?: readonly string[];
  readonly landmarks?: readonly string[];
  readonly title?: string;
  readonly description?: string;
  readonly notes?: Readonly<Record<string, string>>;
  readonly tags?: Readonly<Record<string, readonly string[]>>;
}

export interface SavedResearchPack {
  readonly id: string;
  readonly name: string;
  readonly collection: SavedCollectionState;
}

interface MultiPackStore {
  readonly version: 2;
  readonly activePackId: string;
  readonly packs: readonly SavedResearchPack[];
}

export function getSavedItemKey(kind: SavedItemKind, id: string): string {
  return `${kind}:${id.trim()}`;
}

export const CUSTOM_COMPARISON_ID_PREFIX = 'custom:';

export function buildCustomComparisonId(beforeFile: string, afterFile: string): string {
  return `${CUSTOM_COMPARISON_ID_PREFIX}${beforeFile.trim()}|${afterFile.trim()}`;
}

export function parseCustomComparisonId(
  id: string
): { beforeFile: string; afterFile: string } | null {
  const trimmed = id.trim();
  if (!trimmed.startsWith(CUSTOM_COMPARISON_ID_PREFIX)) return null;
  const rest = trimmed.slice(CUSTOM_COMPARISON_ID_PREFIX.length);
  const parts = rest.split('|');
  if (parts.length !== 2) return null;
  const beforeFile = parts[0].trim();
  const afterFile = parts[1].trim();
  if (!beforeFile || !afterFile) return null;
  return { beforeFile, afterFile };
}

export function isValidComparisonId(id: string, validation?: CollectionValidationSets): boolean {
  const trimmed = id.trim();
  if (!trimmed || trimmed === 'custom') return false;
  if (trimmed.startsWith(CUSTOM_COMPARISON_ID_PREFIX)) {
    const parsed = parseCustomComparisonId(trimmed);
    if (!parsed) return false;
    if (validation?.validPlates) {
      return (
        validation.validPlates.has(parsed.beforeFile) &&
        validation.validPlates.has(parsed.afterFile)
      );
    }
    return true;
  }
  if (validation?.validComparisons) {
    return validation.validComparisons.has(trimmed);
  }
  return true;
}

export interface CollectionValidationSets {
  validPlates?: ReadonlySet<string>;
  validComparisons?: ReadonlySet<string>;
  validSources?: ReadonlySet<string>;
  validStories?: ReadonlySet<string>;
  validLandmarks?: ReadonlySet<string>;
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
  metadataTrimmed?: boolean;
}

export interface CollectionImportResult {
  ok: boolean;
  error?: string;
  collection: SavedCollectionState;
  validCount: number;
  skippedCount: number;
}

const DEFAULT_PACK_ID = 'default';
const DEFAULT_PACK_NAME = 'My Research Pack';

const EMPTY_COLLECTION: SavedCollectionState = Object.freeze({
  plates: Object.freeze([]),
  comparisons: Object.freeze([]),
  sources: Object.freeze([]),
});

const DEFAULT_STORE: MultiPackStore = Object.freeze({
  version: 2,
  activePackId: DEFAULT_PACK_ID,
  packs: Object.freeze([
    Object.freeze({
      id: DEFAULT_PACK_ID,
      name: DEFAULT_PACK_NAME,
      collection: EMPTY_COLLECTION,
    }),
  ]),
});

const listeners = new Set<() => void>();
let memoryStore: MultiPackStore = DEFAULT_STORE;
let storageFallbackActive = false;
let cachedRawStorageSig: string | null | undefined;
let lastMirroredV1Raw: string | null = null;
let cachedRawStore: MultiPackStore = DEFAULT_STORE;
let cachedSnapshotKey = '|||||||';
let cachedSnapshot: SavedCollectionState = EMPTY_COLLECTION;
let cachedStoreSnapshotKey = '';
let cachedStoreSnapshot: MultiPackStore = DEFAULT_STORE;
let cachedPlateSet: ReadonlySet<string> = new Set();
let cachedComparisonSet: ReadonlySet<string> = new Set();
let cachedSourceSet: ReadonlySet<string> = new Set();
let cachedStorySet: ReadonlySet<string> = new Set();
let cachedLandmarkSet: ReadonlySet<string> = new Set();
let storageListenerAttached = false;

function getActiveCollectionFromStore(store: MultiPackStore): SavedCollectionState {
  const active = store.packs.find((p) => p.id === store.activePackId) ?? store.packs[0];
  return active?.collection ?? EMPTY_COLLECTION;
}

function updateCachedSets(state: SavedCollectionState): void {
  cachedPlateSet = new Set(state.plates);
  cachedComparisonSet = new Set(state.comparisons);
  cachedSourceSet = new Set(state.sources);
  cachedStorySet = new Set(state.stories ?? []);
  cachedLandmarkSet = new Set(state.landmarks ?? []);
}

function notifyListeners(): void {
  for (const listener of listeners) {
    listener();
  }
  if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
    const count = getSavedCollectionCount(getActiveCollectionFromStore(memoryStore));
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

function sanitizeComparisonIdArray(
  raw: unknown,
  validation?: CollectionValidationSets
): readonly string[] {
  if (!Array.isArray(raw)) return Object.freeze([]);
  const seen = new Set<string>();
  const out: string[] = [];
  for (const entry of raw) {
    if (typeof entry !== 'string') continue;
    const trimmed = entry.trim();
    if (!trimmed || seen.has(trimmed)) continue;
    if (!isValidComparisonId(trimmed, validation)) continue;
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
  sources: readonly string[],
  stories: readonly string[] = [],
  landmarks: readonly string[] = []
): Set<string> {
  const keys = new Set<string>();
  for (const id of plates) keys.add(getSavedItemKey('plate', id));
  for (const id of comparisons) keys.add(getSavedItemKey('comparison', id));
  for (const id of sources) keys.add(getSavedItemKey('source', id));
  for (const id of stories) keys.add(getSavedItemKey('story', id));
  for (const id of landmarks) keys.add(getSavedItemKey('landmark', id));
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
  const comparisons = sanitizeComparisonIdArray(obj.comparisons, validation);
  const sources = sanitizeIdArray(obj.sources, validation?.validSources);
  const stories = sanitizeIdArray(obj.stories, validation?.validStories);
  const landmarks = sanitizeIdArray(obj.landmarks, validation?.validLandmarks);
  const validKeys = buildValidItemKeys(plates, comparisons, sources, stories, landmarks);
  const title = sanitizeText(obj.title, MAX_COLLECTION_TITLE_LENGTH);
  const description = sanitizeText(obj.description, MAX_COLLECTION_DESCRIPTION_LENGTH);
  const notes = sanitizeNotesMap(obj.notes, validKeys);
  const tags = sanitizeTagsMap(obj.tags, validKeys);

  return Object.freeze({
    plates,
    comparisons,
    sources,
    ...(stories.length > 0 ? { stories } : {}),
    ...(landmarks.length > 0 ? { landmarks } : {}),
    ...(title ? { title } : {}),
    ...(description ? { description } : {}),
    ...(notes ? { notes } : {}),
    ...(tags ? { tags } : {}),
  });
}

function normalizeStore(raw: unknown): MultiPackStore {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return DEFAULT_STORE;
  const obj = raw as Record<string, unknown>;
  const rawPacks = Array.isArray(obj.packs) ? obj.packs : [];
  const seenIds = new Set<string>();
  const packs: SavedResearchPack[] = [];
  for (const entry of rawPacks) {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) continue;
    const rec = entry as Record<string, unknown>;
    const rawId = typeof rec.id === 'string' ? rec.id.trim() : '';
    const id = rawId || `pack-${packs.length + 1}`;
    if (seenIds.has(id)) continue;
    seenIds.add(id);
    const col = normalizeCollection(rec.collection);
    const name =
      sanitizeText(rec.name, MAX_COLLECTION_TITLE_LENGTH) ??
      col.title ??
      (id === DEFAULT_PACK_ID ? DEFAULT_PACK_NAME : `Research Pack ${packs.length + 1}`);
    packs.push(Object.freeze({ id, name, collection: col }));
    if (packs.length >= MAX_SAVED_PACKS) break;
  }
  if (packs.length === 0) return DEFAULT_STORE;
  const rawActiveId = typeof obj.activePackId === 'string' ? obj.activePackId.trim() : '';
  const activePackId = packs.some((p) => p.id === rawActiveId) ? rawActiveId : packs[0].id;
  return Object.freeze({
    version: 2,
    activePackId,
    packs: Object.freeze(packs),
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
  return `${state.plates.join(',')}|${state.comparisons.join(',')}|${state.sources.join(',')}|${(state.stories ?? []).join(',')}|${(state.landmarks ?? []).join(',')}|${state.title ?? ''}|${state.description ?? ''}|${notesKey}|${tagsKey}`;
}

function storeKey(store: MultiPackStore): string {
  return `${store.activePackId}::${store.packs.map((p) => `${p.id}:${p.name}:${collectionKey(p.collection)}`).join('||')}`;
}

function readRawStore(): MultiPackStore {
  if (typeof window === 'undefined' || storageFallbackActive) {
    return memoryStore;
  }
  try {
    const rawV2 = window.localStorage.getItem(SAVED_COLLECTIONS_STORAGE_KEY);
    const rawV1 = window.localStorage.getItem(SAVED_COLLECTION_STORAGE_KEY);
    const sig = `v2:${rawV2 ?? ''}|v1:${rawV1 ?? ''}`;
    if (sig === cachedRawStorageSig) {
      return cachedRawStore;
    }

    // If an external caller or cross-tab v1 writer updated SAVED_COLLECTION_STORAGE_KEY directly,
    // adopt that payload into the active pack (or migrate into default pack if v2 does not exist).
    if (rawV1 !== null && rawV1 !== lastMirroredV1Raw) {
      const parsedV1: unknown = JSON.parse(rawV1);
      const migratedCol = normalizeCollection(parsedV1);
      let nextStore: MultiPackStore;
      if (rawV2 !== null) {
        const baseStore = normalizeStore(JSON.parse(rawV2));
        const nextPacks = baseStore.packs.map((pack) =>
          pack.id === baseStore.activePackId
            ? Object.freeze({
                ...pack,
                name: migratedCol.title ?? pack.name,
                collection: migratedCol,
              })
            : pack
        );
        nextStore = Object.freeze({
          version: 2,
          activePackId: baseStore.activePackId,
          packs: Object.freeze(nextPacks),
        });
      } else {
        nextStore = Object.freeze({
          version: 2,
          activePackId: DEFAULT_PACK_ID,
          packs: Object.freeze([
            Object.freeze({
              id: DEFAULT_PACK_ID,
              name: migratedCol.title ?? DEFAULT_PACK_NAME,
              collection: migratedCol,
            }),
          ]),
        });
      }
      cachedRawStore = nextStore;
      memoryStore = nextStore;
      lastMirroredV1Raw = rawV1;
      try {
        const serializedV2 = JSON.stringify(nextStore);
        window.localStorage.setItem(SAVED_COLLECTIONS_STORAGE_KEY, serializedV2);
        cachedRawStorageSig = `v2:${serializedV2}|v1:${rawV1}`;
      } catch {
        cachedRawStorageSig = sig;
      }
      return nextStore;
    }

    cachedRawStorageSig = sig;

    if (rawV2 !== null) {
      const parsed: unknown = JSON.parse(rawV2);
      const normalized = normalizeStore(parsed);
      cachedRawStore = normalized;
      memoryStore = normalized;
      return normalized;
    }

    if (rawV1 !== null) {
      // Lossless migration from v1 single-pack storage into default pack in v2 store
      const parsed: unknown = JSON.parse(rawV1);
      const migratedCol = normalizeCollection(parsed);
      const migratedStore: MultiPackStore = Object.freeze({
        version: 2,
        activePackId: DEFAULT_PACK_ID,
        packs: Object.freeze([
          Object.freeze({
            id: DEFAULT_PACK_ID,
            name: migratedCol.title ?? DEFAULT_PACK_NAME,
            collection: migratedCol,
          }),
        ]),
      });
      cachedRawStore = migratedStore;
      memoryStore = migratedStore;
      lastMirroredV1Raw = rawV1;
      try {
        const serialized = JSON.stringify(migratedStore);
        window.localStorage.setItem(SAVED_COLLECTIONS_STORAGE_KEY, serialized);
        cachedRawStorageSig = `v2:${serialized}|v1:${rawV1}`;
      } catch {
        // Keep migrated store in memory if localStorage write fails
      }
      return migratedStore;
    }

    lastMirroredV1Raw = null;
    cachedRawStore = DEFAULT_STORE;
    memoryStore = DEFAULT_STORE;
    return DEFAULT_STORE;
  } catch {
    return memoryStore;
  }
}

function writeStore(next: MultiPackStore): void {
  const normalized = normalizeStore(next);
  memoryStore = normalized;
  cachedRawStore = normalized;
  if (typeof window !== 'undefined') {
    try {
      const serialized = JSON.stringify(normalized);
      const activeCol = getActiveCollectionFromStore(normalized);
      const serializedV1 = JSON.stringify(activeCol);
      window.localStorage.setItem(SAVED_COLLECTIONS_STORAGE_KEY, serialized);
      window.localStorage.setItem(SAVED_COLLECTION_STORAGE_KEY, serializedV1);
      lastMirroredV1Raw = serializedV1;
      cachedRawStorageSig = `v2:${serialized}|v1:${serializedV1}`;
      storageFallbackActive = false;
    } catch {
      cachedRawStorageSig = undefined;
      storageFallbackActive = true;
    }
  }
  notifyListeners();
}

function readRawCollection(): SavedCollectionState {
  return getActiveCollectionFromStore(readRawStore());
}

function writeCollection(next: SavedCollectionState): void {
  const store = readRawStore();
  const normalizedCol = normalizeCollection(next);
  const nextPacks = store.packs.map((pack) =>
    pack.id === store.activePackId
      ? Object.freeze({
          ...pack,
          collection: normalizedCol,
        })
      : pack
  );
  writeStore({
    version: 2,
    activePackId: store.activePackId,
    packs: nextPacks,
  });
}

function readSavedStore(): MultiPackStore {
  const store = readRawStore();
  if (store === cachedStoreSnapshot) {
    return cachedStoreSnapshot;
  }
  const key = storeKey(store);
  if (key !== cachedStoreSnapshotKey) {
    cachedStoreSnapshotKey = key;
    cachedStoreSnapshot = store;
  }
  return cachedStoreSnapshot;
}

function readSavedCollection(): SavedCollectionState {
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

function getSavedCollectionCount(state: SavedCollectionState): number {
  return (
    state.plates.length +
    state.comparisons.length +
    state.sources.length +
    (state.stories?.length ?? 0) +
    (state.landmarks?.length ?? 0)
  );
}

function getListKeyForKind(
  kind: SavedItemKind
): 'plates' | 'comparisons' | 'sources' | 'stories' | 'landmarks' {
  switch (kind) {
    case 'plate':
      return 'plates';
    case 'comparison':
      return 'comparisons';
    case 'source':
      return 'sources';
    case 'story':
      return 'stories';
    case 'landmark':
      return 'landmarks';
  }
}

function toggleSavedItem(kind: SavedItemKind, id: string): boolean {
  const trimmed = id.trim();
  if (!trimmed) return false;
  const current = readRawCollection();
  const listKey = getListKeyForKind(kind);
  const existing = current[listKey] ?? [];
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

function toggleSavedComparison(pairId: string): boolean {
  return toggleSavedItem('comparison', pairId);
}

export function toggleSavedSource(sourceId: string): boolean {
  return toggleSavedItem('source', sourceId);
}

export function toggleSavedStory(storyId: string): boolean {
  return toggleSavedItem('story', storyId);
}

export function toggleSavedLandmark(landmarkId: string): boolean {
  return toggleSavedItem('landmark', landmarkId);
}

function removeSavedItem(kind: SavedItemKind, id: string): void {
  const trimmed = id.trim();
  if (!trimmed) return;
  const current = readRawCollection();
  const listKey = getListKeyForKind(kind);
  const existing = current[listKey] ?? [];
  if (!existing.includes(trimmed)) return;
  writeCollection({
    ...current,
    [listKey]: existing.filter((entry) => entry !== trimmed),
  });
}

function moveSavedItem(kind: SavedItemKind, id: string, direction: 'up' | 'down'): void {
  const trimmed = id.trim();
  if (!trimmed) return;
  const current = readRawCollection();
  const listKey = getListKeyForKind(kind);
  const existing = [...(current[listKey] ?? [])];
  const idx = existing.indexOf(trimmed);
  if (idx === -1) return;
  const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
  if (targetIdx < 0 || targetIdx >= existing.length) return;
  const [moved] = existing.splice(idx, 1);
  existing.splice(targetIdx, 0, moved);
  writeCollection({
    ...current,
    [listKey]: existing,
  });
}

function clearSavedCollection(): void {
  const store = readRawStore();
  const nextPacks = store.packs.map((pack) =>
    pack.id === store.activePackId
      ? Object.freeze({
          ...pack,
          collection: EMPTY_COLLECTION,
        })
      : pack
  );
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(SAVED_COLLECTION_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }
  writeStore({
    version: 2,
    activePackId: store.activePackId,
    packs: nextPacks,
  });
}

function generatePackId(existingIds: ReadonlySet<string>): string {
  let counter = existingIds.size + 1;
  while (existingIds.has(`pack-${counter}`)) {
    counter += 1;
  }
  return `pack-${counter}`;
}

function createResearchPack(name?: string): SavedResearchPack | null {
  const store = readRawStore();
  if (store.packs.length >= MAX_SAVED_PACKS) return null;
  const existingIds = new Set(store.packs.map((p) => p.id));
  const id = generatePackId(existingIds);
  const cleanName =
    sanitizeText(name, MAX_COLLECTION_TITLE_LENGTH) ?? `Research Pack ${store.packs.length + 1}`;
  const newPack: SavedResearchPack = Object.freeze({
    id,
    name: cleanName,
    collection: Object.freeze({
      ...EMPTY_COLLECTION,
      title: cleanName,
    }),
  });
  writeStore({
    version: 2,
    activePackId: id,
    packs: [...store.packs, newPack],
  });
  return newPack;
}

function switchResearchPack(packId: string): void {
  const store = readRawStore();
  if (store.activePackId === packId) return;
  if (!store.packs.some((p) => p.id === packId)) return;
  writeStore({
    version: 2,
    activePackId: packId,
    packs: store.packs,
  });
}

function renameResearchPack(packId: string, nextName: string): void {
  const cleanName = sanitizeText(nextName, MAX_COLLECTION_TITLE_LENGTH);
  if (!cleanName) return;
  const store = readRawStore();
  if (!store.packs.some((p) => p.id === packId)) return;
  writeStore({
    version: 2,
    activePackId: store.activePackId,
    packs: store.packs.map((pack) =>
      pack.id === packId
        ? Object.freeze({
            ...pack,
            name: cleanName,
            collection: Object.freeze({
              ...pack.collection,
              title: cleanName,
            }),
          })
        : pack
    ),
  });
}

function duplicateResearchPack(packId: string): SavedResearchPack | null {
  const store = readRawStore();
  if (store.packs.length >= MAX_SAVED_PACKS) return null;
  const sourcePack = store.packs.find((p) => p.id === packId);
  if (!sourcePack) return null;
  const existingIds = new Set(store.packs.map((p) => p.id));
  const id = generatePackId(existingIds);
  const copyName = `${sourcePack.name} (Copy)`.slice(0, MAX_COLLECTION_TITLE_LENGTH);
  const duplicated: SavedResearchPack = Object.freeze({
    id,
    name: copyName,
    collection: normalizeCollection({
      ...sourcePack.collection,
      title: copyName,
    }),
  });
  writeStore({
    version: 2,
    activePackId: id,
    packs: [...store.packs, duplicated],
  });
  return duplicated;
}

function deleteResearchPack(packId: string): SavedResearchPack | null {
  const store = readRawStore();
  if (store.packs.length <= 1) return null;
  const target = store.packs.find((p) => p.id === packId);
  if (!target) return null;
  const remaining = store.packs.filter((p) => p.id !== packId);
  const nextActiveId = store.activePackId === packId ? remaining[0].id : store.activePackId;
  writeStore({
    version: 2,
    activePackId: nextActiveId,
    packs: remaining,
  });
  return target;
}

function restoreResearchPack(pack: SavedResearchPack): void {
  const store = readRawStore();
  if (store.packs.length >= MAX_SAVED_PACKS) return;
  if (store.packs.some((p) => p.id === pack.id)) {
    switchResearchPack(pack.id);
    return;
  }
  writeStore({
    version: 2,
    activePackId: pack.id,
    packs: [...store.packs, pack],
  });
}

function setCollectionMeta(meta: { title?: string; description?: string }): void {
  const store = readRawStore();
  const current = getActiveCollectionFromStore(store);
  const nextTitle = meta.title !== undefined ? meta.title : current.title;
  const nextDescription = meta.description !== undefined ? meta.description : current.description;
  const normalizedCol = normalizeCollection({
    ...current,
    title: nextTitle,
    description: nextDescription,
  });
  const cleanPackName =
    meta.title !== undefined ? sanitizeText(meta.title, MAX_COLLECTION_TITLE_LENGTH) : undefined;
  writeStore({
    version: 2,
    activePackId: store.activePackId,
    packs: store.packs.map((pack) =>
      pack.id === store.activePackId
        ? Object.freeze({
            ...pack,
            name: cleanPackName ?? pack.name,
            collection: normalizedCol,
          })
        : pack
    ),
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

function mergeSavedCollection(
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
    stories: [...(current.stories ?? []), ...(cleanIncoming.stories ?? [])],
    landmarks: [...(current.landmarks ?? []), ...(cleanIncoming.landmarks ?? [])],
    title: current.title ?? cleanIncoming.title,
    description: current.description ?? cleanIncoming.description,
    notes: mergedNotes,
    tags: mergedTags,
  });
}

function replaceSavedCollection(
  incoming: SavedCollectionState,
  validation?: CollectionValidationSets
): void {
  writeCollection(normalizeCollection(incoming, validation));
}

function toBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function fromBase64Url(encoded: string): string | null {
  try {
    const base64 = encoded.replace(/-/g, '+').replace(/_/g, '/');
    const pad = base64.length % 4 === 0 ? '' : '='.repeat(4 - (base64.length % 4));
    const binary = atob(base64 + pad);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
  } catch {
    return null;
  }
}

interface V2SharePayload {
  v: 2;
  p?: string[];
  c?: string[];
  s?: string[];
  r?: string[];
  l?: string[];
  t?: string;
  d?: string;
  n?: Record<string, string>;
  g?: Record<string, string[]>;
}

/**
 * Encodes a saved collection into a compact URL-safe parameter.
 * - Uses v1 (`p:<file>,c:<id>,s:<id>,r:<storyId>,l:<landmarkId>`) when no pack metadata is present.
 * - Uses v2 (`v2:<base64url-json>`) when pack metadata is present, enforcing MAX_SHARED_COLLECTION_URL_CHARS
 *   with deterministic priority trimming (IDs -> title/description -> tags -> notes).
 */
export function encodeCollectionParam(
  state: SavedCollectionState,
  maxItems: number = MAX_SHARED_COLLECTION_ITEMS
): EncodedCollectionResult {
  const tokens: string[] = [];
  const totalCount = getSavedCollectionCount(state);
  const includedPlates: string[] = [];
  const includedComparisons: string[] = [];
  const includedSources: string[] = [];
  const includedStories: string[] = [];
  const includedLandmarks: string[] = [];

  const pushToken = (prefix: 'p' | 'c' | 's' | 'r' | 'l', id: string) => {
    if (tokens.length >= maxItems) return;
    const trimmed = id.trim();
    if (!trimmed) return;
    tokens.push(`${prefix}:${encodeURIComponent(trimmed)}`);
    if (prefix === 'p') includedPlates.push(trimmed);
    else if (prefix === 'c') includedComparisons.push(trimmed);
    else if (prefix === 's') includedSources.push(trimmed);
    else if (prefix === 'r') includedStories.push(trimmed);
    else includedLandmarks.push(trimmed);
  };

  for (const plate of state.plates) pushToken('p', plate);
  for (const comp of state.comparisons) pushToken('c', comp);
  for (const src of state.sources) pushToken('s', src);
  for (const story of state.stories ?? []) pushToken('r', story);
  for (const landmark of state.landmarks ?? []) pushToken('l', landmark);

  const v1Param = tokens.join(',');
  const includedKeys = buildValidItemKeys(
    includedPlates,
    includedComparisons,
    includedSources,
    includedStories,
    includedLandmarks
  );

  const cleanTitle = sanitizeText(state.title, MAX_COLLECTION_TITLE_LENGTH);
  const cleanDescription = sanitizeText(state.description, MAX_COLLECTION_DESCRIPTION_LENGTH);
  const cleanNotes = sanitizeNotesMap(state.notes, includedKeys);
  const cleanTags = sanitizeTagsMap(state.tags, includedKeys);

  const hasMetadata = Boolean(cleanTitle || cleanDescription || cleanNotes || cleanTags);
  if (!hasMetadata || tokens.length === 0) {
    return {
      param: v1Param,
      includedCount: tokens.length,
      totalCount,
      truncated: totalCount > tokens.length,
      metadataTrimmed: false,
    };
  }

  const encodePayload = (payload: V2SharePayload): string =>
    `v2:${toBase64Url(JSON.stringify(payload))}`;

  const basePayload: V2SharePayload = {
    v: 2,
    ...(includedPlates.length > 0 ? { p: includedPlates } : {}),
    ...(includedComparisons.length > 0 ? { c: includedComparisons } : {}),
    ...(includedSources.length > 0 ? { s: includedSources } : {}),
    ...(includedStories.length > 0 ? { r: includedStories } : {}),
    ...(includedLandmarks.length > 0 ? { l: includedLandmarks } : {}),
  };

  const fullPayload: V2SharePayload = {
    ...basePayload,
    ...(cleanTitle ? { t: cleanTitle } : {}),
    ...(cleanDescription ? { d: cleanDescription } : {}),
    ...(cleanNotes ? { n: { ...cleanNotes } } : {}),
    ...(cleanTags
      ? {
          g: Object.fromEntries(Object.entries(cleanTags).map(([k, v]) => [k, [...v]])),
        }
      : {}),
  };

  const fullEncoded = encodePayload(fullPayload);
  if (fullEncoded.length <= MAX_SHARED_COLLECTION_URL_CHARS) {
    return {
      param: fullEncoded,
      includedCount: tokens.length,
      totalCount,
      truncated: totalCount > tokens.length,
      metadataTrimmed: false,
    };
  }

  const candidates: V2SharePayload[] = [
    {
      ...basePayload,
      ...(cleanTitle ? { t: cleanTitle } : {}),
      ...(cleanDescription ? { d: cleanDescription } : {}),
      ...(cleanTags
        ? { g: Object.fromEntries(Object.entries(cleanTags).map(([k, v]) => [k, [...v]])) }
        : {}),
    },
    {
      ...basePayload,
      ...(cleanTitle ? { t: cleanTitle } : {}),
      ...(cleanDescription ? { d: cleanDescription } : {}),
    },
    {
      ...basePayload,
      ...(cleanTitle ? { t: cleanTitle } : {}),
    },
  ];

  for (const candidate of candidates) {
    const encoded = encodePayload(candidate);
    if (encoded.length <= MAX_SHARED_COLLECTION_URL_CHARS) {
      return {
        param: encoded,
        includedCount: tokens.length,
        totalCount,
        truncated: totalCount > tokens.length,
        metadataTrimmed: true,
      };
    }
  }

  return {
    param: v1Param,
    includedCount: tokens.length,
    totalCount,
    truncated: totalCount > tokens.length,
    metadataTrimmed: true,
  };
}

/**
 * Decodes a compact `col` URL hash parameter (v1 token list or v2 base64url JSON) into a validated SavedCollectionState.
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

  const trimmedRaw = raw.trim();

  if (trimmedRaw.startsWith('v2:')) {
    const decodedJson = fromBase64Url(trimmedRaw.slice(3));
    if (!decodedJson) {
      return {
        collection: EMPTY_COLLECTION,
        totalValid: 0,
        droppedCount: 1,
        truncated: false,
      };
    }
    let parsed: unknown;
    try {
      parsed = JSON.parse(decodedJson);
    } catch {
      return {
        collection: EMPTY_COLLECTION,
        totalValid: 0,
        droppedCount: 1,
        truncated: false,
      };
    }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {
        collection: EMPTY_COLLECTION,
        totalValid: 0,
        droppedCount: 1,
        truncated: false,
      };
    }
    const obj = parsed as Record<string, unknown>;
    const plates: string[] = [];
    const comparisons: string[] = [];
    const sources: string[] = [];
    const stories: string[] = [];
    const landmarks: string[] = [];
    const seenPlates = new Set<string>();
    const seenComparisons = new Set<string>();
    const seenSources = new Set<string>();
    const seenStories = new Set<string>();
    const seenLandmarks = new Set<string>();
    let totalValid = 0;
    let droppedCount = 0;
    let truncated = false;

    const consumeList = (
      rawList: unknown,
      target: string[],
      seen: Set<string>,
      isValid?: (id: string) => boolean
    ) => {
      if (!Array.isArray(rawList)) return;
      for (const entry of rawList) {
        if (typeof entry !== 'string') {
          droppedCount += 1;
          continue;
        }
        const cleanId = entry.trim();
        if (!cleanId) {
          droppedCount += 1;
          continue;
        }
        if (isValid && !isValid(cleanId)) {
          droppedCount += 1;
          continue;
        }
        if (seen.has(cleanId)) continue;
        if (totalValid >= maxItems) {
          truncated = true;
          continue;
        }
        seen.add(cleanId);
        target.push(cleanId);
        totalValid += 1;
      }
    };

    consumeList(
      obj.p,
      plates,
      seenPlates,
      validation?.validPlates ? (id) => validation.validPlates?.has(id) ?? false : undefined
    );
    consumeList(obj.c, comparisons, seenComparisons, (id) => isValidComparisonId(id, validation));
    consumeList(
      obj.s,
      sources,
      seenSources,
      validation?.validSources ? (id) => validation.validSources?.has(id) ?? false : undefined
    );
    consumeList(
      obj.r,
      stories,
      seenStories,
      validation?.validStories ? (id) => validation.validStories?.has(id) ?? false : undefined
    );
    consumeList(
      obj.l,
      landmarks,
      seenLandmarks,
      validation?.validLandmarks ? (id) => validation.validLandmarks?.has(id) ?? false : undefined
    );

    const validKeys = buildValidItemKeys(plates, comparisons, sources, stories, landmarks);
    const title = sanitizeText(obj.t, MAX_COLLECTION_TITLE_LENGTH);
    const description = sanitizeText(obj.d, MAX_COLLECTION_DESCRIPTION_LENGTH);
    const notes = sanitizeNotesMap(obj.n, validKeys);
    const tags = sanitizeTagsMap(obj.g, validKeys);

    return {
      collection: Object.freeze({
        plates: Object.freeze(plates),
        comparisons: Object.freeze(comparisons),
        sources: Object.freeze(sources),
        ...(stories.length > 0 ? { stories: Object.freeze(stories) } : {}),
        ...(landmarks.length > 0 ? { landmarks: Object.freeze(landmarks) } : {}),
        ...(title ? { title } : {}),
        ...(description ? { description } : {}),
        ...(notes ? { notes } : {}),
        ...(tags ? { tags } : {}),
      }),
      totalValid,
      droppedCount,
      truncated,
    };
  }

  const plates: string[] = [];
  const comparisons: string[] = [];
  const sources: string[] = [];
  const stories: string[] = [];
  const landmarks: string[] = [];
  const seenPlates = new Set<string>();
  const seenComparisons = new Set<string>();
  const seenSources = new Set<string>();
  const seenStories = new Set<string>();
  const seenLandmarks = new Set<string>();

  let totalValid = 0;
  let droppedCount = 0;
  let truncated = false;

  const rawTokens = trimmedRaw.split(',');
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
      if (!isValidComparisonId(decodedId, validation)) {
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
    } else if (prefix === 'r') {
      if (validation?.validStories && !validation.validStories.has(decodedId)) {
        droppedCount += 1;
        continue;
      }
      if (seenStories.has(decodedId)) continue;
      if (totalValid >= maxItems) {
        truncated = true;
        continue;
      }
      seenStories.add(decodedId);
      stories.push(decodedId);
      totalValid += 1;
    } else if (prefix === 'l') {
      if (validation?.validLandmarks && !validation.validLandmarks.has(decodedId)) {
        droppedCount += 1;
        continue;
      }
      if (seenLandmarks.has(decodedId)) continue;
      if (totalValid >= maxItems) {
        truncated = true;
        continue;
      }
      seenLandmarks.add(decodedId);
      landmarks.push(decodedId);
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
      ...(stories.length > 0 ? { stories: Object.freeze(stories) } : {}),
      ...(landmarks.length > 0 ? { landmarks: Object.freeze(landmarks) } : {}),
    }),
    totalValid,
    droppedCount,
    truncated,
  };
}

/**
 * Parses and validates an exported Research Pack JSON file (from `buildCollectionExport(..., 'json')`
 * or a plain `SavedCollectionState` JSON backup), reporting valid and skipped item counts.
 */
export function parseCollectionImportJson(
  rawText: string,
  validation?: CollectionValidationSets
): CollectionImportResult {
  if (!rawText?.trim()) {
    return {
      ok: false,
      error: 'The selected file is empty.',
      collection: EMPTY_COLLECTION,
      validCount: 0,
      skippedCount: 0,
    };
  }

  if (new TextEncoder().encode(rawText).length > MAX_COLLECTION_IMPORT_BYTES) {
    return {
      ok: false,
      error: 'File exceeds the 512 KB Research Pack import limit.',
      collection: EMPTY_COLLECTION,
      validCount: 0,
      skippedCount: 0,
    };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return {
      ok: false,
      error: 'Invalid JSON syntax — please select a valid Research Pack .json file.',
      collection: EMPTY_COLLECTION,
      validCount: 0,
      skippedCount: 0,
    };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return {
      ok: false,
      error: 'Research Pack JSON must be an object with plates, comparisons, or sources arrays.',
      collection: EMPTY_COLLECTION,
      validCount: 0,
      skippedCount: 0,
    };
  }

  const obj = parsed as Record<string, unknown>;
  const plates: string[] = [];
  const comparisons: string[] = [];
  const sources: string[] = [];
  const stories: string[] = [];
  const landmarks: string[] = [];
  const seenPlates = new Set<string>();
  const seenComparisons = new Set<string>();
  const seenSources = new Set<string>();
  const seenStories = new Set<string>();
  const seenLandmarks = new Set<string>();
  const extractedNotes: Record<string, string> = {};
  const extractedTags: Record<string, readonly string[]> = {};
  let skippedCount = 0;

  const consumeEntries = (
    rawList: unknown,
    kind: SavedItemKind,
    idField: 'file' | 'id',
    target: string[],
    seen: Set<string>,
    isValid?: (id: string) => boolean
  ) => {
    if (rawList === undefined) return;
    if (!Array.isArray(rawList)) {
      skippedCount += 1;
      return;
    }
    for (const entry of rawList) {
      let id: string | null = null;
      let entryNote: unknown;
      let entryTags: unknown;
      if (typeof entry === 'string') {
        id = entry.trim();
      } else if (entry && typeof entry === 'object' && !Array.isArray(entry)) {
        const rec = entry as Record<string, unknown>;
        const rawId = rec[idField] ?? rec.id ?? rec.file;
        if (typeof rawId === 'string') {
          id = rawId.trim();
        }
        entryNote = rec.note;
        entryTags = rec.tags;
      }

      if (!id || (isValid && !isValid(id))) {
        skippedCount += 1;
        continue;
      }

      if (!seen.has(id)) {
        seen.add(id);
        target.push(id);
      }

      const key = getSavedItemKey(kind, id);
      const cleanNote = sanitizeText(entryNote, MAX_SAVED_ITEM_NOTE_LENGTH);
      if (cleanNote) {
        extractedNotes[key] = cleanNote;
      }
      const cleanTags = sanitizeTagList(entryTags);
      if (cleanTags.length > 0) {
        extractedTags[key] = cleanTags;
      }
    }
  };

  consumeEntries(
    obj.plates,
    'plate',
    'file',
    plates,
    seenPlates,
    validation?.validPlates ? (id) => validation.validPlates?.has(id) ?? false : undefined
  );
  consumeEntries(obj.comparisons, 'comparison', 'id', comparisons, seenComparisons, (id) =>
    isValidComparisonId(id, validation)
  );
  consumeEntries(
    obj.sources,
    'source',
    'id',
    sources,
    seenSources,
    validation?.validSources ? (id) => validation.validSources?.has(id) ?? false : undefined
  );
  consumeEntries(
    obj.stories,
    'story',
    'id',
    stories,
    seenStories,
    validation?.validStories ? (id) => validation.validStories?.has(id) ?? false : undefined
  );
  consumeEntries(
    obj.landmarks,
    'landmark',
    'id',
    landmarks,
    seenLandmarks,
    validation?.validLandmarks ? (id) => validation.validLandmarks?.has(id) ?? false : undefined
  );

  const validKeys = buildValidItemKeys(plates, comparisons, sources, stories, landmarks);

  const topNotes = sanitizeNotesMap(obj.notes, validKeys);
  const topTags = sanitizeTagsMap(obj.tags, validKeys);
  const finalNotes = sanitizeNotesMap({ ...(topNotes ?? {}), ...extractedNotes }, validKeys);
  const finalTags = sanitizeTagsMap({ ...(topTags ?? {}), ...extractedTags }, validKeys);

  const title = sanitizeText(obj.packTitle ?? obj.title, MAX_COLLECTION_TITLE_LENGTH);
  const description = sanitizeText(
    obj.packDescription ?? obj.description,
    MAX_COLLECTION_DESCRIPTION_LENGTH
  );

  const validCount =
    plates.length + comparisons.length + sources.length + stories.length + landmarks.length;
  if (validCount === 0) {
    return {
      ok: false,
      error:
        skippedCount > 0
          ? `No valid archive items were found in this file (${skippedCount} unrecognized ${skippedCount === 1 ? 'entry' : 'entries'} skipped).`
          : 'This file does not contain any saved archive items.',
      collection: EMPTY_COLLECTION,
      validCount: 0,
      skippedCount,
    };
  }

  return {
    ok: true,
    collection: Object.freeze({
      plates: Object.freeze(plates),
      comparisons: Object.freeze(comparisons),
      sources: Object.freeze(sources),
      stories: Object.freeze(stories),
      landmarks: Object.freeze(landmarks),
      ...(title ? { title } : {}),
      ...(description ? { description } : {}),
      ...(finalNotes ? { notes: finalNotes } : {}),
      ...(finalTags ? { tags: finalTags } : {}),
    }),
    validCount,
    skippedCount,
  };
}

function subscribeCollection(listener: () => void): () => void {
  listeners.add(listener);
  if (typeof window !== 'undefined' && !storageListenerAttached) {
    storageListenerAttached = true;
    window.addEventListener('storage', (event) => {
      if (
        event.key === null ||
        event.key === SAVED_COLLECTION_STORAGE_KEY ||
        event.key === SAVED_COLLECTIONS_STORAGE_KEY
      ) {
        cachedRawStorageSig = undefined;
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

function getServerStoreSnapshot(): MultiPackStore {
  return DEFAULT_STORE;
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
    if (kind === 'source') return cachedSourceSet.has(id);
    if (kind === 'story') return cachedStorySet.has(id);
    return cachedLandmarkSet.has(id);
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
    if (kind === 'source') return cachedSourceSet;
    if (kind === 'story') return cachedStorySet;
    return cachedLandmarkSet;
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
    if (kind === 'source') return state.sources.length;
    if (kind === 'story') return state.stories?.length ?? 0;
    return state.landmarks?.length ?? 0;
  }, [kind]);

  return useSyncExternalStore(subscribeCollection, getSnapshot, getServerZero);
}

export function useSavedCollection() {
  const store = useSyncExternalStore(subscribeCollection, readSavedStore, getServerStoreSnapshot);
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
  const storySet = useMemo(() => new Set<string>(collection.stories ?? []), [collection.stories]);
  const landmarkSet = useMemo(
    () => new Set<string>(collection.landmarks ?? []),
    [collection.landmarks]
  );

  const isPlateSaved = useCallback((file: string) => plateSet.has(file), [plateSet]);
  const isComparisonSaved = useCallback(
    (pairId: string) => comparisonSet.has(pairId),
    [comparisonSet]
  );
  const isSourceSaved = useCallback((sourceId: string) => sourceSet.has(sourceId), [sourceSet]);
  const isStorySaved = useCallback((storyId: string) => storySet.has(storyId), [storySet]);
  const isLandmarkSaved = useCallback(
    (landmarkId: string) => landmarkSet.has(landmarkId),
    [landmarkSet]
  );

  const togglePlate = useCallback((file: string) => toggleSavedPlate(file), []);
  const toggleComparison = useCallback((pairId: string) => toggleSavedComparison(pairId), []);
  const toggleSource = useCallback((sourceId: string) => toggleSavedSource(sourceId), []);
  const toggleStory = useCallback((storyId: string) => toggleSavedStory(storyId), []);
  const toggleLandmark = useCallback((landmarkId: string) => toggleSavedLandmark(landmarkId), []);
  const removeItem = useCallback(
    (kind: SavedItemKind, id: string) => removeSavedItem(kind, id),
    []
  );
  const moveItem = useCallback(
    (kind: SavedItemKind, id: string, direction: 'up' | 'down') =>
      moveSavedItem(kind, id, direction),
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
  const createPack = useCallback((name?: string) => createResearchPack(name), []);
  const switchPack = useCallback((packId: string) => switchResearchPack(packId), []);
  const renamePack = useCallback(
    (packId: string, name: string) => renameResearchPack(packId, name),
    []
  );
  const duplicatePack = useCallback((packId: string) => duplicateResearchPack(packId), []);
  const deletePack = useCallback((packId: string) => deleteResearchPack(packId), []);
  const restorePack = useCallback((pack: SavedResearchPack) => restoreResearchPack(pack), []);

  const totalCount = getSavedCollectionCount(collection);
  const activePack =
    store.packs.find((p) => p.id === store.activePackId) ??
    store.packs[0] ??
    DEFAULT_STORE.packs[0];

  return {
    collection,
    packs: store.packs,
    activePackId: store.activePackId,
    activePack,
    plateSet,
    comparisonSet,
    sourceSet,
    storySet,
    landmarkSet,
    totalCount,
    isPlateSaved,
    isComparisonSaved,
    isSourceSaved,
    isStorySaved,
    isLandmarkSaved,
    togglePlate,
    toggleComparison,
    toggleSource,
    toggleStory,
    toggleLandmark,
    removeItem,
    moveItem,
    clearAll,
    mergeCollection,
    replaceCollection,
    setMeta,
    setItemNote,
    setItemTags,
    createPack,
    switchPack,
    renamePack,
    duplicatePack,
    deletePack,
    restorePack,
  };
}
