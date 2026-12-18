import { getStorySummariesForAdventure, type WalkingAdventureId } from '../data/localStoriesIndex';
import { detectAvifSupport } from './avifSupport';
import { getExploreMediaVariant } from './exploreMedia';
import { resolveLocalPlateVariantUrl } from './localPlateUrl';

const OFFLINE_TRAILS_STORAGE_KEY = 'bucknall-archive:offline-trails:v1';
export const SAVED_TRAIL_CACHE_NAME = 'bucknall-archive-saved-trails-v1';

/**
 * Core local OS archival map plates cached with every offline walking trail so
 * HistoricMapTab renders immediately without external tile timeouts when offline.
 */
const CORE_LOCAL_MAP_PLATE_FILES = [
  'osm_corridor_overview.png',
  'nls_1888_1913_os_six_inch_2nd_ed_corridor.png',
  'nls_1898_1900_os_25inch_staffs_xii_14_corridor.png',
] as const;

interface StoredOfflineTrailRecord {
  savedAt: string;
  urls: string[];
}

type StoredOfflineTrailMap = Partial<Record<WalkingAdventureId, StoredOfflineTrailRecord>>;

type VariantRungs = {
  w800?: string;
  w640?: string;
  w480?: string;
  w1200?: string;
  full?: string;
};

type VariantEntry = VariantRungs & {
  avif?: VariantRungs;
};

function pickMobileVariantUrl(
  variant: VariantEntry | undefined,
  preferAvif = false
): string | null {
  if (!variant) return null;
  const avifCandidate = preferAvif
    ? (variant.avif?.w800 ?? variant.avif?.w640 ?? variant.avif?.w480 ?? variant.avif?.full)
    : undefined;
  const candidate = avifCandidate ?? variant.w800 ?? variant.w640 ?? variant.w480 ?? variant.full;
  return typeof candidate === 'string' && candidate.startsWith('/images/optimized/')
    ? candidate
    : null;
}

function readStoredOfflineTrails(): StoredOfflineTrailMap {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(OFFLINE_TRAILS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    return parsed as StoredOfflineTrailMap;
  } catch {
    return {};
  }
}

function writeStoredOfflineTrails(records: StoredOfflineTrailMap): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(OFFLINE_TRAILS_STORAGE_KEY, JSON.stringify(records));
  } catch {
    // Private browsing or quota exceeded — ignore storage write failure
  }
}

/**
 * Collects the same-origin `/images/optimized/` URLs for a walking trail's story hero images
 * and core local OS archival map plates (matching HistoricMapTab's `.full` local plate URLs).
 */
export async function collectTrailOfflineAssetUrls(
  adventureId: WalkingAdventureId
): Promise<string[]> {
  const urls = new Set<string>();
  const resolvedHeroFiles = new Set<string>();
  const stories = getStorySummariesForAdventure(adventureId);
  const preferAvif = await detectAvifSupport();

  for (const story of stories) {
    const url = pickMobileVariantUrl(getExploreMediaVariant(story.heroImageFile), preferAvif);
    if (url) {
      urls.add(url);
      resolvedHeroFiles.add(story.heroImageFile);
    }
  }

  // Lazily load full imageVariants.json so entry bundle stays lean while resolving map plates
  try {
    const variantsModule = await import('../data/imageVariants.json');
    const variantsMap = (variantsModule.default ?? variantsModule) as Record<string, VariantEntry>;
    for (const story of stories) {
      if (!resolvedHeroFiles.has(story.heroImageFile)) {
        const url = pickMobileVariantUrl(variantsMap[story.heroImageFile], preferAvif);
        if (url) {
          urls.add(url);
          resolvedHeroFiles.add(story.heroImageFile);
        }
      }
    }
    for (const plateFile of CORE_LOCAL_MAP_PLATE_FILES) {
      const plateUrl = resolveLocalPlateVariantUrl(variantsMap[plateFile], plateFile, preferAvif);
      if (plateUrl.startsWith('/images/optimized/')) {
        urls.add(plateUrl);
      }
    }
  } catch {
    // Fall back to already-collected exploreMedia URLs if dynamic import fails
  }

  return Array.from(urls);
}

export interface SaveTrailOfflineResult {
  ok: boolean;
  cachedCount: number;
  totalCount: number;
  viaServiceWorker: boolean;
}

