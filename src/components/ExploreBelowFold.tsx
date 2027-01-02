import {
  ArrowRight,
  BookOpen,
  Calendar,
  Check,
  ExternalLink,
  Film,
  Images,
  MapPin,
  Pause,
  Play,
  Share2,
  ShieldAlert,
  SlidersHorizontal,
} from 'lucide-react';
import {
  Fragment,
  memo,
  type ReactNode,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  formatAudioTime,
  useAudioTourActionsOptional,
  useAudioTourPlaybackOptional,
} from '../contexts/audioTourTypes';
import { FEATURED_VIDEOS, VIDEOS_COUNT } from '../data/landingData';
import { LIME_KILN_SUMMARY } from '../data/limeKilnSummary';
import {
  LOCAL_STORY_SUMMARIES,
  type LocalStorySummary,
  WALKING_ADVENTURES_INDEX,
  type WalkingAdventureId,
} from '../data/localStoriesIndex';
import type { HistoricOverlayId } from '../data/mapRegistry';
import { STORY_THEMES, type StoryThemeFilterId } from '../data/storyThemes';
import type { VideoLink } from '../data/types';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { getExploreMediaEntry } from '../utils/exploreMedia';
import type { TabId } from '../utils/hashState';
import { shouldUseExploreCardMatte } from '../utils/mediaFraming';
import { prefersReducedMotion } from '../utils/motion';
import type { OfflineTrailStatus } from '../utils/offlineTrailStatus';
import { DISCLOSURE_REVEAL_CLASS } from '../utils/overlayPrimitives';
import { filterPublicStories } from '../utils/publicVisibility';
import { createRetryableLazy } from '../utils/retryableLazy';
import {
  matchesTokenInHaystack,
  normalizeQuery,
  normalizeSearchText,
  tokenizeQuery,
} from '../utils/searchPredicates';
import { shareStoryLink } from '../utils/shareStory';
import { orderStoriesForEditorialFeed } from '../utils/storyFeedOrder';
import { selectHistoricLayerForStory } from '../utils/storyMapLayer';
import { formatPlainDistance, type WalkingProximityBand } from '../utils/walkingDistance';
import { EmptyFilterState } from './EmptyFilterState';
import { HorizontalScrollStrip } from './HorizontalScrollStrip';
import { ResponsivePicture } from './ResponsivePicture';
import { SearchInput } from './SearchInput';
import { TabErrorBoundary } from './TabErrorBoundary';

const limeKilnSafetyDossierLazy = createRetryableLazy(() => import('./LimeKilnSafetyDossier'));

type ProximityFilter = 'all' | WalkingProximityBand;

interface AudioManifestSearchPayload {
  voices: Record<string, { label: string }>;
  tracks: Record<string, { male?: { durationSec?: number }; female?: { durationSec?: number } }>;
}

function formatAudioDurationLabel(durationSec?: number): string {
  if (!durationSec || !Number.isFinite(durationSec) || durationSec <= 0) return '';
  const totalSec = Math.round(durationSec);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return mins > 0 ? `${mins}m ${String(secs).padStart(2, '0')}s` : `${secs}s`;
}

function buildAudioSearchExtraByStoryId(
  manifest: AudioManifestSearchPayload
): ReadonlyMap<string, string> {
  const voiceLabels = Object.values(manifest.voices)
    .map((voice) => voice.label)
    .join(' ');
  const narrationKeywords = `audio narration audio tour spoken British ${voiceLabels}`;
  return new Map<string, string>(
    Object.entries(manifest.tracks)
      .filter(([key]) => key.startsWith('story:'))
      .map(([key, track]) => {
        const durationLabel = formatAudioDurationLabel(
          track.male?.durationSec ?? track.female?.durationSec
        );
        return [key.slice('story:'.length), `${narrationKeywords} ${durationLabel}`.trim()];
      })
  );
}

function buildAudioDurationMap(manifest: AudioManifestSearchPayload): ReadonlyMap<string, number> {
  const map = new Map<string, number>();
  for (const [key, track] of Object.entries(manifest.tracks)) {
    if (!key.startsWith('story:')) continue;
    const sec = track.female?.durationSec ?? track.male?.durationSec;
    if (sec && Number.isFinite(sec) && sec > 0) {
      map.set(key.slice('story:'.length), sec);
    }
  }
  return map;
}

const PROXIMITY_FILTERS: { id: ProximityFilter; label: string }[] = [
  { id: 'all', label: 'All distances' },
  { id: 'doorstep', label: 'Under 0.3 mi' },
  { id: 'short', label: '0.3–0.5 mi' },
  { id: 'adventure', label: '0.5+ mi' },
];

const ADVENTURE_BY_ID = new Map(
  WALKING_ADVENTURES_INDEX.map((adventure) => [adventure.id, adventure])
);

