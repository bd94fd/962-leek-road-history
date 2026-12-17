import { Search, X } from 'lucide-react';
import {
  Component,
  type ErrorInfo,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  Suspense,
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { GalleryItem } from '../data/types';
import type { ArchiveSearchGroup, ArchiveSearchHit } from '../utils/archiveSearch';
import type { TabId } from '../utils/hashState';
import { createRetryableLazy } from '../utils/retryableLazy';
import type { FlatSearchOption } from './ArchiveSearchPopover';

const archiveSearchPopoverLazy = createRetryableLazy(() => import('./ArchiveSearchPopover'));

interface SearchPopoverErrorBoundaryProps {
  resetKey: string;
  onRetry: () => void;
  children: ReactNode;
}

interface SearchPopoverErrorBoundaryState {
  hasError: boolean;
}

class SearchPopoverErrorBoundary extends Component<
  SearchPopoverErrorBoundaryProps,
  SearchPopoverErrorBoundaryState
> {
  state: SearchPopoverErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): SearchPopoverErrorBoundaryState {
    return { hasError: true };
  }

  componentDidUpdate(prevProps: SearchPopoverErrorBoundaryProps) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false });
    }
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Handled gracefully with compact retry recovery UI
  }

  private handleRetry = () => {
    this.props.onRetry();
    this.setState({ hasError: false });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-4 space-y-2.5 text-sm text-[#1E1C1A]" role="alert">
          <p className="font-semibold text-[#9E3B2E]">Unable to load search results</p>
          <p className="text-xs text-[#57524C]">
            A network or loading error interrupted archive search. Please try again.
          </p>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={this.handleRetry}
            className="inline-flex items-center px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold bg-[#9E3B2E] text-white hover:bg-[#822F24] transition-colors cursor-pointer"
          >
            Retry search
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

type SearchArchiveFn = (rawQuery: string) => ArchiveSearchGroup[];

interface ArchiveSearchProps {
  onSelectHit: (hit: ArchiveSearchHit) => void;
  onViewAllInSection: (tab: TabId, query: string) => void;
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
  const [expandedProviders, setExpandedProviders] = useState<ReadonlySet<string>>(() => new Set());
  const [searchFn, setSearchFn] = useState<SearchArchiveFn | null>(null);
  const [isLoadingSearch, setIsLoadingSearch] = useState(false);
  const [searchError, setSearchError] = useState(false);
  const [popoverRetryTick, setPopoverRetryTick] = useState(0);
  const [useCompactPlaceholder, setUseCompactPlaceholder] = useState(false);
  const loadPromiseRef = useRef<Promise<SearchArchiveFn | null> | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const optionRefs = useRef<Array<HTMLDivElement | null>>([]);

  const handleRetryPopover = useCallback(() => {
    archiveSearchPopoverLazy.retry();
    setPopoverRetryTick((n) => n + 1);
  }, []);

  const LazyArchiveSearchPopover = archiveSearchPopoverLazy.getComponent();

  // Use a touch-appropriate placeholder without "(Ctrl+K)" on narrow or coarse-pointer viewports
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const narrowMql = window.matchMedia('(max-width: 767px)');
    const coarseMql = window.matchMedia('(pointer: coarse)');
    const syncPlaceholder = () => {
      setUseCompactPlaceholder(narrowMql.matches || coarseMql.matches);
    };
    syncPlaceholder();
    narrowMql.addEventListener?.('change', syncPlaceholder);
    coarseMql.addEventListener?.('change', syncPlaceholder);
    return () => {
      narrowMql.removeEventListener?.('change', syncPlaceholder);
      coarseMql.removeEventListener?.('change', syncPlaceholder);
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
          setIsLoadingSearch(false);
          setSearchError(false);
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
    () => (searchFn ? searchFn(deferredQuery) : []),
    [searchFn, deferredQuery]
  );
  const totalHits = useMemo(
    () => groups.reduce((sum, group) => sum + group.hits.length, 0),
    [groups]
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
      if (!isExpanded && group.hits.length > 6) {
        const index = items.length;
        items.push({
          kind: 'overflow',
          optionId: `archive-search-opt-${index}`,
          index,
          providerId: group.providerId,
          tab: group.tab,
          section: group.section,
          count: group.hits.length,
          remainingCount: group.hits.length - 6,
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

  // Keep active option visible inside scrollable listbox
  useEffect(() => {
    if (resolvedActiveIndex < 0) return;
    optionRefs.current[resolvedActiveIndex]?.scrollIntoView?.({ block: 'nearest' });
  }, [resolvedActiveIndex]);

  // Focus search input when mobile panel expands or focusTrigger increments
  const prevMobileOpenRef = useRef(isMobileOpen);
  const prevFocusTriggerRef = useRef(focusTrigger);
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
      const isCmdK =
        (event.metaKey || event.ctrlKey) && !event.altKey && event.key.toLowerCase() === 'k';
      const isSlash = event.key === '/' && !event.metaKey && !event.ctrlKey && !event.altKey;
      if (isCmdK || isSlash) {
        const target = event.target as HTMLElement | null;
        const tag = target?.tagName;
        if (
          tag === 'INPUT' ||
          tag === 'TEXTAREA' ||
          tag === 'SELECT' ||
          target?.isContentEditable
        ) {
          return;
        }
        event.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      } else if (event.key === 'Escape') {
        if (open) {
          setOpen(false);
          setActiveIndex(-1);
          inputRef.current?.focus();
        } else if (isMobileOpen && containerRef.current?.contains(document.activeElement)) {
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
        } else {
          onSelectHit(option.hit);
        }
      } else {
        onViewAllInSection(option.tab, query.trim());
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
      setActiveIndex(0);
    } else if (event.key === 'End' && open && flatOptions.length > 0) {
      event.preventDefault();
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
          className="w-4 h-4 text-[#57524C] pointer-events-none absolute left-3"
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
            if (query.trim().length > 0) {
              ensureSearchLoaded();
            }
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
          className="w-full min-h-[40px] pl-9 pr-9 py-1.5 rounded-lg bg-[#F7F4EE] border border-[#8C8377] text-sm text-[#1E1C1A] placeholder:text-[#57524C]"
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
            className="absolute right-2 p-1 rounded text-[#57524C] hover:text-[#1E1C1A] cursor-pointer"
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
        <div className="popover-reveal absolute left-0 sm:left-auto sm:right-0 mt-1.5 w-[min(26rem,calc(100vw-2rem))] sm:w-[26rem] max-h-[26rem] flex flex-col overflow-hidden rounded-xl bg-white border border-[#8C8377] shadow-lg z-40 divide-y divide-[#DFD8CC]">
          <SearchPopoverErrorBoundary
            resetKey={`${query}-${popoverRetryTick}`}
            onRetry={handleRetryPopover}
          >
            <Suspense
              key={`search-popover-${popoverRetryTick}`}
              fallback={
                <div className="p-4 text-sm text-[#57524C]" role="status" aria-live="polite">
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
                onSelectSuggestion={handleSelectSuggestion}
                expandedProviders={expandedProviders}
                totalHits={totalHits}
                activeIndex={resolvedActiveIndex}
                searchError={searchError}
                waitingForSearch={waitingForSearch}
                optionIndexByKey={optionIndexByKey}
                optionRefs={optionRefs}
                onRetrySearch={ensureSearchLoaded}
                onSetActiveIndex={setActiveIndex}
                onActivateOption={activateOption}
              />
            </Suspense>
          </SearchPopoverErrorBoundary>
        </div>
      )}
    </div>
  );
}
