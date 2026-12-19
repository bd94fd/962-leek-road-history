import {
  type KeyboardEvent as ReactKeyboardEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';

const MENU_ITEM_SELECTOR = '[role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"]';

function getVisibleEnabledMenuItems(container: HTMLElement | null): HTMLElement[] {
  if (!container) return [];
  const candidates = Array.from(container.querySelectorAll<HTMLElement>(MENU_ITEM_SELECTOR));
  return candidates.filter((el) => {
    if (
      (el as HTMLButtonElement).disabled ||
      el.hasAttribute('disabled') ||
      el.getAttribute('aria-disabled') === 'true'
    ) {
      return false;
    }
    if (el.hidden) return false;
    if (typeof window !== 'undefined' && typeof window.getComputedStyle === 'function') {
      let current: HTMLElement | null = el;
      while (current && current !== container) {
        const style = window.getComputedStyle(current);
        if (style.display === 'none' || style.visibility === 'hidden') {
          return false;
        }
        current = current.parentElement;
      }
      const selfStyle = window.getComputedStyle(el);
      if (selfStyle.display === 'none' || selfStyle.visibility === 'hidden') {
        return false;
      }
    }
    return true;
  });
}

export interface UseActionMenuOptions {
  /** Optional externally controlled open state (e.g. for multi-card menus where only one card menu can be open). */
  isOpen?: boolean;
  /** Callback when open state changes in controlled mode. */
  onOpenChange?: (nextOpen: boolean) => void;
  /** Optional callback invoked right after opening (e.g. to compute popover placement). */
  onAfterOpen?: () => void;
  /** Whether trigger keyboard open should be suppressed (e.g. when disabled). */
  disabled?: boolean;
}

/**
 * Shared WAI-ARIA APG Menu Button hook.
 * Manages open state, container/menu/trigger refs, visible+enabled item filtering,
 * ArrowDown/ArrowUp/Home/End/Tab keyboard navigation, outside pointerdown dismissal,
 * and capture-phase Escape dismissal with focus restoration.
 */
export function useActionMenu(options: UseActionMenuOptions = {}) {
  const { isOpen: controlledOpen, onOpenChange, onAfterOpen, disabled = false } = options;
  const isControlled = controlledOpen !== undefined;
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const open = isControlled ? controlledOpen : uncontrolledOpen;

  const containerRef = useRef<HTMLDivElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const pendingFocusRef = useRef<'first' | 'last'>('first');

  const setOpen = useCallback(
    (next: boolean | ((prev: boolean) => boolean)) => {
      const nextValue = typeof next === 'function' ? next(open) : next;
      if (!isControlled) {
        setUncontrolledOpen(nextValue);
      }
      onOpenChange?.(nextValue);
    },
    [isControlled, onOpenChange, open]
  );

  const closeMenu = useCallback(
    (restoreFocus = false) => {
      setOpen(false);
      if (restoreFocus) {
        triggerRef.current?.focus();
      }
    },
    [setOpen]
  );

  const openMenu = useCallback(
    (focusTarget: 'first' | 'last' = 'first') => {
      if (disabled) return;
      pendingFocusRef.current = focusTarget;
      setOpen(true);
    },
    [disabled, setOpen]
  );

  const toggleMenu = useCallback(() => {
    if (open) {
      setOpen(false);
    } else {
      openMenu('first');
    }
  }, [open, openMenu, setOpen]);

  useEffect(() => {
    if (!open) return undefined;

    onAfterOpen?.();

    const focusMenuItem = () => {
      const items = getVisibleEnabledMenuItems(menuRef.current);
      if (items.length === 0) return;
      const target = pendingFocusRef.current === 'last' ? items[items.length - 1] : items[0];
      target?.focus();
    };

    let rafId: number | null = null;
    if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
      rafId = window.requestAnimationFrame(focusMenuItem);
    } else {
      focusMenuItem();
    }

    const handleDocumentKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        closeMenu(true);
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (target && !containerRef.current?.contains(target)) {
        closeMenu(false);
      }
    };

    document.addEventListener('keydown', handleDocumentKeyDown, true);
    document.addEventListener('pointerdown', handlePointerDown);

    return () => {
      if (rafId !== null && typeof window !== 'undefined') {
        window.cancelAnimationFrame?.(rafId);
      }
      document.removeEventListener('keydown', handleDocumentKeyDown, true);
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [open, onAfterOpen, closeMenu]);

  const handleTriggerKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLButtonElement>) => {
      if (disabled) return;
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        openMenu('first');
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        openMenu('last');
      }
    },
    [disabled, openMenu]
  );

  const handleMenuKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLElement>) => {
      const items = getVisibleEnabledMenuItems(menuRef.current);
      if (items.length === 0) {
        if (event.key === 'Escape') {
          event.preventDefault();
          event.stopPropagation();
          closeMenu(true);
        } else if (event.key === 'Tab') {
          closeMenu(false);
        }
        return;
      }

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
        closeMenu(true);
      } else if (event.key === 'Tab') {
        closeMenu(false);
      }
    },
    [closeMenu]
  );

  return {
    open,
    setOpen,
    openMenu,
    closeMenu,
    toggleMenu,
    containerRef,
    menuRef,
    triggerRef,
    handleTriggerKeyDown,
    handleMenuKeyDown,
  };
}
