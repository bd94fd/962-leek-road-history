import { memo, startTransition, useEffect, useMemo, useRef, useState } from 'react';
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
  onSelectImage: (item: GalleryItem, contextItems: GalleryItem[]) => void;
}

const GalleryView = memo(function GalleryView({ onSelectImage }: GalleryViewProps) {
  const [galleryCategory, setGalleryCategory] = useState<'All' | GalleryCategory>('All');
  const supportsObserver = typeof IntersectionObserver !== 'undefined';
  const [visibleCount, setVisibleCount] = useState<number>(() =>
    supportsObserver ? GALLERY_BATCH_SIZE : GALLERY_ITEMS.length
  );
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const filteredGallery = useMemo(
    () =>
      galleryCategory === 'All'
        ? GALLERY_ITEMS
        : GALLERY_ITEMS.filter((item) => item.category === galleryCategory),
    [galleryCategory]
  );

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
      setGalleryCategory(cat);
      setVisibleCount(supportsObserver ? GALLERY_BATCH_SIZE : GALLERY_ITEMS.length);
    });
  };

  return (
    <section className="space-y-5">
      <div className="bg-white rounded-xl border border-[#DFD8CC] p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold">Verified Archive Gallery ({GALLERY_ITEMS.length} Images)</h2>
          <p className="text-sm text-[#57524C]">
            Click any photograph, map, floorplan or document to inspect full-screen and view provenance.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {GALLERY_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => handleCategoryChange(cat)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer transition-colors ${
                galleryCategory === cat
                  ? 'bg-[#2B3A4A] text-white'
                  : 'bg-[#EFEAE0] text-[#57524C] hover:bg-[#DFD8CC]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {visibleItems.map((item) => (
          <figure
            key={item.file}
            onClick={() => onSelectImage(item, filteredGallery)}
            className="gallery-card bg-white rounded-xl border border-[#DFD8CC] overflow-hidden cursor-pointer group hover:border-[#9E3B2E] transition-colors"
          >
            <div className="aspect-[4/3] bg-[#EFEAE0] overflow-hidden">
              <ResponsivePicture
                file={item.file}
                alt={item.caption}
                variant={item.variant}
                mode="responsive"
                sizes={GALLERY_CARD_SIZES}
                width={item.variant?.width ?? 400}
                height={item.variant?.height ?? 300}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
              />
            </div>
            <figcaption className="p-3.5 space-y-1.5">
              <span className="inline-block text-[10px] font-mono-ref uppercase tracking-wider px-2 py-0.5 rounded bg-[#EFEAE0] text-[#2B3A4A]">
                {item.category}
              </span>
              <p className="text-xs text-[#1E1C1A] leading-snug line-clamp-2">{item.caption}</p>
              <p className="text-[11px] font-mono-ref text-[#57524C] truncate">
                {item.source} · {item.date}
              </p>
            </figcaption>
          </figure>
        ))}
      </div>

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
