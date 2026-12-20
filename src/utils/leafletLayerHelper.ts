import L from 'leaflet';
import {
  BASE_LAYERS,
  GEOLOGY_WMS_OVERLAYS,
  HISTORIC_OVERLAYS,
  type HistoricOverlayLayer,
  LOCAL_MAP_PLATES,
  type MapBaseLayer,
  type MapComparisonLayerId,
} from '../data/mapData';
import { MAP_PLATES_BY_FILE } from '../data/mapPlatesIndex';
import { getCachedAvifSupport } from './avifSupport';
import type { GalleryEraFacet } from './galleryFilters';
import { resolveLocalPlateVariantUrl } from './localPlateUrl';

export const COMPARISON_BASE_PANE = 'comparisonBasePane';
export const COMPARISON_HISTORIC_PANE = 'comparisonHistoricPane';
const COMPARISON_WMS_PANE = 'comparisonWmsPane';

/**
 * Ensures deterministic Leaflet panes exist for base (210), historic overlay (220),
 * and WMS geology/LiDAR (230) layers on any map instance (primary, side-by-side, or gallery).
 */
export function ensureComparisonPanes(map: L.Map): void {
  if (typeof map.getPane !== 'function' || typeof map.createPane !== 'function') return;
  const specs: readonly [string, string][] = [
    [COMPARISON_BASE_PANE, '210'],
    [COMPARISON_HISTORIC_PANE, '220'],
    [COMPARISON_WMS_PANE, '230'],
  ];
  for (const [paneName, zIndex] of specs) {
    let pane = map.getPane(paneName);
    if (!pane) {
      pane = map.createPane(paneName);
    }
    if (pane) {
      pane.style.zIndex = zIndex;
    }
  }
}

function sendManagedLayerToBack(layer: L.Layer): void {
  if ('bringToBack' in layer && typeof (layer as L.TileLayer).bringToBack === 'function') {
    (layer as L.TileLayer).bringToBack();
  } else if ('eachLayer' in layer && typeof (layer as L.LayerGroup).eachLayer === 'function') {
    (layer as L.LayerGroup).eachLayer((child) => {
      if ('bringToBack' in child && typeof (child as L.ImageOverlay).bringToBack === 'function') {
        (child as L.ImageOverlay).bringToBack();
      }
    });
  }
}

/**
 * Synchronizes active BGS / EA WMS overlays on a Leaflet map in the shared COMPARISON_WMS_PANE.
 */
export function syncWmsOverlays(
  map: L.Map,
  activeWmsIds: readonly string[],
  mountedRef: { current: Map<string, L.TileLayer.WMS> },
  options?: {
    pane?: string;
    opacity?: number;
    onTileLoad?: (id: string) => void;
    onTileError?: (id: string, label: string) => void;
    onRemoved?: (id: string) => void;
  }
): void {
  ensureComparisonPanes(map);
  const pane = options?.pane ?? COMPARISON_WMS_PANE;
  const activeSet = new Set(activeWmsIds);

  for (const [id, layer] of Array.from(mountedRef.current.entries())) {
    if (!activeSet.has(id)) {
      layer.off?.('tileload');
      layer.off?.('tileerror');
      if (typeof map.hasLayer !== 'function' || map.hasLayer(layer)) {
        map.removeLayer?.(layer);
      }
      mountedRef.current.delete(id);
      options?.onRemoved?.(id);
    }
  }

  for (const id of activeWmsIds) {
    if (mountedRef.current.has(id)) continue;
    const def = GEOLOGY_WMS_OVERLAYS.find((w) => w.id === id);
    if (!def) continue;
    const wmsLayer = L.tileLayer.wms(def.wmsUrl, {
      layers: def.layers,
      format: 'image/png',
      transparent: true,
      opacity: options?.opacity ?? def.defaultOpacity,
      attribution: def.attribution,
      maxZoom: 20,
      pane,
    });
    if (options?.onTileLoad) {
      wmsLayer.on?.('tileload', () => options.onTileLoad?.(id));
    }
    if (options?.onTileError) {
      wmsLayer.on?.('tileerror', () => options.onTileError?.(id, def.label));
    }
    wmsLayer.addTo(map);
    mountedRef.current.set(id, wmsLayer);
  }
}

