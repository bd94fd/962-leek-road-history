import L from 'leaflet';
import { type RefObject, useEffect, useRef } from 'react';
import { ARCHIVAL_PALETTE } from '../../constants/archivalPalette';
import {
  getStorySummariesForAdventure,
  type WalkingAdventureId,
} from '../../data/localStoriesIndex';
import {
  ARCGIS_GEOJSON_OVERLAYS,
  BGS_BOREHOLES,
  type BgsBoreholeRecord,
  CORRIDOR_CENTER,
  HISTORIC_AERIAL_VIEWS,
  MAP_LANDMARKS,
  STATUTORY_HERITAGE_RECORDS,
  type StatutoryHeritageRecord,
} from '../../data/mapData';
import type { CanonicalWmsId } from '../../data/mapRegistry';
import { ensureComparisonPanes } from '../../utils/leafletLayerHelper';
import type { ParsedCoordinateQuery } from '../../utils/osgb';
import { isPrivateLandmarkId } from '../../utils/publicVisibility';
import type { HistoricOverlayInstance } from '../../utils/splitClip';
import type { LiveOsgbReadoutHandle } from './HistoricMapWidgets';
import {
  getBoreholeRecordId,
  getStatutoryHeritageRecordId,
  LANDMARK_BY_ID,
  type PinFilter,
  setMapView,
} from './mapLeafletIcons';
import type {
  PrimaryClusterMarkerEntry,
  PrimaryInteractiveNode,
  PrimaryLandmarkMarkerEntry,
} from './usePrimaryMapOverlays';

interface UsePrimaryMapSetupOptions {
  isActive: boolean;
  isPrinting: boolean;
  focusedItemId?: string | null;
  focusRequestNonce: number;
  tourActive: boolean;
  mapContainerRef: RefObject<HTMLDivElement | null>;
  mapInstanceRef: RefObject<L.Map | null>;
  initialViewportRef: RefObject<{ lat: number; lon: number; zoom: number }>;
  hasExplicitInitialViewportRef: RefObject<boolean>;
  lastInternalLandmarkIdRef: RefObject<string | null>;
  osgbReadoutRef: RefObject<LiveOsgbReadoutHandle | null>;
  isTrackingGpsRef: RefObject<boolean>;
  onMapClick: (e: L.LeafletMouseEvent) => void;
  baseTileRef: RefObject<HistoricOverlayInstance | null>;
  historicTileRef: RefObject<HistoricOverlayInstance | null>;
  wmsLayersRef: RefObject<Map<string, L.TileLayer.WMS>>;
  outlineLayerRef: RefObject<L.LayerGroup | null>;
  walkthroughRouteLayerRef: RefObject<L.LayerGroup | null>;
  measureLayerRef: RefObject<L.LayerGroup | null>;
  aerialLayerRef: RefObject<L.LayerGroup | null>;
  boreholesLayerRef: RefObject<L.LayerGroup | null>;
  statutoryHeritageLayerRef: RefObject<L.LayerGroup | null>;
  spiderfyLayerRef: RefObject<L.LayerGroup | null>;
  userLocationLayerRef: RefObject<L.LayerGroup | null>;
  coordinatePinLayerRef: RefObject<L.LayerGroup | null>;
  markersLayerRef: RefObject<L.LayerGroup | null>;
  spotlightLayerRef: RefObject<L.LayerGroup | null>;
  markerByIdRef: RefObject<Map<string, PrimaryLandmarkMarkerEntry>>;
  clusterMarkerByIdRef: RefObject<Map<string, PrimaryClusterMarkerEntry>>;
  prevSpiderfyKeyRef: RefObject<string>;
  mountedInteractiveNodesRef: RefObject<PrimaryInteractiveNode[]>;
  clusterByLandmarkIdRef: RefObject<
    Map<string, { id: string; marker: L.Marker; count: number; hasSelected: boolean }>
  >;
  prevSelectedIdRef: RefObject<string | null>;
  coordinatePin: ParsedCoordinateQuery | null;
  setMapViewport: (
    updater: (prev: { lat: number; lon: number; zoom: number }) => {
      lat: number;
      lon: number;
      zoom: number;
    }
  ) => void;
  setMapZoom: (zoom: number) => void;
  setExpandedClusterId: (id: string | null) => void;
  setGpsFollowPaused: (paused: boolean) => void;
  setLiveStatus: (status: string) => void;
  setTourActive: (active: boolean) => void;
  setShowAerialViews: (show: boolean) => void;
  setActiveWmsIds: (updater: (prev: CanonicalWmsId[]) => CanonicalWmsId[]) => void;
  setSelectedTrailId: (
    updater: (prev: WalkingAdventureId | null) => WalkingAdventureId | null
  ) => void;
  setPinFilter: (updater: (prev: PinFilter) => PinFilter) => void;
  setSelectedId: (id: string) => void;
  setRailMode: (mode: 'tour' | 'landmark') => void;
  setInspectorFocusRequest: (updater: (n: number) => number) => void;
  updateRovingMarkerId: (id: string) => void;
  handleFocusBorehole: (bh: BgsBoreholeRecord) => void;
  handleFocusStatutoryHeritage: (rec: StatutoryHeritageRecord) => void;
  defaultLandmarkId?: string;
  includePrivate962?: boolean;
}

