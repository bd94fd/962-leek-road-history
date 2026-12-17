import { ExternalLink, Film, Pickaxe } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AUDIT_CORRECTIONS,
  GEOLOGY_SOURCE_IDS,
  HERO_GALLERY_ITEM,
  KEY_FACTS,
  OVERVIEW_CONTEXT_ITEMS,
  RESIDENT_SUMMARY,
  VIDEOS,
} from '../data/overviewData';
import { OVERVIEW_EVIDENCE_STUBS, type OverviewEvidenceStub } from '../data/overviewEvidence';
import type { GalleryItem } from '../data/types';
import { useRecordFocusHandoff } from '../hooks/useRecordFocusHandoff';
import {
  getOverviewAuditId,
  getOverviewContextId,
  getOverviewFactId,
  getOverviewVideoId,
} from '../utils/recordIds';
import { matchesQueryText, normalizeQuery } from '../utils/searchPredicates';
import { CitationList } from './CitationList';
import { EmptyFilterState } from './EmptyFilterState';
import { EvidencePills } from './EvidencePills';
import { ResponsivePicture } from './ResponsivePicture';
import { SearchInput } from './SearchInput';

const HERO_SIZES = '(min-width: 1024px) 600px, 100vw';
const AUDIT_EVIDENCE_KEYS = ['audit_numbering', 'audit_os_sheet', 'audit_terrace_bays'] as const;
const HERO_PRIMARY_FACT_LABELS = new Set([
  'Modern Address',
  'Historic Name',
  'Terrace Position',
  'OS 25-inch Sheet',
]);
const HERO_PRIMARY_FACTS = KEY_FACTS.filter((fact) => HERO_PRIMARY_FACT_LABELS.has(fact.label));
const HERO_FOOTER_FACTS = KEY_FACTS.filter((fact) => !HERO_PRIMARY_FACT_LABELS.has(fact.label));
const SHARED_FILM_SOURCE_IDS = Array.from(new Set(VIDEOS.flatMap((v) => v.sourceIds)));

export interface OverviewTabProps {
  onSelectImage: (item: GalleryItem, items?: GalleryItem[]) => void;
  focusedItemId?: string | null;
  focusRequestNonce?: number;
  initialQuery?: string | null;
  onQueryChange?: (query: string) => void;
  onClearFocus?: () => void;
  onReturnToSearch?: () => void;
  isPrinting?: boolean;
}

