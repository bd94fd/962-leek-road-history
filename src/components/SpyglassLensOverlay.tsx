import { Move } from 'lucide-react';
import {
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
  useCallback,
  useEffect,
  useRef,
} from 'react';
import type { SpyglassLensCoords } from '../utils/splitClip';

export const SPYGLASS_RADIUS_PRESETS = [
  { id: 'small', label: 'Small', shortLabel: 'S', radius: 75 },
  { id: 'medium', label: 'Medium', shortLabel: 'M', radius: 120 },
  { id: 'large', label: 'Large', shortLabel: 'L', radius: 170 },
] as const;

const MIN_SPYGLASS_RADIUS = 50;
const MAX_SPYGLASS_RADIUS = 240;
const KEYBOARD_MOVE_STEP = 16;
const KEYBOARD_RADIUS_STEP = 15;

export interface SpyglassLensOverlayProps {
  value: SpyglassLensCoords;
  onCommit: (next: SpyglassLensCoords) => void;
  onPreview?: (next: SpyglassLensCoords) => void;
  containerRef: RefObject<HTMLDivElement | null>;
  lensLabel?: string;
  baseLabel?: string;
}

function clampCoord(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(val)));
}

function clampRadius(raw: number): number {
  return Math.max(MIN_SPYGLASS_RADIUS, Math.min(MAX_SPYGLASS_RADIUS, Math.round(raw)));
}

