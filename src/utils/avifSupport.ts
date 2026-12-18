const AVIF_PROBE_DATA_URI =
  'data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADybWV0YQAAAAAAAAAoaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAGxpYmF2aWYAAAAADnBpdG0AAAAAAAEAAAAeaWxvYwAAAABEAAABAAEAAAABAAABGgAAAB0AAAAoaWluZgAAAAAAAQAAABppbmZlAgAAAAABAABhdjAxQ29sb3IAAAAAamlwcnAAAABLaXBjbwAAABRpc3BlAAAAAAAAAAEAAAABAAAAEHBpeGkAAAAAAwgICAAAAAxhdjFDgQ0MAAAAABNjb2xybmNseAACAAIAAYAAAAAXaXBtYQAAAAAAAAABAAEEAQKDBAAAACVtZGF0EgAKCBgANogQEAwgMg8f8D///8WfJJB8+8k=';

let cachedAvifSupport: boolean | null = null;
let avifProbePromise: Promise<boolean> | null = null;
let probedImageCtor: typeof Image | null = null;

function resetIfImageCtorChanged(): void {
  if (typeof Image !== 'undefined' && probedImageCtor !== null && probedImageCtor !== Image) {
    cachedAvifSupport = null;
    avifProbePromise = null;
    probedImageCtor = null;
  }
}

/**
 * Records confirmed AVIF support (e.g. when a `<picture>` element resolves an `.avif` `currentSrc`).
 */
export function markAvifSupported(): void {
  cachedAvifSupport = true;
  if (typeof Image !== 'undefined') {
    probedImageCtor = Image;
  }
}

/**
 * Returns the cached synchronous AVIF support probe result, or `null` if not yet resolved.
 */
export function getCachedAvifSupport(): boolean | null {
  resetIfImageCtorChanged();
  return cachedAvifSupport;
}

/**
 * Probes browser AVIF decoding support once via a tiny 1x1 data URI and caches the result.
 * Resolves to `false` in SSR or non-DOM environments without `Image`.
 */
export function detectAvifSupport(): Promise<boolean> {
  resetIfImageCtorChanged();
  if (cachedAvifSupport !== null) {
    return Promise.resolve(cachedAvifSupport);
  }
  if (typeof window === 'undefined' || typeof Image === 'undefined') {
    return Promise.resolve(false);
  }
  if (!avifProbePromise) {
    const currentCtor = Image;
    probedImageCtor = currentCtor;
    avifProbePromise = new Promise<boolean>((resolve) => {
      const probe = new currentCtor();
      probe.onload = () => {
        const supported = probe.width > 0 && probe.height > 0;
        if (probedImageCtor === currentCtor) {
          cachedAvifSupport = supported;
        }
        resolve(supported);
      };
      probe.onerror = () => {
        if (probedImageCtor === currentCtor) {
          cachedAvifSupport = false;
        }
        resolve(false);
      };
      probe.src = AVIF_PROBE_DATA_URI;
    });
  }
  return avifProbePromise;
}
