import L from 'leaflet';
import { type RefObject, useEffect, useRef } from 'react';
import { ARCHIVAL_PALETTE } from '../../constants/archivalPalette';
import {
  type EnrichedLocalStory,
  getAdventureById,
  getStoriesForAdventure,
  type WalkingAdventure,
  type WalkingAdventureId,
} from '../../data/localStories';
import {
  type BgsBoreholeRecord,
  CORRIDOR_CENTER,
  CORRIDOR_HIGHLIGHTS,
  type GeologyWmsOverlay,
  type GuidedTour,
  type GuidedTourStop,
  HISTORIC_AERIAL_VIEWS,
  type MapComparisonLayerId,
  type MapLandmark,
  type StatutoryHeritageRecord,
} from '../../data/mapData';
import { renderClusteredLeafletPins } from '../../hooks/useLeafletClusteredPins';
import { ensureComparisonPanes, syncWmsOverlays } from '../../utils/leafletLayerHelper';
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

export interface UseSideBySideRightMapOptions {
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
  measureMode: MeasureMode;
  measurePoints: readonly [number, number][];
  coordinatePin: ParsedCoordinateQuery | null;
  tourActive: boolean;
  activeTour: GuidedTour;
  activeTourStops: readonly GuidedTourStop[];
  selectedTrailId: WalkingAdventureId | null;
  activeAdventure?: WalkingAdventure;
  trailStoryByLandmarkId?: ReadonlyMap<string, { story: EnrichedLocalStory; stopNumber: number }>;
  spottedIds?: ReadonlySet<string>;
  userLocation?: { lat: number; lon: number; accuracy?: number; heading?: number | null } | null;
  isOnline: boolean;
  tileMode: 'live' | 'local';
  activeWmsIds: readonly GeologyWmsOverlay['id'][];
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
  measureMode,
  measurePoints,
  coordinatePin,
  tourActive,
  activeTour,
  activeTourStops,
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
    rightMapInstanceRef.current = rightMap;
    rightOverlaysGroupRef.current = overlaysGroup;
    rightMarkersGroupRef.current = markersGroup;
    rightSpiderfyGroupRef.current = spiderfyGroup;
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

  // Mirror active corridor overlays, clustered landmarks, routes & WMS layers onto rightMap
  useEffect(() => {
    const rightMap = rightMapInstanceRef.current;
    const group = rightOverlaysGroupRef.current;
    const markersGroup = rightMarkersGroupRef.current;
    const spiderfyGroup = rightSpiderfyGroupRef.current;
    if (!isSideBySide || !rightMapReady || !rightMap || !group || !markersGroup || !spiderfyGroup) {
      return;
    }
    group.clearLayers();

    if (selectedTrailId) {
      markersGroup.clearLayers();
      spiderfyGroup.clearLayers();
      const trailAccentColor =
        activeAdventure?.accentColor ?? getAdventureById(selectedTrailId)?.accentColor;
      for (const lm of filteredLandmarks) {
        const isSelected = selectedLandmarkId === lm.id;
        const trailInfo = trailStoryByLandmarkId?.get(lm.id);
        const spotted = trailInfo ? Boolean(spottedIds?.has(trailInfo.story.id)) : false;
        const icon =
          trailInfo && trailAccentColor
            ? createNumberedStopIcon(trailInfo.stopNumber, trailAccentColor, isSelected, spotted)
            : createPinIcon(lm, isSelected);
        const marker = L.marker([lm.lat, lm.lon], {
          icon,
          title: lm.shortTitle,
          alt: lm.shortTitle,
          zIndexOffset: isSelected ? 500 : lm.isTarget ? 450 : 200,
        });
        marker.on('click', () => onSelectLandmark(lm, { scrollAndFocus: false }));
        marker.addTo(markersGroup);
      }
    } else {
      renderClusteredLeafletPins({
        map: rightMap,
        items: filteredLandmarks,
        markersLayer: markersGroup,
        spiderfyLayer: spiderfyGroup,
        expandedClusterId,
        zoom: mapZoom,
        selectedId: selectedLandmarkId,
        renderSingleMarker: (lm, latLng, { isSelected }) => {
          const marker = L.marker(latLng, {
            icon: createPinIcon(lm, isSelected),
            title: lm.shortTitle,
            alt: lm.shortTitle,
            zIndexOffset: isSelected ? 500 : lm.isTarget ? 450 : 200,
          });
          marker.on('click', () => onSelectLandmark(lm, { scrollAndFocus: false }));
          return marker;
        },
        renderClusterMarker: (cluster) => {
          const hasSelected = cluster.pins.some((p) => p.id === selectedLandmarkId);
          const marker = L.marker([cluster.lat, cluster.lon], {
            icon: createClusterIcon(cluster.pins.length, hasSelected),
            title: `${cluster.pins.length} landmarks clustered`,
            alt: `${cluster.pins.length} landmarks clustered`,
            zIndexOffset: hasSelected ? 450 : 250,
          });
          marker.on('click', () => {
            if (mapZoom >= 17) {
              setExpandedClusterId(cluster.id);
            } else {
              setMapView(rightMap, cluster.lat, cluster.lon, Math.min(18, mapZoom + 2));
            }
          });
          return marker;
        },
      });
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

    if (userLocation) {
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
    }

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
      const adv = activeAdventure ?? getAdventureById(selectedTrailId);
      if (adv) routeColor = adv.accentColor;
      for (const story of getStoriesForAdventure(selectedTrailId)) {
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

    const effectiveWmsIds = isOnline && tileMode !== 'local' ? activeWmsIds : [];
    syncWmsOverlays(rightMap, effectiveWmsIds, rightWmsLayersRef);
  }, [
    isSideBySide,
    rightMapReady,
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
    measureMode,
    measurePoints,
    coordinatePin,
    tourActive,
    activeTour,
    activeTourStops,
    selectedTrailId,
    activeAdventure,
    trailStoryByLandmarkId,
    spottedIds,
    userLocation,
    isOnline,
    tileMode,
    activeWmsIds,
    rightMapInstanceRef,
    rightOverlaysGroupRef,
    rightWmsLayersRef,
  ]);
}
