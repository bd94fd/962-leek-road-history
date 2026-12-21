import {
  BookBookmark,
  Bookmark,
  Check,
  ChevronDown,
  Copy,
  ExternalLink,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { buildWaybackUrl, getSourceArchiveById } from '../data/sourceArchives';
import { loadBacklinksForSourceIds } from '../data/sourceBacklinks';
import type { SourceRecord, SourceTier } from '../data/sources';
import sourcesSummaryIndexData from '../data/sourcesSummaryIndex.json';
import { useKeyedCopyFeedback } from '../hooks/useCopyFeedback';
import { useRecordFocusHandoff } from '../hooks/useRecordFocusHandoff';
import { useTabSearchQuerySync } from '../hooks/useTabSearchQuerySync';
import {
  CITATION_STYLES,
  formatSourceCitationAsync,
  useCitationStyle,
} from '../utils/citationFormat';
import {
  buildSourcesBibtex,
  buildSourcesCsv,
  buildSourcesJson,
  buildSourcesRis,
  type ExportFormat,
} from '../utils/dataExport';
import type { HashSourceTier, TabId } from '../utils/hashState';
import { loadAllSources } from '../utils/lazySources';
import { prefersReducedMotion } from '../utils/motion';
import { DISCLOSURE_REVEAL_CLASS, getRotatingChevronClass } from '../utils/overlayPrimitives';
import { getSourceRecordId } from '../utils/recordIds';
import {
  buildRepositoryFamilyCatalog,
  normalizeRepositoryFamily,
  OTHER_REPOSITORIES_LABEL,
  type RepositoryFamilyCatalog,
  resolveCanonicalRepositoryFilter,
} from '../utils/repositoryFamilies';
import {
  toggleSavedSource,
  useIsSavedItem,
  useSavedKindCount,
  useSavedKindSet,
} from '../utils/savedCollection';
import {
  matchesPreNormalizedTokens,
  normalizeQuery,
  normalizeSearchText,
  tokenizeQuery,
} from '../utils/searchPredicates';
import type { SourceBacklink } from '../utils/sourceBacklinks';
import { EmptyFilterState } from './EmptyFilterState';
import { ExportMenu } from './ExportMenu';
import { PrintModeContext } from './PrintModeContext';
import { SearchInput } from './SearchInput';
import { SearchMatchBanner } from './SearchMatchBanner';
import type { TabFocusQueryProps } from './tabFocusQueryProps';

interface SourcesSummaryIndexPayload {
  totalCount: number;
  tierCounts: { all: number; primary: number; official: number; secondary: number };
  repositoryCatalog: {
    options: [string, number][];
    singletonFamilies: string[];
    directFamilies: string[];
  };
  firstPage: SourceRecord[];
}

const SOURCES_SUMMARY_INDEX = sourcesSummaryIndexData as unknown as SourcesSummaryIndexPayload;
const SUMMARY_REPOSITORY_CATALOG: RepositoryFamilyCatalog = {
  options: SOURCES_SUMMARY_INDEX.repositoryCatalog.options,
  singletonFamilies: new Set(SOURCES_SUMMARY_INDEX.repositoryCatalog.singletonFamilies),
  directFamilies: new Set(SOURCES_SUMMARY_INDEX.repositoryCatalog.directFamilies),
};
let cachedAllSources: readonly SourceRecord[] | null = null;
const SOURCES_PER_PAGE = 25;
const ARCHIVE_SLOT_QUERY_PREFIX = 'archive-slot:';

function extractArchiveSlotId(rawKeyword: string): string | null {
  const trimmed = rawKeyword.trim();
  if (!trimmed.toLowerCase().startsWith(ARCHIVE_SLOT_QUERY_PREFIX)) return null;
  const slotId = trimmed.slice(ARCHIVE_SLOT_QUERY_PREFIX.length).trim().toLowerCase();
  return slotId.length > 0 ? slotId : null;
}

function formatArchiveSlotLabel(slotId: string): string {
  return slotId
    .replace(/^rec-/, '')
    .split(/[-_]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

type ArchiveSlotSourceMap = ReadonlyMap<string, ReadonlySet<string>>;
let cachedArchiveSlotSourceIds: ArchiveSlotSourceMap | null = null;
let archiveSlotSourceIdsPromise: Promise<ArchiveSlotSourceMap> | null = null;

function loadArchiveSlotSourceIds(): Promise<ArchiveSlotSourceMap> {
  if (cachedArchiveSlotSourceIds) return Promise.resolve(cachedArchiveSlotSourceIds);
  if (!archiveSlotSourceIdsPromise) {
    archiveSlotSourceIdsPromise = import('../data/archiveSlotSourceMap.json').then((mod) => {
      const raw = mod.default as Record<string, string[]>;
      const map = new Map<string, ReadonlySet<string>>();
      for (const [slotId, ids] of Object.entries(raw)) {
        map.set(slotId, new Set<string>(ids));
      }
      cachedArchiveSlotSourceIds = map;
      return map;
    });
  }
  return archiveSlotSourceIdsPromise;
}

const sourceHaystackCache = new WeakMap<readonly SourceRecord[], ReadonlyMap<string, string>>();

function getSourceHaystackMap(sources: readonly SourceRecord[]): ReadonlyMap<string, string> {
  const cached = sourceHaystackCache.get(sources);
  if (cached) return cached;
  const map = new Map<string, string>();
  for (const source of sources) {
    const archive = getSourceArchiveById(source.id);
    map.set(
      source.id,
      normalizeSearchText(
        `${source.id} ${source.label} ${source.repository} ${source.sourceTier} ${source.archiveRef ?? ''} ${source.accessNote ?? ''} ${
          archive.status === 'captured' ? `archived ${archive.capturedAt}` : ''
        }`
      )
    );
  }
  sourceHaystackCache.set(sources, map);
  return map;
}

const TIER_META: Record<SourceTier, { label: string; badgeClassName: string }> = {
  primary: {
    label: 'Primary',
    badgeClassName: 'bg-potteries-brick text-scrim-espresso',
  },
  official: {
    label: 'Official',
    badgeClassName: 'bg-blue-brick text-scrim-espresso',
  },
  secondary: {
    label: 'Secondary',
    badgeClassName: 'bg-surface-muted text-ink-secondary border border-control-border',
  },
};

const CITED_BY_SECTION_LABELS: Readonly<Record<string, string>> = {
  Archive: 'Archive Records',
  Checklist: 'Key Evidence',
  Compare: 'Then & Now',
  Gallery: 'Pictures',
  'Guided Tour': 'Guided Tour',
  Map: 'Historic Map',
  Overview: '962 Overview',
  Prices: 'House Prices',
  Residents: 'Residents',
  Story: 'Story',
  Timeline: 'Timeline',
};

function formatCitedBySection(section: string): string {
  return CITED_BY_SECTION_LABELS[section] ?? section;
}

type TierFilter = 'all' | SourceTier;

interface SourcesTabProps extends TabFocusQueryProps {
  tierFilter?: HashSourceTier;
  onTierFilterChange?: (tier: HashSourceTier) => void;
  repositoryFilter?: string | null;
  onRepositoryFilterChange?: (repo: string | null) => void;
  savedOnly?: boolean;
  onSavedOnlyChange?: (saved: boolean) => void;
  currentPage?: number;
  onPageChange?: (page: number) => void;
  onNavigateTab?: (target: {
    tab: TabId;
    item?: string | null;
    storyId?: string | null;
    img?: string | null;
    comparePairId?: string | null;
    tourId?: string | null;
    tourStep?: number | null;
    q?: string | null;
  }) => void;
}

const MAX_VISIBLE_BACKLINKS = 4;

function SavedSourcesCountLabel() {
  const count = useSavedKindCount('source');
  return <span>Saved only ({count})</span>;
}

function SourceSaveButton({
  sourceId,
  label,
  onStatus,
}: {
  sourceId: string;
  label: string;
  onStatus: (message: string) => void;
}) {
  const saved = useIsSavedItem('source', sourceId);
  return (
    <button
      type="button"
      aria-pressed={saved}
      onClick={() => {
        const nextSaved = toggleSavedSource(sourceId);
        onStatus(nextSaved ? `Saved ${label} to collection` : `Removed ${label} from collection`);
      }}
      className={`inline-flex items-center justify-center gap-1.5 px-3 py-1.5 min-h-[44px] sm:min-h-[40px] whitespace-nowrap rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
        saved
          ? 'bg-potteries-brick text-scrim-espresso border-potteries-brick'
          : 'bg-card-surface text-ink-primary border-control-border hover:bg-surface-muted'
      }`}
    >
      <Bookmark className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{saved ? 'Saved' : 'Save'}</span>
      <span className="sr-only"> {label}</span>
    </button>
  );
}

export default function SourcesTab({
  focusedItemId = null,
  focusRequestNonce = 0,
  initialQuery,
  onQueryChange,
  onClearFocus,
  onReturnToSearch,
  tierFilter: controlledTierFilter,
  onTierFilterChange,
  repositoryFilter: controlledRepositoryFilter,
  onRepositoryFilterChange,
  savedOnly: controlledSavedOnly,
  onSavedOnlyChange,
  currentPage: controlledCurrentPage,
  onPageChange,
  onNavigateTab,
}: SourcesTabProps) {
  const isPrinting = useContext(PrintModeContext);
  const [internalTierFilter, setInternalTierFilter] = useState<TierFilter>('all');
  const [internalRepositoryFilter, setInternalRepositoryFilter] = useState<string>('all');
  const [internalSavedOnly, setInternalSavedOnly] = useState(false);
  const [citationStyle, setCitationStyle] = useCitationStyle();
  const [internalCurrentPage, setInternalCurrentPage] = useState(1);
  const { isCopied: isCitationCopied, copy: copyCitation } = useKeyedCopyFeedback({
    successDurationMs: 1800,
  });
  const [liveNotice, setLiveNotice] = useState('');
  const [backlinkIndex, setBacklinkIndex] = useState<ReadonlyMap<
    string,
    readonly SourceBacklink[]
  > | null>(null);
  const [expandedBacklinks, setExpandedBacklinks] = useState<Record<string, boolean>>({});
  const listRef = useRef<HTMLDivElement | null>(null);
  const lastHandledFocusKeyRef = useRef<string | null>(null);
  const lastSyncedPageFocusKeyRef = useRef<string | null>(null);

  const [allSources, setAllSources] = useState<readonly SourceRecord[] | null>(
    () => cachedAllSources
  );
  const [isLoadingAllSources, setIsLoadingAllSources] = useState(false);

  const repositoryCatalog = useMemo(
    () => (allSources ? buildRepositoryFamilyCatalog(allSources) : SUMMARY_REPOSITORY_CATALOG),
    [allSources]
  );
  const repositories = repositoryCatalog.options;
  const totalCatalogCount = allSources ? allSources.length : SOURCES_SUMMARY_INDEX.totalCount;

  const tierFilter = controlledTierFilter ?? internalTierFilter;
  const rawRepositoryFilter =
    controlledRepositoryFilter !== undefined
      ? (controlledRepositoryFilter ?? 'all')
      : internalRepositoryFilter;
  const repositoryFilter = useMemo(
    () => resolveCanonicalRepositoryFilter(rawRepositoryFilter, repositoryCatalog),
    [rawRepositoryFilter, repositoryCatalog]
  );
  const savedOnly = controlledSavedOnly ?? internalSavedOnly;
  const sourceSet = useSavedKindSet('source', savedOnly);
  const currentPage = controlledCurrentPage ?? internalCurrentPage;

  const setTierFilter = useCallback(
    (next: TierFilter) => {
      if (onTierFilterChange) {
        onTierFilterChange(next);
      } else {
        setInternalTierFilter(next);
      }
    },
    [onTierFilterChange]
  );

  const setRepositoryFilter = useCallback(
    (next: string) => {
      if (onRepositoryFilterChange) {
        onRepositoryFilterChange(next === 'all' ? null : next);
      } else {
        setInternalRepositoryFilter(next);
      }
    },
    [onRepositoryFilterChange]
  );

  const setSavedOnly = useCallback(
    (next: boolean) => {
      if (onSavedOnlyChange) {
        onSavedOnlyChange(next);
      } else {
        setInternalSavedOnly(next);
      }
    },
    [onSavedOnlyChange]
  );

  const setCurrentPage = useCallback(
    (next: number) => {
      if (onPageChange) {
        onPageChange(next);
      } else {
        setInternalCurrentPage(next);
      }
    },
    [onPageChange]
  );

  const { keyword, setKeyword, searchInputRef, handleKeywordChange } = useTabSearchQuerySync({
    initialQuery,
    focusRequestNonce,
    onQueryChange,
    onQuerySync: () => {
      const activeFocusKey = focusedItemId ? `${focusedItemId}:${focusRequestNonce}` : null;
      if (activeFocusKey && lastSyncedPageFocusKeyRef.current !== activeFocusKey) {
        return;
      }
      setCurrentPage(1);
    },
    onFocusRequest: () => {
      setTierFilter('all');
      setRepositoryFilter('all');
      setSavedOnly(false);
    },
    onUserQueryChange: () => setCurrentPage(1),
  });

  const handlePageChange = (nextPage: number) => {
    const clamped = Math.max(1, Math.min(totalPages, nextPage));
    setCurrentPage(clamped);
    if (!isPrinting) {
      listRef.current?.scrollIntoView?.({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'start',
      });
    }
  };

  const handleRepositoryFilterChange = (next: string) => {
    setRepositoryFilter(next);
    setCurrentPage(1);
  };

  const handleTierFilterChange = (next: TierFilter) => {
    setTierFilter(next);
    setCurrentPage(1);
  };

  const handleResetFilters = () => {
    setTierFilter('all');
    setRepositoryFilter('all');
    setSavedOnly(false);
    handleKeywordChange('');
  };

  const tierCounts = useMemo(() => {
    if (!allSources) return SOURCES_SUMMARY_INDEX.tierCounts;
    let primary = 0;
    let official = 0;
    let secondary = 0;
    for (const src of allSources) {
      if (src.sourceTier === 'primary') primary += 1;
      else if (src.sourceTier === 'official') official += 1;
      else secondary += 1;
    }
    return { all: allSources.length, primary, official, secondary };
  }, [allSources]);

  const focusedSource = useMemo(() => {
    if (!focusedItemId) return null;
    const pool = allSources ?? SOURCES_SUMMARY_INDEX.firstPage;
    return pool.find((src) => getSourceRecordId(src.id) === focusedItemId) ?? null;
  }, [focusedItemId, allSources]);

  const [archiveSlotSourceIds, setArchiveSlotSourceIds] = useState<ArchiveSlotSourceMap | null>(
    () => cachedArchiveSlotSourceIds
  );
  const archiveSlotId = extractArchiveSlotId(keyword);
  const isArchiveSlotQueryActive = archiveSlotId !== null;
  const normalizedKeyword = isArchiveSlotQueryActive ? '' : normalizeQuery(keyword);

  const hasActiveQueryOrFilters =
    tierFilter !== 'all' ||
    repositoryFilter !== 'all' ||
    savedOnly ||
    isArchiveSlotQueryActive ||
    normalizedKeyword.length > 0;
  const needsFullSources = Boolean(
    isPrinting || currentPage > 1 || hasActiveQueryOrFilters || focusedItemId
  );

  useEffect(() => {
    if (!needsFullSources || allSources) return;
    let cancelled = false;
    setIsLoadingAllSources(true);
    void loadAllSources()
      .then((sourceMap) => {
        if (cancelled) return;
        const list = Object.values(sourceMap).filter((rec): rec is SourceRecord => Boolean(rec));
        cachedAllSources = list;
        setAllSources(list);
        setIsLoadingAllSources(false);
      })
      .catch(() => {
        if (!cancelled) setIsLoadingAllSources(false);
      });
    return () => {
      cancelled = true;
    };
  }, [needsFullSources, allSources]);

  useEffect(() => {
    if (!isArchiveSlotQueryActive || archiveSlotSourceIds) return;
    let cancelled = false;
    void loadArchiveSlotSourceIds().then((map) => {
      if (!cancelled) setArchiveSlotSourceIds(map);
    });
    return () => {
      cancelled = true;
    };
  }, [isArchiveSlotQueryActive, archiveSlotSourceIds]);

  const filterSourcesList = useCallback(
    (sourceList: readonly SourceRecord[]): readonly SourceRecord[] => {
      if (isPrinting) return sourceList;
      const q = normalizedKeyword;
      const archiveSlotIds = archiveSlotId ? archiveSlotSourceIds?.get(archiveSlotId) : null;
      const tokens = !isArchiveSlotQueryActive && q ? tokenizeQuery(q) : [];
      const haystackById = tokens.length > 0 ? getSourceHaystackMap(sourceList) : null;
      return sourceList.filter((src) => {
        if (tierFilter !== 'all' && src.sourceTier !== tierFilter) return false;
        if (repositoryFilter !== 'all') {
          const srcFamily = normalizeRepositoryFamily(src.repository);
          if (repositoryFilter === OTHER_REPOSITORIES_LABEL) {
            if (!repositoryCatalog.singletonFamilies.has(srcFamily)) return false;
          } else if (srcFamily !== repositoryFilter) {
            return false;
          }
        }
        if (savedOnly && !sourceSet.has(src.id)) return false;
        if (isArchiveSlotQueryActive) {
          return archiveSlotIds?.has(src.id) ?? false;
        }
        if (!q) return true;
        return haystackById
          ? matchesPreNormalizedTokens(haystackById.get(src.id) ?? '', tokens)
          : true;
      });
    },
    [
      isPrinting,
      normalizedKeyword,
      archiveSlotId,
      isArchiveSlotQueryActive,
      archiveSlotSourceIds,
      tierFilter,
      repositoryFilter,
      repositoryCatalog,
      savedOnly,
      sourceSet,
    ]
  );

  const filteredSources = useMemo(() => {
    const pool = allSources ?? SOURCES_SUMMARY_INDEX.firstPage;
    return filterSourcesList(pool);
  }, [allSources, filterSourcesList]);

  const isUnfilteredSummaryMode = !allSources && !hasActiveQueryOrFilters && !isPrinting;
  const filteredCount = isUnfilteredSummaryMode
    ? SOURCES_SUMMARY_INDEX.totalCount
    : filteredSources.length;

  const totalPages = Math.max(1, Math.ceil(filteredCount / SOURCES_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);

  const visibleSources = useMemo(() => {
    if (isPrinting) return filteredSources;
    if (isUnfilteredSummaryMode && safePage === 1) {
      return SOURCES_SUMMARY_INDEX.firstPage;
    }
    const startIndex = (safePage - 1) * SOURCES_PER_PAGE;
    return filteredSources.slice(startIndex, startIndex + SOURCES_PER_PAGE);
  }, [isPrinting, isUnfilteredSummaryMode, filteredSources, safePage]);

  const visibleSourceIdsKey = useMemo(
    () => visibleSources.map((src) => src.id).join(','),
    [visibleSources]
  );

  useEffect(() => {
    if (isPrinting || !visibleSourceIdsKey) return;
    let active = true;
    const ids = visibleSourceIdsKey.split(',');
    void loadBacklinksForSourceIds(ids)
      .then((loaded) => {
        if (active) {
          setBacklinkIndex((prev) => {
            const next = new Map(prev ?? []);
            for (const [id, links] of loaded.entries()) {
              next.set(id, links);
            }
            return next;
          });
        }
      })
      .catch(() => {
        // Non-fatal: source cards remain usable without reverse-citation pills
      });
    return () => {
      active = false;
    };
  }, [isPrinting, visibleSourceIdsKey]);

  const rangeStart = filteredCount === 0 ? 0 : (safePage - 1) * SOURCES_PER_PAGE + 1;
  const rangeEnd = Math.min(safePage * SOURCES_PER_PAGE, filteredCount);

  const isFocusedVisible = useMemo(
    () =>
      Boolean(
        focusedItemId &&
          focusedSource &&
          visibleSources.some((src) => getSourceRecordId(src.id) === focusedItemId)
      ),
    [focusedItemId, focusedSource, visibleSources]
  );

  // Auto-clear conflicting filters when arriving from global search
  useEffect(() => {
    if (!focusedItemId || !focusedSource || focusRequestNonce < 0) return;
    if (isArchiveSlotQueryActive && !archiveSlotSourceIds) return;
    const focusKey = `${focusedItemId}:${focusRequestNonce}`;
    if (lastHandledFocusKeyRef.current === focusKey) return;
    lastHandledFocusKeyRef.current = focusKey;
    if (tierFilter !== 'all' && focusedSource.sourceTier !== tierFilter) {
      setTierFilter('all');
    }
    if (repositoryFilter !== 'all' && focusedSource.repository !== repositoryFilter) {
      setRepositoryFilter('all');
    }
    if (savedOnly && !sourceSet.has(focusedSource.id)) {
      setSavedOnly(false);
    }
    setKeyword((prev) => {
      const prevSlotId = extractArchiveSlotId(prev);
      if (prevSlotId) {
        if (!archiveSlotSourceIds) return prev;
        return archiveSlotSourceIds.get(prevSlotId)?.has(focusedSource.id) ? prev : '';
      }
      const q = normalizeQuery(prev);
      if (!q) return prev;
      const tokens = tokenizeQuery(q);
      const haystack =
        getSourceHaystackMap(allSources ?? SOURCES_SUMMARY_INDEX.firstPage).get(focusedSource.id) ??
        '';
      return matchesPreNormalizedTokens(haystack, tokens) ? prev : '';
    });
  }, [
    focusedItemId,
    focusedSource,
    focusRequestNonce,
    isArchiveSlotQueryActive,
    tierFilter,
    repositoryFilter,
    savedOnly,
    sourceSet,
    setKeyword,
    setTierFilter,
    setRepositoryFilter,
    setSavedOnly,
    archiveSlotSourceIds,
    allSources,
  ]);

  // Sync current page to the page containing focusedSource once query & filter resets have settled
  useEffect(() => {
    if (isPrinting || !focusedItemId || !focusedSource || focusRequestNonce < 0) return;
    if (isArchiveSlotQueryActive && !archiveSlotSourceIds) return;
    if (initialQuery !== undefined && keyword !== (initialQuery ?? '')) return;
    const focusKey = `${focusedItemId}:${focusRequestNonce}`;
    if (lastSyncedPageFocusKeyRef.current === focusKey) return;
    const focusedIndex = filteredSources.findIndex(
      (src) => getSourceRecordId(src.id) === focusedItemId
    );
    if (focusedIndex === -1) return;
    lastSyncedPageFocusKeyRef.current = focusKey;
    const targetPage = Math.floor(focusedIndex / SOURCES_PER_PAGE) + 1;
    setCurrentPage(targetPage);
  }, [
    isPrinting,
    focusedItemId,
    focusedSource,
    focusRequestNonce,
    isArchiveSlotQueryActive,
    archiveSlotSourceIds,
    initialQuery,
    keyword,
    filteredSources,
    setCurrentPage,
  ]);

  const pageNumbers = useMemo(() => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    const pages: (number | 'ellipsis-start' | 'ellipsis-end')[] = [1];
    const windowStart = Math.max(2, safePage - 1);
    const windowEnd = Math.min(totalPages - 1, safePage + 1);
    if (windowStart > 2) pages.push('ellipsis-start');
    for (let p = windowStart; p <= windowEnd; p += 1) {
      pages.push(p);
    }
    if (windowEnd < totalPages - 1) pages.push('ellipsis-end');
    pages.push(totalPages);
    return pages;
  }, [safePage, totalPages]);

  useRecordFocusHandoff({
    focusedItemId,
    focusRequestNonce,
    containerRef: listRef,
    isVisible: isFocusedVisible,
    disabled: isPrinting,
  });

  const handleCopyCitation = async (source: SourceRecord) => {
    const formatted = await formatSourceCitationAsync(source, citationStyle);
    await copyCitation(source.id, formatted, {
      onSuccess: () =>
        setLiveNotice(`Copied ${citationStyle.toUpperCase()} citation for ${source.label}`),
    });
  };

  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const hasFilters =
    tierFilter !== 'all' || repositoryFilter !== 'all' || savedOnly || keyword.trim().length > 0;
  const activeFilterCount =
    (repositoryFilter !== 'all' ? 1 : 0) + (tierFilter !== 'all' ? 1 : 0) + (savedOnly ? 1 : 0);

  const handleBuildSourcesExport = async (format: ExportFormat) => {
    let records = filteredSources;
    if (!allSources) {
      const loadedMap = await loadAllSources();
      const loadedList = Object.values(loadedMap).filter((rec): rec is SourceRecord =>
        Boolean(rec)
      );
      cachedAllSources = loadedList;
      setAllSources(loadedList);
      records = filterSourcesList(loadedList);
    }
    if (format === 'bib') return buildSourcesBibtex(records);
    if (format === 'ris') return buildSourcesRis(records);
    if (format === 'csv') return buildSourcesCsv(records);
    return buildSourcesJson(records);
  };

  return (
    <section
      ref={listRef}
      aria-labelledby="sources-bibliography-heading"
      className="scroll-mt-20 bg-card-surface rounded-2xl border border-border-hairline shadow-card p-5 sm:p-6 space-y-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-micro-label font-mono-ref text-potteries-brick">
            <BookBookmark className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Archive Bibliography</span>
          </div>
          <h2 id="sources-bibliography-heading" className="text-2xl font-semibold text-ink-primary">
            Sources &amp; Repositories ({totalCatalogCount})
          </h2>
          <p className="prose-measure text-ink-secondary">
            Every verified primary record, official register, and secondary reference cited across
            this archive across {repositories.length} repositories.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 min-w-0 max-w-full">
          {!isPrinting && totalPages > 1 && (
            <span className="print-hidden font-mono-ref text-xs px-2.5 py-1 rounded-full bg-paper-bg text-ink-secondary border border-control-border tabular-nums">
              Page {safePage} of {totalPages}
            </span>
          )}
          <span
            aria-live="polite"
            role="status"
            className="font-mono-ref text-xs px-3 py-1 rounded-full bg-surface-muted text-blue-brick border border-control-border min-w-0 max-w-full whitespace-normal"
          >
            {isPrinting || filteredCount === 0
              ? `Showing ${filteredCount} of ${totalCatalogCount} sources`
              : `Showing ${rangeStart}–${rangeEnd} of ${filteredCount} sources`}
          </span>
        </div>
      </div>

      {/* Filter & Citation Toolbar */}
      <div className="print-hidden space-y-3 pt-1 pb-3 border-b border-border-hairline">
        <div>
          <SearchInput
            id="sources-search"
            inputRef={searchInputRef}
            label="Search sources by title, repository, or archive reference"
            value={isArchiveSlotQueryActive ? '' : keyword}
            onChange={handleKeywordChange}
            placeholder="Search sources or refs…"
            clearLabel="Clear sources search"
          />
          {archiveSlotId && (
            <div
              data-testid="sources-archive-slot-badge"
              className="mt-2 inline-flex flex-wrap items-center gap-2 rounded-xl bg-potteries-brick/10 border border-potteries-brick/30 px-3 py-1.5 text-xs text-ink-primary"
            >
              <span>
                Filtered by archive record:{' '}
                <strong className="font-semibold text-potteries-brick">
                  {formatArchiveSlotLabel(archiveSlotId)}
                </strong>
              </span>
              <button
                type="button"
                onClick={() => handleKeywordChange('')}
                className="inline-flex items-center gap-1 rounded-full bg-card-surface border border-control-border px-2.5 py-1 text-xs font-semibold text-ink-primary hover:bg-surface-muted cursor-pointer"
              >
                <X className="w-3 h-3" aria-hidden="true" />
                <span>Clear record filter</span>
              </button>
            </div>
          )}
        </div>

        {/* Mobile disclosure toggle for Filters & Citation Format */}
        <div className="flex flex-wrap items-center gap-2 md:hidden">
          <button
            type="button"
            aria-expanded={mobileFiltersOpen}
            aria-controls="sources-filters-panel"
            data-testid="sources-filters-toggle"
            onClick={() => setMobileFiltersOpen((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
              mobileFiltersOpen || activeFilterCount > 0
                ? 'bg-blue-brick text-scrim-espresso border-blue-brick'
                : 'bg-paper-bg text-ink-primary border-control-border hover:bg-surface-muted'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Filters &amp; Citation Format</span>
            {activeFilterCount > 0 && (
              <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-white/20 text-white text-xs font-bold tabular-nums">
                {activeFilterCount}
              </span>
            )}
            <ChevronDown
              className={getRotatingChevronClass(mobileFiltersOpen)}
              aria-hidden="true"
            />
          </button>

          {hasFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="px-3 py-2 min-h-[44px] rounded-xl bg-paper-bg border border-control-border text-xs font-semibold text-potteries-brick hover:bg-surface-muted cursor-pointer transition-colors"
            >
              Reset filters
            </button>
          )}
        </div>

        <div
          id="sources-filters-panel"
          className={
            mobileFiltersOpen ? `${DISCLOSURE_REVEAL_CLASS} space-y-3` : 'hidden md:block space-y-3'
          }
        >
          <div className="md:max-w-md">
            <label htmlFor="sources-repository-filter" className="sr-only">
              Filter by repository
            </label>
            <select
              id="sources-repository-filter"
              value={repositoryFilter}
              onChange={(e) => handleRepositoryFilterChange(e.target.value)}
              className="w-full min-h-[44px] md:min-h-[40px] px-3 py-1.5 rounded-lg bg-paper-bg border border-control-border text-xs font-medium text-ink-primary"
            >
              <option value="all">All repositories ({repositories.length})</option>
              {repositories.map(([repo, count]) => (
                <option key={repo} value={repo}>
                  {repo} ({count})
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-mono-ref text-ink-secondary shrink-0">Cite as:</span>
            {/* biome-ignore lint/a11y/useSemanticElements: button toggle group uses ARIA group */}
            <div
              role="group"
              aria-label="Citation style"
              className="inline-flex flex-wrap items-center gap-0.5 rounded-lg bg-surface-muted p-0.5 border border-control-border"
            >
              {CITATION_STYLES.map((style) => {
                const active = citationStyle === style.id;
                const ariaLabel =
                  style.fullLabel === style.label
                    ? style.label
                    : style.fullLabel.startsWith(style.label)
                      ? style.fullLabel
                      : `${style.label}, ${style.fullLabel}`;
                return (
                  <button
                    key={style.id}
                    type="button"
                    aria-pressed={active}
                    aria-label={ariaLabel}
                    title={style.fullLabel}
                    onClick={() => setCitationStyle(style.id)}
                    className={`px-2.5 py-1 min-h-[36px] rounded-md text-xs font-mono-ref font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                      active
                        ? 'bg-blue-brick text-scrim-espresso shadow-card'
                        : 'text-ink-primary hover:bg-card-surface/70'
                    }`}
                  >
                    {style.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            {/* biome-ignore lint/a11y/useSemanticElements: button toggle group uses ARIA group */}
            <div
              role="group"
              aria-label="Filter sources by tier"
              className="flex flex-wrap gap-1.5"
            >
              {(
                [
                  { id: 'all', label: `All (${tierCounts.all})` },
                  { id: 'primary', label: `Primary (${tierCounts.primary})` },
                  { id: 'official', label: `Official (${tierCounts.official})` },
                  { id: 'secondary', label: `Secondary (${tierCounts.secondary})` },
                ] as const
              ).map((chip) => {
                const active = tierFilter === chip.id;
                return (
                  <button
                    key={chip.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleTierFilterChange(chip.id)}
                    className={`px-3 py-1.5 min-h-[40px] rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                      active
                        ? 'bg-blue-brick text-scrim-espresso border-blue-brick'
                        : 'bg-surface-muted text-ink-primary border-control-border hover:bg-border-hairline'
                    }`}
                  >
                    {chip.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                aria-pressed={savedOnly}
                onClick={() => {
                  setSavedOnly(!savedOnly);
                  setCurrentPage(1);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[44px] sm:min-h-[40px] rounded-full text-xs font-semibold border transition-colors cursor-pointer tabular-nums ${
                  savedOnly
                    ? 'bg-potteries-brick text-scrim-espresso border-potteries-brick'
                    : 'bg-paper-bg text-ink-primary border-control-border hover:bg-surface-muted'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <SavedSourcesCountLabel />
              </button>

              <ExportMenu
                label="Export"
                itemCount={filteredCount}
                filenamePrefix="962-leek-road-sources"
                buildContent={handleBuildSourcesExport}
              />

              {hasFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="hidden md:inline-flex items-center px-3 py-1.5 min-h-[40px] rounded-lg bg-paper-bg border border-control-border text-xs font-semibold text-potteries-brick hover:bg-surface-muted cursor-pointer transition-colors"
                >
                  Reset filters
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {focusedSource && (
        <SearchMatchBanner onReturnToSearch={onReturnToSearch} onClearFocus={onClearFocus}>
          Showing search match: <strong>{focusedSource.label}</strong>
        </SearchMatchBanner>
      )}

      <div className="sr-only" aria-live="polite" role="status">
        {liveNotice}
      </div>

      {isLoadingAllSources && !allSources ? (
        <div
          role="status"
          aria-live="polite"
          className="rounded-xl border border-border-hairline bg-paper-bg p-6 text-center text-sm text-ink-secondary"
        >
          Loading archive sources…
        </div>
      ) : filteredCount === 0 ? (
        <EmptyFilterState
          message="No sources match the active tier, repository, or keyword filter."
          resetLabel={hasFilters ? 'Reset source filters' : undefined}
          onReset={hasFilters ? handleResetFilters : undefined}
        />
      ) : (
        <>
          <div className="space-y-3">
            {visibleSources.map((src) => {
              const recordId = getSourceRecordId(src.id);
              const isFocused = focusedItemId === recordId;
              const tier = TIER_META[src.sourceTier];
              const isCopied = isCitationCopied(src.id);
              const archive = getSourceArchiveById(src.id);
              const archivedUrl =
                archive.status === 'captured' && src.url
                  ? buildWaybackUrl(archive.timestamp, src.url)
                  : undefined;

              return (
                <article
                  key={src.id}
                  data-record-id={recordId}
                  tabIndex={-1}
                  className={`scroll-target-record rounded-xl border p-4 space-y-2.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-brick ${
                    isFocused
                      ? 'bg-potteries-brick/10 border-potteries-brick ring-2 ring-potteries-brick'
                      : 'bg-paper-bg/70 border-border-hairline'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                    <div className="space-y-1.5 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`px-2 py-0.5 rounded text-xs uppercase tracking-wider font-sans font-semibold ${tier.badgeClassName}`}
                        >
                          {tier.label}
                        </span>
                        <span className="text-xs font-mono-ref text-blue-brick font-semibold">
                          {src.repository}
                        </span>
                        {src.archiveRef && (
                          <span className="text-xs font-mono-ref px-2 py-0.5 rounded bg-card-surface border border-border-hairline text-ink-secondary break-all">
                            {src.archiveRef}
                          </span>
                        )}
                      </div>
                      <h3 className="text-base font-semibold text-ink-primary leading-snug">
                        {src.label}
                      </h3>
                      {archivedUrl && archive.status === 'captured' && (
                        <span className="block text-xs font-mono-ref text-ink-secondary">
                          <a
                            href={archivedUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Archived copy · ${archive.capturedAt} for ${src.label} (opens in new tab)`}
                            className="inline-flex items-center gap-1 min-h-[36px] sm:min-h-[28px] text-blue-brick hover:text-potteries-brick hover:underline transition-colors"
                          >
                            <span>Archived copy</span>
                            <span>· {archive.capturedAt}</span>
                            <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                          </a>
                        </span>
                      )}
                    </div>

                    {!isPrinting && (
                      <div className="print-hidden flex flex-wrap items-center gap-2 sm:gap-1.5 w-full sm:w-auto sm:shrink-0">
                        <SourceSaveButton
                          sourceId={src.id}
                          label={src.label}
                          onStatus={setLiveNotice}
                        />
                        {src.url && (
                          <a
                            href={src.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 min-h-[44px] sm:min-h-[40px] whitespace-nowrap rounded-lg bg-card-surface text-blue-brick border border-control-border hover:bg-potteries-brick hover:text-scrim-espresso hover:border-potteries-brick text-xs font-semibold transition-colors"
                          >
                            <span>Open record</span>
                            <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span className="sr-only"> (opens in new tab)</span>
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => void handleCopyCitation(src)}
                          className={`inline-flex items-center justify-center gap-1.5 px-3 py-1.5 min-h-[44px] sm:min-h-[40px] whitespace-nowrap rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                            isCopied
                              ? 'bg-[#2B593F] text-white border-[#2B593F]'
                              : 'bg-card-surface text-blue-brick border-control-border hover:bg-surface-muted'
                          }`}
                        >
                          {isCopied ? (
                            <>
                              <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              <span>Copy {citationStyle.toUpperCase()}</span>
                            </>
                          )}
                          <span className="sr-only"> citation for {src.label}</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {src.accessNote && (
                    <p className="max-w-prose text-[15px] leading-relaxed text-ink-secondary bg-paper-bg/80 border border-border-hairline rounded-lg px-3.5 py-2.5">
                      {src.accessNote}
                    </p>
                  )}

                  {!isPrinting &&
                    (() => {
                      const backlinks = backlinkIndex?.get(src.id) ?? [];
                      if (backlinks.length === 0) return null;
                      const isExpanded = Boolean(expandedBacklinks[src.id]);
                      const displayed = isExpanded
                        ? backlinks
                        : backlinks.slice(0, MAX_VISIBLE_BACKLINKS);
                      const hiddenCount = backlinks.length - displayed.length;
                      return (
                        <div className="print-hidden pt-2 border-t border-border-hairline/70 flex flex-wrap items-center gap-1.5">
                          <span className="text-xs font-medium text-ink-secondary mr-0.5">
                            Cited by ({backlinks.length}):
                          </span>
                          {displayed.map((link) => {
                            const displaySection = formatCitedBySection(link.section);
                            return (
                              <button
                                key={link.id}
                                type="button"
                                title={`${displaySection} · ${link.label}`}
                                onClick={() =>
                                  onNavigateTab?.({
                                    tab: link.tab,
                                    item: link.item ?? null,
                                    storyId: link.storyId ?? null,
                                    img: link.img ?? null,
                                    comparePairId: link.comparePairId ?? null,
                                    tourId: link.tourId ?? null,
                                    tourStep: link.tourStep ?? null,
                                    q: link.q ?? null,
                                  })
                                }
                                className="inline-flex items-baseline gap-1.5 px-2.5 py-1.5 sm:py-1 min-h-[28px] rounded-xl bg-card-surface border border-control-border text-xs text-blue-brick hover:border-potteries-brick hover:text-potteries-brick transition-colors cursor-pointer max-w-full text-left"
                              >
                                <span className="font-sans font-semibold text-xs text-ink-secondary shrink-0">
                                  {displaySection}
                                </span>
                                <span className="min-w-0 whitespace-normal break-words leading-snug">
                                  {link.label}
                                </span>
                              </button>
                            );
                          })}
                          {backlinks.length > MAX_VISIBLE_BACKLINKS && (
                            <button
                              type="button"
                              aria-expanded={isExpanded}
                              onClick={() =>
                                setExpandedBacklinks((prev) => ({
                                  ...prev,
                                  [src.id]: !prev[src.id],
                                }))
                              }
                              className="inline-flex items-center px-2 py-0.5 min-h-[28px] rounded-full bg-surface-muted border border-control-border text-xs font-semibold text-ink-secondary hover:text-ink-primary transition-colors cursor-pointer"
                            >
                              {isExpanded ? 'Show fewer' : `+${hiddenCount} more`}
                            </button>
                          )}
                        </div>
                      );
                    })()}
                </article>
              );
            })}
          </div>

          {!isPrinting && totalPages > 1 && (
            <nav
              aria-label="Sources pagination"
              className="print-hidden flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-border-hairline"
            >
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => handlePageChange(safePage - 1)}
                className="inline-flex items-center justify-center px-3.5 py-1.5 min-h-[40px] rounded-lg border border-control-border bg-paper-bg text-xs font-semibold text-blue-brick hover:bg-surface-muted transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
              >
                Previous
              </button>

              <div className="flex items-center gap-1">
                <span className="sm:hidden font-mono-ref text-xs text-ink-secondary">
                  Page {safePage} of {totalPages}
                </span>
                <div className="hidden sm:flex items-center gap-1">
                  {pageNumbers.map((entry) =>
                    typeof entry === 'number' ? (
                      <button
                        key={entry}
                        type="button"
                        aria-current={entry === safePage ? 'page' : undefined}
                        aria-label={`Page ${entry}`}
                        onClick={() => handlePageChange(entry)}
                        className={`inline-flex items-center justify-center min-w-[40px] min-h-[40px] px-2.5 rounded-lg text-xs font-mono-ref font-semibold border transition-colors cursor-pointer ${
                          entry === safePage
                            ? 'bg-blue-brick text-scrim-espresso border-blue-brick'
                            : 'bg-paper-bg text-ink-primary border-control-border hover:bg-surface-muted'
                        }`}
                      >
                        {entry}
                      </button>
                    ) : (
                      <span
                        key={entry}
                        aria-hidden="true"
                        className="px-1.5 text-xs font-mono-ref text-ink-secondary"
                      >
                        …
                      </span>
                    )
                  )}
                </div>
              </div>

              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => handlePageChange(safePage + 1)}
                className="inline-flex items-center justify-center px-4 py-1.5 min-h-[40px] rounded-lg bg-blue-brick text-scrim-espresso border border-blue-brick hover:bg-blue-brick-hover text-xs font-semibold transition-colors cursor-pointer disabled:opacity-45 disabled:bg-paper-bg disabled:text-ink-secondary disabled:border-control-border disabled:cursor-not-allowed"
              >
                Next
              </button>
            </nav>
          )}
        </>
      )}
    </section>
  );
}
