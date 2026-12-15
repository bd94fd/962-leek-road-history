import { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Compass,
  ExternalLink,
  Eye,
  Image as ImageIcon,
  Layers,
  Map as MapIcon,
  MapPin,
  Navigation,
  Pickaxe,
  RotateCcw,
  X,
} from 'lucide-react';
import {
  BASE_LAYERS,
  CORRIDOR_CENTER,
  CORRIDOR_HIGHLIGHTS,
  GEOLOGY_WMS_OVERLAYS,
  GUIDED_TOUR_STOPS,
  HISTORIC_OVERLAYS,
  MAP_LANDMARKS,
  buildGeographUrl,
  buildMapillaryUrl,
  buildNlsSideBySideUrl,
  buildPanoramaxUrl,
  type GeologyWmsOverlay,
  type HistoricOverlayLayer,
  type MapBaseLayer,
  type MapLandmark,
  type MapPinCategory,
} from '../data/mapData';
import { GALLERY_ITEMS } from '../data/galleryData';
import { SOURCES } from '../data/sources';
import type { GalleryItem } from '../data/types';
import { CitationList, PrintModeContext } from './CitationList';
import { PlateTriggerButton } from './PlateTriggerButton';
import { ResponsivePicture } from './ResponsivePicture';

interface HistoricMapTabProps {
  onSelectImage: (item: GalleryItem, items?: GalleryItem[]) => void;
  onJumpToGallery?: () => void;
}

type PinFilter = 'All' | 'Core Landmarks' | MapPinCategory;

const PIN_FILTERS: readonly PinFilter[] = [
  'All',
  'Core Landmarks',
  'Terrace & Architecture',
  'Historic Photo',
  'Geology & Mining',
];

const GALLERY_BY_FILE = new Map<string, GalleryItem>(
  GALLERY_ITEMS.map((item) => [item.file, item])
);

function getPinColor(landmark: MapLandmark): string {
  if (landmark.isTarget) return '#9E3B2E';
  if (landmark.category === 'Geology & Mining') return '#7C5A3B';
  if (landmark.isCoreLandmark) return '#2B3A4A';
  return '#4A6378';
}

function createPinIcon(landmark: MapLandmark, isSelected: boolean): L.DivIcon {
  const fill = getPinColor(landmark);
  const size = isSelected ? 34 : landmark.isTarget ? 30 : 24;
  const ring = isSelected ? 'stroke="#F7F4EE" stroke-width="2.5"' : 'stroke="#FFFFFF" stroke-width="1.8"';
  const html = `
    <div style="display:flex;align-items:center;justify-content:center;width:${size}px;height:${size}px;filter:drop-shadow(0 2px 4px rgba(30,28,26,0.38));">
      <svg viewBox="0 0 28 34" width="${size}" height="${Math.round(size * 1.2)}" aria-hidden="true">
        <path d="M14 1.5C7.1 1.5 1.5 7.1 1.5 14c0 9.1 12.5 18.5 12.5 18.5S26.5 23.1 26.5 14C26.5 7.1 20.9 1.5 14 1.5z" fill="${fill}" ${ring} />
        <circle cx="14" cy="13.5" r="${landmark.isTarget ? '4.8' : '3.8'}" fill="#F7F4EE" />
      </svg>
    </div>
  `;
  return L.divIcon({
    className: 'leek962-map-pin',
    html,
    iconSize: [size, Math.round(size * 1.2)],
    iconAnchor: [size / 2, Math.round(size * 1.15)],
    popupAnchor: [0, -Math.round(size * 1.05)],
  });
}

