import { act, cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AudioTourContext, type AudioTourContextValue } from '../contexts/audioTourTypes';
import { ENRICHED_LOCAL_STORIES } from '../data/localStories';
import { MAP_LANDMARKS } from '../data/mapData';

const leafletState = vi.hoisted(() => ({
  tileLayerInstances: [] as import('./HistoricMapTab.testUtils').TileLayerRecord[],
  imageOverlayInstances: [] as import('./HistoricMapTab.testUtils').ImageOverlayRecord[],
  wmsLayerInstances: [] as import('./HistoricMapTab.testUtils').WmsLayerRecord[],
  markerInstances: [] as import('./HistoricMapTab.testUtils').MarkerRecord[],
  polylineInstances: [] as import('./HistoricMapTab.testUtils').PolylineRecord[],
  mapHandlers: {} as Record<string, ((event?: unknown) => void)[]>,
  markerMock: vi.fn(),
  setViewMock: vi.fn(),
  panToMock: vi.fn(),
  fitBoundsMock: vi.fn(),
  invalidateSizeMock: vi.fn(),
  removeMapMock: vi.fn(),
  removeLayerMock: vi.fn(),
  markersClearLayersMock: vi.fn(),
  getZoomMock: vi.fn(() => 16),
  getSizeMock: vi.fn(() => ({ x: 390, y: 560 })),
  containerPointToLayerPointMock: vi.fn((pt: [number, number] | { x: number; y: number }) => {
    const x = Array.isArray(pt) ? pt[0] : pt.x;
    const y = Array.isArray(pt) ? pt[1] : pt.y;
    return { x, y };
  }),
  latLngToContainerPointMock: vi.fn((latlng: [number, number] | { lat: number; lng: number }) => {
    const lat = Array.isArray(latlng) ? latlng[0] : latlng.lat;
    const lng = Array.isArray(latlng) ? latlng[1] : latlng.lng;
    return {
      x: Math.round((lng + 2.15276) * 50000 + 320),
      y: Math.round((53.02656 - lat) * 80000 + 240),
    };
  }),
}));

vi.mock('leaflet', async () => {
  const { createLeafletModuleMock } = await import('./HistoricMapTab.testUtils');
  return createLeafletModuleMock(leafletState);
});

import HistoricMapTab from './HistoricMapTab';
import { resetLeafletMockState } from './HistoricMapTab.testUtils';

function stubMobileViewport(matchesMobile: boolean) {
  const originalMatchMedia = window.matchMedia;
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches:
      query === '(max-width: 767px)'
        ? matchesMobile
        : query === '(min-width: 768px)'
          ? !matchesMobile
          : false,
    media: query,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }));
  return () => {
    window.matchMedia = originalMatchMedia;
  };
}

function createMockAudioContext(
  overrides: Partial<AudioTourContextValue> = {}
): AudioTourContextValue {
  return {
    speechAvailable: true,
    isPlaying: false,
    isPaused: false,
    speechRate: 1,
    speechError: null,
    activeStory: null,
    activeGuidedStop: null,
    queueStoryIds: [],
    autoAdvance: false,
    narratorVoice: 'female',
    playbackBackend: 'neural',
    hasPrev: false,
    hasNext: false,
    currentSegmentIndex: 0,
    totalSegments: 0,
    playStory: vi.fn(),
    playStoryById: vi.fn().mockResolvedValue(true),
    playGuidedStop: vi.fn().mockResolvedValue(true),
    togglePlayPause: vi.fn(),
    toggleMiniPlayPause: vi.fn(),
    cycleSpeechRate: vi.fn(),
    toggleAutoAdvance: vi.fn(),
    setAutoAdvance: vi.fn(),
    setNarratorVoice: vi.fn(),
    seekToSegment: vi.fn(),
    primeAudioForHandsFree: vi.fn(),
    skipPrevious: vi.fn(),
    skipNext: vi.fn(),
    retryLastSpeech: vi.fn().mockResolvedValue(true),
    stopSpeech: vi.fn(),
    registerStoryAdvanceListener: vi.fn(),
    ...overrides,
  };
}

