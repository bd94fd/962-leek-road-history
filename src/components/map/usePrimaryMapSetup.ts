import L from 'leaflet';
import { type RefObject, useEffect, useRef } from 'react';
import { ARCHIVAL_PALETTE } from '../../constants/archivalPalette';
import { getStoriesForAdventure, type WalkingAdventureId } from '../../data/localStories';
import {
  BGS_BOREHOLES,
  type BgsBoreholeRecord,
  CORRIDOR_CENTER,
  HISTORIC_AERIAL_VIEWS,
  MAP_LANDMARKS,
  STATUTORY_HERITAGE_RECORDS,
  type StatutoryHeritageRecord,
} from '../../data/mapData';
import { ensureComparisonPanes } from '../../utils/leafletLayerHelper';
import type { ParsedCoordinateQuery } from '../../utils/osgb';
import type { HistoricOverlayInstance } from '../../utils/splitClip';
import type { LiveOsgbReadoutHandle } from './HistoricMapWidgets';
import {
  buildCoordinatePinFromLatLon,
  getBoreholeRecordId,
  getStatutoryHeritageRecordId,
  LANDMARK_BY_ID,
  type MeasureMode,
  type PinFilter,
  setMapView,
} from './mapLeafletIcons';
import type {
  PrimaryClusterMarkerEntry,
  PrimaryInteractiveNode,
  PrimaryLandmarkMarkerEntry,
} from './usePrimaryMapOverlays';

export interface UsePrimaryMapSetupOptions {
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
  measureModeRef: RefObject<MeasureMode>;
  isTrackingGpsRef: RefObject<boolean>;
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
  markerByIdRef: RefObject<Map<string, PrimaryLandmarkMarkerEntry>>;
  clusterMarkerByIdRef: RefObject<Map<string, PrimaryClusterMarkerEntry>>;
  prevSpiderfyKeyRef: RefObject<string>;
  mountedInteractiveNodesRef: RefObject<PrimaryInteractiveNode[]>;
  clusterByLandmarkIdRef: RefObject<
    Map<string, { id: string; marker: L.Marker; count: number; hasSelected: boolean }>
  >;
  prevSelectedIdRef: RefObject<string | null>;
  coordinatePin: ParsedCoordinateQuery | null;
  setCoordinatePin: (pin: ParsedCoordinateQuery | null) => void;
  setCopiedPinLink: (copied: boolean) => void;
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
  setMeasurePoints: (
    updater: [number, number][] | ((prev: [number, number][]) => [number, number][])
  ) => void;
  setLiveStatus: (status: string) => void;
  setTourActive: (active: boolean) => void;
  setShowAerialViews: (show: boolean) => void;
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
  measureModeRef,
  isTrackingGpsRef,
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
  markerByIdRef,
  clusterMarkerByIdRef,
  prevSpiderfyKeyRef,
  mountedInteractiveNodesRef,
  clusterByLandmarkIdRef,
  prevSelectedIdRef,
  coordinatePin,
  setCoordinatePin,
  setCopiedPinLink,
  setMapViewport,
  setMapZoom,
  setExpandedClusterId,
  setGpsFollowPaused,
  setMeasurePoints,
  setLiveStatus,
  setTourActive,
  setShowAerialViews,
  setSelectedTrailId,
  setPinFilter,
  setSelectedId,
  setRailMode,
  setInspectorFocusRequest,
  updateRovingMarkerId,
  handleFocusBorehole,
  handleFocusStatutoryHeritage,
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
  }, [
    isPrinting,
    mapContainerRef,
    mapInstanceRef,
    initialViewportRef,
    osgbReadoutRef,
    measureModeRef,
    isTrackingGpsRef,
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
    markerByIdRef,
    clusterMarkerByIdRef,
    prevSpiderfyKeyRef,
    mountedInteractiveNodesRef,
    clusterByLandmarkIdRef,
    prevSelectedIdRef,
    setCoordinatePin,
    setCopiedPinLink,
    setExpandedClusterId,
    setGpsFollowPaused,
    setLiveStatus,
    setMapViewport,
    setMapZoom,
    setMeasurePoints,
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
        setSelectedId(MAP_LANDMARKS[0].id);
        updateRovingMarkerId(MAP_LANDMARKS[0].id);
        setRailMode('landmark');
      }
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

    const landmark = LANDMARK_BY_ID.get(focusedItemId);
    if (!landmark) return;
    if (lastInternalLandmarkIdRef.current === focusedItemId) {
      lastInternalLandmarkIdRef.current = null;
      return;
    }
    setTourActive(false);
    setSelectedTrailId((prevTrail) =>
      prevTrail && getStoriesForAdventure(prevTrail).some((s) => s.landmarkId === landmark.id)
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
    setLiveStatus,
    setSelectedTrailId,
    setPinFilter,
    setSelectedId,
    setRailMode,
    setInspectorFocusRequest,
  ]);
}