/**
 * Returns true if the geographic bounds of a local plate intersect the current map viewport.
 */
export function isPlateBoundsIntersectingMap(
  map: L.Map,
  bounds: readonly [readonly [number, number], readonly [number, number]]
): boolean {
  if (typeof map.getBounds !== 'function') return true;
  const mapBounds = map.getBounds();
  if (!mapBounds || typeof mapBounds.intersects !== 'function') return true;
  return mapBounds.intersects(
    L.latLngBounds([bounds[0][0], bounds[0][1]], [bounds[1][0], bounds[1][1]])
  );
}

function resolveLocalPlateFileUrl(imageFile: string, preferAvif?: boolean): string {
  const item = MAP_PLATES_BY_FILE.get(imageFile);
  return resolveLocalPlateVariantUrl(
    item?.variant,
    imageFile,
    preferAvif ?? getCachedAvifSupport() === true
  );
}

export interface ManagedLayerMountOptions {
  map: L.Map;
  pane?: string;
  opacity?: number;
  forceLocal?: boolean;
  preferAvif?: boolean;
  /** Active sheet index when a local plate uses `sheetMode: 'exclusive'` (e.g. Hanley Park 1897 vs 1900). */
  sheetIndex?: number;
  /** Number of tile errors required before falling back to local plate (defaults to 1). */
  tileErrorThreshold?: number;
  /** Calls bringToBack() on the mounted layer (or its children). */
  sendToBack?: boolean;
  onFallbackToLocal?: (layerId: string) => void;
  onTileLoad?: (layerId: string) => void;
  onMounted?: (layer: L.Layer) => void;
}

/**
 * Creates and mounts a Leaflet imageOverlay (or LayerGroup of local sheets) for a bundled
 * LOCAL_MAP_PLATES entry so offline or local-only plates render without external tile requests.
 */
function createLocalPlateLayer(
  layerId: MapComparisonLayerId,
  options: {
    pane?: string;
    opacity?: number;
    attribution?: string;
    preferAvif?: boolean;
    sheetIndex?: number;
  }
): L.Layer | null {
  const plate = LOCAL_MAP_PLATES[layerId];
  if (!plate) return null;
  const opacity = options.opacity ?? 1;

  const toBounds = (
    bounds: readonly [readonly [number, number], readonly [number, number]]
  ): L.LatLngBoundsExpression => {
    const sw: L.LatLngTuple = [bounds[0][0], bounds[0][1]];
    const ne: L.LatLngTuple = [bounds[1][0], bounds[1][1]];
    return typeof L.latLngBounds === 'function' ? L.latLngBounds(sw, ne) : [sw, ne];
  };

  if (plate.sheets && plate.sheets.length > 0) {
    if (plate.sheetMode === 'exclusive') {
      const idx = Math.max(
        0,
        Math.min(plate.sheets.length - 1, Math.floor(options.sheetIndex ?? 0))
      );
      const sheet = plate.sheets[idx];
      return L.imageOverlay(
        resolveLocalPlateFileUrl(sheet.imageFile, options.preferAvif),
        toBounds(sheet.bounds),
        {
          opacity,
          pane: options.pane,
          attribution: options.attribution ?? sheet.label ?? plate.label,
        }
      );
    }

    const overlays = plate.sheets.map((sheet) =>
      L.imageOverlay(
        resolveLocalPlateFileUrl(sheet.imageFile, options.preferAvif),
        toBounds(sheet.bounds),
        {
          opacity,
          pane: options.pane,
          attribution: options.attribution ?? plate.label,
        }
      )
    );
    return L.layerGroup(overlays);
  }

  return L.imageOverlay(
    resolveLocalPlateFileUrl(plate.imageFile, options.preferAvif),
    toBounds(plate.bounds),
    {
      opacity,
      pane: options.pane,
      attribution: options.attribution ?? plate.label,
    }
  );
}

