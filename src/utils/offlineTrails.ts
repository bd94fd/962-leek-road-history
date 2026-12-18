import { useCallback, useEffect, useState } from 'react';
import exploreMediaJson from '../data/exploreMedia.json';
import { getStorySummariesForAdventure, type WalkingAdventureId } from '../data/localStoriesIndex';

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

type VariantEntry = {
  w800?: string;
  w640?: string;
  w480?: string;
  w1200?: string;
  full?: string;
};

function pickMobileVariantUrl(variant: VariantEntry | undefined): string | null {
  if (!variant) return null;
  const candidate = variant.w800 ?? variant.w640 ?? variant.w480 ?? variant.full;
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
 * and core local OS archival map plates (using the mobile-appropriate responsive WebP variant).
 */
export async function collectTrailOfflineAssetUrls(
  adventureId: WalkingAdventureId
): Promise<string[]> {
  const urls = new Set<string>();
  const stories = getStorySummariesForAdventure(adventureId);
  const exploreMedia = exploreMediaJson as Record<string, VariantEntry>;

  for (const story of stories) {
    const url = pickMobileVariantUrl(exploreMedia[story.heroImageFile]);
    if (url) urls.add(url);
  }

  // Lazily load full imageVariants.json so entry bundle stays lean while resolving map plates
  try {
    const variantsModule = await import('../data/imageVariants.json');
    const variantsMap = (variantsModule.default ?? variantsModule) as Record<string, VariantEntry>;
    for (const story of stories) {
      if (!exploreMedia[story.heroImageFile]) {
        const url = pickMobileVariantUrl(variantsMap[story.heroImageFile]);
        if (url) urls.add(url);
      }
    }
    for (const plateFile of CORE_LOCAL_MAP_PLATE_FILES) {
      const variant = variantsMap[plateFile];
      const plateUrl = variant?.w1200 ?? variant?.w800 ?? variant?.full;
      if (typeof plateUrl === 'string' && plateUrl.startsWith('/images/optimized/')) {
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
 * Verifies stored offline trail records against the Cache API when available.
 */
export async function verifyStoredOfflineTrails(): Promise<WalkingAdventureId[]> {
  const stored = readStoredOfflineTrails();
  const entries = Object.entries(stored) as [WalkingAdventureId, StoredOfflineTrailRecord][];
  if (entries.length === 0) return [];

  if (typeof caches === 'undefined') {
    return entries.map(([id]) => id);
  }

  try {
    const cache = await caches.open(SAVED_TRAIL_CACHE_NAME);
    const verified: WalkingAdventureId[] = [];
    for (const [id, record] of entries) {
      if (!record?.urls || record.urls.length === 0) continue;
      const sampleHit = await cache.match(record.urls[0]);
      if (sampleHit) {
        verified.push(id);
      }
    }
    return verified;
  } catch {
    return entries.map(([id]) => id);
  }
}

/**
 * Tracks browser online/offline connectivity via `navigator.onLine`, `online`, and `offline` events.
 */
export function useOnlineStatus(): boolean {
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' && typeof navigator.onLine === 'boolean'
      ? navigator.onLine
      : true
  );

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return isOnline;
}

/**
 * Hook for managing on-demand offline trail saving and cached-ready state in ExploreTab.
 */
export function useOfflineTrails() {
  const [savedTrailIds, setSavedTrailIds] = useState<WalkingAdventureId[]>(
    () => Object.keys(readStoredOfflineTrails()) as WalkingAdventureId[]
  );
  const [savingTrailId, setSavingTrailId] = useState<WalkingAdventureId | null>(null);
  const [offlineError, setOfflineError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void verifyStoredOfflineTrails().then((verified) => {
      if (active) {
        setSavedTrailIds(verified);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const saveTrail = useCallback(async (adventureId: WalkingAdventureId) => {
    setSavingTrailId(adventureId);
    setOfflineError(null);
    try {
      const result = await saveTrailForOffline(adventureId);
      if (result.ok) {
        setSavedTrailIds((prev) => (prev.includes(adventureId) ? prev : [...prev, adventureId]));
      } else {
        setOfflineError('Could not cache every trail image right now. Try again when on Wi-Fi.');
      }
      return result;
    } catch {
      setOfflineError('Offline saving is unavailable in this browser session.');
      return { ok: false, cachedCount: 0, totalCount: 0, viaServiceWorker: false };
    } finally {
      setSavingTrailId(null);
    }
  }, []);

  const isTrailSaved = useCallback(
    (adventureId: WalkingAdventureId) => savedTrailIds.includes(adventureId),
    [savedTrailIds]
  );

  return {
    savedTrailIds,
    savingTrailId,
    offlineError,
    saveTrail,
    isTrailSaved,
  };
}
