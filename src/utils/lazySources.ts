import { useEffect, useState } from 'react';
import { OVERVIEW_SOURCES, type SourceRecord } from '../data/overviewSources';
import type { SourceId } from '../data/sources';

export type SourceMap = Partial<Record<SourceId, SourceRecord>>;

type SourceShardName = 'core' | 'national' | 'media';

const MEDIA_SHARD_RE = /^(?:commons_|geograph_|pasttrack_|crt_)/;
const NATIONAL_SHARD_RE =
  /^(?:tna_|london_gazette_|gazette_|hansard_|gro_|census_|epc_|hmlr_|bgs_|historic_england_|legislation_|nhle_|ordnance_|os_|nls_|bfa_)/;

function getShardForSourceId(id: string): SourceShardName {
  if (MEDIA_SHARD_RE.test(id)) return 'media';
  if (NATIONAL_SHARD_RE.test(id)) return 'national';
  return 'core';
}

const loadedShards = new Set<SourceShardName>();
const shardPromises = new Map<SourceShardName, Promise<SourceMap>>();
let mergedSourcesCache: SourceMap = { ...OVERVIEW_SOURCES };
let allSourcesLoaded = false;

function loadSourceShard(shard: SourceShardName): Promise<SourceMap> {
  if (loadedShards.has(shard)) {
    return Promise.resolve(mergedSourcesCache);
  }
  const existing = shardPromises.get(shard);
  if (existing) return existing;

  const importer: Promise<Record<string, SourceRecord>> =
    shard === 'media'
      ? import('../data/sourcesMedia').then((m) => m.MEDIA_SOURCES)
      : shard === 'national'
        ? import('../data/sourcesNational').then((m) => m.NATIONAL_SOURCES)
        : import('../data/sourcesCore').then((m) => m.CORE_SOURCES);

  const promise = importer
    .then((records) => {
      mergedSourcesCache = { ...mergedSourcesCache, ...(records as SourceMap) };
      loadedShards.add(shard);
      if (loadedShards.size === 3) {
        allSourcesLoaded = true;
      }
      shardPromises.delete(shard);
      return mergedSourcesCache;
    })
    .catch((err) => {
      shardPromises.delete(shard);
      throw err;
    });

  shardPromises.set(shard, promise);
  return promise;
}

export async function loadSourcesForIds(sourceIds: readonly string[]): Promise<SourceMap> {
  const neededShards = new Set<SourceShardName>();
  for (const id of sourceIds) {
    if (mergedSourcesCache[id as SourceId]) continue;
    const shard = getShardForSourceId(id);
    if (!loadedShards.has(shard)) {
      neededShards.add(shard);
    }
  }
  if (neededShards.size > 0) {
    await Promise.all(Array.from(neededShards, (shard) => loadSourceShard(shard)));
  }
  return mergedSourcesCache;
}

export async function loadAllSources(): Promise<SourceMap> {
  if (allSourcesLoaded) {
    return mergedSourcesCache;
  }
  await Promise.all([
    loadSourceShard('core'),
    loadSourceShard('national'),
    loadSourceShard('media'),
  ]);
  return mergedSourcesCache;
}

function hasAllSourceIds(sourceIds: readonly SourceId[], map: SourceMap): boolean {
  for (const id of sourceIds) {
    if (!map[id]) return false;
  }
  return true;
}

/**
 * Resolves a source map for CitationList without forcing every lazy tab to statically
 * import all 2,993 source records.
 *
 * - When `enabled` is false (e.g. collapsed CitationList disclosure), triggers zero shard loads.
 * - When `enabled` is true, routes only missing `sourceIds` to their required domain shard(s)
 *   (`sourcesCore`, `sourcesNational`, or `sourcesMedia`) and caches each shard independently.
 */
export function useResolvedSources(
  sourceIds: readonly SourceId[],
  providedSources: SourceMap = OVERVIEW_SOURCES,
  enabled = true
): SourceMap {
  const [cacheSnapshot, setCacheSnapshot] = useState<SourceMap>(() => mergedSourcesCache);

  const missingIds =
    enabled && sourceIds.length > 0
      ? sourceIds.filter((id) => !providedSources[id] && !mergedSourcesCache[id])
      : [];
  const missingKey = missingIds.join(',');

  useEffect(() => {
    if (!enabled || !missingKey) return;
    let cancelled = false;
    void loadSourcesForIds(missingKey.split(','))
      .then((nextMap) => {
        if (!cancelled) {
          setCacheSnapshot(nextMap);
        }
      })
      .catch(() => {
        // Fallback silently to providedSources (e.g. OVERVIEW_SOURCES) on transient network error
      });
    return () => {
      cancelled = true;
    };
  }, [enabled, missingKey]);

  if (hasAllSourceIds(sourceIds, providedSources)) {
    return providedSources;
  }
  if (hasAllSourceIds(sourceIds, mergedSourcesCache)) {
    return mergedSourcesCache;
  }
  return cacheSnapshot === mergedSourcesCache ? mergedSourcesCache : providedSources;
}
