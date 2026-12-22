import {
  Bookmark,
  BookOpen,
  Check,
  ChevronDown,
  Clock,
  Columns2,
  Compass,
  Copy,
  ExternalLink,
  Eye,
  Footprints,
  Image as ImageIcon,
  Landmark,
  LinkHorizontal,
  MapPin,
  Navigation,
  Pickaxe,
  Printer,
  RotateCw,
  Stamp,
  TriangleExclamationPoint,
  WifiOff,
} from 'lucide-react';
import {
  type KeyboardEvent,
  memo,
  type RefObject,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  findComparisonIdsForLandmark,
  getComparisonPairLabel,
} from '../../data/comparisonPairsIndex';
import { TIMELINE_EVENTS_BY_LANDMARK_ID } from '../../data/landmarkTimelineIndex';
import {
  ENRICHED_LOCAL_STORIES,
  type EnrichedLocalStory,
  type WalkingAdventure,
} from '../../data/localStories';
import {
  BGS_BOREHOLES,
  type BgsBoreholeRecord,
  buildGeographUrl,
  buildMapillaryUrl,
  buildNlsSideBySideUrl,
  buildPanoramaxUrl,
  GUIDED_TOURS,
  type GuidedTour,
  type GuidedTourStop,
  type MapComparisonLayerId,
  type MapLandmark,
  STATUTORY_HERITAGE_RECORDS,
  type StatutoryHeritageRecord,
} from '../../data/mapData';
import { MAP_PLATE_ITEMS } from '../../data/mapPlatesIndex';
import type { GalleryItem } from '../../data/types';
import { WALKTHROUGH_SUMMARIES, type WalkthroughId } from '../../data/walkthroughsIndex';
import { useCopyFeedback } from '../../hooks/useCopyFeedback';
import {
  CITATION_STYLES,
  formatLandmarkCitation,
  useCitationStyle,
} from '../../utils/citationFormat';
import type { OfflineWalkthroughId } from '../../utils/offlineTrails';
import { DISCLOSURE_REVEAL_CLASS, getRotatingChevronClass } from '../../utils/overlayPrimitives';
import { toggleSavedLandmark, useIsSavedItem } from '../../utils/savedCollection';
import {
  buildGoogleMapsDirectionsUrl,
  buildMultiStopWalkingDirectionsUrl,
  buildWalkingDirectionsUrl,
  formatPlainDistance,
  type GeoPoint,
  type WalkingDistanceInfo,
} from '../../utils/walkingDistance';
import { CitationList } from '../CitationList';
import { PlateTriggerButton } from '../PlateTriggerButton';
import { ResponsivePicture } from '../ResponsivePicture';
import { SearchMatchBanner } from '../SearchMatchBanner';
import { StepperControls } from '../StepperControls';
import { GuidedTourStopAudioButton } from './HistoricMapWidgets';
import { LANDMARK_BY_ID } from './mapLeafletIcons';

type GalleryDataModule = typeof import('../../data/galleryData');
type InspectorTabId = 'overview' | 'plates' | 'sources';

interface HistoricMapRightRailProps {
  inspectorCardRef: RefObject<HTMLElement | null>;
  inspectorHeadingRef: RefObject<HTMLHeadingElement | null>;
  inspectorTabRefs: RefObject<Record<InspectorTabId, HTMLButtonElement | null>>;
  tourActive: boolean;
  railMode: 'tour' | 'landmark';
  setRailMode: (mode: 'tour' | 'landmark') => void;
  activeTour: GuidedTour;
  activeTourStops: readonly GuidedTourStop[];
  activeTourStop: GuidedTourStop;
  tourStepIndex: number;
  applyTourStop: (index: number, tourOverrideId?: string) => void;
  activeTourLandmarkWalk: WalkingDistanceInfo;
  activeTourStopStory: EnrichedLocalStory | undefined;
  activeTourGalleryItems: GalleryItem[];
  isOnline: boolean;
  savingTrailId: OfflineWalkthroughId | null;
  isTrailSaved: (id: OfflineWalkthroughId) => boolean;
  hasTrailUpdate?: (id: OfflineWalkthroughId) => boolean;
  saveTrail: (id: OfflineWalkthroughId) => Promise<unknown>;
  isSpotted: (id: string) => boolean;
  toggleSpotted: (id: string) => void;
  userLocation: GeoPoint | null;
  onSelectImage: (item: GalleryItem, items?: GalleryItem[]) => void;
  onOpenStory?: (story: EnrichedLocalStory, stories: readonly EnrichedLocalStory[]) => void;
  onPrintTrail?: (trailId: WalkthroughId) => void;
  isPreparingPrint?: boolean;
  focusedItemId?: string | null;
  onReturnToSearch?: () => void;
  onClearFocus?: () => void;
  selectedLandmark: MapLandmark;
  selectedLandmarkWalk: WalkingDistanceInfo;
  selectedLandmarkStory: EnrichedLocalStory | undefined;
  selectedGalleryItem: GalleryItem | null;
  activeAdventure: WalkingAdventure | undefined;
  activeTrailStories: readonly EnrichedLocalStory[];
  activeTrailStopIndex: number;
  prevTrailStop: EnrichedLocalStory | null;
  nextTrailStop: EnrichedLocalStory | null;
  handlePreviousTrailStop: () => void;
  handleAdvanceTrailStop: () => void;
  copiedInspectorLink: boolean;
  copyInspectorLinkFailed: boolean;
  handleCopyMapLink: (landmarkId?: string) => Promise<void>;
  inspectorTabs: ReadonlyArray<{ id: InspectorTabId; label: string }>;
  inspectorTab: InspectorTabId;
  setInspectorTab: (tab: InspectorTabId) => void;
  handleInspectorTabKeyDown: (event: KeyboardEvent<HTMLButtonElement>, idx: number) => void;
  onJumpToCompare?: (pairId: string) => void;
  onJumpToGallery?: () => void;
  onJumpToTimelineEvent?: (eventId: string) => void;
  onFocusBorehole: (bh: BgsBoreholeRecord) => void;
  onFocusStatutoryHeritage: (rec: StatutoryHeritageRecord) => void;
  externalLinksOpen: boolean;
  setExternalLinksOpen: (updater: (prev: boolean) => boolean) => void;
  currentZoom: number;
  historicLayerId: MapComparisonLayerId;
  baseLayerId: MapComparisonLayerId;
  secondaryImageFiles: readonly string[];
  secondaryPlatesError: boolean;
  setSecondaryPlatesRetryNonce: (updater: (n: number) => number) => void;
  secondaryPlatesLoading: boolean;
  galleryDataMod: GalleryDataModule | null;
  secondaryGalleryItems: readonly GalleryItem[];
  includePrivate962?: boolean;
}

