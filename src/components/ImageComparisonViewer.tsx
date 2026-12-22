import {
  ArrowLeftRight,
  Blend,
  Bookmark,
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Columns2,
  Ellipsis,
  Expand,
  Grid2x2,
  Layers,
  LinkHorizontal,
  MapPin,
  RotateCcw,
  SquareAxisVertical,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  type PointerEvent as ReactPointerEvent,
  type TouchEvent as ReactTouchEvent,
  type RefObject,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { COMPARISON_PAIRS } from '../data/comparisonPairs';
import {
  getCachedComparisonPlate,
  loadComparisonPlatesByFiles,
} from '../data/comparisonPlatesShards';
import { GALLERY_COUNT } from '../data/landingData';
import { TIMELINE_EVENTS_BY_LANDMARK_ID } from '../data/landmarkTimelineIndex';
import { STORY_SUMMARY_BASES } from '../data/localStoriesIndex';
import type { ComparisonPair, GalleryCategory, GalleryItem } from '../data/types';
import { useCopyFeedback } from '../hooks/useCopyFeedback';
import { computeComparisonStageAspect, getDefaultPlateFit } from '../utils/comparisonFraming';
import { buildHashState, type HashImageCompareMode, type MapUrlParams } from '../utils/hashState';
import { getLightboxZoomAction, isEditableTarget } from '../utils/keyboardShortcuts';
import {
  clampLightboxPan,
  clampLightboxScale,
  LIGHTBOX_MAX_SCALE,
  LIGHTBOX_MIN_SCALE,
  type LightboxPan,
  stepLightboxZoom,
} from '../utils/lightboxViewport';
import { getRotatingChevronClass } from '../utils/overlayPrimitives';
import { buildCustomComparisonId, useSavedCollection } from '../utils/savedCollection';
import {
  matchesPreNormalizedTokens,
  normalizeSearchText,
  tokenizeQuery,
} from '../utils/searchPredicates';
import ArchivalThumbnail from './ArchivalThumbnail';
import { CitationList } from './CitationList';
import { PrintModeContext } from './PrintModeContext';
import { ResponsivePicture } from './ResponsivePicture';
import { SearchInput } from './SearchInput';

type CompareMode = HashImageCompareMode;
type PlateFit = 'contain' | 'cover';

interface ImageComparisonViewerProps {
  viewModeSwitcher?: ReactNode;
  selectedPairId: string;
  onSelectPair: (pairId: string, options?: { beforeFile?: string; afterFile?: string }) => void;
  onSelectImage?: (item: GalleryItem, contextItems: GalleryItem[]) => void;
  onJumpToMap?: (landmarkId: string, mapOverrides?: Partial<MapUrlParams>) => void;
  onJumpToTimelineEvent?: (eventId: string) => void;
  onOpenStory?: (storyId: string, storyIds: readonly string[]) => void;
  compareMode?: CompareMode;
  onCompareModeChange?: (mode: CompareMode) => void;
  beforeIndex?: number;
  onBeforeIndexChange?: (index: number) => void;
  afterIndex?: number;
  onAfterIndexChange?: (index: number) => void;
  customBeforeFile?: string | null;
  customAfterFile?: string | null;
  onCustomBeforeFileChange?: (file: string) => void;
  onCustomAfterFileChange?: (file: string) => void;
  comparePosition?: number;
  onComparePositionChange?: (pos: number) => void;
}

const COMPARE_SIZES = '(min-width: 1200px) 1080px, (min-width: 768px) 90vw, 94vw';
const COMPARE_STAGE_HEIGHT_CAP_CSS = 'min(38vh, 400px)';
const COMPARE_STAGE_HEIGHT_CAP_CLASS = 'max-h-[min(38vh,400px)] w-full mx-auto';
const COMPARE_SLIDER_ROW_WIDTH_CLASS = 'w-full mx-auto';
const COMPARISON_PAIR_INDEX_BY_ID = new Map<string, number>(
  COMPARISON_PAIRS.map((pair, idx) => [pair.id, idx])
);

const STORY_IDS_BY_LANDMARK_ID = (() => {
  const map = new Map<string, string[]>();
  for (const story of STORY_SUMMARY_BASES) {
    const existing = map.get(story.landmarkId);
    if (existing) {
      existing.push(story.id);
    } else {
      map.set(story.landmarkId, [story.id]);
    }
  }
  return map;
})();
const ALL_LOCAL_STORY_IDS: readonly string[] = STORY_SUMMARY_BASES.map((story) => story.id);

const PICKER_CATEGORIES: readonly ('All' | GalleryCategory)[] = [
  'All',
  'Architecture & 962',
  'Historic Photographs',
  'Maps & Aerials',
  'Archive Records',
  'Geology & Mining',
];

const PICKER_PAGE_SIZE = 120;

function extractCalendarYear(text?: string): number | null {
  if (!text) return null;
  const match = text.match(/\b(1[0-9]{3}|20[0-9]{2})\b/);
  return match ? Number.parseInt(match[1], 10) : null;
}

function resolveLinkedTimelineEventId(
  pair: ComparisonPair,
  beforeDate?: string
): string | undefined {
  if (pair.timelineEventId) return pair.timelineEventId;
  if (!pair.landmarkId) return undefined;
  const events = TIMELINE_EVENTS_BY_LANDMARK_ID[pair.landmarkId];
  if (!events || events.length === 0) return undefined;
  if (events.length === 1) return events[0].id;
  const targetYear = extractCalendarYear(beforeDate) ?? extractCalendarYear(pair.beforeLabel);
  if (targetYear === null) return events[0].id;
  let best = events[0];
  let bestDelta = Number.POSITIVE_INFINITY;
  for (const ev of events) {
    const evYear = extractCalendarYear(ev.year);
    if (evYear === null) continue;
    const delta = Math.abs(evYear - targetYear);
    if (delta < bestDelta) {
      bestDelta = delta;
      best = ev;
    }
  }
  return best.id;
}

function inferHistoricOverlayForDate(dateStr?: string): MapUrlParams['historic'] {
  const yearMatch = dateStr?.match(/\b(1[789]\d{2}|20\d{2})\b/);
  const year = yearMatch ? Number.parseInt(yearMatch[1], 10) : null;
  if (year !== null) {
    if (year <= 1914) return 'nls-25inch';
    if (year <= 1945) return 'nls-popular-1919';
    if (year <= 1975) return 'nls-natgrid-1250';
  }
  return 'nls-25inch';
}

function clampPercent(raw: number): number {
  return Math.max(0, Math.min(100, Math.round(raw)));
}

function resolvePlateAtIndex(
  alternates: readonly string[],
  fallbackFile: string,
  idx?: number
): string {
  if (typeof idx === 'number' && Number.isInteger(idx) && idx >= 0 && idx < alternates.length) {
    return alternates[idx];
  }
  return fallbackFile;
}

function ExteriorLabelBar({
  beforeDisplayLabel,
  afterDisplayLabel,
}: {
  beforeDisplayLabel: string;
  afterDisplayLabel: string;
}) {
  return (
    <div
      data-testid="comparison-exterior-labels"
      className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono-ref"
    >
      <span className="inline-flex items-baseline gap-1.5 text-ink-primary">
        <span className="px-1.5 py-0.5 rounded bg-potteries-brick text-scrim-espresso text-xs font-semibold uppercase tracking-wider shrink-0 leading-none">
          Then
        </span>
        <span className="font-semibold">{beforeDisplayLabel}</span>
      </span>
      <span className="inline-flex items-baseline gap-1.5 text-ink-primary">
        <span className="px-1.5 py-0.5 rounded bg-blue-brick text-scrim-espresso text-xs font-semibold uppercase tracking-wider shrink-0 leading-none">
          Now
        </span>
        <span className="font-semibold">{afterDisplayLabel}</span>
      </span>
    </div>
  );
}

function TransformedStageImage({
  item,
  transformRef,
  transformStyle,
  wrapperClassName,
  pictureClassName,
  imgClassName,
  sizes,
  eager = false,
}: {
  item: GalleryItem;
  transformRef: RefObject<HTMLDivElement | null>;
  transformStyle: CSSProperties;
  wrapperClassName: string;
  pictureClassName: string;
  imgClassName: string;
  sizes: string;
  eager?: boolean;
}) {
  return (
    <div ref={transformRef} className={wrapperClassName} style={transformStyle}>
      <ResponsivePicture
        file={item.file}
        alt={item.alt}
        variant={item.variant}
        mode="display"
        sizes={sizes}
        loading={eager ? 'eager' : undefined}
        decoding={eager ? 'async' : undefined}
        fetchPriority={eager ? 'high' : undefined}
        pictureClassName={pictureClassName}
        className={imgClassName}
      />
    </div>
  );
}

function FullScreenPlateButton({
  item,
  contextItems,
  tone,
  onSelectImage,
  compact = false,
}: {
  item: GalleryItem;
  contextItems: GalleryItem[];
  tone: 'then' | 'now';
  onSelectImage: (item: GalleryItem, contextItems: GalleryItem[]) => void;
  compact?: boolean;
}) {
  const isThen = tone === 'then';
  return (
    <button
      type="button"
      onClick={() => onSelectImage(item, contextItems)}
      className={`inline-flex items-center gap-1 ${compact ? 'px-2 shrink-0' : 'px-2.5'} py-1 min-h-[32px] rounded-lg bg-paper-bg border border-control-border text-ink-primary hover:bg-surface-muted text-xs font-semibold cursor-pointer`}
    >
      <Expand
        className={`w-3.5 h-3.5 ${isThen ? 'text-potteries-brick' : 'text-blue-brick'}`}
        aria-hidden="true"
      />
      <span>{isThen ? 'Full screen Then' : 'Full screen Now'}</span>
      <span className="sr-only">
        {compact ? '' : ' '}— open full-screen {isThen ? 'historic' : 'modern'} plate:{' '}
        {item.caption}
      </span>
    </button>
  );
}

function DualFullScreenTriggers({
  beforeItem,
  afterItem,
  onSelectImage,
}: {
  beforeItem: GalleryItem;
  afterItem: GalleryItem;
  onSelectImage: (item: GalleryItem, contextItems: GalleryItem[]) => void;
}) {
  const pairContext = [beforeItem, afterItem];
  return (
    <div className="flex items-center gap-1.5 shrink-0">
      <FullScreenPlateButton
        item={beforeItem}
        contextItems={pairContext}
        tone="then"
        onSelectImage={onSelectImage}
      />
      <FullScreenPlateButton
        item={afterItem}
        contextItems={pairContext}
        tone="now"
        onSelectImage={onSelectImage}
      />
    </div>
  );
}

function AlternatePlateSelect({
  id,
  label,
  value,
  alternates,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  alternates: readonly string[];
  onChange: (nextFile: string) => void;
}) {
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block text-xs font-mono-ref text-ink-secondary">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full min-h-[36px] px-2.5 py-1.5 rounded-lg bg-paper-bg border border-control-border text-xs text-ink-primary"
      >
        {alternates.map((file) => {
          const entry = getCachedComparisonPlate(file);
          return (
            <option key={file} value={file}>
              {entry ? `${entry.date} — ${entry.caption}` : file}
            </option>
          );
        })}
      </select>
    </div>
  );
}

const pickerHaystackCache = new WeakMap<readonly GalleryItem[], ReadonlyMap<string, string>>();

function getPickerHaystackMap(items: readonly GalleryItem[]): ReadonlyMap<string, string> {
  const cached = pickerHaystackCache.get(items);
  if (cached) return cached;
  const map = new Map<string, string>();
  for (const item of items) {
    map.set(
      item.file,
      normalizeSearchText(
        `${item.date} ${item.caption} ${item.category} ${item.source} ${item.file}`
      )
    );
  }
  pickerHaystackCache.set(items, map);
  return map;
}

