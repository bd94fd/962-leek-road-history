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

export interface SpyglassRadiusPreset {
  id: 'small' | 'medium' | 'large';
  label: 'Small' | 'Medium' | 'Large';
  shortLabel: 'S' | 'M' | 'L';
  radius: number;
}

const DESKTOP_SPYGLASS_PRESETS: readonly SpyglassRadiusPreset[] = [
  { id: 'small', label: 'Small', shortLabel: 'S', radius: 75 },
  { id: 'medium', label: 'Medium', shortLabel: 'M', radius: 120 },
  { id: 'large', label: 'Large', shortLabel: 'L', radius: 170 },
];

const MIN_SPYGLASS_RADIUS = 50;
const MAX_SPYGLASS_RADIUS = 240;
const EDGE_CLEARANCE_PX = 12;
const HANDLE_BOTTOM_OVERHANG_PX = 22;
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

export function getResponsiveSpyglassPresets(
  width: number,
  height: number
): readonly SpyglassRadiusPreset[] {
  if (width <= 0 || height <= 0 || (width >= 500 && height >= 440)) {
    return DESKTOP_SPYGLASS_PRESETS;
  }
  // Keep centered Large ring clear of the 48px Locate Me GPS button (left: 12..60px) and bottom handle overhang
  const maxMobileRadius = Math.max(
    MIN_SPYGLASS_RADIUS + 32,
    Math.min(170, Math.floor(Math.min(width - 136, height - 96) / 2))
  );
  const small = Math.min(75, Math.max(MIN_SPYGLASS_RADIUS, Math.round(maxMobileRadius * 0.54)));
  const large = Math.min(170, Math.max(small + 32, maxMobileRadius));
  const medium = Math.min(120, Math.max(small + 16, Math.round((small + large) / 2)));
  return [
    { id: 'small', label: 'Small', shortLabel: 'S', radius: small },
    { id: 'medium', label: 'Medium', shortLabel: 'M', radius: medium },
    { id: 'large', label: 'Large', shortLabel: 'L', radius: large },
  ];
}

export function clampSpyglassLens(
  lens: SpyglassLensCoords,
  width: number,
  height: number
): SpyglassLensCoords {
  const safeWidth = width > 0 ? width : 640;
  const safeHeight = height > 0 ? height : 480;
  const maxAllowedRadius = Math.max(
    MIN_SPYGLASS_RADIUS,
    Math.min(
      MAX_SPYGLASS_RADIUS,
      Math.floor(
        Math.min(
          safeWidth - EDGE_CLEARANCE_PX * 2,
          safeHeight - EDGE_CLEARANCE_PX * 2 - HANDLE_BOTTOM_OVERHANG_PX
        ) / 2
      )
    )
  );
  const radius = Math.max(MIN_SPYGLASS_RADIUS, Math.min(maxAllowedRadius, Math.round(lens.radius)));
  const halfW = Math.round(safeWidth / 2);
  const halfH = Math.round(safeHeight / 2);
  const minX = Math.min(halfW, radius + EDGE_CLEARANCE_PX);
  const maxX = Math.max(halfW, Math.round(safeWidth - radius - EDGE_CLEARANCE_PX));
  const minY = Math.min(halfH, radius + EDGE_CLEARANCE_PX);
  const maxY = Math.max(
    halfH,
    Math.round(safeHeight - radius - EDGE_CLEARANCE_PX - HANDLE_BOTTOM_OVERHANG_PX)
  );
  return {
    x: clampCoord(lens.x, minX, maxX),
    y: clampCoord(lens.y, minY, maxY),
    radius,
  };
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
      return clampSpyglassLens(lens, width, height);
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

  // Clamp lens center & radius inside container on window or container resize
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
    const el = containerRef.current;
    let observer: ResizeObserver | null = null;
    if (el && typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(handleResize);
      observer.observe(el);
    }
    return () => {
      window.removeEventListener('resize', handleResize);
      observer?.disconnect();
    };
  }, [clampLensToViewport, applyDomLens, containerRef]);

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
    return clampSpyglassLens(
      {
        x: clientX - cached.left,
        y: clientY - cached.top,
        radius: pendingRef.current.radius,
      },
      cached.width,
      cached.height
    );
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
      if (event.ctrlKey || event.metaKey || event.altKey) {
        return;
      }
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
        className="hidden sm:flex absolute top-3 left-14 right-3 flex-wrap items-start justify-between gap-1.5"
      >
        <span className="px-3 py-1 rounded-full bg-ink-primary/85 text-paper-bg text-xs font-semibold leading-snug shadow-floating backdrop-blur-xs border border-white/20">
          Lens: {lensLabel}
        </span>
        <span className="px-3 py-1 rounded-full bg-paper-bg/95 text-ink-primary text-xs font-semibold leading-snug shadow-floating border border-border-hairline">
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
    </div>
  );
}
