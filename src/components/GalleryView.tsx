import { memo, startTransition, useEffect, useMemo, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import { GALLERY_ITEMS } from '../data/galleryData';
import type { GalleryCategory, GalleryItem } from '../data/types';
import { ResponsivePicture } from './ResponsivePicture';

export const GALLERY_BATCH_SIZE = 9;

const GALLERY_CATEGORIES: ('All' | GalleryCategory)[] = [
  'All',
  'Architecture & 962',
  'Historic Photographs',
  'Maps & Aerials',
  'Archive Records',
  'Geology & Mining',
];

const GALLERY_CARD_SIZES = '(min-width: 1024px) 360px, (min-width: 640px) 48vw, 96vw';

interface GalleryViewProps {
  category?: 'All' | GalleryCategory;
  onCategoryChange?: (cat: 'All' | GalleryCategory) => void;
  onSelectImage: (item: GalleryItem, contextItems: GalleryItem[]) => void;
}

const GalleryView = memo(function GalleryView({
  category,
  onCategoryChange,
  onSelectImage,
}: GalleryViewProps) {
  const [internalCategory, setInternalCategory] = useState<'All' | GalleryCategory>('All');
  const galleryCategory = category ?? internalCategory;

  const [keyword, setKeyword] = useState('');
  const supportsObserver = typeof IntersectionObserver !== 'undefined';
  const [visibleCount, setVisibleCount] = useState<number>(() =>
    supportsObserver ? GALLERY_BATCH_SIZE : GALLERY_ITEMS.length
  );
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    counts.set('All', GALLERY_ITEMS.length);
    for (const item of GALLERY_ITEMS) {
      counts.set(item.category, (counts.get(item.category) ?? 0) + 1);
    }
    return counts;
  }, []);

  const filteredGallery = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return GALLERY_ITEMS.filter((item) => {
      if (galleryCategory !== 'All' && item.category !== galleryCategory) return false;
      if (!q) return true;
      return `${item.caption} ${item.alt} ${item.category} ${item.source} ${item.date} ${item.creator ?? ''} ${item.archiveRef ?? ''} ${item.file}`
        .toLowerCase()
        .includes(q);
    });
  }, [galleryCategory, keyword]);

  // Reset batch count when external category changes
  useEffect(() => {
    setVisibleCount(supportsObserver ? GALLERY_BATCH_SIZE : GALLERY_ITEMS.length);
  }, [galleryCategory, keyword, supportsObserver]);

  const effectiveVisibleCount = supportsObserver
    ? Math.min(visibleCount, filteredGallery.length)
    : filteredGallery.length;

  const visibleItems = useMemo(
    () => filteredGallery.slice(0, effectiveVisibleCount),
    [filteredGallery, effectiveVisibleCount]
  );

  const hasMore = effectiveVisibleCount < filteredGallery.length;

  useEffect(() => {
    if (!supportsObserver || !hasMore) return;
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisibleCount((prev) => Math.min(prev + GALLERY_BATCH_SIZE, filteredGallery.length));
        }
      },
      { rootMargin: '200px' }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [supportsObserver, hasMore, effectiveVisibleCount, filteredGallery.length]);

  const handleCategoryChange = (cat: 'All' | GalleryCategory) => {
    startTransition(() => {
      if (onCategoryChange) {
        onCategoryChange(cat);
      } else {
        setInternalCategory(cat);
      }
      setVisibleCount(supportsObserver ? GALLERY_BATCH_SIZE : GALLERY_ITEMS.length);
    });
  };

  return (
    <section className="space-y-5">
      <div className="bg-white rounded-xl border border-[#DFD8CC] p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold">Verified Archive Gallery ({GALLERY_ITEMS.length} Images)</h2>
            <p className="prose-measure text-[#57524C]">
              Select any photograph, map, floorplan or document to inspect full-screen and view provenance.
            </p>
          </div>
          <p className="text-xs font-mono-ref text-[#57524C]" aria-live="polite" role="status">
            Showing {filteredGallery.length} of {GALLERY_ITEMS.length} archival plates
          </p>
        </div>

        <div className="print-hidden flex flex-col md:flex-row md:items-center justify-between gap-3 pt-2 border-t border-[#DFD8CC]">
          <div className="relative w-full md:max-w-xs">
            <label htmlFor="gallery-search" className="sr-only">
              Search gallery captions, sources or dates
            </label>
            <Search
              className="w-4 h-4 text-[#57524C] pointer-events-none absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              id="gallery-search"
              type="search"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Search gallery by caption, source or year…"
              className="w-full min-h-[40px] pl-9 pr-8 py-1.5 rounded-lg bg-[#F7F4EE] border border-[#8C8377] text-sm text-[#1E1C1A] placeholder:text-[#57524C]"
            />
            {keyword && (
              <button
                type="button"
                onClick={() => setKeyword('')}
                aria-label="Clear gallery search"
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-[#57524C] hover:text-[#1E1C1A] cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <div
            className="flex flex-wrap gap-1.5"
            role="group"
            aria-label="Filter gallery by category"
          >
            {GALLERY_CATEGORIES.map((cat) => {
              const count = categoryCounts.get(cat) ?? 0;
              const active = galleryCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleCategoryChange(cat)}
                  className={`px-3 py-1.5 min-h-[36px] rounded-full text-xs font-medium border cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#2B3A4A] text-white border-[#2B3A4A]'
                      : 'bg-[#EFEAE0] text-[#1E1C1A] border-[#8C8377] hover:bg-[#DFD8CC]'
                  }`}
                >
                  {cat} ({count})
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {filteredGallery.length === 0 ? (
        <div className="bg-white rounded-xl border border-[#8C8377] p-6 text-center space-y-3">
          <p className="text-base text-[#57524C]">
            No archival images match the current category and search filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setKeyword('');
              handleCategoryChange('All');
            }}
            className="px-4 py-2 min-h-[40px] rounded-lg bg-[#9E3B2E] text-white text-sm font-medium cursor-pointer hover:bg-[#822E23]"
          >
            Reset gallery filters
          </button>
        </div>
      ) : (
        <div className="columns-1 sm:columns-2 lg:columns-3 gap-4">
          {visibleItems.map((item) => {
            const isDocument = item.variant?.profile === 'document-lossless';
            return (
              <figure
                key={item.file}
                className="gallery-card break-inside-avoid mb-4 bg-white rounded-xl border border-[#8C8377] overflow-hidden group hover:border-[#9E3B2E] transition-colors"
              >
                <button
                  type="button"
                  onClick={() => onSelectImage(item, filteredGallery)}
                  aria-label={`Inspect archival plate: ${item.caption}`}
                  className="w-full text-left block cursor-pointer focus-visible:outline-offset-[-2px]"
                >
                  <div
                    className={
                      isDocument
                        ? 'bg-[#EFEAE0]/70 p-2 flex items-center justify-center'
                        : 'bg-[#EFEAE0] overflow-hidden'
                    }
                  >
                    <ResponsivePicture
                      file={item.file}
                      alt={item.alt}
                      variant={item.variant}
                      mode="responsive"
                      sizes={GALLERY_CARD_SIZES}
                      width={item.variant?.width ?? 400}
                      height={item.variant?.height ?? 300}
                      loading="lazy"
                      decoding="async"
                      pictureClassName="block w-full"
                      className="w-full h-auto object-contain group-hover:scale-[1.01] transition-transform duration-200"
                    />
                  </div>
                  <figcaption className="p-3.5 space-y-1.5 border-t border-[#DFD8CC]/80">
                    <span className="inline-block text-xs font-mono-ref uppercase tracking-wider px-2 py-0.5 rounded bg-[#EFEAE0] text-[#2B3A4A]">
                      {item.category}
                    </span>
                    <p className="text-sm text-[#1E1C1A] leading-snug">{item.caption}</p>
                    <p className="text-xs font-mono-ref text-[#57524C]">
                      {item.source} · {item.date}
                    </p>
                  </figcaption>
                </button>
              </figure>
            );
          })}
        </div>
      )}

      {hasMore && (
        <div
          ref={sentinelRef}
          data-testid="gallery-load-sentinel"
          className="h-4 w-full"
          aria-hidden="true"
        />
      )}
    </section>
  );
});

export default GalleryView;
