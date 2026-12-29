import type L from 'leaflet';
import { type RefObject, useCallback, useEffect, useRef } from 'react';
import type { WalkingAdventureId } from '../../data/localStories';
import { CORRIDOR_CENTER, GUIDED_TOURS, type MapComparisonLayerId } from '../../data/mapData';
import type { CanonicalWmsId } from '../../data/mapRegistry';
import {
  DEFAULT_HISTORIC_OPACITY,
  DEFAULT_SPLIT_PERCENT,
  type MapUrlParams,
} from '../../utils/hashState';
import type { ParsedCoordinateQuery } from '../../utils/osgb';
import type { ComparisonMode, SpyglassLensCoords } from '../../utils/splitClip';
import { buildCoordinatePinFromLatLon, type PinFilter } from './mapLeafletIcons';

interface UseHistoricMapUrlSyncOptions {
  isActive: boolean;
  initialMapParams?: MapUrlParams;
  onMapStateChange?: (params: MapUrlParams, replaceHistory: boolean) => void;
  mapInstanceRef: RefObject<L.Map | null>;
  applyTourStopRef: RefObject<
    (index: number, tourOverrideId?: string, syncAudio?: boolean) => void
  >;
  baseLayerId: MapComparisonLayerId;
  setBaseLayerId: (id: MapComparisonLayerId) => void;
  historicLayerId: MapComparisonLayerId;
  setHistoricLayerId: (id: MapComparisonLayerId) => void;
  historicOpacity: number;
  setHistoricOpacity: (opacity: number) => void;
  comparisonMode: ComparisonMode;
  setComparisonMode: (mode: ComparisonMode) => void;
  splitPercent: number;
  setSplitPercent: (pct: number) => void;
  showAerialViews: boolean;
  setShowAerialViews: (v: boolean) => void;
  showBoreholes: boolean;
  setShowBoreholes: (v: boolean) => void;
  showStatutoryHeritage: boolean;
  setShowStatutoryHeritage: (v: boolean) => void;
  tileMode: 'live' | 'local';
  setTileMode: (mode: 'live' | 'local') => void;
  activeWmsIds: CanonicalWmsId[];
  setActiveWmsIds: (ids: CanonicalWmsId[]) => void;
  showTerraceOutline: boolean;
  setShowTerraceOutline: (v: boolean) => void;
  pinFilter: PinFilter;
  setPinFilter: (filter: PinFilter) => void;
  selectedTrailId: WalkingAdventureId | null;
  setSelectedTrailId: (id: WalkingAdventureId | null) => void;
  tourActive: boolean;
  setTourActive: (active: boolean) => void;
  activeTourId: string;
  tourStepIndex: number;
  setRailMode: (mode: 'tour' | 'landmark') => void;
  mapViewport: { lat: number; lon: number; zoom: number };
  setMapViewport: (vp: { lat: number; lon: number; zoom: number }) => void;
  coordinatePin: ParsedCoordinateQuery | null;
  setCoordinatePin: (pin: ParsedCoordinateQuery | null) => void;
  spyglassLens: SpyglassLensCoords;
  setSpyglassLens: (
    updater: SpyglassLensCoords | ((prev: SpyglassLensCoords) => SpyglassLensCoords)
  ) => void;
  measureMode: 'off' | 'distance' | 'area';
  setMeasureMode: (mode: 'off' | 'distance' | 'area') => void;
  measurePoints: [number, number][];
  setMeasurePoints: (points: [number, number][]) => void;
  defaultShowTerraceOutline?: boolean;
  includePrivate962?: boolean;
}

