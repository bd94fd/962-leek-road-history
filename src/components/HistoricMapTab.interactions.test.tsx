import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { BGS_BOREHOLES, MAP_LANDMARKS, STATUTORY_HERITAGE_RECORDS } from '../data/mapData';
import { SOURCES } from '../data/sources';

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

const {
  tileLayerInstances,
  markerInstances,
  polylineInstances,
  setViewMock,
  fitBoundsMock,
  markersClearLayersMock,
} = leafletState;

vi.mock('leaflet', async () => {
  const { createLeafletModuleMock } = await import('./HistoricMapTab.testUtils');
  return createLeafletModuleMock(leafletState);
});

import HistoricMapTab from './HistoricMapTab';
import { resetLeafletMockState } from './HistoricMapTab.testUtils';

describe('HistoricMapTab component — interactions, trails & accessibility', () => {
  beforeEach(() => {
    for (const m of markerInstances) {
      m.element.remove();
    }
    resetLeafletMockState(leafletState);
    localStorage.clear();
  });

  it('switches to Split Curtain mode with dynamic overlay/base labels, clip-path, and full keyboard/ARIA slider controls', async () => {
    const user = userEvent.setup();
    render(<HistoricMapTab onSelectImage={vi.fn()} />);
    const moreToolsBtn = screen.queryByRole('button', { name: /More map tools/i });
    if (moreToolsBtn?.getAttribute('aria-expanded') === 'false') fireEvent.click(moreToolsBtn);

    const splitToggle = screen.getByRole('button', { name: 'Split Curtain' });
    await user.click(splitToggle);
    expect(splitToggle.getAttribute('aria-pressed')).toBe('true');

    // Floating labels & accessible slider handle reflect active historic overlay + base layer
    const curtainOverlay = screen.getByTestId('split-curtain-overlay');
    expect(within(curtainOverlay).getByText('OS 6-inch (1888–1913)')).toBeTruthy();
    expect(within(curtainOverlay).getByText('Street Map')).toBeTruthy();

    const curtainSlider = screen.getByRole('slider', {
      name: 'Compare OS 6-inch (1888–1913) and Street Map',
    });
    expect(curtainSlider.getAttribute('aria-valuemin')).toBe('0');
    expect(curtainSlider.getAttribute('aria-valuemax')).toBe('100');
    expect(curtainSlider.getAttribute('aria-valuenow')).toBe('50');

    const historicTile = tileLayerInstances[tileLayerInstances.length - 1];
    expect(historicTile.opacity).toBe(1);
    expect(historicTile.container.style.clipPath).toBe('inset(0 50% 0 0)');

    // Keyboard navigation updates aria-valuenow and clip-path
    curtainSlider.focus();
    await user.keyboard('{ArrowRight}');
    expect(curtainSlider.getAttribute('aria-valuenow')).toBe('55');
    expect(historicTile.container.style.clipPath).toBe('inset(0 45% 0 0)');

    await user.keyboard('{ArrowLeft}');
    expect(curtainSlider.getAttribute('aria-valuenow')).toBe('50');

    await user.keyboard('{End}');
    expect(curtainSlider.getAttribute('aria-valuenow')).toBe('100');
    expect(historicTile.container.style.clipPath).toBe('inset(0 0% 0 0)');

    await user.keyboard('{Home}');
    expect(curtainSlider.getAttribute('aria-valuenow')).toBe('0');
    expect(historicTile.container.style.clipPath).toBe('inset(0 100% 0 0)');

    // Switching back to Fade Slider clears clip-path
    await user.click(screen.getByRole('button', { name: 'Fade Slider' }));
    expect(screen.queryByTestId('split-curtain-overlay')).toBeNull();
    expect(historicTile.container.style.clipPath).toBe('');
  });

  it('draws a dashed trail polyline, numbered stop pins, Stop X of Y card, Spotted toggle, and Next Stop navigation when a Walking Adventure trail is selected', async () => {
    const user = userEvent.setup();
    const onOpenStory = vi.fn();

    render(<HistoricMapTab onSelectImage={vi.fn()} onOpenStory={onOpenStory} />);
    const moreToolsBtn = screen.queryByRole('button', { name: /More map tools/i });
    if (moreToolsBtn?.getAttribute('aria-expanded') === 'false') fireEvent.click(moreToolsBtn);

    await user.click(screen.getByRole('button', { name: /Layers & Filters/i }));
    const trailBtn = screen.getByRole('button', { name: /Trains & Canal Walk \(10\)/i });
    await user.click(trailBtn);
    expect(trailBtn.getAttribute('aria-pressed')).toBe('true');

    // Dashed polyline in Canal Teal (#1F5E5B) and fitBounds called
    const trailLine = polylineInstances.find((p) => p.options.dashArray === '8 8');
    expect(trailLine).toBeDefined();
    expect(trailLine?.options.color).toBe('#1F5E5B');
    expect(trailLine?.coords).toHaveLength(10);
    expect(fitBoundsMock).toHaveBeenCalled();

    // Stop card shows STOP 9 OF 10 (962 Leek Road is selected by default and is now stop 9 of Trains & Canal Walk), Mark Spotted toggle, Read & Listen, and Next Stop
    const inspector = screen.getByRole('complementary', { name: 'Selected map landmark details' });
    expect(within(inspector).getByText(/STOP 9 OF 10/i)).toBeTruthy();

    const stampBtn = within(inspector).getByRole('button', { name: /Mark Spotted/i });
    await user.click(stampBtn);
    expect(within(inspector).getByRole('button', { name: /Spotted ✓/i })).toBeTruthy();

    await user.click(within(inspector).getByRole('button', { name: /Read the story/i }));
    expect(onOpenStory).toHaveBeenCalledTimes(1);

    await user.click(within(inspector).getByRole('button', { name: /Next Stop/i }));
    expect(within(inspector).getByText(/STOP 10 OF 10/i)).toBeTruthy();
  });

  it('handles Locate Me geolocation success and friendly denial/unsupported fallback', async () => {
    const user = userEvent.setup();
    const originalGeolocation = navigator.geolocation;

    try {
      // 1. Unsupported browser fallback
      Object.defineProperty(navigator, 'geolocation', {
        configurable: true,
        value: undefined,
      });

      render(<HistoricMapTab onSelectImage={vi.fn()} />);
      const moreToolsBtn = screen.queryByRole('button', { name: /More map tools/i });
      if (moreToolsBtn?.getAttribute('aria-expanded') === 'false') fireEvent.click(moreToolsBtn);
      const locateBtn = screen.getByRole('button', { name: 'Locate me on the map' });
      await user.click(locateBtn);
      expect(screen.getByText(/Location isn’t available in this browser/i)).toBeTruthy();

      // 2. Permission denied fallback
      Object.defineProperty(navigator, 'geolocation', {
        configurable: true,
        value: {
          getCurrentPosition: vi.fn((_ok, err) => err({ code: 1 })),
        },
      });
      await user.click(locateBtn);
      expect(screen.getByText(/Location access was declined/i)).toBeTruthy();

      // 3. Success places "You are here" marker and pans map
      setViewMock.mockClear();
      Object.defineProperty(navigator, 'geolocation', {
        configurable: true,
        value: {
          getCurrentPosition: vi.fn((ok) =>
            ok({ coords: { latitude: 53.0271, longitude: -2.1531 } })
          ),
        },
      });
      await user.click(locateBtn);
      expect(screen.getByText(/Showing your location on the map/i)).toBeTruthy();
      expect(setViewMock).toHaveBeenCalledWith([53.0271, -2.1531], expect.any(Number), {
        animate: expect.any(Boolean),
      });
    } finally {
      Object.defineProperty(navigator, 'geolocation', {
        configurable: true,
        value: originalGeolocation,
      });
    }
  });

  it('supports keyboard activation (Enter/Space) and roving tabindex (ArrowRight/Home/End) on map markers without rebuilding markers', () => {
    render(<HistoricMapTab onSelectImage={vi.fn()} />);
    const moreToolsBtn = screen.queryByRole('button', { name: /More map tools/i });
    if (moreToolsBtn?.getAttribute('aria-expanded') === 'false') fireEvent.click(moreToolsBtn);

    expect(markerInstances.length).toBe(MAP_LANDMARKS.length);
    expect(markerInstances[0].options.keyboard).toBe(false);
    expect(markerInstances[0].element.getAttribute('role')).toBe('button');
    expect(markerInstances[0].element.getAttribute('tabindex')).toBe('0');
    expect(markerInstances[1].element.getAttribute('tabindex')).toBe('-1');

    markersClearLayersMock.mockClear();

    // ArrowRight moves roving tabindex & focus from marker 0 to marker 1
    const arrowRightEvt = new KeyboardEvent('keydown', { key: 'ArrowRight', cancelable: true });
    act(() => {
      markerInstances[0].handlers.keydown?.forEach((cb) => {
        cb({ originalEvent: arrowRightEvt });
      });
    });
    expect(arrowRightEvt.defaultPrevented).toBe(true);
    expect(markerInstances[1].element.getAttribute('tabindex')).toBe('0');
    expect(markerInstances[0].element.getAttribute('tabindex')).toBe('-1');
    expect(document.activeElement).toBe(markerInstances[1].element);
    expect(markerInstances[1].openTooltip).toHaveBeenCalled();

    // Space activates marker 1 and updates the inspector without clearing markers
    const spaceEvt = new KeyboardEvent('keydown', { key: ' ', cancelable: true });
    act(() => {
      markerInstances[1].handlers.keydown?.forEach((cb) => {
        cb({ originalEvent: spaceEvt });
      });
    });
    expect(spaceEvt.defaultPrevented).toBe(true);
    expect(markersClearLayersMock).not.toHaveBeenCalled();
    const inspector = screen.getByRole('complementary', { name: 'Selected map landmark details' });
    expect(
      within(inspector).getByRole('heading', { level: 3, name: MAP_LANDMARKS[1].title })
    ).toBeTruthy();

    // End jumps to the last marker, Home returns to the first
    const endEvt = new KeyboardEvent('keydown', { key: 'End', cancelable: true });
    act(() => {
      markerInstances[1].handlers.keydown?.forEach((cb) => {
        cb({ originalEvent: endEvt });
      });
    });
    const lastIdx = MAP_LANDMARKS.length - 1;
    expect(document.activeElement).toBe(markerInstances[lastIdx].element);
    expect(markerInstances[lastIdx].element.getAttribute('tabindex')).toBe('0');
  });

  it('exposes pin filter group semantics and focuses landmark heading with live announcement when selecting from directory', async () => {
    const user = userEvent.setup();
    render(<HistoricMapTab onSelectImage={vi.fn()} />);
    const moreToolsBtn = screen.queryByRole('button', { name: /More map tools/i });
    if (moreToolsBtn?.getAttribute('aria-expanded') === 'false') fireEvent.click(moreToolsBtn);

    await user.click(screen.getByRole('button', { name: /Layers & Filters/i }));
    const pinGroup = screen.getByRole('group', { name: 'Map pin category filters' });
    expect(pinGroup).toBeTruthy();

    const targetLandmark = MAP_LANDMARKS[2];
    const directoryList = screen.getByRole('list');
    const dirBtn = within(directoryList).getByRole('button', {
      name: new RegExp(targetLandmark.shortTitle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'),
    });
    await user.click(dirBtn);

    const inspector = screen.getByRole('complementary', { name: 'Selected map landmark details' });
    const heading = within(inspector).getByRole('heading', {
      level: 3,
      name: targetLandmark.title,
    });
    expect(heading.getAttribute('tabindex')).toBe('-1');
    await waitFor(() => {
      expect(document.activeElement).toBe(heading);
    });

    const statuses = screen.getAllByRole('status');
    expect(
      statuses.some((el) => el.textContent?.includes(`Selected ${targetLandmark.title}`))
    ).toBe(true);
  });

  it('uses plain editorial map labels, aligned category pin counts summing to MAP_LANDMARKS.length, and inline keyword filtering', async () => {
    const user = userEvent.setup();
    render(<HistoricMapTab onSelectImage={vi.fn()} />);
    const moreToolsBtn = screen.queryByRole('button', { name: /More map tools/i });
    if (moreToolsBtn?.getAttribute('aria-expanded') === 'false') fireEvent.click(moreToolsBtn);

    await user.click(screen.getByRole('button', { name: /Layers & Filters/i }));

    // Plain editorial labels (no raw GIS acronyms)
    const baseSelect = document.getElementById('historic-base-select') as HTMLSelectElement;
    expect(baseSelect.textContent).toContain('OpenStreetMap Standard');
    expect(screen.queryByRole('group', { name: 'Modern base layer' })).toBeNull();
    expect(screen.queryByText(/OSM Street/i)).toBeNull();
    expect(screen.queryByText(/Live BGS WMS/i)).toBeNull();
    expect(screen.queryByText(/No WMS/i)).toBeNull();

    // Category filter pill counts sum cleanly to MAP_LANDMARKS.length
    const pinGroup = screen.getByRole('group', { name: 'Map pin category filters' });
    const pinButtons = within(pinGroup).getAllByRole('button');
    const categoryButtons = pinButtons.slice(1); // exclude 'All'
    const sum = categoryButtons.reduce((acc, btn) => {
      const match = btn.textContent?.match(/\((\d+)\)/);
      return acc + (match ? Number(match[1]) : 0);
    }, 0);
    expect(sum).toBe(MAP_LANDMARKS.length);

    // Inline keyword filter narrows directory and supports empty-state reset
    const mapSearch = screen.getByLabelText('Filter corridor landmarks');
    await user.type(mapSearch, 'Finney');
    const narrowedHeading = screen.getByRole('heading', {
      level: 3,
      name: /Corridor Landmarks & Geo-Tagged Archive Directory \(\d+\)/i,
    });
    const narrowedMatch = narrowedHeading.textContent?.match(/\((\d+)\)/);
    const narrowedCount = narrowedMatch ? Number(narrowedMatch[1]) : 0;
    expect(narrowedCount).toBeGreaterThan(0);
    expect(narrowedCount).toBeLessThan(MAP_LANDMARKS.length);

    await user.clear(mapSearch);
    await user.type(mapSearch, 'zzzznonexistentplace');
    expect(screen.getByText(/No corridor landmarks match your current search/i)).toBeTruthy();
    await user.click(screen.getByRole('button', { name: /Reset filters/i }));
    expect(
      screen.getByRole('heading', {
        level: 3,
        name: new RegExp(
          `Corridor Landmarks & Geo-Tagged Archive Directory \\(${MAP_LANDMARKS.length}\\)`,
          'i'
        ),
      })
    ).toBeTruthy();
  });

  it('positions Locate Me at top-24 left-3, restores focus on MapStatusBanner dismiss, clears trail on pin category click, and updates Stamp Book icons without rebuilding markers', async () => {
    const user = userEvent.setup();
    const originalGeolocation = navigator.geolocation;

    try {
      Object.defineProperty(navigator, 'geolocation', {
        configurable: true,
        value: undefined,
      });

      render(<HistoricMapTab onSelectImage={vi.fn()} />);
      const moreToolsBtn = screen.queryByRole('button', { name: /More map tools/i });
      if (moreToolsBtn?.getAttribute('aria-expanded') === 'false') fireEvent.click(moreToolsBtn);

      // Locate Me positioned top-24 left-3 (below Leaflet zoom controls, away from attribution)
      const locateBtn = screen.getByRole('button', { name: 'Locate me on the map' });
      expect(locateBtn.className).toContain('top-24');
      expect(locateBtn.className).toContain('left-3');

      // Dismissing MapStatusBanner restores focus to Locate Me button
      await user.click(locateBtn);
      const dismissBtn = screen.getByRole('button', { name: 'Dismiss' });
      await user.click(dismissBtn);
      expect(document.activeElement).toBe(locateBtn);

      // Select a Walking Adventure trail, then toggle Spotted and confirm zero marker rebuilds
      await user.click(screen.getByRole('button', { name: /Layers & Filters/i }));
      const trailBtn = screen.getByRole('button', { name: /Trains & Canal Walk \(10\)/i });
      await user.click(trailBtn);
      expect(trailBtn.getAttribute('aria-pressed')).toBe('true');

      const markerCountAfterTrail = markerInstances.length;
      markersClearLayersMock.mockClear();

      const inspector = screen.getByRole('complementary', {
        name: 'Selected map landmark details',
      });
      const stampBtn = within(inspector).getByRole('button', { name: /Mark Spotted/i });
      await user.click(stampBtn);
      expect(within(inspector).getByRole('button', { name: /Spotted ✓/i })).toBeTruthy();
      expect(markersClearLayersMock).not.toHaveBeenCalled();
      expect(markerInstances.length).toBe(markerCountAfterTrail);

      // Clicking a pin category filter clears the active Walking Adventure trail
      if (!screen.queryByRole('group', { name: 'Map pin category filters' })) {
        await user.click(screen.getByRole('button', { name: /Layers & Filters/i }));
      }
      const pinGroup = screen.getByRole('group', { name: 'Map pin category filters' });
      const coreBtn = within(pinGroup).getByRole('button', { name: /Core Landmark/i });
      await user.click(coreBtn);
      expect(
        screen
          .getByRole('button', { name: /Trains & Canal Walk \(10\)/i })
          .getAttribute('aria-pressed')
      ).toBe('false');
      expect(coreBtn.getAttribute('aria-pressed')).toBe('true');

      // SplitCurtainSlider supports PageUp/PageDown/Home/End keyboard controls
      const splitBtn = screen.getByRole('button', { name: 'Split Curtain' });
      await user.click(splitBtn);
      const slider = screen.getByRole('slider', {
        name: /Compare OS 6-inch \(1888–1913\) and Street Map/i,
      });
      slider.focus();
      await user.keyboard('{PageUp}');
      expect(slider.getAttribute('aria-valuenow')).toBe('60');
      await user.keyboard('{PageDown}');
      expect(slider.getAttribute('aria-valuenow')).toBe('50');
      await user.keyboard('{Home}');
      expect(slider.getAttribute('aria-valuenow')).toBe('0');
      await user.keyboard('{End}');
      expect(slider.getAttribute('aria-valuenow')).toBe('100');
    } finally {
      Object.defineProperty(navigator, 'geolocation', {
        configurable: true,
        value: originalGeolocation,
      });
    }
  });

  it('provides a focusable skip link before the map canvas and enforces >=32px/36px touch targets on compact map controls', async () => {
    const user = userEvent.setup();
    render(
      <HistoricMapTab
        onSelectImage={vi.fn()}
        focusedItemId={MAP_LANDMARKS[0].id}
        focusRequestNonce={1}
        onReturnToSearch={vi.fn()}
        onClearFocus={vi.fn()}
      />
    );

    // Skip link appears before the map canvas in DOM order and moves focus to landmark details
    const skipLink = screen.getByRole('link', { name: 'Skip to landmark details' });
    expect(skipLink.className).toContain('sr-only');
    expect(skipLink.className).toContain('focus:not-sr-only');
    expect(skipLink.getAttribute('href')).toBe('#historic-map-landmark-details');

    const mapCanvas = screen.getByTestId('historic-map-canvas');
    expect(skipLink.compareDocumentPosition(mapCanvas) & Node.DOCUMENT_POSITION_FOLLOWING).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING
    );

    await user.click(skipLink);
    const inspector = screen.getByRole('complementary', {
      name: 'Selected map landmark details',
    });
    expect(inspector.contains(document.activeElement)).toBe(true);

    // Focused-landmark banner controls
    const returnBtn = within(inspector).getByRole('button', { name: 'Return to search' });
    const dismissFocusBtn = within(inspector).getByRole('button', { name: 'Dismiss' });
    expect(returnBtn.className).toContain('min-h-[36px]');
    expect(dismissFocusBtn.className).toContain('min-h-[36px]');

    // Opacity preset buttons (inside Layers & Filters popover) and #time-travel-slider
    await user.click(screen.getByRole('button', { name: /More map tools/i }));
    const timeSlider = document.getElementById('time-travel-slider');
    expect(timeSlider?.className).toContain('min-h-[36px]');

    await user.click(screen.getByRole('button', { name: /Layers & Filters/i }));
    const opacityGroup = screen.getByRole('group', { name: 'Opacity presets' });
    for (const presetBtn of within(opacityGroup).getAllByRole('button')) {
      expect(presetBtn.className).toContain('min-h-[36px]');
    }

    // Expand Research & GIS Tools for 2026 MRA plate buttons
    await user.click(screen.getByRole('button', { name: /Research & Map Layers/i }));
    const mineEntriesBtn = screen.getByRole('button', {
      name: 'View 2026 Mining Remediation Authority Mine Entries Plate',
    });
    const shallowWorkingsBtn = screen.getByRole('button', {
      name: 'View 2026 Shallow Workings Plate',
    });
    expect(mineEntriesBtn.className).toContain('min-h-[36px]');
    expect(shallowWorkingsBtn.className).toContain('min-h-[36px]');

    // Tile-error banner buttons (requires >=3 consecutive tile errors)
    act(() => {
      tileLayerInstances[0]?.handlers.tileerror?.[0]?.();
      tileLayerInstances[0]?.handlers.tileerror?.[0]?.();
      tileLayerInstances[0]?.handlers.tileerror?.[0]?.();
    });
    const useLocalBtn = await screen.findByRole('button', { name: 'Use Offline Map Scans' });
    expect(useLocalBtn.className).toContain('min-h-[36px]');
    const tileBanner = useLocalBtn.closest('[role="status"]') as HTMLElement;
    const dismissTileBtn = within(tileBanner).getByRole('button', { name: 'Dismiss' });
    expect(dismissTileBtn.className).toContain('min-h-[36px]');
  });

  it('validates and renders all BGS boreholes and statutory heritage records', async () => {
    const user = userEvent.setup();
    const sourceIds = new Set(Object.keys(SOURCES));
    const landmarkIds = new Set(MAP_LANDMARKS.map((l) => l.id));

    expect(MAP_LANDMARKS.length).toBeGreaterThan(0);
    expect(BGS_BOREHOLES.length).toBeGreaterThan(0);
    const openPdfBoreholes = BGS_BOREHOLES.filter((b) => b.depthRecorded);
    const unrecordedBoreholes = BGS_BOREHOLES.filter((b) => !b.depthRecorded);
    expect(openPdfBoreholes.length).toBeGreaterThan(0);
    expect(openPdfBoreholes.length + unrecordedBoreholes.length).toBe(BGS_BOREHOLES.length);

    for (const bh of BGS_BOREHOLES) {
      expect(sourceIds.has(bh.sourceId)).toBe(true);
      expect(landmarkIds.has(bh.landmarkId)).toBe(true);
      if (bh.depthRecorded) {
        expect(bh.scanUrl).toMatch(
          /^https:\/\/api\.bgs\.ac\.uk\/sobi-scans\/v1\/borehole\/scans\/items\//
        );
      } else {
        expect(bh.depthLabel).toBe('Depth not listed');
      }
    }

    expect(STATUTORY_HERITAGE_RECORDS.length).toBeGreaterThan(0);
    for (const rec of STATUTORY_HERITAGE_RECORDS) {
      expect(sourceIds.has(rec.sourceId)).toBe(true);
      if (rec.landmarkId) {
        expect(landmarkIds.has(rec.landmarkId)).toBe(true);
      }
      expect(rec.url).toMatch(/^https:\/\//);
    }

    render(<HistoricMapTab onSelectImage={vi.fn()} />);
    const moreToolsBtn = screen.queryByRole('button', { name: /More map tools/i });
    if (moreToolsBtn?.getAttribute('aria-expanded') === 'false') fireEvent.click(moreToolsBtn);

    const totalRefCount = BGS_BOREHOLES.length + STATUTORY_HERITAGE_RECORDS.length;
    const refToggle = screen.getByRole('button', {
      name: new RegExp(
        `Geological Boreholes & Listed Heritage Records \\(${totalRefCount}\\)`,
        'i'
      ),
    });
    expect(refToggle.getAttribute('aria-expanded')).toBe('false');
    await user.click(refToggle);
    expect(refToggle.getAttribute('aria-expanded')).toBe('true');

    expect(
      screen.getByRole('heading', {
        level: 3,
        name: /Geological Boreholes & Listed Heritage Records \(134\)/i,
      })
    ).toBeTruthy();
    expect(screen.getByText(/SJ84NE204/)).toBeTruthy();
    expect(screen.getByText(/SJ84NE951/)).toBeTruthy();
    expect(screen.getAllByText(/Caldon Canal Conservation Area/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/NHLE 1119707/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/NHLE 1297963/i).length).toBeGreaterThan(0);
  });

  it('clears active walking trail and research pack when clicking a top-level theme pill', async () => {
    const user = userEvent.setup();
    const onSelectTrail = vi.fn();
    const onClearPlottedPack = vi.fn();
    render(
      <HistoricMapTab
        onSelectImage={vi.fn()}
        activeTrailId="trains-canal"
        onSelectTrail={onSelectTrail}
        plottedPackLandmarkIds={['962-leek-road']}
        plottedPackTitle="Test Pack"
        onClearPlottedPack={onClearPlottedPack}
      />
    );

    const canalThemeBtn = screen.getByRole('button', { name: 'Caldon Canal' });
    await user.click(canalThemeBtn);

    expect(onSelectTrail).toHaveBeenCalledWith(null);
    expect(onClearPlottedPack).toHaveBeenCalledTimes(1);
    expect(canalThemeBtn.getAttribute('aria-pressed')).toBe('true');
    expect(screen.getAllByRole('status')[0].textContent).toContain(
      'Cleared walking trail and research pack'
    );
  });

  it('clears active research pack and keyword filter when starting a Guided Tour', async () => {
    const user = userEvent.setup();
    const onClearPlottedPack = vi.fn();
    const onQueryChange = vi.fn();
    render(
      <HistoricMapTab
        onSelectImage={vi.fn()}
        initialQuery="nonexistent-xyz"
        onQueryChange={onQueryChange}
        plottedPackLandmarkIds={['962-leek-road']}
        plottedPackTitle="Test Pack"
        onClearPlottedPack={onClearPlottedPack}
      />
    );

    const moreToolsBtn = screen.queryByRole('button', { name: /More map tools/i });
    if (moreToolsBtn?.getAttribute('aria-expanded') === 'false') fireEvent.click(moreToolsBtn);

    await user.click(screen.getByRole('button', { name: 'Guided Era Tour' }));

    expect(onClearPlottedPack).toHaveBeenCalledTimes(1);
    expect(onQueryChange).toHaveBeenCalledWith('');
    expect(screen.getByRole('complementary', { name: 'Guided Era Tour' })).toBeTruthy();
  });

  it('clears non-matching keyword when focusing a linked statutory heritage or borehole record', async () => {
    const user = userEvent.setup();
    const onQueryChange = vi.fn();
    render(
      <HistoricMapTab
        onSelectImage={vi.fn()}
        initialQuery="unlikely-non-matching-query"
        onQueryChange={onQueryChange}
      />
    );

    const inspector = screen.getByRole('complementary', {
      name: 'Selected map landmark details',
    });
    const boreholeBtn = within(inspector).getAllByRole('button', { name: /SJ84NE/i })[0];
    await user.click(boreholeBtn);

    expect(onQueryChange).toHaveBeenCalledWith('');
    expect(screen.getAllByRole('status')[0].textContent).toContain('Cleared search filter');
  });
});
