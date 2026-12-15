import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import { resolveEvidenceItems, TIMELINE_EVIDENCE } from '../data/evidenceLinks';
import { SOURCES } from '../data/sources';
import { TIMELINE } from '../data/timelineData';
import type { GalleryItem, TimelineEvent } from '../data/types';
import { prefersReducedMotion } from '../utils/motion';
import { getTimelineRecordId } from '../utils/recordIds';
import { CitationList } from './CitationList';
import { EvidencePills } from './EvidencePills';

const ERAS: ('All' | TimelineEvent['era'])[] = [
  'All',
  'Medieval',
  'Victorian',
  'Edwardian & WWI',
  'Interwar & WWII',
  'Post-War',
  'Modern',
];

interface TimelineTabProps {
  onSelectImage?: (item: GalleryItem, items?: GalleryItem[]) => void;
  focusedItemId?: string | null;
  initialQuery?: string | null;
  onClearFocus?: () => void;
}

export default function TimelineTab({
  onSelectImage,
  focusedItemId,
  initialQuery,
  onClearFocus,
}: TimelineTabProps) {
  const [selectedEra, setSelectedEra] = useState<'All' | TimelineEvent['era']>('All');
  const [keyword, setKeyword] = useState(initialQuery ?? '');
  const listRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (initialQuery != null) {
      setSelectedEra('All');
      setKeyword(initialQuery);
    }
  }, [initialQuery]);

  const focusedEvent = useMemo(
    () =>
      focusedItemId
        ? TIMELINE.find((ev) => getTimelineRecordId(ev.year, ev.title) === focusedItemId) ?? null
        : null,
    [focusedItemId]
  );

  const eraCounts = useMemo(() => {
    const counts = new Map<string, number>();
    counts.set('All', TIMELINE.length);
    for (const ev of TIMELINE) {
      counts.set(ev.era, (counts.get(ev.era) ?? 0) + 1);
    }
    return counts;
  }, []);

  const filteredEvents = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return TIMELINE.filter((ev) => {
      if (selectedEra !== 'All' && ev.era !== selectedEra) return false;
      if (!q) return true;
      return `${ev.year} ${ev.era} ${ev.title} ${ev.detail}`.toLowerCase().includes(q);
    });
  }, [selectedEra, keyword]);

  const lastHandledFocusRef = useRef<string | null>(null);

  // Auto-clear conflicting local filters once when a new focusedItemId arrives
  useEffect(() => {
    if (!focusedItemId) {
      lastHandledFocusRef.current = null;
      return;
    }
    if (lastHandledFocusRef.current === focusedItemId || !focusedEvent) return;
    const isVisible = filteredEvents.some(
      (ev) => getTimelineRecordId(ev.year, ev.title) === focusedItemId
    );
    if (!isVisible) {
      setSelectedEra('All');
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
  }, [focusedEvent, focusedItemId, filteredEvents]);

  const hasFilters = selectedEra !== 'All' || keyword.trim().length > 0;

  return (
    <section className="bg-white rounded-xl border border-[#DFD8CC] p-6 space-y-5">
      <div>
        <h2 className="text-2xl font-bold mb-1">Chronological History: 1066–2026</h2>
        <p className="prose-measure text-[#57524C]">
          From Domesday Book Bucknall and Hulton Abbey coal pits through Victorian Finney Gardens, WWI, the 1942 air raid, Alderman Timmis’s 1946 O.B.E., and the early-1950s renumbering.
        </p>
      </div>

      {/* Filter Toolbar */}
      <div className="print-hidden space-y-3 pt-1 pb-2 border-b border-[#DFD8CC]">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
          <div className="relative w-full sm:max-w-sm">
            <label htmlFor="timeline-search" className="sr-only">
              Filter timeline events by keyword
            </label>
            <Search
              className="w-4 h-4 text-[#57524C] pointer-events-none absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              id="timeline-search"
              type="search"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Filter timeline by keyword or year…"
              className="w-full min-h-[40px] pl-9 pr-8 py-1.5 rounded-lg bg-[#F7F4EE] border border-[#8C8377] text-sm text-[#1E1C1A] placeholder:text-[#57524C]"
            />
            {keyword && (
              <button
                type="button"
                onClick={() => setKeyword('')}
                aria-label="Clear timeline filter"
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-[#57524C] hover:text-[#1E1C1A] cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>
          <p className="text-xs font-mono-ref text-[#57524C]" aria-live="polite" role="status">
            Showing {filteredEvents.length} of {TIMELINE.length} chronological entries
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter timeline by era">
          {ERAS.map((era) => {
            const count = eraCounts.get(era) ?? 0;
            const active = selectedEra === era;
            return (
              <button
                key={era}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedEra(era)}
                className={`px-3 py-1.5 min-h-[36px] rounded-full text-xs font-medium border cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#2B3A4A] text-white border-[#2B3A4A]'
                    : 'bg-[#EFEAE0] text-[#1E1C1A] border-[#8C8377] hover:bg-[#DFD8CC]'
                }`}
              >
                {era} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {focusedEvent && (
        <div
          role="status"
          className="print-hidden flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded-lg bg-[#9E3B2E]/10 border border-[#9E3B2E]/35 text-xs text-[#1E1C1A]"
        >
          <span>
            Showing search match: <strong>{focusedEvent.year} — {focusedEvent.title}</strong>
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

      {filteredEvents.length === 0 ? (
        <div className="rounded-lg bg-[#F7F4EE] border border-[#8C8377] p-6 text-center space-y-3">
          <p className="text-base text-[#57524C]">
            No timeline entries match the current era and keyword filter.
          </p>
          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setSelectedEra('All');
                setKeyword('');
              }}
              className="px-4 py-2 min-h-[40px] rounded-lg bg-[#9E3B2E] text-white text-sm font-medium cursor-pointer hover:bg-[#822E23]"
            >
              Reset timeline filters
            </button>
          )}
        </div>
      ) : (
        <div ref={listRef} className="relative border-l-2 border-[#DFD8CC] ml-3 space-y-6 pl-6">
          {filteredEvents.map((ev) => {
            const key = `${ev.year}::${ev.title}`;
            const recordId = getTimelineRecordId(ev.year, ev.title);
            const isFocused = focusedItemId === recordId;
            const evidenceFiles = TIMELINE_EVIDENCE[key] ?? [];
            return (
              <article
                key={ev.year + ev.title}
                data-record-id={recordId}
                className={`relative scroll-target-record rounded-lg transition-colors ${
                  isFocused ? 'bg-[#9E3B2E]/10 ring-2 ring-[#9E3B2E] p-3 -mx-3' : ''
                }`}
              >
                <span
                  aria-hidden="true"
                  className="absolute -left-[33px] top-1.5 w-3.5 h-3.5 rounded-full bg-[#9E3B2E] ring-4 ring-white"
                />
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="font-mono-ref text-xs font-semibold px-2 py-0.5 rounded bg-[#2B3A4A] text-white">
                    {ev.year}
                  </span>
                  <span className="text-xs px-2 py-0.5 rounded bg-[#EFEAE0] text-[#57524C]">
                    {ev.era}
                  </span>
                </div>
                <h3 className="text-lg font-bold">{ev.title}</h3>
                <p className="prose-measure text-[#57524C] mt-1">{ev.detail}</p>
                <div className="mt-2 flex items-center gap-1.5 flex-wrap">
                  <span className="text-xs font-mono-ref text-[#57524C]">Sources:</span>
                  <CitationList sourceIds={ev.sourceIds} sources={SOURCES} />
                </div>
                {evidenceFiles.length > 0 && (
                  <EvidencePills
                    items={resolveEvidenceItems(evidenceFiles)}
                    onSelectImage={onSelectImage}
                  />
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
