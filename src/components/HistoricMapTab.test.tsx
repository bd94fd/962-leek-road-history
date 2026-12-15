import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  BASE_LAYERS,
  CORRIDOR_CENTER,
  GEOLOGY_WMS_OVERLAYS,
  HISTORIC_OVERLAYS,
  MAP_LANDMARKS,
  buildGeographUrl,
  buildMapillaryUrl,
  buildNlsSideBySideUrl,
  buildPanoramaxUrl,
} from '../data/mapData';
import { GALLERY_ITEMS } from '../data/galleryData';
import { SOURCES } from '../data/sources';

const {
  tileLayerInstances,
  wmsLayerInstances,
  markerInstances,
  setViewMock,
  removeMapMock,
  removeLayerMock,
} = vi.hoisted(() => ({
  tileLayerInstances: [] as Array<{
    url: string;
    options: Record<string, unknown>;
    opacity: number;
    handlers: Record<string, (() => void)[]>;
  }>,
  wmsLayerInstances: [] as Array<{
    url: string;
    options: Record<string, unknown>;
    handlers: Record<string, (() => void)[]>;
  }>,
  markerInstances: [] as Array<{
    latlng: [number, number];
    options: Record<string, unknown>;
    handlers: Record<string, (() => void)[]>;
  }>,
  setViewMock: vi.fn(),
  removeMapMock: vi.fn(),
  removeLayerMock: vi.fn(),
}));

vi.mock('leaflet', () => {
  const createLayerGroup = () => ({
    addTo: vi.fn().mockReturnThis(),
    clearLayers: vi.fn(),
  });

  const mapMock = {
    setView: setViewMock,
    getZoom: vi.fn(() => 16),
    removeLayer: removeLayerMock,
    remove: removeMapMock,
  };

  const tileLayer = Object.assign(
    vi.fn((url: string, options: Record<string, unknown> = {}) => {
      const record = {
        url,
        options,
        opacity: typeof options.opacity === 'number' ? options.opacity : 1,
        handlers: {} as Record<string, (() => void)[]>,
      };
      tileLayerInstances.push(record);
      return {
        addTo: vi.fn().mockReturnThis(),
        bringToBack: vi.fn().mockReturnThis(),
        setOpacity: vi.fn((val: number) => {
          record.opacity = val;
        }),
        on: vi.fn((event: string, cb: () => void) => {
          record.handlers[event] = record.handlers[event] ?? [];
          record.handlers[event].push(cb);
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

  const marker = vi.fn((latlng: [number, number], options: Record<string, unknown> = {}) => {
    const record = {
      latlng,
      options,
      handlers: {} as Record<string, (() => void)[]>,
    };
    markerInstances.push(record);
    return {
      bindTooltip: vi.fn().mockReturnThis(),
      on: vi.fn((event: string, cb: () => void) => {
        record.handlers[event] = record.handlers[event] ?? [];
        record.handlers[event].push(cb);
      }),
      addTo: vi.fn().mockReturnThis(),
    };
  });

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

import HistoricMapTab from './HistoricMapTab';
import { PrintModeContext } from './CitationList';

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
      expect(landmark.lat).toBeLessThan(53.06);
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
      ...BASE_LAYERS.map((b) => b.url.replace('{z}', '15').replace('{x}', '16188').replace('{y}', '10670')),
      ...HISTORIC_OVERLAYS.map((h) => h.url.replace('{z}', '15').replace('{x}', '16188').replace('{y}', '10670')),
      ...GEOLOGY_WMS_OVERLAYS.map((g) => g.wmsUrl),
    ];

    for (const raw of urls) {
      const parsed = new URL(raw);
      expect(parsed.protocol).toBe('https:');
    }
  });
});

describe('HistoricMapTab component', () => {
  beforeEach(() => {
    tileLayerInstances.length = 0;
    wmsLayerInstances.length = 0;
    markerInstances.length = 0;
    setViewMock.mockClear();
    removeMapMock.mockClear();
    removeLayerMock.mockClear();
  });

  it('renders map controls, time-travel slider presets, geology WMS toggles, and accessible landmark inspector', async () => {
    const user = userEvent.setup();
    const onSelectImage = vi.fn();
    const onJumpToGallery = vi.fn();

    render(<HistoricMapTab onSelectImage={onSelectImage} onJumpToGallery={onJumpToGallery} />);

    expect(
      screen.getByRole('heading', { level: 2, name: /Interactive Historic Map & Subsurface Corridor/i })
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

    // Switch historic OS edition
    const historicSelect = screen.getByLabelText(/Historic OS Map Overlay/i) as HTMLSelectElement;
    await user.selectOptions(historicSelect, 'nls-25inch');
    expect(tileLayerInstances.some((t) => t.url.includes('nls.tileserver.com'))).toBe(true);

    // Toggle BGS Bedrock WMS overlay
    const bedrockBtn = screen.getByRole('button', { name: /Bedrock \(Coal Measures\)/i });
    await user.click(bedrockBtn);
    expect(bedrockBtn.getAttribute('aria-pressed')).toBe('true');
    expect(wmsLayerInstances.some((w) => w.options.layers === 'BGS.50k.Bedrock')).toBe(true);

    // Accessible landmark directory selects Finney Gardens and updates inspector
    const finneyBtn = screen.getByRole('button', { name: /Finney Gardens/i });
    await user.click(finneyBtn);
    expect(finneyBtn.getAttribute('aria-pressed')).toBe('true');
    const inspector = screen.getByRole('complementary', { name: 'Selected map landmark details' });
    expect(within(inspector).getByRole('heading', { level: 3, name: /Finney Gardens/i })).toBeTruthy();
    expect(setViewMock).toHaveBeenCalled();

    // Street-level & historic map links exist inside inspector
    expect(within(inspector).getByRole('link', { name: /Panoramax/i }).getAttribute('href')).toContain(
      'https://api.panoramax.xyz/'
    );
    expect(within(inspector).getByRole('link', { name: /Mapillary/i }).getAttribute('href')).toContain(
      'https://www.mapillary.com/'
    );
    expect(within(inspector).getByRole('link', { name: /Geograph SJ9047/i }).getAttribute('href')).toContain(
      'https://www.geograph.org.uk/gridref/SJ9047'
    );

    // Lightbox trigger & gallery jump
    await user.click(within(inspector).getByRole('button', { name: /Open in Lightbox/i }));
    expect(onSelectImage).toHaveBeenCalledTimes(1);
    expect(onSelectImage.mock.calls[0][0].file).toBe('potteries_1898_map_finney_gardens.png');

    await user.click(within(inspector).getByRole('button', { name: /Browse Full Gallery/i }));
    expect(onJumpToGallery).toHaveBeenCalledTimes(1);

    // Pin category filter narrows the directory
    await user.click(screen.getByRole('button', { name: /Core Landmarks \(6\)/i }));
    expect(
      screen.getByRole('heading', { level: 3, name: /Corridor Landmarks & Geo-Tagged Archive Directory \(6\)/i })
    ).toBeTruthy();
  });

  it('renders a clean static landmark summary table in PrintModeContext', () => {
    render(
      <PrintModeContext.Provider value={true}>
        <HistoricMapTab onSelectImage={vi.fn()} />
      </PrintModeContext.Provider>
    );

    expect(screen.queryByTestId('historic-map-canvas')).toBeNull();
    const table = screen.getByRole('table');
    expect(table).toBeTruthy();
    expect(within(table).getByText(/962 Leek Road \/ Trent Terrace/i)).toBeTruthy();
  });
});
