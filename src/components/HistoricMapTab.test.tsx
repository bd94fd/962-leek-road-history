import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Profiler } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { GALLERY_ITEMS } from '../data/galleryData';
import {
  BASE_LAYERS,
  BGS_BOREHOLES,
  buildGeographUrl,
  buildMapillaryUrl,
  buildNlsSideBySideUrl,
  buildPanoramaxUrl,
  CORRIDOR_CENTER,
  GEOLOGY_WMS_OVERLAYS,
  HISTORIC_AERIAL_VIEWS,
  HISTORIC_OVERLAYS,
  LOCAL_MAP_PLATES,
  MAP_LANDMARKS,
  STATUTORY_HERITAGE_RECORDS,
} from '../data/mapData';
import { SOURCES } from '../data/sources';
import { buildHashState, parseHashState } from '../utils/hashState';

const {
  tileLayerInstances,
  imageOverlayInstances,
  wmsLayerInstances,
  markerInstances,
  polylineInstances,
  mapHandlers,
  markerMock,
  setViewMock,
  panToMock,
  fitBoundsMock,
  invalidateSizeMock,
  removeMapMock,
  removeLayerMock,
  markersClearLayersMock,
} = vi.hoisted(() => ({
  tileLayerInstances: [] as Array<{
    url: string;
    options: Record<string, unknown>;
    opacity: number;
    container: HTMLDivElement;
    handlers: Record<string, (() => void)[]>;
  }>,
  imageOverlayInstances: [] as Array<{
    url: string;
    bounds: [[number, number], [number, number]];
    options: Record<string, unknown>;
    opacity: number;
    element: HTMLImageElement;
  }>,
  wmsLayerInstances: [] as Array<{
    url: string;
    options: Record<string, unknown>;
    handlers: Record<string, (() => void)[]>;
  }>,
  markerInstances: [] as Array<{
    latlng: [number, number];
    options: Record<string, unknown>;
    element: HTMLDivElement;
    handlers: Record<string, ((event?: unknown) => void)[]>;
    setIcon: ReturnType<typeof vi.fn>;
    setZIndexOffset: ReturnType<typeof vi.fn>;
    openTooltip: ReturnType<typeof vi.fn>;
    setTooltipContent: ReturnType<typeof vi.fn>;
  }>,
  polylineInstances: [] as Array<{
    coords: [number, number][];
    options: Record<string, unknown>;
  }>,
  mapHandlers: {} as Record<string, ((event?: unknown) => void)[]>,
  markerMock: vi.fn(),
  setViewMock: vi.fn(),
  panToMock: vi.fn(),
  fitBoundsMock: vi.fn(),
  invalidateSizeMock: vi.fn(),
  removeMapMock: vi.fn(),
  removeLayerMock: vi.fn(),
  markersClearLayersMock: vi.fn(),
}));

vi.mock('leaflet', () => {
  const createLayerGroup = (initialLayers: unknown[] = []) => {
    const layers = [...initialLayers];
    return {
      addTo: vi.fn().mockReturnThis(),
      addLayer: vi.fn((l: unknown) => {
        layers.push(l);
      }),
      eachLayer: vi.fn((cb: (l: unknown) => void) => {
        for (const l of layers) {
          cb(l);
        }
      }),
      clearLayers: vi.fn(() => {
        layers.length = 0;
        markersClearLayersMock();
      }),
      removeLayer: vi.fn((l: unknown) => {
        const idx = layers.indexOf(l);
        if (idx >= 0) layers.splice(idx, 1);
      }),
    };
  };

  const mapMock = {
    setView: setViewMock,
    panTo: panToMock,
    fitBounds: fitBoundsMock,
    getBounds: vi.fn(() => ({ contains: vi.fn(() => true) })),
    getZoom: vi.fn(() => 16),
    invalidateSize: invalidateSizeMock,
    removeLayer: removeLayerMock,
    remove: removeMapMock,
    on: vi.fn((event: string, cb: (evt?: unknown) => void) => {
      mapHandlers[event] = mapHandlers[event] ?? [];
      mapHandlers[event].push(cb);
    }),
    off: vi.fn((event: string, cb?: (evt?: unknown) => void) => {
      if (!cb) {
        delete mapHandlers[event];
      } else if (mapHandlers[event]) {
        mapHandlers[event] = mapHandlers[event].filter((fn) => fn !== cb);
      }
    }),
  };

  const tileLayer = Object.assign(
    vi.fn((url: string, options: Record<string, unknown> = {}) => {
      const container = document.createElement('div');
      const record = {
        url,
        options,
        opacity: typeof options.opacity === 'number' ? options.opacity : 1,
        container,
        handlers: {} as Record<string, (() => void)[]>,
      };
      tileLayerInstances.push(record);
      return {
        addTo: vi.fn().mockReturnThis(),
        bringToBack: vi.fn().mockReturnThis(),
        getContainer: vi.fn(() => container),
        setOpacity: vi.fn((val: number) => {
          record.opacity = val;
        }),
        on: vi.fn((event: string, cb: () => void) => {
          record.handlers[event] = record.handlers[event] ?? [];
          record.handlers[event].push(cb);
        }),
        off: vi.fn((event: string) => {
          delete record.handlers[event];
        }),
      };
    }),
    {
      wms: vi.fn((url: string, options: Record<string, unknown> = {}) => {
        const record = {
          url,
          options,
          handlers: {} as Record<string, (() => void)[]>,
        };
        wmsLayerInstances.push(record);
        return {
          addTo: vi.fn().mockReturnThis(),
          on: vi.fn((event: string, cb: () => void) => {
            record.handlers[event] = record.handlers[event] ?? [];
            record.handlers[event].push(cb);
          }),
        };
      }),
    }
  );

  const marker = markerMock.mockImplementation(
    (latlng: [number, number], options: Record<string, unknown> = {}) => {
      const setIcon = vi.fn().mockReturnThis();
      const setZIndexOffset = vi.fn().mockReturnThis();
      const openTooltip = vi.fn().mockReturnThis();
      const setTooltipContent = vi.fn().mockReturnThis();
      const element = document.createElement('div');
      document.body.appendChild(element);
      const record = {
        latlng,
        options,
        element,
        handlers: {} as Record<string, ((event?: unknown) => void)[]>,
        setIcon,
        setZIndexOffset,
        openTooltip,
        setTooltipContent,
      };
      markerInstances.push(record);
      return {
        bindTooltip: vi.fn().mockReturnThis(),
        openTooltip,
        setTooltipContent,
        getElement: vi.fn(() => element),
        on: vi.fn((event: string, cb: (evt?: unknown) => void) => {
          record.handlers[event] = record.handlers[event] ?? [];
          record.handlers[event].push(cb);
        }),
        setIcon,
        setZIndexOffset,
        addTo: vi.fn().mockReturnThis(),
      };
    }
  );

  const polyline = vi.fn((coords: [number, number][], options: Record<string, unknown> = {}) => {
    polylineInstances.push({ coords, options });
    return {
      bindTooltip: vi.fn().mockReturnThis(),
      addTo: vi.fn().mockReturnThis(),
    };
  });

  const imageOverlay = vi.fn(
    (
      url: string,
      bounds: [[number, number], [number, number]],
      options: Record<string, unknown> = {}
    ) => {
      const element = document.createElement('img');
      const record = {
        url,
        bounds,
        options,
        opacity: typeof options.opacity === 'number' ? options.opacity : 1,
        element,
      };
      imageOverlayInstances.push(record);
      return {
        addTo: vi.fn().mockReturnThis(),
        bringToBack: vi.fn().mockReturnThis(),
        getElement: vi.fn(() => element),
        getBounds: vi.fn(() => ({
          getNorthWest: () => ({ lat: bounds[1][0], lng: bounds[0][1] }),
        })),
        setOpacity: vi.fn((val: number) => {
          record.opacity = val;
        }),
      };
    }
  );

  const divIcon = vi.fn((opts: Record<string, unknown>) => opts);

  return {
    default: {
      map: vi.fn(() => mapMock),
      layerGroup: vi.fn(createLayerGroup),
      tileLayer,
      imageOverlay,
      marker,
      polyline,
      divIcon,
    },
  };
});

