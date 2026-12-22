import { vi } from 'vitest';

export interface TileLayerRecord {
  url: string;
  options: Record<string, unknown>;
  opacity: number;
  container: HTMLDivElement;
  handlers: Record<string, (() => void)[]>;
}

export interface ImageOverlayRecord {
  url: string;
  bounds: [[number, number], [number, number]];
  options: Record<string, unknown>;
  opacity: number;
  element: HTMLImageElement;
}

export interface WmsLayerRecord {
  url: string;
  options: Record<string, unknown>;
  handlers: Record<string, (() => void)[]>;
}

export interface MarkerRecord {
  latlng: [number, number];
  options: Record<string, unknown>;
  element: HTMLDivElement;
  handlers: Record<string, ((event?: unknown) => void)[]>;
  setIcon: ReturnType<typeof vi.fn>;
  setZIndexOffset: ReturnType<typeof vi.fn>;
  openTooltip: ReturnType<typeof vi.fn>;
  setTooltipContent: ReturnType<typeof vi.fn>;
}

export interface PolylineRecord {
  coords: [number, number][];
  options: Record<string, unknown>;
}

export interface LeafletMockState {
  tileLayerInstances: TileLayerRecord[];
  imageOverlayInstances: ImageOverlayRecord[];
  wmsLayerInstances: WmsLayerRecord[];
  markerInstances: MarkerRecord[];
  polylineInstances: PolylineRecord[];
  mapHandlers: Record<string, ((event?: unknown) => void)[]>;
  markerMock: ReturnType<typeof vi.fn>;
  flyToMock?: ReturnType<typeof vi.fn>;
  setViewMock: ReturnType<typeof vi.fn>;
  panToMock: ReturnType<typeof vi.fn>;
  fitBoundsMock: ReturnType<typeof vi.fn>;
  invalidateSizeMock: ReturnType<typeof vi.fn>;
  removeMapMock: ReturnType<typeof vi.fn>;
  removeLayerMock: ReturnType<typeof vi.fn>;
  markersClearLayersMock: ReturnType<typeof vi.fn<() => void>>;
  getZoomMock: ReturnType<typeof vi.fn>;
  getSizeMock?: ReturnType<typeof vi.fn>;
  containerPointToLayerPointMock?: ReturnType<typeof vi.fn>;
  latLngToContainerPointMock: ReturnType<typeof vi.fn>;
  latLngToLayerPointMock?: ReturnType<typeof vi.fn>;
  layerPointToLatLngMock?: ReturnType<typeof vi.fn>;
}

export function createLeafletMockState(): LeafletMockState {
  return {
    tileLayerInstances: [],
    imageOverlayInstances: [],
    wmsLayerInstances: [],
    markerInstances: [],
    polylineInstances: [],
    mapHandlers: {},
    markerMock: vi.fn(),
    flyToMock: vi.fn(),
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
  };
}

export function resetLeafletMockState(state: LeafletMockState): void {
  state.tileLayerInstances.length = 0;
  state.imageOverlayInstances.length = 0;
  state.wmsLayerInstances.length = 0;
  state.markerInstances.length = 0;
  state.polylineInstances.length = 0;
  for (const key of Object.keys(state.mapHandlers)) {
    delete state.mapHandlers[key];
  }
  state.markerMock.mockClear();
  state.flyToMock?.mockClear();
  state.setViewMock.mockClear();
  state.panToMock.mockClear();
  state.fitBoundsMock.mockClear();
  state.invalidateSizeMock.mockClear();
  state.removeMapMock.mockClear();
  state.removeLayerMock.mockClear();
  state.markersClearLayersMock.mockClear();
  state.getZoomMock.mockReset().mockImplementation(() => 16);
  state.latLngToContainerPointMock.mockClear();
}