export interface MountedManagedLayerHandle {
  layer: L.Layer;
  setOpacity: (opacity: number) => void;
  remove: () => void;
}

function applyLayerOpacity(layer: L.Layer, opacity: number): void {
  if ('setOpacity' in layer && typeof (layer as L.TileLayer).setOpacity === 'function') {
    (layer as L.TileLayer).setOpacity(opacity);
  } else if ('eachLayer' in layer && typeof (layer as L.LayerGroup).eachLayer === 'function') {
    (layer as L.LayerGroup).eachLayer((child) => {
      if ('setOpacity' in child && typeof (child as L.ImageOverlay).setOpacity === 'function') {
        (child as L.ImageOverlay).setOpacity(opacity);
      }
    });
  }
}

/**
 * Mounts any configured BASE_LAYERS or HISTORIC_OVERLAYS layer onto a Leaflet map,
 * honoring `tms`, `maxNativeZoom`, attribution, local-only plates (`bucknall-hospital-1902`,
 * `hanley-park-plans-1897` exclusive sheets, CRT mosaics), and automatic fallback to
 * `LOCAL_MAP_PLATES` on `tileerror`.
 */
export function mountManagedMapLayer(
  layerId: MapComparisonLayerId,
  options: ManagedLayerMountOptions
): MountedManagedLayerHandle | null {
  const {
    map,
    pane,
    opacity = 1,
    forceLocal = false,
    preferAvif,
    sheetIndex,
    tileErrorThreshold = 1,
    sendToBack = false,
    onFallbackToLocal,
    onTileLoad,
    onMounted,
  } = options;
  const baseDef = BASE_LAYERS.find((l) => l.id === layerId);
  const historicDef = HISTORIC_OVERLAYS.find((l) => l.id === layerId);
  const def = baseDef ?? historicDef;
  if (!def) return null;

  const url = 'url' in def ? def.url : undefined;
  let activeLayer: L.Layer | null = null;
  let currentOpacity = opacity;
  let removed = false;
  let fellBack = false;
  let tileErrorCount = 0;

  const finalizeMount = (layer: L.Layer) => {
    if (sendToBack) {
      sendManagedLayerToBack(layer);
    }
    onMounted?.(layer);
  };

  const mountLocal = () => {
    const localLayer = createLocalPlateLayer(layerId, {
      pane,
      opacity: currentOpacity,
      attribution: def.attribution,
      preferAvif,
      sheetIndex,
    });
    if (!localLayer) return null;
    localLayer.addTo(map);
    finalizeMount(localLayer);
    return localLayer;
  };

  if (forceLocal || !url) {
    activeLayer = mountLocal();
    if (!activeLayer) return null;
  } else {
    const tileLayer = L.tileLayer(url, {
      attribution: def.attribution,
      maxZoom: def.maxZoom,
      maxNativeZoom: 'maxNativeZoom' in def ? def.maxNativeZoom : undefined,
      tms: 'tms' in def ? Boolean(def.tms) : false,
      opacity: currentOpacity,
      pane,
    });

    tileLayer.on('tileload', () => {
      if (removed) return;
      tileErrorCount = 0;
      onTileLoad?.(layerId);
    });

    tileLayer.on('tileerror', () => {
      if (removed || fellBack) return;
      tileErrorCount += 1;
      if (tileErrorCount < tileErrorThreshold) return;
      if (!LOCAL_MAP_PLATES[layerId]) return;
      fellBack = true;
      map.removeLayer(tileLayer);
      const localLayer = mountLocal();
      if (localLayer) {
        activeLayer = localLayer;
        onFallbackToLocal?.(layerId);
      }
    });

    tileLayer.addTo(map);
    finalizeMount(tileLayer);
    activeLayer = tileLayer;
  }

  return {
    get layer() {
      return activeLayer as L.Layer;
    },
    setOpacity(nextOpacity: number) {
      currentOpacity = nextOpacity;
      if (activeLayer) {
        applyLayerOpacity(activeLayer, nextOpacity);
      }
    },
    remove() {
      removed = true;
      if (activeLayer && (typeof map.hasLayer !== 'function' || map.hasLayer(activeLayer))) {
        map.removeLayer?.(activeLayer);
      }
    },
  };
}

