import L from 'leaflet';
import { type RefObject, useEffect, useRef } from 'react';
import { ARCHIVAL_PALETTE } from '../../constants/archivalPalette';
import {
  getAdventureSummaryById,
  getStorySummariesForAdventure,
  type LocalStorySummary,
  type WalkingAdventure,
  type WalkingAdventureId,
} from '../../data/localStoriesIndex';
import {
  type BgsBoreholeRecord,
  CORRIDOR_CENTER,
  CORRIDOR_HIGHLIGHTS,
  type GuidedTour,
  type GuidedTourStop,
  HISTORIC_AERIAL_VIEWS,
  type MapComparisonLayerId,
  type MapLandmark,
  type StatutoryHeritageRecord,
} from '../../data/mapData';
import type { CanonicalWmsId } from '../../data/mapRegistry';
import {
  ensureComparisonPanes,
  type MountedGeoJsonOverlayEntry,
  syncGeoJsonOverlays,
  syncWmsOverlays,
} from '../../utils/leafletLayerHelper';
import {
  clusterProjectedPins,
  computeSpiderfyPositions,
  findCoincidentPinGroups,
  getClusterRadiusForZoom,
  type ProjectedPin,
} from '../../utils/mapClustering';
import type { ParsedCoordinateQuery } from '../../utils/osgb';
import type { HistoricOverlayInstance } from '../../utils/splitClip';
import type { LiveOsgbReadoutHandle } from './HistoricMapWidgets';
import {
  createAerialCameraIcon,
  createBoreholeIcon,
  createClusterIcon,
  createNumberedStopIcon,
  createPinIcon,
  createStatutoryHeritageIcon,
  createUserLocationIcon,
  LANDMARK_BY_ID,
  type MeasureMode,
  setMapView,
} from './mapLeafletIcons';

interface UseSideBySideRightMapOptions {
  isActive: boolean;
  isSideBySide: boolean;
  isPrinting: boolean;
  rightMapReady: boolean;
  setRightMapReady: (ready: boolean) => void;
  mapInstanceRef: RefObject<L.Map | null>;
  rightMapContainerRef: RefObject<HTMLDivElement | null>;
  rightMapInstanceRef: RefObject<L.Map | null>;
  rightBaseTileRef: RefObject<HistoricOverlayInstance | null>;
  rightWmsLayersRef: RefObject<Map<string, L.TileLayer.WMS>>;
  rightOverlaysGroupRef: RefObject<L.LayerGroup | null>;
  isSyncingMapsRef: RefObject<boolean>;
  osgbReadoutRef: RefObject<LiveOsgbReadoutHandle | null>;
  onMapClick: (e: L.LeafletMouseEvent) => void;
  baseLayerId: MapComparisonLayerId;
  baseAvifGate: string;
  activePlateSheetIndex: number;
  mountComparisonLayer: (
    slot: 'base' | 'historic',
    layerId: MapComparisonLayerId,
    map: L.Map,
    layerRef: { current: HistoricOverlayInstance | null },
    visible?: boolean,
    errorKey?: string
  ) => void;
  unmountComparisonLayer: (
    layerRef: { current: HistoricOverlayInstance | null },
    errorKey: string,
    options?: { slot?: 'base' | 'historic'; map?: L.Map | null }
  ) => void;
  filteredLandmarks: readonly MapLandmark[];
  selectedLandmarkId: string;
  onSelectLandmark: (landmark: MapLandmark, opts?: { scrollAndFocus?: boolean }) => void;
  mapZoom: number;
  expandedClusterId: string | null;
  setExpandedClusterId: (id: string | null) => void;
  showBoreholes: boolean;
  filteredBoreholes: readonly BgsBoreholeRecord[];
  showStatutoryHeritage: boolean;
  filteredStatutoryHeritage: readonly StatutoryHeritageRecord[];
  showAerialViews: boolean;
  openPlateByFilename: (filename: string) => void;
  setLiveStatus: (status: string) => void;
  showTerraceOutline: boolean;
  includePrivate962?: boolean;
  measureMode: MeasureMode;
  measurePoints: readonly [number, number][];
  coordinatePin: ParsedCoordinateQuery | null;
  tourActive: boolean;
  activeTour: GuidedTour;
  activeTourStops: readonly GuidedTourStop[];
  tourStepIndex: number;
  onSelectTourStop?: (stopIndex: number) => void;
  selectedTrailId: WalkingAdventureId | null;
  activeAdventure?: WalkingAdventure;
  trailStoryByLandmarkId?: ReadonlyMap<string, { story: LocalStorySummary; stopNumber: number }>;
  spottedIds?: ReadonlySet<string>;
  userLocation?: { lat: number; lon: number; accuracy?: number; heading?: number | null } | null;
  isOnline: boolean;
  tileMode: 'live' | 'local';
  activeWmsIds: readonly CanonicalWmsId[];
}

