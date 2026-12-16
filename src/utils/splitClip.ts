import type L from 'leaflet';

export type HistoricOverlayInstance = L.TileLayer | L.ImageOverlay | L.LayerGroup;

function isLayerGroupLike(layer: unknown): layer is L.LayerGroup {
  return (
    typeof layer === 'object' &&
    layer !== null &&
    'eachLayer' in layer &&
    typeof (layer as L.LayerGroup).eachLayer === 'function'
  );
}

function isImageOverlayLike(layer: unknown): layer is L.ImageOverlay {
  return (
    typeof layer === 'object' &&
    layer !== null &&
    'getElement' in layer &&
    typeof (layer as { getElement?: unknown }).getElement === 'function' &&
    typeof (layer as { getContainer?: unknown }).getContainer !== 'function'
  );
}

function isTileLayerLike(layer: unknown): layer is L.TileLayer {
  return (
    typeof layer === 'object' &&
    layer !== null &&
    'getContainer' in layer &&
    typeof (layer as L.TileLayer).getContainer === 'function'
  );
}

/**
 * Clears CSS clip-path on a historic overlay (single TileLayer, ImageOverlay, or multi-sheet LayerGroup).
 */
export function clearHistoricLayerClip(layer: HistoricOverlayInstance | null): void {
  if (!layer) return;
  if (isLayerGroupLike(layer)) {
    layer.eachLayer((child) => {
      clearHistoricLayerClip(child as HistoricOverlayInstance);
    });
    return;
  }
  const el = isTileLayerLike(layer)
    ? layer.getContainer?.()
    : isImageOverlayLike(layer)
      ? layer.getElement?.()
      : null;
  if (el) {
    el.style.clipPath = '';
  }
}

/**
 * Applies opacity to a historic overlay (TileLayer, ImageOverlay, or multi-sheet LayerGroup).
 */
export function setHistoricLayerOpacity(
  layer: HistoricOverlayInstance | null,
  opacity: number
): void {
  if (!layer) return;
  if (isLayerGroupLike(layer)) {
    layer.eachLayer((child) => {
      setHistoricLayerOpacity(child as HistoricOverlayInstance, opacity);
    });
    return;
  }
  if ('setOpacity' in layer && typeof layer.setOpacity === 'function') {
    layer.setOpacity(opacity);
  }
}

/**
 * Applies split-curtain CSS clip-path to a historic overlay.
 *
 * - For `L.TileLayer`: writes viewport-derived map-pane layer coordinates onto the tile container.
 * - For `L.ImageOverlay`: computes the polygon in the element's local coordinate space by
 *   subtracting the projected NW corner (`map.latLngToLayerPoint(bounds.getNorthWest())`) so
 *   Leaflet 1.9.4's `transform: translate3d(min.x, min.y, 0)` never shifts the clip edge during
 *   drag, pan, zoom, resize, or tileerror fallback.
 * - For `L.LayerGroup`: recursively clips every child sheet.
 */
export function applySplitClipToLayer(
  layer: HistoricOverlayInstance | null,
  map: L.Map | null,
  comparisonMode: 'fade' | 'split',
  pct: number
): void {
  if (!layer) return;

  if (isLayerGroupLike(layer)) {
    layer.eachLayer((child) => {
      applySplitClipToLayer(child as HistoricOverlayInstance, map, comparisonMode, pct);
    });
    return;
  }

  if (comparisonMode !== 'split') {
    clearHistoricLayerClip(layer);
    return;
  }

  const clampedPct = Math.max(0, Math.min(100, pct));

  if (isImageOverlayLike(layer)) {
    const el = layer.getElement?.();
    if (!el) return;

    if (
      map &&
      typeof map.getSize === 'function' &&
      typeof map.containerPointToLayerPoint === 'function' &&
      typeof map.latLngToLayerPoint === 'function' &&
      typeof layer.getBounds === 'function'
    ) {
      const size = map.getSize();
      const viewNW = map.containerPointToLayerPoint([0, 0]);
      const viewSE = map.containerPointToLayerPoint(size);
      const curtainLayerX = viewNW.x + (viewSE.x - viewNW.x) * (clampedPct / 100);

      const bounds = layer.getBounds();
      const overlayOrigin = map.latLngToLayerPoint(bounds.getNorthWest());

      const localLeft = Math.round(viewNW.x - overlayOrigin.x);
      const localTop = Math.round(viewNW.y - overlayOrigin.y);
      const localRight = Math.round(curtainLayerX - overlayOrigin.x);
      const localBottom = Math.round(viewSE.y - overlayOrigin.y);

      el.style.clipPath = `polygon(${localLeft}px ${localTop}px, ${localRight}px ${localTop}px, ${localRight}px ${localBottom}px, ${localLeft}px ${localBottom}px)`;
    } else {
      el.style.clipPath = `inset(0 ${100 - clampedPct}% 0 0)`;
    }
    return;
  }

  if (isTileLayerLike(layer)) {
    const container = layer.getContainer?.();
    if (!container) return;

    if (
      map &&
      typeof map.getSize === 'function' &&
      typeof map.containerPointToLayerPoint === 'function'
    ) {
      const size = map.getSize();
      const nw = map.containerPointToLayerPoint([0, 0]);
      const se = map.containerPointToLayerPoint(size);
      const clipX = Math.round(nw.x + (se.x - nw.x) * (clampedPct / 100));
      container.style.clipPath = `polygon(${nw.x}px ${nw.y}px, ${clipX}px ${nw.y}px, ${clipX}px ${se.y}px, ${nw.x}px ${se.y}px)`;
    } else {
      container.style.clipPath = `inset(0 ${100 - clampedPct}% 0 0)`;
    }
  }
}
