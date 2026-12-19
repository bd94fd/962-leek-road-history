import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { collectAppShellPrecacheAssets, collectTrailCodePrecacheChunks } from '../../vite.config';
import App from '../App';
import AudioTourMiniPlayer from '../components/AudioTourMiniPlayer';
import ExploreTab from '../components/ExploreTab';
import { OfflineStatusBanner } from '../components/OfflineStatusBanner';
import { SpyglassLensOverlay } from '../components/SpyglassLensOverlay';
import StoryReaderModal from '../components/StoryReaderModal';
import { AudioTourProvider, buildStorySpeechSegments } from '../contexts/AudioTourContext';
import { ENRICHED_LOCAL_STORIES } from '../data/localStories';
import { MAP_LANDMARKS } from '../data/mapData';
import { buildHashState, parseHashState } from '../utils/hashState';
import { saveTrailForOffline } from '../utils/offlineTrails';

const { flyToMock, setViewMock, watchPositionMock, clearWatchMock } = vi.hoisted(() => ({
  flyToMock: vi.fn(),
  setViewMock: vi.fn(),
  watchPositionMock: vi.fn(),
  clearWatchMock: vi.fn(),
}));

vi.mock('leaflet', () => {
  const createLayerGroup = () => ({
    addTo: vi.fn().mockReturnThis(),
    clearLayers: vi.fn(),
    eachLayer: vi.fn(),
  });

  const mapMock = {
    flyTo: flyToMock,
    setView: setViewMock,
    getZoom: vi.fn(() => 16),
    getCenter: vi.fn(() => ({ lat: 53.02656, lng: -2.15276 })),
    getSize: vi.fn(() => ({ x: 800, y: 500 })),
    containerPointToLayerPoint: vi.fn((pt: [number, number] | { x: number; y: number }) =>
      Array.isArray(pt) ? { x: pt[0], y: pt[1] } : pt
    ),
    latLngToLayerPoint: vi.fn(() => ({ x: 0, y: 0 })),
    removeLayer: vi.fn(),
    remove: vi.fn(),
    on: vi.fn(),
    off: vi.fn(),
    invalidateSize: vi.fn(),
  };

  const tileLayer = Object.assign(
    vi.fn(() => ({
      addTo: vi.fn().mockReturnThis(),
      bringToBack: vi.fn().mockReturnThis(),
      setOpacity: vi.fn(),
      getContainer: vi.fn(() => document.createElement('div')),
      on: vi.fn(),
    })),
    {
      wms: vi.fn(() => ({
        addTo: vi.fn().mockReturnThis(),
        setOpacity: vi.fn(),
        getContainer: vi.fn(() => document.createElement('div')),
        on: vi.fn(),
      })),
    }
  );

  const marker = vi.fn(() => ({
    bindTooltip: vi.fn().mockReturnThis(),
    bindPopup: vi.fn().mockReturnThis(),
    on: vi.fn(),
    setIcon: vi.fn().mockReturnThis(),
    setZIndexOffset: vi.fn().mockReturnThis(),
    setLatLng: vi.fn().mockReturnThis(),
    addTo: vi.fn().mockReturnThis(),
  }));

  const polyline = vi.fn(() => ({
    bindTooltip: vi.fn().mockReturnThis(),
    addTo: vi.fn().mockReturnThis(),
  }));

  const polygon = vi.fn(() => ({
    bindTooltip: vi.fn().mockReturnThis(),
    addTo: vi.fn().mockReturnThis(),
  }));

  const circle = vi.fn(() => ({
    setLatLng: vi.fn().mockReturnThis(),
    setRadius: vi.fn().mockReturnThis(),
    addTo: vi.fn().mockReturnThis(),
  }));

  const circleMarker = vi.fn(() => ({
    bindTooltip: vi.fn().mockReturnThis(),
    on: vi.fn(),
    addTo: vi.fn().mockReturnThis(),
  }));

  const imageOverlay = vi.fn(() => ({
    addTo: vi.fn().mockReturnThis(),
    setOpacity: vi.fn(),
    getElement: vi.fn(() => document.createElement('img')),
    getBounds: vi.fn(() => ({ getNorthWest: () => ({ lat: 53.04, lng: -2.18 }) })),
    on: vi.fn(),
  }));

  const divIcon = vi.fn((opts: Record<string, unknown>) => opts);

  return {
    default: {
      map: vi.fn(() => mapMock),
      layerGroup: vi.fn(createLayerGroup),
      tileLayer,
      imageOverlay,
      marker,
      polyline,
      polygon,
      circle,
      circleMarker,
      divIcon,
    },
  };
});

