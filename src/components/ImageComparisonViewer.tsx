import {
  ArrowLeftRight,
  Blend,
  Bookmark,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Columns2,
  Expand,
  Grid2x2,
  Layers,
  LinkHorizontal,
  MapPin,
  MoreHorizontal,
  RotateCcw,
  SquareAxisVertical,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type TouchEvent as ReactTouchEvent,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { COMPARISON_PAIRS } from '../data/comparisonPairs';
import { GALLERY_BY_FILE } from '../data/galleryData';
import type { ComparisonPair, GalleryItem } from '../data/types';
import { copyTextToClipboard } from '../utils/citationFormat';
import { computeComparisonStageAspect, getDefaultPlateFit } from '../utils/comparisonFraming';
import { buildHashState, type HashImageCompareMode } from '../utils/hashState';
import {
  clampLightboxPan,
  clampLightboxScale,
  LIGHTBOX_MAX_SCALE,
  LIGHTBOX_MIN_SCALE,
  type LightboxPan,
  stepLightboxZoom,
} from '../utils/lightboxViewport';
import { useSavedCollection } from '../utils/savedCollection';
import { matchesQueryText, normalizeQuery } from '../utils/searchPredicates';
import { CitationList } from './CitationList';
import { PrintModeContext } from './PrintModeContext';
import { ResponsivePicture } from './ResponsivePicture';
import { SearchInput } from './SearchInput';

type CompareMode = HashImageCompareMode;
type PlateFit = 'contain' | 'cover';

interface ImageComparisonViewerProps {
  selectedPairId: string;
  onSelectPair: (pairId: string) => void;
  onSelectImage?: (item: GalleryItem, contextItems: GalleryItem[]) => void;
  onJumpToMap?: (landmarkId: string) => void;
  compareMode?: CompareMode;
  onCompareModeChange?: (mode: CompareMode) => void;
  beforeIndex?: number;
  onBeforeIndexChange?: (index: number) => void;
  afterIndex?: number;
  onAfterIndexChange?: (index: number) => void;
}

const COMPARE_SIZES = '(min-width: 1200px) 1080px, (min-width: 768px) 90vw, 94vw';
const COMPARE_STAGE_HEIGHT_CAP_CSS = 'min(58vh, 540px)';
const COMPARE_STAGE_HEIGHT_CAP_CLASS = 'max-h-[min(58vh,540px)] w-full mx-auto';
const COMPARE_SLIDER_ROW_WIDTH_CLASS = 'w-full mx-auto';
const COMPARISON_PAIR_INDEX_BY_ID = new Map<string, number>(
  COMPARISON_PAIRS.map((pair, idx) => [pair.id, idx])
);

function clampPercent(raw: number): number {
  return Math.max(0, Math.min(100, Math.round(raw)));
}

function resolvePlateAtIndex(
  alternates: readonly string[],
  fallbackFile: string,
  idx?: number
): string {
  if (typeof idx === 'number' && Number.isInteger(idx) && idx >= 0 && idx < alternates.length) {
    return alternates[idx];
  }
  return fallbackFile;
}

export default function ImageComparisonViewer({
  selectedPairId,
  onSelectPair,
  onSelectImage,
  onJumpToMap,
  compareMode: controlledMode,
  onCompareModeChange,
  beforeIndex: controlledBeforeIndex,
  onBeforeIndexChange,
  afterIndex: controlledAfterIndex,
  onAfterIndexChange,
}: ImageComparisonViewerProps) {
  const isPrinting = useContext(PrintModeContext);
  const { isComparisonSaved, toggleComparison } = useSavedCollection();
  const activeIndex = COMPARISON_PAIR_INDEX_BY_ID.get(selectedPairId) ?? 0;

  const activePair: ComparisonPair = COMPARISON_PAIRS[activeIndex] ?? COMPARISON_PAIRS[0];
  const totalPairs = COMPARISON_PAIRS.length;

  const beforeAlternates = useMemo(
    () => activePair.alternates?.before ?? [activePair.beforeFile],
    [activePair]
  );
  const afterAlternates = useMemo(
    () => activePair.alternates?.after ?? [activePair.afterFile],
    [activePair]
  );

  const [internalMode, setInternalMode] = useState<CompareMode>(controlledMode ?? 'wipe');
  const mode: CompareMode = controlledMode ?? internalMode;
  const setMode = useCallback(
    (nextMode: CompareMode) => {
      if (onCompareModeChange) {
        onCompareModeChange(nextMode);
      } else {
        setInternalMode(nextMode);
      }
    },
    [onCompareModeChange]
  );

  const [sliderPos, setSliderPos] = useState(50);
  const [fadeOpacity, setFadeOpacity] = useState(50);
  const [showAfterInToggle, setShowAfterInToggle] = useState(false);
  const [internalBeforeFile, setInternalBeforeFile] = useState(() =>
    resolvePlateAtIndex(beforeAlternates, activePair.beforeFile, controlledBeforeIndex)
  );
  const [internalAfterFile, setInternalAfterFile] = useState(() =>
    resolvePlateAtIndex(afterAlternates, activePair.afterFile, controlledAfterIndex)
  );
  const beforeFile =
    controlledBeforeIndex !== undefined
      ? resolvePlateAtIndex(beforeAlternates, activePair.beforeFile, controlledBeforeIndex)
      : internalBeforeFile;
  const afterFile =
    controlledAfterIndex !== undefined
      ? resolvePlateAtIndex(afterAlternates, activePair.afterFile, controlledAfterIndex)
      : internalAfterFile;

  const setBeforeFile = useCallback(
    (nextFile: string) => {
      const idx = Math.max(0, beforeAlternates.indexOf(nextFile));
      setInternalBeforeFile(nextFile);
      onBeforeIndexChange?.(idx);
    },
    [beforeAlternates, onBeforeIndexChange]
  );

  const setAfterFile = useCallback(
    (nextFile: string) => {
      const idx = Math.max(0, afterAlternates.indexOf(nextFile));
      setInternalAfterFile(nextFile);
      onAfterIndexChange?.(idx);
    },
    [afterAlternates, onAfterIndexChange]
  );

  const [browserOpen, setBrowserOpen] = useState(false);
  const [browserQuery, setBrowserQuery] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const moreMenuRef = useRef<HTMLDivElement | null>(null);
  const initialBeforeItem = GALLERY_BY_FILE.get(activePair.beforeFile);
  const initialAfterItem = GALLERY_BY_FILE.get(activePair.afterFile);
  const initialStageAspect = computeComparisonStageAspect(
    initialBeforeItem?.variant,
    initialAfterItem?.variant
  );
  const [plateFit, setPlateFit] = useState<PlateFit>(() =>
    getDefaultPlateFit(initialBeforeItem?.variant, initialAfterItem?.variant, initialStageAspect)
  );
  const [scale, setScale] = useState<number>(LIGHTBOX_MIN_SCALE);
  const [pan, setPan] = useState<LightboxPan>({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);

  const wipeStageRef = useRef<HTMLDivElement | null>(null);
  const activeStageRef = useRef<HTMLDivElement | null>(null);
  const secondaryStageRef = useRef<HTMLDivElement | null>(null);

  // Wipe drag & scrub DOM refs (rAF-throttled like SplitCurtainSlider to avoid per-tick commits)
  const wipeBeforeOverlayRef = useRef<HTMLDivElement | null>(null);
  const wipeDividerLineRef = useRef<HTMLDivElement | null>(null);
  const wipeHandleRef = useRef<HTMLDivElement | null>(null);
  const wipeSliderInputRef = useRef<HTMLInputElement | null>(null);
  const wipeReadoutRef = useRef<HTMLSpanElement | null>(null);
  const wipeDragActiveRef = useRef(false);
  const wipeDragRectRef = useRef<{ left: number; width: number } | null>(null);
  const wipeRafIdRef = useRef<number | null>(null);
  const pendingPercentRef = useRef<number>(50);

  // Fade slider DOM refs (rAF-throttled to avoid per-tick React commits)
  const fadeOverlayRef = useRef<HTMLDivElement | null>(null);
  const fadeSliderInputRef = useRef<HTMLInputElement | null>(null);
  const fadeReadoutRef = useRef<HTMLSpanElement | null>(null);
  const fadeRafIdRef = useRef<number | null>(null);
  const pendingFadeOpacityRef = useRef<number>(50);

  // Synced pan drag & rAF transform preview refs
  const panBeforeTransformRef = useRef<HTMLDivElement | null>(null);
  const panAfterTransformRef = useRef<HTMLDivElement | null>(null);
  const panRafIdRef = useRef<number | null>(null);
  const pendingPanRef = useRef<LightboxPan>({ x: 0, y: 0 });
  const panDragRef = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    moved: boolean;
    stageWidth: number;
    stageHeight: number;
  } | null>(null);

  // Touch pinch-to-zoom & double-tap zoom refs
  const pinchStartDistRef = useRef<number | null>(null);
  const pinchStartScaleRef = useRef<number>(LIGHTBOX_MIN_SCALE);
  const lastTouchTapRef = useRef<{ time: number; x: number; y: number } | null>(null);
  const prevPairIdRef = useRef<string>(activePair.id);

  useEffect(() => {
    if (!moreMenuOpen) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(event.target as Node)) {
        setMoreMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMoreMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [moreMenuOpen]);

  const cancelWipeRaf = useCallback(() => {
    if (wipeRafIdRef.current !== null && typeof window !== 'undefined') {
      window.cancelAnimationFrame?.(wipeRafIdRef.current);
      wipeRafIdRef.current = null;
    }
  }, []);

  const cancelFadeRaf = useCallback(() => {
    if (fadeRafIdRef.current !== null && typeof window !== 'undefined') {
      window.cancelAnimationFrame?.(fadeRafIdRef.current);
      fadeRafIdRef.current = null;
    }
  }, []);

  const cancelPanRaf = useCallback(() => {
    if (panRafIdRef.current !== null && typeof window !== 'undefined') {
      window.cancelAnimationFrame?.(panRafIdRef.current);
      panRafIdRef.current = null;
    }
  }, []);

  const applyFadeDomPercent = useCallback((pct: number) => {
    if (fadeOverlayRef.current) {
      fadeOverlayRef.current.style.opacity = String(pct / 100);
    }
    if (fadeSliderInputRef.current) {
      fadeSliderInputRef.current.value = String(pct);
      fadeSliderInputRef.current.setAttribute(
        'aria-valuetext',
        `${pct}% modern view, ${100 - pct}% historic view`
      );
    }
    if (fadeReadoutRef.current) {
      fadeReadoutRef.current.textContent = `${pct}%`;
    }
  }, []);

  const scheduleFadeDomPercent = useCallback(
    (pct: number) => {
      pendingFadeOpacityRef.current = pct;
      if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
        if (fadeRafIdRef.current === null) {
          fadeRafIdRef.current = window.requestAnimationFrame(() => {
            fadeRafIdRef.current = null;
            applyFadeDomPercent(pendingFadeOpacityRef.current);
          });
        }
      } else {
        applyFadeDomPercent(pct);
      }
    },
    [applyFadeDomPercent]
  );

  const commitFadePercent = useCallback(
    (pct: number) => {
      cancelFadeRaf();
      pendingFadeOpacityRef.current = pct;
      applyFadeDomPercent(pct);
      setFadeOpacity(pct);
    },
    [applyFadeDomPercent, cancelFadeRaf]
  );

  const applyPanDomTransform = useCallback((nextPan: LightboxPan, currentScale: number) => {
    const transform = `translate3d(${nextPan.x}px, ${nextPan.y}px, 0) scale(${currentScale})`;
    if (panBeforeTransformRef.current) {
      panBeforeTransformRef.current.style.transform = transform;
      panBeforeTransformRef.current.style.transition = 'none';
    }
    if (panAfterTransformRef.current) {
      panAfterTransformRef.current.style.transform = transform;
      panAfterTransformRef.current.style.transition = 'none';
    }
  }, []);

  const applyWipeDomPercent = useCallback((pct: number) => {
    if (wipeBeforeOverlayRef.current) {
      wipeBeforeOverlayRef.current.style.clipPath = `inset(0 ${100 - pct}% 0 0)`;
    }
    if (wipeDividerLineRef.current) {
      wipeDividerLineRef.current.style.left = `${pct}%`;
    }
    if (wipeHandleRef.current) {
      wipeHandleRef.current.style.left = `clamp(24px, ${pct}%, calc(100% - 24px))`;
    }
    if (wipeSliderInputRef.current) {
      wipeSliderInputRef.current.value = String(pct);
      wipeSliderInputRef.current.setAttribute(
        'aria-valuetext',
        `${pct}% historic view, ${100 - pct}% modern view`
      );
    }
    if (wipeReadoutRef.current) {
      wipeReadoutRef.current.textContent = `${pct}%`;
    }
  }, []);

  const scheduleWipeDomPercent = useCallback(
    (pct: number) => {
      pendingPercentRef.current = pct;
      if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
        if (wipeRafIdRef.current === null) {
          wipeRafIdRef.current = window.requestAnimationFrame(() => {
            wipeRafIdRef.current = null;
            applyWipeDomPercent(pendingPercentRef.current);
          });
        }
      } else {
        applyWipeDomPercent(pct);
      }
    },
    [applyWipeDomPercent]
  );

  // Reset comparison controls and zoom/pan ONLY when switching to a different site pair
  useEffect(() => {
    if (prevPairIdRef.current === activePair.id) return;
    prevPairIdRef.current = activePair.id;
    cancelWipeRaf();
    cancelFadeRaf();
    cancelPanRaf();
    setSliderPos(50);
    setFadeOpacity(50);
    pendingPercentRef.current = 50;
    pendingFadeOpacityRef.current = 50;
    pendingPanRef.current = { x: 0, y: 0 };
    applyWipeDomPercent(50);
    applyFadeDomPercent(50);
    setShowAfterInToggle(false);
    setScale(LIGHTBOX_MIN_SCALE);
    setPan({ x: 0, y: 0 });
    setCopiedLink(false);
  }, [
    activePair.id,
    applyFadeDomPercent,
    applyWipeDomPercent,
    cancelFadeRaf,
    cancelPanRaf,
    cancelWipeRaf,
  ]);

  // Sync controlled alternate plate indices without resetting zoom, pan, slider, fade, or toggle state
  const prevControlledSyncRef = useRef({
    beforeFile: activePair.beforeFile,
    afterFile: activePair.afterFile,
    beforeIndex: controlledBeforeIndex,
    afterIndex: controlledAfterIndex,
  });
  useEffect(() => {
    const prev = prevControlledSyncRef.current;
    if (
      prev.beforeFile === activePair.beforeFile &&
      prev.afterFile === activePair.afterFile &&
      prev.beforeIndex === controlledBeforeIndex &&
      prev.afterIndex === controlledAfterIndex
    ) {
      return;
    }
    prevControlledSyncRef.current = {
      beforeFile: activePair.beforeFile,
      afterFile: activePair.afterFile,
      beforeIndex: controlledBeforeIndex,
      afterIndex: controlledAfterIndex,
    };
    const nextBefore = resolvePlateAtIndex(
      beforeAlternates,
      activePair.beforeFile,
      controlledBeforeIndex
    );
    const nextAfter = resolvePlateAtIndex(
      afterAlternates,
      activePair.afterFile,
      controlledAfterIndex
    );
    setInternalBeforeFile((curr) => (curr === nextBefore ? curr : nextBefore));
    setInternalAfterFile((curr) => (curr === nextAfter ? curr : nextAfter));
  }, [
    activePair.beforeFile,
    activePair.afterFile,
    beforeAlternates,
    afterAlternates,
    controlledBeforeIndex,
    controlledAfterIndex,
  ]);

  // Keep uncontrolled wipe DOM refs synced when state or mode changes externally
  useEffect(() => {
    if (mode === 'wipe' && !wipeDragActiveRef.current) {
      pendingPercentRef.current = sliderPos;
      applyWipeDomPercent(sliderPos);
    }
  }, [sliderPos, mode, applyWipeDomPercent]);

  // Keep uncontrolled fade DOM refs synced when state or mode changes externally
  useEffect(() => {
    if (mode === 'fade') {
      pendingFadeOpacityRef.current = fadeOpacity;
      applyFadeDomPercent(fadeOpacity);
    }
  }, [fadeOpacity, mode, applyFadeDomPercent]);

  useEffect(() => {
    return () => {
      cancelWipeRaf();
      cancelFadeRaf();
      cancelPanRaf();
    };
  }, [cancelWipeRaf, cancelFadeRaf, cancelPanRaf]);

  // Re-clamp pan when mode or window size changes
  useEffect(() => {
    const clampCurrentPan = () => {
      const stage = mode === 'wipe' ? wipeStageRef.current : activeStageRef.current;
      if (!stage) return;
      const rect = stage.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setPan((prev) => clampLightboxPan(prev, scale, rect.width, rect.height));
      }
    };
    clampCurrentPan();
    if (typeof window === 'undefined') return;
    window.addEventListener('resize', clampCurrentPan);
    return () => window.removeEventListener('resize', clampCurrentPan);
  }, [mode, scale]);

  const beforeItem = GALLERY_BY_FILE.get(beforeFile) ?? GALLERY_BY_FILE.get(activePair.beforeFile);
  const afterItem = GALLERY_BY_FILE.get(afterFile) ?? GALLERY_BY_FILE.get(activePair.afterFile);

  const stageAspect = useMemo(
    () => computeComparisonStageAspect(beforeItem?.variant, afterItem?.variant),
    [beforeItem?.variant, afterItem?.variant]
  );

  const prevPlateVariantsRef = useRef({
    before: beforeItem?.variant,
    after: afterItem?.variant,
  });
  useEffect(() => {
    if (
      prevPlateVariantsRef.current.before === beforeItem?.variant &&
      prevPlateVariantsRef.current.after === afterItem?.variant
    ) {
      return;
    }
    prevPlateVariantsRef.current = {
      before: beforeItem?.variant,
      after: afterItem?.variant,
    };
    const nextAspect = computeComparisonStageAspect(beforeItem?.variant, afterItem?.variant);
    const nextFit = getDefaultPlateFit(beforeItem?.variant, afterItem?.variant, nextAspect);
    setPlateFit((prev) => (prev === nextFit ? prev : nextFit));
  }, [beforeItem?.variant, afterItem?.variant]);

  const stageWidthStyle = useMemo(
    () => ({
      maxWidth: `calc(${COMPARE_STAGE_HEIGHT_CAP_CSS} * ${stageAspect})`,
    }),
    [stageAspect]
  );

  const stageBoundsStyle = useMemo(
    () => ({
      aspectRatio: String(stageAspect),
      maxWidth: `calc(${COMPARE_STAGE_HEIGHT_CAP_CSS} * ${stageAspect})`,
    }),
    [stageAspect]
  );

  const beforeDisplayLabel =
    beforeFile === activePair.beforeFile
      ? activePair.beforeLabel
      : (beforeItem?.date ?? activePair.beforeLabel);
  const afterDisplayLabel =
    afterFile === activePair.afterFile
      ? activePair.afterLabel
      : (afterItem?.date ?? activePair.afterLabel);

  const plateFitClass = plateFit === 'contain' ? 'object-contain' : 'object-cover';

  const filteredBrowserPairs = useMemo(() => {
    const q = normalizeQuery(browserQuery);
    if (!q) return COMPARISON_PAIRS;
    return COMPARISON_PAIRS.filter((pair) =>
      matchesQueryText(`${pair.title} ${pair.location} ${pair.notes}`, q)
    );
  }, [browserQuery]);

  const handleCopyComparisonLink = useCallback(async () => {
    const currentBeforeIdx = Math.max(0, beforeAlternates.indexOf(beforeFile));
    const currentAfterIdx = Math.max(0, afterAlternates.indexOf(afterFile));
    const hash = buildHashState({
      tab: 'gallery',
      cat: 'All',
      img: null,
      compare: activePair.id,
      cmode: mode !== 'wipe' ? mode : undefined,
      cb: currentBeforeIdx > 0 ? currentBeforeIdx : undefined,
      ca: currentAfterIdx > 0 ? currentAfterIdx : undefined,
    });
    const base =
      typeof window !== 'undefined'
        ? `${window.location.origin}${window.location.pathname}${window.location.search}`
        : '';
    const ok = await copyTextToClipboard(`${base}${hash}`);
    if (ok) {
      setCopiedLink(true);
      window.setTimeout(() => {
        setCopiedLink(false);
      }, 2000);
    }
  }, [activePair.id, mode, beforeAlternates, afterAlternates, beforeFile, afterFile]);

  const isSaved = isComparisonSaved(activePair.id);

  const getStageDimensions = useCallback(() => {
    const el = mode === 'wipe' ? wipeStageRef.current : activeStageRef.current;
    const rect = el?.getBoundingClientRect();
    return {
      width: rect?.width || 640,
      height: rect?.height || 480,
    };
  }, [mode]);

  const updateScale = useCallback(
    (nextRaw: number) => {
      const nextScale = clampLightboxScale(nextRaw);
      setScale(nextScale);
      if (nextScale <= LIGHTBOX_MIN_SCALE) {
        setPan({ x: 0, y: 0 });
      } else {
        const { width, height } = getStageDimensions();
        setPan((prev) => clampLightboxPan(prev, nextScale, width, height));
      }
    },
    [getStageDimensions]
  );

  const handleZoomIn = useCallback(() => {
    updateScale(stepLightboxZoom(scale, 'in'));
  }, [scale, updateScale]);

  const handleZoomOut = useCallback(() => {
    updateScale(stepLightboxZoom(scale, 'out'));
  }, [scale, updateScale]);

  const handleZoomReset = useCallback(() => {
    setScale(LIGHTBOX_MIN_SCALE);
    setPan({ x: 0, y: 0 });
  }, []);

  const handleStageDoubleClick = useCallback(() => {
    if (scale > LIGHTBOX_MIN_SCALE) {
      handleZoomReset();
    } else {
      updateScale(2);
    }
  }, [scale, handleZoomReset, updateScale]);

  const scaleRef = useRef(scale);
  scaleRef.current = scale;
  const updateScaleRef = useRef(updateScale);
  updateScaleRef.current = updateScale;

  // Attach native non-passive wheel listeners to every active stage element so zooming suppresses page scroll
  // biome-ignore lint/correctness/useExhaustiveDependencies: re-attach listeners when active mode or pair mounts new stage refs
  useEffect(() => {
    const stages = [wipeStageRef.current, activeStageRef.current, secondaryStageRef.current].filter(
      (el): el is HTMLDivElement => Boolean(el)
    );
    if (stages.length === 0) return;

    const handleNativeWheel = (event: WheelEvent) => {
      const currentScale = scaleRef.current;
      if (!event.ctrlKey && !event.metaKey && currentScale <= LIGHTBOX_MIN_SCALE) return;
      event.preventDefault();
      const direction = event.deltaY < 0 ? 'in' : 'out';
      updateScaleRef.current(stepLightboxZoom(currentScale, direction));
    };

    for (const stage of stages) {
      stage.addEventListener('wheel', handleNativeWheel, { passive: false });
    }
    return () => {
      for (const stage of stages) {
        stage.removeEventListener('wheel', handleNativeWheel);
      }
    };
  }, [mode, activePair.id]);

  const computeWipePercent = useCallback((clientX: number): number | null => {
    const rect = wipeDragRectRef.current ?? wipeStageRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return null;
    return clampPercent(((clientX - rect.left) / rect.width) * 100);
  }, []);

  const commitWipePercent = useCallback(
    (pct: number) => {
      cancelWipeRaf();
      pendingPercentRef.current = pct;
      applyWipeDomPercent(pct);
      setSliderPos(pct);
    },
    [applyWipeDomPercent, cancelWipeRaf]
  );

  const startWipeDrag = useCallback(
    (event: ReactPointerEvent<HTMLElement>) => {
      event.preventDefault();
      event.stopPropagation();
      const stage = wipeStageRef.current;
      if (stage) {
        const rect = stage.getBoundingClientRect();
        wipeDragRectRef.current = { left: rect.left, width: rect.width };
      }
      wipeDragActiveRef.current = true;
      event.currentTarget.setPointerCapture?.(event.pointerId);
      const pct = computeWipePercent(event.clientX);
      if (pct !== null) {
        pendingPercentRef.current = pct;
        applyWipeDomPercent(pct);
      }
    },
    [computeWipePercent, applyWipeDomPercent]
  );

  const moveWipeDrag = useCallback(
    (event: ReactPointerEvent<HTMLElement>) => {
      if (!wipeDragActiveRef.current) return;
      event.preventDefault();
      event.stopPropagation();
      const pct = computeWipePercent(event.clientX);
      if (pct === null) return;
      scheduleWipeDomPercent(pct);
    },
    [computeWipePercent, scheduleWipeDomPercent]
  );

  const endWipeDrag = useCallback(
    (event: ReactPointerEvent<HTMLElement>) => {
      if (!wipeDragActiveRef.current) return;
      wipeDragActiveRef.current = false;
      wipeDragRectRef.current = null;
      cancelWipeRaf();
      event.currentTarget.releasePointerCapture?.(event.pointerId);
      const finalPct = pendingPercentRef.current;
      applyWipeDomPercent(finalPct);
      setSliderPos(finalPct);
    },
    [applyWipeDomPercent, cancelWipeRaf]
  );

  const schedulePanDomTransform = useCallback(
    (nextPan: LightboxPan) => {
      pendingPanRef.current = nextPan;
      if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
        if (panRafIdRef.current === null) {
          panRafIdRef.current = window.requestAnimationFrame(() => {
            panRafIdRef.current = null;
            applyPanDomTransform(pendingPanRef.current, scaleRef.current);
          });
        }
      } else {
        applyPanDomTransform(nextPan, scaleRef.current);
      }
    },
    [applyPanDomTransform]
  );

  const startPanDrag = useCallback(
    (event: ReactPointerEvent<HTMLElement>) => {
      if (scale <= LIGHTBOX_MIN_SCALE) return false;
      const rect = event.currentTarget.getBoundingClientRect();
      pendingPanRef.current = pan;
      panDragRef.current = {
        active: true,
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        originX: pan.x,
        originY: pan.y,
        moved: false,
        stageWidth: rect.width || 640,
        stageHeight: rect.height || 480,
      };
      setIsPanning(true);
      event.currentTarget.setPointerCapture?.(event.pointerId);
      return true;
    },
    [scale, pan]
  );

  const movePanDrag = useCallback(
    (event: ReactPointerEvent<HTMLElement>) => {
      const drag = panDragRef.current;
      if (!drag?.active) return;
      const dx = event.clientX - drag.startX;
      const dy = event.clientY - drag.startY;
      if (Math.hypot(dx, dy) > 4) {
        drag.moved = true;
      }
      const nextPan = clampLightboxPan(
        { x: drag.originX + dx, y: drag.originY + dy },
        scale,
        drag.stageWidth,
        drag.stageHeight
      );
      schedulePanDomTransform(nextPan);
    },
    [scale, schedulePanDomTransform]
  );

  const endPanDrag = useCallback(
    (event: ReactPointerEvent<HTMLElement>) => {
      const drag = panDragRef.current;
      if (!drag?.active) return;
      panDragRef.current = null;
      cancelPanRaf();
      const finalPan = pendingPanRef.current;
      applyPanDomTransform(finalPan, scaleRef.current);
      setPan(finalPan);
      setIsPanning(false);
      event.currentTarget.releasePointerCapture?.(event.pointerId);
    },
    [applyPanDomTransform, cancelPanRaf]
  );

  const handleWipeStagePointerDown = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (pinchStartDistRef.current !== null) return;
      if (scale > LIGHTBOX_MIN_SCALE) {
        event.preventDefault();
        startPanDrag(event);
        return;
      }
      startWipeDrag(event);
    },
    [scale, startPanDrag, startWipeDrag]
  );

  const handleStageTouchStart = useCallback(
    (event: ReactTouchEvent<HTMLDivElement>) => {
      if (event.touches.length === 2) {
        // Cancel any active single-finger wipe or pan drag when a 2nd finger joins
        if (wipeDragActiveRef.current) {
          wipeDragActiveRef.current = false;
          wipeDragRectRef.current = null;
          cancelWipeRaf();
        }
        if (panDragRef.current?.active) {
          panDragRef.current = null;
          cancelPanRaf();
          setPan(pendingPanRef.current);
          setIsPanning(false);
        }
        lastTouchTapRef.current = null;
        const dx = event.touches[0].clientX - event.touches[1].clientX;
        const dy = event.touches[0].clientY - event.touches[1].clientY;
        const dist = Math.hypot(dx, dy);
        if (dist > 0) {
          pinchStartDistRef.current = dist;
          pinchStartScaleRef.current = scaleRef.current;
        }
        return;
      }

      if (event.touches.length === 1) {
        const touch = event.touches[0];
        const now = Date.now();
        const prev = lastTouchTapRef.current;
        if (
          prev &&
          now - prev.time <= 300 &&
          Math.hypot(touch.clientX - prev.x, touch.clientY - prev.y) <= 36
        ) {
          lastTouchTapRef.current = null;
          if (wipeDragActiveRef.current) {
            wipeDragActiveRef.current = false;
            wipeDragRectRef.current = null;
            cancelWipeRaf();
          }
          handleStageDoubleClick();
        } else {
          lastTouchTapRef.current = { time: now, x: touch.clientX, y: touch.clientY };
        }
      }
    },
    [cancelPanRaf, cancelWipeRaf, handleStageDoubleClick]
  );

  const handleStageTouchMove = useCallback(
    (event: ReactTouchEvent<HTMLDivElement>) => {
      if (event.touches.length === 2 && pinchStartDistRef.current !== null) {
        const dx = event.touches[0].clientX - event.touches[1].clientX;
        const dy = event.touches[0].clientY - event.touches[1].clientY;
        const dist = Math.hypot(dx, dy);
        if (dist > 0) {
          updateScale((pinchStartScaleRef.current * dist) / pinchStartDistRef.current);
        }
      }
    },
    [updateScale]
  );

  const handleStageTouchEnd = useCallback((event: ReactTouchEvent<HTMLDivElement>) => {
    if (event.touches.length < 2) {
      pinchStartDistRef.current = null;
    }
  }, []);

  const handleStageKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLDivElement>) => {
      if (scale <= LIGHTBOX_MIN_SCALE) return;
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.target !== event.currentTarget) return;

      const PAN_STEP_PX = 60;
      const { width, height } = getStageDimensions();
      if (event.key === 'ArrowUp') {
        event.preventDefault();
        setPan((prev) =>
          clampLightboxPan({ x: prev.x, y: prev.y + PAN_STEP_PX }, scale, width, height)
        );
      } else if (event.key === 'ArrowDown') {
        event.preventDefault();
        setPan((prev) =>
          clampLightboxPan({ x: prev.x, y: prev.y - PAN_STEP_PX }, scale, width, height)
        );
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        setPan((prev) =>
          clampLightboxPan({ x: prev.x + PAN_STEP_PX, y: prev.y }, scale, width, height)
        );
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        setPan((prev) =>
          clampLightboxPan({ x: prev.x - PAN_STEP_PX, y: prev.y }, scale, width, height)
        );
      } else if (event.key === 'Home') {
        event.preventDefault();
        setPan({ x: 0, y: 0 });
      }
    },
    [scale, getStageDimensions]
  );

  const handleWipeStagePointerMove = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (panDragRef.current?.active) {
        event.preventDefault();
        movePanDrag(event);
        return;
      }
      moveWipeDrag(event);
    },
    [movePanDrag, moveWipeDrag]
  );

  const handleWipeStagePointerUp = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (panDragRef.current?.active) {
        endPanDrag(event);
        return;
      }
      endWipeDrag(event);
    },
    [endPanDrag, endWipeDrag]
  );

  const handleSliderKeyDown = (event: ReactKeyboardEvent<HTMLElement>) => {
    const current = pendingPercentRef.current;
    if (event.key === 'Home') {
      event.preventDefault();
      commitWipePercent(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      commitWipePercent(100);
    } else if (event.key === 'PageUp') {
      event.preventDefault();
      commitWipePercent(clampPercent(current + 10));
    } else if (event.key === 'PageDown') {
      event.preventDefault();
      commitWipePercent(clampPercent(current - 10));
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
      event.preventDefault();
      commitWipePercent(clampPercent(current - (event.currentTarget.tagName === 'INPUT' ? 1 : 5)));
    } else if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
      event.preventDefault();
      commitWipePercent(clampPercent(current + (event.currentTarget.tagName === 'INPUT' ? 1 : 5)));
    }
  };

  const handleFadeSliderKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    const current = pendingFadeOpacityRef.current;
    if (event.key === 'Home') {
      event.preventDefault();
      commitFadePercent(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      commitFadePercent(100);
    } else if (event.key === 'PageUp') {
      event.preventDefault();
      commitFadePercent(clampPercent(current + 10));
    } else if (event.key === 'PageDown') {
      event.preventDefault();
      commitFadePercent(clampPercent(current - 10));
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
      event.preventDefault();
      commitFadePercent(clampPercent(current - 1));
    } else if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
      event.preventDefault();
      commitFadePercent(clampPercent(current + 1));
    }
  };

  const handlePrevPair = useCallback(() => {
    if (activeIndex > 0) {
      onSelectPair(COMPARISON_PAIRS[activeIndex - 1].id);
    }
  }, [activeIndex, onSelectPair]);

  const handleNextPair = useCallback(() => {
    if (activeIndex < COMPARISON_PAIRS.length - 1) {
      onSelectPair(COMPARISON_PAIRS[activeIndex + 1].id);
    }
  }, [activeIndex, onSelectPair]);

  const handleSelectorBarKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLDivElement>) => {
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        handlePrevPair();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        handleNextPair();
      }
    },
    [handlePrevPair, handleNextPair]
  );

  const imageTransformStyle = useMemo(
    () => ({
      transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${scale})`,
      transformOrigin: 'center center',
      transition: isPanning ? 'none' : 'transform 140ms ease-out',
    }),
    [pan.x, pan.y, scale, isPanning]
  );

  const isZoomed = scale > LIGHTBOX_MIN_SCALE;

  return (
    <div className="space-y-2.5">
      {/* Compact Consolidated Site Switcher & Mode/Framing/Zoom Toolbar */}
      <div className="bg-white rounded-2xl border border-border-hairline px-2.5 sm:px-3.5 py-2">
        <h3 className="sr-only">
          Then &amp; Now Location Comparisons ({activeIndex + 1} of {totalPairs})
        </h3>

        <div className="print-hidden flex flex-wrap items-center justify-between gap-2">
          {/* Inline Site Switcher Bar (Previous / Counter / Jump Select / Next) */}
          {/* biome-ignore lint/a11y/noStaticElementInteractions: ArrowLeft/ArrowRight site stepping on selector bar ignoring inputs */}
          <div
            onKeyDown={handleSelectorBarKeyDown}
            className="flex items-center gap-1.5 min-w-0 flex-1 basis-[360px] max-w-xl"
          >
            <button
              type="button"
              onClick={handlePrevPair}
              disabled={activeIndex === 0}
              aria-label="Previous comparison site"
              className="inline-flex items-center justify-center gap-1 px-2 sm:px-2.5 min-h-[44px] min-w-[44px] sm:min-h-[36px] sm:min-w-[36px] rounded-xl bg-paper-bg border border-control-border text-xs font-semibold text-ink-primary hover:bg-surface-muted disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shrink-0"
            >
              <ChevronLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Previous</span>
            </button>

            <span
              data-testid="comparison-site-counter"
              className="px-2 py-1 rounded-lg bg-paper-bg border border-border-hairline text-xs font-mono-ref font-semibold text-ink-secondary tabular-nums whitespace-nowrap shrink-0"
            >
              {activeIndex + 1} / {totalPairs}
            </span>

            <label htmlFor="comparison-site-select" className="sr-only">
              Jump to Bucknall comparison site
            </label>
            <select
              id="comparison-site-select"
              value={activePair.id}
              onChange={(e) => onSelectPair(e.target.value)}
              className="flex-1 min-w-[160px] min-h-[44px] sm:min-h-[36px] px-2.5 py-1 rounded-xl bg-paper-bg border border-control-border text-xs font-semibold text-ink-primary cursor-pointer truncate"
            >
              {COMPARISON_PAIRS.map((pair, idx) => (
                <option key={pair.id} value={pair.id}>
                  {idx + 1}. {pair.title}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleNextPair}
              disabled={activeIndex === totalPairs - 1}
              aria-label="Next comparison site"
              className="inline-flex items-center justify-center gap-1 px-2 sm:px-2.5 min-h-[44px] min-w-[44px] sm:min-h-[36px] sm:min-w-[36px] rounded-xl bg-paper-bg border border-control-border text-xs font-semibold text-ink-primary hover:bg-surface-muted disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shrink-0"
            >
              <span className="hidden sm:inline">Next</span>
              <ChevronRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 justify-between sm:justify-end xl:shrink-0 max-w-full">
            {/* Mode Toggle */}
            {/* biome-ignore lint/a11y/useSemanticElements: segmented mode switcher uses ARIA group */}
            <div
              className="inline-flex items-center gap-0.5 sm:gap-1 rounded-xl bg-surface-muted p-1 border border-border-hairline"
              role="group"
              aria-label="Comparison display mode"
            >
              {(
                [
                  {
                    id: 'wipe',
                    label: 'Wipe Slider',
                    shortLabel: 'Wipe',
                    icon: SquareAxisVertical,
                  },
                  { id: 'fade', label: 'Fade', shortLabel: 'Fade', icon: Blend },
                  {
                    id: 'side-by-side',
                    label: 'Side-by-Side',
                    shortLabel: 'Side-by-Side',
                    icon: Columns2,
                  },
                  { id: 'toggle', label: 'Toggle', shortLabel: 'Toggle', icon: Layers },
                ] as const
              ).map((opt) => {
                const Icon = opt.icon;
                const active = mode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setMode(opt.id)}
                    className={`inline-flex items-center gap-1 px-2 sm:px-2.5 py-1 min-h-[44px] sm:min-h-[32px] rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                      active ? 'bg-ink-primary text-white' : 'text-ink-primary hover:bg-white/70'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    {opt.label === opt.shortLabel ? (
                      <span>{opt.label}</span>
                    ) : (
                      <>
                        <span className="hidden sm:inline">{opt.label}</span>
                        <span className="sm:hidden">{opt.shortLabel}</span>
                      </>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="relative" ref={moreMenuRef}>
              <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={moreMenuOpen}
                aria-controls="comparison-more-menu"
                onClick={() => setMoreMenuOpen((prev) => !prev)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 min-h-[44px] sm:min-h-[34px] rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
                  moreMenuOpen || browserOpen
                    ? 'bg-blue-brick text-white border-blue-brick'
                    : 'bg-paper-bg text-ink-primary border-control-border hover:bg-surface-muted'
                }`}
              >
                <MoreHorizontal className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>More</span>
              </button>

              {moreMenuOpen && (
                <div
                  id="comparison-more-menu"
                  role="menu"
                  aria-label="More comparison controls"
                  className="popover-reveal absolute right-0 top-full mt-1.5 z-30 w-64 max-w-[calc(100vw-2rem)] rounded-xl bg-white border border-control-border shadow-floating p-2.5 space-y-2"
                >
                  {(mode === 'wipe' || mode === 'fade') && (
                    <div className="flex items-center justify-between gap-2 pb-2 border-b border-border-hairline">
                      <span className="text-xs font-semibold text-ink-secondary">Framing</span>
                      {/* biome-ignore lint/a11y/useSemanticElements: framing toggle uses ARIA group */}
                      <div
                        className="inline-flex items-center gap-0.5 rounded-lg bg-paper-bg p-0.5 border border-border-hairline"
                        role="group"
                        aria-label="Comparison plate framing"
                      >
                        <button
                          type="button"
                          aria-pressed={plateFit === 'contain'}
                          onClick={() => setPlateFit('contain')}
                          className={`px-2.5 min-h-[32px] rounded-md text-xs font-semibold cursor-pointer transition-colors ${
                            plateFit === 'contain'
                              ? 'bg-blue-brick text-white'
                              : 'text-ink-primary hover:bg-surface-muted'
                          }`}
                        >
                          Fit
                        </button>
                        <button
                          type="button"
                          aria-pressed={plateFit === 'cover'}
                          onClick={() => setPlateFit('cover')}
                          className={`px-2.5 min-h-[32px] rounded-md text-xs font-semibold cursor-pointer transition-colors ${
                            plateFit === 'cover'
                              ? 'bg-blue-brick text-white'
                              : 'text-ink-primary hover:bg-surface-muted'
                          }`}
                        >
                          Fill
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-border-hairline">
                    <span className="text-xs font-semibold text-ink-secondary">Zoom</span>
                    {/* biome-ignore lint/a11y/useSemanticElements: zoom controls use ARIA group */}
                    <div
                      className="inline-flex items-center gap-0.5 rounded-lg bg-paper-bg p-0.5 border border-border-hairline"
                      role="group"
                      aria-label="Synchronized comparison zoom controls"
                    >
                      <button
                        type="button"
                        onClick={handleZoomOut}
                        disabled={scale <= LIGHTBOX_MIN_SCALE}
                        aria-label="Zoom out comparison"
                        className="inline-flex items-center justify-center w-8 h-8 rounded-md text-ink-primary hover:bg-surface-muted disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
                      >
                        <ZoomOut className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={handleZoomReset}
                        disabled={!isZoomed}
                        className="inline-flex items-center gap-1 px-2 h-8 rounded-md text-xs font-mono-ref font-semibold text-ink-primary hover:bg-surface-muted disabled:opacity-60 cursor-pointer tabular-nums transition-colors"
                      >
                        {isZoomed && <RotateCcw className="w-3 h-3" aria-hidden="true" />}
                        <span>{Math.round(scale * 100)}%</span>
                        <span className="sr-only">, reset comparison zoom</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleZoomIn}
                        disabled={scale >= LIGHTBOX_MAX_SCALE}
                        aria-label="Zoom in comparison"
                        className="inline-flex items-center justify-center w-8 h-8 rounded-md text-ink-primary hover:bg-surface-muted disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
                      >
                        <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-0.5">
                    <button
                      type="button"
                      role="menuitemcheckbox"
                      aria-checked={isSaved}
                      onClick={() => toggleComparison(activePair.id)}
                      className={`w-full flex items-center gap-2 px-2.5 py-2 min-h-[36px] rounded-lg text-xs font-semibold cursor-pointer transition-colors text-left ${
                        isSaved
                          ? 'bg-potteries-brick text-white'
                          : 'text-ink-primary hover:bg-surface-muted'
                      }`}
                    >
                      <Bookmark className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{isSaved ? 'Saved' : 'Save'}</span>
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => void handleCopyComparisonLink()}
                      className={`w-full flex items-center gap-2 px-2.5 py-2 min-h-[36px] rounded-lg text-xs font-semibold cursor-pointer transition-colors text-left ${
                        copiedLink
                          ? 'bg-[#2B593F] text-white'
                          : 'text-ink-primary hover:bg-surface-muted'
                      }`}
                    >
                      {copiedLink ? (
                        <>
                          <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <LinkHorizontal className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>Copy link</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      aria-expanded={browserOpen}
                      aria-controls="comparison-site-browser"
                      onClick={() => {
                        setBrowserOpen((prev) => !prev);
                        setMoreMenuOpen(false);
                      }}
                      className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 min-h-[36px] rounded-lg text-xs font-semibold cursor-pointer transition-colors text-left ${
                        browserOpen
                          ? 'bg-blue-brick text-white'
                          : 'text-ink-primary hover:bg-surface-muted'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2">
                        <Grid2x2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>Browse all {totalPairs} sites</span>
                      </span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 shrink-0 transition-transform duration-150 motion-reduce:transition-none ${
                          browserOpen ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Collapsible Visual Site Browser Panel */}
        {browserOpen && (
          <div
            id="comparison-site-browser"
            data-testid="comparison-site-browser"
            className="print-hidden view-reveal mt-2.5 pt-2.5 border-t border-border-hairline space-y-2.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <SearchInput
                id="comparison-browser-search"
                label="Filter comparison sites by title, location, or notes"
                value={browserQuery}
                onChange={setBrowserQuery}
                placeholder={`Filter all ${totalPairs} sites…`}
                clearLabel="Clear comparison site filter"
                widthClass="flex-1 min-w-0 sm:max-w-sm"
                variant="editorial"
              />
              <span className="text-xs font-mono-ref text-ink-secondary tabular-nums">
                Showing {filteredBrowserPairs.length} of {totalPairs} sites
              </span>
            </div>

            {filteredBrowserPairs.length === 0 ? (
              <div className="rounded-xl bg-paper-bg border border-border-hairline p-4 text-center space-y-2">
                <p className="text-xs text-ink-secondary">
                  No comparison sites match &ldquo;{browserQuery}&rdquo;.
                </p>
                <button
                  type="button"
                  onClick={() => setBrowserQuery('')}
                  className="inline-flex items-center justify-center px-3 py-1.5 min-h-[44px] sm:min-h-[34px] rounded-lg bg-white border border-control-border text-xs font-semibold text-potteries-brick hover:bg-surface-muted transition-colors cursor-pointer"
                >
                  Reset site search
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-80 overflow-y-auto pr-0.5">
                {filteredBrowserPairs.map((pair) => {
                  const pairIdx = COMPARISON_PAIR_INDEX_BY_ID.get(pair.id) ?? 0;
                  const isCurrent = pair.id === activePair.id;
                  const thumbItem = GALLERY_BY_FILE.get(pair.beforeFile);
                  return (
                    <button
                      key={pair.id}
                      type="button"
                      aria-current={isCurrent ? 'true' : undefined}
                      onClick={() => {
                        onSelectPair(pair.id);
                        setBrowserOpen(false);
                      }}
                      className={`text-left flex items-start gap-2.5 p-2 min-h-[44px] rounded-xl border transition-colors cursor-pointer ${
                        isCurrent
                          ? 'bg-potteries-brick/10 border-potteries-brick ring-1 ring-potteries-brick'
                          : 'bg-paper-bg/70 border-control-border hover:border-potteries-brick hover:bg-white'
                      }`}
                    >
                      <span className="w-16 h-12 rounded-lg overflow-hidden bg-surface-muted shrink-0 block">
                        {thumbItem ? (
                          <ResponsivePicture
                            file={thumbItem.file}
                            alt={thumbItem.alt}
                            variant={thumbItem.variant}
                            mode="thumbnail"
                            sizes="64px"
                            width={64}
                            height={48}
                            loading="lazy"
                            className="w-full h-full object-cover"
                          />
                        ) : null}
                      </span>
                      <span className="min-w-0 flex-1 space-y-0.5">
                        <span className="block text-xs font-mono-ref font-semibold text-potteries-brick">
                          #{pairIdx + 1} · {pair.location}
                        </span>
                        <span className="block text-xs font-semibold text-ink-primary line-clamp-2 leading-snug">
                          {pair.title}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Active Comparison Stage */}
      <article className="bg-white rounded-2xl border border-border-hairline p-3 sm:p-4 space-y-2.5 sm:space-y-3 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="hidden sm:block text-xs font-mono-ref uppercase tracking-wider text-potteries-brick truncate">
              {activePair.location}
            </p>
            <h4 className="text-base sm:text-xl font-bold text-ink-primary leading-tight">
              {activePair.title}
            </h4>
          </div>
          {activePair.landmarkId && onJumpToMap && (
            <button
              type="button"
              onClick={() => onJumpToMap(activePair.landmarkId as string)}
              className="print-hidden inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-xl bg-[#1F4E5F] text-white hover:bg-[#163B49] text-xs font-semibold cursor-pointer shrink-0"
            >
              <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
              <span>View on map</span>
            </button>
          )}
        </div>

        {/* Interactive Stage (Screen) */}
        {beforeItem && afterItem && (
          <div className="print-hidden">
            {mode === 'wipe' && (
              <div className="space-y-2">
                {/* Exterior Then / Now Label Bar (untruncated on mobile & desktop) */}
                <div
                  data-testid="comparison-exterior-labels"
                  style={stageWidthStyle}
                  className="w-full mx-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-1 text-xs font-mono-ref"
                >
                  <span className="inline-flex items-baseline gap-1.5 text-ink-primary">
                    <span className="px-1.5 py-0.5 rounded bg-potteries-brick text-white text-xs font-semibold uppercase tracking-wider shrink-0">
                      Then
                    </span>
                    <span className="font-semibold">{beforeDisplayLabel}</span>
                  </span>
                  <span className="inline-flex items-baseline gap-1.5 text-ink-primary">
                    <span className="px-1.5 py-0.5 rounded bg-blue-brick text-white text-xs font-semibold uppercase tracking-wider shrink-0">
                      Now
                    </span>
                    <span className="font-semibold">{afterDisplayLabel}</span>
                  </span>
                </div>

                <div
                  ref={wipeStageRef}
                  data-testid="comparison-wipe-stage"
                  data-plate-fit={plateFit}
                  role="application"
                  // biome-ignore lint/a11y/noNoninteractiveTabindex: zoomed comparison stage supports Arrow-key and Home panning when magnified
                  tabIndex={0}
                  aria-label={
                    isZoomed
                      ? `${activePair.title} wipe comparison stage, zoomed to ${Math.round(scale * 100)}%. Use arrow keys to pan and Home to centre.`
                      : `${activePair.title} wipe comparison stage`
                  }
                  onPointerDown={handleWipeStagePointerDown}
                  onPointerMove={handleWipeStagePointerMove}
                  onPointerUp={handleWipeStagePointerUp}
                  onPointerCancel={handleWipeStagePointerUp}
                  onTouchStart={handleStageTouchStart}
                  onTouchMove={handleStageTouchMove}
                  onTouchEnd={handleStageTouchEnd}
                  onTouchCancel={handleStageTouchEnd}
                  onKeyDown={handleStageKeyDown}
                  onDoubleClick={handleStageDoubleClick}
                  style={stageBoundsStyle}
                  className={`relative ${COMPARE_STAGE_HEIGHT_CAP_CLASS} rounded-xl overflow-hidden bg-ink-primary border border-border-hairline select-none touch-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-potteries-brick ${
                    isZoomed ? (isPanning ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-ew-resize'
                  }`}
                >
                  {/* After (Right / Base) */}
                  <div className="absolute inset-0 flex items-center justify-center bg-ink-primary overflow-hidden">
                    <div
                      ref={panAfterTransformRef}
                      className="w-full h-full"
                      style={imageTransformStyle}
                    >
                      <ResponsivePicture
                        file={afterItem.file}
                        alt={afterItem.alt}
                        variant={afterItem.variant}
                        mode="display"
                        sizes={COMPARE_SIZES}
                        loading="eager"
                        decoding="async"
                        fetchPriority="high"
                        pictureClassName="w-full h-full block"
                        className={`w-full h-full ${plateFitClass} pointer-events-none`}
                      />
                    </div>
                  </div>
                  {/* Before (Left / Clipped Overlay) */}
                  <div
                    ref={wipeBeforeOverlayRef}
                    className="absolute inset-0 flex items-center justify-center bg-ink-primary overflow-hidden"
                    style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
                  >
                    <div
                      ref={panBeforeTransformRef}
                      className="w-full h-full"
                      style={imageTransformStyle}
                    >
                      <ResponsivePicture
                        file={beforeItem.file}
                        alt={beforeItem.alt}
                        variant={beforeItem.variant}
                        mode="display"
                        sizes={COMPARE_SIZES}
                        loading="eager"
                        decoding="async"
                        fetchPriority="high"
                        pictureClassName="w-full h-full block"
                        className={`w-full h-full ${plateFitClass} pointer-events-none`}
                      />
                    </div>
                  </div>

                  {/* Crisp Vertical Dividing Line */}
                  <div
                    ref={wipeDividerLineRef}
                    aria-hidden="true"
                    className="pointer-events-none absolute top-0 bottom-0 w-0.5 -translate-x-1/2 bg-white shadow-[0_0_6px_rgba(0,0,0,0.7)]"
                    style={{ left: `${sliderPos}%` }}
                  />

                  {/* 48px Terracotta Circular Drag Handle (always interactive even when zoomed) */}
                  <div
                    ref={wipeHandleRef}
                    data-testid="comparison-wipe-handle"
                    aria-hidden="true"
                    onPointerDown={startWipeDrag}
                    onPointerMove={moveWipeDrag}
                    onPointerUp={endWipeDrag}
                    onPointerCancel={endWipeDrag}
                    style={{ left: `clamp(24px, ${sliderPos}%, calc(100% - 24px))` }}
                    className="pointer-events-auto touch-none absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-potteries-brick text-white border-2 border-white shadow-floating flex items-center justify-center cursor-ew-resize hover:bg-potteries-brick-hover"
                  >
                    <ArrowLeftRight className="w-5 h-5" aria-hidden="true" />
                  </div>
                </div>

                {/* Accessible Range Slider + Lightbox Zoom Triggers */}
                <div
                  style={stageWidthStyle}
                  className={`${COMPARE_SLIDER_ROW_WIDTH_CLASS} flex flex-wrap items-center gap-2.5 px-1`}
                >
                  <label
                    htmlFor="comparison-wipe-slider"
                    className="text-xs font-mono-ref text-ink-secondary shrink-0"
                  >
                    Wipe position
                  </label>
                  <input
                    ref={wipeSliderInputRef}
                    id="comparison-wipe-slider"
                    type="range"
                    min={0}
                    max={100}
                    defaultValue={sliderPos}
                    onChange={(e) => scheduleWipeDomPercent(clampPercent(Number(e.target.value)))}
                    onPointerUp={() => commitWipePercent(pendingPercentRef.current)}
                    onBlur={() => commitWipePercent(pendingPercentRef.current)}
                    onKeyDown={handleSliderKeyDown}
                    aria-valuetext={`${sliderPos}% historic view, ${100 - sliderPos}% modern view`}
                    className="flex-1 min-w-[140px] accent-potteries-brick cursor-pointer"
                  />
                  <span
                    ref={wipeReadoutRef}
                    className="text-xs font-mono-ref text-ink-primary tabular-nums w-10 text-right"
                  >
                    {sliderPos}%
                  </span>
                  {onSelectImage && (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onSelectImage(beforeItem, [beforeItem, afterItem])}
                        className="inline-flex items-center gap-1 px-2.5 py-1 min-h-[32px] rounded-lg bg-paper-bg border border-control-border text-ink-primary hover:bg-surface-muted text-xs font-semibold cursor-pointer"
                      >
                        <Expand className="w-3.5 h-3.5 text-potteries-brick" aria-hidden="true" />
                        <span>Full screen Then</span>
                        <span className="sr-only">
                          {' '}
                          — open full-screen historic plate: {beforeItem.caption}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectImage(afterItem, [beforeItem, afterItem])}
                        className="inline-flex items-center gap-1 px-2.5 py-1 min-h-[32px] rounded-lg bg-paper-bg border border-control-border text-ink-primary hover:bg-surface-muted text-xs font-semibold cursor-pointer"
                      >
                        <Expand className="w-3.5 h-3.5 text-blue-brick" aria-hidden="true" />
                        <span>Full screen Now</span>
                        <span className="sr-only">
                          {' '}
                          — open full-screen modern plate: {afterItem.caption}
                        </span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {mode === 'fade' && (
              <div className="space-y-2">
                {/* Exterior Then / Now Label Bar (untruncated on mobile & desktop) */}
                <div
                  data-testid="comparison-exterior-labels"
                  style={stageWidthStyle}
                  className="w-full mx-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-1 text-xs font-mono-ref"
                >
                  <span className="inline-flex items-baseline gap-1.5 text-ink-primary">
                    <span className="px-1.5 py-0.5 rounded bg-potteries-brick text-white text-xs font-semibold uppercase tracking-wider shrink-0">
                      Then
                    </span>
                    <span className="font-semibold">{beforeDisplayLabel}</span>
                  </span>
                  <span className="inline-flex items-baseline gap-1.5 text-ink-primary">
                    <span className="px-1.5 py-0.5 rounded bg-blue-brick text-white text-xs font-semibold uppercase tracking-wider shrink-0">
                      Now
                    </span>
                    <span className="font-semibold">{afterDisplayLabel}</span>
                  </span>
                </div>

                <div
                  ref={activeStageRef}
                  data-testid="comparison-fade-stage"
                  data-plate-fit={plateFit}
                  role="application"
                  // biome-ignore lint/a11y/noNoninteractiveTabindex: zoomed comparison stage supports Arrow-key and Home panning when magnified
                  tabIndex={0}
                  aria-label={
                    isZoomed
                      ? `${activePair.title} fade comparison stage, zoomed to ${Math.round(scale * 100)}%. Use arrow keys to pan and Home to centre.`
                      : `${activePair.title} fade comparison stage`
                  }
                  onPointerDown={startPanDrag}
                  onPointerMove={movePanDrag}
                  onPointerUp={endPanDrag}
                  onPointerCancel={endPanDrag}
                  onTouchStart={handleStageTouchStart}
                  onTouchMove={handleStageTouchMove}
                  onTouchEnd={handleStageTouchEnd}
                  onTouchCancel={handleStageTouchEnd}
                  onKeyDown={handleStageKeyDown}
                  onDoubleClick={handleStageDoubleClick}
                  style={stageBoundsStyle}
                  className={`relative ${COMPARE_STAGE_HEIGHT_CAP_CLASS} rounded-xl overflow-hidden bg-ink-primary border border-border-hairline select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-potteries-brick ${
                    isZoomed ? 'touch-none' : 'touch-pan-y'
                  } ${isZoomed ? (isPanning ? 'cursor-grabbing' : 'cursor-grab') : ''}`}
                >
                  {/* Historic (Base) */}
                  <div className="absolute inset-0 flex items-center justify-center bg-ink-primary overflow-hidden">
                    <div
                      ref={panBeforeTransformRef}
                      className="w-full h-full"
                      style={imageTransformStyle}
                    >
                      <ResponsivePicture
                        file={beforeItem.file}
                        alt={beforeItem.alt}
                        variant={beforeItem.variant}
                        mode="display"
                        sizes={COMPARE_SIZES}
                        loading="eager"
                        decoding="async"
                        fetchPriority="high"
                        pictureClassName="w-full h-full block"
                        className={`w-full h-full ${plateFitClass} pointer-events-none`}
                      />
                    </div>
                  </div>
                  {/* Modern (Crossfaded Overlay) */}
                  <div
                    ref={fadeOverlayRef}
                    data-testid="comparison-fade-overlay"
                    className="absolute inset-0 flex items-center justify-center bg-ink-primary overflow-hidden"
                    style={{ opacity: fadeOpacity / 100 }}
                  >
                    <div
                      ref={panAfterTransformRef}
                      className="w-full h-full"
                      style={imageTransformStyle}
                    >
                      <ResponsivePicture
                        file={afterItem.file}
                        alt={afterItem.alt}
                        variant={afterItem.variant}
                        mode="display"
                        sizes={COMPARE_SIZES}
                        loading="eager"
                        decoding="async"
                        fetchPriority="high"
                        pictureClassName="w-full h-full block"
                        className={`w-full h-full ${plateFitClass} pointer-events-none`}
                      />
                    </div>
                  </div>
                </div>

                {/* Accessible Fade Opacity Slider + Lightbox Zoom Triggers */}
                <div
                  style={stageWidthStyle}
                  className={`${COMPARE_SLIDER_ROW_WIDTH_CLASS} flex flex-wrap items-center gap-2.5 px-1`}
                >
                  <label
                    htmlFor="comparison-fade-slider"
                    className="text-xs font-mono-ref text-ink-secondary shrink-0"
                  >
                    Fade opacity
                  </label>
                  <input
                    ref={fadeSliderInputRef}
                    id="comparison-fade-slider"
                    type="range"
                    min={0}
                    max={100}
                    defaultValue={fadeOpacity}
                    onChange={(e) => scheduleFadeDomPercent(clampPercent(Number(e.target.value)))}
                    onPointerUp={() => commitFadePercent(pendingFadeOpacityRef.current)}
                    onBlur={() => commitFadePercent(pendingFadeOpacityRef.current)}
                    onKeyDown={handleFadeSliderKeyDown}
                    aria-valuetext={`${fadeOpacity}% modern view, ${100 - fadeOpacity}% historic view`}
                    className="flex-1 min-w-[140px] accent-potteries-brick cursor-pointer"
                  />
                  <span
                    ref={fadeReadoutRef}
                    className="text-xs font-mono-ref text-ink-primary tabular-nums w-10 text-right"
                  >
                    {fadeOpacity}%
                  </span>
                  {onSelectImage && (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onSelectImage(beforeItem, [beforeItem, afterItem])}
                        className="inline-flex items-center gap-1 px-2.5 py-1 min-h-[32px] rounded-lg bg-paper-bg border border-control-border text-ink-primary hover:bg-surface-muted text-xs font-semibold cursor-pointer"
                      >
                        <Expand className="w-3.5 h-3.5 text-potteries-brick" aria-hidden="true" />
                        <span>Full screen Then</span>
                        <span className="sr-only">
                          {' '}
                          — open full-screen historic plate: {beforeItem.caption}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectImage(afterItem, [beforeItem, afterItem])}
                        className="inline-flex items-center gap-1 px-2.5 py-1 min-h-[32px] rounded-lg bg-paper-bg border border-control-border text-ink-primary hover:bg-surface-muted text-xs font-semibold cursor-pointer"
                      >
                        <Expand className="w-3.5 h-3.5 text-blue-brick" aria-hidden="true" />
                        <span>Full screen Now</span>
                        <span className="sr-only">
                          {' '}
                          — open full-screen modern plate: {afterItem.caption}
                        </span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {mode === 'side-by-side' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <figure className="rounded-xl border border-border-hairline overflow-hidden bg-paper-bg">
                  <div
                    ref={activeStageRef}
                    data-testid="comparison-side-before-stage"
                    role="application"
                    // biome-ignore lint/a11y/noNoninteractiveTabindex: zoomed comparison stage supports Arrow-key and Home panning when magnified
                    tabIndex={0}
                    aria-label={
                      isZoomed
                        ? `${activePair.title} historic plate, zoomed to ${Math.round(scale * 100)}%. Use arrow keys to pan and Home to centre.`
                        : `${activePair.title} historic plate`
                    }
                    onPointerDown={startPanDrag}
                    onPointerMove={movePanDrag}
                    onPointerUp={endPanDrag}
                    onPointerCancel={endPanDrag}
                    onTouchStart={handleStageTouchStart}
                    onTouchMove={handleStageTouchMove}
                    onTouchEnd={handleStageTouchEnd}
                    onTouchCancel={handleStageTouchEnd}
                    onKeyDown={handleStageKeyDown}
                    onDoubleClick={handleStageDoubleClick}
                    className={`relative w-full aspect-[4/3] overflow-hidden bg-surface-muted select-none p-2 flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-potteries-brick ${
                      isZoomed ? 'touch-none' : 'touch-pan-y'
                    } ${isZoomed ? (isPanning ? 'cursor-grabbing' : 'cursor-grab') : ''}`}
                  >
                    <div
                      ref={panBeforeTransformRef}
                      className="w-full h-full flex items-center justify-center"
                      style={imageTransformStyle}
                    >
                      <ResponsivePicture
                        file={beforeItem.file}
                        alt={beforeItem.alt}
                        variant={beforeItem.variant}
                        mode="display"
                        sizes="(min-width: 1200px) 560px, (min-width: 768px) 46vw, 92vw"
                        pictureClassName="w-full h-full flex items-center justify-center"
                        className="max-h-full max-w-full object-contain pointer-events-none"
                      />
                    </div>
                  </div>
                  <figcaption className="p-3 text-xs space-y-1 border-t border-border-hairline">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-ref font-semibold text-potteries-brick">
                        Then · {beforeDisplayLabel}
                      </span>
                      {onSelectImage && (
                        <button
                          type="button"
                          onClick={() => onSelectImage(beforeItem, [beforeItem, afterItem])}
                          className="inline-flex items-center gap-1 px-2 py-1 min-h-[32px] rounded-lg bg-paper-bg border border-control-border text-ink-primary hover:bg-surface-muted text-xs font-semibold cursor-pointer shrink-0"
                        >
                          <Expand className="w-3.5 h-3.5 text-potteries-brick" aria-hidden="true" />
                          <span>Full screen Then</span>
                          <span className="sr-only">
                            — open full-screen historic plate: {beforeItem.caption}
                          </span>
                        </button>
                      )}
                    </div>
                    <p className="text-ink-primary">{beforeItem.caption}</p>
                  </figcaption>
                </figure>
                <figure className="rounded-xl border border-border-hairline overflow-hidden bg-paper-bg">
                  <div
                    ref={secondaryStageRef}
                    data-testid="comparison-side-after-stage"
                    role="application"
                    // biome-ignore lint/a11y/noNoninteractiveTabindex: zoomed comparison stage supports Arrow-key and Home panning when magnified
                    tabIndex={0}
                    aria-label={
                      isZoomed
                        ? `${activePair.title} modern plate, zoomed to ${Math.round(scale * 100)}%. Use arrow keys to pan and Home to centre.`
                        : `${activePair.title} modern plate`
                    }
                    onPointerDown={startPanDrag}
                    onPointerMove={movePanDrag}
                    onPointerUp={endPanDrag}
                    onPointerCancel={endPanDrag}
                    onTouchStart={handleStageTouchStart}
                    onTouchMove={handleStageTouchMove}
                    onTouchEnd={handleStageTouchEnd}
                    onTouchCancel={handleStageTouchEnd}
                    onKeyDown={handleStageKeyDown}
                    onDoubleClick={handleStageDoubleClick}
                    className={`relative w-full aspect-[4/3] overflow-hidden bg-surface-muted select-none p-2 flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-potteries-brick ${
                      isZoomed ? 'touch-none' : 'touch-pan-y'
                    } ${isZoomed ? (isPanning ? 'cursor-grabbing' : 'cursor-grab') : ''}`}
                  >
                    <div
                      ref={panAfterTransformRef}
                      className="w-full h-full flex items-center justify-center"
                      style={imageTransformStyle}
                    >
                      <ResponsivePicture
                        file={afterItem.file}
                        alt={afterItem.alt}
                        variant={afterItem.variant}
                        mode="display"
                        sizes="(min-width: 1200px) 560px, (min-width: 768px) 46vw, 92vw"
                        pictureClassName="w-full h-full flex items-center justify-center"
                        className="max-h-full max-w-full object-contain pointer-events-none"
                      />
                    </div>
                  </div>
                  <figcaption className="p-3 text-xs space-y-1 border-t border-border-hairline">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-ref font-semibold text-blue-brick">
                        Now · {afterDisplayLabel}
                      </span>
                      {onSelectImage && (
                        <button
                          type="button"
                          onClick={() => onSelectImage(afterItem, [beforeItem, afterItem])}
                          className="inline-flex items-center gap-1 px-2 py-1 min-h-[32px] rounded-lg bg-paper-bg border border-control-border text-ink-primary hover:bg-surface-muted text-xs font-semibold cursor-pointer shrink-0"
                        >
                          <Expand className="w-3.5 h-3.5 text-blue-brick" aria-hidden="true" />
                          <span>Full screen Now</span>
                          <span className="sr-only">
                            — open full-screen modern plate: {afterItem.caption}
                          </span>
                        </button>
                      )}
                    </div>
                    <p className="text-ink-primary">{afterItem.caption}</p>
                  </figcaption>
                </figure>
              </div>
            )}

            {mode === 'toggle' && (
              <div className="space-y-3 max-w-4xl mx-auto">
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    aria-pressed={!showAfterInToggle}
                    onClick={() => setShowAfterInToggle(false)}
                    className={`px-3.5 py-1.5 min-h-[36px] rounded-full text-xs font-semibold border cursor-pointer ${
                      !showAfterInToggle
                        ? 'bg-potteries-brick text-white border-potteries-brick'
                        : 'bg-paper-bg text-ink-primary border-control-border'
                    }`}
                  >
                    Then ({beforeDisplayLabel})
                  </button>
                  <button
                    type="button"
                    aria-pressed={showAfterInToggle}
                    onClick={() => setShowAfterInToggle(true)}
                    className={`px-3.5 py-1.5 min-h-[36px] rounded-full text-xs font-semibold border cursor-pointer ${
                      showAfterInToggle
                        ? 'bg-blue-brick text-white border-blue-brick'
                        : 'bg-paper-bg text-ink-primary border-control-border'
                    }`}
                  >
                    Now ({afterDisplayLabel})
                  </button>
                  {onSelectImage && (
                    <button
                      type="button"
                      onClick={() =>
                        onSelectImage(showAfterInToggle ? afterItem : beforeItem, [
                          beforeItem,
                          afterItem,
                        ])
                      }
                      className="inline-flex items-center gap-1 px-3 py-1.5 min-h-[36px] rounded-full bg-paper-bg border border-control-border text-ink-primary hover:bg-surface-muted text-xs font-semibold cursor-pointer"
                    >
                      <Expand className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Full screen</span>
                      <span className="sr-only">
                        {' '}
                        — {showAfterInToggle ? 'modern' : 'historic'} plate:{' '}
                        {(showAfterInToggle ? afterItem : beforeItem).caption}
                      </span>
                    </button>
                  )}
                </div>
                <div
                  ref={activeStageRef}
                  data-testid="comparison-toggle-stage"
                  role="application"
                  // biome-ignore lint/a11y/noNoninteractiveTabindex: zoomed comparison stage supports Arrow-key and Home panning when magnified
                  tabIndex={0}
                  aria-label={
                    isZoomed
                      ? `${activePair.title} toggle comparison stage, zoomed to ${Math.round(scale * 100)}%. Use arrow keys to pan and Home to centre.`
                      : `${activePair.title} toggle comparison stage`
                  }
                  onPointerDown={startPanDrag}
                  onPointerMove={movePanDrag}
                  onPointerUp={endPanDrag}
                  onPointerCancel={endPanDrag}
                  onTouchStart={handleStageTouchStart}
                  onTouchMove={handleStageTouchMove}
                  onTouchEnd={handleStageTouchEnd}
                  onTouchCancel={handleStageTouchEnd}
                  onKeyDown={handleStageKeyDown}
                  onDoubleClick={handleStageDoubleClick}
                  style={stageBoundsStyle}
                  className={`${COMPARE_STAGE_HEIGHT_CAP_CLASS} rounded-xl overflow-hidden bg-ink-primary border border-border-hairline p-2 flex items-center justify-center select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-potteries-brick ${
                    isZoomed ? 'touch-none' : 'touch-pan-y'
                  } ${isZoomed ? (isPanning ? 'cursor-grabbing' : 'cursor-grab') : ''}`}
                >
                  <div
                    ref={panBeforeTransformRef}
                    className="w-full h-full flex items-center justify-center"
                    style={imageTransformStyle}
                  >
                    <ResponsivePicture
                      file={(showAfterInToggle ? afterItem : beforeItem).file}
                      alt={(showAfterInToggle ? afterItem : beforeItem).alt}
                      variant={(showAfterInToggle ? afterItem : beforeItem).variant}
                      mode="display"
                      sizes={COMPARE_SIZES}
                      pictureClassName="w-full h-full flex items-center justify-center"
                      className="max-h-full max-w-full object-contain pointer-events-none"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Print-Friendly Side-by-Side Output (mounted only in print mode to prevent duplicate screen fetches) */}
        {isPrinting && beforeItem && afterItem && (
          <div className="hidden print:grid grid-cols-2 gap-4">
            <div className="border border-border-hairline p-2">
              <p className="text-xs font-mono-ref font-semibold mb-1">Then: {beforeDisplayLabel}</p>
              <ResponsivePicture
                file={beforeItem.file}
                alt={beforeItem.alt}
                variant={beforeItem.variant}
                mode="display"
                sizes={COMPARE_SIZES}
                className="w-full h-auto object-contain"
              />
              <p className="text-xs mt-1">{beforeItem.caption}</p>
            </div>
            <div className="border border-border-hairline p-2">
              <p className="text-xs font-mono-ref font-semibold mb-1">Now: {afterDisplayLabel}</p>
              <ResponsivePicture
                file={afterItem.file}
                alt={afterItem.alt}
                variant={afterItem.variant}
                mode="display"
                sizes={COMPARE_SIZES}
                className="w-full h-auto object-contain"
              />
              <p className="text-xs mt-1">{afterItem.caption}</p>
            </div>
          </div>
        )}

        {/* Alternate Plate Pickers */}
        {(beforeAlternates.length > 1 || afterAlternates.length > 1) && (
          <div className="print-hidden grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-surface-muted">
            {beforeAlternates.length > 1 && (
              <div className="space-y-1">
                <label
                  htmlFor="compare-before-select"
                  className="block text-xs font-mono-ref text-ink-secondary"
                >
                  Historic (“Then”) plate:
                </label>
                <select
                  id="compare-before-select"
                  value={beforeFile}
                  onChange={(e) => setBeforeFile(e.target.value)}
                  className="w-full min-h-[36px] px-2.5 py-1.5 rounded-lg bg-paper-bg border border-control-border text-xs text-ink-primary"
                >
                  {beforeAlternates.map((file) => {
                    const entry = GALLERY_BY_FILE.get(file);
                    return (
                      <option key={file} value={file}>
                        {entry ? `${entry.date} — ${entry.caption}` : file}
                      </option>
                    );
                  })}
                </select>
              </div>
            )}
            {afterAlternates.length > 1 && (
              <div className="space-y-1">
                <label
                  htmlFor="compare-after-select"
                  className="block text-xs font-mono-ref text-ink-secondary"
                >
                  Modern (“Now”) plate:
                </label>
                <select
                  id="compare-after-select"
                  value={afterFile}
                  onChange={(e) => setAfterFile(e.target.value)}
                  className="w-full min-h-[36px] px-2.5 py-1.5 rounded-lg bg-paper-bg border border-control-border text-xs text-ink-primary"
                >
                  {afterAlternates.map((file) => {
                    const entry = GALLERY_BY_FILE.get(file);
                    return (
                      <option key={file} value={file}>
                        {entry ? `${entry.date} — ${entry.caption}` : file}
                      </option>
                    );
                  })}
                </select>
              </div>
            )}
          </div>
        )}

        {/* Dual Provenance & Historical Context */}
        <div className="space-y-2.5 pt-2 border-t border-surface-muted">
          <p className="prose-measure text-sm text-ink-secondary">{activePair.notes}</p>
          {beforeItem && afterItem && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs font-mono-ref text-ink-secondary">
              <div className="rounded-lg bg-paper-bg border border-border-hairline p-3 space-y-0.5">
                <div className="font-semibold text-potteries-brick">
                  Historic Plate ({beforeDisplayLabel})
                </div>
                <div className="text-ink-primary">{beforeItem.caption}</div>
                <div>
                  {beforeItem.source} · {beforeItem.license}
                </div>
              </div>
              <div className="rounded-lg bg-paper-bg border border-border-hairline p-3 space-y-0.5">
                <div className="font-semibold text-blue-brick">
                  Modern Plate ({afterDisplayLabel})
                </div>
                <div className="text-ink-primary">{afterItem.caption}</div>
                <div>
                  {afterItem.source} · {afterItem.license}
                </div>
              </div>
            </div>
          )}
          <CitationList sourceIds={activePair.sourceIds} compact />
        </div>
      </article>
    </div>
  );
}
