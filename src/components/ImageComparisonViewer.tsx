import {
  ArrowLeftRight,
  Blend,
  ChevronLeft,
  ChevronRight,
  Columns2,
  Expand,
  Layers,
  MapPin,
  RotateCcw,
  SplitSquareHorizontal,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { COMPARISON_PAIRS } from '../data/comparisonPairs';
import { GALLERY_BY_FILE } from '../data/galleryData';
import { SOURCES } from '../data/sources';
import type { ComparisonPair, GalleryItem } from '../data/types';
import {
  clampLightboxPan,
  clampLightboxScale,
  LIGHTBOX_MAX_SCALE,
  LIGHTBOX_MIN_SCALE,
  type LightboxPan,
  stepLightboxZoom,
} from '../utils/lightboxViewport';
import { CitationList } from './CitationList';
import { HorizontalScrollStrip } from './HorizontalScrollStrip';
import { PrintModeContext } from './PrintModeContext';
import { ResponsivePicture } from './ResponsivePicture';

type CompareMode = 'wipe' | 'fade' | 'side-by-side' | 'toggle';
type PlateFit = 'contain' | 'cover';

interface ImageComparisonViewerProps {
  selectedPairId: string;
  onSelectPair: (pairId: string) => void;
  onSelectImage?: (item: GalleryItem, contextItems: GalleryItem[]) => void;
  onJumpToMap?: (landmarkId: string) => void;
}

const COMPARE_SIZES = '(min-width: 768px) 614px, 94vw';
const COMPARE_STAGE_PROPORTIONAL_BOUNDS_CLASS =
  'aspect-[4/3] max-h-[46vh] md:max-h-[min(56vh,460px)] w-full max-w-[calc(46vh*4/3)] md:max-w-[calc(min(56vh,460px)*4/3)] mx-auto';
const COMPARE_SLIDER_ROW_WIDTH_CLASS = 'w-full md:max-w-[calc(min(56vh,460px)*4/3)] mx-auto';

function clampPercent(raw: number): number {
  return Math.max(0, Math.min(100, Math.round(raw)));
}

export default function ImageComparisonViewer({
  selectedPairId,
  onSelectPair,
  onSelectImage,
  onJumpToMap,
}: ImageComparisonViewerProps) {
  const isPrinting = useContext(PrintModeContext);
  const activeIndex = useMemo(() => {
    const idx = COMPARISON_PAIRS.findIndex((p) => p.id === selectedPairId);
    return Math.max(0, idx);
  }, [selectedPairId]);

  const activePair: ComparisonPair = COMPARISON_PAIRS[activeIndex] ?? COMPARISON_PAIRS[0];
  const totalPairs = COMPARISON_PAIRS.length;

  const [mode, setMode] = useState<CompareMode>('wipe');
  const [sliderPos, setSliderPos] = useState(50);
  const [fadeOpacity, setFadeOpacity] = useState(50);
  const [plateFit, setPlateFit] = useState<PlateFit>('contain');
  const [showAfterInToggle, setShowAfterInToggle] = useState(false);
  const [beforeFile, setBeforeFile] = useState(activePair.beforeFile);
  const [afterFile, setAfterFile] = useState(activePair.afterFile);
  const [scale, setScale] = useState<number>(LIGHTBOX_MIN_SCALE);
  const [pan, setPan] = useState<LightboxPan>({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [isWipeDragging, setIsWipeDragging] = useState(false);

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

  // Synced pan drag refs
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
  const suppressNextClickRef = useRef(false);

  const cancelWipeRaf = useCallback(() => {
    if (wipeRafIdRef.current !== null && typeof window !== 'undefined') {
      window.cancelAnimationFrame?.(wipeRafIdRef.current);
      wipeRafIdRef.current = null;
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

  useEffect(() => {
    cancelWipeRaf();
    setBeforeFile(activePair.beforeFile);
    setAfterFile(activePair.afterFile);
    setSliderPos(50);
    setFadeOpacity(50);
    pendingPercentRef.current = 50;
    applyWipeDomPercent(50);
    setShowAfterInToggle(false);
    setScale(LIGHTBOX_MIN_SCALE);
    setPan({ x: 0, y: 0 });
  }, [activePair, applyWipeDomPercent, cancelWipeRaf]);

  // Keep uncontrolled wipe DOM refs synced when state or mode changes externally
  useEffect(() => {
    if (mode === 'wipe' && !wipeDragActiveRef.current) {
      pendingPercentRef.current = sliderPos;
      applyWipeDomPercent(sliderPos);
    }
  }, [sliderPos, mode, applyWipeDomPercent]);

  useEffect(() => {
    return () => {
      cancelWipeRaf();
    };
  }, [cancelWipeRaf]);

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

  const beforeDisplayLabel =
    beforeFile === activePair.beforeFile
      ? activePair.beforeLabel
      : (beforeItem?.date ?? activePair.beforeLabel);
  const afterDisplayLabel =
    afterFile === activePair.afterFile
      ? activePair.afterLabel
      : (afterItem?.date ?? activePair.afterLabel);

  const plateFitClass = plateFit === 'contain' ? 'object-contain' : 'object-cover';

  const beforeAlternates = activePair.alternates?.before ?? [activePair.beforeFile];
  const afterAlternates = activePair.alternates?.after ?? [activePair.afterFile];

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
      setIsWipeDragging(true);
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
      setIsWipeDragging(false);
      wipeDragRectRef.current = null;
      cancelWipeRaf();
      event.currentTarget.releasePointerCapture?.(event.pointerId);
      const finalPct = pendingPercentRef.current;
      applyWipeDomPercent(finalPct);
      setSliderPos(finalPct);
    },
    [applyWipeDomPercent, cancelWipeRaf]
  );

  const startPanDrag = useCallback(
    (event: ReactPointerEvent<HTMLElement>) => {
      if (scale <= LIGHTBOX_MIN_SCALE) return false;
      const rect = event.currentTarget.getBoundingClientRect();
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
      setPan(
        clampLightboxPan(
          { x: drag.originX + dx, y: drag.originY + dy },
          scale,
          drag.stageWidth,
          drag.stageHeight
        )
      );
    },
    [scale]
  );

  const endPanDrag = useCallback((event: ReactPointerEvent<HTMLElement>) => {
    const drag = panDragRef.current;
    if (!drag?.active) return;
    if (drag.moved) {
      suppressNextClickRef.current = true;
    }
    panDragRef.current = null;
    setIsPanning(false);
    event.currentTarget.releasePointerCapture?.(event.pointerId);
  }, []);

  const handleWipeStagePointerDown = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (scale > LIGHTBOX_MIN_SCALE) {
        event.preventDefault();
        startPanDrag(event);
        return;
      }
      startWipeDrag(event);
    },
    [scale, startPanDrag, startWipeDrag]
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
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      commitWipePercent(clampPercent(current - (event.currentTarget.tagName === 'INPUT' ? 1 : 5)));
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      commitWipePercent(clampPercent(current + (event.currentTarget.tagName === 'INPUT' ? 1 : 5)));
    }
  };

  const handleFadeSliderKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Home') {
      event.preventDefault();
      setFadeOpacity(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      setFadeOpacity(100);
    } else if (event.key === 'PageUp') {
      event.preventDefault();
      setFadeOpacity((prev) => clampPercent(prev + 10));
    } else if (event.key === 'PageDown') {
      event.preventDefault();
      setFadeOpacity((prev) => clampPercent(prev - 10));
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

  const openLightboxIfNotDragged = useCallback(
    (item: GalleryItem) => {
      if (suppressNextClickRef.current) {
        suppressNextClickRef.current = false;
        return;
      }
      if (beforeItem && afterItem) {
        onSelectImage?.(item, [beforeItem, afterItem]);
      }
    },
    [beforeItem, afterItem, onSelectImage]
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
    <div className="space-y-3">
      {/* Compact Header, Mode Switcher, Site Switcher & Desktop Scrollable Location Strip */}
      <div className="bg-white rounded-2xl border border-[#E6DFD3] px-3 sm:px-3.5 py-2.5 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="hidden sm:flex flex-wrap items-baseline gap-x-2 gap-y-0.5 min-w-0">
            <h3 className="text-base sm:text-lg font-medium text-[#1E1C1A]">
              Then &amp; Now Location Comparisons{' '}
              <span className="text-xs font-mono-ref font-semibold text-[#6F685F] whitespace-nowrap tabular-nums">
                ({activeIndex + 1} of {totalPairs})
              </span>
            </h3>
            <span className="hidden md:inline text-xs text-[#57524C]">
              Drag the divider or zoom in sync across all views
            </span>
          </div>

          <div className="print-hidden flex flex-wrap items-center gap-1.5 w-full sm:w-auto justify-between sm:justify-end">
            {/* Mode Toggle */}
            {/* biome-ignore lint/a11y/useSemanticElements: segmented mode switcher uses ARIA group */}
            <div
              className="inline-flex items-center gap-0.5 sm:gap-1 rounded-xl bg-[#EFEAE0] p-1 border border-[#DFD8CC]"
              role="group"
              aria-label="Comparison display mode"
            >
              {(
                [
                  {
                    id: 'wipe',
                    label: 'Wipe Slider',
                    shortLabel: 'Wipe',
                    icon: SplitSquareHorizontal,
                  },
                  { id: 'fade', label: 'Fade', shortLabel: 'Fade', icon: Blend },
                  {
                    id: 'side-by-side',
                    label: 'Side-by-Side',
                    shortLabel: 'Split',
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
                    className={`inline-flex items-center gap-1 px-2 sm:px-2.5 py-1 min-h-[34px] sm:min-h-[32px] rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                      active ? 'bg-[#1E1C1A] text-white' : 'text-[#1E1C1A] hover:bg-white/70'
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

            <div className="inline-flex items-center gap-1.5">
              {/* Fit / Fill Framing Toggle (Wipe & Fade modes) */}
              {(mode === 'wipe' || mode === 'fade') && (
                /* biome-ignore lint/a11y/useSemanticElements: framing toggle uses ARIA group */
                <div
                  className="inline-flex items-center gap-0.5 rounded-xl bg-[#FAF8F4] p-0.5 border border-[#DFD8CC]"
                  role="group"
                  aria-label="Comparison plate framing"
                >
                  <button
                    type="button"
                    aria-pressed={plateFit === 'contain'}
                    onClick={() => setPlateFit('contain')}
                    className={`px-2 h-8 rounded-lg text-[11px] font-semibold cursor-pointer transition-colors ${
                      plateFit === 'contain'
                        ? 'bg-[#2B3A4A] text-white'
                        : 'text-[#1E1C1A] hover:bg-[#EFEAE0]'
                    }`}
                  >
                    Fit
                  </button>
                  <button
                    type="button"
                    aria-pressed={plateFit === 'cover'}
                    onClick={() => setPlateFit('cover')}
                    className={`px-2 h-8 rounded-lg text-[11px] font-semibold cursor-pointer transition-colors ${
                      plateFit === 'cover'
                        ? 'bg-[#2B3A4A] text-white'
                        : 'text-[#1E1C1A] hover:bg-[#EFEAE0]'
                    }`}
                  >
                    Fill
                  </button>
                </div>
              )}

              {/* Synced Zoom Toolbar */}
              {/* biome-ignore lint/a11y/useSemanticElements: zoom controls use ARIA group */}
              <div
                className="inline-flex items-center gap-0.5 rounded-xl bg-[#FAF8F4] p-0.5 border border-[#DFD8CC]"
                role="group"
                aria-label="Synchronized comparison zoom controls"
              >
                <button
                  type="button"
                  onClick={handleZoomOut}
                  disabled={scale <= LIGHTBOX_MIN_SCALE}
                  aria-label="Zoom out comparison"
                  className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-[#1E1C1A] hover:bg-[#EFEAE0] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  <ZoomOut className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={handleZoomReset}
                  disabled={!isZoomed}
                  className="inline-flex items-center gap-1 px-2 h-8 rounded-lg text-[11px] font-mono-ref font-semibold text-[#1E1C1A] hover:bg-[#EFEAE0] disabled:opacity-60 cursor-pointer tabular-nums"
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
                  className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-[#1E1C1A] hover:bg-[#EFEAE0] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Inline Site Switcher Bar (Previous / Counter / Jump Select / Next) */}
        {/* biome-ignore lint/a11y/noStaticElementInteractions: ArrowLeft/ArrowRight site stepping on selector bar ignoring inputs */}
        <div
          onKeyDown={handleSelectorBarKeyDown}
          className="print-hidden flex items-center gap-1.5"
        >
          <button
            type="button"
            onClick={handlePrevPair}
            disabled={activeIndex === 0}
            aria-label="Previous comparison site"
            className="inline-flex items-center justify-center gap-1 px-2 sm:px-2.5 min-h-[36px] min-w-[36px] rounded-xl bg-[#FAF8F4] border border-control-border text-xs font-semibold text-[#1E1C1A] hover:bg-[#EFEAE0] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shrink-0"
          >
            <ChevronLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Previous</span>
          </button>

          <span
            data-testid="comparison-site-counter"
            className="px-2 py-1 rounded-lg bg-[#F7F4EE] border border-[#E6DFD3] text-[11px] font-mono-ref font-semibold text-[#57524C] tabular-nums whitespace-nowrap shrink-0"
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
            className="flex-1 min-w-0 min-h-[36px] px-2.5 py-1 rounded-xl bg-[#FAF8F4] border border-control-border text-xs font-semibold text-[#1E1C1A] cursor-pointer truncate"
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
            className="inline-flex items-center justify-center gap-1 px-2 sm:px-2.5 min-h-[36px] min-w-[36px] rounded-xl bg-[#FAF8F4] border border-control-border text-xs font-semibold text-[#1E1C1A] hover:bg-[#EFEAE0] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shrink-0"
          >
            <span className="hidden sm:inline">Next</span>
            <ChevronRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
        </div>

        {/* Desktop Scrollable Location Pair Strip with Visible Scroll Cues */}
        <div className="print-hidden hidden sm:block">
          <HorizontalScrollStrip
            alwaysScrollable
            activeKey={activePair.id}
            surfaceColor="#FFFFFF"
            nudgeLabel="Bucknall comparison locations"
          >
            {/* biome-ignore lint/a11y/useSemanticElements: location pair buttons use ARIA group */}
            <div
              className="flex flex-nowrap gap-1.5 pb-0.5 w-max"
              role="group"
              aria-label="Select Bucknall comparison location"
            >
              {COMPARISON_PAIRS.map((pair) => {
                const active = pair.id === activePair.id;
                return (
                  <button
                    key={pair.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onSelectPair(pair.id)}
                    className={`shrink-0 whitespace-nowrap px-3 py-1 min-h-[34px] rounded-full text-xs font-semibold border cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#9E3B2E] text-white border-[#9E3B2E]'
                        : 'bg-[#FAF8F4] text-[#1E1C1A] border-control-border hover:bg-[#EFEAE0]'
                    }`}
                  >
                    {pair.title}
                  </button>
                );
              })}
            </div>
          </HorizontalScrollStrip>
        </div>
      </div>

      {/* Active Comparison Stage */}
      <article className="bg-white rounded-2xl border border-[#E6DFD3] p-3 sm:p-4 space-y-2.5 sm:space-y-3 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="hidden sm:block text-[11px] font-mono-ref uppercase tracking-wider text-[#9E3B2E] truncate">
              {activePair.location}
            </p>
            <h4 className="text-base sm:text-xl font-bold text-[#1E1C1A] leading-tight">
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
                {/* biome-ignore lint/a11y/noStaticElementInteractions: pointer-capture wipe/pan stage; keyboard users use #comparison-wipe-slider */}
                <div
                  ref={wipeStageRef}
                  data-testid="comparison-wipe-stage"
                  onPointerDown={handleWipeStagePointerDown}
                  onPointerMove={handleWipeStagePointerMove}
                  onPointerUp={handleWipeStagePointerUp}
                  onPointerCancel={handleWipeStagePointerUp}
                  onDoubleClick={handleStageDoubleClick}
                  className={`relative ${COMPARE_STAGE_PROPORTIONAL_BOUNDS_CLASS} rounded-xl overflow-hidden bg-[#1E1C1A] border border-[#DFD8CC] select-none ${
                    isZoomed || isWipeDragging ? 'touch-none' : 'touch-pan-y'
                  } ${
                    isZoomed ? (isPanning ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-ew-resize'
                  }`}
                >
                  {/* After (Right / Base) */}
                  <div className="absolute inset-0 flex items-center justify-center bg-[#EFEAE0] overflow-hidden">
                    <div className="w-full h-full" style={imageTransformStyle}>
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
                    className="absolute inset-0 flex items-center justify-center bg-[#EFEAE0] overflow-hidden"
                    style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
                  >
                    <div className="w-full h-full" style={imageTransformStyle}>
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
                    onKeyDown={handleSliderKeyDown}
                    style={{ left: `clamp(24px, ${sliderPos}%, calc(100% - 24px))` }}
                    className="pointer-events-auto touch-none absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-[#9E3B2E] text-white border-2 border-white shadow-lg flex items-center justify-center cursor-ew-resize hover:bg-[#7F301D]"
                  >
                    <ArrowLeftRight className="w-5 h-5" aria-hidden="true" />
                  </div>

                  {/* Curated Plate Labels (truncated cleanly on narrow mobile) */}
                  <span
                    title={`Then: ${beforeDisplayLabel}`}
                    className="pointer-events-none absolute top-2.5 left-2.5 max-w-[46%] truncate px-2.5 py-1 rounded bg-[#1E1C1A]/85 text-white text-xs font-mono-ref"
                  >
                    Then: {beforeDisplayLabel}
                  </span>
                  <span
                    title={`Now: ${afterDisplayLabel}`}
                    className="pointer-events-none absolute top-2.5 right-2.5 max-w-[46%] truncate px-2.5 py-1 rounded bg-[#1E1C1A]/85 text-white text-xs font-mono-ref"
                  >
                    Now: {afterDisplayLabel}
                  </span>
                </div>

                {/* Accessible Range Slider + Lightbox Zoom Triggers */}
                <div
                  className={`${COMPARE_SLIDER_ROW_WIDTH_CLASS} flex flex-wrap items-center gap-2.5 px-1`}
                >
                  <label
                    htmlFor="comparison-wipe-slider"
                    className="text-xs font-mono-ref text-[#57524C] shrink-0"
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
                    className="flex-1 min-w-[140px] accent-[#9E3B2E] cursor-pointer"
                  />
                  <span
                    ref={wipeReadoutRef}
                    className="text-xs font-mono-ref text-[#1E1C1A] tabular-nums w-10 text-right"
                  >
                    {sliderPos}%
                  </span>
                  {onSelectImage && (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onSelectImage(beforeItem, [beforeItem, afterItem])}
                        className="inline-flex items-center gap-1 px-2.5 py-1 min-h-[32px] rounded-lg bg-[#FAF8F4] border border-control-border text-[#1E1C1A] hover:bg-[#EFEAE0] text-xs font-semibold cursor-pointer"
                      >
                        <Expand className="w-3.5 h-3.5 text-[#9E3B2E]" aria-hidden="true" />
                        <span>Zoom Then</span>
                        <span className="sr-only">
                          {' '}
                          — open full-screen historic plate: {beforeItem.caption}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectImage(afterItem, [beforeItem, afterItem])}
                        className="inline-flex items-center gap-1 px-2.5 py-1 min-h-[32px] rounded-lg bg-[#FAF8F4] border border-control-border text-[#1E1C1A] hover:bg-[#EFEAE0] text-xs font-semibold cursor-pointer"
                      >
                        <Expand className="w-3.5 h-3.5 text-[#2B3A4A]" aria-hidden="true" />
                        <span>Zoom Now</span>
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
                {/* biome-ignore lint/a11y/noStaticElementInteractions: pointer-capture synced pan stage when zoomed; keyboard users use #comparison-fade-slider */}
                <div
                  ref={activeStageRef}
                  data-testid="comparison-fade-stage"
                  onPointerDown={startPanDrag}
                  onPointerMove={movePanDrag}
                  onPointerUp={endPanDrag}
                  onPointerCancel={endPanDrag}
                  onDoubleClick={handleStageDoubleClick}
                  className={`relative ${COMPARE_STAGE_PROPORTIONAL_BOUNDS_CLASS} rounded-xl overflow-hidden bg-[#1E1C1A] border border-[#DFD8CC] select-none ${
                    isZoomed ? 'touch-none' : 'touch-pan-y'
                  } ${isZoomed ? (isPanning ? 'cursor-grabbing' : 'cursor-grab') : ''}`}
                >
                  {/* Historic (Base) */}
                  <div className="absolute inset-0 flex items-center justify-center bg-[#EFEAE0] overflow-hidden">
                    <div className="w-full h-full" style={imageTransformStyle}>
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
                    data-testid="comparison-fade-overlay"
                    className="absolute inset-0 flex items-center justify-center overflow-hidden"
                    style={{ opacity: fadeOpacity / 100 }}
                  >
                    <div className="w-full h-full" style={imageTransformStyle}>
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

                  {/* Curated Plate Labels */}
                  <span
                    title={`Then: ${beforeDisplayLabel}`}
                    className="pointer-events-none absolute top-2.5 left-2.5 max-w-[46%] truncate px-2.5 py-1 rounded bg-[#1E1C1A]/85 text-white text-xs font-mono-ref"
                  >
                    Then: {beforeDisplayLabel}
                  </span>
                  <span
                    title={`Now: ${afterDisplayLabel}`}
                    className="pointer-events-none absolute top-2.5 right-2.5 max-w-[46%] truncate px-2.5 py-1 rounded bg-[#1E1C1A]/85 text-white text-xs font-mono-ref"
                  >
                    Now: {afterDisplayLabel}
                  </span>
                </div>

                {/* Accessible Fade Opacity Slider + Lightbox Zoom Triggers */}
                <div
                  className={`${COMPARE_SLIDER_ROW_WIDTH_CLASS} flex flex-wrap items-center gap-2.5 px-1`}
                >
                  <label
                    htmlFor="comparison-fade-slider"
                    className="text-xs font-mono-ref text-[#57524C] shrink-0"
                  >
                    Fade opacity
                  </label>
                  <input
                    id="comparison-fade-slider"
                    type="range"
                    min={0}
                    max={100}
                    value={fadeOpacity}
                    onChange={(e) => setFadeOpacity(clampPercent(Number(e.target.value)))}
                    onKeyDown={handleFadeSliderKeyDown}
                    aria-valuetext={`${fadeOpacity}% modern view, ${100 - fadeOpacity}% historic view`}
                    className="flex-1 min-w-[140px] accent-[#9E3B2E] cursor-pointer"
                  />
                  <span className="text-xs font-mono-ref text-[#1E1C1A] tabular-nums w-10 text-right">
                    {fadeOpacity}%
                  </span>
                  {onSelectImage && (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onSelectImage(beforeItem, [beforeItem, afterItem])}
                        className="inline-flex items-center gap-1 px-2.5 py-1 min-h-[32px] rounded-lg bg-[#FAF8F4] border border-control-border text-[#1E1C1A] hover:bg-[#EFEAE0] text-xs font-semibold cursor-pointer"
                      >
                        <Expand className="w-3.5 h-3.5 text-[#9E3B2E]" aria-hidden="true" />
                        <span>Zoom Then</span>
                        <span className="sr-only">
                          {' '}
                          — open full-screen historic plate: {beforeItem.caption}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectImage(afterItem, [beforeItem, afterItem])}
                        className="inline-flex items-center gap-1 px-2.5 py-1 min-h-[32px] rounded-lg bg-[#FAF8F4] border border-control-border text-[#1E1C1A] hover:bg-[#EFEAE0] text-xs font-semibold cursor-pointer"
                      >
                        <Expand className="w-3.5 h-3.5 text-[#2B3A4A]" aria-hidden="true" />
                        <span>Zoom Now</span>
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
                <figure className="rounded-xl border border-[#DFD8CC] overflow-hidden bg-[#F7F4EE]">
                  {/* biome-ignore lint/a11y/noStaticElementInteractions: pointer-capture synced pan stage when zoomed; inner button opens lightbox */}
                  <div
                    ref={activeStageRef}
                    data-testid="comparison-side-before-stage"
                    onPointerDown={startPanDrag}
                    onPointerMove={movePanDrag}
                    onPointerUp={endPanDrag}
                    onPointerCancel={endPanDrag}
                    onDoubleClick={handleStageDoubleClick}
                    className={`relative w-full aspect-[4/3] overflow-hidden bg-[#EFEAE0] select-none ${
                      isZoomed ? 'touch-none' : 'touch-pan-y'
                    } ${isZoomed ? (isPanning ? 'cursor-grabbing' : 'cursor-grab') : ''}`}
                  >
                    <button
                      type="button"
                      onClick={() => openLightboxIfNotDragged(beforeItem)}
                      className="w-full h-full flex items-center justify-center p-2 cursor-pointer"
                      aria-label={`Open full-screen historic plate: ${beforeItem.caption}`}
                    >
                      <div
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
                    </button>
                  </div>
                  <figcaption className="p-3 text-xs space-y-1 border-t border-[#DFD8CC]">
                    <span className="font-mono-ref font-semibold text-[#9E3B2E]">
                      Then · {beforeDisplayLabel}
                    </span>
                    <p className="text-[#1E1C1A]">{beforeItem.caption}</p>
                  </figcaption>
                </figure>
                <figure className="rounded-xl border border-[#DFD8CC] overflow-hidden bg-[#F7F4EE]">
                  {/* biome-ignore lint/a11y/noStaticElementInteractions: pointer-capture synced pan stage when zoomed; inner button opens lightbox */}
                  <div
                    ref={secondaryStageRef}
                    data-testid="comparison-side-after-stage"
                    onPointerDown={startPanDrag}
                    onPointerMove={movePanDrag}
                    onPointerUp={endPanDrag}
                    onPointerCancel={endPanDrag}
                    onDoubleClick={handleStageDoubleClick}
                    className={`relative w-full aspect-[4/3] overflow-hidden bg-[#EFEAE0] select-none ${
                      isZoomed ? 'touch-none' : 'touch-pan-y'
                    } ${isZoomed ? (isPanning ? 'cursor-grabbing' : 'cursor-grab') : ''}`}
                  >
                    <button
                      type="button"
                      onClick={() => openLightboxIfNotDragged(afterItem)}
                      className="w-full h-full flex items-center justify-center p-2 cursor-pointer"
                      aria-label={`Open full-screen modern plate: ${afterItem.caption}`}
                    >
                      <div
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
                    </button>
                  </div>
                  <figcaption className="p-3 text-xs space-y-1 border-t border-[#DFD8CC]">
                    <span className="font-mono-ref font-semibold text-[#2B3A4A]">
                      Now · {afterDisplayLabel}
                    </span>
                    <p className="text-[#1E1C1A]">{afterItem.caption}</p>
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
                        ? 'bg-[#9E3B2E] text-white border-[#9E3B2E]'
                        : 'bg-[#FAF8F4] text-[#1E1C1A] border-control-border'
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
                        ? 'bg-[#2B3A4A] text-white border-[#2B3A4A]'
                        : 'bg-[#FAF8F4] text-[#1E1C1A] border-control-border'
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
                      className="inline-flex items-center gap-1 px-3 py-1.5 min-h-[36px] rounded-full bg-[#FAF8F4] border border-control-border text-[#1E1C1A] hover:bg-[#EFEAE0] text-xs font-semibold cursor-pointer"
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
                {/* biome-ignore lint/a11y/noStaticElementInteractions: pointer-capture synced pan stage when zoomed; inner button opens lightbox */}
                <div
                  ref={activeStageRef}
                  data-testid="comparison-toggle-stage"
                  onPointerDown={startPanDrag}
                  onPointerMove={movePanDrag}
                  onPointerUp={endPanDrag}
                  onPointerCancel={endPanDrag}
                  onDoubleClick={handleStageDoubleClick}
                  className={`${COMPARE_STAGE_PROPORTIONAL_BOUNDS_CLASS} rounded-xl overflow-hidden bg-[#EFEAE0] border border-[#DFD8CC] flex items-center justify-center select-none ${
                    isZoomed ? 'touch-none' : 'touch-pan-y'
                  } ${isZoomed ? (isPanning ? 'cursor-grabbing' : 'cursor-grab') : ''}`}
                >
                  <button
                    type="button"
                    onClick={() =>
                      openLightboxIfNotDragged(showAfterInToggle ? afterItem : beforeItem)
                    }
                    className="w-full h-full flex items-center justify-center p-2 cursor-pointer"
                    aria-label={`Inspect ${(showAfterInToggle ? afterItem : beforeItem).caption} in full-screen lightbox`}
                  >
                    <div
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
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Print-Friendly Side-by-Side Output (mounted only in print mode to prevent duplicate screen fetches) */}
        {isPrinting && beforeItem && afterItem && (
          <div className="hidden print:grid grid-cols-2 gap-4">
            <div className="border border-[#DFD8CC] p-2">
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
            <div className="border border-[#DFD8CC] p-2">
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
          <div className="print-hidden grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-[#EFEAE0]">
            {beforeAlternates.length > 1 && (
              <div className="space-y-1">
                <label
                  htmlFor="compare-before-select"
                  className="block text-xs font-mono-ref text-[#57524C]"
                >
                  Historic (“Then”) plate:
                </label>
                <select
                  id="compare-before-select"
                  value={beforeFile}
                  onChange={(e) => setBeforeFile(e.target.value)}
                  className="w-full min-h-[36px] px-2.5 py-1.5 rounded-lg bg-[#FAF8F4] border border-control-border text-xs text-[#1E1C1A]"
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
                  className="block text-xs font-mono-ref text-[#57524C]"
                >
                  Modern (“Now”) plate:
                </label>
                <select
                  id="compare-after-select"
                  value={afterFile}
                  onChange={(e) => setAfterFile(e.target.value)}
                  className="w-full min-h-[36px] px-2.5 py-1.5 rounded-lg bg-[#FAF8F4] border border-control-border text-xs text-[#1E1C1A]"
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
        <div className="space-y-2.5 pt-2 border-t border-[#EFEAE0]">
          <p className="prose-measure text-sm text-[#47423C]">{activePair.notes}</p>
          {beforeItem && afterItem && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs font-mono-ref text-[#57524C]">
              <div className="rounded-lg bg-[#F7F4EE] border border-[#DFD8CC] p-3 space-y-0.5">
                <div className="font-semibold text-[#9E3B2E]">
                  Historic Plate ({beforeDisplayLabel})
                </div>
                <div className="text-[#1E1C1A]">{beforeItem.caption}</div>
                <div>
                  {beforeItem.source} · {beforeItem.license}
                </div>
              </div>
              <div className="rounded-lg bg-[#F7F4EE] border border-[#DFD8CC] p-3 space-y-0.5">
                <div className="font-semibold text-[#2B3A4A]">
                  Modern Plate ({afterDisplayLabel})
                </div>
                <div className="text-[#1E1C1A]">{afterItem.caption}</div>
                <div>
                  {afterItem.source} · {afterItem.license}
                </div>
              </div>
            </div>
          )}
          <CitationList sourceIds={activePair.sourceIds} sources={SOURCES} compact />
        </div>
      </article>
    </div>
  );
}
