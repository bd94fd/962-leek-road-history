import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import type { GalleryItem } from '../data/types';
import type { ArchiveSearchGroup, ArchiveSearchHit } from '../utils/archiveSearch';
import type { TabId } from '../utils/hashState';

type SearchArchiveFn = (rawQuery: string) => ArchiveSearchGroup[];

interface ArchiveSearchProps {
  onNavigateTab: (tab: TabId) => void;
  onSelectGalleryItem: (item: GalleryItem) => void;
}

export function ArchiveSearch({ onNavigateTab, onSelectGalleryItem }: ArchiveSearchProps) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [searchFn, setSearchFn] = useState<SearchArchiveFn | null>(null);
  const [isLoadingSearch, setIsLoadingSearch] = useState(false);
  const loadPromiseRef = useRef<Promise<SearchArchiveFn> | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const ensureSearchLoaded = useCallback(() => {
    if (searchFn) return;
    if (!loadPromiseRef.current) {
      setIsLoadingSearch(true);
      loadPromiseRef.current = import('../utils/archiveSearch')
        .then((mod) => {
          setSearchFn(() => mod.searchArchive);
          setIsLoadingSearch(false);
          return mod.searchArchive;
        })
        .catch((err) => {
          loadPromiseRef.current = null;
          setIsLoadingSearch(false);
          throw err;
        });
    }
  }, [searchFn]);

  const groups = useMemo(() => (searchFn ? searchFn(query) : []), [searchFn, query]);
  const totalHits = useMemo(
    () => groups.reduce((sum, group) => sum + group.hits.length, 0),
    [groups]
  );

  useEffect(() => {
    const handleGlobalKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && !event.altKey && event.key.toLowerCase() === 'k') {
        const target = event.target as HTMLElement | null;
        const tag = target?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) {
          return;
        }
        event.preventDefault();
        ensureSearchLoaded();
        inputRef.current?.focus();
        setOpen(true);
      } else if (event.key === 'Escape' && open) {
        setOpen(false);
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, [open, ensureSearchLoaded]);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, [open]);

  const handleSelectHit = (hit: ArchiveSearchHit) => {
    setOpen(false);
    if (hit.galleryItem) {
      onSelectGalleryItem(hit.galleryItem);
    } else {
      onNavigateTab(hit.tab);
    }
  };

  const hasQuery = query.trim().length > 0;
  const waitingForSearch = hasQuery && !searchFn;

  return (
    <div ref={containerRef} className="print-hidden relative w-full sm:w-72 lg:w-80">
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
          placeholder="Search archive… (Ctrl+K)"
          aria-controls={open && hasQuery ? 'global-archive-search-results' : undefined}
          autoComplete="off"
          className="w-full min-h-[40px] pl-9 pr-9 py-1.5 rounded-lg bg-[#F7F4EE] border border-[#8C8377] text-sm text-[#1E1C1A] placeholder:text-[#57524C]"
        />
        {hasQuery && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setOpen(false);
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
        {waitingForSearch || isLoadingSearch
          ? 'Loading archive search index…'
          : hasQuery
            ? `${totalHits} ${totalHits === 1 ? 'result' : 'results'} across ${groups.length} ${
                groups.length === 1 ? 'section' : 'sections'
              } for ${query.trim()}`
            : ''}
      </div>

      {open && hasQuery && (
        <div
          id="global-archive-search-results"
          role="region"
          aria-label="Archive search results"
          className="absolute right-0 mt-1.5 w-full sm:w-[26rem] max-h-[26rem] overflow-y-auto rounded-xl bg-white border border-[#8C8377] shadow-lg z-40 divide-y divide-[#DFD8CC]"
        >
          {waitingForSearch ? (
            <div className="p-4 text-sm text-[#57524C]" role="status" aria-live="polite">
              Loading archive search index…
            </div>
          ) : (
            <>
              <div className="px-3.5 py-2 bg-[#EFEAE0] flex items-center justify-between text-xs font-mono-ref text-[#2B3A4A]">
                <span>
                  {totalHits} {totalHits === 1 ? 'match' : 'matches'} for “{query.trim()}”
                </span>
                <span>Esc to close</span>
              </div>

              {groups.length === 0 ? (
                <div className="p-4 text-sm text-[#57524C]">
                  No verified records match “{query.trim()}”. Try a surname (e.g. Timmis), house number (e.g. 956), or year (e.g. 1964).
                </div>
              ) : (
                groups.map((group) => (
                  <div key={group.section} className="p-2">
                    <div className="px-2 py-1 text-xs font-mono-ref uppercase tracking-wider text-[#9E3B2E] flex items-center justify-between">
                      <span>{group.section}</span>
                      <span>{group.hits.length}</span>
                    </div>
                    <ul className="space-y-0.5">
                      {group.hits.slice(0, 6).map((hit) => (
                        <li key={hit.id}>
                          <button
                            type="button"
                            onClick={() => handleSelectHit(hit)}
                            className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-[#F7F4EE] transition-colors cursor-pointer"
                          >
                            <div className="text-sm font-semibold text-[#1E1C1A] leading-snug">
                              {hit.title}
                            </div>
                            <div className="text-xs text-[#57524C] truncate mt-0.5">{hit.subtitle}</div>
                          </button>
                        </li>
                      ))}
                      {group.hits.length > 6 && (
                        <li>
                          <button
                            type="button"
                            onClick={() => {
                              setOpen(false);
                              onNavigateTab(group.tab);
                            }}
                            className="w-full text-left px-2.5 py-1.5 text-xs font-mono-ref text-[#2B3A4A] hover:underline cursor-pointer"
                          >
                            View all {group.hits.length} matches in {group.section} →
                          </button>
                        </li>
                      )}
                    </ul>
                  </div>
                ))
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
