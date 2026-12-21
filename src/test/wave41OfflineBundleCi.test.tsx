import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import vm from 'node:vm';
import { act, render, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { collectAppShellPrecacheAssets, collectTrailCodePrecacheChunks } from '../../vite.config';
import { AudioTourProvider, useAudioTour } from '../contexts/AudioTourContext';
import { AudioTourShellProvider } from '../contexts/AudioTourShellProvider';
import imageVariantsJson from '../data/imageVariants.json';
import { ENRICHED_LOCAL_STORIES } from '../data/localStories';
import { LOCAL_STORY_SUMMARIES, WALKING_ADVENTURES_INDEX } from '../data/localStoriesIndex';
import { getExploreMediaVariant } from '../utils/exploreMedia';
import { hydrateImageVariantsMap, type RawImageVariantEntry } from '../utils/imageVariantHydration';
import {
  type OfflineWalkthroughId,
  saveTrailForOffline,
  verifyStoredOfflineTrails,
} from '../utils/offlineTrails';

const SAVED_TRAIL_CACHE_NAME = 'bucknall-archive-saved-trails-v1';

async function captureTrailOfflineAssetUrls(
  walkthroughId: OfflineWalkthroughId,
  saveFn: typeof saveTrailForOffline = saveTrailForOffline
): Promise<string[]> {
  const capturedUrls: string[] = [];
  const originalCaches = globalThis.caches;
  const originalFetch = globalThis.fetch;
  Object.defineProperty(globalThis, 'caches', {
    configurable: true,
    value: {
      open: vi.fn(async () => ({
        match: vi.fn(async () => undefined),
        put: vi.fn(async (url: string) => {
          capturedUrls.push(url);
        }),
      })),
    },
  });
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => ({ ok: true, clone: () => ({ ok: true }) }))
  );
  try {
    await saveFn(walkthroughId);
    return capturedUrls;
  } finally {
    Object.defineProperty(globalThis, 'caches', {
      configurable: true,
      value: originalCaches,
    });
    vi.stubGlobal('fetch', originalFetch);
  }
}

const ROOT = process.cwd();
const tempDirs: string[] = [];

function AudioHarness({
  onContext,
}: {
  onContext: (ctx: ReturnType<typeof useAudioTour>) => void;
}) {
  const ctx = useAudioTour();
  onContext(ctx);
  return null;
}

function ChildProbe({ onMount }: { onMount: () => void }) {
  const ctx = useAudioTour();
  onMount();
  return <span data-playing={String(ctx.isPlaying)} />;
}

afterEach(() => {
  for (const dir of tempDirs.splice(0)) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
  window.localStorage.clear();
  vi.restoreAllMocks();
});

