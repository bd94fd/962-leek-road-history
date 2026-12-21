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
    availableVoices: [],
    preferredVoiceURI: null,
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
    setPreferredVoice: vi.fn(),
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

  it('renders a calm default mobile Map with only 1900 vs Today, Walk, and More map tools', async () => {
    restoreMatchMedia = stubMobileViewport(true);
    const user = userEvent.setup();

    render(<HistoricMapTab onSelectImage={vi.fn()} onOpenStory={vi.fn()} />);

    const toolbar = screen.getByTestId('mobile-map-toolbar');
    const eraToggle = within(toolbar).getByRole('group', { name: '1900 vs Today map view' });
    const map1900Btn = within(eraToggle).getByRole('button', { name: '1900 Map' });
    const todayBtn = within(eraToggle).getByRole('button', { name: 'Today' });

    expect(map1900Btn.getAttribute('aria-pressed')).toBe('true');
    expect(todayBtn.getAttribute('aria-pressed')).toBe('false');
    expect(within(toolbar).getByRole('button', { name: /Walk/i })).toBeTruthy();
    expect(within(toolbar).getByRole('button', { name: 'More map tools' })).toBeTruthy();

    // No stacked theme pills, desktop metadata rail, directories, or open pin card on default load
    expect(screen.queryByRole('group', { name: 'Filter map pins by local theme' })).toBeNull();
    expect(
      screen.queryByRole('complementary', { name: 'Selected map landmark details' })
    ).toBeNull();
    expect(screen.queryByTestId('mobile-map-pin-card')).toBeNull();
    expect(screen.queryByTestId('mobile-map-tools-drawer')).toBeNull();

    // Switching cleanly between 1900 Map and Today
    await user.click(todayBtn);
    expect(todayBtn.getAttribute('aria-pressed')).toBe('true');
    expect(map1900Btn.getAttribute('aria-pressed')).toBe('false');

    await user.click(map1900Btn);
    expect(map1900Btn.getAttribute('aria-pressed')).toBe('true');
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

  it('opens the More map tools drawer on mobile with filters, comparison modes, advanced layers, and directory access', async () => {
    restoreMatchMedia = stubMobileViewport(true);
    const user = userEvent.setup();

    render(<HistoricMapTab onSelectImage={vi.fn()} onOpenStory={vi.fn()} />);

    const toolsBtn = screen.getByRole('button', { name: 'More map tools' });
    expect(toolsBtn.getAttribute('aria-expanded')).toBe('false');
    await user.click(toolsBtn);

    const drawer = screen.getByTestId('mobile-map-tools-drawer');
    expect(toolsBtn.getAttribute('aria-expanded')).toBe('true');

    // Theme filters & comparison modes are tucked cleanly inside the drawer
    expect(
      within(drawer).getByRole('group', { name: 'Filter map pins by local theme' })
    ).toBeTruthy();
    expect(within(drawer).getByRole('button', { name: 'Split Curtain' })).toBeTruthy();
    expect(within(drawer).getByRole('button', { name: 'Spyglass Lens' })).toBeTruthy();
    expect(within(drawer).getByRole('button', { name: 'Side-by-Side Dual Panes' })).toBeTruthy();

    // Advanced geology, boreholes & heritage layers expand cleanly inside the drawer
    const advancedBtn = within(drawer).getByRole('button', {
      name: /Coal Seams, Boreholes & Heritage Layers/i,
    });
    await user.click(advancedBtn);
    expect(within(drawer).getByRole('button', { name: /Ground Boreholes/i })).toBeTruthy();
    expect(within(drawer).getByRole('button', { name: /Statutory Heritage/i })).toBeTruthy();

    // Directory list is tucked behind a collapsible disclosure inside the drawer
    const browseBtn = within(drawer).getByRole('button', {
      name: /Browse all places & records/i,
    });
    await user.click(browseBtn);
    expect(within(drawer).getByLabelText('Filter corridor landmarks')).toBeTruthy();

    // Closing the drawer returns cleanly to the map
    await user.click(within(drawer).getByRole('button', { name: 'Close map tools' }));
    expect(screen.queryByTestId('mobile-map-tools-drawer')).toBeNull();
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
