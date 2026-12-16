import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import { useContext, useEffect, useMemo, useRef, useState } from 'react';
import { SOLD_PRICES_962, TERRACE_EPC_ONLY, TERRACE_SALES } from '../data/pricesData';
import { SOURCES, type SourceId } from '../data/sources';
import { useRecordFocusHandoff } from '../hooks/useRecordFocusHandoff';
import { matchesSaleQuery, normalizeQuery } from '../utils/archiveSearch';
import {
  parseAreaSqm,
  parseHouseNumber,
  parsePoundPrice,
  parseSaleTimestamp,
} from '../utils/priceParsers';
import { getPriceRecordId } from '../utils/recordIds';
import { CitationList, PrintModeContext } from './CitationList';
import { EmptyFilterState } from './EmptyFilterState';
import { SearchInput } from './SearchInput';

type SortKey = 'house' | 'area' | 'earliest' | 'latest' | 'latestDate';
type SortDir = 'asc' | 'desc';

interface PricesTabProps {
  focusedItemId?: string | null;
  focusRequestNonce?: number;
  initialQuery?: string | null;
  onQueryChange?: (query: string) => void;
  onClearFocus?: () => void;
  onReturnToSearch?: () => void;
}

const SHARED_HMLR_SOURCE_ID: SourceId = 'hmlr_price_paid';

function getDistinctSources(sourceIds: SourceId[]): SourceId[] {
  return sourceIds.filter((id) => id !== SHARED_HMLR_SOURCE_ID);
}

