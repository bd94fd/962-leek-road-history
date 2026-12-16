import L from 'leaflet';
import {
  type KeyboardEvent,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import 'leaflet/dist/leaflet.css';
import {
  AlertTriangle,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Compass,
  ExternalLink,
  Eye,
  Footprints,
  Image as ImageIcon,
  Layers,
  Navigation,
  Pickaxe,
  RotateCcw,
  X,
} from 'lucide-react';
import { GALLERY_ITEMS } from '../data/galleryData';
import {
  ENRICHED_LOCAL_STORIES,
  type EnrichedLocalStory,
  getStoryForLandmark,
} from '../data/localStories';
import {
  BASE_LAYERS,
  buildGeographUrl,
  buildMapillaryUrl,
  buildNlsSideBySideUrl,
  buildPanoramaxUrl,
  CORRIDOR_CENTER,
  CORRIDOR_HIGHLIGHTS,
  GEOLOGY_WMS_OVERLAYS,
  type GeologyWmsOverlay,
  GUIDED_TOUR_STOPS,
  HISTORIC_OVERLAYS,
  type HistoricOverlayLayer,
  MAP_LANDMARKS,
  type MapBaseLayer,
  type MapLandmark,
  type MapPinCategory,
} from '../data/mapData';
import { SOURCES } from '../data/sources';
import type { GalleryItem } from '../data/types';
import { prefersReducedMotion } from '../utils/motion';
import { getWalkingDistanceFromHome } from '../utils/walkingDistance';
import { CitationList, PrintModeContext } from './CitationList';
import { PlateTriggerButton } from './PlateTriggerButton';
import { ResponsivePicture } from './ResponsivePicture';

interface HistoricMapTabProps {
  onSelectImage: (item: GalleryItem, items?: GalleryItem[]) => void;
  onJumpToGallery?: () => void;
  onOpenStory?: (story: EnrichedLocalStory, stories: readonly EnrichedLocalStory[]) => void;
  focusedItemId?: string | null;
  onClearFocus?: () => void;
  autoStartTour?: boolean;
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
  const ring = isSelected
    ? 'stroke="#F7F4EE" stroke-width="2.5"'
    : 'stroke="#FFFFFF" stroke-width="1.8"';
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

export default function HistoricMapTab({
  onSelectImage,
  onJumpToGallery,
  onOpenStory,
  focusedItemId,
  onClearFocus,
  autoStartTour = false,
}: HistoricMapTabProps) {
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
  const [railMode, setRailMode] = useState<'tour' | 'landmark'>('landmark');
  const [inspectorTab, setInspectorTab] = useState<'overview' | 'plates' | 'sources'>('overview');

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const baseTileRef = useRef<L.TileLayer | null>(null);
  const historicTileRef = useRef<L.TileLayer | null>(null);
  const wmsLayersRef = useRef<Map<string, L.TileLayer.WMS>>(new Map());
  const outlineLayerRef = useRef<L.LayerGroup | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const markerByIdRef = useRef<Map<string, { marker: L.Marker; landmark: MapLandmark }>>(new Map());
  const prevSelectedIdRef = useRef<string | null>(null);
  const selectedIdRef = useRef<string>(MAP_LANDMARKS[0].id);
  const inspectorTabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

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

  selectedIdRef.current = selectedLandmark.id;

  const selectedGalleryItem = GALLERY_BY_FILE.get(selectedLandmark.imageFile) ?? null;

  const secondaryGalleryItems = useMemo(() => {
    return (selectedLandmark.secondaryImageFiles ?? [])
      .map((f) => GALLERY_BY_FILE.get(f))
      .filter((item): item is GalleryItem => Boolean(item));
  }, [selectedLandmark]);

  const inspectorTabs = useMemo(() => {
    const tabs: Array<{ id: 'overview' | 'plates' | 'sources'; label: string }> = [
      { id: 'overview', label: 'Overview' },
    ];
    if (secondaryGalleryItems.length > 0) {
      tabs.push({ id: 'plates', label: `Plates (${secondaryGalleryItems.length})` });
    }
    tabs.push({ id: 'sources', label: `Sources (${selectedLandmark.sourceIds.length})` });
    return tabs;
  }, [secondaryGalleryItems.length, selectedLandmark.sourceIds.length]);

  useEffect(() => {
    if (selectedLandmark.id) {
      setInspectorTab('overview');
    }
  }, [selectedLandmark.id]);

  const handleInspectorTabKeyDown = useCallback(
    (event: KeyboardEvent<HTMLButtonElement>, currentIndex: number) => {
      let nextIndex: number | null = null;
      if (event.key === 'ArrowRight') {
        nextIndex = (currentIndex + 1) % inspectorTabs.length;
      } else if (event.key === 'ArrowLeft') {
        nextIndex = (currentIndex - 1 + inspectorTabs.length) % inspectorTabs.length;
      } else if (event.key === 'Home') {
        nextIndex = 0;
      } else if (event.key === 'End') {
        nextIndex = inspectorTabs.length - 1;
      }
      if (nextIndex !== null) {
        event.preventDefault();
        const nextTab = inspectorTabs[nextIndex];
        setInspectorTab(nextTab.id);
        inspectorTabRefs.current[nextTab.id]?.focus();
      }
    },
    [inspectorTabs]
  );

  const selectedLandmarkWalk = useMemo(
    () => getWalkingDistanceFromHome(selectedLandmark.lat, selectedLandmark.lon),
    [selectedLandmark.lat, selectedLandmark.lon]
  );

  const selectedLandmarkStory = useMemo(
    () => getStoryForLandmark(selectedLandmark.id),
    [selectedLandmark.id]
  );

  const activeTourStop = GUIDED_TOUR_STOPS[tourStepIndex] ?? GUIDED_TOUR_STOPS[0];

  const activeTourLandmarkWalk = useMemo(() => {
    const lm =
      MAP_LANDMARKS.find((item) => item.id === activeTourStop.landmarkId) ?? MAP_LANDMARKS[0];
    return getWalkingDistanceFromHome(lm.lat, lm.lon);
  }, [activeTourStop.landmarkId]);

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
      const reducedMotion = prefersReducedMotion();
      if (!reducedMotion && typeof map.flyTo === 'function') {
        map.flyTo([targetLandmark.lat, targetLandmark.lon], stop.zoom, {
          animate: true,
          duration: 0.85,
        });
      } else if (typeof map.setView === 'function') {
        map.setView([targetLandmark.lat, targetLandmark.lon], stop.zoom, {
          animate: !reducedMotion,
        });
      }
    }
  }, []);

  const handleToggleTour = useCallback(() => {
    if (tourActive) {
      setTourActive(false);
      setRailMode('landmark');
    } else {
      setTourActive(true);
      setRailMode('tour');
      applyTourStop(0);
    }
  }, [tourActive, applyTourStop]);

  const handleExitTour = useCallback(() => {
    setTourActive(false);
    setRailMode('landmark');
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
    setRailMode('landmark');
    const map = mapInstanceRef.current;
    if (map && typeof map.setView === 'function') {
      map.setView(
        [landmark.lat, landmark.lon],
        Math.max(map.getZoom?.() ?? CORRIDOR_CENTER.zoom, 16),
        {
          animate: !prefersReducedMotion(),
        }
      );
    }
  }, []);

  const handleRecenter = useCallback(() => {
    const target = MAP_LANDMARKS[0];
    setSelectedId(target.id);
    const map = mapInstanceRef.current;
    if (map && typeof map.setView === 'function') {
      map.setView([CORRIDOR_CENTER.lat, CORRIDOR_CENTER.lon], CORRIDOR_CENTER.zoom, {
        animate: !prefersReducedMotion(),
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
      markerByIdRef.current.clear();
      prevSelectedIdRef.current = null;
      map.remove();
      mapInstanceRef.current = null;
    };
  }, [isPrinting]);

  // Auto-start Guided Era Tour when launched from Explore "Start Guided Walk"
  const autoStartHandledRef = useRef(false);
  useEffect(() => {
    if (autoStartTour && !isPrinting && !autoStartHandledRef.current) {
      autoStartHandledRef.current = true;
      setTourActive(true);
      setRailMode('tour');
      applyTourStop(0);
    }
  }, [autoStartTour, isPrinting, applyTourStop]);

  // Focus & center map when navigated from global search or URL #tab=map&item=<landmark_id>
  useEffect(() => {
    if (!focusedItemId || isPrinting) return;
    const landmark = MAP_LANDMARKS.find((lm) => lm.id === focusedItemId);
    if (!landmark) return;

    setPinFilter((prev) => {
      if (prev === 'All') return prev;
      if (prev === 'Core Landmarks' && landmark.isCoreLandmark) return prev;
      if (landmark.category === prev) return prev;
      return 'All';
    });
    setSelectedId(landmark.id);
    setRailMode('landmark');

    const map = mapInstanceRef.current;
    if (map && typeof map.setView === 'function') {
      map.setView(
        [landmark.lat, landmark.lon],
        Math.max(map.getZoom?.() ?? CORRIDOR_CENTER.zoom, 16),
        {
          animate: !prefersReducedMotion(),
        }
      );
    }
  }, [focusedItemId, isPrinting]);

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

  const historicOpacityRef = useRef(historicOpacity);
  historicOpacityRef.current = historicOpacity;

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
      opacity: historicOpacityRef.current / 100,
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

  // Rebuild landmark & photo markers only when filter set or print mode changes
  useEffect(() => {
    if (isPrinting) return;
    const group = markersLayerRef.current;
    if (!group) return;
    group.clearLayers();
    markerByIdRef.current.clear();

    const activeSelectedId = selectedIdRef.current;
    for (const landmark of filteredLandmarks) {
      const isSelected = landmark.id === activeSelectedId;
      const marker = L.marker([landmark.lat, landmark.lon], {
        icon: createPinIcon(landmark, isSelected),
        title: landmark.title,
        alt: landmark.title,
        zIndexOffset: isSelected ? 500 : landmark.isTarget ? 300 : 100,
      });

      const walk = getWalkingDistanceFromHome(landmark.lat, landmark.lon);
      marker.bindTooltip(`${landmark.shortTitle} (${landmark.era}) · ${walk.shortLabel}`, {
        direction: 'top',
        offset: [0, -24],
      });

      marker.on('click', () => {
        setSelectedId(landmark.id);
        setRailMode('landmark');
      });

      marker.addTo(group);
      markerByIdRef.current.set(landmark.id, { marker, landmark });
    }

    prevSelectedIdRef.current = markerByIdRef.current.has(activeSelectedId)
      ? activeSelectedId
      : null;
  }, [filteredLandmarks, isPrinting]);

  // Update only previously-selected and newly-selected markers in place on selection change
  useEffect(() => {
    if (isPrinting) return;
    const prevId = prevSelectedIdRef.current;
    const nextId = selectedLandmark.id;
    if (prevId === nextId) return;

    if (prevId) {
      const prevEntry = markerByIdRef.current.get(prevId);
      if (prevEntry) {
        prevEntry.marker.setIcon(createPinIcon(prevEntry.landmark, false));
        prevEntry.marker.setZIndexOffset(prevEntry.landmark.isTarget ? 300 : 100);
      }
    }

    const nextEntry = markerByIdRef.current.get(nextId);
    if (nextEntry) {
      nextEntry.marker.setIcon(createPinIcon(nextEntry.landmark, true));
      nextEntry.marker.setZIndexOffset(500);
      prevSelectedIdRef.current = nextId;
    } else {
      prevSelectedIdRef.current = null;
    }
  }, [selectedLandmark.id, isPrinting]);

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
    <div className="space-y-3">
      {/* Time Travel Map Toolbar */}
      <section className="bg-white rounded-2xl border border-[#E6DFD3] px-4 py-3.5 sm:px-5 sm:py-4 space-y-3 shadow-xs">
        {/* Row 1: Inviting Time Travel Map Heading + Actions */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2.5 pb-2.5 border-b border-[#EFEAE0]">
          <div className="min-w-0">
            <h2 className="text-xl sm:text-2xl font-bold text-[#1E1C1A] leading-snug">
              Time Travel Map — Bucknall &amp; Hanley
            </h2>
            <p className="text-xs sm:text-sm text-[#57524C]">
              Slide between today’s streets and the 1888 historic map, or tap any pin to uncover its
              story.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              aria-pressed={tourActive}
              onClick={handleToggleTour}
              className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[42px] sm:min-h-[38px] sm:min-w-[138px] rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B3A4A] ${
                tourActive
                  ? 'bg-[#1E1C1A] text-white hover:bg-[#2B3A4A]'
                  : 'bg-[#9E3B2E] text-white hover:bg-[#7F2E24]'
              }`}
            >
              {tourActive ? (
                <X className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <Navigation className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              )}
              <span>{tourActive ? 'Exit Era Tour' : 'Guided Era Tour'}</span>
            </button>
            <button
              type="button"
              onClick={handleRecenter}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[42px] sm:min-h-[38px] rounded-xl bg-[#F7F4EE] text-[#2B3A4A] border border-control-border hover:bg-[#EFEAE0] text-xs font-semibold whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Center on 962</span>
            </button>
            <a
              href={buildNlsSideBySideUrl(CORRIDOR_CENTER.lat, CORRIDOR_CENTER.lon)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[42px] sm:min-h-[38px] rounded-xl bg-[#1F4E5F] text-white hover:bg-[#163B49] text-xs font-semibold whitespace-nowrap"
            >
              <span>NLS Side-by-Side</span>
              <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="sr-only"> (opens in new tab)</span>
            </a>
          </div>
        </div>

        {/* Prominent 1888 vs Today Time-Travel Opacity Control */}
        <div className="rounded-xl bg-[#FAF8F4] border border-[#E6DFD3] p-3 space-y-2">
          <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2">
            <label
              htmlFor="time-travel-slider"
              className="text-xs font-semibold text-[#1E1C1A] whitespace-nowrap"
            >
              Time-Travel Opacity (Today ↔ 1888 Map):{' '}
              <strong className="text-[#9E3B2E]">{historicOpacity}%</strong>
            </label>
            {/* biome-ignore lint/a11y/useSemanticElements: flex button toggle group uses ARIA group instead of fieldset */}
            <div
              className="flex items-center gap-1.5 shrink-0"
              role="group"
              aria-label="Opacity presets"
            >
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
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border whitespace-nowrap cursor-pointer transition-colors ${
                    historicOpacity === preset.value
                      ? 'bg-[#9E3B2E] text-white border-[#9E3B2E]'
                      : 'bg-white text-[#57524C] border-control-border hover:bg-[#EFEAE0]'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <span className="text-[11px] font-semibold text-[#57524C] shrink-0">Today</span>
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
            <span className="text-[11px] font-semibold text-[#9E3B2E] shrink-0">1888</span>
          </div>
        </div>

        {/* Row 2: Base Map & Historic OS Edition */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:flex lg:items-end gap-2 lg:gap-3">
          {/* Base Map Toggle */}
          <div className="space-y-1 lg:shrink-0">
            <span className="block text-[11px] font-semibold text-[#57524C]">
              Modern Base Layer
            </span>
            {/* biome-ignore lint/a11y/useSemanticElements: flex button toggle group uses ARIA group instead of fieldset */}
            <div className="flex gap-1" role="group" aria-label="Modern base layer">
              {BASE_LAYERS.map((layer) => {
                const active = baseLayerId === layer.id;
                return (
                  <button
                    key={layer.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setBaseLayerId(layer.id)}
                    className={`flex-1 lg:flex-none px-3 py-1.5 rounded-lg text-xs font-semibold border whitespace-nowrap transition-colors cursor-pointer ${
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
          <div className="space-y-1 lg:w-[290px]">
            <label
              htmlFor="historic-os-select"
              className="block text-[11px] font-semibold text-[#57524C]"
            >
              Historic OS Map Overlay (NLS)
            </label>
            <select
              id="historic-os-select"
              value={historicLayerId}
              onChange={(e) => setHistoricLayerId(e.target.value as HistoricOverlayLayer['id'])}
              className="w-full px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-[#F7F4EE] text-[#1E1C1A] border border-control-border focus:border-[#2B3A4A]"
            >
              {HISTORIC_OVERLAYS.map((layer) => (
                <option key={layer.id} value={layer.id}>
                  {layer.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Graceful Fallback Notice if an External Tile/WMS Endpoint Fails */}
        {tileErrors.length > 0 && (
          <div
            role="status"
            aria-live="polite"
            className="flex items-start justify-between gap-3 p-3 rounded-lg bg-[#FDF3E7] border border-[#D4A373] text-xs text-[#5C3A14]"
          >
            <div className="flex items-start gap-2">
              <AlertTriangle
                className="w-4 h-4 shrink-0 mt-0.5 text-[#9E3B2E]"
                aria-hidden="true"
              />
              <div>
                <p className="font-semibold">
                  External map tile service temporarily unavailable or blocked offline
                </p>
                <p className="mt-0.5">
                  Affected layer(s): {tileErrors.join(', ')}. All local corridor landmarks, archival
                  photographs, and 2026 Mining Remediation Authority plates remain available
                  offline.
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

      {/* Main Map Canvas + Height-Matched Docked Right Rail (Era Tour / Landmark Inspector) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <section
          aria-label="Interactive corridor map"
          className="lg:col-span-8 bg-white rounded-xl border border-surface-divider overflow-hidden shadow-xs flex flex-col lg:h-[646px]"
        >
          {/* biome-ignore lint/a11y/useSemanticElements: Leaflet map container div exposes ARIA region landmark */}
          <div
            ref={mapContainerRef}
            data-testid="historic-map-canvas"
            role="region"
            aria-label="Interactive corridor map canvas centred on 962 Leek Road"
            className="w-full h-[340px] sm:h-[480px] lg:h-[580px] lg:flex-1 bg-[#EFEAE0] relative z-10"
          />

          {/* Compact Mobile Tour Stepper directly below map canvas on < lg */}
          {tourActive && (
            <section
              aria-label="Mobile era tour controls"
              className="lg:hidden px-3 py-2.5 bg-[#F7F4EE] border-t-2 border-[#9E3B2E] flex items-center justify-between gap-2"
            >
              <div className="min-w-0 flex items-center gap-1.5 text-xs font-mono-ref">
                <span className="px-2 py-0.5 rounded bg-[#9E3B2E] text-white font-semibold whitespace-nowrap">
                  Stop {activeTourStop.stepNumber}/{GUIDED_TOUR_STOPS.length}
                </span>
                <span className="text-[#1E1C1A] font-semibold truncate">{activeTourStop.era}</span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => applyTourStop(tourStepIndex - 1)}
                  disabled={tourStepIndex === 0}
                  aria-label="Previous tour stop"
                  className="inline-flex items-center gap-0.5 px-3 py-2 min-h-[44px] rounded-lg bg-white text-[#1E1C1A] border border-control-border hover:bg-[#EFEAE0] disabled:opacity-45 disabled:cursor-not-allowed text-xs font-semibold cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                  <span>Prev</span>
                </button>
                <button
                  type="button"
                  onClick={() => applyTourStop(tourStepIndex + 1)}
                  disabled={tourStepIndex === GUIDED_TOUR_STOPS.length - 1}
                  aria-label="Next tour stop"
                  className="inline-flex items-center gap-0.5 px-3 py-2 min-h-[44px] rounded-lg bg-[#9E3B2E] text-white hover:bg-[#7F2E24] disabled:opacity-45 disabled:cursor-not-allowed text-xs font-semibold cursor-pointer"
                >
                  <span>Next</span>
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </section>
          )}

          {/* Legend & Attribution Strip */}
          <div className="shrink-0 px-4 py-3 bg-[#F7F4EE] border-t border-surface-divider flex flex-wrap items-center justify-between gap-2 text-xs text-[#57524C]">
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

        {/* Height-Matched Right Rail: Docked Guided Era Tour or Selected-Landmark Inspector */}
        <aside
          aria-label="Selected map landmark details"
          className="lg:col-span-4 bg-white rounded-xl border border-surface-divider overflow-hidden shadow-xs flex flex-col lg:h-[646px] lg:max-h-[646px] print:h-auto print:max-h-none print:overflow-visible"
        >
          {/* Compact Rail Mode Switcher when Guided Era Tour is Active */}
          {tourActive && (
            <div className="shrink-0 p-2.5 bg-[#F7F4EE] border-b border-surface-divider">
              {/* biome-ignore lint/a11y/useSemanticElements: flex button toggle group uses ARIA group instead of fieldset */}
              <div
                role="group"
                aria-label="Side rail mode"
                className="grid grid-cols-2 gap-1 p-1 bg-[#EFEAE0] rounded-lg border border-surface-divider"
              >
                <button
                  type="button"
                  aria-pressed={railMode === 'tour'}
                  onClick={() => setRailMode('tour')}
                  className={`py-1.5 px-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    railMode === 'tour'
                      ? 'bg-[#9E3B2E] text-white shadow-xs'
                      : 'text-[#1E1C1A] hover:bg-white/70'
                  }`}
                >
                  Era Tour
                </button>
                <button
                  type="button"
                  aria-pressed={railMode === 'landmark'}
                  onClick={() => setRailMode('landmark')}
                  className={`py-1.5 px-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    railMode === 'landmark'
                      ? 'bg-[#2B3A4A] text-white shadow-xs'
                      : 'text-[#1E1C1A] hover:bg-white/70'
                  }`}
                >
                  Landmark Details
                </button>
              </div>
            </div>
          )}

          {tourActive && railMode === 'tour' ? (
            /* Docked Guided Era Tour Panel */
            <section
              aria-label="Guided Era Tour"
              className="flex-1 min-h-0 flex flex-col overflow-hidden"
            >
              <div className="sr-only" role="status" aria-live="polite">
                Stop {activeTourStop.stepNumber} of {GUIDED_TOUR_STOPS.length}: {activeTourStop.era}{' '}
                {activeTourStop.title}. {activeTourStop.layerNote}.
              </div>

              {/* Fixed Tour Header & Stepper Controls */}
              <div className="shrink-0 p-4 pb-3 border-b border-surface-divider space-y-2.5">
                <div className="flex items-center justify-between gap-1.5">
                  <div className="flex items-center gap-1 text-[11px] font-mono-ref min-w-0">
                    <span className="px-1.5 py-0.5 rounded bg-[#9E3B2E] text-white font-semibold whitespace-nowrap">
                      Stop {activeTourStop.stepNumber} of {GUIDED_TOUR_STOPS.length}
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-[#EFEAE0] text-[#2B3A4A] font-semibold whitespace-nowrap truncate">
                      {activeTourStop.era}
                    </span>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => applyTourStop(tourStepIndex - 1)}
                      disabled={tourStepIndex === 0}
                      className="inline-flex items-center gap-0.5 px-1.5 py-1 min-h-[28px] rounded-md bg-white text-[#1E1C1A] border border-control-border hover:bg-[#EFEAE0] disabled:opacity-45 disabled:cursor-not-allowed text-[11px] font-semibold cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B3A4A]"
                    >
                      <ChevronLeft className="w-3 h-3" aria-hidden="true" />
                      <span>Previous</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => applyTourStop(tourStepIndex + 1)}
                      disabled={tourStepIndex === GUIDED_TOUR_STOPS.length - 1}
                      className="inline-flex items-center gap-0.5 px-1.5 py-1 min-h-[28px] rounded-md bg-[#9E3B2E] text-white hover:bg-[#7F2E24] disabled:opacity-45 disabled:cursor-not-allowed text-[11px] font-semibold cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B3A4A]"
                    >
                      <span>Next</span>
                      <ChevronRight className="w-3 h-3" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={handleExitTour}
                      aria-label="Exit Guided Era Tour"
                      className="inline-flex items-center justify-center p-1 min-h-[28px] min-w-[28px] rounded-md bg-white text-[#2B3A4A] border border-control-border hover:bg-[#EFEAE0] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B3A4A]"
                    >
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <h3 className="text-base font-bold text-[#1E1C1A] leading-snug">
                  {activeTourStop.title}
                </h3>

                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F7F4EE] border border-surface-divider text-xs font-mono-ref text-[#2B3A4A]">
                  <Footprints className="w-3.5 h-3.5 text-[#9E3B2E] shrink-0" aria-hidden="true" />
                  <span>{activeTourLandmarkWalk.label} from 962</span>
                </div>

                {/* Clickable Compact Numbered Stop Pills 1..6 */}
                <nav
                  aria-label="Guided Era Tour stops"
                  className="flex flex-wrap items-center gap-1.5"
                >
                  {GUIDED_TOUR_STOPS.map((stop, idx) => {
                    const isCurrent = idx === tourStepIndex;
                    return (
                      <button
                        key={stop.id}
                        type="button"
                        aria-current={isCurrent ? 'step' : undefined}
                        onClick={() => applyTourStop(idx)}
                        title={`${stop.stepNumber}. ${stop.era} · ${stop.shortTitle}`}
                        className={`w-7 h-7 rounded-full text-xs font-semibold font-mono-ref border transition-colors cursor-pointer flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B3A4A] ${
                          isCurrent
                            ? 'bg-[#9E3B2E] text-white border-[#9E3B2E]'
                            : 'bg-[#F7F4EE] text-[#1E1C1A] border-control-border hover:bg-[#EFEAE0]'
                        }`}
                      >
                        <span aria-hidden="true">{stop.stepNumber}</span>
                        <span className="sr-only">
                          {stop.stepNumber}. {stop.era} · {stop.shortTitle}
                        </span>
                      </button>
                    );
                  })}
                </nav>
              </div>

              {/* Internally Scrollable Tour Narrative, Plates & Citations */}
              <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-4">
                <p className="text-xs font-mono-ref text-[#57524C] bg-[#F7F4EE] px-2.5 py-1.5 rounded border border-surface-divider">
                  {activeTourStop.layerNote}
                </p>

                <p className="text-sm text-[#1E1C1A] leading-relaxed">{activeTourStop.narrative}</p>

                {/* Linked Archival Photo Thumbnails (Uncropped object-contain) */}
                {activeTourGalleryItems.length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-surface-divider">
                    <span className="block text-[11px] font-mono-ref uppercase tracking-wider text-[#57524C]">
                      Era Evidence Plates ({activeTourGalleryItems.length})
                    </span>
                    <div className="grid grid-cols-2 gap-2.5">
                      {activeTourGalleryItems.map((item) => (
                        <PlateTriggerButton
                          key={item.file}
                          onClick={() => onSelectImage(item, activeTourGalleryItems)}
                          srOnlyText={`, ${item.caption}`}
                          className="group text-left bg-white rounded-lg border border-control-border overflow-hidden hover:border-[#9E3B2E] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B3A4A]"
                        >
                          <span className="h-36 bg-[#EFEAE0] p-1.5 flex items-center justify-center overflow-hidden">
                            <ResponsivePicture
                              file={item.file}
                              alt=""
                              variant={item.variant}
                              mode="responsive"
                              sizes="(min-width: 1024px) 180px, 45vw"
                              loading="eager"
                              pictureClassName="flex items-center justify-center w-full h-full"
                              className="max-w-full max-h-full w-auto h-auto object-contain group-hover:scale-[1.02] transition-transform motion-reduce:transform-none motion-reduce:transition-none"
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
              </div>
            </section>
          ) : (
            /* Selected-Landmark Inspector with Fixed Header, 3-Tab Switcher & Scrollable Body */
            <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
              {/* Fixed Landmark Header & Tablist */}
              <div className="shrink-0 px-4 pt-3.5 pb-2.5 border-b border-surface-divider space-y-2.5 bg-white">
                {focusedItemId && focusedItemId === selectedLandmark.id && (
                  <div
                    role="status"
                    className="print-hidden flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-[#9E3B2E]/10 border border-[#9E3B2E]/35 text-xs text-[#1E1C1A]"
                  >
                    <span>
                      Focused landmark: <strong>{selectedLandmark.shortTitle}</strong>
                    </span>
                    {onClearFocus && (
                      <button
                        type="button"
                        onClick={onClearFocus}
                        className="text-xs font-semibold text-[#9E3B2E] hover:underline shrink-0 cursor-pointer"
                      >
                        Dismiss
                      </button>
                    )}
                  </div>
                )}
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-1.5 text-xs">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#1F4E5F] text-white font-semibold">
                      <Footprints className="w-3 h-3 shrink-0" aria-hidden="true" />
                      <span>{selectedLandmarkWalk.shortLabel}</span>
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#9E3B2E]/10 text-[#9E3B2E] font-semibold">
                      {selectedLandmark.era}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-[#1E1C1A] leading-snug">
                    {selectedLandmark.title}
                  </h3>
                </div>

                {/* WAI-ARIA 3-Tab Switcher: Overview / Plates (N) / Sources (N) */}
                <div
                  role="tablist"
                  aria-label="Landmark inspector sections"
                  className="flex items-center gap-1 p-1 bg-[#F7F4EE] rounded-lg border border-surface-divider"
                >
                  {inspectorTabs.map((tab, idx) => {
                    const active = inspectorTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        ref={(el) => {
                          inspectorTabRefs.current[tab.id] = el;
                        }}
                        type="button"
                        role="tab"
                        id={`inspector-tab-${tab.id}`}
                        aria-selected={active}
                        aria-controls={`inspector-panel-${tab.id}`}
                        tabIndex={active ? 0 : -1}
                        onClick={() => setInspectorTab(tab.id)}
                        onKeyDown={(e) => handleInspectorTabKeyDown(e, idx)}
                        className={`flex-1 py-1.5 px-2 rounded-md text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B3A4A] ${
                          active
                            ? 'bg-[#2B3A4A] text-white shadow-xs'
                            : 'text-[#57524C] hover:text-[#1E1C1A] hover:bg-white/70'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Internally Scrollable Tab Panel Content */}
              <div className="flex-1 min-h-0 overflow-y-auto print:overflow-visible">
                {inspectorTab === 'overview' && (
                  <div
                    role="tabpanel"
                    id="inspector-panel-overview"
                    aria-labelledby="inspector-tab-overview"
                  >
                    {selectedGalleryItem && (
                      <PlateTriggerButton
                        onClick={() => onSelectImage(selectedGalleryItem, GALLERY_ITEMS)}
                        srOnlyText={`: ${selectedGalleryItem.caption}`}
                        className="flex items-center justify-center w-full bg-[#EFEAE0] p-2 border-b border-[#DFD8CC] relative group cursor-pointer focus-visible:outline-[#2B3A4A] focus-visible:outline-offset-[-3px]"
                      >
                        <ResponsivePicture
                          file={selectedGalleryItem.file}
                          alt=""
                          variant={selectedGalleryItem.variant}
                          mode="responsive"
                          sizes="(min-width: 1024px) 380px, 100vw"
                          loading="eager"
                          pictureClassName="flex items-center justify-center w-full"
                          className="max-w-full max-h-72 w-auto h-auto object-contain group-hover:opacity-95 transition-opacity"
                        />
                        <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#1E1C1A]/85 text-[#F7F4EE] text-xs font-medium">
                          <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Inspect Plate</span>
                        </span>
                      </PlateTriggerButton>
                    )}

                    <div className="p-4 space-y-3.5">
                      <p className="text-sm text-[#47423C] leading-relaxed">
                        {selectedLandmarkStory
                          ? selectedLandmarkStory.hook
                          : selectedLandmark.summary}
                      </p>

                      {/* Primary Story, Lightbox & Gallery Buttons */}
                      <div className="flex flex-wrap gap-2">
                        {selectedLandmarkStory && onOpenStory && (
                          <button
                            type="button"
                            onClick={() =>
                              onOpenStory(selectedLandmarkStory, ENRICHED_LOCAL_STORIES)
                            }
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#9E3B2E] text-white hover:bg-[#7F2E24] text-xs font-semibold cursor-pointer"
                          >
                            <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Read Full Story</span>
                          </button>
                        )}
                        {selectedGalleryItem && (
                          <button
                            type="button"
                            onClick={() => onSelectImage(selectedGalleryItem, GALLERY_ITEMS)}
                            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                              selectedLandmarkStory && onOpenStory
                                ? 'bg-[#F7F4EE] text-[#1E1C1A] border border-control-border hover:bg-[#EFEAE0]'
                                : 'bg-[#9E3B2E] text-white hover:bg-[#7F2E24]'
                            }`}
                          >
                            <ImageIcon className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Open in Lightbox</span>
                          </button>
                        )}
                        {onJumpToGallery && (
                          <button
                            type="button"
                            onClick={onJumpToGallery}
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#F7F4EE] text-[#2B3A4A] border border-control-border hover:bg-[#EFEAE0] text-xs font-semibold cursor-pointer"
                          >
                            <span>Browse Full Gallery</span>
                          </button>
                        )}
                      </div>

                      {/* Open Street-Level & Historic Map Deep Links */}
                      <div className="space-y-2 pt-3 border-t border-surface-divider">
                        <div className="flex items-center gap-1.5 text-[11px] font-mono-ref uppercase tracking-wider text-[#57524C]">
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
                    </div>
                  </div>
                )}

                {inspectorTab === 'plates' && secondaryGalleryItems.length > 0 && (
                  <div
                    role="tabpanel"
                    id="inspector-panel-plates"
                    aria-labelledby="inspector-tab-plates"
                    className="p-4 space-y-2.5"
                  >
                    <p className="text-[11px] font-mono-ref uppercase tracking-wider text-[#57524C]">
                      Linked Archival Plates ({secondaryGalleryItems.length})
                    </p>
                    <div className="space-y-2">
                      {secondaryGalleryItems.map((item) => (
                        <button
                          key={item.file}
                          type="button"
                          onClick={() => onSelectImage(item, GALLERY_ITEMS)}
                          className="w-full text-left flex items-center gap-3 p-2 rounded-lg bg-[#F7F4EE] border border-control-border hover:border-[#9E3B2E] hover:bg-[#EFEAE0]/70 transition-colors cursor-pointer group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B3A4A]"
                        >
                          <span className="w-16 h-12 shrink-0 rounded bg-[#EFEAE0] p-0.5 flex items-center justify-center overflow-hidden border border-surface-divider">
                            <ResponsivePicture
                              file={item.file}
                              alt=""
                              variant={item.variant}
                              mode="responsive"
                              sizes="64px"
                              loading="lazy"
                              pictureClassName="flex items-center justify-center w-full h-full"
                              className="max-w-full max-h-full w-auto h-auto object-contain"
                            />
                          </span>
                          <span className="min-w-0 flex-1 space-y-0.5">
                            <span className="block text-xs font-semibold text-[#1E1C1A] group-hover:text-[#9E3B2E] truncate">
                              {item.archiveRef || item.date}
                            </span>
                            <span className="block text-[11px] text-[#57524C] line-clamp-2 leading-snug">
                              {item.caption}
                            </span>
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {inspectorTab === 'sources' && (
                  <div
                    role="tabpanel"
                    id="inspector-panel-sources"
                    aria-labelledby="inspector-tab-sources"
                    className="p-4 space-y-3"
                  >
                    <p className="text-xs font-mono-ref text-[#57524C]">
                      OS Grid Ref:{' '}
                      <strong className="text-[#1E1C1A]">{selectedLandmark.gridRef}</strong> ·{' '}
                      {selectedLandmark.lat.toFixed(5)}°N,{' '}
                      {Math.abs(selectedLandmark.lon).toFixed(5)}°W
                    </p>
                    <CitationList
                      sourceIds={selectedLandmark.sourceIds}
                      sources={SOURCES}
                      compact
                    />
                  </div>
                )}
              </div>
            </div>
          )}
        </aside>
      </div>

      {/* Underground Colliery & BGS Geology Layer Toggles + Pin Category Filters */}
      <section
        aria-label="Underground layers and map pin filters"
        className="bg-white rounded-xl border border-surface-divider p-4 sm:p-5 space-y-3.5 shadow-xs"
      >
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-mono-ref uppercase tracking-wider text-[#2B3A4A]">
              <Pickaxe className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                Underground Colliery &amp; Geology Layers (Live BGS WMS + Terrace Footprint)
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <button
                type="button"
                onClick={() => openPlateByFilename('coal_mine_entries_2026.png')}
                className="text-[#9E3B2E] hover:underline font-medium cursor-pointer"
              >
                View 2026 MRA Mine Entries Plate
              </button>
              <span aria-hidden="true" className="text-[#57524C]">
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

          {/* biome-ignore lint/a11y/useSemanticElements: flex button toggle group uses ARIA group instead of fieldset */}
          <div
            className="flex flex-wrap gap-2"
            role="group"
            aria-label="Geology and mining overlays"
          >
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
      </section>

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
            const walk = getWalkingDistanceFromHome(landmark.lat, landmark.lon);
            return (
              <li key={landmark.id}>
                <button
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleSelectLandmark(landmark)}
                  className={`w-full text-left p-3.5 rounded-lg border transition-colors cursor-pointer space-y-1.5 ${
                    active
                      ? 'bg-[#EFEAE0] border-[#9E3B2E] ring-1 ring-[#9E3B2E]'
                      : 'bg-[#F7F4EE] border-control-border hover:bg-[#EFEAE0]/70'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 text-xs text-[#1F4E5F] font-semibold">
                      <Footprints className="w-3 h-3 shrink-0 text-[#9E3B2E]" aria-hidden="true" />
                      <span>{walk.shortLabel}</span>
                    </span>
                    <span className="text-[11px] text-[#57524C] font-medium">{landmark.era}</span>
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
