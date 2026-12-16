import type { GalleryItem } from '../data/types';

export const ZOOM_STEPS = [1, 1.5, 2, 3, 4] as const;
export const MIN_ZOOM = 1;
export const MAX_ZOOM = 4;
export const LIGHTBOX_MIN_SCALE = MIN_ZOOM;
export const LIGHTBOX_MAX_SCALE = MAX_ZOOM;

export interface LightboxPan {
  x: number;
  y: number;
}

export interface LightboxViewport {
  scale: number;
  x: number;
  y: number;
}

export const INITIAL_VIEWPORT: LightboxViewport = {
  scale: 1,
  x: 0,
  y: 0,
};

export function clampScale(scale: number): number {
  if (!Number.isFinite(scale)) return MIN_ZOOM;
  return Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, Math.round(scale * 100) / 100));
}

export const clampLightboxScale = clampScale;

export function stepZoomIn(currentScale: number): number {
  for (const step of ZOOM_STEPS) {
    if (step > currentScale + 0.01) return step;
  }
  return MAX_ZOOM;
}

export function stepZoomOut(currentScale: number): number {
  for (let i = ZOOM_STEPS.length - 1; i >= 0; i -= 1) {
    if (ZOOM_STEPS[i] < currentScale - 0.01) return ZOOM_STEPS[i];
  }
  return MIN_ZOOM;
}

export function stepLightboxZoom(currentScale: number, direction: 'in' | 'out'): number {
  return direction === 'in' ? stepZoomIn(currentScale) : stepZoomOut(currentScale);
}

/**
 * Clamps pan offsets so the zoomed image stays visible inside the stage bounds
 * and never drifts off-screen.
 */
export function clampPan(
  x: number,
  y: number,
  scale: number,
  stageWidth: number,
  stageHeight: number
): LightboxPan {
  if (scale <= 1 || stageWidth <= 0 || stageHeight <= 0) {
    return { x: 0, y: 0 };
  }
  const maxX = ((scale - 1) * stageWidth) / 2;
  const maxY = ((scale - 1) * stageHeight) / 2;
  return {
    x: Math.max(-maxX, Math.min(maxX, x)),
    y: Math.max(-maxY, Math.min(maxY, y)),
  };
}

export function clampLightboxPan(
  pan: LightboxPan,
  scale: number,
  stageWidth: number,
  stageHeight: number
): LightboxPan {
  return clampPan(pan.x, pan.y, scale, stageWidth, stageHeight);
}

/**
 * Adjusts zoom around a focal point relative to the stage centre.
 */
export function zoomAroundPoint(
  viewport: LightboxViewport,
  nextScaleRaw: number,
  offsetXFromCenter: number,
  offsetYFromCenter: number,
  stageWidth: number,
  stageHeight: number
): LightboxViewport {
  const nextScale = clampScale(nextScaleRaw);
  if (nextScale <= 1) {
    return INITIAL_VIEWPORT;
  }
  const ratio = nextScale / viewport.scale;
  const rawX = offsetXFromCenter - (offsetXFromCenter - viewport.x) * ratio;
  const rawY = offsetYFromCenter - (offsetYFromCenter - viewport.y) * ratio;
  const clamped = clampPan(rawX, rawY, nextScale, stageWidth, stageHeight);
  return { scale: nextScale, x: clamped.x, y: clamped.y };
}

/**
 * Returns the highest-resolution deployed asset URL for Lightbox Download.
 * Uses the deployed full-resolution optimized WebP from `imageVariants.json`
 * (since Cloudflare Pages strips raw `.png`/`.jpg` from `dist/images/`),
 * falling back to `/images/${item.file}` in dev or if variant metadata is absent.
 */
export function getLightboxDownloadUrl(item: GalleryItem): string {
  return item.variant?.full ?? `/images/${item.file}`;
}

export function getLightboxDownloadFilename(item: GalleryItem): string {
  if (item.variant?.full) {
    const baseName = item.file.replace(/\.(?:png|jpe?g)$/i, '');
    return `${baseName}.webp`;
  }
  return item.file;
}
