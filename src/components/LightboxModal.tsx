import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  memo,
  type KeyboardEvent as ReactKeyboardEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import type { GalleryItem } from '../data/types';
import { ResponsivePicture } from './ResponsivePicture';

interface LightboxModalProps {
  item: GalleryItem | null;
  items?: GalleryItem[];
  onNavigate?: (item: GalleryItem) => void;
  onClose: () => void;
}

const LIGHTBOX_SIZES = '(min-width: 1024px) 960px, 92vw';
const PAN_STEP_PX = 60;
const SLOW_EFFECTIVE_TYPES = new Set(['slow-2g', '2g', '3g']);

interface NetworkInformationLike {
  saveData?: boolean;
  effectiveType?: string;
}

export function shouldSkipNeighborPreload(): boolean {
  if (typeof navigator === 'undefined') return false;
  const connection = (navigator as Navigator & { connection?: NetworkInformationLike }).connection;
  if (!connection) return false;
  if (connection.saveData) return true;
  if (connection.effectiveType && SLOW_EFFECTIVE_TYPES.has(connection.effectiveType)) return true;
  return false;
}

export function selectNeighborPreloadUrl(item: GalleryItem, viewportWidth: number): string {
  const variant = item.variant;
  if (viewportWidth < 768) {
    return variant?.w800 ?? variant?.full ?? `/images/${item.file}`;
  }
  return variant?.w1600 ?? variant?.w800 ?? variant?.full ?? `/images/${item.file}`;
}

