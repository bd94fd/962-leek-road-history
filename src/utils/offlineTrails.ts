import { AUDIO_NARRATION_ENABLED } from '../constants/featureFlags';
import { readPersistedAudioTourState } from '../contexts/audioTourPersistence';
import type { NarratorVoice } from '../contexts/audioTourTypes';
import type { WalkingAdventureId } from '../data/localStoriesIndex';
import type { CanonicalGuidedTourId } from '../data/mapRegistry';
import { buildStoryManifestUrl } from '../data/storyManifestVersion';
import { getInlinePhotosForStory } from '../data/storyNarrativePolish';
import { detectAvifSupport } from './avifSupport';
import { getExploreMediaVariant } from './exploreMedia';
import { hydrateImageVariant, type RawImageVariantEntry } from './imageVariantHydration';
import { resolveLocalPlateVariantUrl } from './localPlateUrl';

export type OfflineWalkthroughId = WalkingAdventureId | CanonicalGuidedTourId;

const OFFLINE_TRAILS_STORAGE_KEY = 'bucknall-archive:offline-trails:v1';
const SAVED_TRAIL_CACHE_NAME = 'bucknall-archive-saved-trails-v1';
const DIRECT_CACHE_CONCURRENCY = 6;
const SW_PRECACHE_BATCH_SIZE = 20;
const SW_PRECACHE_BATCH_TIMEOUT_MS = 25_000;

interface StoredOfflineTrailRecord {
  savedAt: string;
  urls: string[];
  tiers?: {
    required: boolean;
    gallery: boolean;
    audio: boolean;
  };
}

export type OfflineTrailState = 'unsaved' | 'current' | 'update-available';

interface VerifiedOfflineTrailsReport {
  savedIds: OfflineWalkthroughId[];
  states: Partial<Record<OfflineWalkthroughId, OfflineTrailState>>;
  invalidatedIds?: OfflineWalkthroughId[];
}

type StoredOfflineTrailMap = Partial<Record<OfflineWalkthroughId, StoredOfflineTrailRecord>>;

type VariantRungs = {
  w800?: string;
  w640?: string;
  w480?: string;
  w1200?: string;
  thumbNative?: string;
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
    ? (variant.avif?.w800 ??
      variant.avif?.w640 ??
      variant.avif?.w480 ??
      variant.avif?.full ??
      variant.avif?.thumbNative)
    : undefined;
  const candidate =
    avifCandidate ??
    variant.w800 ??
    variant.w640 ??
    variant.w480 ??
    variant.thumbNative ??
    variant.full;
  return typeof candidate === 'string' && candidate.startsWith('/images/optimized/')
    ? candidate
    : null;
}

