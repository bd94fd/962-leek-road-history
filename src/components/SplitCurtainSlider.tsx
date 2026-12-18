import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
  useCallback,
  useEffect,
  useRef,
} from 'react';

export interface SplitCurtainSliderProps {
  value: number;
  onCommit: (nextPercent: number) => void;
  onPreview?: (nextPercent: number) => void;
  containerRef: RefObject<HTMLDivElement | null>;
  leftLabel?: string;
  rightLabel?: string;
}

function clampPercent(raw: number): number {
  return Math.max(0, Math.min(100, Math.round(raw)));
}

export function SplitCurtainSlider({
  value,
  onCommit,
  onPreview,
  containerRef,
  leftLabel = '1900 OS Map',
  rightLabel = 'Today',
}: SplitCurtainSliderProps) {
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const lineRef = useRef<HTMLDivElement | null>(null);
  const handleRef = useRef<HTMLDivElement | null>(null);

  const isDraggingRef = useRef(false);
  const dragRectRef = useRef<{ left: number; width: number } | null>(null);
  const rafIdRef = useRef<number | null>(null);
  const pendingPercentRef = useRef<number>(value);
  const onCommitRef = useRef(onCommit);
  const onPreviewRef = useRef(onPreview);
  onCommitRef.current = onCommit;
  onPreviewRef.current = onPreview;

  const applyDomPercent = useCallback(
    (pct: number) => {
      if (overlayRef.current) {
        overlayRef.current.dataset.splitPercent = String(pct);
      }
      if (lineRef.current) {
        lineRef.current.style.left = `${pct}%`;
      }
      if (handleRef.current) {
        handleRef.current.style.left = `clamp(28px, ${pct}%, calc(100% - 28px))`;
        handleRef.current.setAttribute('aria-valuenow', String(pct));
        handleRef.current.setAttribute(
          'aria-valuetext',
          `${pct}% ${leftLabel}, ${100 - pct}% ${rightLabel}`
        );
      }
      onPreviewRef.current?.(pct);
    },
    [leftLabel, rightLabel]
  );

  // Keep refs synced when value or labels change externally (e.g. keyboard, layer switch, or reset)
  useEffect(() => {
    if (!isDraggingRef.current) {
      pendingPercentRef.current = value;
      applyDomPercent(value);
    }
  }, [value, applyDomPercent]);

  // Flush any pending rAF on unmount
  useEffect(() => {
    return () => {
      if (rafIdRef.current !== null && typeof window !== 'undefined') {
        window.cancelAnimationFrame?.(rafIdRef.current);
        rafIdRef.current = null;
      }
      if (isDraggingRef.current) {
        isDraggingRef.current = false;
        onCommitRef.current(pendingPercentRef.current);
      }
    };
  }, []);

  const computePercentFromClientX = useCallback((clientX: number): number | null => {
    const cached = dragRectRef.current;
    if (!cached || cached.width <= 0) return null;
    return clampPercent(((clientX - cached.left) / cached.width) * 100);
  }, []);

  const handlePointerDown = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      event.preventDefault();
      event.stopPropagation();
      const container = containerRef.current;
      if (container) {
        const rect = container.getBoundingClientRect();
        dragRectRef.current = { left: rect.left, width: rect.width };
      }
      isDraggingRef.current = true;
      event.currentTarget.setPointerCapture?.(event.pointerId);

      const pct = computePercentFromClientX(event.clientX);
      if (pct !== null) {
        pendingPercentRef.current = pct;
        applyDomPercent(pct);
      }
    },
    [containerRef, computePercentFromClientX, applyDomPercent]
  );

  const handlePointerMove = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (!isDraggingRef.current) return;
      event.preventDefault();
      event.stopPropagation();

      const pct = computePercentFromClientX(event.clientX);
      if (pct === null) return;
      pendingPercentRef.current = pct;

      if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
        if (rafIdRef.current === null) {
          rafIdRef.current = window.requestAnimationFrame(() => {
            rafIdRef.current = null;
            applyDomPercent(pendingPercentRef.current);
          });
        }
      } else {
        applyDomPercent(pct);
      }
    },
    [computePercentFromClientX, applyDomPercent]
  );

  const finishDrag = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (!isDraggingRef.current) return;
      isDraggingRef.current = false;
      dragRectRef.current = null;
      if (rafIdRef.current !== null && typeof window !== 'undefined') {
        window.cancelAnimationFrame?.(rafIdRef.current);
        rafIdRef.current = null;
      }
      event.currentTarget.releasePointerCapture?.(event.pointerId);
      const finalPercent = pendingPercentRef.current;
      applyDomPercent(finalPercent);
      onCommitRef.current(finalPercent);
    },
    [applyDomPercent]
  );

  const handleKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLDivElement>) => {
      let next: number | null = null;
      if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
        next = clampPercent(value - 5);
      } else if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
        next = clampPercent(value + 5);
      } else if (event.key === 'PageDown') {
        next = clampPercent(value - 10);
      } else if (event.key === 'PageUp') {
        next = clampPercent(value + 10);
      } else if (event.key === 'Home') {
        next = 0;
      } else if (event.key === 'End') {
        next = 100;
      }

      if (next !== null) {
        event.preventDefault();
        pendingPercentRef.current = next;
        applyDomPercent(next);
        onCommitRef.current(next);
      }
    },
    [value, applyDomPercent]
  );

  return (
    <div
      ref={overlayRef}
      data-testid="split-curtain-overlay"
      data-split-percent={value}
      className="absolute inset-0 z-20 pointer-events-none select-none"
    >
      <span className="absolute top-3 left-14 max-w-[calc(50%-3.75rem)] sm:max-w-[42%] truncate px-2.5 sm:px-3 py-1 rounded-full bg-ink-primary/85 text-paper-bg text-[11px] sm:text-xs font-semibold shadow-floating backdrop-blur-xs border border-white/20">
        {leftLabel}
      </span>
      <span className="absolute top-3 right-3 max-w-[calc(50%-1.25rem)] sm:max-w-[42%] truncate px-2.5 sm:px-3 py-1 rounded-full bg-paper-bg/95 text-ink-primary text-[11px] sm:text-xs font-semibold shadow-floating border border-border-hairline">
        {rightLabel}
      </span>

      {/* Crisp Vertical Dividing Line */}
      <div
        ref={lineRef}
        aria-hidden="true"
        className="absolute inset-y-0 -translate-x-1/2 w-0.5 bg-paper-bg shadow-[0_0_6px_rgba(31,28,24,0.65)]"
        style={{ left: `${value}%` }}
      />

      {/* 48px Terracotta Circular Drag Handle (clamped so it never clips at 0% / 100%) */}
      <div
        ref={handleRef}
        role="slider"
        tabIndex={0}
        aria-label={`Compare ${leftLabel} and ${rightLabel}`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={value}
        aria-valuetext={`${value}% ${leftLabel}, ${100 - value}% ${rightLabel}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        onKeyDown={handleKeyDown}
        style={{ left: `clamp(28px, ${value}%, calc(100% - 28px))` }}
        className="pointer-events-auto touch-none absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-potteries-brick text-white border-2 border-paper-bg shadow-floating flex items-center justify-center cursor-ew-resize hover:bg-potteries-brick-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-primary"
      >
        <ChevronLeft className="w-4 h-4 -mr-0.5" aria-hidden="true" />
        <ChevronRight className="w-4 h-4 -ml-0.5" aria-hidden="true" />
      </div>
    </div>
  );
}
