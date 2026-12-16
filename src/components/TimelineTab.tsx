import { ChevronDown, Footprints, MapPin } from 'lucide-react';
import { useContext, useEffect, useMemo, useRef, useState } from 'react';
import { resolveEvidenceItems, TIMELINE_EVIDENCE } from '../data/evidenceLinks';
import { MAP_LANDMARKS, type MapLandmark } from '../data/mapData';
import { SOURCES } from '../data/sources';
import { TIMELINE } from '../data/timelineData';
import type { GalleryItem, TimelineEvent } from '../data/types';
import { useRecordFocusHandoff } from '../hooks/useRecordFocusHandoff';
import { matchesTimelineQuery, normalizeQuery } from '../utils/archiveSearch';
import { getTimelineRecordId } from '../utils/recordIds';
import { getWalkingDistanceFromHome } from '../utils/walkingDistance';
import { CitationList, PrintModeContext } from './CitationList';
import { EmptyFilterState } from './EmptyFilterState';
import { EvidencePills } from './EvidencePills';
import { ResponsivePicture } from './ResponsivePicture';
import { SearchInput } from './SearchInput';

const ERAS: ('All' | TimelineEvent['era'])[] = [
  'All',
  'Medieval',
  'Victorian',
  'Edwardian & WWI',
  'Interwar & WWII',
  'Post-War',
  'Modern',
];

const TIMELINE_LANDMARK_IDS: Record<string, string> = {
  '1223–1538::Hulton Abbey Cistercian Coal & Fishponds': 'hulton-abbey-scheduled-monument',
  '1845–1846::Tithe Apportionment — Finney Fields & Bucknall Plots': 'finney-gardens',
  '1859 / 1860 / 1864::Biddulph Valley Railway & Bucknall & Northwood Station':
    'bucknall-northwood-station',
  '1864–1935::Finney Gardens Pleasure Grounds, Events & 1935 Controlled Tipping': 'finney-gardens',
  '1869–1905::Hanley & Bucknall Colliery & Goodwin’s Foundry (1883)': 'hanley-bucknall-colliery',
  'c.1900–1910::Trent Terrace Construction (41 Bays)': '962-leek-road',
  '1910–1915::Lloyd George "Domesday" Valuation Survey': '962-leek-road',
  '1913–1918::Earliest Hanley Attestation & Two Confirmed WWI Fallen': '962-leek-road',
  '1917–1920::WWI National Poison Gas Cylinder Depot at Bucknall Saw Mills':
    'bucknall-saw-mills-gas-depot',
  '1917–1981::Staffordshire Record Office Abbey Road / Leek Road Deeds & Liquidation':
    'bucknall-saw-mills-gas-depot',
  '1923::George Henry Dutton, Grocer at 81 Trent Terrace': '962-leek-road',
  '1930–1931::Stoke-on-Trent Town Council Repairs Tender for Trent Terrace, Bucknall':
    '962-leek-road',
  '1937–1938::Resident G. J. Timmis Serves as Lord Mayor of Stoke-on-Trent': '962-leek-road',
  '23 Aug 1942::WWII Bomb Damage Behind Heath House Lane': 'heath-house-1942-bomb',
  '24 Jun 1946::Alderman George James Timmis Appointed O.B.E.': '962-leek-road',
  'Early 1950s (by Nov 1953)::Renumbering into Leek Road (938–1018)': '962-leek-road',
  '1956–1964::Bucknall Park Opens, Station Closes & Bert Bentley Survey':
    'bucknall-northwood-station',
  '1998–2026::31-Year Land Registry Record & Recent Terrace Activity': '962-leek-road',
};

const LANDMARKS_BY_ID = new Map<string, MapLandmark>(
  MAP_LANDMARKS.map((landmark) => [landmark.id, landmark])
);

interface TimelineTabProps {
  onSelectImage?: (item: GalleryItem, items?: GalleryItem[]) => void;
  onJumpToMap?: (landmarkId: string) => void;
  focusedItemId?: string | null;
  focusRequestNonce?: number;
  initialQuery?: string | null;
  onQueryChange?: (query: string) => void;
  onClearFocus?: () => void;
  onReturnToSearch?: () => void;
}

