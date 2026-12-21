import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import L from 'leaflet';
import { afterEach, describe, expect, it, vi } from 'vitest';
import * as avifSupportModule from '../utils/avifSupport';
import { mountManagedMapLayer } from '../utils/leafletLayerHelper';
import { saveTrailForOffline } from '../utils/offlineTrails';

const REPO_ROOT = process.cwd();

afterEach(() => {
  window.localStorage.clear();
  vi.restoreAllMocks();
});

describe('Frontend Speed & Core Web Vitals 7-Item Bundle', () => {
  describe('Item 2: Lazy AVIF resolution on map tileerror & floating tile-error overlay', () => {
    function spyOnLeaflet() {
      const tileHandlers = new Map<string, Array<() => void>>();
      const overlayUrls: string[] = [];
      const addedLayers: unknown[] = [];
      const removedLayers: unknown[] = [];

      const tileLayerObj = {
        on(event: string, cb: () => void) {
          const list = tileHandlers.get(event) ?? [];
          list.push(cb);
          tileHandlers.set(event, list);
          return this;
        },
        off: vi.fn(),
        setOpacity: vi.fn(),
        addTo() {
          addedLayers.push(this);
          return this;
        },
      };

      vi.spyOn(L, 'tileLayer').mockReturnValue(tileLayerObj as unknown as L.TileLayer);
      vi.spyOn(L, 'imageOverlay').mockImplementation((url: string) => {
        overlayUrls.push(url);
        return {
          setOpacity: vi.fn(),
          addTo() {
            addedLayers.push(this);
            return this;
          },
        } as unknown as L.ImageOverlay;
      });
      vi.spyOn(L, 'layerGroup').mockImplementation((layers?: L.Layer[]) => {
        return {
          eachLayer: (fn: (layer: L.Layer) => void) => {
            for (const layer of layers ?? []) fn(layer);
          },
          addTo() {
            addedLayers.push(this);
            return this;
          },
        } as unknown as L.LayerGroup;
      });

      const map = {
        hasLayer: (layer: unknown) => addedLayers.includes(layer) && !removedLayers.includes(layer),
        removeLayer: (layer: unknown) => {
          removedLayers.push(layer);
        },
      } as unknown as L.Map;

      const triggerTileErrors = (count: number) => {
        for (let i = 0; i < count; i += 1) {
          for (const cb of tileHandlers.get('tileerror') ?? []) {
            cb();
          }
        }
      };

      return { map, overlayUrls, triggerTileErrors };
    }

    it('resolves detectAvifSupport() lazily when preferAvif getter returns null and mounts AVIF plate', async () => {
      let resolveAvif: (value: boolean) => void = () => {};
      const avifPromise = new Promise<boolean>((resolve) => {
        resolveAvif = resolve;
      });
      vi.spyOn(avifSupportModule, 'getCachedAvifSupport').mockReturnValue(null);
      const detectSpy = vi
        .spyOn(avifSupportModule, 'detectAvifSupport')
        .mockReturnValue(avifPromise);

      const { map, overlayUrls, triggerTileErrors } = spyOnLeaflet();
      const onFallbackToLocal = vi.fn();

      const handle = mountManagedMapLayer('osm', {
        map,
        forceLocal: false,
        preferAvif: () => null,
        onFallbackToLocal,
      });

      expect(handle).not.toBeNull();
      expect(detectSpy).not.toHaveBeenCalled();

      // Trigger tile error to cross fallback threshold
      triggerTileErrors(1);
      expect(detectSpy).toHaveBeenCalledTimes(1);
      expect(overlayUrls).toHaveLength(0);

      resolveAvif(true);
      await vi.waitFor(() => {
        expect(onFallbackToLocal).toHaveBeenCalledTimes(1);
      });

      expect(overlayUrls.length).toBeGreaterThan(0);
      expect(overlayUrls.every((url) => url.endsWith('.avif'))).toBe(true);
      handle?.remove();
    });

    it('aborts cleanly if handle.remove() runs while detectAvifSupport() is still in flight', async () => {
      let resolveAvif: (value: boolean) => void = () => {};
      const avifPromise = new Promise<boolean>((resolve) => {
        resolveAvif = resolve;
      });
      vi.spyOn(avifSupportModule, 'getCachedAvifSupport').mockReturnValue(null);
      vi.spyOn(avifSupportModule, 'detectAvifSupport').mockReturnValue(avifPromise);

      const { map, overlayUrls, triggerTileErrors } = spyOnLeaflet();
      const onFallbackToLocal = vi.fn();

      const handle = mountManagedMapLayer('osm', {
        map,
        forceLocal: false,
        preferAvif: () => null,
        onFallbackToLocal,
      });

      expect(handle).not.toBeNull();
      triggerTileErrors(1);
      // Unmount before detectAvifSupport resolves
      handle?.remove();
      resolveAvif(true);

      await Promise.resolve();
      await Promise.resolve();

      expect(overlayUrls).toHaveLength(0);
      expect(onFallbackToLocal).not.toHaveBeenCalled();
    });

    it('renders tile-error notice as a floating overlay inside HistoricMapCanvas instead of inline in HistoricMapBanners', () => {
      const banners = fs.readFileSync(
        path.join(REPO_ROOT, 'src/components/map/HistoricMapBanners.tsx'),
        'utf8'
      );
      const canvas = fs.readFileSync(
        path.join(REPO_ROOT, 'src/components/map/HistoricMapCanvas.tsx'),
        'utf8'
      );
      expect(banners).not.toContain('tileErrorLabels');
      expect(canvas).toContain('data-testid="map-tile-error-overlay"');
      expect(canvas).toContain('pointer-events-none');
      expect(canvas).toContain('pointer-events-auto');
    });
  });

  describe('Item 7: w480 Tier-2 gallery cache, chunked SW batches & includeCodeChunks guard', () => {
    it('chunks large PRECACHE_TRAIL lists into <=20-URL batches with includeCodeChunks only on Tier 1 batch 0 and prefers w480 for Tier 2 gallery', async () => {
      vi.spyOn(avifSupportModule, 'detectAvifSupport').mockResolvedValue(true);

      const postedMessages: Array<{
        type: string;
        trailId: string;
        urls: string[];
        includeCodeChunks?: boolean;
      }> = [];

      const fakeWorker = {
        postMessage: vi.fn(
          (
            msg: { type: string; trailId: string; urls: string[]; includeCodeChunks?: boolean },
            transfer?: Transferable[]
          ) => {
            postedMessages.push(msg);
            const port = transfer?.[0] as MessagePort | undefined;
            setTimeout(() => {
              port?.postMessage({
                type: 'PRECACHE_TRAIL_RESULT',
                trailId: msg.trailId,
                ok: true,
                cachedCount: msg.urls.length,
                totalCount: msg.urls.length,
              });
            }, 0);
          }
        ),
      };

      Object.defineProperty(navigator, 'serviceWorker', {
        configurable: true,
        value: {
          controller: fakeWorker,
          ready: Promise.resolve({ active: fakeWorker }),
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
        },
      });

      const emptyCache = {
        match: vi.fn(async () => undefined),
        put: vi.fn(async () => undefined),
      };
      vi.stubGlobal('caches', {
        open: vi.fn(async () => emptyCache),
      });

      const result = await saveTrailForOffline('trains-canal');
      expect(result.ok).toBe(true);
      expect(postedMessages.length).toBeGreaterThan(1);

      // Every SW batch must be bounded to <= 20 URLs
      for (const msg of postedMessages) {
        expect(msg.type).toBe('PRECACHE_TRAIL');
        expect(msg.urls.length).toBeLessThanOrEqual(20);
      }

      // Only the very first Tier 1 batch should request code chunk warming
      expect(postedMessages[0].includeCodeChunks).toBe(true);
      for (const msg of postedMessages.slice(1)) {
        expect(msg.includeCodeChunks).toBe(false);
      }

      // Tier 2 gallery batches should prefer w480 AVIF derivatives where available
      const galleryUrls = postedMessages
        .filter((m) => m.trailId.includes(':gallery'))
        .flatMap((m) => m.urls);
      expect(galleryUrls.length).toBeGreaterThan(0);
      const w480Count = galleryUrls.filter((u) => /\.480w\.|-480w\./.test(u)).length;
      expect(w480Count).toBeGreaterThan(0);
    });

    it('honors includeCodeChunks: false in public/sw.js PRECACHE_TRAIL handler', async () => {
      const swSource = fs.readFileSync(path.join(REPO_ROOT, 'public/sw.js'), 'utf8');
      const patchedSource = swSource.replace(
        '/* __PRECACHE_TRAIL_CHUNKS__ */ []',
        "['/assets/test-trail-chunk.js']"
      );

      const listeners = new Map<string, (event: unknown) => void>();
      const fetchedUrls: string[] = [];
      const cacheStore = new Map<string, Map<string, Response>>();

      const getBucket = (name: string) => {
        let b = cacheStore.get(name);
        if (!b) {
          b = new Map();
          cacheStore.set(name, b);
        }
        return b;
      };

      const sandbox = {
        self: {
          location: { origin: 'https://example.test' },
          addEventListener: (type: string, cb: (event: unknown) => void) => {
            listeners.set(type, cb);
          },
          skipWaiting: async () => {},
          clients: { claim: async () => {} },
        },
        caches: {
          open: async (name: string) => {
            const bucket = getBucket(name);
            return {
              match: async (req: string) => bucket.get(req),
              put: async (req: string, res: Response) => {
                bucket.set(req, res);
              },
              keys: async () => [...bucket.keys()],
            };
          },
          keys: async () => [...cacheStore.keys()],
          delete: async (name: string) => cacheStore.delete(name),
        },
        fetch: async (url: string) => {
          fetchedUrls.push(url);
          return new Response('ok', { status: 200 });
        },
        URL,
        Headers,
        Response,
        Request,
        Set,
        Map,
        Promise,
      };

      vm.runInNewContext(patchedSource, sandbox);
      const onMessage = listeners.get('message');
      expect(onMessage).toBeDefined();

      let reply: Record<string, unknown> | null = null;
      const pending: Promise<unknown>[] = [];
      onMessage?.({
        data: {
          type: 'PRECACHE_TRAIL',
          trailId: 'test:gallery:b1',
          urls: ['/images/optimized/test-480w.avif'],
          includeCodeChunks: false,
        },
        ports: [
          {
            postMessage: (msg: Record<string, unknown>) => {
              reply = msg;
            },
          },
        ],
        waitUntil: (p: Promise<unknown>) => pending.push(p),
      });
      await Promise.all(pending);

      expect(reply).toMatchObject({
        type: 'PRECACHE_TRAIL_RESULT',
        trailId: 'test:gallery:b1',
        ok: true,
        codeChunkTotalCount: 0,
      });
      expect(fetchedUrls).toEqual(['/images/optimized/test-480w.avif']);
    });
  });

  describe('Items 1, 3, 4, 5, 6: Static bundle & decoupling guards', () => {
    it('enforces all 5 static decoupling & CWV invariants', () => {
      const viteConfig = fs.readFileSync(path.join(REPO_ROOT, 'vite.config.ts'), 'utf8');
      const audioCtx = fs.readFileSync(
        path.join(REPO_ROOT, 'src/contexts/AudioTourContext.tsx'),
        'utf8'
      );
      const rightRail = fs.readFileSync(
        path.join(REPO_ROOT, 'src/components/map/HistoricMapRightRail.tsx'),
        'utf8'
      );
      const sourcesTab = fs.readFileSync(
        path.join(REPO_ROOT, 'src/components/SourcesTab.tsx'),
        'utf8'
      );
      const timelineTab = fs.readFileSync(
        path.join(REPO_ROOT, 'src/components/TimelineTab.tsx'),
        'utf8'
      );
      const exploreBelowFold = fs.readFileSync(
        path.join(REPO_ROOT, 'src/components/ExploreBelowFold.tsx'),
        'utf8'
      );
      const appTsx = fs.readFileSync(path.join(REPO_ROOT, 'src/App.tsx'), 'utf8');

      expect(viteConfig).not.toContain("'/src/utils/mediaFraming.ts'");
      expect(audioCtx).not.toMatch(/^import\s+.*audioNarrationScripts/m);
      expect(rightRail).not.toMatch(/^import\s+.*timelineData/m);
      expect(sourcesTab).not.toMatch(/^import\s+(?!type\b).*from\s+['"]\.\.\/data\/sources['"]/m);
      expect(timelineTab).not.toContain("import('../data/galleryData')");
      expect(exploreBelowFold).not.toMatch(/^import\s+.*audioManifest\.json/m);
      expect(appTsx).toContain('min-h-screen');
    });
  });
});
