import L from 'leaflet';
import {
  ARCGIS_GEOJSON_OVERLAYS,
  type ArcGisGeoJsonOverlay,
  BASE_LAYERS,
  GEOLOGY_WMS_OVERLAYS,
  HISTORIC_OVERLAYS,
  type HistoricOverlayLayer,
  LOCAL_MAP_PLATES,
  type LocalMapPlate,
  type MapBaseLayer,
  type MapComparisonLayerId,
} from '../data/mapData';
import { MAP_PLATES_BY_FILE } from '../data/mapPlatesIndex';
import { detectAvifSupport, getCachedAvifSupport } from './avifSupport';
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
      ...(def.version ? { version: def.version } : {}),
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

const DEFAULT_CORRIDOR_BBOX = '-2.185,53.010,-2.120,53.055';
const geoJsonResponseCache = new Map<string, GeoJSON.GeoJsonObject>();

function escapeGeoJsonHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function resolveCorridorBbox(map: L.Map): string {
  if (typeof map.getBounds !== 'function') return DEFAULT_CORRIDOR_BBOX;
  const bounds = map.getBounds();
  if (!bounds || typeof bounds.getWest !== 'function') return DEFAULT_CORRIDOR_BBOX;
  const west = Math.min(-2.185, Number(bounds.getWest().toFixed(3)));
  const south = Math.min(53.01, Number(bounds.getSouth().toFixed(3)));
  const east = Math.max(-2.12, Number(bounds.getEast().toFixed(3)));
  const north = Math.max(53.055, Number(bounds.getNorth().toFixed(3)));
  return `${west},${south},${east},${north}`;
}

function buildFeaturePopupHtml(
  overlay: ArcGisGeoJsonOverlay,
  sublayerLabel: string,
  props: Record<string, unknown> | null | undefined
): { escapedTitle: string; html: string } {
  const name =
    props?.Name ??
    props?.NAME ??
    props?.EntryName ??
    props?.FEATURE_TY ??
    props?.FEATURE_TYPE ??
    props?.DESCRIPTIO ??
    props?.DEV_RISK ??
    sublayerLabel;
  const grade = props?.Grade ?? props?.GRADE;
  const listEntry = props?.ListEntry ?? props?.LISTENTRY ?? props?.List_Entry;
  const heritageCategory = props?.HeritageCa;
  const lpa = props?.LPA;
  const designatedDate = props?.DATE_OF_DE;
  const rawHyperlink = props?.hyperlink ?? props?.HYPERLINK ?? props?.URL;
  const hyperlink =
    typeof rawHyperlink === 'string' && rawHyperlink.startsWith('https://') ? rawHyperlink : null;

  const escapedTitle = escapeGeoJsonHtml(String(name || sublayerLabel));
  const metaParts: string[] = [escapeGeoJsonHtml(sublayerLabel)];
  if (heritageCategory) metaParts.push(escapeGeoJsonHtml(heritageCategory));
  if (grade) metaParts.push(`Grade ${escapeGeoJsonHtml(grade)}`);
  if (listEntry) metaParts.push(`List Entry ${escapeGeoJsonHtml(listEntry)}`);
  if (lpa) metaParts.push(escapeGeoJsonHtml(lpa));
  if (designatedDate) metaParts.push(`Designated ${escapeGeoJsonHtml(designatedDate)}`);

  const linkHtml = hyperlink
    ? `<br/><a href="${escapeGeoJsonHtml(hyperlink)}" target="_blank" rel="noopener noreferrer" style="text-decoration:underline;">Open official record ↗</a>`
    : '';
  const html = `<div style="font-family:Inter,system-ui,sans-serif;font-size:12px;line-height:1.45;"><strong>${escapedTitle}</strong><br/><span style="color:#B8B0A2;">${metaParts.join(' · ')}</span>${linkHtml}<br/><span style="font-size:12px;color:#B8B0A2;">${overlay.attribution}</span></div>`;
  return { escapedTitle, html };
}

export interface MountedGeoJsonOverlayEntry {
  group: L.LayerGroup;
  controller: AbortController;
}

