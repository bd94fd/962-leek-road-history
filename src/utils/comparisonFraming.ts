import type { MediaVariantDimensions } from './mediaFraming';
import { getVariantAspectRatio } from './mediaFraming';

export const MIN_COMPARISON_ASPECT = 4 / 3;
export const MAX_COMPARISON_ASPECT = 16 / 9;
export const AUTO_FILL_MAX_CROP_PERCENT = 18;

export type ComparisonPlateFit = 'contain' | 'cover';

/**
 * Computes an adaptive stage aspect ratio for a Then & Now plate pair from
 * verified natural dimensions in `imageVariants.json`, clamped between 4:3 and 16:9.
 */
export function computeComparisonStageAspect(
  beforeVariant?: MediaVariantDimensions,
  afterVariant?: MediaVariantDimensions
): number {
  const beforeAspect = getVariantAspectRatio(beforeVariant);
  const afterAspect = getVariantAspectRatio(afterVariant);

  let rawAspect: number;
  if (beforeAspect !== null && afterAspect !== null) {
    rawAspect = Math.sqrt(beforeAspect * afterAspect);
  } else if (beforeAspect !== null) {
    rawAspect = beforeAspect;
  } else if (afterAspect !== null) {
    rawAspect = afterAspect;
  } else {
    rawAspect = MIN_COMPARISON_ASPECT;
  }

  return Math.min(MAX_COMPARISON_ASPECT, Math.max(MIN_COMPARISON_ASPECT, rawAspect));
}

/**
 * Computes the percentage (0–100) of a single plate's area that would be cropped
 * under `object-cover` (Fill) inside a container with `stageAspect`.
 */
export function computePlateCropPercent(
  variant: MediaVariantDimensions | undefined,
  stageAspect: number
): number {
  const imageAspect = getVariantAspectRatio(variant);
  if (imageAspect === null || stageAspect <= 0) {
    return 0;
  }
  const visibleFraction = Math.min(imageAspect / stageAspect, stageAspect / imageAspect);
  return Math.max(0, (1 - visibleFraction) * 100);
}

/**
 * Computes the worst-case Fill crop percentage across both active plates.
 */
export function computeWorstCaseCropPercent(
  beforeVariant: MediaVariantDimensions | undefined,
  afterVariant: MediaVariantDimensions | undefined,
  stageAspect: number
): number {
  return Math.max(
    computePlateCropPercent(beforeVariant, stageAspect),
    computePlateCropPercent(afterVariant, stageAspect)
  );
}

/**
 * Selects the default plate framing mode for a comparison pair:
 * - `'cover'` (Fill) when worst-case crop stays at or below 18%.
 * - `'contain'` (Fit on dark archival matte) when worst-case crop exceeds 18%.
 */
export function getDefaultPlateFit(
  beforeVariant: MediaVariantDimensions | undefined,
  afterVariant: MediaVariantDimensions | undefined,
  stageAspect: number
): ComparisonPlateFit {
  const worstCrop = computeWorstCaseCropPercent(beforeVariant, afterVariant, stageAspect);
  return worstCrop <= AUTO_FILL_MAX_CROP_PERCENT ? 'cover' : 'contain';
}
