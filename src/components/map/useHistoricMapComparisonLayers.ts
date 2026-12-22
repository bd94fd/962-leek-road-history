import L from 'leaflet';
import { type RefObject, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ALL_MAP_LAYERS,
  LOCAL_MAP_PLATES,
  type LocalMapPlate,
  type MapComparisonLayerId,
} from '../../data/mapData';
import {
  COMPARISON_BASE_PANE,
  COMPARISON_HISTORIC_PANE,
  isPlateBoundsIntersectingMap,
  type MountedManagedLayerHandle,
  mountManagedMapLayer,
  resolveLocalPlateForPoint,
} from '../../utils/leafletLayerHelper';
import { prefersReducedMotion } from '../../utils/motion';
import {
  applySplitClipToLayer,
  type ComparisonMode,
  clearHistoricLayerClip,
  type HistoricOverlayInstance,
  type SpyglassLensCoords,
  setHistoricLayerOpacity,
} from '../../utils/splitClip';

function getLocalOnlyPlateForLayer(layerId: MapComparisonLayerId): LocalMapPlate | null {
  const def = ALL_MAP_LAYERS.find((l) => l.id === layerId);
  if (!def || def.url) return null;
  return LOCAL_MAP_PLATES[layerId] ?? null;
}

function getExclusivePlateForLayers(
  historicLayerId: MapComparisonLayerId,
  baseLayerId: MapComparisonLayerId
): LocalMapPlate | null {
  for (const id of [historicLayerId, baseLayerId]) {
    const plate = LOCAL_MAP_PLATES[id];
    if (plate?.sheetMode === 'exclusive' && plate.sheets && plate.sheets.length > 1) {
      return plate;
    }
  }
  return null;
}

interface UseHistoricMapComparisonLayersOptions {
  isPrinting: boolean;
  mapInstanceRef: RefObject<L.Map | null>;
  baseTileRef: RefObject<HistoricOverlayInstance | null>;
  historicTileRef: RefObject<HistoricOverlayInstance | null>;
  baseLayerId: MapComparisonLayerId;
  setBaseLayerId: (id: MapComparisonLayerId) => void;
  historicLayerId: MapComparisonLayerId;
  setHistoricLayerId: (id: MapComparisonLayerId) => void;
  tileMode: 'live' | 'local';
  avifSupport: boolean | null;
  avifSupportRef: RefObject<boolean | null>;
  comparisonMode: ComparisonMode;
  comparisonModeRef: RefObject<ComparisonMode>;
  historicOpacity: number;
  historicOpacityRef: RefObject<number>;
  splitPercent: number;
  splitPercentRef: RefObject<number>;
  spyglassLens: SpyglassLensCoords;
  spyglassLensRef: RefObject<SpyglassLensCoords>;
  isHistoricVisible: boolean;
  mapViewport: { lat: number; lon: number; zoom: number };
  recordTileError: (key: string, label: string) => void;
  clearTileError: (key: string) => void;
  setLiveStatus: (status: string) => void;
}

