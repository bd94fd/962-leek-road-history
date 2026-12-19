import {
  type PointerEvent as ReactPointerEvent,
  type RefObject,
  useCallback,
  useEffect,
  useRef,
} from 'react';

export interface UseRafPointerDragOptions<T, B> {
  value: T;
  applyDom: (next: T) => void;
  onCommit: (next: T) => void;
  captureBounds: (event: ReactPointerEvent<Element>) => B | null;
  computeValue: (event: ReactPointerEvent<Element>, bounds: B, current: T) => T | null;
  applyOnPointerDown?: boolean;
  onDragStart?: (event: ReactPointerEvent<Element>, bounds: B | null, current: T) => void;
  onDragEnd?: () => void;
}

export interface UseRafPointerDragResult<T> {
  handlePointerDown: (event: ReactPointerEvent<Element>) => void;
  handlePointerMove: (event: ReactPointerEvent<Element>) => void;
  finishDrag: (event: ReactPointerEvent<Element>) => void;
  commitImmediate: (next: T) => void;
  pendingRef: RefObject<T>;
}

/**
 * Shared pointer-capture + `requestAnimationFrame`-throttled drag lifecycle
 * for overlay controls (`SplitCurtainSlider`, `SpyglassLensOverlay`).
 *
 * Syncs external `value` updates while idle, batches pointermove DOM writes
 * to one per animation frame (falling back to synchronous updates when `rAF`
 * is unavailable), and cancels any pending frame on unmount before flushing
 * `onCommit` only if a drag was active.
 */
export function useRafPointerDrag<T, B>({
  value,
  applyDom,
  onCommit,
  captureBounds,
  computeValue,
  applyOnPointerDown = false,
  onDragStart,
  onDragEnd,
}: UseRafPointerDragOptions<T, B>): UseRafPointerDragResult<T> {
  const isDraggingRef = useRef(false);
  const dragBoundsRef = useRef<B | null>(null);
  const rafIdRef = useRef<number | null>(null);
  const pendingRef = useRef<T>(value);

  const onCommitRef = useRef(onCommit);
  const applyDomRef = useRef(applyDom);
  const captureBoundsRef = useRef(captureBounds);
  const computeValueRef = useRef(computeValue);
  const onDragStartRef = useRef(onDragStart);
  const onDragEndRef = useRef(onDragEnd);

  onCommitRef.current = onCommit;
  applyDomRef.current = applyDom;
  captureBoundsRef.current = captureBounds;
  computeValueRef.current = computeValue;
  onDragStartRef.current = onDragStart;
  onDragEndRef.current = onDragEnd;

  // Keep refs & DOM synced when external value or applyDom changes while idle
  useEffect(() => {
    if (!isDraggingRef.current) {
      pendingRef.current = value;
      applyDom(value);
    }
  }, [value, applyDom]);

  // Cancel any pending rAF on unmount and flush onCommit only if dragging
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

  const commitImmediate = useCallback((next: T) => {
    pendingRef.current = next;
    applyDomRef.current(next);
    onCommitRef.current(next);
  }, []);

  const handlePointerDown = useCallback(
    (event: ReactPointerEvent<Element>) => {
      event.preventDefault();
      event.stopPropagation();
      const bounds = captureBoundsRef.current(event);
      dragBoundsRef.current = bounds;
      onDragStartRef.current?.(event, bounds, pendingRef.current);
      isDraggingRef.current = true;
      event.currentTarget.setPointerCapture?.(event.pointerId);

      if (applyOnPointerDown && bounds !== null) {
        const next = computeValueRef.current(event, bounds, pendingRef.current);
        if (next !== null) {
          pendingRef.current = next;
          applyDomRef.current(next);
        }
      }
    },
    [applyOnPointerDown]
  );

  const handlePointerMove = useCallback((event: ReactPointerEvent<Element>) => {
    if (!isDraggingRef.current) return;
    event.preventDefault();
    event.stopPropagation();

    const bounds = dragBoundsRef.current;
    if (bounds === null) return;
    const next = computeValueRef.current(event, bounds, pendingRef.current);
    if (next === null) return;
    pendingRef.current = next;

    if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
      if (rafIdRef.current === null) {
        rafIdRef.current = window.requestAnimationFrame(() => {
          rafIdRef.current = null;
          applyDomRef.current(pendingRef.current);
        });
      }
    } else {
      applyDomRef.current(next);
    }
  }, []);

  const finishDrag = useCallback((event: ReactPointerEvent<Element>) => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    dragBoundsRef.current = null;
    onDragEndRef.current?.();
    if (rafIdRef.current !== null && typeof window !== 'undefined') {
      window.cancelAnimationFrame?.(rafIdRef.current);
      rafIdRef.current = null;
    }
    event.currentTarget.releasePointerCapture?.(event.pointerId);
    const finalValue = pendingRef.current;
    applyDomRef.current(finalValue);
    onCommitRef.current(finalValue);
  }, []);

  return {
    handlePointerDown,
    handlePointerMove,
    finishDrag,
    commitImmediate,
    pendingRef,
  };
}
