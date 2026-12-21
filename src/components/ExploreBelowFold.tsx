import {
  ArrowRight,
  Check,
  ChevronDown,
  Columns2,
  Compass,
  Download,
  Ellipsis,
  ExternalLink,
  Film,
  Footprints,
  Images,
  Pause,
  Play,
  Printer,
  RotateCw,
  Share2,
  SlidersHorizontal,
  Volume2,
  WifiOff,
  X,
} from 'lucide-react';
import { memo, type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  useAudioTourActionsOptional,
  useAudioTourPlaybackOptional,
} from '../contexts/audioTourTypes';
import { findComparisonIdsForStory, getComparisonPairLabel } from '../data/comparisonPairsIndex';
import { FEATURED_VIDEOS, VIDEOS_COUNT } from '../data/landingData';
import { LOCAL_GLOSSARY_TERMS } from '../data/localGlossary';
import {
  getStorySummariesForAdventure,
  LOCAL_STORY_SUMMARIES,
  type LocalStorySummary,
  WALKING_ADVENTURES_INDEX,
  type WalkingAdventureId,
} from '../data/localStoriesIndex';
import { STORY_THEMES, type StoryThemeFilterId } from '../data/storyThemes';
import type { VideoLink } from '../data/types';
import { WALKTHROUGH_SUMMARIES, type WalkthroughSummary } from '../data/walkthroughsIndex';
import { useActionMenu } from '../hooks/useActionMenu';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { getExploreMediaEntry } from '../utils/exploreMedia';
import type { TabId } from '../utils/hashState';
import { shouldUseExploreCardMatte } from '../utils/mediaFraming';
import { prefersReducedMotion } from '../utils/motion';
import type { OfflineTrailStatus } from '../utils/offlineTrailStatus';
import { DISCLOSURE_REVEAL_CLASS, getRotatingChevronClass } from '../utils/overlayPrimitives';
import {
  matchesTokenInHaystack,
  normalizeQuery,
  normalizeSearchText,
  tokenizeQuery,
} from '../utils/searchPredicates';
import { shareStoryLink } from '../utils/shareStory';
import {
  buildMultiStopWalkingDirectionsUrl,
  buildWalkingDirectionsUrl,
} from '../utils/walkingDirectionsUrl';
import type { WalkingProximityBand } from '../utils/walkingDistance';
import { useWalkPassport } from '../utils/walkPassport';
import { EmptyFilterState } from './EmptyFilterState';
import { ExplorePassportSection } from './ExplorePassportSection';
import { HorizontalScrollStrip } from './HorizontalScrollStrip';
import { ResponsivePicture } from './ResponsivePicture';
import { SearchInput } from './SearchInput';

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

