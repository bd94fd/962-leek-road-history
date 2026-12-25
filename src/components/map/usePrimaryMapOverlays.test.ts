import { render } from '@testing-library/react';
import L from 'leaflet';
import { createElement, useRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { GUIDED_TOURS, MAP_LANDMARKS, type MapLandmark } from '../../data/mapData';
import type { MeasureMode } from './mapLeafletIcons';
import {
  type PrimaryClusterMarkerEntry,
  type PrimaryInteractiveNode,
  type PrimaryLandmarkMarkerEntry,
  usePrimaryMapOverlays,
} from './usePrimaryMapOverlays';

interface SpotlightHarnessProps {
  mockMap: L.Map;
  spotlightGroup: L.LayerGroup;
  markerById: Map<string, PrimaryLandmarkMarkerEntry>;
  targetLandmark: MapLandmark;
  filteredLandmarks: readonly MapLandmark[];
}

function SpotlightHarness({
  mockMap,
  spotlightGroup,
  markerById,
  targetLandmark,
  filteredLandmarks,
}: SpotlightHarnessProps) {
  const mapInstanceRef = useRef<L.Map | null>(mockMap);
  const walkthroughRouteLayerRef = useRef<L.LayerGroup | null>(null);
  const boreholesLayerRef = useRef<L.LayerGroup | null>(null);
  const statutoryHeritageLayerRef = useRef<L.LayerGroup | null>(null);
  const aerialLayerRef = useRef<L.LayerGroup | null>(null);
  const measureLayerRef = useRef<L.LayerGroup | null>(null);
  const outlineLayerRef = useRef<L.LayerGroup | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const spiderfyLayerRef = useRef<L.LayerGroup | null>(null);
  const spotlightLayerRef = useRef<L.LayerGroup | null>(spotlightGroup);
  const wmsLayersRef = useRef(new Map<string, L.TileLayer.WMS>());
  const boreholeMarkersByIdRef = useRef(new Map<string, L.Marker>());
  const statutoryHeritageMarkersByIdRef = useRef(new Map<string, L.Marker>());
  const pendingOverlayPopupIdRef = useRef<string | null>(null);
  const hasExplicitInitialViewportRef = useRef(false);
  const mountedInteractiveNodesRef = useRef<PrimaryInteractiveNode[]>([]);
  const markerByIdRef = useRef(markerById);
  const clusterMarkerByIdRef = useRef(new Map<string, PrimaryClusterMarkerEntry>());
  const clusterByLandmarkIdRef = useRef(
    new Map<string, { id: string; marker: L.Marker; count: number; hasSelected: boolean }>()
  );
  const prevSpiderfyKeyRef = useRef('');
  const prevSelectedIdRef = useRef<string | null>(null);
  const selectedIdRef = useRef(targetLandmark.id);
  const rovingMarkerIdRef = useRef(targetLandmark.id);
  const spottedIdsRef = useRef<ReadonlySet<string>>(new Set());
  const measureModeRef = useRef<MeasureMode>('off');
  const mapZoomRef = useRef(16);

  usePrimaryMapOverlays({
    isPrinting: false,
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
    activeAdventure: undefined,
    activeTrailStories: [],
    trailStoryByLandmarkId: new Map(),
    tourActive: false,
    activeTour: GUIDED_TOURS[0],
    activeTourStops: [],
    tourStepIndex: 0,
    showBoreholes: false,
    filteredBoreholes: [],
    showStatutoryHeritage: false,
    filteredStatutoryHeritage: [],
    showAerialViews: false,
    openPlateByFilename: vi.fn(),
    measureMode: 'off',
    measurePoints: [],
    activeWmsIds: [],
    isOnline: false,
    tileMode: 'local',
    recordTileError: vi.fn(),
    clearTileError: vi.fn(),
    showTerraceOutline: false,
    filteredLandmarks,
    selectedLandmarkId: targetLandmark.id,
    selectedTrailId: null,
    mapZoom: 16,
    expandedClusterId: null,
    setExpandedClusterId: vi.fn(),
    userLocation: null,
    spottedIds: new Set(),
    updateRovingMarkerId: vi.fn(),
    setSelectedId: vi.fn(),
    setRailMode: vi.fn(),
    setLiveStatus: vi.fn(),
    spotlightLandmarkId: targetLandmark.id,
  });
  return null;
}

describe('usePrimaryMapOverlays — spotlight ring clarity', () => {
  it('excludes spotlightLandmarkId from coincidentGroups at zoom 16/17 and hides neighboring pins within 48px', () => {
    const targetLandmark = MAP_LANDMARKS.find((lm) => lm.id === '962-leek-road') as MapLandmark;
    const closeNeighbor: MapLandmark = {
      ...targetLandmark,
      id: 'close-neighbor-pin',
      shortTitle: 'Close Neighbor Pin',
      lat: targetLandmark.lat + 0.0001,
      lon: targetLandmark.lon + 0.0001,
    };
    const farNeighbor: MapLandmark = {
      ...targetLandmark,
      id: 'far-neighbor-pin',
      shortTitle: 'Far Neighbor Pin',
      lat: targetLandmark.lat + 0.01,
      lon: targetLandmark.lon + 0.01,
    };

    const setOpacityCalls = new Map<string, number[]>();
    const unbindCalls = new Map<string, number>();

    const makeMarker = (id: string, lat: number, lon: number) => {
      setOpacityCalls.set(id, []);
      unbindCalls.set(id, 0);
      return {
        getLatLng: () => ({ lat, lng: lon }),
        setOpacity: (opacity: number) => {
          setOpacityCalls.get(id)?.push(opacity);
        },
        setIcon: vi.fn(),
        setZIndexOffset: vi.fn(),
        getElement: () => null,
        openTooltip: vi.fn(),
        closeTooltip: vi.fn(),
        unbindTooltip: () => {
          unbindCalls.set(id, (unbindCalls.get(id) ?? 0) + 1);
        },
        getTooltip: () => null,
        bindTooltip: vi.fn(),
      } as unknown as L.Marker;
    };

    const markerById = new Map<string, PrimaryLandmarkMarkerEntry>([
      [
        targetLandmark.id,
        {
          marker: makeMarker(targetLandmark.id, targetLandmark.lat, targetLandmark.lon),
          landmark: targetLandmark,
          lat: targetLandmark.lat,
          lon: targetLandmark.lon,
          tooltipLabel: targetLandmark.shortTitle,
          isSelected: true,
          spotted: false,
        },
      ],
      [
        closeNeighbor.id,
        {
          marker: makeMarker(closeNeighbor.id, closeNeighbor.lat, closeNeighbor.lon),
          landmark: closeNeighbor,
          lat: closeNeighbor.lat,
          lon: closeNeighbor.lon,
          tooltipLabel: closeNeighbor.shortTitle,
          isSelected: false,
          spotted: false,
        },
      ],
      [
        farNeighbor.id,
        {
          marker: makeMarker(farNeighbor.id, farNeighbor.lat, farNeighbor.lon),
          landmark: farNeighbor,
          lat: farNeighbor.lat,
          lon: farNeighbor.lon,
          tooltipLabel: farNeighbor.shortTitle,
          isSelected: false,
          spotted: false,
        },
      ],
    ]);

    const mockMap = {
      latLngToLayerPoint: (latlng: [number, number] | { lat: number; lng: number }) => {
        const lat = Array.isArray(latlng) ? latlng[0] : latlng.lat;
        const lon = Array.isArray(latlng) ? latlng[1] : latlng.lng;
        // 1 degree ~ 100,000px at high zoom: 0.0001 deg -> ~14px (< 48px), 0.01 deg -> ~1414px (> 48px)
        return L.point((lon - targetLandmark.lon) * 100000, (lat - targetLandmark.lat) * 100000);
      },
      layerPointToLatLng: (pt: L.Point) =>
        L.latLng(targetLandmark.lat + pt.y / 100000, targetLandmark.lon + pt.x / 100000),
      getZoom: () => 16,
      addLayer: vi.fn(),
      removeLayer: vi.fn(),
    } as unknown as L.Map;

    const spotlightGroup = {
      clearLayers: vi.fn(),
      addLayer: vi.fn(),
      addTo: vi.fn(),
    } as unknown as L.LayerGroup;

    render(
      createElement(SpotlightHarness, {
        mockMap,
        spotlightGroup,
        markerById,
        targetLandmark,
        filteredLandmarks: [targetLandmark, closeNeighbor, farNeighbor],
      })
    );

    // Target spotlight pin AND close neighbor (< 48px) must be hidden (opacity 0, tooltip unbound)
    expect(setOpacityCalls.get(targetLandmark.id)?.at(-1)).toBe(0);
    expect(setOpacityCalls.get(closeNeighbor.id)?.at(-1)).toBe(0);
    expect(unbindCalls.get(closeNeighbor.id)).toBeGreaterThanOrEqual(1);

    // Far neighbor (> 48px) must remain visible (opacity 1)
    expect(setOpacityCalls.get(farNeighbor.id)?.at(-1)).toBe(1);
    expect(unbindCalls.get(farNeighbor.id)).toBe(0);
  });
});
