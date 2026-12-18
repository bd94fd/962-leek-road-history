export type LightboxZoomAction = 'in' | 'out' | 'reset';

/**
 * Returns true when an event target is an editable form control or contentEditable region.
 */
export function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
}

/**
 * Matches only modifier-gated global archive search shortcuts (`Ctrl+K` / `Cmd+K`),
 * excluding bare single-character keys like `/` to comply with WCAG 2.2 SC 2.1.4.
 */
export function isGlobalSearchShortcut(event: KeyboardEvent): boolean {
  return (event.metaKey || event.ctrlKey) && !event.altKey && event.key.toLowerCase() === 'k';
}

/**
 * Resolves a Lightbox zoom shortcut while guaranteeing native browser zoom
 * (`Ctrl`/`Cmd` + `+`, `-`, `0`) is never intercepted (WCAG 2.2 SC 1.4.4), and
 * bare character shortcuts only fire when focus sits inside the zoom controls
 * or zoomed stage (WCAG 2.2 SC 2.1.4).
 */
export function getLightboxZoomAction(
  event: KeyboardEvent,
  isZoomControlFocused: boolean
): LightboxZoomAction | null {
  // Never intercept native browser zoom shortcuts (Ctrl/Cmd + +/-/0)
  if (event.ctrlKey || event.metaKey) {
    return null;
  }

  const { code, key, altKey } = event;

  if (altKey) {
    if (code === 'Equal' || code === 'NumpadAdd' || (!code && (key === '+' || key === '='))) {
      return 'in';
    }
    if (code === 'Minus' || code === 'NumpadSubtract' || (!code && (key === '-' || key === '_'))) {
      return 'out';
    }
    if (code === 'Digit0' || code === 'Numpad0' || (!code && key === '0')) {
      return 'reset';
    }
    return null;
  }

  if (!isZoomControlFocused) {
    return null;
  }

  if (key === '+' || key === '=' || code === 'NumpadAdd') {
    return 'in';
  }
  if (key === '-' || key === '_' || code === 'NumpadSubtract') {
    return 'out';
  }
  if (key === '0' || code === 'Numpad0') {
    return 'reset';
  }

  return null;
}

/**
 * Resolves a Lightbox 90-degree rotation shortcut (`Alt+R` anywhere in the dialog,
 * or bare `r` when focus sits inside viewer controls or the image stage), ignoring
 * Ctrl/Cmd combinations and editable targets for WCAG 2.2 SC 2.1.4 compliance.
 */
export function isLightboxRotateShortcut(
  event: KeyboardEvent,
  isViewerControlFocused: boolean
): boolean {
  if (event.ctrlKey || event.metaKey || isEditableTarget(event.target)) {
    return false;
  }
  const isR = event.code === 'KeyR' || event.key.toLowerCase() === 'r';
  if (!isR) return false;
  if (event.altKey) return true;
  return isViewerControlFocused;
}