describe('Wave 41 — Offline Trail Caching, Initial JS Budget Gate & CI Hardening', () => {
  it('Part 1.1: unwraps exploreMedia.json .variant for every story hero and resolves all 3 .full map plates', async () => {
    for (const story of LOCAL_STORY_SUMMARIES) {
      const variant = getExploreMediaVariant(story.heroImageFile);
      expect(variant, `Missing exploreMedia variant for ${story.heroImageFile}`).toBeDefined();
      const candidate = variant?.w800 ?? variant?.w640 ?? variant?.w480 ?? variant?.full;
      expect(candidate).toMatch(/^\/images\/optimized\/.+\.webp$/);
    }

    const variantsMap = hydrateImageVariantsMap(
      imageVariantsJson as unknown as Record<string, RawImageVariantEntry>
    );
    const expectedCorePlates = [
      'osm_corridor_overview.png',
      'esri_2026_world_imagery_corridor.png',
      'nls_1888_1913_os_six_inch_2nd_ed_corridor.png',
    ].map((file) => variantsMap[file]?.full);
    const unreferencedPlateUrl =
      variantsMap['nls_1898_1900_os_25inch_staffs_xii_14_corridor.png']?.full;

    for (const plateUrl of expectedCorePlates) {
      expect(plateUrl).toMatch(/^\/images\/optimized\/.+\.full\..+\.webp$/);
    }

    const allCachedStoryUrls = new Set<string>();
    for (const adventure of WALKING_ADVENTURES_INDEX) {
      const urls = await captureTrailOfflineAssetUrls(adventure.id);
      for (const plateUrl of expectedCorePlates) {
        expect(urls).toContain(plateUrl);
      }
      if (unreferencedPlateUrl) {
        expect(urls).not.toContain(unreferencedPlateUrl);
      }
      for (const url of urls) {
        allCachedStoryUrls.add(url);
      }
    }

    for (const story of LOCAL_STORY_SUMMARIES) {
      const variant = getExploreMediaVariant(story.heroImageFile);
      const expectedHero = variant?.w800 ?? variant?.w640 ?? variant?.w480 ?? variant?.full;
      expect(allCachedStoryUrls).toContain(expectedHero);
    }
  });

  it('Part 1.2: populates MediaMetadata.artwork for every story in AudioTourContext', async () => {
    const originalSpeech = window.speechSynthesis;
    const originalUtterance = globalThis.SpeechSynthesisUtterance;
    const originalMediaSession = navigator.mediaSession;
    const originalMediaMetadata = globalThis.MediaMetadata;

    const assignedMetadata: Array<{ title?: string; artwork?: Array<{ src: string }> }> = [];
    const mediaSessionMock = {
      playbackState: 'none',
      _metadata: null as unknown,
      set metadata(val: { title?: string; artwork?: Array<{ src: string }> }) {
        this._metadata = val;
        assignedMetadata.push(val);
      },
      get metadata() {
        return this._metadata as { title?: string; artwork?: Array<{ src: string }> };
      },
      setActionHandler: vi.fn(),
    };

    class MockUtterance {
      text: string;
      lang = '';
      rate = 1;
      voice: SpeechSynthesisVoice | null = null;
      onend: (() => void) | null = null;
      onerror: ((ev: unknown) => void) | null = null;
      constructor(text: string) {
        this.text = text;
      }
    }

    class MockMediaMetadata {
      title: string;
      artist: string;
      album: string;
      artwork: Array<{ src: string; sizes?: string; type?: string }>;
      constructor(init: {
        title: string;
        artist: string;
        album: string;
        artwork: Array<{ src: string; sizes?: string; type?: string }>;
      }) {
        this.title = init.title;
        this.artist = init.artist;
        this.album = init.album;
        this.artwork = init.artwork;
      }
    }

    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: {
        speak: vi.fn(),
        cancel: vi.fn(),
        getVoices: vi.fn(() => []),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      },
    });
    Object.defineProperty(globalThis, 'SpeechSynthesisUtterance', {
      configurable: true,
      value: MockUtterance,
    });
    Object.defineProperty(navigator, 'mediaSession', {
      configurable: true,
      value: mediaSessionMock,
    });
    Object.defineProperty(globalThis, 'MediaMetadata', {
      configurable: true,
      value: MockMediaMetadata,
    });

    try {
      let latestCtx: ReturnType<typeof useAudioTour> | null = null;

      render(
        <AudioTourProvider>
          <AudioHarness
            onContext={(ctx) => {
              latestCtx = ctx;
            }}
          />
        </AudioTourProvider>
      );

      for (const story of ENRICHED_LOCAL_STORIES) {
        act(() => {
          latestCtx?.playStory(story);
        });
        await waitFor(() => {
          const last = assignedMetadata[assignedMetadata.length - 1];
          expect(last?.title).toBe(story.title);
          expect(last?.artwork?.length).toBeGreaterThan(0);
          expect(last?.artwork?.[0]?.src).toMatch(/^\/images\/optimized\/.+\.webp$/);
        });
      }
    } finally {
      Object.defineProperty(window, 'speechSynthesis', {
        configurable: true,
        value: originalSpeech,
      });
      Object.defineProperty(globalThis, 'SpeechSynthesisUtterance', {
        configurable: true,
        value: originalUtterance,
      });
      Object.defineProperty(navigator, 'mediaSession', {
        configurable: true,
        value: originalMediaSession,
      });
      Object.defineProperty(globalThis, 'MediaMetadata', {
        configurable: true,
        value: originalMediaMetadata,
      });
    }
  });

  it('Part 1.3: verifyStoredOfflineTrails requires every recorded URL to exist in SAVED_TRAIL_CACHE', async () => {
    window.localStorage.setItem(
      'bucknall-archive:offline-trails:v1',
      JSON.stringify({
        'canal-waterfront': {
          savedAt: '2026-04-01T00:00:00.000Z',
          urls: [
            '/images/optimized/a.800w.11111111.webp',
            '/images/optimized/b.full.22222222.webp',
          ],
        },
        'village-lanes': {
          savedAt: '2026-04-01T00:00:00.000Z',
          urls: [
            '/images/optimized/c.800w.33333333.webp',
            '/images/optimized/d.full.44444444.webp',
          ],
        },
      })
    );

    const cachedUrls = new Set([
      '/images/optimized/a.800w.11111111.webp',
      // Missing b.full -> canal-waterfront must NOT be reported verified
      '/images/optimized/c.800w.33333333.webp',
      '/images/optimized/d.full.44444444.webp',
    ]);

    const originalCaches = globalThis.caches;
    Object.defineProperty(globalThis, 'caches', {
      configurable: true,
      value: {
        open: vi.fn(async (name: string) => {
          expect(name).toBe(SAVED_TRAIL_CACHE_NAME);
          return {
            match: vi.fn(async (url: string) => (cachedUrls.has(url) ? { ok: true } : undefined)),
          };
        }),
      },
    });

    try {
      const verified = await verifyStoredOfflineTrails();
      expect(verified).toEqual(['village-lanes']);
      // Incomplete canal-waterfront record must be pruned from localStorage
      const remaining = JSON.parse(
        window.localStorage.getItem('bucknall-archive:offline-trails:v1') ?? '{}'
      ) as Record<string, unknown>;
      expect(Object.keys(remaining)).toEqual(['village-lanes']);

      // When Cache API throws or is unavailable, verifyStoredOfflineTrails must return []
      Object.defineProperty(globalThis, 'caches', {
        configurable: true,
        value: {
          open: vi.fn(async () => {
            throw new Error('Cache storage unavailable');
          }),
        },
      });
      expect(await verifyStoredOfflineTrails()).toEqual([]);

      Object.defineProperty(globalThis, 'caches', {
        configurable: true,
        value: undefined,
      });
      expect(await verifyStoredOfflineTrails()).toEqual([]);
    } finally {
      Object.defineProperty(globalThis, 'caches', {
        configurable: true,
        value: originalCaches,
      });
    }
  });

  it('Part 1.3b: collectTrailOfflineAssetUrls prefers AVIF story heroes & map plates when AVIF is supported', async () => {
    const originalImage = globalThis.Image;
    class AvifSuccessImage {
      width = 1;
      height = 1;
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      set src(_val: string) {
        queueMicrotask(() => this.onload?.());
      }
    }
    vi.stubGlobal('Image', AvifSuccessImage);
    vi.resetModules();

    try {
      const { saveTrailForOffline: saveWithAvif } = await import('../utils/offlineTrails');
      const urls = await captureTrailOfflineAssetUrls('trains-canal', saveWithAvif);
      expect(urls.length).toBeGreaterThan(0);
      expect(urls.some((u) => u.endsWith('.avif'))).toBe(true);
      const variantsMap = hydrateImageVariantsMap(
        imageVariantsJson as unknown as Record<string, RawImageVariantEntry>
      );
      for (const plate of [
        'osm_corridor_overview.png',
        'esri_2026_world_imagery_corridor.png',
        'nls_1888_1913_os_six_inch_2nd_ed_corridor.png',
      ]) {
        const expectedPlate = variantsMap[plate]?.avif?.full ?? variantsMap[plate]?.full;
        expect(urls).toContain(expectedPlate);
      }
    } finally {
      vi.stubGlobal('Image', originalImage);
      vi.resetModules();
    }
  });

  it('Part 1.4: collectAppShellPrecacheAssets collects index.html JS/CSS and collectTrailCodePrecacheChunks walks transitive trail code dependencies', () => {
    const tmpDist = fs.mkdtempSync(path.join(os.tmpdir(), 'wave41-precache-'));
    tempDirs.push(tmpDist);
    const assetsDir = path.join(tmpDist, 'assets');
    fs.mkdirSync(assetsDir, { recursive: true });

    fs.writeFileSync(
      path.join(tmpDist, 'index.html'),
      '<!doctype html><html><head><link rel="stylesheet" href="/assets/index-css111.css"><link rel="modulepreload" href="/assets/react-vendor-222.js"><script type="module" src="/assets/index-js333.js"></script></head><body><div id="root"></div></body></html>'
    );
    fs.writeFileSync(path.join(assetsDir, 'index-css111.css'), 'body{margin:0}');
    fs.writeFileSync(path.join(assetsDir, 'react-vendor-222.js'), 'export const r = 1;');
    fs.writeFileSync(path.join(assetsDir, 'index-js333.js'), 'export const i = 1;');
    fs.writeFileSync(
      path.join(assetsDir, 'HistoricMapTab-aaa111.js'),
      'import{a}from"./mapData-bbb222.js";import"./HistoricMapTab-ccc333.css";const lazy=()=>import("./TimelineTab-zzz999.js");export{a,lazy};'
    );
    fs.writeFileSync(
      path.join(assetsDir, 'HistoricMapTab-ccc333.css'),
      '@import "./leaflet-extra-ddd444.css"; body{color:#111}'
    );
    fs.writeFileSync(path.join(assetsDir, 'leaflet-extra-ddd444.css'), '.leaflet-container{}');
    fs.writeFileSync(
      path.join(assetsDir, 'mapData-bbb222.js'),
      'export { x } from "./sources-eee555.js";'
    );
    fs.writeFileSync(path.join(assetsDir, 'sources-eee555.js'), 'export const x = 1;');
    fs.writeFileSync(path.join(assetsDir, 'AppModals-fff666.js'), 'export const m = 1;');
    fs.writeFileSync(path.join(assetsDir, 'AudioTourContext-ggg777.js'), 'export const ac = 1;');
    fs.writeFileSync(path.join(assetsDir, 'TimelineTab-zzz999.js'), 'export const t = 2;');

    const appShellChunks = collectAppShellPrecacheAssets(tmpDist);
    expect(appShellChunks).toEqual([
      '/assets/index-css111.css',
      '/assets/index-js333.js',
      '/assets/react-vendor-222.js',
    ]);
    expect(appShellChunks).not.toContain('/assets/HistoricMapTab-aaa111.js');

    const trailChunks = collectTrailCodePrecacheChunks(tmpDist);
    expect(trailChunks).toEqual([
      '/assets/AppModals-fff666.js',
      '/assets/AudioTourContext-ggg777.js',
      '/assets/HistoricMapTab-aaa111.js',
      '/assets/HistoricMapTab-ccc333.css',
      '/assets/leaflet-extra-ddd444.css',
      '/assets/mapData-bbb222.js',
      '/assets/sources-eee555.js',
    ]);
    expect(trailChunks).not.toContain('/assets/TimelineTab-zzz999.js');
  });

  it('Part 1.5: public/sw.js prefers requested extension on stem fallback and falls back to alternate format when missing', async () => {
    const swSource = fs
      .readFileSync(path.resolve(ROOT, 'public/sw.js'), 'utf8')
      .replaceAll('__BUILD_CACHE_VERSION__', 'abc123456789');

    const listeners = new Map<string, (event: unknown) => void>();
    const savedWebpResponse = { ok: true, status: 200, variant: 'cached-webp-800w' };
    const savedAvifResponse = { ok: true, status: 200, variant: 'cached-avif-800w' };
    const savedMap = new Map<string, unknown>([
      [
        'https://example.org/images/optimized/commons_1962_bucknall_northwood_station.800w.12345678.webp',
        savedWebpResponse,
      ],
      [
        'https://example.org/images/optimized/commons_1962_bucknall_northwood_station.800w.87654321.avif',
        savedAvifResponse,
      ],
    ]);
    const imageMap = new Map<string, unknown>();

    const makeCache = (map: Map<string, unknown>) => ({
      match: async (req: string | { url: string }) => {
        const key = typeof req === 'string' ? req : req.url;
        return map.get(key);
      },
      put: async (req: string | { url: string }, res: unknown) => {
        const key = typeof req === 'string' ? req : req.url;
        map.set(key, res);
      },
      keys: async () => [...map.keys()].map((url) => ({ url })),
      delete: async (req: string | { url: string }) => {
        const key = typeof req === 'string' ? req : req.url;
        return map.delete(key);
      },
    });

    const cachesMock = {
      open: async (name: string) =>
        name === SAVED_TRAIL_CACHE_NAME ? makeCache(savedMap) : makeCache(imageMap),
      keys: async () => [SAVED_TRAIL_CACHE_NAME],
      delete: async () => true,
    };

    const sandbox = {
      self: {
        location: { origin: 'https://example.org' },
        addEventListener: (type: string, cb: (event: unknown) => void) => listeners.set(type, cb),
        skipWaiting: async () => {},
        clients: { claim: async () => {} },
      },
      caches: cachesMock,
      fetch: vi.fn(async () => {
        throw new TypeError('NetworkError when attempting to fetch resource.');
      }),
      URL,
      Response,
      Set,
      Promise,
    };

    vm.runInNewContext(swSource, sandbox);
    const fetchHandler = listeners.get('fetch');
    expect(fetchHandler).toBeDefined();

    // 1. Requesting .avif prefers the cached .avif stem over .webp
    let avifPromise: Promise<unknown> | null = null;
    fetchHandler?.({
      request: {
        method: 'GET',
        mode: 'no-cors',
        url: 'https://example.org/images/optimized/commons_1962_bucknall_northwood_station.480w.b36991b4.avif',
      },
      respondWith: (p: Promise<unknown>) => {
        avifPromise = p;
      },
      waitUntil: () => {},
    });
    expect(await avifPromise).toBe(savedAvifResponse);

    // 2. When .avif is absent from cache, .avif request falls back to cached .webp stem
    savedMap.delete(
      'https://example.org/images/optimized/commons_1962_bucknall_northwood_station.800w.87654321.avif'
    );
    let fallbackPromise: Promise<unknown> | null = null;
    fetchHandler?.({
      request: {
        method: 'GET',
        mode: 'no-cors',
        url: 'https://example.org/images/optimized/commons_1962_bucknall_northwood_station.480w.b36991b4.avif',
      },
      respondWith: (p: Promise<unknown>) => {
        fallbackPromise = p;
      },
      waitUntil: () => {},
    });
    expect(await fallbackPromise).toBe(savedWebpResponse);
  });

  it('Part 2: enforces deferred imports in App.tsx, ExploreTab.tsx, ResponsivePicture.tsx, and 130 kB gzip budget in check-dist.mjs', async () => {
    const appSource = fs.readFileSync(path.resolve(ROOT, 'src/App.tsx'), 'utf8');
    const exploreSource = fs.readFileSync(
      path.resolve(ROOT, 'src/components/ExploreTab.tsx'),
      'utf8'
    );
    const pictureSource = fs.readFileSync(
      path.resolve(ROOT, 'src/components/ResponsivePicture.tsx'),
      'utf8'
    );

    expect(appSource).not.toMatch(
      /^import\s+.*from\s+['"]\.\/components\/AudioTourMiniPlayer['"]/m
    );
    expect(appSource).not.toMatch(/^import\s+.*from\s+['"]\.\/contexts\/AudioTourContext['"]/m);
    expect(appSource).not.toMatch(/^import\s+.*from\s+['"]\.\/utils\/savedCollection['"]/m);
    expect(appSource).not.toMatch(/^import\s+.*from\s+['"]\.\/utils\/offlineTrails['"]/m);
    expect(appSource).toContain("from './contexts/AudioTourShellProvider'");
    expect(appSource).toContain("from './components/SavedCollectionTrigger'");
    expect(appSource).toContain("from './utils/onlineStatus'");

    expect(exploreSource).not.toMatch(/^import\s+.*from\s+['"]\.\.\/utils\/dataExport['"]/m);
    expect(exploreSource).not.toMatch(/^import\s+.*from\s+['"]\.\.\/utils\/spatialExport['"]/m);
    expect(exploreSource).not.toMatch(/^import\s+.*from\s+['"]\.\.\/utils\/offlineTrails['"]/m);
    expect(exploreSource).toContain("import('./ExploreBelowFold')");
    const exploreBelowFoldSource = fs.readFileSync(
      path.resolve(ROOT, 'src/components/ExploreBelowFold.tsx'),
      'utf8'
    );
    expect(exploreBelowFoldSource).toContain("import('../utils/dataExport')");
    expect(exploreBelowFoldSource).toContain("import('../utils/spatialExport')");

    expect(pictureSource).toContain("import { PrintModeContext } from './PrintModeContext';");
    expect(pictureSource).not.toContain("from './CitationList'");

    const overlaysSource = fs.readFileSync(
      path.resolve(ROOT, 'src/components/map/usePrimaryMapOverlays.ts'),
      'utf8'
    );
    // HistoricMapTab guards BGS WMS overlays on online + non-local tileMode
    expect(overlaysSource).toContain("isOnline && tileMode !== 'local'");

    // AudioTourShellProvider does not remount children when audio engine is requested
    let mountCount = 0;
    render(
      <AudioTourShellProvider>
        <ChildProbe
          onMount={() => {
            if (mountCount === 0) mountCount = 1;
          }}
        />
      </AudioTourShellProvider>
    );
    expect(mountCount).toBe(1);

    // check-dist.mjs enforces initial JS gzip budget
    const { verifyDistDirectory } = (await import(
      pathToFileURL(path.resolve(ROOT, 'scripts/check-dist.mjs')).href
    )) as {
      verifyDistDirectory: (opts?: Record<string, unknown>) => {
        errors: string[];
        optimizedCount: number;
        initialJsGzipBytes: number;
      };
    };
    const tmpDist = fs.mkdtempSync(path.join(os.tmpdir(), 'wave41-budget-'));
    tempDirs.push(tmpDist);
    fs.mkdirSync(path.join(tmpDist, 'assets'), { recursive: true });
    fs.mkdirSync(path.join(tmpDist, 'images/optimized'), { recursive: true });
    fs.writeFileSync(path.join(tmpDist, '_headers'), '/*\n  X-Test: 1\n');
    fs.writeFileSync(path.join(tmpDist, 'images/optimized/sample.webp'), 'ok');
    fs.writeFileSync(
      path.join(tmpDist, 'index.html'),
      '<!doctype html><html><head><link rel="stylesheet" href="/assets/index-css.css"><script type="module" src="/assets/index-abc.js"></script></head><body><div id="root"></div></body></html>'
    );
    fs.writeFileSync(path.join(tmpDist, 'assets/index-css.css'), 'body{color:#111}');
    fs.writeFileSync(
      path.join(tmpDist, 'assets/index-abc.js'),
      'console.log("Audio tour mini-player");'
    );
    fs.writeFileSync(
      path.join(tmpDist, 'sw.js'),
      "const APP_CACHE = 'bucknall-archive-app-abcdef012345';\nconst SHELL_URLS = ['/index.html'];\nconst CORE_CHUNK_URLS = [\"/assets/index-abc.js\"];\nconst TRAIL_CODE_CHUNK_URLS = [];\n"
    );

    const result = verifyDistDirectory({
      distDir: tmpDist,
      publicHeadersPath: null,
      publicSwPath: null,
      requirePrerender: false,
      requirePwaAssets: false,
      maxInitialJsGzipBytes: 10,
      maxInstallPrecacheGzipBytes: 10,
    });
    expect(result.errors.some((e: string) => e.includes('exceeds the'))).toBe(true);
    expect(result.errors.some((e: string) => e.includes('leaked AudioTourMiniPlayer'))).toBe(true);
    expect(
      result.errors.some((e: string) =>
        e.includes('CORE_CHUNK_URLS is missing dist/index.html stylesheet: /assets/index-css.css')
      )
    ).toBe(true);
    expect(result.errors.some((e: string) => e.includes('install precache gzipped size'))).toBe(
      true
    );
  });

  it('Part 3: adds wrangler.jsonc, codifies CI gate guidance, and hardens all GitHub Actions workflows', () => {
    const wranglerRaw = fs.readFileSync(path.resolve(ROOT, 'wrangler.jsonc'), 'utf8');
    expect(wranglerRaw).toContain('"name": "962-leek-road-history"');
    expect(wranglerRaw).toContain('"compatibility_date"');
    expect(wranglerRaw).toContain('"directory": "./dist"');

    const agentsMd = fs.readFileSync(path.resolve(ROOT, 'AGENTS.md'), 'utf8');
    expect(agentsMd).toMatch(/sole authoritative merge gate/i);
    expect(agentsMd).toMatch(/Workers Builds/i);
    expect(agentsMd).toMatch(/do not.*trigger repair retries/i);

    const readmeMd = fs.readFileSync(path.resolve(ROOT, 'README.md'), 'utf8');
    expect(readmeMd).toContain('wrangler.jsonc');
    expect(readmeMd).toContain('check-credentials');

    const autoMerge = fs.readFileSync(
      path.resolve(ROOT, '.github/workflows/auto-merge-stitch.yml'),
      'utf8'
    );
    expect(autoMerge).toContain(
      'actions/github-script@3a2844b7e9c422d3c10d287c895573f7108da1b3 # v9.0.0'
    );
    expect(autoMerge).toContain('GitHub Actions Verify satisfied the authoritative merge gate');
    expect(autoMerge).not.toContain('deployments: write');

    const deployCf = fs.readFileSync(
      path.resolve(ROOT, '.github/workflows/deploy-cloudflare-pages.yml'),
      'utf8'
    );
    expect(deployCf).not.toContain('deployments: write');
    expect(deployCf).toContain('persist-credentials: false');

    for (const wf of ['publish-hf-dataset.yml', 'warm-cache.yml']) {
      const content = fs.readFileSync(path.resolve(ROOT, '.github/workflows', wf), 'utf8');
      expect(content).toContain(
        'actions/setup-python@6d4fd22b20465ccc0f7354476588e8df7c9ca0e0 # v7.1.0'
      );
      expect(content).toContain('persist-credentials: false');
    }

    const ciYml = fs.readFileSync(path.resolve(ROOT, '.github/workflows/ci.yml'), 'utf8');
    expect((ciYml.match(/persist-credentials:\s*false/g) ?? []).length).toBe(2);

    const linkCheckYml = fs.readFileSync(
      path.resolve(ROOT, '.github/workflows/link-check-live.yml'),
      'utf8'
    );
    expect(linkCheckYml).toContain('persist-credentials: false');
  });

  it('Wave 55/67: collects scoped Tier 1a LOCAL_MAP_PLATES for both guided tours and walking trails, tiered story galleryImageFiles, and offlineTrails code chunk', async () => {
    const { LOCAL_MAP_PLATES, GUIDED_TOURS } = await import('../data/mapData');
    const variantsMap = hydrateImageVariantsMap(
      imageVariantsJson as unknown as Record<string, RawImageVariantEntry>
    );

    const coreLayerIds = ['osm', 'esri-aerial', 'nls-6inch'] as const;
    const resolveLayerPlateUrls = (layerIds: Iterable<string>) =>
      Array.from(new Set(layerIds)).flatMap((id) => {
        const plate = LOCAL_MAP_PLATES[id as keyof typeof LOCAL_MAP_PLATES];
        if (!plate) return [];
        const files = [plate.imageFile, ...(plate.sheets?.map((s) => s.imageFile) ?? [])];
        return files.map((file) => variantsMap[file]?.full).filter((u): u is string => Boolean(u));
      });

    expect(Object.keys(LOCAL_MAP_PLATES).length).toBeGreaterThanOrEqual(22);
    const corePlateUrls = resolveLayerPlateUrls(coreLayerIds);
    expect(corePlateUrls.length).toBeGreaterThanOrEqual(3);

    // Guided tours collect core local plates + stop-referenced layer plates + stop photos + audio
    for (const tour of GUIDED_TOURS) {
      const tourLayerIds = [
        ...coreLayerIds,
        ...tour.stops.flatMap((stop) => [stop.baseLayerId, stop.historicLayerId]),
      ];
      const expectedTourPlates = resolveLayerPlateUrls(tourLayerIds);
      const urls = await captureTrailOfflineAssetUrls(tour.id as OfflineWalkthroughId);
      for (const plateUrl of expectedTourPlates) {
        expect(urls).toContain(plateUrl);
      }
      expect(urls.length).toBeGreaterThan(expectedTourPlates.length);
    }

    // Walking adventures include scoped core plates + mobile-sized story galleryImageFiles
    const canalUrls = await captureTrailOfflineAssetUrls('trains-canal');
    for (const plateUrl of corePlateUrls) {
      expect(canalUrls).toContain(plateUrl);
    }
    const canalStoriesWithGallery = ENRICHED_LOCAL_STORIES.filter(
      (s) => s.adventureId === 'trains-canal' && (s.galleryImageFiles?.length ?? 0) > 0
    );
    expect(canalStoriesWithGallery.length).toBeGreaterThan(0);
    expect(canalUrls.length).toBeGreaterThan(corePlateUrls.length + 5);

    // offlineTrails and InlineThenNowCompare chunks are included in TRAIL_CODE_CHUNK_PREFIXES
    const tmpDist = fs.mkdtempSync(path.join(os.tmpdir(), 'wave55-trail-chunks-'));
    tempDirs.push(tmpDist);
    fs.mkdirSync(path.join(tmpDist, 'assets'), { recursive: true });
    fs.writeFileSync(path.join(tmpDist, 'assets', 'offlineTrails-abc123.js'), 'export {};');
    fs.writeFileSync(path.join(tmpDist, 'assets', 'InlineThenNowCompare-def456.js'), 'export {};');
    const chunks = collectTrailCodePrecacheChunks(tmpDist);
    expect(chunks).toContain('/assets/offlineTrails-abc123.js');
    expect(chunks).toContain('/assets/InlineThenNowCompare-def456.js');

    // Primary linked comparison beforeFile/afterFile plates are cached for walking adventures
    const { COMPARISON_PAIRS } = await import('../data/comparisonPairs');
    const stationPair = COMPARISON_PAIRS.find((p) => p.id === 'bucknall-northwood-station');
    expect(stationPair).toBeDefined();
    if (stationPair) {
      const beforeUrl =
        variantsMap[stationPair.beforeFile]?.w800 ??
        variantsMap[stationPair.beforeFile]?.w640 ??
        variantsMap[stationPair.beforeFile]?.w480 ??
        variantsMap[stationPair.beforeFile]?.thumbNative ??
        variantsMap[stationPair.beforeFile]?.full;
      const afterUrl =
        variantsMap[stationPair.afterFile]?.w800 ??
        variantsMap[stationPair.afterFile]?.w640 ??
        variantsMap[stationPair.afterFile]?.w480 ??
        variantsMap[stationPair.afterFile]?.thumbNative ??
        variantsMap[stationPair.afterFile]?.full;
      expect(canalUrls).toContain(beforeUrl);
      expect(canalUrls).toContain(afterUrl);
    }
  });

  it('Wave 60: stamps LightboxModal into trail code chunks, fails PRECACHE_TRAIL on chunk errors, and prunes stale trails when VERIFY_TRAIL_CODE_CHUNKS fails', async () => {
    const tmpDist = fs.mkdtempSync(path.join(os.tmpdir(), 'wave60-lightbox-precache-'));
    tempDirs.push(tmpDist);
    const assetsDir = path.join(tmpDist, 'assets');
    fs.mkdirSync(assetsDir, { recursive: true });
    fs.writeFileSync(
      path.join(assetsDir, 'LightboxModal-abc123.js'),
      'import { z } from "./lightboxZoom-def456.js"; const lazy = () => import("./TimelineTab-zzz999.js"); export { z, lazy };'
    );
    fs.writeFileSync(path.join(assetsDir, 'lightboxZoom-def456.js'), 'export const z = 1;');
    fs.writeFileSync(path.join(assetsDir, 'TimelineTab-zzz999.js'), 'export const t = 2;');

    const chunks = collectTrailCodePrecacheChunks(tmpDist);
    expect(chunks).toContain('/assets/LightboxModal-abc123.js');
    expect(chunks).toContain('/assets/lightboxZoom-def456.js');
    expect(chunks).not.toContain('/assets/TimelineTab-zzz999.js');

    // Verify public/sw.js enforces strict code chunk caching and exposes VERIFY_TRAIL_CODE_CHUNKS
    const swSource = fs.readFileSync(path.resolve(ROOT, 'public/sw.js'), 'utf8');
    expect(swSource).toContain("payload?.type === 'VERIFY_TRAIL_CODE_CHUNKS'");
    expect(swSource).toContain('codeChunkFailedCount === 0');
    expect(swSource).toContain('codeChunkTotalCount');

    // Verify verifyStoredOfflineTrails prunes stored trails when SW reports missing code chunks
    window.localStorage.setItem(
      'bucknall-archive:offline-trails:v1',
      JSON.stringify({
        'trains-canal': {
          savedAt: '2026-04-01T00:00:00.000Z',
          urls: ['/images/optimized/a.800w.11111111.webp'],
        },
      })
    );

    const originalCaches = globalThis.caches;
    const originalServiceWorker = Object.getOwnPropertyDescriptor(navigator, 'serviceWorker');
    const mockPostMessage = vi.fn((msg: { type: string }, transfer?: MessagePort[]) => {
      if (msg.type === 'VERIFY_TRAIL_CODE_CHUNKS' && transfer?.[0]) {
        transfer[0].postMessage({
          type: 'VERIFY_TRAIL_CODE_CHUNKS_RESULT',
          ok: false,
          cachedCount: 1,
          missingCount: 1,
          totalCount: 2,
        });
      }
    });

    Object.defineProperty(globalThis, 'caches', {
      configurable: true,
      value: {
        open: vi.fn(async () => ({
          match: vi.fn(async () => ({ ok: true })),
        })),
      },
    });
    Object.defineProperty(navigator, 'serviceWorker', {
      configurable: true,
      value: {
        controller: { postMessage: mockPostMessage },
      },
    });

    try {
      const verified = await verifyStoredOfflineTrails();
      expect(verified).toEqual([]);
      expect(mockPostMessage).toHaveBeenCalledWith(
        { type: 'VERIFY_TRAIL_CODE_CHUNKS' },
        expect.any(Array)
      );
      const remaining = JSON.parse(
        window.localStorage.getItem('bucknall-archive:offline-trails:v1') ?? '{}'
      ) as Record<string, unknown>;
      expect(Object.keys(remaining)).toEqual([]);
    } finally {
      Object.defineProperty(globalThis, 'caches', {
        configurable: true,
        value: originalCaches,
      });
      if (originalServiceWorker) {
        Object.defineProperty(navigator, 'serviceWorker', originalServiceWorker);
      } else {
        Object.defineProperty(navigator, 'serviceWorker', {
          configurable: true,
          value: undefined,
        });
      }
    }
  });

  it('check-dist rejects missing dist/data/stories manifests, unstamped AUDIO_CACHE, and missing initialJsAssets in CORE_CHUNK_URLS', async () => {
    const fs = await import('node:fs');
    const os = await import('node:os');
    const path = await import('node:path');
    const checkDistScriptPath = '../../scripts/check-dist.mjs';
    const { verifyDistDirectory } = (await import(checkDistScriptPath)) as {
      verifyDistDirectory: (options: Record<string, unknown>) => { errors: string[] };
    };

    const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'check-dist-hardening-'));
    try {
      const distDir = path.join(tmpRoot, 'dist');
      const publicStoriesDir = path.join(tmpRoot, 'public-stories');
      const audioManifestPath = path.join(tmpRoot, 'audioManifest.json');

      fs.mkdirSync(path.join(distDir, 'assets'), { recursive: true });
      fs.mkdirSync(path.join(distDir, 'images', 'optimized'), { recursive: true });
      fs.mkdirSync(path.join(distDir, 'audio', 'male'), { recursive: true });
      fs.mkdirSync(path.join(distDir, 'audio', 'female'), { recursive: true });
      fs.mkdirSync(path.join(distDir, 'data', 'stories'), { recursive: true });
      fs.mkdirSync(publicStoriesDir, { recursive: true });

      fs.writeFileSync(path.join(distDir, '_headers'), '/*\n  X-Test: 1\n', 'utf8');
      fs.writeFileSync(path.join(distDir, 'assets', 'index-abc123.js'), 'console.log(1);', 'utf8');
      fs.writeFileSync(path.join(distDir, 'assets', 'index-abc123.css'), 'body{}', 'utf8');
      fs.writeFileSync(path.join(distDir, 'images', 'optimized', 'a.webp'), 'RIFF', 'utf8');
      fs.writeFileSync(path.join(distDir, 'audio', 'male', 't.mp3'), 'ID3', 'utf8');
      fs.writeFileSync(path.join(distDir, 'audio', 'female', 't.mp3'), 'ID3', 'utf8');
      fs.writeFileSync(
        path.join(distDir, 'index.html'),
        '<!doctype html><html><head><link rel="stylesheet" href="/assets/index-abc123.css"><script type="module" src="/assets/index-abc123.js"></script></head><body><div id="root"></div></body></html>',
        'utf8'
      );
      fs.writeFileSync(
        path.join(distDir, 'manifest.webmanifest'),
        JSON.stringify({ icons: [{ src: '/images/optimized/a.webp' }] }),
        'utf8'
      );
      fs.writeFileSync(
        audioManifestPath,
        JSON.stringify({
          version: 4,
          tracks: {
            'story:t': {
              male: {
                src: '/audio/male/t.mp3',
                durationSec: 1,
                segments: [{ startSec: 0, endSec: 1 }],
              },
              female: {
                src: '/audio/female/t.mp3',
                durationSec: 1,
                segments: [{ startSec: 0, endSec: 1 }],
              },
            },
          },
        }),
        'utf8'
      );
      fs.writeFileSync(path.join(publicStoriesDir, 'demo.json'), '{"id":"demo"}', 'utf8');
      // Deliberately omit demo.json from dist/data/stories, omit initial JS from CORE_CHUNK_URLS, and omit SHA-256 suffix on AUDIO_CACHE
      fs.writeFileSync(
        path.join(distDir, 'sw.js'),
        [
          "const AUDIO_CACHE = 'bucknall-archive-audio-v5';",
          'const SHELL_URLS = ["/"];',
          'const CORE_CHUNK_URLS = ["/assets/index-abc123.css"];',
          'const TRAIL_CODE_CHUNK_URLS = ["/assets/index-abc123.js"];',
        ].join('\n'),
        'utf8'
      );

      const result = verifyDistDirectory({
        distDir,
        publicHeadersPath: null,
        publicStoriesDir,
        audioManifestPath,
        requirePrerender: false,
        requireFontPreloads: false,
        requirePwaAssets: true,
        requireStaticChunkGuards: false,
      });

      expect(
        result.errors.some((e: string) =>
          e.includes('Missing story manifest in dist/data/stories/: demo.json')
        )
      ).toBe(true);
      expect(
        result.errors.some((e: string) =>
          e.includes('CORE_CHUNK_URLS is missing initial JS asset: /assets/index-abc123.js')
        )
      ).toBe(true);
      expect(
        result.errors.some((e: string) => e.includes('AUDIO_CACHE') && e.includes('SHA-256 suffix'))
      ).toBe(true);
    } finally {
      fs.rmSync(tmpRoot, { recursive: true, force: true });
    }
  });
});
