import type L from 'leaflet';
import {
  memo,
  Suspense,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import 'leaflet/dist/leaflet.css';
import {
  useAudioTourActionsOptional,
  useAudioTourPlaybackOptional,
} from '../contexts/audioTourTypes';
import type { EnrichedLocalStory } from '../data/localStories';
import {
  getAdventureSummaryById,
  getStorySummariesForAdventure,
  getStorySummaryById,
  type WalkingAdventureId,
} from '../data/localStoriesIndex';
import {
  type BgsBoreholeRecord,
  CORRIDOR_CENTER,
  GUIDED_TOURS,
  HISTORIC_OVERLAYS,
  type HistoricAerialView,
  LOCAL_MAP_PLATES,
  type LocalMapPlate,
  MAP_LANDMARKS,
  type MapComparisonLayerId,
  type MapLandmark,
  type StatutoryHeritageRecord,
} from '../data/mapData';
import { MAP_PLATE_ITEMS, MAP_PLATES_BY_FILE } from '../data/mapPlatesIndex';
import type { CanonicalWmsId, HistoricOverlayId } from '../data/mapRegistry';
import { getStoryMapSpotlightContext } from '../data/storyMapSpotlightContext';
import type { GalleryItem } from '../data/types';
import type { WalkthroughId } from '../data/walkthroughsIndex';
import { useActionMenu } from '../hooks/useActionMenu';
import { useKeyedCopyFeedback } from '../hooks/useCopyFeedback';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { useRecordFocusHandoff } from '../hooks/useRecordFocusHandoff';
import { detectAvifSupport, getCachedAvifSupport } from '../utils/avifSupport';
import {
  buildHashState,
  DEFAULT_HISTORIC_OPACITY,
  DEFAULT_SPLIT_PERCENT,
  type MapUrlParams,
} from '../utils/hashState';
import { resolveLocalPlateForPoint } from '../utils/leafletLayerHelper';
import { prefersReducedMotion } from '../utils/motion';
import { useOfflineTrailStatus } from '../utils/offlineTrailStatus';
import { useOnlineStatus } from '../utils/onlineStatus';
import type { ParsedCoordinateQuery } from '../utils/osgb';
import { isPrivateLandmarkId, PUBLIC_DEFAULT_LANDMARK_ID } from '../utils/publicVisibility';
import { createRetryableLazy } from '../utils/retryableLazy';
import {
  matchesBoreholeQuery,
  matchesLandmarkQuery,
  matchesStatutoryHeritageQuery,
  normalizeQuery,
} from '../utils/searchPredicates';
import {
  type ComparisonMode,
  type HistoricOverlayInstance,
  type SpyglassLensCoords,
  setHistoricLayerOpacity,
} from '../utils/splitClip';
import {
  extractStoryFocalYear,
  getStoryMapLayerById,
  selectHistoricLayerForStory,
} from '../utils/storyMapLayer';
import {
  computeBearingDegrees,
  formatCardinalDirection,
  getWalkingDistanceFromHome,
  getWalkingDistanceFromOrigin,
} from '../utils/walkingDistance';
import { useWalkPassport } from '../utils/walkPassport';
import type { HistoricMapPrintSummaryProps } from './HistoricMapPrintSummary';
import {
  HistoricMapBanners,
  type NextArrivalStopInfo,
  type StoryMapSpotlightBannerData,
} from './map/HistoricMapBanners';
import { HistoricMapCanvas } from './map/HistoricMapCanvas';
import { HistoricMapDirectories } from './map/HistoricMapDirectories';
import { HistoricMapRightRail } from './map/HistoricMapRightRail';
import { HistoricMapToolbar } from './map/HistoricMapToolbar';
import type { LiveOsgbReadoutHandle } from './map/HistoricMapWidgets';
import { MobileMapPinCard } from './map/MobileMapPinCard';
import { MobileMapToolsDrawer } from './map/MobileMapToolsDrawer';
import {
  buildCoordinatePinFromLatLon,
  getBoreholeRecordId,
  getStatutoryHeritageRecordId,
  LANDMARK_BY_ID,
  LANDMARK_WALK_BY_ID,
  type MeasureMode,
  matchesPinFilter,
  type PinFilter,
  setMapView,
  syncMarkerA11y,
} from './map/mapLeafletIcons';
import { useHistoricMapComparisonLayers } from './map/useHistoricMapComparisonLayers';
import {
  getCachedGalleryDataModule,
  setCachedGalleryDataModule,
  useHistoricMapFilters,
} from './map/useHistoricMapFilters';
import { useHistoricMapGps } from './map/useHistoricMapGps';
import { useHistoricMapTour } from './map/useHistoricMapTour';
import { useHistoricMapUrlSync } from './map/useHistoricMapUrlSync';
import {
  type PrimaryClusterMarkerEntry,
  type PrimaryInteractiveNode,
  type PrimaryLandmarkMarkerEntry,
  usePrimaryMapOverlays,
} from './map/usePrimaryMapOverlays';
import { usePrimaryMapSetup } from './map/usePrimaryMapSetup';
import { useSideBySideRightMap } from './map/useSideBySideRightMap';
import { useSpyglassViewport } from './map/useSpyglassViewport';
import { PrintModeContext } from './PrintModeContext';
import { TabErrorBoundary } from './TabErrorBoundary';
import type { TabFocusQueryProps } from './tabFocusQueryProps';

const lookAroundYouLazy = createRetryableLazy(() => import('./LookAroundYouPanel'));
const historicMapPrintSummaryLazy = createRetryableLazy(() => import('./HistoricMapPrintSummary'));
const mobileMapTourCardLazy = createRetryableLazy(() =>
  import('./map/MobileMapTourCard').then((m) => ({ default: m.MobileMapTourCard }))
);
const LazyMobileMapTourCard = mobileMapTourCardLazy.getComponent();

interface HistoricMapTabProps extends TabFocusQueryProps {
  onSelectImage: (item: GalleryItem, items?: GalleryItem[]) => void;
  onJumpToGallery?: () => void;
  onJumpToCompare?: (pairId: string) => void;
  onJumpToTimelineEvent?: (eventId: string) => void;
  onOpenStory?: (story: EnrichedLocalStory, stories: readonly EnrichedLocalStory[]) => void;
  onPrintTrail?: (trailId: WalkthroughId) => void;
  onPrintMap?: (snapshot: HistoricMapPrintSummaryProps) => void;
  isPreparingPrint?: boolean;
  autoStartTour?: boolean;
  isActive?: boolean;
  activeTrailId?: WalkingAdventureId | null;
  focusedStoryId?: string | null;
  onSelectTrail?: (trailId: WalkingAdventureId | null) => void;
  initialMapParams?: MapUrlParams;
  onMapStateChange?: (params: MapUrlParams, replaceHistory: boolean) => void;
  onSelectLandmarkId?: (landmarkId: string | null) => void;
  onTileModeChange?: (mode: 'live' | 'local') => void;
  forceLocalPlatesNonce?: number;
  plottedPackLandmarkIds?: readonly string[] | null;
  plottedPackTitle?: string | null;
  onClearPlottedPack?: () => void;
  includePrivate962?: boolean;
}

function HistoricMapTab({
  onSelectImage,
  onJumpToGallery,
  onJumpToCompare,
  onJumpToTimelineEvent,
  onOpenStory,
  onPrintTrail,
  onPrintMap,
  isPreparingPrint = false,
  focusedItemId,
  focusRequestNonce = 0,
  initialQuery,
  onQueryChange,
  onClearFocus,
  onReturnToSearch,
  autoStartTour = false,
  isActive = true,
  activeTrailId = null,
  focusedStoryId = null,
  onSelectTrail,
  initialMapParams,
  onMapStateChange,
  onSelectLandmarkId,
  onTileModeChange,
  forceLocalPlatesNonce = 0,
  plottedPackLandmarkIds = null,
  plottedPackTitle = null,
  onClearPlottedPack,
  includePrivate962 = false,
}: HistoricMapTabProps) {
  const defaultLandmarkId = includePrivate962
    ? MAP_LANDMARKS[0].id
    : LANDMARK_BY_ID.has(PUBLIC_DEFAULT_LANDMARK_ID)
      ? PUBLIC_DEFAULT_LANDMARK_ID
      : MAP_LANDMARKS[0].id;
  const isPrinting = useContext(PrintModeContext);
  const isDesktopViewport = useMediaQuery('(min-width: 768px)', {
    defaultValue: true,
    listenToResize: true,
  });
  const isMobileViewport = !isDesktopViewport;
  const isMobileViewportRef = useRef(isMobileViewport);
  isMobileViewportRef.current = isMobileViewport;
  const { spottedIds, isSpotted, toggleSpotted } = useWalkPassport();
  const spottedIdsRef = useRef<ReadonlySet<string>>(spottedIds);
  spottedIdsRef.current = spottedIds;
  const referenceSectionRef = useRef<HTMLElement | null>(null);

  const initialMatchedTour =
    includePrivate962 && initialMapParams?.tour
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
    ? (LANDMARK_BY_ID.get(initialActiveTourStop.landmarkId) ??
      LANDMARK_BY_ID.get(defaultLandmarkId) ??
      MAP_LANDMARKS[0])
    : undefined;

  const { savingTrailId, isTrailSaved, hasTrailUpdate, saveTrail } = useOfflineTrailStatus();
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
  const [tileMode, setTileMode] = useState<'live' | 'local'>(
    initialMapParams?.tileMode ?? (isOnline ? 'live' : 'local')
  );
  const [avifSupport, setAvifSupport] = useState<boolean | null>(() => getCachedAvifSupport());
  const avifSupportRef = useRef<boolean | null>(avifSupport);
  avifSupportRef.current = avifSupport;

  useEffect(() => {
    let active = true;
    void detectAvifSupport().then((supported) => {
      if (active) setAvifSupport(supported);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    onTileModeChange?.(tileMode);
  }, [onTileModeChange, tileMode]);

  useEffect(() => {
    if (forceLocalPlatesNonce > 0) setTileMode('local');
  }, [forceLocalPlatesNonce]);

  useEffect(() => {
    if (!isOnline && tileMode === 'live') setTileMode('local');
  }, [isOnline, tileMode]);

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
  const {
    isCopied: isMapCopySuccess,
    isFailed: isMapCopyFailed,
    copy: copyMapFeedback,
    reset: resetMapCopy,
  } = useKeyedCopyFeedback<'pin' | 'map' | 'inspector' | 'measure'>({
    successDurationMs: 1800,
    failureDurationMs: 2200,
  });
  const [historicOpacity, setHistoricOpacity] = useState<number>(
    initialMapParams?.opacity ?? initialActiveTourStop?.historicOpacity ?? DEFAULT_HISTORIC_OPACITY
  );
  const [splitPercent, setSplitPercent] = useState<number>(
    initialMapParams?.splitPercent ?? DEFAULT_SPLIT_PERCENT
  );
  const [selectedTrailId, setSelectedTrailId] = useState<WalkingAdventureId | null>(
    activeTrailId ?? initialMapParams?.trail ?? null
  );
  const [trailStopIndex, setTrailStopIndex] = useState<number>(() => {
    const initialTrail = activeTrailId ?? initialMapParams?.trail ?? null;
    if (!initialTrail) return 0;
    const stops = getStorySummariesForAdventure(initialTrail);
    if (focusedStoryId) {
      const storyIdx = stops.findIndex((s) => s.id === focusedStoryId);
      if (storyIdx >= 0) return storyIdx;
    }
    if (focusedItemId) {
      const itemIdx = stops.findIndex((s) => s.landmarkId === focusedItemId);
      if (itemIdx >= 0) return itemIdx;
    }
    return 0;
  });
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
  const [activeWmsIds, setActiveWmsIds] = useState<CanonicalWmsId[]>(
    initialMapParams?.wms ?? (initialActiveTourStop ? [...initialActiveTourStop.activeWmsIds] : [])
  );
  const [showTerraceOutline, setShowTerraceOutline] = useState<boolean>(
    includePrivate962
      ? (initialMapParams?.outline ?? initialActiveTourStop?.showTerraceOutline ?? true)
      : false
  );
  const [pinFilter, setPinFilter] = useState<PinFilter>(initialMapParams?.pinFilter ?? 'All');
  const [keyword, setKeyword] = useState<string>(initialQuery ?? '');
  const [selectedId, setSelectedId] = useState<string>(() => {
    if (initialTourLandmark?.id) return initialTourLandmark.id;
    const initialTrail = activeTrailId ?? initialMapParams?.trail ?? null;
    if (initialTrail) {
      const stops = getStorySummariesForAdventure(initialTrail);
      if (focusedStoryId) {
        const matched = stops.find((s) => s.id === focusedStoryId);
        if (matched) return matched.landmarkId;
      }
      if (focusedItemId && stops.some((s) => s.landmarkId === focusedItemId)) {
        return focusedItemId;
      }
      if (stops.length > 0) return stops[0].landmarkId;
    }
    if (
      focusedItemId &&
      LANDMARK_BY_ID.has(focusedItemId) &&
      (includePrivate962 || !isPrivateLandmarkId(focusedItemId))
    ) {
      return focusedItemId;
    }
    return defaultLandmarkId;
  });
  const [liveStatus, setLiveStatus] = useState<string>('');
  const [tileErrors, setTileErrors] = useState<Record<string, string>>({});
  const [activeTourId, setActiveTourId] = useState<string>(initialValidTour);
  const [tourActive, setTourActive] = useState<boolean>(Boolean(initialMatchedTour));
  const [tourStepIndex, setTourStepIndex] = useState<number>(initialTourStepIndex);
  const [railMode, setRailMode] = useState<'tour' | 'landmark'>(
    initialMatchedTour ? 'tour' : 'landmark'
  );
  const [inspectorTab, setInspectorTab] = useState<'overview' | 'plates' | 'sources'>('overview');
  const [measureMode, setMeasureMode] = useState<MeasureMode>(
    () => initialMapParams?.measure?.mode ?? 'off'
  );
  const [measurePoints, setMeasurePoints] = useState<[number, number][]>(() =>
    initialMapParams?.measure?.points
      ? initialMapParams.measure.points.map(([mLat, mLon]) => [mLat, mLon])
      : []
  );
  const [mobileTourNarrativeOpen, setMobileTourNarrativeOpen] = useState(false);
  const [mobilePinCardOpen, setMobilePinCardOpen] = useState<boolean>(() =>
    Boolean((focusedItemId && !focusedStoryId) || activeTrailId)
  );
  const [layersPopoverOpen, setLayersPopoverOpen] = useState(false);
  const [researchToolsOpen, setResearchToolsOpen] = useState(false);
  const [externalLinksOpen, setExternalLinksOpen] = useState(false);
  const [referencePanelOpen, setReferencePanelOpen] = useState(false);
  const [lookAroundOpen, setLookAroundOpen] = useState(false);
  const [lookAroundRetryTick, setLookAroundRetryTick] = useState(0);
  const [moreToolsOpen, setMoreToolsOpen] = useState<boolean>(() =>
    Boolean(
      initialMatchedTour ||
        autoStartTour ||
        (initialMapParams?.comparisonMode && initialMapParams.comparisonMode !== 'fade') ||
        initialMapParams?.showBoreholes ||
        initialMapParams?.showStatutoryHeritage ||
        initialMapParams?.showAerialViews ||
        (initialMapParams?.wms && initialMapParams.wms.length > 0) ||
        initialQuery
    )
  );
  const [showAerialViews, setShowAerialViews] = useState<boolean>(
    initialMapParams?.showAerialViews ?? false
  );
  const [inspectorFocusRequest, setInspectorFocusRequest] = useState(0);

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
      if (nextOpen) setLayersPopoverOpen(false);
    },
  });

  const mapWrapperRef = useRef<HTMLDivElement | null>(null);
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const osgbReadoutRef = useRef<LiveOsgbReadoutHandle | null>(null);
  const inspectorRef = useRef<HTMLElement | null>(null);
  const inspectorHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const tourToggleBtnRef = useRef<HTMLButtonElement | null>(null);
  const layersBtnRef = useRef<HTMLButtonElement | null>(null);
  const layersPopoverRef = useRef<HTMLElement | null>(null);
  const comparisonBarRef = useRef<HTMLDivElement | null>(null);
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
  const spotlightLayerRef = useRef<L.LayerGroup | null>(null);
  const rightMapContainerRef = useRef<HTMLDivElement | null>(null);
  const rightMapInstanceRef = useRef<L.Map | null>(null);
  const rightBaseTileRef = useRef<HistoricOverlayInstance | null>(null);
  const rightOverlaysGroupRef = useRef<L.LayerGroup | null>(null);
  const rightWmsLayersRef = useRef<Map<string, L.TileLayer.WMS>>(new Map());
  const isSyncingMapsRef = useRef(false);
  const [rightMapReady, setRightMapReady] = useState(false);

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
  const measureDragSuppressRef = useRef<boolean>(false);
  const markerByIdRef = useRef<Map<string, PrimaryLandmarkMarkerEntry>>(new Map());
  const clusterMarkerByIdRef = useRef<Map<string, PrimaryClusterMarkerEntry>>(new Map());
  const mapZoomRef = useRef<number>(mapZoom);
  mapZoomRef.current = mapZoom;
  const prevSpiderfyKeyRef = useRef<string>('');
  const mountedInteractiveNodesRef = useRef<PrimaryInteractiveNode[]>([]);
  const clusterByLandmarkIdRef = useRef<
    Map<string, { id: string; marker: L.Marker; count: number; hasSelected: boolean }>
  >(new Map());
  const prevSelectedIdRef = useRef<string | null>(null);
  const selectedIdRef = useRef<string>(defaultLandmarkId);
  const rovingMarkerIdRef = useRef<string>(initialTourLandmark?.id ?? defaultLandmarkId);
  const isPrintingRef = useRef<boolean>(isPrinting);
  isPrintingRef.current = isPrinting;
  const inspectorTabRefs = useRef<
    Record<'overview' | 'plates' | 'sources', HTMLButtonElement | null>
  >({ overview: null, plates: null, sources: null });
  const locateMeBtnRef = useRef<HTMLButtonElement | null>(null);
  const lastInternalLandmarkIdRef = useRef<string | null>(null);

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
          extraStopNumbers: entry.extraStopNumbers,
        });
        return;
      }
      const clusterEntry =
        clusterMarkerByIdRef.current.get(targetId) ?? clusterByLandmarkIdRef.current.get(targetId);
      const clusterEl = clusterEntry?.marker.getElement?.();
      if (clusterEl) clusterEl.setAttribute('tabindex', isTarget ? '0' : '-1');
    };
    applyTabIndex(prevId, false);
    applyTabIndex(nextId, true);
  }, []);

  useEffect(() => {
    void focusRequestNonce;
    if (isActive && initialQuery !== undefined) setKeyword(initialQuery ?? '');
  }, [isActive, initialQuery, focusRequestNonce]);

  useEffect(() => {
    void focusRequestNonce;
    if (!isActive) return;
    if (focusedStoryId) {
      setMobilePinCardOpen(false);
      return;
    }
    if (focusedItemId) {
      setMobilePinCardOpen(true);
    }
  }, [isActive, focusedItemId, focusedStoryId, focusRequestNonce]);

  const handleKeywordChange = useCallback(
    (value: string) => {
      setKeyword(value);
      onQueryChange?.(value);
    },
    [onQueryChange]
  );

  const currentGuidedTour = useMemo(
    () => GUIDED_TOURS.find((t) => t.id === activeTourId) ?? GUIDED_TOURS[0],
    [activeTourId]
  );

  const filters = useHistoricMapFilters({
    isPrinting,
    keyword,
    pinFilter,
    selectedTrailId,
    trailStopIndex,
    tourActive,
    activeTourStops: currentGuidedTour.stops,
    selectedId,
    plottedPackLandmarkIds,
    inspectorTab,
    setInspectorTab,
    inspectorTabRefs,
    focusedStoryId,
    includePrivate962,
  });
  selectedIdRef.current = filters.selectedLandmark.id;

  const selectThemeFilter = useCallback(
    (filter: PinFilter, label?: string) => {
      const cleared: string[] = [];
      if (selectedTrailId) {
        setSelectedTrailId(null);
        onSelectTrail?.(null);
        cleared.push('walking trail');
      }
      if (tourActive) {
        setTourActive(false);
        setRailMode('landmark');
        cleared.push('guided tour');
      }
      if (plottedPackLandmarkIds && plottedPackLandmarkIds.length > 0) {
        onClearPlottedPack?.();
        cleared.push('research pack');
      }
      setPinFilter(filter);
      const count = filters.pinFilterCounts[filter];
      const baseMsg = label
        ? `Map filter: ${label}.`
        : `Showing ${count} ${filter === 'All' ? 'map pins' : `${filter} pins`}.`;
      setLiveStatus(cleared.length > 0 ? `${baseMsg} Cleared ${cleared.join(' and ')}.` : baseMsg);
    },
    [
      selectedTrailId,
      onSelectTrail,
      tourActive,
      plottedPackLandmarkIds,
      onClearPlottedPack,
      filters.pinFilterCounts,
    ]
  );

  const prepareForGuidedTour = useCallback(() => {
    const cleared: string[] = [];
    if (selectedTrailId) {
      setSelectedTrailId(null);
      onSelectTrail?.(null);
      cleared.push('walking trail');
    }
    if (pinFilter !== 'All') {
      setPinFilter('All');
      cleared.push('theme filter');
    }
    if (plottedPackLandmarkIds && plottedPackLandmarkIds.length > 0) {
      onClearPlottedPack?.();
      cleared.push('research pack');
    }
    if (keyword.trim().length > 0) {
      handleKeywordChange('');
      cleared.push('search filter');
    }
    if (cleared.length > 0) {
      setLiveStatus(`Cleared ${cleared.join(', ')} for Guided Tour.`);
    }
  }, [
    selectedTrailId,
    onSelectTrail,
    pinFilter,
    plottedPackLandmarkIds,
    onClearPlottedPack,
    keyword,
    handleKeywordChange,
  ]);

  const {
    activeTour,
    activeTourStops,
    activeTourStop,
    activeTourGalleryItems,
    activeTourStopStory,
    applyTourStop,
    applyTourStopRef,
    handleToggleTour,
    handleExitTour,
  } = useHistoricMapTour({
    isActive,
    isPrinting,
    includePrivate962,
    autoStartTour,
    activeTourId,
    setActiveTourId,
    tourActive,
    setTourActive,
    tourStepIndex,
    setTourStepIndex,
    setRailMode,
    setMobileTourNarrativeOpen,
    setSelectedTrailId,
    onSelectTrail,
    onPrepareForGuidedTour: prepareForGuidedTour,
    setMeasureMode,
    setMeasurePoints,
    setPinFilter,
    setSelectedId,
    setBaseLayerId,
    setHistoricLayerId,
    setHistoricOpacity,
    setActiveWmsIds,
    setShowTerraceOutline,
    mapInstanceRef,
    tourToggleBtnRef,
    audioTour,
    audioPlaybackRef,
  });

  useEffect(() => {
    if (!layersPopoverOpen) return;
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (
        target &&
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

  useEffect(() => {
    if (
      !layersPopoverOpen &&
      !expandedClusterId &&
      !tourActive &&
      measureMode === 'off' &&
      !(isMobileViewport && moreToolsOpen) &&
      !(isMobileViewport && mobilePinCardOpen)
    ) {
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
      } else if (isMobileViewport && moreToolsOpen) {
        setMoreToolsOpen(false);
      } else if (isMobileViewport && mobilePinCardOpen) {
        setMobilePinCardOpen(false);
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
  }, [
    layersPopoverOpen,
    expandedClusterId,
    tourActive,
    measureMode,
    handleExitTour,
    isMobileViewport,
    moreToolsOpen,
    mobilePinCardOpen,
  ]);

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

  const { buildCurrentMapUrlParams } = useHistoricMapUrlSync({
    isActive,
    initialMapParams,
    onMapStateChange,
    mapInstanceRef,
    applyTourStopRef,
    baseLayerId,
    setBaseLayerId,
    historicLayerId,
    setHistoricLayerId,
    historicOpacity,
    setHistoricOpacity,
    comparisonMode,
    setComparisonMode,
    splitPercent,
    setSplitPercent,
    showAerialViews,
    setShowAerialViews,
    showBoreholes,
    setShowBoreholes,
    showStatutoryHeritage,
    setShowStatutoryHeritage,
    tileMode,
    setTileMode,
    activeWmsIds,
    setActiveWmsIds,
    showTerraceOutline,
    setShowTerraceOutline,
    pinFilter,
    setPinFilter,
    selectedTrailId,
    setSelectedTrailId,
    tourActive,
    setTourActive,
    activeTourId,
    tourStepIndex,
    setRailMode,
    mapViewport,
    setMapViewport,
    coordinatePin,
    setCoordinatePin,
    spyglassLens,
    setSpyglassLens,
    measureMode,
    setMeasureMode,
    measurePoints,
    setMeasurePoints,
    defaultShowTerraceOutline: includePrivate962,
    includePrivate962,
  });

  const gps = useHistoricMapGps({
    isActive,
    isPrinting,
    mapInstanceRef,
    userLocationLayerRef,
    osgbReadoutRef,
    filteredLandmarks: filters.filteredLandmarks,
    audioTour,
    audioPlaybackRef,
    tourActive,
    activeTourId,
    tourStepIndex,
    setLiveStatus,
  });
  const nearestStop = gps.nearestStop;
  const selectedLandmarkWalk = useMemo(
    () =>
      gps.userLocation
        ? getWalkingDistanceFromOrigin(
            gps.userLocation,
            filters.selectedLandmark.lat,
            filters.selectedLandmark.lon
          )
        : (LANDMARK_WALK_BY_ID.get(filters.selectedLandmark.id) ??
          getWalkingDistanceFromHome(filters.selectedLandmark.lat, filters.selectedLandmark.lon)),
    [
      gps.userLocation,
      filters.selectedLandmark.id,
      filters.selectedLandmark.lat,
      filters.selectedLandmark.lon,
    ]
  );

  const handleJumpToCoordinate = useCallback(
    (parsed: ParsedCoordinateQuery) => {
      setCoordinatePin(parsed);
      resetMapCopy('pin');
      osgbReadoutRef.current?.setCoords(parsed.lat, parsed.lon);
      setMapView(mapInstanceRef.current, parsed.lat, parsed.lon, parsed.recommendedZoom);
      setLiveStatus(`Jumped to ${parsed.displayLabel}.`);
    },
    [resetMapCopy]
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
    await copyMapFeedback('pin', `${window.location.origin}${window.location.pathname}${hash}`, {
      onFailure: () => setLiveStatus('Could not copy link to clipboard.'),
    });
  }, [coordinatePin, buildCurrentMapUrlParams, copyMapFeedback]);

  const handleCopyMapLink = useCallback(
    async (landmarkIdOverride?: string) => {
      if (typeof window === 'undefined') return;
      const hash = buildHashState({
        tab: 'map',
        cat: 'All',
        img: null,
        item: landmarkIdOverride ?? filters.selectedLandmark.id,
        map: { ...buildCurrentMapUrlParams(), opacity: historicOpacityRef.current },
      });
      await copyMapFeedback(
        landmarkIdOverride ? 'inspector' : 'map',
        `${window.location.origin}${window.location.pathname}${hash}`,
        { onFailure: () => setLiveStatus('Could not copy link to clipboard.') }
      );
    },
    [filters.selectedLandmark.id, buildCurrentMapUrlParams, copyMapFeedback]
  );

  const handleToggleWms = useCallback((id: CanonicalWmsId) => {
    setActiveWmsIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const handleSelectLandmark = useCallback(
    (landmark: MapLandmark, options?: { scrollAndFocus?: boolean; trailStopIndex?: number }) => {
      lastInternalLandmarkIdRef.current = landmark.id;
      if (options?.trailStopIndex !== undefined) {
        setTrailStopIndex(options.trailStopIndex);
      } else if (selectedTrailId) {
        const stops = getStorySummariesForAdventure(selectedTrailId);
        setTrailStopIndex((prev) => {
          if (prev >= 0 && prev < stops.length && stops[prev].landmarkId === landmark.id) {
            return prev;
          }
          const matchedIdx = stops.findIndex((s) => s.landmarkId === landmark.id);
          return matchedIdx >= 0 ? matchedIdx : prev;
        });
      }
      setSelectedId(landmark.id);
      updateRovingMarkerId(landmark.id);
      setRailMode('landmark');
      setMobilePinCardOpen(true);
      if (isMobileViewportRef.current) {
        setMoreToolsOpen(false);
      }
      setLiveStatus(`Selected ${landmark.title} (${landmark.era}). Details updated.`);
      onSelectLandmarkId?.(landmark.id);
      if (options?.scrollAndFocus) setInspectorFocusRequest((n) => n + 1);
      const map = mapInstanceRef.current;
      setMapView(
        map,
        landmark.lat,
        landmark.lon,
        Math.max(map?.getZoom?.() ?? CORRIDOR_CENTER.zoom, 16)
      );
    },
    [onSelectLandmarkId, selectedTrailId, updateRovingMarkerId]
  );

  const handlePinSelect = useCallback(() => {
    setMobilePinCardOpen(true);
    if (isMobileViewportRef.current) {
      setMoreToolsOpen(false);
    }
  }, []);

  const revealLandmarkOnMap = useCallback(
    (landmark: MapLandmark, options?: { scrollAndFocus?: boolean }) => {
      const cleared: string[] = [];
      if (filters.plottedPackLandmarkSet && !filters.plottedPackLandmarkSet.has(landmark.id)) {
        onClearPlottedPack?.();
        cleared.push('research pack');
      }
      if (tourActive && !activeTourStops.some((stop) => stop.landmarkId === landmark.id)) {
        setTourActive(false);
        cleared.push('guided tour');
      }
      if (selectedTrailId && !filters.trailStoryByLandmarkId.has(landmark.id)) {
        setSelectedTrailId(null);
        onSelectTrail?.(null);
        cleared.push('walking trail');
      }
      if (pinFilter !== 'All' && !matchesPinFilter(landmark, pinFilter)) {
        setPinFilter('All');
        cleared.push('theme filter');
      }
      const normalizedQ = normalizeQuery(keyword);
      if (normalizedQ && !matchesLandmarkQuery(landmark, normalizedQ)) {
        handleKeywordChange('');
        cleared.push('search filter');
      }
      handleSelectLandmark(landmark, options);
      if (cleared.length > 0) {
        setLiveStatus(`Cleared ${cleared.join(', ')} to show ${landmark.title} (${landmark.era}).`);
      }
    },
    [
      filters.plottedPackLandmarkSet,
      filters.trailStoryByLandmarkId,
      onClearPlottedPack,
      tourActive,
      activeTourStops,
      selectedTrailId,
      onSelectTrail,
      pinFilter,
      keyword,
      handleKeywordChange,
      handleSelectLandmark,
    ]
  );

  const handleFocusBorehole = useCallback(
    (bh: BgsBoreholeRecord) => {
      const normalizedQ = normalizeQuery(keyword);
      const clearedSearch = Boolean(normalizedQ && !matchesBoreholeQuery(bh, normalizedQ));
      if (clearedSearch) {
        handleKeywordChange('');
      }
      setShowBoreholes(true);
      if (bh.landmarkId && LANDMARK_BY_ID.has(bh.landmarkId)) {
        lastInternalLandmarkIdRef.current = bh.landmarkId;
        setSelectedId(bh.landmarkId);
        updateRovingMarkerId(bh.landmarkId);
        setRailMode('landmark');
      }
      focusMapRecord(
        bh.lat,
        bh.lon,
        clearedSearch
          ? `Cleared search filter to focus BGS borehole: ${bh.id} (${bh.year}) — ${bh.series}.`
          : `Focused BGS borehole: ${bh.id} (${bh.year}) — ${bh.series}.`
      );
      const existing = boreholeMarkersByIdRef.current.get(bh.id);
      if (existing) {
        pendingOverlayPopupIdRef.current = null;
        existing.openPopup?.();
      } else {
        pendingOverlayPopupIdRef.current = getBoreholeRecordId(bh.id);
      }
    },
    [keyword, handleKeywordChange, focusMapRecord, updateRovingMarkerId]
  );

  const handleFocusStatutoryHeritage = useCallback(
    (rec: StatutoryHeritageRecord) => {
      const normalizedQ = normalizeQuery(keyword);
      const clearedSearch = Boolean(
        normalizedQ && !matchesStatutoryHeritageQuery(rec, normalizedQ)
      );
      if (clearedSearch) {
        handleKeywordChange('');
      }
      setShowStatutoryHeritage(true);
      if (rec.landmarkId && LANDMARK_BY_ID.has(rec.landmarkId)) {
        lastInternalLandmarkIdRef.current = rec.landmarkId;
        setSelectedId(rec.landmarkId);
        updateRovingMarkerId(rec.landmarkId);
        setRailMode('landmark');
      }
      focusMapRecord(
        rec.lat,
        rec.lon,
        clearedSearch
          ? `Cleared search filter to focus statutory heritage: ${rec.name} (${rec.designation}).`
          : `Focused statutory heritage: ${rec.name} (${rec.designation}).`
      );
      const existing = statutoryHeritageMarkersByIdRef.current.get(rec.id);
      if (existing) {
        pendingOverlayPopupIdRef.current = null;
        existing.openPopup?.();
      } else {
        pendingOverlayPopupIdRef.current = getStatutoryHeritageRecordId(rec.id);
      }
    },
    [keyword, handleKeywordChange, focusMapRecord, updateRovingMarkerId]
  );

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
    lastInternalLandmarkIdRef.current = null;
    setSelectedId(defaultLandmarkId);
    setMobilePinCardOpen(false);
    onSelectLandmarkId?.(null);
    setMapView(
      mapInstanceRef.current,
      CORRIDOR_CENTER.lat,
      CORRIDOR_CENTER.lon,
      CORRIDOR_CENTER.zoom
    );
  }, [defaultLandmarkId, onSelectLandmarkId]);

  const handleUpdateMeasurePoint = useCallback((index: number, next: [number, number]) => {
    setMeasurePoints((prev) => prev.map((pt, i) => (i === index ? next : pt)));
  }, []);

  const handleMapClick = useCallback(
    (e: L.LeafletMouseEvent) => {
      if (!e?.latlng) return;
      if (measureModeRef.current !== 'off') {
        if (measureDragSuppressRef.current) return;
        setMeasurePoints((prev) => [...prev, [e.latlng.lat, e.latlng.lng]]);
        return;
      }
      if (isMobileViewportRef.current) {
        setMobilePinCardOpen(false);
        return;
      }
      const nextPin = buildCoordinatePinFromLatLon(e.latlng.lat, e.latlng.lng);
      setCoordinatePin(nextPin);
      resetMapCopy('pin');
      osgbReadoutRef.current?.setCoords(nextPin.lat, nextPin.lon);
      setLiveStatus(`Dropped inspection pin at ${nextPin.displayLabel}.`);
    },
    [resetMapCopy]
  );

  usePrimaryMapSetup({
    isActive,
    isPrinting,
    focusedItemId,
    focusRequestNonce,
    tourActive,
    mapContainerRef,
    mapInstanceRef,
    initialViewportRef,
    hasExplicitInitialViewportRef,
    lastInternalLandmarkIdRef,
    osgbReadoutRef,
    isTrackingGpsRef: gps.isTrackingGpsRef,
    onMapClick: handleMapClick,
    baseTileRef,
    historicTileRef,
    wmsLayersRef,
    outlineLayerRef,
    walkthroughRouteLayerRef,
    measureLayerRef,
    aerialLayerRef,
    boreholesLayerRef,
    statutoryHeritageLayerRef,
    spiderfyLayerRef,
    userLocationLayerRef,
    coordinatePinLayerRef,
    markersLayerRef,
    spotlightLayerRef,
    markerByIdRef,
    clusterMarkerByIdRef,
    prevSpiderfyKeyRef,
    mountedInteractiveNodesRef,
    clusterByLandmarkIdRef,
    prevSelectedIdRef,
    coordinatePin,
    setMapViewport,
    setMapZoom,
    setExpandedClusterId,
    setGpsFollowPaused: gps.setGpsFollowPaused,
    setLiveStatus,
    setTourActive,
    setShowAerialViews,
    setActiveWmsIds,
    setSelectedTrailId,
    setPinFilter,
    setSelectedId,
    setRailMode,
    setInspectorFocusRequest,
    updateRovingMarkerId,
    handleFocusBorehole,
    handleFocusStatutoryHeritage,
    defaultLandmarkId,
    includePrivate962,
  });

  const prevActiveTrailIdRef = useRef<WalkingAdventureId | null | undefined>(activeTrailId);
  useEffect(() => {
    void focusRequestNonce;
    const prev = prevActiveTrailIdRef.current;
    prevActiveTrailIdRef.current = activeTrailId;
    if (activeTrailId) {
      setSelectedTrailId(activeTrailId);
      setTourActive(false);
      setRailMode('landmark');
      const stops = getStorySummariesForAdventure(activeTrailId);
      if (stops.length > 0) {
        if (focusedStoryId) {
          const storyIdx = stops.findIndex((s) => s.id === focusedStoryId);
          if (storyIdx >= 0) {
            setTrailStopIndex(storyIdx);
            setSelectedId(stops[storyIdx].landmarkId);
            updateRovingMarkerId(stops[storyIdx].landmarkId);
            return;
          }
        }
        if (focusedItemId) {
          const itemIdx = stops.findIndex((s) => s.landmarkId === focusedItemId);
          if (itemIdx >= 0) {
            setTrailStopIndex((prevIdx) =>
              prevIdx >= 0 && prevIdx < stops.length && stops[prevIdx].landmarkId === focusedItemId
                ? prevIdx
                : itemIdx
            );
            setSelectedId(focusedItemId);
            updateRovingMarkerId(focusedItemId);
            return;
          }
        }
        const currentLandmarkId = selectedIdRef.current;
        const currentIdx = stops.findIndex((s) => s.landmarkId === currentLandmarkId);
        if (currentIdx >= 0) {
          setTrailStopIndex((prevIdx) =>
            prevIdx >= 0 &&
            prevIdx < stops.length &&
            stops[prevIdx].landmarkId === currentLandmarkId
              ? prevIdx
              : currentIdx
          );
          return;
        }
        setTrailStopIndex(0);
        setSelectedId(stops[0].landmarkId);
        updateRovingMarkerId(stops[0].landmarkId);
      }
    } else if (prev && !activeTrailId) {
      setSelectedTrailId(null);
      setTrailStopIndex(0);
    }
  }, [activeTrailId, focusedItemId, focusedStoryId, focusRequestNonce, updateRovingMarkerId]);

  const handleSelectTrailFilter = useCallback(
    (trailId: WalkingAdventureId | null) => {
      setSelectedTrailId(trailId);
      onSelectTrail?.(trailId);
      if (trailId) {
        setTourActive(false);
        setRailMode('landmark');
        const adventure = getAdventureSummaryById(trailId);
        const stops = getStorySummariesForAdventure(trailId);
        const existingIdx = stops.findIndex((s) => s.landmarkId === selectedIdRef.current);
        if (stops.length > 0 && existingIdx === -1) {
          setTrailStopIndex(0);
          setSelectedId(stops[0].landmarkId);
          updateRovingMarkerId(stops[0].landmarkId);
        } else if (existingIdx >= 0) {
          setTrailStopIndex(existingIdx);
        }
        setLiveStatus(
          adventure
            ? `Showing ${stops.length} stops on ${adventure.title}.`
            : `Showing ${stops.length} trail stops.`
        );
      } else {
        setTrailStopIndex(0);
        setLiveStatus(`Showing all ${filters.visibleMapLandmarks.length} map stops.`);
      }
    },
    [onSelectTrail, updateRovingMarkerId, filters.visibleMapLandmarks.length]
  );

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

  const layers = useHistoricMapComparisonLayers({
    isPrinting,
    mapInstanceRef,
    baseTileRef,
    historicTileRef,
    baseLayerId,
    setBaseLayerId,
    historicLayerId,
    setHistoricLayerId,
    tileMode,
    avifSupport,
    avifSupportRef,
    comparisonMode,
    comparisonModeRef,
    historicOpacity,
    historicOpacityRef,
    splitPercent,
    splitPercentRef,
    spyglassLens,
    spyglassLensRef,
    isHistoricVisible,
    mapViewport,
    recordTileError,
    clearTileError,
    setLiveStatus,
  });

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
  const handlePreviewSpyglass = useCallback(
    (nextLens: SpyglassLensCoords) => {
      spyglassLensRef.current = nextLens;
      layers.applyHistoricSplitClip(undefined, nextLens);
    },
    [layers]
  );

  const spyglass = useSpyglassViewport({
    mapWrapperRef,
    comparisonMode,
    setComparisonMode,
    spyglassLens,
    setSpyglassLens,
    spyglassLensRef,
    applyHistoricSplitClip: layers.applyHistoricSplitClip,
  });

  const openPlateByFilename = useCallback(
    (filename: string) => {
      const found = MAP_PLATES_BY_FILE.get(filename);
      if (found) {
        onSelectImage(found, MAP_PLATE_ITEMS);
        return;
      }
      const cached = getCachedGalleryDataModule();
      if (cached) {
        const fallbackItem = cached.GALLERY_BY_FILE.get(filename);
        if (fallbackItem) onSelectImage(fallbackItem, cached.GALLERY_ITEMS);
        return;
      }
      void import('../data/galleryData')
        .then((mod) => {
          setCachedGalleryDataModule(mod);
          const fallbackItem = mod.GALLERY_BY_FILE.get(filename);
          if (fallbackItem) onSelectImage(fallbackItem, mod.GALLERY_ITEMS);
        })
        .catch(() => {});
    },
    [onSelectImage]
  );

  useSideBySideRightMap({
    isActive,
    isSideBySide,
    isPrinting,
    rightMapReady,
    setRightMapReady,
    mapInstanceRef,
    rightMapContainerRef,
    rightMapInstanceRef,
    rightBaseTileRef,
    rightWmsLayersRef,
    rightOverlaysGroupRef,
    isSyncingMapsRef,
    osgbReadoutRef,
    onMapClick: handleMapClick,
    baseLayerId,
    baseAvifGate: layers.baseAvifGate,
    activePlateSheetIndex: layers.activePlateSheetIndex,
    mountComparisonLayer: layers.mountComparisonLayer,
    unmountComparisonLayer: layers.unmountComparisonLayer,
    filteredLandmarks: filters.filteredLandmarks,
    selectedLandmarkId: filters.selectedLandmark.id,
    onSelectLandmark: handleSelectLandmark,
    mapZoom,
    expandedClusterId,
    setExpandedClusterId,
    showBoreholes,
    filteredBoreholes: filters.filteredBoreholes,
    showStatutoryHeritage,
    filteredStatutoryHeritage: filters.filteredStatutoryHeritage,
    showAerialViews,
    openPlateByFilename,
    setLiveStatus,
    showTerraceOutline,
    includePrivate962,
    measureMode,
    measurePoints,
    coordinatePin,
    tourActive,
    activeTour,
    activeTourStops,
    tourStepIndex,
    onSelectTourStop: applyTourStop,
    selectedTrailId,
    activeAdventure: filters.activeAdventure,
    trailStoryByLandmarkId: filters.trailStoryByLandmarkId,
    spottedIds,
    userLocation: gps.userLocation,
    isOnline,
    tileMode,
    activeWmsIds,
  });

  const [dismissedSpotlightKey, setDismissedSpotlightKey] = useState<string | null>(null);
  const spotlightKey = focusedStoryId ? `${focusedStoryId}:${focusRequestNonce}` : null;

  const activeStorySpotlight = useMemo<StoryMapSpotlightBannerData | null>(() => {
    if (!focusedStoryId || !spotlightKey || dismissedSpotlightKey === spotlightKey) return null;
    const matchedStory = getStorySummaryById(focusedStoryId);
    if (!matchedStory) return null;
    const matchedLandmark = LANDMARK_BY_ID.get(matchedStory.landmarkId);
    if (!matchedLandmark) return null;
    const storyWithLandmark = { ...matchedStory, landmark: matchedLandmark };
    const fallbackOverlayMeta = HISTORIC_OVERLAYS.find((o) => o.id === historicLayerId);
    const activeLayer =
      historicLayerId !== 'osm' && historicLayerId !== 'esri-aerial'
        ? getStoryMapLayerById(historicLayerId, fallbackOverlayMeta)
        : null;
    const layer =
      activeLayer ??
      selectHistoricLayerForStory({
        ...storyWithLandmark,
        lat: matchedLandmark.lat,
        lon: matchedLandmark.lon,
      });
    const context = getStoryMapSpotlightContext(storyWithLandmark, layer);
    return {
      story: storyWithLandmark,
      yearLabel: layer.yearLabel,
      eraWhy: context.eraWhy,
      whereToLook: context.whereToLook,
    };
  }, [focusedStoryId, spotlightKey, dismissedSpotlightKey, historicLayerId]);

  const handleOpenStoryById = useCallback(
    (storyId: string, queueStoryIds?: readonly string[]) => {
      if (!onOpenStory) return;
      void import('../data/localStories').then(({ ENRICHED_LOCAL_STORIES }) => {
        const target = ENRICHED_LOCAL_STORIES.find((s) => s.id === storyId);
        if (!target) return;
        const queue =
          queueStoryIds && queueStoryIds.length > 0
            ? queueStoryIds
                .map((id) => ENRICHED_LOCAL_STORIES.find((s) => s.id === id))
                .filter((s): s is EnrichedLocalStory => Boolean(s))
            : [];
        onOpenStory(target, queue.length > 0 ? queue : ENRICHED_LOCAL_STORIES);
      });
    },
    [onOpenStory]
  );

  const offlineBoundsNotice = useMemo(() => {
    if (tileMode !== 'local' && isOnline) return null;
    if (historicLayerId === 'osm' || historicLayerId === 'esri-aerial') return null;
    const activePlate = LOCAL_MAP_PLATES[historicLayerId];
    if (!activePlate) return null;
    const targetLandmark = activeStorySpotlight?.story.landmark ?? filters.selectedLandmark;
    if (!targetLandmark) return null;

    const isPointInPlate = (plate: (typeof LOCAL_MAP_PLATES)[keyof typeof LOCAL_MAP_PLATES]) => {
      const boxes =
        plate.sheets && plate.sheets.length > 0
          ? plate.sheets.map((sheet) => sheet.bounds)
          : [plate.bounds];
      return boxes.some(([[south, west], [north, east]]) => {
        return (
          targetLandmark.lat >= south &&
          targetLandmark.lat <= north &&
          targetLandmark.lon >= west &&
          targetLandmark.lon <= east
        );
      });
    };

    const resolvedPlate = resolveLocalPlateForPoint(historicLayerId, {
      lat: targetLandmark.lat,
      lon: targetLandmark.lon,
    });
    if (resolvedPlate && isPointInPlate(resolvedPlate)) return null;

    const activeOverlayMeta = HISTORIC_OVERLAYS.find((o) => o.id === historicLayerId);
    const targetFocalYear =
      typeof activeStorySpotlight?.story.focalMapYear === 'number' &&
      Number.isFinite(activeStorySpotlight.story.focalMapYear)
        ? activeStorySpotlight.story.focalMapYear
        : activeStorySpotlight
          ? extractStoryFocalYear(activeStorySpotlight.story.era)
          : extractStoryFocalYear(activeOverlayMeta?.era ?? '1900');

    const coveringOverlays = HISTORIC_OVERLAYS.filter((overlay) => {
      if (overlay.id === historicLayerId) return false;
      const plate = LOCAL_MAP_PLATES[overlay.id];
      if (!plate) return false;
      return isPointInPlate(plate);
    });
    coveringOverlays.sort((a, b) => {
      const distA = Math.abs(extractStoryFocalYear(a.era) - targetFocalYear);
      const distB = Math.abs(extractStoryFocalYear(b.era) - targetFocalYear);
      return distA - distB;
    });
    const coveringOverlay = coveringOverlays[0];
    return {
      landmarkTitle: targetLandmark.shortTitle,
      activeLayerLabel: activeOverlayMeta?.shortLabel ?? activePlate.label,
      fallbackLayerId: coveringOverlay?.id as HistoricOverlayId | undefined,
      fallbackLayerLabel: coveringOverlay?.shortLabel,
    };
  }, [tileMode, isOnline, historicLayerId, activeStorySpotlight, filters.selectedLandmark]);

  const handleRecenterStorySpotlight = useCallback(() => {
    if (!activeStorySpotlight) return;
    const lm = activeStorySpotlight.story.landmark;
    setSelectedId(lm.id);
    updateRovingMarkerId(lm.id);
    setRailMode('landmark');
    setMobilePinCardOpen(false);
    const map = mapInstanceRef.current;
    if (map) {
      const targetZoom = Math.max(16, mapZoomRef.current || 16);
      setMapView(map, lm.lat, lm.lon, targetZoom);
    }
    setLiveStatus(`Centered map on ${lm.shortTitle} for ${activeStorySpotlight.story.title}.`);
  }, [activeStorySpotlight, updateRovingMarkerId]);

  const handleDismissStorySpotlight = useCallback(() => {
    if (spotlightKey) {
      setDismissedSpotlightKey(spotlightKey);
    }
  }, [spotlightKey]);

  const spotlightStoryLandmark = activeStorySpotlight?.story.landmark;
  useEffect(() => {
    if (!isActive || !spotlightKey || !spotlightStoryLandmark) return;
    setSelectedId(spotlightStoryLandmark.id);
    updateRovingMarkerId(spotlightStoryLandmark.id);
    const map = mapInstanceRef.current;
    if (map) {
      const targetZoom = Math.max(16, mapZoomRef.current || 16);
      setMapView(map, spotlightStoryLandmark.lat, spotlightStoryLandmark.lon, targetZoom);
    }
  }, [isActive, spotlightKey, spotlightStoryLandmark, updateRovingMarkerId]);

  usePrimaryMapOverlays({
    isPrinting,
    mapInstanceRef,
    walkthroughRouteLayerRef,
    boreholesLayerRef,
    statutoryHeritageLayerRef,
    aerialLayerRef,
    measureLayerRef,
    outlineLayerRef,
    markersLayerRef,
    spiderfyLayerRef,
    spotlightLayerRef,
    wmsLayersRef,
    boreholeMarkersByIdRef,
    statutoryHeritageMarkersByIdRef,
    pendingOverlayPopupIdRef,
    hasExplicitInitialViewportRef,
    mountedInteractiveNodesRef,
    markerByIdRef,
    clusterMarkerByIdRef,
    clusterByLandmarkIdRef,
    prevSpiderfyKeyRef,
    prevSelectedIdRef,
    selectedIdRef,
    rovingMarkerIdRef,
    spottedIdsRef,
    measureModeRef,
    mapZoomRef,
    activeAdventure: filters.activeAdventure,
    activeTrailStories: filters.activeTrailStories,
    trailStopsByLandmarkId: filters.trailStopsByLandmarkId,
    trailStoryByLandmarkId: filters.trailStoryByLandmarkId,
    tourActive,
    activeTour,
    activeTourStops,
    tourStepIndex,
    onSelectTourStop: applyTourStop,
    showBoreholes,
    filteredBoreholes: filters.filteredBoreholes,
    showStatutoryHeritage,
    filteredStatutoryHeritage: filters.filteredStatutoryHeritage,
    showAerialViews,
    openPlateByFilename,
    measureMode,
    measurePoints,
    onUpdateMeasurePoint: handleUpdateMeasurePoint,
    measureDragSuppressRef,
    activeWmsIds,
    isOnline,
    tileMode,
    recordTileError,
    clearTileError,
    showTerraceOutline,
    includePrivate962,
    filteredLandmarks: filters.filteredLandmarks,
    selectedLandmarkId: filters.selectedLandmark.id,
    selectedTrailId,
    mapZoom,
    expandedClusterId,
    setExpandedClusterId,
    userLocation: gps.userLocation,
    spottedIds,
    updateRovingMarkerId,
    setSelectedId,
    setRailMode,
    setLiveStatus,
    onPinSelect: handlePinSelect,
    spotlightLandmarkId: activeStorySpotlight?.story.landmarkId ?? null,
  });

  const activeLayerFilterCount =
    (comparisonMode !== 'fade' ? 1 : 0) +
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
    setComparisonMode('fade');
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

  const handlePreviousTrailStop = useCallback(() => {
    if (filters.prevTrailStop && filters.activeTrailStopIndex > 0) {
      const prevLm = LANDMARK_BY_ID.get(filters.prevTrailStop.landmarkId);
      if (prevLm) {
        handleSelectLandmark(prevLm, {
          trailStopIndex: filters.activeTrailStopIndex - 1,
        });
      }
    }
  }, [filters.prevTrailStop, filters.activeTrailStopIndex, handleSelectLandmark]);
  const handleAdvanceTrailStop = useCallback(() => {
    if (
      filters.nextTrailStop &&
      filters.activeTrailStopIndex >= 0 &&
      filters.activeTrailStopIndex + 1 < filters.activeTrailStories.length
    ) {
      const nextLm = LANDMARK_BY_ID.get(filters.nextTrailStop.landmarkId);
      if (nextLm) {
        handleSelectLandmark(nextLm, {
          trailStopIndex: filters.activeTrailStopIndex + 1,
        });
      }
    }
  }, [
    filters.nextTrailStop,
    filters.activeTrailStopIndex,
    filters.activeTrailStories.length,
    handleSelectLandmark,
  ]);

  const handleActivateLocalPlate = useCallback((plate: LocalMapPlate) => {
    const isBase = plate.layerId === 'osm' || plate.layerId === 'esri-aerial';
    if (isBase) {
      setBaseLayerId(plate.layerId);
      if (comparisonModeRef.current === 'fade') setHistoricOpacity(0);
    } else {
      setHistoricLayerId(plate.layerId);
      setHistoricOpacity((prev) => (prev === 0 ? 85 : prev));
    }
    setTileMode('local');
    setLiveStatus(`Activated bundled archival plate: ${plate.label}.`);
    mapWrapperRef.current?.scrollIntoView?.({
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      block: 'nearest',
    });
  }, []);

  const currentPrintSnapshot: HistoricMapPrintSummaryProps = {
    baseLayerId,
    historicLayerId,
    historicOpacity,
    comparisonMode,
    selectedTrailId,
    activeTourId,
    tourActive,
    pinFilter,
    keyword,
    visibleLandmarks: filters.filteredLandmarks,
    visibleBoreholes: filters.filteredBoreholes,
    visibleStatutoryHeritage: filters.filteredStatutoryHeritage,
    activePlateSheetIndex: layers.activePlateSheetIndex,
    measureMode,
    measurePoints,
    coordinatePin,
    activeWmsIds,
    showBoreholes,
    showStatutoryHeritage,
    showAerialViews,
    showTerraceOutline,
  };
  const currentPrintSnapshotRef = useRef(currentPrintSnapshot);
  currentPrintSnapshotRef.current = currentPrintSnapshot;

  const liveCenter = mapInstanceRef.current?.getCenter?.() ?? null;
  const liveZoom = mapInstanceRef.current?.getZoom?.();
  const liveCenterLat = liveCenter?.lat ?? null;
  const liveCenterLng = liveCenter?.lng ?? null;

  const stableLiveCenter = useMemo(
    () =>
      liveCenterLat !== null && liveCenterLng !== null
        ? { lat: liveCenterLat, lng: liveCenterLng }
        : null,
    [liveCenterLat, liveCenterLng]
  );

  const handleCopyMapLinkToolbar = useCallback(() => {
    return handleCopyMapLink();
  }, [handleCopyMapLink]);

  const handlePrintMapToolbar = useMemo(
    () => (onPrintMap ? () => onPrintMap(currentPrintSnapshotRef.current) : undefined),
    [onPrintMap]
  );

  const handleSelectPlateSheetIndex = useCallback(
    (idx: number) => {
      layers.setActivePlateSheetIndex(idx);
      const sheet = layers.activeExclusivePlate?.sheets?.[idx];
      if (sheet) setLiveStatus(`Switched local plate sheet to ${sheet.label}.`);
    },
    [layers.activeExclusivePlate, layers.setActivePlateSheetIndex]
  );

  const handleToggleMoreTools = useCallback(() => {
    setMoreToolsOpen((prev) => {
      const next = !prev;
      if (next && isMobileViewportRef.current) {
        setLookAroundOpen(false);
      }
      return next;
    });
  }, []);

  const handleCloseMoreTools = useCallback(() => {
    setMoreToolsOpen(false);
  }, []);

  const handleCloseMobilePinCard = useCallback(() => {
    setMobilePinCardOpen(false);
  }, []);

  const handleToggleLookAround = useCallback(() => {
    setLookAroundOpen((prev) => {
      const next = !prev;
      if (next && isMobileViewportRef.current) {
        setMoreToolsOpen(false);
        setMobilePinCardOpen(false);
      }
      return next;
    });
  }, []);

  const handleCopyMeasure = useCallback(
    (summary: string) => {
      void copyMapFeedback('measure', summary, {
        onFailure: () => setLiveStatus('Could not copy measurement to clipboard.'),
      });
    },
    [copyMapFeedback]
  );

  const handleClearTileErrors = useCallback(() => {
    setTileErrors({});
  }, []);

  const handleActivateHistoricOverlay = useCallback((layerId: typeof historicLayerId) => {
    setHistoricLayerId(layerId);
    setHistoricOpacity((prev) => (prev === 0 ? 80 : prev));
    setLiveStatus('Activated historic map overlay.');
  }, []);

  const handleActivateAerialView = useCallback(
    (view: HistoricAerialView) => {
      setShowAerialViews(true);
      focusMapRecord(view.lat, view.lon, `Focused historic aerial view: ${view.title}.`, 16);
    },
    [focusMapRecord]
  );

  const handleResetDirectoryFilters = useCallback(() => {
    handleKeywordChange('');
    setPinFilter('All');
    if (selectedTrailId) handleSelectTrailFilter(null);
  }, [handleKeywordChange, selectedTrailId, handleSelectTrailFilter]);

  const handleToggleReferencePanel = useCallback(() => {
    setReferencePanelOpen((prev) => !prev);
  }, []);

  if (isPrinting) {
    const HistoricMapPrintSummary = historicMapPrintSummaryLazy.getComponent();
    return (
      <Suspense fallback={null}>
        <HistoricMapPrintSummary {...currentPrintSnapshot} />
      </Suspense>
    );
  }

  return (
    <div className="space-y-3 relative">
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {liveStatus}
      </div>

      <HistoricMapToolbar
        comparisonMode={comparisonMode}
        onSelectComparisonMode={spyglass.handleSelectComparisonMode}
        historicOpacity={historicOpacity}
        activeBaseBadgeLabel={layers.activeBaseBadgeLabel}
        activeHistoricBadgeLabel={layers.activeHistoricBadgeLabel}
        activeHistoricOverlayLabel={layers.activeHistoricOverlay.label}
        activeHistoricOverlayShortLabel={layers.activeHistoricOverlay.shortLabel}
        activeHistoricOverlayEra={layers.activeHistoricOverlay.era}
        onPreviewOpacity={handlePreviewOpacity}
        onCommitOpacity={handleCommitOpacity}
        spyglassPresets={spyglass.spyglassPresets}
        spyglassLens={spyglassLens}
        onSelectSpyglassPreset={spyglass.handleSelectSpyglassPreset}
        isStackedSideBySide={spyglass.isStackedSideBySide}
        splitPercent={splitPercent}
        tourActive={tourActive}
        activeTour={activeTour}
        tourToggleBtnRef={tourToggleBtnRef}
        onToggleTour={handleToggleTour}
        layersPopoverOpen={layersPopoverOpen}
        setLayersPopoverOpen={setLayersPopoverOpen}
        layersBtnRef={layersBtnRef}
        layersPopoverRef={layersPopoverRef}
        comparisonBarRef={comparisonBarRef}
        activeLayerFilterCount={activeLayerFilterCount}
        onRecenter={handleRecenter}
        moreMenuOpen={moreMenuOpen}
        toggleMoreMenu={toggleMoreMenu}
        closeMoreMenu={closeMoreMenu}
        moreContainerRef={moreContainerRef}
        moreMenuRef={moreMenuRef}
        moreBtnRef={moreBtnRef}
        handleMoreTriggerKeyDown={handleMoreTriggerKeyDown}
        handleMoreMenuKeyDown={handleMoreMenuKeyDown}
        copiedMapLink={isMapCopySuccess('map')}
        copyMapLinkFailed={isMapCopyFailed('map')}
        onCopyMapLink={handleCopyMapLinkToolbar}
        onPrintMap={handlePrintMapToolbar}
        isPreparingPrint={isPreparingPrint}
        showBoreholes={showBoreholes}
        setShowBoreholes={setShowBoreholes}
        showStatutoryHeritage={showStatutoryHeritage}
        setShowStatutoryHeritage={setShowStatutoryHeritage}
        showAerialViews={showAerialViews}
        setShowAerialViews={setShowAerialViews}
        filteredLandmarks={filters.filteredLandmarks}
        filteredBoreholes={filters.filteredBoreholes}
        filteredStatutoryHeritage={filters.filteredStatutoryHeritage}
        selectedTrailId={selectedTrailId}
        onSelectTrailFilter={handleSelectTrailFilter}
        onSelectTrail={onSelectTrail}
        liveCenter={stableLiveCenter}
        liveZoom={liveZoom}
        historicLayerId={historicLayerId}
        setHistoricLayerId={setHistoricLayerId}
        baseLayerId={baseLayerId}
        setBaseLayerId={setBaseLayerId}
        onSwapComparisonLayers={layers.handleSwapComparisonLayers}
        activeExclusivePlate={layers.activeExclusivePlate}
        activePlateSheetIndex={layers.activePlateSheetIndex}
        onSelectPlateSheetIndex={handleSelectPlateSheetIndex}
        onResetAllLayersAndFilters={handleResetAllLayersAndFilters}
        pinFilter={pinFilter}
        onSelectThemeFilter={selectThemeFilter}
        setLiveStatus={setLiveStatus}
        setHistoricOpacity={setHistoricOpacity}
        researchToolsOpen={researchToolsOpen}
        setResearchToolsOpen={setResearchToolsOpen}
        tileMode={tileMode}
        setTileMode={setTileMode}
        measureMode={measureMode}
        setMeasureMode={setMeasureMode}
        setMeasurePoints={setMeasurePoints}
        activeWmsIds={activeWmsIds}
        onToggleWms={handleToggleWms}
        showTerraceOutline={showTerraceOutline}
        setShowTerraceOutline={setShowTerraceOutline}
        openPlateByFilename={openPlateByFilename}
        moreToolsOpen={moreToolsOpen}
        onToggleMoreTools={handleToggleMoreTools}
        lookAroundOpen={lookAroundOpen}
        onToggleLookAround={handleToggleLookAround}
        isMobileViewport={isMobileViewport}
      />

      {lookAroundOpen &&
        (() => {
          const LookAroundYouPanel = lookAroundYouLazy.getComponent();
          return (
            <TabErrorBoundary
              variant="compact"
              title="Could not load Look Around You"
              description="Try again to see the 3 closest true stories around Bucknall and Leek Road."
              resetKey={`look-around-map-${lookAroundRetryTick}`}
              onRetry={() => {
                lookAroundYouLazy.retry();
                setLookAroundRetryTick((prev) => prev + 1);
              }}
            >
              <Suspense
                key={lookAroundRetryTick}
                fallback={
                  <div className="rounded-2xl bg-surface-muted border border-border-hairline p-4 text-sm text-ink-secondary">
                    Loading local landmarks…
                  </div>
                }
              >
                <LookAroundYouPanel
                  onOpenStory={handleOpenStoryById}
                  onShowOnMap={(landmarkId) => {
                    const lm = LANDMARK_BY_ID.get(landmarkId);
                    if (lm) {
                      revealLandmarkOnMap(lm);
                    }
                    setLookAroundOpen(false);
                  }}
                  onClose={() => setLookAroundOpen(false)}
                  externalUserLocation={gps.userLocation}
                  includePrivate962={includePrivate962}
                />
              </Suspense>
            </TabErrorBoundary>
          );
        })()}

      <HistoricMapBanners
        storySpotlight={activeStorySpotlight}
        onRecenterStorySpotlight={handleRecenterStorySpotlight}
        onDismissStorySpotlight={handleDismissStorySpotlight}
        measureMode={measureMode}
        measurePoints={measurePoints}
        setMeasurePoints={setMeasurePoints}
        setMeasureMode={setMeasureMode}
        copiedMeasure={isMapCopySuccess('measure')}
        copyMeasureFailed={isMapCopyFailed('measure')}
        onCopyMeasure={handleCopyMeasure}
        plottedPackLandmarkSet={filters.plottedPackLandmarkSet}
        plottedPackTitle={plottedPackTitle}
        filteredLandmarksCount={filters.filteredLandmarks.length}
        onClearPlottedPack={onClearPlottedPack}
        offViewportPlate={layers.offViewportPlate}
        onFitPlateExtent={layers.handleFitPlateExtent}
        onReturnTo962={handleRecenter}
        coordinatePin={coordinatePin}
        setCoordinatePin={setCoordinatePin}
        copiedPinLink={isMapCopySuccess('pin')}
        copyPinLinkFailed={isMapCopyFailed('pin')}
        onCopyCoordinatePinLink={handleCopyCoordinatePinLink}
        onSelectLandmark={handleSelectLandmark}
        openPlateByFilename={openPlateByFilename}
        arrivalBannerStop={gps.arrivalBannerStop}
        nextArrivalStop={(() => {
          const arrival = gps.arrivalBannerStop;
          if (!arrival) return null;
          const origin = gps.userLocation ?? { lat: arrival.stop.lat, lon: arrival.stop.lon };
          if (tourActive && activeTourStops.length > 0) {
            const currentIdx =
              activeTourStops[tourStepIndex]?.landmarkId === arrival.stop.id
                ? tourStepIndex
                : activeTourStops.findIndex((s) => s.landmarkId === arrival.stop.id);
            if (currentIdx === -1) return null;
            if (currentIdx + 1 >= activeTourStops.length) {
              return {
                isFinalStop: true,
                trailTitle: activeTour.title,
              } satisfies NextArrivalStopInfo;
            }
            const nextStop = activeTourStops[currentIdx + 1];
            const nextLm = LANDMARK_BY_ID.get(nextStop.landmarkId);
            if (!nextLm) return null;
            const bearingDeg = computeBearingDegrees(
              origin.lat,
              origin.lon,
              nextLm.lat,
              nextLm.lon
            );
            return {
              isFinalStop: false,
              landmark: nextLm,
              label: nextLm.shortTitle,
              walk: getWalkingDistanceFromOrigin(origin, nextLm.lat, nextLm.lon),
              bearingDeg,
              cardinal: formatCardinalDirection(bearingDeg),
            } satisfies NextArrivalStopInfo;
          }
          if (selectedTrailId && filters.activeTrailStories.length > 0) {
            const currentIdx =
              filters.activeTrailStories[trailStopIndex]?.landmarkId === arrival.stop.id
                ? trailStopIndex
                : filters.activeTrailStories.findIndex((s) => s.landmarkId === arrival.stop.id);
            if (currentIdx === -1) return null;
            if (currentIdx + 1 >= filters.activeTrailStories.length) {
              return {
                isFinalStop: true,
                trailTitle: filters.activeAdventure?.title ?? 'walking trail',
              } satisfies NextArrivalStopInfo;
            }
            const nextStory = filters.activeTrailStories[currentIdx + 1];
            const nextLm = LANDMARK_BY_ID.get(nextStory.landmarkId);
            if (!nextLm) return null;
            const bearingDeg = computeBearingDegrees(
              origin.lat,
              origin.lon,
              nextLm.lat,
              nextLm.lon
            );
            return {
              isFinalStop: false,
              landmark: nextLm,
              label: nextLm.shortTitle,
              walk: getWalkingDistanceFromOrigin(origin, nextLm.lat, nextLm.lon),
              bearingDeg,
              cardinal: formatCardinalDirection(bearingDeg),
            } satisfies NextArrivalStopInfo;
          }
          return null;
        })()}
        onAdvanceToNextStop={() => {
          const arrival = gps.arrivalBannerStop;
          if (!arrival) return;
          if (tourActive && activeTourStops.length > 0) {
            const currentIdx =
              activeTourStops[tourStepIndex]?.landmarkId === arrival.stop.id
                ? tourStepIndex
                : activeTourStops.findIndex((s) => s.landmarkId === arrival.stop.id);
            if (currentIdx >= 0 && currentIdx + 1 < activeTourStops.length) {
              applyTourStop(currentIdx + 1);
              gps.dismissArrivalBanner(arrival.stop.id);
            }
            return;
          }
          if (selectedTrailId && filters.activeTrailStories.length > 0) {
            const currentIdx =
              filters.activeTrailStories[trailStopIndex]?.landmarkId === arrival.stop.id
                ? trailStopIndex
                : filters.activeTrailStories.findIndex((s) => s.landmarkId === arrival.stop.id);
            if (currentIdx >= 0 && currentIdx + 1 < filters.activeTrailStories.length) {
              const nextIdx = currentIdx + 1;
              const nextLm = LANDMARK_BY_ID.get(filters.activeTrailStories[nextIdx].landmarkId);
              if (nextLm) {
                handleSelectLandmark(nextLm, { scrollAndFocus: false, trailStopIndex: nextIdx });
              }
              gps.dismissArrivalBanner(arrival.stop.id);
            }
          }
        }}
        tourActive={tourActive}
        activeTourId={activeTourId}
        tourStepIndex={tourStepIndex}
        audioTour={audioTour}
        isSpotted={isSpotted}
        toggleSpotted={toggleSpotted}
        onDismissArrivalBanner={gps.dismissArrivalBanner}
        locationStatus={gps.locationStatus}
        setLocationStatus={gps.setLocationStatus}
        locateMeBtnRef={locateMeBtnRef}
        userLocation={gps.userLocation}
        compassPermissionState={gps.compassPermissionState}
        onRequestCompassPermission={gps.requestCompassPermission}
        nearestStop={nearestStop}
        gpsFollowPaused={gps.gpsFollowPaused}
        handsFreeAudio={gps.handsFreeAudio}
        setHandsFreeAudio={gps.setHandsFreeAudio}
        geofenceRadius={gps.geofenceRadius}
        setGeofenceRadius={gps.setGeofenceRadius}
        setLiveStatus={setLiveStatus}
        onRecenterOnUser={gps.handleRecenterOnUser}
        includePrivate962={includePrivate962}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <HistoricMapCanvas
          mapWrapperRef={mapWrapperRef}
          mapContainerRef={mapContainerRef}
          rightMapContainerRef={rightMapContainerRef}
          inspectorRef={inspectorRef}
          inspectorHeadingRef={inspectorHeadingRef}
          locateMeBtnRef={locateMeBtnRef}
          osgbReadoutRef={osgbReadoutRef}
          comparisonMode={comparisonMode}
          isHistoricSepiaActive={comparisonMode !== 'fade' || historicOpacity > 0}
          isSideBySide={isSideBySide}
          isStackedSideBySide={spyglass.isStackedSideBySide}
          activeHistoricBadgeLabel={layers.activeHistoricBadgeLabel}
          activeBaseBadgeLabel={layers.activeBaseBadgeLabel}
          splitPercent={splitPercent}
          applyHistoricSplitClip={layers.applyHistoricSplitClip}
          setSplitPercent={setSplitPercent}
          spyglassLens={spyglassLens}
          onPreviewSpyglass={handlePreviewSpyglass}
          setSpyglassLens={setSpyglassLens}
          spyglassBottomSafeInset={spyglass.spyglassBottomSafeInset}
          isLocating={gps.isLocating}
          isTrackingGps={gps.isTrackingGps}
          onLocateMe={gps.handleLocateMe}
          tourActive={tourActive}
          activeTourStop={activeTourStop}
          activeTourStopsLength={activeTourStops.length}
          tourStepIndex={tourStepIndex}
          mobileTourNarrativeOpen={mobileTourNarrativeOpen}
          setMobileTourNarrativeOpen={setMobileTourNarrativeOpen}
          applyTourStop={applyTourStop}
          onJumpToCoordinate={handleJumpToCoordinate}
          tileErrorLabels={tileErrorLabels}
          tileMode={tileMode}
          setTileMode={setTileMode}
          onClearTileErrors={handleClearTileErrors}
          visibleLandmarkCount={filters.visibleMapLandmarks.length}
          offlineBoundsNotice={offlineBoundsNotice}
          onSelectOfflineFallbackLayer={(layerId) => {
            setHistoricLayerId(layerId);
            setLiveStatus(`Switched offline map layer to ${layerId}.`);
          }}
          includePrivate962={includePrivate962}
        />

        {!isMobileViewport && (
          <HistoricMapRightRail
            inspectorCardRef={inspectorRef}
            inspectorHeadingRef={inspectorHeadingRef}
            inspectorTabRefs={inspectorTabRefs}
            tourActive={tourActive}
            railMode={railMode}
            setRailMode={setRailMode}
            activeTour={activeTour}
            activeTourStops={activeTourStops}
            activeTourStop={activeTourStop}
            tourStepIndex={tourStepIndex}
            applyTourStop={applyTourStop}
            activeTourStopStory={activeTourStopStory}
            activeTourGalleryItems={activeTourGalleryItems}
            isOnline={isOnline}
            savingTrailId={savingTrailId}
            isTrailSaved={isTrailSaved}
            hasTrailUpdate={hasTrailUpdate}
            saveTrail={saveTrail}
            isSpotted={isSpotted}
            toggleSpotted={toggleSpotted}
            userLocation={gps.userLocation}
            onSelectImage={onSelectImage}
            onOpenStory={onOpenStory ? handleOpenStoryById : undefined}
            onPrintTrail={onPrintTrail}
            isPreparingPrint={isPreparingPrint}
            focusedItemId={focusedItemId}
            focusedStoryId={focusedStoryId}
            onReturnToSearch={onReturnToSearch}
            onClearFocus={onClearFocus}
            selectedLandmark={filters.selectedLandmark}
            selectedLandmarkWalk={selectedLandmarkWalk}
            selectedLandmarkStory={filters.selectedLandmarkStory}
            selectedLandmarkStories={filters.selectedLandmarkStories}
            selectedGalleryItem={filters.selectedGalleryItem}
            activeAdventure={filters.activeAdventure}
            activeTrailStories={filters.activeTrailStories}
            activeTrailStopIndex={filters.activeTrailStopIndex}
            prevTrailStop={filters.prevTrailStop}
            nextTrailStop={filters.nextTrailStop}
            handlePreviousTrailStop={handlePreviousTrailStop}
            handleAdvanceTrailStop={handleAdvanceTrailStop}
            copiedInspectorLink={isMapCopySuccess('inspector')}
            copyInspectorLinkFailed={isMapCopyFailed('inspector')}
            handleCopyMapLink={handleCopyMapLink}
            inspectorTabs={filters.inspectorTabs}
            inspectorTab={inspectorTab}
            setInspectorTab={setInspectorTab}
            handleInspectorTabKeyDown={filters.handleInspectorTabKeyDown}
            onJumpToCompare={onJumpToCompare}
            onJumpToGallery={onJumpToGallery}
            onJumpToTimelineEvent={onJumpToTimelineEvent}
            onFocusBorehole={handleFocusBorehole}
            onFocusStatutoryHeritage={handleFocusStatutoryHeritage}
            externalLinksOpen={externalLinksOpen}
            setExternalLinksOpen={setExternalLinksOpen}
            currentZoom={mapZoom}
            historicLayerId={historicLayerId}
            baseLayerId={baseLayerId}
            secondaryImageFiles={filters.secondaryImageFiles}
            secondaryPlatesError={filters.secondaryPlatesError}
            setSecondaryPlatesRetryNonce={filters.setSecondaryPlatesRetryNonce}
            secondaryPlatesLoading={filters.secondaryPlatesLoading}
            galleryDataMod={filters.galleryDataMod}
            secondaryGalleryItems={filters.secondaryGalleryItems}
            includePrivate962={includePrivate962}
          />
        )}
      </div>

      {isMobileViewport && mobilePinCardOpen && !moreToolsOpen && !tourActive && (
        <MobileMapPinCard
          landmark={filters.selectedLandmark}
          walk={selectedLandmarkWalk}
          hasUserLocation={Boolean(gps.userLocation)}
          userLocation={gps.userLocation}
          story={filters.selectedLandmarkStory}
          stories={filters.selectedLandmarkStories}
          activeTrailStories={filters.activeTrailStories}
          galleryItem={filters.selectedGalleryItem}
          secondaryGalleryItems={filters.secondaryGalleryItems}
          onClose={handleCloseMobilePinCard}
          onOpenStory={onOpenStory ? handleOpenStoryById : undefined}
          onJumpToCompare={onJumpToCompare}
          onSelectImage={onSelectImage}
        />
      )}

      {isMobileViewport && tourActive && !moreToolsOpen && (
        <Suspense fallback={null}>
          <LazyMobileMapTourCard
            activeTourId={activeTour.id}
            activeTourTitle={activeTour.title}
            activeTourStop={activeTourStop}
            tourStepIndex={tourStepIndex}
            activeTourStopsLength={activeTourStops.length}
            onApplyTourStop={applyTourStop}
            onExitTour={handleToggleTour}
          />
        </Suspense>
      )}

      {isMobileViewport ? (
        <MobileMapToolsDrawer
          open={moreToolsOpen}
          onClose={handleCloseMoreTools}
          activeLayerFilterCount={activeLayerFilterCount}
          onResetAllLayersAndFilters={handleResetAllLayersAndFilters}
          pinFilter={pinFilter}
          setPinFilter={setPinFilter}
          selectedTrailId={selectedTrailId}
          onSelectTrailFilter={handleSelectTrailFilter}
          onSelectTrail={onSelectTrail}
          tourActive={tourActive}
          activeTour={activeTour}
          onToggleTour={handleToggleTour}
          onRecenter={handleRecenter}
          comparisonMode={comparisonMode}
          onSelectComparisonMode={spyglass.handleSelectComparisonMode}
          historicOpacity={historicOpacity}
          activeBaseBadgeLabel={layers.activeBaseBadgeLabel}
          activeHistoricOverlayLabel={layers.activeHistoricOverlay.label}
          activeHistoricOverlayShortLabel={layers.activeHistoricOverlay.shortLabel}
          activeHistoricOverlayEra={layers.activeHistoricOverlay.era}
          onPreviewOpacity={handlePreviewOpacity}
          onCommitOpacity={handleCommitOpacity}
          spyglassPresets={spyglass.spyglassPresets}
          spyglassLens={spyglassLens}
          onSelectSpyglassPreset={spyglass.handleSelectSpyglassPreset}
          historicLayerId={historicLayerId}
          setHistoricLayerId={setHistoricLayerId}
          baseLayerId={baseLayerId}
          setBaseLayerId={setBaseLayerId}
          onSwapComparisonLayers={layers.handleSwapComparisonLayers}
          activeExclusivePlate={layers.activeExclusivePlate}
          activePlateSheetIndex={layers.activePlateSheetIndex}
          onSelectPlateSheetIndex={handleSelectPlateSheetIndex}
          showAerialViews={showAerialViews}
          setShowAerialViews={setShowAerialViews}
          researchToolsOpen={researchToolsOpen}
          setResearchToolsOpen={setResearchToolsOpen}
          tileMode={tileMode}
          setTileMode={setTileMode}
          showBoreholes={showBoreholes}
          setShowBoreholes={setShowBoreholes}
          showStatutoryHeritage={showStatutoryHeritage}
          setShowStatutoryHeritage={setShowStatutoryHeritage}
          measureMode={measureMode}
          setMeasureMode={setMeasureMode}
          setMeasurePoints={setMeasurePoints}
          activeWmsIds={activeWmsIds}
          onToggleWms={handleToggleWms}
          showTerraceOutline={showTerraceOutline}
          setShowTerraceOutline={setShowTerraceOutline}
          openPlateByFilename={openPlateByFilename}
          setLiveStatus={setLiveStatus}
          copiedMapLink={isMapCopySuccess('map')}
          copyMapLinkFailed={isMapCopyFailed('map')}
          onCopyMapLink={handleCopyMapLinkToolbar}
          onPrintMap={handlePrintMapToolbar}
          isPreparingPrint={isPreparingPrint}
          filteredLandmarks={filters.filteredLandmarks}
          filteredBoreholes={filters.filteredBoreholes}
          filteredStatutoryHeritage={filters.filteredStatutoryHeritage}
          liveCenter={stableLiveCenter}
          liveZoom={liveZoom}
          directoryContent={
            <HistoricMapDirectories
              keyword={keyword}
              q={filters.q}
              onKeywordChange={handleKeywordChange}
              parsedCoordinateQuery={filters.parsedCoordinateQuery}
              onJumpToCoordinate={handleJumpToCoordinate}
              totalMatchingLayersAndPlates={filters.totalMatchingLayersAndPlates}
              matchingHistoricOverlays={filters.matchingHistoricOverlays}
              matchingWmsOverlays={filters.matchingWmsOverlays}
              matchingArcGisOverlays={filters.matchingArcGisOverlays}
              matchingAerialViews={filters.matchingAerialViews}
              matchingLocalPlates={filters.matchingLocalPlates}
              historicLayerId={historicLayerId}
              activeWmsIds={activeWmsIds}
              comparisonMode={comparisonMode}
              onActivateHistoricOverlay={handleActivateHistoricOverlay}
              onActivateWmsOverlay={handleToggleWms}
              onActivateAerialView={handleActivateAerialView}
              onActivateLocalPlate={handleActivateLocalPlate}
              filteredLandmarks={filters.filteredLandmarks}
              selectedLandmarkId={filters.selectedLandmark.id}
              userLocation={gps.userLocation}
              selectedTrailId={selectedTrailId}
              onSelectLandmark={handleSelectLandmark}
              onResetFilters={handleResetDirectoryFilters}
              onSelectImage={onSelectImage}
              filteredBoreholes={filters.filteredBoreholes}
              filteredStatutoryHeritage={filters.filteredStatutoryHeritage}
              focusedItemId={focusedItemId}
              referenceSectionRef={referenceSectionRef}
              referencePanelOpen={referencePanelOpen}
              onToggleReferencePanel={handleToggleReferencePanel}
              isReferenceRecordFocused={isReferenceRecordFocused}
              isPrinting={isPrinting}
              onFocusStatutoryHeritage={handleFocusStatutoryHeritage}
              onFocusBorehole={handleFocusBorehole}
            />
          }
        />
      ) : (
        (moreToolsOpen || Boolean(keyword) || isReferenceRecordFocused) && (
          <HistoricMapDirectories
            keyword={keyword}
            q={filters.q}
            onKeywordChange={handleKeywordChange}
            parsedCoordinateQuery={filters.parsedCoordinateQuery}
            onJumpToCoordinate={handleJumpToCoordinate}
            totalMatchingLayersAndPlates={filters.totalMatchingLayersAndPlates}
            matchingHistoricOverlays={filters.matchingHistoricOverlays}
            matchingWmsOverlays={filters.matchingWmsOverlays}
            matchingArcGisOverlays={filters.matchingArcGisOverlays}
            matchingAerialViews={filters.matchingAerialViews}
            matchingLocalPlates={filters.matchingLocalPlates}
            historicLayerId={historicLayerId}
            activeWmsIds={activeWmsIds}
            comparisonMode={comparisonMode}
            onActivateHistoricOverlay={handleActivateHistoricOverlay}
            onActivateWmsOverlay={handleToggleWms}
            onActivateAerialView={handleActivateAerialView}
            onActivateLocalPlate={handleActivateLocalPlate}
            filteredLandmarks={filters.filteredLandmarks}
            selectedLandmarkId={filters.selectedLandmark.id}
            userLocation={gps.userLocation}
            selectedTrailId={selectedTrailId}
            onSelectLandmark={handleSelectLandmark}
            onResetFilters={handleResetDirectoryFilters}
            onSelectImage={onSelectImage}
            filteredBoreholes={filters.filteredBoreholes}
            filteredStatutoryHeritage={filters.filteredStatutoryHeritage}
            focusedItemId={focusedItemId}
            referenceSectionRef={referenceSectionRef}
            referencePanelOpen={referencePanelOpen}
            onToggleReferencePanel={handleToggleReferencePanel}
            isReferenceRecordFocused={isReferenceRecordFocused}
            isPrinting={isPrinting}
            onFocusStatutoryHeritage={handleFocusStatutoryHeritage}
            onFocusBorehole={handleFocusBorehole}
          />
        )
      )}
    </div>
  );
}

export default memo(HistoricMapTab);
