import { ChevronLeft, ChevronRight } from 'lucide-react';
import { memo, type RefObject, useCallback, useEffect, useRef, useState } from 'react';
import type {
  ArchiveSearchGroup,
  ArchiveSearchHit,
  ArchiveSearchOverflowMode,
} from '../utils/archiveSearch';
import type { TabId } from '../utils/hashState';
import { prefersReducedMotion } from '../utils/motion';

export type FlatSearchOption =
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
      providerId: string;
      tab: TabId;
      section: ArchiveSearchGroup['section'];
      count: number;
      remainingCount: number;
      overflowMode: ArchiveSearchOverflowMode;
    };

const ZERO_RESULT_SUGGESTIONS: readonly string[] = [
  'Timmis',
  '956',
  'Ivy House',
  '1964',
  'Bucknall 1930',
];

interface ArchiveSearchPopoverProps {
  query: string;
  groups: ArchiveSearchGroup[];
  allGroups: ArchiveSearchGroup[];
  selectedSection: string;
  onSelectSection: (section: string) => void;
  includeResearchNotes?: boolean;
  hiddenResearchHitCount?: number;
  onToggleResearchNotes?: () => void;
  onSelectSuggestion: (suggestion: string) => void;
  expandedProviders: ReadonlySet<string>;
  totalHits: number;
  activeIndex: number;
  searchError: boolean;
  waitingForSearch: boolean;
  isCompactViewport?: boolean;
  optionIndexByKey: ReadonlyMap<string, FlatSearchOption>;
  optionRefs: RefObject<Array<HTMLDivElement | null>>;
  onRetrySearch: () => void;
  onSetActiveIndex: (index: number) => void;
  onActivateOption: (option: FlatSearchOption) => void;
}

type HitSearchOption = Extract<FlatSearchOption, { kind: 'hit' }>;
type OverflowSearchOption = Extract<FlatSearchOption, { kind: 'overflow' }>;

interface SearchSectionPillBarProps {
  query: string;
  allGroups: ArchiveSearchGroup[];
  selectedSection: string;
  totalHits: number;
  onSelectSection: (section: string) => void;
}