function StoryCompareMenu({
  storyId,
  storyTitle,
  pairIds,
  onJumpToCompare,
}: {
  storyId: string;
  storyTitle: string;
  pairIds: readonly string[];
  onJumpToCompare: (pairId: string) => void;
}) {
  const {
    open,
    containerRef,
    triggerRef,
    menuRef,
    closeMenu,
    toggleMenu,
    handleTriggerKeyDown,
    handleMenuKeyDown,
  } = useActionMenu();
  const menuId = `story-compare-menu-${storyId}`;

  return (
    <div ref={containerRef} className="relative z-20">
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={`Compare (${pairIds.length}) Then & Now views for ${storyTitle}`}
        onClick={(e) => {
          e.stopPropagation();
          toggleMenu();
        }}
        onKeyDown={(e) => {
          e.stopPropagation();
          handleTriggerKeyDown(e);
        }}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[44px] sm:min-h-[40px] rounded-xl bg-paper-bg text-[#1F4E5F] border border-control-border hover:bg-surface-muted hover:border-[#1F4E5F] text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap"
      >
        <Columns2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>{`Compare (${pairIds.length})`}</span>
        <ChevronDown className={getRotatingChevronClass(open, 'w-3.5 h-3.5')} aria-hidden="true" />
      </button>
      {open && (
        <div
          ref={menuRef}
          id={menuId}
          role="menu"
          aria-label={`Then & Now comparisons for ${storyTitle}`}
          onKeyDown={(e) => {
            e.stopPropagation();
            handleMenuKeyDown(e);
          }}
          className="popover-reveal-up absolute right-0 bottom-full mb-1.5 w-60 max-w-[calc(100vw-3rem)] rounded-xl bg-white border border-control-border shadow-floating p-1.5 space-y-1 z-30"
        >
          {pairIds.map((pairId) => (
            <button
              key={pairId}
              type="button"
              role="menuitem"
              tabIndex={-1}
              onClick={(e) => {
                e.stopPropagation();
                closeMenu(false);
                onJumpToCompare(pairId);
              }}
              className="w-full flex items-center gap-2 px-2.5 py-2 min-h-[36px] rounded-lg text-left text-xs font-semibold text-[#1F4E5F] hover:bg-paper-bg cursor-pointer transition-colors"
            >
              <Columns2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{getComparisonPairLabel(pairId)}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

const PROXIMITY_FILTERS: { id: ProximityFilter; label: string }[] = [
  { id: 'all', label: 'All walks' },
  { id: 'doorstep', label: 'Under 5 min' },
  { id: 'short', label: '5–10 min' },
  { id: 'adventure', label: '10+ min' },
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
    format: 'gpx' | 'geojson' | 'kml'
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
        <Ellipsis className="w-4 h-4 shrink-0" aria-hidden="true" />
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
              <button
                type="button"
                role="menuitem"
                tabIndex={-1}
                onClick={() => {
                  closeMenu(true);
                  void onDownloadWalkthrough(walkthrough, 'kml');
                }}
                className="w-full flex items-center gap-2 px-2.5 py-2 min-h-[36px] rounded-lg text-xs font-medium text-ink-primary hover:bg-surface-muted transition-colors cursor-pointer text-left"
              >
                <Download className="w-3.5 h-3.5 text-blue-brick shrink-0" aria-hidden="true" />
                <span>Download Google Earth (KML)</span>
                <span className="sr-only"> — {adventureTitle}</span>
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}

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
  onJumpToCompare?: (pairId: string) => void;
  onJumpToGalleryQuery?: (query: string) => void;
  passportSection?: ReactNode;
  trailsPassportOpen?: boolean;
  setTrailsPassportOpen?: (next: boolean | ((prev: boolean) => boolean)) => void;
  passportSpottedCount?: number;
  passportTotalCount?: number;
}

interface QuickAudioTourButtonProps {
  adventureId: WalkingAdventureId;
}

const QuickAudioTourButton = memo(function QuickAudioTourButton({
  adventureId,
}: QuickAudioTourButtonProps) {
  const audioPlayback = useAudioTourPlaybackOptional();
  const audioActions = useAudioTourActionsOptional();
  if (!audioActions?.speechAvailable || !audioPlayback) return null;

  const primaryStories = getStorySummariesForAdventure(adventureId);
  const primaryStoryIds = primaryStories.map((s) => s.id);
  const isQuickActive =
    audioPlayback.activeStory?.adventureId === adventureId && audioPlayback.isPlaying;
  const isQuickPlaying = isQuickActive && !audioPlayback.isPaused;

  return (
    <button
      type="button"
      data-testid="quick-start-audio-tour"
      aria-pressed={isQuickActive}
      onClick={() => {
        if (isQuickActive) {
          audioActions.toggleMiniPlayPause();
          return;
        }
        if (primaryStoryIds.length === 0) return;
        audioActions.setAutoAdvance(true);
        void audioActions.playStoryById(primaryStoryIds[0], primaryStoryIds);
      }}
      className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
        isQuickActive
          ? 'bg-ink-primary text-white border-ink-primary hover:bg-potteries-brick'
          : 'bg-potteries-brick text-white border-potteries-brick hover:bg-potteries-brick-hover'
      }`}
    >
      {isQuickPlaying ? (
        <Pause className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      ) : isQuickActive ? (
        <Play className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      ) : (
        <Volume2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      )}
      <span>
        {isQuickPlaying
          ? 'Pause Audio Tour'
          : isQuickActive
            ? 'Resume Audio Tour'
            : 'Start Audio Tour'}
      </span>
    </button>
  );
});

interface TrailAudioTourButtonProps {
  adventureId: WalkingAdventureId;
  adventureTitle: string;
}

const TrailAudioTourButton = memo(function TrailAudioTourButton({
  adventureId,
  adventureTitle,
}: TrailAudioTourButtonProps) {
  const audioPlayback = useAudioTourPlaybackOptional();
  const audioActions = useAudioTourActionsOptional();
  if (!audioActions?.speechAvailable || !audioPlayback) return null;

  const adventureStories = getStorySummariesForAdventure(adventureId);
  const adventureStoryIds = adventureStories.map((s) => s.id);
  const isThisAdventureActive =
    audioPlayback.activeStory?.adventureId === adventureId && audioPlayback.isPlaying;
  const isThisAdventurePlaying = isThisAdventureActive && !audioPlayback.isPaused;

  return (
    <button
      type="button"
      data-testid={`start-audio-tour-${adventureId}`}
      aria-pressed={isThisAdventureActive}
      onClick={() => {
        if (isThisAdventureActive) {
          audioActions.toggleMiniPlayPause();
          return;
        }
        if (adventureStoryIds.length === 0) return;
        audioActions.setAutoAdvance(true);
        void audioActions.playStoryById(adventureStoryIds[0], adventureStoryIds);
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
      <span className="sr-only"> — {adventureTitle}</span>
    </button>
  );
});

interface ExploreStoryCardProps {
  story: LocalStorySummary;
  idx: number;
  isLeadCard: boolean;
  isSmUp: boolean;
  isLgUp: boolean;
  spotted: boolean;
  shareFeedbackMessage: string | null;
  onOpenStoryCard: (storyId: string) => void;
  onShareStoryCard: (story: LocalStorySummary) => void;
  onJumpToGalleryQuery?: (query: string) => void;
  onJumpToCompare?: (pairId: string) => void;
}

const ExploreStoryCard = memo(function ExploreStoryCard({
  story,
  idx,
  isLeadCard,
  isSmUp,
  isLgUp,
  spotted,
  shareFeedbackMessage,
  onOpenStoryCard,
  onShareStoryCard,
  onJumpToGalleryQuery,
  onJumpToCompare,
}: ExploreStoryCardProps) {
  const photo = getExploreMediaEntry(story.heroImageFile);
  const cardFrameAspect = !isSmUp ? 16 / 9 : isLeadCard && isLgUp ? 16 / 9 : 4 / 3;
  const useMatte = photo ? shouldUseExploreCardMatte(photo.variant, cardFrameAspect) : false;
  const comparisonPairIds = findComparisonIdsForStory(story.id, story.landmarkId);
  const hasMultipleComparisonPairs = comparisonPairIds.length > 1;

  return (
    <article
      data-lead-story={isLeadCard ? 'true' : undefined}
      data-testid={idx === 0 ? 'explore-first-story-card' : undefined}
      className={`relative bg-white rounded-2xl border border-border-hairline overflow-hidden shadow-card hover:shadow-floating hover:border-control-border transition-[border-color,box-shadow] flex flex-col group has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-blue-brick ${
        isLeadCard ? 'sm:col-span-2 lg:col-span-3 lg:flex-row' : ''
      }`}
    >
      {photo && (
        <div
          data-explore-media-mode={useMatte ? 'matte' : 'cover'}
          className={`relative w-full overflow-hidden shrink-0 ${
            useMatte ? 'bg-surface-muted/80' : 'bg-ink-primary'
          } ${
            isLeadCard
              ? 'aspect-[16/9] sm:aspect-[4/3] lg:w-1/2 lg:aspect-auto lg:min-h-[320px]'
              : 'aspect-[16/9] sm:aspect-[4/3]'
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
              {spotted && (
                <span className="absolute top-3 right-3 inline-flex items-center px-2.5 py-1 rounded-full bg-[#3E5C45] text-white text-xs font-semibold shadow-card border border-white/25">
                  <span>Spotted ✓</span>
                </span>
              )}
              <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold tabular-nums bg-scrim-espresso/70 text-white backdrop-blur-xs">
                <Footprints className="w-3.5 h-3.5 text-[#F4D39E]" aria-hidden="true" />
                <span>{story.walk.shortLabel}</span>
              </span>
              <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full text-xs font-semibold tabular-nums bg-white/90 text-ink-primary">
                {story.era}
              </span>
            </>
          )}
        </div>
      )}

      <div
        className={`flex-1 flex flex-col gap-2.5 ${
          isLeadCard ? 'p-5 sm:p-6 lg:p-8' : 'p-4 sm:p-5'
        }`}
      >
        {photo && useMatte && (
          <div
            data-testid="explore-card-matte-meta"
            className="flex flex-wrap items-center justify-between gap-1.5"
          >
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold tabular-nums bg-paper-bg text-ink-primary border border-border-hairline">
                <Footprints className="w-3.5 h-3.5 text-potteries-brick" aria-hidden="true" />
                <span>{story.walk.shortLabel}</span>
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold tabular-nums bg-paper-bg text-ink-primary border border-border-hairline">
                <Images className="w-3 h-3 text-potteries-brick" aria-hidden="true" />
                <span>
                  {story.plateCount} {story.plateCount === 1 ? 'photo' : 'photos'}
                </span>
              </span>
              {spotted && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#3E5C45] text-white text-xs font-semibold">
                  <span>Spotted ✓</span>
                </span>
              )}
            </div>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold tabular-nums bg-paper-bg text-ink-primary border border-border-hairline">
              {story.era}
            </span>
          </div>
        )}
        <h3
          className={`font-bold text-ink-primary leading-snug group-hover:text-potteries-brick transition-colors ${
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
        <p className="text-copy-secondary text-ink-secondary">{story.hook}</p>
        <div className="mt-auto pt-3 flex flex-wrap items-center justify-between gap-2">
          <span
            aria-hidden="true"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-potteries-brick"
          >
            <span>Read story</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform motion-reduce:transition-none" />
          </span>
          <div className="relative z-10 flex flex-wrap items-center gap-1.5">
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
              className="inline-flex items-center justify-center gap-1.5 min-w-[44px] min-h-[44px] sm:min-h-[40px] px-3 py-1.5 rounded-xl bg-paper-bg text-ink-primary border border-control-border hover:bg-surface-muted hover:border-potteries-brick text-xs font-semibold cursor-pointer transition-colors"
            >
              {shareFeedbackMessage ? (
                <>
                  <Check className="w-3.5 h-3.5 shrink-0 text-[#3E5C45]" aria-hidden="true" />
                  <span>{shareFeedbackMessage}</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Share</span>
                </>
              )}
            </button>
            {onJumpToGalleryQuery && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onJumpToGalleryQuery(story.galleryQuery);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[44px] sm:min-h-[40px] rounded-xl bg-paper-bg text-ink-primary border border-control-border hover:bg-surface-muted hover:border-potteries-brick text-xs font-semibold cursor-pointer transition-colors"
              >
                <Images className="w-3.5 h-3.5 shrink-0 text-potteries-brick" aria-hidden="true" />
                <span>See all nearby photos</span>
                <span className="sr-only"> for {story.title}</span>
              </button>
            )}
            {comparisonPairIds.length > 0 &&
              onJumpToCompare &&
              (hasMultipleComparisonPairs ? (
                <StoryCompareMenu
                  storyId={story.id}
                  storyTitle={story.title}
                  pairIds={comparisonPairIds}
                  onJumpToCompare={onJumpToCompare}
                />
              ) : (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onJumpToCompare(comparisonPairIds[0]);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[44px] sm:min-h-[40px] rounded-xl bg-paper-bg text-[#1F4E5F] border border-control-border hover:bg-surface-muted hover:border-[#1F4E5F] text-xs font-semibold cursor-pointer transition-colors"
                >
                  <Columns2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Compare Then &amp; Now</span>
                </button>
              ))}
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
  focusedItemId = null,
  focusRequestNonce,
  onClearFocus,
  initialAdventureId,
  controlledAdventureId,
  isOnline,
  offlineTrailStatus,
  getTrailCount: externalGetTrailCount,
  isSpotted: externalIsSpotted,
  onSelectTab,
  onStartGuidedWalk,
  onWalkTrailOnMap,
  onPrintTrail,
  isPreparingPrint,
  onOpenStory,
  onJumpToCompare,
  onJumpToGalleryQuery,
  passportSection,
  trailsPassportOpen: controlledTrailsPassportOpen,
  setTrailsPassportOpen: setControlledTrailsPassportOpen,
  passportSpottedCount: externalPassportSpottedCount,
  passportTotalCount: externalPassportTotalCount,
}: ExploreBelowFoldProps) {
  const {
    spottedIds,
    isSpotted: hookIsSpotted,
    allWalkthroughSpottedCount,
    totalWalkthroughStampCount,
    trailProgress,
    walkthroughProgress,
    getTrailCount: hookGetTrailCount,
    resetPassport,
    restorePassport,
  } = useWalkPassport();
  const getTrailCount = externalGetTrailCount ?? hookGetTrailCount;
  const isSpotted = externalIsSpotted ?? hookIsSpotted;
  const passportSpottedCount = externalPassportSpottedCount ?? allWalkthroughSpottedCount;
  const passportTotalCount = externalPassportTotalCount ?? totalWalkthroughStampCount;
  const isSmUp = useMediaQuery('(min-width: 640px)', { defaultValue: true });
  const isLgUp = useMediaQuery('(min-width: 1024px)', { defaultValue: true });
  const [query, setQuery] = useState<string>(initialQuery ?? '');
  const [internalThemeFilter, setInternalThemeFilter] = useState<StoryThemeFilterId>('all');
  const themeFilter = controlledThemeFilter ?? internalThemeFilter;
  const setThemeFilter = setControlledThemeFilter ?? setInternalThemeFilter;
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState<boolean>(() =>
    Boolean(initialQuery || proximityFilter !== 'all')
  );
  const [internalTrailsPassportOpen, setInternalTrailsPassportOpen] = useState<boolean>(() =>
    Boolean(selectedAdventure)
  );
  const trailsPassportOpen = controlledTrailsPassportOpen ?? internalTrailsPassportOpen;
  const setTrailsPassportOpen = setControlledTrailsPassportOpen ?? setInternalTrailsPassportOpen;
  const [fullMatcher, setFullMatcher] = useState<FullStoryMatcher | null>(null);
  const [showAllFilms, setShowAllFilms] = useState(false);
  const [allFilms, setAllFilms] = useState<readonly VideoLink[] | null>(null);
  const [isLoadingAllFilms, setIsLoadingAllFilms] = useState(false);
  const [filmsLoadError, setFilmsLoadError] = useState(false);
  const [openTrailMenuId, setOpenTrailMenuId] = useState<WalkingAdventureId | null>(null);
  const [sharedStoryFeedback, setSharedStoryFeedback] = useState<{
    id: string;
    message: string;
  } | null>(null);
  const [dismissedGlossaryKey, setDismissedGlossaryKey] = useState<string | null>(null);
  const isMountedRef = useRef(true);
  const storiesSectionRef = useRef<HTMLElement | null>(null);
  const trailsDrawerRef = useRef<HTMLElement | null>(null);
  const glossaryCardRef = useRef<HTMLElement | null>(null);

  const {
    savedTrailCount,
    updateAvailableCount = 0,
    savingTrailId,
    offlineError,
    invalidatedTrailIds = [],
    isRedownloadingInvalidated = false,
    dismissInvalidatedNotice,
    redownloadInvalidatedTrails,
    saveTrail,
    isTrailSaved,
    hasTrailUpdate = () => false,
  } = offlineTrailStatus;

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

  const glossaryFocusKey = focusedItemId ? `${focusedItemId}:${focusRequestNonce}` : null;
  const focusedGlossaryTerm = useMemo(() => {
    if (!focusedItemId?.startsWith('glossary-')) return null;
    if (glossaryFocusKey && dismissedGlossaryKey === glossaryFocusKey) return null;
    const termId = focusedItemId.slice('glossary-'.length);
    return LOCAL_GLOSSARY_TERMS.find((entry) => entry.id === termId) ?? null;
  }, [focusedItemId, glossaryFocusKey, dismissedGlossaryKey]);

  useEffect(() => {
    if (!focusedGlossaryTerm || !glossaryFocusKey) return;
    glossaryCardRef.current?.scrollIntoView?.({
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      block: 'nearest',
    });
  }, [focusedGlossaryTerm, glossaryFocusKey]);

  const normalizedQuery = normalizeQuery(query);

  const matchingAdventures = useMemo(() => {
    if (!normalizedQuery) return WALKING_ADVENTURES_INDEX;
    return WALKING_ADVENTURES_INDEX.filter((adventure) =>
      matchesSummaryText(
        `${adventure.title} ${adventure.subtitle} ${adventure.description} walking trail route`,
        normalizedQuery
      )
    );
  }, [normalizedQuery]);

  const matchesPassport = useMemo(() => {
    if (!normalizedQuery) return false;
    return matchesSummaryText(
      'explorer passport stamp book family walking stamps badge progress',
      normalizedQuery
    );
  }, [normalizedQuery]);

  // Auto-expand Trails & Passport when an active search query matches a walking trail or passport
  useEffect(() => {
    if (!normalizedQuery) return;
    if (matchingAdventures.length > 0 || matchesPassport) {
      setTrailsPassportOpen(true);
    }
  }, [normalizedQuery, matchingAdventures.length, matchesPassport, setTrailsPassportOpen]);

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

  const handleDownloadWalkthrough = async (
    walkthrough: WalkthroughSummary,
    format: 'gpx' | 'geojson' | 'kml'
  ) => {
    const [
      { downloadTextFile },
      {
        sanitizeExportFilename,
        serializeWalkthroughToGeoJson,
        serializeWalkthroughToGpx,
        serializeWalkthroughToKml,
      },
    ] = await Promise.all([import('../utils/dataExport'), import('../utils/spatialExport')]);
    if (format === 'gpx') {
      downloadTextFile(
        sanitizeExportFilename(walkthrough.title, 'gpx'),
        serializeWalkthroughToGpx(walkthrough),
        'application/gpx+xml;charset=utf-8'
      );
      return;
    }
    if (format === 'kml') {
      downloadTextFile(
        sanitizeExportFilename(walkthrough.title, 'kml'),
        serializeWalkthroughToKml(walkthrough),
        'application/vnd.google-earth.kml+xml;charset=utf-8'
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

  const matchedStoryIds = useMemo(() => {
    if (!normalizedQuery || !fullMatcher) return null;
    return fullMatcher(normalizedQuery);
  }, [normalizedQuery, fullMatcher]);

  const filteredStories = useMemo(() => {
    return LOCAL_STORY_SUMMARIES.filter((story) => {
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
  }, [selectedAdventure, themeFilter, proximityFilter, normalizedQuery, matchedStoryIds]);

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

  return (
    <>
      {focusedGlossaryTerm && (
        <aside
          ref={glossaryCardRef}
          data-testid="explore-focused-glossary-note"
          data-record-id={`glossary-${focusedGlossaryTerm.id}`}
          aria-labelledby="focused-glossary-term-heading"
          className="rounded-2xl bg-white border border-potteries-brick/35 shadow-card p-4 sm:p-5 flex items-start justify-between gap-3"
        >
          <div className="space-y-1 min-w-0">
            <p className="text-micro-label font-mono-ref text-potteries-brick">
              Local Glossary · Plain-English Note
            </p>
            <h2
              id="focused-glossary-term-heading"
              className="text-lg font-semibold text-ink-primary leading-snug"
            >
              {focusedGlossaryTerm.term}
            </h2>
            <p className="text-sm text-ink-secondary leading-relaxed">
              {focusedGlossaryTerm.plainEnglish}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              if (glossaryFocusKey) setDismissedGlossaryKey(glossaryFocusKey);
              onClearFocus?.();
            }}
            aria-label={`Dismiss glossary note for ${focusedGlossaryTerm.term}`}
            className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface-muted text-ink-secondary hover:text-ink-primary hover:bg-border-hairline border border-control-border transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </aside>
      )}

      {/* Photo-Forward Local Stories Feed (First below compact Hero) */}
      <section
        ref={storiesSectionRef}
        aria-labelledby="local-stories-heading"
        className="explore-below-fold-section explore-stories-section scroll-mt-20 space-y-2.5 sm:space-y-4"
      >
        <div className="flex flex-nowrap sm:flex-wrap items-center sm:items-end justify-between gap-2 sm:gap-3">
          <div className="min-w-0">
            <h2
              id="local-stories-heading"
              className="text-lg sm:text-[1.7rem] font-bold text-ink-primary leading-tight truncate sm:whitespace-normal"
            >
              {activeAdventureObj ? activeAdventureObj.title : 'Stories Around Every Corner'}
            </h2>
            <p className="hidden sm:block text-copy-secondary text-ink-secondary mt-0.5">
              {activeAdventureObj
                ? activeAdventureObj.description
                : 'Tap any story to read aloud, zoom into old photos, and stamp clues you spot today.'}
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
                  ? 'bg-ink-primary text-white border-ink-primary'
                  : 'bg-paper-bg text-ink-primary border-control-border hover:bg-surface-muted'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Filter</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setTrailsPassportOpen(true);
                trailsDrawerRef.current?.scrollIntoView?.({
                  behavior: prefersReducedMotion() ? 'auto' : 'smooth',
                  block: 'start',
                });
              }}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-full bg-surface-muted text-ink-primary border border-control-border hover:bg-paper-bg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <Compass className="w-3.5 h-3.5 text-potteries-brick shrink-0" aria-hidden="true" />
              <span>
                Trails &amp; Passport
                {passportTotalCount > 0 ? ` (${passportSpottedCount}/${passportTotalCount})` : ''}
              </span>
            </button>
          </div>
        </div>

        {/* Local Theme Pills for Quick Scanning */}
        <HorizontalScrollStrip
          activeKey={themeFilter}
          surfaceColor="#F7F4EE"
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
                      ? 'bg-potteries-brick text-white border-potteries-brick'
                      : 'bg-paper-bg text-ink-primary border-control-border hover:bg-surface-muted'
                  }`}
                >
                  {theme.label}
                </button>
              );
            })}
          </div>
        </HorizontalScrollStrip>

        {/* Walking Time & Search Bar (always visible on sm+, expandable via Filter button on mobile) */}
        <div
          id="explore-mobile-filters"
          className={`${showMobileSearchAndProximity ? `${DISCLOSURE_REVEAL_CLASS} flex` : 'hidden sm:flex'} flex-col gap-2.5`}
        >
          <HorizontalScrollStrip
            activeKey={proximityFilter}
            surfaceColor="#F7F4EE"
            mobileControls="fade-only"
            nudgeLabel="walking time filters"
          >
            {/* biome-ignore lint/a11y/useSemanticElements: flex button toggle group uses ARIA group instead of fieldset */}
            <div
              className="flex flex-nowrap sm:flex-wrap gap-1.5 pb-0.5 shrink-0 w-max sm:w-auto"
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
                    className={`shrink-0 px-3.5 py-2 min-h-[44px] sm:min-h-[40px] rounded-full text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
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
          </HorizontalScrollStrip>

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
        </div>

        {filteredStories.length === 0 ? (
          normalizedQuery && (matchingAdventures.length > 0 || matchesPassport) ? (
            <div
              data-testid="explore-trails-passport-match-notice"
              role="status"
              className="rounded-2xl bg-paper-bg border border-control-border p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3"
            >
              <div className="space-y-0.5 min-w-0">
                <p className="text-sm font-semibold text-ink-primary">
                  {matchesPassport && matchingAdventures.length > 0
                    ? `Matched ${matchingAdventures.length} walking ${matchingAdventures.length === 1 ? 'trail' : 'trails'} and the Explorer Passport below.`
                    : matchesPassport
                      ? `“${query.trim()}” matches the Explorer Passport below.`
                      : `Matched ${matchingAdventures.length} walking ${matchingAdventures.length === 1 ? 'trail' : 'trails'} below.`}
                </p>
                <p className="text-xs text-ink-secondary">
                  No individual story cards matched “{query.trim()}”, so Trails &amp; Passport has
                  been expanded for you.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setTrailsPassportOpen(true);
                    trailsDrawerRef.current?.scrollIntoView?.({
                      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
                      block: 'start',
                    });
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-full bg-blue-brick text-white hover:bg-ink-primary text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Compass className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Jump to Trails &amp; Passport</span>
                </button>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex items-center gap-1 px-3 py-2 min-h-[40px] rounded-full bg-white text-ink-primary border border-control-border hover:bg-surface-muted text-xs font-semibold transition-colors cursor-pointer"
                >
                  <span>Show all {LOCAL_STORY_SUMMARIES.length} stories</span>
                </button>
              </div>
            </div>
          ) : (
            <EmptyFilterState
              message={
                normalizedQuery
                  ? `No local stories match “${query.trim()}” with the current filters.`
                  : 'No stories match that combination of adventure and walking time.'
              }
              resetLabel={`Show all ${LOCAL_STORY_SUMMARIES.length} stories`}
              onReset={handleResetFilters}
            />
          )
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredStories.map((story, idx) => {
              const spotted = isSpotted(story.id);
              const isLeadCard =
                idx === 0 && filteredStories.length >= 4 && filteredStories.length % 3 === 1;
              return (
                <ExploreStoryCard
                  key={story.id}
                  story={story}
                  idx={idx}
                  isLeadCard={isLeadCard}
                  isSmUp={isSmUp}
                  isLgUp={isLgUp}
                  spotted={spotted}
                  shareFeedbackMessage={
                    sharedStoryFeedback?.id === story.id ? sharedStoryFeedback.message : null
                  }
                  onOpenStoryCard={handleOpenStoryCard}
                  onShareStoryCard={handleShareStoryCard}
                  onJumpToGalleryQuery={onJumpToGalleryQuery}
                  onJumpToCompare={onJumpToCompare}
                />
              );
            })}
          </div>
        )}
      </section>

      {/* Secondary Collapsible Trails & Passport Drawer (Walking Adventures + Explorer Passport) */}
      <section
        ref={trailsDrawerRef}
        aria-labelledby="trails-passport-drawer-heading"
        data-testid="trails-passport-drawer"
        className="explore-below-fold-section rounded-2xl bg-white border border-border-hairline shadow-card overflow-hidden"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-5 py-3.5 bg-paper-bg/70">
          <div className="min-w-0">
            <span className="block text-micro-label text-potteries-brick">
              Walking Routes &amp; Stamps
            </span>
            <h2
              id="trails-passport-drawer-heading"
              className="text-lg sm:text-xl font-semibold text-ink-primary leading-tight"
            >
              Trails &amp; Passport
            </h2>
            <p className="text-copy-meta text-ink-secondary mt-0.5">
              {WALKING_ADVENTURES_INDEX.length} curated walking adventures
              {passportTotalCount > 0
                ? ` · ${passportSpottedCount}/${passportTotalCount} clues stamped`
                : ''}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {!trailsPassportOpen && (
              <div
                data-testid="trails-quick-action-bar"
                className="flex flex-wrap items-center gap-1.5"
              >
                <QuickAudioTourButton
                  adventureId={(activeAdventureObj ?? WALKING_ADVENTURES_INDEX[0]).id}
                />
                <button
                  type="button"
                  data-testid="quick-offline-trails-btn"
                  onClick={() => setTrailsPassportOpen(true)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                    updateAvailableCount > 0
                      ? 'bg-[#FDF3E7] text-potteries-brick border-potteries-brick/40 hover:bg-white'
                      : savedTrailCount > 0
                        ? 'bg-[#EEF4F0] text-[#2B593F] border-[#3E5C45]/35 hover:bg-white'
                        : 'bg-white text-ink-primary border-control-border hover:bg-surface-muted'
                  }`}
                >
                  {updateAvailableCount > 0 ? (
                    <RotateCw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  ) : savedTrailCount > 0 ? (
                    <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  ) : (
                    <WifiOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  )}
                  <span>
                    {updateAvailableCount > 0
                      ? `${updateAvailableCount} trail ${updateAvailableCount === 1 ? 'update' : 'updates'}`
                      : savedTrailCount > 0
                        ? `${savedTrailCount} saved offline`
                        : 'Save trails offline'}
                  </span>
                </button>
              </div>
            )}
            <button
              type="button"
              data-testid="trails-passport-toggle"
              aria-expanded={trailsPassportOpen}
              aria-controls="trails-passport-drawer-body"
              onClick={() => setTrailsPassportOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-full bg-white text-ink-primary border border-control-border hover:bg-surface-muted text-xs font-semibold transition-colors cursor-pointer shrink-0"
            >
              <span>
                {trailsPassportOpen ? 'Hide Trails & Passport' : 'Open Trails & Passport'}
              </span>
              <ChevronDown
                className={getRotatingChevronClass(trailsPassportOpen, 'w-4 h-4')}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>

        {invalidatedTrailIds.length > 0 && (
          <div
            role="status"
            aria-live="polite"
            data-testid="offline-trails-invalidated-notice"
            className="print-hidden px-4 sm:px-5 py-3 bg-[#FDF3E7] border-t border-[#E7D09D] flex flex-wrap items-center justify-between gap-3"
          >
            <div className="min-w-0 flex-1 space-y-0.5">
              <p className="text-xs sm:text-sm font-semibold text-ink-primary">
                Saved offline trails need re-downloading after a site update.
              </p>
              {!isOnline && (
                <p className="text-xs text-ink-secondary">
                  Connect to Wi-Fi or mobile data to re-download your saved trails.
                </p>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {isOnline && redownloadInvalidatedTrails && (
                <button
                  type="button"
                  data-testid="redownload-invalidated-trails-btn"
                  disabled={isRedownloadingInvalidated || savingTrailId !== null}
                  onClick={() => void redownloadInvalidatedTrails()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-full bg-potteries-brick text-white hover:bg-potteries-brick-hover text-xs font-semibold shadow-card transition-colors cursor-pointer disabled:opacity-60"
                >
                  <RotateCw
                    className={`w-3.5 h-3.5 shrink-0 ${
                      isRedownloadingInvalidated ? 'animate-spin motion-reduce:animate-none' : ''
                    }`}
                    aria-hidden="true"
                  />
                  <span>
                    {isRedownloadingInvalidated ? 'Re-downloading…' : 'Re-download saved trails'}
                  </span>
                </button>
              )}
              {dismissInvalidatedNotice && (
                <button
                  type="button"
                  data-testid="dismiss-invalidated-trails-btn"
                  onClick={dismissInvalidatedNotice}
                  aria-label="Dismiss offline trail update notice"
                  className="inline-flex items-center gap-1 px-3 py-2 min-h-[44px] rounded-full bg-white text-ink-primary border border-control-border hover:bg-surface-muted text-xs font-semibold transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Dismiss</span>
                </button>
              )}
            </div>
          </div>
        )}

        {trailsPassportOpen && (
          <div
            id="trails-passport-drawer-body"
            className={`${DISCLOSURE_REVEAL_CLASS} p-4 sm:p-5 border-t border-border-hairline space-y-6`}
          >
            {passportSection ?? (
              <ExplorePassportSection
                spottedIds={Array.from(spottedIds)}
                allWalkthroughSpottedCount={allWalkthroughSpottedCount}
                totalWalkthroughStampCount={totalWalkthroughStampCount}
                trailProgress={trailProgress}
                walkthroughProgress={walkthroughProgress}
                selectedAdventure={selectedAdventure}
                setSelectedAdventure={setSelectedAdventure}
                onStartGuidedWalk={onStartGuidedWalk ?? (() => onSelectTab('map'))}
                resetPassport={resetPassport}
                restorePassport={restorePassport}
                focusedItemId={focusedItemId}
                focusRequestNonce={focusRequestNonce}
                trailsPassportOpen={trailsPassportOpen}
              />
            )}

            <section
              aria-labelledby="walking-adventures-heading"
              className="explore-adventures-section space-y-3.5"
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
                    className="inline-flex items-center gap-1 px-3 py-1.5 min-h-[44px] sm:min-h-[36px] rounded-full bg-surface-muted text-ink-primary hover:bg-border-hairline text-xs font-semibold cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>All adventures</span>
                  </button>
                )}
              </div>

              <div className="relative flex overflow-x-auto no-scrollbar snap-x snap-mandatory gap-3.5 -mx-3.5 px-3.5 pb-1 md:mx-0 md:px-0 md:grid md:grid-cols-[repeat(auto-fit,minmax(260px,1fr))] md:overflow-visible">
                {(normalizedQuery && matchingAdventures.length > 0
                  ? matchingAdventures
                  : WALKING_ADVENTURES_INDEX
                ).map((adventure) => {
                  const active = selectedAdventure === adventure.id;
                  const photo = getExploreMediaEntry(adventure.heroImageFile);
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
                        if (useAdventureMatte) {
                          return (
                            <div className="relative rounded-t-2xl overflow-hidden flex flex-col flex-1 group has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-[-2px] has-[:focus-visible]:outline-blue-brick">
                              <div
                                data-adventure-media-mode="matte"
                                className="relative aspect-[4/3] w-full bg-surface-muted/80 overflow-hidden shrink-0"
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
                                    pictureClassName="flex items-center justify-center p-2 w-full h-full"
                                    className="max-w-full max-h-full w-auto h-auto object-contain group-hover:scale-[1.02] transition-transform duration-300 motion-reduce:transform-none motion-reduce:transition-none"
                                  />
                                )}
                              </div>
                              <div
                                data-testid="adventure-matte-caption"
                                className="flex-1 bg-paper-bg border-t border-border-hairline p-3.5 space-y-1.5 text-ink-primary"
                              >
                                <div className="flex flex-wrap items-center justify-between gap-1.5">
                                  <span
                                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold text-white shadow-card"
                                    style={{ backgroundColor: adventure.accentColor }}
                                  >
                                    <Compass className="w-3 h-3" aria-hidden="true" />
                                    <span>{adventure.durationLabel}</span>
                                  </span>
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-surface-muted text-ink-primary border border-border-hairline">
                                    {adventure.coreStopCount} core stops
                                    {adventure.extensionStopCount > 0 && (
                                      <span
                                        data-testid={`adventure-extension-badge-${adventure.id}`}
                                        className="font-normal opacity-95"
                                      >
                                        · +{adventure.extensionStopCount} corridor{' '}
                                        {adventure.extensionStopCount === 1
                                          ? 'extension'
                                          : 'extensions'}
                                      </span>
                                    )}
                                    {trailStats.spotted > 0 && (
                                      <span className="text-[#2B593F]">
                                        · {trailStats.spotted}/{trailStats.total} ✓
                                      </span>
                                    )}
                                  </span>
                                </div>
                                <h3 className="text-lg font-medium leading-snug text-ink-primary">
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
                                <p className="text-copy-secondary text-ink-secondary">
                                  {adventure.subtitle}
                                </p>
                              </div>
                            </div>
                          );
                        }
                        return (
                          <div
                            data-adventure-media-mode="cover"
                            className="relative aspect-[4/3] min-h-[220px] rounded-t-2xl overflow-hidden flex flex-col justify-end p-4 group flex-1 bg-ink-primary has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-[-2px] has-[:focus-visible]:outline-paper-bg"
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
                                pictureClassName="absolute inset-0 block w-full h-full"
                                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300 motion-reduce:transform-none motion-reduce:transition-none"
                              />
                            )}
                            <div
                              aria-hidden="true"
                              className="absolute inset-0 bg-linear-to-t from-scrim-espresso/92 via-scrim-espresso/62 to-scrim-espresso/15"
                            />

                            <div className="relative z-10 space-y-1.5">
                              <div className="flex flex-wrap items-center justify-between gap-1.5">
                                <span
                                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold text-white shadow-card"
                                  style={{ backgroundColor: adventure.accentColor }}
                                >
                                  <Compass className="w-3 h-3" aria-hidden="true" />
                                  <span>{adventure.durationLabel}</span>
                                </span>
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-scrim-espresso/55 text-white backdrop-blur-xs">
                                  {adventure.coreStopCount} core stops
                                  {adventure.extensionStopCount > 0 && (
                                    <span
                                      data-testid={`adventure-extension-badge-${adventure.id}`}
                                      className="font-normal opacity-95"
                                    >
                                      · +{adventure.extensionStopCount} corridor{' '}
                                      {adventure.extensionStopCount === 1
                                        ? 'extension'
                                        : 'extensions'}
                                    </span>
                                  )}
                                  {trailStats.spotted > 0 && (
                                    <span className="text-[#C8E6C9]">
                                      · {trailStats.spotted}/{trailStats.total} ✓
                                    </span>
                                  )}
                                </span>
                              </div>
                              <h3 className="text-lg font-medium leading-snug text-white">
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
                              <p className="text-copy-secondary text-white/95">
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
                            {isTrailSaved(adventure.id) &&
                              (hasTrailUpdate(adventure.id) ? (
                                <span
                                  data-testid={`trail-update-badge-${adventure.id}`}
                                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FDF3E7] text-potteries-brick border border-potteries-brick/35 text-xs font-semibold"
                                >
                                  <RotateCw className="w-3 h-3" aria-hidden="true" />
                                  <span>Update available</span>
                                </span>
                              ) : (
                                <span
                                  data-testid={`trail-saved-badge-${adventure.id}`}
                                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#EEF4F0] text-[#2B593F] border border-[#3E5C45]/30 text-xs font-semibold"
                                >
                                  <Check className="w-3 h-3" aria-hidden="true" />
                                  <span>Saved offline</span>
                                </span>
                              ))}
                          </span>
                          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                            <TrailAudioTourButton
                              adventureId={adventure.id}
                              adventureTitle={adventure.title}
                            />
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
                          const coreStops = wt
                            ? wt.stops.filter((stop) => stop.routeTier !== 'extension')
                            : [];
                          const extensionStops = wt
                            ? wt.stops.filter((stop) => stop.routeTier === 'extension')
                            : [];
                          const multiStopUrl =
                            coreStops.length > 0
                              ? buildMultiStopWalkingDirectionsUrl(coreStops)
                              : null;
                          const saved = isTrailSaved(adventure.id);
                          const needsUpdate = saved && hasTrailUpdate(adventure.id);
                          const isSaving = savingTrailId === adventure.id;
                          const hasMoreActions = Boolean(onPrintTrail || wt || multiStopUrl);
                          const isMenuOpen = openTrailMenuId === adventure.id;
                          return (
                            <>
                              <div className="print-hidden flex flex-wrap items-center justify-between gap-1.5 pt-1 border-t border-border-hairline/70">
                                <button
                                  type="button"
                                  disabled={isSaving || !isOnline}
                                  aria-busy={isSaving || undefined}
                                  onClick={() => void saveTrail(adventure.id)}
                                  className={`relative inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[44px] rounded-xl text-xs font-semibold border transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${
                                    needsUpdate
                                      ? 'bg-[#FDF3E7] text-potteries-brick border-potteries-brick/45 hover:bg-white'
                                      : saved
                                        ? 'bg-[#EEF4F0] text-[#2B593F] border-[#3E5C45]/40 hover:bg-white'
                                        : 'bg-white text-ink-primary border-control-border hover:bg-paper-bg'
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
                              {extensionStops.length > 0 && (
                                <details
                                  data-testid={`adventure-extensions-${adventure.id}`}
                                  className="print-hidden pt-1.5 border-t border-border-hairline/60 text-xs"
                                >
                                  <summary className="cursor-pointer font-semibold text-ink-secondary hover:text-ink-primary select-none py-1">
                                    Optional Corridor Extensions ({extensionStops.length})
                                  </summary>
                                  <ul className="mt-1.5 space-y-1.5">
                                    {extensionStops.map((ext) => (
                                      <li
                                        key={ext.id}
                                        className="flex items-center justify-between gap-2 rounded-lg bg-white border border-border-hairline px-2.5 py-1.5"
                                      >
                                        <button
                                          type="button"
                                          onClick={() => {
                                            if (ext.storyId) {
                                              onOpenStory(ext.storyId, filteredStoryIds);
                                            }
                                          }}
                                          className="text-left font-medium text-ink-primary hover:text-potteries-brick cursor-pointer min-w-0 truncate"
                                        >
                                          {ext.shortTitle}
                                        </button>
                                        <a
                                          href={buildWalkingDirectionsUrl(ext.lat, ext.lon)}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="relative inline-flex items-center gap-1 shrink-0 font-semibold text-[#1F5E5B] hover:underline"
                                        >
                                          <span>Directions</span>
                                          <ExternalLink
                                            className="w-3 h-3 shrink-0"
                                            aria-hidden="true"
                                          />
                                          <span className="sr-only">
                                            {' '}
                                            to {ext.shortTitle} (opens in new tab)
                                          </span>
                                        </a>
                                      </li>
                                    ))}
                                  </ul>
                                </details>
                              )}
                            </>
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
              className="p-4 rounded-2xl bg-paper-bg border border-border-hairline hover:border-control-border transition-colors flex flex-col justify-between gap-2"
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
                <span>Could not load the full film list. Check your connection and try again.</span>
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
  );
});

export default ExploreBelowFold;
