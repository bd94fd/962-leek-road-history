import { useEffect, useMemo, useRef, useState } from 'react';
import { RESIDENT_EVIDENCE, resolveEvidenceItems } from '../data/evidenceLinks';
import { RESIDENTS } from '../data/residentsData';
import { SOURCES } from '../data/sources';
import type { GalleryItem } from '../data/types';
import { matchesResidentQuery, normalizeQuery } from '../utils/archiveSearch';
import { prefersReducedMotion } from '../utils/motion';
import { getResidentRecordId } from '../utils/recordIds';
import { CitationList } from './CitationList';
import { EmptyFilterState } from './EmptyFilterState';
import { EvidencePills } from './EvidencePills';
import { SearchInput } from './SearchInput';

interface ResidentsTabProps {
  onSelectImage?: (item: GalleryItem, items?: GalleryItem[]) => void;
  focusedItemId?: string | null;
  initialQuery?: string | null;
  onClearFocus?: () => void;
}

export default function ResidentsTab({
  onSelectImage,
  focusedItemId,
  initialQuery,
  onClearFocus,
}: ResidentsTabProps) {
  const [keyword, setKeyword] = useState(initialQuery ?? '');
  const listRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (initialQuery != null) {
      setKeyword(initialQuery);
    }
  }, [initialQuery]);

  const focusedResident = useMemo(
    () =>
      focusedItemId
        ? (RESIDENTS.find((r) => getResidentRecordId(r.oldNo, r.name) === focusedItemId) ?? null)
        : null,
    [focusedItemId]
  );

  const residentStats = useMemo(() => {
    const nums = RESIDENTS.map((r) => r.numericOrder).sort((a, b) => a - b);
    return {
      count: RESIDENTS.length,
      minNo: nums[0],
      maxNo: nums[nums.length - 1],
      numbersList: nums.join(', '),
    };
  }, []);

  const filteredResidents = useMemo(() => {
    const q = normalizeQuery(keyword);
    if (!q) return RESIDENTS;
    return RESIDENTS.filter((r) => matchesResidentQuery(r, q));
  }, [keyword]);

  const lastHandledFocusRef = useRef<string | null>(null);

  useEffect(() => {
    if (!focusedItemId) {
      lastHandledFocusRef.current = null;
      return;
    }
    if (lastHandledFocusRef.current === focusedItemId || !focusedResident) return;
    const isVisible = filteredResidents.some(
      (r) => getResidentRecordId(r.oldNo, r.name) === focusedItemId
    );
    if (!isVisible) {
      setKeyword('');
      return;
    }
    lastHandledFocusRef.current = focusedItemId;
    if (!listRef.current) return;
    const nodes = listRef.current.querySelectorAll<HTMLElement>('[data-record-id]');
    for (const node of nodes) {
      if (node.dataset.recordId === focusedItemId) {
        node.scrollIntoView?.({
          behavior: prefersReducedMotion() ? 'auto' : 'smooth',
          block: 'center',
        });
        break;
      }
    }
  }, [focusedResident, focusedItemId, filteredResidents]);

  return (
    <section className="space-y-4">
      <div className="bg-white rounded-xl border border-[#DFD8CC] p-6 space-y-4">
        <div>
          <h2 className="text-2xl font-bold mb-1">Verified Pre-1950s Trent Terrace Residents</h2>
          <p className="prose-measure text-[#57524C]">
            <strong>{residentStats.count} confirmed anchor households</strong> across low mixed
            odd-and-even numbers spanning{' '}
            <strong>
              Nos. {residentStats.minNo}–{residentStats.maxNo}
            </strong>{' '}
            (<strong>{residentStats.numbersList}</strong>). Use these surnames to orient the
            1911/1921 Census enumerator walk and 1910 IR 58 field book (strictly excluding Ball
            Lane, Norton Green, ST6 8PE).
          </p>
        </div>

        <div className="print-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[#DFD8CC]">
          <SearchInput
            id="residents-search"
            label="Filter residents by surname, house number or trade"
            value={keyword}
            onChange={setKeyword}
            placeholder="Filter residents by surname, number or trade…"
            clearLabel="Clear resident filter"
          />
          <p className="text-xs font-mono-ref text-[#57524C]" aria-live="polite" role="status">
            Showing {filteredResidents.length} of {RESIDENTS.length} verified households
          </p>
        </div>
      </div>

      {focusedResident && (
        <div
          role="status"
          className="print-hidden flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded-lg bg-[#9E3B2E]/10 border border-[#9E3B2E]/35 text-xs text-[#1E1C1A]"
        >
          <span>
            Showing search match:{' '}
            <strong>
              {focusedResident.oldNo} Trent Terrace — {focusedResident.name}
            </strong>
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

      {filteredResidents.length === 0 ? (
        <EmptyFilterState
          message={`No verified resident records match “${keyword.trim()}”.`}
          resetLabel="Reset resident filter"
          onReset={() => setKeyword('')}
          variant="card"
        />
      ) : (
        <div ref={listRef} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredResidents.map((r) => {
            const evidenceFiles = RESIDENT_EVIDENCE[r.oldNo] ?? [];
            const recordId = getResidentRecordId(r.oldNo, r.name);
            const isFocused = focusedItemId === recordId;
            return (
              <article
                key={r.oldNo + r.name}
                data-record-id={recordId}
                className={`scroll-target-record rounded-xl border p-5 space-y-2.5 transition-colors ${
                  isFocused
                    ? 'bg-[#9E3B2E]/10 border-[#9E3B2E] ring-2 ring-[#9E3B2E]'
                    : 'bg-white border-[#DFD8CC]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="font-mono-ref text-xs font-bold px-2.5 py-1 rounded bg-[#2B3A4A] text-white">
                    {r.oldNo} Trent Terrace
                  </span>
                  {r.highlight && (
                    <span className="text-xs font-semibold px-2.5 py-1 rounded bg-[#B08434]/15 text-[#755318]">
                      {r.highlight}
                    </span>
                  )}
                </div>
                <h3 className="text-lg font-bold">{r.name}</h3>
                <p className="text-xs font-medium text-[#9E3B2E]">
                  {r.dates} · {r.tradeOrRole}
                </p>
                <p className="prose-measure text-[#57524C]">{r.biography}</p>
                <div className="pt-2 border-t border-[#DFD8CC] space-y-1.5">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-xs font-mono-ref text-[#57524C]">Sources:</span>
                    <CitationList sourceIds={r.sourceIds} sources={SOURCES} compact />
                  </div>
                  {evidenceFiles.length > 0 && (
                    <EvidencePills
                      items={resolveEvidenceItems(evidenceFiles)}
                      onSelectImage={onSelectImage}
                    />
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