export default function TimelineTab({
  onSelectImage,
  onJumpToMap,
  focusedItemId,
  focusRequestNonce = 0,
  initialQuery,
  onQueryChange,
  onClearFocus,
  onReturnToSearch,
}: TimelineTabProps) {
  const isPrinting = useContext(PrintModeContext);
  const [selectedEra, setSelectedEra] = useState<'All' | TimelineEvent['era']>('All');
  const [keyword, setKeyword] = useState(initialQuery ?? '');
  const listRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const lastQueryFocusNonceRef = useRef(0);

  useEffect(() => {
    if (initialQuery !== undefined) {
      if (initialQuery != null && initialQuery.trim().length > 0) {
        setSelectedEra('All');
      }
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

  const focusedEvent = useMemo(
    () =>
      focusedItemId
        ? (TIMELINE.find((ev) => getTimelineRecordId(ev.year, ev.title) === focusedItemId) ?? null)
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
    const q = normalizeQuery(keyword);
    return TIMELINE.filter((ev) => {
      if (selectedEra !== 'All' && ev.era !== selectedEra) return false;
      return matchesTimelineQuery(ev, q);
    });
  }, [selectedEra, keyword]);

  const isFocusedVisible = useMemo(
    () =>
      Boolean(
        focusedItemId &&
          focusedEvent &&
          filteredEvents.some((ev) => getTimelineRecordId(ev.year, ev.title) === focusedItemId)
      ),
    [focusedItemId, focusedEvent, filteredEvents]
  );

  // Auto-clear conflicting local filters when a new focusedItemId arrives
  useEffect(() => {
    if (!focusedItemId || !focusedEvent || focusRequestNonce < 0) return;
    setSelectedEra((prev) => (prev !== 'All' && focusedEvent.era !== prev ? 'All' : prev));
    setKeyword((prev) => {
      const q = normalizeQuery(prev);
      return q && !matchesTimelineQuery(focusedEvent, q) ? '' : prev;
    });
  }, [focusedItemId, focusedEvent, focusRequestNonce]);

  useRecordFocusHandoff({
    focusedItemId,
    focusRequestNonce,
    containerRef: listRef,
    isVisible: isFocusedVisible,
    disabled: isPrinting,
  });

  const hasFilters = selectedEra !== 'All' || keyword.trim().length > 0;

  return (
    <section className="bg-white rounded-xl border border-[#DFD8CC] p-6 space-y-5">
      <div>
        <h2 className="text-2xl font-bold mb-1">Chronological History: 1066–2026</h2>
        <p className="prose-measure text-[#57524C]">
          From Domesday Book Bucknall and Hulton Abbey coal pits through Victorian Finney Gardens,
          WWI, the 1942 air raid, Alderman Timmis’s 1946 O.B.E., and the early-1950s renumbering.
        </p>
      </div>

      {/* Filter Toolbar */}
      <div className="print-hidden space-y-3 pt-1 pb-2 border-b border-[#DFD8CC]">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
          <SearchInput
            id="timeline-search"
            inputRef={searchInputRef}
            label="Filter timeline events by keyword"
            value={keyword}
            onChange={handleKeywordChange}
            placeholder="Filter timeline by keyword or year…"
            clearLabel="Clear timeline filter"
          />
          <span className="text-xs font-mono-ref text-[#57524C]" aria-live="polite" role="status">
            Showing {filteredEvents.length} of {TIMELINE.length} chronological entries
          </span>
        </div>

        {/* biome-ignore lint/a11y/useSemanticElements: flex button toggle group uses ARIA group instead of fieldset */}
        <div
          className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap gap-1.5 pb-0.5"
          role="group"
          aria-label="Filter timeline by era"
        >
          {ERAS.map((era) => {
            const count = eraCounts.get(era) ?? 0;
            const active = selectedEra === era;
            return (
              <button
                key={era}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedEra(era)}
                className={`shrink-0 whitespace-nowrap px-3.5 py-2 min-h-[40px] rounded-full text-xs font-medium border cursor-pointer transition-colors ${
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
            Showing search match:{' '}
            <strong>
              {focusedEvent.year} — {focusedEvent.title}
            </strong>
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

      {filteredEvents.length === 0 ? (
        <EmptyFilterState
          message="No timeline entries match the current era and keyword filter."
          resetLabel={hasFilters ? 'Reset timeline filters' : undefined}
          onReset={
            hasFilters
              ? () => {
                  setSelectedEra('All');
                  handleKeywordChange('');
                }
              : undefined
          }
        />
      ) : (
        <div
          ref={listRef}
          className="relative border-l-2 border-[#DFD8CC] ml-2 sm:ml-3 space-y-5 pl-4 sm:pl-6"
        >
          {filteredEvents.map((ev) => {
            const key = `${ev.year}::${ev.title}`;
            const recordId = getTimelineRecordId(ev.year, ev.title);
            const isFocused = focusedItemId === recordId;
            const evidenceFiles = TIMELINE_EVIDENCE[key] ?? [];
            const evidenceItems = resolveEvidenceItems(evidenceFiles);
            const leadPhoto = evidenceItems[0] ?? null;
            const landmarkId = TIMELINE_LANDMARK_IDS[key];
            const landmark = landmarkId ? (LANDMARKS_BY_ID.get(landmarkId) ?? null) : null;
            const walk = landmark ? getWalkingDistanceFromHome(landmark.lat, landmark.lon) : null;

            return (
              <article
                key={ev.year + ev.title}
                data-record-id={recordId}
                tabIndex={-1}
                className={`relative scroll-target-record rounded-xl border transition-colors p-4 sm:p-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B3A4A] ${
                  isFocused
                    ? 'bg-[#9E3B2E]/10 border-[#9E3B2E] ring-2 ring-[#9E3B2E]'
                    : 'bg-[#F7F4EE]/60 border-[#DFD8CC]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="absolute -left-[25px] sm:-left-[33px] top-5 w-3.5 h-3.5 rounded-full bg-[#9E3B2E] ring-4 ring-white"
                />

                <div className="flex flex-col md:flex-row gap-4">
                  {leadPhoto && (
                    <div className="md:w-52 lg:w-56 shrink-0">
                      <button
                        type="button"
                        onClick={() => onSelectImage?.(leadPhoto, evidenceItems)}
                        aria-label={`Inspect archival photograph: ${leadPhoto.caption}`}
                        className="block w-full rounded-lg overflow-hidden bg-[#EFEAE0] border border-[#DFD8CC] group cursor-pointer focus-visible:outline-[#2B3A4A]"
                      >
                        <ResponsivePicture
                          file={leadPhoto.file}
                          alt={leadPhoto.alt}
                          variant={leadPhoto.variant}
                          mode="responsive"
                          sizes="(min-width: 768px) 224px, 92vw"
                          width={leadPhoto.variant?.width ?? 480}
                          height={leadPhoto.variant?.height ?? 320}
                          loading="lazy"
                          decoding="async"
                          pictureClassName="block w-full"
                          className="w-full h-40 md:h-36 object-cover group-hover:scale-[1.02] transition-transform duration-200 motion-reduce:transform-none"
                        />
                      </button>
                    </div>
                  )}

                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#1E1C1A] text-white">
                        {ev.year}
                      </span>
                      <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-[#EFEAE0] text-[#57524C]">
                        {ev.era}
                      </span>
                      {walk && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-white border border-[#E5DEC9] text-[#1F4E5F]">
                          <Footprints
                            className="w-3 h-3 text-[#9E3B2E] shrink-0"
                            aria-hidden="true"
                          />
                          <span>{walk.shortLabel}</span>
                        </span>
                      )}
                    </div>

                    <h3 className="text-lg sm:text-xl font-bold text-[#1E1C1A] leading-snug">
                      {ev.title}
                    </h3>
                    <p className="prose-measure text-[#47423C]">{ev.detail}</p>

                    <div className="print-hidden flex flex-wrap items-center gap-2 pt-1">
                      {landmark && onJumpToMap && (
                        <button
                          type="button"
                          onClick={() => onJumpToMap(landmark.id)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl bg-[#1F4E5F] text-white hover:bg-[#163B49] text-xs font-semibold transition-colors cursor-pointer"
                        >
                          <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>Show on Map ({landmark.shortTitle})</span>
                        </button>
                      )}
                    </div>

                    {evidenceItems.length > 0 && (
                      <EvidencePills items={evidenceItems} onSelectImage={onSelectImage} />
                    )}

                    <details className="pt-2 border-t border-[#E5DEC9]/80 text-xs">
                      <summary className="list-none inline-flex items-center gap-1.5 min-h-[24px] text-[#57524C] hover:text-[#1E1C1A] font-medium cursor-pointer py-0.5">
                        <span>Sources ({ev.sourceIds.length})</span>
                        <ChevronDown className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      </summary>
                      <div className="pt-2">
                        <CitationList sourceIds={ev.sourceIds} sources={SOURCES} compact />
                      </div>
                    </details>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
