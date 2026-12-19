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
  Download,
  ExternalLink,
  Eye,
  Footprints,
  Image as ImageIcon,
  Layers,
  LinkHorizontal,
  LocateFixed,
  MapPin,
  Navigation,
  Pause,
  Pickaxe,
  Play,
  RotateCcw,
  Ruler,
  SlidersHorizontal,
  Stamp,
  TriangleExclamationPoint,
  Undo2,
  Volume2,
  WifiOff,
  X,
} from 'lucide-react';
import { ARCHIVAL_PALETTE } from '../constants/archivalPalette';
import {
  useAudioTourActionsOptional,
  useAudioTourPlaybackOptional,
} from '../contexts/audioTourTypes';
import { findComparisonIdsForLandmark, getComparisonPairLabel } from '../data/comparisonPairsIndex';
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
  type BgsBoreholeRecord,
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
  type StatutoryHeritageRecord,
} from '../data/mapData';
import { MAP_PLATE_ITEMS, MAP_PLATES_BY_FILE, resolveMapPlateItems } from '../data/mapPlatesIndex';
import { MAP_PIN_FILTER_IDS } from '../data/mapRegistry';
import type { GalleryItem } from '../data/types';
import { WALKTHROUGH_SUMMARIES } from '../data/walkthroughsIndex';
import { useActionMenu } from '../hooks/useActionMenu';
import { useRecordFocusHandoff } from '../hooks/useRecordFocusHandoff';
import { detectAvifSupport, getCachedAvifSupport } from '../utils/avifSupport';
import { copyTextToClipboard } from '../utils/citationFormat';
import { downloadTextFile } from '../utils/dataExport';
import {
  buildHashState,
  DEFAULT_HISTORIC_OPACITY,
  DEFAULT_SPLIT_PERCENT,
  type MapUrlParams,
} from '../utils/hashState';
import { resolveLocalPlateVariantUrl } from '../utils/localPlateUrl';
import {
  clusterProjectedPins,
  computeSpiderfyPositions,
  findCoincidentPinGroups,
  getClusterRadiusForZoom,
  type ProjectedPin,
} from '../utils/mapClustering';
import { prefersReducedMotion } from '../utils/motion';
import { useOfflineTrailStatus } from '../utils/offlineTrailStatus';
import type { OfflineWalkthroughId } from '../utils/offlineTrails';
import { useOnlineStatus } from '../utils/onlineStatus';
import {
  computePolygonAreaSqMeters,
  computePolylineDistanceMeters,
  formatAreaMetricImperial,
  formatDistanceMetricImperial,
  type ParsedCoordinateQuery,
  parseCoordinateQuery,
  wgs84ToOsgb36GridRef,
} from '../utils/osgb';
import {
  DISCLOSURE_REVEAL_CLASS,
  DROPDOWN_MENU_SURFACE_CLASS,
  MOBILE_DOCKED_SHEET_CLASS,
  MOBILE_SHEET_SCRIM_CLASS,
} from '../utils/overlayPrimitives';
import {
  matchesBoreholeQuery,
  matchesGeologyWmsQuery,
  matchesHistoricAerialViewQuery,
  matchesHistoricOverlayQuery,
  matchesLandmarkQuery,
  matchesLocalMapPlateQuery,
  matchesStatutoryHeritageQuery,
  normalizeQuery,
} from '../utils/searchPredicates';
import {
  sanitizeExportFilename,
  serializeLandmarksToGeoJson,
  serializeLandmarksToGpx,
  serializeMeasureToGeoJson,
  serializeMeasureToGpx,
  serializeWalkthroughToGeoJson,
  serializeWalkthroughToGpx,
} from '../utils/spatialExport';
import {
  applySplitClipToLayer,
  type ComparisonMode,
  clearHistoricLayerClip,
  type HistoricOverlayInstance,
  type SpyglassLensCoords,
  setHistoricLayerOpacity,
} from '../utils/splitClip';
import {
  buildMultiStopWalkingDirectionsUrl,
  buildWalkingDirectionsUrl,
  computeBearingDegrees,
  computeDistanceMeters,
  findNearestStop,
  formatCardinalDirection,
  type GeoPoint,
  getWalkingDistanceFromHome,
  getWalkingDistanceFromOrigin,
  type WalkingDistanceInfo,
} from '../utils/walkingDistance';
import { useWalkPassport } from '../utils/walkPassport';
import { CitationList } from './CitationList';
import { CopyActionButton } from './CopyActionButton';
import { EmptyFilterState } from './EmptyFilterState';
import HistoricMapPrintSummary from './HistoricMapPrintSummary';
import { MapStatusBanner } from './MapStatusBanner';
import { PlateTriggerButton } from './PlateTriggerButton';
import { PrintModeContext } from './PrintModeContext';
import { ResponsivePicture } from './ResponsivePicture';
import { SearchInput } from './SearchInput';
import { SearchMatchBanner } from './SearchMatchBanner';
import { SplitCurtainSlider } from './SplitCurtainSlider';
import {
  clampSpyglassLens,
  getResponsiveSpyglassPresets,
  SpyglassLensOverlay,
} from './SpyglassLensOverlay';
import { StepperControls } from './StepperControls';
import type { TabFocusQueryProps } from './tabFocusQueryProps';

const getBoreholeRecordId = (boreholeId: string): string => `bgs-borehole-${boreholeId}`;
const getStatutoryHeritageRecordId = (recordId: string): string => `statutory-heritage-${recordId}`;

interface HistoricMapTabProps extends TabFocusQueryProps {
  onSelectImage: (item: GalleryItem, items?: GalleryItem[]) => void;
  onJumpToGallery?: () => void;
  onJumpToCompare?: (pairId: string) => void;
  onOpenStory?: (story: EnrichedLocalStory, stories: readonly EnrichedLocalStory[]) => void;
  autoStartTour?: boolean;
  isActive?: boolean;
  activeTrailId?: WalkingAdventureId | null;
  onSelectTrail?: (trailId: WalkingAdventureId | null) => void;
  initialMapParams?: MapUrlParams;
  onMapStateChange?: (params: MapUrlParams, replace?: boolean) => void;
  onSelectLandmarkId?: (landmarkId: string | null) => void;
  onTileModeChange?: (mode: 'live' | 'local') => void;
  forceLocalPlatesNonce?: number;
  plottedPackLandmarkIds?: readonly string[] | null;
  plottedPackTitle?: string | null;
  onClearPlottedPack?: () => void;
}

type MeasureMode = 'off' | 'distance' | 'area';
type GeofenceRadiusMeters = 30 | 45 | 75;

const HANDS_FREE_AUDIO_STORAGE_KEY = 'leek962_hands_free_audio_v1';
const GEOFENCE_RADIUS_OPTIONS: readonly GeofenceRadiusMeters[] = [30, 45, 75];

function loadHandsFreeAudioPrefs(): { enabled: boolean; radius: GeofenceRadiusMeters } {
  if (typeof window === 'undefined') return { enabled: false, radius: 45 };
  try {
    const raw = window.localStorage.getItem(HANDS_FREE_AUDIO_STORAGE_KEY);
    if (!raw) return { enabled: false, radius: 45 };
    const parsed = JSON.parse(raw) as { enabled?: unknown; radius?: unknown };
    const enabled = parsed.enabled === true;
    const radius: GeofenceRadiusMeters =
      parsed.radius === 30 || parsed.radius === 45 || parsed.radius === 75 ? parsed.radius : 45;
    return { enabled, radius };
  } catch {
    return { enabled: false, radius: 45 };
  }
}

function saveHandsFreeAudioPrefs(enabled: boolean, radius: GeofenceRadiusMeters): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(HANDS_FREE_AUDIO_STORAGE_KEY, JSON.stringify({ enabled, radius }));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

function buildCoordinatePinFromLatLon(lat: number, lon: number): ParsedCoordinateQuery {
  const roundedLat = Number(lat.toFixed(5));
  const roundedLon = Number(lon.toFixed(5));
  const gridRef = wgs84ToOsgb36GridRef(roundedLat, roundedLon, 8);
  return {
    kind: 'wgs84',
    lat: roundedLat,
    lon: roundedLon,
    gridRef,
    recommendedZoom: 17,
    displayLabel: gridRef
      ? `${gridRef} (${roundedLat.toFixed(5)}, ${roundedLon.toFixed(5)})`
      : `${roundedLat.toFixed(5)}, ${roundedLon.toFixed(5)}`,
  };
}

const COMPARISON_BASE_PANE = 'comparisonBasePane';
const COMPARISON_HISTORIC_PANE = 'comparisonHistoricPane';
const COMPARISON_WMS_PANE = 'comparisonWmsPane';

type GalleryDataModule = typeof import('../data/galleryData');
let cachedGalleryDataModule: GalleryDataModule | null = null;

function resolveLocalPlateFileUrl(imageFile: string, preferAvif?: boolean): string {
  const item = MAP_PLATES_BY_FILE.get(imageFile);
  return resolveLocalPlateVariantUrl(
    item?.variant,
    imageFile,
    preferAvif ?? getCachedAvifSupport() === true
  );
}

function setMapView(
  map: L.Map | null,
  lat: number,
  lon: number,
  zoom: number,
  animate = !prefersReducedMotion()
): void {
  if (map && typeof map.setView === 'function') {
    map.setView([lat, lon], zoom, { animate });
  }
}

function bindMarkerKeyDown(
  marker: L.Marker,
  onActivate: () => void,
  onKeyDown: (event: globalThis.KeyboardEvent) => void
): void {
  marker.on('keydown', (leafletEvent: L.LeafletKeyboardEvent) => {
    const orig = (leafletEvent as { originalEvent?: globalThis.KeyboardEvent })?.originalEvent;
    if (!orig) return;
    if (orig.key === 'Enter' || orig.key === ' ' || orig.key === 'Spacebar') {
      orig.preventDefault();
      orig.stopPropagation();
      onActivate();
      return;
    }
    onKeyDown(orig);
  });
}

function ComparisonLayerOptions() {
  return (
    <>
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
    </>
  );
}

function SpatialExportButtons({
  onExportGpx,
  onExportGeoJson,
  className,
  iconClassName,
  gpxLabel = 'GPX',
  geojsonLabel = 'GeoJSON',
  role,
  disabled,
}: {
  onExportGpx: () => void;
  onExportGeoJson: () => void;
  className: string;
  iconClassName: string;
  gpxLabel?: string;
  geojsonLabel?: string;
  role?: 'menuitem';
  disabled?: boolean;
}) {
  const itemTabIndex = role === 'menuitem' ? -1 : undefined;
  return (
    <>
      <button
        type="button"
        role={role}
        tabIndex={itemTabIndex}
        disabled={disabled}
        onClick={onExportGpx}
        className={className}
      >
        <Download className={iconClassName} aria-hidden="true" />
        <span>{gpxLabel}</span>
      </button>
      <button
        type="button"
        role={role}
        tabIndex={itemTabIndex}
        disabled={disabled}
        onClick={onExportGeoJson}
        className={className}
      >
        <Download className={iconClassName} aria-hidden="true" />
        <span>{geojsonLabel}</span>
      </button>
    </>
  );
}

function MeasureExportMenu({
  onExportGpx,
  onExportGeoJson,
}: {
  onExportGpx: () => void;
  onExportGeoJson: () => void;
}) {
  const {
    open,
    closeMenu,
    toggleMenu,
    containerRef,
    menuRef,
    triggerRef,
    handleTriggerKeyDown,
    handleMenuKeyDown,
  } = useActionMenu();

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        aria-controls="measure-export-menu"
        onClick={toggleMenu}
        onKeyDown={handleTriggerKeyDown}
        className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] sm:min-h-[32px] rounded bg-white border border-control-border text-blue-brick hover:bg-surface-muted font-semibold cursor-pointer"
      >
        <Download className="w-3 h-3" aria-hidden="true" />
        <span>Export</span>
        <ChevronDown
          className={`w-3 h-3 transition-transform ${open ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>
      {open && (
        <div
          ref={menuRef}
          id="measure-export-menu"
          role="menu"
          aria-label="Export measurement"
          onKeyDown={handleMenuKeyDown}
          className={`${DROPDOWN_MENU_SURFACE_CLASS} absolute right-0 top-full mt-1 w-40 p-1 space-y-0.5 z-50`}
        >
          <button
            type="button"
            role="menuitem"
            tabIndex={-1}
            onClick={() => {
              onExportGpx();
              closeMenu(false);
            }}
            className="w-full flex items-center gap-2 px-2.5 py-1.5 min-h-[32px] rounded text-xs font-semibold text-ink-primary hover:bg-paper-bg cursor-pointer"
          >
            <Download className="w-3 h-3 shrink-0 text-ink-secondary" aria-hidden="true" />
            <span>Export GPX</span>
          </button>
          <button
            type="button"
            role="menuitem"
            tabIndex={-1}
            onClick={() => {
              onExportGeoJson();
              closeMenu(false);
            }}
            className="w-full flex items-center gap-2 px-2.5 py-1.5 min-h-[32px] rounded text-xs font-semibold text-ink-primary hover:bg-paper-bg cursor-pointer"
          >
            <Download className="w-3 h-3 shrink-0 text-ink-secondary" aria-hidden="true" />
            <span>Export GeoJSON</span>
          </button>
        </div>
      )}
    </div>
  );
}

function GuidedTourStopAudioButton({
  activeTourId,
  activeTourStopId,
  activeTourStopStory,
}: {
  activeTourId: string;
  activeTourStopId: string;
  activeTourStopStory: EnrichedLocalStory | undefined;
}) {
  const audioPlayback = useAudioTourPlaybackOptional();
  const audioActions = useAudioTourActionsOptional();

  if (!audioActions?.speechAvailable || !audioPlayback) return null;

  const isThisStopPlaying = activeTourStopStory
    ? audioPlayback.activeStory?.id === activeTourStopStory.id &&
      audioPlayback.isPlaying &&
      !audioPlayback.isPaused
    : audioPlayback.activeGuidedStop?.stopId === activeTourStopId &&
      audioPlayback.isPlaying &&
      !audioPlayback.isPaused;
  const isThisStopActive = activeTourStopStory
    ? audioPlayback.activeStory?.id === activeTourStopStory.id && audioPlayback.isPlaying
    : audioPlayback.activeGuidedStop?.stopId === activeTourStopId && audioPlayback.isPlaying;

  return (
    <button
      type="button"
      data-testid="guided-tour-listen-btn"
      aria-pressed={isThisStopActive}
      onClick={() => {
        if (isThisStopActive) {
          audioActions.toggleMiniPlayPause();
          return;
        }
        audioActions.setAutoAdvance(true);
        if (activeTourStopStory) {
          const trailQueue = getStoriesForAdventure(activeTourStopStory.adventureId).map(
            (s) => s.id
          );
          audioActions.playStory(activeTourStopStory, trailQueue);
        } else {
          void audioActions.playGuidedStop(activeTourId, activeTourStopId);
        }
      }}
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
        isThisStopActive
          ? 'bg-ink-primary text-white hover:bg-potteries-brick'
          : 'bg-potteries-brick text-white hover:bg-potteries-brick-hover'
      }`}
    >
      {isThisStopPlaying ? (
        <Pause className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      ) : (
        <Volume2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      )}
      <span>
        {isThisStopPlaying ? 'Pause Audio' : isThisStopActive ? 'Resume Audio' : 'Listen'}
      </span>
    </button>
  );
}

function createLocalPlateOverlay(
  layerId: LocalMapPlate['layerId'],
  opacity: number,
  pane?: string,
  preferAvif?: boolean
): HistoricOverlayInstance | null {
  if (typeof L.imageOverlay !== 'function') return null;
  const plate = LOCAL_MAP_PLATES[layerId];
  const paneOption = pane ? { pane } : {};
  if (plate.sheets && plate.sheets.length > 0 && typeof L.layerGroup === 'function') {
    const group = L.layerGroup();
    for (const sheet of plate.sheets) {
      L.imageOverlay(resolveLocalPlateFileUrl(sheet.imageFile, preferAvif), sheet.bounds, {
        opacity,
        alt: sheet.label,
        ...paneOption,
      }).addTo(group);
    }
    return group;
  }
  return L.imageOverlay(resolveLocalPlateFileUrl(plate.imageFile, preferAvif), plate.bounds, {
    opacity,
    alt: plate.label,
    ...paneOption,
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
      <div style="display:flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:9999px;background:#1F4E5F;color:#FFFFFF;border:2px solid #FFFFFF;box-shadow:0 2px 6px rgba(30,28,26,0.42);font-size:12px;font-weight:700;font-family:Inter,system-ui,sans-serif;" title="${view.archiveRef} (${view.year})">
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

function syncBoreholeMarkerA11y(marker: L.Marker, bh: BgsBoreholeRecord, isRovingTarget: boolean) {
  const el = marker.getElement?.();
  if (!el) return;
  el.setAttribute('role', 'button');
  el.setAttribute('tabindex', isRovingTarget ? '0' : '-1');
  el.setAttribute(
    'aria-label',
    `${bh.id} (${bh.year}) BGS borehole — ${bh.series}, ${bh.depthLabel}`
  );
}

function syncStatutoryHeritageMarkerA11y(
  marker: L.Marker,
  rec: StatutoryHeritageRecord,
  isRovingTarget: boolean
) {
  const el = marker.getElement?.();
  if (!el) return;
  el.setAttribute('role', 'button');
  el.setAttribute('tabindex', isRovingTarget ? '0' : '-1');
  el.setAttribute('aria-label', `${rec.designation} (${rec.reference}) — ${rec.name}`);
}

type PinFilter = 'All' | MapPinCategory;

const PIN_FILTERS: readonly PinFilter[] = MAP_PIN_FILTER_IDS;

const ADVENTURE_STOP_COUNTS: ReadonlyMap<WalkingAdventureId, number> = new Map(
  WALKING_ADVENTURES.map((adventure) => [adventure.id, getStoriesForAdventure(adventure.id).length])
);

const PIN_FILTER_COUNTS: Readonly<Record<PinFilter, number>> = Object.fromEntries(
  MAP_PIN_FILTER_IDS.map((filter) => [
    filter,
    filter === 'All'
      ? MAP_LANDMARKS.length
      : MAP_LANDMARKS.filter((l) => l.category === filter).length,
  ])
) as Readonly<Record<PinFilter, number>>;

const BOREHOLE_PDF_SCAN_COUNT = BGS_BOREHOLES.filter((bh) => Boolean(bh.scanUrl)).length;
const BOREHOLE_GEORECORDS_COUNT = BGS_BOREHOLES.length - BOREHOLE_PDF_SCAN_COUNT;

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
  onJumpToCoordinate,
}: {
  readoutRef: RefObject<LiveOsgbReadoutHandle | null>;
  onJumpToCoordinate?: (parsed: ParsedCoordinateQuery) => void;
}) {
  const [coords, setCoords] = useState<{ lat: number; lon: number }>({
    lat: CORRIDOR_CENTER.lat,
    lon: CORRIDOR_CENTER.lon,
  });
  const coordsRef = useRef(coords);
  coordsRef.current = coords;
  const [copiedCoords, setCopiedCoords] = useState(false);
  const [copyCoordsFailed, setCopyCoordsFailed] = useState(false);
  const [gotoOpen, setGotoOpen] = useState(false);
  const [gotoInput, setGotoInput] = useState('');
  const [gotoError, setGotoError] = useState<string | null>(null);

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

  const handleSubmitGoto = () => {
    const parsed = parseCoordinateQuery(gotoInput);
    if (!parsed) {
      setGotoError('Enter a valid OS grid ref (e.g. SJ 906 471) or lat, lon pair.');
      return;
    }
    setGotoError(null);
    setGotoOpen(false);
    setGotoInput('');
    onJumpToCoordinate?.(parsed);
  };

  return (
    <div className="inline-flex flex-wrap items-center gap-1.5 font-mono-ref text-xs bg-white px-2 py-0.5 rounded border border-border-hairline text-blue-brick">
      <span data-testid="live-osgb-readout">
        OS Grid: <strong>{gridRef}</strong>
      </span>
      <span className="text-ink-secondary" aria-hidden="true">
        ·
      </span>
      <span className="tabular-nums">
        {coords.lat.toFixed(5)}, {coords.lon.toFixed(5)}
      </span>
      <CopyActionButton
        copied={copiedCoords}
        copyFailed={copyCoordsFailed}
        idleLabel="Copy"
        idleContext="National Grid reference and coordinates"
        copiedContext="National Grid reference and coordinates"
        failedContext="National Grid reference and coordinates"
        idleIcon={<Copy className="w-3 h-3" aria-hidden="true" />}
        copiedIcon={<Check className="w-3 h-3 text-[#2B593F]" aria-hidden="true" />}
        onClick={() => {
          const latest = coordsRef.current;
          const grid = wgs84ToOsgb36GridRef(latest.lat, latest.lon, 8) ?? CORRIDOR_CENTER.gridRef;
          const text = `${grid} (${latest.lat.toFixed(5)}, ${latest.lon.toFixed(5)})`;
          void copyTextToClipboard(text).then((ok) => {
            if (ok) {
              setCopyCoordsFailed(false);
              setCopiedCoords(true);
              window.setTimeout(() => setCopiedCoords(false), 1800);
            } else {
              setCopyCoordsFailed(true);
              window.setTimeout(() => setCopyCoordsFailed(false), 2200);
            }
          });
        }}
        className="inline-flex items-center gap-0.5 min-h-[32px] sm:min-h-[28px] px-2 sm:px-1.5 py-0.5 rounded bg-paper-bg hover:bg-surface-muted text-blue-brick cursor-pointer"
      />
      {onJumpToCoordinate && (
        <button
          type="button"
          aria-expanded={gotoOpen}
          onClick={() => {
            setGotoOpen((prev) => !prev);
            setGotoError(null);
          }}
          className="print-hidden inline-flex items-center gap-0.5 min-h-[32px] sm:min-h-[28px] px-2 sm:px-1.5 py-0.5 rounded bg-paper-bg hover:bg-surface-muted text-potteries-brick font-semibold cursor-pointer"
        >
          <MapPin className="w-3 h-3" aria-hidden="true" />
          <span>Go to</span>
        </button>
      )}
      {gotoOpen && onJumpToCoordinate && (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            handleSubmitGoto();
          }}
          className={`${DISCLOSURE_REVEAL_CLASS} print-hidden w-full flex flex-wrap items-center gap-1.5 pt-1 border-t border-border-hairline`}
        >
          <label htmlFor="osgb-goto-input" className="sr-only">
            OS grid reference or decimal coordinates
          </label>
          <input
            id="osgb-goto-input"
            type="text"
            value={gotoInput}
            onChange={(e) => {
              setGotoInput(e.target.value);
              if (gotoError) setGotoError(null);
            }}
            placeholder="SJ 906 471 or 53.0265, -2.1527"
            className="flex-1 min-w-[170px] px-2 py-1 min-h-[34px] rounded bg-paper-bg border border-control-border text-xs text-ink-primary"
          />
          <button
            type="submit"
            className="px-2.5 py-1 min-h-[34px] rounded bg-potteries-brick text-white text-xs font-semibold hover:bg-potteries-brick-hover cursor-pointer"
          >
            Jump
          </button>
          {gotoError && (
            <span role="alert" className="w-full text-xs text-potteries-brick font-sans">
              {gotoError}
            </span>
          )}
        </form>
      )}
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
    <div className="flex items-center gap-2 min-w-0 sm:min-w-[260px] basis-full sm:basis-auto sm:flex-1 sm:max-w-[320px]">
      <label htmlFor="time-travel-slider" className="sr-only">
        Time-Travel Opacity ({activeBaseBadgeLabel} to {activeHistoricOverlayLabel})
      </label>
      <span className="text-xs font-semibold text-ink-secondary whitespace-nowrap shrink-0 max-w-[92px] truncate">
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
        className="w-full min-w-[72px] min-h-[36px] sm:min-h-[32px] py-1 accent-potteries-brick cursor-pointer"
      />
      <span className="text-xs font-semibold text-ink-secondary whitespace-nowrap shrink-0 max-w-[92px] truncate">
        {activeHistoricOverlayEra}
      </span>
      <span className="text-xs font-bold text-potteries-brick tabular-nums w-8 text-right shrink-0">
        {displayOpacity}%
      </span>
    </div>
  );
});

function getPinColor(landmark: MapLandmark): string {
  if (landmark.isTarget) return ARCHIVAL_PALETTE.potteriesBrick;
  if (landmark.category === 'Geology & Mining') return '#7C5A3B';
  if (landmark.category === 'Waterway & Canal') return '#1F5E5B';
  if (landmark.category === 'Railway & Transport') return '#5C4738';
  if (landmark.category === 'Civic & Heritage') return '#3E5C45';
  if (landmark.isCoreLandmark) return ARCHIVAL_PALETTE.blueBrick;
  return '#4A6378';
}