import { PrintModeContext } from './CitationList';
import HistoricMapTab from './HistoricMapTab';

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
      expect(landmark.lat).toBeGreaterThan(53.0);
      expect(landmark.lat).toBeLessThan(53.08);
      expect(landmark.lon).toBeGreaterThan(-2.2);
      expect(landmark.lon).toBeLessThan(-2.1);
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

describe('HistoricMapTab component', () => {
  beforeEach(() => {
    tileLayerInstances.length = 0;
    imageOverlayInstances.length = 0;
    wmsLayerInstances.length = 0;
    for (const m of markerInstances) {
      m.element.remove();
    }
    markerInstances.length = 0;
    polylineInstances.length = 0;
    markerMock.mockClear();
    panToMock.mockClear();
    markersClearLayersMock.mockClear();
    setViewMock.mockClear();
    fitBoundsMock.mockClear();
    removeMapMock.mockClear();
    removeLayerMock.mockClear();
    localStorage.clear();
  });

  it('renders map controls, time-travel slider presets, geology WMS toggles, and accessible landmark inspector', async () => {
    const user = userEvent.setup();
    const onSelectImage = vi.fn();
    const onJumpToGallery = vi.fn();

    render(<HistoricMapTab onSelectImage={onSelectImage} onJumpToGallery={onJumpToGallery} />);

    expect(
      screen.getByRole('heading', {
        level: 2,
        name: /Time Travel Map — Bucknall & Hanley/i,
      })
    ).toBeTruthy();
    const mapCanvas = screen.getByTestId('historic-map-canvas');
    expect(mapCanvas.getAttribute('role')).toBe('region');
    expect(mapCanvas.getAttribute('aria-label')).toContain('Interactive corridor map canvas');

    // Interactive controls use border-control-border (>= 3:1 contrast) rather than border-[#DFD8CC]
    const recenterBtn = screen.getByRole('button', { name: 'Center on 962' });
    expect(recenterBtn.className).toContain('border-control-border');
    expect(recenterBtn.className).not.toContain('border-[#DFD8CC]');

    // Inspector hero button uses visible "Inspect Plate" label without aria-label override
    const initialInspector = screen.getByRole('complementary', {
      name: 'Selected map landmark details',
    });
    const heroPlateBtn = within(initialInspector).getByRole('button', {
      name: /^Inspect Plate\s*:/i,
    });
    expect(heroPlateBtn.hasAttribute('aria-label')).toBe(false);
    expect(heroPlateBtn.querySelector('img')?.getAttribute('alt')).toBe('');

    // Open floating Layers & Filters popover for base layer, opacity presets, historic edition, geology WMS, and pin filters
    await user.click(screen.getByRole('button', { name: /Layers & Filters/i }));

    // Base layer toggle switches from OSM to Esri World Imagery
    const aerialBtn = screen.getByRole('button', { name: 'Aerial Satellite' });
    await user.click(aerialBtn);
    expect(aerialBtn.getAttribute('aria-pressed')).toBe('true');
    expect(tileLayerInstances.some((t) => t.url.includes('arcgisonline.com'))).toBe(true);

    // Time-travel presets (0%, 50%, 100%) & slider
    const slider = screen.getByLabelText(/Time-Travel Opacity/i) as HTMLInputElement;
    expect(slider.value).toBe('65');

    await user.click(screen.getByRole('button', { name: 'Historic 100%' }));
    expect(slider.value).toBe('100');

    await user.click(screen.getByRole('button', { name: 'Modern 0%' }));
    expect(slider.value).toBe('0');

    fireEvent.change(slider, { target: { value: '50' } });
    expect(slider.value).toBe('50');

    // Switch historic OS edition (retired nls-25inch / nls.tileserver.com is removed)
    expect(HISTORIC_OVERLAYS.every((o) => !o.url?.includes('nls.tileserver.com'))).toBe(true);
    const historicSelect = screen.getByLabelText(/Historic OS Map Overlay/i) as HTMLSelectElement;
    await user.selectOptions(historicSelect, 'nls-1inch');
    expect(tileLayerInstances.some((t) => t.url.includes('1inch_2nd_ed'))).toBe(true);

    // Toggle BGS Bedrock WMS overlay
    const bedrockBtn = screen.getByRole('button', { name: /Bedrock \(Coal Measures\)/i });
    await user.click(bedrockBtn);
    expect(bedrockBtn.getAttribute('aria-pressed')).toBe('true');
    expect(wmsLayerInstances.some((w) => w.options.layers === 'BGS.50k.Bedrock')).toBe(true);

    // Active count badge updates on Layers & Filters button
    expect(screen.getByTestId('layers-active-count').textContent).toBe('1');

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

    // Street-level & historic map links exist inside inspector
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
    await user.click(within(inspector).getByRole('button', { name: /Open in Lightbox/i }));
    expect(onSelectImage).toHaveBeenCalledTimes(1);
    expect(onSelectImage.mock.calls[0][0].file).toBe('pasttrack_1964_bucknall_park_view.png');

    await user.click(within(inspector).getByRole('button', { name: /Browse Full Gallery/i }));
    expect(onJumpToGallery).toHaveBeenCalledTimes(1);

    // Pin category filter narrows the directory (re-open Layers & Filters popover if closed)
    if (!screen.queryByRole('button', { name: /Core Landmark \(5\)/i })) {
      await user.click(screen.getByRole('button', { name: /Layers & Filters/i }));
    }
    await user.click(screen.getByRole('button', { name: /Core Landmark \(5\)/i }));
    expect(
      screen.getByRole('heading', {
        level: 3,
        name: /Corridor Landmarks & Geo-Tagged Archive Directory \(5\)/i,
      })
    ).toBeTruthy();
  });

  it('uses uncropped object-contain framing in inspector preview, single-line opacity presets, and WCAG AA middot separator', async () => {
    const user = userEvent.setup();
    const onSelectImage = vi.fn();

    render(<HistoricMapTab onSelectImage={onSelectImage} />);

    // Open Layers & Filters popover to verify opacity presets and 2026 MRA plate buttons
    await user.click(screen.getByRole('button', { name: /Layers & Filters/i }));

    // Opacity presets prevent wrapping
    for (const label of ['Modern 0%', 'Split 50%', 'Historic 100%']) {
      const btn = screen.getByRole('button', { name: label });
      expect(btn.className).toContain('whitespace-nowrap');
    }

    // Middot separator between 2026 MRA plate buttons uses high-contrast #57524C
    const mineEntriesBtn = screen.getByRole('button', { name: 'View 2026 MRA Mine Entries Plate' });
    const separator = mineEntriesBtn.nextElementSibling;
    expect(separator?.textContent?.trim()).toBe('·');
    expect(separator?.className).toContain('text-[#57524C]');
    expect(separator?.className).not.toContain('text-[#DFD8CC]');

    // Inspector hero preview uses object-contain inside warm archival matte and invokes onSelectImage
    const inspector = screen.getByRole('complementary', {
      name: 'Selected map landmark details',
    });
    const heroPlateBtn = within(inspector).getByRole('button', {
      name: /^Inspect Plate\s*:/i,
    });
    expect(heroPlateBtn.className).toContain('bg-[#EFEAE0]');
    const heroImg = heroPlateBtn.querySelector('img');
    expect(heroImg?.className).toContain('object-contain');
    expect(heroImg?.className).not.toContain('object-cover');

    await user.click(heroPlateBtn);
    expect(onSelectImage).toHaveBeenCalledTimes(1);
    expect(onSelectImage.mock.calls[0][0].file).toBe(MAP_LANDMARKS[0].imageFile);
  });

  it('provides height-matched inspector tabs (Overview, Plates, Sources) with WAI-ARIA keyboard nav, archiveRef plate labels, and reset on landmark change', async () => {
    const user = userEvent.setup();
    const onSelectImage = vi.fn();

    render(<HistoricMapTab onSelectImage={onSelectImage} />);

    const inspector = screen.getByRole('complementary', {
      name: 'Selected map landmark details',
    });
    expect(inspector.className).toContain('lg:max-h-[646px]');

    // Default landmark (962 Leek Road) has secondary plates and sources
    const tablist = within(inspector).getByRole('tablist', { name: 'Landmark inspector sections' });
    const overviewTab = within(tablist).getByRole('tab', { name: 'Overview' });
    const platesTab = within(tablist).getByRole('tab', { name: /^Plates \(\d+\)$/ });
    const sourcesTab = within(tablist).getByRole('tab', { name: /^Sources \(\d+\)$/ });

    expect(overviewTab.getAttribute('aria-selected')).toBe('true');
    expect(platesTab.getAttribute('aria-selected')).toBe('false');
    expect(sourcesTab.getAttribute('aria-selected')).toBe('false');

    // Keyboard ArrowRight moves to Plates tab
    overviewTab.focus();
    await user.keyboard('{ArrowRight}');
    expect(platesTab.getAttribute('aria-selected')).toBe('true');

    const platesPanel = within(inspector).getByRole('tabpanel');
    const plateButtons = within(platesPanel).getAllByRole('button');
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

  it('renders a clean static landmark summary table in PrintModeContext', () => {
    render(
      <PrintModeContext value={true}>
        <HistoricMapTab onSelectImage={vi.fn()} />
      </PrintModeContext>
    );

    expect(screen.queryByTestId('historic-map-canvas')).toBeNull();
    const table = screen.getByRole('table');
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
      await user.click(screen.getByRole('button', { name: 'Center on 962' }));
      expect(setViewMock).toHaveBeenCalledWith(
        [CORRIDOR_CENTER.lat, CORRIDOR_CENTER.lon],
        CORRIDOR_CENTER.zoom,
        { animate: false }
      );

      setViewMock.mockClear();
      await user.click(screen.getByRole('button', { name: 'Guided Era Tour' }));
      expect(setViewMock).toHaveBeenCalledWith(expect.any(Array), expect.any(Number), {
        animate: false,
      });
    } finally {
      window.matchMedia = originalMatchMedia;
    }
  });

  it('updates only previously-selected and newly-selected markers in place without calling L.marker again', async () => {
    const user = userEvent.setup();
    render(<HistoricMapTab onSelectImage={vi.fn()} />);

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
    await user.click(screen.getByRole('button', { name: /Layers & Filters/i }));
    const geologyFilter = screen.getByRole('button', { name: /^Geology & Mining \(\d+\)$/i });
    await user.click(geologyFilter);
    expect(markerMock).toHaveBeenCalledTimes(initialMarkerCalls);

    // Restoring All re-creates the previously removed markers
    await user.click(
      screen.getByRole('button', { name: new RegExp(`^All \\(${MAP_LANDMARKS.length}\\)$`) })
    );
    expect(markerMock.mock.calls.length).toBeGreaterThan(initialMarkerCalls);
  });

  it('surfaces deduplicated tileerror warnings for base, NLS historic, and BGS WMS layers and dismisses cleanly', async () => {
    const user = userEvent.setup();
    render(<HistoricMapTab onSelectImage={vi.fn()} />);

    // Enable BGS Bedrock WMS overlay inside Layers & Filters popover so a WMS layer is mounted
    await user.click(screen.getByRole('button', { name: /Layers & Filters/i }));
    await user.click(screen.getByRole('button', { name: /Bedrock \(Coal Measures\)/i }));

    expect(tileLayerInstances.length).toBeGreaterThanOrEqual(2);
    expect(wmsLayerInstances.length).toBeGreaterThanOrEqual(1);

    const baseLayer = tileLayerInstances[0];
    const historicLayer = tileLayerInstances[1];
    const wmsLayer = wmsLayerInstances[0];

    act(() => {
      baseLayer.handlers.tileerror?.forEach((cb) => {
        cb();
      });
      baseLayer.handlers.tileerror?.forEach((cb) => {
        cb();
      }); // duplicate should deduplicate
      historicLayer.handlers.tileerror?.forEach((cb) => {
        cb();
      });
      wmsLayer.handlers.tileerror?.forEach((cb) => {
        cb();
      });
    });

    const alertText = screen.getByText(/Affected layer\(s\):/i);
    expect(alertText.textContent).toContain(BASE_LAYERS[0].label);
    expect(alertText.textContent).toContain(HISTORIC_OVERLAYS[0].label);
    expect(alertText.textContent).toContain(GEOLOGY_WMS_OVERLAYS[0].label);
    // Deduplication: base layer label should appear only once
    const occurrences = alertText.textContent?.split(BASE_LAYERS[0].label).length ?? 0;
    expect(occurrences).toBe(2);

    await user.click(screen.getByRole('button', { name: 'Dismiss' }));
    expect(screen.queryByText(/Affected layer\(s\):/i)).toBeNull();
  });

  it('updates the inspector and switches out of the Guided Era Tour rail when a Leaflet marker is clicked directly', async () => {
    const user = userEvent.setup();
    render(<HistoricMapTab onSelectImage={vi.fn()} />);

    // Enter Guided Era Tour mode first (docked rail switches from landmark inspector to tour panel)
    await user.click(screen.getByRole('button', { name: 'Guided Era Tour' }));
    const tourAside = screen.getByRole('complementary', { name: 'Guided Era Tour' });
    expect(within(tourAside).getByText(/Era Evidence Plates/i)).toBeTruthy();

    // Trigger Leaflet marker click on the 3rd landmark directly
    const targetIndex = 2;
    const targetLandmark = MAP_LANDMARKS[targetIndex];
    act(() => {
      markerInstances[targetIndex].handlers.click?.forEach((cb) => {
        cb();
      });
    });

    const inspector = screen.getByRole('complementary', {
      name: 'Selected map landmark details',
    });
    expect(within(inspector).queryByText(/Era Evidence Plates/i)).toBeNull();
    expect(
      within(inspector).getByRole('heading', { level: 3, name: targetLandmark.title })
    ).toBeTruthy();
  });

  it('detaches the historic tile layer at 0% opacity, avoids creating new historic layers while hidden, suppresses stale tileerrors, and reattaches above 0%', async () => {
    const user = userEvent.setup();
    render(<HistoricMapTab onSelectImage={vi.fn()} />);

    const initialHistoricLayer = tileLayerInstances[1];
    const savedCallbacks = [...(initialHistoricLayer.handlers.tileerror ?? [])];
    const countBeforeDetach = tileLayerInstances.length;

    await user.click(screen.getByRole('button', { name: /Layers & Filters/i }));
    await user.click(screen.getByRole('button', { name: 'Modern 0%' }));
    expect(removeLayerMock).toHaveBeenCalled();

    // Firing a previously captured tileerror callback while opacity === 0 must not surface an alert
    act(() => {
      savedCallbacks.forEach((cb) => {
        cb();
      });
    });
    expect(screen.queryByText(/Affected layer\(s\):/i)).toBeNull();

    // Switching historic overlay while opacity is 0% must not instantiate a tile layer
    const historicSelect = screen.getByLabelText(/Historic OS Map Overlay/i) as HTMLSelectElement;
    await user.selectOptions(historicSelect, 'nls-1inch');
    expect(tileLayerInstances.length).toBe(countBeforeDetach);

    // Raising opacity above 0% reattaches the selected historic overlay
    await user.click(screen.getByRole('button', { name: 'Historic 100%' }));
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

  it('switches to Split Curtain mode with dynamic overlay/base labels, clip-path, and full keyboard/ARIA slider controls', async () => {
    const user = userEvent.setup();
    render(<HistoricMapTab onSelectImage={vi.fn()} />);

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

    await user.click(screen.getByRole('button', { name: /Layers & Filters/i }));
    const trailBtn = screen.getByRole('button', { name: /Trains & Canal Walk \(5\)/i });
    await user.click(trailBtn);
    expect(trailBtn.getAttribute('aria-pressed')).toBe('true');

    // Dashed polyline in Canal Teal (#1F5E5B) and fitBounds called
    const trailLine = polylineInstances.find((p) => p.options.dashArray === '8 8');
    expect(trailLine).toBeDefined();
    expect(trailLine?.options.color).toBe('#1F5E5B');
    expect(trailLine?.coords).toHaveLength(5);
    expect(fitBoundsMock).toHaveBeenCalled();

    // Stop card shows STOP 1 OF 5, Mark Spotted toggle, Read & Listen, and Next Stop
    const inspector = screen.getByRole('complementary', { name: 'Selected map landmark details' });
    expect(within(inspector).getByText(/STOP 1 OF 5/i)).toBeTruthy();

    const stampBtn = within(inspector).getByRole('button', { name: /Mark Spotted/i });
    await user.click(stampBtn);
    expect(within(inspector).getByRole('button', { name: /Spotted ✓/i })).toBeTruthy();

    await user.click(within(inspector).getByRole('button', { name: /Read & Listen/i }));
    expect(onOpenStory).toHaveBeenCalledTimes(1);

    await user.click(within(inspector).getByRole('button', { name: /Next Stop/i }));
    expect(within(inspector).getByText(/STOP 2 OF 5/i)).toBeTruthy();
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

    await user.click(screen.getByRole('button', { name: /Layers & Filters/i }));

    // Plain editorial labels (no raw GIS acronyms)
    expect(screen.getByRole('button', { name: 'Street Map' })).toBeTruthy();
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
      const trailBtn = screen.getByRole('button', { name: /Trains & Canal Walk \(5\)/i });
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
          .getByRole('button', { name: /Trains & Canal Walk \(5\)/i })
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
    const timeSlider = document.getElementById('time-travel-slider');
    expect(timeSlider?.className).toContain('min-h-[36px]');

    await user.click(screen.getByRole('button', { name: /Layers & Filters/i }));
    const opacityGroup = screen.getByRole('group', { name: 'Opacity presets' });
    for (const presetBtn of within(opacityGroup).getAllByRole('button')) {
      expect(presetBtn.className).toContain('min-h-[36px]');
    }

    // 2026 MRA plate buttons
    const mineEntriesBtn = screen.getByRole('button', {
      name: 'View 2026 MRA Mine Entries Plate',
    });
    const shallowWorkingsBtn = screen.getByRole('button', {
      name: 'View 2026 Shallow Workings Plate',
    });
    expect(mineEntriesBtn.className).toContain('min-h-[36px]');
    expect(shallowWorkingsBtn.className).toContain('min-h-[36px]');

    // Tile-error banner buttons
    act(() => {
      tileLayerInstances[0]?.handlers.tileerror?.[0]?.();
    });
    const useLocalBtn = await screen.findByRole('button', { name: 'Use Local Plates' });
    expect(useLocalBtn.className).toContain('min-h-[36px]');
    const tileBanner = useLocalBtn.closest('[role="status"]') as HTMLElement;
    const dismissTileBtn = within(tileBanner).getByRole('button', { name: 'Dismiss' });
    expect(dismissTileBtn.className).toContain('min-h-[36px]');
  });

  it('validates and renders all 19 BGS boreholes and 7 statutory heritage records', () => {
    const sourceIds = new Set(Object.keys(SOURCES));
    const landmarkIds = new Set(MAP_LANDMARKS.map((l) => l.id));

    expect(MAP_LANDMARKS).toHaveLength(70);
    expect(BGS_BOREHOLES).toHaveLength(19);
    const openPdfBoreholes = BGS_BOREHOLES.filter((b) => b.depthRecorded);
    const unrecordedBoreholes = BGS_BOREHOLES.filter((b) => !b.depthRecorded);
    expect(openPdfBoreholes).toHaveLength(10);
    expect(unrecordedBoreholes).toHaveLength(9);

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

    expect(STATUTORY_HERITAGE_RECORDS).toHaveLength(22);
    for (const rec of STATUTORY_HERITAGE_RECORDS) {
      expect(sourceIds.has(rec.sourceId)).toBe(true);
      expect(landmarkIds.has(rec.landmarkId)).toBe(true);
      expect(rec.url).toMatch(/^https:\/\//);
    }

    render(<HistoricMapTab onSelectImage={vi.fn()} />);

    expect(
      screen.getByRole('heading', {
        level: 3,
        name: /BGS Boreholes \(19 within 300 m\) & Statutory Heritage \(22\)/i,
      })
    ).toBeTruthy();
    expect(screen.getByText(/SJ84NE204/)).toBeTruthy();
    expect(screen.getByText(/SJ84NE951/)).toBeTruthy();
    expect(screen.getAllByText(/Caldon Canal Conservation Area/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/NHLE 1119707/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/NHLE 1297963/i).length).toBeGreaterThan(0);
  });

  it('reactively syncs initialMapParams changes after initial mount without echoing back', async () => {
    const onMapStateChange = vi.fn();
    const { rerender } = render(
      <HistoricMapTab
        onSelectImage={vi.fn()}
        initialMapParams={{ tour: 'chronological-era', tourStep: 2 }}
        onMapStateChange={onMapStateChange}
      />
    );

    const tourRegion = screen.getByRole('complementary', { name: 'Guided Era Tour' });
    expect(
      within(tourRegion).getByRole('heading', {
        level: 3,
        name: /Biddulph Valley Railway & Hanley–Bucknall Colliery/i,
      })
    ).toBeTruthy();
    onMapStateChange.mockClear();

    rerender(
      <HistoricMapTab
        onSelectImage={vi.fn()}
        initialMapParams={{ tour: 'chronological-era', tourStep: 5 }}
        onMapStateChange={onMapStateChange}
      />
    );

    const updatedTourRegion = screen.getByRole('complementary', { name: 'Guided Era Tour' });
    const step5Btn = within(updatedTourRegion).getByRole('button', { name: /^5\./ });
    expect(step5Btn.getAttribute('aria-current')).toBe('step');
    expect(onMapStateChange).not.toHaveBeenCalled();

    rerender(
      <HistoricMapTab
        onSelectImage={vi.fn()}
        initialMapParams={{ opacity: 35 }}
        onMapStateChange={onMapStateChange}
      />
    );

    const opacitySlider = screen.getByRole('slider') as HTMLInputElement;
    expect(opacitySlider.value).toBe('35');
    expect(onMapStateChange).not.toHaveBeenCalled();
  });

  it('closes floating Layers & Filters popover on Escape returning focus to trigger, exposes More menu, mounts 4-sheet OS 6-inch local plates, local-only 1902 Hospital plan, and 1931–1937 aerial camera pins', async () => {
    const user = userEvent.setup();
    const onSelectImage = vi.fn();
    render(<HistoricMapTab onSelectImage={onSelectImage} />);

    // 1. Layers & Filters popover opens and closes on Escape returning focus to trigger
    const layersBtn = screen.getByRole('button', { name: /Layers & Filters/i });
    await user.click(layersBtn);
    expect(screen.getByRole('complementary', { name: 'Layers and Filters' })).toBeTruthy();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('complementary', { name: 'Layers and Filters' })).toBeNull();
    expect(document.activeElement).toBe(layersBtn);

    // 2. More menu exposes Copy Link and NLS Side-by-Side
    const moreBtn = screen.getByRole('button', { name: /^More$/i });
    await user.click(moreBtn);
    expect(screen.getByRole('menuitem', { name: /Copy Link to current map view/i })).toBeTruthy();
    expect(
      screen.getByRole('menuitem', { name: /NLS Side-by-Side/i }).getAttribute('href')
    ).toContain('maps.nls.uk');
    await user.keyboard('{Escape}');
    expect(document.activeElement).toBe(moreBtn);

    // 3. Switching to Local Plates mounts all 4 OS 6-inch sheets
    await user.click(layersBtn);
    imageOverlayInstances.length = 0;
    await user.click(screen.getByRole('button', { name: 'Local Plates' }));
    const osSheets = imageOverlayInstances.filter((img) =>
      img.url.includes('commons_1883_1894_os_six_inch_staffs_')
    );
    expect(osSheets).toHaveLength(4);

    // 4. Selecting local-only 1902 Bucknall Hospital plan mounts its local plate and updates Split Curtain labels
    const historicSelect = screen.getByLabelText(/Historic OS Map Overlay/i) as HTMLSelectElement;
    await user.selectOptions(historicSelect, 'bucknall-hospital-1902');
    expect(
      imageOverlayInstances.some((img) =>
        img.url.includes('commons_1902_bucknall_hospital_plan_wellcome_v0047600')
      )
    ).toBe(true);

    await user.click(screen.getByRole('button', { name: 'Split Curtain' }));
    const curtainOverlay = screen.getByTestId('split-curtain-overlay');
    expect(within(curtainOverlay).getByText('1902 Hospital Plan')).toBeTruthy();

    // 5. Enabling 1931–1937 Aerials mounts 6 camera markers and clicking one opens its lightbox plate
    if (!screen.queryByRole('button', { name: /1931–1937 Aerials/i })) {
      await user.click(layersBtn);
    }
    const markerCountBeforeAerials = markerInstances.length;
    await user.click(screen.getByRole('button', { name: /1931–1937 Aerials \(6\)/i }));
    expect(markerInstances.length).toBe(markerCountBeforeAerials + HISTORIC_AERIAL_VIEWS.length);

    const firstAerialMarker = markerInstances[markerCountBeforeAerials];
    act(() => {
      firstAerialMarker.handlers.click?.forEach((cb) => {
        cb();
      });
    });
    expect(onSelectImage).toHaveBeenCalledTimes(1);
    expect(onSelectImage.mock.calls[0][0].file).toBe(HISTORIC_AERIAL_VIEWS[0].imageFile);
  });

  it('mounts all 6 NLS S3 overlays with verified maxNativeZoom, propagates tms: true only for nls-25k, provides local fallbacks, and round-trips URL hashes', async () => {
    const user = userEvent.setup();
    render(<HistoricMapTab onSelectImage={vi.fn()} />);

    const layersBtn = screen.getByRole('button', { name: /Layers & Filters/i });
    await user.click(layersBtn);
    const historicSelect = screen.getByLabelText(/Historic OS Map Overlay/i) as HTMLSelectElement;

    const expectedOverlays: Array<{
      id: (typeof HISTORIC_OVERLAYS)[number]['id'];
      urlPart: string;
      maxNativeZoom: number;
      tms: boolean;
      fallbackPart: string;
    }> = [
      {
        id: 'nls-6inch',
        urlPart: 'os/6inchsecond/',
        maxNativeZoom: 17,
        tms: false,
        fallbackPart: 'commons_1883_1894_os_six_inch_staffs_012_sw',
      },
      {
        id: 'nls-6inch-1st',
        urlPart: 'os/six-inch-staffordshire/',
        maxNativeZoom: 17,
        tms: false,
        fallbackPart: 'commons_1883_1894_os_six_inch_staffs_012_sw',
      },
      {
        id: 'nls-25inch',
        urlPart: '25_inch/stafford/',
        maxNativeZoom: 18,
        tms: false,
        fallbackPart: 'potteries_1900_os_abbey_hulton',
      },
      {
        id: 'nls-1inch',
        urlPart: '1inch_2nd_ed/',
        maxNativeZoom: 16,
        tms: false,
        fallbackPart: 'commons_1947_os_one_inch_sheet_110',
      },
      {
        id: 'nls-25k',
        urlPart: 'os/25000/',
        maxNativeZoom: 16,
        tms: true,
        fallbackPart: 'sabre_1951_os25k_leek_road',
      },
      {
        id: 'nls-natgrid-10k',
        urlPart: 'os/britain10knatgrid/',
        maxNativeZoom: 16,
        tms: false,
        fallbackPart: 'sabre_1951_os25k_leek_road',
      },
    ];

    for (const cfg of expectedOverlays) {
      // Verify LOCAL_MAP_PLATES fallback exists
      expect(LOCAL_MAP_PLATES[cfg.id]).toBeDefined();
      expect(LOCAL_MAP_PLATES[cfg.id].imageFile).toContain(cfg.fallbackPart);

      // Verify URL hash round-trip
      const hash = buildHashState({
        tab: 'map',
        cat: 'All',
        img: null,
        map: { historic: cfg.id },
      });
      const parsed = parseHashState(hash);
      if (cfg.id === 'nls-6inch') {
        expect(parsed.map?.historic).toBeUndefined();
      } else {
        expect(hash).toContain(`historic=${cfg.id}`);
        expect(parsed.map?.historic).toBe(cfg.id);
      }

      // Select overlay in UI and verify Leaflet tileLayer arguments
      tileLayerInstances.length = 0;
      if (historicSelect.value !== cfg.id) {
        await user.selectOptions(historicSelect, cfg.id);
        const mounted = tileLayerInstances[tileLayerInstances.length - 1];
        expect(mounted).toBeDefined();
        expect(mounted.url).toContain('https://mapseries-tilesets.s3.amazonaws.com/');
        expect(mounted.url).toContain(cfg.urlPart);
        expect(mounted.options.maxNativeZoom).toBe(cfg.maxNativeZoom);
        expect(mounted.options.tms).toBe(cfg.tms);
      }
    }
  });

  it('supports comparing any two historic or modern layers directly in header with Swap, TMS/mosaic/local-only base slot mounting, and SplitCurtainSlider label sync', async () => {
    const user = userEvent.setup();
    render(<HistoricMapTab isActive onSelectImage={vi.fn()} />);

    const leftSelect = screen.getByLabelText(/Historic OS Map Overlay/i) as HTMLSelectElement;
    const rightSelect = screen.getByLabelText(
      /Right comparison layer|Base map layer/i
    ) as HTMLSelectElement;
    const swapBtn = screen.getByRole('button', { name: /Swap/i });

    // Select two historic maps: 1950s OS 1:10,560 on Left vs 1877–1889 OS 6-inch 1st Ed. on Right
    tileLayerInstances.length = 0;
    await user.selectOptions(leftSelect, 'nls-natgrid-10k');
    await user.selectOptions(rightSelect, 'nls-6inch-1st');
    expect(
      tileLayerInstances.some(
        (t) => t.url.includes('os/britain10knatgrid/') && t.options.maxNativeZoom === 16
      )
    ).toBe(true);
    expect(
      tileLayerInstances.some(
        (t) => t.url.includes('os/six-inch-staffordshire/') && t.options.maxNativeZoom === 17
      )
    ).toBe(true);

    // Switch to Split Curtain and verify both labels match the two historic layers
    await user.click(screen.getByRole('button', { name: 'Split Curtain' }));
    const curtainSlider = screen.getByRole('slider', { name: /Compare|Split/i });
    expect(curtainSlider.getAttribute('aria-valuetext')).toContain('1949');
    expect(curtainSlider.getAttribute('aria-valuetext')).toContain('1874');

    // Swap layers and verify selectors and curtain labels swap
    await user.click(swapBtn);
    expect(leftSelect.value).toBe('nls-6inch-1st');
    expect(rightSelect.value).toBe('nls-natgrid-10k');

    // Mount nls-25k in the right/base slot -> tms: true must propagate
    tileLayerInstances.length = 0;
    await user.selectOptions(rightSelect, 'nls-25k');
    expect(
      tileLayerInstances.some((t) => t.url.includes('os/25000/') && t.options.tms === true)
    ).toBe(true);

    // Mount local-only bucknall-hospital-1902 in the right/base slot -> mounts imageOverlay without crashing
    imageOverlayInstances.length = 0;
    await user.selectOptions(rightSelect, 'bucknall-hospital-1902');
    expect(
      imageOverlayInstances.some((c) =>
        c.url.includes('commons_1902_bucknall_hospital_plan_wellcome_v0047600')
      )
    ).toBe(true);
  });

  it('anchors Layers & Filters popover with top-full mt-2 inside header, wraps mobile Fade slider, and supports WAI-ARIA More menu keyboard navigation', async () => {
    const user = userEvent.setup();
    render(<HistoricMapTab isActive onSelectImage={vi.fn()} />);

    // Fade slider wraps cleanly on mobile (basis-full sm:basis-auto sm:flex-1)
    const slider = screen.getByLabelText(/Time-Travel Opacity/i);
    expect(slider.parentElement?.className).toContain('basis-full');
    expect(slider.parentElement?.className).toContain('sm:basis-auto');
    expect(slider.parentElement?.className).toContain('sm:flex-1');

    // Layers & Filters popover is anchored inside the header section with top-full mt-2
    const controlsSection = screen.getByRole('region', { name: 'Time Travel Map Controls' });
    await user.click(screen.getByRole('button', { name: /Layers & Filters/i }));
    const popover = document.getElementById('historic-map-layers-popover');
    if (!popover) throw new Error('Expected #historic-map-layers-popover to be rendered');
    expect(controlsSection.contains(popover)).toBe(true);
    expect(popover.className).toContain('top-full');
    expect(popover.className).toContain('mt-2');
    expect(popover.className).not.toContain('top-[104px]');
    expect(popover.className).not.toContain('sm:top-[64px]');

    // Close Layers popover and open More menu
    await user.keyboard('{Escape}');
    const moreBtn = screen.getByRole('button', { name: /^More$/i });
    await user.click(moreBtn);

    const moreMenu = document.getElementById('historic-map-more-menu');
    if (!moreMenu) throw new Error('Expected #historic-map-more-menu to be rendered');
    expect(moreMenu.className).toContain('left-0');
    expect(moreMenu.className).toContain('sm:left-auto');
    expect(moreMenu.className).toContain('sm:right-0');
    expect(moreMenu.className).toContain('max-w-[calc(100vw-2rem)]');

    const menuItems = within(moreMenu).getAllByRole('menuitem');
    expect(menuItems.length).toBeGreaterThanOrEqual(2);
    expect(document.activeElement).toBe(menuItems[0]);

    // ArrowDown -> next item, End -> last item, Home -> first item, Escape -> closes & returns focus
    await user.keyboard('{ArrowDown}');
    expect(document.activeElement).toBe(menuItems[1]);
    await user.keyboard('{End}');
    expect(document.activeElement).toBe(menuItems[menuItems.length - 1]);
    await user.keyboard('{Home}');
    expect(document.activeElement).toBe(menuItems[0]);
    await user.keyboard('{Escape}');
    expect(document.getElementById('historic-map-more-menu')).toBeNull();
    expect(document.activeElement).toBe(moreBtn);
  });

  it('gives 1931–1937 aerial camera pins 44x44px touch targets and full keyboard accessibility, and persists Wave 2 params in URL hash', async () => {
    const user = userEvent.setup();
    const onMapStateChange = vi.fn();
    const onSelectImage = vi.fn();

    const { rerender } = render(
      <HistoricMapTab isActive onMapStateChange={onMapStateChange} onSelectImage={onSelectImage} />
    );

    // Enable Split mode, Aerials, and Local Plates and verify Wave 2 params emitted
    await user.click(screen.getByRole('button', { name: 'Split Curtain' }));
    await user.click(screen.getByRole('button', { name: /Layers & Filters/i }));
    await user.click(screen.getByRole('button', { name: /1931–1937 Aerials/i }));
    await user.click(screen.getByRole('button', { name: 'Local Plates' }));

    const lastEmit = onMapStateChange.mock.calls[onMapStateChange.mock.calls.length - 1]?.[0];
    expect(lastEmit).toMatchObject({
      comparisonMode: 'split',
      showAerialViews: true,
      tileMode: 'local',
    });

    // Verify 44x44px aerial camera pin iconSize & keyboard accessibility
    const aerialMarkers = markerInstances.filter((m) =>
      String((m.options?.icon as { className?: string } | undefined)?.className ?? '').includes(
        'leek962-aerial-pin'
      )
    );
    expect(aerialMarkers.length).toBeGreaterThanOrEqual(2);
    expect(
      (aerialMarkers[0].options?.icon as { iconSize?: number[] } | undefined)?.iconSize
    ).toEqual([44, 44]);
    expect(
      (aerialMarkers[0].options?.icon as { iconAnchor?: number[] } | undefined)?.iconAnchor
    ).toEqual([22, 22]);
    const firstEl = aerialMarkers[0].element;
    const secondEl = aerialMarkers[1].element;
    expect(firstEl.getAttribute('role')).toBe('button');
    expect(firstEl.getAttribute('aria-label')).toContain('193');
    expect(firstEl.getAttribute('tabindex')).toBe('0');
    expect(secondEl.getAttribute('tabindex')).toBe('-1');

    // ArrowRight moves roving tabindex to second aerial pin
    const arrowRightEvent = new KeyboardEvent('keydown', { key: 'ArrowRight', cancelable: true });
    for (const cb of aerialMarkers[0].handlers.keydown ?? []) {
      cb({ originalEvent: arrowRightEvent });
    }
    expect(secondEl.getAttribute('tabindex')).toBe('0');
    expect(firstEl.getAttribute('tabindex')).toBe('-1');

    // Enter activates the aerial pin and opens the lightbox
    const enterEvent = new KeyboardEvent('keydown', { key: 'Enter', cancelable: true });
    for (const cb of aerialMarkers[1].handlers.keydown ?? []) {
      cb({ originalEvent: enterEvent });
    }
    expect(onSelectImage).toHaveBeenCalled();

    // Inbound initialMapParams update restores Wave 2 params cleanly
    rerender(
      <HistoricMapTab
        isActive
        onMapStateChange={onMapStateChange}
        onSelectImage={onSelectImage}
        initialMapParams={{
          base: 'esri-aerial',
          historic: 'nls-1inch',
          comparisonMode: 'split',
          splitPercent: 75,
          showAerialViews: true,
          tileMode: 'local',
        }}
      />
    );
    const curtainSlider = screen.getByRole('slider', { name: /Compare|Split/i });
    expect(curtainSlider.getAttribute('aria-valuenow')).toBe('75');
  });

  it('isolates Leaflet mousemove OSGB36 readout and opacity slider drag ticks from parent re-renders and per-tick URL state commits', async () => {
    const onMapStateChange = vi.fn();
    let renderCount = 0;
    const onRender = () => {
      renderCount += 1;
    };

    const rafCallbacks: FrameRequestCallback[] = [];
    const rafSpy = vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
      rafCallbacks.push(cb);
      return rafCallbacks.length;
    });
    const cafSpy = vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});

    try {
      render(
        <Profiler id="historic-map" onRender={onRender}>
          <HistoricMapTab isActive onMapStateChange={onMapStateChange} onSelectImage={vi.fn()} />
        </Profiler>
      );

      const rendersAfterMount = renderCount;
      onMapStateChange.mockClear();

      // 1. Repeated Leaflet mousemove events update readout via rAF without re-rendering HistoricMapTab
      const handlers = mapHandlers.mousemove ?? [];
      expect(handlers.length).toBeGreaterThan(0);
      act(() => {
        for (let i = 0; i < 6; i += 1) {
          for (const cb of handlers) {
            cb({ latlng: { lat: 53.02656 + i * 0.0001, lng: -2.15276 } });
          }
        }
        while (rafCallbacks.length > 0) {
          const fn = rafCallbacks.shift();
          fn?.(16);
        }
      });

      // Readout updated inside LiveOsgbReadout; 6 mousemoves coalesced into at most 1 child commit
      expect(screen.getByTestId('live-osgb-readout').textContent).toContain('OS Grid: SJ');
      expect(renderCount - rendersAfterMount).toBeLessThanOrEqual(1);

      // 2. Rapid opacity slider drags apply Leaflet opacity immediately without firing onMapStateChange per tick
      const opacitySlider = document.getElementById('time-travel-slider') as HTMLInputElement;
      expect(opacitySlider).toBeTruthy();
      fireEvent.change(opacitySlider, { target: { value: '50' } });
      fireEvent.change(opacitySlider, { target: { value: '45' } });
      fireEvent.change(opacitySlider, { target: { value: '40' } });

      expect(onMapStateChange).not.toHaveBeenCalled();
      const historicLayer = tileLayerInstances[tileLayerInstances.length - 1];
      expect(historicLayer.opacity).toBeCloseTo(0.4, 2);

      // Pointer up commits final opacity once
      fireEvent.pointerUp(opacitySlider);
      expect(onMapStateChange).toHaveBeenCalledTimes(1);
      expect(onMapStateChange.mock.calls[0]?.[0]).toMatchObject({ opacity: 40 });
    } finally {
      rafSpy.mockRestore();
      cafSpy.mockRestore();
    }
  });

  it('stacks mobile map layer selectors in a two-row grid, caps mobile canvas height, and uses editorial typography tokens on heritage and borehole cards', async () => {
    const user = userEvent.setup();
    render(<HistoricMapTab onSelectImage={vi.fn()} />);

    const dualBar = screen.getByTestId('map-dual-layer-bar');
    expect(dualBar.className).toContain('grid');
    expect(dualBar.className).toContain('grid-cols-[minmax(0,1fr)_auto]');
    expect(dualBar.className).toContain('sm:flex');
    expect(dualBar.className).toContain('sm:flex-nowrap');

    const osSelect = document.getElementById('historic-os-select') as HTMLSelectElement;
    const baseSelect = document.getElementById('historic-base-select') as HTMLSelectElement;
    const initialOs = osSelect.value;
    const initialBase = baseSelect.value;
    await user.click(screen.getByRole('button', { name: 'Swap comparison map layers' }));
    expect(osSelect.value).toBe(initialBase);
    expect(baseSelect.value).toBe(initialOs);

    const mapCanvas = screen.getByTestId('historic-map-canvas');
    const mapWrapper = mapCanvas.parentElement;
    expect(mapWrapper?.className).toContain('h-[clamp(320px,45svh,380px)]');
    expect(mapWrapper?.className).not.toContain('h-[460px]');

    const refSection = screen.getByRole('region', {
      name: 'BGS Boreholes and Statutory Heritage Reference',
    });
    const heritageCards = refSection.querySelectorAll(
      'article[data-record-id^="statutory-heritage-"]'
    );
    expect(heritageCards.length).toBeGreaterThan(0);
    for (const card of heritageCards) {
      const paragraphs = card.querySelectorAll('p');
      expect(paragraphs[0]?.className).toContain('text-copy-value');
      expect(paragraphs[0]?.className).not.toContain('text-sm');
      expect(paragraphs[1]?.className).toContain('text-copy-secondary');
      expect(paragraphs[1]?.className).not.toContain('text-sm');
    }

    const boreholeCards = refSection.querySelectorAll('article[data-record-id^="bgs-borehole-"]');
    expect(boreholeCards.length).toBeGreaterThan(0);
    for (const card of boreholeCards) {
      const paragraphs = card.querySelectorAll('p');
      expect(paragraphs[0]?.className).toContain('text-copy-value');
      expect(paragraphs[0]?.className).not.toContain('text-sm');
      expect(paragraphs[1]?.className).toContain('text-copy-secondary');
      expect(paragraphs[1]?.className).not.toContain('text-sm');
    }
  });
});
