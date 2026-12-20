import { type RefObject, useEffect } from 'react';

interface UseCssHeightVarOptions {
  enabled?: boolean;
  offsetPx?: number;
  zeroHeightBehavior?: 'ignore' | 'remove' | 'set';
  listenWindowResize?: boolean;
}

/**
 * Observes a DOM element's rendered height via `ResizeObserver` (and optional
 * `window` `resize`) and syncs a root CSS custom property on `document.documentElement`.
 */
export function useCssHeightVar(
  ref: RefObject<HTMLElement | null>,
  cssVarName: string,
  options?: UseCssHeightVarOptions
): void {
  const enabled = options?.enabled ?? true;
  const offsetPx = options?.offsetPx ?? 0;
  const zeroHeightBehavior = options?.zeroHeightBehavior ?? 'ignore';
  const listenWindowResize = options?.listenWindowResize ?? true;

  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    const root = document.documentElement;

    if (!enabled) {
      root.style.removeProperty(cssVarName);
      return undefined;
    }

    const el = ref.current;
    if (!el) return undefined;

    const syncHeight = () => {
      const target = ref.current;
      if (!target) return;
      const measured = Math.ceil(target.getBoundingClientRect().height);
      if (measured > 0) {
        root.style.setProperty(cssVarName, `${measured + offsetPx}px`);
      } else if (zeroHeightBehavior === 'set') {
        root.style.setProperty(cssVarName, `${measured + offsetPx}px`);
      } else if (zeroHeightBehavior === 'remove') {
        root.style.removeProperty(cssVarName);
      }
    };

    syncHeight();

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(syncHeight);
      observer.observe(el);
    }
    if (listenWindowResize && typeof window !== 'undefined') {
      window.addEventListener('resize', syncHeight);
    }

    return () => {
      observer?.disconnect();
      if (listenWindowResize && typeof window !== 'undefined') {
        window.removeEventListener('resize', syncHeight);
      }
      root.style.removeProperty(cssVarName);
    };
  }, [ref, cssVarName, enabled, offsetPx, zeroHeightBehavior, listenWindowResize]);
}
