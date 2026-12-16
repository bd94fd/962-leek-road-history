import { type RefObject, useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../utils/motion';

interface UseRecordFocusHandoffOptions {
  focusedItemId?: string | null;
  focusRequestNonce?: number;
  containerRef: RefObject<HTMLElement | null>;
  isVisible: boolean;
  disabled?: boolean;
}

/**
 * Scrolls a targeted `[data-record-id]` element into view and moves keyboard
 * focus onto it (with `tabIndex = -1` and `preventScroll: true`) whenever a
 * new search-result or deep-link focus request arrives and the record is visible.
 */
export function useRecordFocusHandoff({
  focusedItemId,
  focusRequestNonce = 0,
  containerRef,
  isVisible,
  disabled = false,
}: UseRecordFocusHandoffOptions): void {
  const lastHandledKeyRef = useRef<string | null>(null);

  useEffect(() => {
    if (!focusedItemId || disabled) {
      lastHandledKeyRef.current = null;
      return;
    }
    if (!isVisible) return;

    const requestKey = `${focusedItemId}::${focusRequestNonce}`;
    if (lastHandledKeyRef.current === requestKey) return;

    const container = containerRef.current;
    if (!container) return;

    const matches = Array.from(container.querySelectorAll<HTMLElement>('[data-record-id]')).filter(
      (node) => node.dataset.recordId === focusedItemId
    );
    if (matches.length === 0) return;

    const target = matches.find((node) => node.offsetParent !== null) ?? matches[0];
    lastHandledKeyRef.current = requestKey;

    target.scrollIntoView?.({
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      block: 'center',
    });

    if (target.getAttribute('tabindex') === null) {
      target.tabIndex = -1;
    }
    target.focus?.({ preventScroll: true });
  }, [focusedItemId, focusRequestNonce, containerRef, isVisible, disabled]);
}
