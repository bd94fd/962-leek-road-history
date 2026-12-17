import L from 'leaflet';
import {
  type KeyboardEvent,
  memo,
  type RefObject,
  useCallback,
  useContext,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import 'leaflet/dist/leaflet.css';
import {
  AlertTriangle,
  ArrowLeftRight,
  BookOpen,
  Camera,
  Check,
  ChevronDown,
  Columns2,
  Compass,
  Copy,
  ExternalLink,
  Eye,
  Footprints,
  Image as ImageIcon,
  Layers,
  Link2,
  LocateFixed,
  Navigation,
  Pickaxe,
  RotateCcw,
  Ruler,
  SlidersHorizontal,
  Stamp,
  Undo2,
  X,
} from 'lucide-react';
import { findComparisonIdForLandmark } from '../data/comparisonPairsIndex';
import { resolveEvidenceItems } from '../data/evidenceLinks';
import { GALLERY_BY_FILE, GALLERY_ITEMS } from '../data/galleryData';
import {
  ENRICHED_LOCAL_STORIES,
  type EnrichedLocalStory,
  getAdventureById,
  getStoriesForAdventure,
  getStoryForLandmark,
  WALKING_ADVENTURES,
  type WalkingAdventureId,
} from '../data/localStories';
import {
  ALL_MAP_LAYERS,
  BASE_LAYERS,
  BGS_BOREHOLES,
  buildGeographUrl,
  buildMapillaryUrl,
  buildNlsSideBySideUrl,
  buildPanoramaxUrl,
  CORRIDOR_CENTER,
  CORRIDOR_HIGHLIGHTS,
  GEOLOGY_WMS_OVERLAYS,
  type GeologyWmsOverlay,
  GUIDED_TOURS,
  HISTORIC_AERIAL_VIEWS,
  HISTORIC_OVERLAYS,
  type HistoricAerialView,
  LOCAL_MAP_PLATES,
  type LocalMapPlate,
  MAP_LANDMARKS,
  type MapComparisonLayerId,
  type MapLandmark,
  type MapPinCategory,
  STATUTORY_HERITAGE_RECORDS,
} from '../data/mapData';
import { SOURCES } from '../data/sources';
import type { GalleryItem } from '../data/types';
import { useRecordFocusHandoff } from '../hooks/useRecordFocusHandoff';
import { copyTextToClipboard } from '../utils/citationFormat';
import {
  buildHashState,
  DEFAULT_HISTORIC_OPACITY,
  DEFAULT_SPLIT_PERCENT,
  type MapUrlParams,
} from '../utils/hashState';
import { prefersReducedMotion } from '../utils/motion';
import {
  computePolygonAreaSqMeters,
  computePolylineDistanceMeters,
  formatAreaMetricImperial,
  formatDistanceMetricImperial,
  wgs84ToOsgb36GridRef,
} from '../utils/osgb';
import { matchesLandmarkQuery, normalizeQuery } from '../utils/searchPredicates';
import {
  applySplitClipToLayer,
  clearHistoricLayerClip,
  type HistoricOverlayInstance,
  setHistoricLayerOpacity,
} from '../utils/splitClip';
import { getWalkingDistanceFromHome, type WalkingDistanceInfo } from '../utils/walkingDistance';
import { useWalkPassport } from '../utils/walkPassport';
import { CitationList } from './CitationList';
import { EmptyFilterState } from './EmptyFilterState';
import HistoricMapPrintSummary from './HistoricMapPrintSummary';
import { MapStatusBanner } from './MapStatusBanner';
import { PlateTriggerButton } from './PlateTriggerButton';
import { PrintModeContext } from './PrintModeContext';
import { ResponsivePicture } from './ResponsivePicture';
import { SearchInput } from './SearchInput';
import { SplitCurtainSlider } from './SplitCurtainSlider';
import { StepperControls } from './StepperControls';

interface HistoricMapTabProps {
  onSelectImage: (item: GalleryItem, items?: GalleryItem[]) => void;
  onJumpToGallery?: () => void;
  onJumpToCompare?: (pairId: string) => void;
  onOpenStory?: (story: EnrichedLocalStory, stories: readonly EnrichedLocalStory[]) => void;
  focusedItemId?: string | null;
  focusRequestNonce?: number;
  initialQuery?: string | null;
  onQueryChange?: (query: string) => void;
  onClearFocus?: () => void;
  onReturnToSearch?: () => void;
  autoStartTour?: boolean;
  isActive?: boolean;
  activeTrailId?: WalkingAdventureId | null;
  onSelectTrail?: (trailId: WalkingAdventureId | null) => void;
  initialMapParams?: MapUrlParams;
  onMapStateChange?: (params: MapUrlParams, replace?: boolean) => void;
}

type MeasureMode = 'off' | 'distance' | 'area';

function resolveLocalPlateFileUrl(imageFile: string): string {
  const item = GALLERY_BY_FILE.get(imageFile);
  return item?.variant?.full ?? `/images/${imageFile}`;
}

function createLocalPlateOverlay(
  layerId: LocalMapPlate['layerId'],
  opacity: number
): HistoricOverlayInstance | null {
  if (typeof L.imageOverlay !== 'function') return null;
  const plate = LOCAL_MAP_PLATES[layerId];
  if (plate.sheets && plate.sheets.length > 0 && typeof L.layerGroup === 'function') {
    const group = L.layerGroup();
    for (const sheet of plate.sheets) {
      L.imageOverlay(resolveLocalPlateFileUrl(sheet.imageFile), sheet.bounds, {
        opacity,
        alt: sheet.label,
      }).addTo(group);
    }
    return group;
  }
  return L.imageOverlay(resolveLocalPlateFileUrl(plate.imageFile), plate.bounds, {
    opacity,
    alt: plate.label,
  });
}

function sendLayerToBack(layer: HistoricOverlayInstance): void {
  if ('eachLayer' in layer && typeof layer.eachLayer === 'function') {
    layer.eachLayer((child) => {
      if ('bringToBack' in child && typeof child.bringToBack === 'function') {
        child.bringToBack();
      }
    });
    return;
  }
  if ('bringToBack' in layer && typeof layer.bringToBack === 'function') {
    layer.bringToBack();
  }
}

function createAerialCameraIcon(view: HistoricAerialView): L.DivIcon {
  const html = `
    <div style="display:flex;align-items:center;justify-content:center;width:44px;height:44px;">
      <div style="display:flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:9999px;background:#1F4E5F;color:#FFFFFF;border:2px solid #FFFFFF;box-shadow:0 2px 6px rgba(30,28,26,0.42);font-size:10px;font-weight:700;font-family:Inter,system-ui,sans-serif;" title="${view.archiveRef} (${view.year})">
        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/>
          <circle cx="12" cy="13" r="3"/>
        </svg>
      </div>
    </div>
  `;
  return L.divIcon({
    className: 'leek962-aerial-pin',
    html,
    iconSize: [44, 44],
    iconAnchor: [22, 22],
    popupAnchor: [0, -22],
  });
}

function syncAerialMarkerA11y(marker: L.Marker, view: HistoricAerialView, isRovingTarget: boolean) {
  const el = marker.getElement?.();
  if (!el) return;
  el.setAttribute('role', 'button');
  el.setAttribute('tabindex', isRovingTarget ? '0' : '-1');
  el.setAttribute(
    'aria-label',
    `${view.archiveRef} (${view.year}) aerial viewpoint — ${view.title}`
  );
}

type PinFilter = 'All' | MapPinCategory;

const PIN_FILTERS: readonly PinFilter[] = [
  'All',
  'Core Landmark',
  'Terrace & Architecture',
  'Historic Photo',
  'Geology & Mining',
];

const ADVENTURE_STOP_COUNTS: ReadonlyMap<WalkingAdventureId, number> = new Map(
  WALKING_ADVENTURES.map((adventure) => [adventure.id, getStoriesForAdventure(adventure.id).length])
);

const PIN_FILTER_COUNTS: Readonly<Record<PinFilter, number>> = {
  All: MAP_LANDMARKS.length,
  'Core Landmark': MAP_LANDMARKS.filter((l) => l.category === 'Core Landmark').length,
  'Terrace & Architecture': MAP_LANDMARKS.filter((l) => l.category === 'Terrace & Architecture')
    .length,
  'Historic Photo': MAP_LANDMARKS.filter((l) => l.category === 'Historic Photo').length,
  'Geology & Mining': MAP_LANDMARKS.filter((l) => l.category === 'Geology & Mining').length,
};

const LANDMARK_BY_ID: ReadonlyMap<string, MapLandmark> = new Map(
  MAP_LANDMARKS.map((landmark) => [landmark.id, landmark])
);

const LANDMARK_WALK_BY_ID: ReadonlyMap<string, WalkingDistanceInfo> = new Map(
  MAP_LANDMARKS.map((landmark) => [
    landmark.id,
    getWalkingDistanceFromHome(landmark.lat, landmark.lon),
  ])
);

interface LiveOsgbReadoutHandle {
  setCoords: (lat: number, lon: number) => void;
}

const LiveOsgbReadout = memo(function LiveOsgbReadout({
  readoutRef,
}: {
  readoutRef: RefObject<LiveOsgbReadoutHandle | null>;
}) {
  const [coords, setCoords] = useState<{ lat: number; lon: number }>({
    lat: CORRIDOR_CENTER.lat,
    lon: CORRIDOR_CENTER.lon,
  });
  const coordsRef = useRef(coords);
  coordsRef.current = coords;
  const [copiedCoords, setCopiedCoords] = useState(false);

  useImperativeHandle(
    readoutRef,
    () => ({
      setCoords: (lat: number, lon: number) => {
        coordsRef.current = { lat, lon };
        setCoords({ lat, lon });
      },
    }),
    []
  );

  const gridRef = wgs84ToOsgb36GridRef(coords.lat, coords.lon, 8) ?? CORRIDOR_CENTER.gridRef;

  return (
    <div className="inline-flex items-center gap-1.5 font-mono-ref text-[11px] bg-white px-2 py-0.5 rounded border border-[#DFD8CC] text-[#2B3A4A]">
      <span data-testid="live-osgb-readout">
        OS Grid: <strong>{gridRef}</strong>
      </span>
      <span className="text-[#57524C]" aria-hidden="true">
        ·
      </span>
      <span className="tabular-nums">
        {coords.lat.toFixed(5)}, {coords.lon.toFixed(5)}
      </span>
      <button
        type="button"
        onClick={() => {
          const latest = coordsRef.current;
          const grid = wgs84ToOsgb36GridRef(latest.lat, latest.lon, 8) ?? CORRIDOR_CENTER.gridRef;
          const text = `${grid} (${latest.lat.toFixed(5)}, ${latest.lon.toFixed(5)})`;
          void copyTextToClipboard(text).then((ok) => {
            if (ok) {
              setCopiedCoords(true);
              window.setTimeout(() => setCopiedCoords(false), 1800);
            }
          });
        }}
        aria-label="Copy OSGB36 grid reference and coordinates"
        className="inline-flex items-center gap-0.5 min-h-[32px] sm:min-h-[28px] px-2 sm:px-1.5 py-0.5 rounded bg-[#F7F4EE] hover:bg-[#EFEAE0] text-[#2B3A4A] cursor-pointer"
      >
        {copiedCoords ? (
          <Check className="w-3 h-3 text-[#2B593F]" aria-hidden="true" />
        ) : (
          <Copy className="w-3 h-3" aria-hidden="true" />
        )}
        <span>{copiedCoords ? 'Copied' : 'Copy'}</span>
      </button>
    </div>
  );
});

const TimeTravelFadeSlider = memo(function TimeTravelFadeSlider({
  committedOpacity,
  activeBaseBadgeLabel,
  activeHistoricOverlayLabel,
  activeHistoricOverlayShortLabel,
  activeHistoricOverlayEra,
  onPreviewOpacity,
  onCommitOpacity,
}: {
  committedOpacity: number;
  activeBaseBadgeLabel: string;
  activeHistoricOverlayLabel: string;
  activeHistoricOverlayShortLabel: string;
  activeHistoricOverlayEra: string;
  onPreviewOpacity: (next: number) => void;
  onCommitOpacity: (next: number) => void;
}) {
  const [displayOpacity, setDisplayOpacity] = useState<number>(committedOpacity);
  const displayOpacityRef = useRef<number>(committedOpacity);
  displayOpacityRef.current = displayOpacity;
  const pendingCommitRef = useRef<number | null>(null);
  const commitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearCommitTimer = useCallback(() => {
    if (commitTimerRef.current !== null) {
      clearTimeout(commitTimerRef.current);
      commitTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    clearCommitTimer();
    pendingCommitRef.current = null;
    displayOpacityRef.current = committedOpacity;
    setDisplayOpacity(committedOpacity);
  }, [committedOpacity, clearCommitTimer]);

  useEffect(() => clearCommitTimer, [clearCommitTimer]);

  const flushCommit = useCallback(() => {
    clearCommitTimer();
    if (pendingCommitRef.current !== null) {
      const valueToCommit = pendingCommitRef.current;
      pendingCommitRef.current = null;
      onCommitOpacity(valueToCommit);
    }
  }, [clearCommitTimer, onCommitOpacity]);

  const handleChange = (next: number) => {
    const prev = displayOpacityRef.current;
    displayOpacityRef.current = next;
    setDisplayOpacity(next);
    onPreviewOpacity(next);

    // Commit immediately when crossing between 0% and >0% so historic tile detach/reattach is instant
    if ((prev === 0 && next > 0) || (prev > 0 && next === 0)) {
      clearCommitTimer();
      pendingCommitRef.current = null;
      onCommitOpacity(next);
      return;
    }

    pendingCommitRef.current = next;
    clearCommitTimer();
    commitTimerRef.current = setTimeout(() => {
      commitTimerRef.current = null;
      if (pendingCommitRef.current !== null) {
        const valueToCommit = pendingCommitRef.current;
        pendingCommitRef.current = null;
        onCommitOpacity(valueToCommit);
      }
    }, 150);
  };

  return (
    <div className="flex items-center gap-2 min-w-0 basis-full sm:basis-auto sm:flex-1 sm:max-w-[300px]">
      <label htmlFor="time-travel-slider" className="sr-only">
        Time-Travel Opacity ({activeBaseBadgeLabel} to {activeHistoricOverlayLabel})
      </label>
      <span className="text-[11px] font-semibold text-[#57524C] whitespace-nowrap shrink-0 max-w-[92px] truncate">
        {activeBaseBadgeLabel}
      </span>
      <input
        id="time-travel-slider"
        type="range"
        min={0}
        max={100}
        step={5}
        value={displayOpacity}
        onChange={(e) => handleChange(Number(e.target.value))}
        onPointerUp={flushCommit}
        onKeyUp={flushCommit}
        onBlur={flushCommit}
        aria-valuetext={`${displayOpacity}% ${activeHistoricOverlayShortLabel}, ${100 - displayOpacity}% ${activeBaseBadgeLabel}`}
        className="w-full min-w-[72px] min-h-[36px] sm:min-h-[32px] py-1 accent-[#9E3B2E] cursor-pointer"
      />
      <span className="text-[11px] font-semibold text-[#57524C] whitespace-nowrap shrink-0 max-w-[92px] truncate">
        {activeHistoricOverlayEra}
      </span>
      <span className="text-xs font-bold text-[#9E3B2E] tabular-nums w-8 text-right shrink-0">
        {displayOpacity}%
      </span>
    </div>
  );
});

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

function createNumberedStopIcon(
  stopNumber: number,
  accentColor: string,
  isSelected: boolean,
  isSpotted: boolean
): L.DivIcon {
  const size = isSelected ? 38 : 32;
  const ring = isSelected
    ? 'box-shadow:0 0 0 4px #F8F5EE, 0 0 0 6px #1F1C18, 0 3px 8px rgba(31,28,24,0.45);'
    : 'box-shadow:0 0 0 2.5px #FFFFFF, 0 2px 6px rgba(31,28,24,0.38);';
  const checkBadge = isSpotted
    ? '<span style="position:absolute;top:-4px;right:-4px;width:14px;height:14px;border-radius:9999px;background:#3E5C45;color:#FFFFFF;font-size:9px;font-weight:700;display:flex;align-items:center;justify-content:center;border:1.5px solid #FFFFFF;">✓</span>'
    : '';
  const html = `
    <div style="position:relative;display:flex;align-items:center;justify-content:center;width:${size}px;height:${size}px;border-radius:9999px;background:${accentColor};color:#FFFFFF;font-weight:700;font-size:${isSelected ? '15px' : '13px'};font-family:Inter,system-ui,sans-serif;${ring}">
      <span>${stopNumber}</span>
      ${checkBadge}
    </div>
  `;
  return L.divIcon({
    className: 'leek962-trail-stop-pin',
    html,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -Math.round(size / 2)],
  });
}

function createUserLocationIcon(): L.DivIcon {
  const html = `
    <div style="position:relative;width:28px;height:28px;display:flex;align-items:center;justify-content:center;">
      <span class="locate-pulse-ring" style="position:absolute;inset:2px;border-radius:9999px;background:rgba(31,94,91,0.35);"></span>
      <span style="position:relative;width:14px;height:14px;border-radius:9999px;background:#1F5E5B;border:2.5px solid #FFFFFF;box-shadow:0 1px 5px rgba(0,0,0,0.4);"></span>
    </div>
  `;
  return L.divIcon({
    className: 'leek962-user-location-pin',
    html,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
  });
}

function syncMarkerA11y(
  marker: L.Marker,
  landmark: MapLandmark,
  options: { isSelected: boolean; isRovingTarget: boolean; trailStopNumber?: number }
) {
  const el = marker.getElement?.();
  if (!el) return;
  el.setAttribute('role', 'button');
  el.setAttribute('tabindex', options.isRovingTarget ? '0' : '-1');
  const label = options.trailStopNumber
    ? `Stop ${options.trailStopNumber}: ${landmark.title} (${landmark.era})`
    : `${landmark.title} (${landmark.era})`;
  el.setAttribute('aria-label', label);
  el.setAttribute('aria-pressed', options.isSelected ? 'true' : 'false');
}

function HistoricMapTab({
  onSelectImage,
  onJumpToGallery,
  onJumpToCompare,
  onOpenStory,
  focusedItemId,
  focusRequestNonce = 0,
  initialQuery,
  onQueryChange,
  onClearFocus,
  onReturnToSearch,
  autoStartTour = false,
  isActive = true,
  activeTrailId = null,
  onSelectTrail,
  initialMapParams,
  onMapStateChange,
}: HistoricMapTabProps) {
  const isPrinting = useContext(PrintModeContext);
  const { spottedIds, isSpotted, toggleSpotted } = useWalkPassport();
  const spottedIdsRef = useRef<ReadonlySet<string>>(spottedIds);
  spottedIdsRef.current = spottedIds;
  const referenceSectionRef = useRef<HTMLElement | null>(null);

  const initialValidTour =
    initialMapParams?.tour && GUIDED_TOURS.some((t) => t.id === initialMapParams.tour)
      ? initialMapParams.tour
      : GUIDED_TOURS[0].id;

  const [baseLayerId, setBaseLayerId] = useState<MapComparisonLayerId>(
    initialMapParams?.base ?? 'osm'
  );
  const [historicLayerId, setHistoricLayerId] = useState<MapComparisonLayerId>(
    initialMapParams?.historic ?? 'nls-6inch'
  );
  const [tileMode, setTileMode] = useState<'live' | 'local'>(initialMapParams?.tileMode ?? 'live');
  const [comparisonMode, setComparisonMode] = useState<'fade' | 'split'>(
    initialMapParams?.comparisonMode ?? 'fade'
  );
  const [historicOpacity, setHistoricOpacity] = useState<number>(
    initialMapParams?.opacity ?? DEFAULT_HISTORIC_OPACITY
  );
  const [splitPercent, setSplitPercent] = useState<number>(
    initialMapParams?.splitPercent ?? DEFAULT_SPLIT_PERCENT
  );
  const [selectedTrailId, setSelectedTrailId] = useState<WalkingAdventureId | null>(
    activeTrailId ?? null
  );
  const [activeWmsIds, setActiveWmsIds] = useState<GeologyWmsOverlay['id'][]>(
    initialMapParams?.wms ?? []
  );
  const [showTerraceOutline, setShowTerraceOutline] = useState<boolean>(
    initialMapParams?.outline ?? true
  );
  const [pinFilter, setPinFilter] = useState<PinFilter>(initialMapParams?.pinFilter ?? 'All');
  const [keyword, setKeyword] = useState<string>(initialQuery ?? '');
  const [selectedId, setSelectedId] = useState<string>(MAP_LANDMARKS[0].id);
  const [rovingMarkerId, setRovingMarkerId] = useState<string>(MAP_LANDMARKS[0].id);
  const [liveStatus, setLiveStatus] = useState<string>('');
  const [tileErrors, setTileErrors] = useState<Record<string, string>>({});
  const [locationStatus, setLocationStatus] = useState<string | null>(null);
  const [isLocating, setIsLocating] = useState<boolean>(false);
  const [activeTourId, setActiveTourId] = useState<string>(initialValidTour);
  const [tourActive, setTourActive] = useState<boolean>(Boolean(initialMapParams?.tour));
  const [tourStepIndex, setTourStepIndex] = useState<number>(() => {
    const step = initialMapParams?.tourStep;
    const tour = GUIDED_TOURS.find((t) => t.id === initialValidTour) ?? GUIDED_TOURS[0];
    if (!step || step < 1) return 0;
    return Math.max(0, Math.min(tour.stops.length - 1, step - 1));
  });
  const [railMode, setRailMode] = useState<'tour' | 'landmark'>(
    initialMapParams?.tour ? 'tour' : 'landmark'
  );
  const [inspectorTab, setInspectorTab] = useState<'overview' | 'plates' | 'sources'>('overview');
  const [copiedMapLink, setCopiedMapLink] = useState(false);
  const [copiedInspectorLink, setCopiedInspectorLink] = useState(false);
  const [measureMode, setMeasureMode] = useState<MeasureMode>('off');
  const [measurePoints, setMeasurePoints] = useState<[number, number][]>([]);
  const [copiedMeasure, setCopiedMeasure] = useState(false);
  const [layersPopoverOpen, setLayersPopoverOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [showAerialViews, setShowAerialViews] = useState<boolean>(
    initialMapParams?.showAerialViews ?? false
  );

  const mapWrapperRef = useRef<HTMLDivElement | null>(null);
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const osgbReadoutRef = useRef<LiveOsgbReadoutHandle | null>(null);
  const inspectorRef = useRef<HTMLElement | null>(null);
  const inspectorHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const tourToggleBtnRef = useRef<HTMLButtonElement | null>(null);
  const layersBtnRef = useRef<HTMLButtonElement | null>(null);
  const layersPopoverRef = useRef<HTMLElement | null>(null);
  const moreBtnRef = useRef<HTMLButtonElement | null>(null);
  const moreMenuRef = useRef<HTMLDivElement | null>(null);
  const comparisonBarRef = useRef<HTMLDivElement | null>(null);
  const [inspectorFocusRequest, setInspectorFocusRequest] = useState(0);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const baseTileRef = useRef<HistoricOverlayInstance | null>(null);
  const historicTileRef = useRef<HistoricOverlayInstance | null>(null);
  const wmsLayersRef = useRef<Map<string, L.TileLayer.WMS>>(new Map());
  const outlineLayerRef = useRef<L.LayerGroup | null>(null);
  const trailLayerRef = useRef<L.LayerGroup | null>(null);
  const tourRouteLayerRef = useRef<L.LayerGroup | null>(null);
  const measureLayerRef = useRef<L.LayerGroup | null>(null);
  const aerialLayerRef = useRef<L.LayerGroup | null>(null);
  const userLocationLayerRef = useRef<L.LayerGroup | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const measureModeRef = useRef<MeasureMode>('off');
  measureModeRef.current = measureMode;
  const markerByIdRef = useRef<
    Map<
      string,
      {
        marker: L.Marker;
        landmark: MapLandmark;
        trailStopNumber?: number;
        trailAccentColor?: string;
        storyId?: string;
        spotted: boolean;
        isSelected: boolean;
      }
    >
  >(new Map());
  const prevSelectedIdRef = useRef<string | null>(null);
  const selectedIdRef = useRef<string>(MAP_LANDMARKS[0].id);
  const rovingMarkerIdRef = useRef<string>(MAP_LANDMARKS[0].id);
  const filteredLandmarksRef = useRef<readonly MapLandmark[]>(MAP_LANDMARKS);
  const inspectorTabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const locateMeBtnRef = useRef<HTMLButtonElement | null>(null);

  const activeAdventure = useMemo(
    () => (selectedTrailId ? (getAdventureById(selectedTrailId) ?? null) : null),
    [selectedTrailId]
  );

  const activeTrailStories = useMemo(
    () => (selectedTrailId ? getStoriesForAdventure(selectedTrailId) : []),
    [selectedTrailId]
  );

  const trailStoryByLandmarkId = useMemo(() => {
    const map = new Map<string, { story: EnrichedLocalStory; stopNumber: number }>();
    activeTrailStories.forEach((story, idx) => {
      map.set(story.landmarkId, { story, stopNumber: idx + 1 });
    });
    return map;
  }, [activeTrailStories]);

  useEffect(() => {
    void focusRequestNonce;
    if (isActive && initialQuery !== undefined) {
      setKeyword(initialQuery ?? '');
    }
  }, [isActive, initialQuery, focusRequestNonce]);

  const handleKeywordChange = useCallback(
    (value: string) => {
      setKeyword(value);
      onQueryChange?.(value);
    },
    [onQueryChange]
  );

  const q = normalizeQuery(keyword);

  const filteredLandmarks = useMemo(() => {
    const base = selectedTrailId
      ? activeTrailStories.map((story) => story.landmark)
      : pinFilter === 'All'
        ? MAP_LANDMARKS
        : MAP_LANDMARKS.filter((l) => l.category === pinFilter);
    return q ? base.filter((l) => matchesLandmarkQuery(l, q)) : base;
  }, [selectedTrailId, activeTrailStories, pinFilter, q]);

  const selectedLandmark = useMemo(() => {
    return (
      filteredLandmarks.find((l) => l.id === selectedId) ??
      LANDMARK_BY_ID.get(selectedId) ??
      MAP_LANDMARKS[0]
    );
  }, [filteredLandmarks, selectedId]);

  selectedIdRef.current = selectedLandmark.id;
  filteredLandmarksRef.current = filteredLandmarks;
  rovingMarkerIdRef.current = rovingMarkerId;

  const selectedGalleryItem = GALLERY_BY_FILE.get(selectedLandmark.imageFile) ?? null;

  const secondaryGalleryItems = useMemo(() => {
    return resolveEvidenceItems(selectedLandmark.secondaryImageFiles ?? []);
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
    () =>
      LANDMARK_WALK_BY_ID.get(selectedLandmark.id) ??
      getWalkingDistanceFromHome(selectedLandmark.lat, selectedLandmark.lon),
    [selectedLandmark.id, selectedLandmark.lat, selectedLandmark.lon]
  );

  const selectedLandmarkStory = useMemo(
    () => getStoryForLandmark(selectedLandmark.id),
    [selectedLandmark.id]
  );

  const activeTour = useMemo(
    () => GUIDED_TOURS.find((t) => t.id === activeTourId) ?? GUIDED_TOURS[0],
    [activeTourId]
  );
  const activeTourStops = activeTour.stops;
  const activeTourStop = activeTourStops[tourStepIndex] ?? activeTourStops[0];

  const activeTourLandmarkWalk = useMemo(() => {
    const lm = LANDMARK_BY_ID.get(activeTourStop.landmarkId) ?? MAP_LANDMARKS[0];
    return getWalkingDistanceFromHome(lm.lat, lm.lon);
  }, [activeTourStop.landmarkId]);

  const activeTourGalleryItems = useMemo(() => {
    return resolveEvidenceItems(activeTourStop.imageFiles);
  }, [activeTourStop]);

  const applyTourStop = useCallback(
    (index: number, tourOverrideId?: string) => {
      const tour =
        (tourOverrideId ? GUIDED_TOURS.find((t) => t.id === tourOverrideId) : activeTour) ??
        GUIDED_TOURS[0];
      const clamped = Math.max(0, Math.min(tour.stops.length - 1, index));
      const stop = tour.stops[clamped];
      const targetLandmark = LANDMARK_BY_ID.get(stop.landmarkId) ?? MAP_LANDMARKS[0];

      if (tourOverrideId && tourOverrideId !== activeTourId) {
        setActiveTourId(tourOverrideId);
      }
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
    },
    [activeTour, activeTourId]
  );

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
    const restoreFocus = () => {
      tourToggleBtnRef.current?.focus();
    };
    if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
      window.requestAnimationFrame(restoreFocus);
    } else {
      restoreFocus();
    }
  }, []);

  // Close Layers & Filters popover or More menu on outside click
  useEffect(() => {
    if (!layersPopoverOpen && !moreMenuOpen) return;
    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (
        layersPopoverOpen &&
        layersPopoverRef.current &&
        !layersPopoverRef.current.contains(target) &&
        !layersBtnRef.current?.contains(target) &&
        !comparisonBarRef.current?.contains(target)
      ) {
        setLayersPopoverOpen(false);
        layersBtnRef.current?.focus();
      }
      if (
        moreMenuOpen &&
        moreMenuRef.current &&
        !moreMenuRef.current.contains(target) &&
        !moreBtnRef.current?.contains(target)
      ) {
        setMoreMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, [layersPopoverOpen, moreMenuOpen]);

  // Allow Escape to dismiss More menu, Layers & Filters popover, Measure Tool, or Guided Era Tour
  useEffect(() => {
    if (!moreMenuOpen && !layersPopoverOpen && !tourActive && measureMode === 'off') return;
    const handleEscape = (event: globalThis.KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      if (document.querySelector('dialog[open]')) return;
      if (document.getElementById('global-archive-search-results')) return;
      event.preventDefault();
      if (moreMenuOpen) {
        setMoreMenuOpen(false);
        moreBtnRef.current?.focus();
      } else if (layersPopoverOpen) {
        setLayersPopoverOpen(false);
        layersBtnRef.current?.focus();
      } else if (measureMode !== 'off') {
        setMeasureMode('off');
        setMeasurePoints([]);
        setLiveStatus('Exited map measurement tool.');
      } else if (tourActive) {
        handleExitTour();
      }
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [moreMenuOpen, layersPopoverOpen, tourActive, measureMode, handleExitTour]);

  // Focus the first menuitem when the More menu opens
  useEffect(() => {
    if (!moreMenuOpen) return;
    const focusFirst = () => {
      const firstItem = moreMenuRef.current?.querySelector<HTMLElement>('[role="menuitem"]');
      firstItem?.focus();
    };
    if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
      const rafId = window.requestAnimationFrame(focusFirst);
      return () => window.cancelAnimationFrame?.(rafId);
    }
    focusFirst();
  }, [moreMenuOpen]);

  const handleMoreMenuKeyDown = useCallback((event: KeyboardEvent<HTMLDivElement>) => {
    const items = Array.from(
      moreMenuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []
    );
    if (items.length === 0) return;
    const currentIndex = items.indexOf(document.activeElement as HTMLElement);

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      const nextIndex = currentIndex >= 0 ? (currentIndex + 1) % items.length : 0;
      items[nextIndex]?.focus();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      const prevIndex =
        currentIndex >= 0 ? (currentIndex - 1 + items.length) % items.length : items.length - 1;
      items[prevIndex]?.focus();
    } else if (event.key === 'Home') {
      event.preventDefault();
      items[0]?.focus();
    } else if (event.key === 'End') {
      event.preventDefault();
      items[items.length - 1]?.focus();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      setMoreMenuOpen(false);
      moreBtnRef.current?.focus();
    }
  }, []);

  const recordTileError = useCallback((layerKey: string, layerLabel: string) => {
    setTileErrors((prev) =>
      prev[layerKey] === layerLabel ? prev : { ...prev, [layerKey]: layerLabel }
    );
  }, []);

  const clearTileError = useCallback((layerKey: string) => {
    setTileErrors((prev) => {
      if (!(layerKey in prev)) return prev;
      const next = { ...prev };
      delete next[layerKey];
      return next;
    });
  }, []);

  const tileErrorLabels = useMemo(() => Object.values(tileErrors), [tileErrors]);

  const buildCurrentMapUrlParams = useCallback(
    (): MapUrlParams => ({
      base: baseLayerId,
      historic: historicLayerId,
      opacity: historicOpacity,
      comparisonMode,
      splitPercent,
      showAerialViews,
      tileMode,
      wms: activeWmsIds,
      outline: showTerraceOutline,
      pinFilter,
      tour: tourActive ? activeTourId : null,
      tourStep: tourActive ? tourStepIndex + 1 : null,
    }),
    [
      baseLayerId,
      historicLayerId,
      historicOpacity,
      comparisonMode,
      splitPercent,
      showAerialViews,
      tileMode,
      activeWmsIds,
      showTerraceOutline,
      pinFilter,
      tourActive,
      activeTourId,
      tourStepIndex,
    ]
  );

  const serializeMapParamsKey = useCallback((params?: MapUrlParams): string => {
    const base = params?.base ?? 'osm';
    const historic = params?.historic ?? 'nls-6inch';
    const opacity = params?.opacity ?? DEFAULT_HISTORIC_OPACITY;
    const mode = params?.comparisonMode ?? 'fade';
    const split = params?.splitPercent ?? DEFAULT_SPLIT_PERCENT;
    const aerial = params?.showAerialViews ?? false;
    const tiles = params?.tileMode ?? 'live';
    const wms = [...(params?.wms ?? [])].sort().join(',');
    const outline = params?.outline ?? true;
    const pinFilterVal = params?.pinFilter ?? 'All';
    const tour = params?.tour ?? '';
    const tourStep = tour ? (params?.tourStep ?? 1) : '';
    return `${base}|${historic}|${opacity}|${mode}|${split}|${aerial}|${tiles}|${wms}|${outline}|${pinFilterVal}|${tour}|${tourStep}`;
  }, []);

  // Sync map layer/tour state back to URL hash via App.tsx
  const mapParamsSyncMountedRef = useRef(false);
  const lastEmittedMapKeyRef = useRef<string>(serializeMapParamsKey(initialMapParams));
  const suppressOutboundSyncRef = useRef(false);

  // Reactively apply external initialMapParams updates (e.g. Global Search tour hits, browser Back/Forward)
  const inboundSyncMountedRef = useRef(false);
  useEffect(() => {
    if (!inboundSyncMountedRef.current) {
      inboundSyncMountedRef.current = true;
      return;
    }
    const incomingKey = serializeMapParamsKey(initialMapParams);
    if (incomingKey === lastEmittedMapKeyRef.current) {
      return;
    }
    suppressOutboundSyncRef.current = true;
    lastEmittedMapKeyRef.current = incomingKey;

    const incomingTourId = initialMapParams?.tour;
    const matchedTour = incomingTourId
      ? GUIDED_TOURS.find((t) => t.id === incomingTourId)
      : undefined;

    if (matchedTour) {
      const requestedStep = initialMapParams?.tourStep ?? 1;
      const clampedIndex = Math.max(0, Math.min(matchedTour.stops.length - 1, requestedStep - 1));
      setTourActive(true);
      setRailMode('tour');
      applyTourStop(clampedIndex, matchedTour.id);
      if (initialMapParams?.base !== undefined) setBaseLayerId(initialMapParams.base);
      if (initialMapParams?.historic !== undefined) setHistoricLayerId(initialMapParams.historic);
      if (initialMapParams?.opacity !== undefined) setHistoricOpacity(initialMapParams.opacity);
      if (initialMapParams?.comparisonMode !== undefined) {
        setComparisonMode(initialMapParams.comparisonMode);
      }
      if (initialMapParams?.splitPercent !== undefined) {
        setSplitPercent(initialMapParams.splitPercent);
      }
      if (initialMapParams?.showAerialViews !== undefined) {
        setShowAerialViews(initialMapParams.showAerialViews);
      }
      if (initialMapParams?.tileMode !== undefined) {
        setTileMode(initialMapParams.tileMode);
      }
      if (initialMapParams?.wms !== undefined) setActiveWmsIds([...initialMapParams.wms]);
      if (initialMapParams?.outline !== undefined) setShowTerraceOutline(initialMapParams.outline);
      if (initialMapParams?.pinFilter !== undefined) setPinFilter(initialMapParams.pinFilter);
    } else {
      setTourActive(false);
      setRailMode('landmark');
      setBaseLayerId(initialMapParams?.base ?? 'osm');
      setHistoricLayerId(initialMapParams?.historic ?? 'nls-6inch');
      setHistoricOpacity(initialMapParams?.opacity ?? DEFAULT_HISTORIC_OPACITY);
      setComparisonMode(initialMapParams?.comparisonMode ?? 'fade');
      setSplitPercent(initialMapParams?.splitPercent ?? DEFAULT_SPLIT_PERCENT);
      setShowAerialViews(initialMapParams?.showAerialViews ?? false);
      setTileMode(initialMapParams?.tileMode ?? 'live');
      setActiveWmsIds(initialMapParams?.wms ? [...initialMapParams.wms] : []);
      setShowTerraceOutline(initialMapParams?.outline ?? true);
      setPinFilter(initialMapParams?.pinFilter ?? 'All');
    }
  }, [initialMapParams, serializeMapParamsKey, applyTourStop]);

  useEffect(() => {
    if (!onMapStateChange || !isActive) return;
    const currentParams = buildCurrentMapUrlParams();
    const currentKey = serializeMapParamsKey(currentParams);
    if (!mapParamsSyncMountedRef.current) {
      mapParamsSyncMountedRef.current = true;
      lastEmittedMapKeyRef.current = currentKey;
      return;
    }
    if (suppressOutboundSyncRef.current) {
      suppressOutboundSyncRef.current = false;
      lastEmittedMapKeyRef.current = currentKey;
      return;
    }
    if (currentKey === lastEmittedMapKeyRef.current) {
      return;
    }
    lastEmittedMapKeyRef.current = currentKey;
    onMapStateChange(currentParams, true);
  }, [buildCurrentMapUrlParams, serializeMapParamsKey, onMapStateChange, isActive]);

  const handleCopyMapLink = useCallback(
    async (landmarkIdOverride?: string) => {
      if (typeof window === 'undefined') return;
      const hash = buildHashState({
        tab: 'map',
        cat: 'All',
        img: null,
        item: landmarkIdOverride ?? selectedLandmark.id,
        map: {
          ...buildCurrentMapUrlParams(),
          opacity: historicOpacityRef.current,
        },
      });
      const url = `${window.location.origin}${window.location.pathname}${hash}`;
      const ok = await copyTextToClipboard(url);
      if (ok) {
        if (landmarkIdOverride) {
          setCopiedInspectorLink(true);
          window.setTimeout(() => setCopiedInspectorLink(false), 1800);
        } else {
          setCopiedMapLink(true);
          window.setTimeout(() => setCopiedMapLink(false), 1800);
        }
      }
    },
    [selectedLandmark.id, buildCurrentMapUrlParams]
  );

  const handleToggleWms = useCallback((id: GeologyWmsOverlay['id']) => {
    setActiveWmsIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const handleSelectLandmark = useCallback(
    (landmark: MapLandmark, options?: { scrollAndFocus?: boolean }) => {
      setSelectedId(landmark.id);
      setRovingMarkerId(landmark.id);
      setRailMode('landmark');
      setLiveStatus(`Selected ${landmark.title} (${landmark.era}). Details updated.`);
      if (options?.scrollAndFocus) {
        setInspectorFocusRequest((n) => n + 1);
      }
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
    },
    []
  );

  // Scroll & focus landmark inspector heading after directory selection or search handoff
  useEffect(() => {
    if (inspectorFocusRequest === 0) return;
    if (isPrinting || !isActive || (tourActive && railMode === 'tour')) return;

    const focusInspector = () => {
      inspectorRef.current?.scrollIntoView?.({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'nearest',
      });
      inspectorHeadingRef.current?.focus({ preventScroll: true });
    };

    if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
      window.requestAnimationFrame(focusInspector);
    } else {
      focusInspector();
    }
  }, [inspectorFocusRequest, railMode, tourActive, isPrinting, isActive]);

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
    trailLayerRef.current = L.layerGroup().addTo(map);
    tourRouteLayerRef.current = L.layerGroup().addTo(map);
    measureLayerRef.current = L.layerGroup().addTo(map);
    aerialLayerRef.current = L.layerGroup().addTo(map);
    userLocationLayerRef.current = L.layerGroup().addTo(map);
    markersLayerRef.current = L.layerGroup().addTo(map);

    // Native dual metric/imperial Leaflet scale bar
    L.control?.scale?.({ metric: true, imperial: true, position: 'bottomleft' })?.addTo(map);

    // Track pointer/center coordinates for live OSGB36 National Grid readout & Measure tool clicks
    let pendingPointerCoords: { lat: number; lon: number } | null = null;
    let pointerRafId: number | null = null;
    const cancelPointerRaf = () => {
      if (pointerRafId !== null && typeof window !== 'undefined') {
        window.cancelAnimationFrame?.(pointerRafId);
        pointerRafId = null;
      }
      pendingPointerCoords = null;
    };
    const flushPointerCoords = () => {
      pointerRafId = null;
      if (pendingPointerCoords) {
        const { lat, lon } = pendingPointerCoords;
        pendingPointerCoords = null;
        osgbReadoutRef.current?.setCoords(lat, lon);
      }
    };
    const handleMouseMove = (e: L.LeafletMouseEvent) => {
      if (!e?.latlng) return;
      pendingPointerCoords = { lat: e.latlng.lat, lon: e.latlng.lng };
      if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
        if (pointerRafId === null) {
          pointerRafId = window.requestAnimationFrame(flushPointerCoords);
        }
      } else {
        flushPointerCoords();
      }
    };
    const handleMoveEnd = () => {
      const center = map.getCenter?.();
      if (center) {
        cancelPointerRaf();
        osgbReadoutRef.current?.setCoords(center.lat, center.lng);
      }
    };
    const handleMapClick = (e: L.LeafletMouseEvent) => {
      if (measureModeRef.current === 'off' || !e?.latlng) return;
      setMeasurePoints((prev) => [...prev, [e.latlng.lat, e.latlng.lng]]);
    };
    map.on?.('mousemove', handleMouseMove);
    map.on?.('moveend', handleMoveEnd);
    map.on?.('click', handleMapClick);

    return () => {
      cancelPointerRaf();
      map.off?.('mousemove', handleMouseMove);
      map.off?.('moveend', handleMoveEnd);
      map.off?.('click', handleMapClick);
      wmsLayersRef.current.clear();
      baseTileRef.current = null;
      historicTileRef.current = null;
      outlineLayerRef.current = null;
      trailLayerRef.current = null;
      tourRouteLayerRef.current = null;
      measureLayerRef.current = null;
      aerialLayerRef.current = null;
      userLocationLayerRef.current = null;
      markersLayerRef.current = null;
      markerByIdRef.current.clear();
      prevSelectedIdRef.current = null;
      map.remove();
      mapInstanceRef.current = null;
    };
  }, [isPrinting]);

  // Sync activeTrailId prop from Explore "Walk on Map"
  useEffect(() => {
    if (activeTrailId) {
      setSelectedTrailId(activeTrailId);
      setTourActive(false);
      setRailMode('landmark');
      const stops = getStoriesForAdventure(activeTrailId);
      if (stops.length > 0) {
        setSelectedId(stops[0].landmarkId);
      }
    }
  }, [activeTrailId]);

  const handleSelectTrailFilter = useCallback(
    (trailId: WalkingAdventureId | null) => {
      setSelectedTrailId(trailId);
      onSelectTrail?.(trailId);
      if (trailId) {
        setTourActive(false);
        setRailMode('landmark');
        const adventure = getAdventureById(trailId);
        const stops = getStoriesForAdventure(trailId);
        if (stops.length > 0 && !stops.some((s) => s.landmarkId === selectedIdRef.current)) {
          setSelectedId(stops[0].landmarkId);
          setRovingMarkerId(stops[0].landmarkId);
        }
        setLiveStatus(
          adventure
            ? `Showing ${stops.length} stops on ${adventure.title}.`
            : `Showing ${stops.length} trail stops.`
        );
      } else {
        setLiveStatus(`Showing all ${MAP_LANDMARKS.length} map stops.`);
      }
    },
    [onSelectTrail]
  );

  const handleLocateMe = useCallback(() => {
    if (
      typeof navigator === 'undefined' ||
      !navigator.geolocation ||
      typeof navigator.geolocation.getCurrentPosition !== 'function'
    ) {
      setLocationStatus(
        'Location isn’t available in this browser — you can still explore every Bucknall stop freely.'
      );
      return;
    }

    setIsLocating(true);
    setLocationStatus('Finding your location…');

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setIsLocating(false);
        const { latitude, longitude, accuracy } = position.coords;
        const map = mapInstanceRef.current;
        const group = userLocationLayerRef.current;
        const userGridRef = wgs84ToOsgb36GridRef(latitude, longitude, 8);
        if (group) {
          group.clearLayers();
          if (Number.isFinite(accuracy) && accuracy > 0 && typeof L.circle === 'function') {
            L.circle([latitude, longitude], {
              radius: Math.min(accuracy, 1500),
              color: '#1F5E5B',
              weight: 1.5,
              fillColor: '#1F5E5B',
              fillOpacity: 0.14,
            }).addTo(group);
          }
          L.marker([latitude, longitude], {
            icon: createUserLocationIcon(),
            title: 'You are here',
            alt: 'You are here',
            zIndexOffset: 700,
          })
            .bindTooltip(userGridRef ? `You are here (${userGridRef})` : 'You are here', {
              direction: 'top',
              offset: [0, -14],
            })
            .addTo(group);
        }
        if (map && typeof map.setView === 'function') {
          map.setView([latitude, longitude], Math.max(map.getZoom?.() ?? 16, 16), {
            animate: !prefersReducedMotion(),
          });
        }
        osgbReadoutRef.current?.setCoords(latitude, longitude);
        const accNote = Number.isFinite(accuracy) ? ` (±${Math.round(accuracy)} m)` : '';
        setLocationStatus(
          userGridRef
            ? `Showing your location on the map — OS Grid ${userGridRef}${accNote}.`
            : `Showing your location on the map${accNote}.`
        );
      },
      (error) => {
        setIsLocating(false);
        if (error && error.code === 1) {
          setLocationStatus(
            'Location access was declined — enable location in your browser settings if you’d like to see yourself on the map.'
          );
        } else {
          setLocationStatus(
            'Couldn’t determine your location right now — you can still browse all stops on the map.'
          );
        }
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 30000 }
    );
  }, []);

  // Auto-start Guided Era Tour when launched from Explore "Start Guided Walk"
  const autoStartHandledRef = useRef(false);
  useEffect(() => {
    if (!autoStartTour) {
      autoStartHandledRef.current = false;
      return;
    }
    if (isActive && !isPrinting && !autoStartHandledRef.current) {
      autoStartHandledRef.current = true;
      setTourActive(true);
      setRailMode('tour');
      applyTourStop(0);
    }
  }, [autoStartTour, isActive, isPrinting, applyTourStop]);

  // Recalculate Leaflet layout when returning to a retained map tab
  const wasActiveRef = useRef(isActive);
  useEffect(() => {
    const wasActive = wasActiveRef.current;
    wasActiveRef.current = isActive;
    if (!wasActive && isActive && !isPrinting) {
      const map = mapInstanceRef.current;
      if (map && typeof map.invalidateSize === 'function') {
        if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
          window.requestAnimationFrame(() => {
            mapInstanceRef.current?.invalidateSize?.();
          });
        } else {
          map.invalidateSize();
        }
      }
    }
  }, [isActive, isPrinting]);

  const isReferenceRecordFocused = Boolean(
    focusedItemId &&
      (focusedItemId.startsWith('bgs-borehole-') || focusedItemId.startsWith('statutory-heritage-'))
  );

  useRecordFocusHandoff({
    focusedItemId: isReferenceRecordFocused ? focusedItemId : null,
    focusRequestNonce,
    containerRef: referenceSectionRef,
    isVisible: isReferenceRecordFocused && isActive,
    disabled: isPrinting,
  });

  // Focus & center map when navigated from global search or URL #tab=map&item=<landmark_id>
  useEffect(() => {
    if (!focusedItemId || isPrinting || !isActive) return;
    const landmark = LANDMARK_BY_ID.get(focusedItemId);
    if (!landmark) return;

    setSelectedTrailId((prevTrail) => {
      if (!prevTrail) return prevTrail;
      const trailStops = getStoriesForAdventure(prevTrail);
      return trailStops.some((s) => s.landmarkId === landmark.id) ? prevTrail : null;
    });
    setPinFilter((prev) => {
      if (prev === 'All') return prev;
      if (landmark.category === prev) return prev;
      return 'All';
    });
    setSelectedId(landmark.id);
    setRovingMarkerId(landmark.id);
    setRailMode('landmark');
    setLiveStatus(`Selected ${landmark.title} (${landmark.era}). Details updated.`);
    if (focusRequestNonce > 0) {
      setInspectorFocusRequest((n) => n + 1);
    }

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
  }, [focusedItemId, focusRequestNonce, isPrinting, isActive]);

  const historicOpacityRef = useRef(historicOpacity);
  historicOpacityRef.current = historicOpacity;
  const comparisonModeRef = useRef(comparisonMode);
  comparisonModeRef.current = comparisonMode;
  const splitPercentRef = useRef(splitPercent);
  splitPercentRef.current = splitPercent;
  const isHistoricVisible = comparisonMode === 'split' || historicOpacity > 0;

  const handlePreviewOpacity = useCallback((next: number) => {
    historicOpacityRef.current = next;
    const layer = historicTileRef.current;
    if (layer && comparisonModeRef.current !== 'split') {
      setHistoricLayerOpacity(layer, next / 100);
    }
  }, []);

  const handleCommitOpacity = useCallback((next: number) => {
    historicOpacityRef.current = next;
    setHistoricOpacity(next);
  }, []);

  const applyHistoricSplitClip = useCallback((pctOverride?: number) => {
    applySplitClipToLayer(
      historicTileRef.current,
      mapInstanceRef.current,
      comparisonModeRef.current,
      pctOverride ?? splitPercentRef.current
    );
  }, []);

  // Shared Leaflet layer mounter used by both baseTileRef (right/base slot) and historicTileRef (left/overlay slot)
  const mountComparisonLayer = useCallback(
    (
      slot: 'base' | 'historic',
      layerId: MapComparisonLayerId,
      map: L.Map,
      layerRef: { current: HistoricOverlayInstance | null },
      visible = true
    ) => {
      if (layerRef.current) {
        layerRef.current.off?.('tileerror');
        layerRef.current.off?.('tileload');
        if (slot === 'historic') {
          clearHistoricLayerClip(layerRef.current);
        }
        map.removeLayer(layerRef.current);
        layerRef.current = null;
      }
      clearTileError(slot);

      if (!visible) {
        return;
      }

      const layerDef = ALL_MAP_LAYERS.find((l) => l.id === layerId) ?? ALL_MAP_LAYERS[0];
      const getEffectiveOpacity = () =>
        slot === 'base'
          ? 1
          : comparisonModeRef.current === 'split'
            ? 1
            : historicOpacityRef.current / 100;
      const effectiveOpacity = getEffectiveOpacity();

      const finalizeMounted = (mounted: HistoricOverlayInstance) => {
        mounted.addTo(map);
        if (slot === 'base') {
          sendLayerToBack(mounted);
        }
        layerRef.current = mounted;
        if (slot === 'historic') {
          applyHistoricSplitClip();
        }
      };

      // Local-only overlays (no live tile URL, e.g. bucknall-hospital-1902) or explicit Local Plates mode
      if (!layerDef.url || tileMode === 'local') {
        const localOverlay = createLocalPlateOverlay(layerId, effectiveOpacity);
        if (localOverlay) {
          finalizeMounted(localOverlay);
        }
        return;
      }

      const tileOptions: L.TileLayerOptions = {
        attribution: layerDef.attribution,
        maxZoom: layerDef.maxZoom,
        opacity: effectiveOpacity,
        tms: Boolean(layerDef.tms),
      };
      if (layerDef.maxNativeZoom !== undefined) {
        tileOptions.maxNativeZoom = layerDef.maxNativeZoom;
      }

      const layer = L.tileLayer(layerDef.url, tileOptions);
      let fallbackMounted = false;
      layer.on('tileload', () => clearTileError(slot));
      layer.on('tileerror', () => {
        const stillVisible =
          slot === 'base' ||
          comparisonModeRef.current === 'split' ||
          historicOpacityRef.current > 0;
        if (layerRef.current === layer && stillVisible) {
          recordTileError(slot, layerDef.label);
          if (!fallbackMounted) {
            const fallback = createLocalPlateOverlay(layerId, getEffectiveOpacity());
            if (fallback) {
              fallbackMounted = true;
              map.removeLayer(layer);
              finalizeMounted(fallback);
            }
          }
        }
      });
      finalizeMounted(layer);
    },
    [tileMode, recordTileError, clearTileError, applyHistoricSplitClip]
  );

  // Sync base (right/underlay) layer — supports any modern or historic layer
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;
    mountComparisonLayer('base', baseLayerId, map, baseTileRef, true);
  }, [baseLayerId, mountComparisonLayer]);

  // Sync historic/comparison (left/overlay) layer — supports any historic or modern layer
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;
    mountComparisonLayer('historic', historicLayerId, map, historicTileRef, isHistoricVisible);
  }, [historicLayerId, isHistoricVisible, mountComparisonLayer]);

  // Update historic overlay opacity & split curtain clip without recreating tiles
  useEffect(() => {
    const layer = historicTileRef.current;
    if (!layer) return;
    setHistoricLayerOpacity(layer, comparisonMode === 'split' ? 1 : historicOpacity / 100);
    applyHistoricSplitClip(splitPercent);
  }, [comparisonMode, historicOpacity, splitPercent, applyHistoricSplitClip]);

  // Keep split curtain clip synced while panning/zooming/resizing the Leaflet map
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || comparisonMode !== 'split' || typeof map.on !== 'function') return;
    const handleMapMove = () => applyHistoricSplitClip();
    map.on('move', handleMapMove);
    map.on('moveend', handleMapMove);
    map.on('zoom', handleMapMove);
    map.on('zoomend', handleMapMove);
    map.on('resize', handleMapMove);
    return () => {
      map.off?.('move', handleMapMove);
      map.off?.('moveend', handleMapMove);
      map.off?.('zoom', handleMapMove);
      map.off?.('zoomend', handleMapMove);
      map.off?.('resize', handleMapMove);
    };
  }, [comparisonMode, applyHistoricSplitClip]);

  // Sync Walking Adventure dashed polyline & fit map bounds
  useEffect(() => {
    const group = trailLayerRef.current;
    const map = mapInstanceRef.current;
    if (!group) return;
    group.clearLayers();
    if (!activeAdventure || activeTrailStories.length === 0) return;

    const coords: [number, number][] = activeTrailStories.map((story) => [
      story.landmark.lat,
      story.landmark.lon,
    ]);

    if (coords.length >= 2) {
      L.polyline(coords, {
        color: activeAdventure.accentColor,
        weight: 4,
        opacity: 0.9,
        dashArray: '8 8',
      })
        .bindTooltip(`${activeAdventure.title} (${activeTrailStories.length} stops)`, {
          sticky: true,
        })
        .addTo(group);
    }

    if (map && coords.length > 0 && typeof map.fitBounds === 'function') {
      map.fitBounds(coords, {
        padding: [44, 44],
        maxZoom: 16,
        animate: !prefersReducedMotion(),
      });
    }
  }, [activeAdventure, activeTrailStories]);

  // Sync Guided Tour route polyline (separate layer from Walking Adventure Trail routes)
  useEffect(() => {
    const group = tourRouteLayerRef.current;
    if (!group) return;
    group.clearLayers();
    if (!tourActive) return;

    const coords: [number, number][] = activeTourStops
      .map((stop) => LANDMARK_BY_ID.get(stop.landmarkId))
      .filter((lm): lm is MapLandmark => Boolean(lm))
      .map((lm) => [lm.lat, lm.lon]);

    if (coords.length >= 2) {
      L.polyline(coords, {
        color: activeTour.routeColor,
        weight: 3.5,
        opacity: 0.85,
        dashArray: activeTour.routeDashed ? '8 6' : undefined,
      })
        .bindTooltip(`${activeTour.title} (${activeTourStops.length} stops)`, { sticky: true })
        .addTo(group);
    }
  }, [tourActive, activeTour, activeTourStops]);

  // Sync interactive Measure Tool geometry (Distance polyline or Area polygon)
  useEffect(() => {
    const group = measureLayerRef.current;
    if (!group) return;
    group.clearLayers();
    if (measureMode === 'off' || measurePoints.length === 0) return;

    for (const [lat, lon] of measurePoints) {
      if (typeof L.circleMarker === 'function') {
        L.circleMarker([lat, lon], {
          radius: 5,
          color: '#FFFFFF',
          weight: 2,
          fillColor: '#9E3B2E',
          fillOpacity: 1,
        }).addTo(group);
      }
    }

    if (measureMode === 'area' && measurePoints.length >= 3 && typeof L.polygon === 'function') {
      L.polygon(measurePoints, {
        color: '#9E3B2E',
        weight: 2.5,
        fillColor: '#9E3B2E',
        fillOpacity: 0.18,
      }).addTo(group);
    } else if (measurePoints.length >= 2) {
      L.polyline(measurePoints, {
        color: '#9E3B2E',
        weight: 3,
        dashArray: '6 4',
      }).addTo(group);
    }
  }, [measureMode, measurePoints]);

  // Sync BGS Geology & Colliery WMS overlays
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    const activeSet = new Set<string>(activeWmsIds);
    for (const [id, existing] of wmsLayersRef.current.entries()) {
      if (!activeSet.has(id)) {
        map.removeLayer(existing);
        wmsLayersRef.current.delete(id);
        clearTileError(`wms-${id}`);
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
        wms.on('tileload', () => clearTileError(`wms-${overlay.id}`));
        wms.on('tileerror', () => recordTileError(`wms-${overlay.id}`, overlay.label));
        wms.addTo(map);
        wmsLayersRef.current.set(overlay.id, wms);
      }
    }
  }, [activeWmsIds, recordTileError, clearTileError]);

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

  // Reconcile landmark & photo markers incrementally (preserving DOM nodes & focus)
  useEffect(() => {
    if (isPrinting) return;
    const group = markersLayerRef.current;
    if (!group) return;

    const activeSelectedId = selectedIdRef.current;
    const filteredIds = new Set(filteredLandmarks.map((lm) => lm.id));
    const effectiveRovingId = filteredIds.has(rovingMarkerIdRef.current)
      ? rovingMarkerIdRef.current
      : filteredIds.has(activeSelectedId)
        ? activeSelectedId
        : (filteredLandmarks[0]?.id ?? null);

    if (effectiveRovingId && effectiveRovingId !== rovingMarkerIdRef.current) {
      setRovingMarkerId(effectiveRovingId);
    }

    const hasRemoveLayer = typeof group.removeLayer === 'function';
    if (!hasRemoveLayer) {
      group.clearLayers();
      markerByIdRef.current.clear();
    } else {
      for (const [id, entry] of markerByIdRef.current.entries()) {
        if (!filteredIds.has(id)) {
          group.removeLayer(entry.marker);
          markerByIdRef.current.delete(id);
        }
      }
    }

    for (const landmark of filteredLandmarks) {
      const isSelected = landmark.id === activeSelectedId;
      const isRovingTarget = landmark.id === effectiveRovingId;
      const trailInfo = selectedTrailId ? trailStoryByLandmarkId.get(landmark.id) : undefined;
      const trailAccentColor = activeAdventure?.accentColor;
      const spotted = trailInfo ? spottedIdsRef.current.has(trailInfo.story.id) : false;
      const icon =
        trailInfo && trailAccentColor
          ? createNumberedStopIcon(trailInfo.stopNumber, trailAccentColor, isSelected, spotted)
          : createPinIcon(landmark, isSelected);

      const walk =
        LANDMARK_WALK_BY_ID.get(landmark.id) ??
        getWalkingDistanceFromHome(landmark.lat, landmark.lon);
      const tooltipLabel = trailInfo
        ? `Stop ${trailInfo.stopNumber}: ${landmark.shortTitle} · ${walk.shortLabel}`
        : `${landmark.shortTitle} (${landmark.era}) · ${walk.shortLabel}`;

      const existing = markerByIdRef.current.get(landmark.id);
      if (existing) {
        const iconChanged =
          existing.trailStopNumber !== trailInfo?.stopNumber ||
          existing.trailAccentColor !== trailAccentColor ||
          existing.spotted !== spotted ||
          existing.isSelected !== isSelected;
        if (iconChanged) {
          existing.marker.setIcon(icon);
          existing.marker.setZIndexOffset(isSelected ? 500 : landmark.isTarget ? 300 : 100);
          existing.marker.setTooltipContent?.(tooltipLabel);
          existing.trailStopNumber = trailInfo?.stopNumber;
          existing.trailAccentColor = trailAccentColor;
          existing.storyId = trailInfo?.story.id;
          existing.spotted = spotted;
          existing.isSelected = isSelected;
        }
        syncMarkerA11y(existing.marker, landmark, {
          isSelected,
          isRovingTarget,
          trailStopNumber: trailInfo?.stopNumber,
        });
        continue;
      }

      const marker = L.marker([landmark.lat, landmark.lon], {
        icon,
        title: trailInfo ? `Stop ${trailInfo.stopNumber}: ${landmark.title}` : landmark.title,
        alt: landmark.title,
        keyboard: false,
        zIndexOffset: isSelected ? 500 : landmark.isTarget ? 300 : 100,
      });

      marker.bindTooltip(tooltipLabel, {
        direction: 'top',
        offset: [0, -24],
      });

      marker.on('click', () => {
        if (measureModeRef.current !== 'off') return;
        setSelectedId(landmark.id);
        setRovingMarkerId(landmark.id);
        setRailMode('landmark');
        setLiveStatus(`Selected ${landmark.title} (${landmark.era}). Details updated.`);
      });

      marker.on('focus', () => {
        setRovingMarkerId(landmark.id);
        marker.openTooltip?.();
      });

      marker.on('keydown', (leafletEvent: L.LeafletKeyboardEvent) => {
        const orig = (leafletEvent as { originalEvent?: globalThis.KeyboardEvent })?.originalEvent;
        if (!orig) return;
        const key = orig.key;

        if (key === 'Enter' || key === ' ' || key === 'Spacebar') {
          orig.preventDefault();
          orig.stopPropagation();
          setSelectedId(landmark.id);
          setRovingMarkerId(landmark.id);
          setRailMode('landmark');
          setLiveStatus(`Selected ${landmark.title} (${landmark.era}). Details updated.`);
          return;
        }

        const list = filteredLandmarksRef.current;
        if (list.length === 0) return;
        const currentIndex = list.findIndex((item) => item.id === landmark.id);
        if (currentIndex === -1) return;

        let nextIndex: number | null = null;
        if (key === 'ArrowRight' || key === 'ArrowDown') {
          nextIndex = (currentIndex + 1) % list.length;
        } else if (key === 'ArrowLeft' || key === 'ArrowUp') {
          nextIndex = (currentIndex - 1 + list.length) % list.length;
        } else if (key === 'Home') {
          nextIndex = 0;
        } else if (key === 'End') {
          nextIndex = list.length - 1;
        }

        if (nextIndex === null) return;
        orig.preventDefault();
        orig.stopPropagation();

        const nextLandmark = list[nextIndex];
        const nextEntry = markerByIdRef.current.get(nextLandmark.id);
        setRovingMarkerId(nextLandmark.id);

        const currentEl = marker.getElement?.();
        if (currentEl) currentEl.setAttribute('tabindex', '-1');
        const nextEl = nextEntry?.marker.getElement?.();
        if (nextEl) {
          nextEl.setAttribute('tabindex', '0');
          nextEl.focus();
        }
        nextEntry?.marker.openTooltip?.();

        const map = mapInstanceRef.current;
        if (map && typeof map.panTo === 'function') {
          const bounds = map.getBounds?.();
          if (!bounds?.contains([nextLandmark.lat, nextLandmark.lon])) {
            map.panTo([nextLandmark.lat, nextLandmark.lon], {
              animate: !prefersReducedMotion(),
            });
          }
        }
      });

      marker.addTo(group);
      syncMarkerA11y(marker, landmark, {
        isSelected,
        isRovingTarget,
        trailStopNumber: trailInfo?.stopNumber,
      });

      markerByIdRef.current.set(landmark.id, {
        marker,
        landmark,
        trailStopNumber: trailInfo?.stopNumber,
        trailAccentColor,
        storyId: trailInfo?.story.id,
        spotted,
        isSelected,
      });
    }

    prevSelectedIdRef.current = markerByIdRef.current.has(activeSelectedId)
      ? activeSelectedId
      : null;
  }, [filteredLandmarks, isPrinting, selectedTrailId, trailStoryByLandmarkId, activeAdventure]);

  // Update only previously-selected and newly-selected markers in place on selection change
  useEffect(() => {
    if (isPrinting) return;
    const prevId = prevSelectedIdRef.current;
    const nextId = selectedLandmark.id;
    if (prevId === nextId) return;

    if (prevId) {
      const prevEntry = markerByIdRef.current.get(prevId);
      if (prevEntry) {
        const prevSpotted = prevEntry.storyId
          ? spottedIdsRef.current.has(prevEntry.storyId)
          : false;
        prevEntry.marker.setIcon(
          prevEntry.trailStopNumber && prevEntry.trailAccentColor
            ? createNumberedStopIcon(
                prevEntry.trailStopNumber,
                prevEntry.trailAccentColor,
                false,
                prevSpotted
              )
            : createPinIcon(prevEntry.landmark, false)
        );
        prevEntry.marker.setZIndexOffset(prevEntry.landmark.isTarget ? 300 : 100);
        prevEntry.isSelected = false;
        prevEntry.spotted = prevSpotted;
        syncMarkerA11y(prevEntry.marker, prevEntry.landmark, {
          isSelected: false,
          isRovingTarget: prevId === rovingMarkerIdRef.current,
          trailStopNumber: prevEntry.trailStopNumber,
        });
      }
    }

    const nextEntry = markerByIdRef.current.get(nextId);
    if (nextEntry) {
      const nextSpotted = nextEntry.storyId ? spottedIdsRef.current.has(nextEntry.storyId) : false;
      nextEntry.marker.setIcon(
        nextEntry.trailStopNumber && nextEntry.trailAccentColor
          ? createNumberedStopIcon(
              nextEntry.trailStopNumber,
              nextEntry.trailAccentColor,
              true,
              nextSpotted
            )
          : createPinIcon(nextEntry.landmark, true)
      );
      nextEntry.marker.setZIndexOffset(500);
      nextEntry.isSelected = true;
      nextEntry.spotted = nextSpotted;
      syncMarkerA11y(nextEntry.marker, nextEntry.landmark, {
        isSelected: true,
        isRovingTarget: nextId === rovingMarkerIdRef.current,
        trailStopNumber: nextEntry.trailStopNumber,
      });
      prevSelectedIdRef.current = nextId;
    } else {
      prevSelectedIdRef.current = null;
    }
  }, [selectedLandmark.id, isPrinting]);

  // Targeted Stamp Book update: refresh only trail stop icons whose spotted state actually changed
  useEffect(() => {
    if (isPrinting || !selectedTrailId) return;
    for (const entry of markerByIdRef.current.values()) {
      if (!entry.storyId || !entry.trailStopNumber || !entry.trailAccentColor) continue;
      const nowSpotted = spottedIds.has(entry.storyId);
      if (entry.spotted === nowSpotted) continue;
      entry.marker.setIcon(
        createNumberedStopIcon(
          entry.trailStopNumber,
          entry.trailAccentColor,
          entry.isSelected,
          nowSpotted
        )
      );
      entry.spotted = nowSpotted;
    }
  }, [spottedIds, selectedTrailId, isPrinting]);

  // Keep roving tabindex synchronized across mounted markers
  useEffect(() => {
    if (isPrinting) return;
    for (const [id, entry] of markerByIdRef.current.entries()) {
      syncMarkerA11y(entry.marker, entry.landmark, {
        isSelected: entry.isSelected,
        isRovingTarget: id === rovingMarkerId,
        trailStopNumber: entry.trailStopNumber,
      });
    }
  }, [rovingMarkerId, isPrinting]);

  const activeTrailStopIndex = useMemo(() => {
    if (!selectedTrailId) return -1;
    return activeTrailStories.findIndex((story) => story.landmarkId === selectedLandmark.id);
  }, [selectedTrailId, activeTrailStories, selectedLandmark.id]);

  const prevTrailStop =
    activeTrailStopIndex > 0 ? activeTrailStories[activeTrailStopIndex - 1] : null;

  const nextTrailStop =
    activeTrailStopIndex >= 0 && activeTrailStopIndex < activeTrailStories.length - 1
      ? activeTrailStories[activeTrailStopIndex + 1]
      : null;

  const handlePreviousTrailStop = useCallback(() => {
    if (!prevTrailStop) return;
    handleSelectLandmark(prevTrailStop.landmark);
  }, [prevTrailStop, handleSelectLandmark]);

  const handleAdvanceTrailStop = useCallback(() => {
    if (!nextTrailStop) return;
    handleSelectLandmark(nextTrailStop.landmark);
  }, [nextTrailStop, handleSelectLandmark]);

  const openPlateByFilename = useCallback(
    (filename: string) => {
      const found = GALLERY_BY_FILE.get(filename);
      if (found) {
        onSelectImage(found, GALLERY_ITEMS);
      }
    },
    [onSelectImage]
  );

  // Sync 1931–1937 Britain from Above oblique aerial camera viewpoints (44x44px touch targets + roving keyboard nav)
  useEffect(() => {
    const group = aerialLayerRef.current;
    if (!group || isPrinting) return;
    group.clearLayers();
    if (!showAerialViews) return;

    const aerialMarkers: Array<{ marker: L.Marker; view: HistoricAerialView }> = [];

    for (let idx = 0; idx < HISTORIC_AERIAL_VIEWS.length; idx++) {
      const view = HISTORIC_AERIAL_VIEWS[idx];
      const marker = L.marker([view.lat, view.lon], {
        icon: createAerialCameraIcon(view),
        title: `${view.archiveRef} (${view.year}) — ${view.title}`,
        alt: `${view.archiveRef} (${view.year}) aerial viewpoint`,
        zIndexOffset: 420,
      });
      marker.bindTooltip(
        `<strong>${view.archiveRef} (${view.year})</strong><br/>${view.title}<br/><em>${view.viewDirection}</em>`,
        { direction: 'top', offset: [0, -18] }
      );
      marker.on('click', () => {
        openPlateByFilename(view.imageFile);
        setLiveStatus(`Opened ${view.archiveRef} (${view.year}) aerial view plate.`);
      });
      marker.on('focus', () => {
        for (let j = 0; j < aerialMarkers.length; j++) {
          const el = aerialMarkers[j].marker.getElement?.();
          if (el) el.setAttribute('tabindex', j === idx ? '0' : '-1');
        }
        marker.openTooltip?.();
      });
      marker.on('keydown', (leafletEvent: L.LeafletKeyboardEvent) => {
        const orig = (leafletEvent as { originalEvent?: globalThis.KeyboardEvent })?.originalEvent;
        if (!orig) return;
        const key = orig.key;

        if (key === 'Enter' || key === ' ' || key === 'Spacebar') {
          orig.preventDefault();
          orig.stopPropagation();
          openPlateByFilename(view.imageFile);
          setLiveStatus(`Opened ${view.archiveRef} (${view.year}) aerial view plate.`);
          return;
        }

        let nextIndex: number | null = null;
        if (key === 'ArrowRight' || key === 'ArrowDown') {
          nextIndex = (idx + 1) % aerialMarkers.length;
        } else if (key === 'ArrowLeft' || key === 'ArrowUp') {
          nextIndex = (idx - 1 + aerialMarkers.length) % aerialMarkers.length;
        } else if (key === 'Home') {
          nextIndex = 0;
        } else if (key === 'End') {
          nextIndex = aerialMarkers.length - 1;
        }

        if (nextIndex === null) return;
        orig.preventDefault();
        orig.stopPropagation();

        const currentEl = marker.getElement?.();
        if (currentEl) currentEl.setAttribute('tabindex', '-1');
        const nextEntry = aerialMarkers[nextIndex];
        const nextEl = nextEntry?.marker.getElement?.();
        if (nextEl) {
          nextEl.setAttribute('tabindex', '0');
          nextEl.focus();
        }
        nextEntry?.marker.openTooltip?.();

        const map = mapInstanceRef.current;
        if (map && nextEntry && typeof map.panTo === 'function') {
          const bounds = map.getBounds?.();
          if (!bounds?.contains([nextEntry.view.lat, nextEntry.view.lon])) {
            map.panTo([nextEntry.view.lat, nextEntry.view.lon], {
              animate: !prefersReducedMotion(),
            });
          }
        }
      });

      marker.addTo(group);
      syncAerialMarkerA11y(marker, view, idx === 0);
      aerialMarkers.push({ marker, view });
    }
  }, [showAerialViews, isPrinting, openPlateByFilename]);

  const activeBaseLayer = useMemo(
    () =>
      ALL_MAP_LAYERS.find((l) => l.id === baseLayerId) ?? ALL_MAP_LAYERS[ALL_MAP_LAYERS.length - 2],
    [baseLayerId]
  );
  const activeHistoricOverlay = useMemo(
    () => ALL_MAP_LAYERS.find((l) => l.id === historicLayerId) ?? ALL_MAP_LAYERS[0],
    [historicLayerId]
  );
  const activeHistoricBadgeLabel =
    historicLayerId === 'nls-6inch' && tileMode === 'local'
      ? 'OS 6-inch (4 Sheets)'
      : activeHistoricOverlay.shortLabel;
  const activeBaseBadgeLabel =
    baseLayerId === 'nls-6inch' && tileMode === 'local'
      ? 'OS 6-inch (4 Sheets)'
      : activeBaseLayer.shortLabel;

  const handleSwapComparisonLayers = useCallback(() => {
    setHistoricLayerId(baseLayerId);
    setBaseLayerId(historicLayerId);
    setLiveStatus(
      `Swapped comparison layers: ${activeBaseBadgeLabel} and ${activeHistoricBadgeLabel}.`
    );
  }, [baseLayerId, historicLayerId, activeBaseBadgeLabel, activeHistoricBadgeLabel]);
  const activeLayerFilterCount =
    (selectedTrailId ? 1 : 0) +
    activeWmsIds.length +
    (showAerialViews ? 1 : 0) +
    (pinFilter !== 'All' ? 1 : 0) +
    (tileMode === 'local' ? 1 : 0) +
    (measureMode !== 'off' ? 1 : 0);

  // Print Dossier friendly fallback (static summary table)
  if (isPrinting) {
    return <HistoricMapPrintSummary />;
  }

  return (
    <div className="space-y-3 relative">
      {/* Persistent polite live region for map pin, filter & directory announcements */}
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {liveStatus}
      </div>

      {/* Compact Time Travel Map Header + Direct Dual-Layer Comparison Bar + Anchored Popovers */}
      <section
        aria-label="Time Travel Map Controls"
        className="bg-white rounded-xl border border-[#DFD8CC] px-3 sm:px-4 py-2 shadow-xs relative z-30 space-y-2"
      >
        <div className="flex flex-wrap lg:flex-nowrap items-center justify-between gap-2 lg:gap-3">
          {/* Left: Short Title, Split/Fade Toggle, Inline Opacity Slider or Split Caption */}
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 sm:gap-3 min-w-0 flex-1">
            <h2 className="text-base sm:text-lg font-semibold text-[#1E1C1A] leading-tight whitespace-nowrap">
              Time Travel Map<span className="sr-only"> — Bucknall &amp; Hanley</span>
            </h2>

            {/* Segmented Toggle: Split Curtain | Fade Slider */}
            {/* biome-ignore lint/a11y/useSemanticElements: segmented toggle uses ARIA group instead of fieldset */}
            <div
              role="group"
              aria-label="Time-travel comparison mode"
              className="inline-flex p-0.5 rounded-full bg-[#EFEAE0] border border-control-border shrink-0"
            >
              <button
                type="button"
                aria-label="Split Curtain"
                aria-pressed={comparisonMode === 'split'}
                onClick={() => setComparisonMode('split')}
                className={`px-2.5 py-1 min-h-[32px] rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  comparisonMode === 'split'
                    ? 'bg-[#9E3B2E] text-white shadow-xs'
                    : 'text-[#1E1C1A] hover:bg-white/70'
                }`}
              >
                Split
              </button>
              <button
                type="button"
                aria-label="Fade Slider"
                aria-pressed={comparisonMode === 'fade'}
                onClick={() => setComparisonMode('fade')}
                className={`px-2.5 py-1 min-h-[32px] rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  comparisonMode === 'fade'
                    ? 'bg-[#9E3B2E] text-white shadow-xs'
                    : 'text-[#1E1C1A] hover:bg-white/70'
                }`}
              >
                Fade
              </button>
            </div>

            {comparisonMode === 'fade' ? (
              <TimeTravelFadeSlider
                committedOpacity={historicOpacity}
                activeBaseBadgeLabel={activeBaseBadgeLabel}
                activeHistoricOverlayLabel={activeHistoricOverlay.label}
                activeHistoricOverlayShortLabel={activeHistoricOverlay.shortLabel}
                activeHistoricOverlayEra={activeHistoricOverlay.era}
                onPreviewOpacity={handlePreviewOpacity}
                onCommitOpacity={handleCommitOpacity}
              />
            ) : (
              <span className="text-xs font-medium text-[#1E1C1A] truncate">
                <strong className="text-[#9E3B2E]">
                  {activeHistoricBadgeLabel} ({splitPercent}%)
                </strong>{' '}
                vs{' '}
                <strong>
                  {activeBaseBadgeLabel} ({100 - splitPercent}%)
                </strong>
              </span>
            )}
          </div>

          {/* Right: Guided Era Tour, Layers & Filters Popover Trigger, Center on 962, More Menu */}
          <div className="flex flex-wrap items-center gap-1.5 w-full lg:w-auto lg:flex-nowrap lg:shrink-0">
            <button
              ref={tourToggleBtnRef}
              type="button"
              aria-pressed={tourActive}
              onClick={handleToggleTour}
              className={`inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B3A4A] ${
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
              ref={layersBtnRef}
              type="button"
              aria-expanded={layersPopoverOpen}
              aria-controls="historic-map-layers-popover"
              onClick={() => {
                setMoreMenuOpen(false);
                setLayersPopoverOpen((prev) => !prev);
              }}
              className={`inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold whitespace-nowrap border transition-colors cursor-pointer ${
                layersPopoverOpen
                  ? 'bg-[#9E3B2E]/10 text-[#9E3B2E] border-[#9E3B2E]'
                  : 'bg-[#F7F4EE] text-[#1E1C1A] border-control-border hover:bg-[#EFEAE0]'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Layers &amp; Filters</span>
              {activeLayerFilterCount > 0 && (
                <span
                  data-testid="layers-active-count"
                  className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-[#9E3B2E] text-white text-[10px] font-mono-ref"
                >
                  {activeLayerFilterCount}
                </span>
              )}
            </button>

            <button
              type="button"
              aria-label="Center on 962"
              onClick={handleRecenter}
              className="inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-1.5 min-h-[36px] rounded-lg bg-[#F7F4EE] text-[#2B3A4A] border border-control-border hover:bg-[#EFEAE0] text-xs font-semibold whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Center on 962</span>
              <span className="sm:hidden">962</span>
            </button>

            {/* Compact More Menu (Copy Link, NLS Side-by-Side) */}
            <div className="relative">
              <button
                ref={moreBtnRef}
                type="button"
                aria-expanded={moreMenuOpen}
                aria-haspopup="menu"
                aria-controls="historic-map-more-menu"
                onClick={() => {
                  setLayersPopoverOpen(false);
                  setMoreMenuOpen((prev) => !prev);
                }}
                className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 min-h-[36px] rounded-lg bg-[#F7F4EE] text-[#2B3A4A] border border-control-border hover:bg-[#EFEAE0] text-xs font-semibold whitespace-nowrap cursor-pointer"
              >
                <span>More</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${moreMenuOpen ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </button>

              {moreMenuOpen && (
                <div
                  ref={moreMenuRef}
                  id="historic-map-more-menu"
                  role="menu"
                  aria-label="More map actions"
                  onKeyDown={handleMoreMenuKeyDown}
                  className="popover-reveal absolute left-0 sm:left-auto sm:right-0 top-full mt-1.5 w-48 max-w-[calc(100vw-2rem)] rounded-xl bg-white border border-[#DFD8CC] shadow-lg p-1.5 space-y-1 z-50"
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      void handleCopyMapLink();
                    }}
                    className={`w-full flex items-center gap-2 px-2.5 py-2 min-h-[36px] rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                      copiedMapLink
                        ? 'bg-[#2B593F] text-white'
                        : 'text-[#1E1C1A] hover:bg-[#F7F4EE]'
                    }`}
                  >
                    {copiedMapLink ? (
                      <>
                        <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>Copied Link</span>
                        <span className="sr-only"> to current map view</span>
                      </>
                    ) : (
                      <>
                        <Link2 className="w-3.5 h-3.5 shrink-0 text-[#57524C]" aria-hidden="true" />
                        <span>Copy Link</span>
                        <span className="sr-only"> to current map view</span>
                      </>
                    )}
                  </button>
                  <a
                    role="menuitem"
                    href={buildNlsSideBySideUrl(CORRIDOR_CENTER.lat, CORRIDOR_CENTER.lon)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setMoreMenuOpen(false)}
                    className="w-full flex items-center justify-between gap-2 px-2.5 py-2 min-h-[36px] rounded-lg text-xs font-semibold text-[#1F4E5F] hover:bg-[#F7F4EE]"
                  >
                    <span>NLS Side-by-Side</span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span className="sr-only"> (opens in new tab)</span>
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Direct Dual-Layer Comparison Bar (Historic-to-Historic & Historic-to-Modern) */}
        <div
          ref={comparisonBarRef}
          data-testid="map-dual-layer-bar"
          className="flex flex-wrap sm:flex-nowrap items-center gap-1.5 sm:gap-2 pt-1.5 border-t border-[#EFEAE0]"
        >
          <div className="flex items-center gap-1.5 min-w-0 flex-1">
            <label
              htmlFor="historic-os-select"
              className="text-[11px] font-semibold text-[#9E3B2E] whitespace-nowrap shrink-0"
            >
              <span aria-hidden="true">{comparisonMode === 'split' ? 'Left:' : 'Overlay:'}</span>
              <span className="sr-only">
                {comparisonMode === 'split'
                  ? 'Left comparison layer (Historic OS Map Overlay)'
                  : 'Top overlay layer (Historic OS Map Overlay)'}
              </span>
            </label>
            <select
              id="historic-os-select"
              value={historicLayerId}
              onChange={(e) => setHistoricLayerId(e.target.value as MapComparisonLayerId)}
              className="w-full min-w-0 px-2 py-1 min-h-[36px] rounded-lg text-xs font-semibold bg-[#F7F4EE] text-[#1E1C1A] border border-control-border focus:border-[#2B3A4A] cursor-pointer truncate"
            >
              <optgroup label="Historic Maps">
                {HISTORIC_OVERLAYS.map((layer) => (
                  <option key={layer.id} value={layer.id}>
                    {layer.label}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Modern Maps">
                {BASE_LAYERS.map((layer) => (
                  <option key={layer.id} value={layer.id}>
                    {layer.label}
                  </option>
                ))}
              </optgroup>
            </select>
          </div>

          <button
            type="button"
            onClick={handleSwapComparisonLayers}
            aria-label="Swap comparison map layers"
            title="Swap left/overlay and right/base map layers"
            className="inline-flex items-center justify-center gap-1 px-2.5 py-1 min-h-[36px] min-w-[36px] rounded-lg bg-[#FAF8F4] text-[#2B3A4A] border border-control-border hover:bg-[#EFEAE0] text-xs font-semibold whitespace-nowrap cursor-pointer shrink-0"
          >
            <ArrowLeftRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden md:inline">Swap</span>
          </button>

          <div className="flex items-center gap-1.5 min-w-0 flex-1">
            <label
              htmlFor="historic-base-select"
              className="text-[11px] font-semibold text-[#2B3A4A] whitespace-nowrap shrink-0"
            >
              <span aria-hidden="true">{comparisonMode === 'split' ? 'Right:' : 'Base:'}</span>
              <span className="sr-only">
                {comparisonMode === 'split' ? 'Right comparison layer' : 'Base map layer'}
              </span>
            </label>
            <select
              id="historic-base-select"
              value={baseLayerId}
              onChange={(e) => setBaseLayerId(e.target.value as MapComparisonLayerId)}
              className="w-full min-w-0 px-2 py-1 min-h-[36px] rounded-lg text-xs font-semibold bg-[#F7F4EE] text-[#1E1C1A] border border-control-border focus:border-[#2B3A4A] cursor-pointer truncate"
            >
              <optgroup label="Historic Maps">
                {HISTORIC_OVERLAYS.map((layer) => (
                  <option key={layer.id} value={layer.id}>
                    {layer.label}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Modern Maps">
                {BASE_LAYERS.map((layer) => (
                  <option key={layer.id} value={layer.id}>
                    {layer.label}
                  </option>
                ))}
              </optgroup>
            </select>
          </div>
        </div>

        {/* Anchored Floating Layers & Filters Popover (anchored directly below header at any wrapped height) */}
        {layersPopoverOpen && (
          <aside
            ref={layersPopoverRef}
            id="historic-map-layers-popover"
            aria-label="Layers and Filters"
            className="popover-reveal absolute right-0 sm:right-2 lg:right-36 top-full mt-2 z-40 w-[380px] max-w-[calc(100vw-2rem)] max-h-[76vh] overflow-y-auto bg-white border border-[#DFD8CC] rounded-xl shadow-xl p-4 space-y-3.5"
          >
            <div className="flex items-center justify-between border-b border-[#EFEAE0] pb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#2B3A4A]">
                Layers &amp; Filters
              </span>
              <button
                type="button"
                onClick={() => {
                  setLayersPopoverOpen(false);
                  layersBtnRef.current?.focus();
                }}
                className="inline-flex items-center gap-1 px-2 py-1 min-h-[32px] rounded-lg text-xs font-semibold text-[#57524C] hover:text-[#1E1C1A] hover:bg-[#F7F4EE] cursor-pointer"
              >
                <span>Close</span>
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            {/* Section 1: Modern Base Quick Presets & Tile Source */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-[#57524C]">Modern Base Layer</span>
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
                        className={`px-2.5 py-1 min-h-[32px] rounded-lg text-xs font-semibold border whitespace-nowrap transition-colors cursor-pointer ${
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

              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-[#57524C]">Map Tile Source</span>
                {/* biome-ignore lint/a11y/useSemanticElements: flex button toggle group uses ARIA group */}
                <div className="flex gap-1" role="group" aria-label="Map tile source mode">
                  <button
                    type="button"
                    aria-pressed={tileMode === 'live'}
                    onClick={() => setTileMode('live')}
                    className={`px-2.5 py-1 min-h-[32px] rounded-lg text-xs font-semibold border whitespace-nowrap transition-colors cursor-pointer ${
                      tileMode === 'live'
                        ? 'bg-[#2B3A4A] text-white border-[#2B3A4A]'
                        : 'bg-[#F7F4EE] text-[#57524C] border-control-border hover:bg-[#EFEAE0]'
                    }`}
                  >
                    Live Tiles
                  </button>
                  <button
                    type="button"
                    aria-pressed={tileMode === 'local'}
                    onClick={() => setTileMode('local')}
                    className={`px-2.5 py-1 min-h-[32px] rounded-lg text-xs font-semibold border whitespace-nowrap transition-colors cursor-pointer ${
                      tileMode === 'local'
                        ? 'bg-[#9E3B2E] text-white border-[#9E3B2E]'
                        : 'bg-[#F7F4EE] text-[#57524C] border-control-border hover:bg-[#EFEAE0]'
                    }`}
                  >
                    Local Plates
                  </button>
                </div>
              </div>

              {/* 1931–1937 Britain from Above Oblique Aerials Toggle */}
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-[#57524C]">Oblique Aerials</span>
                <button
                  type="button"
                  aria-pressed={showAerialViews}
                  onClick={() => {
                    setShowAerialViews((prev) => {
                      const next = !prev;
                      setLiveStatus(
                        next
                          ? `Showing ${HISTORIC_AERIAL_VIEWS.length} 1931–1937 Britain from Above aerial viewpoints on the map.`
                          : 'Hidden 1931–1937 aerial viewpoints.'
                      );
                      return next;
                    });
                  }}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 min-h-[32px] rounded-lg text-xs font-semibold border whitespace-nowrap transition-colors cursor-pointer ${
                    showAerialViews
                      ? 'bg-[#1F4E5F] text-white border-[#1F4E5F]'
                      : 'bg-[#F7F4EE] text-[#1E1C1A] border-control-border hover:bg-[#EFEAE0]'
                  }`}
                >
                  <Camera className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>1931–1937 Aerials ({HISTORIC_AERIAL_VIEWS.length})</span>
                </button>
              </div>

              {/* Quick Opacity Presets (Fade Mode) */}
              {comparisonMode === 'fade' && (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-[#57524C]">Opacity Presets</span>
                  {/* biome-ignore lint/a11y/useSemanticElements: flex button toggle group uses ARIA group instead of fieldset */}
                  <div
                    className="flex items-center gap-1"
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
                        className={`min-h-[36px] sm:min-h-[30px] px-2 py-1 rounded-full text-[11px] font-semibold border whitespace-nowrap cursor-pointer transition-colors ${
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
              )}
            </div>

            {/* Section 2: Walking Trail Routes */}
            <div className="space-y-1.5 pt-2.5 border-t border-[#EFEAE0]">
              <span className="block text-[11px] font-semibold text-[#57524C]">
                Walking Trail Routes
              </span>
              {/* biome-ignore lint/a11y/useSemanticElements: flex button toggle group uses ARIA group instead of fieldset */}
              <div
                role="group"
                aria-label="Walking trail routes"
                className="flex flex-wrap gap-1.5"
              >
                <button
                  type="button"
                  aria-pressed={selectedTrailId === null}
                  onClick={() => handleSelectTrailFilter(null)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 min-h-[36px] sm:min-h-[32px] rounded-full text-xs font-semibold border whitespace-nowrap transition-colors cursor-pointer ${
                    selectedTrailId === null
                      ? 'bg-[#1E1C1A] text-white border-[#1E1C1A]'
                      : 'bg-[#F7F4EE] text-[#1E1C1A] border-control-border hover:bg-[#EFEAE0]'
                  }`}
                >
                  <span>All Stops ({MAP_LANDMARKS.length})</span>
                </button>
                {WALKING_ADVENTURES.map((adventure) => {
                  const active = selectedTrailId === adventure.id;
                  const stopCount = ADVENTURE_STOP_COUNTS.get(adventure.id) ?? 0;
                  return (
                    <button
                      key={adventure.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => handleSelectTrailFilter(active ? null : adventure.id)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 min-h-[36px] sm:min-h-[32px] rounded-full text-xs font-semibold border whitespace-nowrap transition-colors cursor-pointer ${
                        active
                          ? 'text-white border-transparent'
                          : 'bg-[#F7F4EE] text-[#1E1C1A] border-control-border hover:bg-[#EFEAE0]'
                      }`}
                      style={active ? { backgroundColor: adventure.accentColor } : undefined}
                    >
                      <span
                        className="w-2 h-2 rounded-full shrink-0 border border-white/60"
                        style={{ backgroundColor: active ? '#FFFFFF' : adventure.accentColor }}
                        aria-hidden="true"
                      />
                      <span>
                        {adventure.title} ({stopCount})
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Section 3: Measure Tools */}
            <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-[#EFEAE0]">
              <span className="text-[11px] font-semibold text-[#57524C]">Measure on Map</span>
              {/* biome-ignore lint/a11y/useSemanticElements: measure mode toggle group uses ARIA group */}
              <div className="flex gap-1" role="group" aria-label="Map measurement tool">
                <button
                  type="button"
                  aria-pressed={measureMode === 'distance'}
                  onClick={() => {
                    setMeasureMode((prev) => (prev === 'distance' ? 'off' : 'distance'));
                    setMeasurePoints([]);
                  }}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 min-h-[32px] rounded-lg text-xs font-semibold border whitespace-nowrap transition-colors cursor-pointer ${
                    measureMode === 'distance'
                      ? 'bg-[#9E3B2E] text-white border-[#9E3B2E]'
                      : 'bg-[#F7F4EE] text-[#2B3A4A] border-control-border hover:bg-[#EFEAE0]'
                  }`}
                >
                  <Ruler className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Distance</span>
                </button>
                <button
                  type="button"
                  aria-pressed={measureMode === 'area'}
                  onClick={() => {
                    setMeasureMode((prev) => (prev === 'area' ? 'off' : 'area'));
                    setMeasurePoints([]);
                  }}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 min-h-[32px] rounded-lg text-xs font-semibold border whitespace-nowrap transition-colors cursor-pointer ${
                    measureMode === 'area'
                      ? 'bg-[#9E3B2E] text-white border-[#9E3B2E]'
                      : 'bg-[#F7F4EE] text-[#2B3A4A] border-control-border hover:bg-[#EFEAE0]'
                  }`}
                >
                  <span>Area</span>
                </button>
              </div>
            </div>

            {/* Section 4: Underground Colliery & Geology Layers */}
            <div className="space-y-2 pt-2.5 border-t border-[#EFEAE0]">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#2B3A4A]">
                <Pickaxe className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Underground Colliery &amp; Geology Layers</span>
              </div>
              {/* biome-ignore lint/a11y/useSemanticElements: flex button toggle group uses ARIA group instead of fieldset */}
              <div
                className="flex flex-wrap gap-1.5"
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
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 min-h-[32px] rounded-full text-xs font-medium border transition-colors cursor-pointer ${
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
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 min-h-[32px] rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                    showTerraceOutline
                      ? 'bg-[#9E3B2E] text-white border-[#9E3B2E]'
                      : 'bg-[#F7F4EE] text-[#1E1C1A] border-control-border hover:bg-[#EFEAE0]'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Trent Terrace Footprint (21+20 Bays)</span>
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 text-xs pt-0.5">
                <button
                  type="button"
                  onClick={() => openPlateByFilename('coal_mine_entries_2026.png')}
                  className="inline-flex items-center min-h-[36px] sm:min-h-[32px] px-2 py-1 rounded text-[#9E3B2E] hover:bg-[#9E3B2E]/10 hover:underline font-medium cursor-pointer"
                >
                  View 2026 MRA Mine Entries Plate
                </button>
                <span aria-hidden="true" className="text-[#57524C]">
                  ·
                </span>
                <button
                  type="button"
                  onClick={() => openPlateByFilename('coal_shallow_workings_2026.png')}
                  className="inline-flex items-center min-h-[36px] sm:min-h-[32px] px-2 py-1 rounded text-[#9E3B2E] hover:bg-[#9E3B2E]/10 hover:underline font-medium cursor-pointer"
                >
                  View 2026 Shallow Workings Plate
                </button>
              </div>
            </div>

            {/* Section 5: Map Pin Category Filters */}
            <div className="space-y-1.5 pt-2.5 border-t border-[#EFEAE0]">
              <span className="block text-[11px] font-semibold text-[#57524C]">Map Pins</span>
              {/* biome-ignore lint/a11y/useSemanticElements: flex button toggle group uses ARIA group instead of fieldset */}
              <div
                role="group"
                aria-label="Map pin category filters"
                className="flex flex-wrap gap-1.5"
              >
                {PIN_FILTERS.map((filter) => {
                  const active = pinFilter === filter;
                  const count = PIN_FILTER_COUNTS[filter];
                  return (
                    <button
                      key={filter}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        if (selectedTrailId) {
                          setSelectedTrailId(null);
                          onSelectTrail?.(null);
                        }
                        setPinFilter(filter);
                        setLiveStatus(
                          `Showing ${count} ${filter === 'All' ? 'map pins' : `${filter} pins`}.`
                        );
                      }}
                      className={`px-2.5 py-1 min-h-[32px] rounded-full text-xs font-medium border transition-colors cursor-pointer ${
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
            </div>
          </aside>
        )}
      </section>

      {/* Active Measure Tool Readout Bar */}
      {measureMode !== 'off' && (
        <div
          role="status"
          aria-live="polite"
          className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded-lg bg-[#9E3B2E]/10 border border-[#9E3B2E]/35 text-xs text-[#1E1C1A]"
        >
          <div className="flex flex-wrap items-center gap-2">
            <Ruler className="w-4 h-4 text-[#9E3B2E] shrink-0" aria-hidden="true" />
            <span className="font-semibold">
              {measureMode === 'distance' ? 'Distance Measure' : 'Area Measure'}:
            </span>
            <span className="font-mono-ref text-[#2B3A4A]">
              {measureMode === 'distance'
                ? measurePoints.length >= 2
                  ? formatDistanceMetricImperial(computePolylineDistanceMeters(measurePoints))
                  : 'Click two or more points on the map'
                : measurePoints.length >= 3
                  ? formatAreaMetricImperial(computePolygonAreaSqMeters(measurePoints))
                  : 'Click three or more points to enclose an area'}
            </span>
            <span className="text-[11px] font-mono-ref text-[#57524C]">
              ({measurePoints.length} pt{measurePoints.length === 1 ? '' : 's'} · Esc to exit)
            </span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              disabled={measurePoints.length === 0}
              onClick={() => setMeasurePoints((prev) => prev.slice(0, -1))}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] sm:min-h-[32px] rounded bg-white border border-control-border text-[#2B3A4A] hover:bg-[#EFEAE0] disabled:opacity-45 cursor-pointer"
            >
              <Undo2 className="w-3 h-3" aria-hidden="true" />
              <span>Undo</span>
            </button>
            <button
              type="button"
              disabled={measurePoints.length === 0}
              onClick={() => setMeasurePoints([])}
              className="inline-flex items-center px-2.5 py-1.5 min-h-[36px] sm:min-h-[32px] rounded bg-white border border-control-border text-[#2B3A4A] hover:bg-[#EFEAE0] disabled:opacity-45 cursor-pointer"
            >
              Clear
            </button>
            {((measureMode === 'distance' && measurePoints.length >= 2) ||
              (measureMode === 'area' && measurePoints.length >= 3)) && (
              <button
                type="button"
                onClick={() => {
                  const summary =
                    measureMode === 'distance'
                      ? formatDistanceMetricImperial(computePolylineDistanceMeters(measurePoints))
                      : formatAreaMetricImperial(computePolygonAreaSqMeters(measurePoints));
                  void copyTextToClipboard(summary).then((ok) => {
                    if (ok) {
                      setCopiedMeasure(true);
                      window.setTimeout(() => setCopiedMeasure(false), 1800);
                    }
                  });
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] sm:min-h-[32px] rounded bg-[#2B3A4A] text-white hover:bg-[#1F2C38] cursor-pointer"
              >
                {copiedMeasure ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                <span>{copiedMeasure ? 'Copied' : 'Copy'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setMeasureMode('off');
                setMeasurePoints([]);
              }}
              className="inline-flex items-center px-2.5 py-1.5 min-h-[36px] sm:min-h-[32px] rounded bg-[#9E3B2E] text-white font-semibold cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      )}

      {/* Graceful Fallback Notice if an External Tile/WMS Endpoint Fails */}
      {tileErrorLabels.length > 0 && (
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
                Affected layer(s): {tileErrorLabels.join(', ')}. Calibrated local archival plates
                and all {MAP_LANDMARKS.length} corridor landmarks remain available offline.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {tileMode === 'live' && (
              <button
                type="button"
                onClick={() => setTileMode('local')}
                className="inline-flex items-center justify-center min-h-[36px] sm:min-h-[32px] px-3 py-1.5 rounded bg-[#9E3B2E] text-white text-xs font-semibold hover:bg-[#7F2E24] cursor-pointer"
              >
                Use Local Plates
              </button>
            )}
            <button
              type="button"
              onClick={() => setTileErrors({})}
              className="inline-flex items-center justify-center min-h-[36px] sm:min-h-[32px] px-2.5 py-1.5 rounded text-xs font-semibold underline shrink-0 hover:bg-[#5C3A14]/10 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Friendly Geolocation Status Banner */}
      <MapStatusBanner
        message={locationStatus}
        onDismiss={() => setLocationStatus(null)}
        returnFocusRef={locateMeBtnRef}
      />

      {/* Main Map Canvas + Height-Matched Docked Right Rail (Era Tour / Landmark Inspector) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <section
          aria-label="Interactive corridor map"
          className="lg:col-span-8 bg-white rounded-xl border border-surface-divider overflow-hidden shadow-xs flex flex-col lg:h-[646px]"
        >
          {/* biome-ignore lint/a11y/useValidAnchor: in-page landmark link prevents hash overwrite while preserving semantic anchor navigation */}
          <a
            href="#historic-map-landmark-details"
            onClick={(event) => {
              event.preventDefault();
              inspectorRef.current?.scrollIntoView?.({
                behavior: prefersReducedMotion() ? 'auto' : 'smooth',
                block: 'nearest',
              });
              (inspectorHeadingRef.current ?? inspectorRef.current)?.focus({
                preventScroll: true,
              });
            }}
            className="print-hidden sr-only focus:not-sr-only focus:inline-flex focus:items-center focus:justify-center focus:self-start focus:m-2 focus:px-3 focus:py-2 focus:min-h-[36px] focus:rounded-lg focus:bg-[#2B3A4A] focus:text-white focus:text-xs focus:font-semibold focus:outline-2 focus:outline-offset-2 focus:outline-[#9E3B2E]"
          >
            Skip to landmark details
          </a>
          <div
            ref={mapWrapperRef}
            className="relative isolate z-0 w-full h-[460px] sm:h-[500px] lg:h-auto lg:flex-1 lg:min-h-0 bg-[#EFEAE0]"
          >
            {/* biome-ignore lint/a11y/useSemanticElements: Leaflet map container div exposes ARIA region landmark */}
            <div
              ref={mapContainerRef}
              data-testid="historic-map-canvas"
              role="region"
              aria-label="Interactive corridor map canvas centred on 962 Leek Road"
              className="w-full h-full relative z-10"
            />

            {/* Draggable Split-Screen Time-Travel Curtain Overlay with dynamic layer labels */}
            {comparisonMode === 'split' && (
              <SplitCurtainSlider
                value={splitPercent}
                onPreview={applyHistoricSplitClip}
                onCommit={setSplitPercent}
                containerRef={mapWrapperRef}
                leftLabel={activeHistoricBadgeLabel}
                rightLabel={activeBaseBadgeLabel}
              />
            )}

            {/* Floating 48px Circular "Locate Me" Compass Button (top-left below Leaflet zoom controls) */}
            <button
              ref={locateMeBtnRef}
              type="button"
              onClick={handleLocateMe}
              disabled={isLocating}
              aria-label="Locate me on the map"
              title="Locate Me"
              className="absolute top-24 left-3 z-30 w-12 h-12 rounded-full bg-[#F8F5EE] text-[#1F5E5B] border border-control-border hover:bg-white hover:border-[#1F5E5B] shadow-md flex items-center justify-center transition-colors cursor-pointer disabled:opacity-60"
            >
              <LocateFixed
                className={`w-5 h-5 ${isLocating ? 'animate-spin motion-reduce:animate-none' : ''}`}
                aria-hidden="true"
              />
            </button>
          </div>

          {/* Compact Mobile Tour Stepper directly below map canvas on < lg */}
          {tourActive && (
            <nav
              aria-label="Mobile era tour controls"
              className="lg:hidden px-3 py-2.5 bg-[#F7F4EE] border-t-2 border-[#9E3B2E] flex flex-wrap items-center justify-between gap-2"
            >
              <div className="min-w-0 flex flex-wrap items-center gap-1.5 text-xs font-mono-ref">
                <span className="px-2 py-0.5 rounded bg-[#9E3B2E] text-white font-semibold whitespace-nowrap">
                  Stop {activeTourStop.stepNumber}/{activeTourStops.length}
                </span>
                <span className="text-[#1E1C1A] font-semibold">{activeTourStop.era}</span>
              </div>
              <StepperControls
                onPrev={() => applyTourStop(tourStepIndex - 1)}
                onNext={() => applyTourStop(tourStepIndex + 1)}
                canPrev={tourStepIndex > 0}
                canNext={tourStepIndex < activeTourStops.length - 1}
                prevLabel="Prev"
                nextLabel="Next"
                prevAriaLabel="Previous tour stop"
                nextAriaLabel="Next tour stop"
                size="md"
                className="flex items-center gap-1.5 shrink-0"
              />
            </nav>
          )}

          {/* Legend, Live OSGB36 Grid Reference & Attribution Strip */}
          <div className="shrink-0 px-4 py-2.5 bg-[#F7F4EE] border-t border-surface-divider space-y-1.5 text-xs text-[#57524C]">
            <div className="flex flex-wrap items-center justify-between gap-2">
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

              {/* Live OSGB36 National Grid + WGS84 Readout (isolated child component) */}
              <LiveOsgbReadout readoutRef={osgbReadoutRef} />
            </div>
            <span className="block font-mono-ref text-[11px]">
              <span className="fine-pointer-only">
                Arrow keys move pins · Enter/Space selects ·{' '}
              </span>
              Maps: OpenStreetMap · Esri · NLS · British Geological Survey (OGL v3.0)
            </span>
          </div>
        </section>

        {/* Height-Matched Right Rail: Docked Guided Era Tour or Selected-Landmark Inspector */}
        <aside
          id="historic-map-landmark-details"
          ref={inspectorRef}
          tabIndex={-1}
          aria-label={
            tourActive && railMode === 'tour' ? 'Guided Era Tour' : 'Selected map landmark details'
          }
          className="scroll-target-record lg:col-span-4 bg-white rounded-xl border border-surface-divider overflow-hidden shadow-xs flex flex-col lg:h-[646px] lg:max-h-[646px] print:h-auto print:max-h-none print:overflow-visible focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B3A4A]"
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
                  className={`py-2 px-2 min-h-[44px] text-xs font-semibold rounded-md transition-colors cursor-pointer ${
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
                  className={`py-2 px-2 min-h-[44px] text-xs font-semibold rounded-md transition-colors cursor-pointer ${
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
            <div className="view-reveal flex-1 min-h-0 flex flex-col overflow-hidden">
              <div className="sr-only" role="status" aria-live="polite">
                {activeTour.title} — Stop {activeTourStop.stepNumber} of {activeTourStops.length}:{' '}
                {activeTourStop.era} {activeTourStop.title}. {activeTourStop.layerNote}.
              </div>

              {/* Fixed Tour Header, Multi-Tour Selector & Stepper Controls */}
              <div className="shrink-0 p-4 pb-3 border-b border-surface-divider space-y-2.5">
                {/* Multi-Tour Switcher */}
                {/* biome-ignore lint/a11y/useSemanticElements: tour switcher pills use ARIA group */}
                <div
                  role="group"
                  aria-label="Select guided tour"
                  className="grid grid-cols-2 gap-1 p-0.5 rounded-lg bg-[#EFEAE0] border border-surface-divider"
                >
                  {GUIDED_TOURS.map((tour) => {
                    const isCurrentTour = tour.id === activeTour.id;
                    return (
                      <button
                        key={tour.id}
                        type="button"
                        aria-pressed={isCurrentTour}
                        onClick={() => applyTourStop(0, tour.id)}
                        className={`px-2 py-2 min-h-[44px] rounded-md text-xs font-semibold transition-colors cursor-pointer truncate ${
                          isCurrentTour
                            ? 'bg-[#2B3A4A] text-white shadow-xs'
                            : 'text-[#1E1C1A] hover:bg-white/70'
                        }`}
                      >
                        {tour.shortTitle}
                      </button>
                    );
                  })}
                </div>

                {/* Row 1: Stop badge, untruncated Era badge & Exit button */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono-ref min-w-0">
                    <span className="px-1.5 py-0.5 rounded bg-[#9E3B2E] text-white font-semibold whitespace-nowrap">
                      Stop {activeTourStop.stepNumber} of {activeTourStops.length}
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-[#EFEAE0] text-[#2B3A4A] font-semibold">
                      {activeTourStop.era}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={handleExitTour}
                    aria-label="Exit Guided Era Tour"
                    className="inline-flex items-center justify-center p-2 min-h-[44px] min-w-[44px] rounded-lg bg-white text-[#2B3A4A] border border-control-border hover:bg-[#EFEAE0] shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B3A4A]"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                <h3 className="text-base font-medium text-[#1E1C1A] leading-snug">
                  {activeTourStop.title}
                </h3>

                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F7F4EE] border border-surface-divider text-xs font-mono-ref text-[#2B3A4A]">
                  <Footprints className="w-3.5 h-3.5 text-[#9E3B2E] shrink-0" aria-hidden="true" />
                  <span>{activeTourLandmarkWalk.label} from 962</span>
                </div>

                {/* Two-row 44px Tour Stepper: 6-col numbered stops + full-width Prev/Next */}
                <div className="space-y-2 pt-0.5">
                  <nav aria-label="Guided Era Tour stops" className="grid grid-cols-6 gap-1.5">
                    {activeTourStops.map((stop, idx) => {
                      const isCurrent = idx === tourStepIndex;
                      return (
                        <button
                          key={stop.id}
                          type="button"
                          aria-current={isCurrent ? 'step' : undefined}
                          onClick={() => applyTourStop(idx)}
                          title={`${stop.stepNumber}. ${stop.era} · ${stop.shortTitle}`}
                          className={`relative w-full min-h-[44px] rounded-lg text-xs font-semibold font-mono-ref border transition-colors cursor-pointer flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B3A4A] ${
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

                  <StepperControls
                    onPrev={() => applyTourStop(tourStepIndex - 1)}
                    onNext={() => applyTourStop(tourStepIndex + 1)}
                    canPrev={tourStepIndex > 0}
                    canNext={tourStepIndex < activeTourStops.length - 1}
                    prevLabel="Previous"
                    nextLabel="Next"
                    size="md"
                    className="grid grid-cols-2 gap-2"
                  />
                </div>
              </div>

              {/* Internally Scrollable Tour Narrative, Plates & Citations */}
              <div className="flex-1 min-h-0 overflow-y-auto p-4">
                <div
                  key={`${activeTour.id}-${activeTourStop.id}`}
                  className="view-reveal space-y-4"
                >
                  <p className="text-xs font-mono-ref text-[#57524C] bg-[#F7F4EE] px-2.5 py-1.5 rounded border border-surface-divider">
                    {activeTourStop.layerNote}
                  </p>

                  <p className="text-copy-secondary text-[#1E1C1A]">{activeTourStop.narrative}</p>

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
                                mode="thumbnail"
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
              </div>
            </div>
          ) : (
            /* Selected-Landmark Warm Parchment Stop Card with Fixed Header, 3-Tab Switcher & Scrollable Body */
            <div className="flex-1 min-h-0 flex flex-col overflow-hidden bg-[#F2ECE0]">
              {/* Fixed Landmark Header & Tablist */}
              <div className="shrink-0 px-4 pt-3.5 pb-2.5 border-b border-[#DDD3C2] space-y-2.5 bg-[#F2ECE0]">
                {focusedItemId && focusedItemId === selectedLandmark.id && (
                  <div
                    role="status"
                    className="print-hidden flex flex-wrap items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-[#9B3D26]/10 border border-[#9B3D26]/35 text-xs text-[#1F1C18]"
                  >
                    <span>
                      Focused landmark: <strong>{selectedLandmark.shortTitle}</strong>
                    </span>
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {onReturnToSearch && (
                        <button
                          type="button"
                          onClick={onReturnToSearch}
                          className="inline-flex items-center min-h-[36px] sm:min-h-[32px] px-2.5 py-1 rounded text-xs font-semibold text-[#2B3A4A] hover:bg-[#2B3A4A]/10 hover:underline cursor-pointer"
                        >
                          Return to search
                        </button>
                      )}
                      {onClearFocus && (
                        <button
                          type="button"
                          onClick={onClearFocus}
                          className="inline-flex items-center min-h-[36px] sm:min-h-[32px] px-2.5 py-1 rounded text-xs font-semibold text-[#9B3D26] hover:bg-[#9B3D26]/10 hover:underline cursor-pointer"
                        >
                          Dismiss
                        </button>
                      )}
                    </div>
                  </div>
                )}
                <div className="space-y-1.5">
                  {activeTrailStopIndex >= 0 && activeAdventure && (
                    <p
                      className="text-[11px] font-semibold uppercase tracking-wider font-mono-ref"
                      style={{ color: activeAdventure.accentColor }}
                    >
                      STOP {activeTrailStopIndex + 1} OF {activeTrailStories.length} ·{' '}
                      {activeAdventure.title}
                    </p>
                  )}
                  <div className="flex flex-wrap items-center justify-between gap-1.5 text-xs">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#1F5E5B] text-white font-semibold">
                        <Footprints className="w-3 h-3 shrink-0" aria-hidden="true" />
                        <span>{selectedLandmarkWalk.shortLabel}</span>
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#9B3D26]/12 text-[#9B3D26] font-semibold">
                        {selectedLandmark.era}
                      </span>
                    </div>

                    {selectedLandmarkStory && (
                      <button
                        type="button"
                        aria-pressed={isSpotted(selectedLandmarkStory.id)}
                        onClick={() => toggleSpotted(selectedLandmarkStory.id)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 min-h-[32px] rounded-full text-[11px] font-semibold border transition-colors cursor-pointer ${
                          isSpotted(selectedLandmarkStory.id)
                            ? 'bg-[#3E5C45] text-white border-[#3E5C45]'
                            : 'bg-[#F8F5EE] text-[#3E5C45] border-[#3E5C45]/50 hover:bg-white'
                        }`}
                      >
                        {isSpotted(selectedLandmarkStory.id) ? (
                          <span>Spotted ✓</span>
                        ) : (
                          <>
                            <Stamp className="w-3 h-3" aria-hidden="true" />
                            <span>Mark Spotted</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                  <div className="flex items-start justify-between gap-2">
                    <h3
                      ref={inspectorHeadingRef}
                      tabIndex={-1}
                      className="text-lg font-bold text-[#1F1C18] leading-snug rounded focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B3A4A]"
                    >
                      {selectedLandmark.title}
                    </h3>
                    <button
                      type="button"
                      onClick={() => void handleCopyMapLink(selectedLandmark.id)}
                      title="Copy link to landmark"
                      className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1 min-h-[36px] sm:min-h-[32px] rounded-md border text-[11px] font-mono-ref cursor-pointer transition-colors ${
                        copiedInspectorLink
                          ? 'bg-[#2B593F] text-white border-[#2B593F]'
                          : 'bg-[#F8F5EE] text-[#2B3A4A] border-control-border hover:bg-white'
                      }`}
                    >
                      {copiedInspectorLink ? (
                        <>
                          <Check className="w-3 h-3" aria-hidden="true" />
                          <span>Copied</span>
                          <span className="sr-only"> link to {selectedLandmark.title}</span>
                        </>
                      ) : (
                        <>
                          <Link2 className="w-3 h-3" aria-hidden="true" />
                          <span className="sr-only">Copy shareable </span>
                          <span>Link</span>
                          <span className="sr-only"> to {selectedLandmark.title}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* WAI-ARIA 3-Tab Switcher: Overview / Plates (N) / Sources (N) */}
                <div
                  role="tablist"
                  aria-label="Landmark inspector sections"
                  className="flex items-center gap-1 p-1 bg-[#E7DEC9] rounded-lg border border-[#D4C9B8]"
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
                            : 'text-[#57524C] hover:text-[#1F1C18] hover:bg-white/70'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Internally Scrollable Tab Panel Content */}
              <div className="flex-1 min-h-0 overflow-y-auto print:overflow-visible bg-[#F8F5EE]">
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
                          mode="thumbnail"
                          sizes="(min-width: 1024px) 380px, 100vw"
                          loading="eager"
                          pictureClassName="flex items-center justify-center w-full"
                          className="max-w-full max-h-72 w-auto h-auto object-contain group-hover:opacity-95 transition-opacity"
                        />
                        <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#1F1C18]/85 text-[#F8F5EE] text-xs font-medium">
                          <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Inspect Plate</span>
                        </span>
                      </PlateTriggerButton>
                    )}

                    <div className="p-4 space-y-3.5 bg-[#F2ECE0]/55">
                      <p className="text-copy-secondary text-[#47423C]">
                        {selectedLandmarkStory
                          ? selectedLandmarkStory.hook
                          : selectedLandmark.summary}
                      </p>

                      {/* Primary Story, Next Trail Stop, Lightbox & Gallery Buttons */}
                      <div className="flex flex-wrap gap-2">
                        {selectedLandmarkStory && onOpenStory && (
                          <button
                            type="button"
                            onClick={() =>
                              onOpenStory(
                                selectedLandmarkStory,
                                activeTrailStories.length > 0
                                  ? activeTrailStories
                                  : ENRICHED_LOCAL_STORIES
                              )
                            }
                            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[48px] rounded-xl bg-[#9B3D26] text-white hover:bg-[#7F301D] text-xs font-semibold cursor-pointer shadow-xs"
                          >
                            <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
                            <span>Read &amp; Listen</span>
                          </button>
                        )}
                        {activeTrailStopIndex >= 0 && activeTrailStories.length > 1 && (
                          <StepperControls
                            onPrev={handlePreviousTrailStop}
                            onNext={handleAdvanceTrailStop}
                            canPrev={Boolean(prevTrailStop)}
                            canNext={Boolean(nextTrailStop)}
                            prevLabel="Prev Stop"
                            nextLabel="Next Stop"
                            size="md"
                            nextAccentClassName="bg-[#1F5E5B] text-white hover:bg-[#174846] shadow-xs"
                            className="inline-flex items-center gap-1.5"
                          />
                        )}
                        {selectedGalleryItem && (
                          <button
                            type="button"
                            onClick={() => onSelectImage(selectedGalleryItem, GALLERY_ITEMS)}
                            className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl text-xs font-semibold cursor-pointer ${
                              selectedLandmarkStory && onOpenStory
                                ? 'bg-[#F8F5EE] text-[#1F1C18] border border-control-border hover:bg-white'
                                : 'bg-[#9B3D26] text-white hover:bg-[#7F301D]'
                            }`}
                          >
                            <ImageIcon className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Open in Lightbox</span>
                          </button>
                        )}
                        {(() => {
                          const comparisonPairId = findComparisonIdForLandmark(selectedLandmark.id);
                          if (!comparisonPairId || !onJumpToCompare) return null;
                          return (
                            <button
                              type="button"
                              onClick={() => onJumpToCompare(comparisonPairId)}
                              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl bg-[#1F4E5F] text-white hover:bg-[#163B49] text-xs font-semibold cursor-pointer shadow-xs"
                            >
                              <Columns2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              <span>Compare Then &amp; Now</span>
                            </button>
                          );
                        })()}
                        {onJumpToGallery && (
                          <button
                            type="button"
                            onClick={onJumpToGallery}
                            className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl bg-[#F8F5EE] text-[#2B3A4A] border border-control-border hover:bg-white text-xs font-semibold cursor-pointer"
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
                            className="relative inline-flex items-center justify-between px-2.5 py-2 rounded-lg bg-[#F7F4EE] border border-control-border text-[#2B3A4A] hover:border-[#2B3A4A] font-medium"
                          >
                            <span>Panoramax</span>
                            <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                            <span className="sr-only"> (opens in new tab)</span>
                          </a>
                          <a
                            href={buildMapillaryUrl(selectedLandmark.lat, selectedLandmark.lon)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="relative inline-flex items-center justify-between px-2.5 py-2 rounded-lg bg-[#F7F4EE] border border-control-border text-[#2B3A4A] hover:border-[#2B3A4A] font-medium"
                          >
                            <span>Mapillary</span>
                            <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                            <span className="sr-only"> (opens in new tab)</span>
                          </a>
                          <a
                            href={buildGeographUrl(selectedLandmark.gridSquare)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="relative inline-flex items-center justify-between px-2.5 py-2 rounded-lg bg-[#F7F4EE] border border-control-border text-[#2B3A4A] hover:border-[#2B3A4A] font-medium"
                          >
                            <span>Geograph {selectedLandmark.gridSquare}</span>
                            <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                            <span className="sr-only"> (opens in new tab)</span>
                          </a>
                          <a
                            href={buildNlsSideBySideUrl(selectedLandmark.lat, selectedLandmark.lon)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="relative inline-flex items-center justify-between px-2.5 py-2 rounded-lg bg-[#F7F4EE] border border-control-border text-[#2B3A4A] hover:border-[#2B3A4A] font-medium"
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
                              mode="thumbnail"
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

      {/* Accessible Keyboard-Navigable Landmark & Corridor Photo Directory */}
      <section className="bg-white rounded-xl border border-surface-divider p-5 sm:p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <h3 className="text-lg font-medium text-[#1E1C1A]">
              Corridor Landmarks &amp; Geo-Tagged Archive Directory ({filteredLandmarks.length})
            </h3>
            <p className="prose-measure text-copy-secondary text-[#57524C]">
              Select any landmark below to focus the map and inspect its linked historical plates
              with keyboard or screen reader navigation.
            </p>
          </div>
          <div className="print-hidden w-full md:w-72 shrink-0">
            <SearchInput
              id="map-search"
              value={keyword}
              onChange={handleKeywordChange}
              label="Filter corridor landmarks"
              placeholder="Filter landmarks by place, era, or story…"
              clearLabel="Clear corridor landmarks filter"
            />
          </div>
        </div>

        {filteredLandmarks.length === 0 ? (
          <EmptyFilterState
            message="No corridor landmarks match your current search or filter."
            resetLabel="Reset filters"
            onReset={() => {
              handleKeywordChange('');
              setPinFilter('All');
              if (selectedTrailId) {
                handleSelectTrailFilter(null);
              }
            }}
          />
        ) : (
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredLandmarks.map((landmark) => {
              const active = landmark.id === selectedLandmark.id;
              const walk =
                LANDMARK_WALK_BY_ID.get(landmark.id) ??
                getWalkingDistanceFromHome(landmark.lat, landmark.lon);
              return (
                <li key={landmark.id}>
                  <button
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleSelectLandmark(landmark, { scrollAndFocus: true })}
                    className={`w-full text-left p-3.5 rounded-lg border transition-colors cursor-pointer space-y-1.5 ${
                      active
                        ? 'bg-[#EFEAE0] border-[#9E3B2E] ring-1 ring-[#9E3B2E]'
                        : 'bg-[#F7F4EE] border-control-border hover:bg-[#EFEAE0]/70'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 text-xs text-[#1F4E5F] font-semibold">
                        <Footprints
                          className="w-3 h-3 shrink-0 text-[#9E3B2E]"
                          aria-hidden="true"
                        />
                        <span>{walk.shortLabel}</span>
                      </span>
                      <span className="text-[11px] text-[#57524C] font-medium tabular-nums">
                        {landmark.era}
                      </span>
                    </div>
                    <p className="text-copy-value font-semibold text-[#1E1C1A]">
                      {landmark.shortTitle}
                    </p>
                    <p className="text-copy-meta text-[#57524C]">{landmark.category}</p>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* BGS Onshore Boreholes (19) & Statutory Heritage (6) Reference Panel */}
      <section
        ref={referenceSectionRef}
        aria-label="BGS Boreholes and Statutory Heritage Reference"
        className="bg-white rounded-xl border border-surface-divider p-5 sm:p-6 space-y-5"
      >
        <div>
          <h3 className="text-lg font-bold text-[#1E1C1A]">
            BGS Boreholes ({BGS_BOREHOLES.length} within 300 m) &amp; Statutory Heritage (
            {STATUTORY_HERITAGE_RECORDS.length})
          </h3>
          <p className="prose-measure text-copy-secondary text-[#57524C]">
            Verified official British Geological Survey onshore borehole index entries within 300 m
            of 962 Leek Road (10 open 1971 PDF scan logs + 9 GeoRecords entries without listed
            depths) and statutory heritage designations via planning.data.gov.uk &amp; Historic
            England.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
          {/* Statutory Heritage */}
          <div className="space-y-3">
            <h4 className="text-xs font-mono-ref uppercase tracking-wider font-semibold text-[#2B3A4A]">
              Statutory Heritage Designations ({STATUTORY_HERITAGE_RECORDS.length})
            </h4>
            <div className="space-y-2">
              {STATUTORY_HERITAGE_RECORDS.map((rec) => {
                const targetLandmark = LANDMARK_BY_ID.get(rec.landmarkId);
                const recordId = `statutory-heritage-${rec.id}`;
                const isFocused = focusedItemId === recordId;
                return (
                  <article
                    key={rec.id}
                    data-record-id={recordId}
                    tabIndex={-1}
                    className={`scroll-target-record rounded-lg border p-3 space-y-1.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B3A4A] ${
                      isFocused
                        ? 'bg-[#9E3B2E]/10 border-[#9E3B2E] ring-2 ring-[#9E3B2E]'
                        : 'bg-[#F7F4EE] border-control-border'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-mono-ref font-semibold px-2 py-0.5 rounded bg-[#2B3A4A] text-white">
                        {rec.reference}
                      </span>
                      <span className="text-xs text-[#57524C]">{rec.designation}</span>
                    </div>
                    <p className="text-sm font-semibold text-[#1E1C1A] leading-relaxed">
                      {rec.name}
                    </p>
                    <p className="text-sm text-[#57524C] leading-relaxed">
                      {rec.distanceNote}
                      {rec.designatedDate ? ` · Designated ${rec.designatedDate}` : ''} ·{' '}
                      {rec.authority}
                    </p>
                    <div className="print-hidden flex flex-wrap items-center gap-3 pt-1">
                      <a
                        href={rec.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#9E3B2E] hover:underline"
                      >
                        <span>Official Record</span>
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                      {targetLandmark && (
                        <button
                          type="button"
                          onClick={() =>
                            handleSelectLandmark(targetLandmark, { scrollAndFocus: true })
                          }
                          className="text-xs font-semibold text-[#1F4E5F] hover:underline cursor-pointer"
                        >
                          Focus on Map ({targetLandmark.shortTitle})
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          {/* BGS Onshore Boreholes */}
          <div className="space-y-3">
            <h4 className="text-xs font-mono-ref uppercase tracking-wider font-semibold text-[#2B3A4A]">
              BGS Onshore Boreholes within 300 m ({BGS_BOREHOLES.length})
            </h4>
            <div className="space-y-2 max-h-[460px] overflow-y-auto pr-1">
              {BGS_BOREHOLES.map((bh) => {
                const targetLandmark = LANDMARK_BY_ID.get(bh.landmarkId);
                const recordId = `bgs-borehole-${bh.id}`;
                const isFocused = focusedItemId === recordId;
                return (
                  <article
                    key={bh.id}
                    data-record-id={recordId}
                    tabIndex={-1}
                    className={`scroll-target-record rounded-lg border p-3 space-y-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B3A4A] ${
                      isFocused
                        ? 'bg-[#9E3B2E]/10 border-[#9E3B2E] ring-2 ring-[#9E3B2E]'
                        : 'bg-[#F7F4EE] border-control-border'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-mono-ref font-semibold text-[#1E1C1A]">
                        {bh.id} · {bh.year}
                      </span>
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded ${
                          bh.depthRecorded
                            ? 'bg-[#2B593F]/12 text-[#2B593F]'
                            : 'bg-[#B08434]/15 text-[#755318]'
                        }`}
                      >
                        {bh.depthLabel}
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-[#1E1C1A] leading-relaxed">
                      {bh.series}
                    </p>
                    <p className="text-sm text-[#57524C] leading-relaxed">{bh.accessNote}</p>
                    <div className="print-hidden flex flex-wrap items-center gap-3 pt-0.5">
                      {bh.scanUrl ? (
                        <a
                          href={bh.scanUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#9E3B2E] hover:underline"
                        >
                          <span>Open 1971 BGS PDF Scan</span>
                          <ExternalLink className="w-3 h-3" aria-hidden="true" />
                        </a>
                      ) : (
                        <a
                          href="https://shop.bgs.ac.uk/GeoRecords/"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#57524C] hover:text-[#1E1C1A] hover:underline"
                        >
                          <span>Request via BGS GeoRecords</span>
                          <ExternalLink className="w-3 h-3" aria-hidden="true" />
                        </a>
                      )}
                      {targetLandmark && (
                        <button
                          type="button"
                          onClick={() =>
                            handleSelectLandmark(targetLandmark, { scrollAndFocus: true })
                          }
                          className="text-xs font-semibold text-[#1F4E5F] hover:underline cursor-pointer"
                        >
                          Focus on Map
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default memo(HistoricMapTab);
