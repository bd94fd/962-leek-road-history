import { BookMarked, Check, Copy, ExternalLink } from 'lucide-react';
import { useContext, useEffect, useMemo, useRef, useState } from 'react';
import { SOURCES, type SourceRecord, type SourceTier } from '../data/sources';
import { useRecordFocusHandoff } from '../hooks/useRecordFocusHandoff';
import {
  type CitationStyle,
  copyTextToClipboard,
  formatSourceCitation,
} from '../utils/citationFormat';
import { getSourceRecordId } from '../utils/recordIds';
import { normalizeQuery } from '../utils/searchPredicates';
import { EmptyFilterState } from './EmptyFilterState';
import { PrintModeContext } from './PrintModeContext';
import { SearchInput } from './SearchInput';

const ALL_SOURCES: readonly SourceRecord[] = Object.values(SOURCES);

const TIER_META: Record<SourceTier, { label: string; badgeClassName: string }> = {
  primary: {
    label: 'Primary',
    badgeClassName: 'bg-[#9E3B2E] text-white',
  },
  official: {
    label: 'Official',
    badgeClassName: 'bg-[#2B3A4A] text-white',
  },
  secondary: {
    label: 'Secondary',
    badgeClassName: 'bg-[#EFEAE0] text-[#57524C] border border-control-border',
  },
};

const CITATION_STYLES: readonly { id: CitationStyle; label: string }[] = [
  { id: 'bho', label: 'BHO' },
  { id: 'chicago', label: 'Chicago' },
  { id: 'mla', label: 'MLA' },
];

type TierFilter = 'all' | SourceTier;

function matchesSourceQuery(source: SourceRecord, normalizedQuery: string): boolean {
  if (!normalizedQuery) return true;
  return `${source.id} ${source.label} ${source.repository} ${source.sourceTier} ${source.archiveRef ?? ''} ${source.accessNote ?? ''}`
    .toLowerCase()
    .includes(normalizedQuery);
}

export interface SourcesTabProps {
  focusedItemId?: string | null;
  focusRequestNonce?: number;
  initialQuery?: string | null;
  onQueryChange?: (query: string) => void;
  onClearFocus?: () => void;
  onReturnToSearch?: () => void;
}

