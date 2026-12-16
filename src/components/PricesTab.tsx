import { ArrowDown, ArrowUp, ArrowUpDown, Search, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { SOLD_PRICES_962, TERRACE_SALES } from '../data/pricesData';
import { SOURCES } from '../data/sources';
import { prefersReducedMotion } from '../utils/motion';
import {
  parseAreaSqm,
  parseHouseNumber,
  parsePoundPrice,
  parseSaleTimestamp,
} from '../utils/priceParsers';
import { getPriceRecordId } from '../utils/recordIds';
import { CitationList } from './CitationList';

type SortKey = 'house' | 'area' | 'earliest' | 'latest' | 'latestDate';
type SortDir = 'asc' | 'desc';

interface PricesTabProps {
  focusedItemId?: string | null;
  initialQuery?: string | null;
  onClearFocus?: () => void;
}

export default function PricesTab({ focusedItemId, initialQuery, onClearFocus }: PricesTabProps) {
  const [keyword, setKeyword] = useState(initialQuery ?? '');
  const [sortKey, setSortKey] = useState<SortKey>('house');
  const [sortDir, setSortDir] = useState<SortDir>('asc');
  const benchmarkRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (initialQuery != null) {
      setKeyword(initialQuery);
    }
  }, [initialQuery]);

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
    const q = keyword.trim().toLowerCase();
    const filtered = q
      ? TERRACE_SALES.filter((row) =>
          `${row.houseNo} ${row.area} ${row.epc} ${row.epcStatus ?? ''} ${row.epcValidUntil ?? ''} ${row.earliest} ${row.latest} ${row.notes}`
            .toLowerCase()
            .includes(q)
        )
      : TERRACE_SALES;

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

  const lastHandledFocusRef = useRef<string | null>(null);

  useEffect(() => {
    if (!focusedItemId) {
      lastHandledFocusRef.current = null;
      return;
    }
    if (lastHandledFocusRef.current === focusedItemId || !focusedSale) return;
    const isVisible = filteredAndSorted.some(
      (row) => getPriceRecordId(row.houseNo) === focusedItemId
    );
    if (!isVisible) {
      setKeyword('');
      return;
    }
    lastHandledFocusRef.current = focusedItemId;
    if (!benchmarkRef.current) return;
    const matches = Array.from(
      benchmarkRef.current.querySelectorAll<HTMLElement>('[data-record-id]')
    ).filter((node) => node.dataset.recordId === focusedItemId);
    const target = matches.find((node) => node.offsetParent !== null) ?? matches[0];
    target?.scrollIntoView?.({
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      block: 'center',
    });
  }, [focusedSale, focusedItemId, filteredAndSorted]);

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
        <p className="prose-measure text-[#57524C] mb-4">
          HM Land Registry Price Paid Data (1995–2026). All four transactions are Freehold.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {SOLD_PRICES_962.map((s) => (
            <div
              key={s.date}
              className="p-4 rounded-lg bg-[#F7F4EE] border border-[#DFD8CC] space-y-1.5"
            >
              <div className="font-mono-ref text-xs text-[#57524C] tabular-nums">{s.date}</div>
              <div className="font-mono-ref text-2xl font-bold text-[#9E3B2E] tabular-nums">
                {s.price}
              </div>
              <div className="text-xs text-[#57524C]">{s.note}</div>
              <div className="pt-1">
                <CitationList sourceIds={s.sourceIds} sources={SOURCES} compact />
              </div>
            </div>
          ))}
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
          <div className="mt-3 rounded-lg bg-[#F7F4EE] border border-[#DFD8CC] px-3.5 py-2.5 text-xs text-[#57524C] space-y-1.5">
            <p>
              <strong>EPC-only terrace houses (zero HMLR sales):</strong> No.{' '}
              <strong className="font-mono-ref text-[#1E1C1A]">942</strong> (76 m², Band C (74), EPC{' '}
              <span className="font-mono-ref">0532-8320-1209-0431-1296</span>) and No.{' '}
              <strong className="font-mono-ref text-[#1E1C1A]">1004</strong> (79 m², Band C (70),
              EPC <span className="font-mono-ref">9537-2724-3200-0227-5206</span>) hold official
              GOV.UK EPCs with no logged Land Registry sales since 1995 (completing the 28
              certificates across 27 bays).
            </p>
            <CitationList
              sourceIds={['epc_942', 'epc_1004', 'epc_census_st1_6at']}
              sources={SOURCES}
              compact
            />
          </div>
        </div>

        {/* Filter & Sort Controls */}
        <div className="print-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1 pb-2 border-b border-[#DFD8CC]">
          <div className="relative w-full sm:max-w-xs">
            <label htmlFor="prices-search" className="sr-only">
              Filter sold prices by house number or notes
            </label>
            <Search
              className="w-4 h-4 text-[#57524C] pointer-events-none absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              id="prices-search"
              type="search"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Filter by house no. or notes…"
              className="w-full min-h-[40px] pl-9 pr-8 py-1.5 rounded-lg bg-[#F7F4EE] border border-[#8C8377] text-sm text-[#1E1C1A] placeholder:text-[#57524C]"
            />
            {keyword && (
              <button
                type="button"
                onClick={() => setKeyword('')}
                aria-label="Clear sold prices filter"
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-[#57524C] hover:text-[#1E1C1A] cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>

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
            {onClearFocus && (
              <button
                type="button"
                onClick={onClearFocus}
                className="font-semibold text-[#9E3B2E] hover:underline cursor-pointer"
              >
                Dismiss highlight
              </button>
            )}
          </div>
        )}

        {filteredAndSorted.length === 0 ? (
          <div className="rounded-lg bg-[#F7F4EE] border border-[#8C8377] p-6 text-center space-y-3">
            <p className="text-base text-[#57524C]">
              No terrace comparable records match “{keyword.trim()}”.
            </p>
            <button
              type="button"
              onClick={() => setKeyword('')}
              className="px-4 py-2 min-h-[40px] rounded-lg bg-[#9E3B2E] text-white text-sm font-medium cursor-pointer hover:bg-[#822E23]"
            >
              Reset price filter
            </button>
          </div>
        ) : (
          <>
            {/* Desktop Semantic Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <caption className="sr-only">
                  Sold-price comparables and EPC records along 938–1018 Leek Road (ST1 6AT)
                </caption>
                <thead>
                  <tr className="border-b border-[#DFD8CC] bg-[#EFEAE0] text-xs uppercase tracking-wider text-[#1E1C1A]">
                    <th scope="col" aria-sort={ariaSortFor('house')} className="py-2.5 px-3">
                      <button
                        type="button"
                        onClick={() => handleSort('house')}
                        className="inline-flex items-center gap-1 font-semibold uppercase tracking-wider cursor-pointer hover:text-[#9E3B2E]"
                      >
                        <span>House</span>
                        {renderSortIcon('house')}
                      </button>
                    </th>
                    <th scope="col" aria-sort={ariaSortFor('area')} className="py-2.5 px-3">
                      <button
                        type="button"
                        onClick={() => handleSort('area')}
                        className="inline-flex items-center gap-1 font-semibold uppercase tracking-wider cursor-pointer hover:text-[#9E3B2E]"
                      >
                        <span>Area / EPC</span>
                        {renderSortIcon('area')}
                      </button>
                    </th>
                    <th scope="col" aria-sort={ariaSortFor('earliest')} className="py-2.5 px-3">
                      <button
                        type="button"
                        onClick={() => handleSort('earliest')}
                        className="inline-flex items-center gap-1 font-semibold uppercase tracking-wider cursor-pointer hover:text-[#9E3B2E]"
                      >
                        <span>Earliest Sale</span>
                        {renderSortIcon('earliest')}
                      </button>
                    </th>
                    <th scope="col" aria-sort={ariaSortFor('latest')} className="py-2.5 px-3">
                      <button
                        type="button"
                        onClick={() => handleSort('latest')}
                        className="inline-flex items-center gap-1 font-semibold uppercase tracking-wider cursor-pointer hover:text-[#9E3B2E]"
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
                    return (
                      <tr
                        key={row.houseNo}
                        data-record-id={recordId}
                        className={`scroll-target-record transition-colors ${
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
                          <CitationList sourceIds={row.sourceIds} sources={SOURCES} compact />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Stacked Cards (< 768px) */}
            <section className="md:hidden space-y-3" aria-label="Sold price comparables cards">
              {filteredAndSorted.map((row) => {
                const recordId = getPriceRecordId(row.houseNo);
                const isFocused = focusedItemId === recordId;
                return (
                  <article
                    key={row.houseNo}
                    data-record-id={recordId}
                    className={`scroll-target-record rounded-xl border p-4 space-y-2.5 transition-colors ${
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
                    <p className="text-xs text-[#57524C] tabular-nums">
                      <strong>Area:</strong> {row.area}
                    </p>
                    <dl className="grid grid-cols-2 gap-2 pt-1">
                      <div className="bg-white rounded-lg p-2.5 border border-[#DFD8CC]">
                        <dt className="text-xs text-[#57524C]">Earliest Sale</dt>
                        <dd className="font-mono-ref text-xs font-semibold text-[#1E1C1A] tabular-nums mt-0.5">
                          {row.earliest}
                        </dd>
                      </div>
                      <div className="bg-white rounded-lg p-2.5 border border-[#DFD8CC]">
                        <dt className="text-xs text-[#57524C]">Most Recent</dt>
                        <dd className="font-mono-ref text-xs font-semibold text-[#9E3B2E] tabular-nums mt-0.5">
                          {row.latest}
                        </dd>
                      </div>
                    </dl>
                    <p className="text-sm text-[#57524C] leading-relaxed">{row.notes}</p>
                    <CitationList sourceIds={row.sourceIds} sources={SOURCES} compact />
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
