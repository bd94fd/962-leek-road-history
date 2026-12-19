import { ChevronLeft, ChevronRight } from 'lucide-react';
import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../utils/motion';

export interface HorizontalScrollStripProps {
  children: ReactNode;
  /** Key identifying the currently active item so it scrolls into view when overflowing. */
  activeKey?: string;
  /** CSS selector (inside the strip) to find the active pill when activeKey changes. */
  activeSelector?: string;
  /** Surface hex colour used for the edge fade gradients (default '#FFFFFF'). */
  surfaceColor?: string;
  /** Accessible label prefix for nudge chevron buttons (e.g. 'Our House sections'). */
  nudgeLabel?: string;
  /** Extra classes for the outer relative wrapper. */
  className?: string;
  /** Extra classes for the inner scrollable container. */
  scrollerClassName?: string;
  /** Keep horizontal scrolling and left/right chevron cues visible on sm+ desktop viewports. */
  alwaysScrollable?: boolean;
  /** Mobile scroll cue presentation: edge fades only (default) or flanking 44px chevron buttons. */
  mobileControls?: 'flanking' | 'fade-only';
}

const SCROLL_TOLERANCE = 1;

export function HorizontalScrollStrip({
  children,
  activeKey,
  activeSelector = '[aria-selected="true"], [aria-pressed="true"], [aria-current="page"]',
  surfaceColor = '#FFFFFF',
  nudgeLabel = 'options',
  className = '',
  scrollerClassName = '',
  alwaysScrollable = false,
  mobileControls = 'fade-only',
}: HorizontalScrollStripProps) {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const hasMountedRef = useRef(false);
  const [isOverflowing, setIsOverflowing] = useState(false);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const syncScrollCues = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const maxScrollLeft = el.scrollWidth - el.clientWidth;
    if (maxScrollLeft <= SCROLL_TOLERANCE) {
      setIsOverflowing(false);
      setCanScrollLeft(false);
      setCanScrollRight(false);
      return;
    }
    setIsOverflowing(true);
    setCanScrollLeft(el.scrollLeft > SCROLL_TOLERANCE);
    setCanScrollRight(el.scrollLeft < maxScrollLeft - SCROLL_TOLERANCE);
  }, []);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    syncScrollCues();

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(syncScrollCues);
      observer.observe(el);
      if (el.firstElementChild) {
        observer.observe(el.firstElementChild);
      }
    }
    window.addEventListener('resize', syncScrollCues);

    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', syncScrollCues);
    };
  }, [syncScrollCues]);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el || activeKey === undefined) return;
    const isInitial = !hasMountedRef.current;
    hasMountedRef.current = true;

    if (el.scrollWidth <= el.clientWidth + SCROLL_TOLERANCE) {
      syncScrollCues();
      return;
    }

    const activeEl = el.querySelector<HTMLElement>(activeSelector);
    if (activeEl) {
      const behavior: ScrollBehavior = isInitial || prefersReducedMotion() ? 'auto' : 'smooth';
      activeEl.scrollIntoView?.({
        behavior,
        inline: 'center',
        block: 'nearest',
      });
    }
    syncScrollCues();
  }, [activeKey, activeSelector, syncScrollCues]);

  const handleNudge = (direction: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    const step = Math.max(140, Math.round(el.clientWidth * 0.65));
    const behavior: ScrollBehavior = prefersReducedMotion() ? 'auto' : 'smooth';
    if (typeof el.scrollBy === 'function') {
      el.scrollBy({ left: direction * step, behavior });
    } else {
      el.scrollLeft += direction * step;
    }
    syncScrollCues();
  };

  const showFlankingButtons = isOverflowing && (alwaysScrollable || mobileControls !== 'fade-only');
  const flankingCueVisibility = alwaysScrollable
    ? mobileControls === 'fade-only'
      ? 'hidden sm:flex'
      : 'flex'
    : 'flex sm:hidden';

  return (
    <div className={`flex items-center gap-1.5 min-w-0 ${className}`}>
      {showFlankingButtons && (
        <div
          data-testid="scroll-cue-left"
          className={`print-hidden ${flankingCueVisibility} shrink-0 items-center`}
        >
          <button
            type="button"
            disabled={!canScrollLeft}
            onClick={() => handleNudge(-1)}
            aria-label={`Scroll ${nudgeLabel} left`}
            className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-white text-ink-primary border border-control-border shadow-card hover:bg-surface-muted transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-white"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}

      <div className="relative flex-1 min-w-0">
        <div
          ref={scrollerRef}
          onScroll={syncScrollCues}
          className={`overflow-x-auto no-scrollbar ${alwaysScrollable ? '' : 'sm:overflow-visible '}${scrollerClassName}`}
        >
          {children}
        </div>

        {canScrollLeft && (
          <div
            aria-hidden="true"
            className={`print-hidden ${alwaysScrollable ? '' : 'sm:hidden '}pointer-events-none absolute inset-y-0 left-0 w-5`}
            style={{
              background: `linear-gradient(to right, ${surfaceColor}, transparent)`,
            }}
          />
        )}

        {canScrollRight && (
          <div
            aria-hidden="true"
            className={`print-hidden ${alwaysScrollable ? '' : 'sm:hidden '}pointer-events-none absolute inset-y-0 right-0 w-5`}
            style={{
              background: `linear-gradient(to left, ${surfaceColor}, transparent)`,
            }}
          />
        )}
      </div>

      {showFlankingButtons && (
        <div
          data-testid="scroll-cue-right"
          className={`print-hidden ${flankingCueVisibility} shrink-0 items-center`}
        >
          <button
            type="button"
            disabled={!canScrollRight}
            onClick={() => handleNudge(1)}
            aria-label={`Scroll ${nudgeLabel} right`}
            className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-white text-ink-primary border border-control-border shadow-card hover:bg-surface-muted transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-white"
          >
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
