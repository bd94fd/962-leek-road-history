import { Search, X } from 'lucide-react';
import {
  type KeyboardEvent as ReactKeyboardEvent,
  Suspense,
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { GalleryItem } from '../data/types';
import { useMediaQuery } from '../hooks/useMediaQuery';
import type {
  ArchiveSearchGroup,
  ArchiveSearchHit,
  ArchiveSearchOptions,
} from '../utils/archiveSearch';
import type { TabId } from '../utils/hashState';
import { createRetryableLazy } from '../utils/retryableLazy';
import type { FlatSearchOption } from './ArchiveSearchPopover';
import { TabErrorBoundary } from './TabErrorBoundary';

const archiveSearchPopoverLazy = createRetryableLazy(() => import('./ArchiveSearchPopover'));

type SearchArchiveFn = (rawQuery: string, options?: ArchiveSearchOptions) => ArchiveSearchGroup[];
type CountHiddenResearchHitsFn = (rawQuery: string) => number;

interface ArchiveSearchProps {
  onSelectHit: (hit: ArchiveSearchHit) => void;
  onViewAllInSection: (tab: TabId, query: string, providerId?: string) => void;
  onSelectGalleryItem: (item: GalleryItem) => void;
  isMobileOpen?: boolean;
  focusTrigger?: number;
  onRequestCloseMobile?: () => void;
}

export function ArchiveSearch({
  onSelectHit,
  onViewAllInSection,
  onSelectGalleryItem,
  isMobileOpen = false,
  focusTrigger = 0,
  onRequestCloseMobile,
}: ArchiveSearchProps) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [selectedSection, setSelectedSection] = useState<string>('all');
  const [includeResearchNotes, setIncludeResearchNotes] = useState(false);
  const [expandedProviders, setExpandedProviders] = useState<ReadonlySet<string>>(() => new Set());
  const [searchFn, setSearchFn] = useState<SearchArchiveFn | null>(null);
  const [countHiddenResearchFn, setCountHiddenResearchFn] =
    useState<CountHiddenResearchHitsFn | null>(null);
  const [isLoadingSearch, setIsLoadingSearch] = useState(false);
  const [searchError, setSearchError] = useState(false);
  const [popoverRetryTick, setPopoverRetryTick] = useState(0);
  // Use a touch-appropriate placeholder without "(Ctrl+K)" on narrow or coarse-pointer viewports
  const isNarrowViewport = useMediaQuery('(max-width: 767px)');
  const isCoarsePointer = useMediaQuery('(pointer: coarse)');
  const useCompactPlaceholder = isNarrowViewport || isCoarsePointer;
  const loadPromiseRef = useRef<Promise<SearchArchiveFn | null> | null>(null);
  const idleWarmupCleanupRef = useRef<(() => void) | null>(null);
  const navigationSourceRef = useRef<'keyboard' | 'pointer'>('pointer');
  const containerRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const optionRefs = useRef<Array<HTMLDivElement | null>>([]);

  useEffect(() => {
    return () => {
      idleWarmupCleanupRef.current?.();
      idleWarmupCleanupRef.current = null;
    };
  }, []);

  const handleRetryPopover = useCallback(() => {
    archiveSearchPopoverLazy.retry();
    setPopoverRetryTick((n) => n + 1);
  }, []);

  const LazyArchiveSearchPopover = archiveSearchPopoverLazy.getComponent();

  const ensureSearchLoaded = useCallback(() => {
    if (searchFn) return;
    if (!loadPromiseRef.current) {
      setIsLoadingSearch(true);
      setSearchError(false);
      loadPromiseRef.current = import('../utils/archiveSearch')
        .then((mod) => {
          setSearchFn(() => mod.searchArchive);
          setCountHiddenResearchFn(() => mod.countHiddenResearchHits);
          setIsLoadingSearch(false);
          setSearchError(false);
          if (typeof mod.warmSearchIndex === 'function' && typeof window !== 'undefined') {
            idleWarmupCleanupRef.current?.();
            const win = window as Window & {
              requestIdleCallback?: (
                cb: (deadline: { timeRemaining: () => number }) => void,
                opts?: { timeout: number }
              ) => number;
              cancelIdleCallback?: (id: number) => void;
            };
            let cancelled = false;
            let activeId: number | null = null;

            const scheduleNextSlice = () => {
              if (cancelled) return;
              if (typeof win.requestIdleCallback === 'function') {
                activeId = win.requestIdleCallback((deadline) => {
                  activeId = null;
                  if (cancelled) return;
                  const done = mod.warmSearchIndex(deadline);
                  if (!done) {
                    scheduleNextSlice();
                  } else {
                    idleWarmupCleanupRef.current = null;
                  }
                });
              } else {
                activeId = window.setTimeout(() => {
                  activeId = null;
                  if (cancelled) return;
                  const done = mod.warmSearchIndex({ timeRemaining: () => 0 });
                  if (!done) {
                    scheduleNextSlice();
                  } else {
                    idleWarmupCleanupRef.current = null;
                  }
                }, 0);
              }
            };

            idleWarmupCleanupRef.current = () => {
              cancelled = true;
              if (activeId !== null) {
                if (typeof win.cancelIdleCallback === 'function') {
                  win.cancelIdleCallback(activeId);
                } else {
                  window.clearTimeout(activeId);
                }
                activeId = null;
              }
            };
            scheduleNextSlice();
          }
          return mod.searchArchive;
        })
        .catch(() => {
          loadPromiseRef.current = null;
          setIsLoadingSearch(false);
          setSearchError(true);
          return null;
        });
    }
  }, [searchFn]);

  const deferredQuery = useDeferredValue(query);
  const groups = useMemo(
    () =>
      searchFn
        ? searchFn(deferredQuery, {
            includeResearchNotes,
            maxHitsPerGroup: 6,
            expandedProviderIds: expandedProviders,
          })
        : [],
    [searchFn, deferredQuery, includeResearchNotes, expandedProviders]
  );
  const totalHits = useMemo(
    () => groups.reduce((sum, group) => sum + (group.totalHitCount ?? group.hits.length), 0),
    [groups]
  );
  const hiddenResearchHitCount = useMemo(
    () =>
      !includeResearchNotes && totalHits === 0 && countHiddenResearchFn
        ? countHiddenResearchFn(deferredQuery)
        : 0,
    [includeResearchNotes, totalHits, countHiddenResearchFn, deferredQuery]
  );

  const effectiveSection = useMemo(() => {
    if (selectedSection === 'all') return 'all';
    return groups.some((g) => g.providerId === selectedSection) ? selectedSection : 'all';
  }, [groups, selectedSection]);

  const visibleGroups = useMemo(
    () =>
      effectiveSection === 'all'
        ? groups
        : groups.filter((group) => group.providerId === effectiveSection),
    [groups, effectiveSection]
  );

  const flatOptions = useMemo<FlatSearchOption[]>(() => {
    const items: FlatSearchOption[] = [];
    for (const group of visibleGroups) {
      const isExpanded = expandedProviders.has(group.providerId);
      const groupTotal = group.totalHitCount ?? group.hits.length;
      const visibleHits = isExpanded ? group.hits : group.hits.slice(0, 6);
      for (const hit of visibleHits) {
        const index = items.length;
        items.push({
          kind: 'hit',
          optionId: `archive-search-opt-${index}`,
          index,
          hit,
        });
      }
      if (!isExpanded && groupTotal > 6) {
        const index = items.length;
        items.push({
          kind: 'overflow',
          optionId: `archive-search-opt-${index}`,
          index,
          providerId: group.providerId,
          tab: group.tab,
          section: group.section,
          count: groupTotal,
          remainingCount: groupTotal - 6,
          overflowMode: group.overflowMode,
        });
      }
    }
    return items;
  }, [visibleGroups, expandedProviders]);

  const optionIndexByKey = useMemo(() => {
    const map = new Map<string, FlatSearchOption>();
    for (const opt of flatOptions) {
      if (opt.kind === 'hit') {
        map.set(`hit:${opt.hit.id}`, opt);
      } else {
        map.set(`overflow:${opt.providerId}`, opt);
      }
    }
    return map;
  }, [flatOptions]);

  const hasQuery = query.trim().length > 0;
  const waitingForSearch = hasQuery && !searchFn && !searchError;
  const showResults = open && hasQuery;
  const hasListbox = showResults && !searchError && !waitingForSearch && groups.length > 0;

  const resolvedActiveIndex = useMemo(() => {
    if (!hasListbox || flatOptions.length === 0) return -1;
    if (activeIndex < 0) return 0;
    return activeIndex >= flatOptions.length ? flatOptions.length - 1 : activeIndex;
  }, [hasListbox, flatOptions.length, activeIndex]);

  // Keep active option visible inside scrollable listbox only during keyboard navigation
  useEffect(() => {
    if (resolvedActiveIndex < 0 || navigationSourceRef.current !== 'keyboard') return;
    optionRefs.current[resolvedActiveIndex]?.scrollIntoView?.({ block: 'nearest' });
  }, [resolvedActiveIndex]);

  // Focus search input when mobile panel expands or focusTrigger increments
  const prevMobileOpenRef = useRef(isMobileOpen);
  const prevFocusTriggerRef = useRef(focusTrigger);
  const suppressNextFocusOpenRef = useRef(false);
  useEffect(() => {
    const mobileJustOpened = isMobileOpen && !prevMobileOpenRef.current;
    const triggerIncremented = focusTrigger !== prevFocusTriggerRef.current && focusTrigger > 0;
    prevMobileOpenRef.current = isMobileOpen;
    prevFocusTriggerRef.current = focusTrigger;

    if (mobileJustOpened || triggerIncremented) {
      inputRef.current?.focus();
    }
  }, [isMobileOpen, focusTrigger]);

  useEffect(() => {
    const handleGlobalKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (open) {
          event.preventDefault();
          setOpen(false);
          setActiveIndex(-1);
          if (document.activeElement !== inputRef.current) {
            suppressNextFocusOpenRef.current = true;
            inputRef.current?.focus();
          }
        } else if (isMobileOpen && containerRef.current?.contains(document.activeElement)) {
          event.preventDefault();
          onRequestCloseMobile?.();
        }
      }
    };
    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, [open, isMobileOpen, onRequestCloseMobile]);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
        setActiveIndex(-1);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, [open]);

  // Dismiss search popover whenever URL hash or history state changes
  useEffect(() => {
    const handleRouteChange = () => {
      setOpen(false);
      setActiveIndex(-1);
    };
    window.addEventListener('hashchange', handleRouteChange);
    window.addEventListener('popstate', handleRouteChange);
    return () => {
      window.removeEventListener('hashchange', handleRouteChange);
      window.removeEventListener('popstate', handleRouteChange);
    };
  }, []);

  const activateOption = useCallback(
    (option: FlatSearchOption) => {
      if (option.kind === 'overflow' && option.overflowMode === 'inline-expand') {
        setExpandedProviders((prev) => {
          const next = new Set(prev);
          next.add(option.providerId);
          return next;
        });
        return;
      }
      setOpen(false);
      setActiveIndex(-1);
      if (option.kind === 'hit') {
        if (option.hit.galleryItem) {
          onSelectGalleryItem(option.hit.galleryItem);
        } else if (option.hit.galleryFile) {
          const file = option.hit.galleryFile;
          void import('../data/galleryData')
            .then(({ GALLERY_BY_FILE }) => {
              const resolved = GALLERY_BY_FILE.get(file);
              if (resolved) {
                onSelectGalleryItem(resolved);
              }
            })
            .catch(() => {
              onSelectHit(option.hit);
            });
        } else if (option.hit.storyId && !option.hit.story) {
          const targetStoryId = option.hit.storyId;
          void import('../data/localStories')
            .then(({ ENRICHED_LOCAL_STORIES }) => {
              const resolvedStory = ENRICHED_LOCAL_STORIES.find((s) => s.id === targetStoryId);
              onSelectHit(resolvedStory ? { ...option.hit, story: resolvedStory } : option.hit);
            })
            .catch(() => {
              onSelectHit(option.hit);
            });
        } else {
          onSelectHit(option.hit);
        }
      } else {
        onViewAllInSection(option.tab, query.trim(), option.providerId);
      }
    },
    [onSelectGalleryItem, onSelectHit, onViewAllInSection, query]
  );

  const handleInputKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      if (open) {
        event.preventDefault();
        event.stopPropagation();
        setOpen(false);
        setActiveIndex(-1);
      } else if (isMobileOpen && onRequestCloseMobile) {
        event.preventDefault();
        event.stopPropagation();
        onRequestCloseMobile();
      }
      return;
    }

    if (!hasQuery) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      navigationSourceRef.current = 'keyboard';
      if (!open) {
        setOpen(true);
        if (flatOptions.length > 0) setActiveIndex(0);
        return;
      }
      if (flatOptions.length > 0) {
        setActiveIndex((prev) => (Math.max(prev, 0) + 1) % flatOptions.length);
      }
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      navigationSourceRef.current = 'keyboard';
      if (!open) {
        setOpen(true);
        if (flatOptions.length > 0) setActiveIndex(flatOptions.length - 1);
        return;
      }
      if (flatOptions.length > 0) {
        setActiveIndex((prev) => (prev <= 0 ? flatOptions.length - 1 : prev - 1));
      }
    } else if (event.key === 'Home' && open && flatOptions.length > 0) {
      event.preventDefault();
      navigationSourceRef.current = 'keyboard';
      setActiveIndex(0);
    } else if (event.key === 'End' && open && flatOptions.length > 0) {
      event.preventDefault();
      navigationSourceRef.current = 'keyboard';
      setActiveIndex(flatOptions.length - 1);
    } else if (
      event.key === 'Enter' &&
      open &&
      resolvedActiveIndex >= 0 &&
      flatOptions[resolvedActiveIndex]
    ) {
      event.preventDefault();
      activateOption(flatOptions[resolvedActiveIndex]);
    }
  };

  const handleSelectSuggestion = useCallback(
    (suggestion: string) => {
      if (suggestion.trim().length > 0) {
        ensureSearchLoaded();
      }
      setQuery(suggestion);
      setExpandedProviders(new Set());
      setSelectedSection('all');
      setActiveIndex(suggestion.trim().length > 0 ? 0 : -1);
      setOpen(true);
      inputRef.current?.focus();
    },
    [ensureSearchLoaded]
  );

  const handleSelectSection = useCallback((section: string) => {
    setSelectedSection(section);
    setActiveIndex(0);
  }, []);

  const handlePointerActiveIndex = useCallback((index: number) => {
    navigationSourceRef.current = 'pointer';
    setActiveIndex(index);
  }, []);

  const activeOptionId =
    hasListbox && resolvedActiveIndex >= 0 && flatOptions[resolvedActiveIndex]
      ? flatOptions[resolvedActiveIndex].optionId
      : undefined;

  return (
    /* biome-ignore lint/a11y/noStaticElementInteractions: container listens for bubbled onBlur to close combobox popover when focus leaves */
    <div
      ref={containerRef}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setOpen(false);
          setActiveIndex(-1);
        }
      }}
      className="print-hidden relative flex-1 min-w-0 sm:flex-none sm:w-64 lg:w-72"
    >
      <label htmlFor="global-archive-search" className="sr-only">
        Search entire archive
      </label>
      <div className="relative flex items-center">
        <Search
          className="w-4 h-4 text-ink-secondary pointer-events-none absolute left-3"
          aria-hidden="true"
        />
        <input
          ref={inputRef}
          id="global-archive-search"
          type="search"
          role="combobox"
          aria-expanded={showResults}
          aria-autocomplete="list"
          aria-controls={hasListbox ? 'global-archive-search-results' : undefined}
          aria-activedescendant={activeOptionId}
          value={query}
          onFocus={() => {
            if (suppressNextFocusOpenRef.current) {
              suppressNextFocusOpenRef.current = false;
              return;
            }
            ensureSearchLoaded();
            setOpen(true);
          }}
          onChange={(e) => {
            const nextValue = e.target.value;
            const nextHasQuery = nextValue.trim().length > 0;
            if (nextHasQuery) {
              ensureSearchLoaded();
            }
            setQuery(nextValue);
            setExpandedProviders(new Set());
            setSelectedSection('all');
            setActiveIndex(nextHasQuery ? 0 : -1);
            setOpen(true);
          }}
          onKeyDown={handleInputKeyDown}
          placeholder={
            useCompactPlaceholder || isMobileOpen ? 'Search archive…' : 'Search archive… (Ctrl+K)'
          }
          autoComplete="off"
          className="w-full min-h-[40px] pl-9 pr-9 py-1.5 rounded-lg bg-paper-bg border border-control-border text-sm text-ink-primary placeholder:text-ink-secondary"
        />
        {hasQuery && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setExpandedProviders(new Set());
              setSelectedSection('all');
              setOpen(false);
              setActiveIndex(-1);
              inputRef.current?.focus();
            }}
            aria-label="Clear archive search"
            className="absolute right-2 p-1 rounded text-ink-secondary hover:text-ink-primary cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </div>

      <div className="sr-only" aria-live="polite" role="status">
        {searchError
          ? 'Unable to load archive search index. Use Retry search to try again.'
          : waitingForSearch || isLoadingSearch
            ? 'Loading archive search index…'
            : hasQuery
              ? `${totalHits} ${totalHits === 1 ? 'result' : 'results'} across ${groups.length} ${
                  groups.length === 1 ? 'section' : 'sections'
                } for ${query.trim()}`
              : ''}
      </div>

      {showResults && (
        <div className="popover-reveal absolute left-0 sm:left-auto sm:right-0 mt-1.5 w-[min(26rem,calc(100vw-2rem))] sm:w-[26rem] max-h-[min(68vh,26rem)] sm:max-h-[min(70vh,38rem)] flex flex-col overflow-hidden rounded-xl bg-card-surface border border-control-border shadow-floating z-40 divide-y divide-border-hairline">
          <TabErrorBoundary
            resetKey={`${query}-${popoverRetryTick}`}
            title="Unable to load search results"
            retryLabel="Retry search"
            onRetry={handleRetryPopover}
          >
            <Suspense
              key={`search-popover-${popoverRetryTick}`}
              fallback={
                <div className="p-4 text-sm text-ink-secondary" role="status" aria-live="polite">
                  Loading archive search index…
                </div>
              }
            >
              <LazyArchiveSearchPopover
                query={query}
                groups={visibleGroups}
                allGroups={groups}
                selectedSection={effectiveSection}
                onSelectSection={handleSelectSection}
                includeResearchNotes={includeResearchNotes}
                hiddenResearchHitCount={hiddenResearchHitCount}
                onToggleResearchNotes={() => {
                  setIncludeResearchNotes((prev) => !prev);
                  setSelectedSection('all');
                }}
                onSelectSuggestion={handleSelectSuggestion}
                expandedProviders={expandedProviders}
                totalHits={totalHits}
                activeIndex={resolvedActiveIndex}
                searchError={searchError}
                waitingForSearch={waitingForSearch}
                isCompactViewport={useCompactPlaceholder || isMobileOpen}
                optionIndexByKey={optionIndexByKey}
                optionRefs={optionRefs}
                onRetrySearch={ensureSearchLoaded}
                onSetActiveIndex={handlePointerActiveIndex}
                onActivateOption={activateOption}
              />
            </Suspense>
          </TabErrorBoundary>
        </div>
      )}
    </div>
  );
}
