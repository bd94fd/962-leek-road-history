import { memo, startTransition, useEffect, useId, useMemo, useRef, useState } from 'react';
import { GALLERY_ITEMS } from '../data/galleryData';
import type { GalleryCategory, GalleryItem } from '../data/types';
import { matchesGalleryQuery, normalizeQuery } from '../utils/archiveSearch';
import { EmptyFilterState } from './EmptyFilterState';
import { PlateTriggerButton } from './PlateTriggerButton';
import { ResponsivePicture } from './ResponsivePicture';
import { SearchInput } from './SearchInput';

const GALLERY_CATEGORIES: ('All' | GalleryCategory)[] = [
  'All',
  'Architecture & 962',
  'Historic Photographs',
  'Maps & Aerials',
  'Archive Records',
  'Geology & Mining',
];

const GALLERY_CARD_SIZES =
  '(min-width: 1280px) 276px, (min-width: 1024px) 360px, (min-width: 640px) 48vw, calc(50vw - 20px)';

interface GalleryViewProps {
  category?: 'All' | GalleryCategory;
  onCategoryChange?: (cat: 'All' | GalleryCategory) => void;
  onSelectImage: (item: GalleryItem, contextItems: GalleryItem[]) => void;
  initialQuery?: string | null;
  focusRequestNonce?: number;
}

const GalleryView = memo(function GalleryView({
  category,
  onCategoryChange,
  onSelectImage,
  initialQuery,
  focusRequestNonce = 0,
}: GalleryViewProps) {
  const galleryId = useId();
  const [internalCategory, setInternalCategory] = useState<'All' | GalleryCategory>('All');
  const galleryCategory = category ?? internalCategory;

  const [keyword, setKeyword] = useState(initialQuery ?? '');
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const lastQueryFocusNonceRef = useRef(0);

  useEffect(() => {
    if (initialQuery != null) {
      setKeyword(initialQuery);
      if (focusRequestNonce > 0 && lastQueryFocusNonceRef.current !== focusRequestNonce) {
        lastQueryFocusNonceRef.current = focusRequestNonce;
        searchInputRef.current?.focus();
      }
    }
  }, [initialQuery, focusRequestNonce]);

  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    counts.set('All', GALLERY_ITEMS.length);
    for (const item of GALLERY_ITEMS) {
      counts.set(item.category, (counts.get(item.category) ?? 0) + 1);
    }
    return counts;
  }, []);

  const filteredGallery = useMemo(() => {
    const q = normalizeQuery(keyword);
    return GALLERY_ITEMS.filter((item) => {
      if (galleryCategory !== 'All' && item.category !== galleryCategory) return false;
      return matchesGalleryQuery(item, q);
    });
  }, [galleryCategory, keyword]);

  const handleCategoryChange = (cat: 'All' | GalleryCategory) => {
    startTransition(() => {
      if (onCategoryChange) {
        onCategoryChange(cat);
      } else {
        setInternalCategory(cat);
      }
    });
  };

  return (
    <section className="space-y-5">
      <div className="bg-white rounded-2xl border border-[#E6DFD3] p-4 sm:p-5 space-y-4 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="text-2xl font-bold text-[#1E1C1A]">
              Verified Archive Gallery ({GALLERY_ITEMS.length} Images)
            </h2>
            <p className="text-sm text-[#57524C] mt-0.5">
              Tap any photograph, historic map, or aerial view to zoom full-screen and swipe through
              the collection.
            </p>
          </div>
          <p className="text-xs font-medium text-[#57524C]" aria-live="polite" role="status">
            {filteredGallery.length} of {GALLERY_ITEMS.length} pictures
          </p>
        </div>

        <div className="print-hidden flex flex-col md:flex-row md:items-center justify-between gap-3 pt-2 border-t border-[#EFEAE0]">
          <SearchInput
            id="gallery-search"
            inputRef={searchInputRef}
            label="Search gallery captions, sources or dates"
            value={keyword}
            onChange={setKeyword}
            placeholder="Search pictures by place or year…"
            clearLabel="Clear gallery search"
            widthClass="md:max-w-xs"
            variant="editorial"
          />

          {/* biome-ignore lint/a11y/useSemanticElements: flex button toggle group uses ARIA group instead of fieldset */}
          <div
            className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap gap-1.5 pb-0.5"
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
                  className={`shrink-0 whitespace-nowrap px-3.5 py-2 min-h-[40px] rounded-full text-xs font-semibold border cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#1E1C1A] text-white border-[#1E1C1A]'
                      : 'bg-[#FAF8F4] text-[#1E1C1A] border-[#D6CEC2] hover:bg-[#EFEAE0]'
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
        <EmptyFilterState
          message="No pictures match the current category and search filter."
          resetLabel="Reset gallery filters"
          onReset={() => {
            setKeyword('');
            handleCategoryChange('All');
          }}
          variant="editorial"
        />
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 items-start">
          {filteredGallery.map((item, idx) => {
            const isDocument = item.variant?.profile === 'document-lossless';
            const captionId = `${galleryId}-caption-${idx}`;
            return (
              <figure
                key={item.file}
                className="gallery-card relative bg-white rounded-2xl border border-[#E6DFD3] overflow-hidden group hover:border-[#9E3B2E] hover:shadow-sm transition-all"
              >
                <PlateTriggerButton
                  onClick={() => onSelectImage(item, filteredGallery)}
                  ariaLabelledBy={captionId}
                  className="w-full text-left block cursor-pointer focus-visible:outline-offset-[-2px] after:absolute after:inset-0 after:content-['']"
                >
                  <span
                    className={
                      isDocument
                        ? 'bg-[#EFEAE0]/70 p-2 flex items-center justify-center'
                        : 'block bg-[#1E1C1A] overflow-hidden relative'
                    }
                  >
                    <ResponsivePicture
                      file={item.file}
                      alt={item.alt}
                      variant={item.variant}
                      mode="thumbnail"
                      sizes={GALLERY_CARD_SIZES}
                      width={item.variant?.width ?? 400}
                      height={item.variant?.height ?? 300}
                      loading="lazy"
                      decoding="async"
                      pictureClassName="block w-full"
                      className="w-full h-auto object-contain group-hover:scale-[1.02] transition-transform duration-200 motion-reduce:transform-none motion-reduce:transition-none"
                    />
                  </span>
                </PlateTriggerButton>
                <figcaption
                  id={captionId}
                  className="p-2.5 sm:p-3.5 space-y-1 border-t border-[#EFEAE0]"
                >
                  <p className="text-[11px] font-semibold text-[#9E3B2E]">{item.date}</p>
                  <p className="text-xs sm:text-sm font-medium text-[#1E1C1A] leading-snug">
                    {item.caption}
                  </p>
                </figcaption>
              </figure>
            );
          })}
        </div>
      )}
    </section>
  );
});

export default GalleryView;
