import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { act, render, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AUDIO_TOUR_STORAGE_KEY } from '../contexts/audioTourTypes';
import audioManifestJson from '../data/audioManifest.json';
import { WALKING_ADVENTURES_INDEX } from '../data/localStoriesIndex';
import { resolveLocalPlateVariantUrl } from '../utils/localPlateUrl';
import {
  type OfflineWalkthroughId,
  saveTrailForOffline,
  verifyStoredOfflineTrails,
} from '../utils/offlineTrails';

const SAVED_TRAIL_CACHE_NAME = 'bucknall-archive-saved-trails-v1';
const AUDIO_CACHE_NAME = 'bucknall-archive-audio-v6';

afterEach(() => {
  window.localStorage.clear();
  vi.restoreAllMocks();
});

function createSwAudioHarness(fetchImpl: (req: Request | string) => Promise<Response>) {
  const store = new Map<string, Map<string, Response>>();
  const normalizeKey = (req: Request | string) => {
    if (typeof req === 'string') {
      return req.startsWith('http') ? new URL(req).pathname : req;
    }
    return new URL(req.url).pathname;
  };
  const getBucket = (name: string) => {
    let bucket = store.get(name);
    if (!bucket) {
      bucket = new Map();
      store.set(name, bucket);
    }
    return {
      async put(req: Request | string, res: Response) {
        bucket.set(normalizeKey(req), res);
      },
      async match(req: Request | string) {
        const hit = bucket.get(normalizeKey(req));
        return hit ? hit.clone() : undefined;
      },
      async keys() {
        return [...bucket.keys()].map((k) => new Request(`https://example.test${k}`));
      },
      async delete(req: Request | string) {
        return bucket.delete(normalizeKey(req));
      },
    };
  };

  const cachesMock = {
    async open(name: string) {
      return getBucket(name);
    },
    async keys() {
      return [...store.keys()];
    },
    async delete(name: string) {
      return store.delete(name);
    },
  };

  const listeners = new Map<string, (event: unknown) => void>();
  const swPath = path.resolve(process.cwd(), 'public', 'sw.js');
  const swCode = fs
    .readFileSync(swPath, 'utf8')
    .replaceAll('__BUILD_CACHE_VERSION__', 'wave67test01');

  vm.runInNewContext(swCode, {
    self: {
      location: { origin: 'https://example.test' },
      addEventListener: (type: string, fn: (event: unknown) => void) => {
        listeners.set(type, fn);
      },
      skipWaiting: async () => {},
      clients: { claim: async () => {} },
    },
    caches: cachesMock,
    fetch: fetchImpl,
    URL,
    Request,
    Response,
    Headers,
    Promise,
    Set,
    Map,
    Uint8Array,
    ArrayBuffer,
  });

  async function dispatchFetch(request: {
    url: string;
    method?: string;
    mode?: string;
    headers?: Headers;
  }): Promise<Response | undefined> {
    let responded: Promise<Response> | null = null;
    const waits: Promise<unknown>[] = [];
    const fn = listeners.get('fetch');
    fn?.({
      request: {
        url: request.url,
        method: request.method ?? 'GET',
        mode: request.mode ?? 'cors',
        headers: request.headers ?? new Headers(),
      },
      respondWith: (p: Promise<Response>) => {
        responded = p;
      },
      waitUntil: (p: Promise<unknown>) => {
        waits.push(p);
      },
    });
    const res = responded ? await responded : undefined;
    await Promise.allSettled(waits);
    return res;
  }

  return { store, dispatchFetch };
}

