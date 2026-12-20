export interface LocalPlateVariantLike {
  full?: string;
  avif?: {
    full?: string;
    thumbNative?: string;
  };
}

/**
 * Shared local OS archival map plate URL resolver used by
 * `collectTieredTrailOfflineAssetUrls` (offlineTrails.ts), `resolveLocalPlateFileUrl`
 * (HistoricMapTab.tsx), `leafletLayerHelper.ts`, and `PrintableCorridorMap.tsx`
 * so precached offline URLs match live overlay and print requests 1:1.
 */
export function resolveLocalPlateVariantUrl(
  variant: LocalPlateVariantLike | undefined,
  imageFile: string,
  preferAvif: boolean
): string {
  if (preferAvif) {
    const avifCandidate = variant?.avif?.full ?? variant?.avif?.thumbNative;
    if (typeof avifCandidate === 'string' && avifCandidate.startsWith('/images/optimized/')) {
      return avifCandidate;
    }
  }
  const webpFull = variant?.full;
  if (typeof webpFull === 'string' && webpFull.startsWith('/images/optimized/')) {
    return webpFull;
  }
  return `/images/${imageFile}`;
}
