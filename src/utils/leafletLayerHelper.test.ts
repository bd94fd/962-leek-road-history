import path from 'node:path';
import L from 'leaflet';
import sharp from 'sharp';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { GEOLOGY_WMS_OVERLAYS, LOCAL_MAP_PLATES } from '../data/mapData';
import {
  type MountedGeoJsonOverlayEntry,
  syncGeoJsonOverlays,
  syncWmsOverlays,
} from './leafletLayerHelper';

function createMockMap() {
  const layers = new Set<unknown>();
  return {
    getPane: vi.fn(() => ({ style: { zIndex: '' } })),
    createPane: vi.fn(() => ({ style: { zIndex: '' } })),
    hasLayer: vi.fn((layer: unknown) => layers.has(layer)),
    removeLayer: vi.fn((layer: unknown) => {
      layers.delete(layer);
    }),
    getBounds: vi.fn(() => ({
      getWest: () => -2.165,
      getSouth: () => 53.021,
      getEast: () => -2.136,
      getNorth: () => 53.035,
    })),
    _layers: layers,
  } as unknown as L.Map & { _layers: Set<unknown> };
}

describe('leafletLayerHelper', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('forwards version: 1.3.0 to L.tileLayer.wms for all WMS 1.3.0 overlays', () => {
    const map = createMockMap();
    const wmsSpy = vi.spyOn(L.tileLayer, 'wms').mockImplementation(() => {
      const layer = {
        on: vi.fn(),
        off: vi.fn(),
        addTo: vi.fn(function (this: unknown, m: L.Map & { _layers?: Set<unknown> }) {
          m._layers?.add(this);
          return this;
        }),
      };
      return layer as unknown as L.TileLayer.WMS;
    });

    const mountedRef = { current: new Map<string, L.TileLayer.WMS>() };
    const v130Ids = GEOLOGY_WMS_OVERLAYS.filter((o) => o.version === '1.3.0').map((o) => o.id);
    expect(v130Ids).toEqual(
      expect.arrayContaining([
        'ea-lidar-dtm-1m-hillshade',
        'ea-lidar-dsm-1m-hillshade',
        'ea-flood-zones-2-3',
        'ea-surface-water-1in100',
        'bgs-borehole-records',
        'ea-historic-landfill',
        'ea-statutory-main-river',
        'ea-spatial-flood-defences',
      ])
    );

    syncWmsOverlays(map, v130Ids, mountedRef);
    expect(wmsSpy).toHaveBeenCalledTimes(v130Ids.length);
    for (const call of wmsSpy.mock.calls) {
      expect(call[1]?.version).toBe('1.3.0');
    }

    // Switching to empty list removes all mounted WMS layers
    syncWmsOverlays(map, [], mountedRef);
    expect(mountedRef.current.size).toBe(0);
    expect(map.removeLayer).toHaveBeenCalledTimes(v130Ids.length);
  });

  it('fetches, caches, renders, and cleans up ArcGIS FeatureServer GeoJSON overlays', async () => {
    const map = createMockMap();
    const groupAddToSpy = vi.fn(function (this: unknown, m: L.Map & { _layers?: Set<unknown> }) {
      m._layers?.add(this);
      return this;
    });
    const geoJsonAddToSpy = vi.fn();
    vi.spyOn(L, 'layerGroup').mockImplementation(
      () => ({ addTo: groupAddToSpy }) as unknown as L.LayerGroup
    );
    const geoJsonSpy = vi.spyOn(L, 'geoJSON').mockImplementation((_data, opts) => {
      const fakeFeatureLayer = {
        bindTooltip: vi.fn(),
        bindPopup: vi.fn(),
      } as unknown as L.Layer;
      opts?.onEachFeature?.(
        {
          type: 'Feature',
          properties: { Name: 'Hulton Abbey', Grade: 'SM', ListEntry: '1014690' },
          geometry: { type: 'Point', coordinates: [-2.14, 53.03] },
        },
        fakeFeatureLayer
      );
      return { addTo: geoJsonAddToSpy } as unknown as L.GeoJSON;
    });

    const mockFetch = vi.fn(
      async () =>
        ({
          ok: true,
          json: async () => ({ type: 'FeatureCollection', features: [] }),
        }) as unknown as Response
    );

    const cache = new Map<string, GeoJSON.GeoJsonObject>();
    const mountedRef = { current: new Map<string, MountedGeoJsonOverlayEntry>() };
    const onLoad = vi.fn();
    const onRemoved = vi.fn();

    syncGeoJsonOverlays(map, ['coal-authority-dev-high-risk'], mountedRef, {
      cache,
      fetchImpl: mockFetch,
      onLayerLoad: onLoad,
      onRemoved,
    });

    await vi.waitFor(() => {
      expect(onLoad).toHaveBeenCalledWith('coal-authority-dev-high-risk');
    });
    expect(mockFetch).toHaveBeenCalledTimes(1);
    expect(geoJsonSpy).toHaveBeenCalledTimes(1);
    expect(geoJsonAddToSpy).toHaveBeenCalledTimes(1);

    // Toggle off (e.g. offline or local plate mode) removes layer cleanly
    syncGeoJsonOverlays(map, [], mountedRef, {
      cache,
      fetchImpl: mockFetch,
      onLayerLoad: onLoad,
      onRemoved,
    });
    expect(mountedRef.current.size).toBe(0);
    expect(onRemoved).toHaveBeenCalledWith('coal-authority-dev-high-risk');

    // Re-enabling hits memory cache without re-fetching
    syncGeoJsonOverlays(map, ['coal-authority-dev-high-risk'], mountedRef, {
      cache,
      fetchImpl: mockFetch,
      onLayerLoad: onLoad,
      onRemoved,
    });
    await vi.waitFor(() => {
      expect(onLoad).toHaveBeenCalledTimes(2);
    });
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });

  it('escapes HTML markup in ArcGIS GeoJSON tooltip labels across Name and fallback fields', async () => {
    const injectedMarker = '<b data-test="injected">Marker &amp; Test</b>';
    const fallbackFields = [
      { Name: injectedMarker },
      { NAME: '<img data-test="injected" src="x" />' },
      { FEATURE_TYPE: '<span data-test="injected">Fault</span>' },
      { DESCRIPTIO: '<i data-test="injected">Seam</i>' },
      { DEV_RISK: '<u data-test="injected">High & <Risk></u>' },
    ];

    const container = document.createElement('div');
    document.body.appendChild(container);
    const map = L.map(container, { center: [53.02656, -2.15276], zoom: 15 });

    try {
      const mockFetch = vi.fn(
        async () =>
          ({
            ok: true,
            json: async () => ({
              type: 'FeatureCollection',
              features: fallbackFields.map((properties, idx) => ({
                type: 'Feature',
                geometry: { type: 'Point', coordinates: [-2.15276 + idx * 0.0001, 53.02656] },
                properties,
              })),
            }),
          }) as unknown as Response
      );

      const cache = new Map<string, GeoJSON.GeoJsonObject>();
      const mountedRef = { current: new Map<string, MountedGeoJsonOverlayEntry>() };
      const onLoad = vi.fn();

      syncGeoJsonOverlays(map, ['coal-authority-dev-high-risk'], mountedRef, {
        cache,
        fetchImpl: mockFetch,
        onLayerLoad: onLoad,
      });

      await vi.waitFor(() => {
        expect(onLoad).toHaveBeenCalledWith('coal-authority-dev-high-risk');
      });

      const entry = mountedRef.current.get('coal-authority-dev-high-risk');
      expect(entry).toBeDefined();

      const featureLayers: L.Layer[] = [];
      entry?.group.eachLayer((geoJsonLayer) => {
        if ('eachLayer' in geoJsonLayer && typeof geoJsonLayer.eachLayer === 'function') {
          (geoJsonLayer as L.LayerGroup).eachLayer((fl) => featureLayers.push(fl));
        }
      });

      expect(featureLayers).toHaveLength(fallbackFields.length);

      for (const [idx, fl] of featureLayers.entries()) {
        fl.openTooltip();
        const tooltipEl = fl.getTooltip()?.getElement();
        expect(tooltipEl).toBeTruthy();
        expect(tooltipEl?.querySelector('[data-test="injected"]')).toBeNull();
        const expectedRaw = Object.values(fallbackFields[idx])[0];
        expect(tooltipEl?.textContent).toContain(expectedRaw);
        fl.closeTooltip();
      }
    } finally {
      map.remove();
      container.remove();
    }
  });

  it('renders Coal Authority FEATURE_TY/HYPERLINK, Heritage at Risk EntryName/List_Entry, and Conservation Area metadata with simplified polygon queries', async () => {
    const map = createMockMap();
    const bindPopupSpies: ReturnType<typeof vi.fn>[] = [];
    const bindTooltipSpies: ReturnType<typeof vi.fn>[] = [];

    vi.spyOn(L, 'layerGroup').mockImplementation(
      () => ({ addTo: vi.fn() }) as unknown as L.LayerGroup
    );
    vi.spyOn(L, 'geoJSON').mockImplementation((data, opts) => {
      const fc = data as GeoJSON.FeatureCollection;
      for (const feature of fc.features) {
        const bindPopup = vi.fn();
        const bindTooltip = vi.fn();
        bindPopupSpies.push(bindPopup);
        bindTooltipSpies.push(bindTooltip);
        opts?.onEachFeature?.(feature, { bindPopup, bindTooltip } as unknown as L.Layer);
      }
      return { addTo: vi.fn() } as unknown as L.GeoJSON;
    });

    const fetchedUrls: string[] = [];
    const mockFetch = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      fetchedUrls.push(url);
      if (url.includes('DevelopmentHighRiskArea')) {
        return {
          ok: true,
          json: async () => ({
            type: 'FeatureCollection',
            features: [
              {
                type: 'Feature',
                geometry: { type: 'Polygon', coordinates: [] },
                properties: {
                  FEATURE_TY: 'Development High Risk Area - Subject to Change',
                  HYPERLINK:
                    'https://www.gov.uk/guidance/planning-applications-coal-mining-risk-assessments',
                },
              },
            ],
          }),
        } as unknown as Response;
      }
      if (url.includes('Heritage%20at%20Risk%20Register%202026')) {
        return {
          ok: true,
          json: async () => ({
            type: 'FeatureCollection',
            features: [
              {
                type: 'Feature',
                geometry: { type: 'Point', coordinates: [-2.139, 53.038] },
                properties: {
                  EntryName: 'Hulton Abbey',
                  List_Entry: '1014690',
                  HeritageCa: 'Scheduled Monument',
                  URL: 'https://historicengland.org.uk/advice/heritage-at-risk/search-register/list-entry/1014690',
                },
              },
            ],
          }),
        } as unknown as Response;
      }
      return {
        ok: true,
        json: async () => ({
          type: 'FeatureCollection',
          features: [
            {
              type: 'Feature',
              geometry: { type: 'Polygon', coordinates: [] },
              properties: {
                NAME: 'Caldon Canal',
                LPA: 'Stoke-on-Trent',
                DATE_OF_DE: '1993-07-22',
              },
            },
          ],
        }),
      } as unknown as Response;
    });

    const cache = new Map<string, GeoJSON.GeoJsonObject>();
    const mountedRef = { current: new Map<string, MountedGeoJsonOverlayEntry>() };
    const loaded: string[] = [];

    syncGeoJsonOverlays(
      map,
      [
        'coal-authority-dev-high-risk',
        'historic-england-conservation-areas',
        'historic-england-heritage-at-risk-2026',
      ],
      mountedRef,
      {
        cache,
        fetchImpl: mockFetch,
        onLayerLoad: (id) => loaded.push(id),
      }
    );

    await vi.waitFor(() => {
      expect(loaded).toHaveLength(3);
    });

    const coalUrl = fetchedUrls.find((u) => u.includes('DevelopmentHighRiskArea')) ?? '';
    expect(coalUrl).toContain('outFields=OBJECTID%2CFEATURE_TY%2CHYPERLINK');
    expect(coalUrl).toContain('geometryPrecision=5&maxAllowableOffset=0.00005');

    const caUrl = fetchedUrls.find((u) => u.includes('Conservation_Areas')) ?? '';
    expect(caUrl).toContain('outFields=OBJECTID%2CNAME%2CDATE_OF_DE%2CLPA');
    expect(caUrl).toContain('geometryPrecision=5&maxAllowableOffset=0.00005');

    const harUrl =
      fetchedUrls.find((u) => u.includes('Heritage%20at%20Risk%20Register%202026')) ?? '';
    expect(harUrl).toContain('outFields=OBJECTID%2CEntryName%2CList_Entry%2CHeritageCa%2CURL');
    expect(harUrl).not.toContain('geometryPrecision=5');

    const popupHtmls = bindPopupSpies.map((spy) => String(spy.mock.calls[0]?.[0] ?? ''));
    const coalPopup = popupHtmls.find((h) =>
      h.includes('Development High Risk Area - Subject to Change')
    );
    expect(coalPopup).toContain('Open official record ↗');
    expect(coalPopup).toContain(
      'https://www.gov.uk/guidance/planning-applications-coal-mining-risk-assessments'
    );

    const harPopup = popupHtmls.find((h) => h.includes('Hulton Abbey'));
    expect(harPopup).toContain('List Entry 1014690');
    expect(harPopup).toContain('Scheduled Monument');
    expect(harPopup).toContain('Open official record ↗');

    const caPopup = popupHtmls.find((h) => h.includes('Caldon Canal'));
    expect(caPopup).toContain('Stoke-on-Trent');
    expect(caPopup).toContain('Designated 1993-07-22');
  });

  it('keeps all calibrated LOCAL_MAP_PLATES within 1.05x Mercator aspect-ratio tolerance', async () => {
    const mercY = (lat: number) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));
    const mercRatio = ([[s, w], [n, e]]: readonly [
      readonly [number, number],
      readonly [number, number],
    ]) => ((e - w) * Math.PI) / 180 / (mercY(n) - mercY(s));

    for (const plate of Object.values(LOCAL_MAP_PLATES)) {
      const entries =
        plate.sheets && plate.sheets.length > 0
          ? plate.sheets.map((s) => ({
              label: `${plate.layerId}:${s.imageFile}`,
              file: s.imageFile,
              bounds: s.bounds,
            }))
          : [{ label: plate.layerId, file: plate.imageFile, bounds: plate.bounds }];

      for (const entry of entries) {
        const meta = await sharp(
          path.resolve(process.cwd(), 'public', 'images', entry.file)
        ).metadata();
        expect(meta.width && meta.height).toBeTruthy();
        const imgAspect = (meta.width ?? 1) / (meta.height ?? 1);
        const mapAspect = mercRatio(entry.bounds);
        const distortion = Math.max(mapAspect / imgAspect, imgAspect / mapAspect);
        expect(
          distortion,
          `${entry.label} distortion ${distortion.toFixed(3)}x exceeds 1.05x`
        ).toBeLessThanOrEqual(1.05);
      }
    }
  });
});