export default function OverviewTab({
  onSelectImage,
  focusedItemId = null,
  focusRequestNonce = 0,
  initialQuery,
  onQueryChange,
  onClearFocus,
  onReturnToSearch,
  isPrinting = false,
}: OverviewTabProps) {
  const overviewContainerRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const lastQueryFocusNonceRef = useRef(0);
  const isMountedRef = useRef(true);
  const evidenceRequestRef = useRef(0);
  const [keyword, setKeyword] = useState(initialQuery ?? '');
  const [showAllFilms, setShowAllFilms] = useState(false);
  const [evidenceLoadError, setEvidenceLoadError] = useState<{
    message: string;
    retry: () => void;
  } | null>(null);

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

  const normalizedKeyword = normalizeQuery(keyword);
  const isFiltering = !isPrinting && normalizedKeyword.length > 0;

  const filteredPrimaryFacts = useMemo(
    () =>
      isFiltering
        ? HERO_PRIMARY_FACTS.filter((f) =>
            matchesQueryText(`${f.label} ${f.value}`, normalizedKeyword)
          )
        : HERO_PRIMARY_FACTS,
    [isFiltering, normalizedKeyword]
  );

  const filteredFooterFacts = useMemo(
    () =>
      isFiltering
        ? HERO_FOOTER_FACTS.filter((f) =>
            matchesQueryText(`${f.label} ${f.value}`, normalizedKeyword)
          )
        : HERO_FOOTER_FACTS,
    [isFiltering, normalizedKeyword]
  );

  const filteredAuditRows = useMemo(
    () =>
      AUDIT_CORRECTIONS.map((row, idx) => ({ row, idx })).filter(
        ({ row }) =>
          !isFiltering ||
          matchesQueryText(`${row.verdict} ${row.premise} ${row.reality}`, normalizedKeyword)
      ),
    [isFiltering, normalizedKeyword]
  );

  const matchingContextIds = useMemo(() => {
    if (!isFiltering) return new Set(OVERVIEW_CONTEXT_ITEMS.map((c) => c.id));
    return new Set(
      OVERVIEW_CONTEXT_ITEMS.filter((c) =>
        matchesQueryText(`${c.heading} ${c.searchText}`, normalizedKeyword)
      ).map((c) => c.id)
    );
  }, [isFiltering, normalizedKeyword]);

  const filteredVideos = useMemo(
    () =>
      isFiltering
        ? VIDEOS.filter((v) =>
            matchesQueryText(`${v.title} ${v.channel} ${v.description}`, normalizedKeyword)
          )
        : VIDEOS,
    [isFiltering, normalizedKeyword]
  );

  const totalOverviewMatches =
    filteredPrimaryFacts.length +
    filteredFooterFacts.length +
    filteredAuditRows.length +
    matchingContextIds.size +
    filteredVideos.length;

  useEffect(() => {
    if (!focusedItemId) return;
    const focusedVideoIndex = VIDEOS.findIndex((v) => getOverviewVideoId(v.url) === focusedItemId);
    if (focusedVideoIndex >= 6) {
      setShowAllFilms(true);
    }
  }, [focusedItemId]);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useRecordFocusHandoff({
    focusedItemId,
    focusRequestNonce,
    containerRef: overviewContainerRef,
    isVisible: !isPrinting,
    disabled: isPrinting,
  });

  const openOverviewEvidence = useCallback(
    (stub: OverviewEvidenceStub, stubs?: OverviewEvidenceStub[]) => {
      const requestId = ++evidenceRequestRef.current;
      const groupFiles = stubs ? stubs.map((entry) => entry.file) : [stub.file];
      setEvidenceLoadError(null);
      import('../data/galleryData')
        .then(({ GALLERY_BY_FILE, GALLERY_ITEMS }) => {
          if (evidenceRequestRef.current !== requestId) return;
          const target = GALLERY_BY_FILE.get(stub.file);
          if (!target) return;
          const groupItems = groupFiles
            .map((file) => GALLERY_BY_FILE.get(file))
            .filter((entry): entry is GalleryItem => Boolean(entry));
          onSelectImage(target, groupItems.length > 0 ? groupItems : GALLERY_ITEMS);
        })
        .catch(() => {
          if (evidenceRequestRef.current !== requestId || !isMountedRef.current) return;
          setEvidenceLoadError({
            message: `Could not load archival plate "${stub.caption}". Check your connection and try again.`,
            retry: () => openOverviewEvidence(stub, stubs),
          });
        });
    },
    [onSelectImage]
  );

  const handleOpenHeroLightbox = useCallback(() => {
    const requestId = ++evidenceRequestRef.current;
    import('../data/galleryData')
      .then(({ GALLERY_ITEMS }) => {
        if (evidenceRequestRef.current !== requestId) return;
        const related = GALLERY_ITEMS.filter((entry) => entry.category === 'Architecture & 962');
        const hasHero = related.some((entry) => entry.file === HERO_GALLERY_ITEM.file);
        onSelectImage(HERO_GALLERY_ITEM, hasHero ? related : [HERO_GALLERY_ITEM, ...related]);
      })
      .catch(() => {
        if (evidenceRequestRef.current !== requestId) return;
        onSelectImage(HERO_GALLERY_ITEM);
      });
  }, [onSelectImage]);

  const isOverviewRecordFocused = Boolean(focusedItemId?.startsWith('overview-'));

  return (
    <div ref={overviewContainerRef} className="space-y-8">
      {evidenceLoadError && (
        <div
          role="alert"
          className="print-hidden flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-lg bg-[#FDF3E7] border border-[#9E3B2E]/40 text-xs text-[#1E1C1A]"
        >
          <span>{evidenceLoadError.message}</span>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={evidenceLoadError.retry}
              className="font-semibold text-[#9E3B2E] hover:underline cursor-pointer"
            >
              Retry
            </button>
            <button
              type="button"
              onClick={() => setEvidenceLoadError(null)}
              className="font-semibold text-[#57524C] hover:underline cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {isOverviewRecordFocused && (
        <div
          role="status"
          className="print-hidden flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-lg bg-[#9E3B2E]/10 border border-[#9E3B2E]/35 text-xs text-[#1E1C1A]"
        >
          <span>Showing matched overview record from archive search.</span>
          <div className="flex items-center gap-3 shrink-0">
            {onReturnToSearch && (
              <button
                type="button"
                onClick={onReturnToSearch}
                className="font-semibold text-[#2B3A4A] hover:underline cursor-pointer"
              >
                Return to search
              </button>
            )}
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
        </div>
      )}

      <div className="print-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white rounded-xl border border-[#DFD8CC] px-4 py-3">
        <SearchInput
          id="overview-search"
          inputRef={searchInputRef}
          label="Filter overview facts, findings, context, and films"
          value={keyword}
          onChange={handleKeywordChange}
          placeholder="Filter overview records…"
          clearLabel="Clear overview filter"
        />
        {isFiltering && (
          <span className="text-xs font-mono-ref text-[#57524C]" role="status" aria-live="polite">
            {totalOverviewMatches} matching overview{' '}
            {totalOverviewMatches === 1 ? 'record' : 'records'}
          </span>
        )}
      </div>

      {isFiltering && totalOverviewMatches === 0 && (
        <EmptyFilterState
          message={`No overview records match “${keyword.trim()}”.`}
          resetLabel="Clear overview filter"
          onReset={() => handleKeywordChange('')}
        />
      )}

      {!(isFiltering && totalOverviewMatches === 0) && (
        <section className="bg-white rounded-2xl border border-[#DFD8CC] overflow-hidden shadow-xs">
          <div className="grid grid-cols-1 lg:grid-cols-12 lg:items-stretch">
            <div className="lg:col-span-6 bg-[#1E242B] flex flex-col">
              <div className="flex-1 flex items-center justify-center">
                <button
                  type="button"
                  onClick={handleOpenHeroLightbox}
                  aria-label={`Inspect full-resolution facade photograph: ${HERO_GALLERY_ITEM.caption}`}
                  style={{
                    aspectRatio: `${HERO_GALLERY_ITEM.variant?.width ?? 760} / ${HERO_GALLERY_ITEM.variant?.height ?? 530}`,
                  }}
                  className="relative w-full block overflow-hidden cursor-pointer group focus-visible:outline-[#F7F4EE] focus-visible:outline-offset-[-3px]"
                >
                  <ResponsivePicture
                    file={HERO_GALLERY_ITEM.file}
                    alt={HERO_GALLERY_ITEM.alt}
                    variant={HERO_GALLERY_ITEM.variant}
                    mode="responsive"
                    sizes={HERO_SIZES}
                    width={HERO_GALLERY_ITEM.variant?.width ?? 760}
                    height={HERO_GALLERY_ITEM.variant?.height ?? 530}
                    decoding="sync"
                    fetchPriority="high"
                    pictureClassName="block w-full h-auto"
                    className="w-full h-auto object-contain block group-hover:opacity-95 transition-opacity"
                  />
                </button>
              </div>
              <div className="bg-[#1E242B] text-[#F7F4EE] text-xs leading-relaxed px-4 py-2.5 border-t border-white/10">
                Verified facade photograph showing 966, 964 and <strong>962 Leek Road</strong>{' '}
                (number plaque visible at right edge). Select to inspect full resolution &amp;
                provenance.
              </div>
            </div>

            <div className="lg:col-span-6 p-5 sm:p-6 flex flex-col justify-start gap-4">
              <div>
                <span className="inline-block text-micro-label font-mono-ref px-2.5 py-1 rounded bg-[#9E3B2E]/10 text-[#9E3B2E] border border-[#9E3B2E]/15 mb-2.5">
                  Deep Historical Edition · Dec 2026
                </span>
                <h2 className="text-2xl font-semibold mb-2">Executive Headline</h2>
                <p className="prose-measure text-[#57524C]">
                  The starting premise that <strong>962 Leek Road</strong> carried 900s numbering in
                  the 1939 Register is <strong>qualified / under review</strong> rather than
                  categorically disproven. Stoke-on-Trent street-renaming schedules and{' '}
                  {RESIDENT_SUMMARY.count} confirmed {RESIDENT_SUMMARY.minYear}–
                  {RESIDENT_SUMMARY.maxYear} resident records confirm the terrace was known as{' '}
                  <strong>Trent Terrace</strong> (low mixed odd/even numbers spanning Nos.{' '}
                  {RESIDENT_SUMMARY.minNo}–{RESIDENT_SUMMARY.maxNo}) until the{' '}
                  <strong>early 1950s</strong>, while derivative 1931–1939 probate card-index leads
                  (pending original calendar checks) also cite 900-series Leek Road entries.
                </p>
              </div>

              {filteredPrimaryFacts.length > 0 && (
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {filteredPrimaryFacts.map((f) => {
                    const recordId = getOverviewFactId(f.label);
                    const isFocused = focusedItemId === recordId;
                    return (
                      <div
                        key={f.label}
                        data-record-id={recordId}
                        tabIndex={-1}
                        className={`scroll-target-record rounded-xl p-3 border space-y-1 min-w-0 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B3A4A] ${
                          isFocused
                            ? 'bg-[#FFFBF4] border-[#9E3B2E] ring-2 ring-[#9E3B2E]/30'
                            : 'bg-[#F7F4EE] border-[#DFD8CC]/80'
                        }`}
                      >
                        <dt className="text-micro-label text-[#57524C]">{f.label}</dt>
                        <dd className="text-copy-value font-semibold text-[#1E1C1A]">{f.value}</dd>
                        <dd className="min-w-0 pt-0.5">
                          <CitationList sourceIds={f.sourceIds} compact />
                        </dd>
                      </div>
                    );
                  })}
                </dl>
              )}
            </div>
          </div>

          {filteredFooterFacts.length > 0 && (
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 px-5 sm:px-6 py-3.5 border-t border-[#DFD8CC] bg-[#F7F4EE]/60">
              {filteredFooterFacts.map((f) => {
                const recordId = getOverviewFactId(f.label);
                const isFocused = focusedItemId === recordId;
                return (
                  <div
                    key={f.label}
                    data-record-id={recordId}
                    tabIndex={-1}
                    className={`scroll-target-record rounded-lg p-2.5 border space-y-1 min-w-0 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B3A4A] ${
                      isFocused
                        ? 'bg-[#FFFBF4] border-[#9E3B2E] ring-2 ring-[#9E3B2E]/30'
                        : 'bg-white/80 border-[#DFD8CC]/80'
                    }`}
                  >
                    <dt className="text-micro-label text-[#57524C]">{f.label}</dt>
                    <dd className="text-copy-value font-semibold text-[#1E1C1A]">{f.value}</dd>
                    <dd className="min-w-0 pt-0.5">
                      <CitationList sourceIds={f.sourceIds} compact />
                    </dd>
                  </div>
                );
              })}
            </dl>
          )}
        </section>
      )}

      {/* What the Archive Found Table */}
      {filteredAuditRows.length > 0 && (
        <section className="bg-white rounded-xl border border-[#DFD8CC] p-6">
          <h2 className="text-xl font-semibold mb-4">
            What the Archive Found: Early Assumptions vs Verified Records
          </h2>
          <div className="space-y-3">
            {filteredAuditRows.map(({ row, idx }) => {
              const evidenceKey = AUDIT_EVIDENCE_KEYS[idx];
              const evidenceItems = evidenceKey ? OVERVIEW_EVIDENCE_STUBS[evidenceKey] : [];
              const recordId = getOverviewAuditId(row.premise);
              const isFocused = focusedItemId === recordId;
              return (
                <div
                  key={row.premise}
                  data-record-id={recordId}
                  tabIndex={-1}
                  className={`scroll-target-record p-4 rounded-lg border grid grid-cols-1 md:grid-cols-12 gap-3 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B3A4A] ${
                    isFocused
                      ? 'bg-[#FFFBF4] border-[#9E3B2E] ring-2 ring-[#9E3B2E]/30'
                      : 'bg-[#F7F4EE] border-[#DFD8CC]'
                  }`}
                >
                  <div className="md:col-span-4">
                    <span className="inline-block text-xs font-mono-ref uppercase px-2 py-0.5 rounded bg-[#9E3B2E] text-white mb-1.5">
                      {row.verdict}
                    </span>
                    <p className="text-base font-semibold">{row.premise}</p>
                  </div>
                  <div className="md:col-span-8 space-y-2">
                    <p className="prose-measure text-[#57524C]">{row.reality}</p>
                    <CitationList sourceIds={row.sourceIds} compact />
                    {evidenceItems.length > 0 && (
                      <EvidencePills items={evidenceItems} onSelectImage={openOverviewEvidence} />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Ground, Geology, Environment & Videos (stacked full-width) */}
      <div className="space-y-6">
        {matchingContextIds.size > 0 && (
          <section className="bg-white rounded-xl border border-[#DFD8CC] p-6 space-y-3">
            <div className="flex items-center gap-2 text-[#2B3A4A]">
              <Pickaxe className="w-5 h-5" aria-hidden="true" />
              <h2 className="text-xl font-semibold">Geology, Mining &amp; Environmental Context</h2>
            </div>
            {matchingContextIds.has('bedrock') && (
              <p
                data-record-id={getOverviewContextId('bedrock')}
                tabIndex={-1}
                className={`scroll-target-record prose-measure text-[#57524C] rounded-lg transition-colors focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B3A4A] ${
                  focusedItemId === getOverviewContextId('bedrock')
                    ? 'p-2.5 bg-[#FFFBF4] border border-[#9E3B2E] ring-2 ring-[#9E3B2E]/30'
                    : ''
                }`}
              >
                <strong>Bedrock:</strong> Pennine Middle Coal Measures (mudstone, siltstone,
                sandstone, 309.5–318 Ma) beneath Devensian glaciofluvial sand &amp; gravel and
                nearby River Trent alluvium (BGS).
              </p>
            )}
            {matchingContextIds.has('mining') && (
              <p
                data-record-id={getOverviewContextId('mining')}
                tabIndex={-1}
                className={`scroll-target-record prose-measure text-[#57524C] rounded-lg transition-colors focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B3A4A] ${
                  focusedItemId === getOverviewContextId('mining')
                    ? 'p-2.5 bg-[#FFFBF4] border border-[#9E3B2E] ring-2 ring-[#9E3B2E]/30'
                    : ''
                }`}
              >
                <strong>Mining Remediation Authority (2026):</strong> No recorded mine entry at No.
                962, but dense shafts lie east and west (Hanley &amp; Bucknall Colliery) and the
                terrace sits in a narrow gap between bands of probable shallow workings. A{' '}
                <strong>CON29M</strong> search is recommended before purchase or remortgage.
              </p>
            )}
            {matchingContextIds.has('flood-planning') && (
              <p
                data-record-id={getOverviewContextId('flood-planning')}
                tabIndex={-1}
                className={`scroll-target-record prose-measure text-[#57524C] rounded-lg transition-colors focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B3A4A] ${
                  focusedItemId === getOverviewContextId('flood-planning')
                    ? 'p-2.5 bg-[#FFFBF4] border border-[#9E3B2E] ring-2 ring-[#9E3B2E]/30'
                    : ''
                }`}
              >
                <strong>Flood &amp; Planning References:</strong> Inside/adjacent to Environment
                Agency Flood Warning Area <strong>033FWF3TRENT03</strong> (
                <em>River Trent at Abbey Hulton and Bucknall</em>); nearby land off Leek Road (0.31
                ha) is logged on the Brownfield Land Register as ref <strong>61283</strong> (logged
                1 April 2022, without active planning permission — <em>Permission Expired</em>),
                superseding earlier site <strong>0363</strong>.
              </p>
            )}
            <div className="pt-2 border-t border-[#DFD8CC] space-y-2">
              <CitationList sourceIds={GEOLOGY_SOURCE_IDS} compact />
              <EvidencePills
                items={OVERVIEW_EVIDENCE_STUBS.geology_mining}
                onSelectImage={openOverviewEvidence}
              />
            </div>
          </section>
        )}

        {filteredVideos.length > 0 && (
          <section className="bg-white rounded-xl border border-[#DFD8CC] p-6 flex flex-col gap-4 print:break-inside-auto">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-[#9E3B2E]">
                <Film className="w-5 h-5" aria-hidden="true" />
                <h2 className="text-xl font-semibold">Archival &amp; Local Films</h2>
              </div>
              <span className="text-xs font-mono-ref text-[#57524C] shrink-0">
                {isFiltering
                  ? `${filteredVideos.length} of ${VIDEOS.length} films`
                  : showAllFilms
                    ? `${VIDEOS.length} films`
                    : `Showing 6 of ${VIDEOS.length} films`}
              </span>
            </div>
            <ul
              aria-label="Archival and local films list"
              className="grid grid-cols-1 md:grid-cols-2 gap-3 print:grid-cols-1 print:max-h-none print:overflow-visible"
            >
              {filteredVideos.map((v, idx) => {
                const recordId = getOverviewVideoId(v.url);
                const isFocused = focusedItemId === recordId;
                const isCollapsedOnScreen = !isFiltering && !showAllFilms && idx >= 6;
                return (
                  <li
                    key={v.url}
                    data-record-id={recordId}
                    tabIndex={-1}
                    className={`${
                      isCollapsedOnScreen ? 'hidden print:block' : ''
                    } scroll-target-record print:break-inside-avoid p-3.5 rounded-lg border space-y-1 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B3A4A] ${
                      isFocused
                        ? 'bg-[#FFFBF4] border-[#9E3B2E] ring-2 ring-[#9E3B2E]/30'
                        : 'bg-[#F7F4EE] border-[#DFD8CC]'
                    }`}
                  >
                    <a
                      href={v.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="relative min-h-[24px] py-0.5 text-copy-value font-semibold text-[#2B3A4A] hover:text-[#9E3B2E] inline-flex items-center gap-1"
                    >
                      <span>{v.title}</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span className="sr-only"> (opens in new tab)</span>
                    </a>
                    <p className="text-copy-meta font-mono-ref text-[#9E3B2E]">{v.channel}</p>
                    <p className="text-copy-secondary text-[#57524C]">{v.description}</p>
                  </li>
                );
              })}
            </ul>
            {!isFiltering && VIDEOS.length > 6 && (
              <div className="print-hidden flex justify-center pt-1">
                <button
                  type="button"
                  aria-expanded={showAllFilms}
                  onClick={() => setShowAllFilms((prev) => !prev)}
                  className="inline-flex items-center justify-center px-4 py-2 min-h-[44px] rounded-xl bg-[#F7F4EE] text-[#2B3A4A] border border-control-border hover:bg-[#EFEAE0] text-sm font-semibold cursor-pointer transition-colors"
                >
                  {showAllFilms ? 'Show fewer films' : `Show all ${VIDEOS.length} films`}
                </button>
              </div>
            )}
            <div className="pt-3 border-t border-[#DFD8CC] flex flex-wrap items-center gap-2">
              <span className="text-xs font-mono-ref text-[#57524C]">Shared film sources:</span>
              <CitationList sourceIds={SHARED_FILM_SOURCE_IDS} compact />
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
