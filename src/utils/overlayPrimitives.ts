/**
 * Shared overlay motion, scrim, surface, modal corner, and chevron primitives.
 * Keeps popovers, mobile bottom sheets, modals, and inline disclosures aligned
 * with `DESIGN.md` and `src/index.css` reduced-motion rules.
 */

export const MOBILE_SHEET_SCRIM_CLASS =
  'print-hidden backdrop-reveal fixed inset-0 z-40 bg-scrim-espresso/45 sm:hidden';

export const MOBILE_DOCKED_SHEET_CLASS =
  'sheet-reveal sm:popover-reveal fixed inset-x-0 bottom-[calc(var(--mobile-bottom-nav-height,4.25rem)+env(safe-area-inset-bottom,0px))] z-40 w-full rounded-t-2xl sm:rounded-2xl shadow-modal sm:shadow-floating';

export const DROPDOWN_MENU_SURFACE_CLASS =
  'popover-reveal rounded-xl bg-white border border-control-border shadow-floating';

export const DESKTOP_MODAL_RADIUS_CLASS = 'sm:rounded-2xl';

export const DISCLOSURE_REVEAL_CLASS = 'disclosure-reveal';

export function getRotatingChevronClass(open: boolean, sizeClass = 'w-3.5 h-3.5'): string {
  return `${sizeClass} shrink-0 transition-transform duration-150 motion-reduce:transition-none ${
    open ? 'rotate-180' : ''
  }`;
}
