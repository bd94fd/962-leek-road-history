import type { RefObject } from 'react';
import type {
  ArchiveSearchGroup,
  ArchiveSearchHit,
  ArchiveSearchOverflowMode,
} from '../utils/archiveSearch';
import type { TabId } from '../utils/hashState';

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

export const ZERO_RESULT_SUGGESTIONS: readonly string[] = [
  'Timmis',
  '956',
  'Ivy House',
  '1964',
  'Bucknall 1930',
];

export interface ArchiveSearchPopoverProps {
  query: string;
  groups: ArchiveSearchGroup[];
  allGroups: ArchiveSearchGroup[];
  selectedSection: string;
  onSelectSection: (section: string) => void;
  onSelectSuggestion: (suggestion: string) => void;
  expandedProviders: ReadonlySet<string>;
  totalHits: number;
  activeIndex: number;
  searchError: boolean;
  waitingForSearch: boolean;
  optionIndexByKey: ReadonlyMap<string, FlatSearchOption>;
  optionRefs: RefObject<Array<HTMLDivElement | null>>;
  onRetrySearch: () => void;
  onSetActiveIndex: (index: number) => void;
  onActivateOption: (option: FlatSearchOption) => void;
}

export default function ArchiveSearchPopover({
  query,
  groups,
  allGroups,
  selectedSection,
  onSelectSection,
  onSelectSuggestion,
  expandedProviders,
  totalHits,
  activeIndex,
  searchError,
  waitingForSearch,
  optionIndexByKey,
  optionRefs,
  onRetrySearch,
  onSetActiveIndex,
  onActivateOption,
}: ArchiveSearchPopoverProps) {
  return (
    <>
      {searchError ? (
        <div className="p-4 space-y-2.5 text-sm text-[#1E1C1A]" role="alert">
          <p className="font-semibold text-[#9E3B2E]">Unable to load archive search index</p>
          <p className="text-xs text-[#57524C]">
            A network error interrupted downloading the search index. Check your connection and try
            again.
          </p>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={onRetrySearch}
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
          <div className="shrink-0 px-3.5 py-2 bg-[#EFEAE0] flex flex-wrap items-center justify-between gap-2 text-xs font-mono-ref text-[#2B3A4A]">
            <span>
              {totalHits} {totalHits === 1 ? 'match' : 'matches'} for “{query.trim()}”
            </span>
            <span className="text-[11px] text-[#57524C]">↑↓ Navigate · Enter Open · Esc Close</span>
          </div>

          {allGroups.length > 1 && (
            <div className="shrink-0 relative bg-[#FAF8F4]">
              {/* biome-ignore lint/a11y/useSemanticElements: horizontal filter chips inside combobox popover use ARIA group */}
              <div
                role="group"
                aria-label="Filter search results by section"
                className="px-3 py-1.5 pr-8 flex flex-nowrap items-center gap-1.5 overflow-x-auto no-scrollbar"
              >
                <button
                  type="button"
                  tabIndex={-1}
                  aria-pressed={selectedSection === 'all'}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => onSelectSection('all')}
                  className={`shrink-0 whitespace-nowrap px-2.5 py-1 rounded-full text-[11px] font-semibold tabular-nums border transition-colors cursor-pointer ${
                    selectedSection === 'all'
                      ? 'bg-[#2B3A4A] text-white border-[#2B3A4A]'
                      : 'bg-white text-[#57524C] border-control-border hover:bg-[#EFEAE0]'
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
                      tabIndex={-1}
                      aria-pressed={active}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => onSelectSection(group.providerId)}
                      className={`shrink-0 whitespace-nowrap px-2.5 py-1 rounded-full text-[11px] font-semibold tabular-nums border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#9E3B2E] text-white border-[#9E3B2E]'
                          : 'bg-white text-[#57524C] border-control-border hover:bg-[#EFEAE0]'
                      }`}
                    >
                      {group.section} ({group.hits.length})
                    </button>
                  );
                })}
              </div>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-[#FAF8F4] to-transparent"
              />
            </div>
          )}

          {groups.length === 0 ? (
            <div className="p-4 space-y-2.5 text-sm text-[#57524C] overflow-y-auto">
              <p>
                No verified records match “{query.trim()}”. Try one of these verified archive
                queries:
              </p>
              <div className="flex flex-wrap items-center gap-1.5">
                {ZERO_RESULT_SUGGESTIONS.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    tabIndex={-1}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => onSelectSuggestion(suggestion)}
                    className="px-2.5 py-1 min-h-[32px] rounded-full bg-[#FAF8F4] border border-control-border text-xs font-semibold text-[#2B3A4A] hover:bg-[#EFEAE0] transition-colors cursor-pointer"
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
              className="flex-1 min-h-0 overflow-y-auto divide-y divide-[#DFD8CC]"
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
                      className="px-2 py-1 text-xs font-mono-ref uppercase tracking-wider text-[#9E3B2E] flex items-center justify-between"
                    >
                      <span>{group.section}</span>
                      <span>{group.hits.length}</span>
                    </div>
                    <div className="space-y-0.5">
                      {visibleHits.map((hit) => {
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
                            onMouseEnter={() => onSetActiveIndex(opt.index)}
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => onActivateOption(opt)}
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
                      {overflowOption && overflowOption.kind === 'overflow' && (
                        // biome-ignore lint/a11y/useFocusableInteractive: WAI-ARIA 1.2 combobox keeps focus on input via aria-activedescendant
                        // biome-ignore lint/a11y/useKeyWithClickEvents: keyboard selection is handled by the combobox input
                        <div
                          ref={(el) => {
                            optionRefs.current[overflowOption.index] = el;
                          }}
                          id={overflowOption.optionId}
                          role="option"
                          aria-selected={overflowOption.index === activeIndex}
                          onMouseEnter={() => onSetActiveIndex(overflowOption.index)}
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => onActivateOption(overflowOption)}
                          className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-mono-ref text-[#2B3A4A] transition-colors cursor-pointer ${
                            overflowOption.index === activeIndex
                              ? 'bg-[#EFEAE0] underline ring-1 ring-[#9E3B2E]/50'
                              : 'hover:bg-[#F7F4EE] hover:underline'
                          }`}
                        >
                          {overflowOption.overflowMode === 'inline-expand'
                            ? `Show ${overflowOption.remainingCount} more ${overflowOption.remainingCount === 1 ? 'match' : 'matches'} in ${group.section}`
                            : `View all ${group.hits.length} matches in ${group.section} →`}
                        </div>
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
}