function SearchablePlatePicker({
  id,
  label,
  value,
  curatedAlternates,
  galleryItems,
  galleryByFile,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  curatedAlternates: readonly string[];
  galleryItems: readonly GalleryItem[];
  galleryByFile: ReadonlyMap<string, GalleryItem>;
  onChange: (nextFile: string) => void;
}) {
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | GalleryCategory>('All');
  const [visibleLimit, setVisibleLimit] = useState(PICKER_PAGE_SIZE);
  const curatedSet = useMemo(() => new Set(curatedAlternates), [curatedAlternates]);

  const { visibleItems, totalMatches } = useMemo(() => {
    const tokens = tokenizeQuery(query);
    const haystackByFile = tokens.length > 0 ? getPickerHaystackMap(galleryItems) : null;
    const byCategory =
      categoryFilter === 'All'
        ? galleryItems
        : galleryItems.filter((item) => item.category === categoryFilter);
    const matches =
      tokens.length > 0 && haystackByFile
        ? byCategory.filter((item) =>
            matchesPreNormalizedTokens(haystackByFile.get(item.file) ?? '', tokens)
          )
        : byCategory;
    // Highlight curated alternates first, then keep archive order
    const curatedFirst: GalleryItem[] = [];
    const rest: GalleryItem[] = [];
    for (const item of matches) {
      if (curatedSet.has(item.file)) {
        curatedFirst.push(item);
      } else {
        rest.push(item);
      }
    }
    const combined = [...curatedFirst, ...rest];
    // Ensure currently selected plate is always present in the options list
    if (!combined.some((item) => item.file === value)) {
      const current = galleryByFile.get(value) ?? getCachedComparisonPlate(value);
      if (current) combined.unshift(current);
    }
    return {
      visibleItems: combined.slice(0, visibleLimit),
      totalMatches: combined.length,
    };
  }, [query, categoryFilter, visibleLimit, curatedSet, value, galleryItems, galleryByFile]);

  const hasMore = totalMatches > visibleItems.length;
  const remainingCount = totalMatches - visibleItems.length;
  const totalPlateCount = galleryItems.length > 0 ? galleryItems.length : GALLERY_COUNT;

  return (
    <div className="space-y-1.5" data-testid={`${id}-picker`}>
      <label htmlFor={id} className="block text-xs font-mono-ref text-ink-secondary">
        {label}
      </label>
      {/* biome-ignore lint/a11y/useSemanticElements: compact category filter chip group uses ARIA group instead of fieldset */}
      <div className="flex flex-wrap gap-1" role="group" aria-label={`Filter ${label} by category`}>
        {PICKER_CATEGORIES.map((cat) => {
          const active = categoryFilter === cat;
          return (
            <button
              key={cat}
              type="button"
              aria-pressed={active}
              onClick={() => {
                setCategoryFilter(cat);
                setVisibleLimit(PICKER_PAGE_SIZE);
              }}
              className={`px-2 py-1 min-h-[28px] rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                active
                  ? 'bg-ink-primary text-scrim-espresso border-ink-primary'
                  : 'bg-paper-bg text-ink-secondary border-control-border hover:bg-surface-muted hover:text-ink-primary'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>
      <input
        type="search"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setVisibleLimit(PICKER_PAGE_SIZE);
        }}
        placeholder={`Filter all ${totalPlateCount} plates by date, place, or caption…`}
        aria-label={`Search ${label}`}
        className="archive-input-light w-full min-h-[36px] px-2.5 py-1.5 rounded-lg text-xs"
      />
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full min-h-[36px] px-2.5 py-1.5 rounded-lg bg-paper-bg border border-control-border text-xs text-ink-primary"
      >
        {visibleItems.map((entry) => (
          <option key={entry.file} value={entry.file}>
            {curatedSet.has(entry.file) ? '★ ' : ''}
            {entry.date} — {entry.caption}
          </option>
        ))}
      </select>
      {hasMore && (
        <div
          data-testid={`${id}-truncation-notice`}
          className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-secondary leading-snug"
        >
          <span>
            Showing {visibleItems.length.toLocaleString()} of {totalMatches.toLocaleString()} plates
          </span>
          <button
            type="button"
            data-testid={`${id}-load-more`}
            onClick={() => setVisibleLimit((prev) => prev + PICKER_PAGE_SIZE)}
            className="inline-flex items-center px-2.5 py-1 min-h-[32px] rounded-lg bg-paper-bg text-ink-primary border border-control-border hover:bg-surface-muted font-semibold cursor-pointer"
          >
            Load {Math.min(PICKER_PAGE_SIZE, remainingCount)} more
          </button>
        </div>
      )}
    </div>
  );
}

function PlateProvenanceCard({
  heading,
  headingClassName,
  item,
}: {
  heading: string;
  headingClassName: string;
  item: GalleryItem;
}) {
  return (
    <div className="rounded-lg bg-paper-bg border border-border-hairline p-3 space-y-0.5">
      <div className={`font-semibold ${headingClassName}`}>{heading}</div>
      <div className="text-ink-primary">{item.caption}</div>
      <div>
        {item.source} · {item.license}
      </div>
    </div>
  );
}

export default function ImageComparisonViewer({
  viewModeSwitcher,
  selectedPairId,
  onSelectPair,
  onSelectImage,
  onJumpToMap,
  onJumpToTimelineEvent,
  onOpenStory,
  compareMode: controlledMode,
  onCompareModeChange,
  beforeIndex: controlledBeforeIndex,
  onBeforeIndexChange,
  afterIndex: controlledAfterIndex,
  onAfterIndexChange,
  customBeforeFile: controlledCustomBeforeFile,
  customAfterFile: controlledCustomAfterFile,
  onCustomBeforeFileChange,
  onCustomAfterFileChange,
  comparePosition: controlledComparePosition,
  onComparePositionChange,
}: ImageComparisonViewerProps) {
  const isPrinting = useContext(PrintModeContext);
  const { isComparisonSaved, toggleComparison } = useSavedCollection();
  const isCustomMode = selectedPairId === 'custom';
  const activeIndex = isCustomMode ? -1 : (COMPARISON_PAIR_INDEX_BY_ID.get(selectedPairId) ?? 0);

  const [shardedPlates, setShardedPlates] = useState<ReadonlyMap<string, GalleryItem>>(
    () => new Map()
  );
  const [lazyGallery, setLazyGallery] = useState<{
    items: readonly GalleryItem[];
    byFile: ReadonlyMap<string, GalleryItem>;
  } | null>(null);

  const resolvePlate = useCallback(
    (file: string): GalleryItem | undefined => {
      const indexed =
        shardedPlates.get(file) ?? getCachedComparisonPlate(file) ?? lazyGallery?.byFile.get(file);
      if (indexed) return indexed;
      if (!lazyGallery && file) {
        return {
          file,
          caption: file,
          alt: file,
          category: 'Historic Photographs',
          creator: 'Archive',
          license: 'Open Government Licence v3.0',
          source: 'Archive',
          date: '',
        };
      }
      return undefined;
    },
    [shardedPlates, lazyGallery]
  );

  const hasPlate = useCallback(
    (file: string): boolean =>
      shardedPlates.has(file) ||
      Boolean(getCachedComparisonPlate(file)) ||
      Boolean(lazyGallery?.byFile.has(file)),
    [shardedPlates, lazyGallery]
  );

  const defaultCustomBefore = lazyGallery?.items[0]?.file ?? COMPARISON_PAIRS[0].beforeFile;
  const defaultCustomAfter =
    lazyGallery?.items.find((item) => item.file !== defaultCustomBefore)?.file ??
    COMPARISON_PAIRS[0].afterFile;

  const [internalCustomBefore, setInternalCustomBefore] = useState<string>(
    () => controlledCustomBeforeFile ?? defaultCustomBefore
  );
  const [internalCustomAfter, setInternalCustomAfter] = useState<string>(
    () => controlledCustomAfterFile ?? defaultCustomAfter
  );

  const resolvedCustomBefore =
    controlledCustomBeforeFile && (!lazyGallery || hasPlate(controlledCustomBeforeFile))
      ? controlledCustomBeforeFile
      : internalCustomBefore;
  const fallbackDistinctAfter =
    internalCustomAfter !== resolvedCustomBefore
      ? internalCustomAfter
      : (lazyGallery?.items.find((item) => item.file !== resolvedCustomBefore)?.file ??
        COMPARISON_PAIRS[0].afterFile);
  const resolvedCustomAfter =
    controlledCustomAfterFile && (!lazyGallery || hasPlate(controlledCustomAfterFile))
      ? controlledCustomAfterFile
      : fallbackDistinctAfter;

  const activePair: ComparisonPair = useMemo(() => {
    if (!isCustomMode) {
      return COMPARISON_PAIRS[activeIndex] ?? COMPARISON_PAIRS[0];
    }
    const bItem = resolvePlate(resolvedCustomBefore);
    const aItem = resolvePlate(resolvedCustomAfter);
    const sourceIds = Array.from(
      new Set(
        [bItem?.sourceId, aItem?.sourceId].filter((id): id is NonNullable<typeof id> => Boolean(id))
      )
    );
    return {
      id: 'custom',
      title: 'Custom Two-Plate Comparison',
      location: '962 Leek Road & Bucknall Archive',
      beforeLabel: bItem?.date ?? 'Historic Plate',
      beforeFile: resolvedCustomBefore,
      afterLabel: aItem?.date ?? 'Modern Plate',
      afterFile: resolvedCustomAfter,
      notes: `Ad-hoc comparison of any two plates from the ${GALLERY_COUNT.toLocaleString()}-plate archive. Pick any Historic (“Then”) and Modern (“Now”) plate below and share this exact split via Copy link.`,
      sourceIds,
    };
  }, [isCustomMode, activeIndex, resolvedCustomBefore, resolvedCustomAfter, resolvePlate]);

  const totalPairs = COMPARISON_PAIRS.length;

  const beforeAlternates = useMemo(
    () => activePair.alternates?.before ?? [activePair.beforeFile],
    [activePair]
  );
  const afterAlternates = useMemo(
    () => activePair.alternates?.after ?? [activePair.afterFile],
    [activePair]
  );

  const [internalMode, setInternalMode] = useState<CompareMode>(controlledMode ?? 'wipe');
  const mode: CompareMode = controlledMode ?? internalMode;
  const setMode = useCallback(
    (nextMode: CompareMode) => {
      if (onCompareModeChange) {
        onCompareModeChange(nextMode);
      } else {
        setInternalMode(nextMode);
      }
    },
    [onCompareModeChange]
  );

  const initialPos =
    typeof controlledComparePosition === 'number' && Number.isFinite(controlledComparePosition)
      ? clampPercent(controlledComparePosition)
      : 50;
  const [sliderPos, setSliderPos] = useState(initialPos);
  const [fadeOpacity, setFadeOpacity] = useState(initialPos);
  const [showAfterInToggle, setShowAfterInToggle] = useState(false);
  const [customPickerOpen, setCustomPickerOpen] = useState(false);

  const prevControlledComparePositionRef = useRef<number | undefined>(controlledComparePosition);
  useEffect(() => {
    if (
      typeof controlledComparePosition === 'number' &&
      Number.isFinite(controlledComparePosition)
    ) {
      const clamped = clampPercent(controlledComparePosition);
      setSliderPos(clamped);
      setFadeOpacity(clamped);
    } else if (prevControlledComparePositionRef.current !== undefined) {
      setSliderPos(50);
      setFadeOpacity(50);
    }
    prevControlledComparePositionRef.current = controlledComparePosition;
  }, [controlledComparePosition]);

  const [internalBeforeFile, setInternalBeforeFile] = useState(() =>
    resolvePlateAtIndex(beforeAlternates, activePair.beforeFile, controlledBeforeIndex)
  );
  const [internalAfterFile, setInternalAfterFile] = useState(() =>
    resolvePlateAtIndex(afterAlternates, activePair.afterFile, controlledAfterIndex)
  );
  const beforeFile = isCustomMode
    ? resolvedCustomBefore
    : controlledBeforeIndex !== undefined
      ? resolvePlateAtIndex(beforeAlternates, activePair.beforeFile, controlledBeforeIndex)
      : internalBeforeFile;
  const afterFile = isCustomMode
    ? resolvedCustomAfter
    : controlledAfterIndex !== undefined
      ? resolvePlateAtIndex(afterAlternates, activePair.afterFile, controlledAfterIndex)
      : internalAfterFile;

  const setBeforeFile = useCallback(
    (nextFile: string) => {
      if (isCustomMode) {
        setInternalCustomBefore(nextFile);
        onCustomBeforeFileChange?.(nextFile);
        return;
      }
      const idx = Math.max(0, beforeAlternates.indexOf(nextFile));
      setInternalBeforeFile(nextFile);
      onBeforeIndexChange?.(idx);
    },
    [isCustomMode, beforeAlternates, onBeforeIndexChange, onCustomBeforeFileChange]
  );

  const setAfterFile = useCallback(
    (nextFile: string) => {
      if (isCustomMode) {
        setInternalCustomAfter(nextFile);
        onCustomAfterFileChange?.(nextFile);
        return;
      }
      const idx = Math.max(0, afterAlternates.indexOf(nextFile));
      setInternalAfterFile(nextFile);
      onAfterIndexChange?.(idx);
    },
    [isCustomMode, afterAlternates, onAfterIndexChange, onCustomAfterFileChange]
  );

  const handleSelectAnyPlate = useCallback(
    (slot: 'before' | 'after', nextFile: string) => {
      if (!isCustomMode) {
        const nextBefore = slot === 'before' ? nextFile : beforeFile;
        const nextAfter = slot === 'after' ? nextFile : afterFile;
        setInternalCustomBefore(nextBefore);
        setInternalCustomAfter(nextAfter);
        onSelectPair('custom', { beforeFile: nextBefore, afterFile: nextAfter });
        return;
      }
      if (slot === 'before') {
        setInternalCustomBefore(nextFile);
        onCustomBeforeFileChange?.(nextFile);
      } else {
        setInternalCustomAfter(nextFile);
        onCustomAfterFileChange?.(nextFile);
      }
    },
    [
      isCustomMode,
      beforeFile,
      afterFile,
      onCustomBeforeFileChange,
      onCustomAfterFileChange,
      onSelectPair,
    ]
  );

  const handleSwapPlates = useCallback(() => {
    if (!beforeFile || !afterFile || beforeFile === afterFile) return;
    setInternalCustomBefore(afterFile);
    setInternalCustomAfter(beforeFile);
    if (isCustomMode) {
      onCustomBeforeFileChange?.(afterFile);
      onCustomAfterFileChange?.(beforeFile);
    }
    onSelectPair?.('custom', { beforeFile: afterFile, afterFile: beforeFile });
  }, [
    beforeFile,
    afterFile,
    isCustomMode,
    onCustomBeforeFileChange,
    onCustomAfterFileChange,
    onSelectPair,
  ]);

  const [browserOpen, setBrowserOpen] = useState(false);
  const [browserQuery, setBrowserQuery] = useState('');
  const {
    copied: copiedLink,
    copy: copyComparisonLink,
    reset: resetComparisonLink,
  } = useCopyFeedback({
    successDurationMs: 2000,
  });
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const moreMenuRef = useRef<HTMLDivElement | null>(null);
  const moreMenuTriggerRef = useRef<HTMLButtonElement | null>(null);
  const moreMenuPanelRef = useRef<HTMLElement | null>(null);
  const initialBeforeItem = resolvePlate(activePair.beforeFile);
  const initialAfterItem = resolvePlate(activePair.afterFile);
  const initialStageAspect = computeComparisonStageAspect(
    initialBeforeItem?.variant,
    initialAfterItem?.variant
  );
  const [plateFit, setPlateFit] = useState<PlateFit>(() =>
    getDefaultPlateFit(initialBeforeItem?.variant, initialAfterItem?.variant, initialStageAspect)
  );
  const [scale, setScale] = useState<number>(LIGHTBOX_MIN_SCALE);
  const [pan, setPan] = useState<LightboxPan>({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);

  const wipeStageRef = useRef<HTMLDivElement | null>(null);
  const activeStageRef = useRef<HTMLDivElement | null>(null);
  const secondaryStageRef = useRef<HTMLDivElement | null>(null);

  // Wipe drag & scrub DOM refs (rAF-throttled like SplitCurtainSlider to avoid per-tick commits)
  const wipeBeforeOverlayRef = useRef<HTMLDivElement | null>(null);
  const wipeDividerLineRef = useRef<HTMLDivElement | null>(null);
  const wipeHandleRef = useRef<HTMLDivElement | null>(null);
  const wipeSliderInputRef = useRef<HTMLInputElement | null>(null);
  const wipeReadoutRef = useRef<HTMLSpanElement | null>(null);
  const wipeDragActiveRef = useRef(false);
  const wipeDragRectRef = useRef<{ left: number; width: number } | null>(null);
  const wipeRafIdRef = useRef<number | null>(null);
  const pendingPercentRef = useRef<number>(50);

  // Fade slider DOM refs (rAF-throttled to avoid per-tick React commits)
  const fadeOverlayRef = useRef<HTMLDivElement | null>(null);
  const fadeSliderInputRef = useRef<HTMLInputElement | null>(null);
  const fadeReadoutRef = useRef<HTMLSpanElement | null>(null);
  const fadeRafIdRef = useRef<number | null>(null);
  const pendingFadeOpacityRef = useRef<number>(50);

  // Synced pan drag & rAF transform preview refs
  const panBeforeTransformRef = useRef<HTMLDivElement | null>(null);
  const panAfterTransformRef = useRef<HTMLDivElement | null>(null);
  const panRafIdRef = useRef<number | null>(null);
  const pendingPanRef = useRef<LightboxPan>({ x: 0, y: 0 });
  const panDragRef = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    moved: boolean;
    stageWidth: number;
    stageHeight: number;
  } | null>(null);

  // Touch pinch-to-zoom & double-tap zoom refs
  const pinchStartDistRef = useRef<number | null>(null);
  const pinchStartScaleRef = useRef<number>(LIGHTBOX_MIN_SCALE);
  const lastTouchTapRef = useRef<{ time: number; x: number; y: number } | null>(null);
  const prevPairIdRef = useRef<string>(activePair.id);

  useEffect(() => {
    if (!moreMenuOpen) return undefined;

    const focusFirstControl = () => {
      const panel = moreMenuPanelRef.current;
      if (!panel) return;
      const controls = Array.from(
        panel.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter((el) => {
        if (el.hidden || el.getAttribute('aria-disabled') === 'true') return false;
        if (typeof window !== 'undefined' && typeof window.getComputedStyle === 'function') {
          const style = window.getComputedStyle(el);
          if (style.display === 'none' || style.visibility === 'hidden') return false;
        }
        return true;
      });
      controls[0]?.focus();
    };

    let rafId: number | null = null;
    if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
      rafId = window.requestAnimationFrame(focusFirstControl);
    } else {
      focusFirstControl();
    }

    const handlePointerDown = (event: PointerEvent) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(event.target as Node)) {
        setMoreMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        setMoreMenuOpen(false);
        moreMenuTriggerRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown, true);
    return () => {
      if (rafId !== null && typeof window !== 'undefined') {
        window.cancelAnimationFrame?.(rafId);
      }
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [moreMenuOpen]);

  const cancelWipeRaf = useCallback(() => {
    if (wipeRafIdRef.current !== null && typeof window !== 'undefined') {
      window.cancelAnimationFrame?.(wipeRafIdRef.current);
      wipeRafIdRef.current = null;
    }
  }, []);

  const cancelFadeRaf = useCallback(() => {
    if (fadeRafIdRef.current !== null && typeof window !== 'undefined') {
      window.cancelAnimationFrame?.(fadeRafIdRef.current);
      fadeRafIdRef.current = null;
    }
  }, []);

  const cancelPanRaf = useCallback(() => {
    if (panRafIdRef.current !== null && typeof window !== 'undefined') {
      window.cancelAnimationFrame?.(panRafIdRef.current);
      panRafIdRef.current = null;
    }
  }, []);

  const zoomRafIdRef = useRef<number | null>(null);
  const pendingScaleRef = useRef<number | null>(null);
  const pinchStageRectRef = useRef<{ width: number; height: number } | null>(null);

  const cancelZoomRaf = useCallback(() => {
    if (zoomRafIdRef.current !== null && typeof window !== 'undefined') {
      window.cancelAnimationFrame?.(zoomRafIdRef.current);
      zoomRafIdRef.current = null;
    }
  }, []);

  const applyFadeDomPercent = useCallback((pct: number) => {
    if (fadeOverlayRef.current) {
      fadeOverlayRef.current.style.opacity = String(pct / 100);
    }
    if (fadeSliderInputRef.current) {
      fadeSliderInputRef.current.value = String(pct);
      fadeSliderInputRef.current.setAttribute(
        'aria-valuetext',
        `${pct}% modern view, ${100 - pct}% historic view`
      );
    }
    if (fadeReadoutRef.current) {
      fadeReadoutRef.current.textContent = `${pct}%`;
    }
  }, []);

  const scheduleFadeDomPercent = useCallback(
    (pct: number) => {
      pendingFadeOpacityRef.current = pct;
      if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
        if (fadeRafIdRef.current === null) {
          fadeRafIdRef.current = window.requestAnimationFrame(() => {
            fadeRafIdRef.current = null;
            applyFadeDomPercent(pendingFadeOpacityRef.current);
          });
        }
      } else {
        applyFadeDomPercent(pct);
      }
    },
    [applyFadeDomPercent]
  );

  const commitFadePercent = useCallback(
    (pct: number) => {
      cancelFadeRaf();
      pendingFadeOpacityRef.current = pct;
      applyFadeDomPercent(pct);
      setFadeOpacity(pct);
      onComparePositionChange?.(pct);
    },
    [applyFadeDomPercent, cancelFadeRaf, onComparePositionChange]
  );

  const applyPanDomTransform = useCallback((nextPan: LightboxPan, currentScale: number) => {
    const transform = `translate3d(${nextPan.x}px, ${nextPan.y}px, 0) scale(${currentScale})`;
    if (panBeforeTransformRef.current) {
      panBeforeTransformRef.current.style.transform = transform;
      panBeforeTransformRef.current.style.transition = 'none';
    }
    if (panAfterTransformRef.current) {
      panAfterTransformRef.current.style.transform = transform;
      panAfterTransformRef.current.style.transition = 'none';
    }
  }, []);

  const applyWipeDomPercent = useCallback((pct: number) => {
    if (wipeBeforeOverlayRef.current) {
      wipeBeforeOverlayRef.current.style.clipPath = `inset(0 ${100 - pct}% 0 0)`;
    }
    if (wipeDividerLineRef.current) {
      wipeDividerLineRef.current.style.left = `${pct}%`;
    }
    if (wipeHandleRef.current) {
      wipeHandleRef.current.style.left = `clamp(24px, ${pct}%, calc(100% - 24px))`;
    }
    if (wipeSliderInputRef.current) {
      wipeSliderInputRef.current.value = String(pct);
      wipeSliderInputRef.current.setAttribute(
        'aria-valuetext',
        `${pct}% historic view, ${100 - pct}% modern view`
      );
    }
    if (wipeReadoutRef.current) {
      wipeReadoutRef.current.textContent = `${pct}%`;
    }
  }, []);

  const scheduleWipeDomPercent = useCallback(
    (pct: number) => {
      pendingPercentRef.current = pct;
      if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
        if (wipeRafIdRef.current === null) {
          wipeRafIdRef.current = window.requestAnimationFrame(() => {
            wipeRafIdRef.current = null;
            applyWipeDomPercent(pendingPercentRef.current);
          });
        }
      } else {
        applyWipeDomPercent(pct);
      }
    },
    [applyWipeDomPercent]
  );

  // Reset comparison controls and zoom/pan ONLY when switching to a different site pair
  useEffect(() => {
    if (prevPairIdRef.current === activePair.id) return;
    prevPairIdRef.current = activePair.id;
    cancelWipeRaf();
    cancelFadeRaf();
    cancelPanRaf();
    cancelZoomRaf();
    pendingScaleRef.current = null;
    pinchStageRectRef.current = null;
    const nextPos =
      typeof controlledComparePosition === 'number' && Number.isFinite(controlledComparePosition)
        ? clampPercent(controlledComparePosition)
        : 50;
    setSliderPos(nextPos);
    setFadeOpacity(nextPos);
    pendingPercentRef.current = nextPos;
    pendingFadeOpacityRef.current = nextPos;
    pendingPanRef.current = { x: 0, y: 0 };
    applyWipeDomPercent(nextPos);
    applyFadeDomPercent(nextPos);
    setShowAfterInToggle(false);
    setScale(LIGHTBOX_MIN_SCALE);
    setPan({ x: 0, y: 0 });
    resetComparisonLink();
  }, [
    activePair.id,
    controlledComparePosition,
    applyFadeDomPercent,
    applyWipeDomPercent,
    cancelFadeRaf,
    cancelPanRaf,
    cancelWipeRaf,
    cancelZoomRaf,
    resetComparisonLink,
  ]);

  // Sync controlled alternate plate indices without resetting zoom, pan, slider, fade, or toggle state
  const prevControlledSyncRef = useRef({
    beforeFile: activePair.beforeFile,
    afterFile: activePair.afterFile,
    beforeIndex: controlledBeforeIndex,
    afterIndex: controlledAfterIndex,
  });
  useEffect(() => {
    const prev = prevControlledSyncRef.current;
    if (
      prev.beforeFile === activePair.beforeFile &&
      prev.afterFile === activePair.afterFile &&
      prev.beforeIndex === controlledBeforeIndex &&
      prev.afterIndex === controlledAfterIndex
    ) {
      return;
    }
    prevControlledSyncRef.current = {
      beforeFile: activePair.beforeFile,
      afterFile: activePair.afterFile,
      beforeIndex: controlledBeforeIndex,
      afterIndex: controlledAfterIndex,
    };
    const nextBefore = resolvePlateAtIndex(
      beforeAlternates,
      activePair.beforeFile,
      controlledBeforeIndex
    );
    const nextAfter = resolvePlateAtIndex(
      afterAlternates,
      activePair.afterFile,
      controlledAfterIndex
    );
    setInternalBeforeFile((curr) => (curr === nextBefore ? curr : nextBefore));
    setInternalAfterFile((curr) => (curr === nextAfter ? curr : nextAfter));
  }, [
    activePair.beforeFile,
    activePair.afterFile,
    beforeAlternates,
    afterAlternates,
    controlledBeforeIndex,
    controlledAfterIndex,
  ]);

  // Keep uncontrolled wipe DOM refs synced when state or mode changes externally
  useEffect(() => {
    if (mode === 'wipe' && !wipeDragActiveRef.current) {
      pendingPercentRef.current = sliderPos;
      applyWipeDomPercent(sliderPos);
    }
  }, [sliderPos, mode, applyWipeDomPercent]);

  // Keep uncontrolled fade DOM refs synced when state or mode changes externally
  useEffect(() => {
    if (mode === 'fade') {
      pendingFadeOpacityRef.current = fadeOpacity;
      applyFadeDomPercent(fadeOpacity);
    }
  }, [fadeOpacity, mode, applyFadeDomPercent]);

  useEffect(() => {
    return () => {
      cancelWipeRaf();
      cancelFadeRaf();
      cancelPanRaf();
      cancelZoomRaf();
      pendingScaleRef.current = null;
      pinchStageRectRef.current = null;
    };
  }, [cancelWipeRaf, cancelFadeRaf, cancelPanRaf, cancelZoomRaf]);

  // Re-clamp pan when mode or window size changes (reads scaleRef so resize listener is not re-attached on every zoom tick)
  useEffect(() => {
    const clampCurrentPan = () => {
      const stage = mode === 'wipe' ? wipeStageRef.current : activeStageRef.current;
      if (!stage) return;
      const rect = stage.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setPan((prev) => clampLightboxPan(prev, scaleRef.current, rect.width, rect.height));
      }
    };
    clampCurrentPan();
    if (typeof window === 'undefined') return;
    window.addEventListener('resize', clampCurrentPan);
    return () => window.removeEventListener('resize', clampCurrentPan);
  }, [mode]);

  const filteredBrowserPairs = useMemo(() => {
    const tokens = tokenizeQuery(browserQuery);
    if (tokens.length === 0) return COMPARISON_PAIRS;
    return COMPARISON_PAIRS.filter((pair) =>
      matchesPreNormalizedTokens(
        normalizeSearchText(`${pair.title} ${pair.location} ${pair.notes}`),
        tokens
      )
    );
  }, [browserQuery]);

  const activeShardFiles = useMemo(() => {
    const files = new Set<string>([
      activePair.beforeFile,
      activePair.afterFile,
      beforeFile,
      afterFile,
      ...beforeAlternates,
      ...afterAlternates,
    ]);
    if (controlledCustomBeforeFile) files.add(controlledCustomBeforeFile);
    if (controlledCustomAfterFile) files.add(controlledCustomAfterFile);
    if (browserOpen) {
      for (const pair of filteredBrowserPairs) {
        files.add(pair.beforeFile);
      }
    }
    return [...files].filter(Boolean);
  }, [
    activePair.beforeFile,
    activePair.afterFile,
    beforeFile,
    afterFile,
    beforeAlternates,
    afterAlternates,
    controlledCustomBeforeFile,
    controlledCustomAfterFile,
    browserOpen,
    filteredBrowserPairs,
  ]);

  useEffect(() => {
    const missing = activeShardFiles.filter(
      (file) => !shardedPlates.has(file) && !getCachedComparisonPlate(file)
    );
    if (missing.length === 0) return;
    let active = true;
    void loadComparisonPlatesByFiles(missing)
      .then((loaded) => {
        if (!active || loaded.size === 0) return;
        setShardedPlates((prev) => {
          const next = new Map(prev);
          for (const [k, v] of loaded.entries()) {
            next.set(k, v);
          }
          return next;
        });
      })
      .catch(() => {
        // Non-fatal: fallback metadata remains usable
      });
    return () => {
      active = false;
    };
  }, [activeShardFiles, shardedPlates]);

  const needsFullGallery =
    isCustomMode ||
    customPickerOpen ||
    Boolean(
      controlledCustomBeforeFile &&
        !shardedPlates.has(controlledCustomBeforeFile) &&
        !getCachedComparisonPlate(controlledCustomBeforeFile)
    ) ||
    Boolean(
      controlledCustomAfterFile &&
        !shardedPlates.has(controlledCustomAfterFile) &&
        !getCachedComparisonPlate(controlledCustomAfterFile)
    );

  useEffect(() => {
    if (!needsFullGallery || lazyGallery) return;
    let active = true;
    void import('../data/galleryData')
      .then((mod) => {
        if (active) {
          setLazyGallery({ items: mod.GALLERY_ITEMS, byFile: mod.GALLERY_BY_FILE });
        }
      })
      .catch(() => {
        // Non-fatal: curated comparison plates remain usable
      });
    return () => {
      active = false;
    };
  }, [needsFullGallery, lazyGallery]);

  const beforeItem = resolvePlate(beforeFile) ?? resolvePlate(activePair.beforeFile);
  const afterItem = resolvePlate(afterFile) ?? resolvePlate(activePair.afterFile);

  const stageAspect = useMemo(
    () => computeComparisonStageAspect(beforeItem?.variant, afterItem?.variant),
    [beforeItem?.variant, afterItem?.variant]
  );

  const prevPlateVariantsRef = useRef({
    before: beforeItem?.variant,
    after: afterItem?.variant,
  });
  useEffect(() => {
    if (
      prevPlateVariantsRef.current.before === beforeItem?.variant &&
      prevPlateVariantsRef.current.after === afterItem?.variant
    ) {
      return;
    }
    prevPlateVariantsRef.current = {
      before: beforeItem?.variant,
      after: afterItem?.variant,
    };
    const nextAspect = computeComparisonStageAspect(beforeItem?.variant, afterItem?.variant);
    const nextFit = getDefaultPlateFit(beforeItem?.variant, afterItem?.variant, nextAspect);
    setPlateFit((prev) => (prev === nextFit ? prev : nextFit));
  }, [beforeItem?.variant, afterItem?.variant]);

  const stageWidthStyle = useMemo(
    () => ({
      maxWidth: `calc(${COMPARE_STAGE_HEIGHT_CAP_CSS} * ${stageAspect})`,
    }),
    [stageAspect]
  );

  const stageBoundsStyle = useMemo(
    () => ({
      aspectRatio: String(stageAspect),
      maxWidth: `calc(${COMPARE_STAGE_HEIGHT_CAP_CSS} * ${stageAspect})`,
    }),
    [stageAspect]
  );

  const beforeDisplayLabel =
    beforeFile === activePair.beforeFile
      ? activePair.beforeLabel
      : (beforeItem?.date ?? activePair.beforeLabel);
  const afterDisplayLabel =
    afterFile === activePair.afterFile
      ? activePair.afterLabel
      : (afterItem?.date ?? activePair.afterLabel);

  const plateFitClass = plateFit === 'contain' ? 'object-contain' : 'object-cover';

  const handleCopyComparisonLink = useCallback(async () => {
    const includePosition = mode === 'wipe' || mode === 'fade';
    const currentPos = mode === 'fade' ? fadeOpacity : sliderPos;
    const cpos = includePosition && currentPos !== 50 ? currentPos : undefined;
    const hash = isCustomMode
      ? buildHashState({
          tab: 'gallery',
          cat: 'All',
          img: null,
          compare: 'custom',
          cmode: mode !== 'wipe' ? mode : undefined,
          cb: beforeFile,
          ca: afterFile,
          cpos,
        })
      : buildHashState({
          tab: 'gallery',
          cat: 'All',
          img: null,
          compare: activePair.id,
          cmode: mode !== 'wipe' ? mode : undefined,
          cb: Math.max(0, beforeAlternates.indexOf(beforeFile)) || undefined,
          ca: Math.max(0, afterAlternates.indexOf(afterFile)) || undefined,
          cpos,
        });
    const base =
      typeof window !== 'undefined'
        ? `${window.location.origin}${window.location.pathname}${window.location.search}`
        : '';
    await copyComparisonLink(`${base}${hash}`);
  }, [
    copyComparisonLink,
    isCustomMode,
    activePair.id,
    mode,
    fadeOpacity,
    sliderPos,
    beforeAlternates,
    afterAlternates,
    beforeFile,
    afterFile,
  ]);

  const savedComparisonId = isCustomMode
    ? buildCustomComparisonId(beforeFile, afterFile)
    : activePair.id;
  const isSaved = isComparisonSaved(savedComparisonId);
  const linkedTimelineEventId = resolveLinkedTimelineEventId(activePair, beforeItem?.date);
  const linkedStoryId =
    activePair.storyId ??
    activePair.storyIds?.[0] ??
    (activePair.landmarkId ? STORY_IDS_BY_LANDMARK_ID.get(activePair.landmarkId)?.[0] : undefined);

  const getStageDimensions = useCallback(() => {
    const el = mode === 'wipe' ? wipeStageRef.current : activeStageRef.current;
    const rect = el?.getBoundingClientRect();
    return {
      width: rect?.width || 640,
      height: rect?.height || 480,
    };
  }, [mode]);

  const updateScale = useCallback(
    (nextRaw: number, cachedStageDims?: { width: number; height: number }) => {
      const nextScale = clampLightboxScale(nextRaw);
      scaleRef.current = nextScale;
      setScale(nextScale);
      if (nextScale <= LIGHTBOX_MIN_SCALE) {
        setPan((prev) => (prev.x === 0 && prev.y === 0 ? prev : { x: 0, y: 0 }));
      } else {
        const { width, height } = cachedStageDims ?? getStageDimensions();
        setPan((prev) => clampLightboxPan(prev, nextScale, width, height));
      }
    },
    [getStageDimensions]
  );

  const scheduleScaleCommit = useCallback(
    (nextRaw: number, cachedStageDims?: { width: number; height: number }) => {
      const nextScale = clampLightboxScale(nextRaw);
      pendingScaleRef.current = nextScale;
      if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
        if (zoomRafIdRef.current === null) {
          zoomRafIdRef.current = window.requestAnimationFrame(() => {
            zoomRafIdRef.current = null;
            const target = pendingScaleRef.current;
            pendingScaleRef.current = null;
            if (target !== null) {
              updateScale(target, pinchStageRectRef.current ?? cachedStageDims);
            }
          });
        }
      } else {
        pendingScaleRef.current = null;
        updateScale(nextScale, cachedStageDims);
      }
    },
    [updateScale]
  );

  const handleZoomIn = useCallback(() => {
    cancelZoomRaf();
    pendingScaleRef.current = null;
    updateScale(stepLightboxZoom(scale, 'in'));
  }, [scale, updateScale, cancelZoomRaf]);

  const handleZoomOut = useCallback(() => {
    cancelZoomRaf();
    pendingScaleRef.current = null;
    updateScale(stepLightboxZoom(scale, 'out'));
  }, [scale, updateScale, cancelZoomRaf]);

  const handleZoomReset = useCallback(() => {
    cancelZoomRaf();
    pendingScaleRef.current = null;
    scaleRef.current = LIGHTBOX_MIN_SCALE;
    setScale(LIGHTBOX_MIN_SCALE);
    setPan((prev) => (prev.x === 0 && prev.y === 0 ? prev : { x: 0, y: 0 }));
  }, [cancelZoomRaf]);

  const handleStageDoubleClick = useCallback(() => {
    if (scale > LIGHTBOX_MIN_SCALE) {
      handleZoomReset();
    } else {
      cancelZoomRaf();
      pendingScaleRef.current = null;
      updateScale(2);
    }
  }, [scale, handleZoomReset, updateScale, cancelZoomRaf]);

  const scaleRef = useRef(scale);
  scaleRef.current = scale;
  const scheduleScaleCommitRef = useRef(scheduleScaleCommit);
  scheduleScaleCommitRef.current = scheduleScaleCommit;

  // Attach native non-passive wheel listeners to every active stage element so zooming suppresses page scroll
  // biome-ignore lint/correctness/useExhaustiveDependencies: re-attach listeners when active mode or pair mounts new stage refs
  useEffect(() => {
    const stages = [wipeStageRef.current, activeStageRef.current, secondaryStageRef.current].filter(
      (el): el is HTMLDivElement => Boolean(el)
    );
    if (stages.length === 0) return;

    const handleNativeWheel = (event: WheelEvent) => {
      const currentScale = pendingScaleRef.current ?? scaleRef.current;
      if (!event.ctrlKey && !event.metaKey && currentScale <= LIGHTBOX_MIN_SCALE) return;
      event.preventDefault();
      const direction = event.deltaY < 0 ? 'in' : 'out';
      scheduleScaleCommitRef.current(stepLightboxZoom(currentScale, direction));
    };

    for (const stage of stages) {
      stage.addEventListener('wheel', handleNativeWheel, { passive: false });
    }
    return () => {
      for (const stage of stages) {
        stage.removeEventListener('wheel', handleNativeWheel);
      }
    };
  }, [mode, activePair.id]);

  const computeWipePercent = useCallback((clientX: number): number | null => {
    const rect = wipeDragRectRef.current ?? wipeStageRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return null;
    return clampPercent(((clientX - rect.left) / rect.width) * 100);
  }, []);

  const commitWipePercent = useCallback(
    (pct: number) => {
      cancelWipeRaf();
      pendingPercentRef.current = pct;
      applyWipeDomPercent(pct);
      setSliderPos(pct);
      onComparePositionChange?.(pct);
    },
    [applyWipeDomPercent, cancelWipeRaf, onComparePositionChange]
  );

  const startWipeDrag = useCallback(
    (event: ReactPointerEvent<HTMLElement>) => {
      event.preventDefault();
      event.stopPropagation();
      const stage = wipeStageRef.current;
      if (stage) {
        const rect = stage.getBoundingClientRect();
        wipeDragRectRef.current = { left: rect.left, width: rect.width };
      }
      wipeDragActiveRef.current = true;
      event.currentTarget.setPointerCapture?.(event.pointerId);
      const pct = computeWipePercent(event.clientX);
      if (pct !== null) {
        pendingPercentRef.current = pct;
        applyWipeDomPercent(pct);
      }
    },
    [computeWipePercent, applyWipeDomPercent]
  );

  const moveWipeDrag = useCallback(
    (event: ReactPointerEvent<HTMLElement>) => {
      if (!wipeDragActiveRef.current) return;
      event.preventDefault();
      event.stopPropagation();
      const pct = computeWipePercent(event.clientX);
      if (pct === null) return;
      scheduleWipeDomPercent(pct);
    },
    [computeWipePercent, scheduleWipeDomPercent]
  );

  const endWipeDrag = useCallback(
    (event: ReactPointerEvent<HTMLElement>) => {
      if (!wipeDragActiveRef.current) return;
      wipeDragActiveRef.current = false;
      wipeDragRectRef.current = null;
      cancelWipeRaf();
      event.currentTarget.releasePointerCapture?.(event.pointerId);
      const finalPct = pendingPercentRef.current;
      applyWipeDomPercent(finalPct);
      setSliderPos(finalPct);
      onComparePositionChange?.(finalPct);
    },
    [applyWipeDomPercent, cancelWipeRaf, onComparePositionChange]
  );

  const schedulePanDomTransform = useCallback(
    (nextPan: LightboxPan) => {
      pendingPanRef.current = nextPan;
      if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
        if (panRafIdRef.current === null) {
          panRafIdRef.current = window.requestAnimationFrame(() => {
            panRafIdRef.current = null;
            applyPanDomTransform(pendingPanRef.current, scaleRef.current);
          });
        }
      } else {
        applyPanDomTransform(nextPan, scaleRef.current);
      }
    },
    [applyPanDomTransform]
  );

  const startPanDrag = useCallback(
    (event: ReactPointerEvent<HTMLElement>) => {
      if (scale <= LIGHTBOX_MIN_SCALE) return false;
      const rect = event.currentTarget.getBoundingClientRect();
      pendingPanRef.current = pan;
      panDragRef.current = {
        active: true,
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        originX: pan.x,
        originY: pan.y,
        moved: false,
        stageWidth: rect.width || 640,
        stageHeight: rect.height || 480,
      };
      setIsPanning(true);
      event.currentTarget.setPointerCapture?.(event.pointerId);
      return true;
    },
    [scale, pan]
  );

  const movePanDrag = useCallback(
    (event: ReactPointerEvent<HTMLElement>) => {
      const drag = panDragRef.current;
      if (!drag?.active) return;
      const dx = event.clientX - drag.startX;
      const dy = event.clientY - drag.startY;
      if (Math.hypot(dx, dy) > 4) {
        drag.moved = true;
      }
      const nextPan = clampLightboxPan(
        { x: drag.originX + dx, y: drag.originY + dy },
        scale,
        drag.stageWidth,
        drag.stageHeight
      );
      schedulePanDomTransform(nextPan);
    },
    [scale, schedulePanDomTransform]
  );

  const endPanDrag = useCallback(
    (event: ReactPointerEvent<HTMLElement>) => {
      const drag = panDragRef.current;
      if (!drag?.active) return;
      panDragRef.current = null;
      cancelPanRaf();
      const finalPan = pendingPanRef.current;
      applyPanDomTransform(finalPan, scaleRef.current);
      setPan(finalPan);
      setIsPanning(false);
      event.currentTarget.releasePointerCapture?.(event.pointerId);
    },
    [applyPanDomTransform, cancelPanRaf]
  );

  const handleWipeStagePointerDown = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (pinchStartDistRef.current !== null) return;
      if (scale > LIGHTBOX_MIN_SCALE) {
        event.preventDefault();
        startPanDrag(event);
        return;
      }
      startWipeDrag(event);
    },
    [scale, startPanDrag, startWipeDrag]
  );

  const handleStageTouchStart = useCallback(
    (event: ReactTouchEvent<HTMLDivElement>) => {
      if (event.touches.length === 2) {
        // Cancel any active single-finger wipe or pan drag when a 2nd finger joins
        if (wipeDragActiveRef.current) {
          wipeDragActiveRef.current = false;
          wipeDragRectRef.current = null;
          cancelWipeRaf();
        }
        if (panDragRef.current?.active) {
          panDragRef.current = null;
          cancelPanRaf();
          setPan(pendingPanRef.current);
          setIsPanning(false);
        }
        lastTouchTapRef.current = null;
        const dx = event.touches[0].clientX - event.touches[1].clientX;
        const dy = event.touches[0].clientY - event.touches[1].clientY;
        const dist = Math.hypot(dx, dy);
        if (dist > 0) {
          pinchStartDistRef.current = dist;
          pinchStartScaleRef.current = pendingScaleRef.current ?? scaleRef.current;
          pinchStageRectRef.current = getStageDimensions();
        }
        return;
      }

      if (event.touches.length === 1) {
        const touch = event.touches[0];
        const now = Date.now();
        const prev = lastTouchTapRef.current;
        if (
          prev &&
          now - prev.time <= 300 &&
          Math.hypot(touch.clientX - prev.x, touch.clientY - prev.y) <= 36
        ) {
          lastTouchTapRef.current = null;
          if (wipeDragActiveRef.current) {
            wipeDragActiveRef.current = false;
            wipeDragRectRef.current = null;
            cancelWipeRaf();
          }
          handleStageDoubleClick();
        } else {
          lastTouchTapRef.current = { time: now, x: touch.clientX, y: touch.clientY };
        }
      }
    },
    [cancelPanRaf, cancelWipeRaf, getStageDimensions, handleStageDoubleClick]
  );

  const handleStageTouchMove = useCallback(
    (event: ReactTouchEvent<HTMLDivElement>) => {
      if (event.touches.length === 2 && pinchStartDistRef.current !== null) {
        const dx = event.touches[0].clientX - event.touches[1].clientX;
        const dy = event.touches[0].clientY - event.touches[1].clientY;
        const dist = Math.hypot(dx, dy);
        if (dist > 0) {
          scheduleScaleCommit(
            (pinchStartScaleRef.current * dist) / pinchStartDistRef.current,
            pinchStageRectRef.current ?? undefined
          );
        }
      }
    },
    [scheduleScaleCommit]
  );

  const handleStageTouchEnd = useCallback(
    (event: ReactTouchEvent<HTMLDivElement>) => {
      if (event.touches.length < 2) {
        if (pendingScaleRef.current !== null) {
          const finalScale = pendingScaleRef.current;
          cancelZoomRaf();
          pendingScaleRef.current = null;
          updateScale(finalScale, pinchStageRectRef.current ?? undefined);
        }
        pinchStartDistRef.current = null;
        pinchStageRectRef.current = null;
      }
    },
    [cancelZoomRaf, updateScale]
  );

  const handleStageKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLDivElement>) => {
      if (isEditableTarget(event.target)) return;
      const zoomAction = getLightboxZoomAction(event.nativeEvent, true);
      if (zoomAction === 'in') {
        event.preventDefault();
        handleZoomIn();
        return;
      }
      if (zoomAction === 'out') {
        event.preventDefault();
        handleZoomOut();
        return;
      }
      if (zoomAction === 'reset') {
        event.preventDefault();
        handleZoomReset();
        return;
      }

      if (scale <= LIGHTBOX_MIN_SCALE) return;
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.target !== event.currentTarget) return;

      const PAN_STEP_PX = 60;
      const { width, height } = getStageDimensions();
      if (event.key === 'ArrowUp') {
        event.preventDefault();
        setPan((prev) =>
          clampLightboxPan({ x: prev.x, y: prev.y + PAN_STEP_PX }, scale, width, height)
        );
      } else if (event.key === 'ArrowDown') {
        event.preventDefault();
        setPan((prev) =>
          clampLightboxPan({ x: prev.x, y: prev.y - PAN_STEP_PX }, scale, width, height)
        );
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        setPan((prev) =>
          clampLightboxPan({ x: prev.x + PAN_STEP_PX, y: prev.y }, scale, width, height)
        );
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        setPan((prev) =>
          clampLightboxPan({ x: prev.x - PAN_STEP_PX, y: prev.y }, scale, width, height)
        );
      } else if (event.key === 'Home') {
        event.preventDefault();
        setPan({ x: 0, y: 0 });
      }
    },
    [scale, getStageDimensions, handleZoomIn, handleZoomOut, handleZoomReset]
  );

  const handleWipeStagePointerMove = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (panDragRef.current?.active) {
        event.preventDefault();
        movePanDrag(event);
        return;
      }
      moveWipeDrag(event);
    },
    [movePanDrag, moveWipeDrag]
  );

  const handleWipeStagePointerUp = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (panDragRef.current?.active) {
        endPanDrag(event);
        return;
      }
      endWipeDrag(event);
    },
    [endPanDrag, endWipeDrag]
  );

  const handleSliderKeyDown = (event: ReactKeyboardEvent<HTMLElement>) => {
    const current = pendingPercentRef.current;
    if (event.key === 'Home') {
      event.preventDefault();
      commitWipePercent(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      commitWipePercent(100);
    } else if (event.key === 'PageUp') {
      event.preventDefault();
      commitWipePercent(clampPercent(current + 10));
    } else if (event.key === 'PageDown') {
      event.preventDefault();
      commitWipePercent(clampPercent(current - 10));
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
      event.preventDefault();
      commitWipePercent(clampPercent(current - (event.currentTarget.tagName === 'INPUT' ? 1 : 5)));
    } else if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
      event.preventDefault();
      commitWipePercent(clampPercent(current + (event.currentTarget.tagName === 'INPUT' ? 1 : 5)));
    }
  };

  const handleFadeSliderKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    const current = pendingFadeOpacityRef.current;
    if (event.key === 'Home') {
      event.preventDefault();
      commitFadePercent(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      commitFadePercent(100);
    } else if (event.key === 'PageUp') {
      event.preventDefault();
      commitFadePercent(clampPercent(current + 10));
    } else if (event.key === 'PageDown') {
      event.preventDefault();
      commitFadePercent(clampPercent(current - 10));
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
      event.preventDefault();
      commitFadePercent(clampPercent(current - 1));
    } else if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
      event.preventDefault();
      commitFadePercent(clampPercent(current + 1));
    }
  };

  const handlePrevPair = useCallback(() => {
    if (isCustomMode || activeIndex <= 0) return;
    onSelectPair(COMPARISON_PAIRS[activeIndex - 1].id);
  }, [isCustomMode, activeIndex, onSelectPair]);

  const handleNextPair = useCallback(() => {
    if (isCustomMode || activeIndex < 0 || activeIndex >= COMPARISON_PAIRS.length - 1) return;
    onSelectPair(COMPARISON_PAIRS[activeIndex + 1].id);
  }, [isCustomMode, activeIndex, onSelectPair]);

  const handleSelectorBarKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLDivElement>) => {
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        handlePrevPair();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        handleNextPair();
      }
    },
    [handlePrevPair, handleNextPair]
  );

  const imageTransformStyle = useMemo(
    () => ({
      transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${scale})`,
      transformOrigin: 'center center',
      transition: isPanning ? 'none' : 'transform 140ms ease-out',
    }),
    [pan.x, pan.y, scale, isPanning]
  );

  const isZoomed = scale > LIGHTBOX_MIN_SCALE;
  const panCursorClass = isZoomed ? (isPanning ? 'cursor-grabbing' : 'cursor-grab') : '';
  const panStageInteractionProps = {
    onPointerDown: startPanDrag,
    onPointerMove: movePanDrag,
    onPointerUp: endPanDrag,
    onPointerCancel: endPanDrag,
    onTouchStart: handleStageTouchStart,
    onTouchMove: handleStageTouchMove,
    onTouchEnd: handleStageTouchEnd,
    onTouchCancel: handleStageTouchEnd,
    onKeyDown: handleStageKeyDown,
    onDoubleClick: handleStageDoubleClick,
  };
  const panStageTouchClass = `${isZoomed ? 'touch-none' : 'touch-pan-y'} ${panCursorClass}`;
  const showCompactControlsInMore =
    moreMenuOpen &&
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(max-width: 767px)').matches;

  return (
    <div className="space-y-2">
      {/* Compact Consolidated View Switcher, Site Selector & Mode/Framing/Zoom Toolbar */}
      <div
        data-testid="comparison-compact-toolbar"
        className="bg-card-surface rounded-2xl border border-border-hairline px-2 sm:px-3 py-1.5 sm:py-2 shadow-card space-y-1.5 xl:space-y-0"
      >
        <h3 className="sr-only">
          {isCustomMode
            ? 'Then & Now Custom Two-Plate Comparison'
            : `Then & Now Location Comparisons (${activeIndex + 1} of ${totalPairs})`}
        </h3>

        <div className="print-hidden flex flex-wrap xl:flex-nowrap items-center justify-between gap-1.5 sm:gap-2 max-w-full">
          {viewModeSwitcher && (
            <div className="w-full sm:w-auto xl:shrink-0">{viewModeSwitcher}</div>
          )}

          {/* Inline Site Switcher Bar (Previous / Counter / Jump Select / Next) */}
          {/* biome-ignore lint/a11y/noStaticElementInteractions: ArrowLeft/ArrowRight site stepping on selector bar ignoring inputs */}
          <div
            onKeyDown={handleSelectorBarKeyDown}
            className="flex items-center gap-1 min-w-0 w-full md:w-auto md:flex-1 overflow-hidden"
          >
            <button
              type="button"
              onClick={handlePrevPair}
              disabled={isCustomMode || activeIndex === 0}
              aria-label="Previous comparison site"
              className="inline-flex items-center justify-center gap-1 px-2 min-h-[44px] min-w-[44px] sm:min-h-[34px] sm:min-w-[34px] rounded-xl bg-paper-bg border border-control-border text-xs font-semibold text-ink-primary hover:bg-surface-muted disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shrink-0"
            >
              <ChevronLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline xl:hidden">Previous</span>
            </button>

            <span
              data-testid="comparison-site-counter"
              className="px-2 py-1 rounded-lg bg-paper-bg border border-border-hairline text-xs font-mono-ref font-semibold text-ink-secondary tabular-nums whitespace-nowrap shrink-0"
            >
              {isCustomMode ? 'Custom' : `${activeIndex + 1} / ${totalPairs}`}
            </span>

            <label htmlFor="comparison-site-select" className="sr-only">
              Jump to Bucknall comparison site
            </label>
            <select
              id="comparison-site-select"
              value={activePair.id}
              onChange={(e) => onSelectPair(e.target.value)}
              className="flex-1 min-w-0 min-h-[44px] sm:min-h-[34px] px-2 py-1 rounded-xl bg-paper-bg border border-control-border text-xs font-semibold text-ink-primary cursor-pointer truncate"
            >
              <option value="custom">Custom Two-Plate Comparison (Any 2 Plates)</option>
              {COMPARISON_PAIRS.map((pair, idx) => (
                <option key={pair.id} value={pair.id}>
                  {idx + 1}. {pair.title}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleNextPair}
              disabled={isCustomMode || activeIndex === totalPairs - 1}
              aria-label="Next comparison site"
              className="inline-flex items-center justify-center gap-1 px-2 min-h-[44px] min-w-[44px] sm:min-h-[34px] sm:min-w-[34px] rounded-xl bg-paper-bg border border-control-border text-xs font-semibold text-ink-primary hover:bg-surface-muted disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shrink-0"
            >
              <span className="hidden sm:inline xl:hidden">Next</span>
              <ChevronRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
          </div>

          <div
            data-testid="comparison-mode-actions-row"
            className="flex items-center justify-between md:justify-end gap-1.5 w-full md:w-auto xl:shrink-0 max-w-full"
          >
            {/* Mode Toggle */}
            {/* biome-ignore lint/a11y/useSemanticElements: segmented mode switcher uses ARIA group */}
            <div
              className="inline-flex items-center gap-0.5 rounded-xl bg-surface-muted p-0.5 border border-border-hairline min-w-0"
              role="group"
              aria-label="Comparison display mode"
            >
              {(
                [
                  {
                    id: 'wipe',
                    label: 'Wipe Slider',
                    shortLabel: 'Wipe',
                    icon: SquareAxisVertical,
                  },
                  { id: 'fade', label: 'Fade', shortLabel: 'Fade', icon: Blend },
                  {
                    id: 'side-by-side',
                    label: 'Side-by-Side',
                    shortLabel: 'Side',
                    icon: Columns2,
                  },
                  { id: 'toggle', label: 'Toggle', shortLabel: 'Toggle', icon: Layers },
                ] as const
              ).map((opt) => {
                const Icon = opt.icon;
                const active = mode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    aria-label={opt.id === 'side-by-side' ? opt.label : undefined}
                    onClick={() => setMode(opt.id)}
                    className={`inline-flex items-center gap-1 px-2 py-1 min-h-[44px] sm:min-h-[32px] rounded-lg text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-ink-primary text-scrim-espresso'
                        : 'text-ink-primary hover:bg-card-surface/70'
                    }`}
                  >
                    <Icon
                      className="hidden 2xl:inline-block w-3.5 h-3.5 shrink-0"
                      aria-hidden="true"
                    />
                    {opt.id === 'side-by-side' ? (
                      <span>
                        Side<span className="sr-only sm:not-sr-only">-by-Side</span>
                      </span>
                    ) : opt.id === 'wipe' ? (
                      <>
                        <span className="hidden 2xl:inline">{opt.label}</span>
                        <span className="2xl:hidden">{opt.shortLabel}</span>
                      </>
                    ) : (
                      <span>{opt.label}</span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Inline Swap Then/Now Button (desktop >= md; moved into More on mobile) */}
            <button
              type="button"
              data-testid="comparison-swap-plates"
              onClick={handleSwapPlates}
              disabled={!beforeFile || !afterFile || beforeFile === afterFile}
              aria-label="Swap Then and Now plates"
              title="Swap Then and Now plates"
              className="hidden md:inline-flex items-center gap-1 px-2 py-1 min-h-[34px] rounded-xl bg-paper-bg border border-control-border text-xs font-semibold text-ink-primary hover:bg-surface-muted disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors shrink-0"
            >
              <ArrowLeftRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden 2xl:inline">Swap</span>
            </button>

            {/* Compact Synchronized Zoom Controls (desktop >= md; moved into More on mobile) */}
            {/* biome-ignore lint/a11y/useSemanticElements: zoom controls use ARIA group */}
            <div
              className="hidden md:inline-flex items-center gap-0.5 rounded-xl bg-paper-bg p-0.5 border border-control-border shrink-0"
              role="group"
              aria-label="Synchronized comparison zoom controls"
            >
              <button
                type="button"
                onClick={handleZoomOut}
                disabled={scale <= LIGHTBOX_MIN_SCALE}
                aria-label="Zoom out comparison"
                className="inline-flex items-center justify-center min-w-[30px] min-h-[30px] rounded-lg text-ink-primary hover:bg-surface-muted disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
              >
                <ZoomOut className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleZoomReset}
                disabled={!isZoomed}
                className="inline-flex items-center gap-1 px-1 min-h-[30px] rounded-lg text-xs font-mono-ref font-semibold text-ink-primary hover:bg-surface-muted disabled:opacity-60 cursor-pointer tabular-nums transition-colors"
              >
                {isZoomed && <RotateCcw className="w-3 h-3" aria-hidden="true" />}
                <span>{Math.round(scale * 100)}%</span>
                <span className="sr-only">, reset comparison zoom</span>
              </button>
              <button
                type="button"
                onClick={handleZoomIn}
                disabled={scale >= LIGHTBOX_MAX_SCALE}
                aria-label="Zoom in comparison"
                className="inline-flex items-center justify-center min-w-[30px] min-h-[30px] rounded-lg text-ink-primary hover:bg-surface-muted disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
              >
                <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="relative shrink-0" ref={moreMenuRef}>
              <button
                ref={moreMenuTriggerRef}
                type="button"
                aria-expanded={moreMenuOpen}
                aria-controls="comparison-more-menu"
                onClick={() => setMoreMenuOpen((prev) => !prev)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 min-h-[44px] sm:min-h-[34px] rounded-xl border text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                  moreMenuOpen || browserOpen
                    ? 'bg-blue-brick text-scrim-espresso border-blue-brick'
                    : 'bg-paper-bg text-ink-primary border-control-border hover:bg-surface-muted'
                }`}
              >
                <Ellipsis className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>More</span>
              </button>

              {moreMenuOpen && (
                <section
                  ref={moreMenuPanelRef}
                  id="comparison-more-menu"
                  aria-label="More comparison controls"
                  className="popover-reveal absolute right-0 top-full mt-1.5 z-30 w-64 max-w-[calc(100vw-2rem)] rounded-xl bg-card-surface border border-control-border shadow-floating p-2.5 space-y-2"
                >
                  {showCompactControlsInMore && (
                    <div className="md:hidden space-y-2 pb-2 border-b border-border-hairline">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-ink-secondary">Zoom</span>
                        {/* biome-ignore lint/a11y/useSemanticElements: zoom controls use ARIA group */}
                        <div
                          className="inline-flex items-center gap-0.5 rounded-lg bg-paper-bg p-0.5 border border-border-hairline"
                          role="group"
                          aria-label="Synchronized comparison zoom controls"
                        >
                          <button
                            type="button"
                            onClick={handleZoomOut}
                            disabled={scale <= LIGHTBOX_MIN_SCALE}
                            aria-label="Zoom out comparison"
                            className="inline-flex items-center justify-center min-w-[36px] min-h-[36px] rounded-md text-ink-primary hover:bg-surface-muted disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
                          >
                            <ZoomOut className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={handleZoomReset}
                            disabled={!isZoomed}
                            className="inline-flex items-center gap-1 px-1.5 min-h-[36px] rounded-md text-xs font-mono-ref font-semibold text-ink-primary hover:bg-surface-muted disabled:opacity-60 cursor-pointer tabular-nums transition-colors"
                          >
                            {isZoomed && <RotateCcw className="w-3 h-3" aria-hidden="true" />}
                            <span>{Math.round(scale * 100)}%</span>
                            <span className="sr-only">, reset comparison zoom</span>
                          </button>
                          <button
                            type="button"
                            onClick={handleZoomIn}
                            disabled={scale >= LIGHTBOX_MAX_SCALE}
                            aria-label="Zoom in comparison"
                            className="inline-flex items-center justify-center min-w-[36px] min-h-[36px] rounded-md text-ink-primary hover:bg-surface-muted disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
                          >
                            <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={handleSwapPlates}
                        disabled={!beforeFile || !afterFile || beforeFile === afterFile}
                        aria-label="Swap Then and Now plates"
                        className="w-full flex items-center gap-2 px-2.5 py-2 min-h-[44px] rounded-lg bg-paper-bg border border-control-border text-xs font-semibold text-ink-primary hover:bg-surface-muted disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors text-left"
                      >
                        <ArrowLeftRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>Swap Then &amp; Now plates</span>
                      </button>
                    </div>
                  )}
                  {(mode === 'wipe' || mode === 'fade') && (
                    <div className="flex items-center justify-between gap-2 pb-2 border-b border-border-hairline">
                      <span className="text-xs font-semibold text-ink-secondary">Framing</span>
                      {/* biome-ignore lint/a11y/useSemanticElements: framing toggle uses ARIA group */}
                      <div
                        className="inline-flex items-center gap-0.5 rounded-lg bg-paper-bg p-0.5 border border-border-hairline"
                        role="group"
                        aria-label="Comparison plate framing"
                      >
                        <button
                          type="button"
                          aria-pressed={plateFit === 'contain'}
                          onClick={() => setPlateFit('contain')}
                          className={`px-2.5 min-h-[32px] rounded-md text-xs font-semibold cursor-pointer transition-colors ${
                            plateFit === 'contain'
                              ? 'bg-blue-brick text-scrim-espresso'
                              : 'text-ink-primary hover:bg-surface-muted'
                          }`}
                        >
                          Fit
                        </button>
                        <button
                          type="button"
                          aria-pressed={plateFit === 'cover'}
                          onClick={() => setPlateFit('cover')}
                          className={`px-2.5 min-h-[32px] rounded-md text-xs font-semibold cursor-pointer transition-colors ${
                            plateFit === 'cover'
                              ? 'bg-blue-brick text-scrim-espresso'
                              : 'text-ink-primary hover:bg-surface-muted'
                          }`}
                        >
                          Fill
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="space-y-0.5">
                    <button
                      type="button"
                      aria-pressed={isSaved}
                      onClick={() => toggleComparison(savedComparisonId)}
                      className={`w-full flex items-center gap-2 px-2.5 py-2 min-h-[36px] rounded-lg text-xs font-semibold cursor-pointer transition-colors text-left ${
                        isSaved
                          ? 'bg-potteries-brick text-scrim-espresso'
                          : 'text-ink-primary hover:bg-surface-muted'
                      }`}
                    >
                      <Bookmark className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{isSaved ? 'Saved' : 'Save'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleCopyComparisonLink()}
                      className={`w-full flex items-center gap-2 px-2.5 py-2 min-h-[36px] rounded-lg text-xs font-semibold cursor-pointer transition-colors text-left ${
                        copiedLink
                          ? 'bg-[#2B593F] text-white'
                          : 'text-ink-primary hover:bg-surface-muted'
                      }`}
                    >
                      {copiedLink ? (
                        <>
                          <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <LinkHorizontal className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>Copy link</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      aria-expanded={browserOpen}
                      aria-controls="comparison-site-browser"
                      onClick={() => {
                        setBrowserOpen((prev) => !prev);
                        setMoreMenuOpen(false);
                      }}
                      className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 min-h-[36px] rounded-lg text-xs font-semibold cursor-pointer transition-colors text-left ${
                        browserOpen
                          ? 'bg-blue-brick text-scrim-espresso'
                          : 'text-ink-primary hover:bg-surface-muted'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2">
                        <Grid2x2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>Browse all {totalPairs} sites</span>
                      </span>
                      <ChevronDown
                        className={getRotatingChevronClass(browserOpen)}
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                </section>
              )}
            </div>
          </div>
        </div>

        {/* Collapsible Visual Site Browser Panel */}
        {browserOpen && (
          <div
            id="comparison-site-browser"
            data-testid="comparison-site-browser"
            className="print-hidden view-reveal mt-2.5 pt-2.5 border-t border-border-hairline space-y-2.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <SearchInput
                id="comparison-browser-search"
                label="Filter comparison sites by title, location, or notes"
                value={browserQuery}
                onChange={setBrowserQuery}
                placeholder={`Filter all ${totalPairs} sites…`}
                clearLabel="Clear comparison site filter"
                widthClass="flex-1 min-w-0 sm:max-w-sm"
                variant="editorial"
              />
              <span className="text-xs font-mono-ref text-ink-secondary tabular-nums">
                Showing {filteredBrowserPairs.length} of {totalPairs} sites
              </span>
            </div>

            {filteredBrowserPairs.length === 0 ? (
              <div className="rounded-xl bg-paper-bg border border-border-hairline p-4 text-center space-y-2">
                <p className="text-xs text-ink-secondary">
                  No comparison sites match &ldquo;{browserQuery}&rdquo;.
                </p>
                <button
                  type="button"
                  onClick={() => setBrowserQuery('')}
                  className="inline-flex items-center justify-center px-3 py-1.5 min-h-[44px] sm:min-h-[34px] rounded-lg bg-card-surface border border-control-border text-xs font-semibold text-potteries-brick hover:bg-surface-muted transition-colors cursor-pointer"
                >
                  Reset site search
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-80 overflow-y-auto pr-0.5">
                {filteredBrowserPairs.map((pair) => {
                  const pairIdx = COMPARISON_PAIR_INDEX_BY_ID.get(pair.id) ?? 0;
                  const isCurrent = pair.id === activePair.id;
                  const thumbItem =
                    shardedPlates.get(pair.beforeFile) ?? getCachedComparisonPlate(pair.beforeFile);
                  return (
                    <button
                      key={pair.id}
                      type="button"
                      aria-current={isCurrent ? 'true' : undefined}
                      onClick={() => {
                        onSelectPair(pair.id);
                        setBrowserOpen(false);
                      }}
                      className={`text-left flex items-start gap-2.5 p-2 min-h-[44px] rounded-xl border transition-colors cursor-pointer ${
                        isCurrent
                          ? 'bg-potteries-brick/10 border-potteries-brick ring-1 ring-potteries-brick'
                          : 'bg-paper-bg/70 border-control-border hover:border-potteries-brick hover:bg-surface-muted'
                      }`}
                    >
                      {thumbItem ? (
                        <ArchivalThumbnail
                          file={thumbItem.file}
                          alt={thumbItem.alt}
                          variant={thumbItem.variant}
                          sizes="64px"
                          width={64}
                          height={48}
                          tone="light"
                          loading="lazy"
                          className="w-16 h-12 rounded-lg"
                        />
                      ) : (
                        <span className="w-16 h-12 rounded-lg overflow-hidden bg-surface-muted shrink-0 block" />
                      )}
                      <span className="min-w-0 flex-1 space-y-0.5">
                        <span className="block text-xs font-mono-ref font-semibold text-potteries-brick">
                          #{pairIdx + 1} · {pair.location}
                        </span>
                        <span className="block text-xs font-semibold text-ink-primary line-clamp-2 leading-snug">
                          {pair.title}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Active Comparison Stage */}
      <article className="bg-card-surface rounded-2xl border border-border-hairline p-2.5 sm:p-3.5 space-y-2 shadow-card">
        <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1.5">
          <div className="min-w-0 flex-1 space-y-1">
            <p className="hidden sm:block text-xs font-mono-ref uppercase tracking-wider text-potteries-brick truncate leading-tight">
              {activePair.location}
            </p>
            <h4 className="text-base sm:text-lg font-bold text-ink-primary leading-tight">
              {activePair.title}
            </h4>
            {(mode === 'wipe' || mode === 'fade') && beforeItem && afterItem && (
              <div className="print-hidden pt-0.5">
                <ExteriorLabelBar
                  beforeDisplayLabel={beforeDisplayLabel}
                  afterDisplayLabel={afterDisplayLabel}
                />
              </div>
            )}
          </div>
          {activePair.landmarkId &&
            (onJumpToMap ||
              (linkedTimelineEventId && onJumpToTimelineEvent) ||
              (linkedStoryId && onOpenStory)) && (
              <div className="print-hidden flex flex-wrap items-center gap-1.5 min-w-0 max-w-full">
                {onJumpToMap && (
                  <button
                    type="button"
                    onClick={() =>
                      onJumpToMap(activePair.landmarkId as string, {
                        historic: inferHistoricOverlayForDate(beforeItem?.date),
                        opacity: 65,
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-xl bg-[#1F4E5F] text-white hover:bg-[#163B49] text-xs font-semibold cursor-pointer shrink-0"
                  >
                    <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>View on map</span>
                  </button>
                )}
                {linkedTimelineEventId && onJumpToTimelineEvent && (
                  <button
                    type="button"
                    onClick={() => onJumpToTimelineEvent(linkedTimelineEventId)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-xl bg-paper-bg text-ink-primary border border-control-border hover:bg-surface-muted text-xs font-semibold cursor-pointer shrink-0"
                  >
                    <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>View in timeline</span>
                  </button>
                )}
                {linkedStoryId && onOpenStory && (
                  <button
                    type="button"
                    onClick={() => onOpenStory(linkedStoryId, ALL_LOCAL_STORY_IDS)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-xl bg-paper-bg text-ink-primary border border-control-border hover:bg-surface-muted text-xs font-semibold cursor-pointer shrink-0"
                  >
                    <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Read local story</span>
                  </button>
                )}
              </div>
            )}
        </div>

        {/* Interactive Stage (Screen) */}
        {beforeItem && afterItem && (
          <div className="print-hidden">
            {mode === 'wipe' && (
              <div className="space-y-2">
                <div
                  ref={wipeStageRef}
                  data-testid="comparison-wipe-stage"
                  data-plate-fit={plateFit}
                  role="application"
                  // biome-ignore lint/a11y/noNoninteractiveTabindex: zoomed comparison stage supports Arrow-key and Home panning when magnified
                  tabIndex={0}
                  aria-label={
                    isZoomed
                      ? `${activePair.title} wipe comparison stage, zoomed to ${Math.round(scale * 100)}%. Use arrow keys to pan, Home to centre, + or - to zoom, 0 to reset.`
                      : `${activePair.title} wipe comparison stage. Press + or - to zoom, 0 to reset.`
                  }
                  onPointerDown={handleWipeStagePointerDown}
                  onPointerMove={handleWipeStagePointerMove}
                  onPointerUp={handleWipeStagePointerUp}
                  onPointerCancel={handleWipeStagePointerUp}
                  onTouchStart={handleStageTouchStart}
                  onTouchMove={handleStageTouchMove}
                  onTouchEnd={handleStageTouchEnd}
                  onTouchCancel={handleStageTouchEnd}
                  onKeyDown={handleStageKeyDown}
                  onDoubleClick={handleStageDoubleClick}
                  style={stageBoundsStyle}
                  className={`relative ${COMPARE_STAGE_HEIGHT_CAP_CLASS} rounded-xl overflow-hidden bg-scrim-espresso border border-border-hairline select-none touch-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-potteries-brick ${
                    isZoomed ? panCursorClass : 'cursor-ew-resize'
                  }`}
                >
                  {/* After (Right / Base) */}
                  <div className="absolute inset-0 flex items-center justify-center bg-scrim-espresso overflow-hidden">
                    <TransformedStageImage
                      item={afterItem}
                      transformRef={panAfterTransformRef}
                      transformStyle={imageTransformStyle}
                      wrapperClassName="w-full h-full"
                      pictureClassName="w-full h-full block"
                      imgClassName={`w-full h-full ${plateFitClass} pointer-events-none`}
                      sizes={COMPARE_SIZES}
                      eager
                    />
                  </div>
                  {/* Before (Left / Clipped Overlay) */}
                  <div
                    ref={wipeBeforeOverlayRef}
                    className="absolute inset-0 flex items-center justify-center bg-scrim-espresso overflow-hidden"
                    style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
                  >
                    <TransformedStageImage
                      item={beforeItem}
                      transformRef={panBeforeTransformRef}
                      transformStyle={imageTransformStyle}
                      wrapperClassName="w-full h-full"
                      pictureClassName="w-full h-full block"
                      imgClassName={`w-full h-full ${plateFitClass} pointer-events-none`}
                      sizes={COMPARE_SIZES}
                      eager
                    />
                  </div>

                  {/* Crisp Vertical Dividing Line */}
                  <div
                    ref={wipeDividerLineRef}
                    aria-hidden="true"
                    className="pointer-events-none absolute top-0 bottom-0 w-0.5 -translate-x-1/2 bg-white shadow-divider-glow"
                    style={{ left: `${sliderPos}%` }}
                  />

                  {/* 48px Terracotta Circular Drag Handle (always interactive even when zoomed) */}
                  <div
                    ref={wipeHandleRef}
                    data-testid="comparison-wipe-handle"
                    aria-hidden="true"
                    onPointerDown={startWipeDrag}
                    onPointerMove={moveWipeDrag}
                    onPointerUp={endWipeDrag}
                    onPointerCancel={endWipeDrag}
                    style={{ left: `clamp(24px, ${sliderPos}%, calc(100% - 24px))` }}
                    className="pointer-events-auto touch-none absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-potteries-brick text-scrim-espresso border-2 border-white shadow-floating flex items-center justify-center cursor-ew-resize hover:bg-potteries-brick-hover"
                  >
                    <ArrowLeftRight className="w-5 h-5" aria-hidden="true" />
                  </div>
                </div>

                {/* Accessible Range Slider + Lightbox Zoom Triggers */}
                <div
                  style={stageWidthStyle}
                  className={`${COMPARE_SLIDER_ROW_WIDTH_CLASS} flex flex-wrap items-center gap-2.5 px-1`}
                >
                  <label
                    htmlFor="comparison-wipe-slider"
                    className="text-xs font-mono-ref text-ink-secondary shrink-0"
                  >
                    Wipe position
                  </label>
                  <input
                    ref={wipeSliderInputRef}
                    id="comparison-wipe-slider"
                    type="range"
                    min={0}
                    max={100}
                    defaultValue={sliderPos}
                    onChange={(e) => scheduleWipeDomPercent(clampPercent(Number(e.target.value)))}
                    onPointerUp={() => commitWipePercent(pendingPercentRef.current)}
                    onBlur={() => commitWipePercent(pendingPercentRef.current)}
                    onKeyDown={handleSliderKeyDown}
                    aria-valuetext={`${sliderPos}% historic view, ${100 - sliderPos}% modern view`}
                    className="flex-1 min-w-[140px] accent-potteries-brick cursor-pointer"
                  />
                  <span
                    ref={wipeReadoutRef}
                    className="text-xs font-mono-ref text-ink-primary tabular-nums w-10 text-right"
                  >
                    {sliderPos}%
                  </span>
                  {onSelectImage && (
                    <DualFullScreenTriggers
                      beforeItem={beforeItem}
                      afterItem={afterItem}
                      onSelectImage={onSelectImage}
                    />
                  )}
                </div>
              </div>
            )}

            {mode === 'fade' && (
              <div className="space-y-2">
                <div
                  ref={activeStageRef}
                  data-testid="comparison-fade-stage"
                  data-plate-fit={plateFit}
                  role="application"
                  // biome-ignore lint/a11y/noNoninteractiveTabindex: zoomed comparison stage supports Arrow-key and Home panning when magnified
                  tabIndex={0}
                  aria-label={
                    isZoomed
                      ? `${activePair.title} fade comparison stage, zoomed to ${Math.round(scale * 100)}%. Use arrow keys to pan, Home to centre, + or - to zoom, 0 to reset.`
                      : `${activePair.title} fade comparison stage. Press + or - to zoom, 0 to reset.`
                  }
                  {...panStageInteractionProps}
                  style={stageBoundsStyle}
                  className={`relative ${COMPARE_STAGE_HEIGHT_CAP_CLASS} rounded-xl overflow-hidden bg-scrim-espresso border border-border-hairline select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-potteries-brick ${panStageTouchClass}`}
                >
                  {/* Historic (Base) */}
                  <div className="absolute inset-0 flex items-center justify-center bg-scrim-espresso overflow-hidden">
                    <TransformedStageImage
                      item={beforeItem}
                      transformRef={panBeforeTransformRef}
                      transformStyle={imageTransformStyle}
                      wrapperClassName="w-full h-full"
                      pictureClassName="w-full h-full block"
                      imgClassName={`w-full h-full ${plateFitClass} pointer-events-none`}
                      sizes={COMPARE_SIZES}
                      eager
                    />
                  </div>
                  {/* Modern (Crossfaded Overlay) */}
                  <div
                    ref={fadeOverlayRef}
                    data-testid="comparison-fade-overlay"
                    className="absolute inset-0 flex items-center justify-center bg-scrim-espresso overflow-hidden"
                    style={{ opacity: fadeOpacity / 100 }}
                  >
                    <TransformedStageImage
                      item={afterItem}
                      transformRef={panAfterTransformRef}
                      transformStyle={imageTransformStyle}
                      wrapperClassName="w-full h-full"
                      pictureClassName="w-full h-full block"
                      imgClassName={`w-full h-full ${plateFitClass} pointer-events-none`}
                      sizes={COMPARE_SIZES}
                      eager
                    />
                  </div>
                </div>

                {/* Accessible Fade Opacity Slider + Lightbox Zoom Triggers */}
                <div
                  style={stageWidthStyle}
                  className={`${COMPARE_SLIDER_ROW_WIDTH_CLASS} flex flex-wrap items-center gap-2.5 px-1`}
                >
                  <label
                    htmlFor="comparison-fade-slider"
                    className="text-xs font-mono-ref text-ink-secondary shrink-0"
                  >
                    Fade opacity
                  </label>
                  <input
                    ref={fadeSliderInputRef}
                    id="comparison-fade-slider"
                    type="range"
                    min={0}
                    max={100}
                    defaultValue={fadeOpacity}
                    onChange={(e) => scheduleFadeDomPercent(clampPercent(Number(e.target.value)))}
                    onPointerUp={() => commitFadePercent(pendingFadeOpacityRef.current)}
                    onBlur={() => commitFadePercent(pendingFadeOpacityRef.current)}
                    onKeyDown={handleFadeSliderKeyDown}
                    aria-valuetext={`${fadeOpacity}% modern view, ${100 - fadeOpacity}% historic view`}
                    className="flex-1 min-w-[140px] accent-potteries-brick cursor-pointer"
                  />
                  <span
                    ref={fadeReadoutRef}
                    className="text-xs font-mono-ref text-ink-primary tabular-nums w-10 text-right"
                  >
                    {fadeOpacity}%
                  </span>
                  {onSelectImage && (
                    <DualFullScreenTriggers
                      beforeItem={beforeItem}
                      afterItem={afterItem}
                      onSelectImage={onSelectImage}
                    />
                  )}
                </div>
              </div>
            )}

            {mode === 'side-by-side' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(
                  [
                    {
                      tone: 'then' as const,
                      stageRef: activeStageRef,
                      transformRef: panBeforeTransformRef,
                      testId: 'comparison-side-before-stage',
                      roleLabel: 'historic plate',
                      item: beforeItem,
                      displayLabel: beforeDisplayLabel,
                      labelText: `Then · ${beforeDisplayLabel}`,
                      labelClassName: 'text-potteries-brick',
                    },
                    {
                      tone: 'now' as const,
                      stageRef: secondaryStageRef,
                      transformRef: panAfterTransformRef,
                      testId: 'comparison-side-after-stage',
                      roleLabel: 'modern plate',
                      item: afterItem,
                      displayLabel: afterDisplayLabel,
                      labelText: `Now · ${afterDisplayLabel}`,
                      labelClassName: 'text-blue-brick',
                    },
                  ] as const
                ).map((plate) => (
                  <figure
                    key={plate.tone}
                    className="rounded-xl border border-border-hairline overflow-hidden bg-paper-bg"
                  >
                    <div
                      ref={plate.stageRef}
                      data-testid={plate.testId}
                      role="application"
                      // biome-ignore lint/a11y/noNoninteractiveTabindex: zoomed comparison stage supports Arrow-key and Home panning when magnified
                      tabIndex={0}
                      aria-label={
                        isZoomed
                          ? `${activePair.title} ${plate.roleLabel}, zoomed to ${Math.round(scale * 100)}%. Use arrow keys to pan, Home to centre, + or - to zoom, 0 to reset.`
                          : `${activePair.title} ${plate.roleLabel}. Press + or - to zoom, 0 to reset.`
                      }
                      {...panStageInteractionProps}
                      className={`relative w-full aspect-[4/3] overflow-hidden bg-surface-muted select-none p-2 flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-potteries-brick ${panStageTouchClass}`}
                    >
                      <TransformedStageImage
                        item={plate.item}
                        transformRef={plate.transformRef}
                        transformStyle={imageTransformStyle}
                        wrapperClassName="w-full h-full flex items-center justify-center"
                        pictureClassName="w-full h-full flex items-center justify-center"
                        imgClassName="max-h-full max-w-full object-contain pointer-events-none"
                        sizes="(min-width: 1200px) 560px, (min-width: 768px) 46vw, 92vw"
                      />
                    </div>
                    <figcaption className="p-3 text-xs space-y-1 border-t border-border-hairline">
                      <div className="flex items-center justify-between gap-2">
                        <span className={`font-mono-ref font-semibold ${plate.labelClassName}`}>
                          {plate.labelText}
                        </span>
                        {onSelectImage && (
                          <FullScreenPlateButton
                            item={plate.item}
                            contextItems={[beforeItem, afterItem]}
                            tone={plate.tone}
                            onSelectImage={onSelectImage}
                            compact
                          />
                        )}
                      </div>
                      <p className="text-ink-primary">{plate.item.caption}</p>
                    </figcaption>
                  </figure>
                ))}
              </div>
            )}

            {mode === 'toggle' && (
              <div className="space-y-3 max-w-4xl mx-auto">
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    aria-pressed={!showAfterInToggle}
                    onClick={() => setShowAfterInToggle(false)}
                    className={`px-3.5 py-1.5 min-h-[36px] rounded-full text-xs font-semibold border cursor-pointer ${
                      !showAfterInToggle
                        ? 'bg-potteries-brick text-scrim-espresso border-potteries-brick'
                        : 'bg-paper-bg text-ink-primary border-control-border'
                    }`}
                  >
                    Then ({beforeDisplayLabel})
                  </button>
                  <button
                    type="button"
                    aria-pressed={showAfterInToggle}
                    onClick={() => setShowAfterInToggle(true)}
                    className={`px-3.5 py-1.5 min-h-[36px] rounded-full text-xs font-semibold border cursor-pointer ${
                      showAfterInToggle
                        ? 'bg-blue-brick text-scrim-espresso border-blue-brick'
                        : 'bg-paper-bg text-ink-primary border-control-border'
                    }`}
                  >
                    Now ({afterDisplayLabel})
                  </button>
                  {onSelectImage && (
                    <button
                      type="button"
                      onClick={() =>
                        onSelectImage(showAfterInToggle ? afterItem : beforeItem, [
                          beforeItem,
                          afterItem,
                        ])
                      }
                      className="inline-flex items-center gap-1 px-3 py-1.5 min-h-[36px] rounded-full bg-paper-bg border border-control-border text-ink-primary hover:bg-surface-muted text-xs font-semibold cursor-pointer"
                    >
                      <Expand className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Full screen</span>
                      <span className="sr-only">
                        {' '}
                        — {showAfterInToggle ? 'modern' : 'historic'} plate:{' '}
                        {(showAfterInToggle ? afterItem : beforeItem).caption}
                      </span>
                    </button>
                  )}
                </div>
                <div
                  ref={activeStageRef}
                  data-testid="comparison-toggle-stage"
                  role="application"
                  // biome-ignore lint/a11y/noNoninteractiveTabindex: zoomed comparison stage supports Arrow-key and Home panning when magnified
                  tabIndex={0}
                  aria-label={
                    isZoomed
                      ? `${activePair.title} toggle comparison stage, zoomed to ${Math.round(scale * 100)}%. Use arrow keys to pan, Home to centre, + or - to zoom, 0 to reset.`
                      : `${activePair.title} toggle comparison stage. Press + or - to zoom, 0 to reset.`
                  }
                  {...panStageInteractionProps}
                  style={stageBoundsStyle}
                  className={`${COMPARE_STAGE_HEIGHT_CAP_CLASS} rounded-xl overflow-hidden bg-scrim-espresso border border-border-hairline p-2 flex items-center justify-center select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-potteries-brick ${panStageTouchClass}`}
                >
                  <TransformedStageImage
                    item={showAfterInToggle ? afterItem : beforeItem}
                    transformRef={panBeforeTransformRef}
                    transformStyle={imageTransformStyle}
                    wrapperClassName="w-full h-full flex items-center justify-center"
                    pictureClassName="w-full h-full flex items-center justify-center"
                    imgClassName="max-h-full max-w-full object-contain pointer-events-none"
                    sizes={COMPARE_SIZES}
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {/* Print-Friendly Side-by-Side Output (mounted only in print mode to prevent duplicate screen fetches) */}
        {isPrinting && beforeItem && afterItem && (
          <div className="hidden print:grid grid-cols-2 gap-4">
            <div className="border border-border-hairline p-2">
              <p className="text-xs font-mono-ref font-semibold mb-1">Then: {beforeDisplayLabel}</p>
              <ResponsivePicture
                file={beforeItem.file}
                alt={beforeItem.alt}
                variant={beforeItem.variant}
                mode="display"
                sizes={COMPARE_SIZES}
                className="w-full h-auto object-contain"
              />
              <p className="text-xs mt-1">{beforeItem.caption}</p>
            </div>
            <div className="border border-border-hairline p-2">
              <p className="text-xs font-mono-ref font-semibold mb-1">Now: {afterDisplayLabel}</p>
              <ResponsivePicture
                file={afterItem.file}
                alt={afterItem.alt}
                variant={afterItem.variant}
                mode="display"
                sizes={COMPARE_SIZES}
                className="w-full h-auto object-contain"
              />
              <p className="text-xs mt-1">{afterItem.caption}</p>
            </div>
          </div>
        )}

        {/* Alternate Plate Pickers & Custom 868-Plate Picker */}
        <div className="print-hidden space-y-2.5 pt-2 border-t border-border-hairline">
          {!isCustomMode && (beforeAlternates.length > 1 || afterAlternates.length > 1) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {beforeAlternates.length > 1 && (
                <AlternatePlateSelect
                  id="compare-before-select"
                  label="Historic (“Then”) plate:"
                  value={beforeFile}
                  alternates={beforeAlternates}
                  onChange={setBeforeFile}
                />
              )}
              {afterAlternates.length > 1 && (
                <AlternatePlateSelect
                  id="compare-after-select"
                  label="Modern (“Now”) plate:"
                  value={afterFile}
                  alternates={afterAlternates}
                  onChange={setAfterFile}
                />
              )}
            </div>
          )}

          {isCustomMode || customPickerOpen ? (
            <div
              data-testid="custom-plate-pickers"
              className="rounded-xl bg-paper-bg/70 border border-border-hairline p-3 space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold text-ink-primary">
                  Compare any two plates from the {GALLERY_COUNT}-plate archive
                </p>
                {!isCustomMode && (
                  <button
                    type="button"
                    onClick={() => setCustomPickerOpen(false)}
                    className="text-xs font-semibold text-ink-secondary hover:text-ink-primary cursor-pointer"
                  >
                    Hide custom picker
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <SearchablePlatePicker
                  id="compare-custom-before"
                  label="Historic (“Then”) plate:"
                  value={beforeFile}
                  curatedAlternates={beforeAlternates}
                  galleryItems={lazyGallery?.items ?? Array.from(shardedPlates.values())}
                  galleryByFile={lazyGallery?.byFile ?? shardedPlates}
                  onChange={(file) => handleSelectAnyPlate('before', file)}
                />
                <SearchablePlatePicker
                  id="compare-custom-after"
                  label="Modern (“Now”) plate:"
                  value={afterFile}
                  curatedAlternates={afterAlternates}
                  galleryItems={lazyGallery?.items ?? Array.from(shardedPlates.values())}
                  galleryByFile={lazyGallery?.byFile ?? shardedPlates}
                  onChange={(file) => handleSelectAnyPlate('after', file)}
                />
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-end">
              <button
                type="button"
                onClick={() => setCustomPickerOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg border border-control-border bg-paper-bg text-xs font-semibold text-blue-brick hover:bg-surface-muted cursor-pointer transition-colors"
              >
                <ArrowLeftRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Compare any two of {GALLERY_COUNT} plates…</span>
              </button>
            </div>
          )}
        </div>

        {/* Dual Provenance & Historical Context */}
        <div className="space-y-2.5 pt-2 border-t border-border-hairline">
          <p className="prose-measure text-sm text-ink-secondary">{activePair.notes}</p>
          {beforeItem && afterItem && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs font-mono-ref text-ink-secondary">
              <PlateProvenanceCard
                heading={`Historic Plate (${beforeDisplayLabel})`}
                headingClassName="text-potteries-brick"
                item={beforeItem}
              />
              <PlateProvenanceCard
                heading={`Modern Plate (${afterDisplayLabel})`}
                headingClassName="text-blue-brick"
                item={afterItem}
              />
            </div>
          )}
          <CitationList sourceIds={activePair.sourceIds} compact collapsible />
        </div>
      </article>
    </div>
  );
}
