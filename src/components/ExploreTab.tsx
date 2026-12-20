import {
  Award,
  BookOpen,
  Check,
  Compass,
  Footprints,
  Map as MapIcon,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { Suspense, useEffect, useRef, useState } from 'react';
import { PRIMARY_NAV_LABELS } from '../constants/navigationLabels';
import landingHeroMediaJson from '../data/landingHeroMedia.json';
import { LOCAL_STORY_SUMMARIES, type WalkingAdventureId } from '../data/localStoriesIndex';
import type { ExploreMediaEntry } from '../utils/exploreMedia';
import type { HashWalkProximity, TabId } from '../utils/hashState';
import { prefersReducedMotion } from '../utils/motion';
import { type OfflineTrailStatus, useOfflineTrailStatus } from '../utils/offlineTrailStatus';
import { useOnlineStatus } from '../utils/onlineStatus';
import { createRetryableLazy } from '../utils/retryableLazy';
import type { WalkingProximityBand } from '../utils/walkingDistance';
import { useWalkPassport } from '../utils/walkPassport';
import { ResponsivePicture } from './ResponsivePicture';
import { TabErrorBoundary } from './TabErrorBoundary';

const exploreBelowFoldLazy = createRetryableLazy(() => import('./ExploreBelowFold'));
const lookAroundYouLazy = createRetryableLazy(() => import('./LookAroundYouPanel'));

type ProximityFilter = 'all' | WalkingProximityBand;

interface ExploreTabProps {
  onSelectTab: (tab: TabId) => void;
  onStartGuidedWalk: (tourId?: string) => void;
  onJumpToMapLandmark: (landmarkId: string) => void;
  onJumpToCompare?: (pairId: string) => void;
  onJumpToGalleryQuery?: (query: string) => void;
  onWalkTrailOnMap?: (trailId: WalkingAdventureId) => void;
  onPrintTrail?: (adventureId: WalkingAdventureId) => void;
  isPreparingPrint?: boolean;
  onOpenStory: (storyId: string, storyIds: readonly string[]) => void;
  initialQuery?: string | null;
  onQueryChange?: (query: string) => void;
  focusedItemId?: string | null;
  focusRequestNonce?: number;
  initialAdventureId?: WalkingAdventureId | null;
  selectedAdventureId?: WalkingAdventureId | null;
  onSelectAdventure?: (adventureId: WalkingAdventureId | null) => void;
  proximityFilter?: HashWalkProximity;
  onProximityFilterChange?: (band: HashWalkProximity) => void;
  offlineTrailStatus?: OfflineTrailStatus;
}

const RING_RADIUS = 30;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

const ALL_STORY_IDS: readonly string[] = LOCAL_STORY_SUMMARIES.map((story) => story.id);

export default function ExploreTab({
  onSelectTab,
  onStartGuidedWalk,
  onJumpToMapLandmark,
  onJumpToCompare,
  onJumpToGalleryQuery,
  onWalkTrailOnMap,
  onPrintTrail,
  isPreparingPrint = false,
  onOpenStory,
  initialQuery = null,
  onQueryChange,
  focusedItemId = null,
  focusRequestNonce = 0,
  initialAdventureId = null,
  selectedAdventureId: controlledAdventureId,
  onSelectAdventure,
  proximityFilter: controlledProximityFilter,
  onProximityFilterChange,
  offlineTrailStatus: externalOfflineTrailStatus,
}: ExploreTabProps) {
  const [internalSelectedAdventure, setInternalSelectedAdventure] =
    useState<WalkingAdventureId | null>(initialAdventureId);
  const [internalProximityFilter, setInternalProximityFilter] = useState<ProximityFilter>('all');
  const selectedAdventure =
    controlledAdventureId !== undefined ? controlledAdventureId : internalSelectedAdventure;
  const proximityFilter: ProximityFilter = controlledProximityFilter ?? internalProximityFilter;

  const setSelectedAdventure = (
    next:
      | WalkingAdventureId
      | null
      | ((prev: WalkingAdventureId | null) => WalkingAdventureId | null)
  ) => {
    const resolved = typeof next === 'function' ? next(selectedAdventure) : next;
    if (onSelectAdventure) {
      onSelectAdventure(resolved);
    } else {
      setInternalSelectedAdventure(resolved);
    }
  };

  const setProximityFilter = (next: ProximityFilter) => {
    if (onProximityFilterChange) {
      onProximityFilterChange(next);
    } else {
      setInternalProximityFilter(next);
    }
  };
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [undoSnapshot, setUndoSnapshot] = useState<string[] | null>(null);
  const [belowFoldRetryTick, setBelowFoldRetryTick] = useState(0);
  const [lookAroundOpen, setLookAroundOpen] = useState(false);
  const [lookAroundRetryTick, setLookAroundRetryTick] = useState(0);
  const [trailsPassportOpen, setTrailsPassportOpen] = useState<boolean>(() =>
    Boolean(
      focusedItemId === 'family-stamp-book-heading' || initialAdventureId || controlledAdventureId
    )
  );
  const undoTimerRef = useRef<number | null>(null);
  const passportHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const lastFocusedPassportKeyRef = useRef<string | null>(null);

  useEffect(() => {
    if (focusedItemId === 'family-stamp-book-heading') {
      setTrailsPassportOpen(true);
    }
  }, [focusedItemId]);

  useEffect(() => {
    if (selectedAdventure) {
      setTrailsPassportOpen(true);
    }
  }, [selectedAdventure]);

  useEffect(() => {
    if (focusedItemId !== 'family-stamp-book-heading') {
      lastFocusedPassportKeyRef.current = null;
      return;
    }
    if (!trailsPassportOpen) return;
    const focusKey = `${focusedItemId}:${focusRequestNonce}`;
    if (lastFocusedPassportKeyRef.current === focusKey) return;
    const heading = passportHeadingRef.current;
    if (!heading) return;
    lastFocusedPassportKeyRef.current = focusKey;
    heading.scrollIntoView?.({
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      block: 'center',
    });
    heading.focus?.({ preventScroll: true });
  }, [focusedItemId, focusRequestNonce, trailsPassportOpen]);

  useEffect(() => {
    return () => {
      if (undoTimerRef.current !== null && typeof window !== 'undefined') {
        window.clearTimeout(undoTimerRef.current);
      }
    };
  }, []);

  // Sync external trail selection (e.g. from global search Walking Trails hit)
  useEffect(() => {
    if (controlledAdventureId === undefined && initialAdventureId !== undefined) {
      setInternalSelectedAdventure(initialAdventureId);
    }
  }, [controlledAdventureId, initialAdventureId]);

  const {
    spottedIds,
    isSpotted,
    allWalkthroughSpottedCount,
    totalWalkthroughStampCount,
    trailProgress,
    walkthroughProgress,
    getTrailCount,
    resetPassport,
    restorePassport,
  } = useWalkPassport();

  const isOnline = useOnlineStatus();
  const hasInitialBelowFoldFilter = Boolean(
    initialAdventureId || controlledAdventureId || initialQuery || proximityFilter !== 'all'
  );
  const [showBelowFold, setShowBelowFold] = useState<boolean>(hasInitialBelowFoldFilter);

  useEffect(() => {
    setShowBelowFold(true);
  }, []);
  const fallbackOfflineTrailStatus = useOfflineTrailStatus();
  const resolvedOfflineTrailStatus = externalOfflineTrailStatus ?? fallbackOfflineTrailStatus;

  const handleConfirmResetPassport = () => {
    const snapshot = [...spottedIds];
    resetPassport();
    setConfirmingReset(false);
    if (snapshot.length > 0) {
      setUndoSnapshot(snapshot);
      if (undoTimerRef.current !== null && typeof window !== 'undefined') {
        window.clearTimeout(undoTimerRef.current);
      }
      if (typeof window !== 'undefined') {
        undoTimerRef.current = window.setTimeout(() => {
          setUndoSnapshot(null);
          undoTimerRef.current = null;
        }, 10000);
      }
    }
  };

  const handleUndoResetPassport = () => {
    if (!undoSnapshot) return;
    if (undoTimerRef.current !== null && typeof window !== 'undefined') {
      window.clearTimeout(undoTimerRef.current);
      undoTimerRef.current = null;
    }
    restorePassport(undoSnapshot);
    setUndoSnapshot(null);
  };

  const featuredStory = LOCAL_STORY_SUMMARIES[0];
  const heroPhoto = landingHeroMediaJson as ExploreMediaEntry;

  const guidedTourProgress = walkthroughProgress.filter((wt) => wt.kind === 'guided-tour');
  const completedWalkthroughs = walkthroughProgress.filter((wt) => wt.completed);
  const allWalkthroughsCompleted =
    allWalkthroughSpottedCount === totalWalkthroughStampCount && totalWalkthroughStampCount > 0;
  const progressRatio =
    totalWalkthroughStampCount > 0 ? allWalkthroughSpottedCount / totalWalkthroughStampCount : 0;
  const strokeDashoffset = RING_CIRCUMFERENCE * (1 - progressRatio);

  const passportSection = (
    <section
      aria-labelledby="family-stamp-book-heading"
      className="rounded-2xl bg-surface-muted border border-border-hairline p-4 sm:p-6 shadow-card space-y-4"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          {/* Tactile SVG Circular Progress Ring */}
          <div
            className="relative shrink-0 w-[76px] h-[76px] flex items-center justify-center"
            role="img"
            aria-label={`${allWalkthroughSpottedCount} of ${totalWalkthroughStampCount} walkthrough stamps spotted`}
          >
            <svg
              viewBox="0 0 76 76"
              width="76"
              height="76"
              className="-rotate-90"
              aria-hidden="true"
            >
              <circle
                cx="38"
                cy="38"
                r={RING_RADIUS}
                fill="var(--color-paper-bg)"
                stroke="var(--color-border-hairline)"
                strokeWidth="6"
              />
              <circle
                cx="38"
                cy="38"
                r={RING_RADIUS}
                fill="none"
                stroke={allWalkthroughsCompleted ? '#3E5C45' : '#9B3D26'}
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={RING_CIRCUMFERENCE}
                strokeDashoffset={strokeDashoffset}
                className="transition-[stroke-dashoffset] duration-300 motion-reduce:transition-none"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center leading-none">
              <span className="text-base font-bold text-ink-primary tabular-nums">
                {allWalkthroughSpottedCount}/{totalWalkthroughStampCount}
              </span>
              <span className="text-xs font-semibold uppercase tracking-tight text-ink-secondary mt-0.5">
                Spotted
              </span>
            </div>
          </div>

          <div className="min-w-0 space-y-1">
            <span className="block text-micro-label text-potteries-brick">Explorer Passport</span>
            <h2
              ref={passportHeadingRef}
              id="family-stamp-book-heading"
              tabIndex={-1}
              className="text-xl sm:text-2xl font-semibold text-ink-primary leading-tight focus:outline-hidden focus-visible:ring-2 focus-visible:ring-potteries-brick focus-visible:ring-offset-2 rounded"
            >
              Family Walk Stamp Book
            </h2>
            <p className="text-copy-secondary text-ink-secondary">
              Spot clues together on your walks
            </p>
          </div>
        </div>

        {/* Labeled Story Filters & Guided Map Tours Badge Groups */}
        <div className="flex flex-wrap items-start gap-4 md:justify-end">
          {/* biome-ignore lint/a11y/useSemanticElements: passport badge subgroup uses ARIA group with explicit heading label */}
          <div role="group" aria-labelledby="passport-story-filters-label" className="space-y-1.5">
            <span
              id="passport-story-filters-label"
              className="block text-xs font-semibold uppercase tracking-wider text-ink-secondary"
            >
              Story Filters
            </span>
            <ul className="flex flex-wrap items-center gap-2.5" aria-label="Story Filters">
              {trailProgress.map((trail) => {
                const isSelected = selectedAdventure === trail.adventureId;
                return (
                  <li
                    key={trail.adventureId}
                    title={`${trail.title}: ${trail.spotted} of ${trail.total} spotted`}
                    className="flex flex-col items-center gap-1"
                  >
                    <button
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => {
                        const next = isSelected ? null : trail.adventureId;
                        setSelectedAdventure(next);
                        if (next) {
                          document.getElementById('local-stories-heading')?.scrollIntoView?.({
                            behavior: prefersReducedMotion() ? 'auto' : 'smooth',
                            block: 'start',
                          });
                        }
                      }}
                      aria-label={
                        trail.completed
                          ? `${trail.title} story filter: ${trail.spotted} of ${trail.total} spotted (completed)`
                          : undefined
                      }
                      className={`w-12 h-12 rounded-full flex flex-col items-center justify-center border-2 transition-[background-color,border-color,color,box-shadow] cursor-pointer shadow-card ${
                        trail.completed
                          ? 'text-white border-white/60 shadow-card stamp-pop'
                          : 'bg-paper-bg text-ink-secondary border-dashed border-control-border hover:border-ink-secondary'
                      } ${
                        isSelected
                          ? 'ring-2 ring-offset-2 ring-potteries-brick ring-offset-surface-muted border-solid border-potteries-brick text-ink-primary'
                          : ''
                      }`}
                      style={trail.completed ? { backgroundColor: trail.accentColor } : undefined}
                    >
                      {trail.completed ? (
                        <Check className="w-5 h-5" aria-hidden="true" />
                      ) : (
                        <>
                          <span className="text-xs font-bold tabular-nums">
                            {trail.spotted}/{trail.total}
                          </span>
                          <span className="sr-only"> spotted — filter by {trail.title}</span>
                        </>
                      )}
                    </button>
                    <span className="text-xs font-semibold text-ink-secondary max-w-[96px] text-center leading-tight">
                      {trail.shortTitle}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>

          {guidedTourProgress.length > 0 && (
            /* biome-ignore lint/a11y/useSemanticElements: passport badge subgroup uses ARIA group with explicit heading label */
            <div
              role="group"
              aria-labelledby="passport-guided-tours-label"
              className="space-y-1.5 sm:pl-4 sm:border-l sm:border-border-hairline"
            >
              <span
                id="passport-guided-tours-label"
                className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-[#1F4E5F]"
              >
                <MapIcon className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span>Guided Map Tours</span>
              </span>
              <ul className="flex flex-wrap items-center gap-2.5" aria-label="Guided Map Tours">
                {guidedTourProgress.map((tour) => {
                  const badgeLabel = tour.shortTitle;
                  return (
                    <li
                      key={tour.walkthroughId}
                      title={`${tour.title}: ${tour.spotted} of ${tour.total} stops stamped — opens on Historic Map`}
                      className="flex flex-col items-center gap-1"
                    >
                      <button
                        type="button"
                        onClick={() => onStartGuidedWalk(tour.walkthroughId)}
                        aria-label={
                          tour.completed
                            ? `Open ${tour.title} on Historic Map (${tour.spotted} of ${tour.total} stamped, completed)`
                            : undefined
                        }
                        className={`relative w-12 h-12 rounded-full flex flex-col items-center justify-center border-2 transition-[background-color,border-color,color,box-shadow] cursor-pointer shadow-card ${
                          tour.completed
                            ? 'text-white border-white/60 shadow-card stamp-pop'
                            : 'bg-paper-bg text-[#1F4E5F] border-dotted border-[#1F4E5F] hover:border-[#163B49]'
                        }`}
                        style={tour.completed ? { backgroundColor: tour.accentColor } : undefined}
                      >
                        {tour.completed ? (
                          <Check className="w-5 h-5" aria-hidden="true" />
                        ) : (
                          <>
                            <span className="text-xs font-bold tabular-nums">
                              {tour.spotted}/{tour.total}
                            </span>
                            <span className="sr-only">
                              {' '}
                              stamped — open {tour.title} on Historic Map
                            </span>
                          </>
                        )}
                        <span
                          data-testid={`passport-tour-map-cue-${tour.walkthroughId}`}
                          aria-hidden="true"
                          className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#1F4E5F] text-white border border-paper-bg flex items-center justify-center shadow-card"
                        >
                          <MapIcon className="w-2.5 h-2.5" />
                        </span>
                      </button>
                      <span className="text-xs font-semibold text-[#1F4E5F] max-w-[116px] text-center leading-tight">
                        {badgeLabel}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {allWalkthroughSpottedCount > 0 &&
            (confirmingReset ? (
              <span className="inline-flex flex-wrap items-center gap-1.5 rounded-full bg-potteries-brick/10 border border-potteries-brick px-3 py-1 text-xs">
                <span className="font-semibold text-potteries-brick">Reset all stamps?</span>
                <button
                  type="button"
                  onClick={handleConfirmResetPassport}
                  className="px-3 py-1.5 min-h-[44px] sm:min-h-[32px] rounded-full bg-potteries-brick text-white font-semibold hover:bg-potteries-brick-hover cursor-pointer"
                >
                  Confirm reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingReset(false)}
                  className="px-3 py-1.5 min-h-[44px] sm:min-h-[32px] rounded-full bg-white border border-control-border text-ink-primary font-semibold hover:bg-surface-muted cursor-pointer"
                >
                  Cancel
                </button>
              </span>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmingReset(true)}
                className="inline-flex items-center gap-1 px-3 py-2 min-h-[44px] sm:min-h-[40px] rounded-full bg-paper-bg text-ink-secondary border border-control-border hover:text-ink-primary hover:bg-white text-xs font-semibold transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reset</span>
              </button>
            ))}
        </div>
      </div>

      {/* Temporary Undo Banner after Stamp Book Reset */}
      {undoSnapshot && allWalkthroughSpottedCount === 0 && (
        <div
          role="status"
          aria-live="polite"
          className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-2xl bg-white border border-control-border text-xs sm:text-sm text-ink-primary"
        >
          <span>
            Walk Stamp Book cleared ({undoSnapshot.length}{' '}
            {undoSnapshot.length === 1 ? 'stamp' : 'stamps'}).
          </span>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleUndoResetPassport}
              className="px-3 py-1.5 min-h-[44px] sm:min-h-[36px] rounded-full bg-blue-brick text-white font-semibold hover:bg-blue-brick-hover cursor-pointer"
            >
              Undo reset
            </button>
            <button
              type="button"
              onClick={() => setUndoSnapshot(null)}
              className="px-3 py-1.5 min-h-[44px] sm:min-h-[36px] rounded-full text-ink-secondary hover:text-ink-primary hover:bg-surface-muted font-semibold cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Celebratory Banner when a Trail/Tour or All Walkthrough Stamps are Completed */}
      {(allWalkthroughsCompleted || completedWalkthroughs.length > 0) && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-[#EEF4F0] border border-[#3E5C45]/35 text-xs sm:text-sm text-[#1F3A26] font-medium"
        >
          {allWalkthroughsCompleted ? (
            <>
              <Award className="w-5 h-5 shrink-0 text-[#3E5C45]" aria-hidden="true" />
              <span>
                <strong>All {totalWalkthroughStampCount} Bucknall clues spotted!</strong> Your
                family completed every Walking Adventure and Guided Tour in the Staffordshire
                Archival Stamp Book.
              </span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 shrink-0 text-[#3E5C45]" aria-hidden="true" />
              <span>
                <strong>Trail badge earned!</strong> Completed{' '}
                {completedWalkthroughs.map((t) => t.title).join(' & ')} — keep exploring to stamp
                all {totalWalkthroughStampCount} stops.
              </span>
            </>
          )}
        </div>
      )}
    </section>
  );

  return (
    <div className="space-y-3 sm:space-y-8">
      {/* Compact Mobile / Full-Bleed Desktop Museum-Guide Hero */}
      <section
        aria-label="Featured local history story walk"
        data-testid="explore-stories-hero"
        className="-mx-3.5 sm:mx-0 sm:rounded-2xl overflow-hidden relative bg-[#141210] shadow-floating"
      >
        <div className="relative min-h-[184px] max-h-[208px] sm:max-h-none sm:min-h-[420px] lg:min-h-[460px] flex flex-col justify-end">
          <div className="absolute inset-0 w-full h-full overflow-hidden">
            <ResponsivePicture
              file={heroPhoto?.file ?? featuredStory.heroImageFile}
              alt={heroPhoto?.alt ?? featuredStory.title}
              variant={heroPhoto?.variant}
              mode="display"
              sizes="(min-width: 1200px) 1152px, 100vw"
              width={heroPhoto?.variant?.width ?? 1280}
              height={heroPhoto?.variant?.height ?? 850}
              decoding="sync"
              fetchPriority="high"
              pictureClassName="block w-full h-full"
              className="w-full h-full object-cover object-center"
            />
            {/* Rich Editorial Dark Gradient Scrim */}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-linear-to-t from-[#141210] via-[#141210]/65 to-[#141210]/25"
            />
          </div>

          <div className="relative z-10 px-4 py-3.5 sm:p-8 lg:p-10 space-y-2 sm:space-y-4">
            <div className="max-w-2xl space-y-2 sm:space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full bg-white/15 text-white text-xs font-semibold backdrop-blur-sm border border-white/20">
                  <Footprints className="w-3.5 h-3.5 text-[#F4D39E]" aria-hidden="true" />
                  <span>{LOCAL_STORY_SUMMARIES.length} real stories on foot</span>
                </span>
                <span className="hidden sm:inline-flex px-3 py-1 rounded-full bg-potteries-brick text-white text-xs font-semibold shadow-card">
                  {featuredStory.walk.shortLabel}
                </span>
              </div>

              <h2 className="text-xl sm:text-4xl lg:text-[2.75rem] font-semibold text-white leading-[1.15] tracking-tight">
                Walks Through Time in Bucknall &amp; Hanley
              </h2>

              <p className="hidden sm:block text-base text-surface-muted leading-relaxed max-w-xl">
                Steam trains behind the gardens, a canal bridge that lifts into the air, medieval
                monks, glowing steel furnaces, and wartime secrets—all real stories within walking
                distance.
              </p>
            </div>

            <div className="flex flex-row flex-wrap gap-2 pt-0.5 sm:pt-1">
              <button
                type="button"
                onClick={() => onOpenStory(featuredStory.id, ALL_STORY_IDS)}
                className="inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3.5 sm:px-5 py-2 sm:py-3 min-h-[44px] sm:min-h-[48px] rounded-xl sm:rounded-2xl bg-potteries-brick text-white hover:bg-potteries-brick-hover text-xs sm:text-sm font-semibold transition-colors cursor-pointer shadow-card"
              >
                <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Start a Story Walk</span>
              </button>
              <button
                type="button"
                aria-expanded={lookAroundOpen}
                onClick={() => setLookAroundOpen((prev) => !prev)}
                className="inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3.5 sm:px-5 py-2 sm:py-3 min-h-[44px] sm:min-h-[48px] rounded-xl sm:rounded-2xl bg-[#1F5E5B] text-white hover:bg-[#174846] text-xs sm:text-sm font-semibold transition-colors cursor-pointer shadow-card"
              >
                <Compass className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Look Around You</span>
              </button>
              <button
                type="button"
                onClick={() => onSelectTab('map')}
                className="hidden sm:inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[48px] rounded-2xl bg-white/15 text-white border border-white/60 hover:bg-white/25 backdrop-blur-sm text-sm font-semibold transition-colors cursor-pointer focus-visible:outline-paper-bg"
              >
                <MapIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Open Time Travel Map</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* "Look Around You" 30-Second Local Compass (Lazy-Loaded on Demand) */}
      {lookAroundOpen &&
        (() => {
          const LookAroundYouPanel = lookAroundYouLazy.getComponent();
          return (
            <TabErrorBoundary
              variant="compact"
              title="Could not load Look Around You"
              description="Try again to see the 3 closest true stories around Bucknall and Leek Road."
              resetKey={`look-around-explore-${lookAroundRetryTick}`}
              onRetry={() => {
                lookAroundYouLazy.retry();
                setLookAroundRetryTick((prev) => prev + 1);
              }}
            >
              <Suspense
                key={lookAroundRetryTick}
                fallback={
                  <div className="rounded-2xl bg-surface-muted border border-border-hairline p-5 text-sm text-ink-secondary">
                    Loading local landmarks…
                  </div>
                }
              >
                <LookAroundYouPanel
                  onOpenStory={onOpenStory}
                  onShowOnMap={onJumpToMapLandmark}
                  onClose={() => setLookAroundOpen(false)}
                />
              </Suspense>
            </TabErrorBoundary>
          );
        })()}

      {/* Curated Below-the-Fold Explore Sections (Stories first, Trails & Passport drawer, Films) */}
      {showBelowFold &&
        (() => {
          const ExploreBelowFold = exploreBelowFoldLazy.getComponent();
          return (
            <TabErrorBoundary
              variant="compact"
              title={`Could not load ${PRIMARY_NAV_LABELS.explore} trails and stories`}
              description="The walking trails and stories list could not load right now. Check your connection and try again."
              resetKey={`explore-below-fold-${belowFoldRetryTick}`}
              onRetry={() => {
                exploreBelowFoldLazy.retry();
                setBelowFoldRetryTick((prev) => prev + 1);
              }}
            >
              <Suspense key={belowFoldRetryTick} fallback={null}>
                <ExploreBelowFold
                  selectedAdventure={selectedAdventure}
                  setSelectedAdventure={setSelectedAdventure}
                  proximityFilter={proximityFilter}
                  setProximityFilter={setProximityFilter}
                  initialQuery={initialQuery}
                  onQueryChange={onQueryChange}
                  focusRequestNonce={focusRequestNonce}
                  initialAdventureId={initialAdventureId}
                  controlledAdventureId={controlledAdventureId}
                  isOnline={isOnline}
                  offlineTrailStatus={resolvedOfflineTrailStatus}
                  getTrailCount={getTrailCount}
                  isSpotted={isSpotted}
                  onSelectTab={onSelectTab}
                  onWalkTrailOnMap={onWalkTrailOnMap}
                  onPrintTrail={onPrintTrail}
                  isPreparingPrint={isPreparingPrint}
                  onOpenStory={onOpenStory}
                  onJumpToCompare={onJumpToCompare}
                  onJumpToGalleryQuery={onJumpToGalleryQuery}
                  passportSection={passportSection}
                  trailsPassportOpen={trailsPassportOpen}
                  setTrailsPassportOpen={setTrailsPassportOpen}
                  passportSpottedCount={allWalkthroughSpottedCount}
                  passportTotalCount={totalWalkthroughStampCount}
                />
              </Suspense>
            </TabErrorBoundary>
          );
        })()}
    </div>
  );
}
