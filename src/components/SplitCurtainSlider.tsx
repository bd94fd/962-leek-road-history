import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  type KeyboardEvent as ReactKeyboardEvent,
  type RefObject,
  useCallback,
  useRef,
} from 'react';
import { useRafPointerDrag } from '../hooks/useRafPointerDrag';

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
  const onPreviewRef = useRef(onPreview);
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

  const captureBounds = useCallback(() => {
    const container = containerRef.current;
    if (!container) return null;
    const rect = container.getBoundingClientRect();
    return { left: rect.left, width: rect.width };
  }, [containerRef]);

  const computePercent = useCallback(
    (event: { clientX: number }, bounds: { left: number; width: number }): number | null => {
      if (bounds.width <= 0) return null;
      return clampPercent(((event.clientX - bounds.left) / bounds.width) * 100);
    },
    []
  );

  const { handlePointerDown, handlePointerMove, finishDrag, commitImmediate } = useRafPointerDrag<
    number,
    { left: number; width: number }
  >({
    value,
    applyDom: applyDomPercent,
    onCommit,
    captureBounds,
    computeValue: computePercent,
    applyOnPointerDown: true,
  });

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
        commitImmediate(next);
      }
    },
    [value, commitImmediate]
  );

  return (
    <div
      ref={overlayRef}
      data-testid="split-curtain-overlay"
      data-split-percent={value}
      className="absolute inset-0 z-20 pointer-events-none select-none"
    >
      <span className="hidden sm:inline-block absolute top-3 left-14 max-w-[42%] truncate px-3 py-1 rounded-full bg-ink-primary/85 text-paper-bg text-xs font-semibold shadow-floating backdrop-blur-xs border border-white/20">
        {leftLabel}
      </span>
      <span className="hidden sm:inline-block absolute top-3 right-3 max-w-[42%] truncate px-3 py-1 rounded-full bg-paper-bg/95 text-ink-primary text-xs font-semibold shadow-floating border border-border-hairline">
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