describe('Simplified Mobile Map experience (< 768px)', () => {
  let restoreMatchMedia: (() => void) | null = null;

  beforeEach(() => {
    for (const m of leafletState.markerInstances) {
      m.element.remove();
    }
    resetLeafletMockState(leafletState);
    localStorage.clear();
  });

  afterEach(() => {
    cleanup();
    restoreMatchMedia?.();
    restoreMatchMedia = null;
    vi.restoreAllMocks();
  });

  it('renders a calm default mobile Map with only Historic era vs Today, Spyglass, and Eras and fade controls', async () => {
    restoreMatchMedia = stubMobileViewport(true);
    const user = userEvent.setup();

    render(<HistoricMapTab onSelectImage={vi.fn()} onOpenStory={vi.fn()} />);

    const toolbar = screen.getByTestId('mobile-map-toolbar');
    const toolbarButtons = within(toolbar).getAllByRole('button');
    expect(toolbarButtons).toHaveLength(3);

    const eraToggleBtn = within(toolbar).getByRole('button', { name: /Switch to Today map/i });
    expect(eraToggleBtn.getAttribute('aria-pressed')).toBe('true');
    expect(eraToggleBtn.textContent).toContain('1900 Map');
    expect(within(toolbar).getByRole('button', { name: 'Spyglass lens' })).toBeTruthy();
    expect(within(toolbar).getByRole('button', { name: 'Eras and fade controls' })).toBeTruthy();

    // No stacked theme pills, desktop metadata rail, directories, or open pin card on default load
    expect(screen.queryByRole('group', { name: 'Filter map pins by local theme' })).toBeNull();
    expect(
      screen.queryByRole('complementary', { name: 'Selected map landmark details' })
    ).toBeNull();
    expect(screen.queryByTestId('mobile-map-pin-card')).toBeNull();
    expect(screen.queryByTestId('mobile-map-tools-drawer')).toBeNull();

    // Switching cleanly between 1900 Map and Today via the consolidated era toggle pill
    await user.click(eraToggleBtn);
    expect(eraToggleBtn.getAttribute('aria-pressed')).toBe('false');
    expect(eraToggleBtn.textContent).toContain('Today');

    await user.click(eraToggleBtn);
    expect(eraToggleBtn.getAttribute('aria-pressed')).toBe('true');
    expect(eraToggleBtn.textContent).toContain('1900 Map');
  });

  it('opens a calm pin bottom card on mobile pin tap with photo, single sentence, Read the story, and Listen', async () => {
    restoreMatchMedia = stubMobileViewport(true);
    const user = userEvent.setup();
    const onOpenStory = vi.fn();
    const audioCtx = createMockAudioContext();

    render(
      <AudioTourContext value={audioCtx}>
        <HistoricMapTab onSelectImage={vi.fn()} onOpenStory={onOpenStory} />
      </AudioTourContext>
    );

    // Find a pin with a linked story
    const targetStory = ENRICHED_LOCAL_STORIES[0];
    const targetLandmark = MAP_LANDMARKS.find((lm) => lm.id === targetStory.landmarkId);
    expect(targetLandmark).toBeDefined();
    const targetMarker = leafletState.markerInstances.find(
      (m) => m.options?.title === targetLandmark?.title
    );
    expect(targetMarker).toBeDefined();

    act(() => {
      for (const handler of targetMarker?.handlers.click ?? []) {
        handler();
      }
    });

    const pinCard = screen.getByTestId('mobile-map-pin-card');
    expect(pinCard).toBeTruthy();
    expect(within(pinCard).getByRole('heading', { level: 3 })).toBeTruthy();
    expect(pinCard.querySelector('img')).toBeTruthy();

    // Read the story action works
    const readBtn = within(pinCard).getByRole('button', { name: 'Read the story' });
    await user.click(readBtn);
    expect(onOpenStory).toHaveBeenCalledTimes(1);

    // Listen action wires cleanly to British Midlands AudioTourContext
    const listenBtn = within(pinCard).getByTestId('mobile-pin-listen-btn');
    expect(listenBtn.textContent).toContain('Listen');
    await user.click(listenBtn);
    expect(audioCtx.togglePlayPause).toHaveBeenCalledTimes(1);
    expect(audioCtx.togglePlayPause).toHaveBeenCalledWith(
      expect.objectContaining({ id: targetStory.id }),
      expect.any(Array)
    );

    // Tapping empty map space dismisses the pin card cleanly without dropping a What's Here spatial card
    act(() => {
      for (const handler of leafletState.mapHandlers.click ?? []) {
        handler({ latlng: { lat: 53.0265, lng: -2.1527 } });
      }
    });
    expect(screen.queryByTestId('mobile-map-pin-card')).toBeNull();
    expect(screen.queryByTestId('coordinate-pin-card')).toBeNull();
  });

  it('opens the Eras and fade controls drawer on mobile with filters, comparison modes, and directory access', async () => {
    restoreMatchMedia = stubMobileViewport(true);
    const user = userEvent.setup();

    render(<HistoricMapTab onSelectImage={vi.fn()} onOpenStory={vi.fn()} />);

    const toolsBtn = screen.getByRole('button', { name: 'Eras and fade controls' });
    expect(toolsBtn.getAttribute('aria-expanded')).toBe('false');
    await user.click(toolsBtn);

    const drawer = screen.getByTestId('mobile-map-tools-drawer');
    expect(toolsBtn.getAttribute('aria-expanded')).toBe('true');

    // Theme filters & comparison modes (Fade + Spyglass only; legacy Split/Dual removed)
    expect(
      within(drawer).getByRole('group', { name: 'Filter map pins by local theme' })
    ).toBeTruthy();
    expect(within(drawer).getByRole('button', { name: 'Fade Slider' })).toBeTruthy();
    expect(within(drawer).getByRole('button', { name: 'Spyglass Lens' })).toBeTruthy();
    expect(within(drawer).queryByRole('button', { name: 'Split Curtain' })).toBeNull();
    expect(within(drawer).queryByRole('button', { name: 'Side-by-Side Dual Panes' })).toBeNull();

    // Directory list is tucked behind a collapsible disclosure inside the drawer
    const browseBtn = within(drawer).getByRole('button', {
      name: /Browse all places/i,
    });
    await user.click(browseBtn);
    expect(within(drawer).getByRole('list')).toBeTruthy();

    // Closing the drawer returns cleanly to the map
    await user.click(within(drawer).getByRole('button', { name: 'Done' }));
    expect(screen.queryByTestId('mobile-map-tools-drawer')).toBeNull();

    // Mobile Eras button preserves accessible name without active filters and includes count when Spyglass is active
    expect(screen.getByRole('button', { name: 'Eras and fade controls' })).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Spyglass lens' }));
    expect(screen.getByRole('button', { name: /Eras and fade controls\s+1 active/i })).toBeTruthy();
  });

  it('closes the mobile Tools drawer when Spyglass is activated, exposes on-map S/M/L + Swap + Exit controls, and re-projects Spyglass clip-path on Leaflet move/zoom', async () => {
    restoreMatchMedia = stubMobileViewport(true);
    const user = userEvent.setup();

    let panOffsetX = 0;
    let panOffsetY = 0;
    leafletState.containerPointToLayerPointMock?.mockImplementation(
      (pt: [number, number] | { x: number; y: number }) => {
        const x = Array.isArray(pt) ? pt[0] : pt.x;
        const y = Array.isArray(pt) ? pt[1] : pt.y;
        return { x: x + panOffsetX, y: y + panOffsetY };
      }
    );

    render(<HistoricMapTab onSelectImage={vi.fn()} onOpenStory={vi.fn()} />);

    // Open mobile Tools drawer and activate Spyglass Lens
    await user.click(screen.getByRole('button', { name: 'Eras and fade controls' }));
    const drawer = screen.getByTestId('mobile-map-tools-drawer');
    await user.click(within(drawer).getByRole('button', { name: 'Spyglass Lens' }));

    // Drawer auto-closes so Spyglass is immediately visible on the map
    expect(screen.queryByTestId('mobile-map-tools-drawer')).toBeNull();
    expect(screen.getByTestId('spyglass-lens-overlay')).toBeTruthy();
    const interior = screen.getByTestId('spyglass-lens-interior');
    const rim = screen.getByTestId('spyglass-lens-rim');
    const handle = screen.getByTestId('spyglass-lens-handle');
    expect(interior).toBeTruthy();
    expect(rim).toBeTruthy();
    expect(handle).toBeTruthy();

    // Drag-lock: touchstart and mousedown on interior, rim, and handle must stop propagation to Leaflet
    for (const el of [interior, rim, handle]) {
      for (const eventName of ['touchstart', 'mousedown'] as const) {
        const evt = new Event(eventName, { bubbles: true, cancelable: true });
        const stopPropSpy = vi.spyOn(evt, 'stopPropagation');
        el.dispatchEvent(evt);
        expect(
          stopPropSpy,
          `Expected ${eventName} on ${el.getAttribute('data-testid')} to call stopPropagation()`
        ).toHaveBeenCalled();
      }
    }

    // Compact mobile comparison bar renders with S/M/L presets, Swap, and Exit
    const mobileBar = screen.getByTestId('mobile-comparison-bar');
    expect(within(mobileBar).getByText('Spyglass')).toBeTruthy();
    expect(within(mobileBar).getByRole('group', { name: 'Spyglass lens size' })).toBeTruthy();
    expect(within(mobileBar).getByRole('button', { name: 'Swap comparison layers' })).toBeTruthy();
    const exitBtn = within(mobileBar).getByRole('button', { name: 'Exit comparison mode' });
    expect(exitBtn).toBeTruthy();

    // Verify Spyglass clip-path updates when Leaflet pans (move) or zooms (zoomend)
    const historicTile =
      leafletState.tileLayerInstances[leafletState.tileLayerInstances.length - 1];
    const clipBeforePan = historicTile.container.style.clipPath;
    expect(clipBeforePan).toMatch(/^circle\(/);

    panOffsetX = 120;
    panOffsetY = -80;
    act(() => {
      for (const handler of leafletState.mapHandlers.move ?? []) {
        handler();
      }
    });
    const clipAfterPan = historicTile.container.style.clipPath;
    expect(clipAfterPan).toMatch(/^circle\(/);
    expect(clipAfterPan).not.toBe(clipBeforePan);

    panOffsetX = 45;
    panOffsetY = 60;
    act(() => {
      for (const handler of leafletState.mapHandlers.zoomend ?? []) {
        handler();
      }
    });
    const clipAfterZoom = historicTile.container.style.clipPath;
    expect(clipAfterZoom).toMatch(/^circle\(/);
    expect(clipAfterZoom).not.toBe(clipAfterPan);

    // Exiting comparison mode returns to standard fade view and hides the mobile comparison bar
    await user.click(exitBtn);
    expect(screen.queryByTestId('mobile-comparison-bar')).toBeNull();
    expect(screen.queryByTestId('spyglass-lens-overlay')).toBeNull();
  });

  it('preserves full desktop Map toolbar, theme pills, and right rail at >= 768px', () => {
    restoreMatchMedia = stubMobileViewport(false);

    render(<HistoricMapTab onSelectImage={vi.fn()} onOpenStory={vi.fn()} />);

    expect(screen.queryByTestId('mobile-map-toolbar')).toBeNull();
    expect(screen.queryByTestId('mobile-map-pin-card')).toBeNull();
    expect(screen.getByRole('group', { name: 'Filter map pins by local theme' })).toBeTruthy();
    expect(
      screen.getByRole('complementary', { name: 'Selected map landmark details' })
    ).toBeTruthy();
  });
});