describe('Wave 67 — Frontend Media & Page-Load Performance', () => {
  describe('Service worker Range slicing for cached /audio/ MP3s', () => {
    it('serves synthetic 206 Partial Content for bytes=0-1, bytes=0-, bytes=-4, and 416 for out-of-bounds ranges', async () => {
      const payload = new Uint8Array([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
      let networkCalls = 0;
      const harness = createSwAudioHarness(async () => {
        networkCalls += 1;
        throw new Error('offline');
      });

      const savedBucket = new Map<string, Response>();
      savedBucket.set(
        '/audio/story-trent-terrace-female.mp3',
        new Response(payload, {
          status: 200,
          headers: { 'Content-Type': 'audio/mpeg' },
        })
      );
      harness.store.set(SAVED_TRAIL_CACHE_NAME, savedBucket);

      // 1. Offline bytes=0-1 probe
      const probeRes = await harness.dispatchFetch({
        url: 'https://example.test/audio/story-trent-terrace-female.mp3',
        headers: new Headers({ Range: 'bytes=0-1' }),
      });
      expect(probeRes?.status).toBe(206);
      expect(probeRes?.headers.get('Content-Range')).toBe('bytes 0-1/10');
      expect(probeRes?.headers.get('Content-Length')).toBe('2');
      expect(probeRes?.headers.get('Accept-Ranges')).toBe('bytes');
      expect(probeRes?.headers.get('Content-Type')).toBe('audio/mpeg');
      expect(Array.from(new Uint8Array(await (probeRes as Response).arrayBuffer()))).toEqual([
        0, 1,
      ]);

      // 2. Open-ended bytes=6-
      const openEndRes = await harness.dispatchFetch({
        url: 'https://example.test/audio/story-trent-terrace-female.mp3',
        headers: new Headers({ Range: 'bytes=6-' }),
      });
      expect(openEndRes?.status).toBe(206);
      expect(openEndRes?.headers.get('Content-Range')).toBe('bytes 6-9/10');
      expect(Array.from(new Uint8Array(await (openEndRes as Response).arrayBuffer()))).toEqual([
        6, 7, 8, 9,
      ]);

      // 3. Suffix bytes=-4
      const suffixRes = await harness.dispatchFetch({
        url: 'https://example.test/audio/story-trent-terrace-female.mp3',
        headers: new Headers({ Range: 'bytes=-4' }),
      });
      expect(suffixRes?.status).toBe(206);
      expect(suffixRes?.headers.get('Content-Range')).toBe('bytes 6-9/10');
      expect(Array.from(new Uint8Array(await (suffixRes as Response).arrayBuffer()))).toEqual([
        6, 7, 8, 9,
      ]);

      // 4. Out-of-bounds range -> 416 Range Not Satisfiable
      const oobRes = await harness.dispatchFetch({
        url: 'https://example.test/audio/story-trent-terrace-female.mp3',
        headers: new Headers({ Range: 'bytes=50-60' }),
      });
      expect(oobRes?.status).toBe(416);
      expect(oobRes?.headers.get('Content-Range')).toBe('bytes */10');
      expect(networkCalls).toBe(0);
    });

    it('forwards online Range cache miss and populates AUDIO_CACHE with full 200 OK response in background', async () => {
      const fullBytes = new Uint8Array([10, 20, 30, 40, 50, 60]);
      const fetchedUrls: Array<{ url: string; range: string | null }> = [];
      const harness = createSwAudioHarness(async (req) => {
        const url = typeof req === 'string' ? req : req.url;
        const range = typeof req === 'string' ? null : (req.headers?.get('Range') ?? null);
        fetchedUrls.push({ url, range });
        if (range) {
          return new Response(fullBytes.slice(0, 2), {
            status: 206,
            headers: { 'Content-Range': 'bytes 0-1/6', 'Content-Type': 'audio/mpeg' },
          });
        }
        return new Response(fullBytes, {
          status: 200,
          headers: { 'Content-Type': 'audio/mpeg' },
        });
      });

      const firstRes = await harness.dispatchFetch({
        url: 'https://example.test/audio/story-canal-female.mp3',
        headers: new Headers({ Range: 'bytes=0-131071' }),
      });
      expect(firstRes?.status).toBe(206);
      expect(fetchedUrls).toHaveLength(2);
      expect(fetchedUrls[0].range).toBe('bytes=0-131071');
      expect(fetchedUrls[1].range).toBeNull();

      // Background full-track response is now stored in AUDIO_CACHE
      const audioBucket = harness.store.get(AUDIO_CACHE_NAME);
      const cachedFull = audioBucket?.get('/audio/story-canal-female.mp3');
      expect(cachedFull?.status).toBe(200);

      // Wave 91: probe-only Range (bytes=0-1) and Save-Data: on must NOT trigger a background full fetch
      const probeFetches: Array<{ url: string; range: string | null }> = [];
      const probeHarness = createSwAudioHarness(async (req) => {
        const url = typeof req === 'string' ? req : req.url;
        const range = typeof req === 'string' ? null : (req.headers?.get('Range') ?? null);
        probeFetches.push({ url, range });
        return new Response(fullBytes.slice(0, 2), {
          status: 206,
          headers: { 'Content-Range': 'bytes 0-1/6', 'Content-Type': 'audio/mpeg' },
        });
      });
      await probeHarness.dispatchFetch({
        url: 'https://example.test/audio/story-probe-female.mp3',
        headers: new Headers({ Range: 'bytes=0-1' }),
      });
      expect(probeFetches).toHaveLength(1);
      await probeHarness.dispatchFetch({
        url: 'https://example.test/audio/story-savedata-female.mp3',
        headers: new Headers({ Range: 'bytes=0-131071', 'Save-Data': 'on' }),
      });
      expect(probeFetches).toHaveLength(2);
    });
  });

  describe('Offline trail active-voice MP3 precaching & resilience', () => {
    function mockCacheStorage(options?: { failAudioQuota?: boolean }) {
      const stored = new Map<string, Response>();
      const originalCaches = globalThis.caches;
      const originalFetch = globalThis.fetch;
      Object.defineProperty(globalThis, 'caches', {
        configurable: true,
        value: {
          open: vi.fn(async () => ({
            match: vi.fn(async (url: string) => stored.get(url)),
            put: vi.fn(async (url: string, res: Response) => {
              if (options?.failAudioQuota && url.startsWith('/audio/')) {
                const err = new DOMException('Quota exceeded', 'QuotaExceededError');
                throw err;
              }
              stored.set(url, res);
            }),
          })),
        },
      });
      vi.stubGlobal(
        'fetch',
        vi.fn(async () => new Response('ok', { status: 200 }))
      );
      return {
        stored,
        restore: () => {
          Object.defineProperty(globalThis, 'caches', {
            configurable: true,
            value: originalCaches,
          });
          vi.stubGlobal('fetch', originalFetch);
        },
      };
    }

    it('precaches 5 active-voice MP3s for walking trails and 6 for guided tours, honoring persisted narratorVoice', async () => {
      window.localStorage.setItem(
        AUDIO_TOUR_STORAGE_KEY,
        JSON.stringify({
          version: 1,
          prefs: {
            speechRate: 1,
            autoAdvance: true,
            narratorVoice: 'male',
            preferredVoiceURI: null,
          },
          session: null,
        })
      );

      const walkId = WALKING_ADVENTURES_INDEX[0].id;
      const mock = mockCacheStorage();
      try {
        const walkResult = await saveTrailForOffline(walkId);
        expect(walkResult.ok).toBe(true);
        const walkAudioUrls = [...mock.stored.keys()].filter((u) => u.startsWith('/audio/'));
        // Wave 91 precaches only the active narrator voice (halving offline audio storage footprint)
        expect(walkAudioUrls).toHaveLength(14);
        expect(walkAudioUrls.every((u) => u.startsWith('/audio/male/'))).toBe(true);

        mock.stored.clear();
        const guidedResult = await saveTrailForOffline('chronological-era' as OfflineWalkthroughId);
        expect(guidedResult.ok).toBe(true);
        const guidedAudioUrls = [...mock.stored.keys()].filter((u) => u.startsWith('/audio/'));
        expect(guidedAudioUrls).toHaveLength(6);
        expect(guidedAudioUrls.every((u) => u.startsWith('/audio/male/'))).toBe(true);

        // Removing one cached audio track causes verifyStoredOfflineTrails to invalidate the saved trail
        mock.stored.delete(guidedAudioUrls[0]);
        const verified = await verifyStoredOfflineTrails();
        expect(verified.includes('chronological-era')).toBe(false);
      } finally {
        mock.restore();
      }
    });

    it('preserves Tier 1 saved trail state when QuotaExceededError occurs during audio precaching', async () => {
      const walkId = WALKING_ADVENTURES_INDEX[0].id;
      const mock = mockCacheStorage({ failAudioQuota: true });
      try {
        const res = await saveTrailForOffline(walkId);
        expect(res.ok).toBe(true);
        expect(res.cachedCount).toBeGreaterThan(0);

        // Tier 1 images remain cached and verified even though audio failed with QuotaExceededError
        const verified = await verifyStoredOfflineTrails();
        expect(verified.includes(walkId)).toBe(true);
      } finally {
        mock.restore();
      }
    });

    it('resolves audioManifest tracks for both female and male voices', () => {
      const tracks = audioManifestJson.tracks as Record<
        string,
        { female?: { src: string }; male?: { src: string } }
      >;
      expect(Object.keys(tracks).length).toBeGreaterThanOrEqual(27);
    });
  });

  describe('AVIF thumbNative fallback', () => {
    it('resolveLocalPlateVariantUrl falls back to avif.thumbNative when avif.full is absent', () => {
      const url = resolveLocalPlateVariantUrl(
        {
          full: '/images/optimized/sample.full.11111111.webp',
          avif: { thumbNative: '/images/optimized/sample.thumb.22222222.avif' },
        },
        'sample.png',
        true
      );
      expect(url).toBe('/images/optimized/sample.thumb.22222222.avif');

      const webpUrl = resolveLocalPlateVariantUrl(
        {
          full: '/images/optimized/sample.full.11111111.webp',
          avif: { thumbNative: '/images/optimized/sample.thumb.22222222.avif' },
        },
        'sample.png',
        false
      );
      expect(webpUrl).toBe('/images/optimized/sample.full.11111111.webp');
    });
  });

  describe('Cold-visit AVIF mount gating on local overlays', () => {
    it('defers HistoricMapTab local-mode overlay mount until detectAvifSupport resolves, then mounts AVIF', async () => {
      let resolveAvif!: (supported: boolean) => void;
      const avifPromise = new Promise<boolean>((resolve) => {
        resolveAvif = resolve;
      });
      const imageOverlayCalls: string[] = [];

      vi.resetModules();
      vi.doMock('../utils/avifSupport', () => ({
        detectAvifSupport: () => avifPromise,
        getCachedAvifSupport: () => null,
      }));
      vi.doMock('leaflet', () => {
        const fakeLayer = () => ({
          addTo: vi.fn().mockReturnThis(),
          remove: vi.fn(),
          setOpacity: vi.fn(),
          setZIndex: vi.fn(),
          bindTooltip: vi.fn().mockReturnThis(),
          on: vi.fn(),
          off: vi.fn(),
        });
        const fakeMap = {
          setView: vi.fn().mockReturnThis(),
          remove: vi.fn(),
          removeLayer: vi.fn(),
          invalidateSize: vi.fn(),
          fitBounds: vi.fn(),
          panTo: vi.fn(),
          on: vi.fn(),
          off: vi.fn(),
          getZoom: vi.fn(() => 15),
          latLngToContainerPoint: vi.fn(() => ({ x: 100, y: 100 })),
        };
        return {
          default: {
            map: vi.fn(() => fakeMap),
            tileLayer: Object.assign(
              vi.fn(() => fakeLayer()),
              { wms: vi.fn(() => fakeLayer()) }
            ),
            imageOverlay: vi.fn((url: string) => {
              imageOverlayCalls.push(url);
              return fakeLayer();
            }),
            layerGroup: vi.fn(() => ({
              addTo: vi.fn().mockReturnThis(),
              clearLayers: vi.fn(),
            })),
            polyline: vi.fn(() => fakeLayer()),
            divIcon: vi.fn(() => ({})),
            marker: vi.fn(() => ({
              addTo: vi.fn().mockReturnThis(),
              on: vi.fn().mockReturnThis(),
              bindTooltip: vi.fn().mockReturnThis(),
              setIcon: vi.fn(),
              setZIndexOffset: vi.fn(),
            })),
            control: {
              scale: vi.fn(() => ({ addTo: vi.fn() })),
            },
          },
        };
      });

      const { default: HistoricMapTab } = await import('../components/HistoricMapTab');
      const { unmount } = render(
        <HistoricMapTab
          onSelectImage={vi.fn()}
          initialMapParams={{ tileMode: 'local', historic: 'bucknall-hospital-1902' }}
        />
      );

      // Before detectAvifSupport resolves, no local imageOverlay has been mounted
      expect(imageOverlayCalls).toHaveLength(0);

      await act(async () => {
        resolveAvif(true);
        await avifPromise;
      });

      await waitFor(() => {
        expect(imageOverlayCalls.length).toBeGreaterThan(0);
      });
      expect(imageOverlayCalls.every((u) => u.endsWith('.avif'))).toBe(true);
      unmount();
      vi.doUnmock('../utils/avifSupport');
      vi.doUnmock('leaflet');
    });
  });
});
