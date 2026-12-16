import {
  ArrowLeftRight,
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
  type WheelEvent as ReactWheelEvent,
  useCallback,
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
import { ResponsivePicture } from './ResponsivePicture';

type CompareMode = 'wipe' | 'side-by-side' | 'toggle';

interface ImageComparisonViewerProps {
  selectedPairId: string;
  onSelectPair: (pairId: string) => void;
  onSelectImage?: (item: GalleryItem, contextItems: GalleryItem[]) => void;
  onJumpToMap?: (landmarkId: string) => void;
}

const COMPARE_SIZES = '(min-width: 1024px) 840px, 94vw';

function clampPercent(raw: number): number {
  return Math.max(0, Math.min(100, Math.round(raw)));
}

export default function ImageComparisonViewer({
  selectedPairId,
  onSelectPair,
  onSelectImage,
  onJumpToMap,
}: ImageComparisonViewerProps) {
  const activePair: ComparisonPair = useMemo(
    () => COMPARISON_PAIRS.find((p) => p.id === selectedPairId) ?? COMPARISON_PAIRS[0],
    [selectedPairId]
  );

  const [mode, setMode] = useState<CompareMode>('wipe');
  const [sliderPos, setSliderPos] = useState(50);
  const [showAfterInToggle, setShowAfterInToggle] = useState(false);
  const [beforeFile, setBeforeFile] = useState(activePair.beforeFile);
  const [afterFile, setAfterFile] = useState(activePair.afterFile);
  const [scale, setScale] = useState<number>(LIGHTBOX_MIN_SCALE);
  const [pan, setPan] = useState<LightboxPan>({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);

  const wipeStageRef = useRef<HTMLDivElement | null>(null);
  const activeStageRef = useRef<HTMLDivElement | null>(null);

  // Wipe drag refs (rAF-throttled like SplitCurtainSlider)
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

  useEffect(() => {
    setBeforeFile(activePair.beforeFile);
    setAfterFile(activePair.afterFile);
    setSliderPos(50);
    pendingPercentRef.current = 50;
    setShowAfterInToggle(false);
    setScale(LIGHTBOX_MIN_SCALE);
    setPan({ x: 0, y: 0 });
  }, [activePair]);

  useEffect(() => {
    return () => {
      if (wipeRafIdRef.current !== null && typeof window !== 'undefined') {
        window.cancelAnimationFrame?.(wipeRafIdRef.current);
        wipeRafIdRef.current = null;
      }
    };
  }, []);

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

  const handleStageWheel = useCallback(
    (event: ReactWheelEvent<HTMLDivElement>) => {
      if (!event.ctrlKey && !event.metaKey && scale <= LIGHTBOX_MIN_SCALE) return;
      event.preventDefault();
      const direction = event.deltaY < 0 ? 'in' : 'out';
      updateScale(stepLightboxZoom(scale, direction));
    },
    [scale, updateScale]
  );

  const computeWipePercent = useCallback((clientX: number): number | null => {
    const rect = wipeDragRectRef.current ?? wipeStageRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return null;
    return clampPercent(((clientX - rect.left) / rect.width) * 100);
  }, []);

  const commitWipePercent = useCallback((pct: number) => {
    pendingPercentRef.current = pct;
    setSliderPos(pct);
  }, []);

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
        commitWipePercent(pct);
      }
    },
    [computeWipePercent, commitWipePercent]
  );

  const moveWipeDrag = useCallback(
    (event: ReactPointerEvent<HTMLElement>) => {
      if (!wipeDragActiveRef.current) return;
      event.preventDefault();
      event.stopPropagation();
      const pct = computeWipePercent(event.clientX);
      if (pct === null) return;
      pendingPercentRef.current = pct;
      if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
        if (wipeRafIdRef.current === null) {
          wipeRafIdRef.current = window.requestAnimationFrame(() => {
            wipeRafIdRef.current = null;
            setSliderPos(pendingPercentRef.current);
          });
        }
      } else {
        setSliderPos(pct);
      }
    },
    [computeWipePercent]
  );

  const endWipeDrag = useCallback((event: ReactPointerEvent<HTMLElement>) => {
    if (!wipeDragActiveRef.current) return;
    wipeDragActiveRef.current = false;
    wipeDragRectRef.current = null;
    if (wipeRafIdRef.current !== null && typeof window !== 'undefined') {
      window.cancelAnimationFrame?.(wipeRafIdRef.current);
      wipeRafIdRef.current = null;
    }
    event.currentTarget.releasePointerCapture?.(event.pointerId);
    setSliderPos(pendingPercentRef.current);
  }, []);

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
    if (event.key === 'Home') {
      event.preventDefault();
      commitWipePercent(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      commitWipePercent(100);
    } else if (event.key === 'PageUp') {
      event.preventDefault();
      commitWipePercent(clampPercent(sliderPos + 10));
    } else if (event.key === 'PageDown') {
      event.preventDefault();
      commitWipePercent(clampPercent(sliderPos - 10));
    } else if (event.key === 'ArrowLeft' && event.currentTarget.tagName !== 'INPUT') {
      event.preventDefault();
      commitWipePercent(clampPercent(sliderPos - 5));
    } else if (event.key === 'ArrowRight' && event.currentTarget.tagName !== 'INPUT') {
      event.preventDefault();
      commitWipePercent(clampPercent(sliderPos + 5));
    }
  };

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
      {/* Compact Header, Mode Switcher & Scrollable Location Strip */}
      <div className="bg-white rounded-2xl border border-[#E6DFD3] px-3.5 py-2.5 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 min-w-0">
            <h3 className="text-base sm:text-lg font-bold text-[#1E1C1A]">
              Then &amp; Now Location Comparisons{' '}
              <span className="text-xs font-mono-ref font-semibold text-[#6F685F] whitespace-nowrap">
                ({COMPARISON_PAIRS.length} sites)
              </span>
            </h3>
            <span className="hidden sm:inline text-xs text-[#57524C]">
              Drag the divider or zoom in sync across all views
            </span>
          </div>

          <div className="print-hidden flex flex-wrap items-center gap-1.5">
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
                aria-label="Reset comparison zoom"
                className="inline-flex items-center gap-1 px-2 h-8 rounded-lg text-[11px] font-mono-ref font-semibold text-[#1E1C1A] hover:bg-[#EFEAE0] disabled:opacity-60 cursor-pointer tabular-nums"
              >
                {isZoomed && <RotateCcw className="w-3 h-3" aria-hidden="true" />}
                <span>{Math.round(scale * 100)}%</span>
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

            {/* Mode Toggle */}
            {/* biome-ignore lint/a11y/useSemanticElements: segmented mode switcher uses ARIA group */}
            <div
              className="inline-flex items-center gap-1 rounded-xl bg-[#EFEAE0] p-1 border border-[#DFD8CC]"
              role="group"
              aria-label="Comparison display mode"
            >
              {(
                [
                  { id: 'wipe', label: 'Wipe Slider', icon: SplitSquareHorizontal },
                  { id: 'side-by-side', label: 'Side-by-Side', icon: Columns2 },
                  { id: 'toggle', label: 'Toggle', icon: Layers },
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
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 min-h-[32px] rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                      active ? 'bg-[#1E1C1A] text-white' : 'text-[#1E1C1A] hover:bg-white/70'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Single-Row Scrollable Location Pair Strip */}
        {/* biome-ignore lint/a11y/useSemanticElements: location pair buttons use ARIA group */}
        <div
          className="print-hidden flex flex-nowrap overflow-x-auto no-scrollbar gap-1.5 pb-0.5"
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
                    : 'bg-[#FAF8F4] text-[#1E1C1A] border-[#D6CEC2] hover:bg-[#EFEAE0]'
                }`}
              >
                {pair.title}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Comparison Stage */}
      <article className="bg-white rounded-2xl border border-[#E6DFD3] p-3.5 sm:p-4 space-y-3 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[11px] font-mono-ref uppercase tracking-wider text-[#9E3B2E] truncate">
              {activePair.location}
            </p>
            <h4 className="text-lg sm:text-xl font-bold text-[#1E1C1A] leading-tight">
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
                  onWheel={handleStageWheel}
                  onDoubleClick={handleStageDoubleClick}
                  className={`relative aspect-[4/3] max-h-[46vh] md:max-h-[min(56vh,460px)] w-full max-w-4xl mx-auto rounded-xl overflow-hidden bg-[#1E1C1A] border border-[#DFD8CC] select-none touch-none ${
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
                        decoding="sync"
                        fetchPriority="high"
                        pictureClassName="w-full h-full block"
                        className="w-full h-full object-cover pointer-events-none"
                      />
                    </div>
                  </div>
                  {/* Before (Left / Clipped Overlay) */}
                  <div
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
                        decoding="sync"
                        fetchPriority="high"
                        pictureClassName="w-full h-full block"
                        className="w-full h-full object-cover pointer-events-none"
                      />
                    </div>
                  </div>

                  {/* Crisp Vertical Dividing Line */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-0 bottom-0 w-0.5 -translate-x-1/2 bg-white shadow-[0_0_6px_rgba(0,0,0,0.7)]"
                    style={{ left: `${sliderPos}%` }}
                  />

                  {/* 48px Terracotta Circular Drag Handle (always interactive even when zoomed) */}
                  <div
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

                  {/* Labels */}
                  <span className="pointer-events-none absolute top-2.5 left-2.5 px-2.5 py-1 rounded bg-[#1E1C1A]/85 text-white text-xs font-mono-ref">
                    Then: {beforeItem.date}
                  </span>
                  <span className="pointer-events-none absolute top-2.5 right-2.5 px-2.5 py-1 rounded bg-[#1E1C1A]/85 text-white text-xs font-mono-ref">
                    Now: {afterItem.date}
                  </span>
                </div>

                {/* Accessible Range Slider + Lightbox Zoom Triggers */}
                <div className="max-w-4xl mx-auto flex flex-wrap items-center gap-2.5 px-1">
                  <label
                    htmlFor="comparison-wipe-slider"
                    className="text-xs font-mono-ref text-[#57524C] shrink-0"
                  >
                    Wipe position
                  </label>
                  <input
                    id="comparison-wipe-slider"
                    type="range"
                    min={0}
                    max={100}
                    value={sliderPos}
                    onChange={(e) => commitWipePercent(Number(e.target.value))}
                    onKeyDown={handleSliderKeyDown}
                    aria-valuetext={`${sliderPos}% historic view, ${100 - sliderPos}% modern view`}
                    className="flex-1 min-w-[140px] accent-[#9E3B2E] cursor-pointer"
                  />
                  <span className="text-xs font-mono-ref text-[#1E1C1A] tabular-nums w-10 text-right">
                    {sliderPos}%
                  </span>
                  {onSelectImage && (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onSelectImage(beforeItem, [beforeItem, afterItem])}
                        className="inline-flex items-center gap-1 px-2.5 py-1 min-h-[32px] rounded-lg bg-[#FAF8F4] border border-[#D6CEC2] text-[#1E1C1A] hover:bg-[#EFEAE0] text-xs font-semibold cursor-pointer"
                        aria-label={`Open full-screen historic plate: ${beforeItem.caption}`}
                      >
                        <Expand className="w-3.5 h-3.5 text-[#9E3B2E]" aria-hidden="true" />
                        <span>Zoom Then</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectImage(afterItem, [beforeItem, afterItem])}
                        className="inline-flex items-center gap-1 px-2.5 py-1 min-h-[32px] rounded-lg bg-[#FAF8F4] border border-[#D6CEC2] text-[#1E1C1A] hover:bg-[#EFEAE0] text-xs font-semibold cursor-pointer"
                        aria-label={`Open full-screen modern plate: ${afterItem.caption}`}
                      >
                        <Expand className="w-3.5 h-3.5 text-[#2B3A4A]" aria-hidden="true" />
                        <span>Zoom Now</span>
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
                    onPointerDown={startPanDrag}
                    onPointerMove={movePanDrag}
                    onPointerUp={endPanDrag}
                    onPointerCancel={endPanDrag}
                    onWheel={handleStageWheel}
                    onDoubleClick={handleStageDoubleClick}
                    className={`relative w-full aspect-[4/3] overflow-hidden bg-[#EFEAE0] select-none touch-none ${
                      isZoomed ? (isPanning ? 'cursor-grabbing' : 'cursor-grab') : ''
                    }`}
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
                          sizes="(min-width: 768px) 46vw, 92vw"
                          pictureClassName="w-full h-full flex items-center justify-center"
                          className="max-h-full max-w-full object-contain pointer-events-none"
                        />
                      </div>
                    </button>
                  </div>
                  <figcaption className="p-3 text-xs space-y-1 border-t border-[#DFD8CC]">
                    <span className="font-mono-ref font-semibold text-[#9E3B2E]">
                      Then · {beforeItem.date}
                    </span>
                    <p className="text-[#1E1C1A]">{beforeItem.caption}</p>
                  </figcaption>
                </figure>
                <figure className="rounded-xl border border-[#DFD8CC] overflow-hidden bg-[#F7F4EE]">
                  {/* biome-ignore lint/a11y/noStaticElementInteractions: pointer-capture synced pan stage when zoomed; inner button opens lightbox */}
                  <div
                    onPointerDown={startPanDrag}
                    onPointerMove={movePanDrag}
                    onPointerUp={endPanDrag}
                    onPointerCancel={endPanDrag}
                    onWheel={handleStageWheel}
                    onDoubleClick={handleStageDoubleClick}
                    className={`relative w-full aspect-[4/3] overflow-hidden bg-[#EFEAE0] select-none touch-none ${
                      isZoomed ? (isPanning ? 'cursor-grabbing' : 'cursor-grab') : ''
                    }`}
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
                          sizes="(min-width: 768px) 46vw, 92vw"
                          pictureClassName="w-full h-full flex items-center justify-center"
                          className="max-h-full max-w-full object-contain pointer-events-none"
                        />
                      </div>
                    </button>
                  </div>
                  <figcaption className="p-3 text-xs space-y-1 border-t border-[#DFD8CC]">
                    <span className="font-mono-ref font-semibold text-[#2B3A4A]">
                      Now · {afterItem.date}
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
                        : 'bg-[#FAF8F4] text-[#1E1C1A] border-[#D6CEC2]'
                    }`}
                  >
                    Then ({beforeItem.date})
                  </button>
                  <button
                    type="button"
                    aria-pressed={showAfterInToggle}
                    onClick={() => setShowAfterInToggle(true)}
                    className={`px-3.5 py-1.5 min-h-[36px] rounded-full text-xs font-semibold border cursor-pointer ${
                      showAfterInToggle
                        ? 'bg-[#2B3A4A] text-white border-[#2B3A4A]'
                        : 'bg-[#FAF8F4] text-[#1E1C1A] border-[#D6CEC2]'
                    }`}
                  >
                    Now ({afterItem.date})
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
                      className="inline-flex items-center gap-1 px-3 py-1.5 min-h-[36px] rounded-full bg-[#FAF8F4] border border-[#D6CEC2] text-[#1E1C1A] hover:bg-[#EFEAE0] text-xs font-semibold cursor-pointer"
                      aria-label={`Open full-screen ${showAfterInToggle ? 'modern' : 'historic'} plate: ${(showAfterInToggle ? afterItem : beforeItem).caption}`}
                    >
                      <Expand className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Full screen</span>
                    </button>
                  )}
                </div>
                {/* biome-ignore lint/a11y/noStaticElementInteractions: pointer-capture synced pan stage when zoomed; inner button opens lightbox */}
                <div
                  ref={activeStageRef}
                  onPointerDown={startPanDrag}
                  onPointerMove={movePanDrag}
                  onPointerUp={endPanDrag}
                  onPointerCancel={endPanDrag}
                  onWheel={handleStageWheel}
                  onDoubleClick={handleStageDoubleClick}
                  className={`aspect-[4/3] max-h-[46vh] md:max-h-[min(56vh,460px)] w-full rounded-xl overflow-hidden bg-[#EFEAE0] border border-[#DFD8CC] flex items-center justify-center select-none touch-none ${
                    isZoomed ? (isPanning ? 'cursor-grabbing' : 'cursor-grab') : ''
                  }`}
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

        {/* Print-Friendly Side-by-Side Output */}
        {beforeItem && afterItem && (
          <div className="hidden print:grid grid-cols-2 gap-4">
            <div className="border border-[#DFD8CC] p-2">
              <p className="text-xs font-mono-ref font-bold mb-1">Then: {beforeItem.date}</p>
              <ResponsivePicture
                file={beforeItem.file}
                alt={beforeItem.alt}
                variant={beforeItem.variant}
                mode="display"
                sizes="45vw"
                className="w-full h-auto object-contain"
              />
              <p className="text-xs mt-1">{beforeItem.caption}</p>
            </div>
            <div className="border border-[#DFD8CC] p-2">
              <p className="text-xs font-mono-ref font-bold mb-1">Now: {afterItem.date}</p>
              <ResponsivePicture
                file={afterItem.file}
                alt={afterItem.alt}
                variant={afterItem.variant}
                mode="display"
                sizes="45vw"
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
                  className="w-full min-h-[36px] px-2.5 py-1.5 rounded-lg bg-[#FAF8F4] border border-[#D6CEC2] text-xs text-[#1E1C1A]"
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
                  className="w-full min-h-[36px] px-2.5 py-1.5 rounded-lg bg-[#FAF8F4] border border-[#D6CEC2] text-xs text-[#1E1C1A]"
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
                  Historic Plate ({beforeItem.date})
                </div>
                <div className="text-[#1E1C1A]">{beforeItem.caption}</div>
                <div>
                  {beforeItem.source} · {beforeItem.license}
                </div>
              </div>
              <div className="rounded-lg bg-[#F7F4EE] border border-[#DFD8CC] p-3 space-y-0.5">
                <div className="font-semibold text-[#2B3A4A]">Modern Plate ({afterItem.date})</div>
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
