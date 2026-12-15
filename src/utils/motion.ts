/**
 * Returns true when the user has requested reduced motion via OS/browser settings.
 * Safe in non-browser / SSR / test environments where window or matchMedia may be absent.
 */
export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