function matchesSummaryText(text: string, normalizedQuery: string): boolean {
  const tokens = tokenizeQuery(normalizedQuery);
  if (tokens.length === 0) return true;
  const haystack = normalizeSearchText(text);
  return tokens.every((token) => matchesTokenInHaystack(haystack, token));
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

interface ExploreBelowFoldProps {
  selectedAdventure: WalkingAdventureId | null;
  setSelectedAdventure: (
    next:
      | WalkingAdventureId
      | null
      | ((prev: WalkingAdventureId | null) => WalkingAdventureId | null)
  ) => void;
  proximityFilter: ProximityFilter;
  setProximityFilter: (next: ProximityFilter) => void;
  themeFilter?: StoryThemeFilterId;
  setThemeFilter?: (next: StoryThemeFilterId) => void;
  initialQuery: string | null;
  onQueryChange?: (query: string) => void;
  focusedItemId?: string | null;
  focusRequestNonce: number;
  onClearFocus?: () => void;
  initialAdventureId: WalkingAdventureId | null;
  controlledAdventureId?: WalkingAdventureId | null;
  isOnline: boolean;
  offlineTrailStatus: Omit<
    OfflineTrailStatus,
    | 'updateAvailableCount'
    | 'getTrailState'
    | 'hasTrailUpdate'
    | 'invalidatedTrailIds'
    | 'isRedownloadingInvalidated'
    | 'dismissInvalidatedNotice'
    | 'redownloadInvalidatedTrails'
  > &
    Partial<
      Pick<
        OfflineTrailStatus,
        | 'updateAvailableCount'
        | 'getTrailState'
        | 'hasTrailUpdate'
        | 'invalidatedTrailIds'
        | 'isRedownloadingInvalidated'
        | 'dismissInvalidatedNotice'
        | 'redownloadInvalidatedTrails'
      >
    >;
  getTrailCount?: (adventureId: WalkingAdventureId) => {
    spotted: number;
    total: number;
    completed: boolean;
  };
  isSpotted?: (storyId: string) => boolean;
  onSelectTab: (tab: TabId) => void;
  onStartGuidedWalk?: (tourId?: string) => void;
  onWalkTrailOnMap?: (trailId: WalkingAdventureId) => void;
  onPrintTrail?: (adventureId: WalkingAdventureId) => void;
  isPreparingPrint: boolean;
  onOpenStory: (storyId: string, storyIds: readonly string[]) => void;
  onJumpToMapLandmark?: (
    landmarkId: string,
    mapOverrides?: { historic?: HistoricOverlayId; opacity?: number; comparisonMode?: 'fade' },
    storyId?: string
  ) => void;
  onJumpToCompare?: (pairId: string) => void;
  onJumpToGalleryQuery?: (query: string) => void;
  passportSection?: ReactNode;
  trailsPassportOpen?: boolean;
  setTrailsPassportOpen?: (next: boolean | ((prev: boolean) => boolean)) => void;
  passportSpottedCount?: number;
  passportTotalCount?: number;
  includePrivate962?: boolean;
  openLimeKilnDossierNonce?: number;
}

interface ExploreStoryCardProps {
  story: LocalStorySummary;
  idx: number;
  isLeadCard: boolean;
  isSmUp: boolean;
  isLgUp: boolean;
  durationSec?: number;
  shareFeedbackMessage: string | null;
  onOpenStoryCard: (storyId: string) => void;
  onPlayStoryCard: (storyId: string) => void;
  onShareStoryCard: (story: LocalStorySummary) => void;
  onExploreStoryMap?: (story: LocalStorySummary, layerId: HistoricOverlayId) => void;
}

const ExploreStoryCard = memo(function ExploreStoryCard({
  story,
  idx,
  isLeadCard,
  isSmUp,
  isLgUp,
  durationSec,
  shareFeedbackMessage,
  onOpenStoryCard,
  onPlayStoryCard,
  onShareStoryCard,
  onExploreStoryMap,
}: ExploreStoryCardProps) {
  const audioPlayback = useAudioTourPlaybackOptional();
  const audioActions = useAudioTourActionsOptional();
  const photo = getExploreMediaEntry(story.heroImageFile);
  const cardFrameAspect = !isSmUp ? 4 / 3 : isLeadCard && isLgUp ? 16 / 9 : 4 / 3;
  const useMatte = photo ? shouldUseExploreCardMatte(photo.variant, cardFrameAspect) : false;
  const storyMapLayer = useMemo(
    () =>
      selectHistoricLayerForStory({
        era: story.era,
        lat: story.lat,
        lon: story.lon,
        preferredHistoricLayerId: story.preferredHistoricLayerId,
        focalMapYear: story.focalMapYear,
      }),
    [story]
  );

  const isThisStoryActive =
    audioPlayback?.activeStory?.id === story.id && Boolean(audioPlayback?.isPlaying);
  const isThisStoryPlaying = isThisStoryActive && !audioPlayback?.isPaused;
  const durationLabel = durationSec ? formatAudioTime(durationSec) : '1:15';

  return (
    <article
      data-lead-story={isLeadCard ? 'true' : undefined}
      data-testid={idx === 0 ? 'explore-first-story-card' : undefined}
      className={`relative bg-card-surface rounded-2xl border overflow-hidden shadow-card hover:shadow-floating transition-[border-color,box-shadow] flex flex-col group has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-blue-brick ${
        isThisStoryActive
          ? 'border-potteries-brick ring-1 ring-potteries-brick/25'
          : 'border-border-hairline hover:border-control-border'
      } ${isLeadCard ? 'sm:col-span-2 lg:col-span-3 lg:flex-row' : ''}`}
    >
      {photo && (
        <div
          data-explore-media-mode={useMatte ? 'matte' : 'cover'}
          className={`relative w-full overflow-hidden shrink-0 ${
            useMatte ? 'bg-surface-muted/80' : 'bg-scrim-espresso'
          } ${
            isLeadCard ? 'aspect-[4/3] lg:w-1/2 lg:aspect-auto lg:min-h-[320px]' : 'aspect-[4/3]'
          }`}
        >
          <ResponsivePicture
            file={photo.file}
            alt={photo.alt}
            variant={photo.variant}
            mode={isLeadCard && isSmUp ? 'display' : 'thumbnail'}
            sizes={
              isLeadCard
                ? '(min-width: 1024px) 576px, (min-width: 640px) calc(100vw - 48px), calc(100vw - 24px)'
                : '(min-width: 1024px) 380px, (min-width: 640px) calc(50vw - 32px), calc(100vw - 24px)'
            }
            width={photo.variant?.width ?? 640}
            height={photo.variant?.height ?? 480}
            loading={idx === 0 ? 'eager' : 'lazy'}
            decoding={idx === 0 ? 'sync' : 'async'}
            fetchPriority={idx === 0 ? 'high' : undefined}
            pictureClassName={
              useMatte
                ? 'flex items-center justify-center w-full h-full p-2'
                : 'block w-full h-full'
            }
            className={
              useMatte
                ? 'max-w-full max-h-full w-auto h-auto object-contain group-hover:scale-[1.02] transition-transform duration-300 motion-reduce:transform-none motion-reduce:transition-none'
                : 'w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300 motion-reduce:transform-none motion-reduce:transition-none'
            }
          />
          {!useMatte && (
            <>
              <div
                aria-hidden="true"
                data-testid="explore-card-scrim"
                className="absolute inset-x-0 bottom-0 h-20 bg-linear-to-t from-scrim-espresso/70 to-transparent"
              />
              <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold tabular-nums bg-scrim-espresso/70 text-white backdrop-blur-xs border border-white/15">
                <Images className="w-3 h-3 text-[#F4D39E]" aria-hidden="true" />
                <span>
                  {story.plateCount} {story.plateCount === 1 ? 'photo' : 'photos'}
                </span>
              </span>
              <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold tabular-nums bg-scrim-espresso/70 text-white backdrop-blur-xs">
                <MapPin className="w-3.5 h-3.5 text-[#F4D39E]" aria-hidden="true" />
                <span>{formatPlainDistance(story.walk.meters)}</span>
              </span>
              <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full text-xs font-semibold tabular-nums bg-scrim-espresso/85 text-ink-primary border border-white/15 backdrop-blur-xs">
                {story.era}
              </span>
            </>
          )}
        </div>
      )}

      <div
        className={`flex-1 flex flex-col gap-3 ${isLeadCard ? 'p-5 sm:p-6 lg:p-8' : 'p-4 sm:p-5'}`}
      >
        {photo && useMatte && (
          <div
            data-testid="explore-card-matte-meta"
            className="flex flex-wrap items-center justify-between gap-1.5"
          >
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold tabular-nums bg-paper-bg text-ink-primary border border-border-hairline">
                <MapPin className="w-3.5 h-3.5 text-potteries-brick" aria-hidden="true" />
                <span>{formatPlainDistance(story.walk.meters)}</span>
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold tabular-nums bg-paper-bg text-ink-primary border border-border-hairline">
                <Images className="w-3 h-3 text-potteries-brick" aria-hidden="true" />
                <span>
                  {story.plateCount} {story.plateCount === 1 ? 'photo' : 'photos'}
                </span>
              </span>
            </div>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold tabular-nums bg-paper-bg text-ink-primary border border-border-hairline">
              {story.era}
            </span>
          </div>
        )}
        <h3
          className={`font-serif font-semibold text-ink-primary leading-snug group-hover:text-potteries-brick transition-colors ${
            isLeadCard ? 'text-xl sm:text-2xl' : 'text-xl'
          }`}
        >
          <button
            type="button"
            onClick={() => onOpenStoryCard(story.id)}
            className="text-left cursor-pointer focus:outline-hidden after:content-[''] after:absolute after:inset-0"
          >
            {story.title}
            <span className="sr-only"> — Read story</span>
          </button>
        </h3>
        <p className="text-copy-secondary text-ink-secondary leading-[1.65]">{story.hook}</p>

        {/* Option C: Audio-First Story Card Controls (Play/Pause + Duration + Story-Year Map) */}
        <div className="mt-auto pt-3.5 border-t border-border-hairline flex flex-wrap items-center justify-between gap-2">
          <div className="relative z-10 flex flex-wrap items-center gap-2">
            {audioActions?.speechAvailable && (
              <button
                type="button"
                data-testid={`story-card-play-${story.id}`}
                aria-pressed={isThisStoryPlaying}
                aria-label={
                  isThisStoryPlaying
                    ? `Pause ${durationLabel}: ${story.title}`
                    : isThisStoryActive
                      ? `Resume ${durationLabel}: ${story.title}`
                      : `Listen ${durationLabel}: ${story.title}`
                }
                onClick={(e) => {
                  e.stopPropagation();
                  onPlayStoryCard(story.id);
                }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 min-h-[44px] sm:min-h-[40px] rounded-full text-xs font-semibold transition-colors cursor-pointer shadow-card ${
                  isThisStoryPlaying
                    ? 'bg-potteries-brick text-scrim-espresso ring-2 ring-potteries-brick/45 hover:bg-potteries-brick-hover'
                    : 'bg-potteries-brick text-scrim-espresso hover:bg-potteries-brick-hover'
                }`}
              >
                {isThisStoryPlaying ? (
                  <Pause className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                ) : (
                  <Play className="w-3.5 h-3.5 shrink-0 translate-x-0.5" aria-hidden="true" />
                )}
                <span>
                  {isThisStoryPlaying ? 'Pause' : isThisStoryActive ? 'Resume' : 'Listen'}
                </span>{' '}
                <span
                  data-testid={`story-card-duration-${story.id}`}
                  className="font-mono-ref tabular-nums text-scrim-espresso"
                >
                  {durationLabel}
                </span>
              </button>
            )}

            {onExploreStoryMap && (
              <button
                type="button"
                data-testid={`story-card-map-${story.id}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onExploreStoryMap(story, storyMapLayer.layerId);
                }}
                aria-label={`Explore ${story.title} on the ${storyMapLayer.yearLabel} Map`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[44px] sm:min-h-[40px] rounded-full bg-paper-bg text-ink-primary border border-control-border hover:bg-surface-muted hover:border-potteries-brick text-xs font-semibold cursor-pointer transition-colors"
              >
                <MapPin className="w-3.5 h-3.5 shrink-0 text-potteries-brick" aria-hidden="true" />
                <span>{storyMapLayer.yearLabel} Map</span>
              </button>
            )}
          </div>

          <div className="relative z-10 flex items-center gap-2">
            <button
              type="button"
              data-testid={`story-card-share-${story.id}`}
              onClick={(e) => {
                e.stopPropagation();
                onShareStoryCard(story);
              }}
              aria-label={
                shareFeedbackMessage
                  ? `${shareFeedbackMessage}: ${story.title}`
                  : `Share story: ${story.title}`
              }
              className="inline-flex items-center justify-center gap-1 min-w-[44px] min-h-[44px] sm:min-h-[40px] px-2.5 py-1.5 rounded-full bg-paper-bg text-ink-primary border border-control-border hover:bg-surface-muted hover:border-potteries-brick text-xs font-semibold cursor-pointer transition-colors"
            >
              {shareFeedbackMessage ? (
                <>
                  <Check className="w-3.5 h-3.5 shrink-0 text-[#C8E6C9]" aria-hidden="true" />
                  <span>{shareFeedbackMessage}</span>
                </>
              ) : (
                <Share2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              )}
            </button>

            <span
              aria-hidden="true"
              className="inline-flex items-center gap-1 text-xs font-semibold text-potteries-brick"
            >
              <span>Read</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform motion-reduce:transition-none" />
            </span>
          </div>
        </div>
      </div>
    </article>
  );
});

const ExploreBelowFold = memo(function ExploreBelowFold({
  selectedAdventure,
  setSelectedAdventure,
  proximityFilter,
  setProximityFilter,
  themeFilter: controlledThemeFilter,
  setThemeFilter: setControlledThemeFilter,
  initialQuery,
  onQueryChange,
  focusRequestNonce,
  initialAdventureId,
  controlledAdventureId,
  onOpenStory,
  onJumpToMapLandmark,
  includePrivate962 = false,
  openLimeKilnDossierNonce = 0,
}: ExploreBelowFoldProps) {
  const audioPlayback = useAudioTourPlaybackOptional();
  const audioActions = useAudioTourActionsOptional();
  const isSmUp = useMediaQuery('(min-width: 640px)', { defaultValue: true });
  const isLgUp = useMediaQuery('(min-width: 1024px)', { defaultValue: true });
  const [query, setQuery] = useState<string>(initialQuery ?? '');
  const [internalThemeFilter, setInternalThemeFilter] = useState<StoryThemeFilterId>('all');
  const themeFilter = controlledThemeFilter ?? internalThemeFilter;
  const setThemeFilter = setControlledThemeFilter ?? setInternalThemeFilter;
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState<boolean>(() =>
    Boolean(initialQuery || proximityFilter !== 'all')
  );
  const [fullMatcher, setFullMatcher] = useState<FullStoryMatcher | null>(null);
  const [audioDurationById, setAudioDurationById] = useState<ReadonlyMap<string, number>>(
    () => new Map()
  );
  const [showAllFilms, setShowAllFilms] = useState(false);
  const [allFilms, setAllFilms] = useState<readonly VideoLink[] | null>(null);
  const [isLoadingAllFilms, setIsLoadingAllFilms] = useState(false);
  const [filmsLoadError, setFilmsLoadError] = useState(false);
  const [sharedStoryFeedback, setSharedStoryFeedback] = useState<{
    id: string;
    message: string;
  } | null>(null);
  const isMountedRef = useRef(true);
  const storiesSectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    let active = true;
    const loadDurations = () => {
      void import('../data/audioManifest.json')
        .then((mod) => {
          if (!active) return;
          setAudioDurationById(buildAudioDurationMap(mod.default as AudioManifestSearchPayload));
        })
        .catch(() => {
          // Fallback duration label shown on cards
        });
    };

    const win =
      typeof window !== 'undefined'
        ? (window as Window & {
            requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
            cancelIdleCallback?: (handle: number) => void;
          })
        : null;

    if (win && typeof win.requestIdleCallback === 'function') {
      const idleId = win.requestIdleCallback(loadDurations, { timeout: 1500 });
      return () => {
        active = false;
        win.cancelIdleCallback?.(idleId);
      };
    }

    const timerId = window.setTimeout(loadDurations, 800);
    return () => {
      active = false;
      window.clearTimeout(timerId);
    };
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (!sharedStoryFeedback) return undefined;
    const timer = window.setTimeout(() => setSharedStoryFeedback(null), 2400);
    return () => window.clearTimeout(timer);
  }, [sharedStoryFeedback]);

  const handleShareStoryCard = useCallback(async (story: LocalStorySummary) => {
    const outcome = await shareStoryLink({
      storyId: story.id,
      title: story.title,
      hook: story.hook,
    });
    if (!isMountedRef.current) return;
    if (outcome === 'shared') {
      setSharedStoryFeedback({ id: story.id, message: 'Story shared' });
    } else if (outcome === 'copied') {
      setSharedStoryFeedback({ id: story.id, message: 'Link copied' });
    } else if (outcome === 'failed') {
      setSharedStoryFeedback({ id: story.id, message: 'Copy link from address bar' });
    }
  }, []);

  // Sync external search query (e.g. "View all in Explore" or URL #q=)
  useEffect(() => {
    setQuery(initialQuery ?? '');
  }, [initialQuery]);

  // Scroll stories section into view when navigated from global search with a query
  useEffect(() => {
    if (focusRequestNonce > 0 && (initialQuery || initialAdventureId || controlledAdventureId)) {
      storiesSectionRef.current?.scrollIntoView?.({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'start',
      });
    }
  }, [focusRequestNonce, initialQuery, initialAdventureId, controlledAdventureId]);

  const normalizedQuery = normalizeQuery(query);

  // Lazily load full localStories, searchPredicates, and audioManifest only when the user searches
  useEffect(() => {
    if (!normalizedQuery || fullMatcher) return;
    let cancelled = false;
    Promise.all([
      import('../data/localStories'),
      import('../utils/searchPredicates'),
      import('../data/audioManifest.json').catch(() => null),
    ])
      .then(([{ ENRICHED_LOCAL_STORIES }, { matchesStoryQuery }, audioManifestMod]) => {
        if (cancelled) return;
        const audioExtraByStoryId = audioManifestMod
          ? buildAudioSearchExtraByStoryId(audioManifestMod.default as AudioManifestSearchPayload)
          : new Map<string, string>();
        const matcher: FullStoryMatcher = (q: string) =>
          new Set(
            ENRICHED_LOCAL_STORIES.filter((story) =>
              matchesStoryQuery(
                story,
                q,
                ADVENTURE_BY_ID.get(story.adventureId),
                audioExtraByStoryId.get(story.id)
              )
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

  const matchedStoryIds = useMemo(() => {
    if (!normalizedQuery || !fullMatcher) return null;
    return fullMatcher(normalizedQuery);
  }, [normalizedQuery, fullMatcher]);

  const visibleStories = useMemo(
    () => filterPublicStories(LOCAL_STORY_SUMMARIES, includePrivate962),
    [includePrivate962]
  );

  const filteredStories = useMemo(() => {
    const matching = visibleStories.filter((story) => {
      if (selectedAdventure && story.adventureId !== selectedAdventure) return false;
      if (themeFilter !== 'all' && !story.themeIds.includes(themeFilter)) return false;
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
    return selectedAdventure ? matching : orderStoriesForEditorialFeed(matching);
  }, [
    visibleStories,
    selectedAdventure,
    themeFilter,
    proximityFilter,
    normalizedQuery,
    matchedStoryIds,
  ]);

  const filteredStoryIds = useMemo(
    () => filteredStories.map((story) => story.id),
    [filteredStories]
  );
  const filteredStoryIdsRef = useRef<readonly string[]>(filteredStoryIds);
  filteredStoryIdsRef.current = filteredStoryIds;

  const handleOpenStoryCard = useCallback(
    (storyId: string) => {
      onOpenStory(storyId, filteredStoryIdsRef.current);
    },
    [onOpenStory]
  );

  const handlePlayStoryCard = useCallback(
    (storyId: string) => {
      if (!audioActions?.speechAvailable) return;
      if (audioPlayback?.activeStory?.id === storyId && audioPlayback.isPlaying) {
        audioActions.toggleMiniPlayPause();
        return;
      }
      void audioActions.playStoryById(storyId, filteredStoryIdsRef.current);
    },
    [audioActions, audioPlayback?.activeStory?.id, audioPlayback?.isPlaying]
  );

  const handleExploreStoryMap = useCallback(
    (story: LocalStorySummary, layerId: HistoricOverlayId) => {
      onJumpToMapLandmark?.(
        story.landmarkId,
        { historic: layerId, opacity: 85, comparisonMode: 'fade' },
        story.id
      );
    },
    [onJumpToMapLandmark]
  );

  const activeAdventureObj = selectedAdventure
    ? (ADVENTURE_BY_ID.get(selectedAdventure) ?? null)
    : null;

  const hasActiveFilter = Boolean(
    selectedAdventure || themeFilter !== 'all' || proximityFilter !== 'all' || normalizedQuery
  );

  const handleQueryChange = (next: string) => {
    setQuery(next);
    onQueryChange?.(next);
  };

  const handleResetFilters = () => {
    setSelectedAdventure(null);
    setThemeFilter('all');
    setProximityFilter('all');
    setQuery('');
    onQueryChange?.('');
  };

  const visibleFilms = showAllFilms && allFilms ? allFilms : FEATURED_VIDEOS;
  const showMobileSearchAndProximity =
    mobileFiltersOpen || Boolean(normalizedQuery) || proximityFilter !== 'all';
  const [limeKilnDossierOpen, setLimeKilnDossierOpen] = useState(
    () => openLimeKilnDossierNonce > 0
  );
  const [limeKilnDossierRetryTick, setLimeKilnDossierRetryTick] = useState(0);
  const limeKilnSpotlightRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (openLimeKilnDossierNonce <= 0) return;
    setLimeKilnDossierOpen(true);
    limeKilnSpotlightRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
  }, [openLimeKilnDossierNonce]);

  const handleOpenLimeKilnStory = useCallback(() => {
    const publicIds = filterPublicStories(LOCAL_STORY_SUMMARIES).map((s) => s.id);
    onOpenStory(LIME_KILN_SUMMARY.storyId, publicIds);
  }, [onOpenStory]);

  const handleJumpToLimeKilnMap = useCallback(() => {
    onJumpToMapLandmark?.(LIME_KILN_SUMMARY.landmarkId, {
      historic: 'nls-6inch',
      opacity: 85,
      comparisonMode: 'fade',
    });
  }, [onJumpToMapLandmark]);

  const placeSpotlightAfterFirstStory = !isSmUp && filteredStories.length > 0;

  const limeKilnSpotlightBlock = (
    <>
      {/* Prominent Lime Kiln Junction Road-Safety Research Feature Spotlight */}
      <section
        ref={limeKilnSpotlightRef}
        aria-labelledby="lime-kiln-spotlight-heading"
        data-testid="lime-kiln-spotlight-card"
        className="lime-kiln-spotlight-card rounded-2xl bg-card-surface border border-potteries-brick/45 shadow-card p-3.5 sm:p-6 space-y-2.5 sm:space-y-4"
      >
        <div className="flex flex-wrap items-start justify-between gap-2 sm:gap-3">
          <div className="space-y-1 sm:space-y-1.5 max-w-3xl">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-xs font-semibold">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 sm:py-1 rounded-full bg-potteries-brick text-scrim-espresso">
                <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Road-Safety Research Feature</span>
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 sm:py-1 rounded-full bg-surface-muted text-ink-secondary border border-border-hairline">
                <Calendar className="w-3 h-3 text-potteries-brick" aria-hidden="true" />
                <span>Last researched: {LIME_KILN_SUMMARY.lastResearchedLabel}</span>
              </span>
            </div>

            <h2
              id="lime-kiln-spotlight-heading"
              className="font-serif text-lg sm:text-2xl font-semibold text-ink-primary leading-tight"
            >
              Lime Kiln Junction Road-Safety Dossier (A52 &times; A5009 &times; A5008)
            </h2>

            <p className="lime-kiln-spotlight-summary text-xs sm:text-sm text-ink-secondary leading-relaxed">
              <strong className="text-ink-primary">
                {LIME_KILN_SUMMARY.documentedIncidents} documented incidents
              </strong>{' '}
              within {LIME_KILN_SUMMARY.radiusMetres}m ({LIME_KILN_SUMMARY.stats19Collisions}{' '}
              official DfT STATS19 injury collisions, {LIME_KILN_SUMMARY.stats19Casualties}{' '}
              casualties, 1979&ndash;mid-2026 provisional;{' '}
              {LIME_KILN_SUMMARY.corroboratedPressIncidents} corroborated press;{' '}
              {LIME_KILN_SUMMARY.unverifiedLeads} unverified{' '}
              {Number(LIME_KILN_SUMMARY.unverifiedLeads) === 1 ? 'lead' : 'leads'}).{' '}
              <strong className="text-potteries-brick">True lifetime total: Unknown</strong> &mdash;
              official figures omit damage-only shunts, unreported crashes, and individual pre-1979
              incidents.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            aria-expanded={limeKilnDossierOpen}
            onClick={() => setLimeKilnDossierOpen((prev) => !prev)}
            className="inline-flex items-center justify-center gap-2 px-3.5 sm:px-4 py-2 sm:py-2.5 min-h-[44px] rounded-xl bg-potteries-brick text-scrim-espresso hover:bg-potteries-brick-hover text-xs sm:text-sm font-semibold transition-colors cursor-pointer shadow-card"
          >
            <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              {limeKilnDossierOpen
                ? 'Hide Interactive Road-Safety Dossier'
                : 'Open Interactive Road-Safety Dossier'}
            </span>
          </button>
          <button
            type="button"
            onClick={handleOpenLimeKilnStory}
            className="inline-flex items-center justify-center gap-2 px-3.5 sm:px-4 py-2 sm:py-2.5 min-h-[44px] rounded-xl bg-surface-muted text-ink-primary border border-control-border hover:border-potteries-brick text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
          >
            <BookOpen className="w-4 h-4 shrink-0 text-potteries-brick" aria-hidden="true" />
            <span>Read the Lime Kiln Story</span>
          </button>
          <button
            type="button"
            onClick={handleJumpToLimeKilnMap}
            className="inline-flex items-center justify-center gap-2 px-3.5 sm:px-4 py-2 sm:py-2.5 min-h-[44px] rounded-xl bg-paper-bg text-ink-primary border border-control-border hover:border-potteries-brick text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
          >
            <MapPin className="w-4 h-4 shrink-0 text-potteries-brick" aria-hidden="true" />
            <span>View Junction on Map</span>
          </button>
        </div>
      </section>

      {limeKilnDossierOpen &&
        (() => {
          const LimeKilnSafetyDossier = limeKilnSafetyDossierLazy.getComponent();
          return (
            <TabErrorBoundary
              variant="compact"
              title="Could not load Lime Kiln Road-Safety Dossier"
              description="Try again to open the interactive incident map, charts, and source register."
              resetKey={`lime-kiln-dossier-${limeKilnDossierRetryTick}`}
              onRetry={() => {
                limeKilnSafetyDossierLazy.retry();
                setLimeKilnDossierRetryTick((prev) => prev + 1);
              }}
            >
              <Suspense
                key={limeKilnDossierRetryTick}
                fallback={
                  <div className="rounded-2xl bg-surface-muted border border-border-hairline p-5 text-sm text-ink-secondary">
                    Loading interactive Lime Kiln Junction Road-Safety Dossier…
                  </div>
                }
              >
                <LimeKilnSafetyDossier
                  onClose={() => setLimeKilnDossierOpen(false)}
                  onReadStory={handleOpenLimeKilnStory}
                  onJumpToMainMap={handleJumpToLimeKilnMap}
                />
              </Suspense>
            </TabErrorBoundary>
          );
        })()}
    </>
  );

  return (
    <>
      {!placeSpotlightAfterFirstStory && limeKilnSpotlightBlock}

      {/* Photo-Forward Local Stories Feed (First below compact Hero) */}
      <section
        ref={storiesSectionRef}
        aria-labelledby="local-stories-heading"
        className="explore-below-fold-section explore-stories-section scroll-mt-20 space-y-2.5 sm:space-y-4"
      >
        <div className="flex flex-wrap items-center sm:items-end justify-between gap-2 sm:gap-3">
          <div className="min-w-0">
            <h2
              id="local-stories-heading"
              className="text-lg sm:text-[1.7rem] font-bold text-ink-primary leading-tight"
            >
              {activeAdventureObj ? activeAdventureObj.shortTitle : 'Local History Stories'}
            </h2>
            <p className="hidden sm:block text-copy-secondary text-ink-secondary mt-0.5">
              {activeAdventureObj
                ? activeAdventureObj.description
                : 'Listen to Midlands narrated stories right from the feed, read the full story, or jump straight to its historic map year.'}
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              aria-expanded={showMobileSearchAndProximity}
              aria-controls="explore-mobile-filters"
              onClick={() => setMobileFiltersOpen((prev) => !prev)}
              className={`sm:hidden inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-full text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                showMobileSearchAndProximity
                  ? 'bg-potteries-brick text-scrim-espresso border-potteries-brick'
                  : 'bg-card-surface text-ink-primary border-control-border hover:bg-surface-muted'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Filter</span>
            </button>
          </div>
        </div>

        {/* Local Theme Pills for Quick Scanning */}
        <HorizontalScrollStrip
          activeKey={themeFilter}
          surfaceColor="#171614"
          mobileControls="fade-only"
          nudgeLabel="story theme filters"
        >
          {/* biome-ignore lint/a11y/useSemanticElements: flex button toggle group uses ARIA group instead of fieldset */}
          <div
            className="flex flex-nowrap sm:flex-wrap gap-1.5 pb-0.5 w-max sm:w-auto"
            role="group"
            aria-label="Filter stories by local theme"
          >
            {STORY_THEMES.map((theme) => {
              const active = themeFilter === theme.id;
              return (
                <button
                  key={theme.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setThemeFilter(theme.id)}
                  className={`shrink-0 px-3.5 py-2 min-h-[44px] sm:min-h-[40px] rounded-full text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-potteries-brick text-scrim-espresso border-potteries-brick'
                      : 'bg-card-surface text-ink-primary border-control-border hover:bg-surface-muted'
                  }`}
                >
                  {theme.label}
                </button>
              );
            })}
          </div>
        </HorizontalScrollStrip>

        {/* Distance & Search Bar (always visible on sm+, expandable via Filter button on mobile) */}
        <div
          id="explore-mobile-filters"
          className={`${showMobileSearchAndProximity ? `${DISCLOSURE_REVEAL_CLASS} flex` : 'hidden sm:flex'} flex-col gap-2.5`}
        >
          <HorizontalScrollStrip
            activeKey={proximityFilter}
            surfaceColor="#171614"
            mobileControls="fade-only"
            nudgeLabel="distance filters"
          >
            {/* biome-ignore lint/a11y/useSemanticElements: flex button toggle group uses ARIA group instead of fieldset */}
            <div
              className="flex flex-nowrap sm:flex-wrap gap-1.5 pb-0.5 shrink-0 w-max sm:w-auto"
              role="group"
              aria-label="Filter stories by distance"
            >
              {PROXIMITY_FILTERS.map((filter) => {
                const active = proximityFilter === filter.id;
                return (
                  <button
                    key={filter.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setProximityFilter(filter.id)}
                    className={`shrink-0 px-3.5 py-2 min-h-[44px] sm:min-h-[40px] rounded-full text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-potteries-brick text-scrim-espresso border-potteries-brick'
                        : 'bg-card-surface text-ink-primary border-control-border hover:bg-surface-muted'
                    }`}
                  >
                    {filter.label}
                  </button>
                );
              })}
            </div>
          </HorizontalScrollStrip>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <SearchInput
              id="explore-story-search"
              value={query}
              onChange={handleQueryChange}
              label="Search local stories"
              placeholder="Search stories, places, or eras…"
              clearLabel="Clear local stories search"
              widthClass="sm:max-w-md"
              variant="editorial"
            />
            <p
              role="status"
              aria-live="polite"
              className={`text-xs tabular-nums text-ink-secondary ${hasActiveFilter ? '' : 'sr-only'}`}
            >
              Showing {filteredStories.length} of {visibleStories.length} stories
              {normalizedQuery ? ` for “${query.trim()}”` : ''}
            </p>
          </div>
        </div>

        {filteredStories.length === 0 ? (
          <EmptyFilterState
            message={
              normalizedQuery
                ? `No local stories match “${query.trim()}” with the current filters.`
                : 'No stories match that combination of theme and distance.'
            }
            resetLabel={`Show all ${visibleStories.length} stories`}
            onReset={handleResetFilters}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredStories.map((story, idx) => {
              const isLeadCard =
                idx === 0 && filteredStories.length >= 4 && filteredStories.length % 3 === 1;
              return (
                <Fragment key={story.id}>
                  <ExploreStoryCard
                    story={story}
                    idx={idx}
                    isLeadCard={isLeadCard}
                    isSmUp={isSmUp}
                    isLgUp={isLgUp}
                    durationSec={audioDurationById.get(story.id)}
                    shareFeedbackMessage={
                      sharedStoryFeedback?.id === story.id ? sharedStoryFeedback.message : null
                    }
                    onOpenStoryCard={handleOpenStoryCard}
                    onPlayStoryCard={handlePlayStoryCard}
                    onShareStoryCard={handleShareStoryCard}
                    onExploreStoryMap={onJumpToMapLandmark ? handleExploreStoryMap : undefined}
                  />
                  {placeSpotlightAfterFirstStory && idx === 0 && (
                    <div className="col-span-1 space-y-3">{limeKilnSpotlightBlock}</div>
                  )}
                </Fragment>
              );
            })}
          </div>
        )}
      </section>

      {/* Curated Archival & Local Films Strip */}
      <section
        aria-labelledby="explore-films-heading"
        className="explore-below-fold-section explore-films-section bg-card-surface rounded-2xl border border-border-hairline p-5 sm:p-6 space-y-4 shadow-card"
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
                Vintage Potteries newsreels and local history films ({VIDEOS_COUNT} films)
              </p>
            </div>
          </div>
        </div>

        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {visibleFilms.map((video) => (
            <li
              key={video.url}
              className="p-4 rounded-2xl bg-paper-bg border border-border-hairline hover:border-control-border transition-colors flex flex-col justify-between gap-2"
            >
              <div className="space-y-1">
                <a
                  href={video.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] sm:min-h-[24px] py-2 sm:py-0.5 text-copy-value font-semibold text-ink-primary hover:text-potteries-brick inline-flex items-center gap-1.5 leading-snug"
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
                <span>Could not load the full film list. Check your connection and try again.</span>
                <button
                  type="button"
                  onClick={loadAllFilms}
                  className="inline-flex items-center px-3 py-1.5 min-h-[44px] rounded-lg text-xs font-semibold bg-potteries-brick text-scrim-espresso hover:bg-potteries-brick-hover transition-colors cursor-pointer shrink-0"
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
  );
});

export default ExploreBelowFold;
