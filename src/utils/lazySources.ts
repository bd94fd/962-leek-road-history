import { useEffect, useState } from 'react';
import { OVERVIEW_SOURCES, type SourceRecord } from '../data/overviewSources';
import type { SourceId } from '../data/sources';

export type SourceMap = Partial<Record<SourceId, SourceRecord>>;

let cachedAllSources: SourceMap | null = null;
let loadPromise: Promise<SourceMap> | null = null;

export function getCachedAllSources(): SourceMap | null {
  return cachedAllSources;
}

export function loadAllSources(): Promise<SourceMap> {
  if (cachedAllSources) {
    return Promise.resolve(cachedAllSources);
  }
  if (!loadPromise) {
    loadPromise = import('../data/sources')
      .then((mod) => {
        cachedAllSources = mod.SOURCES;
        return cachedAllSources;
      })
      .catch((err) => {
        loadPromise = null;
        throw err;
      });
  }
  return loadPromise;
}

function hasAllSourceIds(sourceIds: readonly SourceId[], map: SourceMap): boolean {
  for (const id of sourceIds) {
    if (!map[id]) return false;
  }
  return true;
}

/**
 * Resolves a source map for CitationList without forcing every lazy tab to statically
 * import the full 784-record src/data/sources.ts bundle.
 *
 * - If all requested `sourceIds` are already present in `providedSources` (e.g. OVERVIEW_SOURCES
 *   on OverviewTab), returns synchronously with zero dynamic import.
 * - Otherwise, uses the module-level cache synchronously once loaded, or dynamically imports
 *   src/data/sources.ts on demand when `enabled` is true.
 */
export function useResolvedSources(
  sourceIds: readonly SourceId[],
  providedSources: SourceMap = OVERVIEW_SOURCES,
  enabled = true
): SourceMap {
  const missingAny =
    enabled &&
    sourceIds.length > 0 &&
    !hasAllSourceIds(sourceIds, providedSources) &&
    !cachedAllSources;

  const [loadedSources, setLoadedSources] = useState<SourceMap | null>(() => cachedAllSources);

  useEffect(() => {
    if (!missingAny || loadedSources) return;
    let cancelled = false;
    void loadAllSources()
      .then((allSources) => {
        if (!cancelled) {
          setLoadedSources(allSources);
        }
      })
      .catch(() => {
        // Fallback silently to providedSources (e.g. OVERVIEW_SOURCES) on transient network error
      });
    return () => {
      cancelled = true;
    };
  }, [missingAny, loadedSources]);

  if (hasAllSourceIds(sourceIds, providedSources)) {
    return providedSources;
  }
  return loadedSources ?? cachedAllSources ?? providedSources;
}
