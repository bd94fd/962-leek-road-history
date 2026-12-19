import L from 'leaflet';
import { GALLERY_BY_FILE } from '../data/galleryData';
import {
  BASE_LAYERS,
  HISTORIC_OVERLAYS,
  type HistoricOverlayLayer,
  LOCAL_MAP_PLATES,
  type MapBaseLayer,
  type MapComparisonLayerId,
} from '../data/mapData';
import { getCachedAvifSupport } from './avifSupport';
import type { GalleryEraFacet } from './galleryFilters';
import { resolveLocalPlateVariantUrl } from './localPlateUrl';

function resolveLocalPlateFileUrl(imageFile: string, preferAvif?: boolean): string {
  const item = GALLERY_BY_FILE.get(imageFile);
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
  onFallbackToLocal?: (layerId: string) => void;
}

/**
 * Creates and mounts a Leaflet imageOverlay (or LayerGroup of local sheets) for a bundled
 * LOCAL_MAP_PLATES entry so offline or local-only plates render without external tile requests.
 */
function createLocalPlateLayer(
  layerId: MapComparisonLayerId,
  options: { pane?: string; opacity?: number; attribution?: string; preferAvif?: boolean }
): L.Layer | null {
  const plate = LOCAL_MAP_PLATES[layerId];
  if (!plate) return null;
  const opacity = options.opacity ?? 1;

  if (plate.sheets && plate.sheets.length > 0) {
    const overlays = plate.sheets.map((sheet) =>
      L.imageOverlay(
        resolveLocalPlateFileUrl(sheet.imageFile, options.preferAvif),
        L.latLngBounds(sheet.bounds[0], sheet.bounds[1]),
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
    L.latLngBounds(plate.bounds[0], plate.bounds[1]),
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
  } else if (layer instanceof L.LayerGroup) {
    layer.eachLayer((child) => {
      if ('setOpacity' in child && typeof (child as L.ImageOverlay).setOpacity === 'function') {
        (child as L.ImageOverlay).setOpacity(opacity);
      }
    });
  }
}

/**
 * Mounts any configured BASE_LAYERS or HISTORIC_OVERLAYS layer onto a Leaflet map,
 * honoring `tms`, `maxNativeZoom`, attribution, local-only plates (`bucknall-hospital-1902`),
 * and automatic fallback to `LOCAL_MAP_PLATES` on `tileerror`.
 */
export function mountManagedMapLayer(
  layerId: MapComparisonLayerId,
  options: ManagedLayerMountOptions
): MountedManagedLayerHandle | null {
  const { map, pane, opacity = 1, forceLocal = false, preferAvif, onFallbackToLocal } = options;
  const baseDef = BASE_LAYERS.find((l) => l.id === layerId);
  const historicDef = HISTORIC_OVERLAYS.find((l) => l.id === layerId);
  const def = baseDef ?? historicDef;
  if (!def) return null;

  const url = 'url' in def ? def.url : undefined;
  let activeLayer: L.Layer | null = null;
  let currentOpacity = opacity;
  let removed = false;
  let fellBack = false;

  const mountLocal = () => {
    const localLayer = createLocalPlateLayer(layerId, {
      pane,
      opacity: currentOpacity,
      attribution: def.attribution,
      preferAvif,
    });
    if (!localLayer) return null;
    localLayer.addTo(map);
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

    tileLayer.on('tileerror', () => {
      if (removed || fellBack) return;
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
