export interface LocalPlateVariantLike {
  full?: string;
  avif?: {
    full?: string;
  };
}

/**
 * Shared local OS archival map plate URL resolver used by both
 * `collectTrailOfflineAssetUrls` (offlineTrails.ts) and `resolveLocalPlateFileUrl`
 * (HistoricMapTab.tsx) so precached offline URLs match live overlay requests 1:1.
 */
export function resolveLocalPlateVariantUrl(
  variant: LocalPlateVariantLike | undefined,
  imageFile: string,
  preferAvif: boolean
): string {
  if (preferAvif) {
    const avifFull = variant?.avif?.full;
    if (typeof avifFull === 'string' && avifFull.startsWith('/images/optimized/')) {
      return avifFull;
    }
  }
  const webpFull = variant?.full;
  if (typeof webpFull === 'string' && webpFull.startsWith('/images/optimized/')) {
    return webpFull;
  }
  return `/images/${imageFile}`;
}
