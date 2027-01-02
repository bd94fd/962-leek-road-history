import { BookOpen, Compass, Map as MapIcon, MapPin } from 'lucide-react';
import { memo, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { PRIMARY_NAV_LABELS } from '../constants/navigationLabels';
import { FEATURED_STORY, STORIES_COUNT } from '../data/landingData';
import landingHeroMediaJson from '../data/landingHeroMedia.json';
import type { WalkingAdventureId } from '../data/localStoriesIndex';
import type { HistoricOverlayId } from '../data/mapRegistry';
import type { ExploreMediaEntry } from '../utils/exploreMedia';
import type { HashStoryTheme, HashWalkProximity, TabId } from '../utils/hashState';
import { shouldUseArchivalMatte } from '../utils/mediaFraming';
import { type OfflineTrailStatus, useOfflineTrailStatus } from '../utils/offlineTrailStatus';
import { useOnlineStatus } from '../utils/onlineStatus';
import { filterPublicStories, PUBLIC_HIDDEN_STORY_COUNT } from '../utils/publicVisibility';
import { createRetryableLazy } from '../utils/retryableLazy';
import type { WalkingProximityBand } from '../utils/walkingDistance';
import { ResponsivePicture } from './ResponsivePicture';
import { TabErrorBoundary } from './TabErrorBoundary';

const exploreBelowFoldLazy = createRetryableLazy(() => import('./ExploreBelowFold'));
const lookAroundYouLazy = createRetryableLazy(() => import('./LookAroundYouPanel'));

type ProximityFilter = 'all' | WalkingProximityBand;

interface ExploreTabProps {
  onSelectTab: (tab: TabId) => void;
  onStartGuidedWalk: (tourId?: string) => void;
  onJumpToMapLandmark: (
    landmarkId: string,
    mapOverrides?: { historic?: HistoricOverlayId; opacity?: number; comparisonMode?: 'fade' },
    storyId?: string
  ) => void;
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
  onClearFocus?: () => void;
  initialAdventureId?: WalkingAdventureId | null;
  selectedAdventureId?: WalkingAdventureId | null;
  onSelectAdventure?: (adventureId: WalkingAdventureId | null) => void;
  proximityFilter?: HashWalkProximity;
  onProximityFilterChange?: (band: HashWalkProximity) => void;
  themeFilter?: HashStoryTheme;
  onThemeFilterChange?: (theme: HashStoryTheme) => void;
  offlineTrailStatus?: OfflineTrailStatus;
  openLimeKilnDossierNonce?: number;
}

function ExploreBelowFoldPlaceholder() {
  return (
    <div
      data-testid="explore-below-fold-placeholder"
      aria-hidden="true"
      className="min-h-screen space-y-6 pt-2"
    >
      <div className="space-y-3">
        <div className="h-4 w-32 rounded-full bg-surface-muted" />
        <div className="h-8 w-64 max-w-full rounded-xl bg-surface-muted" />
        <div className="flex flex-wrap gap-2">
          <div className="h-10 w-24 rounded-full bg-surface-muted" />
          <div className="h-10 w-36 rounded-full bg-surface-muted" />
          <div className="h-10 w-36 rounded-full bg-surface-muted" />
        </div>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        <div className="rounded-2xl bg-surface-muted/70 border border-border-hairline h-72" />
        <div className="rounded-2xl bg-surface-muted/70 border border-border-hairline h-72" />
        <div className="rounded-2xl bg-surface-muted/70 border border-border-hairline h-72 hidden sm:block" />
      </div>
    </div>
  );
}

const ExploreTab = memo(function ExploreTab({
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
  onClearFocus,
  initialAdventureId = null,
  selectedAdventureId: controlledAdventureId,
  onSelectAdventure,
  proximityFilter: controlledProximityFilter,
  onProximityFilterChange,
  themeFilter: controlledThemeFilter,
  onThemeFilterChange,
  offlineTrailStatus: externalOfflineTrailStatus,
  openLimeKilnDossierNonce = 0,
}: ExploreTabProps) {
  const [internalSelectedAdventure, setInternalSelectedAdventure] =
    useState<WalkingAdventureId | null>(initialAdventureId);
  const [internalProximityFilter, setInternalProximityFilter] = useState<ProximityFilter>('all');
  const [internalThemeFilter, setInternalThemeFilter] = useState<HashStoryTheme>('all');
  const selectedAdventure =
    controlledAdventureId !== undefined ? controlledAdventureId : internalSelectedAdventure;
  const proximityFilter: ProximityFilter = controlledProximityFilter ?? internalProximityFilter;
  const themeFilter: HashStoryTheme = controlledThemeFilter ?? internalThemeFilter;

  const selectedAdventureRef = useRef<WalkingAdventureId | null>(selectedAdventure);
  selectedAdventureRef.current = selectedAdventure;

  const setSelectedAdventure = useCallback(
    (
      next:
        | WalkingAdventureId
        | null
        | ((prev: WalkingAdventureId | null) => WalkingAdventureId | null)
    ) => {
      const resolved = typeof next === 'function' ? next(selectedAdventureRef.current) : next;
      if (onSelectAdventure) {
        onSelectAdventure(resolved);
      } else {
        setInternalSelectedAdventure(resolved);
      }
    },
    [onSelectAdventure]
  );

  const setProximityFilter = useCallback(
    (next: ProximityFilter) => {
      if (onProximityFilterChange) {
        onProximityFilterChange(next);
      } else {
        setInternalProximityFilter(next);
      }
    },
    [onProximityFilterChange]
  );

  const setThemeFilter = useCallback(
    (next: HashStoryTheme) => {
      if (onThemeFilterChange) {
        onThemeFilterChange(next);
      } else {
        setInternalThemeFilter(next);
      }
    },
    [onThemeFilterChange]
  );

  const [belowFoldRetryTick, setBelowFoldRetryTick] = useState(0);
  const [lookAroundOpen, setLookAroundOpen] = useState(false);
  const [lookAroundRetryTick, setLookAroundRetryTick] = useState(0);
  const [trailsPassportOpen, setTrailsPassportOpen] = useState<boolean>(() =>
    Boolean(
      focusedItemId === 'family-stamp-book-heading' || initialAdventureId || controlledAdventureId
    )
  );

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

  // Sync external trail selection (e.g. from global search Walking Trails hit)
  useEffect(() => {
    if (controlledAdventureId === undefined && initialAdventureId !== undefined) {
      setInternalSelectedAdventure(initialAdventureId);
    }
  }, [controlledAdventureId, initialAdventureId]);

  const isOnline = useOnlineStatus();
  const hasInitialBelowFoldFilter = Boolean(
    initialAdventureId ||
      controlledAdventureId ||
      initialQuery ||
      proximityFilter !== 'all' ||
      themeFilter !== 'all' ||
      openLimeKilnDossierNonce > 0
  );
  const [showBelowFold, setShowBelowFold] = useState<boolean>(hasInitialBelowFoldFilter);

  useEffect(() => {
    setShowBelowFold(true);
  }, []);

  const fallbackOfflineTrailStatus = useOfflineTrailStatus();
  const resolvedOfflineTrailStatus = externalOfflineTrailStatus ?? fallbackOfflineTrailStatus;
  const heroPhoto = landingHeroMediaJson as ExploreMediaEntry;
  const heroUseMatte = shouldUseArchivalMatte(heroPhoto?.variant, 3 / 2);

  const handleStartFeaturedStory = useCallback(() => {
    void Promise.all([import('../data/localStoriesIndex'), import('../utils/storyFeedOrder')])
      .then(([{ LOCAL_STORY_SUMMARIES }, { orderStoriesForEditorialFeed }]) => {
        const ordered = orderStoriesForEditorialFeed(filterPublicStories(LOCAL_STORY_SUMMARIES));
        const leadStoryId = ordered[0]?.id ?? FEATURED_STORY.id;
        onOpenStory(
          leadStoryId,
          ordered.map((story) => story.id)
        );
      })
      .catch(() => {
        onOpenStory(FEATURED_STORY.id, [FEATURED_STORY.id]);
      });
  }, [onOpenStory]);

  return (
    <div className="space-y-3 sm:space-y-8">
      {/* Responsive Editorial Split (Desktop) / Stacked (Mobile & Tablet) Museum-Guide Hero */}
      <section
        aria-label="Featured local history stories"
        data-testid="explore-stories-hero"
        className="rounded-2xl overflow-hidden bg-card-surface border border-border-hairline shadow-card"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 lg:items-center">
          <div className="explore-hero-media hidden sm:block order-1 lg:order-2 lg:col-span-6 lg:p-5">
            <div
              data-explore-hero-media-mode={heroUseMatte ? 'matte' : 'cover'}
              className={`relative w-full aspect-[3/2] overflow-hidden border-b lg:border border-border-hairline lg:rounded-xl ${
                heroUseMatte ? 'bg-surface-muted/80' : 'bg-surface-muted'
              }`}
            >
              <ResponsivePicture
                file={heroPhoto?.file ?? FEATURED_STORY.heroImageFile}
                alt={heroPhoto?.alt ?? FEATURED_STORY.title}
                variant={heroPhoto?.variant}
                mode="display"
                sizes="(min-width: 1024px) 560px, 100vw"
                width={heroPhoto?.variant?.width ?? 1280}
                height={heroPhoto?.variant?.height ?? 850}
                decoding="sync"
                fetchPriority="high"
                pictureClassName="block w-full h-full"
                className={
                  heroUseMatte
                    ? 'w-full h-full object-contain object-center p-2'
                    : 'w-full h-full object-cover object-center'
                }
              />
            </div>
          </div>

          <div className="explore-hero-content order-2 lg:order-1 lg:col-span-6 px-3.5 py-3 sm:p-6 lg:p-8 lg:pr-4 space-y-2.5 sm:space-y-4">
            <div className="space-y-2 sm:space-y-3.5">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full bg-surface-muted text-ink-primary border border-border-hairline text-xs font-semibold">
                  <BookOpen className="w-3.5 h-3.5 text-potteries-brick" aria-hidden="true" />
                  <span>{STORIES_COUNT - PUBLIC_HIDDEN_STORY_COUNT} true local stories</span>
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1 rounded-full bg-potteries-brick text-scrim-espresso text-xs font-semibold shadow-card">
                  <MapPin className="w-3 h-3 shrink-0" aria-hidden="true" />
                  <span>{FEATURED_STORY.walkShortLabel}</span>
                </span>
              </div>

              <h2 className="font-serif text-xl sm:text-3xl lg:text-[2.35rem] font-semibold text-ink-primary leading-[1.15] tracking-tight">
                Local History Stories in Bucknall &amp; Hanley
              </h2>

              <p className="explore-hero-desc hidden sm:block text-base text-ink-secondary leading-[1.7] max-w-prose">
                Medieval monks at Hulton Abbey, a 1942 wartime bomb crater, a secret WWI poison-gas
                depot, vanished railways reclaimed by woodland, deep coal pits, and glowing steel
                furnaces—all true stories across Bucknall and the Caldon Canal.
              </p>
            </div>

            <div className="flex flex-row flex-wrap gap-2 pt-0.5 sm:pt-1">
              <button
                type="button"
                onClick={handleStartFeaturedStory}
                className="inline-flex items-center justify-center gap-1.5 sm:gap-2 px-4 sm:px-5 py-2.5 sm:py-3 min-h-[44px] sm:min-h-[48px] rounded-xl sm:rounded-2xl bg-potteries-brick text-scrim-espresso hover:bg-potteries-brick-hover text-xs sm:text-sm font-semibold transition-colors cursor-pointer shadow-card"
              >
                <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Start Reading</span>
              </button>
              <button
                type="button"
                aria-expanded={lookAroundOpen}
                onClick={() => setLookAroundOpen((prev) => !prev)}
                className="inline-flex items-center justify-center gap-1.5 sm:gap-2 px-4 sm:px-5 py-2.5 sm:py-3 min-h-[44px] sm:min-h-[48px] rounded-xl sm:rounded-2xl bg-surface-muted text-ink-primary border border-control-border hover:bg-paper-bg hover:border-potteries-brick text-xs sm:text-sm font-semibold transition-colors cursor-pointer shadow-card"
              >
                <Compass className="w-4 h-4 shrink-0 text-potteries-brick" aria-hidden="true" />
                <span>Look Around You</span>
              </button>
              <button
                type="button"
                onClick={() => onSelectTab('map')}
                className="hidden sm:inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[48px] rounded-2xl bg-paper-bg text-ink-primary border border-control-border hover:bg-surface-muted hover:border-potteries-brick text-sm font-semibold transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-potteries-brick"
              >
                <MapIcon className="w-4 h-4 shrink-0 text-potteries-brick" aria-hidden="true" />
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
      {!showBelowFold ? (
        <ExploreBelowFoldPlaceholder />
      ) : (
        (() => {
          const ExploreBelowFold = exploreBelowFoldLazy.getComponent();
          return (
            <TabErrorBoundary
              variant="compact"
              title={`Could not load ${PRIMARY_NAV_LABELS.explore}`}
              description="The local stories list could not load right now. Check your connection and try again."
              resetKey={`explore-below-fold-${belowFoldRetryTick}`}
              onRetry={() => {
                exploreBelowFoldLazy.retry();
                setBelowFoldRetryTick((prev) => prev + 1);
              }}
            >
              <Suspense key={belowFoldRetryTick} fallback={<ExploreBelowFoldPlaceholder />}>
                <ExploreBelowFold
                  selectedAdventure={selectedAdventure}
                  setSelectedAdventure={setSelectedAdventure}
                  proximityFilter={proximityFilter}
                  setProximityFilter={setProximityFilter}
                  themeFilter={themeFilter}
                  setThemeFilter={setThemeFilter}
                  initialQuery={initialQuery}
                  onQueryChange={onQueryChange}
                  focusedItemId={focusedItemId}
                  focusRequestNonce={focusRequestNonce}
                  onClearFocus={onClearFocus}
                  initialAdventureId={initialAdventureId}
                  controlledAdventureId={controlledAdventureId}
                  isOnline={isOnline}
                  offlineTrailStatus={resolvedOfflineTrailStatus}
                  onSelectTab={onSelectTab}
                  onStartGuidedWalk={onStartGuidedWalk}
                  onWalkTrailOnMap={onWalkTrailOnMap}
                  onPrintTrail={onPrintTrail}
                  isPreparingPrint={isPreparingPrint}
                  onOpenStory={onOpenStory}
                  onJumpToMapLandmark={onJumpToMapLandmark}
                  onJumpToCompare={onJumpToCompare}
                  onJumpToGalleryQuery={onJumpToGalleryQuery}
                  trailsPassportOpen={trailsPassportOpen}
                  setTrailsPassportOpen={setTrailsPassportOpen}
                  openLimeKilnDossierNonce={openLimeKilnDossierNonce}
                />
              </Suspense>
            </TabErrorBoundary>
          );
        })()
      )}
    </div>
  );
});

export default ExploreTab;