export const HistoricMapRightRail = memo(function HistoricMapRightRail({
  inspectorCardRef,
  inspectorHeadingRef,
  inspectorTabRefs,
  tourActive,
  railMode,
  setRailMode,
  activeTour,
  activeTourStops,
  activeTourStop,
  tourStepIndex,
  applyTourStop,
  activeTourLandmarkWalk,
  activeTourStopStory,
  activeTourGalleryItems,
  isOnline,
  savingTrailId,
  isTrailSaved,
  hasTrailUpdate,
  saveTrail,
  isSpotted,
  toggleSpotted,
  userLocation,
  onSelectImage,
  onOpenStory,
  onPrintTrail,
  isPreparingPrint = false,
  focusedItemId,
  onReturnToSearch,
  onClearFocus,
  selectedLandmark,
  selectedLandmarkWalk,
  selectedLandmarkStory,
  selectedGalleryItem,
  activeAdventure,
  activeTrailStories,
  activeTrailStopIndex,
  prevTrailStop,
  nextTrailStop,
  handlePreviousTrailStop,
  handleAdvanceTrailStop,
  copiedInspectorLink,
  copyInspectorLinkFailed,
  handleCopyMapLink,
  inspectorTabs,
  inspectorTab,
  setInspectorTab,
  handleInspectorTabKeyDown,
  onJumpToCompare,
  onJumpToGallery,
  onJumpToTimelineEvent,
  onFocusBorehole,
  onFocusStatutoryHeritage,
  externalLinksOpen,
  setExternalLinksOpen,
  currentZoom,
  historicLayerId,
  baseLayerId,
  secondaryImageFiles,
  secondaryPlatesError,
  setSecondaryPlatesRetryNonce,
  secondaryPlatesLoading,
  galleryDataMod,
  secondaryGalleryItems,
  includePrivate962 = false,
}: HistoricMapRightRailProps) {
  const isLandmarkSaved = useIsSavedItem('landmark', selectedLandmark.id);
  const [citeLandmarkOpen, setCiteLandmarkOpen] = useState(false);
  const [citationStyle, setCitationStyle] = useCitationStyle();
  const {
    copied: copiedLandmarkCitation,
    copy: copyLandmarkCitation,
    reset: resetLandmarkCitation,
  } = useCopyFeedback();

  useEffect(() => {
    if (!selectedLandmark.id) return;
    setCiteLandmarkOpen(false);
    resetLandmarkCitation();
  }, [selectedLandmark.id, resetLandmarkCitation]);

  const handleCopyLandmarkCitation = useCallback(async () => {
    const formatted = formatLandmarkCitation(
      {
        id: selectedLandmark.id,
        title: selectedLandmark.title,
        era: selectedLandmark.era,
        gridRef: selectedLandmark.gridRef,
        lat: selectedLandmark.lat,
        lon: selectedLandmark.lon,
        summary: selectedLandmark.summary,
      },
      citationStyle
    );
    await copyLandmarkCitation(formatted);
  }, [
    citationStyle,
    copyLandmarkCitation,
    selectedLandmark.era,
    selectedLandmark.gridRef,
    selectedLandmark.id,
    selectedLandmark.lat,
    selectedLandmark.lon,
    selectedLandmark.summary,
    selectedLandmark.title,
  ]);
  const linkedBoreholes = useMemo(
    () => BGS_BOREHOLES.filter((bh) => bh.landmarkId === selectedLandmark.id),
    [selectedLandmark.id]
  );
  const linkedHeritageRecords = useMemo(
    () => STATUTORY_HERITAGE_RECORDS.filter((rec) => rec.landmarkId === selectedLandmark.id),
    [selectedLandmark.id]
  );
  const linkedTimelineEvents = useMemo(
    () => TIMELINE_EVENTS_BY_LANDMARK_ID[selectedLandmark.id] ?? [],
    [selectedLandmark.id]
  );
  const hasLinkedRecords =
    linkedBoreholes.length > 0 ||
    linkedHeritageRecords.length > 0 ||
    linkedTimelineEvents.length > 0;

  return (
    <aside
      ref={inspectorCardRef}
      tabIndex={-1}
      aria-label={
        tourActive && railMode === 'tour' ? 'Guided Era Tour' : 'Selected map landmark details'
      }
      className="scroll-target-record lg:col-span-4 bg-card-surface rounded-2xl border border-border-hairline overflow-hidden shadow-card flex flex-col lg:h-[clamp(480px,calc(100dvh-18rem),646px)] lg:max-h-[clamp(480px,calc(100dvh-18rem),646px)] print:h-auto print:max-h-none print:overflow-visible focus:outline-hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-brick"
    >
      {/* Consolidated Top Utility Row when Guided Era Tour is Active */}
      {tourActive && (
        <div className="shrink-0 px-3 py-2 bg-paper-bg border-b border-border-hairline flex flex-wrap items-center justify-between gap-2">
          {/* biome-ignore lint/a11y/useSemanticElements: compact rail mode toggle group uses ARIA group instead of fieldset */}
          <div
            role="group"
            aria-label="Side rail mode"
            className="inline-flex items-center gap-0.5 p-0.5 bg-surface-muted rounded-lg border border-border-hairline shrink-0"
          >
            <button
              type="button"
              aria-pressed={railMode === 'tour'}
              onClick={() => setRailMode('tour')}
              className={`px-2.5 py-1.5 min-h-[36px] text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                railMode === 'tour'
                  ? 'bg-potteries-brick text-scrim-espresso shadow-card'
                  : 'text-ink-primary hover:bg-card-surface/70'
              }`}
            >
              Era Tour
            </button>
            <button
              type="button"
              aria-pressed={railMode === 'landmark'}
              onClick={() => setRailMode('landmark')}
              className={`px-2.5 py-1.5 min-h-[36px] text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                railMode === 'landmark'
                  ? 'bg-blue-brick text-scrim-espresso shadow-card'
                  : 'text-ink-primary hover:bg-card-surface/70'
              }`}
            >
              Landmark Details
            </button>
          </div>

          {railMode === 'tour' && (
            <select
              aria-label="Select guided tour"
              value={activeTour.id}
              onChange={(event) => applyTourStop(0, event.target.value as typeof activeTour.id)}
              className="w-full min-w-[200px] flex-1 pl-2.5 pr-8 py-1.5 min-h-[36px] rounded-lg bg-card-surface text-ink-primary border border-control-border text-xs font-semibold cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-brick"
            >
              {GUIDED_TOURS.map((tour) => (
                <option key={tour.id} value={tour.id}>
                  {tour.shortTitle}
                </option>
              ))}
            </select>
          )}
        </div>
      )}

      {tourActive && railMode === 'tour' ? (
        /* Docked Guided Era Tour Panel */
        <div className="view-reveal flex-1 min-h-0 flex flex-col overflow-hidden">
          <div className="sr-only" role="status" aria-live="polite">
            {activeTour.title} — Stop {activeTourStop.stepNumber} of {activeTourStops.length}:{' '}
            {activeTourStop.era} {activeTourStop.title}. {activeTourStop.layerNote}.
          </div>

          {/* Compact Pinned Stop Context Header */}
          <div
            data-testid="guided-tour-header"
            className="shrink-0 px-4 py-3 border-b border-border-hairline space-y-1.5 bg-card-surface"
          >
            <div className="flex flex-wrap items-center gap-1.5 text-xs font-mono-ref">
              <span className="px-2 py-0.5 rounded-md bg-potteries-brick text-scrim-espresso font-semibold whitespace-nowrap">
                Stop {activeTourStop.stepNumber} of {activeTourStops.length}
              </span>
              <span className="px-2 py-0.5 rounded-md bg-surface-muted text-blue-brick font-semibold">
                {activeTourStop.era}
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-paper-bg border border-border-hairline text-blue-brick">
                <Footprints className="w-3 h-3 text-potteries-brick shrink-0" aria-hidden="true" />
                <span>
                  {activeTourLandmarkWalk.label}{' '}
                  {userLocation
                    ? 'from you'
                    : includePrivate962
                      ? 'from 962'
                      : 'from Leek Rd corridor'}
                </span>
              </span>
            </div>

            <div className="flex items-start justify-between gap-2">
              <h3 className="text-base font-medium text-ink-primary leading-snug">
                {activeTourStop.title}
              </h3>
              <div className="flex items-center gap-1.5 shrink-0">
                {onPrintTrail && (
                  <button
                    type="button"
                    data-testid="guided-tour-print-btn"
                    disabled={isPreparingPrint}
                    onClick={() => onPrintTrail(activeTour.id as WalkthroughId)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold border border-control-border bg-paper-bg text-ink-primary hover:bg-surface-muted transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    <Printer className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Print Tour</span>
                    <span className="sr-only">— {activeTour.title}</span>
                  </button>
                )}
                {(() => {
                  const tourOfflineId = activeTour.id as OfflineWalkthroughId;
                  const saved = isTrailSaved(tourOfflineId);
                  const needsUpdate = saved && Boolean(hasTrailUpdate?.(tourOfflineId));
                  const isSaving = savingTrailId === tourOfflineId;
                  return (
                    <button
                      type="button"
                      data-testid="guided-tour-offline-save"
                      disabled={isSaving || !isOnline}
                      aria-busy={isSaving || undefined}
                      onClick={() => void saveTrail(tourOfflineId)}
                      className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold border transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${
                        needsUpdate
                          ? 'bg-potteries-brick/15 text-potteries-brick border-potteries-brick/45 hover:bg-surface-muted'
                          : saved
                            ? 'bg-[#2B593F]/20 text-ink-primary border-[#3E5C45]/50 hover:bg-surface-muted'
                            : 'bg-paper-bg text-ink-primary border-control-border hover:bg-surface-muted'
                      }`}
                    >
                      {needsUpdate ? (
                        <RotateCw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      ) : saved ? (
                        <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      ) : (
                        <WifiOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      )}
                      <span>
                        {isSaving
                          ? needsUpdate
                            ? 'Updating…'
                            : 'Saving…'
                          : needsUpdate
                            ? 'Update offline'
                            : saved
                              ? 'Saved offline'
                              : 'Save for offline'}
                      </span>
                      <span className="sr-only">— {activeTour.title}</span>
                    </button>
                  );
                })()}
              </div>
            </div>
          </div>

          {/* Internally Scrollable Tour Narrative, Actions, Plates & Citations */}
          <div className="flex-1 min-h-0 overflow-y-auto spatial-scroll p-4">
            <div key={`${activeTour.id}-${activeTourStop.id}`} className="view-reveal space-y-3.5">
              <p className="text-xs font-mono-ref text-ink-secondary bg-paper-bg px-2.5 py-1.5 rounded-md border border-border-hairline">
                {activeTourStop.layerNote}
              </p>

              <p className="text-copy-secondary text-ink-primary">{activeTourStop.narrative}</p>

              {/* Inline Secondary Actions inside Scrollable Narrative Body */}
              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                <GuidedTourStopAudioButton
                  activeTourId={activeTour.id}
                  activeTourStopId={activeTourStop.id}
                />
                {activeTourStopStory && onOpenStory && (
                  <button
                    type="button"
                    onClick={() => onOpenStory(activeTourStopStory, ENRICHED_LOCAL_STORIES)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg bg-paper-bg text-potteries-brick border border-potteries-brick/45 hover:bg-surface-muted text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Read Story</span>
                  </button>
                )}
                <button
                  type="button"
                  aria-pressed={isSpotted(activeTourStop.id)}
                  onClick={() => toggleSpotted(activeTourStop.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                    isSpotted(activeTourStop.id)
                      ? 'bg-[#3E5C45] text-white border-[#3E5C45]'
                      : 'bg-paper-bg text-ink-primary border-[#3E5C45] hover:bg-surface-muted'
                  }`}
                >
                  {isSpotted(activeTourStop.id) ? (
                    <span>Spotted ✓</span>
                  ) : (
                    <>
                      <Stamp className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Mark Spotted</span>
                    </>
                  )}
                </button>
                {(() => {
                  const stopLm = LANDMARK_BY_ID.get(activeTourStop.landmarkId);
                  const tourSummary = WALKTHROUGH_SUMMARIES.find(
                    (wt) => wt.guidedTourId === activeTour.id
                  );
                  const coreRouteStops = tourSummary
                    ? tourSummary.stops.filter((stop) => stop.routeTier !== 'extension')
                    : [];
                  const fullRouteUrl =
                    coreRouteStops.length > 0
                      ? buildMultiStopWalkingDirectionsUrl(coreRouteStops, userLocation)
                      : null;
                  return (
                    <>
                      {stopLm && (
                        <a
                          href={buildWalkingDirectionsUrl(stopLm.lat, stopLm.lon, userLocation)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg bg-paper-bg text-blue-brick border border-control-border hover:bg-surface-muted text-xs font-semibold"
                        >
                          <span>Directions</span>
                          <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span className="sr-only"> (opens walking directions in new tab)</span>
                        </a>
                      )}
                      {fullRouteUrl && (
                        <a
                          href={fullRouteUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg bg-paper-bg text-blue-brick border border-control-border hover:bg-surface-muted text-xs font-semibold"
                        >
                          <span>Full Route</span>
                          <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span className="sr-only">
                            {' '}
                            (opens multi-stop tour walking route in new tab)
                          </span>
                        </a>
                      )}
                    </>
                  );
                })()}
              </div>

              {/* Linked Archival Photo Thumbnails (Uncropped object-contain) */}
              {activeTourGalleryItems.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-border-hairline">
                  <span className="block text-xs font-mono-ref uppercase tracking-wider text-ink-secondary">
                    Era Evidence Photos ({activeTourGalleryItems.length})
                  </span>
                  <div className="grid grid-cols-2 gap-2.5">
                    {activeTourGalleryItems.map((item) => (
                      <PlateTriggerButton
                        key={item.file}
                        onClick={() => onSelectImage(item, activeTourGalleryItems)}
                        srOnlyText={`, ${item.caption}`}
                        className="group text-left bg-card-surface rounded-lg border border-control-border overflow-hidden hover:border-potteries-brick transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-brick"
                      >
                        <span className="h-36 bg-surface-muted p-1.5 flex items-center justify-center overflow-hidden">
                          <ResponsivePicture
                            file={item.file}
                            alt=""
                            variant={item.variant}
                            mode="thumbnail"
                            sizes="(min-width: 1024px) 180px, 45vw"
                            loading="lazy"
                            pictureClassName="flex items-center justify-center w-full h-full"
                            className="max-w-full max-h-full w-auto h-auto object-contain group-hover:scale-[1.02] transition-transform motion-reduce:transform-none motion-reduce:transition-none"
                          />
                        </span>
                        <span className="block p-2 text-xs font-medium text-ink-primary leading-snug">
                          {item.archiveRef || item.date}
                        </span>
                      </PlateTriggerButton>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-2 border-t border-border-hairline">
                <CitationList sourceIds={activeTourStop.sourceIds} compact />
              </div>
            </div>
          </div>

          {/* Anchored Single-Row Bottom Tour Stepper Footer */}
          <div
            data-testid="guided-tour-footer"
            className="shrink-0 px-3 py-2 bg-paper-bg border-t border-border-hairline"
          >
            <StepperControls
              onPrev={() => applyTourStop(tourStepIndex - 1)}
              onNext={() => applyTourStop(tourStepIndex + 1)}
              canPrev={tourStepIndex > 0}
              canNext={tourStepIndex < activeTourStops.length - 1}
              prevLabel="Previous"
              nextLabel="Next"
              size="md"
              className="flex items-center justify-between gap-1.5"
              centerContent={
                <nav
                  aria-label="Guided Era Tour stops"
                  className="flex items-center justify-center gap-1 min-w-0"
                >
                  {activeTourStops.map((stop, idx) => {
                    const isCurrent = idx === tourStepIndex;
                    return (
                      <button
                        key={stop.id}
                        type="button"
                        aria-current={isCurrent ? 'step' : undefined}
                        onClick={() => applyTourStop(idx)}
                        title={`${stop.stepNumber}. ${stop.era} · ${stop.shortTitle}`}
                        className={`w-7 h-7 min-h-[36px] rounded-md text-xs font-semibold font-mono-ref border transition-colors cursor-pointer flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-brick ${
                          isCurrent
                            ? 'bg-potteries-brick text-scrim-espresso border-potteries-brick'
                            : 'bg-card-surface text-ink-primary border-control-border hover:bg-surface-muted'
                        }`}
                      >
                        <span aria-hidden="true">{stop.stepNumber}</span>
                        <span className="sr-only">
                          {stop.stepNumber}. {stop.era} · {stop.shortTitle}
                        </span>
                      </button>
                    );
                  })}
                </nav>
              }
            />
          </div>
        </div>
      ) : (
        /* Selected-Landmark Warm Parchment Stop Card with Fixed Header, 3-Tab Switcher & Scrollable Body */
        <div className="flex-1 min-h-0 flex flex-col overflow-hidden bg-surface-muted">
          {/* Fixed Landmark Header & Tablist */}
          <div className="shrink-0 px-4 pt-3.5 pb-2.5 border-b border-border-hairline space-y-2.5 bg-surface-muted">
            {focusedItemId && focusedItemId === selectedLandmark.id && (
              <SearchMatchBanner
                variant="compact"
                dismissLabel="Dismiss"
                onReturnToSearch={onReturnToSearch}
                onClearFocus={onClearFocus}
              >
                Focused landmark: <strong>{selectedLandmark.shortTitle}</strong>
              </SearchMatchBanner>
            )}
            <div className="space-y-1.5">
              {activeTrailStopIndex >= 0 && activeAdventure && (
                <p
                  className="text-xs font-semibold uppercase tracking-wider font-mono-ref"
                  style={{ color: activeAdventure.accentColor }}
                >
                  STOP {activeTrailStopIndex + 1} OF {activeTrailStories.length} ·{' '}
                  {activeAdventure.title}
                </p>
              )}
              <div className="flex flex-wrap items-center justify-between gap-1.5 text-xs">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#1F5E5B] text-white font-semibold tabular-nums">
                    <MapPin className="w-3 h-3 shrink-0" aria-hidden="true" />
                    <span>
                      {userLocation
                        ? `${formatPlainDistance(selectedLandmarkWalk.meters)} from you`
                        : formatPlainDistance(selectedLandmarkWalk.meters)}
                    </span>
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-potteries-brick/12 text-potteries-brick font-semibold">
                    {selectedLandmark.era}
                  </span>
                </div>

                {selectedLandmarkStory && (
                  <button
                    type="button"
                    aria-pressed={isSpotted(selectedLandmarkStory.id)}
                    onClick={() => toggleSpotted(selectedLandmarkStory.id)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 min-h-[32px] rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                      isSpotted(selectedLandmarkStory.id)
                        ? 'bg-[#3E5C45] text-white border-[#3E5C45]'
                        : 'bg-paper-bg text-ink-primary border-[#3E5C45] hover:bg-surface-muted'
                    }`}
                  >
                    {isSpotted(selectedLandmarkStory.id) ? (
                      <span>Spotted ✓</span>
                    ) : (
                      <>
                        <Stamp className="w-3 h-3" aria-hidden="true" />
                        <span>Mark Spotted</span>
                      </>
                    )}
                  </button>
                )}
              </div>
              <div className="flex items-start justify-between gap-2">
                <h3
                  ref={inspectorHeadingRef}
                  tabIndex={-1}
                  className="font-serif text-lg font-bold text-ink-primary leading-snug rounded focus:outline-hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-brick"
                >
                  {selectedLandmark.title}
                </h3>
                <div className="shrink-0 flex items-center gap-1">
                  <button
                    type="button"
                    data-testid="landmark-save-toggle"
                    aria-pressed={isLandmarkSaved}
                    onClick={() => toggleSavedLandmark(selectedLandmark.id)}
                    title={
                      isLandmarkSaved
                        ? `Remove ${selectedLandmark.title} from saved collection`
                        : `Save ${selectedLandmark.title} to research pack`
                    }
                    className={`inline-flex items-center gap-1 px-2.5 py-1 min-h-[36px] sm:min-h-[32px] rounded-md border text-xs font-semibold cursor-pointer transition-colors ${
                      isLandmarkSaved
                        ? 'bg-potteries-brick text-scrim-espresso border-potteries-brick'
                        : 'bg-paper-bg text-ink-primary border-control-border hover:bg-surface-muted'
                    }`}
                  >
                    <Bookmark
                      className={`w-3 h-3 ${isLandmarkSaved ? 'fill-current' : ''}`}
                      aria-hidden="true"
                    />
                    <span>{isLandmarkSaved ? 'Saved' : 'Save'}</span>
                    <span className="sr-only"> {selectedLandmark.title}</span>
                  </button>
                  <button
                    type="button"
                    data-testid="landmark-cite-toggle"
                    aria-expanded={citeLandmarkOpen}
                    aria-controls="landmark-citation-panel"
                    onClick={() => setCiteLandmarkOpen((prev) => !prev)}
                    title={`Cite ${selectedLandmark.title}`}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 min-h-[36px] sm:min-h-[32px] rounded-md border text-xs font-semibold cursor-pointer transition-colors ${
                      citeLandmarkOpen
                        ? 'bg-potteries-brick text-scrim-espresso border-potteries-brick'
                        : 'bg-paper-bg text-ink-primary border-control-border hover:bg-surface-muted'
                    }`}
                  >
                    <Copy className="w-3 h-3" aria-hidden="true" />
                    <span>Cite</span>
                    <span className="sr-only"> {selectedLandmark.title}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleCopyMapLink(selectedLandmark.id)}
                    title="Copy link to landmark"
                    className={`inline-flex items-center gap-1 px-2.5 py-1 min-h-[36px] sm:min-h-[32px] rounded-md border text-xs font-mono-ref cursor-pointer transition-colors ${
                      copiedInspectorLink
                        ? 'bg-[#2B593F] text-white border-[#2B593F]'
                        : copyInspectorLinkFailed
                          ? 'bg-potteries-brick text-scrim-espresso border-potteries-brick'
                          : 'bg-paper-bg text-blue-brick border-control-border hover:bg-surface-muted'
                    }`}
                  >
                    {copiedInspectorLink ? (
                      <>
                        <Check className="w-3 h-3" aria-hidden="true" />
                        <span>Copied</span>
                        <span className="sr-only"> link to {selectedLandmark.title}</span>
                      </>
                    ) : copyInspectorLinkFailed ? (
                      <>
                        <TriangleExclamationPoint className="w-3 h-3" aria-hidden="true" />
                        <span>Copy failed</span>
                        <span className="sr-only"> for {selectedLandmark.title} link</span>
                      </>
                    ) : (
                      <>
                        <LinkHorizontal className="w-3 h-3" aria-hidden="true" />
                        <span className="sr-only">Copy shareable </span>
                        <span>Link</span>
                        <span className="sr-only"> to {selectedLandmark.title}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
              {citeLandmarkOpen && (
                <div
                  id="landmark-citation-panel"
                  data-testid="landmark-citation-panel"
                  className="mt-2 rounded-lg bg-surface-muted border border-border-hairline p-2 space-y-2"
                >
                  {/* biome-ignore lint/a11y/useSemanticElements: compact segmented citation format control uses ARIA group */}
                  <div
                    role="group"
                    aria-label="Landmark citation format"
                    className="flex flex-wrap items-center gap-1"
                  >
                    {CITATION_STYLES.map((style) => (
                      <button
                        key={style.id}
                        type="button"
                        aria-pressed={citationStyle === style.id}
                        onClick={() => setCitationStyle(style.id)}
                        className={`px-2 py-0.5 min-h-[28px] rounded text-xs font-mono-ref font-semibold cursor-pointer transition-colors ${
                          citationStyle === style.id
                            ? 'bg-potteries-brick text-scrim-espresso'
                            : 'bg-card-surface text-ink-secondary border border-control-border hover:text-ink-primary'
                        }`}
                      >
                        {style.label}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    data-testid="landmark-copy-citation-btn"
                    onClick={() => void handleCopyLandmarkCitation()}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 min-h-[32px] rounded-md text-xs font-semibold cursor-pointer transition-colors ${
                      copiedLandmarkCitation
                        ? 'bg-[#2B593F] text-white'
                        : 'bg-ink-primary text-scrim-espresso hover:bg-potteries-brick'
                    }`}
                  >
                    {copiedLandmarkCitation ? (
                      <>
                        <Check className="w-3 h-3" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" aria-hidden="true" />
                        <span>Copy citation</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>

            {/* WAI-ARIA 3-Tab Switcher: Overview / Plates (N) / Sources (N) */}
            <div
              role="tablist"
              aria-label="Landmark inspector sections"
              className="flex items-center gap-1 p-1 bg-border-hairline rounded-lg border border-border-hairline"
            >
              {inspectorTabs.map((tab, idx) => {
                const active = inspectorTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    ref={(el) => {
                      inspectorTabRefs.current[tab.id] = el;
                    }}
                    type="button"
                    role="tab"
                    id={`inspector-tab-${tab.id}`}
                    aria-selected={active}
                    aria-controls={`inspector-panel-${tab.id}`}
                    tabIndex={active ? 0 : -1}
                    onClick={() => setInspectorTab(tab.id)}
                    onKeyDown={(e) => handleInspectorTabKeyDown(e, idx)}
                    className={`flex-1 py-1.5 px-2 rounded-md text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-brick ${
                      active
                        ? 'bg-potteries-brick text-scrim-espresso shadow-card'
                        : 'text-ink-secondary hover:text-ink-primary hover:bg-card-surface/70'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Internally Scrollable Tab Panel Content */}
          <div className="flex-1 min-h-0 overflow-y-auto print:overflow-visible bg-paper-bg">
            {inspectorTab === 'overview' && (
              <div
                role="tabpanel"
                id="inspector-panel-overview"
                aria-labelledby="inspector-tab-overview"
              >
                {selectedGalleryItem && (
                  <PlateTriggerButton
                    onClick={() => onSelectImage(selectedGalleryItem, MAP_PLATE_ITEMS)}
                    srOnlyText={`: ${selectedGalleryItem.caption}`}
                    className="flex items-center justify-center w-full bg-surface-muted p-2 border-b border-control-border relative group cursor-pointer focus-visible:outline-blue-brick focus-visible:outline-offset-[-3px]"
                  >
                    <ResponsivePicture
                      file={selectedGalleryItem.file}
                      alt=""
                      variant={selectedGalleryItem.variant}
                      mode="thumbnail"
                      sizes="(min-width: 1024px) 380px, 100vw"
                      loading="eager"
                      pictureClassName="flex items-center justify-center w-full"
                      className="max-w-full max-h-72 w-auto h-auto object-contain group-hover:opacity-95 transition-opacity"
                    />
                    <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-scrim-espresso/90 text-ink-primary border border-border-hairline text-xs font-medium">
                      <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Inspect Photo</span>
                    </span>
                  </PlateTriggerButton>
                )}

                <div className="p-4 space-y-3.5 bg-surface-muted/55">
                  <p className="text-copy-secondary text-ink-secondary">
                    {selectedLandmarkStory ? selectedLandmarkStory.hook : selectedLandmark.summary}
                  </p>

                  {/* Primary Story, Next Trail Stop, Lightbox & Gallery Buttons */}
                  <div className="flex flex-wrap gap-2">
                    {selectedLandmarkStory && onOpenStory && (
                      <button
                        type="button"
                        onClick={() =>
                          onOpenStory(
                            selectedLandmarkStory,
                            activeTrailStories.length > 0
                              ? activeTrailStories
                              : ENRICHED_LOCAL_STORIES
                          )
                        }
                        className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[48px] rounded-xl bg-potteries-brick text-scrim-espresso hover:bg-potteries-brick-hover text-xs font-semibold cursor-pointer shadow-card"
                      >
                        <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>Read the story</span>
                      </button>
                    )}
                    {activeTrailStopIndex >= 0 && activeTrailStories.length > 1 && (
                      <StepperControls
                        onPrev={handlePreviousTrailStop}
                        onNext={handleAdvanceTrailStop}
                        canPrev={Boolean(prevTrailStop)}
                        canNext={Boolean(nextTrailStop)}
                        prevLabel="Prev Stop"
                        nextLabel="Next Stop"
                        size="md"
                        nextAccentClassName="bg-[#1F5E5B] text-white hover:bg-[#174846] shadow-card"
                        className="inline-flex items-center gap-1.5"
                      />
                    )}
                    {selectedGalleryItem && (
                      <button
                        type="button"
                        onClick={() => onSelectImage(selectedGalleryItem, MAP_PLATE_ITEMS)}
                        className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl text-xs font-semibold cursor-pointer ${
                          selectedLandmarkStory && onOpenStory
                            ? 'bg-paper-bg text-ink-primary border border-control-border hover:bg-surface-muted'
                            : 'bg-potteries-brick text-scrim-espresso hover:bg-potteries-brick-hover'
                        }`}
                      >
                        <ImageIcon className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>View Larger Photo</span>
                      </button>
                    )}
                    {(() => {
                      const comparisonPairIds = findComparisonIdsForLandmark(selectedLandmark.id);
                      if (comparisonPairIds.length === 0 || !onJumpToCompare) return null;
                      const hasMultiplePairs = comparisonPairIds.length > 1;
                      return comparisonPairIds.map((pairId) => (
                        <button
                          key={pairId}
                          type="button"
                          onClick={() => onJumpToCompare(pairId)}
                          className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl bg-[#1F4E5F] text-white hover:bg-[#163B49] text-xs font-semibold cursor-pointer shadow-card"
                        >
                          <Columns2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>
                            {hasMultiplePairs
                              ? `Compare: ${getComparisonPairLabel(pairId)}`
                              : 'Compare Then & Now'}
                          </span>
                        </button>
                      ));
                    })()}
                    {onJumpToGallery && (
                      <button
                        type="button"
                        onClick={onJumpToGallery}
                        className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl bg-paper-bg text-blue-brick border border-control-border hover:bg-surface-muted text-xs font-semibold cursor-pointer"
                      >
                        <span>Browse All Pictures</span>
                      </button>
                    )}
                    <a
                      href={buildGoogleMapsDirectionsUrl(
                        selectedLandmark.lat,
                        selectedLandmark.lon,
                        userLocation
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl bg-paper-bg text-blue-brick border border-control-border hover:bg-surface-muted text-xs font-semibold"
                    >
                      <Navigation className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Get directions</span>
                      <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                      <span className="sr-only"> (opens in new tab)</span>
                    </a>
                  </div>

                  {/* Linked Boreholes, Statutory Heritage & Timeline Crosslinks */}
                  {hasLinkedRecords && (
                    <div
                      data-testid="inspector-linked-records"
                      className="pt-3 border-t border-border-hairline space-y-2.5"
                    >
                      <p className="text-copy-meta font-mono-ref font-semibold uppercase tracking-wider text-ink-secondary">
                        Linked Corridor Records
                      </p>

                      {linkedHeritageRecords.length > 0 && (
                        <div className="space-y-1">
                          <span className="text-xs font-semibold text-blue-brick">
                            Statutory Heritage ({linkedHeritageRecords.length})
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {linkedHeritageRecords.map((rec) => (
                              <button
                                key={rec.id}
                                type="button"
                                onClick={() => onFocusStatutoryHeritage(rec)}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[36px] rounded-lg bg-paper-bg border border-control-border hover:border-blue-brick hover:bg-surface-muted text-xs font-medium text-ink-primary cursor-pointer transition-colors"
                              >
                                <Landmark
                                  className="w-3.5 h-3.5 shrink-0 text-potteries-brick"
                                  aria-hidden="true"
                                />
                                <span>
                                  {rec.designation}: {rec.name}
                                </span>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {linkedBoreholes.length > 0 && (
                        <div className="space-y-1">
                          <span className="text-xs font-semibold text-blue-brick">
                            Ground Boreholes (BGS, {linkedBoreholes.length})
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {linkedBoreholes.slice(0, 6).map((bh) => (
                              <button
                                key={bh.id}
                                type="button"
                                onClick={() => onFocusBorehole(bh)}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[36px] rounded-lg bg-paper-bg border border-control-border hover:border-[#2B593F] hover:bg-surface-muted text-xs font-mono-ref font-medium text-ink-primary cursor-pointer transition-colors"
                              >
                                <Pickaxe
                                  className="w-3.5 h-3.5 shrink-0 text-[#2B593F]"
                                  aria-hidden="true"
                                />
                                <span>
                                  {bh.id} ({bh.year})
                                </span>
                              </button>
                            ))}
                            {linkedBoreholes.length > 6 && (
                              <span className="inline-flex items-center px-2 py-1 text-xs font-mono-ref text-ink-secondary">
                                +{linkedBoreholes.length - 6} more in Borehole Directory
                              </span>
                            )}
                          </div>
                        </div>
                      )}

                      {linkedTimelineEvents.length > 0 && (
                        <div className="space-y-1">
                          <span className="text-xs font-semibold text-blue-brick">
                            Timeline Milestones ({linkedTimelineEvents.length})
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {linkedTimelineEvents.slice(0, 5).map((ev) =>
                              onJumpToTimelineEvent ? (
                                <button
                                  key={ev.id}
                                  type="button"
                                  onClick={() => onJumpToTimelineEvent(ev.id)}
                                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[36px] rounded-lg bg-paper-bg border border-control-border hover:border-potteries-brick hover:bg-surface-muted text-xs font-medium text-ink-primary cursor-pointer transition-colors text-left"
                                >
                                  <Clock
                                    className="w-3.5 h-3.5 shrink-0 text-potteries-brick"
                                    aria-hidden="true"
                                  />
                                  <span>
                                    {ev.year}: {ev.title}
                                  </span>
                                </button>
                              ) : (
                                <span
                                  key={ev.id}
                                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-paper-bg border border-border-hairline text-xs text-ink-secondary"
                                >
                                  <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                  <span>
                                    {ev.year}: {ev.title}
                                  </span>
                                </span>
                              )
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Collapsed External Street & Map Links */}
                  <div className="pt-3 border-t border-border-hairline">
                    <button
                      type="button"
                      aria-expanded={externalLinksOpen}
                      aria-controls="inspector-external-links"
                      onClick={() => setExternalLinksOpen((prev) => !prev)}
                      className="w-full flex items-center justify-between gap-2 px-2.5 py-2 min-h-[36px] rounded-lg bg-paper-bg hover:bg-surface-muted border border-control-border text-xs font-semibold text-blue-brick cursor-pointer transition-colors"
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <Compass className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>External Street &amp; Map Links</span>
                      </span>
                      <ChevronDown
                        className={getRotatingChevronClass(externalLinksOpen)}
                        aria-hidden="true"
                      />
                    </button>
                    {externalLinksOpen && (
                      <div
                        id="inspector-external-links"
                        className={`${DISCLOSURE_REVEAL_CLASS} mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs`}
                      >
                        <a
                          href={buildPanoramaxUrl(selectedLandmark.lat, selectedLandmark.lon)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="relative flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg bg-paper-bg border border-control-border text-blue-brick hover:border-blue-brick"
                        >
                          <span className="min-w-0">
                            <span className="block font-semibold">Panoramax</span>
                            <span className="block text-xs text-ink-secondary">
                              Open street-level photos
                            </span>
                          </span>
                          <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                          <span className="sr-only"> (opens in new tab)</span>
                        </a>
                        <a
                          href={buildMapillaryUrl(selectedLandmark.lat, selectedLandmark.lon)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="relative flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg bg-paper-bg border border-control-border text-blue-brick hover:border-blue-brick"
                        >
                          <span className="min-w-0">
                            <span className="block font-semibold">Mapillary</span>
                            <span className="block text-xs text-ink-secondary">
                              Crowd-sourced street views
                            </span>
                          </span>
                          <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                          <span className="sr-only"> (opens in new tab)</span>
                        </a>
                        <a
                          href={buildGeographUrl(selectedLandmark.gridSquare)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="relative flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg bg-paper-bg border border-control-border text-blue-brick hover:border-blue-brick"
                        >
                          <span className="min-w-0">
                            <span className="block font-semibold">
                              Geograph {selectedLandmark.gridSquare}
                            </span>
                            <span className="block text-xs text-ink-secondary">
                              Local OS grid square photos
                            </span>
                          </span>
                          <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                          <span className="sr-only"> (opens in new tab)</span>
                        </a>
                        <a
                          href={buildNlsSideBySideUrl(selectedLandmark.lat, selectedLandmark.lon, {
                            zoom: currentZoom,
                            leftLayerId: historicLayerId,
                            rightLayerId: baseLayerId,
                          })}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="relative flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg bg-paper-bg border border-control-border text-blue-brick hover:border-blue-brick"
                        >
                          <span className="min-w-0">
                            <span className="block font-semibold">Historic Maps Side-by-Side</span>
                            <span className="block text-xs text-ink-secondary">
                              NLS split-screen map viewer
                            </span>
                          </span>
                          <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                          <span className="sr-only"> (opens in new tab)</span>
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {inspectorTab === 'plates' && secondaryImageFiles.length > 0 && (
              <div
                role="tabpanel"
                id="inspector-panel-plates"
                aria-labelledby="inspector-tab-plates"
                className="p-4 space-y-2.5"
              >
                <p className="text-micro-label font-mono-ref text-ink-secondary">
                  Linked Archival Photos ({secondaryImageFiles.length})
                </p>
                {secondaryPlatesError ? (
                  <div
                    role="alert"
                    className="rounded-lg border border-control-border bg-paper-bg p-3 text-xs text-ink-secondary space-y-2"
                  >
                    <p>Could not load linked archival plates right now.</p>
                    <button
                      type="button"
                      onClick={() => setSecondaryPlatesRetryNonce((n) => n + 1)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-potteries-brick text-scrim-espresso text-xs font-semibold hover:bg-potteries-brick-hover transition-colors cursor-pointer"
                    >
                      Retry
                    </button>
                  </div>
                ) : secondaryPlatesLoading || !galleryDataMod ? (
                  <p className="text-xs text-ink-secondary py-2" aria-live="polite">
                    Loading linked archival plates…
                  </p>
                ) : (
                  <div className="space-y-3">
                    {secondaryGalleryItems.map((item) => (
                      <button
                        key={item.file}
                        type="button"
                        onClick={() => onSelectImage(item, galleryDataMod.GALLERY_ITEMS)}
                        className="w-full text-left flex flex-col gap-2.5 p-2.5 rounded-lg bg-paper-bg border border-control-border hover:border-potteries-brick hover:bg-surface-muted/70 transition-colors cursor-pointer group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-brick"
                      >
                        <span className="w-full min-h-[112px] max-h-44 rounded-md bg-surface-muted p-1.5 flex items-center justify-center overflow-hidden border border-border-hairline">
                          <ResponsivePicture
                            file={item.file}
                            alt=""
                            variant={item.variant}
                            mode="thumbnail"
                            sizes="(min-width: 1024px) 340px, 90vw"
                            loading="lazy"
                            pictureClassName="flex items-center justify-center w-full h-full"
                            className="max-w-full max-h-40 w-auto h-auto object-contain"
                          />
                        </span>
                        <span className="min-w-0 w-full space-y-1">
                          <span className="block text-xs font-semibold text-ink-primary group-hover:text-potteries-brick wrap-break-word leading-snug">
                            {item.archiveRef || item.date}
                          </span>
                          <span className="block text-xs text-ink-secondary line-clamp-2 leading-snug">
                            {item.caption}
                          </span>
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {inspectorTab === 'sources' && (
              <div
                role="tabpanel"
                id="inspector-panel-sources"
                aria-labelledby="inspector-tab-sources"
                className="p-4 space-y-3"
              >
                <p className="text-xs font-mono-ref text-ink-secondary">
                  OS Grid Ref:{' '}
                  <strong className="text-ink-primary">{selectedLandmark.gridRef}</strong> ·{' '}
                  {selectedLandmark.lat.toFixed(5)}°N, {Math.abs(selectedLandmark.lon).toFixed(5)}°W
                </p>
                <CitationList sourceIds={selectedLandmark.sourceIds} compact />
              </div>
            )}
          </div>
        </div>
      )}
    </aside>
  );
});
