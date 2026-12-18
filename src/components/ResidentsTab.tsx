import { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  loadGalleryItemsByFiles,
  type PlateStub,
  RESIDENT_EVIDENCE_STUBS,
} from '../data/housePlateStubs';
import { MODERN_RESIDENTS, RESIDENTS } from '../data/residentsData';
import type { GalleryItem, ModernResidentRecord, ResidentRecord } from '../data/types';
import { useRecordFocusHandoff } from '../hooks/useRecordFocusHandoff';
import { useTabSearchQuerySync } from '../hooks/useTabSearchQuerySync';
import { getResidentRecordId } from '../utils/recordIds';
import {
  matchesModernResidentQuery,
  matchesResidentQuery,
  normalizeQuery,
} from '../utils/searchPredicates';
import { CitationList, PrintModeContext } from './CitationList';
import { EmptyFilterState } from './EmptyFilterState';
import { EvidencePills } from './EvidencePills';
import { SearchInput } from './SearchInput';
import { SearchMatchBanner } from './SearchMatchBanner';

type ResidentEraFilter = 'all' | 'pre-1950s' | 'post-1950s';

type DisplayResident =
  | { kind: 'pre-1950s'; recordId: string; badge: string; label: string; data: ResidentRecord }
  | {
      kind: 'post-1950s';
      recordId: string;
      badge: string;
      label: string;
      data: ModernResidentRecord;
    };

interface ResidentsTabProps {
  onSelectImage?: (item: GalleryItem, items?: GalleryItem[]) => void;
  focusedItemId?: string | null;
  focusRequestNonce?: number;
  initialQuery?: string | null;
  onQueryChange?: (query: string) => void;
  onClearFocus?: () => void;
  onReturnToSearch?: () => void;
  eraFilter?: ResidentEraFilter;
  onEraFilterChange?: (era: ResidentEraFilter) => void;
  onInspectHouse?: (houseNo: string) => void;
}