import HistoricMapTab from '../components/HistoricMapTab';
import type { EnrichedLocalStory } from '../data/localStories';

function PersistentAudioHarness({
  modalOpen,
  stories,
  onClose,
  onOpenStory,
}: {
  modalOpen: boolean;
  stories: readonly EnrichedLocalStory[];
  onClose: () => void;
  onOpenStory: (storyId: string, queueIds: readonly string[]) => void;
}) {
  return (
    <AudioTourProvider>
      {modalOpen && (
        <StoryReaderModal
          story={stories[0]}
          stories={stories}
          onClose={onClose}
          onShowOnMap={vi.fn()}
          onSelectImage={vi.fn()}
        />
      )}
      {!modalOpen && <AudioTourMiniPlayer onOpenStory={onOpenStory} />}
    </AudioTourProvider>
  );
}

describe('Wave 30 — Historic Map & Walking Trail Parity', () => {
  const originalGeolocation = navigator.geolocation;
  const originalSpeechSynthesis = window.speechSynthesis;
  const originalMediaSession = navigator.mediaSession;
  const originalWakeLock = (navigator as Navigator & { wakeLock?: unknown }).wakeLock;
  const originalOnLine = navigator.onLine;
  const tempDirs: string[] = [];

  beforeEach(() => {
    flyToMock.mockClear();
    setViewMock.mockClear();
    watchPositionMock.mockReset();
    clearWatchMock.mockReset();
    window.localStorage.clear();
  });

  afterEach(() => {
    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: originalGeolocation,
    });
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: originalSpeechSynthesis,
    });
    Object.defineProperty(navigator, 'mediaSession', {
      configurable: true,
      value: originalMediaSession,
    });
    Object.defineProperty(navigator, 'wakeLock', {
      configurable: true,
      value: originalWakeLock,
    });
    Object.defineProperty(navigator, 'onLine', {
      configurable: true,
      value: originalOnLine,
    });
    while (tempDirs.length > 0) {
      fs.rmSync(tempDirs.pop() as string, { recursive: true, force: true });
    }
  });

  it('Feature 1: jumps to OS grid references from #map-search (Enter) and LiveOsgbReadout Go-to form with dismissible pin card', async () => {
    const user = userEvent.setup();
    render(<HistoricMapTab onSelectImage={vi.fn()} />);

    const searchInput = screen.getByLabelText('Filter corridor landmarks');
    await user.type(searchInput, 'SJ 906 471{Enter}');

    expect(flyToMock.mock.calls.length + setViewMock.mock.calls.length).toBeGreaterThan(0);
    const pinCard = screen.getByTestId('coordinate-pin-card');
    expect(pinCard.textContent).toContain('SJ 906 471');
    expect(screen.getByRole('button', { name: /Copy Link/i })).toBeTruthy();

    await user.click(screen.getByRole('button', { name: 'Dismiss coordinate pin' }));
    expect(screen.queryByTestId('coordinate-pin-card')).toBeNull();

    // Also test inline "Go to" form inside LiveOsgbReadout
    await user.click(screen.getByRole('button', { name: 'Go to' }));
    const goToInput = screen.getByLabelText('OS grid reference or decimal coordinates');
    await user.type(goToInput, '53.02656, -2.15276');
    await user.click(screen.getByRole('button', { name: 'Jump' }));

    expect(screen.getByTestId('coordinate-pin-card')).toBeTruthy();
    expect(screen.getByTestId('coordinate-pin-card').textContent).toContain('53.02656');
  });

  it('Feature 2: supports Spyglass toolbar toggle, SpyglassLensOverlay presets/keyboard nav, and mode=spyglass hash round-trip', async () => {
    // URL hash state round-trip
    const parsed = parseHashState('#tab=map&mode=spyglass&era=os-1888-1913');
    expect(parsed.tab).toBe('map');
    expect(parsed.map?.comparisonMode).toBe('spyglass');
    const serialized = buildHashState({
      tab: 'map',
      cat: 'All',
      img: null,
      map: {
        base: 'osm',
        historic: 'nls-6inch',
        comparisonMode: 'spyglass',
        opacity: 65,
        splitPercent: 50,
      },
    });
    expect(serialized).toContain('mode=spyglass');

    // SpyglassLensOverlay keyboard & radius presets
    const onLiveChange = vi.fn();
    const onCommit = vi.fn();
    const containerRef = { current: document.createElement('div') };
    vi.spyOn(containerRef.current, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 800,
      height: 500,
      right: 800,
      bottom: 500,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });

    const user = userEvent.setup();
    const { unmount: unmountSpyglass } = render(
      <SpyglassLensOverlay
        value={{ x: 400, y: 250, radius: 120 }}
        lensLabel="OS 6-inch (1888–1913)"
        baseLabel="Street Map"
        containerRef={containerRef}
        onPreview={onLiveChange}
        onCommit={onCommit}
      />
    );

    const handle = screen.getByTestId('spyglass-lens-handle');
    handle.focus();
    fireEvent.keyDown(handle, { key: 'ArrowRight' });
    expect(onCommit).toHaveBeenLastCalledWith(expect.objectContaining({ x: 416, y: 250 }));

    fireEvent.keyDown(handle, { key: '+' });
    expect(onCommit).toHaveBeenLastCalledWith(expect.objectContaining({ radius: 135 }));

    fireEvent.keyDown(handle, { key: '+', shiftKey: true });
    expect(onCommit).toHaveBeenLastCalledWith(expect.objectContaining({ radius: 150 }));

    fireEvent.keyDown(handle, { key: '_', shiftKey: true });
    expect(onCommit).toHaveBeenLastCalledWith(expect.objectContaining({ radius: 135 }));

    // Modifier-key browser zoom & history navigation shortcuts must pass through uncancelled
    onCommit.mockClear();
    onLiveChange.mockClear();
    const passthroughCombos: KeyboardEventInit[] = [
      { key: '+', ctrlKey: true, cancelable: true },
      { key: '=', ctrlKey: true, cancelable: true },
      { key: '-', ctrlKey: true, cancelable: true },
      { key: '+', metaKey: true, cancelable: true },
      { key: '-', metaKey: true, cancelable: true },
      { key: 'ArrowLeft', altKey: true, cancelable: true },
    ];
    for (const init of passthroughCombos) {
      const evt = new KeyboardEvent('keydown', { ...init, bubbles: true });
      handle.dispatchEvent(evt);
      expect(evt.defaultPrevented).toBe(false);
    }
    expect(onCommit).not.toHaveBeenCalled();
    expect(onLiveChange).not.toHaveBeenCalled();

    const pillsRow = screen.getByTestId('spyglass-overlay-pills');
    expect(pillsRow.className).toContain('hidden');
    expect(pillsRow.className).toContain('sm:flex');
    expect(pillsRow.className).toContain('flex-wrap');
    expect(pillsRow.innerHTML).not.toContain('truncate');
    expect(pillsRow.innerHTML).not.toContain('max-w-[calc(50%-3.75rem)]');
    unmountSpyglass();

    // Toolbar toggle & relocated Spyglass lens size presets in HistoricMapTab
    render(<HistoricMapTab onSelectImage={vi.fn()} />);
    const spyglassBtn = screen.getByRole('button', { name: 'Spyglass Lens' });
    await user.click(spyglassBtn);
    expect(spyglassBtn.getAttribute('aria-pressed')).toBe('true');
    const overlay = screen.getByTestId('spyglass-lens-overlay');
    expect(overlay).toBeTruthy();

    const sizeGroup = screen.getByRole('group', { name: 'Spyglass lens size' });
    expect(sizeGroup).toBeTruthy();
    await user.click(within(sizeGroup).getByRole('button', { name: /Large/i }));
    expect(Number(overlay.dataset.spyglassRadius)).toBe(170);

    const comparisonSummary = screen.getByTestId('map-comparison-summary');
    expect(comparisonSummary.className).toContain('flex-wrap');
    expect(comparisonSummary.className).not.toContain('truncate');
  });

  it('Wave 47: preserves grab-offset drag, interior pointer passthrough, polite live announcements, mobile deep-link centering, and non-stealing pointerdown popover dismissal', async () => {
    const user = userEvent.setup();
    const container = document.createElement('div');
    document.body.appendChild(container);
    const containerRef = { current: container };
    vi.spyOn(container, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 800,
      height: 500,
      right: 800,
      bottom: 500,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });

    const onCommit = vi.fn();
    const { rerender, unmount } = render(
      <SpyglassLensOverlay
        value={{ x: 400, y: 250, radius: 120 }}
        lensLabel="OS 6-inch (1888–1913)"
        baseLabel="Street Map"
        containerRef={containerRef}
        onCommit={onCommit}
      />
    );

    // Interior ring lets clicks/pans pass through to Leaflet; handle is 44px mobile touch target
    const ring = screen.getByTestId('spyglass-lens-ring');
    expect(ring.className).toContain('pointer-events-none');
    const handle = screen.getByTestId('spyglass-lens-handle');
    expect(handle.className).toContain('pointer-events-auto');
    expect(handle.className).toContain('touch-none');
    expect(handle.className).toContain('min-w-[44px]');
    expect(handle.className).toContain('min-h-[44px]');

    // Grab-offset drag: pointerDown on bottom handle (400, 370) must NOT jump center to (400, 370)
    fireEvent.pointerDown(handle, { clientX: 400, clientY: 370, pointerId: 1 });
    const overlay = screen.getByTestId('spyglass-lens-overlay');
    expect(Number(overlay.dataset.spyglassX)).toBe(400);
    expect(Number(overlay.dataset.spyglassY)).toBe(250);

    fireEvent.pointerMove(handle, { clientX: 420, clientY: 360, pointerId: 1 });
    fireEvent.pointerUp(handle, { clientX: 420, clientY: 360, pointerId: 1 });
    expect(onCommit).toHaveBeenLastCalledWith({ x: 420, y: 240, radius: 120 });

    // Polite live status announcements on keyboard move, resize, and external radius preset change
    const liveStatus = screen.getByTestId('spyglass-live-status');
    expect(liveStatus.getAttribute('aria-live')).toBe('polite');
    fireEvent.keyDown(handle, { key: 'ArrowLeft' });
    expect(liveStatus.textContent).toMatch(/Spyglass lens moved:.*radius 120 pixels/i);
    fireEvent.keyDown(handle, { key: '+' });
    expect(liveStatus.textContent).toMatch(/Spyglass lens resized:.*radius 135 pixels/i);

    rerender(
      <SpyglassLensOverlay
        value={{ x: 404, y: 240, radius: 75 }}
        lensLabel="OS 6-inch (1888–1913)"
        baseLabel="Street Map"
        containerRef={containerRef}
        onCommit={onCommit}
      />
    );
    expect(liveStatus.textContent).toMatch(/Spyglass lens resized:.*radius 75 pixels/i);
    unmount();
    container.remove();

    // Mobile deep-link (#tab=map&mode=spyglass) centers & clamps lens to 360px container bounds on mount
    const rectSpy = vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 360,
      height: 420,
      right: 360,
      bottom: 420,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });
    try {
      const { unmount: unmountMap } = render(
        <HistoricMapTab onSelectImage={vi.fn()} initialMapParams={{ comparisonMode: 'spyglass' }} />
      );
      const mobileOverlay = screen.getByTestId('spyglass-lens-overlay');
      const mobileX = Number(mobileOverlay.dataset.spyglassX);
      const mobileY = Number(mobileOverlay.dataset.spyglassY);
      const mobileR = Number(mobileOverlay.dataset.spyglassRadius);
      expect(mobileX).toBe(180);
      expect(mobileY).toBe(210);
      expect(mobileX - mobileR).toBeGreaterThanOrEqual(12);
      expect(mobileX + mobileR).toBeLessThanOrEqual(348);

      // Outside pointerdown closes Layers & Filters popover without stealing focus back to toggle button
      const layersBtn = screen.getByRole('button', { name: /Layers & Filters/i });
      await user.click(layersBtn);
      expect(layersBtn.getAttribute('aria-expanded')).toBe('true');

      const outsideTarget = document.createElement('button');
      outsideTarget.textContent = 'Outside control';
      document.body.appendChild(outsideTarget);
      outsideTarget.focus();
      fireEvent.pointerDown(outsideTarget);
      expect(layersBtn.getAttribute('aria-expanded')).toBe('false');
      expect(document.activeElement).toBe(outsideTarget);
      outsideTarget.remove();

      // Escape still closes Layers & Filters popover and returns focus to the toggle button
      await user.click(layersBtn);
      expect(layersBtn.getAttribute('aria-expanded')).toBe('true');
      fireEvent.keyDown(window, { key: 'Escape' });
      expect(layersBtn.getAttribute('aria-expanded')).toBe('false');
      expect(document.activeElement).toBe(layersBtn);

      unmountMap();
    } finally {
      rectSpy.mockRestore();
    }
  });

  it('Feature 3: surfaces GPX, GeoJSON, and multi-stop Google Maps walking links in ExploreTab and HistoricMapTab', async () => {
    const user = userEvent.setup();
    render(
      <ExploreTab
        onOpenStory={vi.fn()}
        onSelectTab={vi.fn()}
        onStartGuidedWalk={vi.fn()}
        onJumpToMapLandmark={vi.fn()}
      />
    );

    // Every trail card exposes GPX, GeoJSON, and Google Maps walking directions inside its More menu
    const trailMoreButtons = await screen.findAllByRole('button', { name: /^More/i });
    expect(trailMoreButtons.length).toBeGreaterThanOrEqual(3);
    for (const moreBtn of trailMoreButtons.slice(0, 3)) {
      await user.click(moreBtn);
      expect(screen.getByRole('menuitem', { name: /GPX/i })).toBeTruthy();
      expect(screen.getByRole('menuitem', { name: /GeoJSON/i })).toBeTruthy();
      const routeLink = screen.getByRole('menuitem', { name: /Route in Maps/i });
      expect(routeLink.getAttribute('href')).toContain('google.com/maps/dir/');
      expect(routeLink.getAttribute('href')).toContain('travelmode=walking');
      await user.click(moreBtn);
    }

    // HistoricMapTab More menu exposes corridor pin GPX & GeoJSON downloads
    const { container: mapContainer } = render(<HistoricMapTab onSelectImage={vi.fn()} />);
    await user.click(within(mapContainer).getByRole('button', { name: /More/i }));
    expect(screen.getByRole('menuitem', { name: /Export Pins \(GPX\)/i })).toBeTruthy();
    expect(screen.getByRole('menuitem', { name: /Export Pins \(GeoJSON\)/i })).toBeTruthy();
  });

  it('Feature 4: splits app-shell and trail-code chunks in vite.config, caches trail images + code chunks in sw.js PRECACHE_TRAIL, and renders truthful offline banner', async () => {
    // 1. Verify collectAppShellPrecacheAssets selects index.html entry JS/CSS and collectTrailCodePrecacheChunks selects trail lazy chunks
    const tmpDist = fs.mkdtempSync(path.join(os.tmpdir(), 'wave30-dist-'));
    tempDirs.push(tmpDist);
    const assetsDir = path.join(tmpDist, 'assets');
    fs.mkdirSync(assetsDir, { recursive: true });
    fs.writeFileSync(
      path.join(tmpDist, 'index.html'),
      '<!doctype html><html><head><link rel="stylesheet" href="/assets/index-111.css"><script type="module" src="/assets/index-222.js"></script></head><body></body></html>'
    );
    fs.writeFileSync(path.join(assetsDir, 'index-111.css'), 'body{}');
    fs.writeFileSync(path.join(assetsDir, 'index-222.js'), 'export {};');
    fs.writeFileSync(path.join(assetsDir, 'HistoricMapTab-abc123.js'), 'export {};');
    fs.writeFileSync(path.join(assetsDir, 'StoryReaderModal-def456.js'), 'export {};');
    fs.writeFileSync(path.join(assetsDir, 'leaflet-vendor-7890ab.js'), 'export {};');
    fs.writeFileSync(path.join(assetsDir, 'TimelineTab-zzz999.js'), 'export {};');

    expect(collectAppShellPrecacheAssets(tmpDist)).toEqual([
      '/assets/index-111.css',
      '/assets/index-222.js',
    ]);
    expect(collectTrailCodePrecacheChunks(tmpDist)).toEqual([
      '/assets/HistoricMapTab-abc123.js',
      '/assets/StoryReaderModal-def456.js',
      '/assets/leaflet-vendor-7890ab.js',
    ]);

    // 2. Verify public/sw.js PRECACHE_TRAIL validates same-origin /images/optimized/ only and warms TRAIL_CODE_CHUNK_URLS into APP_CACHE
    const swSource = fs
      .readFileSync(path.resolve(process.cwd(), 'public/sw.js'), 'utf8')
      .replaceAll('__BUILD_CACHE_VERSION__', 'deadbeef1234')
      .replaceAll(
        '/* __PRECACHE_TRAIL_CHUNKS__ */ []',
        JSON.stringify(['/assets/HistoricMapTab-abc123.js'])
      );

    const listeners = new Map<string, (event: unknown) => void>();
    const cacheStore = new Map<string, Map<string, unknown>>();
    const cachesMock = {
      open: async (name: string) => {
        let map = cacheStore.get(name);
        if (!map) {
          map = new Map();
          cacheStore.set(name, map);
        }
        return {
          match: async (req: string) => map.get(req),
          put: async (req: string, res: unknown) => {
            map.set(req, res);
          },
          addAll: async () => {},
          keys: async () => [...map.keys()],
        };
      },
      keys: async () => [...cacheStore.keys()],
      delete: async (k: string) => cacheStore.delete(k),
    };

    const fetchMock = vi.fn(async () => ({ ok: true, status: 200, clone: () => ({ ok: true }) }));
    const sandbox = {
      self: {
        location: { origin: 'https://example.org' },
        addEventListener: (type: string, cb: (event: unknown) => void) => listeners.set(type, cb),
        skipWaiting: async () => {},
        clients: { claim: async () => {} },
      },
      caches: cachesMock,
      fetch: fetchMock,
      URL,
      Request,
      Response,
      Set,
      Promise,
    };
    vm.runInNewContext(swSource, sandbox);

    const messageHandler = listeners.get('message');
    expect(messageHandler).toBeDefined();

    const postedMessages: unknown[] = [];
    const waitPromises: Promise<unknown>[] = [];
    messageHandler?.({
      data: {
        type: 'PRECACHE_TRAIL',
        trailId: 'trains-and-canal',
        urls: [
          '/images/optimized/sample-w800.webp',
          'https://evil.example/images/optimized/bad.webp', // cross-origin must be rejected
          '/assets/not-an-image.js', // non-optimized path must be rejected
        ],
      },
      ports: [{ postMessage: (msg: unknown) => postedMessages.push(msg) }],
      waitUntil: (p: Promise<unknown>) => waitPromises.push(p),
    });
    await Promise.all(waitPromises);

    // 1 valid image into SAVED_TRAIL_CACHE + 1 build-stamped trail code chunk into APP_CACHE
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(
      cacheStore.get('bucknall-archive-saved-trails-v1')?.has('/images/optimized/sample-w800.webp')
    ).toBe(true);
    expect(
      cacheStore.get('bucknall-archive-app-deadbeef1234')?.has('/assets/HistoricMapTab-abc123.js')
    ).toBe(true);
    expect(cacheStore.get('bucknall-archive-saved-trails-v1')?.has('/assets/not-an-image.js')).toBe(
      false
    );
    expect(postedMessages).toContainEqual(
      expect.objectContaining({
        type: 'PRECACHE_TRAIL_RESULT',
        trailId: 'trains-and-canal',
        ok: true,
        cachedCount: 1,
        totalCount: 1,
      })
    );

    // 3. Verify saveTrailForOffline caches optimized derivatives for a trail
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
      const saveResult = await saveTrailForOffline('trains-canal');
      expect(saveResult.ok).toBe(true);
      expect(capturedUrls.length).toBeGreaterThan(0);
      expect(
        capturedUrls.every((u) => u.startsWith('/images/optimized/') || u.startsWith('/audio/'))
      ).toBe(true);
    } finally {
      Object.defineProperty(globalThis, 'caches', {
        configurable: true,
        value: originalCaches,
      });
      vi.stubGlobal('fetch', originalFetch);
    }

    // 4. Verify OfflineStatusBanner renders accessible offline notice without falsely claiming saved trails are ready
    render(<OfflineStatusBanner compact />);
    const bannerText = screen.getByTestId('offline-status-banner').textContent ?? '';
    expect(bannerText).toContain('You are offline');
    expect(bannerText).not.toMatch(/saved trails.*ready/i);
  });

  it('Feature 5: persists audio tour across modal close, auto-advances stops, wires mediaSession/wakeLock, and shows 45m GPS arrival banner with 75m hysteresis', async () => {
    // Mock speechSynthesis + SpeechSynthesisUtterance
    const spokenUtterances: Array<{
      text: string;
      onend: ((ev: Event) => void) | null;
      onerror: ((ev: Event) => void) | null;
    }> = [];
    const speakMock = vi.fn((utt) => {
      spokenUtterances.push(utt);
    });
    const cancelMock = vi.fn();

    class MockUtterance {
      text: string;
      rate = 1;
      lang = '';
      voice: SpeechSynthesisVoice | null = null;
      onend: ((ev: Event) => void) | null = null;
      onerror: ((ev: Event) => void) | null = null;
      constructor(text: string) {
        this.text = text;
      }
    }
    vi.stubGlobal('SpeechSynthesisUtterance', MockUtterance);
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: {
        speak: speakMock,
        cancel: cancelMock,
        getVoices: () => [{ lang: 'en-GB', name: 'UK English' } as SpeechSynthesisVoice],
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      },
    });

    // Mock navigator.mediaSession and navigator.wakeLock
    const setActionHandlerMock = vi.fn();
    Object.defineProperty(navigator, 'mediaSession', {
      configurable: true,
      value: {
        metadata: null,
        playbackState: 'none',
        setActionHandler: setActionHandlerMock,
      },
    });
    const wakeLockReleaseMock = vi.fn(async () => {});
    const wakeLockRequestMock = vi.fn(async () => ({ release: wakeLockReleaseMock }));
    Object.defineProperty(navigator, 'wakeLock', {
      configurable: true,
      value: { request: wakeLockRequestMock },
    });

    const user = userEvent.setup();
    const trailStories = ENRICHED_LOCAL_STORIES.filter((s) => s.adventureId === 'trains-canal');
    const onOpenStory = vi.fn();
    const onClose = vi.fn();

    const { rerender } = render(
      <PersistentAudioHarness
        modalOpen={true}
        stories={trailStories}
        onClose={onClose}
        onOpenStory={onOpenStory}
      />
    );
    await user.click(screen.getByRole('button', { name: 'Play read-aloud' }));
    expect(speakMock).toHaveBeenCalledTimes(1);
    expect(setActionHandlerMock).toHaveBeenCalledWith('play', expect.any(Function));
    expect(wakeLockRequestMock).toHaveBeenCalledWith('screen');

    // Close modal -> speech must NOT be cancelled; mini-player takes over
    cancelMock.mockClear();
    await user.click(screen.getByRole('button', { name: 'Close story' }));
    expect(cancelMock).not.toHaveBeenCalled();

    rerender(
      <PersistentAudioHarness
        modalOpen={false}
        stories={trailStories}
        onClose={onClose}
        onOpenStory={onOpenStory}
      />
    );
    const miniPlayer = screen.getByTestId('audio-tour-mini-player');
    expect(miniPlayer.textContent).toContain(trailStories[0].title);

    // Enable Auto-advance and finish every segment of stop 1 -> should auto-advance to stop 2
    await user.click(screen.getByRole('button', { name: 'Auto-advance off' }));
    const totalSegments = buildStorySpeechSegments(trailStories[0]).length;
    for (let i = 0; i < totalSegments; i += 1) {
      act(() => {
        spokenUtterances[spokenUtterances.length - 1].onend?.(new Event('end'));
      });
    }

    await waitFor(() => {
      expect(screen.getByTestId('audio-tour-mini-player').textContent).toContain(
        trailStories[1].title
      );
    });

    // Test 45m GPS arrival banner with 75m hysteresis in HistoricMapTab
    let geoSuccessCb: ((pos: GeolocationPosition) => void) | null = null;
    watchPositionMock.mockImplementation((success: (pos: GeolocationPosition) => void) => {
      geoSuccessCb = success;
      return 77;
    });
    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: {
        watchPosition: watchPositionMock,
        clearWatch: clearWatchMock,
      },
    });

    const targetLandmark = MAP_LANDMARKS.find((lm) => lm.id === trailStories[0].landmarkId);
    if (!targetLandmark) throw new Error('Expected matching landmark for first trail story');
    render(
      <AudioTourProvider>
        <HistoricMapTab onSelectImage={vi.fn()} />
      </AudioTourProvider>
    );

    await user.click(screen.getByRole('button', { name: /Locate Me/i }));
    expect(watchPositionMock).toHaveBeenCalled();

    // Emit position right at the landmark (< 45m) -> arrival banner appears
    act(() => {
      geoSuccessCb?.({
        coords: {
          latitude: targetLandmark.lat,
          longitude: targetLandmark.lon,
          accuracy: 10,
          altitude: null,
          altitudeAccuracy: null,
          heading: null,
          speed: null,
        },
        timestamp: Date.now(),
      } as GeolocationPosition);
    });

    const arrivalBanner = await screen.findByTestId('gps-arrival-banner');
    expect(arrivalBanner.textContent).toContain(targetLandmark.shortTitle);
    expect(screen.getByRole('button', { name: /Play Audio/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /Stamp Passport/i })).toBeTruthy();

    // Dismiss banner; staying within 75m should NOT re-trigger banner
    await user.click(
      within(arrivalBanner).getByRole('button', { name: 'Dismiss arrival notification' })
    );
    expect(screen.queryByTestId('gps-arrival-banner')).toBeNull();

    act(() => {
      geoSuccessCb?.({
        coords: {
          latitude: targetLandmark.lat + 0.0001,
          longitude: targetLandmark.lon,
          accuracy: 10,
          altitude: null,
          altitudeAccuracy: null,
          heading: null,
          speed: null,
        },
        timestamp: Date.now(),
      } as GeolocationPosition);
    });
    expect(screen.queryByTestId('gps-arrival-banner')).toBeNull();

    vi.unstubAllGlobals();
  });

  it('Wave 43: renders exactly one truthful OfflineStatusBanner in App on Explore and Historic Map when offline', async () => {
    const user = userEvent.setup();
    const originalOnLine = navigator.onLine;
    Object.defineProperty(navigator, 'onLine', { configurable: true, value: false });

    try {
      render(<App />);
      const exploreBanners = await screen.findAllByTestId('offline-status-banner');
      expect(exploreBanners).toHaveLength(1);
      expect(exploreBanners[0].textContent).toMatch(/No trails are saved for offline use yet/i);
      expect(exploreBanners[0].textContent).not.toMatch(/saved trail.*ready/i);

      // Switch to Historic Map tab and verify still exactly one offline banner
      const mapTabs = screen.getAllByRole('tab', { name: /^Map$/i });
      await user.click(mapTabs[0]);
      await waitFor(() => {
        expect(screen.getAllByTestId('offline-status-banner')).toHaveLength(1);
      });
    } finally {
      Object.defineProperty(navigator, 'onLine', { configurable: true, value: originalOnLine });
    }
  });
});