const SearchSectionPillBar = memo(function SearchSectionPillBar({
  query,
  allGroups,
  selectedSection,
  totalHits,
  onSelectSection,
}: SearchSectionPillBarProps) {
  const chipStripRef = useRef<HTMLDivElement | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const syncChipScrollState = useCallback(() => {
    const el = chipStripRef.current;
    if (!el) {
      setCanScrollLeft(false);
      setCanScrollRight(false);
      return;
    }
    const maxScroll = el.scrollWidth - el.clientWidth;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(maxScroll - el.scrollLeft > 4);
  }, []);

  useEffect(() => {
    if (allGroups.length <= 1 || !query.trim()) {
      setCanScrollLeft(false);
      setCanScrollRight(false);
      return;
    }
    syncChipScrollState();
    const el = chipStripRef.current;
    if (!el || typeof ResizeObserver !== 'function') return;
    const observer = new ResizeObserver(syncChipScrollState);
    observer.observe(el);
    return () => observer.disconnect();
  }, [syncChipScrollState, allGroups.length, query]);

  const scrollChipsBy = useCallback((delta: number) => {
    const el = chipStripRef.current;
    if (!el) return;
    if (typeof el.scrollBy === 'function') {
      el.scrollBy({ left: delta, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    } else {
      el.scrollLeft += delta;
    }
  }, []);

  if (allGroups.length <= 1) return null;

  return (
    <div className="shrink-0 relative bg-paper-bg">
      {/* biome-ignore lint/a11y/useSemanticElements: horizontal filter chips inside combobox popover use ARIA group */}
      <div
        ref={chipStripRef}
        role="group"
        aria-label="Filter search results by section"
        onScroll={syncChipScrollState}
        className={`py-1.5 flex flex-nowrap items-center gap-1.5 overflow-x-auto no-scrollbar ${
          canScrollLeft ? 'pl-9' : 'pl-3'
        } ${canScrollRight ? 'pr-9' : 'pr-3'}`}
      >
        <button
          type="button"
          aria-pressed={selectedSection === 'all'}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => onSelectSection('all')}
          className={`shrink-0 whitespace-nowrap px-2.5 py-1 rounded-full text-xs font-semibold tabular-nums border transition-colors cursor-pointer ${
            selectedSection === 'all'
              ? 'bg-blue-brick text-scrim-espresso border-blue-brick'
              : 'bg-card-surface text-ink-secondary border-control-border hover:bg-surface-muted'
          }`}
        >
          All ({totalHits})
        </button>
        {allGroups.map((group) => {
          const active = selectedSection === group.providerId;
          return (
            <button
              key={group.providerId}
              type="button"
              aria-pressed={active}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => onSelectSection(group.providerId)}
              className={`shrink-0 whitespace-nowrap px-2.5 py-1 rounded-full text-xs font-semibold tabular-nums border transition-colors cursor-pointer ${
                active
                  ? 'bg-potteries-brick text-scrim-espresso border-potteries-brick'
                  : 'bg-card-surface text-ink-secondary border-control-border hover:bg-surface-muted'
              }`}
            >
              {group.section} ({group.totalHitCount ?? group.hits.length})
            </button>
          );
        })}
      </div>
      {canScrollLeft && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-linear-to-r from-paper-bg via-paper-bg/90 to-transparent"
          />
          <button
            type="button"
            aria-label="Scroll section filters left"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => scrollChipsBy(-180)}
            className="absolute inset-y-0 left-1 my-auto h-7 w-7 inline-flex items-center justify-center rounded-full bg-card-surface border border-control-border text-ink-primary hover:bg-surface-muted shadow-card cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </>
      )}
      {canScrollRight && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-linear-to-l from-paper-bg via-paper-bg/90 to-transparent"
          />
          <button
            type="button"
            aria-label="Scroll section filters right"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => scrollChipsBy(180)}
            className="absolute inset-y-0 right-1 my-auto h-7 w-7 inline-flex items-center justify-center rounded-full bg-card-surface border border-control-border text-ink-primary hover:bg-surface-muted shadow-card cursor-pointer"
          >
            <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </>
      )}
    </div>
  );
});

interface SearchOptionRowProps {
  option: HitSearchOption;
  isActive: boolean;
  onRegisterRef: (index: number, el: HTMLDivElement | null) => void;
  onHoverIndex: (index: number) => void;
  onActivateOption: (option: FlatSearchOption) => void;
}

const SearchOptionRow = memo(function SearchOptionRow({
  option,
  isActive,
  onRegisterRef,
  onHoverIndex,
  onActivateOption,
}: SearchOptionRowProps) {
  const handleRef = useCallback(
    (el: HTMLDivElement | null) => {
      onRegisterRef(option.index, el);
    },
    [onRegisterRef, option.index]
  );

  const handleMouseEnter = useCallback(() => {
    onHoverIndex(option.index);
  }, [onHoverIndex, option.index]);

  const handleClick = useCallback(() => {
    onActivateOption(option);
  }, [onActivateOption, option]);

  return (
    // biome-ignore lint/a11y/useFocusableInteractive: WAI-ARIA 1.2 combobox keeps focus on input via aria-activedescendant
    // biome-ignore lint/a11y/useKeyWithClickEvents: keyboard selection is handled by the combobox input
    <div
      ref={handleRef}
      id={option.optionId}
      role="option"
      aria-selected={isActive}
      onMouseEnter={handleMouseEnter}
      onMouseDown={(e) => e.preventDefault()}
      onClick={handleClick}
      className={`w-full text-left px-2.5 py-2 rounded-lg transition-colors cursor-pointer ${
        isActive ? 'bg-surface-muted ring-1 ring-potteries-brick/50' : 'hover:bg-paper-bg'
      }`}
    >
      <div className="text-sm font-semibold text-ink-primary leading-snug">{option.hit.title}</div>
      <div className="text-xs text-ink-secondary truncate mt-0.5">{option.hit.subtitle}</div>
    </div>
  );
});

interface SearchOverflowRowProps {
  option: OverflowSearchOption;
  groupSection: string;
  groupHitCount: number;
  isActive: boolean;
  onRegisterRef: (index: number, el: HTMLDivElement | null) => void;
  onHoverIndex: (index: number) => void;
  onActivateOption: (option: FlatSearchOption) => void;
}