export interface GalleryEraLayerSuggestion {
  kind: 'historic' | 'base';
  layerId: HistoricOverlayLayer['id'] | MapBaseLayer['id'];
  label: string;
  reason: string;
}

/**
 * Maps an active Gallery era or decade filter to the closest historic overlay (or aerial base)
 * for one-click suggestion inside Gallery Map View.
 */
export function suggestLayerForGalleryFilter(
  eraFacet: GalleryEraFacet,
  selectedDecade: string
): GalleryEraLayerSuggestion | null {
  if (selectedDecade && selectedDecade !== 'All') {
    const decadeMatch = selectedDecade.match(/^(\d{4})s$/);
    if (decadeMatch) {
      const year = Number(decadeMatch[1]);
      if (year < 1890) {
        return {
          kind: 'historic',
          layerId: 'nls-6inch-1st',
          label: 'OS 6-inch 1st Ed. (1874–1890)',
          reason: `Matches ${selectedDecade} filter`,
        };
      }
      if (year < 1900) {
        return {
          kind: 'historic',
          layerId: 'nls-25inch',
          label: 'OS 25-inch (1898–1900)',
          reason: `Matches ${selectedDecade} filter`,
        };
      }
      if (year <= 1920) {
        return {
          kind: 'historic',
          layerId: 'nls-popular-1919',
          label: 'OS Popular (1919–1926)',
          reason: `Matches ${selectedDecade} filter`,
        };
      }
      if (year === 1930) {
        return {
          kind: 'historic',
          layerId: 'nls-land-use-1930s',
          label: '1930s Land Use',
          reason: `Matches ${selectedDecade} filter`,
        };
      }
      if (year === 1940) {
        return {
          kind: 'historic',
          layerId: 'nls-newpopular-1945',
          label: 'OS New Popular (1945–1947)',
          reason: `Matches ${selectedDecade} filter`,
        };
      }
      if (year <= 1960) {
        return {
          kind: 'historic',
          layerId: 'nls-natgrid-10k',
          label: 'OS 1:10,560 Nat. Grid (1949–1969)',
          reason: `Matches ${selectedDecade} filter`,
        };
      }
      return {
        kind: 'base',
        layerId: 'esri-aerial',
        label: 'Aerial Satellite',
        reason: `Matches ${selectedDecade} filter`,
      };
    }
  }

  switch (eraFacet) {
    case 'pre-1900':
      return {
        kind: 'historic',
        layerId: 'nls-25inch',
        label: 'OS 25-inch (1898–1900)',
        reason: 'Matches Pre-1900 filter',
      };
    case '1900-1949':
      return {
        kind: 'historic',
        layerId: 'nls-popular-1919',
        label: 'OS Popular (1919–1926)',
        reason: 'Matches 1900–1949 filter',
      };
    case '1950s-1960s':
      return {
        kind: 'historic',
        layerId: 'nls-natgrid-10k',
        label: 'OS 1:10,560 Nat. Grid (1949–1969)',
        reason: 'Matches 1950s–1960s filter',
      };
    case '1970s-1990s':
      return {
        kind: 'historic',
        layerId: 'nls-25k',
        label: 'OS 1:25k Colour (1937–1961)',
        reason: 'Matches 1970s–1990s filter',
      };
    case '2000s-2020s':
      return {
        kind: 'base',
        layerId: 'esri-aerial',
        label: 'Aerial Satellite',
        reason: 'Matches 2000s–2020s filter',
      };
    default:
      return null;
  }
}