export default function PricesTab({
  focusedItemId,
  focusRequestNonce = 0,
  initialQuery,
  onQueryChange,
  onClearFocus,
  onReturnToSearch,
}: PricesTabProps) {
  const isPrinting = useContext(PrintModeContext);
  const [keyword, setKeyword] = useState(initialQuery ?? '');
  const [sortKey, setSortKey] = useState<SortKey>('house');
  const [sortDir, setSortDir] = useState<SortDir>('asc');
  const benchmarkRef = useRef<HTMLElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const lastQueryFocusNonceRef = useRef(0);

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

  const focusedSale = useMemo(
    () =>
      focusedItemId
        ? (TERRACE_SALES.find((row) => getPriceRecordId(row.houseNo) === focusedItemId) ?? null)
        : null,
    [focusedItemId]
  );

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir(key === 'house' ? 'asc' : 'desc');
    }
  };

  const filteredAndSorted = useMemo(() => {
    const q = normalizeQuery(keyword);
    const filtered = q ? TERRACE_SALES.filter((row) => matchesSaleQuery(row, q)) : TERRACE_SALES;

    const dir = sortDir === 'asc' ? 1 : -1;
    return [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortKey === 'house') {
        cmp = parseHouseNumber(a.houseNo) - parseHouseNumber(b.houseNo);
      } else if (sortKey === 'area') {
        cmp = parseAreaSqm(a.area) - parseAreaSqm(b.area);
      } else if (sortKey === 'earliest') {
        cmp = parsePoundPrice(a.earliest) - parsePoundPrice(b.earliest);
      } else if (sortKey === 'latest') {
        cmp = parsePoundPrice(a.latest) - parsePoundPrice(b.latest);
      } else if (sortKey === 'latestDate') {
        cmp = parseSaleTimestamp(a.latest) - parseSaleTimestamp(b.latest);
      }
      if (cmp === 0) {
        return parseHouseNumber(a.houseNo) - parseHouseNumber(b.houseNo);
      }
      return cmp * dir;
    });
  }, [keyword, sortKey, sortDir]);

  const isFocusedVisible = useMemo(
    () =>
      Boolean(
        focusedItemId &&
          focusedSale &&
          filteredAndSorted.some((row) => getPriceRecordId(row.houseNo) === focusedItemId)
      ),
    [focusedItemId, focusedSale, filteredAndSorted]
  );

  useEffect(() => {
    if (!focusedItemId || !focusedSale || focusRequestNonce < 0) return;
    setKeyword((prev) => {
      const q = normalizeQuery(prev);
      return q && !matchesSaleQuery(focusedSale, q) ? '' : prev;
    });
  }, [focusedItemId, focusedSale, focusRequestNonce]);

  useRecordFocusHandoff({
    focusedItemId,
    focusRequestNonce,
    containerRef: benchmarkRef,
    isVisible: isFocusedVisible,
    disabled: isPrinting,
  });

  const ariaSortFor = (key: SortKey): 'ascending' | 'descending' | 'none' => {
    if (sortKey !== key) return 'none';
    return sortDir === 'asc' ? 'ascending' : 'descending';
  };

  const renderSortIcon = (key: SortKey) => {
    if (sortKey !== key)
      return <ArrowUpDown className="w-3.5 h-3.5 opacity-60" aria-hidden="true" />;
    return sortDir === 'asc' ? (
      <ArrowUp className="w-3.5 h-3.5 text-[#9E3B2E]" aria-hidden="true" />
    ) : (
      <ArrowDown className="w-3.5 h-3.5 text-[#9E3B2E]" aria-hidden="true" />
    );
  };

  return (
    <div className="space-y-6">
      <section className="bg-white rounded-xl border border-[#DFD8CC] p-6">
        <h2 className="text-2xl font-bold mb-1">962 Leek Road — Complete 4-Sale Record</h2>
        <p className="prose-measure text-[#57524C] mb-2">
          HM Land Registry Price Paid Data (1995–2026). All four transactions are Freehold.
        </p>
        <div className="mb-4 flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-mono-ref text-[#57524C]">Shared dataset:</span>
          <CitationList sourceIds={[SHARED_HMLR_SOURCE_ID]} sources={SOURCES} compact />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {SOLD_PRICES_962.map((s) => {
            const extraSources = getDistinctSources(s.sourceIds);
            return (
              <div
                key={s.date}
                className="p-4 rounded-lg bg-[#F7F4EE] border border-[#DFD8CC] space-y-1.5"
              >
                <div className="font-mono-ref text-xs text-[#57524C] tabular-nums">{s.date}</div>
                <div className="font-mono-ref text-2xl font-bold text-[#9E3B2E] tabular-nums">
                  {s.price}
                </div>
                <div className="text-copy-secondary text-[#57524C]">{s.note}</div>
                {extraSources.length > 0 && (
                  <div className="pt-1">
                    <CitationList sourceIds={extraSources} sources={SOURCES} compact />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section
        ref={benchmarkRef}
        className="bg-white rounded-xl border border-[#DFD8CC] p-6 space-y-4"
      >
        <div>
          <h2 className="text-xl font-bold mb-1">
            Full Terrace Sold-Price Benchmark (ST1 6AT, 115 Sales)
          </h2>
          <p className="prose-measure text-[#57524C]">
            2026 postcode average: <strong className="tabular-nums">£92,833</strong> · 3-year
            terraced average: <strong className="tabular-nums">£90,100</strong>. Covers all{' '}
            <strong className="tabular-nums">{TERRACE_SALES.length}</strong> HMLR-recorded terrace
            houses.
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-mono-ref text-[#57524C]">Shared sales source:</span>
            <CitationList sourceIds={[SHARED_HMLR_SOURCE_ID]} sources={SOURCES} compact />
          </div>
          <div className="mt-3 rounded-lg bg-[#F7F4EE] border border-[#DFD8CC] px-3.5 py-2.5 text-copy-secondary text-[#57524C] space-y-1.5">
            <p>
              <strong>EPC-only terrace houses (zero HMLR sales):</strong>{' '}
              {TERRACE_EPC_ONLY.map((entry, idx) => (
                <span key={entry.houseNo}>
                  {idx > 0 ? ' and ' : ''}
                  No. <strong className="font-mono-ref text-[#1E1C1A]">{entry.houseNo}</strong> (
                  {entry.area}, {entry.epc}, EPC{' '}
                  <span className="font-mono-ref">{entry.epcRef}</span>)
                </span>
              ))}{' '}
              hold official GOV.UK EPCs with no logged Land Registry sales since 1995 (completing
              the 28 certificates across 27 bays).
            </p>
            <CitationList
              sourceIds={[...new Set(TERRACE_EPC_ONLY.flatMap((entry) => entry.sourceIds))]}
              sources={SOURCES}
              compact
            />
          </div>
        </div>

        {/* Filter & Sort Controls */}
        <div className="print-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1 pb-2 border-b border-[#DFD8CC]">
          <SearchInput
            id="prices-search"
            inputRef={searchInputRef}
            label="Filter sold prices by house number or notes"
            value={keyword}
            onChange={handleKeywordChange}
            placeholder="Filter by house no. or notes…"
            clearLabel="Clear sold prices filter"
            widthClass="sm:max-w-xs"
          />

          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="prices-sort-select" className="text-xs font-mono-ref text-[#57524C]">
              Sort by:
            </label>
            <select
              id="prices-sort-select"
              value={`${sortKey}:${sortDir}`}
              onChange={(e) => {
                const [k, d] = e.target.value.split(':') as [SortKey, SortDir];
                setSortKey(k);
                setSortDir(d);
              }}
              className="min-h-[40px] px-2.5 py-1.5 rounded-lg bg-[#F7F4EE] border border-[#8C8377] text-xs font-medium text-[#1E1C1A]"
            >
              <option value="house:asc">House No. (Low → High)</option>
              <option value="house:desc">House No. (High → Low)</option>
              <option value="latest:desc">Most Recent Price (High → Low)</option>
              <option value="latest:asc">Most Recent Price (Low → High)</option>
              <option value="latestDate:desc">Most Recent Date (Newest first)</option>
              <option value="earliest:asc">Earliest Price (Low → High)</option>
              <option value="area:desc">Floor Area (Largest first)</option>
            </select>
            <span className="text-xs font-mono-ref text-[#57524C]" aria-live="polite" role="status">
              Showing {filteredAndSorted.length} of {TERRACE_SALES.length} houses
            </span>
          </div>
        </div>

        {focusedSale && (
          <div
            role="status"
            className="print-hidden flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded-lg bg-[#9E3B2E]/10 border border-[#9E3B2E]/35 text-xs text-[#1E1C1A]"
          >
            <span>
              Showing search match: <strong>No. {focusedSale.houseNo} Leek Road</strong> (
              {focusedSale.latest})
            </span>
            <div className="flex items-center gap-3 shrink-0">
              {onReturnToSearch && (
                <button
                  type="button"
                  onClick={onReturnToSearch}
                  className="font-semibold text-[#2B3A4A] hover:underline cursor-pointer min-h-[24px] py-0.5"
                >
                  Return to search
                </button>
              )}
              {onClearFocus && (
                <button
                  type="button"
                  onClick={onClearFocus}
                  className="font-semibold text-[#9E3B2E] hover:underline cursor-pointer min-h-[24px] py-0.5"
                >
                  Dismiss highlight
                </button>
              )}
            </div>
          </div>
        )}

        {filteredAndSorted.length === 0 ? (
          <EmptyFilterState
            message={`No terrace comparable records match “${keyword.trim()}”.`}
            resetLabel="Reset price filter"
            onReset={() => handleKeywordChange('')}
          />
        ) : (
          <>
            {/* Desktop Semantic Table (>= lg and print) */}
            <div className="hidden lg:block print:block overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <caption className="sr-only">
                  Sold-price comparables and EPC records along 938–1018 Leek Road (ST1 6AT)
                </caption>
                <thead>
                  <tr className="border-b border-[#DFD8CC] bg-[#EFEAE0] text-xs uppercase tracking-wider text-[#1E1C1A]">
                    <th scope="col" aria-sort={ariaSortFor('house')} className="p-0">
                      <button
                        type="button"
                        onClick={() => handleSort('house')}
                        className="w-full min-h-[36px] py-2.5 px-3 inline-flex items-center gap-1 font-semibold uppercase tracking-wider cursor-pointer hover:text-[#9E3B2E] text-left"
                      >
                        <span>House</span>
                        {renderSortIcon('house')}
                      </button>
                    </th>
                    <th scope="col" aria-sort={ariaSortFor('area')} className="p-0">
                      <button
                        type="button"
                        onClick={() => handleSort('area')}
                        className="w-full min-h-[36px] py-2.5 px-3 inline-flex items-center gap-1 font-semibold uppercase tracking-wider cursor-pointer hover:text-[#9E3B2E] text-left"
                      >
                        <span>Area / EPC</span>
                        {renderSortIcon('area')}
                      </button>
                    </th>
                    <th scope="col" aria-sort={ariaSortFor('earliest')} className="p-0">
                      <button
                        type="button"
                        onClick={() => handleSort('earliest')}
                        className="w-full min-h-[36px] py-2.5 px-3 inline-flex items-center gap-1 font-semibold uppercase tracking-wider cursor-pointer hover:text-[#9E3B2E] text-left"
                      >
                        <span>Earliest Sale</span>
                        {renderSortIcon('earliest')}
                      </button>
                    </th>
                    <th scope="col" aria-sort={ariaSortFor('latest')} className="p-0">
                      <button
                        type="button"
                        onClick={() => handleSort('latest')}
                        className="w-full min-h-[36px] py-2.5 px-3 inline-flex items-center gap-1 font-semibold uppercase tracking-wider cursor-pointer hover:text-[#9E3B2E] text-left"
                      >
                        <span>Most Recent</span>
                        {renderSortIcon('latest')}
                      </button>
                    </th>
                    <th scope="col" className="py-2.5 px-3">
                      Notes &amp; Sources
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DFD8CC]">
                  {filteredAndSorted.map((row) => {
                    const recordId = getPriceRecordId(row.houseNo);
                    const isFocused = focusedItemId === recordId;
                    const extraSources = getDistinctSources(row.sourceIds);
                    return (
                      <tr
                        key={row.houseNo}
                        data-record-id={recordId}
                        tabIndex={-1}
                        className={`scroll-target-record transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#2B3A4A] ${
                          isFocused
                            ? 'bg-[#9E3B2E]/15 ring-2 ring-inset ring-[#9E3B2E] font-semibold'
                            : row.isTarget
                              ? 'bg-[#9E3B2E]/10 font-semibold'
                              : 'hover:bg-[#F7F4EE]'
                        }`}
                      >
                        <th
                          scope="row"
                          className="py-2.5 px-3 font-mono-ref tabular-nums font-semibold"
                        >
                          {row.houseNo}
                        </th>
                        <td className="py-2.5 px-3 text-xs tabular-nums">
                          <span className="inline-flex flex-wrap items-center gap-1.5">
                            <span>
                              {row.area} · {row.epc}
                            </span>
                            {row.epcStatus === 'expired' && (
                              <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-mono-ref font-semibold bg-[#9E3B2E]/12 text-[#9E3B2E] border border-[#9E3B2E]/35">
                                Expired{row.epcValidUntil ? ` (${row.epcValidUntil})` : ''}
                              </span>
                            )}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 font-mono-ref text-xs tabular-nums">
                          {row.earliest}
                        </td>
                        <td className="py-2.5 px-3 font-mono-ref text-xs tabular-nums">
                          {row.latest}
                        </td>
                        <td className="py-2.5 px-3 text-xs text-[#57524C] space-y-1">
                          <div>{row.notes}</div>
                          {extraSources.length > 0 && (
                            <CitationList sourceIds={extraSources} sources={SOURCES} compact />
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile & Tablet Stacked Cards (< 1024px) */}
            <section
              className="grid grid-cols-1 sm:grid-cols-2 lg:hidden print-hidden gap-3"
              aria-label="Sold price comparables cards"
            >
              {filteredAndSorted.map((row) => {
                const recordId = getPriceRecordId(row.houseNo);
                const isFocused = focusedItemId === recordId;
                const extraSources = getDistinctSources(row.sourceIds);
                return (
                  <article
                    key={row.houseNo}
                    data-record-id={recordId}
                    tabIndex={-1}
                    className={`scroll-target-record rounded-xl border p-4 space-y-2.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B3A4A] ${
                      isFocused
                        ? 'bg-[#9E3B2E]/15 border-[#9E3B2E] ring-2 ring-[#9E3B2E]'
                        : row.isTarget
                          ? 'bg-[#9E3B2E]/10 border-[#9E3B2E] border-l-4'
                          : 'bg-[#F7F4EE] border-[#8C8377]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-mono-ref text-base font-semibold text-[#1E1C1A] tabular-nums">
                        No. {row.houseNo} Leek Road
                        {row.isTarget && (
                          <span className="ml-2 text-xs px-2 py-0.5 rounded bg-[#9E3B2E] text-white">
                            Target
                          </span>
                        )}
                      </h3>
                      <span className="inline-flex flex-wrap items-center justify-end gap-1">
                        <span className="text-xs font-mono-ref text-[#2B3A4A] bg-white px-2 py-0.5 rounded border border-[#DFD8CC]">
                          EPC {row.epc}
                        </span>
                        {row.epcStatus === 'expired' && (
                          <span className="text-[11px] font-mono-ref font-semibold px-1.5 py-0.5 rounded bg-[#9E3B2E]/12 text-[#9E3B2E] border border-[#9E3B2E]/35">
                            Expired
                          </span>
                        )}
                      </span>
                    </div>
                    <p className="text-copy-meta text-[#57524C]">
                      <strong>Area:</strong> {row.area}
                    </p>
                    <dl className="grid grid-cols-2 gap-2 pt-1">
                      <div className="bg-white rounded-lg p-2.5 border border-[#DFD8CC]">
                        <dt className="text-xs text-[#57524C]">Earliest Sale</dt>
                        <dd className="font-mono-ref text-copy-value font-semibold text-[#1E1C1A] tabular-nums mt-0.5">
                          {row.earliest}
                        </dd>
                      </div>
                      <div className="bg-white rounded-lg p-2.5 border border-[#DFD8CC]">
                        <dt className="text-xs text-[#57524C]">Most Recent</dt>
                        <dd className="font-mono-ref text-copy-value font-semibold text-[#9E3B2E] tabular-nums mt-0.5">
                          {row.latest}
                        </dd>
                      </div>
                    </dl>
                    <p className="text-copy-secondary text-[#57524C]">{row.notes}</p>
                    {extraSources.length > 0 && (
                      <CitationList sourceIds={extraSources} sources={SOURCES} compact />
                    )}
                  </article>
                );
              })}
            </section>
          </>
        )}
      </section>
    </div>
  );
}