function serializeMapParamsKey(params?: MapUrlParams, defaultOutline = false): string {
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
  const outline = params?.outline ?? defaultOutline;
  const pinFilterVal = params?.pinFilter ?? 'All';
  const trail = params?.trail ?? '';
  const tour = params?.tour ?? '';
  const tourStep = tour ? (params?.tourStep ?? 1) : '';
  const lat = params?.lat != null ? params.lat.toFixed(5) : CORRIDOR_CENTER.lat.toFixed(5);
  const lon = params?.lon != null ? params.lon.toFixed(5) : CORRIDOR_CENTER.lon.toFixed(5);
  const zoom = params?.zoom ?? CORRIDOR_CENTER.zoom;
  const pin = params?.pin ? `${params.pin.lat.toFixed(5)},${params.pin.lon.toFixed(5)}` : '';
  const spyglass = mode === 'spyglass' ? (params?.spyglass ?? 120) : '';
  const measure =
    params?.measure && params.measure.points.length > 0
      ? `${params.measure.mode === 'area' ? 'a' : 'd'}:${params.measure.points
          .slice(0, 24)
          .map(([mLat, mLon]) => `${mLat.toFixed(5)},${mLon.toFixed(5)}`)
          .join(';')}`
      : '';
  return `${base}|${historic}|${opacity}|${mode}|${split}|${aerial}|${boreholes}|${heritage}|${tiles}|${wms}|${outline}|${pinFilterVal}|${trail}|${tour}|${tourStep}|${lat}|${lon}|${zoom}|${pin}|${spyglass}|${measure}`;
}

function serializeDiscreteMapParamsKey(params?: MapUrlParams): string {
  const trail = params?.trail ?? '';
  const tour = params?.tour ?? '';
  const tourStep = tour ? (params?.tourStep ?? 1) : '';
  return `${trail}|${tour}|${tourStep}`;
}

