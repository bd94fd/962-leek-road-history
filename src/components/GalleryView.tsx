import { ChevronDown, MapPin, SlidersHorizontal, SplitSquareHorizontal, X } from 'lucide-react';
import {
  lazy,
  memo,
  Suspense,
  startTransition,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';
import { COMPARISON_PAIRS, findComparisonForFile } from '../data/comparisonPairs';
import { GALLERY_ITEMS } from '../data/galleryData';
import type { GalleryCategory, GalleryItem } from '../data/types';
import {
  GALLERY_ERA_OPTIONS,
  GALLERY_SORT_OPTIONS,
  type GalleryEraFacet,
  type GallerySortOrder,
  getLicenceShortBadge,
  getLicenceTier,
  LANDMARK_BY_GALLERY_FILE,
  LICENCE_TIER_OPTIONS,
  type LicenceTier,
  matchesGalleryEra,
  sortGalleryItems,
} from '../utils/galleryFilters';
import { shouldUseArchivalMatte } from '../utils/mediaFraming';
import { matchesGalleryQuery, normalizeQuery } from '../utils/searchPredicates';
import { PrintModeContext } from './CitationList';
import { EmptyFilterState } from './EmptyFilterState';
import { HorizontalScrollStrip } from './HorizontalScrollStrip';
import { PlateTriggerButton } from './PlateTriggerButton';
import { ResponsivePicture } from './ResponsivePicture';
import { SearchInput } from './SearchInput';

const ImageComparisonViewer = lazy(() => import('./ImageComparisonViewer'));

const GALLERY_CATEGORIES: ('All' | GalleryCategory)[] = [
  'All',
  'Architecture & 962',
  'Historic Photographs',
  'Maps & Aerials',
  'Archive Records',
  'Geology & Mining',
];

const GALLERY_PAGE_SIZE = 24;

const GALLERY_CARD_SIZES =
  '(min-width: 1280px) 276px, (min-width: 1024px) 360px, (min-width: 640px) 48vw, calc(50vw - 20px)';

interface GalleryViewProps {
  category?: 'All' | GalleryCategory;
  onCategoryChange?: (cat: 'All' | GalleryCategory) => void;
  onSelectImage: (item: GalleryItem, contextItems: GalleryItem[]) => void;
  onJumpToMap?: (landmarkId: string) => void;
  initialQuery?: string | null;
  onQueryChange?: (query: string) => void;
  focusRequestNonce?: number;
  comparePairId?: string | null;
  onComparePairChange?: (pairId: string | null) => void;
  sortOrder?: GallerySortOrder;
  onSortOrderChange?: (sort: GallerySortOrder) => void;
  licenceTier?: LicenceTier;
  onLicenceTierChange?: (lic: LicenceTier) => void;
  geoOnly?: boolean;
  onGeoOnlyChange?: (geo: boolean) => void;
  onResetFilters?: () => void;
}

const GalleryView = memo(function GalleryView({
  category,
  onCategoryChange,
  onSelectImage,
  onJumpToMap,
  initialQuery,
  onQueryChange,
  focusRequestNonce = 0,
  comparePairId: controlledComparePairId,
  onComparePairChange,
  sortOrder: controlledSortOrder,
  onSortOrderChange,
  licenceTier: controlledLicenceTier,
  onLicenceTierChange,
  geoOnly: controlledGeoOnly,
  onGeoOnlyChange,
  onResetFilters,
}: GalleryViewProps) {
  const isPrinting = useContext(PrintModeContext);
  const galleryId = useId();
  const [internalCategory, setInternalCategory] = useState<'All' | GalleryCategory>('All');
  const [internalComparePairId, setInternalComparePairId] = useState<string | null>(null);
  const [internalSortOrder, setInternalSortOrder] = useState<GallerySortOrder>('archive');
  const [internalLicenceTier, setInternalLicenceTier] = useState<LicenceTier>('All');
  const [internalGeoOnly, setInternalGeoOnly] = useState(false);
  const [eraFacet, setEraFacet] = useState<GalleryEraFacet>('All');
  const [visibleCount, setVisibleCount] = useState<number>(GALLERY_PAGE_SIZE);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const galleryCategory = category ?? internalCategory;
  const activeComparePairId =
    controlledComparePairId !== undefined ? controlledComparePairId : internalComparePairId;
  const sortOrder = controlledSortOrder ?? internalSortOrder;
  const licenceTier = controlledLicenceTier ?? internalLicenceTier;
  const geoOnly = controlledGeoOnly ?? internalGeoOnly;
  const isCompareMode = Boolean(activeComparePairId);

  const [keyword, setKeyword] = useState(initialQuery ?? '');
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const lastQueryFocusNonceRef = useRef(0);

  useEffect(() => {
    if (initialQuery !== undefined) {
      setKeyword(initialQuery ?? '');
      if (
        initialQuery != null &&
        focusRequestNonce > 0 &&
        lastQueryFocusNonceRef.current !== focusRequestNonce
      ) {
        lastQueryFocusNonceRef.current = focusRequestNonce;
        searchInputRef.current?.focus();
      }
    }
  }, [initialQuery, focusRequestNonce]);

  const handleKeywordChange = (next: string) => {
    setKeyword(next);
    onQueryChange?.(next);
  };

  const setComparePair = (nextPairId: string | null) => {
    if (onComparePairChange) {
      onComparePairChange(nextPairId);
    } else {
      setInternalComparePairId(nextPairId);
    }
  };

  const setSortOrder = (next: GallerySortOrder) => {
    if (onSortOrderChange) {
      onSortOrderChange(next);
    } else {
      setInternalSortOrder(next);
    }
  };

  const setLicenceTier = (next: LicenceTier) => {
    if (onLicenceTierChange) {
      onLicenceTierChange(next);
    } else {
      setInternalLicenceTier(next);
    }
  };

  const setGeoOnly = (next: boolean) => {
    if (onGeoOnlyChange) {
      onGeoOnlyChange(next);
    } else {
      setInternalGeoOnly(next);
    }
  };

  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    counts.set('All', GALLERY_ITEMS.length);
    for (const item of GALLERY_ITEMS) {
      counts.set(item.category, (counts.get(item.category) ?? 0) + 1);
    }
    return counts;
  }, []);

  const georeferencedCount = useMemo(
    () => GALLERY_ITEMS.filter((item) => LANDMARK_BY_GALLERY_FILE.has(item.file)).length,
    []
  );

  const activeSecondaryFilterCount =
    (eraFacet !== 'All' ? 1 : 0) +
    (licenceTier !== 'All' ? 1 : 0) +
    (geoOnly ? 1 : 0) +
    (sortOrder !== 'archive' ? 1 : 0);

  const filteredGallery = useMemo(() => {
    const q = normalizeQuery(keyword);
    const matched = GALLERY_ITEMS.filter((item) => {
      if (galleryCategory !== 'All' && item.category !== galleryCategory) return false;
      if (eraFacet !== 'All' && !matchesGalleryEra(item.date, eraFacet)) return false;
      if (licenceTier !== 'All' && getLicenceTier(item.license) !== licenceTier) return false;
      if (geoOnly && !LANDMARK_BY_GALLERY_FILE.has(item.file)) return false;
      return matchesGalleryQuery(item, q);
    });
    return sortGalleryItems(matched, sortOrder);
  }, [galleryCategory, eraFacet, licenceTier, geoOnly, keyword, sortOrder]);

  // Reset pagination to the first 24 cards whenever any filter or sort order changes
  // biome-ignore lint/correctness/useExhaustiveDependencies: intentional reset when gallery filter inputs change
  useEffect(() => {
    setVisibleCount(GALLERY_PAGE_SIZE);
  }, [galleryCategory, eraFacet, licenceTier, geoOnly, keyword, sortOrder]);

  const visibleGallery = useMemo(
    () => (isPrinting ? filteredGallery : filteredGallery.slice(0, visibleCount)),
    [filteredGallery, isPrinting, visibleCount]
  );

  const remainingCount = Math.max(0, filteredGallery.length - visibleGallery.length);
  const activeLicenceLabel =
    LICENCE_TIER_OPTIONS.find((opt) => opt.value === licenceTier)?.label ?? licenceTier;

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
    <section className={isCompareMode ? 'space-y-3 sm:space-y-5' : 'space-y-5'}>
      <div
        className={`bg-white rounded-2xl border border-[#E6DFD3] shadow-xs ${
          isCompareMode ? 'p-2.5 sm:p-5 space-y-2 sm:space-y-4' : 'p-4 sm:p-5 space-y-4'
        }`}
      >
        <div className="flex flex-wrap items-start justify-between gap-2 sm:gap-3">
          <div className={isCompareMode ? 'hidden sm:block' : ''}>
            <h2 className="text-2xl font-bold text-[#1E1C1A]">
              Verified Archive Gallery ({GALLERY_ITEMS.length} Images)
            </h2>
            <p className="text-copy-secondary text-[#57524C] mt-0.5">
              Tap any photograph, historic map, or aerial view to zoom full-screen and swipe through
              the collection.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Segmented Mode Switch: All Plates | Then & Now */}
            {/* biome-ignore lint/a11y/useSemanticElements: segmented mode switcher uses ARIA group */}
            <div
              className="print-hidden inline-flex items-center gap-1 rounded-xl bg-[#EFEAE0] p-1 border border-[#DFD8CC]"
              role="group"
              aria-label="Gallery view mode"
            >
              <button
                type="button"
                aria-pressed={!isCompareMode}
                onClick={() => setComparePair(null)}
                className={`px-3 py-1.5 min-h-[34px] rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  !isCompareMode ? 'bg-[#1E1C1A] text-white' : 'text-[#1E1C1A] hover:bg-white/70'
                }`}
              >
                All Plates ({GALLERY_ITEMS.length})
              </button>
              <button
                type="button"
                aria-pressed={isCompareMode}
                onClick={() => setComparePair(activeComparePairId ?? COMPARISON_PAIRS[0].id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[34px] rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  isCompareMode ? 'bg-[#9E3B2E] text-white' : 'text-[#1E1C1A] hover:bg-white/70'
                }`}
              >
                <SplitSquareHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Then &amp; Now ({COMPARISON_PAIRS.length})</span>
              </button>
            </div>
            {!isCompareMode && (
              <span className="text-xs font-medium text-[#57524C]" aria-live="polite" role="status">
                {filteredGallery.length} of {GALLERY_ITEMS.length} pictures
              </span>
            )}
          </div>
        </div>

        {!isCompareMode && (
          <div className="print-hidden space-y-3 pt-2 border-t border-[#EFEAE0]">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <SearchInput
                id="gallery-search"
                inputRef={searchInputRef}
                label="Search gallery captions, sources or dates"
                value={keyword}
                onChange={handleKeywordChange}
                placeholder="Search caption, source or year…"
                clearLabel="Clear gallery search"
                widthClass="md:max-w-sm"
                variant="editorial"
              />

              <HorizontalScrollStrip
                activeKey={galleryCategory}
                surfaceColor="#FFFFFF"
                nudgeLabel="gallery categories"
                className="flex-1"
              >
                {/* biome-ignore lint/a11y/useSemanticElements: flex button toggle group uses ARIA group instead of fieldset */}
                <div
                  className="flex flex-nowrap sm:flex-wrap gap-1.5 pb-0.5 w-max sm:w-auto"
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
              </HorizontalScrollStrip>
            </div>

            {/* Mobile Disclosure Toggle for Secondary Filters & Sort */}
            <div className="sm:hidden">
              <button
                type="button"
                aria-expanded={mobileFiltersOpen}
                aria-controls={`${galleryId}-secondary-filters`}
                onClick={() => setMobileFiltersOpen((prev) => !prev)}
                className="w-full inline-flex items-center justify-between gap-2 px-3 py-2 min-h-[40px] rounded-xl bg-[#FAF8F4] border border-[#D6CEC2] text-xs font-semibold text-[#1E1C1A] hover:bg-[#EFEAE0] cursor-pointer transition-colors"
              >
                <span className="inline-flex items-center gap-1.5">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-[#57524C]" aria-hidden="true" />
                  <span>Filters &amp; sort</span>
                  {activeSecondaryFilterCount > 0 && (
                    <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-[#9E3B2E] text-white text-[10px] font-mono-ref">
                      {activeSecondaryFilterCount}
                    </span>
                  )}
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-[#57524C] transition-transform ${
                    mobileFiltersOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
            </div>

            {/* Era Facets, Georeferenced & Sort Filter Row */}
            <div
              id={`${galleryId}-secondary-filters`}
              className={`${
                mobileFiltersOpen ? 'flex' : 'hidden sm:flex'
              } flex-wrap items-center justify-between gap-2.5 pt-1`}
            >
              <div className="flex flex-wrap items-center gap-1.5">
                {/* biome-ignore lint/a11y/useSemanticElements: era filter pills use ARIA group */}
                <div
                  className="flex flex-wrap items-center gap-1.5"
                  role="group"
                  aria-label="Filter gallery by era"
                >
                  {GALLERY_ERA_OPTIONS.map((opt) => {
                    const active = eraFacet === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setEraFacet(opt.value)}
                        className={`px-2.5 py-1 min-h-[36px] sm:min-h-[32px] rounded-full text-xs font-medium border cursor-pointer transition-colors ${
                          active
                            ? 'bg-[#2B3A4A] text-white border-[#2B3A4A]'
                            : 'bg-[#FAF8F4] text-[#57524C] border-[#D6CEC2] hover:bg-[#EFEAE0]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  aria-pressed={geoOnly}
                  onClick={() => setGeoOnly(!geoOnly)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 min-h-[36px] sm:min-h-[32px] rounded-full text-xs font-medium border cursor-pointer transition-colors ${
                    geoOnly
                      ? 'bg-[#1F4E5F] text-white border-[#1F4E5F]'
                      : 'bg-[#FAF8F4] text-[#1F4E5F] border-[#D6CEC2] hover:bg-[#EFEAE0]'
                  }`}
                >
                  <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Georeferenced only ({georeferencedCount})</span>
                </button>

                {licenceTier !== 'All' && (
                  <button
                    type="button"
                    onClick={() => setLicenceTier('All')}
                    aria-label={`Clear licence filter (${activeLicenceLabel})`}
                    className="inline-flex items-center gap-1 px-2.5 py-1 min-h-[36px] sm:min-h-[32px] rounded-full text-xs font-medium bg-[#2B3A4A] text-white border border-[#2B3A4A] hover:bg-[#1E1C1A] cursor-pointer transition-colors"
                  >
                    <span>Licence: {activeLicenceLabel}</span>
                    <X className="w-3 h-3" aria-hidden="true" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                <label
                  htmlFor="gallery-sort-select"
                  className="text-xs font-mono-ref text-[#57524C]"
                >
                  Sort by:
                </label>
                <select
                  id="gallery-sort-select"
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value as GallerySortOrder)}
                  className="min-h-[34px] px-2.5 py-1 rounded-lg bg-[#FAF8F4] border border-[#D6CEC2] text-xs font-medium text-[#1E1C1A]"
                >
                  {GALLERY_SORT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}
      </div>

      {isCompareMode && activeComparePairId ? (
        <Suspense
          fallback={
            <div className="rounded-2xl border border-[#E6DFD3] bg-white p-8 text-center text-sm text-[#57524C]">
              Loading Then &amp; Now comparison viewer…
            </div>
          }
        >
          <ImageComparisonViewer
            selectedPairId={activeComparePairId}
            onSelectPair={(pairId) => setComparePair(pairId)}
            onSelectImage={onSelectImage}
            onJumpToMap={onJumpToMap}
          />
        </Suspense>
      ) : filteredGallery.length === 0 ? (
        <EmptyFilterState
          message="No pictures match the current category, era, licence, and search filters."
          resetLabel="Reset gallery filters"
          onReset={() => {
            setEraFacet('All');
            setKeyword('');
            if (onResetFilters) {
              onResetFilters();
            } else {
              handleKeywordChange('');
              handleCategoryChange('All');
              setLicenceTier('All');
              setGeoOnly(false);
              setSortOrder('archive');
            }
          }}
          variant="editorial"
        />
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 items-stretch">
            {visibleGallery.map((item, idx) => {
              const useMatte = shouldUseArchivalMatte(item.variant, 4 / 3);
              const captionId = `${galleryId}-caption-${idx}`;
              const comparisonPair = findComparisonForFile(item.file);
              const landmarkId = LANDMARK_BY_GALLERY_FILE.get(item.file);
              const licenceBadge = getLicenceShortBadge(item.license);
              return (
                <figure
                  key={item.file}
                  className="gallery-card relative flex flex-col h-full bg-white rounded-2xl border border-[#E6DFD3] overflow-hidden group hover:border-[#9E3B2E] hover:shadow-sm transition-all"
                >
                  <PlateTriggerButton
                    onClick={() => onSelectImage(item, filteredGallery)}
                    ariaLabelledBy={captionId}
                    className="w-full text-left block cursor-pointer focus-visible:outline-offset-[-2px] after:absolute after:inset-0 after:content-['']"
                  >
                    <span
                      className={
                        useMatte
                          ? 'aspect-[4/3] w-full flex items-center justify-center bg-[#EFEAE0]/70 p-2 overflow-hidden'
                          : 'aspect-[4/3] w-full block bg-[#EFEAE0] overflow-hidden'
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
                        loading={isPrinting ? 'eager' : 'lazy'}
                        decoding="async"
                        pictureClassName={
                          useMatte
                            ? 'flex h-full w-full items-center justify-center'
                            : 'block h-full w-full'
                        }
                        className={
                          useMatte
                            ? 'max-h-full max-w-full w-auto h-auto object-contain group-hover:scale-[1.01] transition-transform duration-200 motion-reduce:transform-none motion-reduce:transition-none'
                            : 'h-full w-full object-cover group-hover:scale-[1.02] transition-transform duration-200 motion-reduce:transform-none motion-reduce:transition-none'
                        }
                      />
                    </span>
                  </PlateTriggerButton>
                  <figcaption
                    id={captionId}
                    className="flex-1 flex flex-col p-2.5 sm:p-3.5 gap-1.5 border-t border-[#EFEAE0]"
                  >
                    <p className="text-copy-value font-medium text-[#1E1C1A]">{item.caption}</p>
                    <p className="mt-auto pt-1 text-xs leading-snug font-mono-ref text-[#57524C]">
                      <span className="font-semibold text-[#9E3B2E]">{item.date}</span>
                      {item.source ? ` · ${item.source}` : ''}
                    </p>
                    <div className="relative z-10 flex flex-wrap items-center justify-between gap-1.5 pt-1">
                      <span className="text-[10px] font-mono-ref px-1.5 py-0.5 rounded bg-[#F7F4EE] text-[#57524C] border border-[#DFD8CC] shrink-0">
                        {licenceBadge}
                      </span>
                      <div className="print-hidden flex flex-wrap items-center gap-1">
                        {comparisonPair && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setComparePair(comparisonPair.id);
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 min-h-[44px] sm:min-h-[32px] rounded bg-[#9E3B2E]/10 text-[#9E3B2E] border border-[#9E3B2E]/30 hover:bg-[#9E3B2E] hover:text-white text-[11px] font-semibold whitespace-nowrap cursor-pointer transition-colors"
                          >
                            <SplitSquareHorizontal
                              className="w-3 h-3 shrink-0"
                              aria-hidden="true"
                            />
                            <span>Compare</span>
                          </button>
                        )}
                        {landmarkId && onJumpToMap && (
                          <button
                            type="button"
                            aria-label="View on map"
                            onClick={(e) => {
                              e.stopPropagation();
                              onJumpToMap(landmarkId);
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 min-h-[44px] sm:min-h-[32px] rounded bg-[#1F4E5F]/10 text-[#1F4E5F] border border-[#1F4E5F]/30 hover:bg-[#1F4E5F] hover:text-white text-[11px] font-semibold whitespace-nowrap cursor-pointer transition-colors"
                          >
                            <MapPin className="w-3 h-3 shrink-0" aria-hidden="true" />
                            <span className="sm:hidden">Map</span>
                            <span className="hidden sm:inline">View on map</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </figcaption>
                </figure>
              );
            })}
          </div>

          {!isPrinting && remainingCount > 0 && (
            <div className="print-hidden flex flex-col sm:flex-row items-center justify-between gap-3 rounded-2xl bg-white border border-[#E6DFD3] px-4 py-3.5 shadow-xs">
              <p className="text-xs font-mono-ref text-[#57524C]">
                Showing {visibleGallery.length} of {filteredGallery.length} pictures
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + GALLERY_PAGE_SIZE)}
                  className="inline-flex items-center justify-center px-4 py-2 min-h-[44px] sm:min-h-[38px] rounded-xl bg-[#1E1C1A] text-white hover:bg-[#9E3B2E] text-xs font-semibold cursor-pointer transition-colors"
                >
                  Show {Math.min(GALLERY_PAGE_SIZE, remainingCount)} more
                </button>
                <button
                  type="button"
                  onClick={() => setVisibleCount(filteredGallery.length)}
                  className="inline-flex items-center justify-center px-4 py-2 min-h-[44px] sm:min-h-[38px] rounded-xl bg-[#FAF8F4] text-[#1E1C1A] border border-[#D6CEC2] hover:bg-[#EFEAE0] text-xs font-semibold cursor-pointer transition-colors"
                >
                  Show all remaining ({remainingCount})
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
});

export default GalleryView;
