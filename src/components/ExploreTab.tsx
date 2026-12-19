import {
  ArrowRight,
  Award,
  BookOpen,
  Check,
  Columns2,
  Compass,
  Download,
  ExternalLink,
  Film,
  Footprints,
  Images,
  Map as MapIcon,
  MoreHorizontal,
  Pause,
  Play,
  Printer,
  RotateCcw,
  Sparkles,
  Volume2,
  WifiOff,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  useAudioTourActionsOptional,
  useAudioTourPlaybackOptional,
} from '../contexts/audioTourTypes';
import { findComparisonIdsForLandmark, getComparisonPairLabel } from '../data/comparisonPairsIndex';
import { FEATURED_VIDEOS, VIDEOS_COUNT } from '../data/landingData';
import {
  getStorySummariesForAdventure,
  LOCAL_STORY_SUMMARIES,
  type LocalStorySummary,
  WALKING_ADVENTURES_INDEX,
  type WalkingAdventureId,
} from '../data/localStoriesIndex';
import type { ImageVariant, VideoLink } from '../data/types';
import { WALKTHROUGH_SUMMARIES, type WalkthroughSummary } from '../data/walkthroughsIndex';
import { useActionMenu } from '../hooks/useActionMenu';
import { getExploreMediaEntry } from '../utils/exploreMedia';
import type { HashWalkProximity, TabId } from '../utils/hashState';
import { shouldUseArchivalMatte } from '../utils/mediaFraming';
import { prefersReducedMotion } from '../utils/motion';
import { type OfflineTrailStatus, useOfflineTrailStatus } from '../utils/offlineTrailStatus';
import { useOnlineStatus } from '../utils/onlineStatus';
import { buildMultiStopWalkingDirectionsUrl } from '../utils/walkingDirectionsUrl';
import type { WalkingProximityBand } from '../utils/walkingDistance';
import { useWalkPassport } from '../utils/walkPassport';
import { EmptyFilterState } from './EmptyFilterState';
import { ResponsivePicture } from './ResponsivePicture';
import { SearchInput } from './SearchInput';

/**
 * Explore story & walking adventure cards frame standard-ratio photographic plates
 * edge-to-edge (`object-cover`) for visual cohesion, while switching to uncropped
 * archival matte mode for `document-lossless` scans and panoramic/mismatched photos
 * whose aspect ratio exceeds the 1.25x archival threshold against the card frame.
 */
function shouldUseExploreCardMatte(
  variant?: Pick<ImageVariant, 'profile'> & Partial<Pick<ImageVariant, 'width' | 'height'>>,
  frameAspectRatio = 4 / 3
): boolean {
  if (!variant) return false;
  return shouldUseArchivalMatte(
    {
      profile: variant.profile,
      width: variant.width ?? 0,
      height: variant.height ?? 0,
    },
    frameAspectRatio
  );
}

type ProximityFilter = 'all' | WalkingProximityBand;

interface ExploreTabProps {
  onSelectTab: (tab: TabId) => void;
  onStartGuidedWalk: (tourId?: string) => void;
  onJumpToMapLandmark: (landmarkId: string) => void;
  onJumpToCompare?: (pairId: string) => void;
  onWalkTrailOnMap?: (trailId: WalkingAdventureId) => void;
  onPrintTrail?: (adventureId: WalkingAdventureId) => void;
  isPreparingPrint?: boolean;
  onOpenStory: (storyId: string, storyIds: readonly string[]) => void;
  initialQuery?: string | null;
  onQueryChange?: (query: string) => void;
  focusRequestNonce?: number;
  initialAdventureId?: WalkingAdventureId | null;
  selectedAdventureId?: WalkingAdventureId | null;
  onSelectAdventure?: (adventureId: WalkingAdventureId | null) => void;
  proximityFilter?: HashWalkProximity;
  onProximityFilterChange?: (band: HashWalkProximity) => void;
  offlineTrailStatus?: OfflineTrailStatus;
}

const PROXIMITY_FILTERS: { id: ProximityFilter; label: string }[] = [
  { id: 'all', label: 'All walks' },
  { id: 'doorstep', label: 'Under 5 min' },
  { id: 'short', label: '5–10 min' },
  { id: 'adventure', label: '10+ min' },
];

const RING_RADIUS = 30;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

const ADVENTURE_BY_ID = new Map(
  WALKING_ADVENTURES_INDEX.map((adventure) => [adventure.id, adventure])
);

const ALL_STORY_IDS: readonly string[] = LOCAL_STORY_SUMMARIES.map((story) => story.id);

function matchesSummaryText(text: string, normalizedQuery: string): boolean {
  const tokens = normalizedQuery.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return true;
  const haystack = text.toLowerCase();
  return tokens.every((token) => haystack.includes(token));
}

function matchesSummaryQuery(story: LocalStorySummary, normalizedQuery: string): boolean {
  if (!normalizedQuery) return true;
  const adventure = ADVENTURE_BY_ID.get(story.adventureId);
  return matchesSummaryText(
    `${story.title} ${story.era} ${story.hook} ${adventure?.title ?? ''} ${adventure?.subtitle ?? ''} ${adventure?.description ?? ''}`,
    normalizedQuery
  );
}

type FullStoryMatcher = (normalizedQuery: string) => ReadonlySet<string>;

interface TrailMoreMenuProps {
  adventureId: WalkingAdventureId;
  adventureTitle: string;
  isOpen: boolean;
  onOpenChange: (nextOpen: boolean) => void;
  onPrintTrail?: (adventureId: WalkingAdventureId) => void;
  isPreparingPrint: boolean;
  multiStopUrl: string | null;
  walkthrough: WalkthroughSummary | undefined;
  onDownloadWalkthrough: (
    walkthrough: WalkthroughSummary,
    format: 'gpx' | 'geojson'
  ) => Promise<void>;
}

