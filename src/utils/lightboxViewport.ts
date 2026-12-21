import type { GalleryItem } from '../data/types';

const ZOOM_STEPS = [1, 1.5, 2, 3, 4] as const;
export const LIGHTBOX_MIN_SCALE = 1;
export const LIGHTBOX_MAX_SCALE = 4;
export const LIGHTBOX_DEFAULT_BRIGHTNESS = 100;
export const LIGHTBOX_DEFAULT_CONTRAST = 100;
export const LIGHTBOX_MIN_FILTER = 50;
export const LIGHTBOX_MAX_FILTER = 200;

export type LightboxRotation = 0 | 90 | 180 | 270;

export interface LightboxPan {
  x: number;
  y: number;
}

export function stepLightboxRotation(current: LightboxRotation): LightboxRotation {
  return ((current + 90) % 360) as LightboxRotation;
}

/**
 * Builds the CSS transform string for the lightbox stage wrapper.
 * Omits `rotate(0deg)` when rotation is 0 to preserve existing default transform assertions.
 */
export function buildLightboxTransform(
  pan: LightboxPan,
  scale: number,
  rotation: LightboxRotation = 0
): string {
  const base = `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${scale})`;
  return rotation === 0 ? base : `${base} rotate(${rotation}deg)`;
}

/**
 * Builds the CSS filter string for non-destructive archival plate inspection.
 * Returns `undefined` when all settings are at their neutral defaults.
 */
export function buildLightboxFilter(
  brightness: number,
  contrast: number,
  inverted: boolean
): string | undefined {
  const parts: string[] = [];
  if (brightness !== LIGHTBOX_DEFAULT_BRIGHTNESS) {
    parts.push(`brightness(${brightness}%)`);
  }
  if (contrast !== LIGHTBOX_DEFAULT_CONTRAST) {
    parts.push(`contrast(${contrast}%)`);
  }
  if (inverted) {
    parts.push('invert(1)');
  }
  return parts.length > 0 ? parts.join(' ') : undefined;
}

export function clampLightboxScale(scale: number): number {
  if (!Number.isFinite(scale)) return LIGHTBOX_MIN_SCALE;
  return Math.max(LIGHTBOX_MIN_SCALE, Math.min(LIGHTBOX_MAX_SCALE, Math.round(scale * 100) / 100));
}

export function stepLightboxZoom(currentScale: number, direction: 'in' | 'out'): number {
  if (direction === 'in') {
    for (const step of ZOOM_STEPS) {
      if (step > currentScale + 0.01) return step;
    }
    return LIGHTBOX_MAX_SCALE;
  }
  for (let i = ZOOM_STEPS.length - 1; i >= 0; i -= 1) {
    if (ZOOM_STEPS[i] < currentScale - 0.01) return ZOOM_STEPS[i];
  }
  return LIGHTBOX_MIN_SCALE;
}

/**
 * Clamps pan offsets so the zoomed image stays visible inside the stage bounds
 * and never drifts off-screen.
 */
export function clampLightboxPan(
  pan: LightboxPan,
  scale: number,
  stageWidth: number,
  stageHeight: number
): LightboxPan {
  if (scale <= 1 || stageWidth <= 0 || stageHeight <= 0) {
    return pan.x === 0 && pan.y === 0 ? pan : { x: 0, y: 0 };
  }
  const maxX = ((scale - 1) * stageWidth) / 2;
  const maxY = ((scale - 1) * stageHeight) / 2;
  const x = Math.max(-maxX, Math.min(maxX, pan.x));
  const y = Math.max(-maxY, Math.min(maxY, pan.y));
  return x === pan.x && y === pan.y ? pan : { x, y };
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
