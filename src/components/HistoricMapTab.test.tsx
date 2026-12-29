import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { GALLERY_ITEMS } from '../data/galleryData';
import {
  BASE_LAYERS,
  buildGeographUrl,
  buildMapillaryUrl,
  buildNlsSideBySideUrl,
  buildPanoramaxUrl,
  CORRIDOR_CENTER,
  GEOLOGY_WMS_OVERLAYS,
  HISTORIC_OVERLAYS,
  MAP_LANDMARKS,
} from '../data/mapData';
import { SOURCES } from '../data/sources';
import { SIMPLE_MAP_THEMES } from './map/HistoricMapToolbar';
import {
  MAP_LEGEND_ITEMS,
  MAP_PIN_CATEGORY_COLORS,
  PUBLIC_MAP_LEGEND_ITEMS,
} from './map/mapLeafletIcons';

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
  markerMock,
  setViewMock,
  invalidateSizeMock,
  removeLayerMock,
} = leafletState;

vi.mock('leaflet', async () => {
  const { createLeafletModuleMock } = await import('./HistoricMapTab.testUtils');
  return createLeafletModuleMock(leafletState);
});

import HistoricMapTab from './HistoricMapTab';
import { resetLeafletMockState } from './HistoricMapTab.testUtils';
import { PrintModeContext } from './PrintModeContext';

