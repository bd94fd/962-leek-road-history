import { useEffect } from 'react';

let activeLockCount = 0;
let savedBodyOverflow: string | null = null;

/**
 * Reference-counted body scroll lock for overlapping modals and overlays.
 * Snapshots `document.body.style.overflow` only on the 0 -> 1 transition and
 * restores it only when the final active lock releases (1 -> 0).
 */
export function useBodyScrollLock(locked: boolean): void {
  useEffect(() => {
    if (!locked || typeof document === 'undefined') return undefined;

    let released = false;
    if (activeLockCount === 0) {
      savedBodyOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
    }
    activeLockCount += 1;

    return () => {
      if (released) return;
      released = true;
      activeLockCount = Math.max(0, activeLockCount - 1);
      if (activeLockCount === 0) {
        document.body.style.overflow = savedBodyOverflow ?? '';
        savedBodyOverflow = null;
      }
    };
  }, [locked]);
}