export function usePrimaryMapSetup({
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
  isTrackingGpsRef,
  onMapClick,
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
  setGpsFollowPaused,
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
  defaultLandmarkId = MAP_LANDMARKS[0].id,
  includePrivate962 = false,
}: UsePrimaryMapSetupOptions) {
  // Initialize primary Leaflet map once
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
    ensureComparisonPanes(map);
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
    spotlightLayerRef.current = L.layerGroup().addTo(map);
    L.control?.scale?.({ metric: true, imperial: true, position: 'bottomleft' })?.addTo(map);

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
        if (pointerRafId === null) pointerRafId = window.requestAnimationFrame(flushPointerCoords);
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
      if (isTrackingGpsRef.current) setGpsFollowPaused(true);
    };
    map.on?.('mousemove', handleMouseMove);
    map.on?.('moveend', handleMoveEnd);
    map.on?.('zoomend', handleZoomEnd);
    map.on?.('dragstart', handleDragStart);
    map.on?.('click', onMapClick);

    return () => {
      cancelPointerRaf();
      map.off?.('mousemove', handleMouseMove);
      map.off?.('moveend', handleMoveEnd);
      map.off?.('zoomend', handleZoomEnd);
      map.off?.('dragstart', handleDragStart);
      map.off?.('click', onMapClick);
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
      spotlightLayerRef.current = null;
      markerByIdRef.current.clear();
      clusterMarkerByIdRef.current.clear();
      prevSpiderfyKeyRef.current = '';
      mountedInteractiveNodesRef.current = [];
      clusterByLandmarkIdRef.current.clear();
      prevSelectedIdRef.current = null;
      map.remove();
      mapInstanceRef.current = null;
    };
  }, [
    isPrinting,
    mapContainerRef,
    mapInstanceRef,
    initialViewportRef,
    osgbReadoutRef,
    isTrackingGpsRef,
    onMapClick,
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
    setExpandedClusterId,
    setGpsFollowPaused,
    setMapViewport,
    setMapZoom,
  ]);

  // Render temporary coordinate lookup pin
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
    L.marker([coordinatePin.lat, coordinatePin.lon], {
      icon,
      title: coordinatePin.displayLabel,
    }).addTo(group);
  }, [coordinatePin, coordinatePinLayerRef]);

  // Recalculate Leaflet layout when returning to a retained map tab
  const wasActiveRef = useRef(isActive);
  useEffect(() => {
    const wasActive = wasActiveRef.current;
    wasActiveRef.current = isActive;
    if (!wasActive && isActive && !isPrinting) {
      const map = mapInstanceRef.current;
      if (map && typeof map.invalidateSize === 'function') {
        if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
          window.requestAnimationFrame(() => mapInstanceRef.current?.invalidateSize?.());
        } else {
          map.invalidateSize();
        }
      }
    }
  }, [isActive, isPrinting, mapInstanceRef]);

  // Focus & center map when navigated from global search or URL #tab=map&item=<id>
  const prevFocusedItemIdRef = useRef<string | null | undefined>(focusedItemId);
  useEffect(() => {
    const prevFocusedItemId = prevFocusedItemIdRef.current;
    prevFocusedItemIdRef.current = focusedItemId;
    if (isPrinting || !isActive) return;

    if (!focusedItemId) {
      if (prevFocusedItemId && !tourActive) {
        setSelectedId(defaultLandmarkId);
        updateRovingMarkerId(defaultLandmarkId);
        setRailMode('landmark');
      }
      return;
    }
    if (focusedItemId.startsWith('map-arcgis-')) {
      const overlayId = focusedItemId.slice('map-arcgis-'.length);
      const overlay = ARCGIS_GEOJSON_OVERLAYS.find((entry) => entry.id === overlayId);
      if (!overlay) return;
      setTourActive(false);
      setActiveWmsIds((prev) => (prev.includes(overlay.id) ? prev : [...prev, overlay.id]));
      setLiveStatus(`Activated live vector layer: ${overlay.label}.`);
      return;
    }
    if (focusedItemId.startsWith('map-aerial-')) {
      const aerial = HISTORIC_AERIAL_VIEWS.find(
        (view) => view.id === focusedItemId.slice('map-aerial-'.length)
      );
      if (!aerial) return;
      setTourActive(false);
      setShowAerialViews(true);
      setLiveStatus(`Focused historic aerial view: ${aerial.title} (${aerial.year}).`);
      setMapView(mapInstanceRef.current, aerial.lat, aerial.lon, 16);
      return;
    }
    if (focusedItemId.startsWith('bgs-borehole-')) {
      const bh = BGS_BOREHOLES.find((entry) => getBoreholeRecordId(entry.id) === focusedItemId);
      if (bh) {
        setTourActive(false);
        handleFocusBorehole(bh);
      }
      return;
    }
    if (focusedItemId.startsWith('statutory-heritage-')) {
      const rec = STATUTORY_HERITAGE_RECORDS.find(
        (entry) => getStatutoryHeritageRecordId(entry.id) === focusedItemId
      );
      if (rec) {
        setTourActive(false);
        handleFocusStatutoryHeritage(rec);
      }
      return;
    }

    if (!includePrivate962 && isPrivateLandmarkId(focusedItemId)) return;
    const landmark = LANDMARK_BY_ID.get(focusedItemId);
    if (!landmark) return;
    if (lastInternalLandmarkIdRef.current === focusedItemId) {
      lastInternalLandmarkIdRef.current = null;
      return;
    }
    setTourActive(false);
    setSelectedTrailId((prevTrail) =>
      prevTrail &&
      getStorySummariesForAdventure(prevTrail).some((s) => s.landmarkId === landmark.id)
        ? prevTrail
        : null
    );
    setPinFilter((prev) => (prev === 'All' || landmark.category === prev ? prev : 'All'));
    setSelectedId(landmark.id);
    updateRovingMarkerId(landmark.id);
    setRailMode('landmark');
    setLiveStatus(`Selected ${landmark.title} (${landmark.era}). Details updated.`);
    if (focusRequestNonce > 0) setInspectorFocusRequest((n) => n + 1);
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
  }, [
    focusedItemId,
    focusRequestNonce,
    isPrinting,
    isActive,
    tourActive,
    mapInstanceRef,
    hasExplicitInitialViewportRef,
    lastInternalLandmarkIdRef,
    updateRovingMarkerId,
    handleFocusBorehole,
    handleFocusStatutoryHeritage,
    setTourActive,
    setShowAerialViews,
    setActiveWmsIds,
    setLiveStatus,
    setSelectedTrailId,
    setPinFilter,
    setSelectedId,
    setRailMode,
    setInspectorFocusRequest,
    defaultLandmarkId,
    includePrivate962,
  ]);
}
