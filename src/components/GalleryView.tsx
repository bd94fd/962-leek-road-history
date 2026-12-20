import {
  Bookmark,
  ChevronDown,
  Map as MapIcon,
  MapPin,
  SlidersHorizontal,
  SquareAxisVertical,
  X,
} from 'lucide-react';
import {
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
import { ARCHIVE_MEDIA_LABELS } from '../constants/navigationLabels';
import { COMPARISON_PAIRS, findComparisonForFile } from '../data/comparisonPairs';
import { GALLERY_ITEMS } from '../data/galleryData';
import { LANDMARK_INDEX_BY_ID } from '../data/landmarkIndex';
import type { GalleryCategory, GalleryItem } from '../data/types';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { useTabSearchQuerySync } from '../hooks/useTabSearchQuerySync';
import {
  buildGalleryBibtex,
  buildGalleryCsv,
  buildGalleryJson,
  buildGalleryRis,
  type ExportFormat,
} from '../utils/dataExport';
import {
  GALLERY_ERA_OPTIONS,
  GALLERY_SORT_OPTIONS,
  type GalleryEraFacet,
  type GallerySortOrder,
  getGalleryDecadeOptions,
  getGalleryItemDecade,
  getGallerySourceOptions,
  getLicenceTier,
  isDecadeCompatibleWithEra,
  LANDMARK_TITLES_BY_GALLERY_FILE,
  LANDMARKS_BY_GALLERY_FILE,
  LICENCE_TIER_OPTIONS,
  type LicenceTier,
  matchesGalleryEra,
  normalizeGallerySourceFamily,
  sortGalleryItems,
} from '../utils/galleryFilters';
import type { HashGalleryViewMode, HashImageCompareMode } from '../utils/hashState';
import { shouldUseArchivalMatte } from '../utils/mediaFraming';
import { DISCLOSURE_REVEAL_CLASS, MOBILE_SHEET_SCRIM_CLASS } from '../utils/overlayPrimitives';
import { createRetryableLazy } from '../utils/retryableLazy';
import {
  toggleSavedPlate,
  useIsSavedItem,
  useSavedKindCount,
  useSavedKindSet,
} from '../utils/savedCollection';
import {
  getGallerySearchText,
  matchesGalleryQuery,
  matchesPreNormalizedTokens,
  normalizeQuery,
  normalizeSearchText,
  tokenizeQuery,
} from '../utils/searchPredicates';
import { PrintModeContext } from './CitationList';
import { EmptyFilterState } from './EmptyFilterState';
import { ExportMenu } from './ExportMenu';
import { FilterChipButton } from './FilterChipButton';
import { HorizontalScrollStrip } from './HorizontalScrollStrip';
import { PlateTriggerButton } from './PlateTriggerButton';
import { ResponsivePicture } from './ResponsivePicture';
import { SearchInput } from './SearchInput';
import { TabErrorBoundary } from './TabErrorBoundary';

const imageComparisonViewerLazy = createRetryableLazy(() => import('./ImageComparisonViewer'));
const galleryMapViewLazy = createRetryableLazy(() => import('./GalleryMapView'));

let galleryHaystackCache: Map<string, string> | null = null;
function getGalleryHaystackMap(): Map<string, string> {
  if (!galleryHaystackCache) {
    galleryHaystackCache = new Map(
      GALLERY_ITEMS.map((item) => [
        item.file,
        normalizeSearchText(
          getGallerySearchText(item, LANDMARK_TITLES_BY_GALLERY_FILE.get(item.file))
        ),
      ])
    );
  }
  return galleryHaystackCache;
}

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
  '(min-width: 1280px) 276px, (min-width: 1024px) 360px, (min-width: 640px) 48vw, calc(100vw - 28px)';

interface FormattedGalleryCardCaption {
  eyebrow: string | null;
  title: string;
}

const MIN_GALLERY_SUBJECT_LENGTH = 16;

function capitalizeLeadingChar(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return '';
  return `${trimmed[0].toUpperCase()}${trimmed.slice(1)}`;
}

function cleanGallerySubject(rawSubject: string): string {
  const strippedPunctuation = rawSubject.replace(/^[-–—:·,\s]+/, '').trim();
  const withoutBoilerplate = strippedPunctuation.replace(
    /^(?:archival\s+)?photographs?\s+of\s+(?:the\s+)?/i,
    ''
  );
  const candidate =
    withoutBoilerplate.length >= MIN_GALLERY_SUBJECT_LENGTH
      ? withoutBoilerplate
      : strippedPunctuation;
  return capitalizeLeadingChar(candidate);
}

/**
 * Extract recurring archival series prefixes (Bert Bentley, Britain from Above,
 * OS/HBS surveys, or dated series prefixes duplicating item.date) into a compact
 * 12px eyebrow so card captions lead with distinguishing location/view details.
 * Pure presentation helper — raw item.caption remains untouched for lightbox, search, and exports.
 */
function formatGalleryCardCaption(caption: string, date?: string): FormattedGalleryCardCaption {
  const trimmed = caption.trim();
  if (!trimmed) return { eyebrow: null, title: caption };
  const normalizedDate = date?.trim() ?? '';
  const hasItemDate = normalizedDate.length > 0;

  // 1. "<Month Year / Year> Bert Bentley ..."
  const bentleyMatch = trimmed.match(
    /^((?:(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+)?(?:c\.\s*)?\d{4}s?(?:[–-]\d{2,4})?)\s+Bert Bentley\b([\s\S]*)$/i
  );
  if (bentleyMatch) {
    const subject = cleanGallerySubject(bentleyMatch[2]);
    if (subject.length >= MIN_GALLERY_SUBJECT_LENGTH) {
      return {
        eyebrow: hasItemDate ? 'Bert Bentley' : `${bentleyMatch[1].trim()} · Bert Bentley`,
        title: subject,
      };
    }
  }

  // 2. "Britain from Above [<Date>] ..."
  const bfaMatch = trimmed.match(
    /^Britain from Above(?:\s+((?:\d{1,2}\s+)?(?:(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+)?(?:c\.\s*)?\d{4}s?(?:[–-]\d{2,4})?))?\b([\s\S]*)$/i
  );
  if (bfaMatch) {
    const subject = cleanGallerySubject(bfaMatch[2]);
    if (subject.length >= MIN_GALLERY_SUBJECT_LENGTH) {
      const datePart = bfaMatch[1]?.trim();
      return {
        eyebrow:
          !hasItemDate && datePart ? `Britain from Above · ${datePart}` : 'Britain from Above',
        title: subject,
      };
    }
  }

  // 3. Dated archival survey prefixes (Ordnance Survey, Historic Buildings Survey)
  const surveyMatch = trimmed.match(
    /^((?:c\.\s*)?\d{4}s?(?:[–-]\d{2,4})?)\s+(Ordnance Survey Six-Inch|Ordnance Survey 25-Inch|Ordnance Survey|Historic Buildings Survey)\b([\s\S]*)$/i
  );
  if (surveyMatch) {
    const subject = cleanGallerySubject(surveyMatch[3]);
    if (subject.length >= MIN_GALLERY_SUBJECT_LENGTH) {
      return {
        eyebrow: hasItemDate
          ? surveyMatch[2].trim()
          : `${surveyMatch[1].trim()} · ${surveyMatch[2].trim()}`,
        title: subject,
      };
    }
  }

  // 4. Dated series prefix duplicating item.date (e.g. "May 1930 archival photograph of ...")
  if (normalizedDate && trimmed.toLowerCase().startsWith(`${normalizedDate.toLowerCase()} `)) {
    const afterDate = trimmed.slice(normalizedDate.length).trim();
    const seriesMatch = afterDate.match(
      /^(archival photograph|aerial photo|photograph)\s+of\s+([\s\S]+)$/i
    );
    if (seriesMatch) {
      const subject = capitalizeLeadingChar(seriesMatch[2]);
      if (subject.length >= MIN_GALLERY_SUBJECT_LENGTH) {
        return {
          eyebrow: capitalizeLeadingChar(seriesMatch[1]),
          title: subject,
        };
      }
    }
  }

  return { eyebrow: null, title: caption };
}

interface GalleryViewProps {
  category?: 'All' | GalleryCategory;
  onCategoryChange?: (cat: 'All' | GalleryCategory) => void;
  onSelectImage: (item: GalleryItem, contextItems: GalleryItem[]) => void;
  onJumpToMap?: (
    landmarkId: string,
    mapOverrides?: Partial<import('../utils/hashState').MapUrlParams>
  ) => void;
  onJumpToTimelineEvent?: (eventId: string) => void;
  onOpenStory?: (storyId: string, storyIds: readonly string[]) => void;
  initialQuery?: string | null;
  onQueryChange?: (query: string) => void;
  focusRequestNonce?: number;
  comparePairId?: string | null;
  onComparePairChange?: (
    pairId: string | null,
    indices?: {
      beforeIndex?: number;
      afterIndex?: number;
      beforeFile?: string;
      afterFile?: string;
    }
  ) => void;
  compareMode?: HashImageCompareMode;
  onCompareModeChange?: (mode: HashImageCompareMode) => void;
  compareBeforeIndex?: number;
  onCompareBeforeIndexChange?: (index: number) => void;
  compareAfterIndex?: number;
  onCompareAfterIndexChange?: (index: number) => void;
  customCompareBeforeFile?: string | null;
  customCompareAfterFile?: string | null;
  onCustomCompareBeforeFileChange?: (file: string) => void;
  onCustomCompareAfterFileChange?: (file: string) => void;
  comparePosition?: number;
  onComparePositionChange?: (pos: number) => void;
  onStartCustomCompare?: (beforeFile: string) => void;
  viewMode?: HashGalleryViewMode;
  onViewModeChange?: (mode: HashGalleryViewMode) => void;
  onSwitchViewMode?: (mode: HashGalleryViewMode) => void;
  sortOrder?: GallerySortOrder;
  onSortOrderChange?: (sort: GallerySortOrder) => void;
  licenceTier?: LicenceTier;
  onLicenceTierChange?: (lic: LicenceTier) => void;
  geoOnly?: boolean;
  onGeoOnlyChange?: (geo: boolean) => void;
  savedOnly?: boolean;
  onSavedOnlyChange?: (saved: boolean) => void;
  eraFacet?: GalleryEraFacet;
  onEraFacetChange?: (era: GalleryEraFacet) => void;
  decade?: string | null;
  onDecadeChange?: (decade: string | null) => void;
  source?: string | null;
  onSourceChange?: (source: string | null) => void;
  onResetFilters?: () => void;
}

function SavedPlatesCountLabel() {
  const count = useSavedKindCount('plate');
  return <span>Saved only ({count})</span>;
}

function PlateSaveButton({ file, caption }: { file: string; caption: string }) {
  const saved = useIsSavedItem('plate', file);
  return (
    <button
      type="button"
      aria-pressed={saved}
      onClick={(e) => {
        e.stopPropagation();
        toggleSavedPlate(file);
      }}
      className={`inline-flex items-center gap-1 px-2 sm:px-1.5 py-1 min-h-[44px] sm:min-h-[30px] rounded-md border text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
        saved
          ? 'bg-potteries-brick text-white border-potteries-brick'
          : 'bg-paper-bg text-ink-primary border-control-border hover:bg-surface-muted'
      }`}
    >
      <Bookmark className="w-3 h-3 shrink-0" aria-hidden="true" />
      <span>{saved ? 'Saved' : 'Save'}</span>
      <span className="sr-only"> {caption}</span>
    </button>
  );
}

const GalleryView = memo(function GalleryView({
  category,
  onCategoryChange,
  onSelectImage,
  onJumpToMap,
  onJumpToTimelineEvent,
  onOpenStory,
  initialQuery,
  onQueryChange,
  focusRequestNonce = 0,
  comparePairId: controlledComparePairId,
  onComparePairChange,
  compareMode,
  onCompareModeChange,
  compareBeforeIndex,
  onCompareBeforeIndexChange,
  compareAfterIndex,
  onCompareAfterIndexChange,
  customCompareBeforeFile,
  customCompareAfterFile,
  onCustomCompareBeforeFileChange,
  onCustomCompareAfterFileChange,
  comparePosition,
  onComparePositionChange,
  onStartCustomCompare,
  viewMode: controlledViewMode,
  onViewModeChange,
  onSwitchViewMode,
  sortOrder: controlledSortOrder,
  onSortOrderChange,
  licenceTier: controlledLicenceTier,
  onLicenceTierChange,
  geoOnly: controlledGeoOnly,
  onGeoOnlyChange,
  savedOnly: controlledSavedOnly,
  onSavedOnlyChange,
  eraFacet: controlledEraFacet,
  onEraFacetChange,
  decade: controlledDecade,
  onDecadeChange,
  source: controlledSource,
  onSourceChange,
  onResetFilters,
}: GalleryViewProps) {
  const isPrinting = useContext(PrintModeContext);
  const galleryId = useId();
  const [internalCategory, setInternalCategory] = useState<'All' | GalleryCategory>('All');
  const [internalComparePairId, setInternalComparePairId] = useState<string | null>(null);
  const [internalCompareBeforeIndex, setInternalCompareBeforeIndex] = useState<number>(0);
  const [internalCompareAfterIndex, setInternalCompareAfterIndex] = useState<number>(0);
  const [internalCustomBeforeFile, setInternalCustomBeforeFile] = useState<string | null>(null);
  const [internalCustomAfterFile, setInternalCustomAfterFile] = useState<string | null>(null);
  const [internalComparePos, setInternalComparePos] = useState<number>(50);
  const [internalViewMode, setInternalViewMode] = useState<HashGalleryViewMode>('grid');
  const [compareRetryTick, setCompareRetryTick] = useState(0);
  const [mapRetryTick, setMapRetryTick] = useState(0);
  const [internalSortOrder, setInternalSortOrder] = useState<GallerySortOrder>('archive');
  const [internalLicenceTier, setInternalLicenceTier] = useState<LicenceTier>('All');
  const [internalGeoOnly, setInternalGeoOnly] = useState(false);
  const [internalSavedOnly, setInternalSavedOnly] = useState(false);
  const [internalDecade, setInternalDecade] = useState<string | null>(null);
  const [internalSource, setInternalSource] = useState<string | null>(null);
  const [internalEraFacet, setInternalEraFacet] = useState<GalleryEraFacet>('All');
  const [visibleCount, setVisibleCount] = useState<number>(GALLERY_PAGE_SIZE);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const filtersPopoverRef = useRef<HTMLElement | null>(null);
  const filtersBackdropRef = useRef<HTMLDivElement | null>(null);
  const filtersToggleRef = useRef<HTMLButtonElement | null>(null);
  const [isMobileViewport, setIsMobileViewport] = useState(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
    return window.matchMedia('(max-width: 639px)').matches;
  });
  const [openMapPickerFile, setOpenMapPickerFile] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mql = window.matchMedia('(max-width: 639px)');
    const handleChange = (event: MediaQueryListEvent) => {
      setIsMobileViewport(event.matches);
    };
    setIsMobileViewport(mql.matches);
    mql.addEventListener?.('change', handleChange);
    return () => {
      mql.removeEventListener?.('change', handleChange);
    };
  }, []);

  const galleryCategory = category ?? internalCategory;
  const activeComparePairId =
    controlledComparePairId !== undefined ? controlledComparePairId : internalComparePairId;
  const sortOrder = controlledSortOrder ?? internalSortOrder;
  const licenceTier = controlledLicenceTier ?? internalLicenceTier;
  const geoOnly = controlledGeoOnly ?? internalGeoOnly;
  const savedOnly = controlledSavedOnly ?? internalSavedOnly;
  const plateSet = useSavedKindSet('plate', savedOnly);
  const eraFacet = controlledEraFacet ?? internalEraFacet;
  const selectedDecade = controlledDecade !== undefined ? controlledDecade : internalDecade;
  const rawSelectedSource = controlledSource !== undefined ? controlledSource : internalSource;
  const selectedSource = rawSelectedSource ? normalizeGallerySourceFamily(rawSelectedSource) : null;
  const viewMode = controlledViewMode ?? internalViewMode;
  const isCompareMode = Boolean(activeComparePairId);
  const isMapView = !isCompareMode && !isPrinting && viewMode === 'map';

  const setSavedOnly = (next: boolean) => {
    if (onSavedOnlyChange) {
      onSavedOnlyChange(next);
    } else {
      setInternalSavedOnly(next);
    }
  };

  const setViewMode = (next: HashGalleryViewMode) => {
    if (onViewModeChange) {
      onViewModeChange(next);
    } else {
      setInternalViewMode(next);
    }
  };

  const switchViewMode = (next: HashGalleryViewMode) => {
    if (onSwitchViewMode) {
      onSwitchViewMode(next);
    } else {
      setComparePair(null);
      setViewMode(next);
    }
  };

  const { keyword, setKeyword, searchInputRef, handleKeywordChange } = useTabSearchQuerySync({
    initialQuery,
    focusRequestNonce,
    onQueryChange,
    onFocusRequest: () => {
      setSavedOnly(false);
    },
  });

  const setComparePair = (
    nextPairId: string | null,
    indices?: {
      beforeIndex?: number;
      afterIndex?: number;
      beforeFile?: string;
      afterFile?: string;
    }
  ) => {
    const nextBefore = Math.max(0, Math.floor(indices?.beforeIndex ?? 0));
    const nextAfter = Math.max(0, Math.floor(indices?.afterIndex ?? 0));
    if (onComparePairChange) {
      onComparePairChange(nextPairId, indices);
    } else {
      setInternalComparePairId(nextPairId);
      if (nextPairId === 'custom') {
        if (indices?.beforeFile) setInternalCustomBeforeFile(indices.beforeFile);
        if (indices?.afterFile) setInternalCustomAfterFile(indices.afterFile);
      } else {
        setInternalCompareBeforeIndex(nextPairId ? nextBefore : 0);
        setInternalCompareAfterIndex(nextPairId ? nextAfter : 0);
      }
      setInternalComparePos(50);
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

  const setEraFacet = (next: GalleryEraFacet) => {
    if (onEraFacetChange) {
      onEraFacetChange(next);
    } else {
      setInternalEraFacet(next);
    }
  };

  const setDecade = (next: string | null) => {
    const normalized = next?.trim() ? next.trim() : null;
    if (
      !onEraFacetChange &&
      normalized &&
      eraFacet !== 'All' &&
      !isDecadeCompatibleWithEra(normalized, eraFacet)
    ) {
      setInternalEraFacet('All');
    }
    if (onDecadeChange) {
      onDecadeChange(normalized);
    } else {
      setInternalDecade(normalized);
    }
  };

  const setSource = (next: string | null) => {
    const normalized = next?.trim() ? next.trim() : null;
    if (onSourceChange) {
      onSourceChange(normalized);
    } else {
      setInternalSource(normalized);
    }
  };

  const handleEraChange = (nextEra: GalleryEraFacet) => {
    setEraFacet(nextEra);
    if (
      !onEraFacetChange &&
      nextEra !== 'All' &&
      selectedDecade &&
      !isDecadeCompatibleWithEra(selectedDecade, nextEra)
    ) {
      if (onDecadeChange) {
        onDecadeChange(null);
      } else {
        setInternalDecade(null);
      }
    }
  };

  const closeFiltersPanel = (restoreFocus = false) => {
    setFiltersOpen(false);
    if (restoreFocus) {
      filtersToggleRef.current?.focus();
    }
  };

  const decadeOptions = useMemo(() => getGalleryDecadeOptions(GALLERY_ITEMS), []);
  const sourceOptions = useMemo(() => getGallerySourceOptions(GALLERY_ITEMS), []);

  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    counts.set('All', GALLERY_ITEMS.length);
    for (const item of GALLERY_ITEMS) {
      counts.set(item.category, (counts.get(item.category) ?? 0) + 1);
    }
    return counts;
  }, []);

  const georeferencedCount = useMemo(
    () => GALLERY_ITEMS.filter((item) => LANDMARKS_BY_GALLERY_FILE.has(item.file)).length,
    []
  );

  const activeSecondaryFilterCount =
    (eraFacet !== 'All' ? 1 : 0) +
    (selectedDecade ? 1 : 0) +
    (selectedSource ? 1 : 0) +
    (licenceTier !== 'All' ? 1 : 0) +
    (geoOnly ? 1 : 0) +
    (sortOrder !== 'archive' ? 1 : 0);

  const filteredGallery = useMemo(() => {
    const q = normalizeQuery(keyword);
    const tokens = q ? tokenizeQuery(q) : [];
    const haystacks = tokens.length > 0 ? getGalleryHaystackMap() : null;
    const matched = GALLERY_ITEMS.filter((item) => {
      if (galleryCategory !== 'All' && item.category !== galleryCategory) return false;
      if (eraFacet !== 'All' && !matchesGalleryEra(item.date, eraFacet)) return false;
      if (selectedDecade && getGalleryItemDecade(item.date) !== selectedDecade) return false;
      if (selectedSource && normalizeGallerySourceFamily(item.source) !== selectedSource) {
        return false;
      }
      if (licenceTier !== 'All' && getLicenceTier(item.license) !== licenceTier) return false;
      if (geoOnly && !LANDMARKS_BY_GALLERY_FILE.has(item.file)) return false;
      if (savedOnly && !plateSet.has(item.file)) return false;
      if (tokens.length === 0) return true;
      const preNormalized = haystacks?.get(item.file);
      if (preNormalized !== undefined) {
        return matchesPreNormalizedTokens(preNormalized, tokens);
      }
      return matchesGalleryQuery(item, q, LANDMARK_TITLES_BY_GALLERY_FILE.get(item.file));
    });
    return sortGalleryItems(matched, sortOrder);
  }, [
    galleryCategory,
    eraFacet,
    selectedDecade,
    selectedSource,
    licenceTier,
    geoOnly,
    savedOnly,
    plateSet,
    keyword,
    sortOrder,
  ]);

  // Reset pagination to the first 24 cards whenever any filter or sort order changes
  // biome-ignore lint/correctness/useExhaustiveDependencies: intentional reset when gallery filter inputs change
  useEffect(() => {
    setVisibleCount(GALLERY_PAGE_SIZE);
  }, [
    galleryCategory,
    eraFacet,
    selectedDecade,
    selectedSource,
    licenceTier,
    geoOnly,
    savedOnly,
    keyword,
    sortOrder,
  ]);

  useFocusTrap({
    active: !isCompareMode && filtersOpen && isMobileViewport,
    containerRef: filtersPopoverRef,
    returnFocusRef: filtersToggleRef,
  });

  // Close the Filters & sort popover/sheet on Escape or outside click
  useEffect(() => {
    if (!filtersOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setFiltersOpen(false);
        filtersToggleRef.current?.focus();
      }
    };
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (
        target &&
        target !== filtersBackdropRef.current &&
        !filtersPopoverRef.current?.contains(target) &&
        !filtersToggleRef.current?.contains(target)
      ) {
        setFiltersOpen(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handlePointerDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [filtersOpen]);

  const visibleGallery = useMemo(
    () => (isPrinting ? filteredGallery : filteredGallery.slice(0, visibleCount)),
    [filteredGallery, isPrinting, visibleCount]
  );

  const remainingCount = Math.max(0, filteredGallery.length - visibleGallery.length);
  const activeLicenceLabel =
    LICENCE_TIER_OPTIONS.find((opt) => opt.value === licenceTier)?.label ?? licenceTier;
  const activeSortLabel =
    GALLERY_SORT_OPTIONS.find((opt) => opt.value === sortOrder)?.label ?? sortOrder;

  const activeEraLabel =
    GALLERY_ERA_OPTIONS.find((opt) => opt.value === eraFacet)?.label ?? eraFacet;
  const hasActiveFacetChips =
    eraFacet !== 'All' ||
    Boolean(selectedDecade) ||
    Boolean(selectedSource) ||
    licenceTier !== 'All' ||
    sortOrder !== 'archive' ||
    geoOnly ||
    savedOnly;
  const hasAnyResettableFilter =
    galleryCategory !== 'All' ||
    hasActiveFacetChips ||
    sortOrder !== 'archive' ||
    Boolean(keyword.trim());

  const handleResetAllFilters = () => {
    setKeyword('');
    setSavedOnly(false);
    if (onResetFilters) {
      onResetFilters();
    } else {
      handleKeywordChange('');
      handleCategoryChange('All');
      setEraFacet('All');
      setDecade(null);
      setSource(null);
      setLicenceTier('All');
      setGeoOnly(false);
      setSortOrder('archive');
    }
  };

  const handleBuildGalleryExport = (format: ExportFormat) => {
    if (format === 'bib') return buildGalleryBibtex(filteredGallery);
    if (format === 'ris') return buildGalleryRis(filteredGallery);
    if (format === 'csv') return buildGalleryCsv(filteredGallery);
    return buildGalleryJson(filteredGallery);
  };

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
    <section className={isCompareMode ? 'space-y-2.5' : 'space-y-4'}>
      <div
        data-testid="gallery-header-card"
        className={`relative bg-white rounded-2xl border border-border-hairline shadow-card ${
          isCompareMode
            ? 'p-2 sm:px-3.5 sm:py-2.5 space-y-2'
            : 'p-2.5 sm:p-4 space-y-2 sm:space-y-2.5'
        }`}
      >
        {/* Row 1: Compact heading, live count, mode switch, inline search & Filters & sort popover trigger */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div
            className={
              isCompareMode
                ? 'hidden sm:block min-w-0'
                : 'flex flex-wrap items-baseline gap-x-2 gap-y-0.5 min-w-0'
            }
          >
            <h2 className="text-lg sm:text-xl font-semibold text-ink-primary leading-tight sm:whitespace-nowrap">
              Verified Archive {ARCHIVE_MEDIA_LABELS.pluralTitle} ({GALLERY_ITEMS.length})
            </h2>
            <p className="sr-only prose-measure">
              Tap any photograph, historic map, or aerial view to zoom full-screen and swipe through
              the collection.
            </p>
            {!isCompareMode && (
              <span
                className={`text-xs font-mono-ref tabular-nums text-ink-secondary whitespace-nowrap ${
                  hasAnyResettableFilter ? '' : 'hidden sm:inline'
                }`}
                aria-live="polite"
                role="status"
              >
                {filteredGallery.length} of {GALLERY_ITEMS.length} pictures
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto sm:flex-initial sm:justify-end">
            {/* Segmented Mode Switch: All Plates | Map View | Then & Now */}
            {/* biome-ignore lint/a11y/useSemanticElements: segmented mode switcher uses ARIA group */}
            <div
              className="print-hidden flex sm:inline-flex w-full sm:w-auto max-w-full items-center gap-0.5 sm:gap-1 rounded-xl bg-surface-muted p-1 border border-border-hairline sm:shrink-0"
              role="group"
              aria-label="Pictures view mode"
            >
              <button
                type="button"
                aria-pressed={!isCompareMode && !isMapView}
                onClick={() => switchViewMode('grid')}
                className={`flex-1 sm:flex-initial inline-flex items-center justify-center px-1.5 sm:px-2.5 py-1.5 min-h-[44px] sm:min-h-[36px] rounded-lg text-xs font-semibold tabular-nums cursor-pointer transition-colors whitespace-nowrap ${
                  !isCompareMode && !isMapView
                    ? 'bg-ink-primary text-white'
                    : 'text-ink-primary hover:bg-white/70'
                }`}
              >
                All {ARCHIVE_MEDIA_LABELS.pluralTitle} ({GALLERY_ITEMS.length})
              </button>
              <button
                type="button"
                aria-pressed={isMapView}
                onClick={() => switchViewMode('map')}
                className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1 sm:gap-1.5 px-1.5 sm:px-2.5 py-1.5 min-h-[44px] sm:min-h-[36px] rounded-lg text-xs font-semibold tabular-nums cursor-pointer transition-colors whitespace-nowrap ${
                  isMapView ? 'bg-[#1F4E5F] text-white' : 'text-ink-primary hover:bg-white/70'
                }`}
              >
                <MapIcon
                  className="hidden sm:inline-block w-3.5 h-3.5 shrink-0"
                  aria-hidden="true"
                />
                <span>Map View</span>
              </button>
              <button
                type="button"
                aria-pressed={isCompareMode}
                onClick={() => setComparePair(activeComparePairId ?? COMPARISON_PAIRS[0].id)}
                className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1 sm:gap-1.5 px-1.5 sm:px-2.5 py-1.5 min-h-[44px] sm:min-h-[36px] rounded-lg text-xs font-semibold tabular-nums cursor-pointer transition-colors whitespace-nowrap ${
                  isCompareMode
                    ? 'bg-potteries-brick text-white'
                    : 'text-ink-primary hover:bg-white/70'
                }`}
              >
                <SquareAxisVertical
                  className="hidden sm:inline-block w-3.5 h-3.5 shrink-0"
                  aria-hidden="true"
                />
                <span>Then &amp; Now ({COMPARISON_PAIRS.length})</span>
              </button>
            </div>

            {!isCompareMode && (
              <div className="print-hidden flex items-center gap-2 w-full sm:w-auto sm:flex-wrap sm:flex-initial min-w-0">
                <SearchInput
                  id="gallery-search"
                  inputRef={searchInputRef}
                  label="Search gallery captions, sources or dates"
                  value={keyword}
                  onChange={handleKeywordChange}
                  placeholder="Search pictures…"
                  clearLabel="Clear gallery search"
                  widthClass="flex-1 min-w-0 sm:flex-initial sm:w-48 md:w-56 md:max-w-sm"
                  variant="editorial"
                />

                <div className="flex items-center gap-2 shrink-0 sm:flex-wrap">
                  <button
                    type="button"
                    aria-pressed={savedOnly}
                    onClick={() => setSavedOnly(!savedOnly)}
                    className={`hidden sm:inline-flex shrink-0 items-center gap-1.5 px-2.5 py-1.5 min-h-[36px] rounded-xl border text-xs font-semibold tabular-nums cursor-pointer transition-colors whitespace-nowrap ${
                      savedOnly
                        ? 'bg-potteries-brick text-white border-potteries-brick'
                        : 'bg-paper-bg border-control-border text-ink-primary hover:bg-surface-muted'
                    }`}
                  >
                    <Bookmark className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <SavedPlatesCountLabel />
                  </button>

                  <div className="hidden sm:block">
                    <ExportMenu
                      label="Export"
                      itemCount={filteredGallery.length}
                      filenamePrefix="962-leek-road-gallery"
                      buildContent={handleBuildGalleryExport}
                    />
                  </div>

                  <button
                    ref={filtersToggleRef}
                    type="button"
                    aria-expanded={filtersOpen}
                    aria-controls={`${galleryId}-secondary-filters`}
                    onClick={() => setFiltersOpen((prev) => !prev)}
                    className={`shrink-0 inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 min-h-[40px] sm:min-h-[36px] rounded-xl border text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                      filtersOpen || activeSecondaryFilterCount > 0 || savedOnly
                        ? 'bg-blue-brick text-white border-blue-brick'
                        : 'bg-paper-bg border-control-border text-ink-primary hover:bg-surface-muted'
                    }`}
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span className="sm:hidden">Filters</span>
                    <span className="hidden sm:inline">Filters &amp; sort</span>
                    {activeSecondaryFilterCount > 0 && (
                      <span className="inline-flex items-center justify-center min-w-[20px] h-[20px] px-1 rounded-full bg-potteries-brick text-white text-xs font-mono-ref tabular-nums">
                        {activeSecondaryFilterCount}
                      </span>
                    )}
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-200 motion-reduce:transition-none ${
                        filtersOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Collapsible Mobile Bottom Sheet (< sm) & Desktop Popover (sm+) for Secondary Filters & Sort */}
        {!isCompareMode && filtersOpen && (
          <>
            <div
              ref={filtersBackdropRef}
              data-testid="gallery-filters-backdrop"
              aria-hidden="true"
              onClick={() => closeFiltersPanel(true)}
              className={MOBILE_SHEET_SCRIM_CLASS}
            />
            {/* biome-ignore lint/a11y/useAriaPropsSupportedByRole: aria-modal is applied only when role="dialog" is active on mobile viewports */}
            <section
              ref={filtersPopoverRef}
              id={`${galleryId}-secondary-filters`}
              role={isMobileViewport ? 'dialog' : undefined}
              aria-modal={isMobileViewport ? 'true' : undefined}
              aria-labelledby={isMobileViewport ? `${galleryId}-filters-heading` : undefined}
              aria-label={isMobileViewport ? undefined : 'Pictures secondary filters and sort'}
              className="print-hidden sheet-reveal sm:popover-reveal fixed inset-x-0 bottom-[calc(var(--mobile-bottom-nav-height,4.25rem)+env(safe-area-inset-bottom,0px))] z-40 max-h-[min(78dvh,calc(100dvh-var(--mobile-bottom-nav-height,4.25rem)-env(safe-area-inset-bottom,0px)-1rem))] w-full rounded-t-2xl sm:rounded-2xl sm:inset-x-auto sm:bottom-auto sm:absolute sm:right-4 sm:top-full sm:mt-1.5 sm:z-20 sm:w-[min(calc(100vw-2rem),34rem)] sm:max-h-[min(75dvh,36rem)] bg-white border border-control-border shadow-modal sm:shadow-floating flex flex-col overflow-hidden"
            >
              <div className="shrink-0 flex items-center justify-between gap-2 px-4 pt-3.5 pb-2.5 border-b border-border-hairline">
                <span
                  id={`${galleryId}-filters-heading`}
                  className="text-micro-label text-ink-secondary"
                >
                  Filter by Era &amp; Sort
                </span>
                <button
                  type="button"
                  onClick={() => closeFiltersPanel(true)}
                  aria-label="Close filters and sort"
                  className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-ink-secondary hover:bg-surface-muted hover:text-ink-primary cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 py-3 space-y-3.5">
                <div className="space-y-1.5">
                  <span className="block text-xs font-semibold text-ink-secondary">Era</span>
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
                          onClick={() => handleEraChange(opt.value)}
                          className={`px-2.5 py-1.5 min-h-[40px] sm:min-h-[36px] rounded-full text-xs font-medium tabular-nums border cursor-pointer transition-colors ${
                            active
                              ? 'bg-blue-brick text-white border-blue-brick'
                              : 'bg-paper-bg text-ink-secondary border-control-border hover:bg-surface-muted'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-border-hairline">
                  <div className="space-y-1">
                    <label
                      htmlFor="gallery-decade-select"
                      className="block text-xs font-semibold text-ink-secondary"
                    >
                      Decade
                    </label>
                    <select
                      id="gallery-decade-select"
                      value={selectedDecade ?? ''}
                      onChange={(e) => setDecade(e.target.value || null)}
                      className="w-full min-h-[44px] sm:min-h-[38px] px-2.5 py-1.5 rounded-lg bg-paper-bg border border-control-border text-xs font-medium text-ink-primary"
                    >
                      <option value="">All decades ({decadeOptions.length})</option>
                      {decadeOptions.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.value} ({opt.count})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label
                      htmlFor="gallery-source-select"
                      className="block text-xs font-semibold text-ink-secondary"
                    >
                      Source
                    </label>
                    <select
                      id="gallery-source-select"
                      value={selectedSource ?? ''}
                      onChange={(e) => setSource(e.target.value || null)}
                      className="w-full min-h-[44px] sm:min-h-[38px] px-2.5 py-1.5 rounded-lg bg-paper-bg border border-control-border text-xs font-medium text-ink-primary"
                    >
                      <option value="">All archive sources ({sourceOptions.length})</option>
                      {sourceOptions.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.value} ({opt.count})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label
                      htmlFor="gallery-licence-select"
                      className="block text-xs font-semibold text-ink-secondary"
                    >
                      Licence
                    </label>
                    <select
                      id="gallery-licence-select"
                      value={licenceTier}
                      onChange={(e) => setLicenceTier(e.target.value as LicenceTier)}
                      className="w-full min-h-[44px] sm:min-h-[38px] px-2.5 py-1.5 rounded-lg bg-paper-bg border border-control-border text-xs font-medium text-ink-primary"
                    >
                      {LICENCE_TIER_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label
                      htmlFor="gallery-sort-select"
                      className="block text-xs font-semibold text-ink-secondary"
                    >
                      Sort by
                    </label>
                    <select
                      id="gallery-sort-select"
                      value={sortOrder}
                      onChange={(e) => setSortOrder(e.target.value as GallerySortOrder)}
                      className="w-full min-h-[44px] sm:min-h-[38px] px-2.5 py-1.5 rounded-lg bg-paper-bg border border-control-border text-xs font-medium text-ink-primary"
                    >
                      {GALLERY_SORT_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border-hairline">
                  <button
                    type="button"
                    aria-pressed={geoOnly}
                    onClick={() => setGeoOnly(!geoOnly)}
                    className={`inline-flex items-center gap-1 px-3 py-1.5 min-h-[40px] sm:min-h-[36px] rounded-full text-xs font-medium tabular-nums border cursor-pointer transition-colors ${
                      geoOnly
                        ? 'bg-[#1F4E5F] text-white border-[#1F4E5F]'
                        : 'bg-paper-bg text-[#1F4E5F] border-control-border hover:bg-surface-muted'
                    }`}
                  >
                    <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Georeferenced only ({georeferencedCount})</span>
                  </button>
                </div>

                {isMobileViewport && (
                  <div
                    data-testid="gallery-mobile-sheet-actions"
                    className="sm:hidden flex flex-wrap items-center gap-2 pt-2 border-t border-border-hairline"
                  >
                    <button
                      type="button"
                      aria-pressed={savedOnly}
                      onClick={() => setSavedOnly(!savedOnly)}
                      className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[40px] rounded-xl border text-xs font-semibold tabular-nums cursor-pointer transition-colors whitespace-nowrap ${
                        savedOnly
                          ? 'bg-potteries-brick text-white border-potteries-brick'
                          : 'bg-paper-bg border-control-border text-ink-primary hover:bg-surface-muted'
                      }`}
                    >
                      <Bookmark className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <SavedPlatesCountLabel />
                    </button>
                    <ExportMenu
                      label="Export"
                      itemCount={filteredGallery.length}
                      filenamePrefix="962-leek-road-gallery"
                      buildContent={handleBuildGalleryExport}
                    />
                  </div>
                )}
              </div>

              <div className="shrink-0 flex items-center justify-between gap-2 px-4 py-2.5 border-t border-border-hairline bg-paper-bg">
                {hasAnyResettableFilter ? (
                  <button
                    type="button"
                    onClick={handleResetAllFilters}
                    className="inline-flex items-center gap-1 px-3 py-1.5 min-h-[40px] sm:min-h-[36px] rounded-lg border border-control-border bg-white text-xs font-semibold text-potteries-brick hover:bg-surface-muted cursor-pointer transition-colors"
                  >
                    Reset all
                  </button>
                ) : (
                  <span className="text-xs font-mono-ref tabular-nums text-ink-secondary">
                    {filteredGallery.length} of {GALLERY_ITEMS.length} pictures
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => closeFiltersPanel(true)}
                  className="ml-auto inline-flex items-center justify-center px-4 py-1.5 min-h-[40px] sm:min-h-[36px] rounded-lg bg-blue-brick text-white text-xs font-semibold hover:bg-ink-primary cursor-pointer transition-colors"
                >
                  Done
                </button>
              </div>
            </section>
          </>
        )}

        {/* Row 2: Single non-wrapping category pill strip */}
        {!isCompareMode && (
          <div className="print-hidden space-y-2 pt-2 border-t border-border-hairline">
            <HorizontalScrollStrip
              activeKey={galleryCategory}
              surfaceColor="#FFFFFF"
              nudgeLabel="gallery categories"
              className="w-full"
            >
              {/* biome-ignore lint/a11y/useSemanticElements: flex button toggle group uses ARIA group instead of fieldset */}
              <div
                className="flex flex-nowrap gap-1.5 pb-0.5 w-max"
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
                      className={`shrink-0 whitespace-nowrap px-3 py-1.5 min-h-[40px] sm:min-h-[36px] rounded-full text-xs font-semibold tabular-nums border cursor-pointer transition-colors ${
                        active
                          ? 'bg-ink-primary text-white border-ink-primary'
                          : 'bg-paper-bg text-ink-primary border-control-border hover:bg-surface-muted'
                      }`}
                    >
                      {cat} ({count})
                    </button>
                  );
                })}
              </div>
            </HorizontalScrollStrip>

            {/* Compact dismissible active-filter chips shown only when secondary filters or non-default sort are active */}
            {(hasActiveFacetChips || sortOrder !== 'archive') && (
              <div className="flex flex-wrap items-center gap-1.5">
                {eraFacet !== 'All' && (
                  <FilterChipButton
                    onClick={() => setEraFacet('All')}
                    className="inline-flex items-center gap-1 px-2.5 py-1 min-h-[36px] rounded-full text-xs font-medium bg-blue-brick text-white hover:bg-ink-primary cursor-pointer transition-colors"
                  >
                    <span>Era: {activeEraLabel}</span>
                    <X className="w-3 h-3" aria-hidden="true" />
                  </FilterChipButton>
                )}
                {selectedDecade && (
                  <FilterChipButton
                    onClick={() => setDecade(null)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 min-h-[36px] rounded-full text-xs font-medium bg-potteries-brick text-white hover:bg-potteries-brick-hover cursor-pointer transition-colors"
                  >
                    <span>Decade: {selectedDecade}</span>
                    <X className="w-3 h-3" aria-hidden="true" />
                  </FilterChipButton>
                )}
                {selectedSource && (
                  <FilterChipButton
                    onClick={() => setSource(null)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 min-h-[36px] rounded-full text-xs font-medium bg-[#3E5C45] text-white hover:bg-[#2B593F] cursor-pointer transition-colors max-w-full"
                  >
                    <span className="truncate max-w-[220px]">Source: {selectedSource}</span>
                    <X className="w-3 h-3 shrink-0" aria-hidden="true" />
                  </FilterChipButton>
                )}
                {geoOnly && (
                  <FilterChipButton
                    onClick={() => setGeoOnly(false)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 min-h-[36px] rounded-full text-xs font-medium bg-[#1F4E5F] text-white hover:bg-[#163B49] cursor-pointer transition-colors"
                  >
                    <MapPin className="w-3 h-3" aria-hidden="true" />
                    <span>Georeferenced only</span>
                    <X className="w-3 h-3" aria-hidden="true" />
                  </FilterChipButton>
                )}
                {savedOnly && (
                  <FilterChipButton
                    onClick={() => setSavedOnly(false)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 min-h-[36px] rounded-full text-xs font-medium bg-potteries-brick text-white hover:bg-potteries-brick-hover cursor-pointer transition-colors"
                  >
                    <Bookmark className="w-3 h-3" aria-hidden="true" />
                    <span>Saved only</span>
                    <X className="w-3 h-3" aria-hidden="true" />
                  </FilterChipButton>
                )}
                {licenceTier !== 'All' && (
                  <FilterChipButton
                    onClick={() => setLicenceTier('All')}
                    className="inline-flex items-center gap-1 px-2.5 py-1 min-h-[36px] rounded-full text-xs font-medium bg-blue-brick text-white hover:bg-ink-primary cursor-pointer transition-colors"
                  >
                    <span>Licence: {activeLicenceLabel}</span>
                    <X className="w-3 h-3" aria-hidden="true" />
                  </FilterChipButton>
                )}
                {sortOrder !== 'archive' && (
                  <FilterChipButton
                    onClick={() => setSortOrder('archive')}
                    className="inline-flex items-center gap-1 px-2.5 py-1 min-h-[36px] rounded-full text-xs font-medium bg-ink-primary text-white hover:bg-blue-brick cursor-pointer transition-colors"
                  >
                    <span>Sort: {activeSortLabel}</span>
                    <X className="w-3 h-3" aria-hidden="true" />
                  </FilterChipButton>
                )}
                <button
                  type="button"
                  onClick={handleResetAllFilters}
                  className="inline-flex items-center gap-1 px-2.5 py-1 min-h-[36px] rounded-full text-xs font-semibold text-potteries-brick border border-control-border bg-paper-bg hover:bg-surface-muted cursor-pointer transition-colors"
                >
                  Reset all
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {isCompareMode && activeComparePairId ? (
        (() => {
          const ImageComparisonViewer = imageComparisonViewerLazy.getComponent();
          return (
            <TabErrorBoundary
              resetKey={`gallery-compare:${activeComparePairId}:${compareRetryTick}`}
              title="Unable to load Then & Now comparison viewer"
              description="A network or module error interrupted loading the comparison viewer. You can retry or return to the picture grid."
              retryLabel="Retry comparison"
              closeLabel="Back to grid"
              onRetry={() => {
                imageComparisonViewerLazy.retry();
                setCompareRetryTick((t) => t + 1);
              }}
              onClose={() => switchViewMode('grid')}
            >
              <Suspense
                key={`gallery-compare-suspense:${compareRetryTick}`}
                fallback={
                  <div className="rounded-2xl border border-border-hairline bg-white p-8 text-center text-sm text-ink-secondary">
                    Loading Then &amp; Now comparison viewer…
                  </div>
                }
              >
                <ImageComparisonViewer
                  selectedPairId={activeComparePairId}
                  onSelectPair={(pairId, options) => setComparePair(pairId, options)}
                  onSelectImage={onSelectImage}
                  onJumpToMap={onJumpToMap}
                  onJumpToTimelineEvent={onJumpToTimelineEvent}
                  onOpenStory={onOpenStory}
                  compareMode={compareMode}
                  onCompareModeChange={onCompareModeChange}
                  beforeIndex={compareBeforeIndex ?? internalCompareBeforeIndex}
                  onBeforeIndexChange={onCompareBeforeIndexChange ?? setInternalCompareBeforeIndex}
                  afterIndex={compareAfterIndex ?? internalCompareAfterIndex}
                  onAfterIndexChange={onCompareAfterIndexChange ?? setInternalCompareAfterIndex}
                  customBeforeFile={customCompareBeforeFile ?? internalCustomBeforeFile}
                  customAfterFile={customCompareAfterFile ?? internalCustomAfterFile}
                  onCustomBeforeFileChange={
                    onCustomCompareBeforeFileChange ?? setInternalCustomBeforeFile
                  }
                  onCustomAfterFileChange={
                    onCustomCompareAfterFileChange ?? setInternalCustomAfterFile
                  }
                  comparePosition={comparePosition ?? internalComparePos}
                  onComparePositionChange={onComparePositionChange ?? setInternalComparePos}
                />
              </Suspense>
            </TabErrorBoundary>
          );
        })()
      ) : isMapView ? (
        (() => {
          const GalleryMapView = galleryMapViewLazy.getComponent();
          return (
            <TabErrorBoundary
              resetKey={`gallery-map:${mapRetryTick}`}
              title="Unable to load picture map view"
              description="A network or module error interrupted loading the picture map. You can retry or return to the picture grid."
              retryLabel="Retry map view"
              closeLabel="Back to grid"
              onRetry={() => {
                galleryMapViewLazy.retry();
                setMapRetryTick((t) => t + 1);
              }}
              onClose={() => switchViewMode('grid')}
            >
              <Suspense
                key={`gallery-map-suspense:${mapRetryTick}`}
                fallback={
                  <div className="rounded-2xl border border-border-hairline bg-white p-8 text-center text-sm text-ink-secondary">
                    Loading gallery map view…
                  </div>
                }
              >
                <GalleryMapView
                  items={filteredGallery}
                  eraFacet={eraFacet}
                  selectedDecade={selectedDecade ?? 'All'}
                  onSelectImage={onSelectImage}
                  onJumpToMap={onJumpToMap}
                  onSwitchToGrid={() => setViewMode('grid')}
                />
              </Suspense>
            </TabErrorBoundary>
          );
        })()
      ) : filteredGallery.length === 0 ? (
        <EmptyFilterState
          message="No pictures match the current category, era, decade, source, licence, and search filters."
          resetLabel="Reset gallery filters"
          onReset={handleResetAllFilters}
          variant="editorial"
        />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 items-stretch">
            {visibleGallery.map((item, idx) => {
              const useMatte = shouldUseArchivalMatte(item.variant, 4 / 3);
              const plateWidth = item.variant?.width ?? 400;
              const plateHeight = item.variant?.height ?? 300;
              const isNarrowerThanFrame = plateWidth / plateHeight < 4 / 3;
              const captionId = `${galleryId}-caption-${idx}`;
              const comparisonMatch = findComparisonForFile(item.file);
              const landmarkIds = LANDMARKS_BY_GALLERY_FILE.get(item.file) ?? [];
              const isMapPickerOpen = openMapPickerFile === item.file;
              return (
                <figure
                  key={item.file}
                  className="gallery-card relative flex flex-col h-full bg-white rounded-2xl border border-border-hairline shadow-card overflow-hidden group hover:border-potteries-brick hover:shadow-floating transition-[border-color,box-shadow]"
                >
                  <PlateTriggerButton
                    onClick={() => onSelectImage(item, filteredGallery)}
                    ariaLabelledBy={captionId}
                    className="w-full text-left block cursor-pointer focus-visible:outline-offset-[-2px] after:absolute after:inset-0 after:content-['']"
                  >
                    <span
                      className={
                        useMatte
                          ? 'aspect-[4/3] w-full flex items-center justify-center bg-surface-muted/80 p-2.5 ring-1 ring-inset ring-border-hairline/80 overflow-hidden'
                          : 'aspect-[4/3] w-full block bg-surface-muted overflow-hidden'
                      }
                    >
                      <ResponsivePicture
                        file={item.file}
                        alt={item.alt}
                        variant={item.variant}
                        mode="thumbnail"
                        sizes={GALLERY_CARD_SIZES}
                        width={plateWidth}
                        height={plateHeight}
                        loading={isPrinting ? 'eager' : 'lazy'}
                        decoding="async"
                        pictureClassName={
                          useMatte
                            ? 'flex h-full w-full items-center justify-center'
                            : 'block h-full w-full'
                        }
                        style={
                          useMatte ? { aspectRatio: `${plateWidth} / ${plateHeight}` } : undefined
                        }
                        className={
                          useMatte
                            ? `${
                                isNarrowerThanFrame
                                  ? 'h-full w-auto max-w-full'
                                  : 'w-full h-auto max-h-full'
                              } object-contain bg-white p-0.5 border border-border-hairline shadow-card group-hover:scale-[1.01] transition-transform duration-200 motion-reduce:transform-none motion-reduce:transition-none`
                            : 'h-full w-full object-cover group-hover:scale-[1.02] transition-transform duration-200 motion-reduce:transform-none motion-reduce:transition-none'
                        }
                      />
                    </span>
                  </PlateTriggerButton>
                  <figcaption
                    id={captionId}
                    className="flex-1 flex flex-col p-3 sm:p-3.5 gap-2 border-t border-border-hairline"
                  >
                    {(() => {
                      const { eyebrow, title: cardTitle } = formatGalleryCardCaption(
                        item.caption,
                        item.date
                      );
                      return (
                        <div className="space-y-1">
                          {eyebrow && (
                            <span
                              data-testid="gallery-series-eyebrow"
                              className="block text-xs font-mono-ref font-semibold uppercase tracking-wide text-potteries-brick truncate"
                            >
                              {eyebrow}
                            </span>
                          )}
                          <p
                            title={item.caption}
                            className="text-copy-value font-medium text-ink-primary line-clamp-3"
                          >
                            {cardTitle}
                          </p>
                        </div>
                      );
                    })()}
                    <div className="pt-0.5 space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                        <span className="text-xs font-mono-ref font-semibold text-potteries-brick">
                          {item.date}
                        </span>
                      </div>
                      {item.source && (
                        <p
                          title={item.source}
                          className="text-copy-secondary text-ink-secondary line-clamp-2"
                        >
                          {item.source}
                        </p>
                      )}
                    </div>
                    {!isPrinting && (
                      <div className="print-hidden relative z-10 mt-auto pt-2 border-t border-border-hairline/80 flex flex-wrap sm:flex-nowrap items-center gap-1.5 sm:gap-1 min-h-[36px] sm:min-h-[34px]">
                        <PlateSaveButton file={item.file} caption={item.caption} />
                        {comparisonMatch ? (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setComparePair(comparisonMatch.pair.id, {
                                beforeIndex: comparisonMatch.beforeIndex,
                                afterIndex: comparisonMatch.afterIndex,
                              });
                            }}
                            className="inline-flex items-center gap-1 px-2 sm:px-1.5 py-1 min-h-[44px] sm:min-h-[30px] rounded-md bg-potteries-brick/10 text-potteries-brick border border-potteries-brick/75 hover:bg-potteries-brick hover:text-white text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors"
                          >
                            <SquareAxisVertical className="w-3 h-3 shrink-0" aria-hidden="true" />
                            <span>Compare</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (onStartCustomCompare) {
                                onStartCustomCompare(item.file);
                              } else {
                                setInternalCustomBeforeFile(item.file);
                                setComparePair('custom');
                              }
                            }}
                            className="inline-flex items-center gap-1 px-2 sm:px-1.5 py-1 min-h-[44px] sm:min-h-[30px] rounded-md bg-paper-bg text-blue-brick border border-control-border hover:bg-blue-brick hover:text-white text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors"
                          >
                            <SquareAxisVertical className="w-3 h-3 shrink-0" aria-hidden="true" />
                            <span>Compare</span>
                          </button>
                        )}
                        {landmarkIds.length === 1 && onJumpToMap && (
                          <button
                            type="button"
                            aria-label="View on map"
                            onClick={(e) => {
                              e.stopPropagation();
                              onJumpToMap(landmarkIds[0]);
                            }}
                            className="inline-flex items-center gap-1 px-2 sm:px-1.5 py-1 min-h-[44px] sm:min-h-[30px] rounded-md bg-[#1F4E5F]/10 text-[#1F4E5F] border border-[#1F4E5F]/75 hover:bg-[#1F4E5F] hover:text-white text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors"
                          >
                            <MapPin className="w-3 h-3 shrink-0" aria-hidden="true" />
                            <span>Map</span>
                          </button>
                        )}
                        {landmarkIds.length > 1 && onJumpToMap && (
                          <div className="relative">
                            <button
                              type="button"
                              aria-expanded={isMapPickerOpen}
                              aria-label={`Map ${landmarkIds.length}, choose a linked landmark`}
                              onClick={(e) => {
                                e.stopPropagation();
                                setOpenMapPickerFile((prev) =>
                                  prev === item.file ? null : item.file
                                );
                              }}
                              onKeyDown={(e) => {
                                if (e.key === 'Escape' && isMapPickerOpen) {
                                  e.stopPropagation();
                                  setOpenMapPickerFile(null);
                                }
                              }}
                              className="inline-flex items-center gap-1 px-2 sm:px-1.5 py-1 min-h-[44px] sm:min-h-[30px] rounded-md bg-[#1F4E5F]/10 text-[#1F4E5F] border border-[#1F4E5F]/75 hover:bg-[#1F4E5F] hover:text-white text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors"
                            >
                              <MapPin className="w-3 h-3 shrink-0" aria-hidden="true" />
                              <span>Map</span>
                              <span className="inline-flex items-center justify-center min-w-[18px] h-4 px-1 rounded bg-[#1F4E5F]/15 text-xs font-mono-ref font-bold tabular-nums leading-none">
                                {landmarkIds.length}
                              </span>
                              <ChevronDown
                                className={`w-3 h-3 shrink-0 transition-transform ${
                                  isMapPickerOpen ? 'rotate-180' : ''
                                }`}
                                aria-hidden="true"
                              />
                            </button>
                          </div>
                        )}
                        {!comparisonMatch && !(landmarkIds.length > 0 && onJumpToMap) && (
                          <span
                            aria-hidden="true"
                            className="ml-auto inline-flex items-center gap-1 text-xs font-medium text-ink-secondary group-hover:text-potteries-brick transition-colors pointer-events-none"
                          >
                            <span>View {ARCHIVE_MEDIA_LABELS.singular}</span>
                          </span>
                        )}
                      </div>
                    )}
                    {!isPrinting && isMapPickerOpen && landmarkIds.length > 1 && onJumpToMap && (
                      <div
                        data-testid="gallery-multi-landmark-picker"
                        className={`${DISCLOSURE_REVEAL_CLASS} print-hidden relative z-10 mt-1.5 pt-2 border-t border-border-hairline/70 flex flex-wrap gap-1.5`}
                      >
                        {landmarkIds.map((lmId) => {
                          const shortTitle = LANDMARK_INDEX_BY_ID.get(lmId)?.shortTitle ?? lmId;
                          return (
                            <button
                              key={lmId}
                              type="button"
                              aria-label={`View ${shortTitle} on map`}
                              onClick={(e) => {
                                e.stopPropagation();
                                setOpenMapPickerFile(null);
                                onJumpToMap(lmId);
                              }}
                              className="inline-flex items-center gap-1 px-2 py-1 min-h-[44px] sm:min-h-[30px] rounded-md bg-[#1F4E5F]/10 text-[#1F4E5F] border border-[#1F4E5F]/75 hover:bg-[#1F4E5F] hover:text-white text-xs font-semibold cursor-pointer transition-colors"
                            >
                              <MapPin className="w-3 h-3 shrink-0" aria-hidden="true" />
                              <span>{shortTitle}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </figcaption>
                </figure>
              );
            })}
          </div>

          {!isPrinting && remainingCount > 0 && (
            <div className="print-hidden flex flex-col sm:flex-row items-center justify-between gap-3 rounded-2xl bg-white border border-border-hairline px-4 py-3.5 shadow-card">
              <p className="text-copy-meta font-mono-ref text-ink-secondary">
                Showing {visibleGallery.length} of {filteredGallery.length} pictures
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + GALLERY_PAGE_SIZE)}
                  className="inline-flex items-center justify-center px-4 py-2 min-h-[44px] rounded-xl bg-ink-primary text-white hover:bg-potteries-brick text-xs font-semibold tabular-nums cursor-pointer transition-colors"
                >
                  Show {Math.min(GALLERY_PAGE_SIZE, remainingCount)} more{' '}
                  {ARCHIVE_MEDIA_LABELS.plural}
                </button>
                <button
                  type="button"
                  onClick={() => setVisibleCount(filteredGallery.length)}
                  className="inline-flex items-center justify-center px-4 py-2 min-h-[44px] sm:min-h-[38px] rounded-xl bg-paper-bg text-ink-primary border border-control-border hover:bg-surface-muted text-xs font-semibold cursor-pointer transition-colors"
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
