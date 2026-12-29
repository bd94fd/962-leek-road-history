import L from 'leaflet';
import { type RefObject, useEffect, useRef } from 'react';
import { ARCHIVAL_PALETTE } from '../../constants/archivalPalette';
import type {
  LocalStorySummary,
  WalkingAdventure,
  WalkingAdventureId,
} from '../../data/localStoriesIndex';
import {
  type BgsBoreholeRecord,
  CORRIDOR_HIGHLIGHTS,
  type GuidedTour,
  type GuidedTourStop,
  HISTORIC_AERIAL_VIEWS,
  type HistoricAerialView,
  type MapLandmark,
  type StatutoryHeritageRecord,
} from '../../data/mapData';
import type { CanonicalWmsId } from '../../data/mapRegistry';
import {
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
import { prefersReducedMotion } from '../../utils/motion';
import { computeMeasureSegments } from '../../utils/osgb';
import {
  formatPlainDistance,
  type GeoPoint,
  getWalkingDistanceFromHome,
  getWalkingDistanceFromOrigin,
} from '../../utils/walkingDistance';
import {
  bindMarkerKeyDown,
  createAerialCameraIcon,
  createBoreholeIcon,
  createClusterIcon,
  createNumberedStopIcon,
  createPinIcon,
  createStatutoryHeritageIcon,
  getBoreholeRecordId,
  getStatutoryHeritageRecordId,
  LANDMARK_BY_ID,
  LANDMARK_WALK_BY_ID,
  type MeasureMode,
  setMapView,
  syncAerialMarkerA11y,
  syncBoreholeMarkerA11y,
  syncMarkerA11y,
  syncStatutoryHeritageMarkerA11y,
} from './mapLeafletIcons';

export interface PrimaryLandmarkMarkerEntry {
  marker: L.Marker;
  landmark: MapLandmark;
  lat: number;
  lon: number;
  tooltipLabel: string;
  trailStopNumber?: number;
  extraStopNumbers?: readonly number[];
  trailAccentColor?: string;
  storyId?: string;
  spotted: boolean;
  isSelected: boolean;
}

export interface PrimaryClusterMarkerEntry {
  id: string;
  marker: L.Marker;
  lat: number;
  lon: number;
  count: number;
  hasSelected: boolean;
  tooltipLabel: string;
}

export interface PrimaryInteractiveNode {
  id: string;
  kind: 'landmark' | 'cluster';
  lat: number;
  lon: number;
  marker: L.Marker;
}

interface UsePrimaryMapOverlaysOptions {
  isPrinting: boolean;
  mapInstanceRef: RefObject<L.Map | null>;
  walkthroughRouteLayerRef: RefObject<L.LayerGroup | null>;
  boreholesLayerRef: RefObject<L.LayerGroup | null>;
  statutoryHeritageLayerRef: RefObject<L.LayerGroup | null>;
  aerialLayerRef: RefObject<L.LayerGroup | null>;
  measureLayerRef: RefObject<L.LayerGroup | null>;
  outlineLayerRef: RefObject<L.LayerGroup | null>;
  markersLayerRef: RefObject<L.LayerGroup | null>;
  spiderfyLayerRef: RefObject<L.LayerGroup | null>;
  spotlightLayerRef: RefObject<L.LayerGroup | null>;
  wmsLayersRef: RefObject<Map<string, L.TileLayer.WMS>>;
  boreholeMarkersByIdRef: RefObject<Map<string, L.Marker>>;
  statutoryHeritageMarkersByIdRef: RefObject<Map<string, L.Marker>>;
  pendingOverlayPopupIdRef: RefObject<string | null>;
  hasExplicitInitialViewportRef: RefObject<boolean>;
  mountedInteractiveNodesRef: RefObject<PrimaryInteractiveNode[]>;
  markerByIdRef: RefObject<Map<string, PrimaryLandmarkMarkerEntry>>;
  clusterMarkerByIdRef: RefObject<Map<string, PrimaryClusterMarkerEntry>>;
  clusterByLandmarkIdRef: RefObject<
    Map<string, { id: string; marker: L.Marker; count: number; hasSelected: boolean }>
  >;
  prevSpiderfyKeyRef: RefObject<string>;
  prevSelectedIdRef: RefObject<string | null>;
  selectedIdRef: RefObject<string>;
  rovingMarkerIdRef: RefObject<string>;
  spottedIdsRef: RefObject<ReadonlySet<string>>;
  measureModeRef: RefObject<MeasureMode>;
  mapZoomRef: RefObject<number>;
  activeAdventure: WalkingAdventure | undefined;
  activeTrailStories: readonly LocalStorySummary[];
  trailStopsByLandmarkId?: ReadonlyMap<
    string,
    ReadonlyArray<{ story: LocalStorySummary; stopNumber: number; stopIndex: number }>
  >;
  trailStoryByLandmarkId: ReadonlyMap<string, { story: LocalStorySummary; stopNumber: number }>;
  tourActive: boolean;
  activeTour: GuidedTour;
  activeTourStops: readonly GuidedTourStop[];
  tourStepIndex: number;
  onSelectTourStop?: (stopIndex: number) => void;
  showBoreholes: boolean;
  filteredBoreholes: readonly BgsBoreholeRecord[];
  showStatutoryHeritage: boolean;
  filteredStatutoryHeritage: readonly StatutoryHeritageRecord[];
  showAerialViews: boolean;
  openPlateByFilename: (filename: string) => void;
  measureMode: MeasureMode;
  measurePoints: readonly [number, number][];
  onUpdateMeasurePoint?: (index: number, next: [number, number]) => void;
  measureDragSuppressRef?: RefObject<boolean>;
  activeWmsIds: readonly CanonicalWmsId[];
  isOnline: boolean;
  tileMode: 'live' | 'local';
  recordTileError: (key: string, label: string) => void;
  clearTileError: (key: string) => void;
  showTerraceOutline: boolean;
  includePrivate962?: boolean;
  filteredLandmarks: readonly MapLandmark[];
  selectedLandmarkId: string;
  selectedTrailId: WalkingAdventureId | null;
  mapZoom: number;
  expandedClusterId: string | null;
  setExpandedClusterId: (id: string | null) => void;
  userLocation: GeoPoint | null;
  spottedIds: ReadonlySet<string>;
  updateRovingMarkerId: (id: string) => void;
  setSelectedId: (id: string) => void;
  setRailMode: (mode: 'tour' | 'landmark') => void;
  setLiveStatus: (status: string) => void;
  onPinSelect?: (landmark: MapLandmark) => void;
  spotlightLandmarkId?: string | null;
}

export function usePrimaryMapOverlays({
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
  activeAdventure,
  activeTrailStories,
  trailStopsByLandmarkId,
  trailStoryByLandmarkId,
  tourActive,
  activeTour,
  activeTourStops,
  tourStepIndex,
  onSelectTourStop,
  showBoreholes,
  filteredBoreholes,
  showStatutoryHeritage,
  filteredStatutoryHeritage,
  showAerialViews,
  openPlateByFilename,
  measureMode,
  measurePoints,
  onUpdateMeasurePoint,
  measureDragSuppressRef,
  activeWmsIds,
  isOnline,
  tileMode,
  recordTileError,
  clearTileError,
  showTerraceOutline,
  includePrivate962 = false,
  filteredLandmarks,
  selectedLandmarkId,
  selectedTrailId,
  mapZoom,
  expandedClusterId,
  setExpandedClusterId,
  userLocation,
  spottedIds,
  updateRovingMarkerId,
  setSelectedId,
  setRailMode,
  setLiveStatus,
  onPinSelect,
  spotlightLandmarkId = null,
}: UsePrimaryMapOverlaysOptions): void {
  const userLocationRef = useRef<GeoPoint | null>(userLocation);
  userLocationRef.current = userLocation;
  const onPinSelectRef = useRef(onPinSelect);
  onPinSelectRef.current = onPinSelect;
  const tourActiveRef = useRef(tourActive);
  tourActiveRef.current = tourActive;
  const activeTourStopsRef = useRef(activeTourStops);
  activeTourStopsRef.current = activeTourStops;
  const tourStepIndexRef = useRef(tourStepIndex);
  tourStepIndexRef.current = tourStepIndex;
  const onSelectTourStopRef = useRef(onSelectTourStop);
  onSelectTourStopRef.current = onSelectTourStop;

  // Unified Walkthrough Route Polyline
  useEffect(() => {
    const group = walkthroughRouteLayerRef.current;
    const map = mapInstanceRef.current;
    if (!group) return;
    group.clearLayers();

    if (activeAdventure && activeTrailStories.length > 0) {
      const coords: [number, number][] = activeTrailStories.map((story) => [story.lat, story.lon]);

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
  }, [
    activeAdventure,
    activeTrailStories,
    tourActive,
    activeTour,
    activeTourStops,
    walkthroughRouteLayerRef,
    mapInstanceRef,
    hasExplicitInitialViewportRef,
  ]);

  // Sync geocoded BGS Onshore Boreholes layer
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
        : `<br/><a href="https://www.bgs.ac.uk/information-hub/borehole-records/" target="_blank" rel="noopener noreferrer" style="color:${ARCHIVAL_PALETTE.blueBrick};font-weight:600;text-decoration:underline;">Request via BGS GeoRecords ↗</a>`;
      marker.bindPopup?.(
        `<div style="font-family:Inter,system-ui,sans-serif;font-size:12px;line-height:1.4;"><strong>${bh.id} (${bh.year})</strong><br/>${bh.series}<br/><span style="color:${ARCHIVAL_PALETTE.inkSecondary};">${bh.depthLabel}</span>${scanLink}</div>`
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
  }, [
    showBoreholes,
    filteredBoreholes,
    isPrinting,
    boreholesLayerRef,
    boreholeMarkersByIdRef,
    pendingOverlayPopupIdRef,
    mapInstanceRef,
    setLiveStatus,
  ]);

  // Sync geocoded Statutory Heritage Designations layer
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
  }, [
    showStatutoryHeritage,
    filteredStatutoryHeritage,
    isPrinting,
    statutoryHeritageLayerRef,
    statutoryHeritageMarkersByIdRef,
    pendingOverlayPopupIdRef,
    mapInstanceRef,
    setLiveStatus,
  ]);

  // Sync interactive Measure Tool geometry (draggable vertices, segment labels & rubber-band preview)
  useEffect(() => {
    const group = measureLayerRef.current;
    const map = mapInstanceRef.current;
    if (!group) return;
    group.clearLayers();
    if (measureMode === 'off' || measurePoints.length === 0) return;

    const isClosedPolygon = measureMode === 'area' && measurePoints.length >= 3;

    if (isClosedPolygon && typeof L.polygon === 'function') {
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

    // Per-segment length badges on segment midpoints
    const segments = computeMeasureSegments(measurePoints, isClosedPolygon);
    for (const seg of segments) {
      if (typeof L.circleMarker === 'function') {
        L.circleMarker(seg.midpoint, {
          radius: 1,
          opacity: 0,
          fillOpacity: 0,
          interactive: false,
        })
          .bindTooltip(seg.label, {
            permanent: true,
            direction: 'center',
            className: 'measure-segment-tooltip',
          })
          .addTo(group);
      }
    }

    // Draggable numbered vertex handles
    measurePoints.forEach(([lat, lon], idx) => {
      if (typeof L.marker === 'function' && typeof L.divIcon === 'function') {
        const vertexIcon = L.divIcon({
          className: 'measure-vertex-handle',
          html: `<div style="width:24px;height:24px;border-radius:9999px;background:${ARCHIVAL_PALETTE.potteriesBrick};color:#FFFFFF;border:2px solid #FFFFFF;box-shadow:0 1px 4px rgba(30,28,26,0.4);display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;font-family:ui-monospace,monospace;cursor:grab;">${idx + 1}</div>`,
          iconSize: [24, 24],
          iconAnchor: [12, 12],
        });
        const vertexMarker = L.marker([lat, lon], {
          icon: vertexIcon,
          draggable: Boolean(onUpdateMeasurePoint),
          keyboard: true,
          title: `Measure vertex ${idx + 1} (drag to adjust)`,
          alt: `Measure vertex ${idx + 1}`,
          zIndexOffset: 750,
        });
        vertexMarker.on('click', (ev) => {
          L.DomEvent?.stopPropagation?.(ev as unknown as Event);
        });
        if (onUpdateMeasurePoint) {
          vertexMarker.on('dragstart', () => {
            if (measureDragSuppressRef) {
              measureDragSuppressRef.current = true;
            }
          });
          vertexMarker.on('dragend', () => {
            const nextLatLng = vertexMarker.getLatLng?.();
            if (nextLatLng) {
              onUpdateMeasurePoint(idx, [nextLatLng.lat, nextLatLng.lng]);
            }
            if (measureDragSuppressRef) {
              window.setTimeout(() => {
                measureDragSuppressRef.current = false;
              }, 0);
            }
          });
        }
        vertexMarker.addTo(group);
      } else if (typeof L.circleMarker === 'function') {
        L.circleMarker([lat, lon], {
          radius: 5,
          color: '#FFFFFF',
          weight: 2,
          fillColor: ARCHIVAL_PALETTE.potteriesBrick,
          fillOpacity: 1,
        }).addTo(group);
      }
    });

    // Desktop rubber-band preview line from last vertex to cursor
    if (!map || typeof map.on !== 'function' || typeof L.polyline !== 'function') return;
    let previewLine: L.Polyline | null = null;
    let closingPreviewLine: L.Polyline | null = null;
    const lastPt = measurePoints[measurePoints.length - 1];
    const firstPt = measurePoints[0];

    const clearPreview = () => {
      if (previewLine) {
        group.removeLayer?.(previewLine);
        previewLine = null;
      }
      if (closingPreviewLine) {
        group.removeLayer?.(closingPreviewLine);
        closingPreviewLine = null;
      }
    };

    const handleMouseMove = (ev: L.LeafletMouseEvent) => {
      if (!ev?.latlng) return;
      const cursor: [number, number] = [ev.latlng.lat, ev.latlng.lng];
      if (!previewLine) {
        previewLine = L.polyline([lastPt, cursor], {
          color: ARCHIVAL_PALETTE.potteriesBrick,
          weight: 2,
          opacity: 0.65,
          dashArray: '4 6',
          interactive: false,
        }).addTo(group);
      } else {
        previewLine.setLatLngs?.([lastPt, cursor]);
      }
      if (measureMode === 'area' && measurePoints.length >= 2) {
        if (!closingPreviewLine) {
          closingPreviewLine = L.polyline([cursor, firstPt], {
            color: ARCHIVAL_PALETTE.potteriesBrick,
            weight: 1.5,
            opacity: 0.45,
            dashArray: '4 6',
            interactive: false,
          }).addTo(group);
        } else {
          closingPreviewLine.setLatLngs?.([cursor, firstPt]);
        }
      }
    };

    map.on('mousemove', handleMouseMove);
    map.on('mouseout', clearPreview);

    return () => {
      map.off?.('mousemove', handleMouseMove);
      map.off?.('mouseout', clearPreview);
      clearPreview();
    };
  }, [
    measureMode,
    measurePoints,
    measureLayerRef,
    mapInstanceRef,
    onUpdateMeasurePoint,
    measureDragSuppressRef,
  ]);

  const geoJsonLayersRef = useRef<Map<string, MountedGeoJsonOverlayEntry>>(new Map());
  const spotlightLandmarkIdRef = useRef(spotlightLandmarkId);
  spotlightLandmarkIdRef.current = spotlightLandmarkId;

  // Sync BGS Geology, EA LiDAR/Flood WMS & ArcGIS GeoJSON overlays via shared helpers
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    const effectiveOverlayIds = isOnline && tileMode !== 'local' ? activeWmsIds : [];
    syncWmsOverlays(map, effectiveOverlayIds, wmsLayersRef, {
      onTileLoad: (id) => clearTileError(`wms-${id}`),
      onTileError: (id, label) => recordTileError(`wms-${id}`, label),
      onRemoved: (id) => clearTileError(`wms-${id}`),
    });
    syncGeoJsonOverlays(map, effectiveOverlayIds, geoJsonLayersRef, {
      onLayerLoad: (id) => clearTileError(`geojson-${id}`),
      onLayerError: (id, label) => recordTileError(`geojson-${id}`, label),
      onRemoved: (id) => clearTileError(`geojson-${id}`),
    });
  }, [
    activeWmsIds,
    isOnline,
    tileMode,
    recordTileError,
    clearTileError,
    mapInstanceRef,
    wmsLayersRef,
  ]);

  useEffect(() => {
    return () => {
      const map = mapInstanceRef.current;
      if (map) {
        syncGeoJsonOverlays(map, [], geoJsonLayersRef);
      } else {
        for (const entry of geoJsonLayersRef.current.values()) {
          entry.controller.abort();
        }
        geoJsonLayersRef.current.clear();
      }
    };
  }, [mapInstanceRef]);

  // Sync Trent Terrace corridor footprint lines (private #private/962 mode only)
  useEffect(() => {
    const group = outlineLayerRef.current;
    if (!group) return;
    group.clearLayers();
    if (!showTerraceOutline || !includePrivate962) return;

    for (const outline of CORRIDOR_HIGHLIGHTS) {
      L.polyline(outline.coordinates, {
        color: outline.color,
        weight: 6,
        opacity: 0.85,
      })
        .bindTooltip(outline.label, { sticky: true })
        .addTo(group);
    }
  }, [showTerraceOutline, includePrivate962, outlineLayerRef]);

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
      !tourActive &&
      Boolean(
        map &&
          typeof map.latLngToLayerPoint === 'function' &&
          typeof map.layerPointToLatLng === 'function'
      );

    const tourStopsByLandmarkId = new Map<string, number[]>();
    if (tourActive) {
      activeTourStops.forEach((stop, idx) => {
        const list = tourStopsByLandmarkId.get(stop.landmarkId) ?? [];
        list.push(idx);
        tourStopsByLandmarkId.set(stop.landmarkId, list);
      });
    }

    const buildLandmarkMarkerMeta = (landmark: MapLandmark) => {
      const isSelected = landmark.id === activeSelectedId;
      const isRovingTarget = landmark.id === rovingMarkerIdRef.current;
      const trailInfo =
        selectedTrailId && !tourActive ? trailStoryByLandmarkId.get(landmark.id) : undefined;
      const trailStops =
        selectedTrailId && !tourActive ? trailStopsByLandmarkId?.get(landmark.id) : undefined;
      const tourStopIndices = tourActive ? tourStopsByLandmarkId.get(landmark.id) : undefined;
      const activeTourStopIdx =
        tourStopIndices && tourStopIndices.length > 0
          ? tourStopIndices.includes(tourStepIndex)
            ? tourStepIndex
            : tourStopIndices[0]
          : undefined;
      const tourStopNumber =
        activeTourStopIdx !== undefined
          ? activeTourStops[activeTourStopIdx]?.stepNumber
          : undefined;
      const extraStopNumbers =
        tourStopIndices && tourStopIndices.length > 1
          ? tourStopIndices.map((idx) => activeTourStops[idx].stepNumber)
          : trailStops && trailStops.length > 1
            ? trailStops.map((stop) => stop.stopNumber)
            : undefined;
      const stopNumber = tourStopNumber ?? trailInfo?.stopNumber;
      const accentColor = tourStopNumber ? activeTour.routeColor : activeAdventure?.accentColor;
      const spotted = trailInfo ? spottedIdsRef.current.has(trailInfo.story.id) : false;
      const currentUserLocation = userLocationRef.current;
      const walk = currentUserLocation
        ? getWalkingDistanceFromOrigin(currentUserLocation, landmark.lat, landmark.lon)
        : (LANDMARK_WALK_BY_ID.get(landmark.id) ??
          getWalkingDistanceFromHome(landmark.lat, landmark.lon));
      const plainDist = formatPlainDistance(walk.meters);
      const walkText = currentUserLocation ? `${plainDist} from you` : plainDist;
      const otherStops = (extraStopNumbers ?? []).filter((n) => n !== stopNumber);
      const stopPrefix = stopNumber
        ? otherStops.length > 0
          ? `Stop ${stopNumber} (also Stop ${otherStops.join(', ')}): `
          : `Stop ${stopNumber}: `
        : '';
      const tooltipLabel = stopNumber
        ? `${stopPrefix}${landmark.shortTitle} · ${walkText}`
        : `${landmark.shortTitle} (${landmark.era}) · ${walkText}`;
      const zIndexOffset = isSelected ? 500 : landmark.isTarget ? 300 : 100;
      const createIcon = () =>
        stopNumber && accentColor
          ? createNumberedStopIcon(stopNumber, accentColor, isSelected, spotted)
          : createPinIcon(landmark, isSelected);
      return {
        isSelected,
        isRovingTarget,
        trailInfo,
        stopNumber,
        extraStopNumbers,
        trailAccentColor: accentColor,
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
      const isSpotlighted = Boolean(spotlightLandmarkId && spotlightLandmarkId === landmark.id);
      const marker = L.marker(coords, {
        icon: meta.createIcon(),
        title: meta.stopNumber ? `Stop ${meta.stopNumber}: ${landmark.title}` : landmark.title,
        alt: landmark.title,
        keyboard: false,
        zIndexOffset: meta.zIndexOffset,
        opacity: isSpotlighted ? 0 : 1,
      });

      if (!isSpotlighted) {
        marker.bindTooltip(meta.tooltipLabel, {
          direction: 'top',
          offset: [0, -24],
        });
      }

      const selectLandmarkNode = () => {
        if (tourActiveRef.current && onSelectTourStopRef.current) {
          const matchingIndices: number[] = [];
          activeTourStopsRef.current.forEach((s, idx) => {
            if (s.landmarkId === landmark.id) matchingIndices.push(idx);
          });
          if (matchingIndices.length > 0) {
            const targetIdx = matchingIndices.includes(tourStepIndexRef.current)
              ? tourStepIndexRef.current
              : matchingIndices[0];
            updateRovingMarkerId(landmark.id);
            onSelectTourStopRef.current(targetIdx);
            setLiveStatus(
              `Stop ${activeTourStopsRef.current[targetIdx].stepNumber}: ${landmark.title} (${landmark.era}).`
            );
            onPinSelectRef.current?.(landmark);
            return;
          }
        }
        setSelectedId(landmark.id);
        updateRovingMarkerId(landmark.id);
        setRailMode('landmark');
        setLiveStatus(`Selected ${landmark.title} (${landmark.era}). Details updated.`);
        onPinSelectRef.current?.(landmark);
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
        trailStopNumber: meta.stopNumber,
        extraStopNumbers: meta.extraStopNumbers,
      });

      markerByIdRef.current.set(landmark.id, {
        marker,
        landmark,
        lat: coords[0],
        lon: coords[1],
        tooltipLabel: meta.tooltipLabel,
        trailStopNumber: meta.stopNumber,
        extraStopNumbers: meta.extraStopNumbers,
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
        existing.trailStopNumber !== meta.stopNumber ||
        existing.trailAccentColor !== meta.trailAccentColor ||
        existing.spotted !== meta.spotted ||
        existing.isSelected !== meta.isSelected;
      if (iconChanged) {
        existing.marker.setIcon(meta.createIcon());
        existing.marker.setZIndexOffset(meta.zIndexOffset);
        existing.trailStopNumber = meta.stopNumber;
        existing.extraStopNumbers = meta.extraStopNumbers;
        existing.trailAccentColor = meta.trailAccentColor;
        existing.storyId = meta.trailInfo?.story.id;
        existing.spotted = meta.spotted;
        existing.isSelected = meta.isSelected;
      } else {
        existing.extraStopNumbers = meta.extraStopNumbers;
      }

      if (existing.tooltipLabel !== meta.tooltipLabel) {
        existing.marker.setTooltipContent?.(meta.tooltipLabel);
        existing.tooltipLabel = meta.tooltipLabel;
      }

      syncMarkerA11y(existing.marker, landmark, {
        isSelected: meta.isSelected,
        isRovingTarget: meta.isRovingTarget,
        trailStopNumber: meta.stopNumber,
        extraStopNumbers: meta.extraStopNumbers,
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
        const activeSpotlightId = spotlightLandmarkId;
        const coincidentCandidates = activeSpotlightId
          ? projected.filter((pin) => pin.id !== activeSpotlightId)
          : projected;
        if (activeSpotlightId) {
          const spotlightPin = projected.find((pin) => pin.id === activeSpotlightId);
          if (spotlightPin) {
            desiredLandmarks.set(spotlightPin.item.id, { landmark: spotlightPin.item });
          }
        }
        const { coincidentGroups, standalonePins } = findCoincidentPinGroups(
          coincidentCandidates,
          5
        );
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
        const activeSpotlightId = spotlightLandmarkId;
        const clusterCandidates = activeSpotlightId
          ? projected.filter((pin) => pin.id !== activeSpotlightId)
          : projected;
        if (activeSpotlightId) {
          const spotlightPin = projected.find((pin) => pin.id === activeSpotlightId);
          if (spotlightPin) {
            desiredLandmarks.set(spotlightPin.item.id, { landmark: spotlightPin.item });
          }
        }
        const nodes = clusterProjectedPins(clusterCandidates, radius);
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
              color: ARCHIVAL_PALETTE.inkSecondary,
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
    trailStopsByLandmarkId,
    trailStoryByLandmarkId,
    activeAdventure,
    tourActive,
    activeTour,
    activeTourStops,
    tourStepIndex,
    mapZoom,
    expandedClusterId,
    spotlightLandmarkId,
    updateRovingMarkerId,
    markersLayerRef,
    spiderfyLayerRef,
    mapInstanceRef,
    mountedInteractiveNodesRef,
    clusterByLandmarkIdRef,
    selectedIdRef,
    rovingMarkerIdRef,
    spottedIdsRef,
    measureModeRef,
    mapZoomRef,
    markerByIdRef,
    clusterMarkerByIdRef,
    prevSpiderfyKeyRef,
    prevSelectedIdRef,
    setExpandedClusterId,
    setSelectedId,
    setRailMode,
    setLiveStatus,
  ]);

  // Update mounted landmark marker tooltips in place on GPS location updates without reclustering
  useEffect(() => {
    if (isPrinting) return;
    for (const entry of markerByIdRef.current.values()) {
      const { landmark } = entry;
      const trailInfo = selectedTrailId ? trailStoryByLandmarkId.get(landmark.id) : undefined;
      const trailStops = selectedTrailId ? trailStopsByLandmarkId?.get(landmark.id) : undefined;
      const walk = userLocation
        ? getWalkingDistanceFromOrigin(userLocation, landmark.lat, landmark.lon)
        : (LANDMARK_WALK_BY_ID.get(landmark.id) ??
          getWalkingDistanceFromHome(landmark.lat, landmark.lon));
      const plainDist = formatPlainDistance(walk.meters);
      const walkText = userLocation ? `${plainDist} from you` : plainDist;
      const otherStops =
        trailInfo && trailStops && trailStops.length > 1
          ? trailStops.map((s) => s.stopNumber).filter((n) => n !== trailInfo.stopNumber)
          : [];
      const nextTooltipLabel = trailInfo
        ? otherStops.length > 0
          ? `Stop ${trailInfo.stopNumber} (also Stop ${otherStops.join(', ')}): ${landmark.shortTitle} · ${walkText}`
          : `Stop ${trailInfo.stopNumber}: ${landmark.shortTitle} · ${walkText}`
        : `${landmark.shortTitle} (${landmark.era}) · ${walkText}`;
      if (entry.tooltipLabel !== nextTooltipLabel) {
        entry.marker.setTooltipContent?.(nextTooltipLabel);
        entry.tooltipLabel = nextTooltipLabel;
      }
    }
  }, [
    userLocation,
    isPrinting,
    selectedTrailId,
    trailStopsByLandmarkId,
    trailStoryByLandmarkId,
    markerByIdRef,
  ]);

  // Update only previously-selected and newly-selected markers in place on selection change
  useEffect(() => {
    if (isPrinting) return;
    const prevId = prevSelectedIdRef.current;
    const nextId = selectedLandmarkId;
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
          extraStopNumbers: prevEntry.extraStopNumbers,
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
        extraStopNumbers: nextEntry.extraStopNumbers,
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
  }, [
    selectedLandmarkId,
    isPrinting,
    prevSelectedIdRef,
    markerByIdRef,
    spottedIdsRef,
    rovingMarkerIdRef,
    clusterByLandmarkIdRef,
  ]);

  // Targeted Stamp Book update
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
  }, [spottedIds, selectedTrailId, isPrinting, markerByIdRef]);

  // Sync 1931–1937 Britain from Above oblique aerial camera viewpoints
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
  }, [
    showAerialViews,
    isPrinting,
    openPlateByFilename,
    aerialLayerRef,
    mapInstanceRef,
    setLiveStatus,
  ]);

  // Story-to-Map hollow outer amber spotlight ring (unobstructed center, no overlapping pill)
  useEffect(() => {
    // Re-sync hidden pin opacity and tooltip suppression whenever markers rebuild on zoom/filter/trail/cluster changes
    void mapZoom;
    void filteredLandmarks;
    void selectedTrailId;
    void expandedClusterId;
    const map = mapInstanceRef.current;
    if (!map || isPrinting) return;

    if (!spotlightLayerRef.current && typeof L.layerGroup === 'function') {
      spotlightLayerRef.current = L.layerGroup().addTo(map);
    }
    const group = spotlightLayerRef.current;
    if (!group) return;
    group.clearLayers();

    // Restore opacity and tooltips on all landmark & cluster markers, then hide the
    // spotlighted pin and any neighboring pins or cluster badges within 64px so historic
    // building footprints and map lettering inside the 96x96px ring stay 100% unobstructed.
    const spotlightLandmark = spotlightLandmarkId ? LANDMARK_BY_ID.get(spotlightLandmarkId) : null;
    const spotlightPt =
      spotlightLandmark && typeof map.latLngToLayerPoint === 'function'
        ? map.latLngToLayerPoint([spotlightLandmark.lat, spotlightLandmark.lon])
        : null;
    const SPOTLIGHT_CLEAR_RADIUS_PX = 64;

    for (const [id, entry] of markerByIdRef.current.entries()) {
      const isTarget = Boolean(spotlightLandmarkId && id === spotlightLandmarkId);
      let isWithinSpotlightRing = isTarget;
      if (!isWithinSpotlightRing && spotlightPt && typeof map.latLngToLayerPoint === 'function') {
        const markerLatLng = entry.marker.getLatLng?.();
        const candidateLandmark = markerLatLng ? null : LANDMARK_BY_ID.get(id);
        const pt = markerLatLng
          ? map.latLngToLayerPoint(markerLatLng)
          : candidateLandmark
            ? map.latLngToLayerPoint([candidateLandmark.lat, candidateLandmark.lon])
            : null;
        if (
          pt &&
          Math.hypot(pt.x - spotlightPt.x, pt.y - spotlightPt.y) < SPOTLIGHT_CLEAR_RADIUS_PX
        ) {
          isWithinSpotlightRing = true;
        }
      }
      entry.marker.setOpacity?.(isWithinSpotlightRing ? 0 : 1);
      if (isWithinSpotlightRing) {
        entry.marker.closeTooltip?.();
        entry.marker.unbindTooltip?.();
      } else if (!entry.marker.getTooltip?.()) {
        entry.marker.bindTooltip?.(entry.tooltipLabel, {
          direction: 'top',
          offset: [0, -24],
        });
      }
    }

    for (const entry of clusterMarkerByIdRef.current.values()) {
      let isClusterWithinSpotlight = false;
      if (spotlightPt && typeof map.latLngToLayerPoint === 'function') {
        const markerLatLng = entry.marker.getLatLng?.();
        const pt = markerLatLng
          ? map.latLngToLayerPoint(markerLatLng)
          : map.latLngToLayerPoint([entry.lat, entry.lon]);
        if (
          pt &&
          Math.hypot(pt.x - spotlightPt.x, pt.y - spotlightPt.y) < SPOTLIGHT_CLEAR_RADIUS_PX
        ) {
          isClusterWithinSpotlight = true;
        }
      }
      entry.marker.setOpacity?.(isClusterWithinSpotlight ? 0 : 1);
      if (isClusterWithinSpotlight) {
        entry.marker.closeTooltip?.();
        entry.marker.unbindTooltip?.();
      } else if (!entry.marker.getTooltip?.()) {
        entry.marker.bindTooltip?.(entry.tooltipLabel, {
          direction: 'top',
          offset: [0, -22],
        });
      }
    }

    if (!spotlightLandmarkId || !spotlightLandmark) return;
    const landmark = spotlightLandmark;
    if (typeof L.marker !== 'function' || typeof L.divIcon !== 'function') return;

    const spotlightIcon = L.divIcon({
      className: 'leek962-map-spotlight-host',
      html: '<div class="leek962-map-spotlight-wrap" data-testid="map-spotlight-ring" aria-hidden="true"><span class="leek962-map-spotlight-pulse"></span><span class="leek962-map-spotlight-ring"></span></div>',
      iconSize: [96, 96],
      iconAnchor: [48, 48],
    });

    L.marker([landmark.lat, landmark.lon], {
      icon: spotlightIcon,
      interactive: false,
      keyboard: false,
      zIndexOffset: 900,
    }).addTo(group);

    return () => {
      group.clearLayers();
      for (const entry of markerByIdRef.current.values()) {
        entry.marker.setOpacity?.(1);
        if (!entry.marker.getTooltip?.()) {
          entry.marker.bindTooltip?.(entry.tooltipLabel, {
            direction: 'top',
            offset: [0, -24],
          });
        }
      }
      for (const entry of clusterMarkerByIdRef.current.values()) {
        entry.marker.setOpacity?.(1);
        if (!entry.marker.getTooltip?.()) {
          entry.marker.bindTooltip?.(entry.tooltipLabel, {
            direction: 'top',
            offset: [0, -22],
          });
        }
      }
    };
  }, [
    spotlightLandmarkId,
    isPrinting,
    mapInstanceRef,
    markerByIdRef,
    clusterMarkerByIdRef,
    spotlightLayerRef,
    mapZoom,
    filteredLandmarks,
    selectedTrailId,
    expandedClusterId,
  ]);
}
