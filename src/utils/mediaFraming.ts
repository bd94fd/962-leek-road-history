import type { ImageVariant } from '../data/types';

const ASPECT_MISMATCH_THRESHOLD = 1.25;

export type MediaVariantDimensions = Pick<ImageVariant, 'width' | 'height' | 'profile'>;

/**
 * Computes the positive width / height aspect ratio for an image variant, or
 * returns null when valid dimensions are unavailable.
 */
export function getVariantAspectRatio(variant?: MediaVariantDimensions): number | null {
  if (!variant || variant.width <= 0 || variant.height <= 0) {
    return null;
  }
  return variant.width / variant.height;
}

/**
 * Computes the symmetric aspect mismatch factor (>= 1) between an image's
 * natural dimensions and a target frame aspect ratio.
 */
function getAspectMismatchRatio(
  variant: MediaVariantDimensions | undefined,
  frameAspectRatio: number
): number {
  const imageAspect = getVariantAspectRatio(variant);
  if (imageAspect === null || frameAspectRatio <= 0) {
    return 1;
  }
  return Math.max(imageAspect / frameAspectRatio, frameAspectRatio / imageAspect);
}

/**
 * Returns true when an archival plate should render uncropped (`object-contain`)
 * inside a warm archival matte (`bg-surface-muted/70`) instead of `object-cover`:
 * - Always true for `document-lossless` scans (maps, deeds, EPCs, floorplans, press).
 * - True whenever the aspect mismatch against `frameAspectRatio` exceeds `1.25x`.
 */
export function shouldUseArchivalMatte(
  variant: MediaVariantDimensions | undefined,
  frameAspectRatio: number
): boolean {
  if (!variant) return false;
  if (variant.profile === 'document-lossless') return true;
  return getAspectMismatchRatio(variant, frameAspectRatio) > ASPECT_MISMATCH_THRESHOLD;
}

const EXPLORE_CARD_MIN_PHOTO_ASPECT = 1.0;
const EXPLORE_CARD_MAX_PHOTO_ASPECT = 2.0;

/**
 * Framing helper for 4:3 Explore story cards. Keeps standard landscape and
 * near-square photographs (`profile === 'photo'`, 1.0:1 through 2.0:1) full-bleed
 * `object-cover` while reserving archival matte framing for `document-lossless`
 * scans, tall portraits (< 1.0:1), and extreme panoramas (> 2.0:1).
 */
export function shouldUseExploreCardMatte(
  variant?: Pick<ImageVariant, 'profile'> & Partial<Pick<ImageVariant, 'width' | 'height'>>
): boolean {
  if (!variant) return false;
  if (variant.profile === 'document-lossless') return true;
  const aspect = getVariantAspectRatio({
    profile: variant.profile,
    width: variant.width ?? 0,
    height: variant.height ?? 0,
  });
  if (aspect === null) return false;
  return aspect < EXPLORE_CARD_MIN_PHOTO_ASPECT || aspect > EXPLORE_CARD_MAX_PHOTO_ASPECT;
}