export default function SourcesTab({
  focusedItemId = null,
  focusRequestNonce = 0,
  initialQuery,
  onQueryChange,
  onClearFocus,
  onReturnToSearch,
}: SourcesTabProps) {
  const isPrinting = useContext(PrintModeContext);
  const [keyword, setKeyword] = useState(initialQuery ?? '');
  const [tierFilter, setTierFilter] = useState<TierFilter>('all');
  const [repositoryFilter, setRepositoryFilter] = useState<string>('all');
  const [citationStyle, setCitationStyle] = useState<CitationStyle>('bho');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [liveNotice, setLiveNotice] = useState('');
  const listRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const lastQueryFocusNonceRef = useRef(0);
  const lastHandledFocusKeyRef = useRef<string | null>(null);

  useEffect(() => {
    if (initialQuery !== undefined) {
      setKeyword(initialQuery ?? '');
      if (
        initialQuery != null &&
        focusRequestNonce > 0 &&
        lastQueryFocusNonceRef.current !== focusRequestNonce
      ) {
        lastQueryFocusNonceRef.current = focusRequestNonce;
        searchInputRef.current?.focus();
      }
    }
  }, [initialQuery, focusRequestNonce]);

  const handleKeywordChange = (next: string) => {
    setKeyword(next);
    onQueryChange?.(next);
  };

  const tierCounts = useMemo(() => {
    let primary = 0;
    let official = 0;
    let secondary = 0;
    for (const src of ALL_SOURCES) {
      if (src.sourceTier === 'primary') primary += 1;
      else if (src.sourceTier === 'official') official += 1;
      else secondary += 1;
    }
    return { all: ALL_SOURCES.length, primary, official, secondary };
  }, []);

  const repositories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const src of ALL_SOURCES) {
      counts.set(src.repository, (counts.get(src.repository) ?? 0) + 1);
    }
    return [...counts.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, []);

  const focusedSource = useMemo(
    () =>
      focusedItemId
        ? (ALL_SOURCES.find((src) => getSourceRecordId(src.id) === focusedItemId) ?? null)
        : null,
    [focusedItemId]
  );

  const filteredSources = useMemo(() => {
    if (isPrinting) return ALL_SOURCES;
    const q = normalizeQuery(keyword);
    return ALL_SOURCES.filter((src) => {
      if (tierFilter !== 'all' && src.sourceTier !== tierFilter) return false;
      if (repositoryFilter !== 'all' && src.repository !== repositoryFilter) return false;
      return matchesSourceQuery(src, q);
    });
  }, [isPrinting, keyword, tierFilter, repositoryFilter]);

  const isFocusedVisible = useMemo(
    () =>
      Boolean(
        focusedItemId &&
          focusedSource &&
          filteredSources.some((src) => getSourceRecordId(src.id) === focusedItemId)
      ),
    [focusedItemId, focusedSource, filteredSources]
  );

  // Auto-clear conflicting filters when arriving from global search
  useEffect(() => {
    if (!focusedItemId || !focusedSource || focusRequestNonce < 0) return;
    const focusKey = `${focusedItemId}:${focusRequestNonce}`;
    if (lastHandledFocusKeyRef.current === focusKey) return;
    lastHandledFocusKeyRef.current = focusKey;
    if (tierFilter !== 'all' && focusedSource.sourceTier !== tierFilter) {
      setTierFilter('all');
    }
    if (repositoryFilter !== 'all' && focusedSource.repository !== repositoryFilter) {
      setRepositoryFilter('all');
    }
    setKeyword((prev) => {
      const q = normalizeQuery(prev);
      return q && !matchesSourceQuery(focusedSource, q) ? '' : prev;
    });
  }, [focusedItemId, focusedSource, focusRequestNonce, tierFilter, repositoryFilter]);

  useRecordFocusHandoff({
    focusedItemId,
    focusRequestNonce,
    containerRef: listRef,
    isVisible: isFocusedVisible,
    disabled: isPrinting,
  });

  const handleCopyCitation = async (source: SourceRecord) => {
    const formatted = formatSourceCitation(source, citationStyle);
    const ok = await copyTextToClipboard(formatted);
    if (ok) {
      setCopiedId(source.id);
      setLiveNotice(`Copied ${citationStyle.toUpperCase()} citation for ${source.label}`);
      window.setTimeout(() => {
        setCopiedId((current) => (current === source.id ? null : current));
      }, 1800);
    }
  };

  const hasFilters =
    tierFilter !== 'all' || repositoryFilter !== 'all' || keyword.trim().length > 0;

  return (
    <section
      ref={listRef}
      aria-labelledby="sources-bibliography-heading"
      className="bg-white rounded-xl border border-[#DFD8CC] p-5 sm:p-6 space-y-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-micro-label font-mono-ref text-[#9E3B2E]">
            <BookMarked className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Archive Bibliography</span>
          </div>
          <h2 id="sources-bibliography-heading" className="text-2xl font-semibold text-[#1E1C1A]">
            Sources &amp; Repositories ({ALL_SOURCES.length})
          </h2>
          <p className="prose-measure text-[#57524C]">
            Every verified primary record, official register, and secondary reference cited across
            this archive across {repositories.length} repositories.
          </p>
        </div>

        <span
          aria-live="polite"
          role="status"
          className="font-mono-ref text-xs px-3 py-1 rounded-full bg-[#EFEAE0] text-[#2B3A4A] border border-control-border shrink-0"
        >
          Showing {filteredSources.length} of {ALL_SOURCES.length} sources
        </span>
      </div>

      {/* Filter & Citation Toolbar */}
      <div className="print-hidden space-y-3 pt-1 pb-3 border-b border-[#DFD8CC]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center">
          <div className="lg:col-span-5">
            <SearchInput
              id="sources-search"
              inputRef={searchInputRef}
              label="Search sources by title, repository, or archive reference"
              value={keyword}
              onChange={handleKeywordChange}
              placeholder="Search sources, call numbers (e.g. HO 107, SD 1085)…"
              clearLabel="Clear sources search"
            />
          </div>

          <div className="lg:col-span-4">
            <label htmlFor="sources-repository-filter" className="sr-only">
              Filter by repository
            </label>
            <select
              id="sources-repository-filter"
              value={repositoryFilter}
              onChange={(e) => setRepositoryFilter(e.target.value)}
              className="w-full min-h-[40px] px-3 py-1.5 rounded-lg bg-[#FAF8F4] border border-control-border text-xs font-medium text-[#1E1C1A]"
            >
              <option value="all">All repositories ({repositories.length})</option>
              {repositories.map(([repo, count]) => (
                <option key={repo} value={repo}>
                  {repo} ({count})
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-3 flex items-center lg:justify-end gap-2">
            <span className="text-xs font-mono-ref text-[#57524C] shrink-0">Cite as:</span>
            {/* biome-ignore lint/a11y/useSemanticElements: button toggle group uses ARIA group */}
            <div
              role="group"
              aria-label="Citation style"
              className="inline-flex items-center rounded-lg bg-[#EFEAE0] p-0.5 border border-control-border"
            >
              {CITATION_STYLES.map((style) => {
                const active = citationStyle === style.id;
                return (
                  <button
                    key={style.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setCitationStyle(style.id)}
                    className={`px-2.5 py-1 min-h-[36px] rounded-md text-xs font-mono-ref font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#2B3A4A] text-white shadow-xs'
                        : 'text-[#1E1C1A] hover:bg-white/70'
                    }`}
                  >
                    {style.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          {/* biome-ignore lint/a11y/useSemanticElements: button toggle group uses ARIA group */}
          <div role="group" aria-label="Filter sources by tier" className="flex flex-wrap gap-1.5">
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
                  onClick={() => setTierFilter(chip.id)}
                  className={`px-3 py-1.5 min-h-[40px] rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#2B3A4A] text-white border-[#2B3A4A]'
                      : 'bg-[#EFEAE0] text-[#1E1C1A] border-control-border hover:bg-[#DFD8CC]'
                  }`}
                >
                  {chip.label}
                </button>
              );
            })}
          </div>

          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setTierFilter('all');
                setRepositoryFilter('all');
                handleKeywordChange('');
              }}
              className="px-3 py-1.5 min-h-[40px] rounded-lg bg-[#FAF8F4] border border-control-border text-xs font-semibold text-[#9E3B2E] hover:bg-[#EFEAE0] cursor-pointer transition-colors"
            >
              Reset filters
            </button>
          )}
        </div>
      </div>

      {focusedSource && (
        <div
          role="status"
          className="print-hidden flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded-lg bg-[#9E3B2E]/10 border border-[#9E3B2E]/35 text-xs text-[#1E1C1A]"
        >
          <span>
            Showing search match: <strong>{focusedSource.label}</strong>
          </span>
          <div className="flex items-center gap-3 shrink-0">
            {onReturnToSearch && (
              <button
                type="button"
                onClick={onReturnToSearch}
                className="font-semibold text-[#2B3A4A] hover:underline cursor-pointer min-h-[36px] py-0.5"
              >
                Return to search
              </button>
            )}
            {onClearFocus && (
              <button
                type="button"
                onClick={onClearFocus}
                className="font-semibold text-[#9E3B2E] hover:underline cursor-pointer min-h-[36px] py-0.5"
              >
                Dismiss highlight
              </button>
            )}
          </div>
        </div>
      )}

      <div className="sr-only" aria-live="polite" role="status">
        {liveNotice}
      </div>

      {filteredSources.length === 0 ? (
        <EmptyFilterState
          message="No sources match the active tier, repository, or keyword filter."
          resetLabel={hasFilters ? 'Reset source filters' : undefined}
          onReset={
            hasFilters
              ? () => {
                  setTierFilter('all');
                  setRepositoryFilter('all');
                  handleKeywordChange('');
                }
              : undefined
          }
        />
      ) : (
        <div className="space-y-3">
          {filteredSources.map((src) => {
            const recordId = getSourceRecordId(src.id);
            const isFocused = focusedItemId === recordId;
            const tier = TIER_META[src.sourceTier];
            const isCopied = copiedId === src.id;

            return (
              <article
                key={src.id}
                data-record-id={recordId}
                tabIndex={-1}
                className={`scroll-target-record rounded-xl border p-4 space-y-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B3A4A] ${
                  isFocused
                    ? 'bg-[#9E3B2E]/10 border-[#9E3B2E] ring-2 ring-[#9E3B2E]'
                    : 'bg-[#F7F4EE]/70 border-[#DFD8CC]'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] uppercase tracking-wider font-sans font-semibold ${tier.badgeClassName}`}
                      >
                        {tier.label}
                      </span>
                      <span className="text-xs font-mono-ref text-[#2B3A4A] font-semibold">
                        {src.repository}
                      </span>
                      {src.archiveRef && (
                        <span className="text-xs font-mono-ref px-2 py-0.5 rounded bg-white border border-[#DFD8CC] text-[#57524C]">
                          {src.archiveRef}
                        </span>
                      )}
                    </div>
                    <h3 className="text-base font-semibold text-[#1E1C1A] leading-snug">
                      {src.label}
                    </h3>
                  </div>

                  <div className="print-hidden flex flex-wrap items-center gap-1.5 shrink-0">
                    {src.url && (
                      <a
                        href={src.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[40px] rounded-lg bg-white text-[#2B3A4A] border border-control-border hover:bg-[#9E3B2E] hover:text-white hover:border-[#9E3B2E] text-xs font-semibold transition-colors"
                      >
                        <span>Open record</span>
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span className="sr-only"> (opens in new tab)</span>
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => void handleCopyCitation(src)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[40px] rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                        isCopied
                          ? 'bg-[#2B593F] text-white border-[#2B593F]'
                          : 'bg-white text-[#2B3A4A] border-control-border hover:bg-[#EFEAE0]'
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
                </div>

                {src.accessNote && (
                  <p className="text-xs text-[#57524C] bg-white/80 border border-[#DFD8CC] rounded-lg px-3 py-2 leading-relaxed">
                    {src.accessNote}
                  </p>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