export function createLeafletModuleMock(state: LeafletMockState) {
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
        state.markersClearLayersMock();
      }),
      removeLayer: vi.fn((l: unknown) => {
        const idx = layers.indexOf(l);
        if (idx >= 0) layers.splice(idx, 1);
      }),
    };
  };

  const mapMock = {
    flyTo: state.flyToMock ?? vi.fn(),
    setView: state.setViewMock,
    panTo: state.panToMock,
    fitBounds: state.fitBoundsMock,
    getBounds: vi.fn(() => ({ contains: vi.fn(() => true) })),
    getCenter: vi.fn(() => ({ lat: 53.02656, lng: -2.15276 })),
    ...(state.getSizeMock ? { getSize: state.getSizeMock } : {}),
    ...(state.containerPointToLayerPointMock
      ? { containerPointToLayerPoint: state.containerPointToLayerPointMock }
      : {}),
    getZoom: state.getZoomMock,
    latLngToContainerPoint: state.latLngToContainerPointMock,
    ...(state.latLngToLayerPointMock ? { latLngToLayerPoint: state.latLngToLayerPointMock } : {}),
    ...(state.layerPointToLatLngMock ? { layerPointToLatLng: state.layerPointToLatLngMock } : {}),
    invalidateSize: state.invalidateSizeMock,
    removeLayer: state.removeLayerMock,
    remove: state.removeMapMock,
    on: vi.fn((event: string, cb: (evt?: unknown) => void) => {
      state.mapHandlers[event] = state.mapHandlers[event] ?? [];
      state.mapHandlers[event].push(cb);
    }),
    off: vi.fn((event: string, cb?: (evt?: unknown) => void) => {
      if (!cb) {
        delete state.mapHandlers[event];
      } else if (state.mapHandlers[event]) {
        state.mapHandlers[event] = state.mapHandlers[event].filter((fn) => fn !== cb);
      }
    }),
  };

  const tileLayer = Object.assign(
    vi.fn((url: string, options: Record<string, unknown> = {}) => {
      const container = document.createElement('div');
      const record: TileLayerRecord = {
        url,
        options,
        opacity: typeof options.opacity === 'number' ? options.opacity : 1,
        container,
        handlers: {},
      };
      state.tileLayerInstances.push(record);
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
        const record: WmsLayerRecord = {
          url,
          options,
          handlers: {},
        };
        state.wmsLayerInstances.push(record);
        return {
          addTo: vi.fn().mockReturnThis(),
          setOpacity: vi.fn(),
          getContainer: vi.fn(() => document.createElement('div')),
          on: vi.fn((event: string, cb: () => void) => {
            record.handlers[event] = record.handlers[event] ?? [];
            record.handlers[event].push(cb);
          }),
        };
      }),
    }
  );

  const marker = state.markerMock.mockImplementation(
    (latlng: [number, number], options: Record<string, unknown> = {}) => {
      const setIcon = vi.fn().mockReturnThis();
      const setZIndexOffset = vi.fn().mockReturnThis();
      const openTooltip = vi.fn().mockReturnThis();
      const setTooltipContent = vi.fn().mockReturnThis();
      const element = document.createElement('div');
      document.body.appendChild(element);
      const record: MarkerRecord = {
        latlng,
        options,
        element,
        handlers: {},
        setIcon,
        setZIndexOffset,
        openTooltip,
        setTooltipContent,
      };
      state.markerInstances.push(record);
      return {
        bindTooltip: vi.fn().mockReturnThis(),
        bindPopup: vi.fn().mockReturnThis(),
        openTooltip,
        setTooltipContent,
        setLatLng: vi.fn().mockReturnThis(),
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
    state.polylineInstances.push({ coords, options });
    return {
      bindTooltip: vi.fn().mockReturnThis(),
      addTo: vi.fn().mockReturnThis(),
    };
  });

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

  const imageOverlay = vi.fn(
    (
      url: string,
      bounds: [[number, number], [number, number]],
      options: Record<string, unknown> = {}
    ) => {
      const element = document.createElement('img');
      const record: ImageOverlayRecord = {
        url,
        bounds,
        options,
        opacity: typeof options.opacity === 'number' ? options.opacity : 1,
        element,
      };
      state.imageOverlayInstances.push(record);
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
        on: vi.fn(),
      };
    }
  );

  const divIcon = vi.fn((opts: Record<string, unknown>) => opts);
  const point = vi.fn((x: number, y: number) => ({ x, y }));
  const latLngBounds = vi.fn((points: [number, number][]) => ({ points }));

  return {
    default: {
      map: vi.fn((container?: unknown) => {
        if (container instanceof HTMLElement) {
          container.classList.add(
            'leaflet-container',
            'leaflet-touch',
            'leaflet-fade-anim',
            'leaflet-grab'
          );
        }
        return mapMock;
      }),
      layerGroup: vi.fn(createLayerGroup),
      tileLayer,
      imageOverlay,
      marker,
      polyline,
      polygon,
      circle,
      circleMarker,
      divIcon,
      point,
      latLngBounds,
    },
  };
}
