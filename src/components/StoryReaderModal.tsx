import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Compass,
  Expand,
  Footprints,
  Lightbulb,
  MapPin,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef } from 'react';
import { GALLERY_ITEMS } from '../data/galleryData';
import type { EnrichedLocalStory } from '../data/localStories';
import { SOURCES } from '../data/sources';
import type { GalleryItem } from '../data/types';
import { CitationList } from './CitationList';
import { ResponsivePicture } from './ResponsivePicture';

interface StoryReaderModalProps {
  story: EnrichedLocalStory;
  stories: readonly EnrichedLocalStory[];
  onNavigate: (story: EnrichedLocalStory) => void;
  onClose: () => void;
  onShowOnMap: (landmarkId: string) => void;
  onSelectImage: (item: GalleryItem, items?: GalleryItem[]) => void;
  isLightboxOpen?: boolean;
}

const GALLERY_BY_FILE = new Map<string, GalleryItem>(
  GALLERY_ITEMS.map((item) => [item.file, item])
);

export default function StoryReaderModal({
  story,
  stories,
  onNavigate,
  onClose,
  onShowOnMap,
  onSelectImage,
  isLightboxOpen = false,
}: StoryReaderModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const scrollBodyRef = useRef<HTMLDivElement | null>(null);
  const onCloseRef = useRef(onClose);
  const onNavigateRef = useRef(onNavigate);
  onCloseRef.current = onClose;
  onNavigateRef.current = onNavigate;

  const currentIndex = useMemo(
    () => stories.findIndex((entry) => entry.id === story.id),
    [stories, story.id]
  );
  const hasPrev = currentIndex > 0;
  const hasNext = currentIndex >= 0 && currentIndex < stories.length - 1;
  const prevStory = hasPrev ? stories[currentIndex - 1] : null;
  const nextStory = hasNext ? stories[currentIndex + 1] : null;

  const heroGalleryItem = GALLERY_BY_FILE.get(story.heroImageFile) ?? null;

  const storyPhotos = useMemo(() => {
    const files = [story.heroImageFile, ...(story.galleryImageFiles ?? [])];
    const unique = Array.from(new Set(files));
    return unique
      .map((file) => GALLERY_BY_FILE.get(file))
      .filter((entry): entry is GalleryItem => Boolean(entry));
  }, [story.heroImageFile, story.galleryImageFiles]);

  const extraPhotos = useMemo(
    () => storyPhotos.filter((entry) => entry.file !== story.heroImageFile),
    [storyPhotos, story.heroImageFile]
  );

  // Open native <dialog>, lock body scroll, and restore focus on close
  useEffect(() => {
    const dialog = dialogRef.current;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    if (dialog && !dialog.open) {
      if (typeof dialog.showModal === 'function') {
        dialog.showModal();
      } else {
        dialog.setAttribute('open', '');
      }
    }
    closeBtnRef.current?.focus();

    return () => {
      document.body.style.overflow = prevOverflow;
      if (dialog?.open && typeof dialog.close === 'function') {
        dialog.close();
      }
      previouslyFocused?.focus?.();
    };
  }, []);

  // Scroll reader body back to top when switching between stories
  useEffect(() => {
    if (story.id && scrollBodyRef.current) {
      scrollBodyRef.current.scrollTop = 0;
    }
  }, [story.id]);

  // Keyboard navigation (Escape, ArrowLeft, ArrowRight) when Lightbox is not open on top
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (isLightboxOpen) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseRef.current();
      } else if (event.key === 'ArrowLeft' && prevStory) {
        event.preventDefault();
        onNavigateRef.current(prevStory);
      } else if (event.key === 'ArrowRight' && nextStory) {
        event.preventDefault();
        onNavigateRef.current(nextStory);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isLightboxOpen, prevStory, nextStory]);

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: native <dialog> handles Escape via onCancel and window keydown; onClick closes on backdrop click
    <dialog
      ref={dialogRef}
      aria-modal="true"
      aria-labelledby="story-reader-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!isLightboxOpen) {
          onClose();
        }
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) {
          onClose();
        }
      }}
      className="lightbox-dialog fixed inset-0 z-40 m-0 sm:m-auto w-full h-full max-w-none max-h-none sm:w-[calc(100%-2rem)] sm:max-w-3xl sm:h-[92dvh] sm:max-h-[92dvh] bg-[#FAF8F4] text-[#1E1C1A] p-0 sm:rounded-3xl shadow-2xl overflow-hidden backdrop:bg-black/75 backdrop:backdrop-blur-xs"
    >
      <div className="lightbox-panel-reveal flex flex-col h-full w-full overflow-hidden">
        {/* Scrollable Illustrated Story Body */}
        <div ref={scrollBodyRef} className="flex-1 min-h-0 overflow-y-auto">
          {/* Full-Bleed Hero Photo Header */}
          <div className="relative bg-[#1A1816]">
            {heroGalleryItem && (
              <button
                type="button"
                onClick={() => onSelectImage(heroGalleryItem, storyPhotos)}
                aria-label={`Zoom photograph: ${heroGalleryItem.caption}`}
                className="block w-full relative group cursor-pointer focus-visible:outline-white focus-visible:outline-offset-[-3px]"
              >
                <ResponsivePicture
                  file={heroGalleryItem.file}
                  alt={heroGalleryItem.alt}
                  variant={heroGalleryItem.variant}
                  mode="display"
                  sizes="(min-width: 768px) 768px, 100vw"
                  width={heroGalleryItem.variant?.width ?? 1200}
                  height={heroGalleryItem.variant?.height ?? 800}
                  loading="eager"
                  decoding="async"
                  pictureClassName="block w-full"
                  className="w-full h-[270px] sm:h-[360px] object-cover group-hover:scale-[1.01] transition-transform duration-300 motion-reduce:transform-none"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-black/45"
                />
                <span className="absolute bottom-3.5 right-3.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/65 text-white text-xs font-medium backdrop-blur-xs border border-white/15">
                  <Expand className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Tap to zoom</span>
                </span>
              </button>
            )}

            {/* Floating Top Chrome: Story Counter & Close Button */}
            <div className="absolute top-3 inset-x-3 sm:top-4 sm:inset-x-4 flex items-center justify-between gap-2 pointer-events-none">
              <span className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/65 text-white text-xs font-semibold backdrop-blur-xs border border-white/15">
                Story {currentIndex + 1} of {stories.length}
              </span>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={onClose}
                aria-label="Close story"
                className="pointer-events-auto inline-flex items-center justify-center w-11 h-11 rounded-full bg-black/70 text-white hover:bg-black/90 border border-white/20 backdrop-blur-xs transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {/* Bottom Overlay Badges */}
            <div className="absolute bottom-3.5 left-3.5 sm:left-6 flex flex-wrap items-center gap-2 pointer-events-none">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#9E3B2E] text-white text-xs font-semibold shadow-sm">
                <Footprints className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{story.walk.shortLabel}</span>
              </span>
              <span className="px-3 py-1 rounded-full bg-white/90 text-[#1E1C1A] text-xs font-semibold shadow-sm">
                {story.era}
              </span>
            </div>
          </div>

          {/* Editorial Story Content */}
          <div className="px-5 sm:px-8 py-6 sm:py-7 space-y-6 max-w-2xl mx-auto">
            <header className="space-y-2.5">
              <h2
                id="story-reader-title"
                className="text-2xl sm:text-3xl font-bold text-[#1E1C1A] leading-tight"
              >
                {story.title}
              </h2>
              <p className="text-base sm:text-lg text-[#57524C] leading-relaxed font-medium">
                {story.hook}
              </p>
            </header>

            {/* Read-Aloud Story Paragraphs */}
            <div className="space-y-4 text-[16.5px] sm:text-[17px] leading-[1.72] text-[#2B2723]">
              {story.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>

            {/* What to Spot Today & Did You Know Callouts */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <section className="rounded-2xl bg-[#EEF4F0] border border-[#C5DBC9] p-4 sm:p-5 space-y-1.5">
                <div className="flex items-center gap-2 text-[#234E34]">
                  <Compass className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <h3 className="text-sm font-bold uppercase tracking-wide font-sans">
                    What to spot today
                  </h3>
                </div>
                <p className="text-sm text-[#1E2E24] leading-relaxed">{story.spotToday}</p>
              </section>

              <section className="rounded-2xl bg-[#FDF6E7] border border-[#E7D09D] p-4 sm:p-5 space-y-1.5">
                <div className="flex items-center gap-2 text-[#7A5311]">
                  <Lightbulb className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <h3 className="text-sm font-bold uppercase tracking-wide font-sans">
                    Did you know?
                  </h3>
                </div>
                <p className="text-sm text-[#3A2B12] leading-relaxed">{story.didYouKnow}</p>
              </section>
            </div>

            {/* Extra Archival Photographs Strip */}
            {extraPhotos.length > 0 && (
              <section aria-label="More photos from this story" className="space-y-2.5">
                <h3 className="text-sm font-bold uppercase tracking-wider text-[#57524C] font-sans">
                  More photos from this place ({extraPhotos.length})
                </h3>
                <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
                  {extraPhotos.map((photo) => (
                    <button
                      key={photo.file}
                      type="button"
                      onClick={() => onSelectImage(photo, storyPhotos)}
                      className="shrink-0 w-44 sm:w-48 text-left rounded-xl overflow-hidden bg-white border border-[#DFD8CC] hover:border-[#9E3B2E] transition-colors cursor-pointer group"
                    >
                      <div className="h-28 bg-[#EFEAE0] overflow-hidden">
                        <ResponsivePicture
                          file={photo.file}
                          alt={photo.alt}
                          variant={photo.variant}
                          mode="responsive"
                          sizes="192px"
                          width={photo.variant?.width ?? 400}
                          height={photo.variant?.height ?? 300}
                          loading="lazy"
                          decoding="async"
                          pictureClassName="block w-full h-full"
                          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200 motion-reduce:transform-none"
                        />
                      </div>
                      <p className="p-2 text-xs text-[#1E1C1A] font-medium leading-snug line-clamp-2">
                        {photo.date} · {photo.caption}
                      </p>
                    </button>
                  ))}
                </div>
              </section>
            )}

            {/* Primary Action: Show on Map */}
            <div className="pt-1 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onShowOnMap(story.landmarkId);
                }}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[48px] rounded-xl bg-[#1F4E5F] text-white hover:bg-[#163B49] text-sm font-semibold transition-colors cursor-pointer shadow-xs"
              >
                <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Show on Map ({story.walk.shortLabel})</span>
              </button>
            </div>

            {/* Quiet Collapsible Archive Sources Footer */}
            <details className="pt-4 border-t border-[#E5DEC9] text-xs">
              <summary className="list-none flex items-center justify-between gap-2 text-[#57524C] hover:text-[#1E1C1A] font-medium cursor-pointer py-1">
                <span>Archive sources ({story.sourceIds.length})</span>
                <ChevronDown className="w-4 h-4 shrink-0" aria-hidden="true" />
              </summary>
              <div className="pt-2.5">
                <CitationList sourceIds={story.sourceIds} sources={SOURCES} compact />
              </div>
            </details>
          </div>
        </div>

        {/* Sticky Book-Style Previous / Next Story Footer */}
        <div className="shrink-0 px-4 sm:px-6 py-3 bg-white border-t border-[#E5DEC9] flex items-center justify-between gap-3">
          <button
            type="button"
            disabled={!prevStory}
            onClick={() => prevStory && onNavigate(prevStory)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 min-h-[44px] rounded-xl bg-[#F7F4EE] text-[#1E1C1A] border border-control-border hover:bg-[#EFEAE0] disabled:opacity-40 disabled:cursor-not-allowed text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Previous</span>
          </button>

          <span className="text-xs text-[#57524C] font-medium truncate text-center">
            {currentIndex + 1} / {stories.length}
          </span>

          <button
            type="button"
            disabled={!nextStory}
            onClick={() => nextStory && onNavigate(nextStory)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 min-h-[44px] rounded-xl bg-[#9E3B2E] text-white hover:bg-[#7F2E24] disabled:opacity-40 disabled:cursor-not-allowed text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
          >
            <span>Next story</span>
            <ChevronRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
        </div>
      </div>
    </dialog>
  );
}
