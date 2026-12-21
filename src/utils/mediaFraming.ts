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
 * - True whenever the aspect mismatch against `frameAspectRatio` reaches or exceeds `1.25x`.
 */
export function shouldUseArchivalMatte(
  variant: MediaVariantDimensions | undefined,
  frameAspectRatio: number
): boolean {
  if (!variant) return false;
  if (variant.profile === 'document-lossless') return true;
  return getAspectMismatchRatio(variant, frameAspectRatio) >= ASPECT_MISMATCH_THRESHOLD;
}

/**
 * Framing helper for Explore story cards. Enforces the shared 1.25x
 * `ASPECT_MISMATCH_THRESHOLD` against the active viewport frame ratio
 * (defaulting to the desktop 4:3 card frame) so wide 16:9 covers, near-square
 * photos on mobile 16:9 frames, portraits, panoramas, and `document-lossless`
 * scans render uncropped inside an archival matte.
 */
export function shouldUseExploreCardMatte(
  variant?: Pick<ImageVariant, 'profile'> & Partial<Pick<ImageVariant, 'width' | 'height'>>,
  frameAspectRatio = 4 / 3
): boolean {
  if (!variant) return false;
  if (variant.profile === 'document-lossless') return true;
  if (!variant.width || !variant.height) return false;
  return shouldUseArchivalMatte(
    {
      profile: variant.profile,
      width: variant.width,
      height: variant.height,
    },
    frameAspectRatio
  );
}
