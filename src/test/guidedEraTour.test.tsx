import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import imageManifest from '../data/imageManifest.json';
import { GUIDED_TOURS, MAP_LANDMARKS } from '../data/mapData';
import { SOURCES } from '../data/sources';

const { flyToMock, setViewMock, wmsLayerInstances, tileLayerInstances } = vi.hoisted(() => ({
  flyToMock: vi.fn(),
  setViewMock: vi.fn(),
  wmsLayerInstances: [] as Array<{ url: string; options: Record<string, unknown> }>,
  tileLayerInstances: [] as Array<{
    url: string;
    options: Record<string, unknown>;
    opacity: number;
  }>,
}));

vi.mock('leaflet', () => {
  const createLayerGroup = () => ({
    addTo: vi.fn().mockReturnThis(),
    clearLayers: vi.fn(),
  });

  const mapMock = {
    flyTo: flyToMock,
    setView: setViewMock,
    getZoom: vi.fn(() => 16),
    removeLayer: vi.fn(),
    remove: vi.fn(),
  };

  const tileLayer = Object.assign(
    vi.fn((url: string, options: Record<string, unknown> = {}) => {
      const record = {
        url,
        options,
        opacity: typeof options.opacity === 'number' ? options.opacity : 1,
      };
      tileLayerInstances.push(record);
      return {
        addTo: vi.fn().mockReturnThis(),
        bringToBack: vi.fn().mockReturnThis(),
        setOpacity: vi.fn((val: number) => {
          record.opacity = val;
        }),
        on: vi.fn(),
      };
    }),
    {
      wms: vi.fn((url: string, options: Record<string, unknown> = {}) => {
        wmsLayerInstances.push({ url, options });
        return {
          addTo: vi.fn().mockReturnThis(),
          on: vi.fn(),
        };
      }),
    }
  );

  const marker = vi.fn(() => ({
    bindTooltip: vi.fn().mockReturnThis(),
    on: vi.fn(),
    setIcon: vi.fn().mockReturnThis(),
    setZIndexOffset: vi.fn().mockReturnThis(),
    addTo: vi.fn().mockReturnThis(),
  }));

  const polyline = vi.fn(() => ({
    bindTooltip: vi.fn().mockReturnThis(),
    addTo: vi.fn().mockReturnThis(),
  }));

  const divIcon = vi.fn((opts: Record<string, unknown>) => opts);

  return {
    default: {
      map: vi.fn(() => mapMock),
      layerGroup: vi.fn(createLayerGroup),
      tileLayer,
      marker,
      polyline,
      divIcon,
    },
  };
});

import { PrintModeContext } from '../components/CitationList';
import HistoricMapTab from '../components/HistoricMapTab';

