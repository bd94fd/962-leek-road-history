import { Search, X } from 'lucide-react';
import {
  type KeyboardEvent as ReactKeyboardEvent,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import type { GalleryItem } from '../data/types';
import { useMediaQuery } from '../hooks/useMediaQuery';
import type { ArchiveSearchHit } from '../utils/archiveSearch';
import type { TabId } from '../utils/hashState';
import { createRetryableLazy } from '../utils/retryableLazy';
import type { ArchiveSearchA11yState } from './ArchiveSearchRuntime';
import { TabErrorBoundary } from './TabErrorBoundary';

const archiveSearchRuntimeLazy = createRetryableLazy(() => import('./ArchiveSearchRuntime'));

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
  const [engaged, setEngaged] = useState(false);
  const [runtimeRetryTick, setRuntimeRetryTick] = useState(0);
  const [a11yState, setA11yState] = useState<ArchiveSearchA11yState>({
    hasListbox: false,
    activeOptionId: undefined,
  });

  // Use a touch-appropriate placeholder without "(Ctrl+K)" on narrow or coarse-pointer viewports
  const isNarrowViewport = useMediaQuery('(max-width: 767px)');
  const isCoarsePointer = useMediaQuery('(pointer: coarse)');
  const useCompactPlaceholder = isNarrowViewport || isCoarsePointer;
  const containerRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const keyDownHandlerRef = useRef<((event: ReactKeyboardEvent<HTMLInputElement>) => void) | null>(
    null
  );
  const prevMobileOpenRef = useRef(isMobileOpen);
  const prevFocusTriggerRef = useRef(focusTrigger);
  const suppressNextFocusOpenRef = useRef(false);

  const handleRetryRuntime = useCallback(() => {
    archiveSearchRuntimeLazy.retry();
    setRuntimeRetryTick((n) => n + 1);
  }, []);

  const LazyArchiveSearchRuntime = archiveSearchRuntimeLazy.getComponent();

  useEffect(() => {
    const mobileJustOpened = isMobileOpen && !prevMobileOpenRef.current;
    const triggerIncremented = focusTrigger !== prevFocusTriggerRef.current && focusTrigger > 0;
    prevMobileOpenRef.current = isMobileOpen;
    prevFocusTriggerRef.current = focusTrigger;

    if (mobileJustOpened || triggerIncremented) {
      setEngaged(true);
      inputRef.current?.focus();
    }
  }, [isMobileOpen, focusTrigger]);

  useEffect(() => {
    const handleGlobalKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (open) {
          event.preventDefault();
          setOpen(false);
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
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, [open]);

  // Dismiss search popover whenever URL hash or history state changes
  useEffect(() => {
    const handleRouteChange = () => {
      setOpen(false);
    };
    window.addEventListener('hashchange', handleRouteChange);
    window.addEventListener('popstate', handleRouteChange);
    return () => {
      window.removeEventListener('hashchange', handleRouteChange);
      window.removeEventListener('popstate', handleRouteChange);
    };
  }, []);

  const hasQuery = query.trim().length > 0;
  const showResults = open && hasQuery;

  const handleInputKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      if (open) {
        event.preventDefault();
        event.stopPropagation();
        setOpen(false);
      } else if (isMobileOpen && onRequestCloseMobile) {
        event.preventDefault();
        event.stopPropagation();
        onRequestCloseMobile();
      }
      return;
    }
    keyDownHandlerRef.current?.(event);
  };

  return (
    /* biome-ignore lint/a11y/noStaticElementInteractions: container listens for bubbled onBlur to close combobox popover when focus leaves */
    <div
      ref={containerRef}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setOpen(false);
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
          aria-controls={a11yState.hasListbox ? 'global-archive-search-results' : undefined}
          aria-activedescendant={a11yState.activeOptionId}
          value={query}
          onFocus={() => {
            if (suppressNextFocusOpenRef.current) {
              suppressNextFocusOpenRef.current = false;
              return;
            }
            setEngaged(true);
            setOpen(true);
          }}
          onChange={(e) => {
            setEngaged(true);
            setQuery(e.target.value);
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
              setOpen(false);
              inputRef.current?.focus();
            }}
            aria-label="Clear archive search"
            className="absolute right-2 p-1 rounded text-ink-secondary hover:text-ink-primary cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {engaged && (
        <TabErrorBoundary
          resetKey={`${query}-${runtimeRetryTick}`}
          title="Unable to load search results"
          retryLabel="Retry search"
          onRetry={handleRetryRuntime}
        >
          <Suspense
            key={`search-runtime-${runtimeRetryTick}`}
            fallback={
              showResults ? (
                <div className="popover-reveal absolute left-0 sm:left-auto sm:right-0 mt-1.5 w-[min(26rem,calc(100vw-2rem))] sm:w-[26rem] flex flex-col overflow-hidden rounded-xl bg-card-surface border border-control-border shadow-floating z-40">
                  <div className="p-4 text-sm text-ink-secondary" role="status" aria-live="polite">
                    Loading archive search index…
                  </div>
                </div>
              ) : null
            }
          >
            <LazyArchiveSearchRuntime
              query={query}
              open={open}
              isCompactViewport={useCompactPlaceholder || isMobileOpen}
              inputRef={inputRef}
              keyDownHandlerRef={keyDownHandlerRef}
              onQueryChange={setQuery}
              onOpenChange={setOpen}
              onA11yStateChange={setA11yState}
              onSelectHit={onSelectHit}
              onViewAllInSection={onViewAllInSection}
              onSelectGalleryItem={onSelectGalleryItem}
            />
          </Suspense>
        </TabErrorBoundary>
      )}
    </div>
  );
}