export function useHistoricMapUrlSync(opts: UseHistoricMapUrlSyncOptions) {
  const {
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
    defaultShowTerraceOutline = false,
    includePrivate962 = false,
  } = opts;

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
      outline: includePrivate962 ? showTerraceOutline : false,
      pinFilter,
      trail: selectedTrailId,
      tour: includePrivate962 && tourActive ? activeTourId : null,
      tourStep: includePrivate962 && tourActive ? tourStepIndex + 1 : null,
      lat: mapViewport.lat,
      lon: mapViewport.lon,
      zoom: mapViewport.zoom,
      pin: coordinatePin
        ? { lat: Number(coordinatePin.lat.toFixed(5)), lon: Number(coordinatePin.lon.toFixed(5)) }
        : null,
      spyglass: comparisonMode === 'spyglass' ? Math.round(spyglassLens.radius) : undefined,
      measure:
        measureMode !== 'off' && measurePoints.length > 0
          ? {
              mode: measureMode,
              points: measurePoints
                .slice(0, 24)
                .map(([mLat, mLon]) => [Number(mLat.toFixed(5)), Number(mLon.toFixed(5))]),
            }
          : null,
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
      measureMode,
      measurePoints,
      includePrivate962,
    ]
  );

  const mapParamsSyncMountedRef = useRef(false);
  const lastEmittedMapKeyRef = useRef<string>(
    serializeMapParamsKey(initialMapParams, defaultShowTerraceOutline)
  );
  const lastEmittedDiscreteMapKeyRef = useRef<string>(
    serializeDiscreteMapParamsKey(initialMapParams)
  );
  const suppressOutboundSyncRef = useRef(false);
  const inboundSyncMountedRef = useRef(false);
  const lastInboundMapKeyRef = useRef<string>(
    serializeMapParamsKey(initialMapParams, defaultShowTerraceOutline)
  );
  const hadExplicitCoordsRef = useRef<boolean>(
    initialMapParams?.lat != null && initialMapParams?.lon != null
  );

  useEffect(() => {
    if (!inboundSyncMountedRef.current) {
      inboundSyncMountedRef.current = true;
      return;
    }
    const incomingKey = serializeMapParamsKey(initialMapParams, defaultShowTerraceOutline);
    if (incomingKey === lastInboundMapKeyRef.current) return;
    lastInboundMapKeyRef.current = incomingKey;
    if (incomingKey === lastEmittedMapKeyRef.current) return;
    suppressOutboundSyncRef.current = true;
    lastEmittedMapKeyRef.current = incomingKey;
    lastEmittedDiscreteMapKeyRef.current = serializeDiscreteMapParamsKey(initialMapParams);

    const incomingTourId = includePrivate962 ? initialMapParams?.tour : undefined;
    const matchedTour = incomingTourId
      ? GUIDED_TOURS.find((t) => t.id === incomingTourId)
      : undefined;

    if (matchedTour && includePrivate962) {
      const requestedStep = initialMapParams?.tourStep ?? 1;
      const clampedIndex = Math.max(0, Math.min(matchedTour.stops.length - 1, requestedStep - 1));
      setTourActive(true);
      setRailMode('tour');
      applyTourStopRef.current(clampedIndex, matchedTour.id, false);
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
      if (initialMapParams?.tileMode !== undefined) setTileMode(initialMapParams.tileMode);
      if (initialMapParams?.wms !== undefined) setActiveWmsIds([...initialMapParams.wms]);
      if (initialMapParams?.outline !== undefined) {
        setShowTerraceOutline(includePrivate962 ? initialMapParams.outline : false);
      }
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
      setShowTerraceOutline(
        includePrivate962 ? (initialMapParams?.outline ?? defaultShowTerraceOutline) : false
      );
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

    if (initialMapParams?.measure && initialMapParams.measure.points.length > 0) {
      setMeasureMode(initialMapParams.measure.mode);
      setMeasurePoints(initialMapParams.measure.points.map(([mLat, mLon]) => [mLat, mLon]));
    } else if (initialMapParams?.measure === null || initialMapParams?.measure === undefined) {
      setMeasureMode('off');
      setMeasurePoints([]);
    }

    if (initialMapParams?.lat != null && initialMapParams?.lon != null) {
      hadExplicitCoordsRef.current = true;
      const nextLat = Number(initialMapParams.lat.toFixed(5));
      const nextLon = Number(initialMapParams.lon.toFixed(5));
      const nextZoom = initialMapParams.zoom ?? CORRIDOR_CENTER.zoom;
      setMapViewport({ lat: nextLat, lon: nextLon, zoom: nextZoom });
      mapInstanceRef.current?.setView?.([nextLat, nextLon], nextZoom, { animate: false });
    } else if (hadExplicitCoordsRef.current) {
      hadExplicitCoordsRef.current = false;
      if (!matchedTour) {
        setMapViewport({
          lat: CORRIDOR_CENTER.lat,
          lon: CORRIDOR_CENTER.lon,
          zoom: CORRIDOR_CENTER.zoom,
        });
        mapInstanceRef.current?.setView?.(
          [CORRIDOR_CENTER.lat, CORRIDOR_CENTER.lon],
          CORRIDOR_CENTER.zoom,
          { animate: false }
        );
      }
    }
  }, [
    initialMapParams,
    applyTourStopRef,
    mapInstanceRef,
    setActiveWmsIds,
    setBaseLayerId,
    setComparisonMode,
    setCoordinatePin,
    setHistoricLayerId,
    setHistoricOpacity,
    setMapViewport,
    setMeasureMode,
    setMeasurePoints,
    setPinFilter,
    setRailMode,
    setSelectedTrailId,
    setShowAerialViews,
    setShowBoreholes,
    setShowStatutoryHeritage,
    setShowTerraceOutline,
    setSplitPercent,
    setSpyglassLens,
    setTileMode,
    setTourActive,
    defaultShowTerraceOutline,
    includePrivate962,
  ]);

  useEffect(() => {
    if (!onMapStateChange || !isActive) return;
    const currentParams = buildCurrentMapUrlParams();
    const currentKey = serializeMapParamsKey(currentParams, defaultShowTerraceOutline);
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
    if (currentKey === lastEmittedMapKeyRef.current) return;
    const isDiscreteChange = currentDiscreteKey !== lastEmittedDiscreteMapKeyRef.current;
    lastEmittedMapKeyRef.current = currentKey;
    lastEmittedDiscreteMapKeyRef.current = currentDiscreteKey;
    onMapStateChange(currentParams, !isDiscreteChange);
  }, [buildCurrentMapUrlParams, onMapStateChange, isActive, defaultShowTerraceOutline]);

  return { buildCurrentMapUrlParams };
}