export default function ResidentsTab({
  onSelectImage,
  focusedItemId,
  focusRequestNonce = 0,
  initialQuery,
  onQueryChange,
  onClearFocus,
  onReturnToSearch,
  eraFilter: controlledEraFilter,
  onEraFilterChange,
  onInspectHouse,
}: ResidentsTabProps) {
  const isPrinting = useContext(PrintModeContext);
  const [internalEraFilter, setInternalEraFilter] = useState<ResidentEraFilter>('all');
  const eraFilter = controlledEraFilter ?? internalEraFilter;
  const setEraFilter = useCallback(
    (next: ResidentEraFilter) => {
      if (onEraFilterChange) {
        onEraFilterChange(next);
      } else {
        setInternalEraFilter(next);
      }
    },
    [onEraFilterChange]
  );
  const { keyword, setKeyword, searchInputRef, handleKeywordChange } = useTabSearchQuerySync({
    initialQuery,
    focusRequestNonce,
    onQueryChange,
    onFocusRequest: () => {
      setEraFilter('all');
    },
  });
  const listRef = useRef<HTMLDivElement | null>(null);
  const lastHandledFocusKeyRef = useRef<string | null>(null);
  const evidenceRequestRef = useRef(0);

  const handleSelectPlateStub = useCallback(
    (stub: PlateStub, stubs?: PlateStub[]) => {
      if (!onSelectImage) return;
      const requestId = ++evidenceRequestRef.current;
      const groupFiles = stubs ? stubs.map((entry) => entry.file) : [stub.file];
      void loadGalleryItemsByFiles(stub.file, groupFiles)
        .then((resolved) => {
          if (!resolved || evidenceRequestRef.current !== requestId) return;
          onSelectImage(resolved.target, resolved.groupItems);
        })
        .catch(() => {
          // Ignore transient chunk load error
        });
    },
    [onSelectImage]
  );

  const allResidents = useMemo<DisplayResident[]>(
    () => [
      ...RESIDENTS.map((r) => ({
        kind: 'pre-1950s' as const,
        recordId: getResidentRecordId(r.oldNo, r.name),
        badge: `${r.oldNo} Trent Terrace`,
        label: `${r.oldNo} Trent Terrace — ${r.name}`,
        data: r,
      })),
      ...MODERN_RESIDENTS.map((r) => ({
        kind: 'post-1950s' as const,
        recordId: getResidentRecordId(`${r.modernHouseNo} Leek Road`, r.name),
        badge: `${r.modernHouseNo} Leek Road · Bay ${r.bayIndexFromRiver}`,
        label: `${r.modernHouseNo} Leek Road (Bay ${r.bayIndexFromRiver}) — ${r.name}`,
        data: r,
      })),
    ],
    []
  );

  const focusedResident = useMemo(
    () => (focusedItemId ? (allResidents.find((r) => r.recordId === focusedItemId) ?? null) : null),
    [allResidents, focusedItemId]
  );

  const residentStats = useMemo(() => {
    const nums = RESIDENTS.map((r) => r.numericOrder).sort((a, b) => a - b);
    return {
      preCount: RESIDENTS.length,
      postCount: MODERN_RESIDENTS.length,
      totalCount: RESIDENTS.length + MODERN_RESIDENTS.length,
      minNo: nums[0],
      maxNo: nums[nums.length - 1],
      numbersList: nums.join(', '),
      modernNumbersList: MODERN_RESIDENTS.map((r) => r.modernHouseNo).join(', '),
    };
  }, []);

  const filteredResidents = useMemo(() => {
    const q = normalizeQuery(keyword);
    return allResidents.filter((item) => {
      if (eraFilter !== 'all' && item.kind !== eraFilter) return false;
      if (!q) return true;
      return item.kind === 'pre-1950s'
        ? matchesResidentQuery(item.data, q)
        : matchesModernResidentQuery(item.data, q);
    });
  }, [allResidents, eraFilter, keyword]);

  const isFocusedVisible = useMemo(
    () =>
      Boolean(
        focusedItemId &&
          focusedResident &&
          filteredResidents.some((r) => r.recordId === focusedItemId)
      ),
    [focusedItemId, focusedResident, filteredResidents]
  );

  useEffect(() => {
    if (!focusedItemId) {
      lastHandledFocusKeyRef.current = null;
      return;
    }
    if (!focusedResident || focusRequestNonce < 0) return;
    const focusKey = `${focusedItemId}:${focusRequestNonce}`;
    if (lastHandledFocusKeyRef.current === focusKey) return;
    lastHandledFocusKeyRef.current = focusKey;
    if (eraFilter !== 'all' && focusedResident.kind !== eraFilter) {
      setEraFilter('all');
    }
    setKeyword((prev) => {
      const q = normalizeQuery(prev);
      if (!q) return prev;
      const matches =
        focusedResident.kind === 'pre-1950s'
          ? matchesResidentQuery(focusedResident.data, q)
          : matchesModernResidentQuery(focusedResident.data, q);
      return matches ? prev : '';
    });
  }, [eraFilter, focusedItemId, focusedResident, focusRequestNonce, setEraFilter, setKeyword]);

  useRecordFocusHandoff({
    focusedItemId,
    focusRequestNonce,
    containerRef: listRef,
    isVisible: isFocusedVisible,
    disabled: isPrinting,
  });

  const eraPills: { id: ResidentEraFilter; label: string; count: number }[] = [
    { id: 'all', label: 'All', count: residentStats.totalCount },
    { id: 'pre-1950s', label: 'Pre-1950s', count: residentStats.preCount },
    { id: 'post-1950s', label: 'Post-1950s', count: residentStats.postCount },
  ];

  return (
    <section className="space-y-4">
      <div className="bg-white rounded-2xl border border-border-hairline shadow-card p-6 space-y-4">
        <div>
          <h2 className="text-2xl font-semibold mb-1">
            Verified Trent Terrace &amp; Leek Road Residents
          </h2>
          <p className="prose-measure text-ink-secondary">
            <strong>{residentStats.preCount} confirmed pre-1950s anchor households</strong> across
            low mixed odd-and-even Trent Terrace numbers spanning{' '}
            <strong>
              Nos. {residentStats.minNo}–{residentStats.maxNo}
            </strong>{' '}
            (<strong>{residentStats.numbersList}</strong>), plus{' '}
            <strong>{residentStats.postCount} verified post-1950s Leek Road residents</strong> at{' '}
            <strong>Nos. {residentStats.modernNumbersList}</strong> (London Gazette probate
            notices). Use the pre-1950s surnames to orient the 1911/1921 Census enumerator walk and
            1910 IR 58 field book (strictly excluding Ball Lane, Norton Green, ST6 8PE).
          </p>
        </div>

        <div className="print-hidden space-y-3 pt-2 border-t border-border-hairline">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <SearchInput
              id="residents-search"
              inputRef={searchInputRef}
              label="Filter residents by surname, house number or trade"
              value={keyword}
              onChange={handleKeywordChange}
              placeholder="Filter residents by surname, number or trade…"
              clearLabel="Clear resident filter"
            />
            <span
              className="text-xs font-mono-ref text-ink-secondary"
              aria-live="polite"
              role="status"
            >
              Showing {filteredResidents.length} of {residentStats.totalCount} verified households
            </span>
          </div>

          {/* biome-ignore lint/a11y/useSemanticElements: button toggle group uses ARIA group instead of fieldset */}
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter residents by era">
            {eraPills.map((pill) => {
              const active = eraFilter === pill.id;
              return (
                <button
                  key={pill.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setEraFilter(pill.id)}
                  className={`px-3.5 py-2 min-h-[40px] rounded-full text-xs font-medium border cursor-pointer transition-colors ${
                    active
                      ? 'bg-blue-brick text-white border-blue-brick'
                      : 'bg-surface-muted text-ink-primary border-border-interactive hover:bg-border-hairline'
                  }`}
                >
                  {pill.label} ({pill.count})
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {focusedResident && (
        <SearchMatchBanner onReturnToSearch={onReturnToSearch} onClearFocus={onClearFocus}>
          Showing search match: <strong>{focusedResident.label}</strong>
        </SearchMatchBanner>
      )}

      {filteredResidents.length === 0 ? (
        <EmptyFilterState
          message={
            keyword.trim()
              ? `No verified resident records match “${keyword.trim()}”.`
              : 'No verified resident records match the selected era.'
          }
          resetLabel="Reset resident filter"
          onReset={() => {
            setEraFilter('all');
            handleKeywordChange('');
          }}
          variant="card"
        />
      ) : (
        <div ref={listRef} className="space-y-6">
          {(() => {
            const renderResidentCard = (item: DisplayResident) => {
              const isPre = item.kind === 'pre-1950s';
              const evidenceStubs = isPre ? (RESIDENT_EVIDENCE_STUBS[item.data.oldNo] ?? []) : [];
              const isFocused = focusedItemId === item.recordId;
              return (
                <article
                  key={item.recordId}
                  data-record-id={item.recordId}
                  tabIndex={-1}
                  className={`scroll-target-record rounded-2xl border p-5 space-y-2.5 shadow-card transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-brick ${
                    isFocused
                      ? 'bg-potteries-brick/10 border-potteries-brick ring-2 ring-potteries-brick'
                      : 'bg-white border-border-hairline'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    {!isPre && onInspectHouse && !isPrinting ? (
                      <button
                        type="button"
                        onClick={() => onInspectHouse(item.data.modernHouseNo)}
                        aria-label={`Inspect ${item.data.modernHouseNo} Leek Road (Bay ${item.data.bayIndexFromRiver}) in Terrace`}
                        title="Open this bay in Terrace"
                        className="font-mono-ref text-xs font-semibold px-2.5 py-1 min-h-[32px] rounded text-white bg-[#1F4E5F] hover:bg-[#163B49] transition-colors cursor-pointer inline-flex items-center gap-1"
                      >
                        <span>{item.badge}</span>
                        <span aria-hidden="true">→</span>
                      </button>
                    ) : (
                      <span
                        className={`font-mono-ref text-xs font-semibold px-2.5 py-1 rounded text-white ${
                          isPre ? 'bg-blue-brick' : 'bg-[#1F4E5F]'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                    {item.data.highlight && (
                      <span className="text-xs font-semibold px-2.5 py-1 rounded bg-brass-gold/15 text-[#755318]">
                        {item.data.highlight}
                      </span>
                    )}
                  </div>
                  <h3 className="text-lg font-medium">{item.data.name}</h3>
                  <p className="text-copy-meta font-medium text-potteries-brick">
                    {item.data.dates} · {item.data.tradeOrRole}
                  </p>
                  <p className="prose-measure text-ink-secondary">{item.data.biography}</p>
                  <div className="pt-2 border-t border-border-hairline space-y-1.5 min-w-0">
                    <div className="flex items-start gap-1.5 flex-wrap min-w-0">
                      <span className="text-xs font-mono-ref text-ink-secondary pt-1">
                        Sources:
                      </span>
                      <CitationList sourceIds={item.data.sourceIds} compact maxVisible={3} />
                    </div>
                    {evidenceStubs.length > 0 && (
                      <EvidencePills
                        items={evidenceStubs}
                        onSelectImage={onSelectImage ? handleSelectPlateStub : undefined}
                      />
                    )}
                  </div>
                </article>
              );
            };

            if (eraFilter !== 'all') {
              return (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
                  {filteredResidents.map(renderResidentCard)}
                </div>
              );
            }

            const preResidents = filteredResidents.filter((item) => item.kind === 'pre-1950s');
            const postResidents = filteredResidents.filter((item) => item.kind === 'post-1950s');

            return (
              <>
                {preResidents.length > 0 && (
                  <div className="space-y-3">
                    <div className="flex items-baseline justify-between gap-2 pb-1.5 border-b border-border-hairline">
                      <h3 className="text-lg font-medium text-ink-primary">
                        Pre-1950s Trent Terrace
                      </h3>
                      <span className="text-xs font-mono-ref tabular-nums text-ink-secondary">
                        {preResidents.length}{' '}
                        {preResidents.length === 1 ? 'household' : 'households'}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
                      {preResidents.map(renderResidentCard)}
                    </div>
                  </div>
                )}

                {postResidents.length > 0 && (
                  <div className="space-y-3">
                    <div className="flex items-baseline justify-between gap-2 pb-1.5 border-b border-border-hairline">
                      <h3 className="text-lg font-medium text-ink-primary">Post-1950s Leek Road</h3>
                      <span className="text-xs font-mono-ref tabular-nums text-ink-secondary">
                        {postResidents.length}{' '}
                        {postResidents.length === 1 ? 'household' : 'households'}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
                      {postResidents.map(renderResidentCard)}
                    </div>
                  </div>
                )}
              </>
            );
          })()}
        </div>
      )}
    </section>
  );
}