function TrailMoreMenu({
  adventureId,
  adventureTitle,
  isOpen,
  onOpenChange,
  onPrintTrail,
  isPreparingPrint,
  multiStopUrl,
  walkthrough,
  onDownloadWalkthrough,
}: TrailMoreMenuProps) {
  const {
    containerRef,
    menuRef,
    triggerRef,
    closeMenu,
    toggleMenu,
    handleTriggerKeyDown,
    handleMenuKeyDown,
  } = useActionMenu({ isOpen, onOpenChange });

  return (
    <div ref={containerRef} className="relative" data-trail-more-menu>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls={`trail-more-menu-${adventureId}`}
        onClick={toggleMenu}
        onKeyDown={handleTriggerKeyDown}
        className="relative inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[44px] rounded-xl text-xs font-semibold bg-white text-ink-primary border border-control-border hover:bg-paper-bg transition-colors cursor-pointer"
      >
        <MoreHorizontal className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>More</span>
        <span className="sr-only"> actions for {adventureTitle}</span>
      </button>
      {isOpen && (
        <div
          ref={menuRef}
          id={`trail-more-menu-${adventureId}`}
          role="menu"
          aria-label={`More actions for ${adventureTitle}`}
          onKeyDown={handleMenuKeyDown}
          className="popover-reveal-up absolute right-0 bottom-full mb-1.5 z-30 w-56 rounded-xl bg-white border border-control-border shadow-floating p-1.5 space-y-0.5"
        >
          {onPrintTrail && (
            <button
              type="button"
              role="menuitem"
              tabIndex={-1}
              disabled={isPreparingPrint}
              aria-busy={isPreparingPrint || undefined}
              onClick={() => {
                closeMenu(true);
                onPrintTrail(adventureId);
              }}
              className="w-full flex items-center gap-2 px-2.5 py-2 min-h-[36px] rounded-lg text-xs font-medium text-ink-primary hover:bg-surface-muted disabled:opacity-60 disabled:cursor-wait transition-colors cursor-pointer text-left"
            >
              <Printer className="w-3.5 h-3.5 text-blue-brick shrink-0" aria-hidden="true" />
              <span>{isPreparingPrint ? 'Preparing…' : 'Print Trail'}</span>
              <span className="sr-only"> — {adventureTitle}</span>
            </button>
          )}
          {multiStopUrl && (
            <a
              href={multiStopUrl}
              role="menuitem"
              tabIndex={-1}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => closeMenu(true)}
              className="w-full flex items-center gap-2 px-2.5 py-2 min-h-[36px] rounded-lg text-xs font-medium text-[#1F5E5B] hover:bg-surface-muted transition-colors text-left"
            >
              <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Route in Maps</span>
              <span className="sr-only">
                {' '}
                — {adventureTitle} (opens multi-stop walking directions in new tab)
              </span>
            </a>
          )}
          {walkthrough && (
            <>
              <button
                type="button"
                role="menuitem"
                tabIndex={-1}
                onClick={() => {
                  closeMenu(true);
                  void onDownloadWalkthrough(walkthrough, 'gpx');
                }}
                className="w-full flex items-center gap-2 px-2.5 py-2 min-h-[36px] rounded-lg text-xs font-medium text-ink-primary hover:bg-surface-muted transition-colors cursor-pointer text-left"
              >
                <Download className="w-3.5 h-3.5 text-blue-brick shrink-0" aria-hidden="true" />
                <span>Download GPS route (GPX)</span>
                <span className="sr-only"> — {adventureTitle}</span>
              </button>
              <button
                type="button"
                role="menuitem"
                tabIndex={-1}
                onClick={() => {
                  closeMenu(true);
                  void onDownloadWalkthrough(walkthrough, 'geojson');
                }}
                className="w-full flex items-center gap-2 px-2.5 py-2 min-h-[36px] rounded-lg text-xs font-medium text-ink-primary hover:bg-surface-muted transition-colors cursor-pointer text-left"
              >
                <Download className="w-3.5 h-3.5 text-blue-brick shrink-0" aria-hidden="true" />
                <span>Download map data (GeoJSON)</span>
                <span className="sr-only"> — {adventureTitle}</span>
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}

export default function ExploreTab({
  onSelectTab,
  onStartGuidedWalk,
  onJumpToCompare,
  onWalkTrailOnMap,
  onPrintTrail,
  isPreparingPrint = false,
  onOpenStory,
  initialQuery = null,
  onQueryChange,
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
  const [query, setQuery] = useState<string>(initialQuery ?? '');
  const [fullMatcher, setFullMatcher] = useState<FullStoryMatcher | null>(null);
  const [showAllFilms, setShowAllFilms] = useState(false);
  const [allFilms, setAllFilms] = useState<readonly VideoLink[] | null>(null);
  const [isLoadingAllFilms, setIsLoadingAllFilms] = useState(false);
  const [filmsLoadError, setFilmsLoadError] = useState(false);
  const isMountedRef = useRef(true);
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [undoSnapshot, setUndoSnapshot] = useState<string[] | null>(null);
  const [openTrailMenuId, setOpenTrailMenuId] = useState<WalkingAdventureId | null>(null);
  const undoTimerRef = useRef<number | null>(null);
  const storiesSectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (undoTimerRef.current !== null && typeof window !== 'undefined') {
        window.clearTimeout(undoTimerRef.current);
      }
    };
  }, []);

  // Sync external search query (e.g. "View all in Explore" or URL #q=)
  useEffect(() => {
    setQuery(initialQuery ?? '');
  }, [initialQuery]);

  // Sync external trail selection (e.g. from global search Walking Trails hit)
  useEffect(() => {
    if (controlledAdventureId === undefined && initialAdventureId !== undefined) {
      setInternalSelectedAdventure(initialAdventureId);
    }
  }, [controlledAdventureId, initialAdventureId]);

  // Scroll stories section into view when navigated from global search with a query
  useEffect(() => {
    if (focusRequestNonce > 0 && (initialQuery || initialAdventureId || controlledAdventureId)) {
      storiesSectionRef.current?.scrollIntoView?.({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'start',
      });
    }
  }, [focusRequestNonce, initialQuery, initialAdventureId, controlledAdventureId]);

  const normalizedQuery = query.trim().toLowerCase();

  // Lazily load full localStories and searchPredicates only when the user searches
  useEffect(() => {
    if (!normalizedQuery || fullMatcher) return;
    let cancelled = false;
    Promise.all([import('../data/localStories'), import('../utils/searchPredicates')])
      .then(([{ ENRICHED_LOCAL_STORIES }, { matchesStoryQuery }]) => {
        if (cancelled) return;
        const matcher: FullStoryMatcher = (q: string) =>
          new Set(
            ENRICHED_LOCAL_STORIES.filter((story) =>
              matchesStoryQuery(story, q, ADVENTURE_BY_ID.get(story.adventureId))
            ).map((story) => story.id)
          );
        setFullMatcher(() => matcher);
      })
      .catch(() => {
        // Fall back to summary-field matching if chunk fails to load
      });
    return () => {
      cancelled = true;
    };
  }, [normalizedQuery, fullMatcher]);

  // Lazily load full VIDEOS array from overviewData with explicit loading/error/retry handling
  const loadAllFilms = () => {
    if (isLoadingAllFilms) return;
    if (allFilms) {
      setFilmsLoadError(false);
      setShowAllFilms(true);
      return;
    }
    setIsLoadingAllFilms(true);
    setFilmsLoadError(false);
    import('../data/overviewData')
      .then(({ VIDEOS }) => {
        if (!isMountedRef.current) return;
        setAllFilms(VIDEOS);
        setShowAllFilms(true);
        setIsLoadingAllFilms(false);
        setFilmsLoadError(false);
      })
      .catch(() => {
        if (!isMountedRef.current) return;
        setIsLoadingAllFilms(false);
        setShowAllFilms(false);
        setFilmsLoadError(true);
      });
  };

  const handleToggleAllFilms = () => {
    if (showAllFilms) {
      setShowAllFilms(false);
      setFilmsLoadError(false);
      return;
    }
    loadAllFilms();
  };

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
  const audioPlayback = useAudioTourPlaybackOptional();
  const audioActions = useAudioTourActionsOptional();
  const hasInitialBelowFoldFilter = Boolean(
    initialAdventureId || controlledAdventureId || initialQuery || proximityFilter !== 'all'
  );
  const [showBelowFold, setShowBelowFold] = useState<boolean>(hasInitialBelowFoldFilter);

  useEffect(() => {
    setShowBelowFold(true);
  }, []);
  const fallbackOfflineTrailStatus = useOfflineTrailStatus();
  const { savingTrailId, offlineError, saveTrail, isTrailSaved } =
    externalOfflineTrailStatus ?? fallbackOfflineTrailStatus;

  const handleDownloadWalkthrough = async (
    walkthrough: WalkthroughSummary,
    format: 'gpx' | 'geojson'
  ) => {
    const [
      { downloadTextFile },
      { sanitizeExportFilename, serializeWalkthroughToGeoJson, serializeWalkthroughToGpx },
    ] = await Promise.all([import('../utils/dataExport'), import('../utils/spatialExport')]);
    if (format === 'gpx') {
      downloadTextFile(
        sanitizeExportFilename(walkthrough.title, 'gpx'),
        serializeWalkthroughToGpx(walkthrough),
        'application/gpx+xml;charset=utf-8'
      );
      return;
    }
    downloadTextFile(
      sanitizeExportFilename(walkthrough.title, 'geojson'),
      serializeWalkthroughToGeoJson(walkthrough),
      'application/geo+json;charset=utf-8'
    );
  };

  const walkthroughByAdventureId = useMemo(
    () =>
      new Map(
        WALKTHROUGH_SUMMARIES.filter((wt) => wt.adventureId).map((wt) => [wt.adventureId, wt])
      ),
    []
  );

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
  const heroPhoto = getExploreMediaEntry(featuredStory.heroImageFile);

  const adventureCounts = useMemo(() => {
    const counts = new Map<WalkingAdventureId, number>();
    for (const story of LOCAL_STORY_SUMMARIES) {
      counts.set(story.adventureId, (counts.get(story.adventureId) ?? 0) + 1);
    }
    return counts;
  }, []);

  const matchedStoryIds = useMemo(() => {
    if (!normalizedQuery || !fullMatcher) return null;
    return fullMatcher(normalizedQuery);
  }, [normalizedQuery, fullMatcher]);

  const filteredStories = useMemo(() => {
    return LOCAL_STORY_SUMMARIES.filter((story) => {
      if (selectedAdventure && story.adventureId !== selectedAdventure) return false;
      if (proximityFilter !== 'all' && story.walk.band !== proximityFilter) return false;
      if (normalizedQuery) {
        if (matchedStoryIds) {
          if (!matchedStoryIds.has(story.id)) return false;
        } else if (!matchesSummaryQuery(story, normalizedQuery)) {
          return false;
        }
      }
      return true;
    });
  }, [selectedAdventure, proximityFilter, normalizedQuery, matchedStoryIds]);

  const filteredStoryIds = useMemo(
    () => filteredStories.map((story) => story.id),
    [filteredStories]
  );

  const activeAdventureObj = selectedAdventure
    ? (ADVENTURE_BY_ID.get(selectedAdventure) ?? null)
    : null;

  const hasActiveFilter = Boolean(
    selectedAdventure || proximityFilter !== 'all' || normalizedQuery
  );

  const handleQueryChange = (next: string) => {
    setQuery(next);
    onQueryChange?.(next);
  };

  const handleResetFilters = () => {
    setSelectedAdventure(null);
    setProximityFilter('all');
    setQuery('');
    onQueryChange?.('');
  };

  const visibleFilms = showAllFilms && allFilms ? allFilms : FEATURED_VIDEOS;

  const guidedTourProgress = walkthroughProgress.filter((wt) => wt.kind === 'guided-tour');
  const completedWalkthroughs = walkthroughProgress.filter((wt) => wt.completed);
  const allWalkthroughsCompleted =
    allWalkthroughSpottedCount === totalWalkthroughStampCount && totalWalkthroughStampCount > 0;
  const progressRatio =
    totalWalkthroughStampCount > 0 ? allWalkthroughSpottedCount / totalWalkthroughStampCount : 0;
  const strokeDashoffset = RING_CIRCUMFERENCE * (1 - progressRatio);

  return (
    <div className="space-y-8 sm:space-y-10">
      {/* Full-Bleed Immersive Museum-Guide Hero */}
      <section
        aria-label="Featured local history story walk"
        className="-mx-3.5 sm:mx-0 sm:rounded-2xl overflow-hidden relative bg-[#141210] shadow-floating"
      >
        <div className="relative sm:min-h-[440px] lg:min-h-[480px] flex flex-col sm:justify-end">
          <div className="relative w-full aspect-[16/10] sm:aspect-auto sm:absolute sm:inset-0 sm:h-full overflow-hidden">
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
              className="absolute inset-0 bg-linear-to-t from-[#141210] via-[#141210]/35 sm:via-[#141210]/60 to-[#141210]/15"
            />
          </div>

          <div className="relative z-10 px-5 pb-6 pt-3 sm:p-8 lg:p-10 max-w-2xl space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-semibold backdrop-blur-sm border border-white/20">
                <Footprints className="w-3.5 h-3.5 text-[#F4D39E]" aria-hidden="true" />
                <span>{LOCAL_STORY_SUMMARIES.length} real stories on foot</span>
              </span>
              <span className="px-3 py-1 rounded-full bg-potteries-brick text-white text-xs font-semibold shadow-card">
                {featuredStory.walk.shortLabel}
              </span>
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold text-white leading-[1.12] tracking-tight">
              Walks Through Time in Bucknall &amp; Hanley
            </h2>

            <p className="text-base text-surface-muted leading-relaxed max-w-xl">
              Steam trains behind the gardens, a canal bridge that lifts into the air, medieval
              monks, glowing steel furnaces, and wartime secrets—all real stories within walking
              distance.
            </p>

            <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => onOpenStory(featuredStory.id, ALL_STORY_IDS)}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[48px] rounded-2xl bg-potteries-brick text-white hover:bg-potteries-brick-hover text-sm font-semibold transition-colors cursor-pointer shadow-card"
              >
                <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Start a Story Walk</span>
              </button>
              <button
                type="button"
                onClick={() => onSelectTab('map')}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[48px] rounded-2xl bg-white/15 text-white border border-white/60 hover:bg-white/25 backdrop-blur-sm text-sm font-semibold transition-colors cursor-pointer focus-visible:outline-paper-bg"
              >
                <MapIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Open Time Travel Map</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Family Walk Stamp Book ("Explorer Passport") */}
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
                id="family-stamp-book-heading"
                className="text-xl sm:text-2xl font-semibold text-ink-primary leading-tight"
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
            <div
              role="group"
              aria-labelledby="passport-story-filters-label"
              className="space-y-1.5"
            >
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
                            storiesSectionRef.current?.scrollIntoView?.({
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
                              : 'bg-paper-bg text-[#1F4E5F] border-dotted border-[#1F4E5F] hover:border-[#183E4C]'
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
                    className="px-2.5 py-1 min-h-[32px] rounded-full bg-potteries-brick text-white font-semibold hover:bg-potteries-brick-hover cursor-pointer"
                  >
                    Confirm reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmingReset(false)}
                    className="px-2.5 py-1 min-h-[32px] rounded-full bg-white border border-control-border text-ink-primary font-semibold hover:bg-surface-muted cursor-pointer"
                  >
                    Cancel
                  </button>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmingReset(true)}
                  className="inline-flex items-center gap-1 px-3 py-2 min-h-[40px] rounded-full bg-paper-bg text-ink-secondary border border-control-border hover:text-ink-primary hover:bg-white text-xs font-semibold transition-colors cursor-pointer"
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
                className="px-3 py-1.5 min-h-[36px] rounded-full bg-blue-brick text-white font-semibold hover:bg-blue-brick-hover cursor-pointer"
              >
                Undo reset
              </button>
              <button
                type="button"
                onClick={() => setUndoSnapshot(null)}
                className="px-2.5 py-1.5 min-h-[36px] rounded-full text-ink-secondary hover:text-ink-primary hover:bg-surface-muted font-semibold cursor-pointer"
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

      {/* Curated "Walking Adventures" Strip */}
      {showBelowFold && (
        <>
          <section
            aria-labelledby="walking-adventures-heading"
            className="explore-below-fold-section explore-adventures-section space-y-3.5"
          >
            <div className="flex items-end justify-between gap-3">
              <div>
                <span className="block text-micro-label text-potteries-brick">
                  Choose a heritage trail
                </span>
                <h2
                  id="walking-adventures-heading"
                  className="text-2xl sm:text-[1.7rem] font-semibold text-ink-primary leading-tight"
                >
                  Walking Adventures
                </h2>
              </div>
              {selectedAdventure && (
                <button
                  type="button"
                  onClick={() => setSelectedAdventure(null)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 min-h-[36px] rounded-full bg-surface-muted text-ink-primary hover:bg-border-hairline text-xs font-semibold cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>All adventures</span>
                </button>
              )}
            </div>

            <div className="relative flex overflow-x-auto no-scrollbar snap-x snap-mandatory gap-3.5 -mx-3.5 px-3.5 pb-1 md:mx-0 md:px-0 md:grid md:grid-cols-[repeat(auto-fit,minmax(260px,1fr))] md:overflow-visible">
              {WALKING_ADVENTURES_INDEX.map((adventure) => {
                const active = selectedAdventure === adventure.id;
                const photo = getExploreMediaEntry(adventure.heroImageFile);
                const count = adventureCounts.get(adventure.id) ?? 0;
                const trailStats = getTrailCount(adventure.id);

                return (
                  <article
                    key={adventure.id}
                    className={`relative snap-start shrink-0 w-[84vw] max-w-[320px] md:w-auto md:max-w-none rounded-2xl bg-surface-muted border transition-[border-color,box-shadow] flex flex-col ${
                      active
                        ? 'shadow-floating ring-2 ring-offset-2 ring-offset-paper-bg'
                        : 'border-border-hairline shadow-card hover:shadow-floating'
                    }`}
                    style={
                      active
                        ? {
                            borderColor: adventure.accentColor,
                            boxShadow: `0 0 0 2px ${adventure.accentColor}`,
                          }
                        : undefined
                    }
                  >
                    {(() => {
                      const useAdventureMatte = shouldUseExploreCardMatte(photo?.variant);
                      return (
                        <div
                          className={`relative aspect-[4/3] min-h-[220px] rounded-t-2xl overflow-hidden flex flex-col justify-end p-4 group flex-1 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-[-2px] has-[:focus-visible]:outline-paper-bg ${
                            useAdventureMatte ? 'bg-surface-muted/80' : 'bg-ink-primary'
                          }`}
                        >
                          {photo && (
                            <ResponsivePicture
                              file={photo.file}
                              alt=""
                              variant={photo.variant}
                              mode="thumbnail"
                              sizes="(min-width: 768px) 380px, (min-width: 381px) 320px, 84vw"
                              width={photo.variant?.width ?? 640}
                              height={photo.variant?.height ?? 420}
                              loading="lazy"
                              decoding="async"
                              pictureClassName={
                                useAdventureMatte
                                  ? 'absolute inset-0 flex items-center justify-center p-1.5 w-full h-full'
                                  : 'absolute inset-0 block w-full h-full'
                              }
                              className={
                                useAdventureMatte
                                  ? 'max-w-full max-h-full w-auto h-auto object-contain group-hover:scale-[1.02] transition-transform duration-300 motion-reduce:transform-none'
                                  : 'w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300 motion-reduce:transform-none'
                              }
                            />
                          )}
                          {!useAdventureMatte && (
                            <div
                              aria-hidden="true"
                              className="absolute inset-0 bg-linear-to-t from-black/92 via-black/62 to-black/15"
                            />
                          )}

                          <div
                            className={`relative z-10 space-y-1.5 ${
                              useAdventureMatte
                                ? 'rounded-xl bg-paper-bg/95 border border-border-hairline p-2.5 text-ink-primary'
                                : ''
                            }`}
                          >
                            <div className="flex flex-wrap items-center justify-between gap-1.5">
                              <span
                                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold text-white shadow-card"
                                style={{ backgroundColor: adventure.accentColor }}
                              >
                                <Compass className="w-3 h-3" aria-hidden="true" />
                                <span>{adventure.durationLabel}</span>
                              </span>
                              <span
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${
                                  useAdventureMatte
                                    ? 'bg-surface-muted text-ink-primary border border-border-hairline'
                                    : 'bg-black/55 text-white backdrop-blur-xs'
                                }`}
                              >
                                {count} stops
                                {trailStats.spotted > 0 && (
                                  <span
                                    className={
                                      useAdventureMatte ? 'text-[#2B593F]' : 'text-[#C8E6C9]'
                                    }
                                  >
                                    · {trailStats.spotted}/{trailStats.total} ✓
                                  </span>
                                )}
                              </span>
                            </div>
                            <h3
                              className={`text-lg font-medium leading-snug ${
                                useAdventureMatte ? 'text-ink-primary' : 'text-white'
                              }`}
                            >
                              <button
                                type="button"
                                aria-pressed={active}
                                onClick={() =>
                                  setSelectedAdventure((prev) =>
                                    prev === adventure.id ? null : adventure.id
                                  )
                                }
                                className="text-left cursor-pointer focus:outline-hidden after:content-[''] after:absolute after:inset-0"
                              >
                                {adventure.title}
                              </button>
                            </h3>
                            <p
                              className={`text-copy-secondary ${
                                useAdventureMatte ? 'text-ink-secondary' : 'text-white/95'
                              }`}
                            >
                              {adventure.subtitle}
                            </p>
                          </div>
                        </div>
                      );
                    })()}

                    <div className="px-3.5 py-2.5 bg-surface-muted border-t border-border-hairline space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-secondary">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: adventure.accentColor }}
                            aria-hidden="true"
                          />
                          <span>
                            {trailStats.completed
                              ? 'Trail complete ✓'
                              : `${trailStats.spotted}/${trailStats.total} spotted`}
                          </span>
                          {isTrailSaved(adventure.id) && (
                            <span
                              data-testid={`trail-saved-badge-${adventure.id}`}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#EEF4F0] text-[#2B593F] border border-[#3E5C45]/30 text-xs font-semibold"
                            >
                              <Check className="w-3 h-3" aria-hidden="true" />
                              <span>Saved offline</span>
                            </span>
                          )}
                        </span>
                        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                          {audioActions?.speechAvailable &&
                            audioPlayback &&
                            (() => {
                              const adventureStories = getStorySummariesForAdventure(adventure.id);
                              const adventureStoryIds = adventureStories.map((s) => s.id);
                              const isThisAdventureActive =
                                audioPlayback.activeStory?.adventureId === adventure.id &&
                                audioPlayback.isPlaying;
                              const isThisAdventurePlaying =
                                isThisAdventureActive && !audioPlayback.isPaused;
                              return (
                                <button
                                  type="button"
                                  data-testid={`start-audio-tour-${adventure.id}`}
                                  aria-pressed={isThisAdventureActive}
                                  onClick={() => {
                                    if (isThisAdventureActive) {
                                      audioActions.toggleMiniPlayPause();
                                      return;
                                    }
                                    if (adventureStoryIds.length === 0) return;
                                    audioActions.setAutoAdvance(true);
                                    void audioActions.playStoryById(
                                      adventureStoryIds[0],
                                      adventureStoryIds
                                    );
                                  }}
                                  className={`relative inline-flex items-center gap-1 px-2.5 py-2 min-h-[44px] rounded-xl text-xs font-semibold border transition-colors cursor-pointer shrink-0 ${
                                    isThisAdventureActive
                                      ? 'bg-ink-primary text-white border-ink-primary hover:bg-potteries-brick'
                                      : 'bg-white text-ink-primary border-control-border hover:bg-paper-bg'
                                  }`}
                                >
                                  {isThisAdventurePlaying ? (
                                    <Pause className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                  ) : isThisAdventureActive ? (
                                    <Play className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                  ) : (
                                    <Volume2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                  )}
                                  <span>
                                    {isThisAdventurePlaying
                                      ? 'Pause Audio'
                                      : isThisAdventureActive
                                        ? 'Resume Audio'
                                        : 'Start Audio Tour'}
                                  </span>
                                  <span className="sr-only"> — {adventure.title}</span>
                                </button>
                              );
                            })()}
                          <button
                            type="button"
                            onClick={() => {
                              if (onWalkTrailOnMap) {
                                onWalkTrailOnMap(adventure.id);
                              } else {
                                onSelectTab('map');
                              }
                            }}
                            className="inline-flex items-center gap-1 px-3 py-2 min-h-[44px] rounded-xl text-xs font-semibold text-white transition-opacity hover:opacity-90 cursor-pointer shrink-0"
                            style={{ backgroundColor: adventure.accentColor }}
                          >
                            <span>Walk on Map</span>
                            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      {/* Offline Saving & Secondary Trail Actions (More menu) */}
                      {(() => {
                        const wt = walkthroughByAdventureId.get(adventure.id);
                        const multiStopUrl = wt
                          ? buildMultiStopWalkingDirectionsUrl(wt.stops)
                          : null;
                        const saved = isTrailSaved(adventure.id);
                        const isSaving = savingTrailId === adventure.id;
                        const hasMoreActions = Boolean(onPrintTrail || wt || multiStopUrl);
                        const isMenuOpen = openTrailMenuId === adventure.id;
                        return (
                          <div className="print-hidden flex flex-wrap items-center justify-between gap-1.5 pt-1 border-t border-border-hairline/70">
                            <button
                              type="button"
                              disabled={isSaving || !isOnline}
                              aria-busy={isSaving || undefined}
                              onClick={() => void saveTrail(adventure.id)}
                              className={`relative inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[44px] rounded-xl text-xs font-semibold border transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${
                                saved
                                  ? 'bg-[#EEF4F0] text-[#2B593F] border-[#3E5C45]/40 hover:bg-white'
                                  : 'bg-white text-ink-primary border-control-border hover:bg-paper-bg'
                              }`}
                            >
                              {saved ? (
                                <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              ) : (
                                <WifiOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              )}
                              <span>
                                {isSaving
                                  ? 'Saving…'
                                  : saved
                                    ? 'Saved offline'
                                    : 'Save for offline'}
                              </span>
                              <span className="sr-only">— {adventure.title}</span>
                            </button>
                            {hasMoreActions && (
                              <TrailMoreMenu
                                adventureId={adventure.id}
                                adventureTitle={adventure.title}
                                isOpen={isMenuOpen}
                                onOpenChange={(nextOpen) =>
                                  setOpenTrailMenuId(nextOpen ? adventure.id : null)
                                }
                                onPrintTrail={onPrintTrail}
                                isPreparingPrint={isPreparingPrint}
                                multiStopUrl={multiStopUrl}
                                walkthrough={wt}
                                onDownloadWalkthrough={handleDownloadWalkthrough}
                              />
                            )}
                          </div>
                        );
                      })()}
                    </div>
                  </article>
                );
              })}
            </div>
            {offlineError && (
              <p
                role="status"
                aria-live="polite"
                className="text-xs text-potteries-brick font-medium"
              >
                {offlineError}
              </p>
            )}
          </section>

          {/* Photo-Forward Local Stories Feed */}
          <section
            ref={storiesSectionRef}
            aria-labelledby="local-stories-heading"
            className="explore-below-fold-section explore-stories-section scroll-mt-20 space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <h2
                  id="local-stories-heading"
                  className="text-2xl sm:text-[1.7rem] font-bold text-ink-primary leading-tight"
                >
                  {activeAdventureObj ? activeAdventureObj.title : 'Stories Around Every Corner'}
                </h2>
                <p className="text-copy-secondary text-ink-secondary mt-0.5">
                  {activeAdventureObj
                    ? activeAdventureObj.description
                    : 'Tap any story to read aloud, zoom into old photos, and stamp clues you spot today.'}
                </p>
              </div>

              {/* biome-ignore lint/a11y/useSemanticElements: flex button toggle group uses ARIA group instead of fieldset */}
              <div
                className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap gap-1.5 pb-0.5 shrink-0"
                role="group"
                aria-label="Filter stories by walking time"
              >
                {PROXIMITY_FILTERS.map((filter) => {
                  const active = proximityFilter === filter.id;
                  return (
                    <button
                      key={filter.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setProximityFilter(filter.id)}
                      className={`shrink-0 px-3.5 py-2 min-h-[40px] rounded-full text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-ink-primary text-white border-ink-primary'
                          : 'bg-white text-ink-primary border-control-border hover:bg-surface-muted'
                      }`}
                    >
                      {filter.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <SearchInput
                id="explore-story-search"
                value={query}
                onChange={handleQueryChange}
                label="Search local stories and trails"
                placeholder="Search stories, places, or clues…"
                clearLabel="Clear local stories search"
                widthClass="sm:max-w-md"
                variant="editorial"
              />
              <p
                role="status"
                aria-live="polite"
                className={`text-xs tabular-nums text-ink-secondary ${hasActiveFilter ? '' : 'sr-only'}`}
              >
                Showing {filteredStories.length} of {LOCAL_STORY_SUMMARIES.length} stories
                {normalizedQuery ? ` for “${query.trim()}”` : ''}
              </p>
            </div>

            {filteredStories.length === 0 ? (
              <EmptyFilterState
                message={
                  normalizedQuery
                    ? `No local stories match “${query.trim()}” with the current filters.`
                    : 'No stories match that combination of adventure and walking time.'
                }
                resetLabel={`Show all ${LOCAL_STORY_SUMMARIES.length} stories`}
                onReset={handleResetFilters}
              />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredStories.map((story, idx) => {
                  const photo = getExploreMediaEntry(story.heroImageFile);
                  const spotted = isSpotted(story.id);
                  const comparisonPairIds = findComparisonIdsForLandmark(story.landmarkId);
                  const hasMultipleComparisonPairs = comparisonPairIds.length > 1;
                  const isLeadCard =
                    idx === 0 && filteredStories.length >= 4 && filteredStories.length % 3 === 1;
                  return (
                    <article
                      key={story.id}
                      data-lead-story={isLeadCard ? 'true' : undefined}
                      className={`relative bg-white rounded-2xl border border-border-hairline overflow-hidden shadow-card hover:shadow-floating hover:border-border-interactive transition-[border-color,box-shadow] flex flex-col group has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-blue-brick ${
                        isLeadCard ? 'sm:col-span-2 lg:col-span-3 lg:flex-row' : ''
                      }`}
                    >
                      {photo &&
                        (() => {
                          const useMatte = shouldUseExploreCardMatte(photo.variant);
                          return (
                            <div
                              data-explore-media-mode={useMatte ? 'matte' : 'cover'}
                              className={`relative w-full overflow-hidden shrink-0 ${
                                useMatte ? 'bg-surface-muted/80' : 'bg-ink-primary'
                              } ${
                                isLeadCard
                                  ? 'aspect-[4/3] lg:w-1/2 lg:aspect-auto lg:min-h-[320px]'
                                  : 'aspect-[4/3]'
                              }`}
                            >
                              <ResponsivePicture
                                file={photo.file}
                                alt={photo.alt}
                                variant={photo.variant}
                                mode={isLeadCard ? 'display' : 'thumbnail'}
                                sizes={
                                  isLeadCard
                                    ? '(min-width: 1024px) 576px, (min-width: 640px) 96vw, 96vw'
                                    : '(min-width: 1024px) 380px, (min-width: 640px) 48vw, 96vw'
                                }
                                width={photo.variant?.width ?? 640}
                                height={photo.variant?.height ?? 480}
                                loading="lazy"
                                decoding="async"
                                pictureClassName={
                                  useMatte
                                    ? 'flex items-center justify-center w-full h-full p-2'
                                    : 'block w-full h-full'
                                }
                                className={
                                  useMatte
                                    ? 'max-w-full max-h-full w-auto h-auto object-contain group-hover:scale-[1.02] transition-transform duration-300 motion-reduce:transform-none'
                                    : 'w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300 motion-reduce:transform-none'
                                }
                              />
                              {!useMatte && (
                                <div
                                  aria-hidden="true"
                                  data-testid="explore-card-scrim"
                                  className="absolute inset-x-0 bottom-0 h-20 bg-linear-to-t from-black/70 to-transparent"
                                />
                              )}
                              <span
                                className={`absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold tabular-nums ${
                                  useMatte
                                    ? 'bg-paper-bg/95 text-ink-primary border border-border-hairline shadow-card'
                                    : 'bg-black/70 text-white backdrop-blur-xs border border-white/15'
                                }`}
                              >
                                <Images
                                  className={`w-3 h-3 ${
                                    useMatte ? 'text-potteries-brick' : 'text-[#F4D39E]'
                                  }`}
                                  aria-hidden="true"
                                />
                                <span>{story.plateCount} plates</span>
                              </span>
                              {spotted && (
                                <span className="absolute top-3 right-3 inline-flex items-center px-2.5 py-1 rounded-full bg-[#3E5C45] text-white text-xs font-semibold shadow-card border border-white/25">
                                  <span>Spotted ✓</span>
                                </span>
                              )}
                              <span
                                className={`absolute bottom-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold tabular-nums ${
                                  useMatte
                                    ? 'bg-paper-bg/95 text-ink-primary border border-border-hairline shadow-card'
                                    : 'bg-black/70 text-white backdrop-blur-xs'
                                }`}
                              >
                                <Footprints
                                  className={`w-3.5 h-3.5 ${
                                    useMatte ? 'text-potteries-brick' : 'text-[#F4D39E]'
                                  }`}
                                  aria-hidden="true"
                                />
                                <span>{story.walk.shortLabel}</span>
                              </span>
                              <span
                                className={`absolute bottom-3 right-3 px-2.5 py-1 rounded-full text-xs font-semibold tabular-nums ${
                                  useMatte
                                    ? 'bg-paper-bg/95 text-ink-primary border border-border-hairline shadow-card'
                                    : 'bg-white/90 text-ink-primary'
                                }`}
                              >
                                {story.era}
                              </span>
                            </div>
                          );
                        })()}

                      <div
                        className={`flex-1 flex flex-col gap-2.5 ${
                          isLeadCard ? 'p-5 sm:p-6 lg:p-8' : 'p-4 sm:p-5'
                        }`}
                      >
                        <h3
                          className={`font-bold text-ink-primary leading-snug group-hover:text-potteries-brick transition-colors ${
                            isLeadCard ? 'text-xl sm:text-2xl' : 'text-xl'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => onOpenStory(story.id, filteredStoryIds)}
                            className="text-left cursor-pointer focus:outline-hidden after:content-[''] after:absolute after:inset-0"
                          >
                            {story.title}
                            <span className="sr-only"> — Read story</span>
                          </button>
                        </h3>
                        <p className="text-copy-secondary text-ink-secondary">{story.hook}</p>
                        <div className="mt-auto pt-3 flex flex-wrap items-center justify-between gap-2">
                          <span
                            aria-hidden="true"
                            className="inline-flex items-center gap-1.5 text-sm font-semibold text-potteries-brick"
                          >
                            <span>Read story</span>
                            <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                          </span>
                          {comparisonPairIds.length > 0 && onJumpToCompare && (
                            <div className="relative z-10 flex flex-wrap items-center gap-1.5">
                              {comparisonPairIds.map((pairId) => (
                                <button
                                  key={pairId}
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onJumpToCompare(pairId);
                                  }}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[40px] rounded-xl bg-paper-bg text-[#1F4E5F] border border-control-border hover:bg-surface-muted hover:border-[#1F4E5F] text-xs font-semibold cursor-pointer transition-colors"
                                >
                                  <Columns2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                  <span>
                                    {hasMultipleComparisonPairs
                                      ? `Compare: ${getComparisonPairLabel(pairId)}`
                                      : 'Compare Then & Now'}
                                  </span>
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          {/* Curated Archival & Local Films Strip */}
          <section
            aria-labelledby="explore-films-heading"
            className="explore-below-fold-section explore-films-section bg-white rounded-2xl border border-border-hairline p-5 sm:p-6 space-y-4 shadow-card"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-potteries-brick/10 text-potteries-brick">
                  <Film className="w-5 h-5" aria-hidden="true" />
                </span>
                <div>
                  <h2
                    id="explore-films-heading"
                    className="text-xl font-bold text-ink-primary leading-tight"
                  >
                    Watch Local &amp; Archive Films
                  </h2>
                  <p className="text-copy-secondary text-ink-secondary">
                    Vintage Potteries newsreels and local walking tours ({VIDEOS_COUNT} films)
                  </p>
                </div>
              </div>
            </div>

            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {visibleFilms.map((video) => (
                <li
                  key={video.url}
                  className="p-4 rounded-2xl bg-paper-bg border border-border-hairline hover:border-border-interactive transition-colors flex flex-col justify-between gap-2"
                >
                  <div className="space-y-1">
                    <a
                      href={video.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[24px] py-0.5 text-copy-value font-semibold text-ink-primary hover:text-potteries-brick inline-flex items-start gap-1.5 leading-snug"
                    >
                      <span>{video.title}</span>
                      <ExternalLink
                        className="w-3.5 h-3.5 shrink-0 mt-0.5 text-potteries-brick"
                        aria-hidden="true"
                      />
                      <span className="sr-only"> (opens in new tab)</span>
                    </a>
                    <p className="text-copy-secondary font-medium text-potteries-brick">
                      {video.channel}
                    </p>
                    <p className="text-copy-secondary text-ink-secondary">{video.description}</p>
                  </div>
                </li>
              ))}
            </ul>

            {VIDEOS_COUNT > FEATURED_VIDEOS.length && (
              <div className="text-center pt-1 space-y-2.5">
                {filmsLoadError && (
                  <div
                    role="alert"
                    className="mx-auto max-w-md rounded-xl border border-potteries-brick/35 bg-paper-bg px-3.5 py-2.5 text-xs text-ink-primary flex flex-wrap items-center justify-between gap-2 text-left"
                  >
                    <span>
                      Could not load the full film list. Check your connection and try again.
                    </span>
                    <button
                      type="button"
                      onClick={loadAllFilms}
                      className="inline-flex items-center px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold bg-potteries-brick text-white hover:bg-potteries-brick-hover transition-colors cursor-pointer shrink-0"
                    >
                      Retry
                    </button>
                  </div>
                )}
                <button
                  type="button"
                  disabled={isLoadingAllFilms}
                  aria-busy={isLoadingAllFilms || undefined}
                  onClick={handleToggleAllFilms}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-full bg-paper-bg text-ink-primary border border-control-border hover:bg-surface-muted disabled:opacity-60 disabled:cursor-wait text-xs font-semibold cursor-pointer"
                >
                  <span>
                    {isLoadingAllFilms
                      ? 'Loading films…'
                      : showAllFilms
                        ? 'Show fewer films'
                        : `Show all ${VIDEOS_COUNT} films`}
                  </span>
                </button>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
