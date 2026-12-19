import { useCallback, useMemo, useSyncExternalStore } from 'react';
import {
  SAVED_COLLECTION_CHANGE_EVENT,
  SAVED_COLLECTION_STORAGE_KEY,
} from './savedCollectionCount';

export const MAX_SHARED_COLLECTION_ITEMS = 50;
export const MAX_SHARED_COLLECTION_URL_CHARS = 4000;
export const MAX_COLLECTION_IMPORT_BYTES = 512 * 1024;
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
  const comparisons = sanitizeComparisonIdArray(obj.comparisons, validation);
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
  return state.plates.length + state.comparisons.length + state.sources.length;
}

function toggleSavedItem(kind: SavedItemKind, id: string): boolean {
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

function toggleSavedComparison(pairId: string): boolean {
  return toggleSavedItem('comparison', pairId);
}

export function toggleSavedSource(sourceId: string): boolean {
  return toggleSavedItem('source', sourceId);
}

function removeSavedItem(kind: SavedItemKind, id: string): void {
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

function clearSavedCollection(): void {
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
  t?: string;
  d?: string;
  n?: Record<string, string>;
  g?: Record<string, string[]>;
}

/**
 * Encodes a saved collection into a compact URL-safe parameter.
 * - Uses v1 (`p:<file>,c:<id>,s:<id>`) when no pack metadata (title, description, notes, tags) is present.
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

  const pushToken = (prefix: 'p' | 'c' | 's', id: string) => {
    if (tokens.length >= maxItems) return;
    const trimmed = id.trim();
    if (!trimmed) return;
    tokens.push(`${prefix}:${encodeURIComponent(trimmed)}`);
    if (prefix === 'p') includedPlates.push(trimmed);
    else if (prefix === 'c') includedComparisons.push(trimmed);
    else includedSources.push(trimmed);
  };

  for (const plate of state.plates) pushToken('p', plate);
  for (const comp of state.comparisons) pushToken('c', comp);
  for (const src of state.sources) pushToken('s', src);

  const v1Param = tokens.join(',');
  const includedKeys = buildValidItemKeys(includedPlates, includedComparisons, includedSources);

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

  // Priority trimming: keep IDs first, then title/description, then tags, then notes
  const candidates: V2SharePayload[] = [
    // 1. Drop notes, keep title + description + tags
    {
      ...basePayload,
      ...(cleanTitle ? { t: cleanTitle } : {}),
      ...(cleanDescription ? { d: cleanDescription } : {}),
      ...(cleanTags
        ? { g: Object.fromEntries(Object.entries(cleanTags).map(([k, v]) => [k, [...v]])) }
        : {}),
    },
    // 2. Drop notes & tags, keep title + description
    {
      ...basePayload,
      ...(cleanTitle ? { t: cleanTitle } : {}),
      ...(cleanDescription ? { d: cleanDescription } : {}),
    },
    // 3. Keep only title + IDs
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

  // Final fallback: compact v1 token list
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
    const seenPlates = new Set<string>();
    const seenComparisons = new Set<string>();
    const seenSources = new Set<string>();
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

    const validKeys = buildValidItemKeys(plates, comparisons, sources);
    const title = sanitizeText(obj.t, MAX_COLLECTION_TITLE_LENGTH);
    const description = sanitizeText(obj.d, MAX_COLLECTION_DESCRIPTION_LENGTH);
    const notes = sanitizeNotesMap(obj.n, validKeys);
    const tags = sanitizeTagsMap(obj.g, validKeys);

    return {
      collection: Object.freeze({
        plates: Object.freeze(plates),
        comparisons: Object.freeze(comparisons),
        sources: Object.freeze(sources),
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
  const seenPlates = new Set<string>();
  const seenComparisons = new Set<string>();
  const seenSources = new Set<string>();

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
  const seenPlates = new Set<string>();
  const seenComparisons = new Set<string>();
  const seenSources = new Set<string>();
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

  const validKeys = buildValidItemKeys(plates, comparisons, sources);

  // Merge top-level notes/tags maps if present (plain SavedCollectionState backup format)
  const topNotes = sanitizeNotesMap(obj.notes, validKeys);
  const topTags = sanitizeTagsMap(obj.tags, validKeys);
  const finalNotes = sanitizeNotesMap({ ...(topNotes ?? {}), ...extractedNotes }, validKeys);
  const finalTags = sanitizeTagsMap({ ...(topTags ?? {}), ...extractedTags }, validKeys);

  const title = sanitizeText(obj.packTitle ?? obj.title, MAX_COLLECTION_TITLE_LENGTH);
  const description = sanitizeText(
    obj.packDescription ?? obj.description,
    MAX_COLLECTION_DESCRIPTION_LENGTH
  );

  const validCount = plates.length + comparisons.length + sources.length;
  if (validCount === 0) {
    return {
      ok: false,
      error:
        skippedCount > 0
          ? `No valid archive items were found in this file (${skippedCount} unrecognized ${skippedCount === 1 ? 'entry' : 'entries'} skipped).`
          : 'This file does not contain any saved plates, comparisons, or sources.',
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