export function SpyglassLensOverlay({
  value,
  onCommit,
  onPreview,
  containerRef,
  lensLabel = '1900 OS Map',
  baseLabel = 'Today',
}: SpyglassLensOverlayProps) {
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const isDraggingRef = useRef(false);
  const dragRectRef = useRef<{ left: number; top: number; width: number; height: number } | null>(
    null
  );
  const rafIdRef = useRef<number | null>(null);
  const pendingRef = useRef<SpyglassLensCoords>(value);
  const onCommitRef = useRef(onCommit);
  const onPreviewRef = useRef(onPreview);
  onCommitRef.current = onCommit;
  onPreviewRef.current = onPreview;

  const getContainerBounds = useCallback(() => {
    const rect = containerRef.current?.getBoundingClientRect();
    const width = rect && rect.width > 0 ? rect.width : 640;
    const height = rect && rect.height > 0 ? rect.height : 480;
    return { left: rect?.left ?? 0, top: rect?.top ?? 0, width, height };
  }, [containerRef]);

  const clampLensToViewport = useCallback(
    (lens: SpyglassLensCoords): SpyglassLensCoords => {
      const { width, height } = getContainerBounds();
      const pad = 24;
      const x = clampCoord(lens.x, pad, Math.max(pad, width - pad));
      const y = clampCoord(lens.y, pad, Math.max(pad, height - pad));
      return { x, y, radius: clampRadius(lens.radius) };
    },
    [getContainerBounds]
  );

  const applyDomLens = useCallback((lens: SpyglassLensCoords) => {
    if (overlayRef.current) {
      overlayRef.current.dataset.spyglassX = String(lens.x);
      overlayRef.current.dataset.spyglassY = String(lens.y);
      overlayRef.current.dataset.spyglassRadius = String(lens.radius);
    }
    if (ringRef.current) {
      const diameter = lens.radius * 2;
      ringRef.current.style.left = `${lens.x}px`;
      ringRef.current.style.top = `${lens.y}px`;
      ringRef.current.style.width = `${diameter}px`;
      ringRef.current.style.height = `${diameter}px`;
    }
    onPreviewRef.current?.(lens);
  }, []);

  // Keep DOM synced when value changes externally
  useEffect(() => {
    if (!isDraggingRef.current) {
      pendingRef.current = value;
      applyDomLens(value);
    }
  }, [value, applyDomLens]);

  // Clamp lens center inside container on window resize
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const handleResize = () => {
      const clamped = clampLensToViewport(pendingRef.current);
      if (
        clamped.x !== pendingRef.current.x ||
        clamped.y !== pendingRef.current.y ||
        clamped.radius !== pendingRef.current.radius
      ) {
        pendingRef.current = clamped;
        applyDomLens(clamped);
        onCommitRef.current(clamped);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [clampLensToViewport, applyDomLens]);

  // Flush pending rAF on unmount
  useEffect(() => {
    return () => {
      if (rafIdRef.current !== null && typeof window !== 'undefined') {
        window.cancelAnimationFrame?.(rafIdRef.current);
        rafIdRef.current = null;
      }
      if (isDraggingRef.current) {
        isDraggingRef.current = false;
        onCommitRef.current(pendingRef.current);
      }
    };
  }, []);

  const computeLensFromClient = useCallback((clientX: number, clientY: number) => {
    const cached = dragRectRef.current;
    if (!cached || cached.width <= 0 || cached.height <= 0) return null;
    const pad = 24;
    const x = clampCoord(clientX - cached.left, pad, Math.max(pad, cached.width - pad));
    const y = clampCoord(clientY - cached.top, pad, Math.max(pad, cached.height - pad));
    return { x, y, radius: pendingRef.current.radius };
  }, []);

  const handlePointerDown = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      event.preventDefault();
      event.stopPropagation();
      const bounds = getContainerBounds();
      dragRectRef.current = bounds;
      isDraggingRef.current = true;
      event.currentTarget.setPointerCapture?.(event.pointerId);

      const next = computeLensFromClient(event.clientX, event.clientY);
      if (next) {
        pendingRef.current = next;
        applyDomLens(next);
      }
    },
    [getContainerBounds, computeLensFromClient, applyDomLens]
  );

  const handlePointerMove = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (!isDraggingRef.current) return;
      event.preventDefault();
      event.stopPropagation();

      const next = computeLensFromClient(event.clientX, event.clientY);
      if (!next) return;
      pendingRef.current = next;

      if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
        if (rafIdRef.current === null) {
          rafIdRef.current = window.requestAnimationFrame(() => {
            rafIdRef.current = null;
            applyDomLens(pendingRef.current);
          });
        }
      } else {
        applyDomLens(next);
      }
    },
    [computeLensFromClient, applyDomLens]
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
      const finalLens = pendingRef.current;
      applyDomLens(finalLens);
      onCommitRef.current(finalLens);
    },
    [applyDomLens]
  );

  const handleKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLDivElement>) => {
      const current = pendingRef.current;
      let next: SpyglassLensCoords | null = null;
      if (event.key === 'ArrowLeft') {
        next = clampLensToViewport({ ...current, x: current.x - KEYBOARD_MOVE_STEP });
      } else if (event.key === 'ArrowRight') {
        next = clampLensToViewport({ ...current, x: current.x + KEYBOARD_MOVE_STEP });
      } else if (event.key === 'ArrowUp') {
        next = clampLensToViewport({ ...current, y: current.y - KEYBOARD_MOVE_STEP });
      } else if (event.key === 'ArrowDown') {
        next = clampLensToViewport({ ...current, y: current.y + KEYBOARD_MOVE_STEP });
      } else if (event.key === '+' || event.key === '=') {
        next = clampLensToViewport({ ...current, radius: current.radius + KEYBOARD_RADIUS_STEP });
      } else if (event.key === '-' || event.key === '_') {
        next = clampLensToViewport({ ...current, radius: current.radius - KEYBOARD_RADIUS_STEP });
      }

      if (next) {
        event.preventDefault();
        pendingRef.current = next;
        applyDomLens(next);
        onCommitRef.current(next);
      }
    },
    [clampLensToViewport, applyDomLens]
  );

  const handleSelectPreset = useCallback(
    (radius: number) => {
      const next = clampLensToViewport({ ...pendingRef.current, radius });
      pendingRef.current = next;
      applyDomLens(next);
      onCommitRef.current(next);
    },
    [clampLensToViewport, applyDomLens]
  );

  return (
    <div
      ref={overlayRef}
      data-testid="spyglass-lens-overlay"
      data-spyglass-x={value.x}
      data-spyglass-y={value.y}
      data-spyglass-radius={value.radius}
      className="print-hidden absolute inset-0 z-20 pointer-events-none select-none"
    >
      <div
        data-testid="spyglass-overlay-pills"
        className="absolute top-3 left-14 right-3 flex flex-wrap items-start justify-between gap-1.5"
      >
        <span className="px-2.5 sm:px-3 py-1 rounded-full bg-ink-primary/85 text-paper-bg text-xs font-semibold leading-snug shadow-floating backdrop-blur-xs border border-white/20">
          Lens: {lensLabel}
        </span>
        <span className="px-2.5 sm:px-3 py-1 rounded-full bg-paper-bg/95 text-ink-primary text-xs font-semibold leading-snug shadow-floating border border-border-hairline">
          Base: {baseLabel}
        </span>
      </div>

      {/* Circular Spyglass Ring & Draggable Handle */}
      <div
        ref={ringRef}
        role="application"
        // biome-ignore lint/a11y/noNoninteractiveTabindex: 2D spatial drag handle uses ARIA application role and requires keyboard focus
        tabIndex={0}
        aria-label={`Spyglass lens comparing ${lensLabel} over ${baseLabel}. Use arrow keys to move lens and plus or minus keys to resize.`}
        aria-roledescription="draggable spyglass lens"
        data-testid="spyglass-lens-handle"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        onKeyDown={handleKeyDown}
        style={{
          left: `${value.x}px`,
          top: `${value.y}px`,
          width: `${value.radius * 2}px`,
          height: `${value.radius * 2}px`,
        }}
        className="pointer-events-auto touch-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-3 border-paper-bg ring-2 ring-potteries-brick shadow-floating cursor-grab active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink-primary"
      >
        <span
          aria-hidden="true"
          className="absolute -bottom-3.5 left-1/2 -translate-x-1/2 inline-flex items-center justify-center w-8 h-8 rounded-full bg-potteries-brick text-white border-2 border-paper-bg shadow-floating"
        >
          <Move className="w-3.5 h-3.5" />
        </span>
      </div>

      {/* Radius Preset Controls (Small / Medium / Large) */}
      {/* biome-ignore lint/a11y/useSemanticElements: compact toolbar preset buttons use ARIA group */}
      <div
        role="group"
        aria-label="Spyglass lens size"
        className="pointer-events-auto absolute bottom-14 sm:bottom-9 left-1/2 -translate-x-1/2 inline-flex items-center gap-1 p-1 rounded-full bg-paper-bg/95 border border-border-hairline shadow-floating backdrop-blur-xs"
      >
        <span className="hidden sm:inline pl-2 pr-1 text-xs font-semibold text-ink-secondary">
          Lens size
        </span>
        {SPYGLASS_RADIUS_PRESETS.map((preset) => {
          const active = Math.abs(value.radius - preset.radius) <= 10;
          return (
            <button
              key={preset.id}
              type="button"
              aria-pressed={active}
              aria-label={`${preset.label} spyglass lens (${preset.radius}px radius)`}
              onClick={() => handleSelectPreset(preset.radius)}
              className={`px-3 py-1 min-h-[44px] sm:min-h-[32px] rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                active
                  ? 'bg-potteries-brick text-white shadow-card'
                  : 'text-ink-primary hover:bg-surface-muted'
              }`}
            >
              {preset.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