/**
 * Synchronizes active CORS-enabled ArcGIS FeatureServer GeoJSON overlays on a Leaflet map
 * with in-memory bbox caching, accessible tooltips/popups, and clean teardown when disabled.
 */
export function syncGeoJsonOverlays(
  map: L.Map,
  activeIds: readonly string[],
  mountedRef: { current: Map<string, MountedGeoJsonOverlayEntry> },
  options?: {
    pane?: string;
    cache?: Map<string, GeoJSON.GeoJsonObject>;
    fetchImpl?: typeof fetch;
    onLayerLoad?: (id: string) => void;
    onLayerError?: (id: string, label: string) => void;
    onRemoved?: (id: string) => void;
  }
): void {
  ensureComparisonPanes(map);
  const pane = options?.pane ?? COMPARISON_WMS_PANE;
  const cache = options?.cache ?? geoJsonResponseCache;
  const fetchFn = options?.fetchImpl ?? (typeof fetch === 'function' ? fetch : undefined);
  const activeSet = new Set(activeIds);

  for (const [id, entry] of Array.from(mountedRef.current.entries())) {
    if (!activeSet.has(id)) {
      entry.controller.abort();
      if (typeof map.hasLayer !== 'function' || map.hasLayer(entry.group)) {
        map.removeLayer?.(entry.group);
      }
      mountedRef.current.delete(id);
      options?.onRemoved?.(id);
    }
  }

  for (const id of activeIds) {
    if (mountedRef.current.has(id)) continue;
    const def = ARCGIS_GEOJSON_OVERLAYS.find((o) => o.id === id);
    if (!def || !fetchFn || typeof L.layerGroup !== 'function') continue;

    const controller = new AbortController();
    const group = L.layerGroup();
    group.addTo(map);
    mountedRef.current.set(id, { group, controller });

    const bbox = resolveCorridorBbox(map);

    void Promise.all(
      def.sublayers.map(async (sub) => {
        const outFields = sub.outFields ?? '*';
        const simplifyParams = sub.simplifyGeometry
          ? '&geometryPrecision=5&maxAllowableOffset=0.00005'
          : '';
        const cacheKey = `${sub.featureServerUrl}|${bbox}|${outFields}|${sub.simplifyGeometry ? '1' : '0'}`;
        let geojson = cache.get(cacheKey);
        if (!geojson) {
          const queryUrl = `${sub.featureServerUrl}/query?where=1%3D1&geometry=${encodeURIComponent(
            bbox
          )}&geometryType=esriGeometryEnvelope&inSR=4326&spatialRel=esriSpatialRelIntersects&outFields=${encodeURIComponent(
            outFields
          )}&outSR=4326${simplifyParams}&f=geojson`;
          const response = await fetchFn(queryUrl, { signal: controller.signal });
          if (!response.ok) {
            throw new Error(`HTTP ${response.status} for ${sub.label}`);
          }
          geojson = (await response.json()) as GeoJSON.GeoJsonObject;
          cache.set(cacheKey, geojson);
        }
        return { sub, geojson };
      })
    )
      .then((results) => {
        if (controller.signal.aborted || !mountedRef.current.has(id)) return;
        for (const { sub, geojson } of results) {
          if (typeof L.geoJSON !== 'function') continue;
          const layer = L.geoJSON(geojson, {
            pane,
            attribution: def.attribution,
            style: () => ({
              color: sub.color,
              weight: 2,
              fillColor: sub.color,
              fillOpacity: sub.fillOpacity ?? 0.25,
            }),
            pointToLayer: (_feature, latlng) =>
              L.circleMarker(latlng, {
                radius: 5,
                color: '#FFFFFF',
                weight: 1.5,
                fillColor: sub.color,
                fillOpacity: sub.fillOpacity ?? 0.85,
                pane,
              }),
            onEachFeature: (feature, featureLayer) => {
              const { escapedTitle, html } = buildFeaturePopupHtml(
                def,
                sub.label,
                feature?.properties as Record<string, unknown> | null | undefined
              );
              featureLayer.bindTooltip?.(`${escapedTitle} (${escapeGeoJsonHtml(sub.label)})`, {
                sticky: true,
              });
              featureLayer.bindPopup?.(html);
            },
          });
          layer.addTo(group);
        }
        options?.onLayerLoad?.(id);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        if (err instanceof Error && err.name === 'AbortError') return;
        options?.onLayerError?.(id, def.label);
      });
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

interface ManagedLayerMountOptions {
  map: L.Map;
  pane?: string;
  opacity?: number;
  forceLocal?: boolean;
  preferAvif?: boolean | (() => boolean | null);
  /** Active sheet index when a local plate uses `sheetMode: 'exclusive'` (e.g. Hanley Park 1897 vs 1900). */
  sheetIndex?: number;
  /** Number of tile errors required before falling back to local plate (defaults to 1). */
  tileErrorThreshold?: number;
  /** Calls bringToBack() on the mounted layer (or its children). */
  sendToBack?: boolean;
  onFallbackToLocal?: (layerId: string) => void;
  onTileLoad?: (layerId: string) => void;
  onMounted?: (layer: L.Layer) => void;
  viewportCenter?: { lat: number; lon: number } | null;
}

const LOCAL_PLATE_APPROX_YEAR: Readonly<Partial<Record<MapComparisonLayerId, number>>> = {
  'bl-osd-346-stoke-1836': 1836,
  'bl-osd-347-cheadle-1837': 1837,
  'tithe-bucknall-bagnall-1845': 1845,
  'ivy-house-bucknall-1848': 1848,
  'tithe-botteslow-1849': 1849,
  'nls-6inch-1st': 1882,
  'os-1883-staffordshire-012sw': 1883,
  'crt-caldon-strip-1890': 1890,
  'os-milton-caldon-1890': 1890,
  'hanley-park-plans-1897': 1897,
  'northwood-park-1898': 1898,
  'ash-hall-os-1899': 1899,
  'nls-6inch': 1900,
  'nls-25inch': 1900,
  'nls-1inch': 1900,
  'nls-1inch-revised-colour': 1903,
  'nls-bartholomew-halfinch': 1902,
  'crt-cauldon-bridge-1900': 1900,
  'bucknall-hospital-1902': 1902,
  'potteries-loop-1902': 1902,
  'bgs-1906-sheet123-solid': 1906,
  'nls-bgs-sheet123': 1913,
  'nls-popular-1919': 1922,
  'bgs-1924-sheet123-drift': 1924,
  'crt-fowler-caldon-1932': 1932,
  'nls-land-use-1930s': 1935,
  'ash-hall-os-1937': 1937,
  'crt-caldon-subsidence-1941-1949': 1945,
  'nls-newpopular-1945': 1947,
  'nls-25k': 1950,
  'nls-natgrid-1250': 1955,
  'nls-natgrid-10k': 1962,
  'bgs-1961-sj84ne': 1961,
  'os-natgrid-abbey-hulton-1967': 1967,
  'bgs-1975-sj84ne': 1975,
  'bgs-1979-sj94nw': 1979,
  'bgs-1991-sj84ne': 1991,
  osm: 2026,
  'esri-aerial': 2026,
};

const WIDER_FALLBACK_PLATE_IDS: readonly MapComparisonLayerId[] = [
  'bl-osd-346-stoke-1836',
  'nls-6inch-1st',
  'nls-bartholomew-halfinch',
  'nls-popular-1919',
  'nls-newpopular-1945',
  'nls-natgrid-10k',
  'crt-caldon-strip-1890',
  'hanley-park-plans-1897',
];

function isPointWithinPlateBounds(
  lat: number,
  lon: number,
  bounds: readonly [readonly [number, number], readonly [number, number]]
): boolean {
  const [[south, west], [north, east]] = bounds;
  return lat >= south && lat <= north && lon >= west && lon <= east;
}

function isPointWithinPlateSheets(lat: number, lon: number, plate: LocalMapPlate): boolean {
  const boxes =
    plate.sheets && plate.sheets.length > 0
      ? plate.sheets.map((sheet) => sheet.bounds)
      : [plate.bounds];
  return boxes.some((bounds) => isPointWithinPlateBounds(lat, lon, bounds));
}

/**
 * Resolves the local plate to render for `layerId` at an optional viewport coordinate.
 * Checks individual mosaic sheets (when `plate.sheets` is present) so gaps between
 * multi-sheet strips automatically fall back to the closest-era wider bundled plate
 * that physically covers `point`.
 */
export function resolveLocalPlateForPoint(
  layerId: MapComparisonLayerId,
  point?: { lat: number; lon: number } | null
): LocalMapPlate | null {
  const primaryPlate = LOCAL_MAP_PLATES[layerId] ?? null;
  if (!primaryPlate) return null;
  // Never replace an explicitly selected local-only archival plate (e.g. 1902 Hospital Plan)
  // with a wider OS fallback; the off-viewport banner lets users jump straight to its bounds.
  const historicDef = HISTORIC_OVERLAYS.find((o) => o.id === layerId);
  if (historicDef && !historicDef.url) {
    return primaryPlate;
  }
  if (!point || !Number.isFinite(point.lat) || !Number.isFinite(point.lon)) {
    return primaryPlate;
  }
  if (isPointWithinPlateSheets(point.lat, point.lon, primaryPlate)) {
    return primaryPlate;
  }

  const targetYear = LOCAL_PLATE_APPROX_YEAR[layerId] ?? 1900;
  let bestCovering: LocalMapPlate | null = null;
  let bestDistance = Number.POSITIVE_INFINITY;

  for (const candidateId of WIDER_FALLBACK_PLATE_IDS) {
    const candidatePlate = LOCAL_MAP_PLATES[candidateId];
    if (!candidatePlate) continue;
    if (!isPointWithinPlateSheets(point.lat, point.lon, candidatePlate)) {
      continue;
    }
    const candidateYear = LOCAL_PLATE_APPROX_YEAR[candidateId] ?? 1900;
    const distance = Math.abs(targetYear - candidateYear);
    if (distance < bestDistance) {
      bestDistance = distance;
      bestCovering = candidatePlate;
    }
  }

  return bestCovering ?? primaryPlate;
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
    viewportCenter?: { lat: number; lon: number } | null;
  }
): L.Layer | null {
  const plate = resolveLocalPlateForPoint(layerId, options.viewportCenter);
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
    viewportCenter,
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

  const resolvePreferAvifSync = (): boolean | null => {
    if (typeof preferAvif === 'function') {
      const value = preferAvif();
      return value === null ? getCachedAvifSupport() : value;
    }
    if (typeof preferAvif === 'boolean') {
      return preferAvif;
    }
    return getCachedAvifSupport();
  };

  const mountLocal = (resolvedPreferAvif?: boolean) => {
    const useAvif =
      typeof resolvedPreferAvif === 'boolean'
        ? resolvedPreferAvif
        : resolvePreferAvifSync() === true;
    const resolvedCenter =
      viewportCenter ??
      (typeof map.getCenter === 'function'
        ? (() => {
            const c = map.getCenter();
            return c && Number.isFinite(c.lat) && Number.isFinite(c.lng)
              ? { lat: c.lat, lon: c.lng }
              : null;
          })()
        : null);
    const localLayer = createLocalPlateLayer(layerId, {
      pane,
      opacity: currentOpacity,
      attribution: def.attribution,
      preferAvif: useAvif,
      sheetIndex,
      viewportCenter: resolvedCenter,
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
      const finishFallback = (useAvif: boolean) => {
        if (removed) return;
        const localLayer = mountLocal(useAvif);
        if (localLayer) {
          activeLayer = localLayer;
          onFallbackToLocal?.(layerId);
        }
      };
      const resolvedSupport = resolvePreferAvifSync();
      if (resolvedSupport !== null) {
        finishFallback(resolvedSupport);
        return;
      }
      void detectAvifSupport().then(
        (supported) => finishFallback(supported),
        () => finishFallback(false)
      );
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

interface GalleryEraLayerSuggestion {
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
