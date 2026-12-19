import {
  type KeyboardEvent as ReactKeyboardEvent,
  type RefObject,
  useCallback,
  useEffect,
  useRef,
} from 'react';

export interface UseDropdownMenuOptions {
  open: boolean;
  onClose: () => void;
  menuRef: RefObject<HTMLElement | null>;
  triggerRef: RefObject<HTMLElement | null>;
  initialFocusRef?: RefObject<'first' | 'last'>;
  closeOnTab?: boolean;
  closeOnDocumentEscape?: boolean;
  outsideEvent?: 'mousedown' | 'pointerdown';
}

export interface UseDropdownMenuResult {
  handleMenuKeyDown: (event: ReactKeyboardEvent<HTMLElement>) => void;
}

/**
 * Shared dropdown menu controller for ARIA `[role="menu"]` widgets
 * (`ChecklistTab` Manage menu, `HistoricMapTab` More menu).
 *
 * Manages rAF focus-on-open (with synchronous fallback), outside-click
 * dismissal, optional document Escape handling, and keyboard navigation
 * (`ArrowDown`, `ArrowUp`, `Home`, `End`, `Escape`, optional `Tab` dismissal).
 */
export function useDropdownMenu({
  open,
  onClose,
  menuRef,
  triggerRef,
  initialFocusRef,
  closeOnTab = true,
  closeOnDocumentEscape = true,
  outsideEvent = 'mousedown',
}: UseDropdownMenuOptions): UseDropdownMenuResult {
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;

    const focusMenuItem = () => {
      const items = Array.from(
        menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []
      );
      if (items.length === 0) return;
      const target = initialFocusRef?.current === 'last' ? items[items.length - 1] : items[0];
      target?.focus();
    };

    let rafId: number | null = null;
    if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
      rafId = window.requestAnimationFrame(focusMenuItem);
    } else {
      focusMenuItem();
    }

    const handleOutsidePointer = (event: Event) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (
        menuRef.current &&
        !menuRef.current.contains(target) &&
        !triggerRef.current?.contains(target)
      ) {
        onCloseRef.current();
      }
    };

    const handleDocumentKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseRef.current();
        triggerRef.current?.focus();
      }
    };

    document.addEventListener(outsideEvent, handleOutsidePointer);
    if (closeOnDocumentEscape) {
      document.addEventListener('keydown', handleDocumentKeyDown);
    }

    return () => {
      if (rafId !== null && typeof window !== 'undefined') {
        window.cancelAnimationFrame?.(rafId);
      }
      document.removeEventListener(outsideEvent, handleOutsidePointer);
      if (closeOnDocumentEscape) {
        document.removeEventListener('keydown', handleDocumentKeyDown);
      }
    };
  }, [open, menuRef, triggerRef, initialFocusRef, closeOnDocumentEscape, outsideEvent]);

  const handleMenuKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLElement>) => {
      const items = Array.from(
        menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []
      );
      if (items.length === 0) return;
      const currentIndex = items.indexOf(document.activeElement as HTMLElement);

      if (event.key === 'ArrowDown') {
        event.preventDefault();
        const nextIndex = currentIndex >= 0 ? (currentIndex + 1) % items.length : 0;
        items[nextIndex]?.focus();
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        const prevIndex =
          currentIndex >= 0 ? (currentIndex - 1 + items.length) % items.length : items.length - 1;
        items[prevIndex]?.focus();
      } else if (event.key === 'Home') {
        event.preventDefault();
        items[0]?.focus();
      } else if (event.key === 'End') {
        event.preventDefault();
        items[items.length - 1]?.focus();
      } else if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        onCloseRef.current();
        triggerRef.current?.focus();
      } else if (event.key === 'Tab' && closeOnTab) {
        onCloseRef.current();
      }
    },
    [menuRef, triggerRef, closeOnTab]
  );

  return { handleMenuKeyDown };
}
