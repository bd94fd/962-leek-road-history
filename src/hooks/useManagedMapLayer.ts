import type L from 'leaflet';
import { type RefObject, useEffect, useRef } from 'react';
import type { MapComparisonLayerId } from '../data/mapData';
import { type MountedManagedLayerHandle, mountManagedMapLayer } from '../utils/leafletLayerHelper';

export interface UseManagedMapLayerOptions {
  mapRef: RefObject<L.Map | null>;
  layerId: MapComparisonLayerId | null;
  enabled?: boolean;
  pane?: string;
  opacity?: number;
  forceLocal?: boolean;
  /** Pass `null` while AVIF probe is still pending to avoid double-mounting local plates. */
  preferAvif?: boolean | null;
  sheetIndex?: number;
  tileErrorThreshold?: number;
  sendToBack?: boolean;
  onFallbackToLocal?: (layerId: string) => void;
  onTileLoad?: (layerId: string) => void;
  onMounted?: (layer: L.Layer) => void;
}

/**
 * Shared React lifecycle hook wrapping `mountManagedMapLayer` so base and historic
 * Leaflet layers stay cleanly synchronized across HistoricMapTab (left & right panes)
 * and GalleryMapView with zero duplicate mount/fallback/opacity plumbing.
 */
export function useManagedMapLayer({
  mapRef,
  layerId,
  enabled = true,
  pane,
  opacity = 1,
  forceLocal = false,
  preferAvif,
  sheetIndex = 0,
  tileErrorThreshold = 1,
  sendToBack = false,
  onFallbackToLocal,
  onTileLoad,
  onMounted,
}: UseManagedMapLayerOptions): RefObject<MountedManagedLayerHandle | null> {
  const handleRef = useRef<MountedManagedLayerHandle | null>(null);
  const opacityRef = useRef(opacity);
  opacityRef.current = opacity;

  const callbacksRef = useRef({ onFallbackToLocal, onTileLoad, onMounted });
  callbacksRef.current = { onFallbackToLocal, onTileLoad, onMounted };

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !enabled || !layerId) {
      handleRef.current?.remove();
      handleRef.current = null;
      return;
    }
    // Wait for AVIF probe if caller explicitly passes null while probing
    if (preferAvif === null) return;

    const handle = mountManagedMapLayer(layerId, {
      map,
      pane,
      opacity: opacityRef.current,
      forceLocal,
      preferAvif: preferAvif ?? undefined,
      sheetIndex,
      tileErrorThreshold,
      sendToBack,
      onFallbackToLocal: (id) => callbacksRef.current.onFallbackToLocal?.(id),
      onTileLoad: (id) => callbacksRef.current.onTileLoad?.(id),
      onMounted: (layer) => callbacksRef.current.onMounted?.(layer),
    });
    handleRef.current = handle;

    return () => {
      handle?.remove();
      if (handleRef.current === handle) {
        handleRef.current = null;
      }
    };
  }, [
    mapRef,
    layerId,
    enabled,
    pane,
    forceLocal,
    preferAvif,
    sheetIndex,
    tileErrorThreshold,
    sendToBack,
  ]);

  useEffect(() => {
    handleRef.current?.setOpacity(opacity);
  }, [opacity]);

  return handleRef;
}