export function useHistoricMapComparisonLayers({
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
}: UseHistoricMapComparisonLayersOptions) {
  const [activePlateSheetIndex, setActivePlateSheetIndex] = useState<number>(0);
  const [offViewportPlate, setOffViewportPlate] = useState<LocalMapPlate | null>(null);
  const [fallbackLocalSlots, setFallbackLocalSlots] = useState<{
    base: boolean;
    historic: boolean;
  }>({ base: false, historic: false });
  const managedHandlesRef = useRef<WeakMap<object, MountedManagedLayerHandle>>(new WeakMap());

  useEffect(() => {
    void historicLayerId;
    void baseLayerId;
    setActivePlateSheetIndex(0);
    setFallbackLocalSlots({ base: false, historic: false });
  }, [historicLayerId, baseLayerId]);

  useEffect(() => {
    if (tileMode === 'live') {
      setFallbackLocalSlots({ base: false, historic: false });
    }
  }, [tileMode]);

  const activeExclusivePlate = useMemo(
    () => getExclusivePlateForLayers(historicLayerId, baseLayerId),
    [historicLayerId, baseLayerId]
  );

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
    [historicTileRef, mapInstanceRef, comparisonModeRef, splitPercentRef, spyglassLensRef]
  );

  const unmountComparisonLayer = useCallback(
    (
      layerRef: { current: HistoricOverlayInstance | null },
      errorKey: string,
      options?: { slot?: 'base' | 'historic'; map?: L.Map | null }
    ) => {
      const existingHandle = managedHandlesRef.current.get(layerRef);
      if (existingHandle) {
        if (options?.slot === 'historic' && layerRef.current) {
          clearHistoricLayerClip(layerRef.current);
        }
        existingHandle.remove();
        managedHandlesRef.current.delete(layerRef);
        layerRef.current = null;
      } else if (layerRef.current) {
        if (options?.slot === 'historic') clearHistoricLayerClip(layerRef.current);
        options?.map?.removeLayer(layerRef.current);
        layerRef.current = null;
      }
      clearTileError(errorKey);
    },
    [clearTileError]
  );

  const mountComparisonLayer = useCallback(
    (
      slot: 'base' | 'historic',
      layerId: MapComparisonLayerId,
      map: L.Map,
      layerRef: { current: HistoricOverlayInstance | null },
      visible = true,
      errorKey: string = slot
    ) => {
      unmountComparisonLayer(layerRef, errorKey, { slot, map });
      if (!visible) return;

      const layerDef = ALL_MAP_LAYERS.find((l) => l.id === layerId) ?? ALL_MAP_LAYERS[0];
      if ((!layerDef.url || tileMode === 'local') && avifSupportRef.current === null) {
        return;
      }

      const effectiveOpacity =
        slot === 'base'
          ? 1
          : comparisonModeRef.current === 'split' ||
              comparisonModeRef.current === 'spyglass' ||
              comparisonModeRef.current === 'side-by-side'
            ? 1
            : historicOpacityRef.current / 100;

      const paneName = slot === 'base' ? COMPARISON_BASE_PANE : COMPARISON_HISTORIC_PANE;
      const handle = mountManagedMapLayer(layerId, {
        map,
        pane: paneName,
        opacity: effectiveOpacity,
        forceLocal: tileMode === 'local',
        preferAvif: () => avifSupportRef.current,
        sheetIndex: activePlateSheetIndex,
        tileErrorThreshold: 3,
        sendToBack: slot === 'base',
        onTileLoad: () => {
          clearTileError(errorKey);
          setFallbackLocalSlots((prev) => (prev[slot] ? { ...prev, [slot]: false } : prev));
        },
        onFallbackToLocal: () => {
          recordTileError(errorKey, layerDef.label);
          setFallbackLocalSlots((prev) => (prev[slot] ? prev : { ...prev, [slot]: true }));
        },
        onMounted: (mountedLayer) => {
          layerRef.current = mountedLayer as HistoricOverlayInstance;
          if (slot === 'historic') applyHistoricSplitClip();
        },
      });
      if (handle) {
        managedHandlesRef.current.set(layerRef, handle);
      }
    },
    [
      tileMode,
      activePlateSheetIndex,
      avifSupportRef,
      comparisonModeRef,
      historicOpacityRef,
      recordTileError,
      clearTileError,
      applyHistoricSplitClip,
      unmountComparisonLayer,
    ]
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

  const effectiveBaseLocalPlate = useMemo(
    () =>
      tileMode === 'local' || fallbackLocalSlots.base || !baseLayerDef.url
        ? resolveLocalPlateForPoint(baseLayerId, {
            lat: mapViewport.lat,
            lon: mapViewport.lon,
          })
        : null,
    [
      tileMode,
      fallbackLocalSlots.base,
      baseLayerDef.url,
      baseLayerId,
      mapViewport.lat,
      mapViewport.lon,
    ]
  );
  const effectiveHistoricLocalPlate = useMemo(
    () =>
      tileMode === 'local' || fallbackLocalSlots.historic || !historicLayerDef.url
        ? resolveLocalPlateForPoint(historicLayerId, {
            lat: mapViewport.lat,
            lon: mapViewport.lon,
          })
        : null,
    [
      tileMode,
      fallbackLocalSlots.historic,
      historicLayerDef.url,
      historicLayerId,
      mapViewport.lat,
      mapViewport.lon,
    ]
  );
  const effectiveBaseLocalPlateId = effectiveBaseLocalPlate?.layerId ?? baseLayerId;
  const effectiveHistoricLocalPlateId = effectiveHistoricLocalPlate?.layerId ?? historicLayerId;

  useEffect(() => {
    void effectiveBaseLocalPlateId;
    const map = mapInstanceRef.current;
    if (!map || baseAvifGate === 'pending') return;
    mountComparisonLayer('base', baseLayerId, map, baseTileRef, true);
  }, [
    baseLayerId,
    effectiveBaseLocalPlateId,
    baseAvifGate,
    mapInstanceRef,
    baseTileRef,
    mountComparisonLayer,
  ]);

  useEffect(() => {
    void effectiveHistoricLocalPlateId;
    const map = mapInstanceRef.current;
    if (!map || historicAvifGate === 'pending') return;
    mountComparisonLayer('historic', historicLayerId, map, historicTileRef, isHistoricVisible);
  }, [
    historicLayerId,
    effectiveHistoricLocalPlateId,
    isHistoricVisible,
    historicAvifGate,
    mapInstanceRef,
    historicTileRef,
    mountComparisonLayer,
  ]);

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
  }, [
    comparisonMode,
    historicOpacity,
    splitPercent,
    spyglassLens,
    historicTileRef,
    applyHistoricSplitClip,
  ]);

  // Lock Leaflet pan/zoom interactions while Spyglass lens mode is active so dragging the
  // magnifying lens never accidentally pans or zooms the underlying map.
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;
    const handlers = [
      map.dragging,
      map.scrollWheelZoom,
      map.doubleClickZoom,
      map.touchZoom,
      map.boxZoom,
      map.keyboard,
    ];
    if (comparisonMode === 'spyglass') {
      for (const handler of handlers) {
        handler?.disable?.();
      }
      return () => {
        for (const handler of handlers) {
          handler?.enable?.();
        }
      };
    }
    for (const handler of handlers) {
      handler?.enable?.();
    }
    return undefined;
  }, [comparisonMode, mapInstanceRef]);

  // Keep viewport-anchored Spyglass & Split clip-paths aligned with Leaflet's
  // layer-pane transform during every pan, drag, zoom, viewreset, and resize.
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || (comparisonMode !== 'split' && comparisonMode !== 'spyglass')) {
      return;
    }
    const handleViewportTransform = () => {
      applyHistoricSplitClip();
    };
    const events = ['move', 'zoom', 'moveend', 'zoomend', 'viewreset', 'resize'] as const;
    for (const evt of events) {
      map.on(evt, handleViewportTransform);
    }
    handleViewportTransform();
    return () => {
      for (const evt of events) {
        map.off(evt, handleViewportTransform);
      }
    };
  }, [comparisonMode, mapInstanceRef, applyHistoricSplitClip]);

  const prevAutoFitLayerRef = useRef<string>('');
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || isPrinting) return;
    const localPlate =
      getLocalOnlyPlateForLayer(historicLayerId) ?? getLocalOnlyPlateForLayer(baseLayerId);
    const key = localPlate ? localPlate.layerId : '';
    if (localPlate && key !== prevAutoFitLayerRef.current) {
      prevAutoFitLayerRef.current = key;
      if (
        !isPlateBoundsIntersectingMap(map, localPlate.bounds) &&
        typeof map.fitBounds === 'function'
      ) {
        const targetBounds: L.LatLngBoundsExpression =
          typeof L.latLngBounds === 'function'
            ? L.latLngBounds(localPlate.bounds[0], localPlate.bounds[1])
            : [
                [localPlate.bounds[0][0], localPlate.bounds[0][1]],
                [localPlate.bounds[1][0], localPlate.bounds[1][1]],
              ];
        map.fitBounds(targetBounds, {
          padding: [24, 24],
          animate: !prefersReducedMotion(),
        });
      }
    } else if (!localPlate) {
      prevAutoFitLayerRef.current = '';
    }
  }, [historicLayerId, baseLayerId, isPrinting, mapInstanceRef]);

  useEffect(() => {
    void mapViewport;
    const map = mapInstanceRef.current;
    if (!map || isPrinting) {
      setOffViewportPlate(null);
      return;
    }
    const localPlate =
      (isHistoricVisible ? effectiveHistoricLocalPlate : null) ??
      effectiveBaseLocalPlate ??
      getLocalOnlyPlateForLayer(historicLayerId) ??
      getLocalOnlyPlateForLayer(baseLayerId);
    if (localPlate && !isPlateBoundsIntersectingMap(map, localPlate.bounds)) {
      setOffViewportPlate(localPlate);
    } else {
      setOffViewportPlate(null);
    }
  }, [
    historicLayerId,
    baseLayerId,
    isHistoricVisible,
    effectiveHistoricLocalPlate,
    effectiveBaseLocalPlate,
    mapViewport,
    isPrinting,
    mapInstanceRef,
  ]);

  const activeBaseLayer = useMemo(
    () =>
      ALL_MAP_LAYERS.find((l) => l.id === baseLayerId) ?? ALL_MAP_LAYERS[ALL_MAP_LAYERS.length - 2],
    [baseLayerId]
  );
  const activeHistoricOverlay = useMemo(
    () => ALL_MAP_LAYERS.find((l) => l.id === historicLayerId) ?? ALL_MAP_LAYERS[0],
    [historicLayerId]
  );
  const formatBadge = (layerId: MapComparisonLayerId, shortLabel: string): string => {
    if (tileMode === 'local') {
      const sheetCount = LOCAL_MAP_PLATES[layerId]?.sheets?.length ?? 0;
      if (sheetCount > 0) {
        return `${shortLabel} (${sheetCount} ${sheetCount === 1 ? 'Sheet' : 'Sheets'})`;
      }
    }
    return shortLabel;
  };
  const activeHistoricBadgeLabel = formatBadge(historicLayerId, activeHistoricOverlay.shortLabel);
  const activeBaseBadgeLabel = formatBadge(baseLayerId, activeBaseLayer.shortLabel);

  const handleSwapComparisonLayers = useCallback(() => {
    setHistoricLayerId(baseLayerId);
    setBaseLayerId(historicLayerId);
    setLiveStatus(
      `Swapped comparison layers: ${activeBaseBadgeLabel} and ${activeHistoricBadgeLabel}.`
    );
  }, [
    baseLayerId,
    historicLayerId,
    setBaseLayerId,
    setHistoricLayerId,
    activeBaseBadgeLabel,
    activeHistoricBadgeLabel,
    setLiveStatus,
  ]);

  const handleFitPlateExtent = useCallback(() => {
    const map = mapInstanceRef.current;
    if (!map || !offViewportPlate || typeof map.fitBounds !== 'function') return;
    map.fitBounds(L.latLngBounds(offViewportPlate.bounds[0], offViewportPlate.bounds[1]), {
      padding: [24, 24],
      animate: !prefersReducedMotion(),
    });
    setLiveStatus(`Fitted map view to ${offViewportPlate.label}.`);
  }, [mapInstanceRef, offViewportPlate, setLiveStatus]);

  return {
    activePlateSheetIndex,
    setActivePlateSheetIndex,
    activeExclusivePlate,
    offViewportPlate,
    applyHistoricSplitClip,
    mountComparisonLayer,
    unmountComparisonLayer,
    baseAvifGate,
    activeHistoricOverlay,
    activeHistoricBadgeLabel,
    activeBaseBadgeLabel,
    handleSwapComparisonLayers,
    handleFitPlateExtent,
  };
}
