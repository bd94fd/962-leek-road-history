import { Search, X } from 'lucide-react';
import {
  type KeyboardEvent as ReactKeyboardEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { GalleryItem } from '../data/types';
import type { ArchiveSearchGroup, ArchiveSearchHit } from '../utils/archiveSearch';
import type { TabId } from '../utils/hashState';

type SearchArchiveFn = (rawQuery: string) => ArchiveSearchGroup[];

interface ArchiveSearchProps {
  onSelectHit: (hit: ArchiveSearchHit) => void;
  onViewAllInSection: (tab: TabId, query: string) => void;
  onSelectGalleryItem: (item: GalleryItem) => void;
  isMobileOpen?: boolean;
  focusTrigger?: number;
  onRequestCloseMobile?: () => void;
}

type FlatSearchOption =
  | {
      kind: 'hit';
      optionId: string;
      index: number;
      hit: ArchiveSearchHit;
    }
  | {
      kind: 'overflow';
      optionId: string;
      index: number;
      tab: TabId;
      section: ArchiveSearchGroup['section'];
      count: number;
    };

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

  const flatOptions = useMemo<FlatSearchOption[]>(() => {
    const items: FlatSearchOption[] = [];
    for (const group of groups) {
      for (const hit of group.hits.slice(0, 6)) {
        const index = items.length;
        items.push({
          kind: 'hit',
          optionId: `archive-search-opt-${index}`,
          index,
          hit,
        });
      }
      if (group.hits.length > 6) {
        const index = items.length;
        items.push({
          kind: 'overflow',
          optionId: `archive-search-opt-${index}`,
          index,
          tab: group.tab,
          section: group.section,
          count: group.hits.length,
        });
      }
    }
    return items;
  }, [groups]);

  const optionIndexByKey = useMemo(() => {
    const map = new Map<string, FlatSearchOption>();
    for (const opt of flatOptions) {
      if (opt.kind === 'hit') {
        map.set(`hit:${opt.hit.id}`, opt);
      } else {
        map.set(`overflow:${opt.section}`, opt);
      }
    }
    return map;
  }, [flatOptions]);

  const hasQuery = query.trim().length > 0;
  const waitingForSearch = hasQuery && !searchFn && !searchError;
  const showResults = open && hasQuery;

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

  // Focus search input after mobile panel expands or when explicitly triggered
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
      if ((event.metaKey || event.ctrlKey) && !event.altKey && event.key.toLowerCase() === 'k') {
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

  const activeOptionId =
    showResults && activeIndex >= 0 && flatOptions[activeIndex]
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
          aria-controls={showResults ? 'global-archive-search-results' : undefined}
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
        <div
          id="global-archive-search-results"
          role="listbox"
          tabIndex={-1}
          aria-label="Archive search results"
          className="popover-reveal absolute left-0 sm:left-auto sm:right-0 mt-1.5 w-[min(26rem,calc(100vw-2rem))] sm:w-[26rem] max-h-[26rem] overflow-y-auto rounded-xl bg-white border border-[#8C8377] shadow-lg z-40 divide-y divide-[#DFD8CC]"
        >
          {searchError ? (
            <div className="p-4 space-y-2.5 text-sm text-[#1E1C1A]" role="alert">
              <p className="font-semibold text-[#9E3B2E]">Unable to load archive search index</p>
              <p className="text-xs text-[#57524C]">
                A network error interrupted downloading the search index. Check your connection and
                try again.
              </p>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => ensureSearchLoaded()}
                className="inline-flex items-center px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold bg-[#9E3B2E] text-white hover:bg-[#822F24] transition-colors cursor-pointer"
              >
                Retry search
              </button>
            </div>
          ) : waitingForSearch ? (
            <div className="p-4 text-sm text-[#57524C]" role="status" aria-live="polite">
              Loading archive search index…
            </div>
          ) : (
            <>
              <div className="px-3.5 py-2 bg-[#EFEAE0] flex flex-wrap items-center justify-between gap-2 text-xs font-mono-ref text-[#2B3A4A]">
                <span>
                  {totalHits} {totalHits === 1 ? 'match' : 'matches'} for “{query.trim()}”
                </span>
                <span className="text-[11px] text-[#57524C]">
                  ↑↓ Navigate · Enter Open · Esc Close
                </span>
              </div>

              {groups.length === 0 ? (
                <div className="p-4 text-sm text-[#57524C]">
                  No verified records match “{query.trim()}”. Try a surname (e.g. Timmis), house
                  number (e.g. 956), landmark (e.g. Ivy House), or year (e.g. 1964).
                </div>
              ) : (
                groups.map((group) => {
                  const groupHeadingId = `archive-search-group-${group.tab}`;
                  const overflowOption = optionIndexByKey.get(`overflow:${group.section}`);
                  return (
                    // biome-ignore lint/a11y/useSemanticElements: WAI-ARIA listbox group requires role="group"
                    <div
                      key={group.section}
                      role="group"
                      aria-labelledby={groupHeadingId}
                      className="p-2"
                    >
                      <div
                        id={groupHeadingId}
                        className="px-2 py-1 text-xs font-mono-ref uppercase tracking-wider text-[#9E3B2E] flex items-center justify-between"
                      >
                        <span>{group.section}</span>
                        <span>{group.hits.length}</span>
                      </div>
                      <div className="space-y-0.5">
                        {group.hits.slice(0, 6).map((hit) => {
                          const opt = optionIndexByKey.get(`hit:${hit.id}`);
                          if (!opt) return null;
                          const isActive = opt.index === activeIndex;
                          return (
                            // biome-ignore lint/a11y/useFocusableInteractive: WAI-ARIA 1.2 combobox keeps focus on input via aria-activedescendant
                            // biome-ignore lint/a11y/useKeyWithClickEvents: keyboard selection is handled by the combobox input
                            <div
                              key={hit.id}
                              ref={(el) => {
                                optionRefs.current[opt.index] = el;
                              }}
                              id={opt.optionId}
                              role="option"
                              aria-selected={isActive}
                              onMouseEnter={() => setActiveIndex(opt.index)}
                              onMouseDown={(e) => e.preventDefault()}
                              onClick={() => activateOption(opt)}
                              className={`w-full text-left px-2.5 py-2 rounded-lg transition-colors cursor-pointer ${
                                isActive
                                  ? 'bg-[#EFEAE0] ring-1 ring-[#9E3B2E]/50'
                                  : 'hover:bg-[#F7F4EE]'
                              }`}
                            >
                              <div className="text-sm font-semibold text-[#1E1C1A] leading-snug">
                                {hit.title}
                              </div>
                              <div className="text-xs text-[#57524C] truncate mt-0.5">
                                {hit.subtitle}
                              </div>
                            </div>
                          );
                        })}
                        {overflowOption && (
                          // biome-ignore lint/a11y/useFocusableInteractive: WAI-ARIA 1.2 combobox keeps focus on input via aria-activedescendant
                          // biome-ignore lint/a11y/useKeyWithClickEvents: keyboard selection is handled by the combobox input
                          <div
                            ref={(el) => {
                              optionRefs.current[overflowOption.index] = el;
                            }}
                            id={overflowOption.optionId}
                            role="option"
                            aria-selected={overflowOption.index === activeIndex}
                            onMouseEnter={() => setActiveIndex(overflowOption.index)}
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => activateOption(overflowOption)}
                            className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-mono-ref text-[#2B3A4A] transition-colors cursor-pointer ${
                              overflowOption.index === activeIndex
                                ? 'bg-[#EFEAE0] underline ring-1 ring-[#9E3B2E]/50'
                                : 'hover:bg-[#F7F4EE] hover:underline'
                            }`}
                          >
                            View all {group.hits.length} matches in {group.section} →
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