async function precacheViaServiceWorker(
  trailId: WalkingAdventureId,
  urls: string[]
): Promise<SaveTrailOfflineResult | null> {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
    return null;
  }

  let worker = navigator.serviceWorker.controller;
  if (!worker && navigator.serviceWorker.ready) {
    try {
      const reg = await Promise.race([
        navigator.serviceWorker.ready,
        new Promise<null>((resolve) => window.setTimeout(() => resolve(null), 1500)),
      ]);
      worker = reg?.active ?? null;
    } catch {
      worker = null;
    }
  }
  if (!worker || typeof worker.postMessage !== 'function') {
    return null;
  }

  return new Promise<SaveTrailOfflineResult | null>((resolve) => {
    const timeoutId = window.setTimeout(() => resolve(null), 15000);
    if (typeof MessageChannel !== 'undefined') {
      const channel = new MessageChannel();
      channel.port1.onmessage = (event) => {
        const data = event.data;
        if (data?.type === 'PRECACHE_TRAIL_RESULT' && data.trailId === trailId) {
          window.clearTimeout(timeoutId);
          resolve({
            ok: Boolean(data.ok),
            cachedCount: Number(data.cachedCount ?? 0),
            totalCount: Number(data.totalCount ?? urls.length),
            viaServiceWorker: true,
          });
        }
      };
      worker.postMessage({ type: 'PRECACHE_TRAIL', trailId, urls }, [channel.port2]);
      return;
    }

    const onMessage = (event: MessageEvent) => {
      const data = event.data;
      if (data?.type === 'PRECACHE_TRAIL_RESULT' && data.trailId === trailId) {
        window.clearTimeout(timeoutId);
        navigator.serviceWorker.removeEventListener('message', onMessage);
        resolve({
          ok: Boolean(data.ok),
          cachedCount: Number(data.cachedCount ?? 0),
          totalCount: Number(data.totalCount ?? urls.length),
          viaServiceWorker: true,
        });
      }
    };
    navigator.serviceWorker.addEventListener('message', onMessage);
    worker.postMessage({ type: 'PRECACHE_TRAIL', trailId, urls });
  });
}

async function precacheDirectlyInCacheApi(urls: string[]): Promise<SaveTrailOfflineResult> {
  if (typeof caches === 'undefined' || typeof fetch !== 'function') {
    return { ok: false, cachedCount: 0, totalCount: urls.length, viaServiceWorker: false };
  }
  let cachedCount = 0;
  try {
    const cache = await caches.open(SAVED_TRAIL_CACHE_NAME);
    for (const url of urls) {
      try {
        const existing = await cache.match(url);
        if (existing) {
          cachedCount += 1;
          continue;
        }
        const response = await fetch(url);
        if (response?.ok) {
          await cache.put(url, response.clone());
          cachedCount += 1;
        }
      } catch {
        // Ignore individual asset failure
      }
    }
  } catch {
    return { ok: false, cachedCount, totalCount: urls.length, viaServiceWorker: false };
  }
  return {
    ok: cachedCount > 0 && cachedCount === urls.length,
    cachedCount,
    totalCount: urls.length,
    viaServiceWorker: false,
  };
}

/**
 * Saves a walking trail's optimized story photos and core local OS map plates for offline use.
 */
export async function saveTrailForOffline(
  adventureId: WalkingAdventureId
): Promise<SaveTrailOfflineResult> {
  const urls = await collectTrailOfflineAssetUrls(adventureId);
  if (urls.length === 0) {
    return { ok: false, cachedCount: 0, totalCount: 0, viaServiceWorker: false };
  }

  const swResult = await precacheViaServiceWorker(adventureId, urls);
  const result = swResult ?? (await precacheDirectlyInCacheApi(urls));

  if (result.ok) {
    const stored = readStoredOfflineTrails();
    stored[adventureId] = { savedAt: new Date().toISOString(), urls };
    writeStoredOfflineTrails(stored);
  }

  return result;
}

/**
 * Verifies stored offline trail records against the Cache API,
 * requiring every recorded asset URL for a trail to exist in SAVED_TRAIL_CACHE.
 * Prunes incomplete records from localStorage and returns [] if Cache API is unavailable or throws.
 */
export async function verifyStoredOfflineTrails(): Promise<WalkingAdventureId[]> {
  const stored = readStoredOfflineTrails();
  const entries = Object.entries(stored) as [WalkingAdventureId, StoredOfflineTrailRecord][];
  if (entries.length === 0) return [];

  if (typeof caches === 'undefined') {
    return [];
  }

  try {
    const cache = await caches.open(SAVED_TRAIL_CACHE_NAME);
    const verified: WalkingAdventureId[] = [];
    const prunedRecords: StoredOfflineTrailMap = {};
    let changed = false;

    for (const [id, record] of entries) {
      if (!record?.urls || record.urls.length === 0) {
        changed = true;
        continue;
      }
      let allPresent = true;
      for (const url of record.urls) {
        const hit = await cache.match(url);
        if (!hit) {
          allPresent = false;
          break;
        }
      }
      if (allPresent) {
        verified.push(id);
        prunedRecords[id] = record;
      } else {
        changed = true;
      }
    }
    if (changed) {
      writeStoredOfflineTrails(prunedRecords);
    }
    return verified;
  } catch {
    return [];
  }
}