function pickMobileGalleryVariantUrl(
  variant: VariantEntry | undefined,
  preferAvif = false
): string | null {
  if (!variant) return null;
  const avifCandidate = preferAvif
    ? (variant.avif?.w480 ??
      variant.avif?.w640 ??
      variant.avif?.w800 ??
      variant.avif?.thumbNative ??
      variant.avif?.full)
    : undefined;
  const candidate =
    avifCandidate ??
    variant.w480 ??
    variant.w640 ??
    variant.w800 ??
    variant.thumbNative ??
    variant.full;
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

interface AudioManifestLike {
  version?: number;
  tracks?: Record<string, Partial<Record<NarratorVoice, { src?: string; revision?: number }>>>;
}

function withAudioCacheVersion(src: string, version?: number, revision?: number): string {
  let result = src;
  if (typeof version === 'number' && Number.isFinite(version) && version > 1) {
    const sep = result.includes('?') ? '&' : '?';
    result = `${result}${sep}v=${version}`;
  }
  if (typeof revision === 'number' && Number.isFinite(revision) && revision > 1) {
    const sep = result.includes('?') ? '&' : '?';
    result = `${result}${sep}r=${revision}`;
  }
  return result;
}

interface TieredOfflineAssetUrls {
  requiredUrls: string[];
  galleryUrls: string[];
  audioUrls: string[];
}

const CORE_OFFLINE_MAP_LAYER_IDS = ['osm', 'esri-aerial', 'nls-6inch'] as const;

async function collectTieredTrailOfflineAssetUrls(
  walkthroughId: OfflineWalkthroughId
): Promise<TieredOfflineAssetUrls> {
  const requiredSet = new Set<string>();
  const gallerySet = new Set<string>();
  const audioSet = new Set<string>();
  const preferAvif = await detectAvifSupport();
  const activeVoice: NarratorVoice = readPersistedAudioTourState().prefs.narratorVoice ?? 'female';

  const [
    variantsModule,
    mapDataModule,
    walkthroughsModule,
    audioManifestModule,
    comparisonPairsModule,
  ] = await Promise.all([
    import('../data/imageVariants.json').catch(() => null),
    import('../data/mapData').catch(() => null),
    import('../data/walkthroughs').catch(() => null),
    import('../data/audioManifest.json').catch(() => null),
    import('../data/comparisonPairs').catch(() => null),
  ]);

  const rawVariantsMap = (variantsModule?.default ?? variantsModule ?? {}) as Record<
    string,
    RawImageVariantEntry
  >;
  const audioManifest = (audioManifestModule?.default ??
    audioManifestModule ??
    null) as AudioManifestLike | null;
  const getVariant = (file: string): VariantEntry | undefined =>
    hydrateImageVariant(file, rawVariantsMap[file]);

  const resolveMobileImage = (file: string): string | null =>
    pickMobileVariantUrl(getExploreMediaVariant(file), preferAvif) ??
    pickMobileVariantUrl(getVariant(file), preferAvif);

  const resolveMobileGalleryImage = (file: string): string | null =>
    pickMobileGalleryVariantUrl(getExploreMediaVariant(file), preferAvif) ??
    pickMobileGalleryVariantUrl(getVariant(file), preferAvif);

  const walkthrough = walkthroughsModule?.getWalkthroughById(walkthroughId);

  // Tier 1a: Scoped local map plates for core base layers, default historic overlay,
  // and any layer referenced by this walkthrough or its stops
  if (mapDataModule?.LOCAL_MAP_PLATES) {
    const scopedLayerIds = new Set<string>(CORE_OFFLINE_MAP_LAYER_IDS);
    if (walkthrough) {
      for (const stop of walkthrough.stops) {
        if (stop.tourStop?.baseLayerId) {
          scopedLayerIds.add(stop.tourStop.baseLayerId);
        }
        if (stop.tourStop?.historicLayerId) {
          scopedLayerIds.add(stop.tourStop.historicLayerId);
        }
      }
    }
    const localPlates = mapDataModule.LOCAL_MAP_PLATES as Record<
      string,
      { imageFile: string; sheets?: readonly { imageFile: string }[] } | undefined
    >;
    for (const layerId of scopedLayerIds) {
      const plate = localPlates[layerId];
      if (!plate) continue;
      const plateFiles = [
        plate.imageFile,
        ...(plate.sheets?.map((sheet) => sheet.imageFile) ?? []),
      ];
      for (const plateFile of plateFiles) {
        const plateUrl = resolveLocalPlateVariantUrl(getVariant(plateFile), plateFile, preferAvif);
        if (plateUrl.startsWith('/images/optimized/')) {
          requiredSet.add(plateUrl);
        }
      }
    }
  }

  // Tier 1b (story manifests, stop hero/tour photos & primary inline comparison plates), Tier 2 (gallery & secondary comparison plates), & Tier 3 (active narrator voice audio): Walkthrough stop assets
  const comparisonPairs = comparisonPairsModule?.COMPARISON_PAIRS ?? [];
  if (walkthrough) {
    for (const stop of walkthrough.stops) {
      if (stop.story?.id) {
        requiredSet.add(buildStoryManifestUrl(stop.story.id));
      }
      if (stop.story?.heroImageFile) {
        const heroUrl = resolveMobileImage(stop.story.heroImageFile);
        if (heroUrl) requiredSet.add(heroUrl);
      }
      if (stop.tourStop?.imageFiles) {
        for (const stopFile of stop.tourStop.imageFiles) {
          const stopUrl = resolveMobileImage(stopFile);
          if (stopUrl) requiredSet.add(stopUrl);
        }
      }
      if (stop.story && comparisonPairs.length > 0) {
        const matchedPairs = comparisonPairs.filter(
          (pair) =>
            (stop.story?.landmarkId && pair.landmarkId === stop.story.landmarkId) ||
            (pair.storyId && pair.storyId === stop.story?.id) ||
            Boolean(stop.story?.id && pair.storyIds?.includes(stop.story.id))
        );
        if (matchedPairs.length > 0) {
          const primaryPair = matchedPairs[0];
          for (const plateFile of [primaryPair.beforeFile, primaryPair.afterFile]) {
            const plateUrl = resolveMobileImage(plateFile);
            if (plateUrl) requiredSet.add(plateUrl);
          }
          for (const secondaryPair of matchedPairs.slice(1)) {
            for (const plateFile of [secondaryPair.beforeFile, secondaryPair.afterFile]) {
              const plateUrl = resolveMobileGalleryImage(plateFile);
              if (plateUrl && !requiredSet.has(plateUrl)) {
                gallerySet.add(plateUrl);
              }
            }
          }
        }
      }
      if (stop.story) {
        for (const cue of getInlinePhotosForStory(stop.story.id)) {
          const galleryUrl = resolveMobileGalleryImage(cue.file);
          if (galleryUrl && !requiredSet.has(galleryUrl)) {
            gallerySet.add(galleryUrl);
          }
        }
      }
      if (AUDIO_NARRATION_ENABLED) {
        const trackKey =
          walkthrough.kind === 'guided-tour' && walkthrough.guidedTourId && stop.tourStop
            ? `guided:${walkthrough.guidedTourId}:${stop.tourStop.id}`
            : stop.story
              ? `story:${stop.story.id}`
              : null;
        if (trackKey && audioManifest?.tracks) {
          const activeTrack = audioManifest.tracks[trackKey]?.[activeVoice];
          const activeTrackSrc = activeTrack?.src;
          if (typeof activeTrackSrc === 'string' && activeTrackSrc.startsWith('/audio/')) {
            audioSet.add(
              withAudioCacheVersion(activeTrackSrc, audioManifest.version, activeTrack?.revision)
            );
          }
        }
      }
    }
  }

  return {
    requiredUrls: Array.from(requiredSet),
    galleryUrls: Array.from(gallerySet),
    audioUrls: Array.from(audioSet),
  };
}

interface SaveTrailOfflineResult {
  ok: boolean;
  cachedCount: number;
  totalCount: number;
  viaServiceWorker: boolean;
  partial?: boolean;
  missingTiers?: ('gallery' | 'audio')[];
}

async function getActiveServiceWorker(): Promise<ServiceWorker | null> {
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
  return worker;
}

async function precacheViaServiceWorker(
  trailId: string,
  urls: string[],
  includeCodeChunks = true
): Promise<SaveTrailOfflineResult | null> {
  const worker = await getActiveServiceWorker();
  if (!worker) {
    return null;
  }

  return new Promise<SaveTrailOfflineResult | null>((resolve) => {
    const timeoutId = window.setTimeout(() => resolve(null), SW_PRECACHE_BATCH_TIMEOUT_MS);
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
      worker.postMessage({ type: 'PRECACHE_TRAIL', trailId, urls, includeCodeChunks }, [
        channel.port2,
      ]);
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
    worker.postMessage({ type: 'PRECACHE_TRAIL', trailId, urls, includeCodeChunks });
  });
}

async function precacheDirectlyInCacheApi(urls: string[]): Promise<SaveTrailOfflineResult> {
  if (typeof caches === 'undefined' || typeof fetch !== 'function') {
    return { ok: false, cachedCount: 0, totalCount: urls.length, viaServiceWorker: false };
  }
  let cachedCount = 0;
  let quotaExceeded = false;
  try {
    const cache = await caches.open(SAVED_TRAIL_CACHE_NAME);
    for (let i = 0; i < urls.length && !quotaExceeded; i += DIRECT_CACHE_CONCURRENCY) {
      const batch = urls.slice(i, i + DIRECT_CACHE_CONCURRENCY);
      await Promise.all(
        batch.map(async (url) => {
          if (quotaExceeded) return;
          try {
            const existing = await cache.match(url);
            if (existing) {
              cachedCount += 1;
              return;
            }
            const response = await fetch(url);
            if (response?.ok) {
              await cache.put(url, response.clone());
              cachedCount += 1;
            }
          } catch (err) {
            if (err instanceof DOMException && err.name === 'QuotaExceededError') {
              quotaExceeded = true;
            }
          }
        })
      );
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

async function filterUncachedUrls(urls: string[]): Promise<{
  missing: string[];
  alreadyCachedCount: number;
}> {
  if (typeof caches === 'undefined' || urls.length === 0) {
    return { missing: urls, alreadyCachedCount: 0 };
  }
  try {
    const cache = await caches.open(SAVED_TRAIL_CACHE_NAME);
    const missing: string[] = [];
    let alreadyCachedCount = 0;
    for (const url of urls) {
      const hit = await cache.match(url);
      if (hit) {
        alreadyCachedCount += 1;
      } else {
        missing.push(url);
      }
    }
    return { missing, alreadyCachedCount };
  } catch {
    return { missing: urls, alreadyCachedCount: 0 };
  }
}

async function precacheTierUrls(
  cacheKey: string,
  urls: string[],
  includeCodeChunks = false
): Promise<SaveTrailOfflineResult> {
  if (urls.length === 0) {
    return { ok: true, cachedCount: 0, totalCount: 0, viaServiceWorker: false };
  }
  const { missing, alreadyCachedCount } = await filterUncachedUrls(urls);
  if (missing.length === 0) {
    return {
      ok: true,
      cachedCount: alreadyCachedCount,
      totalCount: urls.length,
      viaServiceWorker: false,
    };
  }

  let cachedInThisPass = 0;
  let allBatchesOk = true;
  let usedServiceWorker = false;
  let fallbackStartIndex = -1;

  for (let start = 0; start < missing.length; start += SW_PRECACHE_BATCH_SIZE) {
    const batchIndex = Math.floor(start / SW_PRECACHE_BATCH_SIZE);
    const batch = missing.slice(start, start + SW_PRECACHE_BATCH_SIZE);
    const batchKey =
      missing.length > SW_PRECACHE_BATCH_SIZE ? `${cacheKey}:b${batchIndex}` : cacheKey;
    const swBatchResult = await precacheViaServiceWorker(
      batchKey,
      batch,
      includeCodeChunks && batchIndex === 0
    );
    if (!swBatchResult) {
      fallbackStartIndex = start;
      break;
    }
    usedServiceWorker = true;
    cachedInThisPass += swBatchResult.cachedCount;
    if (!swBatchResult.ok) {
      allBatchesOk = false;
    }
  }

  if (fallbackStartIndex >= 0) {
    const remaining = missing.slice(fallbackStartIndex);
    const directResult = await precacheDirectlyInCacheApi(remaining);
    cachedInThisPass += directResult.cachedCount;
    allBatchesOk = allBatchesOk && directResult.ok;
    return {
      ok: allBatchesOk,
      cachedCount: alreadyCachedCount + cachedInThisPass,
      totalCount: urls.length,
      viaServiceWorker: usedServiceWorker,
    };
  }

  return {
    ok: allBatchesOk,
    cachedCount: alreadyCachedCount + cachedInThisPass,
    totalCount: urls.length,
    viaServiceWorker: usedServiceWorker,
  };
}

/**
 * Saves any walking trail or guided tour for offline use in three tiers:
 * Tier 1 (required): scoped local map plates for the walkthrough's base/historic layers,
 *   per-story JSON manifests, stop hero images, and tour stop photos.
 * Tier 2 (gallery, best-effort): mobile-sized story `galleryImageFiles` with bounded concurrency.
 * Tier 3 (audio, best-effort): active-voice neural MP3 narration tracks only.
 */
export async function saveTrailForOffline(
  walkthroughId: OfflineWalkthroughId
): Promise<SaveTrailOfflineResult> {
  const { requiredUrls, galleryUrls, audioUrls } =
    await collectTieredTrailOfflineAssetUrls(walkthroughId);
  const totalCount = requiredUrls.length + galleryUrls.length + audioUrls.length;
  if (requiredUrls.length === 0) {
    return { ok: false, cachedCount: 0, totalCount: 0, viaServiceWorker: false };
  }

  const tier1Result = await precacheTierUrls(walkthroughId, requiredUrls, true);

  if (!tier1Result.ok) {
    return {
      ok: false,
      cachedCount: tier1Result.cachedCount,
      totalCount,
      viaServiceWorker: tier1Result.viaServiceWorker,
    };
  }

  const tier2Result =
    galleryUrls.length > 0
      ? await precacheTierUrls(`${walkthroughId}:gallery`, galleryUrls, false)
      : {
          ok: true,
          cachedCount: 0,
          totalCount: 0,
          viaServiceWorker: tier1Result.viaServiceWorker,
        };

  const audioResult =
    audioUrls.length > 0
      ? await precacheTierUrls(`${walkthroughId}:audio`, audioUrls, false)
      : {
          ok: true,
          cachedCount: 0,
          totalCount: 0,
          viaServiceWorker: tier1Result.viaServiceWorker,
        };

  const galleryComplete = galleryUrls.length === 0 || tier2Result.ok;
  const audioComplete = audioUrls.length === 0 || audioResult.ok;
  const missingTiers: ('gallery' | 'audio')[] = [];
  if (!galleryComplete) missingTiers.push('gallery');
  if (!audioComplete) missingTiers.push('audio');
  const partial = missingTiers.length > 0;

  // Record each best-effort tier only when it fully succeeded; keep Tier 1 intact on quota errors
  const storedUrls = [
    ...requiredUrls,
    ...(tier2Result.ok ? galleryUrls : []),
    ...(audioResult.ok ? audioUrls : []),
  ];
  const stored = readStoredOfflineTrails();
  stored[walkthroughId] = {
    savedAt: new Date().toISOString(),
    urls: storedUrls,
    tiers: {
      required: true,
      gallery: galleryComplete,
      audio: audioComplete,
    },
  };
  writeStoredOfflineTrails(stored);

  return {
    ok: true,
    cachedCount: tier1Result.cachedCount + tier2Result.cachedCount + audioResult.cachedCount,
    totalCount,
    viaServiceWorker:
      tier1Result.viaServiceWorker && tier2Result.viaServiceWorker && audioResult.viaServiceWorker,
    partial,
    ...(partial ? { missingTiers } : {}),
  };
}

async function verifyTrailCodeChunksViaServiceWorker(): Promise<boolean | null> {
  const worker = await getActiveServiceWorker();
  if (!worker) {
    return null;
  }

  return new Promise<boolean | null>((resolve) => {
    const timeoutId = window.setTimeout(() => resolve(null), 3000);
    if (typeof MessageChannel !== 'undefined') {
      const channel = new MessageChannel();
      channel.port1.onmessage = (event) => {
        const data = event.data;
        if (data?.type === 'VERIFY_TRAIL_CODE_CHUNKS_RESULT') {
          window.clearTimeout(timeoutId);
          resolve(Boolean(data.ok));
        }
      };
      worker.postMessage({ type: 'VERIFY_TRAIL_CODE_CHUNKS' }, [channel.port2]);
      return;
    }

    const onMessage = (event: MessageEvent) => {
      const data = event.data;
      if (data?.type === 'VERIFY_TRAIL_CODE_CHUNKS_RESULT') {
        window.clearTimeout(timeoutId);
        navigator.serviceWorker.removeEventListener('message', onMessage);
        resolve(Boolean(data.ok));
      }
    };
    navigator.serviceWorker.addEventListener('message', onMessage);
    worker.postMessage({ type: 'VERIFY_TRAIL_CODE_CHUNKS' });
  });
}

async function clearSavedTrailCache(): Promise<void> {
  const worker = await getActiveServiceWorker();
  if (worker) {
    const clearedViaSw = await new Promise<boolean>((resolve) => {
      const timeoutId = window.setTimeout(() => resolve(false), 3000);
      if (typeof MessageChannel !== 'undefined') {
        const channel = new MessageChannel();
        channel.port1.onmessage = (event) => {
          const data = event.data;
          if (data?.type === 'CLEAR_SAVED_TRAIL_CACHE_RESULT') {
            window.clearTimeout(timeoutId);
            resolve(Boolean(data.ok));
          }
        };
        worker.postMessage({ type: 'CLEAR_SAVED_TRAIL_CACHE' }, [channel.port2]);
        return;
      }
      const onMessage = (event: MessageEvent) => {
        const data = event.data;
        if (data?.type === 'CLEAR_SAVED_TRAIL_CACHE_RESULT') {
          window.clearTimeout(timeoutId);
          navigator.serviceWorker.removeEventListener('message', onMessage);
          resolve(Boolean(data.ok));
        }
      };
      navigator.serviceWorker.addEventListener('message', onMessage);
      worker.postMessage({ type: 'CLEAR_SAVED_TRAIL_CACHE' });
    });
    if (clearedViaSw) return;
  }

  if (typeof caches !== 'undefined' && typeof caches.delete === 'function') {
    try {
      await caches.delete(SAVED_TRAIL_CACHE_NAME);
    } catch {
      // Ignore Cache API cleanup errors in restricted browser modes
    }
  }
}

async function areAllUrlsCached(cache: Cache, urls: readonly string[]): Promise<boolean> {
  for (const url of urls) {
    const hit = await cache.match(url);
    if (!hit) {
      return false;
    }
  }
  return true;
}

/**
 * Verifies stored offline walkthrough records against the live asset manifest,
 * the Cache API (`SAVED_TRAIL_CACHE_NAME`), and active service worker code chunks.
 *
 * - `'current'`: every live required, gallery, and audio asset is present in cache.
 * - `'update-available'`: previously saved required assets remain usable offline,
 *   but newer manifest assets (such as newly added audio tracks or plates) or
 *   previously skipped optional tiers are not yet cached.
 * - Pruned: required cached assets are missing from the cache.
 */
async function computeVerifiedOfflineTrailsReport(): Promise<VerifiedOfflineTrailsReport> {
  const stored = readStoredOfflineTrails();
  const entries = Object.entries(stored) as [OfflineWalkthroughId, StoredOfflineTrailRecord][];
  if (entries.length === 0) return { savedIds: [], states: {} };

  if (typeof caches === 'undefined') {
    return { savedIds: [], states: {} };
  }

  try {
    const codeChunksOk = await verifyTrailCodeChunksViaServiceWorker();
    if (codeChunksOk === false) {
      const invalidatedIds = entries.map(([id]) => id);
      writeStoredOfflineTrails({});
      await clearSavedTrailCache();
      return { savedIds: [], states: {}, invalidatedIds };
    }

    const cache = await caches.open(SAVED_TRAIL_CACHE_NAME);
    const savedIds: OfflineWalkthroughId[] = [];
    const states: Partial<Record<OfflineWalkthroughId, OfflineTrailState>> = {};
    const prunedRecords: StoredOfflineTrailMap = {};
    let changed = false;

    for (const [id, record] of entries) {
      if (!record?.urls || record.urls.length === 0) {
        changed = true;
        continue;
      }

      const storedUrlsPresent = await areAllUrlsCached(cache, record.urls);
      if (!storedUrlsPresent) {
        changed = true;
        continue;
      }

      const liveAssets = await collectTieredTrailOfflineAssetUrls(id);
      const liveAllUrls = [
        ...liveAssets.requiredUrls,
        ...liveAssets.galleryUrls,
        ...liveAssets.audioUrls,
      ];
      const allLivePresent =
        liveAllUrls.length > 0 ? await areAllUrlsCached(cache, liveAllUrls) : storedUrlsPresent;
      const recordedIncomplete =
        record.tiers !== undefined && (!record.tiers.gallery || !record.tiers.audio);

      const state: OfflineTrailState =
        allLivePresent && !recordedIncomplete ? 'current' : 'update-available';

      savedIds.push(id);
      states[id] = state;
      prunedRecords[id] = record;
    }

    if (changed) {
      writeStoredOfflineTrails(prunedRecords);
    }
    return { savedIds, states };
  } catch {
    return { savedIds: [], states: {} };
  }
}

/**
 * Verifies stored offline walkthrough records against the Cache API, active service worker,
 * and current live manifest, returning all walkthrough IDs that remain usable offline
 * (both current and update-available). Optionally delivers the detailed per-trail state report.
 * Prunes broken records from localStorage and returns [] if Cache API is unavailable or throws.
 */
export async function verifyStoredOfflineTrails(
  onDetailedReport?: (report: VerifiedOfflineTrailsReport) => void
): Promise<OfflineWalkthroughId[]> {
  const report = await computeVerifiedOfflineTrailsReport();
  onDetailedReport?.(report);
  return report.savedIds;
}