export function useSideBySideRightMap({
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
  onMapClick,
  baseLayerId,
  baseAvifGate,
  activePlateSheetIndex,
  mountComparisonLayer,
  unmountComparisonLayer,
  filteredLandmarks,
  selectedLandmarkId,
  onSelectLandmark,
  mapZoom,
  expandedClusterId,
  setExpandedClusterId,
  showBoreholes,
  filteredBoreholes,
  showStatutoryHeritage,
  filteredStatutoryHeritage,
  showAerialViews,
  openPlateByFilename,
  setLiveStatus,
  showTerraceOutline,
  includePrivate962 = false,
  measureMode,
  measurePoints,
  coordinatePin,
  tourActive,
  activeTour,
  activeTourStops,
  tourStepIndex,
  onSelectTourStop,
  selectedTrailId,
  activeAdventure,
  trailStoryByLandmarkId,
  spottedIds,
  userLocation,
  isOnline,
  tileMode,
  activeWmsIds,
}: UseSideBySideRightMapOptions): void {
  const rightMarkersGroupRef = useRef<L.LayerGroup | null>(null);
  const rightSpiderfyGroupRef = useRef<L.LayerGroup | null>(null);
  const rightBoreholesGroupRef = useRef<L.LayerGroup | null>(null);
  const rightHeritageGroupRef = useRef<L.LayerGroup | null>(null);
  const rightAerialGroupRef = useRef<L.LayerGroup | null>(null);
  const rightOutlineGroupRef = useRef<L.LayerGroup | null>(null);
  const rightMeasureGroupRef = useRef<L.LayerGroup | null>(null);
  const rightCoordPinGroupRef = useRef<L.LayerGroup | null>(null);
  const rightUserLocGroupRef = useRef<L.LayerGroup | null>(null);
  const rightRouteGroupRef = useRef<L.LayerGroup | null>(null);

  const rightSelectedIdRef = useRef<string>(selectedLandmarkId);
  rightSelectedIdRef.current = selectedLandmarkId;
  const measureModeRef = useRef<MeasureMode>(measureMode);
  measureModeRef.current = measureMode;
  const tourActiveRef = useRef<boolean>(tourActive);
  tourActiveRef.current = tourActive;
  const activeTourStopsRef = useRef<readonly GuidedTourStop[]>(activeTourStops);
  activeTourStopsRef.current = activeTourStops;
  const tourStepIndexRef = useRef<number>(tourStepIndex);
  tourStepIndexRef.current = tourStepIndex;
  const onSelectTourStopRef = useRef(onSelectTourStop);
  onSelectTourStopRef.current = onSelectTourStop;
  const rightPrevSelectedIdRef = useRef<string | null>(null);
  const rightPrevSpiderfyKeyRef = useRef<string>('');
  const rightMapZoomRef = useRef<number>(mapZoom);
  rightMapZoomRef.current = mapZoom;
  const rightSpottedIdsRef = useRef<ReadonlySet<string> | undefined>(spottedIds);
  rightSpottedIdsRef.current = spottedIds;
  const rightMarkerByIdRef = useRef<
    Map<
      string,
      {
        marker: L.Marker;
        landmark: MapLandmark;
        lat: number;
        lon: number;
        trailStopNumber?: number;
        trailAccentColor?: string;
        storyId?: string;
        spotted: boolean;
        isSelected: boolean;
      }
    >
  >(new Map());
  const rightClusterMarkerByIdRef = useRef<
    Map<
      string,
      {
        id: string;
        marker: L.Marker;
        lat: number;
        lon: number;
        count: number;
        hasSelected: boolean;
      }
    >
  >(new Map());
  const rightClusterByLandmarkIdRef = useRef<
    Map<string, { id: string; marker: L.Marker; count: number; hasSelected: boolean }>
  >(new Map());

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
      minZoom: 13,
      maxZoom: 20,
      scrollWheelZoom: true,
      zoomControl: false,
      attributionControl: true,
    });

    ensureComparisonPanes(rightMap);

    const overlaysGroup = L.layerGroup().addTo(rightMap);
    const markersGroup = L.layerGroup().addTo(rightMap);
    const spiderfyGroup = L.layerGroup().addTo(rightMap);
    const boreholesGroup = L.layerGroup().addTo(rightMap);
    const heritageGroup = L.layerGroup().addTo(rightMap);
    const aerialGroup = L.layerGroup().addTo(rightMap);
    const outlineGroup = L.layerGroup().addTo(rightMap);
    const measureGroup = L.layerGroup().addTo(rightMap);
    const coordPinGroup = L.layerGroup().addTo(rightMap);
    const userLocGroup = L.layerGroup().addTo(rightMap);
    const routeGroup = L.layerGroup().addTo(rightMap);
    rightMapInstanceRef.current = rightMap;
    rightOverlaysGroupRef.current = overlaysGroup;
    rightMarkersGroupRef.current = markersGroup;
    rightSpiderfyGroupRef.current = spiderfyGroup;
    rightBoreholesGroupRef.current = boreholesGroup;
    rightHeritageGroupRef.current = heritageGroup;
    rightAerialGroupRef.current = aerialGroup;
    rightOutlineGroupRef.current = outlineGroup;
    rightMeasureGroupRef.current = measureGroup;
    rightCoordPinGroupRef.current = coordPinGroup;
    rightUserLocGroupRef.current = userLocGroup;
    rightRouteGroupRef.current = routeGroup;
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

    const VIEWPORT_SYNC_EPSILON = 1e-7;
    const isSameViewport = (source: L.Map, target: L.Map): boolean => {
      if (
        typeof source.getCenter !== 'function' ||
        typeof source.getZoom !== 'function' ||
        typeof target.getCenter !== 'function' ||
        typeof target.getZoom !== 'function'
      ) {
        return false;
      }
      const srcCenter = source.getCenter();
      const dstCenter = target.getCenter();
      return (
        Math.abs(srcCenter.lat - dstCenter.lat) < VIEWPORT_SYNC_EPSILON &&
        Math.abs(srcCenter.lng - dstCenter.lng) < VIEWPORT_SYNC_EPSILON &&
        source.getZoom() === target.getZoom()
      );
    };

    const syncLeftToRight = () => {
      if (isSyncingMapsRef.current) return;
      if (isSameViewport(leftMap, rightMap)) return;
      isSyncingMapsRef.current = true;
      try {
        rightMap.setView(leftMap.getCenter(), leftMap.getZoom(), { animate: false });
      } finally {
        isSyncingMapsRef.current = false;
      }
    };

    const syncRightToLeft = () => {
      if (isSyncingMapsRef.current) return;
      if (isSameViewport(rightMap, leftMap)) return;
      isSyncingMapsRef.current = true;
      try {
        leftMap.setView(rightMap.getCenter(), rightMap.getZoom(), { animate: false });
      } finally {
        isSyncingMapsRef.current = false;
      }
    };

    let leftMoveRafId: number | null = null;
    let pendingLeftLatLng: L.LatLng | null = null;
    let rightMoveRafId: number | null = null;
    let pendingRightLatLng: L.LatLng | null = null;

    const cancelLeftMoveRaf = () => {
      if (leftMoveRafId !== null && typeof window !== 'undefined') {
        window.cancelAnimationFrame?.(leftMoveRafId);
        leftMoveRafId = null;
      }
      pendingLeftLatLng = null;
    };

    const cancelRightMoveRaf = () => {
      if (rightMoveRafId !== null && typeof window !== 'undefined') {
        window.cancelAnimationFrame?.(rightMoveRafId);
        rightMoveRafId = null;
      }
      pendingRightLatLng = null;
    };

    const handleLeftMouseMove = (event: L.LeafletMouseEvent) => {
      if (!event?.latlng) return;
      pendingLeftLatLng = event.latlng;
      if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
        if (leftMoveRafId === null) {
          leftMoveRafId = window.requestAnimationFrame(() => {
            leftMoveRafId = null;
            const latlng = pendingLeftLatLng;
            pendingLeftLatLng = null;
            if (latlng) {
              rightCrosshair.move(latlng);
            }
          });
        }
      } else {
        const latlng = pendingLeftLatLng;
        pendingLeftLatLng = null;
        rightCrosshair.move(latlng);
      }
    };
    const handleLeftMouseOut = () => {
      cancelLeftMoveRaf();
      rightCrosshair.hide();
    };
    const handleRightMouseMove = (event: L.LeafletMouseEvent) => {
      if (!event?.latlng) return;
      pendingRightLatLng = event.latlng;
      if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
        if (rightMoveRafId === null) {
          rightMoveRafId = window.requestAnimationFrame(() => {
            rightMoveRafId = null;
            const latlng = pendingRightLatLng;
            pendingRightLatLng = null;
            if (latlng) {
              leftCrosshair.move(latlng);
              osgbReadoutRef.current?.setCoords(latlng.lat, latlng.lng);
            }
          });
        }
      } else {
        const latlng = pendingRightLatLng;
        pendingRightLatLng = null;
        leftCrosshair.move(latlng);
        osgbReadoutRef.current?.setCoords(latlng.lat, latlng.lng);
      }
    };
    const handleRightMouseOut = () => {
      cancelRightMoveRaf();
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
    rightMap.on('click', onMapClick);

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
      rightMap.off?.('click', onMapClick);
      cancelLeftMoveRaf();
      cancelRightMoveRaf();
      leftCrosshair.hide();
      rightCrosshair.hide();
      unmountComparisonLayer(rightBaseTileRef, 'right-base', { slot: 'base', map: rightMap });
      for (const wms of rightWmsLayersRef.current.values()) {
        rightMap.removeLayer(wms);
      }
      rightWmsLayersRef.current.clear();
      rightOverlaysGroupRef.current = null;
      rightMarkersGroupRef.current = null;
      rightSpiderfyGroupRef.current = null;
      rightBoreholesGroupRef.current = null;
      rightHeritageGroupRef.current = null;
      rightAerialGroupRef.current = null;
      rightOutlineGroupRef.current = null;
      rightMeasureGroupRef.current = null;
      rightCoordPinGroupRef.current = null;
      rightUserLocGroupRef.current = null;
      rightRouteGroupRef.current = null;
      rightMarkerByIdRef.current.clear();
      rightClusterMarkerByIdRef.current.clear();
      rightClusterByLandmarkIdRef.current.clear();
      rightPrevSpiderfyKeyRef.current = '';
      rightPrevSelectedIdRef.current = null;
      rightMap.remove();
      rightMapInstanceRef.current = null;
      setRightMapReady(false);
    };
  }, [
    isSideBySide,
    isPrinting,
    mapInstanceRef,
    rightMapContainerRef,
    rightMapInstanceRef,
    rightBaseTileRef,
    rightWmsLayersRef,
    rightOverlaysGroupRef,
    isSyncingMapsRef,
    osgbReadoutRef,
    onMapClick,
    setRightMapReady,
    unmountComparisonLayer,
  ]);

  // Re-invalidate right pane dimensions when returning to an active side-by-side Historic Map tab
  useEffect(() => {
    if (!isActive || !isSideBySide || isPrinting || !rightMapReady) return undefined;
    const rightMap = rightMapInstanceRef.current;
    if (!rightMap) return undefined;
    if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
      const rafId = window.requestAnimationFrame(() => {
        rightMap.invalidateSize?.();
      });
      return () => window.cancelAnimationFrame?.(rafId);
    }
    rightMap.invalidateSize?.();
    return undefined;
  }, [isActive, isSideBySide, isPrinting, rightMapReady, rightMapInstanceRef]);

  // Mount baseLayerId into the secondary (right) pane when Side-by-Side mode is active
  useEffect(() => {
    void activePlateSheetIndex;
    const rightMap = rightMapInstanceRef.current;
    if (!isSideBySide || !rightMapReady || !rightMap || baseAvifGate === 'pending') return;
    mountComparisonLayer('base', baseLayerId, rightMap, rightBaseTileRef, true, 'right-base');
  }, [
    isSideBySide,
    rightMapReady,
    baseLayerId,
    baseAvifGate,
    activePlateSheetIndex,
    mountComparisonLayer,
    rightMapInstanceRef,
    rightBaseTileRef,
  ]);

  // 1. Landmark & clustered pin markers (reconciled in place; excludes selectedLandmarkId & spottedIds)
  useEffect(() => {
    const rightMap = rightMapInstanceRef.current;
    const markersGroup = rightMarkersGroupRef.current;
    const spiderfyGroup = rightSpiderfyGroupRef.current;
    if (!isSideBySide || !rightMapReady || !rightMap || !markersGroup || !spiderfyGroup) {
      return;
    }

    const activeSelectedId = rightSelectedIdRef.current;
    const currentSpottedIds = rightSpottedIdsRef.current;
    rightClusterByLandmarkIdRef.current.clear();

    const handleRightMarkerClick = (lm: MapLandmark) => {
      if (measureModeRef.current !== 'off') return;
      if (tourActiveRef.current && onSelectTourStopRef.current) {
        const matchingIndices: number[] = [];
        activeTourStopsRef.current.forEach((s, idx) => {
          if (s.landmarkId === lm.id) matchingIndices.push(idx);
        });
        if (matchingIndices.length > 0) {
          const targetIdx = matchingIndices.includes(tourStepIndexRef.current)
            ? tourStepIndexRef.current
            : matchingIndices[0];
          onSelectTourStopRef.current(targetIdx);
          return;
        }
      }
      onSelectLandmark(lm, { scrollAndFocus: false });
    };

    const trailAccentColor = selectedTrailId
      ? (activeAdventure?.accentColor ?? getAdventureSummaryById(selectedTrailId)?.accentColor)
      : undefined;
    const tourStopsByLandmarkId = new Map<string, number[]>();
    if (tourActive) {
      activeTourStops.forEach((stop, idx) => {
        const list = tourStopsByLandmarkId.get(stop.landmarkId) ?? [];
        list.push(idx);
        tourStopsByLandmarkId.set(stop.landmarkId, list);
      });
    }

    const desiredLandmarks = new Map<string, { landmark: MapLandmark; lat: number; lon: number }>();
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

    const canProject =
      typeof rightMap.latLngToLayerPoint === 'function' &&
      typeof rightMap.layerPointToLatLng === 'function';

    if (selectedTrailId || tourActive || !canProject) {
      for (const lm of filteredLandmarks) {
        desiredLandmarks.set(lm.id, { landmark: lm, lat: lm.lat, lon: lm.lon });
      }
    } else {
      const projected: ProjectedPin<MapLandmark>[] = filteredLandmarks.map((landmark) => {
        const pt = rightMap.latLngToLayerPoint([landmark.lat, landmark.lon]);
        return {
          id: landmark.id,
          lat: landmark.lat,
          lon: landmark.lon,
          x: pt.x,
          y: pt.y,
          item: landmark,
        };
      });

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
          const fannedLatLng = rightMap.layerPointToLatLng(L.point(offset.x, offset.y));
          desiredSpiderfyLines.push({
            from: hubLatLng,
            to: [fannedLatLng.lat, fannedLatLng.lng],
            dashArray,
            opacity,
          });
          desiredLandmarks.set(pin.item.id, {
            landmark: pin.item,
            lat: fannedLatLng.lat,
            lon: fannedLatLng.lng,
          });
        });
      };

      const radius = getClusterRadiusForZoom(mapZoom);
      if (radius === 0) {
        const { coincidentGroups, standalonePins } = findCoincidentPinGroups(projected, 5);
        for (const pin of standalonePins) {
          desiredLandmarks.set(pin.item.id, {
            landmark: pin.item,
            lat: pin.item.lat,
            lon: pin.item.lon,
          });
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
            desiredLandmarks.set(node.pin.item.id, {
              landmark: node.pin.item,
              lat: node.pin.item.lat,
              lon: node.pin.item.lon,
            });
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
    if (nextSpiderfyKey !== rightPrevSpiderfyKeyRef.current) {
      spiderfyGroup.clearLayers();
      for (const line of desiredSpiderfyLines) {
        L.polyline([line.from, line.to], {
          color: ARCHIVAL_PALETTE.inkSecondary,
          weight: 1.5,
          dashArray: line.dashArray,
          opacity: line.opacity,
        }).addTo(spiderfyGroup);
      }
      rightPrevSpiderfyKeyRef.current = nextSpiderfyKey;
    }

    const hasRemoveLayer = typeof markersGroup.removeLayer === 'function';
    if (!hasRemoveLayer) {
      markersGroup.clearLayers();
      rightMarkerByIdRef.current.clear();
      rightClusterMarkerByIdRef.current.clear();
    } else {
      for (const [id, entry] of rightMarkerByIdRef.current.entries()) {
        if (!desiredLandmarks.has(id)) {
          markersGroup.removeLayer(entry.marker);
          rightMarkerByIdRef.current.delete(id);
        }
      }
      for (const [id, entry] of rightClusterMarkerByIdRef.current.entries()) {
        if (!desiredClusters.has(id)) {
          markersGroup.removeLayer(entry.marker);
          rightClusterMarkerByIdRef.current.delete(id);
        }
      }
    }

    for (const { landmark: lm, lat, lon } of desiredLandmarks.values()) {
      const isSelected = activeSelectedId === lm.id;
      const trailInfo =
        selectedTrailId && !tourActive ? trailStoryByLandmarkId?.get(lm.id) : undefined;
      const tourStopIndices = tourActive ? tourStopsByLandmarkId.get(lm.id) : undefined;
      const activeTourStopIdx =
        tourStopIndices && tourStopIndices.length > 0
          ? tourStopIndices.includes(tourStepIndex)
            ? tourStepIndex
            : tourStopIndices[0]
          : undefined;
      const stopNumber =
        activeTourStopIdx !== undefined
          ? activeTourStops[activeTourStopIdx]?.stepNumber
          : trailInfo?.stopNumber;
      const accentColor = tourActive ? activeTour.routeColor : trailAccentColor;
      const storyId = trailInfo?.story.id;
      const spotted = storyId ? Boolean(currentSpottedIds?.has(storyId)) : false;

      const existing = rightMarkerByIdRef.current.get(lm.id);
      if (existing) {
        if (existing.lat !== lat || existing.lon !== lon) {
          existing.marker.setLatLng?.([lat, lon]);
          existing.lat = lat;
          existing.lon = lon;
        }
        const appearanceChanged =
          existing.trailStopNumber !== stopNumber ||
          existing.trailAccentColor !== accentColor ||
          existing.spotted !== spotted ||
          existing.isSelected !== isSelected ||
          existing.landmark !== lm;
        if (appearanceChanged) {
          const icon =
            stopNumber && accentColor
              ? createNumberedStopIcon(stopNumber, accentColor, isSelected, spotted)
              : createPinIcon(lm, isSelected);
          existing.marker.setIcon(icon);
          existing.marker.setZIndexOffset(isSelected ? 500 : lm.isTarget ? 450 : 200);
          existing.landmark = lm;
          existing.trailStopNumber = stopNumber;
          existing.trailAccentColor = accentColor;
          existing.spotted = spotted;
          existing.isSelected = isSelected;
        }
        existing.storyId = storyId;
      } else {
        const icon =
          stopNumber && accentColor
            ? createNumberedStopIcon(stopNumber, accentColor, isSelected, spotted)
            : createPinIcon(lm, isSelected);
        const marker = L.marker([lat, lon], {
          icon,
          title: stopNumber ? `Stop ${stopNumber}: ${lm.shortTitle}` : lm.shortTitle,
          alt: lm.shortTitle,
          zIndexOffset: isSelected ? 500 : lm.isTarget ? 450 : 200,
        });
        marker.on('click', () => handleRightMarkerClick(lm));
        marker.addTo(markersGroup);
        rightMarkerByIdRef.current.set(lm.id, {
          marker,
          landmark: lm,
          lat,
          lon,
          trailStopNumber: stopNumber,
          trailAccentColor: accentColor,
          storyId,
          spotted,
          isSelected,
        });
      }
    }

    for (const node of desiredClusters.values()) {
      const count = node.pins.length;
      const existingCluster = rightClusterMarkerByIdRef.current.get(node.id);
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
      } else {
        clusterMarker = L.marker([node.lat, node.lon], {
          icon: createClusterIcon(count, node.hasSelected),
          title: `${count} landmarks clustered`,
          alt: `${count} landmarks clustered`,
          zIndexOffset: node.hasSelected ? 450 : 250,
        });
        clusterMarker.on('click', () => {
          const latest = rightClusterMarkerByIdRef.current.get(node.id);
          const currentZoom = rightMapZoomRef.current;
          if (currentZoom >= 17) {
            setExpandedClusterId(node.id);
          } else {
            setMapView(
              rightMap,
              latest?.lat ?? node.lat,
              latest?.lon ?? node.lon,
              Math.min(18, currentZoom + 2)
            );
          }
        });
        clusterMarker.addTo(markersGroup);
        rightClusterMarkerByIdRef.current.set(node.id, {
          id: node.id,
          marker: clusterMarker,
          lat: node.lat,
          lon: node.lon,
          count,
          hasSelected: node.hasSelected,
        });
      }

      const clusterEntry = {
        id: node.id,
        marker: clusterMarker,
        count,
        hasSelected: node.hasSelected,
      };
      for (const pin of node.pins) {
        rightClusterByLandmarkIdRef.current.set(pin.id, clusterEntry);
      }
    }

    rightPrevSelectedIdRef.current =
      rightMarkerByIdRef.current.has(activeSelectedId) ||
      rightClusterByLandmarkIdRef.current.has(activeSelectedId)
        ? activeSelectedId
        : null;
  }, [
    isSideBySide,
    rightMapReady,
    filteredLandmarks,
    onSelectLandmark,
    mapZoom,
    expandedClusterId,
    setExpandedClusterId,
    selectedTrailId,
    activeAdventure,
    trailStoryByLandmarkId,
    tourActive,
    activeTour,
    activeTourStops,
    tourStepIndex,
    rightMapInstanceRef,
  ]);

  // 1b. Update only previously-selected and newly-selected right-map markers/clusters in place
  useEffect(() => {
    if (!isSideBySide || !rightMapReady) return;
    const prevId = rightPrevSelectedIdRef.current;
    const nextId = selectedLandmarkId;
    if (prevId === nextId) return;

    if (prevId) {
      const prevEntry = rightMarkerByIdRef.current.get(prevId);
      if (prevEntry) {
        prevEntry.marker.setIcon(
          prevEntry.trailStopNumber && prevEntry.trailAccentColor
            ? createNumberedStopIcon(
                prevEntry.trailStopNumber,
                prevEntry.trailAccentColor,
                false,
                prevEntry.spotted
              )
            : createPinIcon(prevEntry.landmark, false)
        );
        prevEntry.marker.setZIndexOffset(prevEntry.landmark.isTarget ? 450 : 200);
        prevEntry.isSelected = false;
      }
    }

    const prevCluster = prevId ? rightClusterByLandmarkIdRef.current.get(prevId) : undefined;
    const nextCluster = rightClusterByLandmarkIdRef.current.get(nextId);

    if (prevCluster && prevCluster !== nextCluster && prevCluster.hasSelected) {
      prevCluster.marker.setIcon(createClusterIcon(prevCluster.count, false));
      prevCluster.marker.setZIndexOffset(250);
      prevCluster.hasSelected = false;
    }

    const nextEntry = rightMarkerByIdRef.current.get(nextId);
    if (nextEntry) {
      nextEntry.marker.setIcon(
        nextEntry.trailStopNumber && nextEntry.trailAccentColor
          ? createNumberedStopIcon(
              nextEntry.trailStopNumber,
              nextEntry.trailAccentColor,
              true,
              nextEntry.spotted
            )
          : createPinIcon(nextEntry.landmark, true)
      );
      nextEntry.marker.setZIndexOffset(500);
      nextEntry.isSelected = true;
      rightPrevSelectedIdRef.current = nextId;
    } else if (nextCluster) {
      if (!nextCluster.hasSelected) {
        nextCluster.marker.setIcon(createClusterIcon(nextCluster.count, true));
        nextCluster.marker.setZIndexOffset(450);
        nextCluster.hasSelected = true;
      }
      rightPrevSelectedIdRef.current = nextId;
    } else {
      rightPrevSelectedIdRef.current = null;
    }
  }, [selectedLandmarkId, isSideBySide, rightMapReady]);

  // 1c. Update only trail markers whose spotted state changed when a walking trail is active
  useEffect(() => {
    if (!isSideBySide || !rightMapReady || !selectedTrailId) return;
    for (const entry of rightMarkerByIdRef.current.values()) {
      if (!entry.storyId || !entry.trailStopNumber || !entry.trailAccentColor) continue;
      const nextSpotted = Boolean(spottedIds?.has(entry.storyId));
      if (nextSpotted === entry.spotted) continue;
      entry.spotted = nextSpotted;
      entry.marker.setIcon(
        createNumberedStopIcon(
          entry.trailStopNumber,
          entry.trailAccentColor,
          entry.isSelected,
          nextSpotted
        )
      );
    }
  }, [selectedTrailId, spottedIds, isSideBySide, rightMapReady]);

  // 2. BGS Boreholes on rightMap
  useEffect(() => {
    const group = rightBoreholesGroupRef.current;
    if (!isSideBySide || !rightMapReady || !group) return;
    group.clearLayers();
    if (!showBoreholes) return;
    for (const bh of filteredBoreholes) {
      const marker = L.marker([bh.lat, bh.lon], {
        icon: createBoreholeIcon(bh.depthRecorded),
        title: `${bh.id} (${bh.year})`,
        zIndexOffset: 360,
      });
      const scanLink = bh.scanUrl
        ? `<br/><a href="${bh.scanUrl}" target="_blank" rel="noopener noreferrer" style="color:${ARCHIVAL_PALETTE.potteriesBrick};font-weight:600;text-decoration:underline;">Open BGS PDF Scan ↗</a>`
        : `<br/><a href="https://www.bgs.ac.uk/information-hub/borehole-records/" target="_blank" rel="noopener noreferrer" style="color:${ARCHIVAL_PALETTE.blueBrick};font-weight:600;text-decoration:underline;">Request via BGS GeoRecords ↗</a>`;
      marker.bindPopup?.(
        `<div style="font-family:Inter,system-ui,sans-serif;font-size:12px;line-height:1.4;"><strong>${bh.id} (${bh.year})</strong><br/>${bh.series}<br/><span style="color:${ARCHIVAL_PALETTE.inkSecondary};">${bh.depthLabel}</span>${scanLink}</div>`
      );
      marker.bindTooltip?.(`${bh.id} (${bh.year}) · ${bh.series}`, {
        direction: 'top',
        offset: [0, -10],
      });
      marker.addTo(group);
    }
  }, [isSideBySide, rightMapReady, showBoreholes, filteredBoreholes]);

  // 3. Statutory Heritage on rightMap
  useEffect(() => {
    const group = rightHeritageGroupRef.current;
    if (!isSideBySide || !rightMapReady || !group) return;
    group.clearLayers();
    if (!showStatutoryHeritage) return;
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
  }, [isSideBySide, rightMapReady, showStatutoryHeritage, filteredStatutoryHeritage]);

  // 4. Historic Aerial Views on rightMap
  useEffect(() => {
    const group = rightAerialGroupRef.current;
    if (!isSideBySide || !rightMapReady || !group) return;
    group.clearLayers();
    if (!showAerialViews) return;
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
  }, [isSideBySide, rightMapReady, showAerialViews, openPlateByFilename, setLiveStatus]);

  // 5. Trent Terrace Corridor Outlines on rightMap (private #private/962 mode only)
  useEffect(() => {
    const group = rightOutlineGroupRef.current;
    if (!isSideBySide || !rightMapReady || !group) return;
    group.clearLayers();
    if (!showTerraceOutline || !includePrivate962) return;
    for (const hl of CORRIDOR_HIGHLIGHTS) {
      const line = L.polyline(hl.coordinates, {
        color: hl.color,
        weight: 5,
        opacity: 0.78,
      });
      line.bindTooltip?.(hl.label, { sticky: true });
      line.addTo(group);
    }
  }, [isSideBySide, rightMapReady, showTerraceOutline, includePrivate962]);

  // 6. Measure Tool Geometry on rightMap
  useEffect(() => {
    const group = rightMeasureGroupRef.current;
    if (!isSideBySide || !rightMapReady || !group) return;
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
      L.polygon([...measurePoints], {
        color: ARCHIVAL_PALETTE.potteriesBrick,
        weight: 2.5,
        fillColor: ARCHIVAL_PALETTE.potteriesBrick,
        fillOpacity: 0.18,
      }).addTo(group);
    } else if (measurePoints.length >= 2) {
      L.polyline([...measurePoints], {
        color: ARCHIVAL_PALETTE.potteriesBrick,
        weight: 3,
        dashArray: '6 4',
      }).addTo(group);
    }
  }, [isSideBySide, rightMapReady, measureMode, measurePoints]);

  // 7. Coordinate Lookup Pin on rightMap
  useEffect(() => {
    const group = rightCoordPinGroupRef.current;
    if (!isSideBySide || !rightMapReady || !group) return;
    group.clearLayers();
    if (!coordinatePin) return;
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
  }, [isSideBySide, rightMapReady, coordinatePin]);

  // 8. GPS User Location on rightMap
  useEffect(() => {
    const group = rightUserLocGroupRef.current;
    if (!isSideBySide || !rightMapReady || !group) return;
    group.clearLayers();
    if (!userLocation) return;
    if (
      typeof userLocation.accuracy === 'number' &&
      Number.isFinite(userLocation.accuracy) &&
      userLocation.accuracy > 0 &&
      typeof L.circle === 'function'
    ) {
      L.circle([userLocation.lat, userLocation.lon], {
        radius: Math.min(userLocation.accuracy, 1500),
        color: '#1F5E5B',
        weight: 1.5,
        fillColor: '#1F5E5B',
        fillOpacity: 0.14,
      }).addTo(group);
    }
    L.marker([userLocation.lat, userLocation.lon], {
      icon: createUserLocationIcon(userLocation.heading),
      title: 'You are here',
      alt: 'You are here',
      zIndexOffset: 700,
    }).addTo(group);
  }, [isSideBySide, rightMapReady, userLocation]);

  // 9. Active Tour / Trail Route Polyline on rightMap
  useEffect(() => {
    const group = rightRouteGroupRef.current;
    if (!isSideBySide || !rightMapReady || !group) return;
    group.clearLayers();
    const activeRoutePoints: [number, number][] = [];
    let routeColor: string = ARCHIVAL_PALETTE.potteriesBrick;
    let routeDashed = true;
    if (tourActive) {
      routeColor = activeTour.routeColor;
      routeDashed = Boolean(activeTour.routeDashed);
      for (const stop of activeTourStops) {
        const lm = LANDMARK_BY_ID.get(stop.landmarkId);
        if (lm) activeRoutePoints.push([lm.lat, lm.lon]);
      }
    } else if (selectedTrailId) {
      const adv = activeAdventure ?? getAdventureSummaryById(selectedTrailId);
      if (adv) routeColor = adv.accentColor;
      for (const story of getStorySummariesForAdventure(selectedTrailId)) {
        const lm = LANDMARK_BY_ID.get(story.landmarkId);
        if (lm) activeRoutePoints.push([lm.lat, lm.lon]);
      }
    }
    if (activeRoutePoints.length >= 2) {
      L.polyline(activeRoutePoints, {
        color: routeColor,
        weight: 3.5,
        dashArray: routeDashed ? '8 5' : undefined,
        opacity: 0.85,
      }).addTo(group);
    }
  }, [
    isSideBySide,
    rightMapReady,
    tourActive,
    activeTour,
    activeTourStops,
    selectedTrailId,
    activeAdventure,
  ]);

  const rightGeoJsonLayersRef = useRef<Map<string, MountedGeoJsonOverlayEntry>>(new Map());

  // 10. WMS & ArcGIS GeoJSON Overlays on rightMap
  useEffect(() => {
    const rightMap = rightMapInstanceRef.current;
    if (!isSideBySide || !rightMapReady || !rightMap) return;
    const effectiveOverlayIds = isOnline && tileMode !== 'local' ? activeWmsIds : [];
    syncWmsOverlays(rightMap, effectiveOverlayIds, rightWmsLayersRef);
    syncGeoJsonOverlays(rightMap, effectiveOverlayIds, rightGeoJsonLayersRef);
  }, [
    isSideBySide,
    rightMapReady,
    isOnline,
    tileMode,
    activeWmsIds,
    rightMapInstanceRef,
    rightWmsLayersRef,
  ]);

  useEffect(() => {
    return () => {
      const rightMap = rightMapInstanceRef.current;
      if (rightMap) {
        syncGeoJsonOverlays(rightMap, [], rightGeoJsonLayersRef);
      } else {
        for (const entry of rightGeoJsonLayersRef.current.values()) {
          entry.controller.abort();
        }
        rightGeoJsonLayersRef.current.clear();
      }
    };
  }, [rightMapInstanceRef]);
}