function createClusterIcon(count: number, hasSelected: boolean): L.DivIcon {
  const size = count >= 10 ? 40 : 34;
  const bg = hasSelected ? ARCHIVAL_PALETTE.potteriesBrick : ARCHIVAL_PALETTE.blueBrick;
  const html = `
    <div style="display:flex;align-items:center;justify-content:center;width:${size}px;height:${size}px;border-radius:9999px;background:${bg};color:#FFFFFF;font-weight:700;font-size:13px;font-family:Inter,system-ui,sans-serif;border:2.5px solid #F7F4EE;box-shadow:0 2px 8px rgba(30,28,26,0.42);">
      <span>${count}</span>
    </div>
  `;
  return L.divIcon({
    className: 'leek962-cluster-pin',
    html,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

function createBoreholeIcon(hasScan: boolean): L.DivIcon {
  const bg = hasScan ? '#2B593F' : '#8A6220';
  const html = `
    <div style="display:flex;align-items:center;justify-content:center;width:44px;height:44px;">
      <div style="width:12px;height:12px;transform:rotate(45deg);background:${bg};border:2px solid #FFFFFF;box-shadow:0 1px 4px rgba(30,28,26,0.42);"></div>
    </div>
  `;
  return L.divIcon({
    className: 'leek962-borehole-pin',
    html,
    iconSize: [44, 44],
    iconAnchor: [22, 22],
    popupAnchor: [0, -14],
  });
}

function createStatutoryHeritageIcon(
  designation:
    | 'Conservation Area'
    | 'Grade II Listed Building'
    | 'Grade II* Registered Park and Garden'
    | 'Scheduled Monument'
): L.DivIcon {
  const bg =
    designation === 'Scheduled Monument'
      ? '#6D28D9'
      : designation === 'Conservation Area'
        ? '#1F5E5B'
        : ARCHIVAL_PALETTE.potteriesBrick;
  const badge =
    designation === 'Scheduled Monument'
      ? 'SM'
      : designation === 'Conservation Area'
        ? 'CA'
        : designation === 'Grade II* Registered Park and Garden'
          ? 'II*'
          : 'II';
  const html = `
    <div style="display:flex;align-items:center;justify-content:center;width:44px;height:44px;">
      <div style="display:flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:6px;background:${bg};color:#FFFFFF;font-weight:700;font-size:12px;font-family:Inter,system-ui,sans-serif;border:2px solid #FFFFFF;box-shadow:0 2px 6px rgba(30,28,26,0.42);">
        <span>${badge}</span>
      </div>
    </div>
  `;
  return L.divIcon({
    className: 'leek962-heritage-pin',
    html,
    iconSize: [44, 44],
    iconAnchor: [22, 22],
    popupAnchor: [0, -18],
  });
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
    ? `box-shadow:0 0 0 4px ${ARCHIVAL_PALETTE.paperBg}, 0 0 0 6px ${ARCHIVAL_PALETTE.inkPrimary}, 0 3px 8px rgba(30,28,26,0.45);`
    : 'box-shadow:0 0 0 2.5px #FFFFFF, 0 2px 6px rgba(30,28,26,0.38);';
  const checkBadge = isSpotted
    ? '<span style="position:absolute;top:-4px;right:-4px;width:14px;height:14px;border-radius:9999px;background:#3E5C45;color:#FFFFFF;display:flex;align-items:center;justify-content:center;border:1.5px solid #FFFFFF;"><svg viewBox="0 0 12 12" width="9" height="9" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.2 6.3 4.8 8.9 9.8 3.4"/></svg></span>'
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

function createUserLocationIcon(heading?: number | null): L.DivIcon {
  const hasHeading = typeof heading === 'number' && Number.isFinite(heading);
  const coneHtml = hasHeading
    ? `<span style="position:absolute;inset:-4px;display:flex;align-items:flex-start;justify-content:center;transform:rotate(${Math.round(heading)}deg);pointer-events:none;"><span style="width:0;height:0;border-left:7px solid transparent;border-right:7px solid transparent;border-bottom:13px solid rgba(31,94,91,0.58);"></span></span>`
    : '';
  const html = `
    <div style="position:relative;width:28px;height:28px;display:flex;align-items:center;justify-content:center;">
      ${coneHtml}
      <span class="locate-pulse-ring" style="position:absolute;inset:2px;border-radius:9999px;background:rgba(31,94,91,0.35);"></span>
      <span style="position:relative;width:14px;height:14px;border-radius:9999px;background:#1F5E5B;border:2.5px solid #FFFFFF;box-shadow:0 1px 5px rgba(30,28,26,0.4);"></span>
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
  onSelectLandmarkId,
  onTileModeChange,
  forceLocalPlatesNonce = 0,
  plottedPackLandmarkIds = null,
  plottedPackTitle = null,
  onClearPlottedPack,
}: HistoricMapTabProps) {
  const isPrinting = useContext(PrintModeContext);
  const { spottedIds, isSpotted, toggleSpotted } = useWalkPassport();
  const spottedIdsRef = useRef<ReadonlySet<string>>(spottedIds);
  spottedIdsRef.current = spottedIds;
  const referenceSectionRef = useRef<HTMLElement | null>(null);

  const initialMatchedTour = initialMapParams?.tour
    ? GUIDED_TOURS.find((t) => t.id === initialMapParams.tour)
    : undefined;
  const initialValidTour = initialMatchedTour?.id ?? GUIDED_TOURS[0].id;
  const initialTourStepIndex = (() => {
    const tour = initialMatchedTour ?? GUIDED_TOURS[0];
    const step = initialMapParams?.tourStep;
    if (!step || step < 1) return 0;
    return Math.max(0, Math.min(tour.stops.length - 1, step - 1));
  })();
  const initialActiveTourStop = initialMatchedTour
    ? initialMatchedTour.stops[initialTourStepIndex]
    : undefined;
  const initialTourLandmark = initialActiveTourStop
    ? (LANDMARK_BY_ID.get(initialActiveTourStop.landmarkId) ?? MAP_LANDMARKS[0])
    : undefined;

  const { savingTrailId, isTrailSaved, saveTrail } = useOfflineTrailStatus();
  const boreholeMarkersByIdRef = useRef<Map<string, L.Marker>>(new Map());
  const statutoryHeritageMarkersByIdRef = useRef<Map<string, L.Marker>>(new Map());
  const pendingOverlayPopupIdRef = useRef<string | null>(null);

  const [baseLayerId, setBaseLayerId] = useState<MapComparisonLayerId>(
    initialMapParams?.base ?? initialActiveTourStop?.baseLayerId ?? 'osm'
  );
  const [historicLayerId, setHistoricLayerId] = useState<MapComparisonLayerId>(
    initialMapParams?.historic ?? initialActiveTourStop?.historicLayerId ?? 'nls-6inch'
  );
  const isOnline = useOnlineStatus();
  const audioTour = useAudioTourActionsOptional();
  const audioPlayback = useAudioTourPlaybackOptional();
  const audioPlaybackRef = useRef(audioPlayback);
  audioPlaybackRef.current = audioPlayback;
  const initialHandsFreePrefs = useMemo(() => loadHandsFreeAudioPrefs(), []);
  const [handsFreeAudio, setHandsFreeAudio] = useState<boolean>(initialHandsFreePrefs.enabled);
  const [geofenceRadius, setGeofenceRadius] = useState<GeofenceRadiusMeters>(
    initialHandsFreePrefs.radius
  );
  const autoPlayedStopIdsRef = useRef<Set<string>>(new Set());
  const [tileMode, setTileMode] = useState<'live' | 'local'>(
    initialMapParams?.tileMode ?? (isOnline ? 'live' : 'local')
  );

  const [avifSupport, setAvifSupport] = useState<boolean | null>(() => getCachedAvifSupport());
  const avifSupportRef = useRef<boolean | null>(avifSupport);
  avifSupportRef.current = avifSupport;

  // Resolve AVIF capability on mount and store in state so local overlays wait for cold probe
  useEffect(() => {
    let active = true;
    void detectAvifSupport().then((supported) => {
      if (active) {
        setAvifSupport(supported);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    onTileModeChange?.(tileMode);
  }, [onTileModeChange, tileMode]);

  useEffect(() => {
    if (forceLocalPlatesNonce > 0) {
      setTileMode('local');
    }
  }, [forceLocalPlatesNonce]);
  const [comparisonMode, setComparisonMode] = useState<ComparisonMode>(
    initialMapParams?.comparisonMode ?? 'fade'
  );
  const [spyglassLens, setSpyglassLens] = useState<SpyglassLensCoords>({
    x: 240,
    y: 200,
    radius: initialMapParams?.spyglass ?? 120,
  });
  const [coordinatePin, setCoordinatePin] = useState<ParsedCoordinateQuery | null>(() =>
    initialMapParams?.pin
      ? buildCoordinatePinFromLatLon(initialMapParams.pin.lat, initialMapParams.pin.lon)
      : null
  );
  const [copiedPinLink, setCopiedPinLink] = useState(false);
  const [copyPinLinkFailed, setCopyPinLinkFailed] = useState(false);
  const [arrivalBannerStop, setArrivalBannerStop] = useState<{
    stop: MapLandmark;
    walk: WalkingDistanceInfo;
  } | null>(null);
  const suppressedArrivalIdsRef = useRef<Set<string>>(new Set());
  const [historicOpacity, setHistoricOpacity] = useState<number>(
    initialMapParams?.opacity ?? initialActiveTourStop?.historicOpacity ?? DEFAULT_HISTORIC_OPACITY
  );
  const [splitPercent, setSplitPercent] = useState<number>(
    initialMapParams?.splitPercent ?? DEFAULT_SPLIT_PERCENT
  );
  const [selectedTrailId, setSelectedTrailId] = useState<WalkingAdventureId | null>(
    activeTrailId ?? initialMapParams?.trail ?? null
  );
  const [mapViewport, setMapViewport] = useState<{ lat: number; lon: number; zoom: number }>({
    lat: initialMapParams?.lat ?? initialTourLandmark?.lat ?? CORRIDOR_CENTER.lat,
    lon: initialMapParams?.lon ?? initialTourLandmark?.lon ?? CORRIDOR_CENTER.lon,
    zoom: initialMapParams?.zoom ?? initialActiveTourStop?.zoom ?? CORRIDOR_CENTER.zoom,
  });
  const [mapZoom, setMapZoom] = useState<number>(
    initialMapParams?.zoom ?? initialActiveTourStop?.zoom ?? CORRIDOR_CENTER.zoom
  );
  const [expandedClusterId, setExpandedClusterId] = useState<string | null>(null);
  const [showBoreholes, setShowBoreholes] = useState<boolean>(
    initialMapParams?.showBoreholes ?? false
  );
  const [showStatutoryHeritage, setShowStatutoryHeritage] = useState<boolean>(
    initialMapParams?.showStatutoryHeritage ?? false
  );
  const [isTrackingGps, setIsTrackingGps] = useState<boolean>(false);
  const [userLocation, setUserLocation] = useState<{
    lat: number;
    lon: number;
    accuracy?: number;
    heading?: number | null;
  } | null>(null);
  const [gpsFollowPaused, setGpsFollowPaused] = useState<boolean>(false);
  const [activeWmsIds, setActiveWmsIds] = useState<GeologyWmsOverlay['id'][]>(
    initialMapParams?.wms ?? (initialActiveTourStop ? [...initialActiveTourStop.activeWmsIds] : [])
  );
  const [showTerraceOutline, setShowTerraceOutline] = useState<boolean>(
    initialMapParams?.outline ?? initialActiveTourStop?.showTerraceOutline ?? true
  );
  const [pinFilter, setPinFilter] = useState<PinFilter>(initialMapParams?.pinFilter ?? 'All');
  const [keyword, setKeyword] = useState<string>(initialQuery ?? '');
  const [selectedId, setSelectedId] = useState<string>(
    initialTourLandmark?.id ?? MAP_LANDMARKS[0].id
  );
  const [liveStatus, setLiveStatus] = useState<string>('');
  const [tileErrors, setTileErrors] = useState<Record<string, string>>({});
  const [locationStatus, setLocationStatus] = useState<string | null>(null);
  const [isLocating, setIsLocating] = useState<boolean>(false);
  const [activeTourId, setActiveTourId] = useState<string>(initialValidTour);
  const [tourActive, setTourActive] = useState<boolean>(Boolean(initialMatchedTour));
  const [tourStepIndex, setTourStepIndex] = useState<number>(initialTourStepIndex);
  const [railMode, setRailMode] = useState<'tour' | 'landmark'>(
    initialMatchedTour ? 'tour' : 'landmark'
  );
  const [inspectorTab, setInspectorTab] = useState<'overview' | 'plates' | 'sources'>('overview');
  const [copiedMapLink, setCopiedMapLink] = useState(false);
  const [copyMapLinkFailed, setCopyMapLinkFailed] = useState(false);
  const [copiedInspectorLink, setCopiedInspectorLink] = useState(false);
  const [copyInspectorLinkFailed, setCopyInspectorLinkFailed] = useState(false);
  const [measureMode, setMeasureMode] = useState<MeasureMode>('off');
  const [measurePoints, setMeasurePoints] = useState<[number, number][]>([]);
  const [copiedMeasure, setCopiedMeasure] = useState(false);
  const [copyMeasureFailed, setCopyMeasureFailed] = useState(false);
  const [mobileTourNarrativeOpen, setMobileTourNarrativeOpen] = useState(false);
  const consecutiveGpsErrorsRef = useRef(0);
  const [layersPopoverOpen, setLayersPopoverOpen] = useState(false);
  const [researchToolsOpen, setResearchToolsOpen] = useState(false);
  const [externalLinksOpen, setExternalLinksOpen] = useState(false);
  const [referencePanelOpen, setReferencePanelOpen] = useState(false);
  const {
    open: moreMenuOpen,
    closeMenu: closeMoreMenu,
    toggleMenu: toggleMoreMenu,
    containerRef: moreContainerRef,
    menuRef: moreMenuRef,
    triggerRef: moreBtnRef,
    handleTriggerKeyDown: handleMoreTriggerKeyDown,
    handleMenuKeyDown: handleMoreMenuKeyDown,
  } = useActionMenu({
    onOpenChange: (nextOpen) => {
      if (nextOpen) {
        setLayersPopoverOpen(false);
      }
    },
  });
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
  const comparisonBarRef = useRef<HTMLDivElement | null>(null);
  const [inspectorFocusRequest, setInspectorFocusRequest] = useState(0);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const baseTileRef = useRef<HistoricOverlayInstance | null>(null);
  const historicTileRef = useRef<HistoricOverlayInstance | null>(null);
  const wmsLayersRef = useRef<Map<string, L.TileLayer.WMS>>(new Map());
  const outlineLayerRef = useRef<L.LayerGroup | null>(null);
  const walkthroughRouteLayerRef = useRef<L.LayerGroup | null>(null);
  const measureLayerRef = useRef<L.LayerGroup | null>(null);
  const aerialLayerRef = useRef<L.LayerGroup | null>(null);
  const boreholesLayerRef = useRef<L.LayerGroup | null>(null);
  const statutoryHeritageLayerRef = useRef<L.LayerGroup | null>(null);
  const spiderfyLayerRef = useRef<L.LayerGroup | null>(null);
  const userLocationLayerRef = useRef<L.LayerGroup | null>(null);
  const coordinatePinLayerRef = useRef<L.LayerGroup | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const watchIdRef = useRef<number | null>(null);
  const lastGpsFixRef = useRef<GeoPoint | null>(null);
  const isTrackingGpsRef = useRef<boolean>(false);
  isTrackingGpsRef.current = isTrackingGps;
  const gpsFollowPausedRef = useRef<boolean>(false);
  gpsFollowPausedRef.current = gpsFollowPaused;
  const hasExplicitInitialViewportRef = useRef<boolean>(
    initialMapParams?.lat != null && initialMapParams?.lon != null
  );
  const initialViewportRef = useRef<{ lat: number; lon: number; zoom: number }>({
    lat: initialMapParams?.lat ?? CORRIDOR_CENTER.lat,
    lon: initialMapParams?.lon ?? CORRIDOR_CENTER.lon,
    zoom: initialMapParams?.zoom ?? CORRIDOR_CENTER.zoom,
  });
  const measureModeRef = useRef<MeasureMode>('off');
  measureModeRef.current = measureMode;
  const markerByIdRef = useRef<
    Map<
      string,
      {
        marker: L.Marker;
        landmark: MapLandmark;
        lat: number;
        lon: number;
        tooltipLabel: string;
        trailStopNumber?: number;
        trailAccentColor?: string;
        storyId?: string;
        spotted: boolean;
        isSelected: boolean;
      }
    >
  >(new Map());
  const clusterMarkerByIdRef = useRef<
    Map<
      string,
      {
        id: string;
        marker: L.Marker;
        lat: number;
        lon: number;
        count: number;
        hasSelected: boolean;
        tooltipLabel: string;
      }
    >
  >(new Map());
  const mapZoomRef = useRef<number>(mapZoom);
  mapZoomRef.current = mapZoom;
  const prevSpiderfyKeyRef = useRef<string>('');
  const mountedInteractiveNodesRef = useRef<
    {
      id: string;
      kind: 'landmark' | 'cluster';
      lat: number;
      lon: number;
      marker: L.Marker;
    }[]
  >([]);
  const clusterByLandmarkIdRef = useRef<
    Map<
      string,
      {
        id: string;
        marker: L.Marker;
        count: number;
        hasSelected: boolean;
      }
    >
  >(new Map());
  const prevSelectedIdRef = useRef<string | null>(null);
  const selectedIdRef = useRef<string>(MAP_LANDMARKS[0].id);
  const rovingMarkerIdRef = useRef<string>(initialTourLandmark?.id ?? MAP_LANDMARKS[0].id);
  const isPrintingRef = useRef<boolean>(isPrinting);
  isPrintingRef.current = isPrinting;
  const filteredLandmarksRef = useRef<readonly MapLandmark[]>(MAP_LANDMARKS);
  const inspectorTabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const locateMeBtnRef = useRef<HTMLButtonElement | null>(null);

  const updateRovingMarkerId = useCallback((nextId: string) => {
    const prevId = rovingMarkerIdRef.current;
    if (prevId === nextId) return;
    rovingMarkerIdRef.current = nextId;
    if (isPrintingRef.current) return;

    const applyTabIndex = (targetId: string, isTarget: boolean) => {
      const entry = markerByIdRef.current.get(targetId);
      if (entry) {
        syncMarkerA11y(entry.marker, entry.landmark, {
          isSelected: entry.isSelected,
          isRovingTarget: isTarget,
          trailStopNumber: entry.trailStopNumber,
        });
        return;
      }
      const clusterEntry =
        clusterMarkerByIdRef.current.get(targetId) ?? clusterByLandmarkIdRef.current.get(targetId);
      const clusterEl = clusterEntry?.marker.getElement?.();
      if (clusterEl) {
        clusterEl.setAttribute('tabindex', isTarget ? '0' : '-1');
      }
    };

    applyTabIndex(prevId, false);
    applyTabIndex(nextId, true);
  }, []);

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
  const parsedCoordinateQuery = useMemo(() => parseCoordinateQuery(keyword), [keyword]);
  const lastInternalLandmarkIdRef = useRef<string | null>(null);

  const plottedPackLandmarkSet = useMemo(
    () =>
      plottedPackLandmarkIds && plottedPackLandmarkIds.length > 0
        ? new Set(plottedPackLandmarkIds)
        : null,
    [plottedPackLandmarkIds]
  );

  const filteredLandmarks = useMemo(() => {
    const base = plottedPackLandmarkSet
      ? MAP_LANDMARKS.filter((l) => plottedPackLandmarkSet.has(l.id))
      : selectedTrailId
        ? activeTrailStories.map((story) => story.landmark)
        : pinFilter === 'All'
          ? MAP_LANDMARKS
          : MAP_LANDMARKS.filter((l) => l.category === pinFilter);
    return q ? base.filter((l) => matchesLandmarkQuery(l, q)) : base;
  }, [plottedPackLandmarkSet, selectedTrailId, activeTrailStories, pinFilter, q]);

  const filteredBoreholes = useMemo(
    () =>
      isPrinting || !q ? BGS_BOREHOLES : BGS_BOREHOLES.filter((bh) => matchesBoreholeQuery(bh, q)),
    [isPrinting, q]
  );

  const filteredStatutoryHeritage = useMemo(
    () =>
      isPrinting || !q
        ? STATUTORY_HERITAGE_RECORDS
        : STATUTORY_HERITAGE_RECORDS.filter((rec) => matchesStatutoryHeritageQuery(rec, q)),
    [isPrinting, q]
  );

  const matchingHistoricOverlays = useMemo(() => {
    if (!q) return [];
    return HISTORIC_OVERLAYS.filter((layer) => matchesHistoricOverlayQuery(layer, q));
  }, [q]);

  const matchingWmsOverlays = useMemo(() => {
    if (!q) return [];
    return GEOLOGY_WMS_OVERLAYS.filter((layer) => matchesGeologyWmsQuery(layer, q));
  }, [q]);

  const matchingAerialViews = useMemo(() => {
    if (!q) return [];
    return HISTORIC_AERIAL_VIEWS.filter((view) => matchesHistoricAerialViewQuery(view, q));
  }, [q]);

  const matchingLocalPlates = useMemo(() => {
    if (!q) return [];
    return Object.values(LOCAL_MAP_PLATES).filter((plate) => matchesLocalMapPlateQuery(plate, q));
  }, [q]);

  const totalMatchingLayersAndPlates =
    matchingHistoricOverlays.length +
    matchingWmsOverlays.length +
    matchingAerialViews.length +
    matchingLocalPlates.length;

  const selectedLandmark = useMemo(() => {
    return (
      filteredLandmarks.find((l) => l.id === selectedId) ??
      LANDMARK_BY_ID.get(selectedId) ??
      MAP_LANDMARKS[0]
    );
  }, [filteredLandmarks, selectedId]);

  selectedIdRef.current = selectedLandmark.id;
  filteredLandmarksRef.current = filteredLandmarks;

  const selectedGalleryItem = MAP_PLATES_BY_FILE.get(selectedLandmark.imageFile) ?? null;

  const secondaryImageFiles = selectedLandmark.secondaryImageFiles ?? [];
  const [galleryDataMod, setGalleryDataMod] = useState<GalleryDataModule | null>(
    () => cachedGalleryDataModule
  );
  const [secondaryPlatesLoading, setSecondaryPlatesLoading] = useState(false);
  const [secondaryPlatesError, setSecondaryPlatesError] = useState(false);
  const [secondaryPlatesRetryNonce, setSecondaryPlatesRetryNonce] = useState(0);

  useEffect(() => {
    void secondaryPlatesRetryNonce;
    if (inspectorTab !== 'plates' || secondaryImageFiles.length === 0 || galleryDataMod) {
      return;
    }
    let active = true;
    setSecondaryPlatesLoading(true);
    setSecondaryPlatesError(false);
    void import('../data/galleryData')
      .then((mod) => {
        cachedGalleryDataModule = mod;
        if (active) {
          setGalleryDataMod(mod);
        }
      })
      .catch(() => {
        if (active) {
          setSecondaryPlatesError(true);
        }
      })
      .finally(() => {
        if (active) {
          setSecondaryPlatesLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [inspectorTab, secondaryImageFiles.length, galleryDataMod, secondaryPlatesRetryNonce]);

  const secondaryGalleryItems = useMemo(() => {
    if (!galleryDataMod || secondaryImageFiles.length === 0) return [];
    const resolved: GalleryItem[] = [];
    for (const file of secondaryImageFiles) {
      const item = galleryDataMod.GALLERY_BY_FILE.get(file);
      if (item) resolved.push(item);
    }
    return resolved;
  }, [galleryDataMod, secondaryImageFiles]);

  const inspectorTabs = useMemo(() => {
    const tabs: Array<{ id: 'overview' | 'plates' | 'sources'; label: string }> = [
      { id: 'overview', label: 'Overview' },
    ];
    if (secondaryImageFiles.length > 0) {
      tabs.push({ id: 'plates', label: `Plates (${secondaryImageFiles.length})` });
    }
    tabs.push({ id: 'sources', label: `Sources (${selectedLandmark.sourceIds.length})` });
    return tabs;
  }, [secondaryImageFiles.length, selectedLandmark.sourceIds.length]);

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
      userLocation
        ? getWalkingDistanceFromOrigin(userLocation, selectedLandmark.lat, selectedLandmark.lon)
        : (LANDMARK_WALK_BY_ID.get(selectedLandmark.id) ??
          getWalkingDistanceFromHome(selectedLandmark.lat, selectedLandmark.lon)),
    [userLocation, selectedLandmark.id, selectedLandmark.lat, selectedLandmark.lon]
  );

  const nearestStop = useMemo(
    () => (userLocation ? findNearestStop(userLocation, filteredLandmarks) : null),
    [userLocation, filteredLandmarks]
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
    return userLocation
      ? getWalkingDistanceFromOrigin(userLocation, lm.lat, lm.lon)
      : getWalkingDistanceFromHome(lm.lat, lm.lon);
  }, [activeTourStop.landmarkId, userLocation]);

  const activeTourGalleryItems = useMemo(() => {
    return resolveMapPlateItems(activeTourStop.imageFiles);
  }, [activeTourStop]);

  const activeTourStopStory = useMemo(
    () => getStoryForLandmark(activeTourStop.landmarkId),
    [activeTourStop.landmarkId]
  );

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
      setSelectedTrailId(null);
      setMeasureMode('off');
      setMeasurePoints([]);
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

  const applyTourStopRef = useRef(applyTourStop);
  applyTourStopRef.current = applyTourStop;

  const handleToggleTour = useCallback(() => {
    if (tourActive) {
      setTourActive(false);
      setMobileTourNarrativeOpen(false);
      setRailMode('landmark');
    } else {
      setSelectedTrailId(null);
      setMeasureMode('off');
      setMeasurePoints([]);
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

  // Close Layers & Filters popover on outside pointerdown
  useEffect(() => {
    if (!layersPopoverOpen) return;
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (
        layersPopoverRef.current &&
        !layersPopoverRef.current.contains(target) &&
        !layersBtnRef.current?.contains(target) &&
        !comparisonBarRef.current?.contains(target)
      ) {
        setLayersPopoverOpen(false);
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [layersPopoverOpen]);

  // Allow Escape to dismiss Layers & Filters popover, Spiderfy, Measure Tool, or Guided Era Tour
  // (More menu Escape dismissal + focus restoration is managed in capture phase by useActionMenu)
  useEffect(() => {
    if (!layersPopoverOpen && !expandedClusterId && !tourActive && measureMode === 'off') {
      return;
    }
    const handleEscape = (event: globalThis.KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      if (document.querySelector('dialog[open]')) return;
      if (document.getElementById('global-archive-search-results')) return;
      event.preventDefault();
      if (layersPopoverOpen) {
        setLayersPopoverOpen(false);
        layersBtnRef.current?.focus();
      } else if (expandedClusterId) {
        setExpandedClusterId(null);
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
  }, [layersPopoverOpen, expandedClusterId, tourActive, measureMode, handleExitTour]);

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
      showBoreholes,
      showStatutoryHeritage,
      tileMode,
      wms: activeWmsIds,
      outline: showTerraceOutline,
      pinFilter,
      trail: selectedTrailId,
      tour: tourActive ? activeTourId : null,
      tourStep: tourActive ? tourStepIndex + 1 : null,
      lat: mapViewport.lat,
      lon: mapViewport.lon,
      zoom: mapViewport.zoom,
      pin: coordinatePin
        ? { lat: Number(coordinatePin.lat.toFixed(5)), lon: Number(coordinatePin.lon.toFixed(5)) }
        : null,
      spyglass: comparisonMode === 'spyglass' ? Math.round(spyglassLens.radius) : undefined,
    }),
    [
      baseLayerId,
      historicLayerId,
      historicOpacity,
      comparisonMode,
      splitPercent,
      showAerialViews,
      showBoreholes,
      showStatutoryHeritage,
      tileMode,
      activeWmsIds,
      showTerraceOutline,
      pinFilter,
      selectedTrailId,
      tourActive,
      activeTourId,
      tourStepIndex,
      mapViewport.lat,
      mapViewport.lon,
      mapViewport.zoom,
      coordinatePin,
      spyglassLens.radius,
    ]
  );

  const serializeMapParamsKey = useCallback((params?: MapUrlParams): string => {
    const base = params?.base ?? 'osm';
    const historic = params?.historic ?? 'nls-6inch';
    const opacity = params?.opacity ?? DEFAULT_HISTORIC_OPACITY;
    const mode = params?.comparisonMode ?? 'fade';
    const split = params?.splitPercent ?? DEFAULT_SPLIT_PERCENT;
    const aerial = params?.showAerialViews ?? false;
    const boreholes = params?.showBoreholes ?? false;
    const heritage = params?.showStatutoryHeritage ?? false;
    const tiles = params?.tileMode ?? 'live';
    const wms = [...(params?.wms ?? [])].sort().join(',');
    const outline = params?.outline ?? true;
    const pinFilterVal = params?.pinFilter ?? 'All';
    const trail = params?.trail ?? '';
    const tour = params?.tour ?? '';
    const tourStep = tour ? (params?.tourStep ?? 1) : '';
    const lat = params?.lat != null ? params.lat.toFixed(5) : CORRIDOR_CENTER.lat.toFixed(5);
    const lon = params?.lon != null ? params.lon.toFixed(5) : CORRIDOR_CENTER.lon.toFixed(5);
    const zoom = params?.zoom ?? CORRIDOR_CENTER.zoom;
    const pin = params?.pin ? `${params.pin.lat.toFixed(5)},${params.pin.lon.toFixed(5)}` : '';
    const spyglass = mode === 'spyglass' ? (params?.spyglass ?? 120) : '';
    return `${base}|${historic}|${opacity}|${mode}|${split}|${aerial}|${boreholes}|${heritage}|${tiles}|${wms}|${outline}|${pinFilterVal}|${trail}|${tour}|${tourStep}|${lat}|${lon}|${zoom}|${pin}|${spyglass}`;
  }, []);

  const serializeDiscreteMapParamsKey = useCallback((params?: MapUrlParams): string => {
    const trail = params?.trail ?? '';
    const tour = params?.tour ?? '';
    const tourStep = tour ? (params?.tourStep ?? 1) : '';
    return `${trail}|${tour}|${tourStep}`;
  }, []);

  // Sync map layer/tour state back to URL hash via App.tsx
  const mapParamsSyncMountedRef = useRef(false);
  const lastEmittedMapKeyRef = useRef<string>(serializeMapParamsKey(initialMapParams));
  const lastEmittedDiscreteMapKeyRef = useRef<string>(
    serializeDiscreteMapParamsKey(initialMapParams)
  );
  const suppressOutboundSyncRef = useRef(false);

  // Reactively apply external initialMapParams updates (e.g. Global Search tour hits, browser Back/Forward)
  const inboundSyncMountedRef = useRef(false);
  const lastInboundMapKeyRef = useRef<string>(serializeMapParamsKey(initialMapParams));
  const hadExplicitCoordsRef = useRef<boolean>(
    initialMapParams?.lat != null && initialMapParams?.lon != null
  );
  useEffect(() => {
    if (!inboundSyncMountedRef.current) {
      inboundSyncMountedRef.current = true;
      return;
    }
    const incomingKey = serializeMapParamsKey(initialMapParams);
    if (incomingKey === lastInboundMapKeyRef.current) {
      return;
    }
    lastInboundMapKeyRef.current = incomingKey;
    if (incomingKey === lastEmittedMapKeyRef.current) {
      return;
    }
    suppressOutboundSyncRef.current = true;
    lastEmittedMapKeyRef.current = incomingKey;
    lastEmittedDiscreteMapKeyRef.current = serializeDiscreteMapParamsKey(initialMapParams);

    const incomingTourId = initialMapParams?.tour;
    const matchedTour = incomingTourId
      ? GUIDED_TOURS.find((t) => t.id === incomingTourId)
      : undefined;

    if (matchedTour) {
      const requestedStep = initialMapParams?.tourStep ?? 1;
      const clampedIndex = Math.max(0, Math.min(matchedTour.stops.length - 1, requestedStep - 1));
      setTourActive(true);
      setRailMode('tour');
      applyTourStopRef.current(clampedIndex, matchedTour.id);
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
      if (initialMapParams?.showBoreholes !== undefined) {
        setShowBoreholes(initialMapParams.showBoreholes);
      }
      if (initialMapParams?.showStatutoryHeritage !== undefined) {
        setShowStatutoryHeritage(initialMapParams.showStatutoryHeritage);
      }
      if (initialMapParams?.tileMode !== undefined) {
        setTileMode(initialMapParams.tileMode);
      }
      if (initialMapParams?.wms !== undefined) setActiveWmsIds([...initialMapParams.wms]);
      if (initialMapParams?.outline !== undefined) setShowTerraceOutline(initialMapParams.outline);
      if (initialMapParams?.pinFilter !== undefined) setPinFilter(initialMapParams.pinFilter);
      if (initialMapParams?.trail !== undefined) setSelectedTrailId(initialMapParams.trail);
    } else {
      setTourActive(false);
      setRailMode('landmark');
      setBaseLayerId(initialMapParams?.base ?? 'osm');
      setHistoricLayerId(initialMapParams?.historic ?? 'nls-6inch');
      setHistoricOpacity(initialMapParams?.opacity ?? DEFAULT_HISTORIC_OPACITY);
      setComparisonMode(initialMapParams?.comparisonMode ?? 'fade');
      setSplitPercent(initialMapParams?.splitPercent ?? DEFAULT_SPLIT_PERCENT);
      setShowAerialViews(initialMapParams?.showAerialViews ?? false);
      setShowBoreholes(initialMapParams?.showBoreholes ?? false);
      setShowStatutoryHeritage(initialMapParams?.showStatutoryHeritage ?? false);
      setTileMode(initialMapParams?.tileMode ?? 'live');
      setActiveWmsIds(initialMapParams?.wms ? [...initialMapParams.wms] : []);
      setShowTerraceOutline(initialMapParams?.outline ?? true);
      setPinFilter(initialMapParams?.pinFilter ?? 'All');
      setSelectedTrailId(initialMapParams?.trail ?? null);
    }

    if (initialMapParams?.pin) {
      setCoordinatePin(
        buildCoordinatePinFromLatLon(initialMapParams.pin.lat, initialMapParams.pin.lon)
      );
    } else if (initialMapParams?.pin === null || initialMapParams?.pin === undefined) {
      setCoordinatePin(null);
    }
    if (typeof initialMapParams?.spyglass === 'number') {
      const nextRadius = initialMapParams.spyglass;
      setSpyglassLens((prev) =>
        prev.radius === nextRadius ? prev : { ...prev, radius: nextRadius }
      );
    }

    if (initialMapParams?.lat != null && initialMapParams?.lon != null) {
      hadExplicitCoordsRef.current = true;
      const nextLat = Number(initialMapParams.lat.toFixed(5));
      const nextLon = Number(initialMapParams.lon.toFixed(5));
      const nextZoom = initialMapParams.zoom ?? CORRIDOR_CENTER.zoom;
      setMapViewport({ lat: nextLat, lon: nextLon, zoom: nextZoom });
      const map = mapInstanceRef.current;
      if (map && typeof map.setView === 'function') {
        map.setView([nextLat, nextLon], nextZoom, { animate: false });
      }
    } else if (hadExplicitCoordsRef.current) {
      hadExplicitCoordsRef.current = false;
      if (!matchedTour) {
        setMapViewport({
          lat: CORRIDOR_CENTER.lat,
          lon: CORRIDOR_CENTER.lon,
          zoom: CORRIDOR_CENTER.zoom,
        });
        const map = mapInstanceRef.current;
        if (map && typeof map.setView === 'function') {
          map.setView([CORRIDOR_CENTER.lat, CORRIDOR_CENTER.lon], CORRIDOR_CENTER.zoom, {
            animate: false,
          });
        }
      }
    }
  }, [initialMapParams, serializeMapParamsKey, serializeDiscreteMapParamsKey]);

  useEffect(() => {
    if (!onMapStateChange || !isActive) return;
    const currentParams = buildCurrentMapUrlParams();
    const currentKey = serializeMapParamsKey(currentParams);
    const currentDiscreteKey = serializeDiscreteMapParamsKey(currentParams);
    if (!mapParamsSyncMountedRef.current) {
      mapParamsSyncMountedRef.current = true;
      lastEmittedMapKeyRef.current = currentKey;
      lastEmittedDiscreteMapKeyRef.current = currentDiscreteKey;
      return;
    }
    if (suppressOutboundSyncRef.current) {
      suppressOutboundSyncRef.current = false;
      lastEmittedMapKeyRef.current = currentKey;
      lastEmittedDiscreteMapKeyRef.current = currentDiscreteKey;
      return;
    }
    if (currentKey === lastEmittedMapKeyRef.current) {
      return;
    }
    const isDiscreteChange = currentDiscreteKey !== lastEmittedDiscreteMapKeyRef.current;
    lastEmittedMapKeyRef.current = currentKey;
    lastEmittedDiscreteMapKeyRef.current = currentDiscreteKey;
    onMapStateChange(currentParams, !isDiscreteChange);
  }, [
    buildCurrentMapUrlParams,
    serializeMapParamsKey,
    serializeDiscreteMapParamsKey,
    onMapStateChange,
    isActive,
  ]);

  // Switch to cached local archival plates automatically when going offline
  useEffect(() => {
    if (!isOnline && tileMode === 'live') {
      setTileMode('local');
    }
  }, [isOnline, tileMode]);

  // Configurable GPS proximity arrival detector with exit hysteresis (+30m) and opt-in Hands-Free Audio
  useEffect(() => {
    if (!isTrackingGps || !userLocation) {
      setArrivalBannerStop(null);
      return;
    }

    const exitHysteresisMeters = geofenceRadius + 30;

    // Re-arm any previously dismissed stop once the walker moves beyond hysteresis threshold
    for (const suppressedId of Array.from(suppressedArrivalIdsRef.current)) {
      const lm = LANDMARK_BY_ID.get(suppressedId);
      if (lm) {
        const dist = computeDistanceMeters(userLocation.lat, userLocation.lon, lm.lat, lm.lon);
        if (dist > exitHysteresisMeters) {
          suppressedArrivalIdsRef.current.delete(suppressedId);
        }
      }
    }

    if (
      nearestStop &&
      nearestStop.walk.meters <= geofenceRadius &&
      !suppressedArrivalIdsRef.current.has(nearestStop.stop.id)
    ) {
      setArrivalBannerStop((prev) =>
        prev?.stop.id === nearestStop.stop.id && prev.walk.meters === nearestStop.walk.meters
          ? prev
          : nearestStop
      );

      if (
        handsFreeAudio &&
        audioTour?.speechAvailable &&
        !audioPlaybackRef.current?.isPlaying &&
        !autoPlayedStopIdsRef.current.has(nearestStop.stop.id)
      ) {
        const arrivalStory = getStoryForLandmark(nearestStop.stop.id);
        const matchedTourStop = (() => {
          for (const tour of GUIDED_TOURS) {
            const stop = tour.stops.find((s) => s.landmarkId === nearestStop.stop.id);
            if (stop) return { tourId: tour.id, stopId: stop.id };
          }
          return null;
        })();
        if (arrivalStory) {
          autoPlayedStopIdsRef.current.add(nearestStop.stop.id);
          const trailQueue = getStoriesForAdventure(arrivalStory.adventureId).map((s) => s.id);
          audioTour.playStory(arrivalStory, trailQueue);
          setLiveStatus(
            `Hands-Free Audio started for ${nearestStop.stop.shortTitle} (${nearestStop.walk.meters} m away).`
          );
        } else if (matchedTourStop) {
          autoPlayedStopIdsRef.current.add(nearestStop.stop.id);
          void audioTour.playGuidedStop(matchedTourStop.tourId, matchedTourStop.stopId);
          setLiveStatus(
            `Hands-Free Audio started for ${nearestStop.stop.shortTitle} (${nearestStop.walk.meters} m away).`
          );
        }
      }
      return;
    }

    setArrivalBannerStop((prev) => {
      if (!prev) return null;
      const dist = computeDistanceMeters(
        userLocation.lat,
        userLocation.lon,
        prev.stop.lat,
        prev.stop.lon
      );
      return dist > exitHysteresisMeters ? null : prev;
    });
  }, [isTrackingGps, userLocation, nearestStop, geofenceRadius, handsFreeAudio, audioTour]);

  const handleJumpToCoordinate = useCallback((parsed: ParsedCoordinateQuery) => {
    setCoordinatePin(parsed);
    setCopiedPinLink(false);
    osgbReadoutRef.current?.setCoords(parsed.lat, parsed.lon);
    setMapView(mapInstanceRef.current, parsed.lat, parsed.lon, parsed.recommendedZoom);
    setLiveStatus(`Jumped to ${parsed.displayLabel}.`);
  }, []);

  const copyWithFeedback = useCallback(
    async (
      text: string,
      setCopied: (value: boolean) => void,
      setFailed: (value: boolean) => void,
      failureMessage: string
    ) => {
      const ok = await copyTextToClipboard(text);
      if (ok) {
        setFailed(false);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1800);
      } else {
        setFailed(true);
        setLiveStatus(failureMessage);
        window.setTimeout(() => setFailed(false), 2200);
      }
    },
    []
  );

  const focusMapRecord = useCallback(
    (lat: number, lon: number, statusMessage: string, zoom = 17) => {
      setMapView(mapInstanceRef.current, lat, lon, zoom);
      mapWrapperRef.current?.scrollIntoView?.({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'nearest',
      });
      setLiveStatus(statusMessage);
    },
    []
  );

  const handleCopyCoordinatePinLink = useCallback(async () => {
    if (!coordinatePin || typeof window === 'undefined') return;
    const hash = buildHashState({
      tab: 'map',
      cat: 'All',
      img: null,
      map: {
        ...buildCurrentMapUrlParams(),
        lat: Number(coordinatePin.lat.toFixed(5)),
        lon: Number(coordinatePin.lon.toFixed(5)),
        zoom: coordinatePin.recommendedZoom,
        opacity: historicOpacityRef.current,
        pin: {
          lat: Number(coordinatePin.lat.toFixed(5)),
          lon: Number(coordinatePin.lon.toFixed(5)),
        },
      },
    });
    const url = `${window.location.origin}${window.location.pathname}${hash}`;
    await copyWithFeedback(
      url,
      setCopiedPinLink,
      setCopyPinLinkFailed,
      'Could not copy link to clipboard.'
    );
  }, [coordinatePin, buildCurrentMapUrlParams, copyWithFeedback]);

  // Render temporary coordinate lookup pin on dedicated Leaflet LayerGroup
  useEffect(() => {
    const group = coordinatePinLayerRef.current;
    if (!group) return;
    group.clearLayers();
    if (!coordinatePin) return;

    const icon = L.divIcon({
      className: 'coordinate-lookup-pin',
      html: `<div style="width:18px;height:18px;border-radius:9999px;background:${ARCHIVAL_PALETTE.potteriesBrick};border:3px solid ${ARCHIVAL_PALETTE.paperBg};box-shadow:0 2px 8px rgba(30,28,26,0.45);"></div>`,
      iconSize: [18, 18],
      iconAnchor: [9, 9],
    });
    const marker = L.marker([coordinatePin.lat, coordinatePin.lon], {
      icon,
      title: coordinatePin.displayLabel,
    });
    marker.addTo(group);
  }, [coordinatePin]);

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
      await copyWithFeedback(
        url,
        landmarkIdOverride ? setCopiedInspectorLink : setCopiedMapLink,
        landmarkIdOverride ? setCopyInspectorLinkFailed : setCopyMapLinkFailed,
        'Could not copy link to clipboard.'
      );
    },
    [selectedLandmark.id, buildCurrentMapUrlParams, copyWithFeedback]
  );

  const handleToggleWms = useCallback((id: GeologyWmsOverlay['id']) => {
    setActiveWmsIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const handleSelectLandmark = useCallback(
    (landmark: MapLandmark, options?: { scrollAndFocus?: boolean }) => {
      lastInternalLandmarkIdRef.current = landmark.id;
      setSelectedId(landmark.id);
      updateRovingMarkerId(landmark.id);
      setRailMode('landmark');
      setLiveStatus(`Selected ${landmark.title} (${landmark.era}). Details updated.`);
      onSelectLandmarkId?.(landmark.id);
      if (options?.scrollAndFocus) {
        setInspectorFocusRequest((n) => n + 1);
      }
      const map = mapInstanceRef.current;
      setMapView(
        map,
        landmark.lat,
        landmark.lon,
        Math.max(map?.getZoom?.() ?? CORRIDOR_CENTER.zoom, 16)
      );
    },
    [onSelectLandmarkId, updateRovingMarkerId]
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
    lastInternalLandmarkIdRef.current = null;
    setSelectedId(target.id);
    onSelectLandmarkId?.(null);
    setMapView(
      mapInstanceRef.current,
      CORRIDOR_CENTER.lat,
      CORRIDOR_CENTER.lon,
      CORRIDOR_CENTER.zoom
    );
  }, [onSelectLandmarkId]);

  // Initialize Leaflet map once
  useEffect(() => {
    if (isPrinting || !mapContainerRef.current || mapInstanceRef.current) return;

    const { lat: initialLat, lon: initialLon, zoom: initialZoom } = initialViewportRef.current;

    const map = L.map(mapContainerRef.current, {
      center: [initialLat, initialLon],
      zoom: initialZoom,
      minZoom: 13,
      maxZoom: 20,
      scrollWheelZoom: true,
    });

    mapInstanceRef.current = map;
    if (typeof map.createPane === 'function') {
      const basePane = map.createPane(COMPARISON_BASE_PANE);
      if (basePane) basePane.style.zIndex = '210';
      const historicPane = map.createPane(COMPARISON_HISTORIC_PANE);
      if (historicPane) historicPane.style.zIndex = '220';
      const wmsPane = map.createPane(COMPARISON_WMS_PANE);
      if (wmsPane) wmsPane.style.zIndex = '230';
    }
    outlineLayerRef.current = L.layerGroup().addTo(map);
    walkthroughRouteLayerRef.current = L.layerGroup().addTo(map);
    measureLayerRef.current = L.layerGroup().addTo(map);
    aerialLayerRef.current = L.layerGroup().addTo(map);
    boreholesLayerRef.current = L.layerGroup().addTo(map);
    statutoryHeritageLayerRef.current = L.layerGroup().addTo(map);
    spiderfyLayerRef.current = L.layerGroup().addTo(map);
    userLocationLayerRef.current = L.layerGroup().addTo(map);
    coordinatePinLayerRef.current = L.layerGroup().addTo(map);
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
      const zoom = map.getZoom?.();
      if (center) {
        cancelPointerRaf();
        osgbReadoutRef.current?.setCoords(center.lat, center.lng);
        const nextLat = Number(center.lat.toFixed(5));
        const nextLon = Number(center.lng.toFixed(5));
        const nextZoom = Number.isFinite(zoom) ? Math.round(zoom as number) : CORRIDOR_CENTER.zoom;
        setMapViewport((prev) =>
          prev.lat === nextLat && prev.lon === nextLon && prev.zoom === nextZoom
            ? prev
            : { lat: nextLat, lon: nextLon, zoom: nextZoom }
        );
      }
    };
    const handleZoomEnd = () => {
      const z = map.getZoom?.();
      if (typeof z === 'number' && Number.isFinite(z)) {
        setMapZoom(Math.round(z));
        setExpandedClusterId(null);
      }
    };
    const handleDragStart = () => {
      if (isTrackingGpsRef.current) {
        setGpsFollowPaused(true);
      }
    };
    const handleMapClick = (e: L.LeafletMouseEvent) => {
      if (!e?.latlng) return;
      if (measureModeRef.current !== 'off') {
        setMeasurePoints((prev) => [...prev, [e.latlng.lat, e.latlng.lng]]);
        return;
      }
      const nextPin = buildCoordinatePinFromLatLon(e.latlng.lat, e.latlng.lng);
      setCoordinatePin(nextPin);
      setCopiedPinLink(false);
      osgbReadoutRef.current?.setCoords(nextPin.lat, nextPin.lon);
      setLiveStatus(`Dropped inspection pin at ${nextPin.displayLabel}.`);
    };
    map.on?.('mousemove', handleMouseMove);
    map.on?.('moveend', handleMoveEnd);
    map.on?.('zoomend', handleZoomEnd);
    map.on?.('dragstart', handleDragStart);
    map.on?.('click', handleMapClick);

    return () => {
      cancelPointerRaf();
      map.off?.('mousemove', handleMouseMove);
      map.off?.('moveend', handleMoveEnd);
      map.off?.('zoomend', handleZoomEnd);
      map.off?.('dragstart', handleDragStart);
      map.off?.('click', handleMapClick);
      wmsLayersRef.current.clear();
      baseTileRef.current = null;
      historicTileRef.current = null;
      outlineLayerRef.current = null;
      walkthroughRouteLayerRef.current = null;
      measureLayerRef.current = null;
      aerialLayerRef.current = null;
      boreholesLayerRef.current = null;
      statutoryHeritageLayerRef.current = null;
      spiderfyLayerRef.current = null;
      userLocationLayerRef.current = null;
      coordinatePinLayerRef.current = null;
      markersLayerRef.current = null;
      markerByIdRef.current.clear();
      clusterMarkerByIdRef.current.clear();
      prevSpiderfyKeyRef.current = '';
      mountedInteractiveNodesRef.current = [];
      clusterByLandmarkIdRef.current.clear();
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
          updateRovingMarkerId(stops[0].landmarkId);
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
    [onSelectTrail, updateRovingMarkerId]
  );

  const stopGpsTracking = useCallback((clearMarker = true) => {
    if (
      watchIdRef.current !== null &&
      typeof navigator !== 'undefined' &&
      navigator.geolocation &&
      typeof navigator.geolocation.clearWatch === 'function'
    ) {
      navigator.geolocation.clearWatch(watchIdRef.current);
    }
    watchIdRef.current = null;
    lastGpsFixRef.current = null;
    consecutiveGpsErrorsRef.current = 0;
    autoPlayedStopIdsRef.current.clear();
    setIsTrackingGps(false);
    setIsLocating(false);
    setGpsFollowPaused(false);
    if (clearMarker) {
      userLocationLayerRef.current?.clearLayers();
      setUserLocation(null);
    }
  }, []);

  // Automatically release GPS watch on tab switch, print mode, or unmount
  useEffect(() => {
    if (!isActive || isPrinting) {
      if (watchIdRef.current !== null || isTrackingGpsRef.current) {
        stopGpsTracking(true);
      }
    }
  }, [isActive, isPrinting, stopGpsTracking]);

  useEffect(() => {
    return () => {
      stopGpsTracking(false);
    };
  }, [stopGpsTracking]);

  const applyGpsPosition = useCallback((position: GeolocationPosition) => {
    consecutiveGpsErrorsRef.current = 0;
    setIsLocating(false);
    const { latitude, longitude, accuracy, heading } = position.coords;
    const validHeading = typeof heading === 'number' && Number.isFinite(heading) ? heading : null;
    const prevFix = lastGpsFixRef.current;
    if (prevFix && computeDistanceMeters(prevFix.lat, prevFix.lon, latitude, longitude) < 10) {
      return;
    }
    lastGpsFixRef.current = { lat: latitude, lon: longitude };
    setUserLocation({ lat: latitude, lon: longitude, accuracy, heading: validHeading });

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
        icon: createUserLocationIcon(validHeading),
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
    if (!gpsFollowPausedRef.current) {
      setMapView(map, latitude, longitude, Math.max(map?.getZoom?.() ?? 16, 16));
    }
    osgbReadoutRef.current?.setCoords(latitude, longitude);
    const accNote = Number.isFinite(accuracy) ? ` (±${Math.round(accuracy)} m)` : '';
    setLocationStatus(
      userGridRef
        ? `Showing your location on the map — OS Grid ${userGridRef}${accNote}.`
        : `Showing your location on the map${accNote}.`
    );
  }, []);

  const handleLocateMe = useCallback(() => {
    if (isTrackingGpsRef.current) {
      stopGpsTracking(true);
      setLocationStatus('Live GPS walking mode stopped.');
      return;
    }

    if (
      typeof navigator === 'undefined' ||
      !navigator.geolocation ||
      (typeof navigator.geolocation.watchPosition !== 'function' &&
        typeof navigator.geolocation.getCurrentPosition !== 'function')
    ) {
      setLocationStatus(
        'Location isn’t available in this browser — you can still explore every Bucknall stop freely.'
      );
      return;
    }

    setIsLocating(true);
    setGpsFollowPaused(false);
    autoPlayedStopIdsRef.current.clear();
    setLocationStatus('Finding your location…');

    const isWatching = typeof navigator.geolocation.watchPosition === 'function';
    consecutiveGpsErrorsRef.current = 0;

    const onError = (error: GeolocationPositionError) => {
      if (error && error.code === 1) {
        stopGpsTracking(true);
        setLocationStatus(
          'Location access was declined — enable location in your browser settings if you’d like to see yourself on the map.'
        );
        return;
      }
      consecutiveGpsErrorsRef.current += 1;
      if (!isWatching || consecutiveGpsErrorsRef.current >= 3) {
        stopGpsTracking(false);
        setLocationStatus(
          'Couldn’t determine your location right now — you can still browse all stops on the map.'
        );
      } else {
        setIsLocating(false);
        setLocationStatus('Waiting for a clearer GPS signal — live walking mode is still active.');
      }
    };

    const geoOptions: PositionOptions = {
      enableHighAccuracy: true,
      timeout: 8000,
      maximumAge: 15000,
    };

    if (isWatching) {
      setIsTrackingGps(true);
      watchIdRef.current = navigator.geolocation.watchPosition(
        applyGpsPosition,
        onError,
        geoOptions
      );
    } else {
      navigator.geolocation.getCurrentPosition(applyGpsPosition, onError, geoOptions);
    }
  }, [applyGpsPosition, stopGpsTracking]);

  const handleRecenterOnUser = useCallback(() => {
    if (!userLocation) return;
    setGpsFollowPaused(false);
    const map = mapInstanceRef.current;
    setMapView(map, userLocation.lat, userLocation.lon, Math.max(map?.getZoom?.() ?? 16, 16));
  }, [userLocation]);

  // Auto-start Guided Era Tour when launched from Explore "Start Guided Walk"
  const autoStartHandledRef = useRef(false);
  useEffect(() => {
    if (!autoStartTour) {
      autoStartHandledRef.current = false;
      return;
    }
    if (isActive && !isPrinting && !autoStartHandledRef.current) {
      autoStartHandledRef.current = true;
      setSelectedTrailId(null);
      onSelectTrail?.(null);
      setTourActive(true);
      setRailMode('tour');
      applyTourStop(0);
    }
  }, [autoStartTour, isActive, isPrinting, applyTourStop, onSelectTrail]);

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

  const prevFocusedItemIdRef = useRef<string | null | undefined>(focusedItemId);

  // Focus & center map when navigated from global search or URL #tab=map&item=<landmark_id>
  useEffect(() => {
    const prevFocusedItemId = prevFocusedItemIdRef.current;
    prevFocusedItemIdRef.current = focusedItemId;

    if (isPrinting || !isActive) return;

    if (!focusedItemId) {
      if (prevFocusedItemId && !tourActive) {
        setSelectedId(MAP_LANDMARKS[0].id);
        updateRovingMarkerId(MAP_LANDMARKS[0].id);
        setRailMode('landmark');
      }
      return;
    }

    if (focusedItemId.startsWith('map-aerial-')) {
      const aerialId = focusedItemId.slice('map-aerial-'.length);
      const aerial = HISTORIC_AERIAL_VIEWS.find((view) => view.id === aerialId);
      if (!aerial) return;
      setTourActive(false);
      setShowAerialViews(true);
      setLiveStatus(`Focused historic aerial view: ${aerial.title} (${aerial.year}).`);
      setMapView(mapInstanceRef.current, aerial.lat, aerial.lon, 16);
      return;
    }

    if (focusedItemId.startsWith('bgs-borehole-')) {
      const bh = BGS_BOREHOLES.find((entry) => getBoreholeRecordId(entry.id) === focusedItemId);
      if (!bh) return;
      setTourActive(false);
      setShowBoreholes(true);
      setLiveStatus(`Focused BGS borehole: ${bh.id} (${bh.year}) — ${bh.series}.`);
      setMapView(mapInstanceRef.current, bh.lat, bh.lon, 17);
      const existingMarker = boreholeMarkersByIdRef.current.get(bh.id);
      if (existingMarker) {
        pendingOverlayPopupIdRef.current = null;
        existingMarker.openPopup?.();
      } else {
        pendingOverlayPopupIdRef.current = focusedItemId;
      }
      return;
    }

    if (focusedItemId.startsWith('statutory-heritage-')) {
      const rec = STATUTORY_HERITAGE_RECORDS.find(
        (entry) => getStatutoryHeritageRecordId(entry.id) === focusedItemId
      );
      if (!rec) return;
      setTourActive(false);
      setShowStatutoryHeritage(true);
      setLiveStatus(`Focused statutory heritage: ${rec.name} (${rec.designation}).`);
      setMapView(mapInstanceRef.current, rec.lat, rec.lon, 17);
      const existingMarker = statutoryHeritageMarkersByIdRef.current.get(rec.id);
      if (existingMarker) {
        pendingOverlayPopupIdRef.current = null;
        existingMarker.openPopup?.();
      } else {
        pendingOverlayPopupIdRef.current = focusedItemId;
      }
      return;
    }

    const landmark = LANDMARK_BY_ID.get(focusedItemId);
    if (!landmark) return;

    if (lastInternalLandmarkIdRef.current === focusedItemId) {
      lastInternalLandmarkIdRef.current = null;
      return;
    }

    setTourActive(false);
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
    updateRovingMarkerId(landmark.id);
    setRailMode('landmark');
    setLiveStatus(`Selected ${landmark.title} (${landmark.era}). Details updated.`);
    if (focusRequestNonce > 0) {
      setInspectorFocusRequest((n) => n + 1);
    }

    if (hasExplicitInitialViewportRef.current) {
      hasExplicitInitialViewportRef.current = false;
      return;
    }

    const map = mapInstanceRef.current;
    setMapView(
      map,
      landmark.lat,
      landmark.lon,
      Math.max(map?.getZoom?.() ?? CORRIDOR_CENTER.zoom, 16)
    );
  }, [focusedItemId, focusRequestNonce, isPrinting, isActive, tourActive, updateRovingMarkerId]);

  const historicOpacityRef = useRef(historicOpacity);
  historicOpacityRef.current = historicOpacity;
  const comparisonModeRef = useRef(comparisonMode);
  comparisonModeRef.current = comparisonMode;
  const splitPercentRef = useRef(splitPercent);
  splitPercentRef.current = splitPercent;
  const spyglassLensRef = useRef(spyglassLens);
  spyglassLensRef.current = spyglassLens;
  const isClippedComparison = comparisonMode === 'split' || comparisonMode === 'spyglass';
  const isSideBySide = comparisonMode === 'side-by-side';
  const isHistoricVisible = isClippedComparison || isSideBySide || historicOpacity > 0;
  const rightMapContainerRef = useRef<HTMLDivElement | null>(null);
  const rightMapInstanceRef = useRef<L.Map | null>(null);
  const rightBaseTileRef = useRef<HistoricOverlayInstance | null>(null);
  const rightOverlaysGroupRef = useRef<L.LayerGroup | null>(null);
  const rightWmsLayersRef = useRef<Map<string, L.TileLayer.WMS>>(new Map());
  const isSyncingMapsRef = useRef(false);
  const [rightMapReady, setRightMapReady] = useState(false);

  const handlePreviewOpacity = useCallback((next: number) => {
    historicOpacityRef.current = next;
    const layer = historicTileRef.current;
    if (layer && comparisonModeRef.current === 'fade') {
      setHistoricLayerOpacity(layer, next / 100);
    }
  }, []);

  const handleCommitOpacity = useCallback((next: number) => {
    historicOpacityRef.current = next;
    setHistoricOpacity(next);
  }, []);

  const applyHistoricSplitClip = useCallback(
    (pctOverride?: number, spyglassOverride?: SpyglassLensCoords) => {
      applySplitClipToLayer(
        historicTileRef.current,
        mapInstanceRef.current,
        comparisonModeRef.current,
        pctOverride ?? splitPercentRef.current,
        spyglassOverride ?? spyglassLensRef.current
      );
    },
    []
  );

  const handlePreviewSpyglass = useCallback(
    (nextLens: SpyglassLensCoords) => {
      spyglassLensRef.current = nextLens;
      applyHistoricSplitClip(undefined, nextLens);
    },
    [applyHistoricSplitClip]
  );

  const [mapViewportSize, setMapViewportSize] = useState<{ width: number; height: number }>({
    width: 640,
    height: 480,
  });

  const [spyglassBottomSafeInset, setSpyglassBottomSafeInset] = useState(0);
  const [isStackedSideBySide, setIsStackedSideBySide] = useState(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(max-width: 639px)').matches
      : false
  );

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return undefined;
    const mql = window.matchMedia('(max-width: 639px)');
    const syncStacked = () => setIsStackedSideBySide(mql.matches);
    syncStacked();
    mql.addEventListener?.('change', syncStacked);
    window.addEventListener('resize', syncStacked);
    return () => {
      mql.removeEventListener?.('change', syncStacked);
      window.removeEventListener('resize', syncStacked);
    };
  }, []);

  const readLiveSpyglassBottomSafeInset = useCallback((): number => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return 0;
    if (window.innerWidth >= 768) return 0;
    const raw = getComputedStyle(document.documentElement)
      .getPropertyValue('--mobile-bottom-nav-height')
      .trim();
    const parsed = Number.parseFloat(raw);
    const navHeight = Number.isFinite(parsed) && parsed > 0 ? Math.ceil(parsed) : 0;
    if (navHeight <= 0) return 0;
    const rect = mapWrapperRef.current?.getBoundingClientRect();
    if (rect && rect.height > 0) {
      const visibleBottom = window.innerHeight - navHeight;
      const overlap = Math.max(0, Math.ceil(rect.bottom - visibleBottom));
      return Math.max(navHeight, overlap);
    }
    return navHeight;
  }, []);

  useEffect(() => {
    const el = mapWrapperRef.current;
    if (!el || typeof window === 'undefined') return undefined;
    const syncSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setMapViewportSize((prev) =>
          prev.width === Math.round(rect.width) && prev.height === Math.round(rect.height)
            ? prev
            : { width: Math.round(rect.width), height: Math.round(rect.height) }
        );
      }
      const nextSafeInset = readLiveSpyglassBottomSafeInset();
      setSpyglassBottomSafeInset((prev) => (prev === nextSafeInset ? prev : nextSafeInset));
    };
    syncSize();
    window.addEventListener('resize', syncSize);
    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(syncSize);
      observer.observe(el);
    }
    return () => {
      window.removeEventListener('resize', syncSize);
      observer?.disconnect();
    };
  }, [readLiveSpyglassBottomSafeInset]);

  const spyglassPresets = useMemo(
    () =>
      getResponsiveSpyglassPresets(
        mapViewportSize.width,
        mapViewportSize.height,
        spyglassBottomSafeInset
      ),
    [mapViewportSize.width, mapViewportSize.height, spyglassBottomSafeInset]
  );

  const handleSelectSpyglassPreset = useCallback(
    (radius: number) => {
      const rect = mapWrapperRef.current?.getBoundingClientRect();
      const width = rect && rect.width > 0 ? rect.width : mapViewportSize.width;
      const height = rect && rect.height > 0 ? rect.height : mapViewportSize.height;
      const bottomSafeInset = readLiveSpyglassBottomSafeInset();
      const next = clampSpyglassLens(
        {
          ...spyglassLensRef.current,
          radius,
        },
        width,
        height,
        bottomSafeInset
      );
      spyglassLensRef.current = next;
      setSpyglassLens(next);
      applyHistoricSplitClip(undefined, next);
    },
    [
      applyHistoricSplitClip,
      mapViewportSize.height,
      mapViewportSize.width,
      readLiveSpyglassBottomSafeInset,
    ]
  );

  const centerSpyglassLensInViewport = useCallback((): boolean => {
    const rect = mapWrapperRef.current?.getBoundingClientRect();
    const width = rect && rect.width > 0 ? rect.width : mapViewportSize.width;
    const height = rect && rect.height > 0 ? rect.height : mapViewportSize.height;
    if (width <= 0 || height <= 0) {
      return false;
    }
    const bottomSafeInset = readLiveSpyglassBottomSafeInset();
    const presets = getResponsiveSpyglassPresets(width, height, bottomSafeInset);
    const mediumRadius = presets[1].radius;
    const currentRadius = spyglassLensRef.current.radius;
    const nextRadius =
      currentRadius === 120 || currentRadius > presets[2].radius ? mediumRadius : currentRadius;
    const centered = clampSpyglassLens(
      {
        x: Math.round(width / 2),
        y: Math.round((height - bottomSafeInset) / 2),
        radius: nextRadius,
      },
      width,
      height,
      bottomSafeInset
    );
    spyglassLensRef.current = centered;
    setSpyglassLens(centered);
    applyHistoricSplitClip(undefined, centered);
    return rect !== undefined && rect.width > 0 && rect.height > 0;
  }, [
    applyHistoricSplitClip,
    mapViewportSize.height,
    mapViewportSize.width,
    readLiveSpyglassBottomSafeInset,
  ]);

  const prevComparisonModeRef = useRef<ComparisonMode | null>(null);
  const pendingSpyglassCenterRef = useRef(false);

  useEffect(() => {
    const enteringSpyglass =
      comparisonMode === 'spyglass' && prevComparisonModeRef.current !== 'spyglass';
    prevComparisonModeRef.current = comparisonMode;
    if (enteringSpyglass) {
      const measured = centerSpyglassLensInViewport();
      pendingSpyglassCenterRef.current = !measured;
    } else if (comparisonMode !== 'spyglass') {
      pendingSpyglassCenterRef.current = false;
    }
  }, [comparisonMode, centerSpyglassLensInViewport]);

  useEffect(() => {
    if (
      comparisonMode === 'spyglass' &&
      pendingSpyglassCenterRef.current &&
      mapViewportSize.width > 0 &&
      mapViewportSize.height > 0
    ) {
      const measured = centerSpyglassLensInViewport();
      if (measured) {
        pendingSpyglassCenterRef.current = false;
      }
    }
  }, [comparisonMode, mapViewportSize.width, mapViewportSize.height, centerSpyglassLensInViewport]);

  const handleSelectComparisonMode = useCallback(
    (nextMode: ComparisonMode) => {
      if (nextMode === 'spyglass') {
        centerSpyglassLensInViewport();
      }
      setComparisonMode(nextMode);
    },
    [centerSpyglassLensInViewport]
  );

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
          : comparisonModeRef.current === 'split' ||
              comparisonModeRef.current === 'spyglass' ||
              comparisonModeRef.current === 'side-by-side'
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

      const paneName = slot === 'base' ? COMPARISON_BASE_PANE : COMPARISON_HISTORIC_PANE;

      // Local-only overlays (no live tile URL, e.g. bucknall-hospital-1902) or explicit Local Plates mode
      if (!layerDef.url || tileMode === 'local') {
        // Wait for cold-visit AVIF capability probe before mounting local plate overlays
        if (avifSupportRef.current === null) {
          return;
        }
        const localOverlay = createLocalPlateOverlay(
          layerId,
          effectiveOpacity,
          paneName,
          avifSupportRef.current === true
        );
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
        pane: paneName,
      };
      if (layerDef.maxNativeZoom !== undefined) {
        tileOptions.maxNativeZoom = layerDef.maxNativeZoom;
      }

      const layer = L.tileLayer(layerDef.url, tileOptions);
      let fallbackMounted = false;
      let tileLoadCount = 0;
      let tileErrorCount = 0;
      layer.on('tileload', () => {
        tileLoadCount += 1;
        clearTileError(slot);
      });
      layer.on('tileerror', () => {
        const stillVisible =
          slot === 'base' ||
          comparisonModeRef.current === 'split' ||
          comparisonModeRef.current === 'spyglass' ||
          comparisonModeRef.current === 'side-by-side' ||
          historicOpacityRef.current > 0;
        if (layerRef.current === layer && stillVisible) {
          tileErrorCount += 1;
          const totalTiles = tileLoadCount + tileErrorCount;
          const exceededThreshold =
            (tileErrorCount >= 3 && tileLoadCount === 0) ||
            (totalTiles >= 4 && tileErrorCount / totalTiles > 0.5);
          if (exceededThreshold) {
            recordTileError(slot, layerDef.label);
            if (!fallbackMounted) {
              const fallback = createLocalPlateOverlay(layerId, getEffectiveOpacity(), paneName);
              if (fallback) {
                fallbackMounted = true;
                map.removeLayer(layer);
                finalizeMounted(fallback);
              }
            }
          }
        }
      });
      finalizeMounted(layer);
    },
    [tileMode, recordTileError, clearTileError, applyHistoricSplitClip]
  );

  const baseLayerDef = ALL_MAP_LAYERS.find((l) => l.id === baseLayerId) ?? ALL_MAP_LAYERS[0];
  const historicLayerDef =
    ALL_MAP_LAYERS.find((l) => l.id === historicLayerId) ?? ALL_MAP_LAYERS[0];
  const baseAvifGate =
    !baseLayerDef.url || tileMode === 'local'
      ? avifSupport === null
        ? 'pending'
        : avifSupport
          ? 'avif'
          : 'webp'
      : 'live';
  const historicAvifGate =
    !historicLayerDef.url || tileMode === 'local'
      ? avifSupport === null
        ? 'pending'
        : avifSupport
          ? 'avif'
          : 'webp'
      : 'live';

  // Sync base (right/underlay) layer — supports any modern or historic layer
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || baseAvifGate === 'pending') return;
    mountComparisonLayer('base', baseLayerId, map, baseTileRef, true);
  }, [baseLayerId, baseAvifGate, mountComparisonLayer]);

  // Sync historic/comparison (left/overlay) layer — supports any historic or modern layer
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || historicAvifGate === 'pending') return;
    mountComparisonLayer('historic', historicLayerId, map, historicTileRef, isHistoricVisible);
  }, [historicLayerId, isHistoricVisible, historicAvifGate, mountComparisonLayer]);

  // Update historic overlay opacity & split/spyglass clip without recreating tiles
  useEffect(() => {
    const layer = historicTileRef.current;
    if (!layer) return;
    setHistoricLayerOpacity(
      layer,
      comparisonMode === 'split' ||
        comparisonMode === 'spyglass' ||
        comparisonMode === 'side-by-side'
        ? 1
        : historicOpacity / 100
    );
    applyHistoricSplitClip(splitPercent, spyglassLens);
  }, [comparisonMode, historicOpacity, splitPercent, spyglassLens, applyHistoricSplitClip]);

  // Lazily mount & bidirectionally sync secondary Leaflet map when Side-by-Side mode is active
  useEffect(() => {
    const leftMap = mapInstanceRef.current;
    if (leftMap && typeof leftMap.invalidateSize === 'function') {
      window.requestAnimationFrame?.(() => {
        leftMap.invalidateSize();
      });
    }
    if (!isSideBySide || isPrinting) {
      setRightMapReady(false);
      return;
    }
    const rightContainer = rightMapContainerRef.current;
    if (!rightContainer || !leftMap) return;

    const initialCenter =
      typeof leftMap.getCenter === 'function'
        ? leftMap.getCenter()
        : L.latLng(CORRIDOR_CENTER.lat, CORRIDOR_CENTER.lon);
    const initialZoom =
      typeof leftMap.getZoom === 'function' ? leftMap.getZoom() : CORRIDOR_CENTER.zoom;

    const rightMap = L.map(rightContainer, {
      center: initialCenter,
      zoom: initialZoom,
      scrollWheelZoom: false,
      zoomControl: false,
      attributionControl: true,
    });

    if (typeof rightMap.createPane === 'function') {
      const basePane = rightMap.createPane(COMPARISON_BASE_PANE);
      if (basePane) basePane.style.zIndex = '200';
    }

    const overlaysGroup = L.layerGroup().addTo(rightMap);
    rightMapInstanceRef.current = rightMap;
    rightOverlaysGroupRef.current = overlaysGroup;
    setRightMapReady(true);

    const createCrosshairMarker = (targetMap: L.Map) => {
      const icon = L.divIcon({
        className: 'side-by-side-crosshair',
        html: `<div aria-hidden="true" style="width:22px;height:22px;border-radius:9999px;border:2px solid ${ARCHIVAL_PALETTE.potteriesBrick};background:rgba(247,244,238,0.35);box-shadow:0 0 0 1.5px #FFFFFF;display:flex;align-items:center;justify-content:center;"><span style="width:4px;height:4px;border-radius:9999px;background:${ARCHIVAL_PALETTE.potteriesBrick};"></span></div>`,
        iconSize: [22, 22],
        iconAnchor: [11, 11],
      });
      const marker = L.marker(initialCenter, {
        icon,
        interactive: false,
        keyboard: false,
        zIndexOffset: 900,
      });
      let mounted = false;
      return {
        move: (latlng: L.LatLngExpression) => {
          marker.setLatLng(latlng);
          if (!mounted) {
            marker.addTo(targetMap);
            mounted = true;
          }
        },
        hide: () => {
          if (mounted) {
            targetMap.removeLayer(marker);
            mounted = false;
          }
        },
      };
    };

    const leftCrosshair = createCrosshairMarker(leftMap);
    const rightCrosshair = createCrosshairMarker(rightMap);

    const syncLeftToRight = () => {
      if (isSyncingMapsRef.current) return;
      isSyncingMapsRef.current = true;
      try {
        rightMap.setView(leftMap.getCenter(), leftMap.getZoom(), { animate: false });
      } finally {
        isSyncingMapsRef.current = false;
      }
    };

    const syncRightToLeft = () => {
      if (isSyncingMapsRef.current) return;
      isSyncingMapsRef.current = true;
      try {
        leftMap.setView(rightMap.getCenter(), rightMap.getZoom(), { animate: false });
      } finally {
        isSyncingMapsRef.current = false;
      }
    };

    const handleLeftMouseMove = (event: L.LeafletMouseEvent) => {
      if (event?.latlng) {
        rightCrosshair.move(event.latlng);
      }
    };
    const handleLeftMouseOut = () => {
      rightCrosshair.hide();
    };
    const handleRightMouseMove = (event: L.LeafletMouseEvent) => {
      if (event?.latlng) {
        leftCrosshair.move(event.latlng);
        osgbReadoutRef.current?.setCoords(event.latlng.lat, event.latlng.lng);
      }
    };
    const handleRightMouseOut = () => {
      leftCrosshair.hide();
    };

    leftMap.on('move', syncLeftToRight);
    leftMap.on('zoom', syncLeftToRight);
    leftMap.on('mousemove', handleLeftMouseMove);
    leftMap.on('mouseout', handleLeftMouseOut);

    rightMap.on('move', syncRightToLeft);
    rightMap.on('zoom', syncRightToLeft);
    rightMap.on('mousemove', handleRightMouseMove);
    rightMap.on('mouseout', handleRightMouseOut);

    const handleResize = () => {
      leftMap.invalidateSize?.();
      rightMap.invalidateSize?.();
    };
    window.addEventListener('resize', handleResize);
    window.requestAnimationFrame?.(handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      leftMap.off?.('move', syncLeftToRight);
      leftMap.off?.('zoom', syncLeftToRight);
      leftMap.off?.('mousemove', handleLeftMouseMove);
      leftMap.off?.('mouseout', handleLeftMouseOut);
      rightMap.off?.('move', syncRightToLeft);
      rightMap.off?.('zoom', syncRightToLeft);
      rightMap.off?.('mousemove', handleRightMouseMove);
      rightMap.off?.('mouseout', handleRightMouseOut);
      leftCrosshair.hide();
      rightCrosshair.hide();
      rightBaseTileRef.current = null;
      for (const wms of rightWmsLayersRef.current.values()) {
        rightMap.removeLayer(wms);
      }
      rightWmsLayersRef.current.clear();
      rightOverlaysGroupRef.current = null;
      rightMap.remove();
      rightMapInstanceRef.current = null;
      setRightMapReady(false);
    };
  }, [isSideBySide, isPrinting]);

  // Mount baseLayerId into the secondary (right) pane when Side-by-Side mode is active
  useEffect(() => {
    const rightMap = rightMapInstanceRef.current;
    if (!isSideBySide || !rightMapReady || !rightMap || baseAvifGate === 'pending') return;
    mountComparisonLayer('base', baseLayerId, rightMap, rightBaseTileRef, true);
  }, [isSideBySide, rightMapReady, baseLayerId, baseAvifGate, mountComparisonLayer]);

  const openPlateByFilename = useCallback(
    (filename: string) => {
      const found = MAP_PLATES_BY_FILE.get(filename);
      if (found) {
        onSelectImage(found, MAP_PLATE_ITEMS);
        return;
      }
      if (cachedGalleryDataModule) {
        const fallbackItem = cachedGalleryDataModule.GALLERY_BY_FILE.get(filename);
        if (fallbackItem) {
          onSelectImage(fallbackItem, cachedGalleryDataModule.GALLERY_ITEMS);
        }
        return;
      }
      void import('../data/galleryData')
        .then((mod) => {
          cachedGalleryDataModule = mod;
          const fallbackItem = mod.GALLERY_BY_FILE.get(filename);
          if (fallbackItem) {
            onSelectImage(fallbackItem, mod.GALLERY_ITEMS);
          }
        })
        .catch(() => {
          // Ignore transient chunk load failure for secondary plate lookups
        });
    },
    [onSelectImage]
  );

  // Mirror active corridor overlays & clickable landmarks onto the secondary (right) pane in Side-by-Side mode
  useEffect(() => {
    const rightMap = rightMapInstanceRef.current;
    const group = rightOverlaysGroupRef.current;
    if (!isSideBySide || !rightMapReady || !rightMap || !group) return;
    group.clearLayers();

    for (const lm of filteredLandmarks) {
      const isSelected = selectedLandmark?.id === lm.id;
      const marker = L.marker([lm.lat, lm.lon], {
        icon: createPinIcon(lm, isSelected),
        title: lm.shortTitle,
        alt: lm.shortTitle,
        zIndexOffset: isSelected ? 500 : lm.isTarget ? 450 : 200,
      });
      marker.on('click', () => handleSelectLandmark(lm, { scrollAndFocus: false }));
      marker.addTo(group);
    }

    if (showBoreholes) {
      for (const bh of filteredBoreholes) {
        const marker = L.marker([bh.lat, bh.lon], {
          icon: createBoreholeIcon(bh.depthRecorded),
          title: `${bh.id} (${bh.year})`,
          zIndexOffset: 360,
        });
        const scanLink = bh.scanUrl
          ? `<br/><a href="${bh.scanUrl}" target="_blank" rel="noopener noreferrer" style="color:${ARCHIVAL_PALETTE.potteriesBrick};font-weight:600;text-decoration:underline;">Open BGS PDF Scan ↗</a>`
          : `<br/><a href="https://shop.bgs.ac.uk/GeoRecords/" target="_blank" rel="noopener noreferrer" style="color:${ARCHIVAL_PALETTE.blueBrick};font-weight:600;text-decoration:underline;">Request via BGS GeoRecords ↗</a>`;
        marker.bindPopup?.(
          `<div style="font-family:Inter,system-ui,sans-serif;font-size:12px;line-height:1.4;"><strong>${bh.id} (${bh.year})</strong><br/>${bh.series}<br/><span style="color:#57524C;">${bh.depthLabel}</span>${scanLink}</div>`
        );
        marker.bindTooltip?.(`${bh.id} (${bh.year}) · ${bh.series}`, {
          direction: 'top',
          offset: [0, -10],
        });
        marker.addTo(group);
      }
    }

    if (showStatutoryHeritage) {
      for (const rec of filteredStatutoryHeritage) {
        const marker = L.marker([rec.lat, rec.lon], {
          icon: createStatutoryHeritageIcon(rec.designation),
          title: `${rec.reference} — ${rec.name}`,
          zIndexOffset: 380,
        });
        marker.bindPopup?.(
          `<div style="font-family:Inter,system-ui,sans-serif;font-size:12px;line-height:1.4;"><strong>${rec.name}</strong><br/><span style="color:${ARCHIVAL_PALETTE.inkSecondary};">${rec.designation} · ${rec.reference}</span><br/><a href="${rec.url}" target="_blank" rel="noopener noreferrer" style="color:${ARCHIVAL_PALETTE.potteriesBrick};font-weight:600;text-decoration:underline;">Official Record (${rec.authority}) ↗</a></div>`
        );
        marker.bindTooltip?.(`${rec.reference}: ${rec.name}`, {
          direction: 'top',
          offset: [0, -14],
        });
        marker.addTo(group);
      }
    }

    if (showAerialViews) {
      for (const view of HISTORIC_AERIAL_VIEWS) {
        const marker = L.marker([view.lat, view.lon], {
          icon: createAerialCameraIcon(view),
          title: `${view.archiveRef} (${view.year}) — ${view.title}`,
          alt: `${view.archiveRef} (${view.year}) aerial viewpoint`,
          zIndexOffset: 420,
        });
        marker.bindTooltip?.(
          `<strong>${view.archiveRef} (${view.year})</strong><br/>${view.title}<br/><em>${view.viewDirection}</em>`,
          { direction: 'top', offset: [0, -18] }
        );
        marker.on('click', () => {
          openPlateByFilename(view.imageFile);
          setLiveStatus(`Opened ${view.archiveRef} (${view.year}) aerial view plate.`);
        });
        marker.addTo(group);
      }
    }

    if (showTerraceOutline) {
      for (const hl of CORRIDOR_HIGHLIGHTS) {
        const line = L.polyline(hl.coordinates, {
          color: hl.color,
          weight: 5,
          opacity: 0.78,
        });
        line.bindTooltip?.(hl.label, { sticky: true });
        line.addTo(group);
      }
    }

    if (measureMode !== 'off' && measurePoints.length > 0) {
      for (const [lat, lon] of measurePoints) {
        if (typeof L.circleMarker === 'function') {
          L.circleMarker([lat, lon], {
            radius: 5,
            color: '#FFFFFF',
            weight: 2,
            fillColor: ARCHIVAL_PALETTE.potteriesBrick,
            fillOpacity: 1,
          }).addTo(group);
        }
      }
      if (measureMode === 'area' && measurePoints.length >= 3 && typeof L.polygon === 'function') {
        L.polygon(measurePoints, {
          color: ARCHIVAL_PALETTE.potteriesBrick,
          weight: 2.5,
          fillColor: ARCHIVAL_PALETTE.potteriesBrick,
          fillOpacity: 0.18,
        }).addTo(group);
      } else if (measurePoints.length >= 2) {
        L.polyline(measurePoints, {
          color: ARCHIVAL_PALETTE.potteriesBrick,
          weight: 3,
          dashArray: '6 4',
        }).addTo(group);
      }
    }

    if (coordinatePin) {
      const pinIcon = L.divIcon({
        className: 'coordinate-lookup-pin',
        html: `<div style="width:18px;height:18px;border-radius:9999px;background:${ARCHIVAL_PALETTE.potteriesBrick};border:3px solid ${ARCHIVAL_PALETTE.paperBg};box-shadow:0 2px 8px rgba(30,28,26,0.45);"></div>`,
        iconSize: [18, 18],
        iconAnchor: [9, 9],
      });
      L.marker([coordinatePin.lat, coordinatePin.lon], {
        icon: pinIcon,
        title: `Pinned location: ${coordinatePin.displayLabel}`,
        zIndexOffset: 650,
      }).addTo(group);
    }

    const activeRoutePoints: [number, number][] = [];
    let routeColor: string = ARCHIVAL_PALETTE.potteriesBrick;
    if (tourActive) {
      routeColor = activeTour.routeColor;
      for (const stop of activeTourStops) {
        const lm = LANDMARK_BY_ID.get(stop.landmarkId);
        if (lm) activeRoutePoints.push([lm.lat, lm.lon]);
      }
    } else if (activeTrailId) {
      const adv = getAdventureById(activeTrailId);
      if (adv) routeColor = adv.accentColor;
      for (const story of getStoriesForAdventure(activeTrailId)) {
        const lm = LANDMARK_BY_ID.get(story.landmarkId);
        if (lm) activeRoutePoints.push([lm.lat, lm.lon]);
      }
    }
    if (activeRoutePoints.length >= 2) {
      L.polyline(activeRoutePoints, {
        color: routeColor,
        weight: 3.5,
        dashArray: '8 5',
        opacity: 0.85,
      }).addTo(group);
    }

    const allowExternalWms = isOnline && tileMode !== 'local';
    const activeWmsSet = allowExternalWms ? new Set<string>(activeWmsIds) : new Set<string>();
    for (const [id, existing] of rightWmsLayersRef.current.entries()) {
      if (!activeWmsSet.has(id)) {
        rightMap.removeLayer(existing);
        rightWmsLayersRef.current.delete(id);
      }
    }
    for (const wmsDef of GEOLOGY_WMS_OVERLAYS) {
      if (!activeWmsSet.has(wmsDef.id) || rightWmsLayersRef.current.has(wmsDef.id)) continue;
      const wmsLayer = L.tileLayer.wms(wmsDef.wmsUrl, {
        layers: wmsDef.layers,
        format: 'image/png',
        transparent: true,
        opacity: wmsDef.defaultOpacity,
        attribution: wmsDef.attribution,
        ...(wmsDef.version ? { version: wmsDef.version } : {}),
      });
      wmsLayer.addTo(rightMap);
      rightWmsLayersRef.current.set(wmsDef.id, wmsLayer);
    }
  }, [
    isSideBySide,
    rightMapReady,
    filteredLandmarks,
    selectedLandmark?.id,
    handleSelectLandmark,
    showBoreholes,
    filteredBoreholes,
    showStatutoryHeritage,
    filteredStatutoryHeritage,
    showAerialViews,
    openPlateByFilename,
    showTerraceOutline,
    measureMode,
    measurePoints,
    coordinatePin,
    tourActive,
    activeTour,
    activeTourStops,
    activeTrailId,
    isOnline,
    tileMode,
    activeWmsIds,
  ]);

  // Keep split curtain & spyglass lens clip synced while panning/zooming/resizing the Leaflet map
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (
      !map ||
      (comparisonMode !== 'split' && comparisonMode !== 'spyglass') ||
      typeof map.on !== 'function'
    ) {
      return;
    }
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

  // Unified Walkthrough Route Polyline (renders either active Walking Trail or active Guided Tour on one shared layer)
  useEffect(() => {
    const group = walkthroughRouteLayerRef.current;
    const map = mapInstanceRef.current;
    if (!group) return;
    group.clearLayers();

    if (activeAdventure && activeTrailStories.length > 0) {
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

      if (
        !hasExplicitInitialViewportRef.current &&
        map &&
        coords.length > 0 &&
        typeof map.fitBounds === 'function'
      ) {
        map.fitBounds(coords, {
          padding: [44, 44],
          maxZoom: 16,
          animate: !prefersReducedMotion(),
        });
      }
      return;
    }

    if (tourActive) {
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
    }
  }, [activeAdventure, activeTrailStories, tourActive, activeTour, activeTourStops]);

  // Sync geocoded BGS Onshore Boreholes (69) layer (44x44px hitboxes + roving keyboard nav)
  useEffect(() => {
    const group = boreholesLayerRef.current;
    if (!group || isPrinting) return;
    group.clearLayers();
    boreholeMarkersByIdRef.current.clear();
    if (!showBoreholes) return;

    const boreholeMarkers: Array<{ marker: L.Marker; bh: BgsBoreholeRecord }> = [];

    for (let idx = 0; idx < filteredBoreholes.length; idx++) {
      const bh = filteredBoreholes[idx];
      const marker = L.marker([bh.lat, bh.lon], {
        icon: createBoreholeIcon(bh.depthRecorded),
        title: `${bh.id} (${bh.year}) — ${bh.series}`,
        alt: `${bh.id} BGS borehole`,
        zIndexOffset: 360,
      });
      const scanLink = bh.scanUrl
        ? `<br/><a href="${bh.scanUrl}" target="_blank" rel="noopener noreferrer" style="color:${ARCHIVAL_PALETTE.potteriesBrick};font-weight:600;text-decoration:underline;">Open BGS PDF Scan ↗</a>`
        : `<br/><a href="https://shop.bgs.ac.uk/GeoRecords/" target="_blank" rel="noopener noreferrer" style="color:${ARCHIVAL_PALETTE.blueBrick};font-weight:600;text-decoration:underline;">Request via BGS GeoRecords ↗</a>`;
      marker.bindPopup?.(
        `<div style="font-family:Inter,system-ui,sans-serif;font-size:12px;line-height:1.4;"><strong>${bh.id} (${bh.year})</strong><br/>${bh.series}<br/><span style="color:#57524C;">${bh.depthLabel}</span>${scanLink}</div>`
      );
      marker.bindTooltip(`${bh.id} (${bh.year}) · ${bh.series}`, {
        direction: 'top',
        offset: [0, -10],
      });
      marker.on('focus', () => {
        for (let j = 0; j < boreholeMarkers.length; j++) {
          const el = boreholeMarkers[j].marker.getElement?.();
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
          marker.openPopup?.();
          setLiveStatus(`Opened BGS borehole ${bh.id} (${bh.year}) popup.`);
          return;
        }

        let nextIndex: number | null = null;
        if (key === 'ArrowRight' || key === 'ArrowDown') {
          nextIndex = (idx + 1) % boreholeMarkers.length;
        } else if (key === 'ArrowLeft' || key === 'ArrowUp') {
          nextIndex = (idx - 1 + boreholeMarkers.length) % boreholeMarkers.length;
        } else if (key === 'Home') {
          nextIndex = 0;
        } else if (key === 'End') {
          nextIndex = boreholeMarkers.length - 1;
        }

        if (nextIndex === null) return;
        orig.preventDefault();
        orig.stopPropagation();

        const currentEl = marker.getElement?.();
        if (currentEl) currentEl.setAttribute('tabindex', '-1');
        const nextEntry = boreholeMarkers[nextIndex];
        const nextEl = nextEntry?.marker.getElement?.();
        if (nextEl) {
          nextEl.setAttribute('tabindex', '0');
          nextEl.focus();
        }
        nextEntry?.marker.openTooltip?.();

        const map = mapInstanceRef.current;
        if (map && nextEntry && typeof map.panTo === 'function') {
          const bounds = map.getBounds?.();
          if (!bounds?.contains([nextEntry.bh.lat, nextEntry.bh.lon])) {
            map.panTo([nextEntry.bh.lat, nextEntry.bh.lon], {
              animate: !prefersReducedMotion(),
            });
          }
        }
      });

      marker.addTo(group);
      syncBoreholeMarkerA11y(marker, bh, idx === 0);
      boreholeMarkers.push({ marker, bh });
      boreholeMarkersByIdRef.current.set(bh.id, marker);

      if (pendingOverlayPopupIdRef.current === getBoreholeRecordId(bh.id)) {
        pendingOverlayPopupIdRef.current = null;
        marker.openPopup?.();
      }
    }
  }, [showBoreholes, filteredBoreholes, isPrinting]);

  // Sync geocoded Statutory Heritage Designations (29) layer (44x44px hitboxes + roving keyboard nav)
  useEffect(() => {
    const group = statutoryHeritageLayerRef.current;
    if (!group || isPrinting) return;
    group.clearLayers();
    statutoryHeritageMarkersByIdRef.current.clear();
    if (!showStatutoryHeritage) return;

    const heritageMarkers: Array<{ marker: L.Marker; rec: StatutoryHeritageRecord }> = [];

    for (let idx = 0; idx < filteredStatutoryHeritage.length; idx++) {
      const rec = filteredStatutoryHeritage[idx];
      const marker = L.marker([rec.lat, rec.lon], {
        icon: createStatutoryHeritageIcon(rec.designation),
        title: `${rec.reference} — ${rec.name}`,
        alt: `${rec.designation}: ${rec.name}`,
        zIndexOffset: 380,
      });
      marker.bindPopup?.(
        `<div style="font-family:Inter,system-ui,sans-serif;font-size:12px;line-height:1.4;"><strong>${rec.name}</strong><br/><span style="color:${ARCHIVAL_PALETTE.inkSecondary};">${rec.designation} · ${rec.reference}</span><br/><a href="${rec.url}" target="_blank" rel="noopener noreferrer" style="color:${ARCHIVAL_PALETTE.potteriesBrick};font-weight:600;text-decoration:underline;">Official Record (${rec.authority}) ↗</a></div>`
      );
      marker.bindTooltip(`${rec.reference}: ${rec.name}`, {
        direction: 'top',
        offset: [0, -14],
      });
      marker.on('focus', () => {
        for (let j = 0; j < heritageMarkers.length; j++) {
          const el = heritageMarkers[j].marker.getElement?.();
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
          marker.openPopup?.();
          setLiveStatus(`Opened statutory heritage ${rec.name} popup.`);
          return;
        }

        let nextIndex: number | null = null;
        if (key === 'ArrowRight' || key === 'ArrowDown') {
          nextIndex = (idx + 1) % heritageMarkers.length;
        } else if (key === 'ArrowLeft' || key === 'ArrowUp') {
          nextIndex = (idx - 1 + heritageMarkers.length) % heritageMarkers.length;
        } else if (key === 'Home') {
          nextIndex = 0;
        } else if (key === 'End') {
          nextIndex = heritageMarkers.length - 1;
        }

        if (nextIndex === null) return;
        orig.preventDefault();
        orig.stopPropagation();

        const currentEl = marker.getElement?.();
        if (currentEl) currentEl.setAttribute('tabindex', '-1');
        const nextEntry = heritageMarkers[nextIndex];
        const nextEl = nextEntry?.marker.getElement?.();
        if (nextEl) {
          nextEl.setAttribute('tabindex', '0');
          nextEl.focus();
        }
        nextEntry?.marker.openTooltip?.();

        const map = mapInstanceRef.current;
        if (map && nextEntry && typeof map.panTo === 'function') {
          const bounds = map.getBounds?.();
          if (!bounds?.contains([nextEntry.rec.lat, nextEntry.rec.lon])) {
            map.panTo([nextEntry.rec.lat, nextEntry.rec.lon], {
              animate: !prefersReducedMotion(),
            });
          }
        }
      });

      marker.addTo(group);
      syncStatutoryHeritageMarkerA11y(marker, rec, idx === 0);
      heritageMarkers.push({ marker, rec });
      statutoryHeritageMarkersByIdRef.current.set(rec.id, marker);

      if (pendingOverlayPopupIdRef.current === getStatutoryHeritageRecordId(rec.id)) {
        pendingOverlayPopupIdRef.current = null;
        marker.openPopup?.();
      }
    }
  }, [showStatutoryHeritage, filteredStatutoryHeritage, isPrinting]);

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
          fillColor: ARCHIVAL_PALETTE.potteriesBrick,
          fillOpacity: 1,
        }).addTo(group);
      }
    }

    if (measureMode === 'area' && measurePoints.length >= 3 && typeof L.polygon === 'function') {
      L.polygon(measurePoints, {
        color: ARCHIVAL_PALETTE.potteriesBrick,
        weight: 2.5,
        fillColor: ARCHIVAL_PALETTE.potteriesBrick,
        fillOpacity: 0.18,
      }).addTo(group);
    } else if (measurePoints.length >= 2) {
      L.polyline(measurePoints, {
        color: ARCHIVAL_PALETTE.potteriesBrick,
        weight: 3,
        dashArray: '6 4',
      }).addTo(group);
    }
  }, [measureMode, measurePoints]);

  // Sync BGS Geology & Colliery WMS overlays (skip and remove external WMS layers when offline or in local plate mode)
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    const allowExternalWms = isOnline && tileMode !== 'local';
    const activeSet = allowExternalWms ? new Set<string>(activeWmsIds) : new Set<string>();
    for (const [id, existing] of wmsLayersRef.current.entries()) {
      if (!activeSet.has(id)) {
        map.removeLayer(existing);
        wmsLayersRef.current.delete(id);
        clearTileError(`wms-${id}`);
      }
    }

    if (!allowExternalWms) return;

    for (const overlay of GEOLOGY_WMS_OVERLAYS) {
      if (activeSet.has(overlay.id) && !wmsLayersRef.current.has(overlay.id)) {
        const wms = L.tileLayer.wms(overlay.wmsUrl, {
          layers: overlay.layers,
          format: 'image/png',
          transparent: true,
          opacity: overlay.defaultOpacity,
          attribution: overlay.attribution,
          pane: COMPARISON_WMS_PANE,
          ...(overlay.version ? { version: overlay.version } : {}),
        });
        wms.on('tileload', () => clearTileError(`wms-${overlay.id}`));
        wms.on('tileerror', () => recordTileError(`wms-${overlay.id}`, overlay.label));
        wms.addTo(map);
        wmsLayersRef.current.set(overlay.id, wms);
      }
    }
  }, [activeWmsIds, isOnline, tileMode, recordTileError, clearTileError]);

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

  // Reconcile landmark & photo markers (with native screen-space clustering & radial spiderfying)
  useEffect(() => {
    if (isPrinting) return;
    const group = markersLayerRef.current;
    const spiderfyGroup = spiderfyLayerRef.current;
    const map = mapInstanceRef.current;
    if (!group) return;

    mountedInteractiveNodesRef.current = [];
    clusterByLandmarkIdRef.current.clear();

    const activeSelectedId = selectedIdRef.current;
    const filteredIds = new Set(filteredLandmarks.map((lm) => lm.id));

    const handleInteractiveNodeKeyDown = (
      nodeId: string,
      marker: L.Marker,
      orig: globalThis.KeyboardEvent
    ) => {
      const nodes = mountedInteractiveNodesRef.current;
      if (nodes.length === 0) return;
      const currentIndex = nodes.findIndex((item) => item.id === nodeId);
      if (currentIndex === -1) return;

      let nextIndex: number | null = null;
      if (orig.key === 'ArrowRight' || orig.key === 'ArrowDown') {
        nextIndex = (currentIndex + 1) % nodes.length;
      } else if (orig.key === 'ArrowLeft' || orig.key === 'ArrowUp') {
        nextIndex = (currentIndex - 1 + nodes.length) % nodes.length;
      } else if (orig.key === 'Home') {
        nextIndex = 0;
      } else if (orig.key === 'End') {
        nextIndex = nodes.length - 1;
      }

      if (nextIndex === null) return;
      orig.preventDefault();
      orig.stopPropagation();

      const nextNode = nodes[nextIndex];
      updateRovingMarkerId(nextNode.id);

      const currentEl = marker.getElement?.();
      if (currentEl) currentEl.setAttribute('tabindex', '-1');
      const nextEl = nextNode.marker.getElement?.();
      if (nextEl) {
        nextEl.setAttribute('tabindex', '0');
        nextEl.focus();
      }
      nextNode.marker.openTooltip?.();

      if (map && typeof map.panTo === 'function') {
        const bounds = map.getBounds?.();
        if (!bounds?.contains([nextNode.lat, nextNode.lon])) {
          map.panTo([nextNode.lat, nextNode.lon], {
            animate: !prefersReducedMotion(),
          });
        }
      }
    };

    const finalizeRovingFocusTarget = () => {
      const nodes = mountedInteractiveNodesRef.current;
      if (nodes.length === 0) return;
      const nodeIds = new Set(nodes.map((n) => n.id));
      const selectedClusterId = clusterByLandmarkIdRef.current.get(activeSelectedId)?.id;
      const resolvedRovingId = nodeIds.has(rovingMarkerIdRef.current)
        ? rovingMarkerIdRef.current
        : nodeIds.has(activeSelectedId)
          ? activeSelectedId
          : selectedClusterId && nodeIds.has(selectedClusterId)
            ? selectedClusterId
            : nodes[0].id;

      for (const node of nodes) {
        const el = node.marker.getElement?.();
        if (el) {
          el.setAttribute('tabindex', node.id === resolvedRovingId ? '0' : '-1');
        }
      }
      rovingMarkerIdRef.current = resolvedRovingId;
    };

    const canProject =
      !selectedTrailId &&
      Boolean(
        map &&
          typeof map.latLngToLayerPoint === 'function' &&
          typeof map.layerPointToLatLng === 'function'
      );

    const buildLandmarkMarkerMeta = (landmark: MapLandmark) => {
      const isSelected = landmark.id === activeSelectedId;
      const isRovingTarget = landmark.id === rovingMarkerIdRef.current;
      const trailInfo = selectedTrailId ? trailStoryByLandmarkId.get(landmark.id) : undefined;
      const trailAccentColor = activeAdventure?.accentColor;
      const spotted = trailInfo ? spottedIdsRef.current.has(trailInfo.story.id) : false;
      const walk = userLocation
        ? getWalkingDistanceFromOrigin(userLocation, landmark.lat, landmark.lon)
        : (LANDMARK_WALK_BY_ID.get(landmark.id) ??
          getWalkingDistanceFromHome(landmark.lat, landmark.lon));
      const walkText = userLocation ? `${walk.label} from you` : walk.shortLabel;
      const tooltipLabel = trailInfo
        ? `Stop ${trailInfo.stopNumber}: ${landmark.shortTitle} · ${walkText}`
        : `${landmark.shortTitle} (${landmark.era}) · ${walkText}`;
      const zIndexOffset = isSelected ? 500 : landmark.isTarget ? 300 : 100;
      const createIcon = () =>
        trailInfo && trailAccentColor
          ? createNumberedStopIcon(trailInfo.stopNumber, trailAccentColor, isSelected, spotted)
          : createPinIcon(landmark, isSelected);
      return {
        isSelected,
        isRovingTarget,
        trailInfo,
        trailAccentColor,
        spotted,
        tooltipLabel,
        zIndexOffset,
        createIcon,
      };
    };

    const mountLandmarkMarker = (
      landmark: MapLandmark,
      targetGroup: L.LayerGroup,
      overrideLatLng?: [number, number]
    ) => {
      const meta = buildLandmarkMarkerMeta(landmark);
      const coords: [number, number] = overrideLatLng ?? [landmark.lat, landmark.lon];
      const marker = L.marker(coords, {
        icon: meta.createIcon(),
        title: meta.trailInfo
          ? `Stop ${meta.trailInfo.stopNumber}: ${landmark.title}`
          : landmark.title,
        alt: landmark.title,
        keyboard: false,
        zIndexOffset: meta.zIndexOffset,
      });

      marker.bindTooltip(meta.tooltipLabel, {
        direction: 'top',
        offset: [0, -24],
      });

      const selectLandmarkNode = () => {
        setSelectedId(landmark.id);
        updateRovingMarkerId(landmark.id);
        setRailMode('landmark');
        setLiveStatus(`Selected ${landmark.title} (${landmark.era}). Details updated.`);
      };

      marker.on('click', () => {
        if (measureModeRef.current !== 'off') return;
        selectLandmarkNode();
      });

      marker.on('focus', () => {
        updateRovingMarkerId(landmark.id);
        marker.openTooltip?.();
      });

      bindMarkerKeyDown(marker, selectLandmarkNode, (orig) => {
        handleInteractiveNodeKeyDown(landmark.id, marker, orig);
      });

      marker.addTo(targetGroup);
      syncMarkerA11y(marker, landmark, {
        isSelected: meta.isSelected,
        isRovingTarget: meta.isRovingTarget,
        trailStopNumber: meta.trailInfo?.stopNumber,
      });

      markerByIdRef.current.set(landmark.id, {
        marker,
        landmark,
        lat: coords[0],
        lon: coords[1],
        tooltipLabel: meta.tooltipLabel,
        trailStopNumber: meta.trailInfo?.stopNumber,
        trailAccentColor: meta.trailAccentColor,
        storyId: meta.trailInfo?.story.id,
        spotted: meta.spotted,
        isSelected: meta.isSelected,
      });
      mountedInteractiveNodesRef.current.push({
        id: landmark.id,
        kind: 'landmark',
        lat: coords[0],
        lon: coords[1],
        marker,
      });
    };

    const reconcileLandmarkMarker = (
      landmark: MapLandmark,
      targetGroup: L.LayerGroup,
      overrideLatLng?: [number, number]
    ) => {
      const coords: [number, number] = overrideLatLng ?? [landmark.lat, landmark.lon];
      const existing = markerByIdRef.current.get(landmark.id);
      if (!existing) {
        mountLandmarkMarker(landmark, targetGroup, overrideLatLng);
        return;
      }

      const meta = buildLandmarkMarkerMeta(landmark);

      if (existing.lat !== coords[0] || existing.lon !== coords[1]) {
        existing.marker.setLatLng?.(coords);
        existing.lat = coords[0];
        existing.lon = coords[1];
      }

      const iconChanged =
        existing.trailStopNumber !== meta.trailInfo?.stopNumber ||
        existing.trailAccentColor !== meta.trailAccentColor ||
        existing.spotted !== meta.spotted ||
        existing.isSelected !== meta.isSelected;
      if (iconChanged) {
        existing.marker.setIcon(meta.createIcon());
        existing.marker.setZIndexOffset(meta.zIndexOffset);
        existing.trailStopNumber = meta.trailInfo?.stopNumber;
        existing.trailAccentColor = meta.trailAccentColor;
        existing.storyId = meta.trailInfo?.story.id;
        existing.spotted = meta.spotted;
        existing.isSelected = meta.isSelected;
      }

      if (existing.tooltipLabel !== meta.tooltipLabel) {
        existing.marker.setTooltipContent?.(meta.tooltipLabel);
        existing.tooltipLabel = meta.tooltipLabel;
      }

      syncMarkerA11y(existing.marker, landmark, {
        isSelected: meta.isSelected,
        isRovingTarget: meta.isRovingTarget,
        trailStopNumber: meta.trailInfo?.stopNumber,
      });
      mountedInteractiveNodesRef.current.push({
        id: landmark.id,
        kind: 'landmark',
        lat: coords[0],
        lon: coords[1],
        marker: existing.marker,
      });
    };

    const hasRemoveLayer = typeof group.removeLayer === 'function';
    const clearMarkersWithoutRemoveLayer = () => {
      group.clearLayers();
      markerByIdRef.current.clear();
      clusterMarkerByIdRef.current.clear();
    };

    if (canProject && map) {
      const projected: ProjectedPin<MapLandmark>[] = filteredLandmarks.map((landmark) => {
        const pt = map.latLngToLayerPoint([landmark.lat, landmark.lon]);
        return {
          id: landmark.id,
          lat: landmark.lat,
          lon: landmark.lon,
          x: pt.x,
          y: pt.y,
          item: landmark,
        };
      });

      const desiredLandmarks = new Map<
        string,
        { landmark: MapLandmark; overrideLatLng?: [number, number] }
      >();
      const desiredClusters = new Map<
        string,
        {
          id: string;
          lat: number;
          lon: number;
          pins: ProjectedPin<MapLandmark>[];
          hasSelected: boolean;
        }
      >();
      const desiredSpiderfyLines: {
        from: [number, number];
        to: [number, number];
        dashArray: string;
        opacity: number;
      }[] = [];

      const fanOutSpiderfyPins = (
        pins: ProjectedPin<MapLandmark>[],
        centerPoint: { x: number; y: number },
        hubLatLng: [number, number],
        dashArray: string,
        opacity: number,
        radiusPx?: number
      ) => {
        const offsets = computeSpiderfyPositions(centerPoint, pins.length, radiusPx);
        pins.forEach((pin, idx) => {
          const offset = offsets[idx];
          const fannedLatLng = map.layerPointToLatLng(L.point(offset.x, offset.y));
          desiredSpiderfyLines.push({
            from: hubLatLng,
            to: [fannedLatLng.lat, fannedLatLng.lng],
            dashArray,
            opacity,
          });
          desiredLandmarks.set(pin.item.id, {
            landmark: pin.item,
            overrideLatLng: [fannedLatLng.lat, fannedLatLng.lng],
          });
        });
      };

      const radius = getClusterRadiusForZoom(mapZoom);
      if (radius === 0) {
        const { coincidentGroups, standalonePins } = findCoincidentPinGroups(projected, 5);
        for (const pin of standalonePins) {
          desiredLandmarks.set(pin.item.id, { landmark: pin.item });
        }
        for (const groupPins of coincidentGroups) {
          const cx = groupPins.reduce((acc, p) => acc + p.x, 0) / groupPins.length;
          const cy = groupPins.reduce((acc, p) => acc + p.y, 0) / groupPins.length;
          const hubLat = groupPins.reduce((acc, p) => acc + p.lat, 0) / groupPins.length;
          const hubLon = groupPins.reduce((acc, p) => acc + p.lon, 0) / groupPins.length;
          fanOutSpiderfyPins(groupPins, { x: cx, y: cy }, [hubLat, hubLon], '3 3', 0.75, 32);
        }
      } else {
        const nodes = clusterProjectedPins(projected, radius);
        for (const node of nodes) {
          if (node.kind === 'single') {
            desiredLandmarks.set(node.pin.item.id, { landmark: node.pin.item });
          } else if (expandedClusterId === node.id) {
            fanOutSpiderfyPins(
              node.pins,
              { x: node.x, y: node.y },
              [node.lat, node.lon],
              '4 3',
              0.8
            );
          } else {
            desiredClusters.set(node.id, {
              id: node.id,
              lat: node.lat,
              lon: node.lon,
              pins: node.pins,
              hasSelected: node.pins.some((p) => p.id === activeSelectedId),
            });
          }
        }
      }

      const nextSpiderfyKey =
        desiredSpiderfyLines.length === 0
          ? ''
          : desiredSpiderfyLines
              .map(
                (line) =>
                  `${line.from[0].toFixed(6)},${line.from[1].toFixed(6)}>${line.to[0].toFixed(6)},${line.to[1].toFixed(6)}:${line.dashArray}`
              )
              .join('|');
      if (nextSpiderfyKey !== prevSpiderfyKeyRef.current) {
        spiderfyGroup?.clearLayers();
        if (spiderfyGroup) {
          for (const line of desiredSpiderfyLines) {
            L.polyline([line.from, line.to], {
              color: '#57524C',
              weight: 1.5,
              dashArray: line.dashArray,
              opacity: line.opacity,
            }).addTo(spiderfyGroup);
          }
        }
        prevSpiderfyKeyRef.current = nextSpiderfyKey;
      }

      if (!hasRemoveLayer) {
        clearMarkersWithoutRemoveLayer();
      } else {
        for (const [id, entry] of markerByIdRef.current.entries()) {
          if (!desiredLandmarks.has(id)) {
            group.removeLayer(entry.marker);
            markerByIdRef.current.delete(id);
          }
        }
        for (const [id, entry] of clusterMarkerByIdRef.current.entries()) {
          if (!desiredClusters.has(id)) {
            group.removeLayer(entry.marker);
            clusterMarkerByIdRef.current.delete(id);
          }
        }
      }

      for (const { landmark, overrideLatLng } of desiredLandmarks.values()) {
        reconcileLandmarkMarker(landmark, group, overrideLatLng);
      }

      for (const node of desiredClusters.values()) {
        const count = node.pins.length;
        const tooltipLabel = `${count} landmarks here — click to zoom or expand`;
        const ariaLabel = `${count} landmarks clustered — press Enter to expand`;
        const existingCluster = clusterMarkerByIdRef.current.get(node.id);

        let clusterMarker: L.Marker;
        if (existingCluster) {
          clusterMarker = existingCluster.marker;
          if (existingCluster.lat !== node.lat || existingCluster.lon !== node.lon) {
            clusterMarker.setLatLng?.([node.lat, node.lon]);
            existingCluster.lat = node.lat;
            existingCluster.lon = node.lon;
          }
          if (existingCluster.count !== count || existingCluster.hasSelected !== node.hasSelected) {
            clusterMarker.setIcon(createClusterIcon(count, node.hasSelected));
            clusterMarker.setZIndexOffset(node.hasSelected ? 450 : 250);
            existingCluster.count = count;
            existingCluster.hasSelected = node.hasSelected;
          }
          if (existingCluster.tooltipLabel !== tooltipLabel) {
            clusterMarker.setTooltipContent?.(tooltipLabel);
            existingCluster.tooltipLabel = tooltipLabel;
          }
          const el = clusterMarker.getElement?.();
          if (el) {
            el.setAttribute('role', 'button');
            el.setAttribute('aria-label', ariaLabel);
          }
        } else {
          clusterMarker = L.marker([node.lat, node.lon], {
            icon: createClusterIcon(count, node.hasSelected),
            title: `${count} landmarks clustered`,
            alt: `${count} landmarks clustered`,
            keyboard: false,
            zIndexOffset: node.hasSelected ? 450 : 250,
          });
          clusterMarker.bindTooltip(tooltipLabel, { direction: 'top', offset: [0, -18] });
          const activateCluster = () => {
            const latest = clusterMarkerByIdRef.current.get(node.id);
            const currentZoom = mapZoomRef.current;
            const targetLat = latest?.lat ?? node.lat;
            const targetLon = latest?.lon ?? node.lon;
            const targetCount = latest?.count ?? count;
            if (currentZoom >= 17) {
              setExpandedClusterId(node.id);
              setLiveStatus(`Expanded cluster of ${targetCount} landmarks.`);
            } else if (typeof map.setView === 'function') {
              setMapView(map, targetLat, targetLon, Math.min(18, currentZoom + 2));
              setLiveStatus(`Zoomed into cluster of ${targetCount} landmarks.`);
            }
          };
          clusterMarker.on('click', activateCluster);
          clusterMarker.on('focus', () => {
            updateRovingMarkerId(node.id);
            clusterMarker.openTooltip?.();
          });
          bindMarkerKeyDown(clusterMarker, activateCluster, (orig) => {
            handleInteractiveNodeKeyDown(node.id, clusterMarker, orig);
          });
          clusterMarker.addTo(group);
          const el = clusterMarker.getElement?.();
          if (el) {
            el.setAttribute('role', 'button');
            el.setAttribute('tabindex', '-1');
            el.setAttribute('aria-label', ariaLabel);
          }
          clusterMarkerByIdRef.current.set(node.id, {
            id: node.id,
            marker: clusterMarker,
            lat: node.lat,
            lon: node.lon,
            count,
            hasSelected: node.hasSelected,
            tooltipLabel,
          });
        }

        const clusterEntry = {
          id: node.id,
          marker: clusterMarker,
          count,
          hasSelected: node.hasSelected,
        };
        for (const pin of node.pins) {
          clusterByLandmarkIdRef.current.set(pin.id, clusterEntry);
        }
        mountedInteractiveNodesRef.current.push({
          id: node.id,
          kind: 'cluster',
          lat: node.lat,
          lon: node.lon,
          marker: clusterMarker,
        });
      }

      finalizeRovingFocusTarget();
      prevSelectedIdRef.current =
        markerByIdRef.current.has(activeSelectedId) ||
        clusterByLandmarkIdRef.current.has(activeSelectedId)
          ? activeSelectedId
          : null;
      return;
    }

    if (prevSpiderfyKeyRef.current !== '') {
      spiderfyGroup?.clearLayers();
      prevSpiderfyKeyRef.current = '';
    }

    if (!hasRemoveLayer) {
      clearMarkersWithoutRemoveLayer();
    } else {
      for (const [id, entry] of clusterMarkerByIdRef.current.entries()) {
        group.removeLayer(entry.marker);
        clusterMarkerByIdRef.current.delete(id);
      }
      for (const [id, entry] of markerByIdRef.current.entries()) {
        if (!filteredIds.has(id)) {
          group.removeLayer(entry.marker);
          markerByIdRef.current.delete(id);
        }
      }
    }

    for (const landmark of filteredLandmarks) {
      reconcileLandmarkMarker(landmark, group);
    }

    finalizeRovingFocusTarget();
    prevSelectedIdRef.current = markerByIdRef.current.has(activeSelectedId)
      ? activeSelectedId
      : null;
  }, [
    filteredLandmarks,
    isPrinting,
    selectedTrailId,
    trailStoryByLandmarkId,
    activeAdventure,
    mapZoom,
    expandedClusterId,
    userLocation,
    updateRovingMarkerId,
  ]);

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

    const prevCluster = prevId ? clusterByLandmarkIdRef.current.get(prevId) : undefined;
    const nextCluster = clusterByLandmarkIdRef.current.get(nextId);

    if (prevCluster && prevCluster !== nextCluster && prevCluster.hasSelected) {
      prevCluster.marker.setIcon(createClusterIcon(prevCluster.count, false));
      prevCluster.marker.setZIndexOffset(250);
      prevCluster.hasSelected = false;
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
    } else if (nextCluster) {
      if (!nextCluster.hasSelected) {
        nextCluster.marker.setIcon(createClusterIcon(nextCluster.count, true));
        nextCluster.marker.setZIndexOffset(450);
        nextCluster.hasSelected = true;
      }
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
      bindMarkerKeyDown(
        marker,
        () => {
          openPlateByFilename(view.imageFile);
          setLiveStatus(`Opened ${view.archiveRef} (${view.year}) aerial view plate.`);
        },
        (orig) => {
          const key = orig.key;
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
        }
      );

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
  const formatActiveLayerBadgeLabel = (
    layerId: MapComparisonLayerId,
    shortLabel: string
  ): string => {
    if (tileMode === 'local') {
      const sheetCount = LOCAL_MAP_PLATES[layerId]?.sheets?.length ?? 0;
      if (sheetCount > 0) {
        return `${shortLabel} (${sheetCount} ${sheetCount === 1 ? 'Sheet' : 'Sheets'})`;
      }
    }
    return shortLabel;
  };
  const activeHistoricBadgeLabel = formatActiveLayerBadgeLabel(
    historicLayerId,
    activeHistoricOverlay.shortLabel
  );
  const activeBaseBadgeLabel = formatActiveLayerBadgeLabel(baseLayerId, activeBaseLayer.shortLabel);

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
    (showBoreholes ? 1 : 0) +
    (showStatutoryHeritage ? 1 : 0) +
    (pinFilter !== 'All' ? 1 : 0) +
    (tileMode === 'local' ? 1 : 0) +
    (measureMode !== 'off' ? 1 : 0);

  const handleResetAllLayersAndFilters = useCallback(() => {
    if (selectedTrailId) {
      setSelectedTrailId(null);
      onSelectTrail?.(null);
    }
    setActiveWmsIds([]);
    setShowAerialViews(false);
    setShowBoreholes(false);
    setShowStatutoryHeritage(false);
    setPinFilter('All');
    setTileMode('live');
    setMeasureMode('off');
    setMeasurePoints([]);
    setLiveStatus('Reset all map layers and filters.');
  }, [selectedTrailId, onSelectTrail]);

  // Print Dossier friendly fallback (static summary table reflecting active map state)
  if (isPrinting) {
    return (
      <HistoricMapPrintSummary
        baseLayerId={baseLayerId}
        historicLayerId={historicLayerId}
        historicOpacity={historicOpacity}
        comparisonMode={comparisonMode}
        selectedTrailId={selectedTrailId}
        activeTourId={activeTourId}
        tourActive={tourActive}
        pinFilter={pinFilter}
        keyword={keyword}
        visibleLandmarks={filteredLandmarks}
      />
    );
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
        className="bg-white rounded-2xl border border-border-hairline px-2.5 sm:px-4 py-1.5 sm:py-2 shadow-card relative z-30 space-y-1.5 sm:space-y-2"
      >
        <div className="flex flex-wrap items-center justify-between gap-1.5 sm:gap-2 lg:gap-3">
          {/* Left: Short Title, Split/Fade Toggle, Inline Opacity Slider or Split Caption */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 min-w-0 flex-1">
            <h2 className="text-base sm:text-lg font-semibold text-ink-primary leading-tight whitespace-nowrap">
              Time Travel Map<span className="sr-only"> — Bucknall &amp; Hanley</span>
            </h2>

            {/* Segmented Toggle: Split Curtain | Spyglass Lens | Fade Slider */}
            {/* biome-ignore lint/a11y/useSemanticElements: segmented toggle uses ARIA group instead of fieldset */}
            <div
              role="group"
              aria-label="Time-travel comparison mode"
              className="inline-flex p-0.5 rounded-full bg-surface-muted border border-control-border shrink-0"
            >
              <button
                type="button"
                aria-label="Split Curtain"
                aria-pressed={comparisonMode === 'split'}
                onClick={() => handleSelectComparisonMode('split')}
                className={`px-2.5 py-1 min-h-[32px] rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  comparisonMode === 'split'
                    ? 'bg-potteries-brick text-white shadow-card'
                    : 'text-ink-primary hover:bg-white/70'
                }`}
              >
                Split
              </button>
              <button
                type="button"
                aria-label="Spyglass Lens"
                aria-pressed={comparisonMode === 'spyglass'}
                onClick={() => handleSelectComparisonMode('spyglass')}
                className={`px-2.5 py-1 min-h-[32px] rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  comparisonMode === 'spyglass'
                    ? 'bg-potteries-brick text-white shadow-card'
                    : 'text-ink-primary hover:bg-white/70'
                }`}
              >
                Spyglass
              </button>
              <button
                type="button"
                aria-label="Fade Slider"
                aria-pressed={comparisonMode === 'fade'}
                onClick={() => handleSelectComparisonMode('fade')}
                className={`px-2.5 py-1 min-h-[32px] rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  comparisonMode === 'fade'
                    ? 'bg-potteries-brick text-white shadow-card'
                    : 'text-ink-primary hover:bg-white/70'
                }`}
              >
                Fade
              </button>
              <button
                type="button"
                aria-label="Side-by-Side Dual Panes"
                aria-pressed={comparisonMode === 'side-by-side'}
                onClick={() => handleSelectComparisonMode('side-by-side')}
                className={`px-2.5 py-1 min-h-[32px] rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  comparisonMode === 'side-by-side'
                    ? 'bg-potteries-brick text-white shadow-card'
                    : 'text-ink-primary hover:bg-white/70'
                }`}
              >
                Side-by-Side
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
            ) : comparisonMode === 'spyglass' ? (
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <span
                  data-testid="map-comparison-summary"
                  className="inline-flex flex-wrap items-baseline gap-x-1 gap-y-0.5 text-xs font-medium leading-snug text-ink-primary"
                >
                  <strong className="text-potteries-brick">Lens: {activeHistoricBadgeLabel}</strong>
                  <span>over</span>
                  <strong>Base: {activeBaseBadgeLabel}</strong>
                </span>
                {/* biome-ignore lint/a11y/useSemanticElements: compact toolbar preset buttons use ARIA group */}
                <div
                  role="group"
                  aria-label="Spyglass lens size"
                  className="inline-flex items-center gap-0.5 p-0.5 rounded-full bg-surface-muted border border-control-border shrink-0"
                >
                  <span className="hidden sm:inline pl-2 pr-1 text-xs font-semibold text-ink-secondary">
                    Size
                  </span>
                  {spyglassPresets.map((preset) => {
                    const active = Math.abs(spyglassLens.radius - preset.radius) <= 10;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        aria-pressed={active}
                        aria-label={`${preset.label} spyglass lens (${preset.radius}px radius)`}
                        onClick={() => handleSelectSpyglassPreset(preset.radius)}
                        className={`px-3 py-1 min-h-[44px] sm:min-h-[32px] rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'bg-potteries-brick text-white shadow-card'
                            : 'text-ink-primary hover:bg-white/70'
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : comparisonMode === 'side-by-side' ? (
              <span
                data-testid="map-comparison-summary"
                className="inline-flex flex-wrap items-baseline gap-x-1 gap-y-0.5 text-xs font-medium leading-snug text-ink-primary"
              >
                <strong className="text-potteries-brick">
                  {isStackedSideBySide ? 'Top' : 'Left'}: {activeHistoricBadgeLabel}
                </strong>
                <span>vs</span>
                <strong>
                  {isStackedSideBySide ? 'Bottom' : 'Right'}: {activeBaseBadgeLabel}
                </strong>
              </span>
            ) : (
              <span
                data-testid="map-comparison-summary"
                className="inline-flex flex-wrap items-baseline gap-x-1 gap-y-0.5 text-xs font-medium leading-snug text-ink-primary"
              >
                <strong className="text-potteries-brick">
                  {activeHistoricBadgeLabel} ({splitPercent}%)
                </strong>
                <span>vs</span>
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
              className={`inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-brick ${
                tourActive
                  ? 'bg-ink-primary text-white hover:bg-blue-brick'
                  : 'bg-potteries-brick text-white hover:bg-potteries-brick-hover'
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
                closeMoreMenu(false);
                setLayersPopoverOpen((prev) => !prev);
              }}
              className={`inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold whitespace-nowrap border transition-colors cursor-pointer ${
                layersPopoverOpen
                  ? 'bg-potteries-brick/10 text-potteries-brick border-potteries-brick'
                  : 'bg-paper-bg text-ink-primary border-control-border hover:bg-surface-muted'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Layers &amp; Filters</span>
              {activeLayerFilterCount > 0 && (
                <span
                  data-testid="layers-active-count"
                  className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-potteries-brick text-white text-xs font-mono-ref"
                >
                  {activeLayerFilterCount}
                </span>
              )}
            </button>

            <button
              type="button"
              aria-label="Center on 962"
              onClick={handleRecenter}
              className="hidden sm:inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-1.5 min-h-[36px] rounded-lg bg-paper-bg text-blue-brick border border-control-border hover:bg-surface-muted text-xs font-semibold whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Center on 962</span>
            </button>

            {/* Compact More Menu (Center on 962 on mobile, Copy Link, Export, NLS Side-by-Side) */}
            <div ref={moreContainerRef} className="relative">
              <button
                ref={moreBtnRef}
                type="button"
                aria-expanded={moreMenuOpen}
                aria-haspopup="menu"
                aria-controls="historic-map-more-menu"
                onClick={toggleMoreMenu}
                onKeyDown={handleMoreTriggerKeyDown}
                className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 min-h-[36px] rounded-lg bg-paper-bg text-blue-brick border border-control-border hover:bg-surface-muted text-xs font-semibold whitespace-nowrap cursor-pointer"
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
                  className="popover-reveal absolute left-0 sm:left-auto sm:right-0 top-full mt-1.5 w-52 max-w-[calc(100vw-2rem)] rounded-xl bg-white border border-control-border shadow-floating p-1.5 space-y-1 z-50"
                >
                  <button
                    type="button"
                    role="menuitem"
                    tabIndex={-1}
                    onClick={() => {
                      handleRecenter();
                      closeMoreMenu(false);
                    }}
                    className="sm:hidden w-full flex items-center gap-2 px-2.5 py-2 min-h-[36px] rounded-lg text-xs font-semibold text-ink-primary hover:bg-paper-bg cursor-pointer transition-colors"
                  >
                    <RotateCcw
                      className="w-3.5 h-3.5 shrink-0 text-ink-secondary"
                      aria-hidden="true"
                    />
                    <span>Center on 962</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    tabIndex={-1}
                    onClick={() => {
                      void handleCopyMapLink();
                    }}
                    className={`w-full flex items-center gap-2 px-2.5 py-2 min-h-[36px] rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                      copiedMapLink
                        ? 'bg-[#2B593F] text-white'
                        : copyMapLinkFailed
                          ? 'bg-potteries-brick text-white'
                          : 'text-ink-primary hover:bg-paper-bg'
                    }`}
                  >
                    {copiedMapLink ? (
                      <>
                        <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>Copied Link</span>
                        <span className="sr-only"> to current map view</span>
                      </>
                    ) : copyMapLinkFailed ? (
                      <>
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>Copy failed</span>
                        <span className="sr-only"> for current map view link</span>
                      </>
                    ) : (
                      <>
                        <LinkHorizontal
                          className="w-3.5 h-3.5 shrink-0 text-ink-secondary"
                          aria-hidden="true"
                        />
                        <span>Copy Link</span>
                        <span className="sr-only"> to current map view</span>
                      </>
                    )}
                  </button>
                  <hr className="my-1 border-0 border-t border-border-hairline" />
                  <p className="px-2.5 pt-0.5 text-xs font-mono-ref uppercase tracking-wider text-ink-secondary">
                    Export
                  </p>
                  {(() => {
                    const activeExportLayers = {
                      ...(showBoreholes ? { boreholes: filteredBoreholes } : {}),
                      ...(showStatutoryHeritage
                        ? { statutoryHeritage: filteredStatutoryHeritage }
                        : {}),
                      ...(showAerialViews ? { aerialViews: HISTORIC_AERIAL_VIEWS } : {}),
                    };
                    const totalExportableFeatures =
                      filteredLandmarks.length +
                      (showBoreholes ? filteredBoreholes.length : 0) +
                      (showStatutoryHeritage ? filteredStatutoryHeritage.length : 0) +
                      (showAerialViews ? HISTORIC_AERIAL_VIEWS.length : 0);
                    const activeTourSummary = tourActive
                      ? WALKTHROUGH_SUMMARIES.find((wt) => wt.guidedTourId === activeTour.id)
                      : undefined;
                    return (
                      <>
                        <SpatialExportButtons
                          role="menuitem"
                          disabled={totalExportableFeatures === 0}
                          gpxLabel="Export Pins (GPX)"
                          geojsonLabel="Export Pins (GeoJSON)"
                          className="w-full flex items-center gap-2 px-2.5 py-2 min-h-[36px] rounded-lg text-xs font-semibold text-ink-primary hover:bg-paper-bg disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer transition-colors"
                          iconClassName="w-3.5 h-3.5 shrink-0 text-ink-secondary"
                          onExportGpx={() => {
                            downloadTextFile(
                              sanitizeExportFilename('962-leek-road-landmarks', 'gpx'),
                              serializeLandmarksToGpx(
                                filteredLandmarks,
                                undefined,
                                activeExportLayers
                              ),
                              'application/gpx+xml;charset=utf-8'
                            );
                            closeMoreMenu(false);
                          }}
                          onExportGeoJson={() => {
                            downloadTextFile(
                              sanitizeExportFilename('962-leek-road-landmarks', 'geojson'),
                              serializeLandmarksToGeoJson(filteredLandmarks, activeExportLayers),
                              'application/geo+json;charset=utf-8'
                            );
                            closeMoreMenu(false);
                          }}
                        />
                        {activeTourSummary && (
                          <SpatialExportButtons
                            role="menuitem"
                            gpxLabel="Export Tour (GPX)"
                            geojsonLabel="Export Tour (GeoJSON)"
                            className="w-full flex items-center gap-2 px-2.5 py-2 min-h-[36px] rounded-lg text-xs font-semibold text-ink-primary hover:bg-paper-bg cursor-pointer transition-colors"
                            iconClassName="w-3.5 h-3.5 shrink-0 text-ink-secondary"
                            onExportGpx={() => {
                              downloadTextFile(
                                sanitizeExportFilename(activeTourSummary.title, 'gpx'),
                                serializeWalkthroughToGpx(activeTourSummary),
                                'application/gpx+xml;charset=utf-8'
                              );
                              closeMoreMenu(false);
                            }}
                            onExportGeoJson={() => {
                              downloadTextFile(
                                sanitizeExportFilename(activeTourSummary.title, 'geojson'),
                                serializeWalkthroughToGeoJson(activeTourSummary),
                                'application/geo+json;charset=utf-8'
                              );
                              closeMoreMenu(false);
                            }}
                          />
                        )}
                      </>
                    );
                  })()}
                  <hr className="my-1 border-0 border-t border-border-hairline" />
                  {(() => {
                    const liveCenter = mapInstanceRef.current?.getCenter?.();
                    const liveZoom = mapInstanceRef.current?.getZoom?.();
                    const nlsHref = buildNlsSideBySideUrl(
                      liveCenter?.lat ?? CORRIDOR_CENTER.lat,
                      liveCenter?.lng ?? CORRIDOR_CENTER.lon,
                      {
                        zoom: liveZoom,
                        leftLayerId: historicLayerId,
                        rightLayerId: baseLayerId,
                      }
                    );
                    return (
                      <a
                        role="menuitem"
                        tabIndex={-1}
                        href={nlsHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => closeMoreMenu(false)}
                        className="w-full flex items-center justify-between gap-2 px-2.5 py-2 min-h-[36px] rounded-lg text-xs font-semibold text-[#1F4E5F] hover:bg-paper-bg"
                      >
                        <span>Historic Maps Side-by-Side</span>
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span className="sr-only"> (opens in new tab)</span>
                      </a>
                    );
                  })()}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Direct Dual-Layer Comparison Bar (Historic-to-Historic & Historic-to-Modern) */}
        <div
          ref={comparisonBarRef}
          data-testid="map-dual-layer-bar"
          className="grid grid-cols-[minmax(0,1fr)_auto] sm:flex sm:flex-nowrap items-center gap-1.5 sm:gap-2 pt-1.5 border-t border-border-hairline"
        >
          <div className="col-start-1 row-start-1 sm:col-auto sm:row-auto flex items-center gap-1.5 min-w-0 sm:flex-1">
            <label
              htmlFor="historic-os-select"
              className="w-14 sm:w-auto text-xs font-semibold text-potteries-brick whitespace-nowrap shrink-0"
            >
              <span aria-hidden="true">
                {comparisonMode === 'side-by-side'
                  ? isStackedSideBySide
                    ? 'Top:'
                    : 'Left:'
                  : comparisonMode === 'split'
                    ? 'Left:'
                    : 'Overlay:'}
              </span>
              <span className="sr-only">
                {comparisonMode === 'side-by-side'
                  ? isStackedSideBySide
                    ? 'Top comparison layer (Historic OS Map Overlay)'
                    : 'Left comparison layer (Historic OS Map Overlay)'
                  : comparisonMode === 'split'
                    ? 'Left comparison layer (Historic OS Map Overlay)'
                    : 'Top overlay layer (Historic OS Map Overlay)'}
              </span>
            </label>
            <select
              id="historic-os-select"
              value={historicLayerId}
              onChange={(e) => setHistoricLayerId(e.target.value as MapComparisonLayerId)}
              className="w-full min-w-0 px-2 py-1 min-h-[36px] rounded-lg text-xs font-semibold bg-paper-bg text-ink-primary border border-control-border focus:border-blue-brick cursor-pointer truncate"
            >
              <ComparisonLayerOptions />
            </select>
          </div>

          <button
            type="button"
            onClick={handleSwapComparisonLayers}
            aria-label="Swap comparison map layers"
            title="Swap left/overlay and right/base map layers"
            className="col-start-2 row-start-1 row-span-2 self-stretch sm:col-auto sm:row-auto sm:row-span-1 sm:self-auto inline-flex items-center justify-center gap-1 px-2.5 py-1 min-h-[36px] min-w-[36px] rounded-lg bg-paper-bg text-blue-brick border border-control-border hover:bg-surface-muted text-xs font-semibold whitespace-nowrap cursor-pointer shrink-0"
          >
            <ArrowLeftRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden md:inline">Swap</span>
          </button>

          <div className="col-start-1 row-start-2 sm:col-auto sm:row-auto flex items-center gap-1.5 min-w-0 sm:flex-1">
            <label
              htmlFor="historic-base-select"
              className="w-14 sm:w-auto text-xs font-semibold text-blue-brick whitespace-nowrap shrink-0"
            >
              <span aria-hidden="true">
                {comparisonMode === 'side-by-side'
                  ? isStackedSideBySide
                    ? 'Bottom:'
                    : 'Right:'
                  : comparisonMode === 'split'
                    ? 'Right:'
                    : 'Base:'}
              </span>
              <span className="sr-only">
                {comparisonMode === 'side-by-side'
                  ? isStackedSideBySide
                    ? 'Bottom comparison layer'
                    : 'Right comparison layer'
                  : comparisonMode === 'split'
                    ? 'Right comparison layer'
                    : 'Base map layer'}
              </span>
            </label>
            <select
              id="historic-base-select"
              value={baseLayerId}
              onChange={(e) => setBaseLayerId(e.target.value as MapComparisonLayerId)}
              className="w-full min-w-0 px-2 py-1 min-h-[36px] rounded-lg text-xs font-semibold bg-paper-bg text-ink-primary border border-control-border focus:border-blue-brick cursor-pointer truncate"
            >
              <ComparisonLayerOptions />
            </select>
          </div>
        </div>

        {/* Responsive Layers & Filters Sheet (viewport-safe bottom sheet on mobile, anchored panel on desktop) */}
        {layersPopoverOpen && (
          <>
            <div
              data-testid="historic-map-layers-backdrop"
              aria-hidden="true"
              onClick={() => {
                setLayersPopoverOpen(false);
                layersBtnRef.current?.focus();
              }}
              className={MOBILE_SHEET_SCRIM_CLASS}
            />
            <aside
              ref={layersPopoverRef}
              id="historic-map-layers-popover"
              aria-label="Layers and Filters"
              className={`${MOBILE_DOCKED_SHEET_CLASS} max-h-[min(70dvh,calc(100dvh-7.5rem))] sm:absolute sm:inset-x-auto sm:bottom-auto sm:right-2 lg:right-36 sm:top-full sm:mt-2 sm:w-[380px] sm:max-w-[calc(100vw-2rem)] sm:max-h-[min(68vh,calc(100vh-14rem))] overflow-y-auto overscroll-contain bg-white border border-control-border px-4 pb-4 pt-0 space-y-3.5`}
            >
              <div className="sticky top-0 z-10 -mx-4 px-4 pt-3 pb-2 bg-white border-b border-border-hairline flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-blue-brick">
                  Layers &amp; Filters
                </span>
                <div className="flex items-center gap-1.5">
                  {activeLayerFilterCount > 0 && (
                    <button
                      type="button"
                      onClick={handleResetAllLayersAndFilters}
                      className="inline-flex items-center gap-1 px-2 py-1 min-h-[32px] rounded-lg text-xs font-semibold text-potteries-brick hover:bg-paper-bg cursor-pointer"
                    >
                      Reset all
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setLayersPopoverOpen(false);
                      layersBtnRef.current?.focus();
                    }}
                    className="inline-flex items-center gap-1 px-2 py-1 min-h-[32px] rounded-lg text-xs font-semibold text-ink-secondary hover:text-ink-primary hover:bg-paper-bg cursor-pointer"
                  >
                    <span>Close</span>
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Everyday Controls: Walking Trail Routes */}
              <div className="space-y-1.5">
                <span className="block text-xs font-semibold text-ink-secondary">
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
                        ? 'bg-ink-primary text-white border-ink-primary'
                        : 'bg-paper-bg text-ink-primary border-control-border hover:bg-surface-muted'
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
                            : 'bg-paper-bg text-ink-primary border-control-border hover:bg-surface-muted'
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

              {/* Everyday Controls: Map Pin Category Filters */}
              <div className="space-y-1.5 pt-2.5 border-t border-border-hairline">
                <span className="block text-xs font-semibold text-ink-secondary">Map Pins</span>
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
                            ? 'bg-potteries-brick text-white border-potteries-brick'
                            : 'bg-paper-bg text-ink-secondary border-control-border hover:bg-surface-muted'
                        }`}
                      >
                        {filter} ({count})
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Everyday Controls: 1931–1937 Aerials & Fade Opacity Presets */}
              <div className="space-y-2.5 pt-2.5 border-t border-border-hairline">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-ink-secondary">
                    1931–1937 Aerials
                  </span>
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
                        : 'bg-paper-bg text-ink-primary border-control-border hover:bg-surface-muted'
                    }`}
                  >
                    <Camera className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>1931–1937 Aerials ({HISTORIC_AERIAL_VIEWS.length})</span>
                  </button>
                </div>

                {comparisonMode === 'fade' && (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-ink-secondary">
                      Opacity Presets
                    </span>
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
                          className={`min-h-[36px] sm:min-h-[30px] px-2 py-1 rounded-full text-xs font-semibold border whitespace-nowrap cursor-pointer transition-colors ${
                            historicOpacity === preset.value
                              ? 'bg-potteries-brick text-white border-potteries-brick'
                              : 'bg-white text-ink-secondary border-control-border hover:bg-surface-muted'
                          }`}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Specialist Tier: Collapsed Research & GIS Tools Disclosure */}
              <div className="pt-2.5 border-t border-border-hairline">
                <button
                  type="button"
                  aria-expanded={researchToolsOpen}
                  aria-controls="historic-map-research-tools"
                  onClick={() => setResearchToolsOpen((prev) => !prev)}
                  className="w-full flex items-center justify-between gap-2 px-2.5 py-2 min-h-[36px] rounded-lg bg-paper-bg hover:bg-surface-muted border border-control-border text-xs font-semibold text-blue-brick cursor-pointer transition-colors"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Pickaxe className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Research &amp; GIS Tools</span>
                  </span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 shrink-0 transition-transform ${researchToolsOpen ? 'rotate-180' : ''}`}
                    aria-hidden="true"
                  />
                </button>

                {researchToolsOpen && (
                  <div
                    id="historic-map-research-tools"
                    className={`${DISCLOSURE_REVEAL_CLASS} mt-2.5 space-y-3 pl-1`}
                  >
                    {/* Map Tile Source */}
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-ink-secondary">
                        Map Tile Source
                      </span>
                      {/* biome-ignore lint/a11y/useSemanticElements: flex button toggle group uses ARIA group */}
                      <div className="flex gap-1" role="group" aria-label="Map tile source mode">
                        <button
                          type="button"
                          aria-pressed={tileMode === 'live'}
                          onClick={() => setTileMode('live')}
                          className={`px-2.5 py-1 min-h-[32px] rounded-lg text-xs font-semibold border whitespace-nowrap transition-colors cursor-pointer ${
                            tileMode === 'live'
                              ? 'bg-blue-brick text-white border-blue-brick'
                              : 'bg-paper-bg text-ink-secondary border-control-border hover:bg-surface-muted'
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
                              ? 'bg-potteries-brick text-white border-potteries-brick'
                              : 'bg-paper-bg text-ink-secondary border-control-border hover:bg-surface-muted'
                          }`}
                        >
                          Local Plates
                        </button>
                      </div>
                    </div>

                    {/* Research Layers: BGS Boreholes (69) & Statutory Heritage (29) */}
                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-border-hairline">
                      <span className="text-xs font-semibold text-ink-secondary">
                        Research Layers
                      </span>
                      {/* biome-ignore lint/a11y/useSemanticElements: research layer toggles use ARIA group */}
                      <div
                        className="flex flex-wrap justify-end gap-1"
                        role="group"
                        aria-label="Research map layers"
                      >
                        <button
                          type="button"
                          aria-pressed={showBoreholes}
                          onClick={() => {
                            setShowBoreholes((prev) => {
                              const next = !prev;
                              setLiveStatus(
                                next
                                  ? `Showing ${BGS_BOREHOLES.length} geocoded BGS boreholes on the map.`
                                  : 'Hidden BGS boreholes layer.'
                              );
                              return next;
                            });
                          }}
                          className={`px-2 py-1 min-h-[32px] rounded-lg text-xs font-semibold border whitespace-nowrap transition-colors cursor-pointer ${
                            showBoreholes
                              ? 'bg-[#2B593F] text-white border-[#2B593F]'
                              : 'bg-paper-bg text-ink-primary border-control-border hover:bg-surface-muted'
                          }`}
                        >
                          Boreholes ({BGS_BOREHOLES.length})
                        </button>
                        <button
                          type="button"
                          aria-pressed={showStatutoryHeritage}
                          onClick={() => {
                            setShowStatutoryHeritage((prev) => {
                              const next = !prev;
                              setLiveStatus(
                                next
                                  ? `Showing ${STATUTORY_HERITAGE_RECORDS.length} statutory heritage designations on the map.`
                                  : 'Hidden statutory heritage layer.'
                              );
                              return next;
                            });
                          }}
                          className={`px-2 py-1 min-h-[32px] rounded-lg text-xs font-semibold border whitespace-nowrap transition-colors cursor-pointer ${
                            showStatutoryHeritage
                              ? 'bg-[#6D28D9] text-white border-[#6D28D9]'
                              : 'bg-paper-bg text-ink-primary border-control-border hover:bg-surface-muted'
                          }`}
                        >
                          Statutory Heritage ({STATUTORY_HERITAGE_RECORDS.length})
                        </button>
                      </div>
                    </div>

                    {/* Measure Tools */}
                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-border-hairline">
                      <span className="text-xs font-semibold text-ink-secondary">
                        Measure on Map
                      </span>
                      {/* biome-ignore lint/a11y/useSemanticElements: measure mode toggle group uses ARIA group */}
                      <div className="flex gap-1" role="group" aria-label="Map measurement tool">
                        <button
                          type="button"
                          aria-pressed={measureMode === 'distance'}
                          onClick={() => {
                            const nextMode = measureMode === 'distance' ? 'off' : 'distance';
                            setMeasureMode(nextMode);
                            setMeasurePoints([]);
                            if (nextMode !== 'off') {
                              setLayersPopoverOpen(false);
                            }
                          }}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 min-h-[32px] rounded-lg text-xs font-semibold border whitespace-nowrap transition-colors cursor-pointer ${
                            measureMode === 'distance'
                              ? 'bg-potteries-brick text-white border-potteries-brick'
                              : 'bg-paper-bg text-blue-brick border-control-border hover:bg-surface-muted'
                          }`}
                        >
                          <Ruler className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Distance</span>
                        </button>
                        <button
                          type="button"
                          aria-pressed={measureMode === 'area'}
                          onClick={() => {
                            const nextMode = measureMode === 'area' ? 'off' : 'area';
                            setMeasureMode(nextMode);
                            setMeasurePoints([]);
                            if (nextMode !== 'off') {
                              setLayersPopoverOpen(false);
                            }
                          }}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 min-h-[32px] rounded-lg text-xs font-semibold border whitespace-nowrap transition-colors cursor-pointer ${
                            measureMode === 'area'
                              ? 'bg-potteries-brick text-white border-potteries-brick'
                              : 'bg-paper-bg text-blue-brick border-control-border hover:bg-surface-muted'
                          }`}
                        >
                          <span>Area</span>
                        </button>
                      </div>
                    </div>

                    {/* Underground Colliery, Geology & LiDAR Terrain Relief */}
                    <div className="space-y-2 pt-2 border-t border-border-hairline">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-blue-brick">
                        <Pickaxe className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Underground Colliery, Geology &amp; LiDAR Terrain Relief</span>
                      </div>
                      {/* biome-ignore lint/a11y/useSemanticElements: flex button toggle group uses ARIA group instead of fieldset */}
                      <div
                        className="flex flex-wrap gap-1.5"
                        role="group"
                        aria-label="Geology, mining, and LiDAR terrain relief overlays"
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
                                  ? 'bg-blue-brick text-white border-blue-brick'
                                  : 'bg-paper-bg text-ink-primary border-control-border hover:bg-surface-muted'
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
                              ? 'bg-potteries-brick text-white border-potteries-brick'
                              : 'bg-paper-bg text-ink-primary border-control-border hover:bg-surface-muted'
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
                          className="inline-flex items-center min-h-[36px] sm:min-h-[32px] px-2 py-1 rounded text-potteries-brick hover:bg-potteries-brick/10 hover:underline font-medium cursor-pointer"
                        >
                          View 2026 Mining Remediation Authority Mine Entries Plate
                        </button>
                        <span aria-hidden="true" className="text-ink-secondary">
                          ·
                        </span>
                        <button
                          type="button"
                          onClick={() => openPlateByFilename('coal_shallow_workings_2026.png')}
                          className="inline-flex items-center min-h-[36px] sm:min-h-[32px] px-2 py-1 rounded text-potteries-brick hover:bg-potteries-brick/10 hover:underline font-medium cursor-pointer"
                        >
                          View 2026 Shallow Workings Plate
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </aside>
          </>
        )}
      </section>

      {/* Active Measure Tool Readout Bar */}
      {measureMode !== 'off' && (
        <div
          role="status"
          aria-live="polite"
          className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded-lg bg-potteries-brick/10 border border-potteries-brick/35 text-xs text-ink-primary"
        >
          <div className="flex flex-wrap items-center gap-2">
            <Ruler className="w-4 h-4 text-potteries-brick shrink-0" aria-hidden="true" />
            <span className="font-semibold">
              {measureMode === 'distance' ? 'Distance Measure' : 'Area Measure'}:
            </span>
            <span className="font-mono-ref text-blue-brick">
              {measureMode === 'distance'
                ? measurePoints.length >= 2
                  ? formatDistanceMetricImperial(computePolylineDistanceMeters(measurePoints))
                  : 'Click two or more points on the map'
                : measurePoints.length >= 3
                  ? formatAreaMetricImperial(computePolygonAreaSqMeters(measurePoints))
                  : 'Click three or more points to enclose an area'}
            </span>
            <span className="text-xs font-mono-ref text-ink-secondary">
              ({measurePoints.length} pt{measurePoints.length === 1 ? '' : 's'} · Esc to exit)
            </span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              disabled={measurePoints.length === 0}
              onClick={() => setMeasurePoints((prev) => prev.slice(0, -1))}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] sm:min-h-[32px] rounded bg-white border border-control-border text-blue-brick hover:bg-surface-muted disabled:opacity-45 cursor-pointer"
            >
              <Undo2 className="w-3 h-3" aria-hidden="true" />
              <span>Undo</span>
            </button>
            <button
              type="button"
              disabled={measurePoints.length === 0}
              onClick={() => setMeasurePoints([])}
              className="inline-flex items-center px-2.5 py-1.5 min-h-[36px] sm:min-h-[32px] rounded bg-white border border-control-border text-blue-brick hover:bg-surface-muted disabled:opacity-45 cursor-pointer"
            >
              Clear
            </button>
            {((measureMode === 'distance' && measurePoints.length >= 2) ||
              (measureMode === 'area' && measurePoints.length >= 3)) && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    const summary =
                      measureMode === 'distance'
                        ? formatDistanceMetricImperial(computePolylineDistanceMeters(measurePoints))
                        : formatAreaMetricImperial(computePolygonAreaSqMeters(measurePoints));
                    void copyWithFeedback(
                      summary,
                      setCopiedMeasure,
                      setCopyMeasureFailed,
                      'Could not copy measurement to clipboard.'
                    );
                  }}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] sm:min-h-[32px] rounded text-white cursor-pointer transition-colors ${
                    copyMeasureFailed
                      ? 'bg-potteries-brick hover:bg-potteries-brick-hover'
                      : 'bg-blue-brick hover:bg-blue-brick-hover'
                  }`}
                >
                  {copiedMeasure ? (
                    <Check className="w-3 h-3" aria-hidden="true" />
                  ) : copyMeasureFailed ? (
                    <AlertTriangle className="w-3 h-3" aria-hidden="true" />
                  ) : (
                    <Copy className="w-3 h-3" aria-hidden="true" />
                  )}
                  <span>
                    {copiedMeasure ? 'Copied' : copyMeasureFailed ? 'Copy failed' : 'Copy'}
                  </span>
                </button>
                <MeasureExportMenu
                  onExportGpx={() =>
                    downloadTextFile(
                      sanitizeExportFilename(`measured-${measureMode}`, 'gpx'),
                      serializeMeasureToGpx(measurePoints, measureMode),
                      'application/gpx+xml;charset=utf-8'
                    )
                  }
                  onExportGeoJson={() =>
                    downloadTextFile(
                      sanitizeExportFilename(`measured-${measureMode}`, 'geojson'),
                      serializeMeasureToGeoJson(measurePoints, measureMode),
                      'application/geo+json;charset=utf-8'
                    )
                  }
                />
              </>
            )}
            <button
              type="button"
              onClick={() => {
                setMeasureMode('off');
                setMeasurePoints([]);
              }}
              className="inline-flex items-center px-2.5 py-1.5 min-h-[36px] sm:min-h-[32px] rounded bg-potteries-brick text-white font-semibold cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      )}

      {/* Plotted Research Pack Banner */}
      {plottedPackLandmarkSet && (
        <div
          role="status"
          aria-live="polite"
          data-testid="plotted-pack-banner"
          className="print-hidden flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded-lg bg-paper-bg border border-blue-brick/35 text-xs text-ink-primary shadow-card"
        >
          <div className="flex items-center gap-2 min-w-0">
            <MapPin className="w-4 h-4 text-potteries-brick shrink-0" aria-hidden="true" />
            <span className="font-semibold truncate">
              Plotted pack: {plottedPackTitle || 'Saved Collection'} ({filteredLandmarks.length}{' '}
              {filteredLandmarks.length === 1 ? 'stop' : 'stops'})
            </span>
          </div>
          {onClearPlottedPack && (
            <button
              type="button"
              onClick={onClearPlottedPack}
              className="inline-flex items-center gap-1 px-2.5 py-1 min-h-[36px] sm:min-h-[30px] rounded-lg bg-white text-ink-primary border border-control-border hover:bg-surface-muted font-semibold cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Show all stops</span>
            </button>
          )}
        </div>
      )}

      {/* Dismissible "What's Here" Spatial Lookup Card */}
      {coordinatePin &&
        (() => {
          const grid8 =
            coordinatePin.gridRef ?? wgs84ToOsgb36GridRef(coordinatePin.lat, coordinatePin.lon, 8);
          const grid10 = wgs84ToOsgb36GridRef(coordinatePin.lat, coordinatePin.lon, 10);
          const walkFromHome = getWalkingDistanceFromHome(coordinatePin.lat, coordinatePin.lon);
          const nearestLandmarks = MAP_LANDMARKS.map((lm) => ({
            lm,
            meters: Math.round(
              computeDistanceMeters(coordinatePin.lat, coordinatePin.lon, lm.lat, lm.lon)
            ),
          }))
            .sort((a, b) => a.meters - b.meters)
            .slice(0, 3);
          const nearestBoreholes = BGS_BOREHOLES.map((bh) => ({
            bh,
            meters: Math.round(
              computeDistanceMeters(coordinatePin.lat, coordinatePin.lon, bh.lat, bh.lon)
            ),
          }))
            .sort((a, b) => a.meters - b.meters)
            .slice(0, 2);
          const nearestHeritage = STATUTORY_HERITAGE_RECORDS.map((rec) => ({
            rec,
            meters: Math.round(
              computeDistanceMeters(coordinatePin.lat, coordinatePin.lon, rec.lat, rec.lon)
            ),
          }))
            .sort((a, b) => a.meters - b.meters)
            .slice(0, 2);
          const nearestAerials = HISTORIC_AERIAL_VIEWS.map((view) => ({
            view,
            meters: Math.round(
              computeDistanceMeters(coordinatePin.lat, coordinatePin.lon, view.lat, view.lon)
            ),
          }))
            .sort((a, b) => a.meters - b.meters)
            .slice(0, 2);

          return (
            <section
              aria-label="What's here spatial lookup"
              data-testid="coordinate-pin-card"
              className="print-hidden rounded-xl bg-white border border-potteries-brick/45 shadow-card px-3.5 py-2.5 text-xs text-ink-primary space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <MapPin className="w-4 h-4 text-potteries-brick shrink-0" aria-hidden="true" />
                  <span className="font-semibold">What’s Here:</span>
                  {grid8 && (
                    <span className="font-mono-ref font-semibold text-blue-brick">{grid8}</span>
                  )}
                  {grid10 && grid10 !== grid8 && (
                    <span className="font-mono-ref text-xs text-ink-secondary">
                      (10-fig {grid10})
                    </span>
                  )}
                  <span className="font-mono-ref text-ink-secondary tabular-nums">
                    ({coordinatePin.lat.toFixed(5)}, {coordinatePin.lon.toFixed(5)})
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-paper-bg border border-border-hairline text-xs text-ink-secondary">
                    <Footprints
                      className="w-3 h-3 text-potteries-brick shrink-0"
                      aria-hidden="true"
                    />
                    {walkFromHome.label} from 962 Leek Rd
                  </span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => void handleCopyCoordinatePinLink()}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[44px] sm:min-h-[32px] rounded-lg bg-paper-bg text-blue-brick border border-control-border hover:bg-surface-muted font-semibold cursor-pointer"
                  >
                    {copiedPinLink ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#2B593F]" aria-hidden="true" />
                        <span>Copied Link</span>
                      </>
                    ) : copyPinLinkFailed ? (
                      <>
                        <AlertTriangle
                          className="w-3.5 h-3.5 text-potteries-brick"
                          aria-hidden="true"
                        />
                        <span>Copy failed</span>
                      </>
                    ) : (
                      <>
                        <LinkHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Copy Link</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setCoordinatePin(null)}
                    aria-label="Dismiss coordinate pin"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[44px] sm:min-h-[32px] rounded-lg bg-surface-muted text-ink-primary hover:bg-border-hairline font-semibold cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Dismiss</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 pt-2 border-t border-border-hairline">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-ink-secondary mb-1">
                    Nearest Landmarks
                  </p>
                  <ul className="space-y-1">
                    {nearestLandmarks.map(({ lm, meters }) => (
                      <li key={lm.id}>
                        <button
                          type="button"
                          onClick={() => handleSelectLandmark(lm, { scrollAndFocus: false })}
                          className="w-full text-left flex items-center justify-between gap-1.5 px-2 py-1 rounded hover:bg-paper-bg text-ink-primary cursor-pointer"
                        >
                          <span className="truncate font-medium">{lm.shortTitle}</span>
                          <span className="font-mono-ref text-xs text-ink-secondary shrink-0">
                            {meters} m
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-ink-secondary mb-1">
                    Nearest BGS Boreholes
                  </p>
                  <ul className="space-y-1">
                    {nearestBoreholes.map(({ bh, meters }) => (
                      <li
                        key={bh.id}
                        className="flex items-center justify-between gap-1.5 px-2 py-1"
                      >
                        {bh.scanUrl ? (
                          <a
                            href={bh.scanUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="truncate text-blue-brick hover:underline font-medium"
                          >
                            {bh.id} ({bh.year}) ↗
                          </a>
                        ) : (
                          <span className="truncate text-ink-primary font-medium">
                            {bh.id} ({bh.year})
                          </span>
                        )}
                        <span className="font-mono-ref text-xs text-ink-secondary shrink-0">
                          {meters} m
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-ink-secondary mb-1">
                    Nearest Statutory Heritage
                  </p>
                  <ul className="space-y-1">
                    {nearestHeritage.map(({ rec, meters }) => (
                      <li
                        key={rec.id}
                        className="flex items-center justify-between gap-1.5 px-2 py-1"
                      >
                        <a
                          href={rec.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="truncate text-blue-brick hover:underline font-medium"
                        >
                          {rec.name} ↗
                        </a>
                        <span className="font-mono-ref text-xs text-ink-secondary shrink-0">
                          {meters} m
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-ink-secondary mb-1">
                    Nearest 1930s Aerials
                  </p>
                  <ul className="space-y-1">
                    {nearestAerials.map(({ view, meters }) => (
                      <li key={view.id}>
                        <button
                          type="button"
                          onClick={() => openPlateByFilename(view.imageFile)}
                          className="w-full text-left flex items-center justify-between gap-1.5 px-2 py-1 rounded hover:bg-paper-bg text-ink-primary cursor-pointer"
                        >
                          <span className="truncate font-medium">
                            {view.archiveRef} ({view.year})
                          </span>
                          <span className="font-mono-ref text-xs text-ink-secondary shrink-0">
                            {meters} m
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>
          );
        })()}

      {/* 45m GPS Proximity Arrival Banner */}
      {arrivalBannerStop &&
        (() => {
          const arrivalStory = getStoryForLandmark(arrivalBannerStop.stop.id);
          const matchedTourStop = (() => {
            for (const tour of GUIDED_TOURS) {
              const stop = tour.stops.find((s) => s.landmarkId === arrivalBannerStop.stop.id);
              if (stop) return { tourId: tour.id, stopId: stop.id };
            }
            return null;
          })();
          const stampTargetId = arrivalStory ? arrivalStory.id : arrivalBannerStop.stop.id;
          const stamped = isSpotted(stampTargetId);
          return (
            <div
              role="status"
              aria-live="polite"
              data-testid="gps-arrival-banner"
              className="print-hidden flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-[#EEF4F0] border border-[#3E5C45]/45 text-xs text-ink-primary shadow-card"
            >
              <div className="flex items-center gap-2 min-w-0">
                <LocateFixed className="w-4 h-4 text-[#2B593F] shrink-0" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="font-semibold text-[#1F3A26] truncate">
                    Arrived near {arrivalBannerStop.stop.shortTitle} (
                    {arrivalBannerStop.walk.meters} m away)
                  </p>
                  <p className="text-xs text-ink-secondary truncate">
                    {arrivalBannerStop.stop.era}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                {(arrivalStory || matchedTourStop) && audioTour?.speechAvailable && (
                  <button
                    type="button"
                    onClick={() => {
                      if (arrivalStory) {
                        const trailQueue = getStoriesForAdventure(arrivalStory.adventureId).map(
                          (s) => s.id
                        );
                        audioTour.playStory(arrivalStory, trailQueue);
                      } else if (matchedTourStop) {
                        void audioTour.playGuidedStop(
                          matchedTourStop.tourId,
                          matchedTourStop.stopId
                        );
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[44px] sm:min-h-[34px] rounded-lg bg-potteries-brick text-white hover:bg-potteries-brick-hover font-semibold cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Play Audio</span>
                  </button>
                )}
                <button
                  type="button"
                  aria-pressed={stamped}
                  onClick={() => toggleSpotted(stampTargetId)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[44px] sm:min-h-[34px] rounded-lg font-semibold border transition-colors cursor-pointer ${
                    stamped
                      ? 'bg-[#3E5C45] text-white border-[#3E5C45]'
                      : 'bg-white text-[#2B593F] border-[#3E5C45] hover:bg-paper-bg'
                  }`}
                >
                  <Stamp className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{stamped ? 'Stamped ✓' : 'Stamp Passport'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    suppressedArrivalIdsRef.current.add(arrivalBannerStop.stop.id);
                    setArrivalBannerStop(null);
                  }}
                  aria-label="Dismiss arrival notification"
                  className="inline-flex items-center justify-center px-2.5 py-1.5 min-h-[44px] sm:min-h-[34px] rounded-lg bg-white text-ink-secondary border border-control-border hover:bg-paper-bg font-semibold cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
            </div>
          );
        })()}

      {/* Graceful Fallback Notice if an External Tile/WMS Endpoint Fails */}
      {tileErrorLabels.length > 0 && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-start justify-between gap-3 p-3 rounded-lg bg-[#FDF3E7] border border-[#E7D09D] text-xs text-[#5C3A14]"
        >
          <div className="flex items-start gap-2">
            <TriangleExclamationPoint
              className="w-4 h-4 shrink-0 mt-0.5 text-potteries-brick"
              aria-hidden="true"
            />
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
                className="inline-flex items-center justify-center min-h-[36px] sm:min-h-[32px] px-3 py-1.5 rounded bg-potteries-brick text-white text-xs font-semibold hover:bg-potteries-brick-hover cursor-pointer"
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

      {/* Friendly Geolocation Status Banner + Nearest Stop & Recenter Chips */}
      <MapStatusBanner
        message={locationStatus}
        onDismiss={() => setLocationStatus(null)}
        returnFocusRef={locateMeBtnRef}
      />

      {userLocation &&
        (nearestStop || gpsFollowPaused) &&
        (() => {
          const bearingDeg = nearestStop
            ? computeBearingDegrees(
                userLocation.lat,
                userLocation.lon,
                nearestStop.stop.lat,
                nearestStop.stop.lon
              )
            : null;
          const cardinalDir = bearingDeg !== null ? formatCardinalDirection(bearingDeg) : null;
          return (
            <section
              aria-label="Live walking controls"
              className="flex flex-wrap items-center gap-2 px-3 py-2 rounded-lg bg-[#1F5E5B]/10 border border-[#1F5E5B]/30 text-xs"
            >
              {nearestStop && (
                <button
                  type="button"
                  onClick={() => handleSelectLandmark(nearestStop.stop, { scrollAndFocus: false })}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-full bg-white text-[#1F5E5B] border border-[#1F5E5B] hover:bg-paper-bg font-semibold cursor-pointer"
                >
                  <Footprints className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>
                    Nearest stop: {nearestStop.stop.shortTitle} ({nearestStop.walk.label})
                  </span>
                  {bearingDeg !== null && cardinalDir && (
                    <span
                      data-testid="nearest-stop-bearing"
                      className="inline-flex items-center gap-0.5 pl-1 border-l border-[#1F5E5B]/30 font-mono-ref text-xs"
                      title={`Bearing ${Math.round(bearingDeg)}° (${cardinalDir})`}
                    >
                      <Navigation
                        className="w-3 h-3 shrink-0 motion-reduce:transition-none transition-transform"
                        style={{ transform: `rotate(${Math.round(bearingDeg)}deg)` }}
                        aria-hidden="true"
                      />
                      <span>{cardinalDir}</span>
                    </span>
                  )}
                </button>
              )}

              {audioTour?.speechAvailable && (
                <div className="inline-flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={handsFreeAudio}
                    onClick={() => {
                      const next = !handsFreeAudio;
                      setHandsFreeAudio(next);
                      saveHandsFreeAudioPrefs(next, geofenceRadius);
                      if (next) {
                        audioTour.primeAudioForHandsFree?.();
                        setLiveStatus(
                          `Hands-Free Audio enabled (auto-plays within ${geofenceRadius} m).`
                        );
                      } else {
                        setLiveStatus('Hands-Free Audio disabled.');
                      }
                    }}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-full border font-semibold transition-colors cursor-pointer ${
                      handsFreeAudio
                        ? 'bg-potteries-brick text-white border-potteries-brick'
                        : 'bg-white text-ink-primary border-control-border hover:bg-paper-bg'
                    }`}
                  >
                    <Volume2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Hands-Free Audio: {handsFreeAudio ? 'On' : 'Off'}</span>
                  </button>

                  {handsFreeAudio && (
                    <fieldset
                      aria-label="Geofence trigger radius"
                      className="inline-flex items-center rounded-full bg-white border border-control-border p-0.5 m-0"
                    >
                      {GEOFENCE_RADIUS_OPTIONS.map((radius) => (
                        <button
                          key={radius}
                          type="button"
                          aria-pressed={geofenceRadius === radius}
                          onClick={() => {
                            setGeofenceRadius(radius);
                            saveHandsFreeAudioPrefs(handsFreeAudio, radius);
                            setLiveStatus(
                              `Hands-Free Audio trigger radius set to ${radius} metres.`
                            );
                          }}
                          className={`px-2 py-1 min-h-[30px] rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                            geofenceRadius === radius
                              ? 'bg-[#1F5E5B] text-white'
                              : 'text-ink-secondary hover:bg-paper-bg'
                          }`}
                        >
                          {radius}m
                        </button>
                      ))}
                    </fieldset>
                  )}
                </div>
              )}

              {gpsFollowPaused && (
                <button
                  type="button"
                  onClick={handleRecenterOnUser}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-full bg-[#1F5E5B] text-white hover:bg-[#174846] font-semibold cursor-pointer"
                >
                  <LocateFixed className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Recenter on me</span>
                </button>
              )}
            </section>
          );
        })()}

      {/* Main Map Canvas + Height-Matched Docked Right Rail (Era Tour / Landmark Inspector) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <section
          aria-label="Interactive corridor map"
          className="lg:col-span-8 bg-white rounded-2xl border border-border-hairline overflow-hidden shadow-card flex flex-col lg:h-[clamp(480px,calc(100dvh-18rem),646px)]"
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
            className="print-hidden sr-only focus:not-sr-only focus:inline-flex focus:items-center focus:justify-center focus:self-start focus:m-2 focus:px-3 focus:py-2 focus:min-h-[36px] focus:rounded-lg focus:bg-blue-brick focus:text-white focus:text-xs focus:font-semibold focus:outline-2 focus:outline-offset-2 focus:outline-potteries-brick"
          >
            Skip to landmark details
          </a>
          <div
            ref={mapWrapperRef}
            data-comparison-mode={comparisonMode}
            className={`relative isolate z-0 w-full h-[clamp(360px,56svh,490px)] sm:h-[500px] lg:h-auto lg:flex-1 lg:min-h-0 ${
              isSideBySide
                ? 'grid grid-cols-1 grid-rows-2 sm:grid-cols-2 sm:grid-rows-1 gap-1 bg-border-hairline'
                : 'bg-surface-muted'
            }`}
          >
            <div
              className={
                isSideBySide
                  ? 'relative w-full h-full min-h-0'
                  : 'relative w-full h-[clamp(360px,56svh,490px)] sm:h-[520px] md:h-[560px] min-h-0'
              }
            >
              {/* biome-ignore lint/a11y/useSemanticElements: Leaflet map container div exposes ARIA region landmark */}
              <div
                ref={mapContainerRef}
                data-testid="historic-map-canvas"
                role="region"
                aria-label={
                  isSideBySide
                    ? `${isStackedSideBySide ? 'Top' : 'Left'} comparison map pane showing ${activeHistoricBadgeLabel}`
                    : 'Interactive corridor map canvas centred on 962 Leek Road'
                }
                className="w-full h-full relative z-10"
              />
              {isSideBySide && (
                <span
                  data-testid="side-by-side-left-badge"
                  className="pointer-events-none absolute top-2 right-2 z-20 px-2.5 py-1 rounded-full bg-ink-primary/85 text-white text-xs font-mono-ref font-semibold shadow-card"
                >
                  {isStackedSideBySide ? 'Top' : 'Left'}: {activeHistoricBadgeLabel}
                </span>
              )}
            </div>

            {isSideBySide && (
              <div className="relative w-full h-full min-h-0">
                {/* biome-ignore lint/a11y/useSemanticElements: Secondary Leaflet comparison pane exposes ARIA region landmark */}
                <div
                  ref={rightMapContainerRef}
                  data-testid="historic-map-canvas-right"
                  role="region"
                  aria-label={`${isStackedSideBySide ? 'Bottom' : 'Right'} comparison map pane showing ${activeBaseBadgeLabel}`}
                  className="w-full h-full relative z-10"
                />
                <span
                  data-testid="side-by-side-right-badge"
                  className="pointer-events-none absolute top-2 right-2 z-20 px-2.5 py-1 rounded-full bg-blue-brick/90 text-white text-xs font-mono-ref font-semibold shadow-card"
                >
                  {isStackedSideBySide ? 'Bottom' : 'Right'}: {activeBaseBadgeLabel}
                </span>
              </div>
            )}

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

            {/* Movable Circular Spyglass Lens Overlay */}
            {comparisonMode === 'spyglass' && (
              <SpyglassLensOverlay
                value={spyglassLens}
                onPreview={handlePreviewSpyglass}
                onCommit={setSpyglassLens}
                containerRef={mapWrapperRef}
                lensLabel={activeHistoricBadgeLabel}
                baseLabel={activeBaseBadgeLabel}
                bottomSafeInsetPx={spyglassBottomSafeInset}
              />
            )}

            {/* Floating 48px Circular "Locate Me" / Live GPS Walking Toggle Button */}
            <button
              ref={locateMeBtnRef}
              type="button"
              onClick={handleLocateMe}
              disabled={isLocating && !isTrackingGps}
              aria-pressed={isTrackingGps}
              aria-label={isTrackingGps ? 'Stop live GPS walking mode' : 'Locate me on the map'}
              title={isTrackingGps ? 'Stop live GPS tracking' : 'Locate Me (Live GPS)'}
              className={`absolute ${
                isSideBySide
                  ? 'top-14 right-3 left-auto sm:top-24 sm:left-3 sm:right-auto'
                  : 'top-24 left-3'
              } z-30 w-12 h-12 rounded-full border shadow-floating flex items-center justify-center transition-colors cursor-pointer disabled:opacity-60 ${
                isTrackingGps
                  ? 'bg-[#1F5E5B] text-white border-[#1F5E5B] hover:bg-[#174846]'
                  : 'bg-paper-bg text-[#1F5E5B] border-control-border hover:bg-white hover:border-[#1F5E5B]'
              }`}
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
              className="lg:hidden px-3 py-2.5 bg-paper-bg border-t-2 border-potteries-brick space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0 flex flex-wrap items-center gap-1.5 text-xs font-mono-ref">
                  <span className="px-2 py-0.5 rounded bg-potteries-brick text-white font-semibold whitespace-nowrap">
                    Stop {activeTourStop.stepNumber}/{activeTourStops.length}
                  </span>
                  <span className="text-ink-primary font-semibold">{activeTourStop.era}</span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    aria-expanded={mobileTourNarrativeOpen}
                    onClick={() => setMobileTourNarrativeOpen((prev) => !prev)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] rounded-lg bg-white border border-control-border text-xs font-semibold text-blue-brick hover:bg-surface-muted transition-colors cursor-pointer"
                  >
                    <span>{mobileTourNarrativeOpen ? 'Hide' : 'Notes'}</span>
                  </button>
                  <StepperControls
                    onPrev={() => applyTourStop(tourStepIndex - 1)}
                    onNext={() => applyTourStop(tourStepIndex + 1)}
                    canPrev={tourStepIndex > 0}
                    canNext={tourStepIndex < activeTourStops.length - 1}
                    prevLabel="Previous"
                    nextLabel="Next"
                    ariaContext="tour stop"
                    size="md"
                    className="flex items-center gap-1.5 shrink-0"
                  />
                </div>
              </div>
              {mobileTourNarrativeOpen && (
                <div className="view-reveal pt-2 border-t border-border-hairline space-y-1 text-xs text-ink-secondary">
                  <p className="font-semibold text-ink-primary">{activeTourStop.title}</p>
                  <p className="leading-relaxed">{activeTourStop.narrative}</p>
                </div>
              )}
            </nav>
          )}

          {/* Legend, Live OSGB36 Grid Reference & Attribution Strip */}
          <div className="shrink-0 px-4 py-2.5 bg-paper-bg border-t border-border-hairline space-y-1.5 text-xs text-ink-secondary">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className="w-2.5 h-2.5 rounded-full bg-potteries-brick"
                    aria-hidden="true"
                  />
                  <span>962 Target</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-brick" aria-hidden="true" />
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
              <LiveOsgbReadout
                readoutRef={osgbReadoutRef}
                onJumpToCoordinate={handleJumpToCoordinate}
              />
            </div>
            <span className="block font-mono-ref text-xs">
              <span className="fine-pointer-only">
                Arrow keys move pins · Enter/Space selects ·{' '}
              </span>
              Maps: OpenStreetMap · Esri · National Library of Scotland · British Geological Survey
              (OGL v3.0)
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
          className="scroll-target-record lg:col-span-4 bg-white rounded-2xl border border-border-hairline overflow-hidden shadow-card flex flex-col lg:h-[clamp(480px,calc(100dvh-18rem),646px)] lg:max-h-[clamp(480px,calc(100dvh-18rem),646px)] print:h-auto print:max-h-none print:overflow-visible focus:outline-hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-brick"
        >
          {/* Consolidated Top Utility Row when Guided Era Tour is Active */}
          {tourActive && (
            <div className="shrink-0 px-3 py-2 bg-paper-bg border-b border-border-hairline flex flex-wrap items-center justify-between gap-2">
              {/* biome-ignore lint/a11y/useSemanticElements: compact rail mode toggle group uses ARIA group instead of fieldset */}
              <div
                role="group"
                aria-label="Side rail mode"
                className="inline-flex items-center gap-0.5 p-0.5 bg-surface-muted rounded-lg border border-border-hairline shrink-0"
              >
                <button
                  type="button"
                  aria-pressed={railMode === 'tour'}
                  onClick={() => setRailMode('tour')}
                  className={`px-2.5 py-1.5 min-h-[36px] text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    railMode === 'tour'
                      ? 'bg-potteries-brick text-white shadow-card'
                      : 'text-ink-primary hover:bg-white/70'
                  }`}
                >
                  Era Tour
                </button>
                <button
                  type="button"
                  aria-pressed={railMode === 'landmark'}
                  onClick={() => setRailMode('landmark')}
                  className={`px-2.5 py-1.5 min-h-[36px] text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    railMode === 'landmark'
                      ? 'bg-blue-brick text-white shadow-card'
                      : 'text-ink-primary hover:bg-white/70'
                  }`}
                >
                  Landmark Details
                </button>
              </div>

              {railMode === 'tour' && (
                <select
                  aria-label="Select guided tour"
                  value={activeTour.id}
                  onChange={(event) => applyTourStop(0, event.target.value as typeof activeTour.id)}
                  className="w-full min-w-[200px] flex-1 pl-2.5 pr-8 py-1.5 min-h-[36px] rounded-lg bg-white text-ink-primary border border-control-border text-xs font-semibold cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-brick"
                >
                  {GUIDED_TOURS.map((tour) => (
                    <option key={tour.id} value={tour.id}>
                      {tour.shortTitle}
                    </option>
                  ))}
                </select>
              )}
            </div>
          )}

          {tourActive && railMode === 'tour' ? (
            /* Docked Guided Era Tour Panel */
            <div className="view-reveal flex-1 min-h-0 flex flex-col overflow-hidden">
              <div className="sr-only" role="status" aria-live="polite">
                {activeTour.title} — Stop {activeTourStop.stepNumber} of {activeTourStops.length}:{' '}
                {activeTourStop.era} {activeTourStop.title}. {activeTourStop.layerNote}.
              </div>

              {/* Compact Pinned Stop Context Header */}
              <div
                data-testid="guided-tour-header"
                className="shrink-0 px-4 py-3 border-b border-border-hairline space-y-1.5 bg-white"
              >
                <div className="flex flex-wrap items-center gap-1.5 text-xs font-mono-ref">
                  <span className="px-2 py-0.5 rounded-md bg-potteries-brick text-white font-semibold whitespace-nowrap">
                    Stop {activeTourStop.stepNumber} of {activeTourStops.length}
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-surface-muted text-blue-brick font-semibold">
                    {activeTourStop.era}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-paper-bg border border-border-hairline text-blue-brick">
                    <Footprints
                      className="w-3 h-3 text-potteries-brick shrink-0"
                      aria-hidden="true"
                    />
                    <span>
                      {activeTourLandmarkWalk.label} {userLocation ? 'from you' : 'from 962'}
                    </span>
                  </span>
                </div>

                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-base font-medium text-ink-primary leading-snug">
                    {activeTourStop.title}
                  </h3>
                  {(() => {
                    const tourOfflineId = activeTour.id as OfflineWalkthroughId;
                    const saved = isTrailSaved(tourOfflineId);
                    const isSaving = savingTrailId === tourOfflineId;
                    return (
                      <button
                        type="button"
                        data-testid="guided-tour-offline-save"
                        disabled={isSaving || !isOnline}
                        aria-busy={isSaving || undefined}
                        onClick={() => void saveTrail(tourOfflineId)}
                        className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold border transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${
                          saved
                            ? 'bg-[#EEF4F0] text-[#2B593F] border-[#3E5C45]/40 hover:bg-white'
                            : 'bg-white text-ink-primary border-control-border hover:bg-paper-bg'
                        }`}
                      >
                        {saved ? (
                          <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        ) : (
                          <WifiOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        )}
                        <span>
                          {isSaving ? 'Saving…' : saved ? 'Saved offline' : 'Save for offline'}
                        </span>
                        <span className="sr-only">— {activeTour.title}</span>
                      </button>
                    );
                  })()}
                </div>
              </div>

              {/* Internally Scrollable Tour Narrative, Actions, Plates & Citations */}
              <div className="flex-1 min-h-0 overflow-y-auto spatial-scroll p-4">
                <div
                  key={`${activeTour.id}-${activeTourStop.id}`}
                  className="view-reveal space-y-3.5"
                >
                  <p className="text-xs font-mono-ref text-ink-secondary bg-paper-bg px-2.5 py-1.5 rounded-md border border-border-hairline">
                    {activeTourStop.layerNote}
                  </p>

                  <p className="text-copy-secondary text-ink-primary">{activeTourStop.narrative}</p>

                  {/* Inline Secondary Actions inside Scrollable Narrative Body */}
                  <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                    <GuidedTourStopAudioButton
                      activeTourId={activeTour.id}
                      activeTourStopId={activeTourStop.id}
                      activeTourStopStory={activeTourStopStory}
                    />
                    {activeTourStopStory && onOpenStory && (
                      <button
                        type="button"
                        onClick={() => onOpenStory(activeTourStopStory, ENRICHED_LOCAL_STORIES)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg bg-paper-bg text-potteries-brick border border-potteries-brick/40 hover:bg-white text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>Read Story</span>
                      </button>
                    )}
                    <button
                      type="button"
                      aria-pressed={isSpotted(activeTourStop.id)}
                      onClick={() => toggleSpotted(activeTourStop.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                        isSpotted(activeTourStop.id)
                          ? 'bg-[#3E5C45] text-white border-[#3E5C45]'
                          : 'bg-paper-bg text-[#3E5C45] border-[#3E5C45] hover:bg-white'
                      }`}
                    >
                      {isSpotted(activeTourStop.id) ? (
                        <span>Spotted ✓</span>
                      ) : (
                        <>
                          <Stamp className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Mark Spotted</span>
                        </>
                      )}
                    </button>
                    {(() => {
                      const stopLm = LANDMARK_BY_ID.get(activeTourStop.landmarkId);
                      const tourSummary = WALKTHROUGH_SUMMARIES.find(
                        (wt) => wt.guidedTourId === activeTour.id
                      );
                      const fullRouteUrl = tourSummary
                        ? buildMultiStopWalkingDirectionsUrl(tourSummary.stops, userLocation)
                        : null;
                      return (
                        <>
                          {stopLm && (
                            <a
                              href={buildWalkingDirectionsUrl(stopLm.lat, stopLm.lon, userLocation)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg bg-paper-bg text-[#1F5E5B] border border-control-border hover:bg-white text-xs font-semibold"
                            >
                              <span>Directions</span>
                              <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              <span className="sr-only">
                                {' '}
                                (opens walking directions in new tab)
                              </span>
                            </a>
                          )}
                          {fullRouteUrl && (
                            <a
                              href={fullRouteUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg bg-paper-bg text-[#1F5E5B] border border-control-border hover:bg-white text-xs font-semibold"
                            >
                              <span>Full Route</span>
                              <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              <span className="sr-only">
                                {' '}
                                (opens multi-stop tour walking route in new tab)
                              </span>
                            </a>
                          )}
                        </>
                      );
                    })()}
                  </div>

                  {/* Linked Archival Photo Thumbnails (Uncropped object-contain) */}
                  {activeTourGalleryItems.length > 0 && (
                    <div className="space-y-2 pt-2 border-t border-border-hairline">
                      <span className="block text-xs font-mono-ref uppercase tracking-wider text-ink-secondary">
                        Era Evidence Plates ({activeTourGalleryItems.length})
                      </span>
                      <div className="grid grid-cols-2 gap-2.5">
                        {activeTourGalleryItems.map((item) => (
                          <PlateTriggerButton
                            key={item.file}
                            onClick={() => onSelectImage(item, activeTourGalleryItems)}
                            srOnlyText={`, ${item.caption}`}
                            className="group text-left bg-white rounded-lg border border-control-border overflow-hidden hover:border-potteries-brick transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-brick"
                          >
                            <span className="h-36 bg-surface-muted p-1.5 flex items-center justify-center overflow-hidden">
                              <ResponsivePicture
                                file={item.file}
                                alt=""
                                variant={item.variant}
                                mode="thumbnail"
                                sizes="(min-width: 1024px) 180px, 45vw"
                                loading="lazy"
                                pictureClassName="flex items-center justify-center w-full h-full"
                                className="max-w-full max-h-full w-auto h-auto object-contain group-hover:scale-[1.02] transition-transform motion-reduce:transform-none motion-reduce:transition-none"
                              />
                            </span>
                            <span className="block p-2 text-xs font-medium text-ink-primary leading-snug">
                              {item.archiveRef || item.date}
                            </span>
                          </PlateTriggerButton>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="pt-2 border-t border-border-hairline">
                    <CitationList sourceIds={activeTourStop.sourceIds} compact />
                  </div>
                </div>
              </div>

              {/* Anchored Single-Row Bottom Tour Stepper Footer */}
              <div
                data-testid="guided-tour-footer"
                className="shrink-0 px-3 py-2 bg-paper-bg border-t border-border-hairline"
              >
                <StepperControls
                  onPrev={() => applyTourStop(tourStepIndex - 1)}
                  onNext={() => applyTourStop(tourStepIndex + 1)}
                  canPrev={tourStepIndex > 0}
                  canNext={tourStepIndex < activeTourStops.length - 1}
                  prevLabel="Previous"
                  nextLabel="Next"
                  size="md"
                  className="flex items-center justify-between gap-1.5"
                  centerContent={
                    <nav
                      aria-label="Guided Era Tour stops"
                      className="flex items-center justify-center gap-1 min-w-0"
                    >
                      {activeTourStops.map((stop, idx) => {
                        const isCurrent = idx === tourStepIndex;
                        return (
                          <button
                            key={stop.id}
                            type="button"
                            aria-current={isCurrent ? 'step' : undefined}
                            onClick={() => applyTourStop(idx)}
                            title={`${stop.stepNumber}. ${stop.era} · ${stop.shortTitle}`}
                            className={`w-7 h-7 min-h-[36px] rounded-md text-xs font-semibold font-mono-ref border transition-colors cursor-pointer flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-brick ${
                              isCurrent
                                ? 'bg-potteries-brick text-white border-potteries-brick'
                                : 'bg-white text-ink-primary border-control-border hover:bg-surface-muted'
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
                  }
                />
              </div>
            </div>
          ) : (
            /* Selected-Landmark Warm Parchment Stop Card with Fixed Header, 3-Tab Switcher & Scrollable Body */
            <div className="flex-1 min-h-0 flex flex-col overflow-hidden bg-surface-muted">
              {/* Fixed Landmark Header & Tablist */}
              <div className="shrink-0 px-4 pt-3.5 pb-2.5 border-b border-border-hairline space-y-2.5 bg-surface-muted">
                {focusedItemId && focusedItemId === selectedLandmark.id && (
                  <SearchMatchBanner
                    variant="compact"
                    dismissLabel="Dismiss"
                    onReturnToSearch={onReturnToSearch}
                    onClearFocus={onClearFocus}
                  >
                    Focused landmark: <strong>{selectedLandmark.shortTitle}</strong>
                  </SearchMatchBanner>
                )}
                <div className="space-y-1.5">
                  {activeTrailStopIndex >= 0 && activeAdventure && (
                    <p
                      className="text-xs font-semibold uppercase tracking-wider font-mono-ref"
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
                        <span>
                          {userLocation
                            ? `${selectedLandmarkWalk.label} from you`
                            : selectedLandmarkWalk.shortLabel}
                        </span>
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-potteries-brick/12 text-potteries-brick font-semibold">
                        {selectedLandmark.era}
                      </span>
                    </div>

                    {selectedLandmarkStory && (
                      <button
                        type="button"
                        aria-pressed={isSpotted(selectedLandmarkStory.id)}
                        onClick={() => toggleSpotted(selectedLandmarkStory.id)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 min-h-[32px] rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                          isSpotted(selectedLandmarkStory.id)
                            ? 'bg-[#3E5C45] text-white border-[#3E5C45]'
                            : 'bg-paper-bg text-[#3E5C45] border-[#3E5C45] hover:bg-white'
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
                      className="text-lg font-bold text-ink-primary leading-snug rounded focus:outline-hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-brick"
                    >
                      {selectedLandmark.title}
                    </h3>
                    <button
                      type="button"
                      onClick={() => void handleCopyMapLink(selectedLandmark.id)}
                      title="Copy link to landmark"
                      className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1 min-h-[36px] sm:min-h-[32px] rounded-md border text-xs font-mono-ref cursor-pointer transition-colors ${
                        copiedInspectorLink
                          ? 'bg-[#2B593F] text-white border-[#2B593F]'
                          : copyInspectorLinkFailed
                            ? 'bg-potteries-brick text-white border-potteries-brick'
                            : 'bg-paper-bg text-blue-brick border-control-border hover:bg-white'
                      }`}
                    >
                      {copiedInspectorLink ? (
                        <>
                          <Check className="w-3 h-3" aria-hidden="true" />
                          <span>Copied</span>
                          <span className="sr-only"> link to {selectedLandmark.title}</span>
                        </>
                      ) : copyInspectorLinkFailed ? (
                        <>
                          <AlertTriangle className="w-3 h-3" aria-hidden="true" />
                          <span>Copy failed</span>
                          <span className="sr-only"> for {selectedLandmark.title} link</span>
                        </>
                      ) : (
                        <>
                          <LinkHorizontal className="w-3 h-3" aria-hidden="true" />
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
                  className="flex items-center gap-1 p-1 bg-border-hairline rounded-lg border border-border-hairline"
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
                        className={`flex-1 py-1.5 px-2 rounded-md text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-brick ${
                          active
                            ? 'bg-blue-brick text-white shadow-card'
                            : 'text-ink-secondary hover:text-ink-primary hover:bg-white/70'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Internally Scrollable Tab Panel Content */}
              <div className="flex-1 min-h-0 overflow-y-auto print:overflow-visible bg-paper-bg">
                {inspectorTab === 'overview' && (
                  <div
                    role="tabpanel"
                    id="inspector-panel-overview"
                    aria-labelledby="inspector-tab-overview"
                  >
                    {selectedGalleryItem && (
                      <PlateTriggerButton
                        onClick={() => onSelectImage(selectedGalleryItem, MAP_PLATE_ITEMS)}
                        srOnlyText={`: ${selectedGalleryItem.caption}`}
                        className="flex items-center justify-center w-full bg-surface-muted p-2 border-b border-control-border relative group cursor-pointer focus-visible:outline-blue-brick focus-visible:outline-offset-[-3px]"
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
                        <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-ink-primary/85 text-paper-bg text-xs font-medium">
                          <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Inspect Plate</span>
                        </span>
                      </PlateTriggerButton>
                    )}

                    <div className="p-4 space-y-3.5 bg-surface-muted/55">
                      <p className="text-copy-secondary text-ink-secondary">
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
                            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[48px] rounded-xl bg-potteries-brick text-white hover:bg-potteries-brick-hover text-xs font-semibold cursor-pointer shadow-card"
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
                            nextAccentClassName="bg-[#1F5E5B] text-white hover:bg-[#174846] shadow-card"
                            className="inline-flex items-center gap-1.5"
                          />
                        )}
                        {selectedGalleryItem && (
                          <button
                            type="button"
                            onClick={() => onSelectImage(selectedGalleryItem, MAP_PLATE_ITEMS)}
                            className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl text-xs font-semibold cursor-pointer ${
                              selectedLandmarkStory && onOpenStory
                                ? 'bg-paper-bg text-ink-primary border border-control-border hover:bg-white'
                                : 'bg-potteries-brick text-white hover:bg-potteries-brick-hover'
                            }`}
                          >
                            <ImageIcon className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>View Larger Photo</span>
                          </button>
                        )}
                        {(() => {
                          const comparisonPairIds = findComparisonIdsForLandmark(
                            selectedLandmark.id
                          );
                          if (comparisonPairIds.length === 0 || !onJumpToCompare) return null;
                          const hasMultiplePairs = comparisonPairIds.length > 1;
                          return comparisonPairIds.map((pairId) => (
                            <button
                              key={pairId}
                              type="button"
                              onClick={() => onJumpToCompare(pairId)}
                              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl bg-[#1F4E5F] text-white hover:bg-[#163B49] text-xs font-semibold cursor-pointer shadow-card"
                            >
                              <Columns2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              <span>
                                {hasMultiplePairs
                                  ? `Compare: ${getComparisonPairLabel(pairId)}`
                                  : 'Compare Then & Now'}
                              </span>
                            </button>
                          ));
                        })()}
                        {onJumpToGallery && (
                          <button
                            type="button"
                            onClick={onJumpToGallery}
                            className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl bg-paper-bg text-blue-brick border border-control-border hover:bg-white text-xs font-semibold cursor-pointer"
                          >
                            <span>Browse All Pictures</span>
                          </button>
                        )}
                        <a
                          href={buildWalkingDirectionsUrl(
                            selectedLandmark.lat,
                            selectedLandmark.lon,
                            userLocation
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl bg-[#1F5E5B]/10 text-[#1F5E5B] border border-[#1F5E5B]/35 hover:bg-[#1F5E5B]/15 text-xs font-semibold"
                        >
                          <Navigation className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>Walking directions</span>
                          <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                          <span className="sr-only"> (opens in new tab)</span>
                        </a>
                      </div>

                      {/* Collapsed External Street & Map Links */}
                      <div className="pt-3 border-t border-border-hairline">
                        <button
                          type="button"
                          aria-expanded={externalLinksOpen}
                          aria-controls="inspector-external-links"
                          onClick={() => setExternalLinksOpen((prev) => !prev)}
                          className="w-full flex items-center justify-between gap-2 px-2.5 py-2 min-h-[36px] rounded-lg bg-paper-bg hover:bg-surface-muted border border-control-border text-xs font-semibold text-blue-brick cursor-pointer transition-colors"
                        >
                          <span className="inline-flex items-center gap-1.5">
                            <Compass className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>External Street &amp; Map Links</span>
                          </span>
                          <ChevronDown
                            className={`w-3.5 h-3.5 shrink-0 transition-transform ${externalLinksOpen ? 'rotate-180' : ''}`}
                            aria-hidden="true"
                          />
                        </button>
                        {externalLinksOpen && (
                          <div
                            id="inspector-external-links"
                            className={`${DISCLOSURE_REVEAL_CLASS} mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs`}
                          >
                            <a
                              href={buildPanoramaxUrl(selectedLandmark.lat, selectedLandmark.lon)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="relative flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg bg-paper-bg border border-control-border text-blue-brick hover:border-blue-brick"
                            >
                              <span className="min-w-0">
                                <span className="block font-semibold">Panoramax</span>
                                <span className="block text-xs text-ink-secondary">
                                  Open street-level photos
                                </span>
                              </span>
                              <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                              <span className="sr-only"> (opens in new tab)</span>
                            </a>
                            <a
                              href={buildMapillaryUrl(selectedLandmark.lat, selectedLandmark.lon)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="relative flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg bg-paper-bg border border-control-border text-blue-brick hover:border-blue-brick"
                            >
                              <span className="min-w-0">
                                <span className="block font-semibold">Mapillary</span>
                                <span className="block text-xs text-ink-secondary">
                                  Crowd-sourced street views
                                </span>
                              </span>
                              <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                              <span className="sr-only"> (opens in new tab)</span>
                            </a>
                            <a
                              href={buildGeographUrl(selectedLandmark.gridSquare)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="relative flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg bg-paper-bg border border-control-border text-blue-brick hover:border-blue-brick"
                            >
                              <span className="min-w-0">
                                <span className="block font-semibold">
                                  Geograph {selectedLandmark.gridSquare}
                                </span>
                                <span className="block text-xs text-ink-secondary">
                                  Local OS grid square photos
                                </span>
                              </span>
                              <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                              <span className="sr-only"> (opens in new tab)</span>
                            </a>
                            <a
                              href={buildNlsSideBySideUrl(
                                selectedLandmark.lat,
                                selectedLandmark.lon,
                                {
                                  zoom: mapInstanceRef.current?.getZoom?.() ?? 17,
                                  leftLayerId: historicLayerId,
                                  rightLayerId: baseLayerId,
                                }
                              )}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="relative flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg bg-paper-bg border border-control-border text-blue-brick hover:border-blue-brick"
                            >
                              <span className="min-w-0">
                                <span className="block font-semibold">
                                  Historic Maps Side-by-Side
                                </span>
                                <span className="block text-xs text-ink-secondary">
                                  NLS split-screen map viewer
                                </span>
                              </span>
                              <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                              <span className="sr-only"> (opens in new tab)</span>
                            </a>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {inspectorTab === 'plates' && secondaryImageFiles.length > 0 && (
                  <div
                    role="tabpanel"
                    id="inspector-panel-plates"
                    aria-labelledby="inspector-tab-plates"
                    className="p-4 space-y-2.5"
                  >
                    <p className="text-micro-label font-mono-ref text-ink-secondary">
                      Linked Archival Plates ({secondaryImageFiles.length})
                    </p>
                    {secondaryPlatesError ? (
                      <div
                        role="alert"
                        className="rounded-lg border border-control-border bg-paper-bg p-3 text-xs text-ink-secondary space-y-2"
                      >
                        <p>Could not load linked archival plates right now.</p>
                        <button
                          type="button"
                          onClick={() => setSecondaryPlatesRetryNonce((n) => n + 1)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-potteries-brick text-white text-xs font-semibold hover:bg-potteries-brick-hover transition-colors cursor-pointer"
                        >
                          Retry
                        </button>
                      </div>
                    ) : secondaryPlatesLoading || !galleryDataMod ? (
                      <p className="text-xs text-ink-secondary py-2" aria-live="polite">
                        Loading linked archival plates…
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {secondaryGalleryItems.map((item) => (
                          <button
                            key={item.file}
                            type="button"
                            onClick={() => onSelectImage(item, galleryDataMod.GALLERY_ITEMS)}
                            className="w-full text-left flex flex-col gap-2.5 p-2.5 rounded-lg bg-paper-bg border border-control-border hover:border-potteries-brick hover:bg-surface-muted/70 transition-colors cursor-pointer group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-brick"
                          >
                            <span className="w-full min-h-[112px] max-h-44 rounded-md bg-surface-muted p-1.5 flex items-center justify-center overflow-hidden border border-border-hairline">
                              <ResponsivePicture
                                file={item.file}
                                alt=""
                                variant={item.variant}
                                mode="thumbnail"
                                sizes="(min-width: 1024px) 340px, 90vw"
                                loading="lazy"
                                pictureClassName="flex items-center justify-center w-full h-full"
                                className="max-w-full max-h-40 w-auto h-auto object-contain"
                              />
                            </span>
                            <span className="min-w-0 w-full space-y-1">
                              <span className="block text-xs font-semibold text-ink-primary group-hover:text-potteries-brick wrap-break-word leading-snug">
                                {item.archiveRef || item.date}
                              </span>
                              <span className="block text-xs text-ink-secondary line-clamp-2 leading-snug">
                                {item.caption}
                              </span>
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {inspectorTab === 'sources' && (
                  <div
                    role="tabpanel"
                    id="inspector-panel-sources"
                    aria-labelledby="inspector-tab-sources"
                    className="p-4 space-y-3"
                  >
                    <p className="text-xs font-mono-ref text-ink-secondary">
                      OS Grid Ref:{' '}
                      <strong className="text-ink-primary">{selectedLandmark.gridRef}</strong> ·{' '}
                      {selectedLandmark.lat.toFixed(5)}°N,{' '}
                      {Math.abs(selectedLandmark.lon).toFixed(5)}°W
                    </p>
                    <CitationList sourceIds={selectedLandmark.sourceIds} compact />
                  </div>
                )}
              </div>
            </div>
          )}
        </aside>
      </div>

      {/* Accessible Keyboard-Navigable Landmark & Corridor Photo Directory */}
      <section className="bg-white rounded-2xl border border-border-hairline shadow-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <h3 className="text-lg font-medium text-ink-primary">
              Corridor Landmarks &amp; Geo-Tagged Archive Directory ({filteredLandmarks.length})
            </h3>
            <p className="prose-measure text-copy-secondary text-ink-secondary">
              Select any landmark below to focus the map and inspect its linked historical plates
              with keyboard or screen reader navigation.
            </p>
          </div>
          <div className="print-hidden w-full md:w-72 shrink-0">
            <SearchInput
              id="map-search"
              value={keyword}
              onChange={handleKeywordChange}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && parsedCoordinateQuery) {
                  event.preventDefault();
                  handleJumpToCoordinate(parsedCoordinateQuery);
                }
              }}
              label="Filter corridor landmarks"
              placeholder="Place, era, OS grid (SJ 906 471), or lat, lon…"
              clearLabel="Clear corridor landmarks filter"
            />
          </div>
        </div>

        {parsedCoordinateQuery && (
          <div
            data-testid="coordinate-search-jump"
            className="print-hidden flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-lg bg-paper-bg border border-potteries-brick/40 text-xs text-ink-primary"
          >
            <div className="flex items-center gap-2 min-w-0">
              <MapPin className="w-4 h-4 text-potteries-brick shrink-0" aria-hidden="true" />
              <span>
                Coordinate recognised:{' '}
                <strong className="font-mono-ref">{parsedCoordinateQuery.displayLabel}</strong>
              </span>
            </div>
            <button
              type="button"
              onClick={() => handleJumpToCoordinate(parsedCoordinateQuery)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[44px] sm:min-h-[34px] rounded-lg bg-potteries-brick text-white hover:bg-potteries-brick-hover font-semibold cursor-pointer shrink-0"
            >
              <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Jump to {parsedCoordinateQuery.displayLabel}</span>
            </button>
          </div>
        )}

        {q && totalMatchingLayersAndPlates > 0 && (
          <div
            data-testid="map-matching-layers"
            className="print-hidden rounded-xl bg-paper-bg border border-control-border p-3.5 space-y-2.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-brick">
                Matching Map Layers, Aerial Viewpoints &amp; Local Plates (
                {totalMatchingLayersAndPlates})
              </p>
              <span className="text-xs font-mono-ref text-ink-secondary">
                Click any match to activate on the map
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {matchingHistoricOverlays.map((layer) => {
                const active = historicLayerId === layer.id;
                return (
                  <button
                    key={`hist-${layer.id}`}
                    type="button"
                    onClick={() => {
                      setHistoricLayerId(layer.id);
                      setHistoricOpacity((prev) => Math.max(prev, 70));
                    }}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[34px] rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                      active
                        ? 'bg-blue-brick text-white border-blue-brick'
                        : 'bg-white text-ink-primary border-control-border hover:bg-surface-muted'
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{layer.label}</span>
                  </button>
                );
              })}
              {matchingWmsOverlays.map((layer) => {
                const active = activeWmsIds.includes(layer.id);
                return (
                  <button
                    key={`wms-${layer.id}`}
                    type="button"
                    onClick={() => {
                      setActiveWmsIds((prev) =>
                        prev.includes(layer.id) ? prev : [...prev, layer.id]
                      );
                    }}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[34px] rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                      active
                        ? 'bg-blue-brick text-white border-blue-brick'
                        : 'bg-white text-ink-primary border-control-border hover:bg-surface-muted'
                    }`}
                  >
                    <Pickaxe className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{layer.label}</span>
                  </button>
                );
              })}
              {matchingAerialViews.map((view) => (
                <button
                  key={`aerial-${view.id}`}
                  type="button"
                  onClick={() => {
                    setShowAerialViews(true);
                    const map = mapInstanceRef.current;
                    if (map && typeof map.setView === 'function') {
                      map.setView([view.lat, view.lon], Math.max(mapZoom, 15));
                    }
                    const plate = MAP_PLATES_BY_FILE.get(view.imageFile);
                    if (plate) {
                      onSelectImage(plate, [plate]);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[34px] rounded-lg border border-control-border bg-white text-ink-primary hover:bg-surface-muted text-xs font-medium cursor-pointer transition-colors"
                >
                  <Camera
                    className="w-3.5 h-3.5 shrink-0 text-potteries-brick"
                    aria-hidden="true"
                  />
                  <span>
                    {view.archiveRef} ({view.year}) — {view.title}
                  </span>
                </button>
              ))}
              {matchingLocalPlates.map((plate) => (
                <button
                  key={`plate-${plate.layerId}`}
                  type="button"
                  onClick={() => {
                    setTileMode('local');
                    if (plate.layerId === 'osm' || plate.layerId === 'esri-aerial') {
                      setBaseLayerId(plate.layerId);
                      if (comparisonMode === 'fade') {
                        setHistoricOpacity(0);
                      }
                    } else {
                      setHistoricLayerId(plate.layerId);
                      setHistoricOpacity((prev) => Math.max(prev, 80));
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[34px] rounded-lg border border-control-border bg-white text-ink-primary hover:bg-surface-muted text-xs font-medium cursor-pointer transition-colors"
                >
                  <ImageIcon className="w-3.5 h-3.5 shrink-0 text-blue-brick" aria-hidden="true" />
                  <span>{plate.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {filteredLandmarks.length === 0 &&
        !parsedCoordinateQuery &&
        totalMatchingLayersAndPlates === 0 ? (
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
        ) : filteredLandmarks.length > 0 ? (
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredLandmarks.map((landmark) => {
              const active = landmark.id === selectedLandmark.id;
              const walk = userLocation
                ? getWalkingDistanceFromOrigin(userLocation, landmark.lat, landmark.lon)
                : (LANDMARK_WALK_BY_ID.get(landmark.id) ??
                  getWalkingDistanceFromHome(landmark.lat, landmark.lon));
              return (
                <li key={landmark.id}>
                  <button
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleSelectLandmark(landmark, { scrollAndFocus: true })}
                    className={`w-full text-left p-3.5 rounded-lg border transition-colors cursor-pointer space-y-1.5 ${
                      active
                        ? 'bg-surface-muted border-potteries-brick ring-1 ring-potteries-brick'
                        : 'bg-paper-bg border-control-border hover:bg-surface-muted/70'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 text-xs text-[#1F4E5F] font-semibold">
                        <Footprints
                          className="w-3 h-3 shrink-0 text-potteries-brick"
                          aria-hidden="true"
                        />
                        <span>{userLocation ? `${walk.label} from you` : walk.shortLabel}</span>
                      </span>
                      <span className="text-xs text-ink-secondary font-medium tabular-nums">
                        {landmark.era}
                      </span>
                    </div>
                    <p className="text-copy-value font-semibold text-ink-primary">
                      {landmark.shortTitle}
                    </p>
                    <p className="text-copy-meta text-ink-secondary">{landmark.category}</p>
                  </button>
                </li>
              );
            })}
          </ul>
        ) : null}
      </section>

      {/* BGS Onshore Boreholes & Statutory Heritage Reference Panel (collapsed by default) */}
      {(() => {
        const totalReferenceRecords = BGS_BOREHOLES.length + STATUTORY_HERITAGE_RECORDS.length;
        const hasReferenceSearchMatch =
          q.length > 0 && (filteredBoreholes.length > 0 || filteredStatutoryHeritage.length > 0);
        const isReferencePanelExpanded =
          referencePanelOpen || isReferenceRecordFocused || hasReferenceSearchMatch || isPrinting;
        return (
          <section
            ref={referenceSectionRef}
            aria-label="Geological Boreholes and Listed Heritage Records"
            className="bg-white rounded-2xl border border-border-hairline shadow-card p-5 sm:p-6 space-y-5"
          >
            <button
              type="button"
              aria-expanded={isReferencePanelExpanded}
              aria-controls="historic-map-reference-panel"
              onClick={() => setReferencePanelOpen((prev) => !prev)}
              className="w-full flex items-center justify-between gap-3 text-left cursor-pointer group"
            >
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-ink-primary group-hover:text-blue-brick transition-colors">
                  Geological Boreholes &amp; Listed Heritage Records ({totalReferenceRecords})
                </h3>
                <p className="prose-measure text-copy-secondary text-ink-secondary">
                  {BGS_BOREHOLES.length} British Geological Survey boreholes (
                  {BOREHOLE_PDF_SCAN_COUNT} open PDF scan logs across SJ84NE &amp; SJ94NW +{' '}
                  {BOREHOLE_GEORECORDS_COUNT} GeoRecords entries) and{' '}
                  {STATUTORY_HERITAGE_RECORDS.length} statutory heritage designations across the
                  Bucknall corridor.
                </p>
              </div>
              <ChevronDown
                className={`w-5 h-5 shrink-0 text-ink-secondary transition-transform ${isReferencePanelExpanded ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
            </button>

            {isReferencePanelExpanded && (
              <div
                id="historic-map-reference-panel"
                className={`${DISCLOSURE_REVEAL_CLASS} grid grid-cols-1 lg:grid-cols-2 gap-5 items-start pt-2 border-t border-border-hairline`}
              >
                {/* Statutory Heritage */}
                <div className="space-y-3">
                  <h4 className="text-xs font-mono-ref uppercase tracking-wider font-semibold text-blue-brick">
                    Statutory Heritage Designations (
                    {q
                      ? `${filteredStatutoryHeritage.length} of ${STATUTORY_HERITAGE_RECORDS.length}`
                      : STATUTORY_HERITAGE_RECORDS.length}
                    )
                  </h4>
                  <div className="space-y-2">
                    {filteredStatutoryHeritage.length === 0 ? (
                      <p className="text-xs text-ink-secondary italic">
                        No statutory heritage designations match “{keyword.trim()}”.
                      </p>
                    ) : (
                      filteredStatutoryHeritage.map((rec) => {
                        const targetLandmark = rec.landmarkId
                          ? LANDMARK_BY_ID.get(rec.landmarkId)
                          : undefined;
                        const recordId = `statutory-heritage-${rec.id}`;
                        const isFocused = focusedItemId === recordId;
                        return (
                          <article
                            key={rec.id}
                            data-record-id={recordId}
                            tabIndex={-1}
                            className={`scroll-target-record rounded-lg border p-3 space-y-1.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-brick ${
                              isFocused
                                ? 'bg-potteries-brick/10 border-potteries-brick ring-2 ring-potteries-brick'
                                : 'bg-paper-bg border-control-border'
                            }`}
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-xs font-mono-ref font-semibold px-2 py-0.5 rounded bg-blue-brick text-white">
                                {rec.reference}
                              </span>
                              <span className="text-xs text-ink-secondary">{rec.designation}</span>
                            </div>
                            <p className="text-copy-value font-semibold text-ink-primary">
                              {rec.name}
                            </p>
                            <p className="text-copy-secondary text-ink-secondary">
                              {rec.distanceNote}
                              {rec.designatedDate ? ` · Designated ${rec.designatedDate}` : ''} ·{' '}
                              {rec.authority}
                            </p>
                            <div className="print-hidden flex flex-wrap items-center gap-3 pt-1">
                              <a
                                href={rec.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-xs font-semibold text-potteries-brick hover:underline"
                              >
                                <span>Official Record</span>
                                <ExternalLink className="w-3 h-3" aria-hidden="true" />
                              </a>
                              <button
                                type="button"
                                onClick={() => {
                                  setShowStatutoryHeritage(true);
                                  focusMapRecord(
                                    rec.lat,
                                    rec.lon,
                                    `Focused statutory heritage record ${rec.reference} (${rec.name}) on the map.`
                                  );
                                }}
                                className="text-xs font-semibold text-[#1F4E5F] hover:underline cursor-pointer"
                              >
                                Focus on Map
                                {targetLandmark ? ` (${targetLandmark.shortTitle})` : ''}
                              </button>
                            </div>
                          </article>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* BGS Onshore Boreholes */}
                <div className="space-y-3">
                  <h4 className="text-xs font-mono-ref uppercase tracking-wider font-semibold text-blue-brick">
                    BGS Onshore Boreholes — Bucknall Corridor (
                    {q
                      ? `${filteredBoreholes.length} of ${BGS_BOREHOLES.length}`
                      : BGS_BOREHOLES.length}
                    )
                  </h4>
                  <div className="space-y-2 max-h-[460px] overflow-y-auto pr-1">
                    {filteredBoreholes.length === 0 ? (
                      <p className="text-xs text-ink-secondary italic">
                        No BGS boreholes match “{keyword.trim()}”.
                      </p>
                    ) : (
                      filteredBoreholes.map((bh) => {
                        const recordId = `bgs-borehole-${bh.id}`;
                        const isFocused = focusedItemId === recordId;
                        return (
                          <article
                            key={bh.id}
                            data-record-id={recordId}
                            tabIndex={-1}
                            className={`scroll-target-record rounded-lg border p-3 space-y-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-brick ${
                              isFocused
                                ? 'bg-potteries-brick/10 border-potteries-brick ring-2 ring-potteries-brick'
                                : 'bg-paper-bg border-control-border'
                            }`}
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-xs font-mono-ref font-semibold text-ink-primary">
                                {bh.id} · {bh.year}
                              </span>
                              <span
                                className={`text-xs font-semibold px-2 py-0.5 rounded ${
                                  bh.depthRecorded
                                    ? 'bg-[#2B593F]/12 text-[#2B593F]'
                                    : 'bg-brass-gold/15 text-[#7A5714]'
                                }`}
                              >
                                {bh.depthLabel}
                              </span>
                            </div>
                            <p className="text-copy-value font-semibold text-ink-primary">
                              {bh.series}
                            </p>
                            <p className="text-copy-secondary text-ink-secondary">
                              {bh.accessNote}
                            </p>
                            <div className="print-hidden flex flex-wrap items-center gap-3 pt-0.5">
                              {bh.scanUrl ? (
                                <a
                                  href={bh.scanUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-xs font-semibold text-potteries-brick hover:underline"
                                >
                                  <span>Open BGS PDF Scan</span>
                                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                                </a>
                              ) : (
                                <a
                                  href="https://shop.bgs.ac.uk/GeoRecords/"
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-xs font-semibold text-ink-secondary hover:text-ink-primary hover:underline"
                                >
                                  <span>Request via BGS GeoRecords</span>
                                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                                </a>
                              )}
                              <button
                                type="button"
                                onClick={() => {
                                  setShowBoreholes(true);
                                  focusMapRecord(
                                    bh.lat,
                                    bh.lon,
                                    `Focused BGS borehole ${bh.id} (${bh.year}) on the map.`
                                  );
                                }}
                                className="text-xs font-semibold text-[#1F4E5F] hover:underline cursor-pointer"
                              >
                                Focus on Map
                              </button>
                            </div>
                          </article>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>
            )}
          </section>
        );
      })()}
    </div>
  );
}

export default memo(HistoricMapTab);