const SearchOverflowRow = memo(function SearchOverflowRow({
  option,
  groupSection,
  groupHitCount,
  isActive,
  onRegisterRef,
  onHoverIndex,
  onActivateOption,
}: SearchOverflowRowProps) {
  const handleRef = useCallback(
    (el: HTMLDivElement | null) => {
      onRegisterRef(option.index, el);
    },
    [onRegisterRef, option.index]
  );

  const handleMouseEnter = useCallback(() => {
    onHoverIndex(option.index);
  }, [onHoverIndex, option.index]);

  const handleClick = useCallback(() => {
    onActivateOption(option);
  }, [onActivateOption, option]);

  return (
    // biome-ignore lint/a11y/useFocusableInteractive: WAI-ARIA 1.2 combobox keeps focus on input via aria-activedescendant
    // biome-ignore lint/a11y/useKeyWithClickEvents: keyboard selection is handled by the combobox input
    <div
      ref={handleRef}
      id={option.optionId}
      role="option"
      aria-selected={isActive}
      onMouseEnter={handleMouseEnter}
      onMouseDown={(e) => e.preventDefault()}
      onClick={handleClick}
      className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-mono-ref text-blue-brick transition-colors cursor-pointer ${
        isActive
          ? 'bg-surface-muted underline ring-1 ring-potteries-brick/50'
          : 'hover:bg-paper-bg hover:underline'
      }`}
    >
      {option.overflowMode === 'inline-expand'
        ? `Show ${option.remainingCount} more ${option.remainingCount === 1 ? 'match' : 'matches'} in ${groupSection}`
        : `View all ${groupHitCount} matches in ${groupSection} →`}
    </div>
  );
});

const ArchiveSearchPopover = memo(function ArchiveSearchPopover({
  query,
  groups,
  allGroups,
  selectedSection,
  onSelectSection,
  includeResearchNotes = false,
  hiddenResearchHitCount = 0,
  onToggleResearchNotes,
  onSelectSuggestion,
  expandedProviders,
  totalHits,
  activeIndex,
  searchError,
  waitingForSearch,
  isCompactViewport = false,
  optionIndexByKey,
  optionRefs,
  onRetrySearch,
  onSetActiveIndex,
  onActivateOption,
}: ArchiveSearchPopoverProps) {
  const registerOptionRef = useCallback(
    (index: number, el: HTMLDivElement | null) => {
      optionRefs.current[index] = el;
    },
    [optionRefs]
  );

  return (
    <>
      {searchError ? (
        <div className="p-4 space-y-2.5 text-sm text-ink-primary" role="alert">
          <p className="font-semibold text-potteries-brick">Unable to load archive search index</p>
          <p className="text-xs text-ink-secondary">
            A network error interrupted downloading the search index. Check your connection and try
            again.
          </p>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={onRetrySearch}
            className="inline-flex items-center px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold bg-potteries-brick text-scrim-espresso hover:bg-potteries-brick-hover transition-colors cursor-pointer"
          >
            Retry search
          </button>
        </div>
      ) : waitingForSearch ? (
        <div className="p-4 text-sm text-ink-secondary" role="status" aria-live="polite">
          Loading archive search index…
        </div>
      ) : (
        <>
          <div className="shrink-0 px-3.5 py-2 bg-surface-muted flex flex-wrap items-center justify-between gap-2 text-xs font-mono-ref text-blue-brick">
            <span>
              {totalHits} {totalHits === 1 ? 'match' : 'matches'} for “{query.trim()}”
            </span>
            <div className="flex items-center gap-2">
              {onToggleResearchNotes && (
                <button
                  type="button"
                  aria-pressed={includeResearchNotes}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={onToggleResearchNotes}
                  className={`inline-flex items-center gap-1 px-2 py-0.5 min-h-[28px] rounded-full text-xs font-sans font-semibold border transition-colors cursor-pointer ${
                    includeResearchNotes
                      ? 'bg-blue-brick text-scrim-espresso border-blue-brick'
                      : 'bg-card-surface text-ink-secondary border-control-border hover:bg-paper-bg hover:text-ink-primary'
                  }`}
                >
                  <span>Include research notes</span>
                </button>
              )}
              {!isCompactViewport && (
                <span className="text-xs text-ink-secondary">
                  ↑↓ Navigate · Enter Open · Esc Close
                </span>
              )}
            </div>
          </div>

          <SearchSectionPillBar
            query={query}
            allGroups={allGroups}
            selectedSection={selectedSection}
            totalHits={totalHits}
            onSelectSection={onSelectSection}
          />

          {groups.length === 0 ? (
            <div className="p-4 space-y-2.5 text-sm text-ink-secondary overflow-y-auto">
              <p>
                No verified records match “{query.trim()}”. Try one of these verified archive
                queries:
              </p>
              {!includeResearchNotes && hiddenResearchHitCount > 0 && onToggleResearchNotes && (
                <div
                  data-testid="search-hidden-research-banner"
                  className="p-3 rounded-lg bg-surface-muted border border-control-border flex flex-wrap items-center justify-between gap-2 text-xs text-ink-primary"
                >
                  <span>
                    <strong>
                      {hiddenResearchHitCount} {hiddenResearchHitCount === 1 ? 'match' : 'matches'}
                    </strong>{' '}
                    found in unverified research notes &amp; excluded lookalikes.
                  </span>
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={onToggleResearchNotes}
                    className="inline-flex items-center px-3 py-1.5 min-h-[32px] rounded-full bg-blue-brick text-scrim-espresso hover:bg-blue-brick-hover font-semibold transition-colors cursor-pointer"
                  >
                    Show research notes
                  </button>
                </div>
              )}
              <div className="flex flex-wrap items-center gap-1.5">
                {ZERO_RESULT_SUGGESTIONS.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => onSelectSuggestion(suggestion)}
                    className="px-2.5 py-1 min-h-[32px] rounded-full bg-paper-bg border border-control-border text-xs font-semibold text-blue-brick hover:bg-surface-muted transition-colors cursor-pointer"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div
              id="global-archive-search-results"
              role="listbox"
              tabIndex={-1}
              aria-label="Archive search results"
              className="flex-1 min-h-0 overflow-y-auto divide-y divide-border-hairline"
            >
              {groups.map((group) => {
                const groupHeadingId = `archive-search-group-${group.providerId}`;
                const isExpanded = expandedProviders.has(group.providerId);
                const visibleHits = isExpanded ? group.hits : group.hits.slice(0, 6);
                const overflowOption = optionIndexByKey.get(`overflow:${group.providerId}`);
                return (
                  // biome-ignore lint/a11y/useSemanticElements: WAI-ARIA listbox group requires role="group"
                  <div
                    key={group.providerId}
                    role="group"
                    aria-labelledby={groupHeadingId}
                    className="p-2"
                  >
                    <div
                      id={groupHeadingId}
                      className="px-2 py-1 text-xs font-mono-ref uppercase tracking-wider text-potteries-brick flex items-center justify-between"
                    >
                      <span>{group.section}</span>
                      <span>{group.totalHitCount ?? group.hits.length}</span>
                    </div>
                    <div className="space-y-0.5">
                      {visibleHits.map((hit) => {
                        const opt = optionIndexByKey.get(`hit:${hit.id}`);
                        if (opt?.kind !== 'hit') return null;
                        return (
                          <SearchOptionRow
                            key={hit.id}
                            option={opt}
                            isActive={opt.index === activeIndex}
                            onRegisterRef={registerOptionRef}
                            onHoverIndex={onSetActiveIndex}
                            onActivateOption={onActivateOption}
                          />
                        );
                      })}
                      {overflowOption && overflowOption.kind === 'overflow' && (
                        <SearchOverflowRow
                          option={overflowOption}
                          groupSection={group.section}
                          groupHitCount={group.totalHitCount ?? group.hits.length}
                          isActive={overflowOption.index === activeIndex}
                          onRegisterRef={registerOptionRef}
                          onHoverIndex={onSetActiveIndex}
                          onActivateOption={onActivateOption}
                        />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </>
  );
});

export default ArchiveSearchPopover;
