import { Search, X } from 'lucide-react';
import {
  lazy,
  type KeyboardEvent as ReactKeyboardEvent,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { GalleryItem } from '../data/types';
import type { ArchiveSearchGroup, ArchiveSearchHit } from '../utils/archiveSearch';
import type { TabId } from '../utils/hashState';
import type { FlatSearchOption } from './ArchiveSearchPopover';

const LazyArchiveSearchPopover = lazy(() => import('./ArchiveSearchPopover'));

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
  const loadPromiseRef = useRef<Promise<SearchArchiveFn | null> | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const optionRefs = useRef<Array<HTMLDivElement | null>>([]);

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

  const groups = useMemo(() => (searchFn ? searchFn(query) : []), [searchFn, query]);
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

  // Reset inline-expanded groups and section filter whenever query changes
  useEffect(() => {
    void query;
    setExpandedProviders(new Set());
    setSelectedSection('all');
  }, [query]);

  // Reset active option when query or result set changes
  useEffect(() => {
    if (!showResults || !query.trim() || flatOptions.length === 0) {
      setActiveIndex(-1);
    } else {
      setActiveIndex(0);
    }
  }, [showResults, query, flatOptions.length]);

  // Keep active option visible inside scrollable listbox
  useEffect(() => {
    if (activeIndex < 0) return;
    optionRefs.current[activeIndex]?.scrollIntoView?.({ block: 'nearest' });
  }, [activeIndex]);

  // Focus search input when mobile panel expands or focusTrigger increments
  const prevMobileOpenRef = useRef(isMobileOpen);
  const prevFocusTriggerRef = useRef(focusTrigger);
  useEffect(() => {
    const mobileJustOpened = isMobileOpen && !prevMobileOpenRef.current;
    const triggerIncremented = focusTrigger !== prevFocusTriggerRef.current && focusTrigger > 0;
    prevMobileOpenRef.current = isMobileOpen;
    prevFocusTriggerRef.current = focusTrigger;

    if (mobileJustOpened || triggerIncremented) {
      ensureSearchLoaded();
      inputRef.current?.focus();
    }
  }, [isMobileOpen, focusTrigger, ensureSearchLoaded]);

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
        ensureSearchLoaded();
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
  }, [open, isMobileOpen, onRequestCloseMobile, ensureSearchLoaded]);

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
        setActiveIndex((prev) => (prev + 1) % flatOptions.length);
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
    } else if (event.key === 'Enter' && open && activeIndex >= 0 && flatOptions[activeIndex]) {
      event.preventDefault();
      activateOption(flatOptions[activeIndex]);
    }
  };

  const handleSelectSuggestion = useCallback(
    (suggestion: string) => {
      ensureSearchLoaded();
      setQuery(suggestion);
      setSelectedSection('all');
      setOpen(true);
      inputRef.current?.focus();
    },
    [ensureSearchLoaded]
  );

  const activeOptionId =
    hasListbox && activeIndex >= 0 && flatOptions[activeIndex]
      ? flatOptions[activeIndex].optionId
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
            ensureSearchLoaded();
            setOpen(true);
          }}
          onChange={(e) => {
            ensureSearchLoaded();
            setQuery(e.target.value);
            setOpen(true);
          }}
          onKeyDown={handleInputKeyDown}
          placeholder="Search archive… (Ctrl+K)"
          autoComplete="off"
          className="w-full min-h-[40px] pl-9 pr-9 py-1.5 rounded-lg bg-[#F7F4EE] border border-[#8C8377] text-sm text-[#1E1C1A] placeholder:text-[#57524C]"
        />
        {hasQuery && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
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
        <div className="popover-reveal absolute left-0 sm:left-auto sm:right-0 mt-1.5 w-[min(26rem,calc(100vw-2rem))] sm:w-[26rem] max-h-[26rem] overflow-y-auto rounded-xl bg-white border border-[#8C8377] shadow-lg z-40 divide-y divide-[#DFD8CC]">
          <Suspense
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
              onSelectSection={setSelectedSection}
              onSelectSuggestion={handleSelectSuggestion}
              expandedProviders={expandedProviders}
              totalHits={totalHits}
              activeIndex={activeIndex}
              searchError={searchError}
              waitingForSearch={waitingForSearch}
              optionIndexByKey={optionIndexByKey}
              optionRefs={optionRefs}
              onRetrySearch={ensureSearchLoaded}
              onSetActiveIndex={setActiveIndex}
              onActivateOption={activateOption}
            />
          </Suspense>
        </div>
      )}
    </div>
  );
}
