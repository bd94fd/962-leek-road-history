import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, ExternalLink, X, ZoomIn, ZoomOut } from 'lucide-react';
import type { GalleryItem } from '../data/types';
import { ResponsivePicture } from './ResponsivePicture';

interface LightboxModalProps {
  item: GalleryItem | null;
  items?: GalleryItem[];
  onNavigate?: (item: GalleryItem) => void;
  onClose: () => void;
}

export const LightboxModal = memo(function LightboxModal({
  item,
  items,
  onNavigate,
  onClose,
}: LightboxModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const previouslyFocusedRef = useRef<HTMLElement | null>(null);
  const wasOpenRef = useRef(false);
  const [zoomed, setZoomed] = useState(false);

  const currentIndex =
    item && items && items.length > 0
      ? items.findIndex((entry) => entry.file === item.file)
      : -1;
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

  // Open/close native <dialog>, lock body scroll, manage & restore focus
  useEffect(() => {
    if (item) {
      if (!wasOpenRef.current) {
        previouslyFocusedRef.current = document.activeElement as HTMLElement | null;
        wasOpenRef.current = true;
      }

      const dialog = dialogRef.current;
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
        document.body.style.overflow = previousOverflow;
      };
    }

    if (wasOpenRef.current) {
      wasOpenRef.current = false;
      setZoomed(false);
      const target = previouslyFocusedRef.current;
      previouslyFocusedRef.current = null;
      if (target && typeof target.focus === 'function' && target.isConnected) {
        target.focus();
      }
    }
  }, [item]);

  // Keyboard navigation (Escape, ArrowLeft, ArrowRight, Home, End)
  useEffect(() => {
    if (!item) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      } else if (event.key === 'ArrowLeft' && hasGalleryNav) {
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
  }, [item, hasGalleryNav, goPrev, goNext, goFirst, goLast, onClose]);

  // Preload adjacent full-res WebP images
  useEffect(() => {
    if (!item || !items || items.length < 2) return;
    if (currentIndex === -1) return;

    const neighbors: GalleryItem[] = [];
    if (currentIndex > 0) neighbors.push(items[currentIndex - 1]);
    if (currentIndex < items.length - 1) neighbors.push(items[currentIndex + 1]);

    for (const neighbor of neighbors) {
      const preloader = new Image();
      preloader.src = neighbor.variant?.full ?? `/images/${neighbor.file}`;
    }
  }, [item, items, currentIndex]);

  if (!item) return null;

  return (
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
      <div
        className="max-w-5xl w-full bg-[#1E1C1A] rounded-xl overflow-hidden border border-white/20 shadow-2xl flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-white/15 text-white">
          <div className="flex items-center gap-3 min-w-0">
            <span className="text-xs font-mono-ref uppercase text-[#DFD8CC] truncate">
              {item.category}
            </span>
            {hasGalleryNav && items && (
              <span
                className="text-xs font-mono-ref px-2 py-0.5 rounded bg-white/10 text-[#F7F4EE] shrink-0"
                aria-label={`Image ${currentIndex + 1} of ${items.length}`}
              >
                {currentIndex + 1} of {items.length}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setZoomed((z) => !z)}
              aria-pressed={zoomed}
              aria-label={zoomed ? 'Reset zoom to 100%' : 'Zoom image to 200%'}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[36px] rounded text-xs font-mono-ref text-[#F7F4EE] bg-white/10 hover:bg-white/20 cursor-pointer transition-colors"
            >
              {zoomed ? (
                <>
                  <ZoomOut className="w-4 h-4" aria-hidden="true" />
                  <span>200%</span>
                </>
              ) : (
                <>
                  <ZoomIn className="w-4 h-4" aria-hidden="true" />
                  <span>100%</span>
                </>
              )}
            </button>
            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              className="p-2 min-w-[36px] min-h-[36px] rounded text-white hover:bg-white/15 cursor-pointer flex items-center justify-center focus-visible:outline-[#F7F4EE]"
              aria-label="Close lightbox"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Stage with flanking Previous/Next controls */}
        <div className="relative flex-1 min-h-0 overflow-auto flex items-center justify-center bg-black p-2 sm:p-4">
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

          <div className={zoomed ? 'w-[180%] max-w-none flex justify-center' : 'flex justify-center'}>
            <ResponsivePicture
              file={item.file}
              alt={item.alt}
              variant={item.variant}
              mode="full"
              decoding="async"
              className={
                zoomed
                  ? 'w-auto max-w-none h-auto object-contain'
                  : 'max-h-[60vh] w-auto object-contain'
              }
            />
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
        <div className="px-4 py-3 text-sm text-[#F7F4EE] border-t border-white/15 space-y-2 overflow-y-auto max-h-[30vh]">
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
              {hasGalleryNav ? '← / → Navigate · Esc Close' : 'Esc Close'}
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
