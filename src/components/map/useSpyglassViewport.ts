import { type RefObject, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ComparisonMode, SpyglassLensCoords } from '../../utils/splitClip';
import { clampSpyglassLens, getResponsiveSpyglassPresets } from '../SpyglassLensOverlay';

export interface UseSpyglassViewportOptions {
  mapWrapperRef: RefObject<HTMLDivElement | null>;
  comparisonMode: ComparisonMode;
  setComparisonMode: (mode: ComparisonMode) => void;
  spyglassLens: SpyglassLensCoords;
  setSpyglassLens: (
    updater: SpyglassLensCoords | ((prev: SpyglassLensCoords) => SpyglassLensCoords)
  ) => void;
  spyglassLensRef: RefObject<SpyglassLensCoords>;
  applyHistoricSplitClip: (pctOverride?: number, spyglassOverride?: SpyglassLensCoords) => void;
}

export function useSpyglassViewport({
  mapWrapperRef,
  comparisonMode,
  setComparisonMode,
  setSpyglassLens,
  spyglassLensRef,
  applyHistoricSplitClip,
}: UseSpyglassViewportOptions) {
  const [mapViewportSize, setMapViewportSize] = useState<{ width: number; height: number }>({
    width: 640,
    height: 480,
  });
  const [spyglassBottomSafeInset, setSpyglassBottomSafeInset] = useState(0);
  const [isStackedSideBySide, setIsStackedSideBySide] = useState(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(max-width: 639px)').matches
      : false
  );

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return undefined;
    const mql = window.matchMedia('(max-width: 639px)');
    const syncStacked = () => setIsStackedSideBySide(mql.matches);
    syncStacked();
    mql.addEventListener?.('change', syncStacked);
    window.addEventListener('resize', syncStacked);
    return () => {
      mql.removeEventListener?.('change', syncStacked);
      window.removeEventListener('resize', syncStacked);
    };
  }, []);

  const readLiveSpyglassBottomSafeInset = useCallback((): number => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return 0;
    if (window.innerWidth >= 768) return 0;
    const raw = getComputedStyle(document.documentElement)
      .getPropertyValue('--mobile-bottom-nav-height')
      .trim();
    const parsed = Number.parseFloat(raw);
    const navHeight = Number.isFinite(parsed) && parsed > 0 ? Math.ceil(parsed) : 0;
    if (navHeight <= 0) return 0;
    const rect = mapWrapperRef.current?.getBoundingClientRect();
    if (rect && rect.height > 0) {
      const visibleBottom = window.innerHeight - navHeight;
      return Math.max(navHeight, Math.max(0, Math.ceil(rect.bottom - visibleBottom)));
    }
    return navHeight;
  }, [mapWrapperRef]);

  useEffect(() => {
    const el = mapWrapperRef.current;
    if (!el || typeof window === 'undefined') return undefined;
    const syncSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setMapViewportSize((prev) =>
          prev.width === Math.round(rect.width) && prev.height === Math.round(rect.height)
            ? prev
            : { width: Math.round(rect.width), height: Math.round(rect.height) }
        );
      }
      const nextSafeInset = readLiveSpyglassBottomSafeInset();
      setSpyglassBottomSafeInset((prev) => (prev === nextSafeInset ? prev : nextSafeInset));
    };
    syncSize();
    window.addEventListener('resize', syncSize);
    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(syncSize);
      observer.observe(el);
    }
    return () => {
      window.removeEventListener('resize', syncSize);
      observer?.disconnect();
    };
  }, [mapWrapperRef, readLiveSpyglassBottomSafeInset]);

  const spyglassPresets = useMemo(
    () =>
      getResponsiveSpyglassPresets(
        mapViewportSize.width,
        mapViewportSize.height,
        spyglassBottomSafeInset
      ),
    [mapViewportSize.width, mapViewportSize.height, spyglassBottomSafeInset]
  );

  const handleSelectSpyglassPreset = useCallback(
    (radius: number) => {
      const rect = mapWrapperRef.current?.getBoundingClientRect();
      const width = rect && rect.width > 0 ? rect.width : mapViewportSize.width;
      const height = rect && rect.height > 0 ? rect.height : mapViewportSize.height;
      const next = clampSpyglassLens(
        { ...spyglassLensRef.current, radius },
        width,
        height,
        readLiveSpyglassBottomSafeInset()
      );
      spyglassLensRef.current = next;
      setSpyglassLens(next);
      applyHistoricSplitClip(undefined, next);
    },
    [
      mapWrapperRef,
      spyglassLensRef,
      setSpyglassLens,
      applyHistoricSplitClip,
      mapViewportSize.height,
      mapViewportSize.width,
      readLiveSpyglassBottomSafeInset,
    ]
  );

  const centerSpyglassLensInViewport = useCallback((): boolean => {
    const rect = mapWrapperRef.current?.getBoundingClientRect();
    const width = rect && rect.width > 0 ? rect.width : mapViewportSize.width;
    const height = rect && rect.height > 0 ? rect.height : mapViewportSize.height;
    if (width <= 0 || height <= 0) return false;
    const bottomSafeInset = readLiveSpyglassBottomSafeInset();
    const presets = getResponsiveSpyglassPresets(width, height, bottomSafeInset);
    const currentRadius = spyglassLensRef.current.radius;
    const nextRadius =
      currentRadius === 120 || currentRadius > presets[2].radius
        ? presets[1].radius
        : currentRadius;
    const centered = clampSpyglassLens(
      {
        x: Math.round(width / 2),
        y: Math.round((height - bottomSafeInset) / 2),
        radius: nextRadius,
      },
      width,
      height,
      bottomSafeInset
    );
    spyglassLensRef.current = centered;
    setSpyglassLens(centered);
    applyHistoricSplitClip(undefined, centered);
    return rect !== undefined && rect.width > 0 && rect.height > 0;
  }, [
    mapWrapperRef,
    spyglassLensRef,
    setSpyglassLens,
    applyHistoricSplitClip,
    mapViewportSize.height,
    mapViewportSize.width,
    readLiveSpyglassBottomSafeInset,
  ]);

  const prevComparisonModeRef = useRef<ComparisonMode | null>(null);
  const pendingSpyglassCenterRef = useRef(false);

  useEffect(() => {
    const enteringSpyglass =
      comparisonMode === 'spyglass' && prevComparisonModeRef.current !== 'spyglass';
    prevComparisonModeRef.current = comparisonMode;
    if (enteringSpyglass) {
      pendingSpyglassCenterRef.current = !centerSpyglassLensInViewport();
    } else if (comparisonMode !== 'spyglass') {
      pendingSpyglassCenterRef.current = false;
    }
  }, [comparisonMode, centerSpyglassLensInViewport]);

  useEffect(() => {
    if (
      comparisonMode === 'spyglass' &&
      pendingSpyglassCenterRef.current &&
      mapViewportSize.width > 0 &&
      mapViewportSize.height > 0
    ) {
      if (centerSpyglassLensInViewport()) pendingSpyglassCenterRef.current = false;
    }
  }, [comparisonMode, mapViewportSize.width, mapViewportSize.height, centerSpyglassLensInViewport]);

  const handleSelectComparisonMode = useCallback(
    (nextMode: ComparisonMode) => {
      if (nextMode === 'spyglass') centerSpyglassLensInViewport();
      setComparisonMode(nextMode);
    },
    [centerSpyglassLensInViewport, setComparisonMode]
  );

  return {
    spyglassBottomSafeInset,
    isStackedSideBySide,
    spyglassPresets,
    handleSelectSpyglassPreset,
    handleSelectComparisonMode,
  };
}