describe('MAP_LANDMARKS & GUIDED_TOUR_STOPS data integrity', () => {
  it('ensures every landmark and guided tour stop references valid imageManifest.json files and SOURCES IDs', () => {
    const manifestFiles = new Set(imageManifest.map((entry) => entry.file));
    const sourceIds = new Set(Object.keys(SOURCES));
    const landmarkIds = new Set(MAP_LANDMARKS.map((lm) => lm.id));

    const guidedTourStops = GUIDED_TOURS[0].stops;
    expect(manifestFiles.size).toBe(imageManifest.length);
    expect(manifestFiles.size).toBeGreaterThan(0);
    expect(MAP_LANDMARKS.length).toBeGreaterThanOrEqual(40);
    expect(guidedTourStops.length).toBeGreaterThan(0);

    const referencedFiles = new Set<string>();
    for (const lm of MAP_LANDMARKS) {
      expect(manifestFiles.has(lm.imageFile)).toBe(true);
      referencedFiles.add(lm.imageFile);
      for (const extra of lm.secondaryImageFiles ?? []) {
        expect(manifestFiles.has(extra)).toBe(true);
        referencedFiles.add(extra);
      }
      expect(lm.sourceIds.length).toBeGreaterThan(0);
      for (const sid of lm.sourceIds) {
        expect(sourceIds.has(sid)).toBe(true);
      }
    }
    // Expanded photo geo-tagging covers 55+ of the 77 gallery images
    expect(referencedFiles.size).toBeGreaterThanOrEqual(55);

    // Every guided tour stop references valid landmarkId, manifest images, and SourceIds
    guidedTourStops.forEach((stop, idx) => {
      expect(stop.stepNumber).toBe(idx + 1);
      expect(landmarkIds.has(stop.landmarkId)).toBe(true);
      expect(stop.imageFiles.length).toBeGreaterThan(0);
      for (const file of stop.imageFiles) {
        expect(manifestFiles.has(file)).toBe(true);
      }
      expect(stop.sourceIds.length).toBeGreaterThan(0);
      for (const sid of stop.sourceIds) {
        expect(sourceIds.has(sid)).toBe(true);
      }
    });
  });

  it('includes the 5 newly verified TNA Discovery primary records in SOURCES', () => {
    for (const id of [
      'tna_sd4842_42_72',
      'tna_d4452_1_3',
      'tna_d4452_1_13',
      'tna_d4452_1_15',
      'tna_d4452_1_16',
    ] as const) {
      expect(SOURCES[id]).toBeDefined();
      expect(SOURCES[id].sourceTier).toBe('primary');
      expect(SOURCES[id].url).toMatch(
        /^https:\/\/discovery\.nationalarchives\.gov\.uk\/details\/r\//
      );
    }
  });

  it('includes the 12 newly verified archival/official/secondary sources and 4 new map landmarks', () => {
    const expectedSources = [
      'tna_bt51_12184',
      'tna_d4452_1_9',
      'tna_d4452_1_14',
      'tna_d4452_1_17',
      'london_gazette_1980_liquidator',
      'london_gazette_1981_sawmills_final',
      'historic_england_hulton_abbey',
      'vch_staffs_vol3_hulton_abbey',
      'vch_staffs_vol8_hulton',
      'vch_staffs_vol8_county_borough',
      'vch_staffs_vol8_schools',
      'vision_of_britain_bucknall',
    ] as const;
    for (const id of expectedSources) {
      expect(SOURCES[id]).toBeDefined();
      expect(SOURCES[id].url).toMatch(/^https:\/\//);
    }

    const landmarkIds = new Set(MAP_LANDMARKS.map((lm) => lm.id));
    for (const id of [
      'hulton-abbey-scheduled-monument',
      'trent-valley-abbey-hulton-1964',
      'bridge-near-abbey-hulton-2014',
      'leek-road-corridor-south-2014',
    ]) {
      expect(landmarkIds.has(id)).toBe(true);
    }
  });
});

describe('Guided Era Tour interaction in HistoricMapTab', () => {
  beforeEach(() => {
    flyToMock.mockClear();
    setViewMock.mockClear();
    wmsLayerInstances.length = 0;
    tileLayerInstances.length = 0;
  });

  it('starts, steps through via Next/Previous/Stop pills, updates era layers/opacity/landmark, opens Lightbox, and exits cleanly', async () => {
    const user = userEvent.setup();
    const onSelectImage = vi.fn();

    render(<HistoricMapTab onSelectImage={onSelectImage} />);

    // Tour is inactive initially
    expect(screen.queryByRole('complementary', { name: 'Guided Era Tour' })).toBeNull();

    // Start the Guided Era Tour
    const tourToggleBtn = screen.getByRole('button', { name: 'Guided Era Tour' });
    await user.click(tourToggleBtn);

    const tourRegion = screen.getByRole('complementary', { name: 'Guided Era Tour' });
    expect(tourRegion).toBeTruthy();

    // Stop 1: 1840-1845 Finney Gardens, NLS 1-inch @ 85%, OSM, no WMS
    expect(
      within(tourRegion).getByRole('heading', {
        level: 3,
        name: /Pre-Terrace Turnpike & Tithe Meadow/i,
      })
    ).toBeTruthy();
    const slider = screen.getByLabelText(/Time-Travel Opacity/i) as HTMLInputElement;
    await user.click(screen.getByRole('button', { name: /Layers & Filters/i }));
    const historicSelect = screen.getByLabelText(/Historic OS Map Overlay/i) as HTMLSelectElement;
    expect(slider.value).toBe('85');
    expect(historicSelect.value).toBe('nls-1inch');
    expect(flyToMock).toHaveBeenCalledTimes(1);

    // Right rail docks the tour with Era Tour / Landmark Details mode switcher
    const eraTourModeBtn = within(tourRegion).getByRole('button', { name: 'Era Tour' });
    const landmarkDetailsModeBtn = within(tourRegion).getByRole('button', {
      name: 'Landmark Details',
    });
    expect(eraTourModeBtn.getAttribute('aria-pressed')).toBe('true');
    expect(landmarkDetailsModeBtn.getAttribute('aria-pressed')).toBe('false');

    // Switch to Landmark Details without exiting tour to verify Stop 1 landmark
    await user.click(landmarkDetailsModeBtn);
    expect(landmarkDetailsModeBtn.getAttribute('aria-pressed')).toBe('true');
    const inspector = screen.getByRole('complementary', { name: 'Selected map landmark details' });
    expect(
      within(inspector).getByRole('heading', { level: 3, name: /Finney Gardens/i })
    ).toBeTruthy();
    await user.click(eraTourModeBtn);

    // Step Next -> Stop 2: 1859-1892 Colliery, NLS 6-inch @ 75% + BGS Coal Seams & Artificial Ground WMS
    const activeTourRegion = screen.getByRole('complementary', { name: 'Guided Era Tour' });
    await user.click(within(activeTourRegion).getByRole('button', { name: 'Next' }));
    expect(
      within(activeTourRegion).getByRole('heading', {
        level: 3,
        name: /Biddulph Valley Railway & Hanley–Bucknall Colliery/i,
      })
    ).toBeTruthy();
    expect(slider.value).toBe('75');
    await user.click(screen.getByRole('button', { name: /Layers & Filters/i }));
    await user.click(screen.getByRole('button', { name: /Research & GIS Tools/i }));
    expect((screen.getByLabelText(/Historic OS Map Overlay/i) as HTMLSelectElement).value).toBe(
      'nls-6inch'
    );
    expect(
      screen.getByRole('button', { name: /Coal Seams & Faults/i }).getAttribute('aria-pressed')
    ).toBe('true');
    expect(
      screen
        .getByRole('button', { name: /Colliery Spoil & Made Ground/i })
        .getAttribute('aria-pressed')
    ).toBe('true');

    await user.click(landmarkDetailsModeBtn);
    expect(
      within(inspector).getByRole('heading', { level: 3, name: /Hanley & Bucknall Colliery/i })
    ).toBeTruthy();
    await user.click(eraTourModeBtn);

    // Jump directly via Stop pill 3 (c.1900-1914 Trent Terrace, zoom 17, NLS 6-inch @ 80%, Terrace outline ON)
    const tourAfterReturn = screen.getByRole('complementary', { name: 'Guided Era Tour' });
    const stop3Pill = within(tourAfterReturn).getByRole('button', { name: /3\.\s*c\.1900–1914/i });
    await user.click(stop3Pill);
    expect(stop3Pill.getAttribute('aria-current')).toBe('step');
    expect(slider.value).toBe('80');
    await user.click(screen.getByRole('button', { name: /Layers & Filters/i }));
    expect((screen.getByLabelText(/Historic OS Map Overlay/i) as HTMLSelectElement).value).toBe(
      'nls-6inch'
    );
    expect(
      screen.getByRole('button', { name: /Trent Terrace Footprint/i }).getAttribute('aria-pressed')
    ).toBe('true');

    // Clicking an era plate thumbnail opens Lightbox and uses uncropped object-contain framing
    const firstPlateBtn = within(tourAfterReturn).getByRole('button', {
      name: /OnTheMarket 12615548 \(facade\)/i,
    });
    expect(firstPlateBtn.hasAttribute('aria-label')).toBe(false);
    const thumbImg = firstPlateBtn.querySelector('img');
    expect(thumbImg?.getAttribute('alt')).toBe('');
    expect(thumbImg?.className).toContain('object-contain');
    expect(thumbImg?.className).not.toContain('object-cover');
    expect(firstPlateBtn.querySelector('span')?.className).toContain('bg-surface-muted');
    await user.click(firstPlateBtn);
    expect(onSelectImage).toHaveBeenCalledTimes(1);
    expect(onSelectImage.mock.calls[0][0].file).toBe('facade_966_964_962_leek_road.png');

    await user.click(landmarkDetailsModeBtn);
    expect(
      within(inspector).getByRole('heading', { level: 3, name: /962 Leek Road \/ Trent Terrace/i })
    ).toBeTruthy();
    await user.click(eraTourModeBtn);

    // Step Previous -> back to Stop 2
    const tourBeforePrev = screen.getByRole('complementary', { name: 'Guided Era Tour' });
    await user.click(within(tourBeforePrev).getByRole('button', { name: 'Previous' }));
    expect(
      within(tourBeforePrev).getByRole('heading', {
        level: 3,
        name: /Biddulph Valley Railway & Hanley–Bucknall Colliery/i,
      })
    ).toBeTruthy();

    // Jump to Stop 6 (2009-2026 Modern Corridor: Esri Aerial, 0% historic opacity)
    const stop6Pill = within(tourBeforePrev).getByRole('button', { name: /6\.\s*2009–2026/i });
    await user.click(stop6Pill);
    expect(slider.value).toBe('0');
    const baseSelect = document.getElementById('historic-base-select') as HTMLSelectElement;
    expect(baseSelect.value).toBe('esri-aerial');
    const nextAtEnd = within(tourBeforePrev).getByRole('button', { name: 'Next' });
    expect(nextAtEnd.getAttribute('aria-disabled')).toBe('true');
    expect(nextAtEnd.hasAttribute('disabled')).toBe(false);

    // Exit the Guided Era Tour via the single toolbar button (no duplicate X inside sidebar)
    expect(
      within(tourBeforePrev).queryByRole('button', { name: 'Exit Guided Era Tour' })
    ).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Exit Era Tour' }));
    expect(screen.queryByRole('complementary', { name: 'Guided Era Tour' })).toBeNull();
  });

  it('dismisses Guided Era Tour on Escape and restores focus to the toolbar toggle button', async () => {
    const user = userEvent.setup();
    render(<HistoricMapTab onSelectImage={vi.fn()} />);

    const tourToggleBtn = screen.getByRole('button', { name: 'Guided Era Tour' });
    await user.click(tourToggleBtn);
    expect(screen.getByRole('complementary', { name: 'Guided Era Tour' })).toBeTruthy();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('complementary', { name: 'Guided Era Tour' })).toBeNull();
    expect(document.activeElement).toBe(tourToggleBtn);
  });

  it('includes the 6 Guided Era Tour stops in the PrintModeContext fallback', () => {
    render(
      <PrintModeContext value={true}>
        <HistoricMapTab onSelectImage={vi.fn()} />
      </PrintModeContext>
    );

    expect(
      screen.getByRole('heading', {
        level: 3,
        name: /Guided Era Tour — Chronological Corridor Walkthrough \(6 Stops\)/i,
      })
    ).toBeTruthy();
    for (const stop of GUIDED_TOURS[0].stops) {
      expect(screen.getByText(new RegExp(stop.title))).toBeTruthy();
    }
  });

  it('Wave 55: initializes named tour stop layers synchronously on first mount, honours deep-link opacity override, and exposes Save for offline button', async () => {
    const user = userEvent.setup();
    const stop1 = GUIDED_TOURS[1].stops[0];
    render(
      <HistoricMapTab
        onSelectImage={vi.fn()}
        initialMapParams={{
          tour: GUIDED_TOURS[1].id,
          opacity: 42,
        }}
      />
    );

    const tourRegion = screen.getByRole('complementary', { name: 'Guided Era Tour' });
    expect(within(tourRegion).getByRole('heading', { level: 3, name: stop1.title })).toBeTruthy();

    // Save for offline button is rendered in the guided tour header
    expect(within(tourRegion).getByTestId('guided-tour-offline-save')).toBeTruthy();

    // Deep-link opacity override applies on top of stop default
    const slider = screen.getByLabelText(/Time-Travel Opacity/i) as HTMLInputElement;
    expect(slider.value).toBe('42');

    // Layers & Filters reflects Stop 1's historic layer immediately
    await user.click(screen.getByRole('button', { name: /Layers & Filters/i }));
    expect((screen.getByLabelText(/Historic OS Map Overlay/i) as HTMLSelectElement).value).toBe(
      stop1.historicLayerId
    );
  });
});
