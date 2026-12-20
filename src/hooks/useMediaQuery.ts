import { useEffect, useState } from 'react';

interface UseMediaQueryOptions {
  defaultValue?: boolean;
  listenToResize?: boolean;
}

/**
 * SSR-safe React hook wrapping `window.matchMedia(query)`.
 * Uses optional-chained `addEventListener` / `removeEventListener` so minimal
 * test mocks without event methods still work cleanly.
 */
export function useMediaQuery(query: string, options?: UseMediaQueryOptions): boolean {
  const defaultValue = options?.defaultValue ?? false;
  const listenToResize = options?.listenToResize ?? false;

  const [matches, setMatches] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return defaultValue;
    }
    return window.matchMedia(query).matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      setMatches(defaultValue);
      return undefined;
    }

    const mql = window.matchMedia(query);
    const sync = () => {
      setMatches(mql.matches);
    };

    sync();
    mql.addEventListener?.('change', sync);
    if (listenToResize) {
      window.addEventListener('resize', sync);
    }

    return () => {
      mql.removeEventListener?.('change', sync);
      if (listenToResize) {
        window.removeEventListener('resize', sync);
      }
    };
  }, [query, defaultValue, listenToResize]);

  return matches;
}
