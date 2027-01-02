import {
  type MutableRefObject,
  type KeyboardEvent as ReactKeyboardEvent,
  type RefObject,
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { GalleryItem } from '../data/types';
import type {
  ArchiveSearchGroup,
  ArchiveSearchHit,
  ArchiveSearchOptions,
} from '../utils/archiveSearch';
import type { TabId } from '../utils/hashState';
import ArchiveSearchPopover, { type FlatSearchOption } from './ArchiveSearchPopover';

type SearchArchiveFn = (rawQuery: string, options?: ArchiveSearchOptions) => ArchiveSearchGroup[];
type CountHiddenResearchHitsFn = (rawQuery: string) => number;

export interface ArchiveSearchA11yState {
  hasListbox: boolean;
  activeOptionId: string | undefined;
}

export interface ArchiveSearchRuntimeProps {
  query: string;
  open: boolean;
  isCompactViewport: boolean;
  inputRef: RefObject<HTMLInputElement | null>;
  keyDownHandlerRef: MutableRefObject<
    ((event: ReactKeyboardEvent<HTMLInputElement>) => void) | null
  >;
  onQueryChange: (nextQuery: string) => void;
  onOpenChange: (nextOpen: boolean) => void;
  onA11yStateChange: (next: ArchiveSearchA11yState) => void;
  onSelectHit: (hit: ArchiveSearchHit) => void;
  onViewAllInSection: (tab: TabId, query: string, providerId?: string) => void;
  onSelectGalleryItem: (item: GalleryItem) => void;
}

export default function ArchiveSearchRuntime({
  query,
  open,
  isCompactViewport,
  inputRef,
  keyDownHandlerRef,
  onQueryChange,
  onOpenChange,
  onA11yStateChange,
  onSelectHit,
  onViewAllInSection,
  onSelectGalleryItem,
}: ArchiveSearchRuntimeProps) {
  const [activeIndex, setActiveIndex] = useState(-1);
  const [selectedSection, setSelectedSection] = useState<string>('all');
  const [includeResearchNotes, setIncludeResearchNotes] = useState(false);
  const [expandedProviders, setExpandedProviders] = useState<ReadonlySet<string>>(() => new Set());
  const [searchFn, setSearchFn] = useState<SearchArchiveFn | null>(null);
  const [countHiddenResearchFn, setCountHiddenResearchFn] =
    useState<CountHiddenResearchHitsFn | null>(null);
  const [isLoadingSearch, setIsLoadingSearch] = useState(false);
  const [searchError, setSearchError] = useState(false);
  const loadPromiseRef = useRef<Promise<SearchArchiveFn | null> | null>(null);
  const idleWarmupCleanupRef = useRef<(() => void) | null>(null);
  const navigationSourceRef = useRef<'keyboard' | 'pointer'>('pointer');
  const optionRefs = useRef<Array<HTMLDivElement | null>>([]);
  const prevQueryRef = useRef(query);

  useEffect(() => {
    return () => {
      idleWarmupCleanupRef.current?.();
      idleWarmupCleanupRef.current = null;
    };
  }, []);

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

  // Begin loading search index immediately when runtime mounts
  useEffect(() => {
    ensureSearchLoaded();
  }, [ensureSearchLoaded]);

  // Reset per-query selection state whenever query text changes
  useEffect(() => {
    if (prevQueryRef.current !== query) {
      prevQueryRef.current = query;
      setExpandedProviders(new Set());
      setSelectedSection('all');
      setActiveIndex(query.trim().length > 0 ? 0 : -1);
    }
  }, [query]);

  useEffect(() => {
    if (!open) {
      setActiveIndex(-1);
    }
  }, [open]);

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

  const activeOptionId =
    hasListbox && resolvedActiveIndex >= 0 && flatOptions[resolvedActiveIndex]
      ? flatOptions[resolvedActiveIndex].optionId
      : undefined;

  useEffect(() => {
    onA11yStateChange({ hasListbox, activeOptionId });
  }, [hasListbox, activeOptionId, onA11yStateChange]);

  useEffect(() => {
    if (resolvedActiveIndex < 0 || navigationSourceRef.current !== 'keyboard') return;
    optionRefs.current[resolvedActiveIndex]?.scrollIntoView?.({ block: 'nearest' });
  }, [resolvedActiveIndex]);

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
      onOpenChange(false);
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
    [onOpenChange, onSelectGalleryItem, onSelectHit, onViewAllInSection, query]
  );

  const handleRuntimeKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLInputElement>) => {
      if (!hasQuery) return;

      if (event.key === 'ArrowDown') {
        event.preventDefault();
        navigationSourceRef.current = 'keyboard';
        if (!open) {
          onOpenChange(true);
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
          onOpenChange(true);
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
    },
    [activateOption, flatOptions, hasQuery, onOpenChange, open, resolvedActiveIndex]
  );

  useEffect(() => {
    keyDownHandlerRef.current = handleRuntimeKeyDown;
    return () => {
      keyDownHandlerRef.current = null;
    };
  }, [handleRuntimeKeyDown, keyDownHandlerRef]);

  const handleSelectSuggestion = useCallback(
    (suggestion: string) => {
      if (suggestion.trim().length > 0) {
        ensureSearchLoaded();
      }
      onQueryChange(suggestion);
      setExpandedProviders(new Set());
      setSelectedSection('all');
      setActiveIndex(suggestion.trim().length > 0 ? 0 : -1);
      onOpenChange(true);
      inputRef.current?.focus();
    },
    [ensureSearchLoaded, inputRef, onOpenChange, onQueryChange]
  );

  const handleSelectSection = useCallback((section: string) => {
    setSelectedSection(section);
    setActiveIndex(0);
  }, []);

  const handlePointerActiveIndex = useCallback((index: number) => {
    navigationSourceRef.current = 'pointer';
    setActiveIndex(index);
  }, []);

  return (
    <>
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
          <ArchiveSearchPopover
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
            isCompactViewport={isCompactViewport}
            optionIndexByKey={optionIndexByKey}
            optionRefs={optionRefs}
            onRetrySearch={ensureSearchLoaded}
            onSetActiveIndex={handlePointerActiveIndex}
            onActivateOption={activateOption}
          />
        </div>
      )}
    </>
  );
}
