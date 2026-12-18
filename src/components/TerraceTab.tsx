import { Check, Layers, LinkHorizontal } from 'lucide-react';
import {
  type Dispatch,
  type KeyboardEvent as ReactKeyboardEvent,
  type SetStateAction,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { HOUSE_GALLERY_FILES, TERRACE_EVIDENCE } from '../data/evidenceLinkFiles';
import {
  loadGalleryItemsByFiles,
  type PlateStub,
  resolveTerracePlateStubs,
} from '../data/housePlateStubs';
import { TERRACE_EPC_ONLY, TERRACE_SALES } from '../data/pricesData';
import { MODERN_RESIDENTS } from '../data/residentsData';
import { NORTH_BLOCK, SOUTH_BLOCK, TARGET_BAY, TERRACE_BAYS } from '../data/terraceLedger';
import type { GalleryItem, TerraceEpcOnlyRecord, TerraceSale } from '../data/types';
import { useTabSearchQuerySync } from '../hooks/useTabSearchQuerySync';
import { copyTextToClipboard } from '../utils/citationFormat';
import { buildHashState, type TabId } from '../utils/hashState';
import { getVariantAspectRatio, shouldUseArchivalMatte } from '../utils/mediaFraming';
import { prefersReducedMotion } from '../utils/motion';
import {
  getEpcOnlyRecordId,
  getPriceRecordId,
  getResidentRecordId,
  getTerraceBayRecordId,
  TERRACE_PASSAGE_RECORD_ID,
} from '../utils/recordIds';
import {
  matchesCentralPassageQuery,
  matchesQueryText,
  normalizeQuery,
} from '../utils/searchPredicates';
import { CitationList, PrintModeContext } from './CitationList';
import { EmptyFilterState } from './EmptyFilterState';
import { EvidencePills } from './EvidencePills';
import { ResponsivePicture } from './ResponsivePicture';
import { SearchInput } from './SearchInput';
import { SearchMatchBanner } from './SearchMatchBanner';

interface TerraceTabProps {
  onSelectImage?: (item: GalleryItem, items?: GalleryItem[]) => void;
  selectedHouse?: string;
  onSelectHouse?: (displayLabel: string, options?: { replace?: boolean }) => void;
  focusedItemId?: string | null;
  focusRequestNonce?: number;
  initialQuery?: string | null;
  onQueryChange?: (query: string) => void;
  onClearFocus?: () => void;
  onReturnToSearch?: () => void;
  onNavigateTab?: (target: { tab: TabId; item?: string | null; q?: string | null }) => void;
}

function normalizeBayHouseNo(displayLabel: string): string {
  return displayLabel === '938/a' ? '938' : displayLabel;
}

export default function TerraceTab({
  onSelectImage,
  selectedHouse: controlledSelectedHouse,
  onSelectHouse,
  focusedItemId,
  focusRequestNonce = 0,
  initialQuery,
  onQueryChange,
  onClearFocus,
  onReturnToSearch,
  onNavigateTab,
}: TerraceTabProps) {
  const isPrinting = useContext(PrintModeContext);
  const [internalSelectedHouse, setInternalSelectedHouse] = useState<string>('962');
  const { keyword, handleKeywordChange, searchInputRef } = useTabSearchQuerySync({
    initialQuery,
    focusRequestNonce,
    onQueryChange,
  });
  const [copiedBayLink, setCopiedBayLink] = useState(false);
  const selectedHouse = controlledSelectedHouse ?? internalSelectedHouse;
  const bayButtonRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const southStripRef = useRef<HTMLDivElement | null>(null);
  const northStripRef = useRef<HTMLDivElement | null>(null);
  const hasCenteredInitialBayRef = useRef(false);
  const [southFades, setSouthFades] = useState({ left: false, right: false });
  const [northFades, setNorthFades] = useState({ left: false, right: false });
  const inspectorHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const passageRef = useRef<HTMLDivElement | null>(null);
  const lastHandledFocusKeyRef = useRef<string | null>(null);

  const syncStripFades = useCallback(
    (
      el: HTMLDivElement | null,
      setter: Dispatch<SetStateAction<{ left: boolean; right: boolean }>>
    ) => {
      if (!el) return;
      const maxScroll = el.scrollWidth - el.clientWidth;
      const nextLeft = maxScroll > 1 && el.scrollLeft > 1;
      const nextRight = maxScroll > 1 && el.scrollLeft < maxScroll - 1;
      setter((prev) =>
        prev.left === nextLeft && prev.right === nextRight
          ? prev
          : { left: nextLeft, right: nextRight }
      );
    },
    []
  );

  const selectHouse = useCallback(
    (displayLabel: string, options?: { replace?: boolean }) => {
      if (onSelectHouse) {
        onSelectHouse(displayLabel, options);
      } else {
        setInternalSelectedHouse(displayLabel);
      }
    },
    [onSelectHouse]
  );

  const salesByHouse = useMemo(() => {
    const map = new Map<string, TerraceSale>();
    for (const row of TERRACE_SALES) {
      map.set(row.houseNo, row);
    }
    return map;
  }, []);

  const epcOnlyByHouse = useMemo(() => {
    const map = new Map<string, TerraceEpcOnlyRecord>();
    for (const row of TERRACE_EPC_ONLY) {
      map.set(row.houseNo, row);
    }
    return map;
  }, []);

  const southBays = useMemo(() => TERRACE_BAYS.filter((bay) => bay.block === 'south'), []);
  const northBays = useMemo(() => TERRACE_BAYS.filter((bay) => bay.block === 'north'), []);

  const normalizedKeyword = normalizeQuery(keyword);
  const matchingBayLabels = useMemo(() => {
    if (!normalizedKeyword) return null;
    const matches = new Set<string>();
    for (const bay of TERRACE_BAYS) {
      const normalized = normalizeBayHouseNo(bay.displayLabel);
      const blockLabel = bay.block === 'south' ? 'Southern Block' : 'Northern Block';
      const epcOnly = epcOnlyByHouse.get(normalized);
      const sale = salesByHouse.get(normalized);
      const searchable = `No. ${bay.postalAddresses.join(' / ')} ${bay.displayLabel} Leek Road ${blockLabel} Bay ${bay.bayIndexFromRiver} of 41 ${bay.isTarget ? 'target property 962' : ''} ${epcOnly ? `EPC-only ${epcOnly.epcRef} ${epcOnly.epcValidUntil ?? ''} ${epcOnly.wallConstruction ?? ''}` : ''} ${sale ? `${sale.area} ${sale.epc} ${sale.latest} ${sale.notes}` : ''}`;
      if (matchesQueryText(searchable, normalizedKeyword)) {
        matches.add(bay.displayLabel);
      }
    }
    return matches;
  }, [normalizedKeyword, epcOnlyByHouse, salesByHouse]);

  const centralPassageMatches = useMemo(
    () => Boolean(normalizedKeyword && matchesCentralPassageQuery(normalizedKeyword)),
    [normalizedKeyword]
  );

  useEffect(() => {
    if (!matchingBayLabels || matchingBayLabels.size === 0) return;
    if (!matchingBayLabels.has(selectedHouse)) {
      const firstMatch = TERRACE_BAYS.find((bay) => matchingBayLabels.has(bay.displayLabel));
      if (firstMatch) {
        selectHouse(firstMatch.displayLabel, { replace: true });
      }
    }
  }, [matchingBayLabels, selectedHouse, selectHouse]);

  const selectedBay = useMemo(
    () => TERRACE_BAYS.find((bay) => bay.displayLabel === selectedHouse) ?? TARGET_BAY,
    [selectedHouse]
  );

  // Keep edge fade indicators synced on resize
  useEffect(() => {
    const syncAll = () => {
      syncStripFades(southStripRef.current, setSouthFades);
      syncStripFades(northStripRef.current, setNorthFades);
    };
    syncAll();

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(syncAll);
      if (southStripRef.current) observer.observe(southStripRef.current);
      if (northStripRef.current) observer.observe(northStripRef.current);
    }
    window.addEventListener('resize', syncAll);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', syncAll);
    };
  }, [syncStripFades]);

  // Auto-center selected bay on mount (auto) and selection (smooth unless reduced motion) when strip overflows
  useEffect(() => {
    if (isPrinting) return;
    const isInitial = !hasCenteredInitialBayRef.current;
    hasCenteredInitialBayRef.current = true;
    const strip = selectedBay.block === 'south' ? southStripRef.current : northStripRef.current;
    const btn = bayButtonRefs.current.get(selectedBay.displayLabel);
    if (strip && btn && strip.scrollWidth > strip.clientWidth + 1) {
      const stripRect = strip.getBoundingClientRect();
      const btnRect = btn.getBoundingClientRect();
      const targetLeft =
        strip.scrollLeft +
        (btnRect.left - stripRect.left) -
        (strip.clientWidth - btnRect.width) / 2;
      const clampedLeft = Math.max(0, Math.min(targetLeft, strip.scrollWidth - strip.clientWidth));
      const behavior = isInitial || prefersReducedMotion() ? 'auto' : 'smooth';
      if (typeof strip.scrollTo === 'function') {
        strip.scrollTo({ left: clampedLeft, behavior });
      } else {
        strip.scrollLeft = clampedLeft;
      }
    }
    syncStripFades(southStripRef.current, setSouthFades);
    syncStripFades(northStripRef.current, setNorthFades);
  }, [selectedBay.displayLabel, selectedBay.block, isPrinting, syncStripFades]);

  const normalizedSelected = normalizeBayHouseNo(selectedBay.displayLabel);
  const selectedSale = salesByHouse.get(normalizedSelected);
  const selectedEpcOnly = epcOnlyByHouse.get(normalizedSelected);
  const evidenceRequestRef = useRef(0);
  const handleSelectPlateStub = useCallback(
    (stub: PlateStub, stubs?: readonly PlateStub[]) => {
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

  const selectedHouseImages = useMemo(
    () => resolveTerracePlateStubs(HOUSE_GALLERY_FILES[normalizedSelected] ?? []),
    [normalizedSelected]
  );

  const focusedBay = useMemo(
    () =>
      focusedItemId
        ? (TERRACE_BAYS.find((bay) => getTerraceBayRecordId(bay.displayLabel) === focusedItemId) ??
          null)
        : null,
    [focusedItemId]
  );
  const isPassageFocused = focusedItemId === TERRACE_PASSAGE_RECORD_ID;

  useEffect(() => {
    if (!focusedItemId || isPrinting) {
      lastHandledFocusKeyRef.current = null;
      return;
    }
    const requestKey = `${focusedItemId}::${focusRequestNonce}`;
    if (lastHandledFocusKeyRef.current === requestKey) return;

    if (isPassageFocused) {
      lastHandledFocusKeyRef.current = requestKey;
      passageRef.current?.scrollIntoView?.({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'center',
      });
      passageRef.current?.focus?.({ preventScroll: true });
      return;
    }

    if (focusedBay) {
      lastHandledFocusKeyRef.current = requestKey;
      selectHouse(focusedBay.displayLabel, { replace: true });
      const focusHeading = () => {
        inspectorHeadingRef.current?.scrollIntoView?.({
          behavior: prefersReducedMotion() ? 'auto' : 'smooth',
          block: 'center',
        });
        inspectorHeadingRef.current?.focus?.({ preventScroll: true });
      };
      if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
        window.requestAnimationFrame(focusHeading);
      } else {
        focusHeading();
      }
    }
  }, [focusedItemId, focusRequestNonce, focusedBay, isPassageFocused, isPrinting, selectHouse]);

  const handleBayKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLButtonElement>, bayIndex: number) => {
      let nextIndex: number | null = null;
      if (event.key === 'ArrowRight') {
        nextIndex = (bayIndex + 1) % TERRACE_BAYS.length;
      } else if (event.key === 'ArrowLeft') {
        nextIndex = (bayIndex - 1 + TERRACE_BAYS.length) % TERRACE_BAYS.length;
      } else if (event.key === 'Home') {
        nextIndex = 0;
      } else if (event.key === 'End') {
        nextIndex = TERRACE_BAYS.length - 1;
      }

      if (nextIndex !== null) {
        event.preventDefault();
        const nextBay = TERRACE_BAYS[nextIndex];
        selectHouse(nextBay.displayLabel);
        const btn = bayButtonRefs.current.get(nextBay.displayLabel);
        btn?.focus();
        btn?.scrollIntoView?.({
          behavior: prefersReducedMotion() ? 'auto' : 'smooth',
          inline: 'center',
          block: 'nearest',
        });
      }
    },
    [selectHouse]
  );

  const renderBayButton = (bay: (typeof TERRACE_BAYS)[number]) => {
    const normalized = normalizeBayHouseNo(bay.displayLabel);
    const hasComparable = salesByHouse.has(normalized);
    const hasEpcOnly = !hasComparable && epcOnlyByHouse.has(normalized);
    const isTarget = Boolean(bay.isTarget);
    const isSelected = selectedBay.displayLabel === bay.displayLabel;
    const isDimmedByFilter = Boolean(matchingBayLabels && !matchingBayLabels.has(bay.displayLabel));
    const bayIndex = bay.bayIndexFromRiver - 1;
    const roleLabel = isTarget
      ? 'Target property'
      : hasComparable
        ? 'Comparable with sales data'
        : hasEpcOnly
          ? 'EPC-only bay (no HMLR sale since 1995)'
          : 'Standard terrace bay';

    const postalText = bay.postalAddresses.join('/');
    const postalSuffix = postalText !== bay.displayLabel ? ` (No. ${postalText})` : '';

    return (
      <button
        key={bay.displayLabel}
        ref={(el) => {
          if (el) {
            bayButtonRefs.current.set(bay.displayLabel, el);
          } else {
            bayButtonRefs.current.delete(bay.displayLabel);
          }
        }}
        type="button"
        tabIndex={isSelected ? 0 : -1}
        aria-pressed={isSelected}
        onClick={() => selectHouse(bay.displayLabel)}
        onKeyDown={(e) => handleBayKeyDown(e, bayIndex)}
        className={`relative shrink-0 min-w-[46px] lg:min-w-0 min-h-[44px] px-1.5 lg:px-0.5 py-1.5 rounded text-xs font-mono-ref flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
          isTarget
            ? 'bg-potteries-brick text-white font-bold border-2 border-potteries-brick shadow-card'
            : hasComparable
              ? 'bg-blue-brick/12 text-blue-brick font-semibold border border-dashed border-blue-brick'
              : hasEpcOnly
                ? 'bg-[#6F4E37]/10 text-[#6F4E37] font-semibold border border-dotted border-[#6F4E37]'
                : 'bg-paper-bg text-ink-primary border border-control-border hover:bg-surface-muted'
        } ${isSelected ? 'ring-2 ring-potteries-brick ring-offset-2' : ''} ${
          isDimmedByFilter ? 'opacity-35' : ''
        }`}
      >
        <span>{bay.displayLabel}</span>
        <span className="sr-only">
          {`${postalSuffix} Leek Road, ${roleLabel}, Bay ${bay.bayIndexFromRiver} of 41`}
        </span>
        <span aria-hidden="true" className="text-xs leading-none">
          {isTarget ? '★' : hasComparable ? '◆' : hasEpcOnly ? '◇' : '·'}
        </span>
      </button>
    );
  };

  return (
    <div className="space-y-6">
      <section className="bg-white rounded-2xl border border-border-hairline shadow-card p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Layers className="w-5 h-5 text-potteries-brick" aria-hidden="true" />
          <h2 className="text-2xl font-semibold">Terrace Block Geometry (21 + 20 Bays)</h2>
        </div>
        <p className="prose-measure text-ink-secondary">
          Verified from 28 official EPCs across <strong>41 physical bays</strong> (42 postal
          addresses, since <strong>938</strong> and <strong>938a</strong> occupy bay 1). The
          southern block runs <strong>938/938a + 940–978</strong> ({SOUTH_BLOCK.length} bays, mean
          77.3 m²), separated by a central passage from the northern block <strong>980–1018</strong>{' '}
          ({NORTH_BLOCK.length} houses, mean 76.2 m²). <strong>No. 962</strong> is bay{' '}
          <strong>{TARGET_BAY.bayIndexFromRiver}</strong> from the River Trent bridge (12th house
          north of 940 and {TARGET_BAY.positionFromPassage}th bay south of the central passage).
        </p>

        {/* Non-colour 4-item legend */}
        <section
          className="flex flex-wrap items-center gap-4 pt-1 text-xs text-ink-primary"
          aria-label="Terrace bay legend"
        >
          <span className="inline-flex items-center gap-2">
            <span
              aria-hidden="true"
              className="inline-flex items-center justify-center w-6 h-6 rounded bg-potteries-brick text-white font-bold border-2 border-potteries-brick"
            >
              ★
            </span>
            <span>Target property (No. 962)</span>
          </span>
          <span className="inline-flex items-center gap-2">
            <span
              aria-hidden="true"
              className="inline-flex items-center justify-center w-6 h-6 rounded bg-blue-brick/12 text-blue-brick font-semibold border border-dashed border-blue-brick"
            >
              ◆
            </span>
            <span>Comparable with sales / EPC data ({TERRACE_SALES.length - 1} bays)</span>
          </span>
          <span className="inline-flex items-center gap-2">
            <span
              aria-hidden="true"
              className="inline-flex items-center justify-center w-6 h-6 rounded bg-[#6F4E37]/10 text-[#6F4E37] font-semibold border border-dotted border-[#6F4E37]"
            >
              ◇
            </span>
            <span>EPC-only bay ({TERRACE_EPC_ONLY.length} bays)</span>
          </span>
          <span className="inline-flex items-center gap-2">
            <span
              aria-hidden="true"
              className="inline-flex items-center justify-center w-6 h-6 rounded bg-paper-bg text-ink-primary border border-border-interactive"
            >
              ·
            </span>
            <span>Standard terrace bay</span>
          </span>
        </section>

        <p className="print-hidden prose-measure text-xs text-ink-secondary">
          Select any bay to inspect its block geometry, Land Registry comparables, and linked
          archival plates. Use Left/Right Arrow, Home, and End keys to move across all 41 bays, or
          scroll horizontally on narrow screens.
        </p>

        <div className="print-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1">
          <SearchInput
            id="terrace-search"
            inputRef={searchInputRef}
            label="Filter terrace bays by house number, block, or EPC"
            value={keyword}
            onChange={handleKeywordChange}
            placeholder="Filter bays or EPC…"
            clearLabel="Clear terrace filter"
          />
          {matchingBayLabels && (
            <span
              className="text-xs font-mono-ref text-ink-secondary"
              role="status"
              aria-live="polite"
            >
              {matchingBayLabels.size === 0 && centralPassageMatches
                ? `Central Passage matches “${keyword.trim()}”`
                : `${matchingBayLabels.size} of ${TERRACE_BAYS.length} bays${centralPassageMatches ? ' + Central Passage' : ''} match “${keyword.trim()}”`}
            </span>
          )}
        </div>

        {(focusedBay || isPassageFocused) && (
          <SearchMatchBanner onReturnToSearch={onReturnToSearch} onClearFocus={onClearFocus}>
            Showing search match:{' '}
            <strong>
              {isPassageFocused
                ? 'Central Passage (Between No. 978 & No. 980)'
                : `No. ${focusedBay?.postalAddresses.join(' / ')} Leek Road (Bay ${focusedBay?.bayIndexFromRiver} of 41)`}
            </strong>
          </SearchMatchBanner>
        )}

        {matchingBayLabels !== null && matchingBayLabels.size === 0 && !centralPassageMatches ? (
          <EmptyFilterState
            message={`No terrace bays match “${keyword.trim()}”.`}
            resetLabel="Clear terrace filter"
            onReset={() => handleKeywordChange('')}
          />
        ) : (
          <>
            {/* Interactive Linear Terrace Strip with Explicit Central Passage Divider */}
            <div className="space-y-4 pt-1">
              <div>
                <span className="block text-xs font-mono-ref uppercase text-ink-secondary mb-1.5">
                  Southern Block · River Trent Bridge End → Central Passage ({SOUTH_BLOCK.length}{' '}
                  bays)
                </span>
                <div className="relative">
                  {/* biome-ignore lint/a11y/useSemanticElements: scrollable bay strip exposes ARIA region landmark */}
                  <div
                    ref={southStripRef}
                    role="region"
                    aria-label="Southern block terrace bays"
                    // biome-ignore lint/a11y/noNoninteractiveTabindex: horizontally scrollable region must be keyboard focusable
                    tabIndex={0}
                    onScroll={() => syncStripFades(southStripRef.current, setSouthFades)}
                    className="relative overflow-x-auto pb-2"
                  >
                    <div className="flex items-stretch gap-1.5 lg:gap-1 w-max lg:w-full lg:grid lg:grid-cols-21">
                      {southBays.map(renderBayButton)}
                    </div>
                  </div>
                  {southFades.left && (
                    <div
                      aria-hidden="true"
                      data-testid="south-strip-fade-left"
                      className="print-hidden lg:hidden pointer-events-none absolute inset-y-0 left-0 w-8 bg-linear-to-r from-white to-transparent"
                    />
                  )}
                  {southFades.right && (
                    <div
                      aria-hidden="true"
                      data-testid="south-strip-fade-right"
                      className="print-hidden lg:hidden pointer-events-none absolute inset-y-0 right-0 w-8 bg-linear-to-l from-white to-transparent"
                    />
                  )}
                </div>
              </div>

              {/* Explicit Central Passage Divider */}
              <div
                ref={passageRef}
                data-record-id={TERRACE_PASSAGE_RECORD_ID}
                data-passage-matched={
                  isPassageFocused || centralPassageMatches ? 'true' : undefined
                }
                tabIndex={-1}
                className={`scroll-target-record py-1 rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-brick ${
                  isPassageFocused || centralPassageMatches
                    ? 'bg-potteries-brick/10 ring-2 ring-potteries-brick px-2'
                    : ''
                }`}
              >
                {/* biome-ignore lint/a11y/useSemanticElements: labeled visual divider with child text cannot use void <hr> */}
                <div
                  className="flex items-center gap-3"
                  role="separator"
                  aria-label="Central Passage between 978 and 980"
                >
                  <div className="h-px flex-1 bg-border-interactive/60" />
                  <span className="text-xs font-mono-ref uppercase tracking-wider px-3 py-1 rounded-full bg-surface-muted text-blue-brick border border-border-interactive">
                    Central Passage · Between No. 978 &amp; No. 980
                  </span>
                  <div className="h-px flex-1 bg-border-interactive/60" />
                </div>
              </div>

              <div>
                <span className="block text-xs font-mono-ref uppercase text-ink-secondary mb-1.5">
                  Northern Block · Central Passage → Heath House Lane ({NORTH_BLOCK.length} houses)
                </span>
                <div className="relative">
                  {/* biome-ignore lint/a11y/useSemanticElements: scrollable bay strip exposes ARIA region landmark */}
                  <div
                    ref={northStripRef}
                    role="region"
                    aria-label="Northern block terrace bays"
                    // biome-ignore lint/a11y/noNoninteractiveTabindex: horizontally scrollable region must be keyboard focusable
                    tabIndex={0}
                    onScroll={() => syncStripFades(northStripRef.current, setNorthFades)}
                    className="relative overflow-x-auto pb-2"
                  >
                    <div className="flex items-stretch gap-1.5 lg:gap-1 w-max lg:w-full lg:grid lg:grid-cols-20">
                      {northBays.map(renderBayButton)}
                    </div>
                  </div>
                  {northFades.left && (
                    <div
                      aria-hidden="true"
                      data-testid="north-strip-fade-left"
                      className="print-hidden lg:hidden pointer-events-none absolute inset-y-0 left-0 w-8 bg-linear-to-r from-white to-transparent"
                    />
                  )}
                  {northFades.right && (
                    <div
                      aria-hidden="true"
                      data-testid="north-strip-fade-right"
                      className="print-hidden lg:hidden pointer-events-none absolute inset-y-0 right-0 w-8 bg-linear-to-l from-white to-transparent"
                    />
                  )}
                </div>
              </div>
            </div>

            {/* Inline Bay Inspector Panel */}
            <section
              aria-live="polite"
              aria-label="Selected terrace bay inspector"
              className="rounded-xl bg-paper-bg border border-border-interactive p-5"
            >
              <div key={selectedBay.displayLabel} className="view-reveal space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-hairline pb-3">
                  <div>
                    <span className="text-xs font-mono-ref uppercase tracking-wider text-potteries-brick">
                      Bay Inspector ·{' '}
                      {selectedBay.block === 'south' ? 'Southern Block' : 'Northern Block'}
                    </span>
                    <h3
                      ref={inspectorHeadingRef}
                      tabIndex={-1}
                      className="text-xl font-bold text-ink-primary focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-brick"
                    >
                      {selectedBay.postalAddresses.join(' / ')} Leek Road
                      {selectedBay.isTarget && ' (Target Property)'}
                    </h3>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-mono-ref px-2.5 py-1 rounded bg-blue-brick text-white">
                      Bay {selectedBay.bayIndexFromRiver} of 41 · {selectedBay.positionFromPassage}
                      {selectedBay.block === 'south' ? ' S of passage' : ' N of passage'}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        if (typeof window === 'undefined') return;
                        const hash = buildHashState({
                          tab: 'terrace',
                          cat: 'All',
                          img: null,
                          bay: selectedBay.displayLabel,
                        });
                        const url = `${window.location.origin}${window.location.pathname}${hash}`;
                        void copyTextToClipboard(url).then((ok) => {
                          if (ok) {
                            setCopiedBayLink(true);
                            window.setTimeout(() => setCopiedBayLink(false), 1800);
                          }
                        });
                      }}
                      className={`print-hidden inline-flex items-center gap-1.5 px-2.5 py-1 min-h-[36px] rounded text-xs font-mono-ref border transition-colors cursor-pointer ${
                        copiedBayLink
                          ? 'bg-[#2B593F] text-white border-[#2B593F]'
                          : 'bg-white text-blue-brick border-control-border hover:bg-surface-muted'
                      }`}
                    >
                      {copiedBayLink ? (
                        <>
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Copied</span>
                          <span className="sr-only">
                            {' '}
                            shareable link to No. {selectedBay.postalAddresses.join(' / ')} Leek
                            Road
                          </span>
                        </>
                      ) : (
                        <>
                          <LinkHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Copy Link</span>
                          <span className="sr-only">
                            {' '}
                            to No. {selectedBay.postalAddresses.join(' / ')} Leek Road
                          </span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {selectedSale ? (
                  <div className="space-y-3">
                    <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      <div className="bg-white rounded-lg p-3 border border-border-hairline">
                        <dt className="text-xs uppercase tracking-wider text-ink-secondary">
                          Floor Area
                        </dt>
                        <dd className="text-copy-value font-semibold font-mono-ref text-ink-primary mt-0.5">
                          {selectedSale.area}
                        </dd>
                      </div>
                      <div className="bg-white rounded-lg p-3 border border-border-hairline">
                        <dt className="text-xs uppercase tracking-wider text-ink-secondary">
                          EPC Band
                        </dt>
                        <dd className="text-copy-value font-semibold font-mono-ref text-ink-primary mt-0.5 flex flex-wrap items-center gap-1.5">
                          <span>{selectedSale.epc}</span>
                          {selectedSale.epcStatus === 'expired' && (
                            <span className="text-xs font-semibold px-1.5 py-0.5 rounded bg-potteries-brick/12 text-potteries-brick border border-potteries-brick/35">
                              Expired
                              {selectedSale.epcValidUntil ? ` (${selectedSale.epcValidUntil})` : ''}
                            </span>
                          )}
                        </dd>
                      </div>
                      <div className="bg-white rounded-lg p-3 border border-border-hairline">
                        <dt className="text-xs uppercase tracking-wider text-ink-secondary">
                          Earliest Sale
                        </dt>
                        <dd className="text-copy-value font-semibold font-mono-ref text-ink-primary mt-0.5">
                          {selectedSale.earliest}
                        </dd>
                      </div>
                      <div className="bg-white rounded-lg p-3 border border-border-hairline">
                        <dt className="text-xs uppercase tracking-wider text-ink-secondary">
                          Most Recent Sale
                        </dt>
                        <dd className="text-copy-value font-semibold font-mono-ref text-potteries-brick mt-0.5">
                          {selectedSale.latest}
                        </dd>
                      </div>
                    </dl>
                    <p className="prose-measure text-ink-secondary">
                      <strong>Archive notes:</strong> {selectedSale.notes}
                    </p>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-xs font-mono-ref text-ink-secondary">Sources:</span>
                      <CitationList sourceIds={selectedSale.sourceIds} compact collapsible />
                    </div>
                  </div>
                ) : selectedEpcOnly ? (
                  <div className="space-y-3">
                    <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      <div className="bg-white rounded-lg p-3 border border-border-hairline">
                        <dt className="text-xs uppercase tracking-wider text-ink-secondary">
                          Floor Area
                        </dt>
                        <dd className="text-copy-value font-semibold font-mono-ref text-ink-primary mt-0.5">
                          {selectedEpcOnly.area}
                        </dd>
                      </div>
                      <div className="bg-white rounded-lg p-3 border border-border-hairline">
                        <dt className="text-xs uppercase tracking-wider text-ink-secondary">
                          EPC Band
                        </dt>
                        <dd className="text-copy-value font-semibold font-mono-ref text-ink-primary mt-0.5 flex flex-wrap items-center gap-1.5">
                          <span>{selectedEpcOnly.epc}</span>
                          {selectedEpcOnly.epcStatus === 'expired' ? (
                            <span className="text-xs font-semibold px-1.5 py-0.5 rounded bg-potteries-brick/12 text-potteries-brick border border-potteries-brick/35">
                              Expired
                              {selectedEpcOnly.epcValidUntil
                                ? ` (${selectedEpcOnly.epcValidUntil})`
                                : ''}
                            </span>
                          ) : selectedEpcOnly.epcValidUntil ? (
                            <span className="text-xs font-semibold px-1.5 py-0.5 rounded bg-[#2B593F]/12 text-[#2B593F] border border-[#2B593F]/30">
                              Valid until {selectedEpcOnly.epcValidUntil}
                            </span>
                          ) : null}
                        </dd>
                      </div>
                      <div className="bg-white rounded-lg p-3 border border-border-hairline">
                        <dt className="text-xs uppercase tracking-wider text-ink-secondary">
                          HMLR Sales
                        </dt>
                        <dd className="text-copy-value font-semibold font-mono-ref text-ink-secondary mt-0.5">
                          None since 1995
                        </dd>
                      </div>
                      <div className="bg-white rounded-lg p-3 border border-border-hairline">
                        <dt className="text-xs uppercase tracking-wider text-ink-secondary">
                          EPC Reference
                        </dt>
                        <dd className="text-copy-value font-semibold font-mono-ref text-[#6F4E37] mt-0.5">
                          {selectedEpcOnly.epcRef}
                        </dd>
                      </div>
                      {selectedEpcOnly.wallConstruction && (
                        <div className="bg-white rounded-lg p-3 border border-border-hairline">
                          <dt className="text-xs uppercase tracking-wider text-ink-secondary">
                            Wall Construction
                          </dt>
                          <dd className="text-copy-value font-semibold font-mono-ref text-ink-primary mt-0.5">
                            {selectedEpcOnly.wallConstruction}
                          </dd>
                        </div>
                      )}
                    </dl>
                    <p className="prose-measure text-ink-secondary">
                      <strong>Archive notes:</strong> {selectedEpcOnly.notes}
                    </p>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-xs font-mono-ref text-ink-secondary">Sources:</span>
                      <CitationList sourceIds={selectedEpcOnly.sourceIds} compact collapsible />
                    </div>
                  </div>
                ) : (
                  <p className="prose-measure text-ink-secondary">
                    No individual HM Land Registry comparable record is logged for{' '}
                    <strong>No. {selectedBay.postalAddresses.join('/')}</strong> in the current
                    benchmark table. It occupies bay {selectedBay.bayIndexFromRiver} from the River
                    Trent bridge in the {selectedBay.block === 'south' ? 'southern' : 'northern'}{' '}
                    block.
                  </p>
                )}

                <p className="prose-measure text-copy-secondary text-ink-secondary border-t border-border-hairline pt-2.5">
                  <strong>Pre-1950s Trent Terrace number:</strong>{' '}
                  {selectedBay.numberingBridge.status === 'unproven'
                    ? 'Unproven — awaiting the 1910 National Archives land-valuation records (TNA IR 58) or 1950s renumbering schedule.'
                    : selectedBay.numberingBridge.pre1950sNumber}
                </p>

                {MODERN_RESIDENTS.filter((r) => r.modernHouseNo === normalizedSelected).map(
                  (resident) => (
                    <div
                      key={`${resident.modernHouseNo}-${resident.name}`}
                      className="rounded-lg bg-white border border-[#1F4E5F]/30 p-3.5 space-y-1.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-mono-ref uppercase tracking-wider font-semibold text-[#1F4E5F]">
                          Verified Post-1950s Resident · {resident.modernHouseNo} Leek Road (Bay{' '}
                          {resident.bayIndexFromRiver})
                        </span>
                        <span className="text-xs font-mono-ref text-ink-secondary">
                          {resident.dates}
                        </span>
                      </div>
                      <p className="text-sm font-bold text-ink-primary">
                        {resident.name}{' '}
                        <span className="font-normal text-ink-secondary">
                          — {resident.tradeOrRole}
                        </span>
                      </p>
                      <p className="text-copy-secondary text-ink-secondary">{resident.biography}</p>
                      <CitationList sourceIds={resident.sourceIds} compact collapsible />
                      {onNavigateTab && (
                        <div className="print-hidden pt-1">
                          <button
                            type="button"
                            onClick={() =>
                              onNavigateTab({
                                tab: 'residents',
                                item: getResidentRecordId(
                                  `${resident.modernHouseNo} Leek Road`,
                                  resident.name
                                ),
                              })
                            }
                            className="inline-flex items-center min-h-[32px] px-3 py-1 rounded-full text-xs font-semibold bg-paper-bg text-[#1F4E5F] border border-[#1F4E5F]/30 hover:bg-surface-muted cursor-pointer transition-colors"
                          >
                            View {resident.name} in Residents →
                          </button>
                        </div>
                      )}
                    </div>
                  )
                )}

                {selectedHouseImages.length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-border-hairline">
                    <h4 className="text-xs font-mono-ref uppercase tracking-wider text-blue-brick">
                      Linked Archival Plates for No. {normalizedSelected} (
                      {selectedHouseImages.length})
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-start">
                      {selectedHouseImages.map((img) => {
                        const useMatte = shouldUseArchivalMatte(img.variant, 4 / 3);
                        const naturalAspect = getVariantAspectRatio(img.variant);
                        const matteAspect =
                          naturalAspect !== null
                            ? Math.min(3.2, Math.max(1, naturalAspect))
                            : 4 / 3;
                        return (
                          <button
                            key={img.file}
                            type="button"
                            onClick={() => handleSelectPlateStub(img, selectedHouseImages)}
                            className="group flex flex-col text-left bg-white rounded-lg border border-border-interactive overflow-hidden hover:border-potteries-brick transition-colors cursor-pointer"
                          >
                            <div
                              data-terrace-plate-mode={useMatte ? 'matte' : 'cover'}
                              style={useMatte ? { aspectRatio: String(matteAspect) } : undefined}
                              className={
                                useMatte
                                  ? 'w-full bg-surface-muted/80 p-1.5 flex items-center justify-center overflow-hidden'
                                  : 'w-full aspect-[4/3] bg-surface-muted overflow-hidden'
                              }
                            >
                              <ResponsivePicture
                                file={img.file}
                                alt={img.alt}
                                variant={img.variant}
                                mode="thumbnail"
                                sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                                loading="lazy"
                                pictureClassName={
                                  useMatte
                                    ? 'flex items-center justify-center w-full h-full'
                                    : 'block w-full h-full'
                                }
                                className={
                                  useMatte
                                    ? 'max-h-full max-w-full w-auto h-auto object-contain'
                                    : 'w-full h-full object-cover'
                                }
                              />
                            </div>
                            <div className="p-2.5 text-sm text-ink-primary leading-normal">
                              {img.caption}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {onNavigateTab && (
                  <div className="print-hidden flex flex-wrap items-center gap-2 pt-3 border-t border-border-hairline">
                    <span className="text-xs font-mono-ref uppercase tracking-wider text-ink-secondary mr-1">
                      Related views:
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const hasEpcOnly = TERRACE_EPC_ONLY.some(
                          (entry) => entry.houseNo === normalizedSelected
                        );
                        onNavigateTab(
                          selectedSale
                            ? { tab: 'prices', item: getPriceRecordId(normalizedSelected) }
                            : hasEpcOnly
                              ? { tab: 'prices', item: getEpcOnlyRecordId(normalizedSelected) }
                              : { tab: 'prices' }
                        );
                      }}
                      className="inline-flex items-center min-h-[32px] px-3 py-1 rounded-full text-xs font-semibold bg-white text-blue-brick border border-control-border hover:bg-surface-muted cursor-pointer transition-colors"
                    >
                      View in Sold Prices
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigateTab({ tab: 'map', item: '962-leek-road' })}
                      className="inline-flex items-center min-h-[32px] px-3 py-1 rounded-full text-xs font-semibold bg-white text-blue-brick border border-control-border hover:bg-surface-muted cursor-pointer transition-colors"
                    >
                      View on Historic Map
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const matchedResident = MODERN_RESIDENTS.find(
                          (r) => r.modernHouseNo === normalizedSelected
                        );
                        onNavigateTab(
                          matchedResident
                            ? {
                                tab: 'residents',
                                item: getResidentRecordId(
                                  `${matchedResident.modernHouseNo} Leek Road`,
                                  matchedResident.name
                                ),
                              }
                            : { tab: 'residents' }
                        );
                      }}
                      className="inline-flex items-center min-h-[32px] px-3 py-1 rounded-full text-xs font-semibold bg-white text-blue-brick border border-control-border hover:bg-surface-muted cursor-pointer transition-colors"
                    >
                      {MODERN_RESIDENTS.some((r) => r.modernHouseNo === normalizedSelected)
                        ? 'View Matched Resident'
                        : 'Pre-1950s Residents'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigateTab({ tab: 'checklist' })}
                      className="inline-flex items-center min-h-[32px] px-3 py-1 rounded-full text-xs font-semibold bg-white text-blue-brick border border-control-border hover:bg-surface-muted cursor-pointer transition-colors"
                    >
                      Archive Checklist
                    </button>
                  </div>
                )}
              </div>
            </section>
          </>
        )}

        <EvidencePills
          items={resolveTerracePlateStubs(TERRACE_EVIDENCE.geometry)}
          onSelectImage={onSelectImage ? handleSelectPlateStub : undefined}
        />

        {isPrinting && (
          <section
            aria-label="Complete 41-Bay Trent Terrace Ledger"
            className="pt-4 border-t border-border-hairline space-y-2"
          >
            <h3 className="text-base font-medium text-ink-primary">
              Complete 41-Bay Trent Terrace Ledger (Print Summary)
            </h3>
            <p className="text-xs text-ink-secondary">
              All 41 physical bays along Leek Road (21 southern bays 938/938a–978, central passage,
              and 20 northern bays 980–1018).
            </p>
            <table className="w-full text-left text-xs border-collapse border border-border-hairline">
              <thead>
                <tr className="bg-paper-bg border-b border-border-hairline">
                  <th
                    scope="col"
                    className="px-2 py-1.5 font-semibold border-r border-border-hairline"
                  >
                    Bay #
                  </th>
                  <th
                    scope="col"
                    className="px-2 py-1.5 font-semibold border-r border-border-hairline"
                  >
                    Block
                  </th>
                  <th
                    scope="col"
                    className="px-2 py-1.5 font-semibold border-r border-border-hairline"
                  >
                    Postal Address
                  </th>
                  <th
                    scope="col"
                    className="px-2 py-1.5 font-semibold border-r border-border-hairline"
                  >
                    Passage Position
                  </th>
                  <th scope="col" className="px-2 py-1.5 font-semibold">
                    Pre-1950s Numbering Bridge
                  </th>
                </tr>
              </thead>
              <tbody>
                {TERRACE_BAYS.map((bay) => (
                  <tr
                    key={bay.displayLabel}
                    className={`border-b border-border-hairline ${bay.isTarget ? 'bg-paper-bg font-semibold' : ''}`}
                  >
                    <td className="px-2 py-1 font-mono-ref border-r border-border-hairline">
                      {bay.bayIndexFromRiver}
                    </td>
                    <td className="px-2 py-1 border-r border-border-hairline">
                      {bay.block === 'south' ? 'Southern' : 'Northern'}
                    </td>
                    <td className="px-2 py-1 font-mono-ref border-r border-border-hairline">
                      {bay.postalAddresses.join(' / ')} Leek Road
                      {bay.isTarget ? ' (Target)' : ''}
                    </td>
                    <td className="px-2 py-1 border-r border-border-hairline">
                      {bay.positionFromPassage}{' '}
                      {bay.block === 'south' ? 'S of passage' : 'N of passage'}
                    </td>
                    <td className="px-2 py-1">
                      {bay.numberingBridge.status === 'proven'
                        ? `No. ${bay.numberingBridge.pre1950sNumber} Trent Terrace (${bay.numberingBridge.primaryArchiveRef})`
                        : `Unproven — ${bay.numberingBridge.reason}`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
        <div className="bg-white rounded-2xl border border-border-hairline shadow-card p-6 space-y-3">
          <h3 className="text-xl font-medium">Edwardian Elevation &amp; Handed Pairing</h3>
          <ul className="prose-measure text-ink-secondary space-y-2 list-disc pl-5">
            <li>
              Flush-to-pavement frontage in <strong>Flemish bond</strong> over a Staffordshire{' '}
              <strong>blue-brick plinth</strong>.
            </li>
            <li>
              Cream-and-black chequer string course, dentilled eaves, and keystone-and-bracket hood
              lintels (painted white on No. 962).
            </li>
            <li>
              <strong>Mirrored pair:</strong> 962’s front door sits on its south side paired with
              960’s; 964 and 962 meet window-to-window.
            </li>
            <li>
              Narrow first-floor window directly over the front door lights Bedroom 3 above the
              hall.
            </li>
          </ul>
          <EvidencePills
            items={resolveTerracePlateStubs(TERRACE_EVIDENCE.elevation)}
            onSelectImage={onSelectImage ? handleSelectPlateStub : undefined}
          />
        </div>
        <div className="bg-white rounded-2xl border border-border-hairline shadow-card p-6 space-y-3">
          <h3 className="text-xl font-medium">Comparable Interior Layouts (Nos. 956 &amp; 1018)</h3>
          <ul className="prose-measure text-ink-secondary space-y-2 list-disc pl-5">
            <li>
              Mid-terrace comparable <strong>956 Leek Road</strong> (auction 19 Jan 2027) has an
              official EPC area of <strong>79 m²</strong> and an agent floorplan measuring{' '}
              <strong>76.0 m²</strong> above ground (ground floor 38.3 m², first floor 37.7 m²) plus
              an <strong>18.9 m² gross cellar</strong> (main cellar room 4.50 × 3.46 m ={' '}
              <strong>15.57 m²</strong>).
            </li>
            <li>
              <strong>No. 962’s interior has not been inspected:</strong> its official EPC records{' '}
              <strong>76 m²</strong> (Band D 64), while north end-terrace{' '}
              <strong>1018 Leek Road</strong> (2025 EPC <strong>81 m²</strong>; agent floorplan 72
              m²) has <strong>no cellar</strong>. Whether 962 has a cellar remains to be verified by
              physical inspection.
            </li>
            <li>
              Rear elevation of 956 is in English Garden Wall bond with a canted bay and an original
              red-brick, slate-roofed double outbuilding at the garden foot.
            </li>
          </ul>
          <div className="pt-2 border-t border-border-hairline space-y-2">
            <CitationList
              sourceIds={[
                'epc_962',
                'property_962_listing',
                'property_950_listing',
                'property_952_listing',
                'property_956_listing',
                'property_966_listing',
                'property_968_listing',
                'property_970_listing',
                'epc_1018',
                'property_1018_listing',
              ]}
              compact
              collapsible
              maxVisible={3}
            />
            <EvidencePills
              items={resolveTerracePlateStubs(TERRACE_EVIDENCE.comparables)}
              onSelectImage={onSelectImage ? handleSelectPlateStub : undefined}
            />
          </div>
        </div>
      </section>
    </div>
  );
}