export default function HistoricMapTab({ onSelectImage, onJumpToGallery }: HistoricMapTabProps) {
  const isPrinting = useContext(PrintModeContext);

  const [baseLayerId, setBaseLayerId] = useState<MapBaseLayer['id']>('osm');
  const [historicLayerId, setHistoricLayerId] = useState<HistoricOverlayLayer['id']>('nls-6inch');
  const [historicOpacity, setHistoricOpacity] = useState<number>(65);
  const [activeWmsIds, setActiveWmsIds] = useState<GeologyWmsOverlay['id'][]>([]);
  const [showTerraceOutline, setShowTerraceOutline] = useState<boolean>(true);
  const [pinFilter, setPinFilter] = useState<PinFilter>('All');
  const [selectedId, setSelectedId] = useState<string>(MAP_LANDMARKS[0].id);
  const [tileErrors, setTileErrors] = useState<string[]>([]);
  const [tourActive, setTourActive] = useState<boolean>(false);
  const [tourStepIndex, setTourStepIndex] = useState<number>(0);

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const baseTileRef = useRef<L.TileLayer | null>(null);
  const historicTileRef = useRef<L.TileLayer | null>(null);
  const wmsLayersRef = useRef<Map<string, L.TileLayer.WMS>>(new Map());
  const outlineLayerRef = useRef<L.LayerGroup | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);

  const filteredLandmarks = useMemo(() => {
    if (pinFilter === 'All') return MAP_LANDMARKS;
    if (pinFilter === 'Core Landmarks') {
      return MAP_LANDMARKS.filter((l) => l.isCoreLandmark);
    }
    return MAP_LANDMARKS.filter((l) => l.category === pinFilter);
  }, [pinFilter]);

  const selectedLandmark = useMemo(() => {
    return (
      filteredLandmarks.find((l) => l.id === selectedId) ??
      MAP_LANDMARKS.find((l) => l.id === selectedId) ??
      MAP_LANDMARKS[0]
    );
  }, [filteredLandmarks, selectedId]);

  const selectedGalleryItem = GALLERY_BY_FILE.get(selectedLandmark.imageFile) ?? null;

  const secondaryGalleryItems = useMemo(() => {
    return (selectedLandmark.secondaryImageFiles ?? [])
      .map((f) => GALLERY_BY_FILE.get(f))
      .filter((item): item is GalleryItem => Boolean(item));
  }, [selectedLandmark]);

  const activeTourStop = GUIDED_TOUR_STOPS[tourStepIndex] ?? GUIDED_TOUR_STOPS[0];

  const activeTourGalleryItems = useMemo(() => {
    return activeTourStop.imageFiles
      .map((f) => GALLERY_BY_FILE.get(f))
      .filter((item): item is GalleryItem => Boolean(item));
  }, [activeTourStop]);

  const applyTourStop = useCallback((index: number) => {
    const clamped = Math.max(0, Math.min(GUIDED_TOUR_STOPS.length - 1, index));
    const stop = GUIDED_TOUR_STOPS[clamped];
    const targetLandmark =
      MAP_LANDMARKS.find((lm) => lm.id === stop.landmarkId) ?? MAP_LANDMARKS[0];

    setTourStepIndex(clamped);
    setPinFilter('All');
    setSelectedId(targetLandmark.id);
    setBaseLayerId(stop.baseLayerId);
    setHistoricLayerId(stop.historicLayerId);
    setHistoricOpacity(stop.historicOpacity);
    setActiveWmsIds([...stop.activeWmsIds]);
    setShowTerraceOutline(stop.showTerraceOutline);

    const map = mapInstanceRef.current;
    if (map) {
      if (typeof map.flyTo === 'function') {
        map.flyTo([targetLandmark.lat, targetLandmark.lon], stop.zoom, {
          animate: true,
          duration: 0.85,
        });
      } else if (typeof map.setView === 'function') {
        map.setView([targetLandmark.lat, targetLandmark.lon], stop.zoom, {
          animate: true,
        });
      }
    }
  }, []);

  const handleToggleTour = useCallback(() => {
    if (tourActive) {
      setTourActive(false);
    } else {
      setTourActive(true);
      applyTourStop(0);
    }
  }, [tourActive, applyTourStop]);

  const handleExitTour = useCallback(() => {
    setTourActive(false);
  }, []);

  const recordTileError = useCallback((layerLabel: string) => {
    setTileErrors((prev) => (prev.includes(layerLabel) ? prev : [...prev, layerLabel]));
  }, []);

  const handleToggleWms = useCallback((id: GeologyWmsOverlay['id']) => {
    setActiveWmsIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const handleSelectLandmark = useCallback((landmark: MapLandmark) => {
    setSelectedId(landmark.id);
    const map = mapInstanceRef.current;
    if (map && typeof map.setView === 'function') {
      map.setView([landmark.lat, landmark.lon], Math.max(map.getZoom?.() ?? CORRIDOR_CENTER.zoom, 16), {
        animate: true,
      });
    }
  }, []);

  const handleRecenter = useCallback(() => {
    const target = MAP_LANDMARKS[0];
    setSelectedId(target.id);
    const map = mapInstanceRef.current;
    if (map && typeof map.setView === 'function') {
      map.setView([CORRIDOR_CENTER.lat, CORRIDOR_CENTER.lon], CORRIDOR_CENTER.zoom, {
        animate: true,
      });
    }
  }, []);

  // Initialize Leaflet map once
  useEffect(() => {
    if (isPrinting || !mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [CORRIDOR_CENTER.lat, CORRIDOR_CENTER.lon],
      zoom: CORRIDOR_CENTER.zoom,
      minZoom: 13,
      maxZoom: 19,
      scrollWheelZoom: true,
    });

    mapInstanceRef.current = map;
    outlineLayerRef.current = L.layerGroup().addTo(map);
    markersLayerRef.current = L.layerGroup().addTo(map);

    return () => {
      wmsLayersRef.current.clear();
      baseTileRef.current = null;
      historicTileRef.current = null;
      outlineLayerRef.current = null;
      markersLayerRef.current = null;
      map.remove();
      mapInstanceRef.current = null;
    };
  }, [isPrinting]);

  // Sync base layer
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (baseTileRef.current) {
      map.removeLayer(baseTileRef.current);
      baseTileRef.current = null;
    }

    const baseDef = BASE_LAYERS.find((b) => b.id === baseLayerId) ?? BASE_LAYERS[0];
    const layer = L.tileLayer(baseDef.url, {
      attribution: baseDef.attribution,
      maxZoom: baseDef.maxZoom,
    });
    layer.on('tileerror', () => recordTileError(baseDef.label));
    layer.addTo(map);
    layer.bringToBack?.();
    baseTileRef.current = layer;
  }, [baseLayerId, recordTileError]);

  // Sync historic NLS overlay layer
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (historicTileRef.current) {
      map.removeLayer(historicTileRef.current);
      historicTileRef.current = null;
    }

    const historicDef =
      HISTORIC_OVERLAYS.find((h) => h.id === historicLayerId) ?? HISTORIC_OVERLAYS[0];
    const layer = L.tileLayer(historicDef.url, {
      attribution: historicDef.attribution,
      maxZoom: historicDef.maxZoom,
      maxNativeZoom: historicDef.maxNativeZoom,
      opacity: historicOpacity / 100,
    });
    layer.on('tileerror', () => recordTileError(historicDef.label));
    layer.addTo(map);
    historicTileRef.current = layer;
  }, [historicLayerId, recordTileError]);

  // Update historic overlay opacity without recreating tiles
  useEffect(() => {
    historicTileRef.current?.setOpacity(historicOpacity / 100);
  }, [historicOpacity]);

  // Sync BGS Geology & Colliery WMS overlays
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    const activeSet = new Set<string>(activeWmsIds);
    for (const [id, existing] of wmsLayersRef.current.entries()) {
      if (!activeSet.has(id)) {
        map.removeLayer(existing);
        wmsLayersRef.current.delete(id);
      }
    }

    for (const overlay of GEOLOGY_WMS_OVERLAYS) {
      if (activeSet.has(overlay.id) && !wmsLayersRef.current.has(overlay.id)) {
        const wms = L.tileLayer.wms(overlay.wmsUrl, {
          layers: overlay.layers,
          format: 'image/png',
          transparent: true,
          opacity: overlay.defaultOpacity,
          attribution: overlay.attribution,
        });
        wms.on('tileerror', () => recordTileError(overlay.label));
        wms.addTo(map);
        wmsLayersRef.current.set(overlay.id, wms);
      }
    }
  }, [activeWmsIds, recordTileError]);

  // Sync Trent Terrace corridor footprint lines
  useEffect(() => {
    const group = outlineLayerRef.current;
    if (!group) return;
    group.clearLayers();
    if (!showTerraceOutline) return;

    for (const outline of CORRIDOR_HIGHLIGHTS) {
      L.polyline(outline.coordinates, {
        color: outline.color,
        weight: 6,
        opacity: 0.85,
      })
        .bindTooltip(outline.label, { sticky: true })
        .addTo(group);
    }
  }, [showTerraceOutline]);

  // Sync landmark & photo markers
  useEffect(() => {
    const group = markersLayerRef.current;
    if (!group) return;
    group.clearLayers();

    for (const landmark of filteredLandmarks) {
      const isSelected = landmark.id === selectedLandmark.id;
      const marker = L.marker([landmark.lat, landmark.lon], {
        icon: createPinIcon(landmark, isSelected),
        title: landmark.title,
        alt: landmark.title,
        zIndexOffset: isSelected ? 500 : landmark.isTarget ? 300 : 100,
      });

      marker.bindTooltip(`${landmark.shortTitle} (${landmark.era})`, {
        direction: 'top',
        offset: [0, -24],
      });

      marker.on('click', () => {
        setSelectedId(landmark.id);
      });

      marker.addTo(group);
    }
  }, [filteredLandmarks, selectedLandmark.id]);

  const openPlateByFilename = useCallback(
    (filename: string) => {
      const found = GALLERY_BY_FILE.get(filename);
      if (found) {
        onSelectImage(found, GALLERY_ITEMS);
      }
    },
    [onSelectImage]
  );

  // Print Dossier friendly fallback (static summary table)
  if (isPrinting) {
    return (
      <section className="bg-white rounded-xl border border-[#DFD8CC] p-6 space-y-4">
        <h2 className="text-xl font-bold">
          Interactive Historic Map — Plotted Corridor Landmarks ({CORRIDOR_CENTER.gridRef})
        </h2>
        <p className="text-sm text-[#57524C]">
          Centred on 962 Leek Road / Trent Terrace ({CORRIDOR_CENTER.lat.toFixed(5)}°N,{' '}
          {Math.abs(CORRIDOR_CENTER.lon).toFixed(5)}°W · OS Grid {CORRIDOR_CENTER.gridRef} ·{' '}
          {CORRIDOR_CENTER.postcode}). Interactive NLS Ordnance Survey, OpenStreetMap, Esri Aerial,
          and BGS Geology WMS layers are available in the live web archive.
        </p>
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-[#DFD8CC] text-[#57524C]">
              <th className="py-1.5 pr-3">Landmark</th>
              <th className="py-1.5 pr-3">Era</th>
              <th className="py-1.5 pr-3">Grid Ref</th>
              <th className="py-1.5">Coordinates</th>
            </tr>
          </thead>
          <tbody>
            {MAP_LANDMARKS.map((lm) => (
              <tr key={lm.id} className="border-b border-[#DFD8CC]/60">
                <td className="py-1.5 pr-3 font-medium">{lm.title}</td>
                <td className="py-1.5 pr-3">{lm.era}</td>
                <td className="py-1.5 pr-3 font-mono-ref">{lm.gridRef}</td>
                <td className="py-1.5 font-mono-ref">
                  {lm.lat.toFixed(5)}, {lm.lon.toFixed(5)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="pt-4 border-t border-[#DFD8CC] space-y-3">
          <h3 className="text-base font-bold text-[#1E1C1A]">
            Guided Era Tour — Chronological Corridor Walkthrough ({GUIDED_TOUR_STOPS.length} Stops)
          </h3>
          <ol className="space-y-2.5 text-xs text-[#1E1C1A]">
            {GUIDED_TOUR_STOPS.map((stop) => (
              <li key={stop.id} className="border-l-2 border-[#9E3B2E] pl-3 space-y-0.5">
                <p className="font-semibold">
                  {stop.stepNumber}. {stop.era} · {stop.title}
                </p>
                <p className="text-[#57524C]">{stop.narrative}</p>
                <p className="font-mono-ref text-[11px] text-[#57524C]">
                  Map Preset: {stop.layerNote}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header & Time-Travel Controls */}
      <section className="bg-white rounded-xl border border-surface-divider p-5 sm:p-6 space-y-5 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono-ref uppercase tracking-wider text-[#9E3B2E]">
              <MapIcon className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                Free Open Infrastructure · OS Grid {CORRIDOR_CENTER.gridRef} ·{' '}
                {CORRIDOR_CENTER.postcode}
              </span>
            </div>
            <h2 className="text-2xl font-bold text-[#1E1C1A]">
              Interactive Historic Map &amp; Subsurface Corridor
            </h2>
            <p className="prose-measure text-sm text-[#57524C] mt-1">
              Fade between historic National Library of Scotland Ordnance Survey maps (1888–1914)
              and modern street or aerial imagery, toggle live British Geological Survey Coal
              Measures layers, and inspect {MAP_LANDMARKS.length} geo-tagged corridor landmarks and
              archive photographs.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              aria-pressed={tourActive}
              onClick={handleToggleTour}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B3A4A] ${
                tourActive
                  ? 'bg-[#1E1C1A] text-white hover:bg-[#2B3A4A]'
                  : 'bg-[#9E3B2E] text-white hover:bg-[#7F2E24]'
              }`}
            >
              <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{tourActive ? 'Exit Era Tour' : 'Guided Era Tour'}</span>
            </button>
            <button
              type="button"
              onClick={handleRecenter}
              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg bg-[#F7F4EE] text-[#2B3A4A] border border-control-border hover:bg-[#EFEAE0] text-xs font-semibold cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Center on 962</span>
            </button>
            <a
              href={buildNlsSideBySideUrl(CORRIDOR_CENTER.lat, CORRIDOR_CENTER.lon)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg bg-[#2B3A4A] text-white hover:bg-[#1E1C1A] text-xs font-semibold"
            >
              <span>NLS Side-by-Side</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="sr-only"> (opens in new tab)</span>
            </a>
          </div>
        </div>

        {/* Control Deck: Base Map, Historic OS Edition, and Time-Travel Slider */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 pt-3 border-t border-surface-divider">
          {/* Base Map Toggle */}
          <div className="lg:col-span-3 space-y-1.5">
            <span className="block text-xs font-mono-ref uppercase tracking-wider text-[#57524C]">
              Modern Base Layer
            </span>
            <div className="flex gap-1.5" role="group" aria-label="Modern base layer">
              {BASE_LAYERS.map((layer) => {
                const active = baseLayerId === layer.id;
                return (
                  <button
                    key={layer.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setBaseLayerId(layer.id)}
                    className={`flex-1 px-2.5 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#2B3A4A] text-white border-[#2B3A4A]'
                        : 'bg-[#F7F4EE] text-[#57524C] border-control-border hover:bg-[#EFEAE0]'
                    }`}
                  >
                    {layer.shortLabel}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Historic OS Layer Selector */}
          <div className="lg:col-span-4 space-y-1.5">
            <label
              htmlFor="historic-os-select"
              className="block text-xs font-mono-ref uppercase tracking-wider text-[#57524C]"
            >
              Historic OS Map Overlay (NLS)
            </label>
            <select
              id="historic-os-select"
              value={historicLayerId}
              onChange={(e) => setHistoricLayerId(e.target.value as HistoricOverlayLayer['id'])}
              className="w-full px-3 py-2 rounded-lg text-xs font-semibold bg-[#F7F4EE] text-[#1E1C1A] border border-control-border focus:border-[#2B3A4A]"
            >
              {HISTORIC_OVERLAYS.map((layer) => (
                <option key={layer.id} value={layer.id}>
                  {layer.label}
                </option>
              ))}
            </select>
          </div>

          {/* Time-Travel Opacity Slider */}
          <div className="lg:col-span-5 space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="time-travel-slider"
                className="text-xs font-mono-ref uppercase tracking-wider text-[#57524C]"
              >
                Time-Travel Opacity: <strong className="text-[#9E3B2E]">{historicOpacity}%</strong>
              </label>
              <div className="flex items-center gap-1" role="group" aria-label="Opacity presets">
                {[
                  { label: 'Modern 0%', value: 0 },
                  { label: 'Split 50%', value: 50 },
                  { label: 'Historic 100%', value: 100 },
                ].map((preset) => (
                  <button
                    key={preset.value}
                    type="button"
                    onClick={() => setHistoricOpacity(preset.value)}
                    aria-pressed={historicOpacity === preset.value}
                    className={`px-2 py-0.5 rounded text-[11px] font-mono-ref border cursor-pointer transition-colors ${
                      historicOpacity === preset.value
                        ? 'bg-[#9E3B2E] text-white border-[#9E3B2E]'
                        : 'bg-[#F7F4EE] text-[#57524C] border-control-border hover:bg-[#EFEAE0]'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
            <input
              id="time-travel-slider"
              type="range"
              min={0}
              max={100}
              step={5}
              value={historicOpacity}
              onChange={(e) => setHistoricOpacity(Number(e.target.value))}
              aria-valuetext={`${historicOpacity}% historic map overlay`}
              className="w-full accent-[#9E3B2E] cursor-pointer"
            />
          </div>
        </div>

        {/* Underground Colliery & BGS Geology Layer Toggles */}
        <div className="pt-3 border-t border-surface-divider space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-mono-ref uppercase tracking-wider text-[#2B3A4A]">
              <Pickaxe className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Underground Colliery &amp; Geology Layers (Live BGS WMS + Terrace Footprint)</span>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <button
                type="button"
                onClick={() => openPlateByFilename('coal_mine_entries_2026.png')}
                className="text-[#9E3B2E] hover:underline font-medium cursor-pointer"
              >
                View 2026 MRA Mine Entries Plate
              </button>
              <span aria-hidden="true" className="text-[#DFD8CC]">
                ·
              </span>
              <button
                type="button"
                onClick={() => openPlateByFilename('coal_shallow_workings_2026.png')}
                className="text-[#9E3B2E] hover:underline font-medium cursor-pointer"
              >
                View 2026 Shallow Workings Plate
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2" role="group" aria-label="Geology and mining overlays">
            {GEOLOGY_WMS_OVERLAYS.map((overlay) => {
              const enabled = activeWmsIds.includes(overlay.id);
              return (
                <button
                  key={overlay.id}
                  type="button"
                  aria-pressed={enabled}
                  onClick={() => handleToggleWms(overlay.id)}
                  title={overlay.description}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                    enabled
                      ? 'bg-[#2B3A4A] text-white border-[#2B3A4A]'
                      : 'bg-[#F7F4EE] text-[#1E1C1A] border-control-border hover:bg-[#EFEAE0]'
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0 border border-white/60"
                    style={{ backgroundColor: overlay.legendColor }}
                    aria-hidden="true"
                  />
                  <span>{overlay.shortLabel}</span>
                </button>
              );
            })}

            <button
              type="button"
              aria-pressed={showTerraceOutline}
              onClick={() => setShowTerraceOutline((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                showTerraceOutline
                  ? 'bg-[#9E3B2E] text-white border-[#9E3B2E]'
                  : 'bg-[#F7F4EE] text-[#1E1C1A] border-control-border hover:bg-[#EFEAE0]'
              }`}
            >
              <Layers className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Trent Terrace Footprint (21+20 Bays)</span>
            </button>
          </div>
        </div>

        {/* Pin Category Filters */}
        <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-surface-divider">
          <span className="text-xs font-mono-ref uppercase tracking-wider text-[#57524C] mr-1">
            Map Pins:
          </span>
          {PIN_FILTERS.map((filter) => {
            const active = pinFilter === filter;
            const count =
              filter === 'All'
                ? MAP_LANDMARKS.length
                : filter === 'Core Landmarks'
                  ? MAP_LANDMARKS.filter((l) => l.isCoreLandmark).length
                  : MAP_LANDMARKS.filter((l) => l.category === filter).length;
            return (
              <button
                key={filter}
                type="button"
                aria-pressed={active}
                onClick={() => setPinFilter(filter)}
                className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#9E3B2E] text-white border-[#9E3B2E]'
                    : 'bg-[#F7F4EE] text-[#57524C] border-control-border hover:bg-[#EFEAE0]'
                }`}
              >
                {filter} ({count})
              </button>
            );
          })}
        </div>

        {/* Graceful Fallback Notice if an External Tile/WMS Endpoint Fails */}
        {tileErrors.length > 0 && (
          <div
            role="status"
            aria-live="polite"
            className="flex items-start justify-between gap-3 p-3 rounded-lg bg-[#FDF3E7] border border-[#D4A373] text-xs text-[#5C3A14]"
          >
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#9E3B2E]" aria-hidden="true" />
              <div>
                <p className="font-semibold">
                  External map tile service temporarily unavailable or blocked offline
                </p>
                <p className="mt-0.5">
                  Affected layer(s): {tileErrors.join(', ')}. All local corridor landmarks, archival
                  photographs, and 2026 Mining Remediation Authority plates remain available offline.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setTileErrors([])}
              className="text-xs font-semibold underline shrink-0 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}
      </section>

      {/* Interactive Guided Era Tour Walkthrough Card */}
      {tourActive && (
        <section
          aria-label="Guided Era Tour"
          className="bg-[#F7F4EE] rounded-xl border-2 border-[#9E3B2E] p-5 sm:p-6 space-y-4 shadow-xs"
        >
          <div className="sr-only" role="status" aria-live="polite">
            Stop {activeTourStop.stepNumber} of {GUIDED_TOUR_STOPS.length}: {activeTourStop.era}{' '}
            {activeTourStop.title}. {activeTourStop.layerNote}.
          </div>

          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono-ref">
                <span className="px-2 py-0.5 rounded bg-[#9E3B2E] text-white font-semibold">
                  Stop {activeTourStop.stepNumber} of {GUIDED_TOUR_STOPS.length}
                </span>
                <span className="px-2 py-0.5 rounded bg-[#2B3A4A] text-white font-semibold">
                  {activeTourStop.era}
                </span>
                <span className="text-[#57524C]">{activeTourStop.layerNote}</span>
              </div>
              <h3 className="text-xl font-bold text-[#1E1C1A]">{activeTourStop.title}</h3>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => applyTourStop(tourStepIndex - 1)}
                disabled={tourStepIndex === 0}
                className="inline-flex items-center gap-1 px-3 py-2 min-h-[38px] rounded-lg bg-white text-[#1E1C1A] border border-control-border hover:bg-[#EFEAE0] disabled:opacity-45 disabled:cursor-not-allowed text-xs font-semibold cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B3A4A]"
              >
                <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Previous</span>
              </button>
              <button
                type="button"
                onClick={() => applyTourStop(tourStepIndex + 1)}
                disabled={tourStepIndex === GUIDED_TOUR_STOPS.length - 1}
                className="inline-flex items-center gap-1 px-3 py-2 min-h-[38px] rounded-lg bg-[#9E3B2E] text-white hover:bg-[#7F2E24] disabled:opacity-45 disabled:cursor-not-allowed text-xs font-semibold cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B3A4A]"
              >
                <span>Next</span>
                <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleExitTour}
                aria-label="Exit Guided Era Tour"
                className="inline-flex items-center justify-center p-2 min-h-[38px] min-w-[38px] rounded-lg bg-white text-[#2B3A4A] border border-control-border hover:bg-[#EFEAE0] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B3A4A]"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Clickable Stop Pills 1..6 */}
          <nav aria-label="Guided Era Tour stops" className="flex flex-wrap gap-1.5">
            {GUIDED_TOUR_STOPS.map((stop, idx) => {
              const isCurrent = idx === tourStepIndex;
              return (
                <button
                  key={stop.id}
                  type="button"
                  aria-current={isCurrent ? 'step' : undefined}
                  onClick={() => applyTourStop(idx)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B3A4A] ${
                    isCurrent
                      ? 'bg-[#9E3B2E] text-white border-[#9E3B2E]'
                      : 'bg-white text-[#1E1C1A] border-control-border hover:bg-[#EFEAE0]'
                  }`}
                >
                  <span className="font-mono-ref mr-1">{stop.stepNumber}.</span>
                  <span>{stop.era}</span>
                  <span className="hidden sm:inline"> · {stop.shortTitle}</span>
                </button>
              );
            })}
          </nav>

          <p className="prose-measure text-sm text-[#1E1C1A] leading-relaxed">
            {activeTourStop.narrative}
          </p>

          {/* Linked Archival Photo Thumbnails */}
          {activeTourGalleryItems.length > 0 && (
            <div className="space-y-2">
              <span className="block text-xs font-mono-ref uppercase tracking-wider text-[#57524C]">
                Era Evidence Plates ({activeTourGalleryItems.length} — click to inspect in Lightbox)
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {activeTourGalleryItems.map((item) => (
                  <PlateTriggerButton
                    key={item.file}
                    onClick={() => onSelectImage(item, activeTourGalleryItems)}
                    srOnlyText={`, ${item.caption}`}
                    className="group text-left bg-white rounded-lg border border-control-border overflow-hidden hover:border-[#9E3B2E] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B3A4A]"
                  >
                    <span className="block h-24 bg-[#2B3A4A] overflow-hidden">
                      <ResponsivePicture
                        file={item.file}
                        alt=""
                        variant={item.variant}
                        mode="responsive"
                        sizes="(min-width: 640px) 220px, 45vw"
                        loading="eager"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                    </span>
                    <span className="block p-2 text-[11px] font-medium text-[#1E1C1A] leading-snug">
                      {item.archiveRef || item.date}
                    </span>
                  </PlateTriggerButton>
                ))}
              </div>
            </div>
          )}

          <div className="pt-2 border-t border-surface-divider">
            <CitationList sourceIds={activeTourStop.sourceIds} sources={SOURCES} compact />
          </div>
        </section>
      )}

      {/* Main Map Canvas + Selected Landmark Inspector Drawer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section
          aria-label="Interactive corridor map"
          className="lg:col-span-8 bg-white rounded-xl border border-surface-divider overflow-hidden shadow-xs"
        >
          <div
            ref={mapContainerRef}
            data-testid="historic-map-canvas"
            role="region"
            aria-label="Interactive corridor map canvas centred on 962 Leek Road"
            className="w-full h-[460px] sm:h-[520px] lg:h-[580px] bg-[#EFEAE0] relative z-10"
          />

          {/* Legend & Attribution Strip */}
          <div className="px-4 py-3 bg-[#F7F4EE] border-t border-surface-divider flex flex-wrap items-center justify-between gap-2 text-xs text-[#57524C]">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#9E3B2E]" aria-hidden="true" />
                <span>962 Target</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#2B3A4A]" aria-hidden="true" />
                <span>Core Landmark</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#4A6378]" aria-hidden="true" />
                <span>Corridor Photo</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#7C5A3B]" aria-hidden="true" />
                <span>Colliery / Mining</span>
              </span>
            </div>
            <span className="font-mono-ref text-[11px]">
              Tiles: OSM · Esri · NLS Historic OS · BGS WMS (OGL v3.0)
            </span>
          </div>
        </section>

        {/* Rich Selected-Landmark Inspector Panel */}
        <aside
          aria-label="Selected map landmark details"
          className="lg:col-span-4 bg-white rounded-xl border border-surface-divider overflow-hidden shadow-xs"
        >
          {selectedGalleryItem && (
            <PlateTriggerButton
              onClick={() => onSelectImage(selectedGalleryItem, GALLERY_ITEMS)}
              srOnlyText={`: ${selectedGalleryItem.caption}`}
              className="block w-full bg-[#2B3A4A] relative group cursor-pointer focus-visible:outline-[#F7F4EE] focus-visible:outline-offset-[-3px]"
            >
              <ResponsivePicture
                file={selectedGalleryItem.file}
                alt=""
                variant={selectedGalleryItem.variant}
                mode="responsive"
                sizes="(min-width: 1024px) 380px, 100vw"
                loading="eager"
                className="w-full h-52 object-cover group-hover:opacity-95 transition-opacity"
              />
              <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#1E1C1A]/85 text-[#F7F4EE] text-xs font-medium">
                <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Inspect Plate</span>
              </span>
            </PlateTriggerButton>
          )}

          <div className="p-5 space-y-4">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-1.5 text-xs font-mono-ref">
                <span className="px-2 py-0.5 rounded bg-[#9E3B2E]/10 text-[#9E3B2E]">
                  {selectedLandmark.era}
                </span>
                <span className="px-2 py-0.5 rounded bg-[#EFEAE0] text-[#2B3A4A]">
                  {selectedLandmark.gridRef}
                </span>
                <span className="text-[#57524C]">
                  {selectedLandmark.lat.toFixed(5)}°N, {Math.abs(selectedLandmark.lon).toFixed(5)}°W
                </span>
              </div>
              <h3 className="text-lg font-bold text-[#1E1C1A]">{selectedLandmark.title}</h3>
              <p className="text-sm text-[#57524C] leading-relaxed">{selectedLandmark.summary}</p>
            </div>

            {/* Primary & Secondary Image Lightbox Buttons */}
            <div className="flex flex-wrap gap-2">
              {selectedGalleryItem && (
                <button
                  type="button"
                  onClick={() => onSelectImage(selectedGalleryItem, GALLERY_ITEMS)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#9E3B2E] text-white hover:bg-[#7F2E24] text-xs font-semibold cursor-pointer"
                >
                  <ImageIcon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Open in Lightbox</span>
                </button>
              )}
              {onJumpToGallery && (
                <button
                  type="button"
                  onClick={onJumpToGallery}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#F7F4EE] text-[#2B3A4A] border border-control-border hover:bg-[#EFEAE0] text-xs font-semibold cursor-pointer"
                >
                  <span>Browse Full Gallery</span>
                </button>
              )}
            </div>

            {secondaryGalleryItems.length > 0 && (
              <div className="space-y-1.5 pt-2 border-t border-surface-divider">
                <span className="block text-xs font-mono-ref uppercase tracking-wider text-[#57524C]">
                  Linked Archival Plates ({secondaryGalleryItems.length})
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {secondaryGalleryItems.map((item) => (
                    <button
                      key={item.file}
                      type="button"
                      onClick={() => onSelectImage(item, GALLERY_ITEMS)}
                      className="text-left text-xs px-2.5 py-1 rounded bg-[#F7F4EE] text-[#2B3A4A] border border-control-border hover:border-[#9E3B2E] hover:text-[#9E3B2E] cursor-pointer"
                    >
                      {item.file.replace(/\.(png|jpg)$/i, '').replace(/_/g, ' ')}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Open Street-Level & Historic Map Deep Links */}
            <div className="space-y-2 pt-3 border-t border-surface-divider">
              <div className="flex items-center gap-1.5 text-xs font-mono-ref uppercase tracking-wider text-[#57524C]">
                <Compass className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Free Open Street-Level &amp; Map Views</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <a
                  href={buildPanoramaxUrl(selectedLandmark.lat, selectedLandmark.lon)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-between px-2.5 py-2 rounded-lg bg-[#F7F4EE] border border-control-border text-[#2B3A4A] hover:border-[#2B3A4A] font-medium"
                >
                  <span>Panoramax</span>
                  <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                  <span className="sr-only"> (opens in new tab)</span>
                </a>
                <a
                  href={buildMapillaryUrl(selectedLandmark.lat, selectedLandmark.lon)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-between px-2.5 py-2 rounded-lg bg-[#F7F4EE] border border-control-border text-[#2B3A4A] hover:border-[#2B3A4A] font-medium"
                >
                  <span>Mapillary</span>
                  <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                  <span className="sr-only"> (opens in new tab)</span>
                </a>
                <a
                  href={buildGeographUrl(selectedLandmark.gridSquare)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-between px-2.5 py-2 rounded-lg bg-[#F7F4EE] border border-control-border text-[#2B3A4A] hover:border-[#2B3A4A] font-medium"
                >
                  <span>Geograph {selectedLandmark.gridSquare}</span>
                  <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                  <span className="sr-only"> (opens in new tab)</span>
                </a>
                <a
                  href={buildNlsSideBySideUrl(selectedLandmark.lat, selectedLandmark.lon)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-between px-2.5 py-2 rounded-lg bg-[#F7F4EE] border border-control-border text-[#2B3A4A] hover:border-[#2B3A4A] font-medium"
                >
                  <span>NLS Side-by-Side</span>
                  <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                  <span className="sr-only"> (opens in new tab)</span>
                </a>
              </div>
            </div>

            {/* Verified Archival Citations */}
            <div className="pt-3 border-t border-surface-divider">
              <CitationList sourceIds={selectedLandmark.sourceIds} sources={SOURCES} compact />
            </div>
          </div>
        </aside>
      </div>

      {/* Accessible Keyboard-Navigable Landmark & Corridor Photo Directory */}
      <section className="bg-white rounded-xl border border-surface-divider p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h3 className="text-lg font-bold text-[#1E1C1A]">
              Corridor Landmarks &amp; Geo-Tagged Archive Directory ({filteredLandmarks.length})
            </h3>
            <p className="text-xs text-[#57524C]">
              Select any landmark below to focus the map and inspect its linked historical plates
              with keyboard or screen reader navigation.
            </p>
          </div>
        </div>

        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredLandmarks.map((landmark) => {
            const active = landmark.id === selectedLandmark.id;
            return (
              <li key={landmark.id}>
                <button
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleSelectLandmark(landmark)}
                  className={`w-full text-left p-3.5 rounded-lg border transition-colors cursor-pointer space-y-1 ${
                    active
                      ? 'bg-[#EFEAE0] border-[#9E3B2E] ring-1 ring-[#9E3B2E]'
                      : 'bg-[#F7F4EE] border-control-border hover:bg-[#EFEAE0]/70'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 text-xs font-mono-ref text-[#9E3B2E]">
                      <MapPin className="w-3 h-3 shrink-0" aria-hidden="true" />
                      <span>{landmark.gridRef}</span>
                    </span>
                    <span className="text-[11px] font-mono-ref text-[#57524C]">{landmark.era}</span>
                  </div>
                  <p className="text-sm font-semibold text-[#1E1C1A]">{landmark.shortTitle}</p>
                  <p className="text-xs text-[#57524C]">{landmark.category}</p>
                </button>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