describe('mapData integrity', () => {
  it('references only valid gallery files, valid SourceIds, and Stoke-on-Trent corridor coordinates', () => {
    const galleryFiles = new Set(GALLERY_ITEMS.map((item) => item.file));
    const sourceIds = new Set(Object.keys(SOURCES));

    expect(MAP_LANDMARKS.length).toBeGreaterThanOrEqual(6);
    const coreLandmarks = MAP_LANDMARKS.filter((l) => l.isCoreLandmark);
    expect(coreLandmarks).toHaveLength(6);

    for (const landmark of MAP_LANDMARKS) {
      expect(galleryFiles.has(landmark.imageFile)).toBe(true);
      for (const extra of landmark.secondaryImageFiles ?? []) {
        expect(galleryFiles.has(extra)).toBe(true);
      }
      expect(landmark.sourceIds.length).toBeGreaterThan(0);
      for (const sid of landmark.sourceIds) {
        expect(sourceIds.has(sid)).toBe(true);
      }
      // Bounding box around Bucknall / Hanley, Stoke-on-Trent
      expect(landmark.lat).toBeGreaterThan(52.99);
      expect(landmark.lat).toBeLessThan(53.1);
      expect(landmark.lon).toBeGreaterThan(-2.22);
      expect(landmark.lon).toBeLessThan(-1.9);
    }
  });

  it('rejects unpinned linkageScope images, duplicate pin images, and unbounded secondary galleries', () => {
    const galleryByFile = new Map(GALLERY_ITEMS.map((item) => [item.file, item]));
    const FORBIDDEN_SCOPES = new Set(['wider_potteries_unpinned', 'story_only_corridor']);
    const MAX_PUBLIC_SECONDARY_IMAGES = 30;
    const HIGH_VOLUME_ANCHOR_ALLOWLIST = new Map<string, number>([
      ['eastwood-emma-bridgewater-pottery', 68],
      ['cauldon-canal', 64],
      ['hanley-park-registered-garden', 64],
      ['962-leek-road', 53],
      ['milton-crossroads-caldon-canal', 38],
      ['werrington-road-a52-finney', 36],
      ['sneyd-colliery-sneyd-hill', 35],
      ['ash-hall-bucknall', 31],
    ]);
    const CURATED_PINS_MAX_15 = [
      'lichfield-street-bridge-caldon-canal',
      'factory-bridge-british-aluminium-milton',
      'caldon-canal-northwood-towpath',
      'berry-hill-colliery',
      'bucknall-northwood-station',
      'hanley-pottery-bucknall-new-road',
    ];

    for (const landmark of MAP_LANDMARKS) {
      const secondary = landmark.secondaryImageFiles ?? [];
      const allFiles = [landmark.imageFile, ...secondary];

      // No duplicate filenames within a pin
      expect(
        new Set(allFiles).size,
        `Duplicate image file found on landmark "${landmark.id}"`
      ).toBe(allFiles.length);

      // No unpinned or story-only corridor plates on any map pin
      for (const file of allFiles) {
        const meta = galleryByFile.get(file);
        expect(meta, `Missing gallery metadata for "${file}" on "${landmark.id}"`).toBeDefined();
        expect(
          FORBIDDEN_SCOPES.has(meta?.linkageScope ?? ''),
          `Landmark "${landmark.id}" links forbidden linkageScope "${meta?.linkageScope}" (${file})`
        ).toBe(false);
      }

      // Bounded secondary gallery cap (with explicit allowlist for documented high-volume anchor pins)
      const cap = HIGH_VOLUME_ANCHOR_ALLOWLIST.get(landmark.id) ?? MAX_PUBLIC_SECONDARY_IMAGES;
      expect(
        secondary.length,
        `Landmark "${landmark.id}" exceeds secondary gallery cap (${secondary.length} > ${cap})`
      ).toBeLessThanOrEqual(cap);
    }

    for (const curatedId of CURATED_PINS_MAX_15) {
      const pin = MAP_LANDMARKS.find((l) => l.id === curatedId);
      expect(pin, `Missing curated pin "${curatedId}"`).toBeDefined();
      expect((pin?.secondaryImageFiles ?? []).length).toBeLessThanOrEqual(15);
    }
  });

  it('builds valid HTTPS deep links for Panoramax, Mapillary, Geograph, and NLS Side-by-Side', () => {
    const urls = [
      buildPanoramaxUrl(CORRIDOR_CENTER.lat, CORRIDOR_CENTER.lon),
      buildMapillaryUrl(CORRIDOR_CENTER.lat, CORRIDOR_CENTER.lon),
      buildGeographUrl(CORRIDOR_CENTER.gridSquare),
      buildNlsSideBySideUrl(CORRIDOR_CENTER.lat, CORRIDOR_CENTER.lon),
      ...BASE_LAYERS.map((b) =>
        b.url.replace('{z}', '15').replace('{x}', '16188').replace('{y}', '10670')
      ),
      ...HISTORIC_OVERLAYS.flatMap((h) =>
        h.url ? [h.url.replace('{z}', '15').replace('{x}', '16188').replace('{y}', '10670')] : []
      ),
      ...GEOLOGY_WMS_OVERLAYS.map((g) => g.wmsUrl),
    ];

    for (const raw of urls) {
      const parsed = new URL(raw);
      expect(parsed.protocol).toBe('https:');
    }
  });

  it('keeps CORRIDOR_CENTER and all landmark gridSquares consistent with gridRef and dates across-trent-valley-ridge to 2015', () => {
    const deriveSquare = (gridRef: string) => {
      const m = gridRef.trim().match(/^([A-Z]{2})\s*(\d{3,5})\s*(\d{3,5})$/);
      expect(m, `Invalid gridRef: ${gridRef}`).not.toBeNull();
      if (!m) throw new Error('Expected gridRef match');
      return `${m[1]}${m[2].slice(0, 2)}${m[3].slice(0, 2)}`;
    };

    expect(CORRIDOR_CENTER.gridSquare).toBe('SJ8947');
    expect(CORRIDOR_CENTER.gridSquare).toBe(deriveSquare(CORRIDOR_CENTER.gridRef));

    for (const landmark of MAP_LANDMARKS) {
      expect(landmark.gridSquare).toBe(deriveSquare(landmark.gridRef));
    }

    const ridge = MAP_LANDMARKS.find((lm) => lm.id === 'across-trent-valley-ridge');
    expect(ridge).toBeDefined();
    expect(ridge?.title).toContain('2015');
    expect(ridge?.era).toContain('31 July 2015');
    expect(ridge?.summary).toContain('31 July 2015');
  });
  it('includes screen-reader new-tab notices on all target="_blank" attribution links in mapData.ts', () => {
    const attributions = [
      ...BASE_LAYERS.map((b) => b.attribution),
      ...HISTORIC_OVERLAYS.map((h) => h.attribution),
      ...GEOLOGY_WMS_OVERLAYS.map((g) => g.attribution),
    ];
    let totalBlankLinks = 0;
    for (const html of attributions) {
      const blankLinks = html.match(/<a\b[^>]*target="_blank"[^>]*>[\s\S]*?<\/a>/g) ?? [];
      totalBlankLinks += blankLinks.length;
      for (const link of blankLinks) {
        expect(link).toContain('<span class="sr-only"> (opens in new tab)</span>');
      }
    }
    expect(totalBlankLinks).toBeGreaterThanOrEqual(7);
  });
});
describe('HistoricMapTab component — core controls & inspector', () => {
  beforeEach(() => {
    for (const m of markerInstances) {
      m.element.remove();
    }
    resetLeafletMockState(leafletState);
    localStorage.clear();
  });

  it('renders map controls, time-travel slider, historic OS switcher, and accessible landmark inspector', async () => {
    const user = userEvent.setup();
    const onSelectImage = vi.fn();
    const onJumpToGallery = vi.fn();

    render(<HistoricMapTab onSelectImage={onSelectImage} onJumpToGallery={onJumpToGallery} />);
    const eraFadeBtn = screen.getByRole('button', { name: /Era & Fade/i });
    if (eraFadeBtn.getAttribute('aria-expanded') === 'false') await user.click(eraFadeBtn);

    expect(
      screen.getByRole('heading', {
        level: 2,
        name: /Story-Year Map — Bucknall & Hanley/i,
      })
    ).toBeTruthy();
    const mapCanvas = screen.getByTestId('historic-map-canvas');
    expect(mapCanvas.getAttribute('role')).toBe('region');
    expect(mapCanvas.getAttribute('aria-label')).toContain('Interactive corridor map canvas');

    // Interactive controls use border-control-border (>= 3:1 contrast) rather than border-[#DFD8CC]
    const recenterBtn = screen.getByRole('button', { name: 'Recenter map' });
    expect(recenterBtn.className).toContain('border-control-border');
    expect(recenterBtn.className).not.toContain('border-[#DFD8CC]');

    // Inspector hero button uses visible "Inspect Photo" label without aria-label override
    const initialInspector = screen.getByRole('complementary', {
      name: 'Selected map landmark details',
    });
    const heroPlateBtn = within(initialInspector).getByRole('button', {
      name: /^Inspect Photo\s*:/i,
    });
    expect(heroPlateBtn.hasAttribute('aria-label')).toBe(false);
    expect(heroPlateBtn.querySelector('img')?.getAttribute('alt')).toBe('');

    // Base layer select switches from OSM to Esri World Imagery
    expect(screen.queryByRole('group', { name: 'Modern base layer' })).toBeNull();
    const baseSelect = document.getElementById('historic-base-select') as HTMLSelectElement;
    await user.selectOptions(baseSelect, 'esri-aerial');
    expect(baseSelect.value).toBe('esri-aerial');
    expect(tileLayerInstances.some((t) => t.url.includes('arcgisonline.com'))).toBe(true);

    // Time-travel slider
    const slider = screen.getByLabelText(/Time-Travel Opacity/i) as HTMLInputElement;
    expect(slider.value).toBe('65');

    fireEvent.change(slider, { target: { value: '50' } });
    expect(slider.value).toBe('50');

    // Switch historic OS edition (retired nls-25inch / nls.tileserver.com is removed)
    expect(HISTORIC_OVERLAYS.every((o) => !o.url?.includes('nls.tileserver.com'))).toBe(true);
    const historicSelect = screen.getByLabelText(/Historic Era:/i) as HTMLSelectElement;
    await user.selectOptions(historicSelect, 'nls-1inch');
    expect(tileLayerInstances.some((t) => t.url.includes('1inch_2nd_ed'))).toBe(true);

    // Accessible landmark directory selects Finney Gardens and updates inspector
    const directoryList = screen.getByRole('list');
    const finneyBtn = within(directoryList).getByRole('button', { name: /Finney Gardens/i });
    await user.click(finneyBtn);
    expect(finneyBtn.getAttribute('aria-pressed')).toBe('true');
    const inspector = screen.getByRole('complementary', { name: 'Selected map landmark details' });
    expect(
      within(inspector).getByRole('heading', { level: 3, name: /Finney Gardens/i })
    ).toBeTruthy();
    expect(setViewMock).toHaveBeenCalled();

    // Street-level & historic map links exist inside collapsed External Street & Map Links disclosure
    await user.click(
      within(inspector).getByRole('button', { name: /External Street & Map Links/i })
    );
    expect(
      within(inspector)
        .getByRole('link', { name: /Panoramax/i })
        .getAttribute('href')
    ).toContain('https://api.panoramax.xyz/');
    expect(
      within(inspector)
        .getByRole('link', { name: /Mapillary/i })
        .getAttribute('href')
    ).toContain('https://www.mapillary.com/');
    expect(
      within(inspector)
        .getByRole('link', { name: /Geograph SJ9047/i })
        .getAttribute('href')
    ).toContain('https://www.geograph.org.uk/gridref/SJ9047');

    // Lightbox trigger & gallery jump
    await user.click(within(inspector).getByRole('button', { name: /View Larger Photo/i }));
    expect(onSelectImage).toHaveBeenCalledTimes(1);
    expect(onSelectImage.mock.calls[0][0].file).toBe('pasttrack_1964_bucknall_park_view.png');

    await user.click(within(inspector).getByRole('button', { name: /Browse All Pictures/i }));
    expect(onJumpToGallery).toHaveBeenCalledTimes(1);
  });

  it('uses uncropped object-contain framing in inspector preview and invokes onSelectImage', async () => {
    const user = userEvent.setup();
    const onSelectImage = vi.fn();

    render(<HistoricMapTab onSelectImage={onSelectImage} />);

    // Inspector hero preview uses object-contain inside warm archival matte and invokes onSelectImage
    const inspector = screen.getByRole('complementary', {
      name: 'Selected map landmark details',
    });
    const heroPlateBtn = within(inspector).getByRole('button', {
      name: /^Inspect Photo\s*:/i,
    });
    expect(heroPlateBtn.className).toContain('bg-surface-muted');
    const heroImg = heroPlateBtn.querySelector('img');
    expect(heroImg?.className).toContain('object-contain');
    expect(heroImg?.className).not.toContain('object-cover');

    await user.click(heroPlateBtn);
    expect(onSelectImage).toHaveBeenCalledTimes(1);
    const defaultPublicLandmark = MAP_LANDMARKS.find(
      (lm) => lm.id === 'bucknall-northwood-station'
    );
    expect(onSelectImage.mock.calls[0][0].file).toBe(defaultPublicLandmark?.imageFile);
  });

  it('provides height-matched inspector tabs (Overview, Plates, Sources) with WAI-ARIA keyboard nav, archiveRef plate labels, and reset on landmark change', async () => {
    const user = userEvent.setup();
    const onSelectImage = vi.fn();

    render(<HistoricMapTab onSelectImage={onSelectImage} includePrivate962 />);
    const eraFadeBtn = screen.getByRole('button', { name: /Era & Fade/i });
    if (eraFadeBtn.getAttribute('aria-expanded') === 'false') await user.click(eraFadeBtn);

    const inspector = screen.getByRole('complementary', {
      name: 'Selected map landmark details',
    });
    expect(inspector.className).toContain('lg:max-h-[clamp(640px,calc(100dvh-9.5rem),780px)]');

    // Default landmark (962 Leek Road) has secondary plates and sources
    const tablist = within(inspector).getByRole('tablist', { name: 'Landmark inspector sections' });
    const overviewTab = within(tablist).getByRole('tab', { name: 'Overview' });
    const platesTab = within(tablist).getByRole('tab', { name: /^Photos \(\d+\)$/ });
    const sourcesTab = within(tablist).getByRole('tab', { name: /^Sources \(\d+\)$/ });

    expect(overviewTab.getAttribute('aria-selected')).toBe('true');
    expect(platesTab.getAttribute('aria-selected')).toBe('false');
    expect(sourcesTab.getAttribute('aria-selected')).toBe('false');

    // Keyboard ArrowRight moves to Plates tab
    overviewTab.focus();
    await user.keyboard('{ArrowRight}');
    expect(platesTab.getAttribute('aria-selected')).toBe('true');

    const platesPanel = within(inspector).getByRole('tabpanel');
    const plateButtons = await within(platesPanel).findAllByRole('button');
    expect(plateButtons.length).toBeGreaterThan(0);

    // Plates render archiveRef || date and caption with zero raw underscore filenames or file extensions
    for (const btn of plateButtons) {
      expect(btn.textContent).not.toMatch(/\.(png|jpg|jpeg|webp)/i);
      expect(btn.textContent).not.toMatch(/[a-z0-9]+_[a-z0-9]+/i);
    }

    // Clicking first linked plate opens Lightbox with that exact gallery item
    await user.click(plateButtons[0]);
    expect(onSelectImage).toHaveBeenCalledTimes(1);
    expect(onSelectImage.mock.calls[0][0].file).toBe(MAP_LANDMARKS[0].secondaryImageFiles?.[0]);

    // Keyboard End moves to Sources tab and displays citations
    platesTab.focus();
    await user.keyboard('{End}');
    expect(sourcesTab.getAttribute('aria-selected')).toBe('true');
    const sourcesPanel = within(inspector).getByRole('tabpanel');
    expect(sourcesPanel.textContent).toMatch(/Sources|Primary|Official|Secondary/i);

    // Selecting a landmark without secondaryImageFiles hides Plates tab and resets to Overview
    const landmarkWithoutSecondary = MAP_LANDMARKS.find(
      (lm) => !lm.secondaryImageFiles || lm.secondaryImageFiles.length === 0
    );
    expect(landmarkWithoutSecondary).toBeDefined();
    const dirBtn = screen.getByRole('button', {
      name: new RegExp(
        (landmarkWithoutSecondary?.shortTitle ?? '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      ),
    });
    await user.click(dirBtn);

    expect(
      within(inspector).getByRole('tab', { name: 'Overview' }).getAttribute('aria-selected')
    ).toBe('true');
    expect(within(inspector).queryByRole('tab', { name: /^Plates/ })).toBeNull();
  });

  it('renders a clean static landmark summary table in PrintModeContext', async () => {
    render(
      <PrintModeContext value={true}>
        <HistoricMapTab onSelectImage={vi.fn()} includePrivate962 />
      </PrintModeContext>
    );

    expect(screen.queryByTestId('historic-map-canvas')).toBeNull();
    const table = await screen.findByRole('table');
    expect(table).toBeTruthy();
    expect(within(table).getByText(/962 Leek Road \/ Trent Terrace/i)).toBeTruthy();
  });

  it('guards Leaflet camera calls with animate: false under prefers-reduced-motion and focuses deep-linked landmarks', async () => {
    const originalMatchMedia = window.matchMedia;
    window.matchMedia = vi.fn().mockReturnValue({ matches: true }) as typeof window.matchMedia;

    try {
      const user = userEvent.setup();
      const target = MAP_LANDMARKS.find((lm) => lm.id !== MAP_LANDMARKS[0].id);
      if (!target) throw new Error('Expected secondary landmark');
      const onClearFocus = vi.fn();

      render(
        <HistoricMapTab
          onSelectImage={vi.fn()}
          focusedItemId={target.id}
          onClearFocus={onClearFocus}
        />
      );

      const inspector = screen.getByRole('complementary', {
        name: 'Selected map landmark details',
      });
      expect(within(inspector).getByRole('heading', { level: 3, name: target.title })).toBeTruthy();
      expect(setViewMock).toHaveBeenCalledWith([target.lat, target.lon], expect.any(Number), {
        animate: false,
      });

      setViewMock.mockClear();
      await user.click(screen.getByRole('button', { name: /Era & Fade/i }));
      await user.click(screen.getByRole('button', { name: 'Recenter map' }));
      expect(setViewMock).toHaveBeenCalledWith(
        [CORRIDOR_CENTER.lat, CORRIDOR_CENTER.lon],
        CORRIDOR_CENTER.zoom,
        { animate: false }
      );
    } finally {
      window.matchMedia = originalMatchMedia;
    }
  });

  it('updates only previously-selected and newly-selected markers in place without calling L.marker again', async () => {
    const user = userEvent.setup();
    render(<HistoricMapTab onSelectImage={vi.fn()} includePrivate962 />);
    const eraFadeBtn = screen.getByRole('button', { name: /Era & Fade/i });
    if (eraFadeBtn.getAttribute('aria-expanded') === 'false') await user.click(eraFadeBtn);

    expect(markerInstances).toHaveLength(MAP_LANDMARKS.length);
    const initialMarkerCalls = markerMock.mock.calls.length;
    expect(initialMarkerCalls).toBe(MAP_LANDMARKS.length);

    // Selecting a different landmark from the directory must NOT recreate markers
    const nextLandmark = MAP_LANDMARKS[1];
    const dirBtn = screen.getByRole('button', {
      name: new RegExp(nextLandmark.shortTitle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')),
    });
    await user.click(dirBtn);

    expect(markerMock).toHaveBeenCalledTimes(initialMarkerCalls);
    expect(markerInstances).toHaveLength(MAP_LANDMARKS.length);

    const updatedIconMarkers = markerInstances.filter((m) => m.setIcon.mock.calls.length > 0);
    const updatedZMarkers = markerInstances.filter((m) => m.setZIndexOffset.mock.calls.length > 0);
    expect(updatedIconMarkers).toHaveLength(2);
    expect(updatedZMarkers).toHaveLength(2);

    // Previously selected target landmark (index 0) drops to zIndexOffset 300; newly selected rises to 500
    expect(markerInstances[0].setZIndexOffset).toHaveBeenCalledWith(300);
    expect(markerInstances[1].setZIndexOffset).toHaveBeenCalledWith(500);

    // Filtering out the currently selected landmark removes hidden markers incrementally and keeps matching markers in place
    const geologyFilter = screen.getByRole('button', { name: 'Coal & Geology' });
    await user.click(geologyFilter);
    expect(markerMock).toHaveBeenCalledTimes(initialMarkerCalls);

    // Restoring All places re-creates the previously removed markers
    await user.click(screen.getByRole('button', { name: 'All places' }));
    expect(markerMock.mock.calls.length).toBeGreaterThan(initialMarkerCalls);
  });

  it('surfaces deduplicated tileerror warnings for base and NLS historic layers and dismisses cleanly', async () => {
    const user = userEvent.setup();
    render(<HistoricMapTab onSelectImage={vi.fn()} />);

    expect(tileLayerInstances.length).toBeGreaterThanOrEqual(2);

    const baseLayer = tileLayerInstances[0];
    const historicLayer = tileLayerInstances[1];

    act(() => {
      // Exceed >=3 consecutive tileerror threshold (with 0 tileloads) for base & historic layers
      for (let i = 0; i < 4; i += 1) {
        baseLayer.handlers.tileerror?.forEach((cb) => {
          cb();
        });
      }
      for (let i = 0; i < 3; i += 1) {
        historicLayer.handlers.tileerror?.forEach((cb) => {
          cb();
        });
      }
    });

    const alertText = screen.getByText(/Affected layer\(s\):/i);
    expect(alertText.textContent).toContain(BASE_LAYERS[0].label);
    const defaultHistoricOverlay = HISTORIC_OVERLAYS.find((o) => o.id === 'nls-6inch');
    expect(alertText.textContent).toContain(defaultHistoricOverlay?.label ?? 'OS 6-inch');
    // Deduplication: base layer label should appear only once
    const occurrences = alertText.textContent?.split(BASE_LAYERS[0].label).length ?? 0;
    expect(occurrences).toBe(2);

    await user.click(screen.getByRole('button', { name: 'Dismiss' }));
    expect(screen.queryByText(/Affected layer\(s\):/i)).toBeNull();
  });

  it('renders unclustered numbered 1-6 pins during Guided Era Tour and advances to the clicked stop while keeping the tour rail open', () => {
    render(
      <HistoricMapTab
        onSelectImage={vi.fn()}
        initialMapParams={{ tour: 'chronological-era' }}
        includePrivate962
      />
    );

    const tourAside = screen.getByRole('complementary', { name: 'Guided Era Tour' });
    expect(within(tourAside).getByText(/Era Evidence Photos/i)).toBeTruthy();

    // Tour mode focuses on the tour stop landmarks with numbered pins
    const numberedMarkers = markerInstances.filter((m) =>
      String(m.element?.getAttribute('aria-label') ?? '').startsWith('Stop ')
    );
    expect(numberedMarkers.length).toBeGreaterThanOrEqual(5);

    // Click Stop 4 marker directly: tour rail remains open and advances to Stop 4
    const stop4Marker = numberedMarkers.find((m) =>
      String(m.element?.getAttribute('aria-label') ?? '').startsWith('Stop 4:')
    );
    expect(stop4Marker).toBeDefined();
    act(() => {
      stop4Marker?.handlers.click?.forEach((cb) => {
        cb();
      });
    });

    expect(screen.getByRole('complementary', { name: 'Guided Era Tour' })).toBeTruthy();
    expect(screen.getAllByRole('status')[0].textContent).toContain('Stop 4:');
  });

  it('detaches the historic tile layer at 0% opacity, avoids creating new historic layers while hidden, suppresses stale tileerrors, and reattaches above 0%', async () => {
    const user = userEvent.setup();
    render(<HistoricMapTab onSelectImage={vi.fn()} />);
    const eraFadeBtn = screen.getByRole('button', { name: /Era & Fade/i });
    if (eraFadeBtn.getAttribute('aria-expanded') === 'false') await user.click(eraFadeBtn);

    const initialHistoricLayer = tileLayerInstances[1];
    const savedCallbacks = [...(initialHistoricLayer.handlers.tileerror ?? [])];
    const countBeforeDetach = tileLayerInstances.length;

    await user.click(screen.getByRole('button', { name: 'Today' }));
    expect(removeLayerMock).toHaveBeenCalled();

    // Firing a previously captured tileerror callback while opacity === 0 must not surface an alert
    act(() => {
      savedCallbacks.forEach((cb) => {
        cb();
      });
    });
    expect(screen.queryByText(/Affected layer\(s\):/i)).toBeNull();

    // Switching historic overlay while opacity is 0% must not instantiate a tile layer
    const historicSelect = screen.getByLabelText(/Historic Era:/i) as HTMLSelectElement;
    await user.selectOptions(historicSelect, 'nls-1inch');
    expect(tileLayerInstances.length).toBe(countBeforeDetach);

    // Raising opacity above 0% reattaches the selected historic overlay
    const eraToggle = screen.getByRole('group', { name: 'Historic era vs Today map view' });
    const eraButtons = within(eraToggle).getAllByRole('button');
    await user.click(eraButtons[0]);
    expect(tileLayerInstances.length).toBe(countBeforeDetach + 1);
    expect(tileLayerInstances[tileLayerInstances.length - 1].url).toContain('1inch_2nd_ed');
  });

  it('calls map.invalidateSize() when isActive transitions from false to true and caps preview cards at 800w', async () => {
    invalidateSizeMock.mockClear();
    const { rerender, container } = render(
      <HistoricMapTab onSelectImage={vi.fn()} isActive={false} />
    );
    expect(invalidateSizeMock).not.toHaveBeenCalled();

    rerender(<HistoricMapTab onSelectImage={vi.fn()} isActive={true} />);
    await waitFor(() => {
      expect(invalidateSizeMock).toHaveBeenCalled();
    });

    // All preview pictures inside the map inspector use thumbnail mode (capped at 800w)
    const sources = Array.from(container.querySelectorAll('picture > source'));
    expect(sources.length).toBeGreaterThan(0);
    for (const source of sources) {
      const srcset = source.getAttribute('srcset') ?? '';
      expect(srcset).not.toContain('1600w');
    }
  });

  it('Wave 80: wraps Map controls and theme filter rows in HorizontalScrollStrip with edge fades and concise toolbar controls', () => {
    render(<HistoricMapTab onSelectImage={vi.fn()} />);

    const spyglassBtn = screen.getByRole('button', { name: 'Spyglass lens' });
    expect(spyglassBtn.textContent).toContain('Spyglass');

    const eraFadeBtn = screen.getByRole('button', { name: 'Era & Fade' });
    expect(eraFadeBtn.textContent).toContain('Era & Fade');

    // Theme filter row is wrapped in HorizontalScrollStrip with sm:overflow-visible and fade overlays
    const themeGroup = screen.getByRole('group', { name: 'Filter map pins by local theme' });
    const themeScroller = themeGroup.parentElement as HTMLDivElement;
    expect(themeScroller.className).toContain('overflow-x-auto');
    expect(themeScroller.className).toContain('sm:overflow-visible');

    Object.defineProperty(themeScroller, 'scrollWidth', { configurable: true, value: 747 });
    Object.defineProperty(themeScroller, 'clientWidth', { configurable: true, value: 340 });
    Object.defineProperty(themeScroller, 'scrollLeft', {
      configurable: true,
      writable: true,
      value: 0,
    });
    fireEvent.scroll(themeScroller);

    const themeWrapper = themeScroller.parentElement as HTMLDivElement;
    const fades = [
      ...themeWrapper.querySelectorAll<HTMLDivElement>(':scope > div[aria-hidden="true"]'),
    ];
    expect(fades).toHaveLength(1);
    expect(fades[0].className).toContain('sm:hidden');
    expect(fades[0].style.background).toContain('linear-gradient');
  });

  it('renders 6 public legend categories (omitting 962 Target), all 7 in private mode, and keeps toolbar theme dots aligned with MAP_PIN_CATEGORY_COLORS', () => {
    const { unmount } = render(<HistoricMapTab onSelectImage={vi.fn()} />);
    const publicLegend = screen.getByTestId('historic-map-legend');
    expect(PUBLIC_MAP_LEGEND_ITEMS).toHaveLength(6);
    expect(within(publicLegend).queryByText('962 Target')).toBeNull();
    for (const item of PUBLIC_MAP_LEGEND_ITEMS) {
      expect(within(publicLegend).getByText(item.label)).toBeTruthy();
    }
    for (const theme of SIMPLE_MAP_THEMES) {
      expect(theme.dotColor).toBe(MAP_PIN_CATEGORY_COLORS[theme.id]);
    }
    unmount();

    render(<HistoricMapTab onSelectImage={vi.fn()} includePrivate962 />);
    const privateLegend = screen.getByTestId('historic-map-legend');
    expect(MAP_LEGEND_ITEMS).toHaveLength(7);
    for (const item of MAP_LEGEND_ITEMS) {
      expect(within(privateLegend).getByText(item.label)).toBeTruthy();
    }
  });
});
