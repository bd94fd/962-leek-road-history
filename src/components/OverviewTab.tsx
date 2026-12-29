import { ChevronDown, ExternalLink, Film, Pickaxe } from 'lucide-react';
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
import { useTabSearchQuerySync } from '../hooks/useTabSearchQuerySync';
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
import { SearchMatchBanner } from './SearchMatchBanner';
import type { TabFocusQueryProps } from './tabFocusQueryProps';

const HERO_SIZES = '(min-width: 1024px) 500px, 100vw';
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

interface OverviewTabProps extends TabFocusQueryProps {
  onSelectImage: (item: GalleryItem, items?: GalleryItem[]) => void;
  onJumpToTerraceBay13?: () => void;
  onJumpToChecklist?: () => void;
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
  onJumpToTerraceBay13,
  onJumpToChecklist,
  isPrinting = false,
}: OverviewTabProps) {
  const overviewContainerRef = useRef<HTMLDivElement | null>(null);
  const isMountedRef = useRef(true);
  const evidenceRequestRef = useRef(0);
  const { keyword, searchInputRef, handleKeywordChange } = useTabSearchQuerySync({
    initialQuery,
    focusRequestNonce,
    onQueryChange,
  });
  const [showAllFilms, setShowAllFilms] = useState(false);
  const [evidenceLoadError, setEvidenceLoadError] = useState<{
    message: string;
    retry: () => void;
  } | null>(null);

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
  const isAuditFocused = Boolean(focusedItemId?.startsWith('overview-audit-'));
  const [auditOpen, setAuditOpen] = useState<boolean>(() => isAuditFocused);
  const isAuditExpanded =
    isPrinting || isAuditFocused || (isFiltering && filteredAuditRows.length > 0) || auditOpen;

  useEffect(() => {
    if (isAuditFocused) {
      setAuditOpen(true);
    }
  }, [isAuditFocused]);

  return (
    <div ref={overviewContainerRef} className="space-y-6 sm:space-y-8">
      {evidenceLoadError && (
        <div
          role="alert"
          className="print-hidden flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-lg bg-surface-muted border border-potteries-brick/40 text-xs text-ink-primary"
        >
          <span>{evidenceLoadError.message}</span>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={evidenceLoadError.retry}
              className="min-h-[44px] sm:min-h-0 px-2 font-semibold text-potteries-brick hover:underline cursor-pointer"
            >
              Retry
            </button>
            <button
              type="button"
              onClick={() => setEvidenceLoadError(null)}
              className="min-h-[44px] sm:min-h-0 px-2 font-semibold text-ink-secondary hover:underline cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {isOverviewRecordFocused && (
        <SearchMatchBanner onReturnToSearch={onReturnToSearch} onClearFocus={onClearFocus}>
          Showing matched overview record from archive search.
        </SearchMatchBanner>
      )}

      {!(isFiltering && totalOverviewMatches === 0) && (
        <section className="bg-card-surface rounded-2xl border border-border-hairline overflow-hidden shadow-card">
          <div className="grid grid-cols-1 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5 bg-[#1A1816] flex flex-col">
              <button
                type="button"
                onClick={handleOpenHeroLightbox}
                aria-label={`Inspect full-resolution facade photograph: ${HERO_GALLERY_ITEM.caption}`}
                style={{
                  aspectRatio: `${HERO_GALLERY_ITEM.variant?.width ?? 760} / ${HERO_GALLERY_ITEM.variant?.height ?? 530}`,
                }}
                className="relative w-full block overflow-hidden cursor-pointer group focus-visible:outline-paper-bg focus-visible:outline-offset-[-3px]"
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
              <div className="bg-[#1A1816] text-ink-primary text-xs leading-relaxed px-4 py-2.5 border-t border-white/10">
                Verified facade photograph showing 966, 964 and <strong>962 Leek Road</strong>{' '}
                (number plaque visible at right edge). Select to inspect full resolution &amp;
                provenance.
              </div>
            </div>

            <div className="lg:col-span-7 p-5 sm:p-6 lg:p-8 flex flex-col justify-center space-y-4">
              <div>
                <span className="inline-block text-micro-label font-mono-ref px-2.5 py-1 rounded bg-paper-bg text-potteries-brick border border-potteries-brick/30 mb-3">
                  962 Leek Road · Bay 13 of Trent Terrace
                </span>
                <h2 className="text-2xl sm:text-[1.65rem] font-semibold mb-2.5">Key Findings</h2>
                <p className="prose-measure text-ink-secondary">
                  <strong>962 Leek Road</strong> stands at <strong>Bay 13</strong> of{' '}
                  <strong>Trent Terrace</strong>, a Victorian red-brick row on the Hanley–Bucknall
                  corridor. Stoke-on-Trent street-renaming schedules and {RESIDENT_SUMMARY.count}{' '}
                  confirmed {RESIDENT_SUMMARY.minYear}–{RESIDENT_SUMMARY.maxYear} resident records
                  show the row was known as Trent Terrace (low mixed odd/even numbers spanning Nos.{' '}
                  {RESIDENT_SUMMARY.minNo}–{RESIDENT_SUMMARY.maxNo}) until the{' '}
                  <strong>early 1950s</strong>. The 900s numbering was <strong>not</strong> active
                  in the 1939 Register—primary post-war probate scans confirm 946 Leek-road
                  (1956/1957) and 978 Trent Terrace, Leek Road (1958), while 962’s pre-1950s number
                  awaits offline archive checks.
                </p>
              </div>

              {!isPrinting && (onJumpToTerraceBay13 || onJumpToChecklist) && (
                <div
                  data-testid="overview-dossier-footer"
                  className="print-hidden flex flex-wrap items-center justify-between gap-2.5 pt-3 border-t border-border-hairline"
                >
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-paper-bg text-potteries-brick border border-potteries-brick/40">
                    Post-War Renumbering Confirmed
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    {onJumpToTerraceBay13 && (
                      <button
                        type="button"
                        onClick={onJumpToTerraceBay13}
                        className="inline-flex items-center px-3 py-1.5 min-h-[44px] sm:min-h-[36px] rounded-lg text-xs font-semibold bg-paper-bg text-blue-brick border border-control-border hover:bg-surface-muted transition-colors cursor-pointer"
                      >
                        Terrace Bay 13
                      </button>
                    )}
                    {onJumpToChecklist && (
                      <button
                        type="button"
                        onClick={onJumpToChecklist}
                        className="inline-flex items-center px-3 py-1.5 min-h-[44px] sm:min-h-[36px] rounded-lg text-xs font-semibold bg-paper-bg text-blue-brick border border-control-border hover:bg-surface-muted transition-colors cursor-pointer"
                      >
                        Research Checklist
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {(filteredPrimaryFacts.length > 0 || filteredFooterFacts.length > 0) && (
            <dl
              data-testid="overview-key-facts-band"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-border-hairline border-t border-border-hairline"
            >
              {[...filteredPrimaryFacts, ...filteredFooterFacts].map((f) => {
                const recordId = getOverviewFactId(f.label);
                const isFocused = focusedItemId === recordId;
                return (
                  <div
                    key={f.label}
                    data-record-id={recordId}
                    tabIndex={-1}
                    className={`scroll-target-record p-4 space-y-1.5 min-w-0 focus:outline-hidden focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-blue-brick ${
                      isFocused
                        ? 'bg-paper-bg ring-2 ring-inset ring-potteries-brick'
                        : 'bg-paper-bg/90'
                    }`}
                  >
                    <dt className="text-micro-label text-ink-secondary">{f.label}</dt>
                    <dd className="text-copy-value font-semibold text-ink-primary">{f.value}</dd>
                    <dd className="min-w-0 pt-0.5">
                      <CitationList sourceIds={f.sourceIds} compact variant="flat" collapsible />
                    </dd>
                  </div>
                );
              })}
            </dl>
          )}
        </section>
      )}

      <div className="print-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-card-surface rounded-xl border border-border-hairline px-4 py-3">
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
          <span
            className="text-xs font-mono-ref text-ink-secondary"
            role="status"
            aria-live="polite"
          >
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

      {/* How we verified this (Collapsed by default; auto-expands for search focus or print) */}
      {filteredAuditRows.length > 0 && (
        <section className="bg-card-surface rounded-2xl border border-border-hairline shadow-card overflow-hidden">
          <details
            data-testid="overview-how-we-verified"
            open={isAuditExpanded}
            onToggle={(event) => {
              setAuditOpen(event.currentTarget.open);
            }}
            className="group"
          >
            <summary className="list-none flex items-center justify-between gap-3 px-5 sm:px-6 py-4 min-h-[44px] cursor-pointer hover:bg-paper-bg/60 transition-colors">
              <div className="min-w-0">
                <span className="block text-micro-label text-potteries-brick">
                  Archive Audit &amp; Corrections
                </span>
                <h2 className="text-lg sm:text-xl font-semibold text-ink-primary leading-snug">
                  How we verified this ({filteredAuditRows.length} checked records)
                </h2>
              </div>
              <ChevronDown
                className="w-5 h-5 shrink-0 text-ink-secondary transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none"
                aria-hidden="true"
              />
            </summary>
            <div className="px-5 sm:px-6 pb-6 pt-2 border-t border-border-hairline space-y-3">
              <p className="text-copy-secondary text-ink-secondary">
                What the Archive Found: Early Assumptions vs Verified Records
              </p>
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
                    className={`scroll-target-record p-4 rounded-lg border grid grid-cols-1 md:grid-cols-12 gap-3 focus:outline-hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-brick ${
                      isFocused
                        ? 'bg-paper-bg border-potteries-brick ring-2 ring-potteries-brick/30'
                        : 'bg-paper-bg border-border-hairline'
                    }`}
                  >
                    <div className="md:col-span-4">
                      <span className="inline-block text-xs font-mono-ref uppercase px-2 py-0.5 rounded bg-potteries-brick text-scrim-espresso font-semibold mb-1.5">
                        {row.verdict}
                      </span>
                      <p className="text-base font-semibold">{row.premise}</p>
                    </div>
                    <div className="md:col-span-8 space-y-2.5">
                      {(() => {
                        const segments = row.reality
                          .split(
                            /(?=Earlier 1930s caveat withdrawn:|Visual inspection of original|Definitive bay-to-number resolution)/
                          )
                          .map((part) => part.trim())
                          .filter(Boolean);
                        if (segments.length <= 1) {
                          return <p className="prose-measure text-ink-secondary">{row.reality}</p>;
                        }
                        return (
                          <div className="space-y-2" data-testid="audit-structured-prose">
                            {segments.map((segment) => (
                              <p
                                key={segment.slice(0, 32)}
                                className="prose-measure text-ink-secondary"
                              >
                                {segment}
                              </p>
                            ))}
                          </div>
                        );
                      })()}
                      <CitationList sourceIds={row.sourceIds} compact collapsible />
                      {evidenceItems.length > 0 && (
                        <EvidencePills items={evidenceItems} onSelectImage={openOverviewEvidence} />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </details>
        </section>
      )}

      {/* Ground, Geology, Environment & Videos (stacked full-width) */}
      <div className="space-y-6">
        {matchingContextIds.size > 0 && (
          <section className="bg-card-surface rounded-2xl border border-border-hairline p-6 shadow-card space-y-3">
            <div className="flex items-center gap-2 text-blue-brick">
              <Pickaxe className="w-5 h-5" aria-hidden="true" />
              <h2 className="text-xl font-semibold">Geology, Mining &amp; Environmental Context</h2>
            </div>
            {matchingContextIds.has('bedrock') && (
              <p
                data-record-id={getOverviewContextId('bedrock')}
                tabIndex={-1}
                className={`scroll-target-record prose-measure text-ink-secondary rounded-lg transition-colors focus:outline-hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-brick ${
                  focusedItemId === getOverviewContextId('bedrock')
                    ? 'p-2.5 bg-paper-bg border border-potteries-brick ring-2 ring-potteries-brick/30'
                    : ''
                }`}
              >
                <strong>Bedrock:</strong> Pennine Middle Coal Measures (mudstone, siltstone,
                sandstone, 309.5–318 Ma) beneath Devensian glaciofluvial sand &amp; gravel and
                nearby River Trent alluvium (British Geological Survey).
              </p>
            )}
            {matchingContextIds.has('mining') && (
              <p
                data-record-id={getOverviewContextId('mining')}
                tabIndex={-1}
                className={`scroll-target-record prose-measure text-ink-secondary rounded-lg transition-colors focus:outline-hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-brick ${
                  focusedItemId === getOverviewContextId('mining')
                    ? 'p-2.5 bg-paper-bg border border-potteries-brick ring-2 ring-potteries-brick/30'
                    : ''
                }`}
              >
                <strong>Mining Remediation Authority (2026):</strong> No recorded mine entry at No.
                962, but dense shafts lie east and west (Hanley &amp; Bucknall Colliery) and the
                terrace sits in a narrow gap between bands of probable shallow workings. A{' '}
                <strong>CON29M</strong> (official coal-mining conveyancing) search is recommended
                before purchase or remortgage.
              </p>
            )}
            {matchingContextIds.has('flood-planning') && (
              <p
                data-record-id={getOverviewContextId('flood-planning')}
                tabIndex={-1}
                className={`scroll-target-record prose-measure text-ink-secondary rounded-lg transition-colors focus:outline-hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-brick ${
                  focusedItemId === getOverviewContextId('flood-planning')
                    ? 'p-2.5 bg-paper-bg border border-potteries-brick ring-2 ring-potteries-brick/30'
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
            <div className="pt-2 border-t border-border-hairline space-y-2">
              <CitationList sourceIds={GEOLOGY_SOURCE_IDS} compact collapsible maxVisible={3} />
              <EvidencePills
                items={OVERVIEW_EVIDENCE_STUBS.geology_mining}
                onSelectImage={openOverviewEvidence}
              />
            </div>
          </section>
        )}

        {filteredVideos.length > 0 && (
          <section className="bg-card-surface rounded-2xl border border-border-hairline p-6 shadow-card flex flex-col gap-4 print:break-inside-auto">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-potteries-brick">
                <Film className="w-5 h-5" aria-hidden="true" />
                <h2 className="text-xl font-semibold">Archival &amp; Local Films</h2>
              </div>
              <span className="text-xs font-mono-ref text-ink-secondary shrink-0">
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
                    } scroll-target-record print:break-inside-avoid p-3.5 rounded-lg border space-y-1 focus:outline-hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-brick ${
                      isFocused
                        ? 'bg-paper-bg border-potteries-brick ring-2 ring-potteries-brick/30'
                        : 'bg-paper-bg border-border-hairline'
                    }`}
                  >
                    <a
                      href={v.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="relative min-h-[24px] py-0.5 text-copy-value font-semibold text-blue-brick hover:text-potteries-brick inline-flex items-center gap-1"
                    >
                      <span>{v.title}</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span className="sr-only"> (opens in new tab)</span>
                    </a>
                    <p className="text-copy-meta font-mono-ref text-potteries-brick">{v.channel}</p>
                    <p className="text-copy-secondary text-ink-secondary">{v.description}</p>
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
                  className="inline-flex items-center justify-center px-4 py-2 min-h-[44px] rounded-xl bg-paper-bg text-blue-brick border border-control-border hover:bg-surface-muted text-sm font-semibold cursor-pointer transition-colors"
                >
                  {showAllFilms ? 'Show fewer films' : `Show all ${VIDEOS.length} films`}
                </button>
              </div>
            )}
            <div className="pt-3 border-t border-border-hairline flex flex-wrap items-center gap-2">
              <span className="text-xs font-mono-ref text-ink-secondary">Shared film sources:</span>
              <CitationList sourceIds={SHARED_FILM_SOURCE_IDS} compact />
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
