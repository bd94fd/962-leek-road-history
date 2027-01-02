import { ArrowLeftRight, Columns2 } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { ComparisonPair, GalleryItem } from '../data/types';
import { shouldUseArchivalMatte } from '../utils/mediaFraming';
import { ResponsivePicture } from './ResponsivePicture';

interface InlineThenNowCompareProps {
  pairId: string;
  initialPair?: ComparisonPair | null;
  platesByFile?: ReadonlyMap<string, GalleryItem>;
  explanation?: {
    readonly whatYouAreLookingAt: string;
    readonly whyItChanged: string;
  } | null;
  onOpenFullCompare?: (pairId: string) => void;
}

function formatCompactEraBadge(label: string): string {
  return label.replace(/\s*\([^)]*\)\s*$/, '').trim() || label.trim();
}

/**
 * Lightweight, touch-friendly finger-swipe Then & Now comparison card embedded
 * directly inside StoryReaderModal whenever a story has verified paired plates.
 */
export function InlineThenNowCompare({
  pairId,
  initialPair = null,
  platesByFile,
  explanation = null,
  onOpenFullCompare,
}: InlineThenNowCompareProps) {
  const [pair, setPair] = useState<ComparisonPair | null>(
    initialPair?.id === pairId ? initialPair : null
  );
  const [fallbackPlates, setFallbackPlates] = useState<ReadonlyMap<string, GalleryItem> | null>(
    null
  );
  const [splitPercent, setSplitPercent] = useState(50);

  const frameRef = useRef<HTMLDivElement | null>(null);
  const beforeOverlayRef = useRef<HTMLDivElement | null>(null);
  const dividerRef = useRef<HTMLDivElement | null>(null);
  const rangeInputRef = useRef<HTMLInputElement | null>(null);
  const rafIdRef = useRef<number | null>(null);
  const pendingSplitRef = useRef(50);
  const isPointerDraggingRef = useRef(false);
  const dragOriginRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    axis: 'pending' | 'horizontal' | 'vertical';
  } | null>(null);

  const cancelPendingRaf = useCallback(() => {
    if (rafIdRef.current !== null && typeof window !== 'undefined') {
      window.cancelAnimationFrame?.(rafIdRef.current);
      rafIdRef.current = null;
    }
  }, []);

  const applySplitDom = useCallback(
    (nextSplit: number) => {
      if (beforeOverlayRef.current) {
        beforeOverlayRef.current.style.clipPath = `inset(0 ${100 - nextSplit}% 0 0)`;
      }
      if (dividerRef.current) {
        dividerRef.current.style.left = `${nextSplit}%`;
      }
      if (rangeInputRef.current && pair) {
        rangeInputRef.current.setAttribute(
          'aria-label',
          `Compare ${pair.beforeLabel} and ${pair.afterLabel} (${nextSplit}% historic view)`
        );
      }
    },
    [pair]
  );

  useEffect(() => {
    return () => {
      cancelPendingRaf();
    };
  }, [cancelPendingRaf]);

  useEffect(() => {
    if (!isPointerDraggingRef.current) {
      pendingSplitRef.current = splitPercent;
      if (rangeInputRef.current && rangeInputRef.current.value !== String(splitPercent)) {
        rangeInputRef.current.value = String(splitPercent);
      }
    }
  }, [splitPercent]);

  useEffect(() => {
    let active = true;
    cancelPendingRaf();
    isPointerDraggingRef.current = false;
    pendingSplitRef.current = 50;
    setSplitPercent(50);

    const matchedInitialPair = initialPair?.id === pairId ? initialPair : null;
    if (matchedInitialPair) {
      setPair(matchedInitialPair);
    }

    const needsPair = !matchedInitialPair;
    const needsPlates =
      !platesByFile ||
      (matchedInitialPair !== null &&
        (!platesByFile.has(matchedInitialPair.beforeFile) ||
          !platesByFile.has(matchedInitialPair.afterFile)));

    if (!needsPair && !needsPlates) {
      return () => {
        active = false;
      };
    }

    Promise.all([
      needsPair ? import('../data/comparisonPairs') : Promise.resolve(null),
      needsPlates ? import('../data/comparisonPlatesIndex') : Promise.resolve(null),
    ])
      .then(([pairsMod, platesMod]) => {
        if (!active) return;
        if (pairsMod) {
          const found = pairsMod.COMPARISON_PAIRS.find((entry) => entry.id === pairId) ?? null;
          setPair(found);
        }
        if (platesMod) {
          setFallbackPlates(platesMod.COMPARISON_PLATES_BY_FILE);
        }
      })
      .catch(() => {
        if (active && needsPair) setPair(null);
      });
    return () => {
      active = false;
    };
  }, [pairId, initialPair, platesByFile, cancelPendingRaf]);

  const commitPointerDrag = useCallback(() => {
    dragOriginRef.current = null;
    if (!isPointerDraggingRef.current) return;
    isPointerDraggingRef.current = false;
    cancelPendingRaf();
    applySplitDom(pendingSplitRef.current);
    setSplitPercent(pendingSplitRef.current);
  }, [applySplitDom, cancelPendingRaf]);

  const scheduleSplitFromClientX = useCallback(
    (clientX: number) => {
      const rect = frameRef.current?.getBoundingClientRect();
      if (!rect || rect.width <= 0) return;
      const pct = Math.max(
        0,
        Math.min(100, Math.round(((clientX - rect.left) / rect.width) * 100))
      );
      pendingSplitRef.current = pct;
      if (rangeInputRef.current && rangeInputRef.current.value !== String(pct)) {
        rangeInputRef.current.value = String(pct);
      }
      if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
        if (rafIdRef.current === null) {
          rafIdRef.current = window.requestAnimationFrame(() => {
            rafIdRef.current = null;
            applySplitDom(pendingSplitRef.current);
          });
        }
      } else {
        applySplitDom(pct);
      }
    },
    [applySplitDom]
  );

  if (!pair) return null;
  const beforeItem = platesByFile?.get(pair.beforeFile) ?? fallbackPlates?.get(pair.beforeFile);
  const afterItem = platesByFile?.get(pair.afterFile) ?? fallbackPlates?.get(pair.afterFile);
  if (!beforeItem || !afterItem) return null;

  const useMatte =
    shouldUseArchivalMatte(beforeItem.variant, 16 / 10) ||
    shouldUseArchivalMatte(afterItem.variant, 16 / 10);
  const layerPictureClassName = useMatte
    ? 'flex items-center justify-center absolute inset-0 w-full h-full p-2'
    : 'block absolute inset-0 w-full h-full';
  const layerImgClassName = useMatte
    ? 'max-w-full max-h-full w-auto h-auto object-contain'
    : 'w-full h-full object-cover';

  return (
    <section
      aria-label={`Then and Now comparison: ${pair.title}`}
      data-testid="inline-then-now-compare"
      className="rounded-2xl bg-card-surface border border-border-hairline p-3.5 sm:p-4 space-y-3 shadow-card"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <span className="inline-flex items-center gap-1.5 text-micro-label text-potteries-brick">
            <ArrowLeftRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Same-Place Then &amp; Now</span>
          </span>
          <h3 className="text-base font-semibold text-ink-primary leading-snug mt-0.5">
            {pair.title}
          </h3>
        </div>
        {onOpenFullCompare && (
          <button
            type="button"
            onClick={() => onOpenFullCompare(pair.id)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[44px] sm:min-h-[36px] rounded-xl bg-paper-bg text-potteries-brick border border-control-border hover:bg-surface-muted text-xs font-semibold cursor-pointer transition-colors shrink-0"
          >
            <Columns2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Full Compare</span>
          </button>
        )}
      </div>

      {/* Interactive Finger-Swipe Wipe Frame */}
      <div
        ref={frameRef}
        data-inline-compare-media-mode={useMatte ? 'matte' : 'cover'}
        className={`group relative aspect-[16/10] w-full rounded-xl overflow-hidden select-none touch-pan-y has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-blue-brick ${
          useMatte ? 'bg-surface-muted/80' : 'bg-scrim-espresso'
        }`}
      >
        {/* After (Today / Newer) Layer */}
        <ResponsivePicture
          file={afterItem.file}
          alt={afterItem.alt}
          variant={afterItem.variant}
          mode="display"
          sizes="(min-width: 768px) 620px, 95vw"
          loading="lazy"
          decoding="async"
          pictureClassName={layerPictureClassName}
          className={layerImgClassName}
        />

        {/* Before (Historic) Clipped Layer */}
        <div
          ref={beforeOverlayRef}
          aria-hidden="true"
          className={`absolute inset-0 overflow-hidden ${useMatte ? 'bg-surface-muted/80' : ''}`}
          style={{ clipPath: `inset(0 ${100 - splitPercent}% 0 0)` }}
        >
          <ResponsivePicture
            file={beforeItem.file}
            alt=""
            variant={beforeItem.variant}
            mode="display"
            sizes="(min-width: 768px) 620px, 95vw"
            loading="lazy"
            decoding="async"
            pictureClassName={layerPictureClassName}
            className={layerImgClassName}
          />
        </div>

        {/* Vertical Divider Line & 44x44px Touch-Locked Drag Handle */}
        <div
          ref={dividerRef}
          aria-hidden="true"
          className="absolute inset-y-0 w-0.5 bg-white/95 shadow-card pointer-events-none z-20"
          style={{ left: `${splitPercent}%` }}
        >
          <span
            data-testid="inline-compare-handle"
            onPointerDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
              isPointerDraggingRef.current = true;
              dragOriginRef.current = {
                pointerId: e.pointerId,
                startX: e.clientX,
                startY: e.clientY,
                axis: 'horizontal',
              };
              e.currentTarget.setPointerCapture?.(e.pointerId);
              scheduleSplitFromClientX(e.clientX);
            }}
            onPointerMove={(e) => {
              if (!isPointerDraggingRef.current) return;
              if (dragOriginRef.current && dragOriginRef.current.pointerId !== e.pointerId) return;
              scheduleSplitFromClientX(e.clientX);
            }}
            onPointerUp={(e) => {
              if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
                e.currentTarget.releasePointerCapture?.(e.pointerId);
              }
              commitPointerDrag();
            }}
            onPointerCancel={(e) => {
              if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
                e.currentTarget.releasePointerCapture?.(e.pointerId);
              }
              commitPointerDrag();
            }}
            className="pointer-events-auto touch-none cursor-ew-resize absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-11 h-11 min-w-[44px] min-h-[44px] rounded-full bg-card-surface text-ink-primary border border-control-border shadow-floating flex items-center justify-center group-has-[:focus-visible]:ring-2 group-has-[:focus-visible]:ring-blue-brick group-has-[:focus-visible]:ring-offset-2 group-has-[:focus-visible]:ring-offset-white"
          >
            <ArrowLeftRight className="w-4 h-4" />
          </span>
        </div>

        {/* Corner Era Badges */}
        <div
          data-testid="inline-compare-badge-row"
          className="absolute inset-x-2.5 top-2.5 flex items-start justify-between gap-2 pointer-events-none"
        >
          <span
            data-testid="inline-compare-before-badge"
            className="min-w-0 max-w-[45%] truncate px-2.5 py-1 rounded-full bg-scrim-espresso/75 text-white text-xs font-semibold backdrop-blur-xs"
          >
            {formatCompactEraBadge(pair.beforeLabel)}
          </span>
          <span
            data-testid="inline-compare-after-badge"
            className="min-w-0 max-w-[45%] truncate px-2.5 py-1 rounded-full bg-scrim-espresso/85 text-ink-primary text-xs font-semibold shadow-card"
          >
            {formatCompactEraBadge(pair.afterLabel)}
          </span>
        </div>

        {/* Accessible Full-Frame Range Input for Touch & Keyboard Dragging */}
        <input
          ref={rangeInputRef}
          type="range"
          min={0}
          max={100}
          defaultValue={splitPercent}
          onPointerDown={(e) => {
            if (e.pointerType === 'touch') {
              dragOriginRef.current = {
                pointerId: e.pointerId,
                startX: e.clientX,
                startY: e.clientY,
                axis: 'pending',
              };
              isPointerDraggingRef.current = false;
            } else {
              isPointerDraggingRef.current = true;
              dragOriginRef.current = {
                pointerId: e.pointerId,
                startX: e.clientX,
                startY: e.clientY,
                axis: 'horizontal',
              };
              e.currentTarget.setPointerCapture?.(e.pointerId);
              scheduleSplitFromClientX(e.clientX);
            }
          }}
          onPointerMove={(e) => {
            const origin = dragOriginRef.current;
            if (!origin || origin.pointerId !== e.pointerId) return;
            if (origin.axis === 'pending') {
              const dx = Math.abs(e.clientX - origin.startX);
              const dy = Math.abs(e.clientY - origin.startY);
              if (dx < 6 && dy < 6) return;
              if (dx >= dy) {
                origin.axis = 'horizontal';
                isPointerDraggingRef.current = true;
                e.currentTarget.setPointerCapture?.(e.pointerId);
                scheduleSplitFromClientX(e.clientX);
              } else {
                origin.axis = 'vertical';
                isPointerDraggingRef.current = false;
              }
              return;
            }
            if (origin.axis === 'horizontal' && isPointerDraggingRef.current) {
              scheduleSplitFromClientX(e.clientX);
            }
          }}
          onChange={(e) => {
            if (dragOriginRef.current?.axis === 'vertical') return;
            const next = Number(e.target.value);
            pendingSplitRef.current = next;
            if (isPointerDraggingRef.current) {
              if (
                typeof window !== 'undefined' &&
                typeof window.requestAnimationFrame === 'function'
              ) {
                if (rafIdRef.current === null) {
                  rafIdRef.current = window.requestAnimationFrame(() => {
                    rafIdRef.current = null;
                    applySplitDom(pendingSplitRef.current);
                  });
                }
              } else {
                applySplitDom(next);
              }
            } else {
              cancelPendingRaf();
              applySplitDom(next);
              setSplitPercent(next);
            }
          }}
          onPointerUp={(e) => {
            if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
              e.currentTarget.releasePointerCapture?.(e.pointerId);
            }
            commitPointerDrag();
          }}
          onPointerCancel={(e) => {
            if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
              e.currentTarget.releasePointerCapture?.(e.pointerId);
            }
            commitPointerDrag();
          }}
          onBlur={commitPointerDrag}
          aria-label={`Compare ${pair.beforeLabel} and ${pair.afterLabel} (${splitPercent}% historic view)`}
          className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-10 m-0 touch-pan-y"
        />
      </div>

      <p className="text-copy-secondary text-ink-secondary">
        Drag across the photo to wipe between{' '}
        <strong className="text-ink-primary">{pair.beforeLabel}</strong> and{' '}
        <strong className="text-ink-primary">{pair.afterLabel}</strong>.
      </p>

      {(explanation || pair.notes) && (
        <div
          data-testid="inline-then-now-explanation"
          className="rounded-xl bg-paper-bg border border-border-hairline p-3 sm:p-3.5 space-y-2 text-copy-secondary"
        >
          {explanation ? (
            <>
              <p className="m-0 text-ink-primary leading-relaxed">
                <strong className="text-potteries-brick font-semibold">
                  What you&apos;re looking at:{' '}
                </strong>
                {explanation.whatYouAreLookingAt}
              </p>
              <p className="m-0 text-ink-secondary leading-relaxed">
                <strong className="text-ink-primary font-semibold">Why it changed: </strong>
                {explanation.whyItChanged}
              </p>
            </>
          ) : (
            <p className="m-0 text-ink-secondary leading-relaxed">{pair.notes}</p>
          )}
        </div>
      )}
    </section>
  );
}