export const LightboxModal = memo(function LightboxModal({
  item,
  items,
  onNavigate,
  onClose,
}: LightboxModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const previouslyFocusedRef = useRef<HTMLElement | null>(null);
  const [zoomed, setZoomed] = useState(false);
  const [loadedFile, setLoadedFile] = useState<string | null>(null);
  const [failedFile, setFailedFile] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const touchStartXRef = useRef<number | null>(null);

  const isOpen = Boolean(item);

  const currentIndex =
    item && items && items.length > 0 ? items.findIndex((entry) => entry.file === item.file) : -1;
  const hasGalleryNav = Boolean(items && items.length > 1 && currentIndex !== -1 && onNavigate);

  const goPrev = useCallback(() => {
    if (!items || items.length < 2 || currentIndex === -1 || !onNavigate) return;
    const prevIdx = (currentIndex - 1 + items.length) % items.length;
    setZoomed(false);
    onNavigate(items[prevIdx]);
  }, [items, currentIndex, onNavigate]);

  const goNext = useCallback(() => {
    if (!items || items.length < 2 || currentIndex === -1 || !onNavigate) return;
    const nextIdx = (currentIndex + 1) % items.length;
    setZoomed(false);
    onNavigate(items[nextIdx]);
  }, [items, currentIndex, onNavigate]);

  const goFirst = useCallback(() => {
    if (!items || items.length < 2 || !onNavigate) return;
    setZoomed(false);
    onNavigate(items[0]);
  }, [items, onNavigate]);

  const goLast = useCallback(() => {
    if (!items || items.length < 2 || !onNavigate) return;
    setZoomed(false);
    onNavigate(items[items.length - 1]);
  }, [items, onNavigate]);

  // Open/close native <dialog>, lock body scroll, manage & restore focus (StrictMode-safe)
  useEffect(() => {
    if (!isOpen) {
      setZoomed(false);
      return;
    }

    const dialog = dialogRef.current;
    const activeEl = document.activeElement;
    if (activeEl instanceof HTMLElement && !dialog?.contains(activeEl)) {
      previouslyFocusedRef.current = activeEl;
    }

    if (dialog && !dialog.open) {
      if (typeof dialog.showModal === 'function') {
        try {
          dialog.showModal();
        } catch {
          dialog.setAttribute('open', '');
        }
      } else {
        dialog.setAttribute('open', '');
      }
    }

    closeButtonRef.current?.focus();

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      if (dialog?.open || dialog?.hasAttribute('open')) {
        if (typeof dialog.close === 'function') {
          try {
            dialog.close();
          } catch {
            dialog.removeAttribute('open');
          }
        } else {
          dialog.removeAttribute('open');
        }
      }
      document.body.style.overflow = previousOverflow;

      const target = previouslyFocusedRef.current;
      previouslyFocusedRef.current = null;
      if (target && typeof target.focus === 'function' && target.isConnected) {
        target.focus();
      }
    };
  }, [isOpen]);

  // Fallback focus if gallery nav controls unmount while holding focus
  useEffect(() => {
    if (!isOpen || hasGalleryNav) return;
    const dialog = dialogRef.current;
    if (dialog && !dialog.contains(document.activeElement)) {
      closeButtonRef.current?.focus();
    }
  }, [isOpen, hasGalleryNav]);

  // Keyboard navigation (Escape, ArrowLeft, ArrowRight, Home, End)
  useEffect(() => {
    if (!item) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      const stage = stageRef.current;
      const isZoomedStageFocused =
        zoomed &&
        stage !== null &&
        (document.activeElement === stage || stage.contains(document.activeElement));

      if (
        isZoomedStageFocused &&
        (event.key === 'ArrowLeft' ||
          event.key === 'ArrowRight' ||
          event.key === 'Home' ||
          event.key === 'End')
      ) {
        return;
      }

      if (event.key === 'ArrowLeft' && hasGalleryNav) {
        event.preventDefault();
        goPrev();
      } else if (event.key === 'ArrowRight' && hasGalleryNav) {
        event.preventDefault();
        goNext();
      } else if (event.key === 'Home' && hasGalleryNav) {
        event.preventDefault();
        goFirst();
      } else if (event.key === 'End' && hasGalleryNav) {
        event.preventDefault();
        goLast();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [item, zoomed, hasGalleryNav, goPrev, goNext, goFirst, goLast, onClose]);

  const handleStageKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLDivElement>) => {
      if (!zoomed) return;
      const stage = stageRef.current;
      if (!stage) return;

      const panBy = (left: number, top: number) => {
        if (typeof stage.scrollBy === 'function') {
          stage.scrollBy({ left, top, behavior: 'auto' });
        } else {
          stage.scrollLeft += left;
          stage.scrollTop += top;
        }
      };

      if (event.key === 'ArrowUp') {
        event.preventDefault();
        event.stopPropagation();
        panBy(0, -PAN_STEP_PX);
      } else if (event.key === 'ArrowDown') {
        event.preventDefault();
        event.stopPropagation();
        panBy(0, PAN_STEP_PX);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        event.stopPropagation();
        panBy(-PAN_STEP_PX, 0);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        event.stopPropagation();
        panBy(PAN_STEP_PX, 0);
      } else if (event.key === 'Home') {
        event.preventDefault();
        event.stopPropagation();
        if (typeof stage.scrollTo === 'function') {
          stage.scrollTo({ left: 0, top: 0, behavior: 'auto' });
        } else {
          stage.scrollLeft = 0;
          stage.scrollTop = 0;
        }
      } else if (event.key === 'End') {
        event.preventDefault();
        event.stopPropagation();
        if (typeof stage.scrollTo === 'function') {
          stage.scrollTo({ left: stage.scrollWidth, top: stage.scrollHeight, behavior: 'auto' });
        } else {
          stage.scrollLeft = stage.scrollWidth;
          stage.scrollTop = stage.scrollHeight;
        }
      }
    },
    [zoomed]
  );

  // Gate neighbor preloading behind active image load, idle callback, viewport tier, and NetworkInformation
  useEffect(() => {
    if (!item || !items || items.length < 2) return;
    if (currentIndex === -1) return;
    if (loadedFile !== item.file) return;
    if (shouldSkipNeighborPreload()) return;

    const neighbors: GalleryItem[] = [];
    if (currentIndex > 0) neighbors.push(items[currentIndex - 1]);
    if (currentIndex < items.length - 1) neighbors.push(items[currentIndex + 1]);
    if (neighbors.length === 0) return;

    let cancelled = false;
    const preloaders: HTMLImageElement[] = [];

    const runPreload = () => {
      if (cancelled || shouldSkipNeighborPreload()) return;
      const viewportWidth = typeof window !== 'undefined' ? window.innerWidth : 1280;
      for (const neighbor of neighbors) {
        const preloader = new Image();
        preloader.decoding = 'async';
        preloader.src = selectNeighborPreloadUrl(neighbor, viewportWidth);
        preloaders.push(preloader);
      }
    };

    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (handle: number) => void;
    };

    let idleHandle: number | null = null;
    let timeoutHandle: ReturnType<typeof setTimeout> | null = null;

    if (typeof win.requestIdleCallback === 'function') {
      idleHandle = win.requestIdleCallback(runPreload, { timeout: 1500 });
    } else {
      timeoutHandle = setTimeout(runPreload, 150);
    }

    return () => {
      cancelled = true;
      if (idleHandle !== null && typeof win.cancelIdleCallback === 'function') {
        win.cancelIdleCallback(idleHandle);
      }
      if (timeoutHandle !== null) {
        clearTimeout(timeoutHandle);
      }
      for (const preloader of preloaders) {
        preloader.src = '';
      }
    };
  }, [item, items, currentIndex, loadedFile]);

  // Reset scroll position and image error state when zoom state or active image changes
  useEffect(() => {
    const stage = stageRef.current;
    if (stage && (zoomed || item?.file !== undefined)) {
      stage.scrollLeft = 0;
      stage.scrollTop = 0;
    }
  }, [zoomed, item?.file]);

  useEffect(() => {
    if (item?.file) {
      setFailedFile(null);
      setRetryCount(0);
    }
  }, [item?.file]);

  if (!item) return null;

  const isImageFailed = failedFile === item.file;

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: native <dialog> handles Escape via onCancel and document keydown; onClick closes on backdrop click
    <dialog
      ref={dialogRef}
      aria-modal="true"
      aria-labelledby="lightbox-caption"
      aria-describedby="lightbox-meta"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) {
          onClose();
        }
      }}
      className="lightbox-dialog lightbox-surface fixed inset-0 z-50 m-0 h-full w-full max-h-none max-w-none bg-black/85 p-3 sm:p-6 flex items-center justify-center border-0"
    >
      <div className="lightbox-panel-reveal max-w-5xl w-full bg-[#1E1C1A] rounded-xl overflow-hidden border border-white/20 shadow-2xl flex flex-col max-h-[92vh]">
        {/* Top bar */}
        <div className="shrink-0 flex items-center justify-between gap-2 px-4 py-3 border-b border-white/15 text-white">
          <div className="flex items-center gap-3 min-w-0">
            <span className="text-xs font-mono-ref uppercase text-[#DFD8CC] truncate">
              {item.category}
            </span>
            {hasGalleryNav && items && (
              <span className="text-xs font-mono-ref px-2 py-0.5 rounded bg-white/10 text-[#F7F4EE] shrink-0">
                <span className="sr-only">Image </span>
                <span>
                  {currentIndex + 1} of {items.length}
                </span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setZoomed((z) => !z)}
              aria-pressed={zoomed}
              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] sm:min-h-[36px] rounded text-xs font-mono-ref text-[#F7F4EE] bg-white/10 hover:bg-white/20 cursor-pointer transition-colors"
            >
              {zoomed ? (
                <>
                  <ZoomOut className="w-4 h-4" aria-hidden="true" />
                  <span>200%</span>
                  <span className="sr-only">, reset zoom to 100%</span>
                </>
              ) : (
                <>
                  <ZoomIn className="w-4 h-4" aria-hidden="true" />
                  <span>100%</span>
                  <span className="sr-only">, zoom image to 200%</span>
                </>
              )}
            </button>
            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              className="p-2 min-w-[44px] min-h-[44px] sm:min-w-[36px] sm:min-h-[36px] rounded text-white hover:bg-white/15 cursor-pointer flex items-center justify-center focus-visible:outline-[#F7F4EE]"
              aria-label="Close lightbox"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Stage wrapper with pinned flanking Previous/Next controls */}
        <div className="relative flex-1 min-h-0 flex flex-col bg-black">
          {hasGalleryNav && (
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous image"
              className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 z-10 w-11 h-11 rounded-full bg-[#1E1C1A]/85 border border-white/25 text-white hover:bg-[#9E3B2E] flex items-center justify-center cursor-pointer transition-colors"
            >
              <ChevronLeft className="w-5 h-5" aria-hidden="true" />
            </button>
          )}

          {/* biome-ignore lint/a11y/noStaticElementInteractions: stage handles arrow-key panning when zoomed and touch swipe navigation */}
          {/* biome-ignore lint/a11y/useAriaPropsSupportedByRole: aria-label is applied only when role="region" is active in zoomed mode */}
          <div
            ref={stageRef}
            data-testid="lightbox-stage"
            tabIndex={zoomed ? 0 : undefined}
            role={zoomed ? 'region' : undefined}
            aria-label={
              zoomed ? `Zoomed image stage: ${item.caption}. Use arrow keys to pan.` : undefined
            }
            onKeyDown={handleStageKeyDown}
            onTouchStart={(e) => {
              if (!zoomed && hasGalleryNav && e.touches.length === 1) {
                touchStartXRef.current = e.touches[0].clientX;
              }
            }}
            onTouchEnd={(e) => {
              if (
                !zoomed &&
                hasGalleryNav &&
                touchStartXRef.current !== null &&
                e.changedTouches.length === 1
              ) {
                const deltaX = e.changedTouches[0].clientX - touchStartXRef.current;
                touchStartXRef.current = null;
                if (deltaX > 50) goPrev();
                else if (deltaX < -50) goNext();
              } else {
                touchStartXRef.current = null;
              }
            }}
            className="flex-1 min-h-0 w-full overflow-auto flex p-2 sm:p-4 focus-visible:outline-2 focus-visible:outline-[#F7F4EE] focus-visible:outline-offset-[-2px]"
          >
            <div className="m-auto shrink-0">
              {isImageFailed ? (
                <div
                  role="alert"
                  className="max-w-md mx-auto rounded-xl bg-[#2A2724] border border-white/20 p-6 text-center space-y-3 text-[#F7F4EE]"
                >
                  <AlertTriangle className="w-8 h-8 text-[#E07A5F] mx-auto" aria-hidden="true" />
                  <p className="text-base font-semibold text-white">
                    Unable to load archival plate
                  </p>
                  <p className="text-sm text-[#DFD8CC]">
                    The image file <span className="font-mono-ref">{item.file}</span> could not be
                    loaded. Check your connection and retry.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setFailedFile(null);
                      setRetryCount((c) => c + 1);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-lg text-sm font-semibold bg-[#9E3B2E] text-white hover:bg-[#822F24] transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" aria-hidden="true" />
                    <span>Retry image</span>
                  </button>
                </div>
              ) : (
                <ResponsivePicture
                  key={`${item.file}-${retryCount}`}
                  file={item.file}
                  alt={item.alt}
                  variant={item.variant}
                  mode={zoomed ? 'full' : 'display'}
                  sizes={LIGHTBOX_SIZES}
                  decoding="async"
                  fetchPriority="high"
                  onLoad={() => {
                    setFailedFile(null);
                    setLoadedFile(item.file);
                  }}
                  onError={() => {
                    setFailedFile(item.file);
                  }}
                  className={
                    zoomed
                      ? 'w-auto max-w-none h-auto object-contain block'
                      : 'max-h-[60vh] w-auto object-contain block'
                  }
                />
              )}
            </div>
          </div>

          {hasGalleryNav && (
            <button
              type="button"
              onClick={goNext}
              aria-label="Next image"
              className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 z-10 w-11 h-11 rounded-full bg-[#1E1C1A]/85 border border-white/25 text-white hover:bg-[#9E3B2E] flex items-center justify-center cursor-pointer transition-colors"
            >
              <ChevronRight className="w-5 h-5" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Caption, Provenance & Keyboard Hint */}
        <div className="shrink-0 px-4 py-3 text-sm text-[#F7F4EE] border-t border-white/15 space-y-2 overflow-y-auto max-h-[30vh]">
          <p id="lightbox-caption" className="text-base leading-snug text-white">
            {item.caption}
          </p>
          <dl
            id="lightbox-meta"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-1 text-xs font-mono-ref text-[#DFD8CC]"
          >
            <div>
              <dt className="inline text-[#DFD8CC]/70">Source: </dt>
              <dd className="inline">{item.source}</dd>
            </div>
            {item.archiveRef && (
              <div>
                <dt className="inline text-[#DFD8CC]/70">Ref: </dt>
                <dd className="inline">{item.archiveRef}</dd>
              </div>
            )}
            <div>
              <dt className="inline text-[#DFD8CC]/70">Date: </dt>
              <dd className="inline">{item.date}</dd>
            </div>
            {item.creator && (
              <div>
                <dt className="inline text-[#DFD8CC]/70">Creator: </dt>
                <dd className="inline">{item.creator}</dd>
              </div>
            )}
            <div>
              <dt className="inline text-[#DFD8CC]/70">Licence: </dt>
              <dd className="inline">
                {item.licenseUrl ? (
                  <a
                    href={item.licenseUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline hover:text-white inline-flex items-center gap-1"
                  >
                    {item.license}
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    <span className="sr-only"> (opens in new tab)</span>
                  </a>
                ) : (
                  item.license
                )}
              </dd>
            </div>
            <div>
              <dt className="inline text-[#DFD8CC]/70">File: </dt>
              <dd className="inline">{item.file}</dd>
            </div>
          </dl>
          <div className="pt-1 flex flex-wrap items-center justify-between gap-2">
            {item.sourceUrl ? (
              <a
                href={item.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-mono-ref text-[#EFEAE0] underline hover:text-white"
              >
                View original record
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="sr-only"> (opens in new tab)</span>
              </a>
            ) : (
              <span />
            )}
            <span className="text-xs font-mono-ref text-[#DFD8CC]/80">
              {zoomed
                ? hasGalleryNav
                  ? 'Tab to stage · Arrows Pan · ← / → Navigate · Esc Close'
                  : 'Tab to stage · Arrows Pan · Esc Close'
                : hasGalleryNav
                  ? '← / → Navigate · Esc Close'
                  : 'Esc Close'}
            </span>
          </div>
          <div className="sr-only" aria-live="polite" role="status">
            {hasGalleryNav && items
              ? `Showing image ${currentIndex + 1} of ${items.length}: ${item.caption}`
              : `Showing image: ${item.caption}`}
          </div>
        </div>
      </div>
    </dialog>
  );
});

export default LightboxModal;
