import {
  BookOpen,
  Check,
  ChevronDown,
  Columns2,
  ExternalLink,
  Image as ImageIcon,
  MapPin,
  Navigation,
  Pause,
  Play,
  Share2,
  Volume2,
  X,
} from 'lucide-react';
import { memo, useEffect, useMemo, useState } from 'react';
import { AUDIO_NARRATION_ENABLED } from '../../constants/featureFlags';
import {
  useAudioTourActionsOptional,
  useAudioTourPlaybackOptional,
} from '../../contexts/audioTourTypes';
import {
  findComparisonIdsForLandmark,
  getComparisonPairLabel,
} from '../../data/comparisonPairsIndex';
import { LOCAL_STORY_SUMMARIES, type LocalStorySummary } from '../../data/localStoriesIndex';
import { GUIDED_TOURS, type MapLandmark } from '../../data/mapData';
import { MAP_PLATE_ITEMS } from '../../data/mapPlatesIndex';
import type { GalleryItem } from '../../data/types';
import { getRotatingChevronClass } from '../../utils/overlayPrimitives';
import { shareStoryLink } from '../../utils/shareStory';
import {
  buildGoogleMapsDirectionsUrl,
  formatPlainDistance,
  type WalkingDistanceInfo,
} from '../../utils/walkingDistance';
import { ResponsivePicture } from '../ResponsivePicture';

type MobilePinCardStory = Pick<
  LocalStorySummary,
  'id' | 'title' | 'hook' | 'era' | 'landmarkId' | 'adventureId' | 'walk'
>;

interface MobileMapPinCardProps {
  landmark: MapLandmark;
  walk: WalkingDistanceInfo;
  hasUserLocation: boolean;
  userLocation?: { lat: number; lon: number } | null;
  story: MobilePinCardStory | undefined;
  stories?: readonly MobilePinCardStory[];
  activeTrailStories: readonly MobilePinCardStory[];
  galleryItem: GalleryItem | null;
  secondaryGalleryItems?: GalleryItem[];
  onClose: () => void;
  onOpenStory?: (storyId: string, queueStoryIds?: readonly string[]) => void;
  onJumpToCompare?: (pairId: string) => void;
  onSelectImage: (item: GalleryItem, items?: GalleryItem[]) => void;
}

const ABBREVIATIONS = new Set([
  'no.',
  'st.',
  'c.',
  'dr.',
  'mr.',
  'mrs.',
  'ms.',
  'rd.',
  'ave.',
  'rev.',
  'est.',
  'approx.',
  'ft.',
  'yd.',
  'yds.',
  'inc.',
  'ltd.',
  'co.',
  'vol.',
  'fig.',
]);

function extractFirstPlainSentence(rawText: string): string {
  const normalized = rawText.replace(/\s+/g, ' ').trim();
  if (!normalized) return '';

  for (let i = 0; i < normalized.length; i += 1) {
    const ch = normalized[i];
    if (ch !== '.' && ch !== '!' && ch !== '?') continue;
    const nextChar = normalized[i + 1];
    if (nextChar !== undefined && nextChar !== ' ') continue;

    if (ch === '.') {
      const before = normalized.slice(0, i + 1);
      const tokenMatch = before.match(/([A-Za-z]+\.)$/);
      if (tokenMatch && ABBREVIATIONS.has(tokenMatch[1].toLowerCase())) {
        continue;
      }
      // Avoid splitting single-letter initials like "J. Smith"
      if (/(?:^|\s)[A-Za-z]\.$/.test(before)) {
        continue;
      }
    }

    return normalized.slice(0, i + 1).trim();
  }

  return normalized;
}

function findGuidedAudioStopForLandmark(
  landmarkId: string
): { tourId: string; stopId: string } | null {
  for (const tour of GUIDED_TOURS) {
    const match = tour.stops.find((stop) => stop.landmarkId === landmarkId);
    if (match) return { tourId: tour.id, stopId: match.id };
  }
  return null;
}

export const MobileMapPinCard = memo(function MobileMapPinCard({
  landmark,
  walk,
  hasUserLocation,
  userLocation = null,
  story,
  stories,
  activeTrailStories,
  galleryItem,
  secondaryGalleryItems = [],
  onClose,
  onOpenStory,
  onJumpToCompare,
  onSelectImage,
}: MobileMapPinCardProps) {
  const audioActions = useAudioTourActionsOptional();
  const audioPlayback = useAudioTourPlaybackOptional();
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);
  const [activePinStoryId, setActivePinStoryId] = useState<string | null>(story?.id ?? null);

  useEffect(() => {
    void landmark.id;
    setDetailsOpen(false);
    setShareFeedback(null);
    setActivePinStoryId(story?.id ?? null);
  }, [landmark.id, story?.id]);

  const pinStories = useMemo(() => {
    if (stories && stories.length > 0) return stories;
    return story ? [story] : [];
  }, [stories, story]);

  const activeStory = useMemo(() => {
    if (activePinStoryId) {
      const matched = pinStories.find((s) => s.id === activePinStoryId);
      if (matched) return matched;
    }
    return story ?? pinStories[0];
  }, [activePinStoryId, pinStories, story]);

  useEffect(() => {
    if (!shareFeedback) return undefined;
    const timer = window.setTimeout(() => setShareFeedback(null), 2400);
    return () => window.clearTimeout(timer);
  }, [shareFeedback]);

  const plainSentence = useMemo(
    () => extractFirstPlainSentence(activeStory ? activeStory.hook : landmark.summary),
    [activeStory, landmark.summary]
  );

  const comparisonPairIds = useMemo(() => findComparisonIdsForLandmark(landmark.id), [landmark.id]);

  const hasExpandedDetails = useMemo(() => {
    if (activeStory) return false;
    const fullSummary = landmark.summary.replace(/\s+/g, ' ').trim();
    return fullSummary.length > plainSentence.length || secondaryGalleryItems.length > 0;
  }, [activeStory, landmark.summary, plainSentence, secondaryGalleryItems.length]);

  const guidedStopAudio = useMemo(
    () => (activeStory ? null : findGuidedAudioStopForLandmark(landmark.id)),
    [activeStory, landmark.id]
  );

  const storyQueue = activeTrailStories.length > 0 ? activeTrailStories : LOCAL_STORY_SUMMARIES;
  const storyQueueIds = useMemo(() => storyQueue.map((item) => item.id), [storyQueue]);

  const canListen = Boolean(
    AUDIO_NARRATION_ENABLED &&
      audioActions?.speechAvailable &&
      audioPlayback &&
      (activeStory || guidedStopAudio)
  );

  const isThisMatched = activeStory
    ? audioPlayback?.activeStory?.id === activeStory.id
    : Boolean(
        guidedStopAudio &&
          audioPlayback?.activeGuidedStop?.tourId === guidedStopAudio.tourId &&
          audioPlayback?.activeGuidedStop?.stopId === guidedStopAudio.stopId
      );
  const isThisActive = Boolean(isThisMatched && audioPlayback?.isPlaying);
  const isThisPlaying = Boolean(isThisActive && !audioPlayback?.isPaused);

  const handleListenClick = () => {
    if (!audioActions) return;
    if (activeStory) {
      if (isThisMatched && isThisActive) {
        audioActions.toggleMiniPlayPause();
        return;
      }
      if ('paragraphs' in activeStory) {
        audioActions.togglePlayPause(
          activeStory as import('../../data/localStories').EnrichedLocalStory,
          storyQueueIds
        );
        return;
      }
      void import('../../data/localStories').then(({ ENRICHED_LOCAL_STORIES }) => {
        const fullStory = ENRICHED_LOCAL_STORIES.find((item) => item.id === activeStory.id);
        if (fullStory) {
          audioActions.togglePlayPause(fullStory, storyQueueIds);
        } else {
          void audioActions.playStoryById(activeStory.id, storyQueueIds);
        }
      });
      return;
    }
    if (guidedStopAudio) {
      if (isThisActive) {
        audioActions.toggleMiniPlayPause();
      } else {
        void audioActions.playGuidedStop(guidedStopAudio.tourId, guidedStopAudio.stopId);
      }
    }
  };

  const handleShareStoryClick = async () => {
    if (!activeStory) return;
    const outcome = await shareStoryLink({
      storyId: activeStory.id,
      title: activeStory.title,
      hook: activeStory.hook,
    });
    if (outcome === 'shared') {
      setShareFeedback('Story shared');
    } else if (outcome === 'copied') {
      setShareFeedback('Link copied');
    } else if (outcome === 'failed') {
      setShareFeedback('Copy link from address bar');
    }
  };

  const directionsUrl = useMemo(
    () => buildGoogleMapsDirectionsUrl(landmark.lat, landmark.lon, userLocation),
    [landmark.lat, landmark.lon, userLocation]
  );
  const plainDistanceLabel = useMemo(() => formatPlainDistance(walk.meters), [walk.meters]);

  const allLandmarkPhotos = useMemo(() => {
    const items: GalleryItem[] = [];
    if (galleryItem) items.push(galleryItem);
    for (const item of secondaryGalleryItems) {
      if (!items.some((existing) => existing.file === item.file)) {
        items.push(item);
      }
    }
    return items.length > 0 ? items : MAP_PLATE_ITEMS;
  }, [galleryItem, secondaryGalleryItems]);

  return (
    <aside
      data-testid="mobile-map-pin-card"
      aria-label={`Selected place: ${landmark.shortTitle}`}
      className="sheet-reveal md:hidden fixed inset-x-3 bottom-[calc(var(--mobile-bottom-nav-height,4.25rem)+var(--audio-miniplayer-clearance,0px)+env(safe-area-inset-bottom,0px)+0.5rem)] z-40 max-h-[calc(100dvh-var(--mobile-bottom-nav-height,4.25rem)-var(--audio-miniplayer-clearance,0px)-10rem)] overflow-y-auto overscroll-contain rounded-2xl bg-card-surface/95 backdrop-blur-md border border-control-border/60 shadow-modal p-3.5 space-y-3"
    >
      <div className="flex items-start gap-3">
        {galleryItem && (
          <button
            type="button"
            onClick={() => onSelectImage(galleryItem, allLandmarkPhotos)}
            aria-label={`View larger photo of ${landmark.shortTitle}`}
            className="shrink-0 w-20 h-20 rounded-xl bg-surface-muted border border-control-border overflow-hidden flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-brick"
          >
            <ResponsivePicture
              file={galleryItem.file}
              alt=""
              variant={galleryItem.variant}
              mode="thumbnail"
              sizes="80px"
              loading="eager"
              pictureClassName="w-full h-full flex items-center justify-center"
              className="w-full h-full object-cover"
            />
          </button>
        )}

        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-start justify-between gap-1.5">
            <div className="min-w-0">
              <h3 className="font-serif text-base font-bold text-ink-primary leading-snug">
                {landmark.shortTitle}
              </h3>
              <p className="inline-flex flex-wrap items-center gap-x-1.5 text-xs text-ink-secondary">
                <span className="inline-flex items-center gap-1 text-potteries-brick font-semibold">
                  <MapPin className="w-3 h-3 shrink-0" aria-hidden="true" />
                  <span>
                    {hasUserLocation ? `${plainDistanceLabel} from you` : plainDistanceLabel}
                  </span>
                </span>
                <span aria-hidden="true">·</span>
                <span>{landmark.era}</span>
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close place card"
              className="shrink-0 -mt-1 -mr-1 inline-flex items-center justify-center w-11 h-11 rounded-full text-ink-secondary hover:text-ink-primary hover:bg-surface-muted transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-brick"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <p className="text-sm text-ink-secondary leading-relaxed">
            {detailsOpen ? landmark.summary : plainSentence}
          </p>
        </div>
      </div>

      {detailsOpen && secondaryGalleryItems.length > 0 && (
        <div
          data-testid="mobile-pin-secondary-photos"
          className="view-reveal pt-2 border-t border-border-hairline space-y-2"
        >
          <p className="text-xs font-semibold text-ink-primary m-0">
            More archive photos ({secondaryGalleryItems.length})
          </p>
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {secondaryGalleryItems.slice(0, 6).map((item) => (
              <button
                key={item.file}
                type="button"
                onClick={() => onSelectImage(item, allLandmarkPhotos)}
                aria-label={`View photo: ${item.caption}`}
                className="shrink-0 w-16 h-16 rounded-xl bg-surface-muted border border-control-border overflow-hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-brick"
              >
                <ResponsivePicture
                  file={item.file}
                  alt=""
                  variant={item.variant}
                  mode="thumbnail"
                  sizes="64px"
                  loading="lazy"
                  pictureClassName="w-full h-full flex items-center justify-center"
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        </div>
      )}

      {pinStories.length > 1 && (
        <div
          data-testid="mobile-pin-story-switcher"
          className="pt-2 border-t border-border-hairline space-y-1.5"
        >
          <p className="text-xs font-semibold text-potteries-brick m-0">
            {pinStories.length} stories at this pin
          </p>
          {/* biome-ignore lint/a11y/useSemanticElements: compact story selector uses ARIA group */}
          <div
            role="group"
            aria-label={`Select a story at ${landmark.shortTitle}`}
            className="flex flex-wrap gap-1.5"
          >
            {pinStories.map((candidate) => {
              const isSelected = activeStory?.id === candidate.id;
              return (
                <button
                  key={candidate.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setActivePinStoryId(candidate.id)}
                  className={`px-2.5 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold text-left border transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-potteries-brick text-scrim-espresso border-potteries-brick shadow-card'
                      : 'bg-paper-bg text-ink-primary border-control-border hover:bg-surface-muted'
                  }`}
                >
                  {candidate.title}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="flex items-center gap-2">
        {activeStory && onOpenStory ? (
          <button
            type="button"
            onClick={() => onOpenStory(activeStory.id, storyQueueIds)}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-xl bg-potteries-brick text-scrim-espresso hover:bg-potteries-brick-hover text-xs font-semibold shadow-card transition-colors cursor-pointer"
          >
            <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Read the story</span>
          </button>
        ) : galleryItem ? (
          <button
            type="button"
            onClick={() => onSelectImage(galleryItem, allLandmarkPhotos)}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-xl bg-potteries-brick text-scrim-espresso hover:bg-potteries-brick-hover text-xs font-semibold shadow-card transition-colors cursor-pointer"
          >
            <ImageIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>View photo</span>
          </button>
        ) : null}

        {canListen && (
          <button
            type="button"
            data-testid="mobile-pin-listen-btn"
            aria-pressed={isThisActive}
            aria-label={
              isThisPlaying
                ? `Pause narration for ${landmark.shortTitle}`
                : isThisActive
                  ? `Resume narration for ${landmark.shortTitle}`
                  : `Listen to ${landmark.shortTitle}`
            }
            onClick={handleListenClick}
            className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 min-h-[44px] rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
              isThisActive
                ? 'bg-ink-primary text-scrim-espresso border-ink-primary hover:bg-potteries-brick'
                : 'bg-paper-bg text-ink-primary border-control-border hover:bg-surface-muted'
            }`}
          >
            {isThisPlaying ? (
              <Pause className="w-4 h-4 shrink-0" aria-hidden="true" />
            ) : isThisActive ? (
              <Play className="w-4 h-4 shrink-0" aria-hidden="true" />
            ) : (
              <Volume2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            )}
            <span>{isThisPlaying ? 'Pause' : isThisActive ? 'Resume' : 'Listen'}</span>
          </button>
        )}

        {activeStory && (
          <button
            type="button"
            data-testid="mobile-pin-share-btn"
            onClick={() => void handleShareStoryClick()}
            aria-label={
              shareFeedback
                ? `${shareFeedback}: ${activeStory.title}`
                : `Share story: ${activeStory.title}`
            }
            className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] px-3 py-2 rounded-xl bg-paper-bg text-ink-primary border border-control-border hover:bg-surface-muted text-xs font-semibold transition-colors cursor-pointer shrink-0"
          >
            {shareFeedback ? (
              <Check className="w-4 h-4 text-[#3E5C45] shrink-0" aria-hidden="true" />
            ) : (
              <Share2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            )}
          </button>
        )}
      </div>

      {/* Compact Secondary Actions Row (Get directions, Compare Then & Now, More details) */}
      <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-border-hairline/80">
        <a
          data-testid="mobile-pin-directions-link"
          href={directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-xl bg-paper-bg text-ink-primary border border-control-border hover:bg-surface-muted hover:border-potteries-brick text-xs font-semibold transition-colors"
        >
          <Navigation className="w-3.5 h-3.5 shrink-0 text-potteries-brick" aria-hidden="true" />
          <span>Get directions</span>
          <ExternalLink className="w-3 h-3 shrink-0 text-ink-secondary" aria-hidden="true" />
          <span className="sr-only"> (opens in new tab)</span>
        </a>

        {comparisonPairIds.length > 0 && onJumpToCompare && (
          <button
            type="button"
            data-testid="mobile-pin-compare-btn"
            onClick={() => onJumpToCompare(comparisonPairIds[0])}
            aria-label={
              comparisonPairIds.length > 1
                ? `Compare Then & Now: ${getComparisonPairLabel(comparisonPairIds[0])}`
                : `Compare Then & Now for ${landmark.shortTitle}`
            }
            className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-xl bg-[#1F4E5F] text-white hover:bg-[#163B49] text-xs font-semibold transition-colors cursor-pointer"
          >
            <Columns2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Compare Then &amp; Now</span>
          </button>
        )}

        {hasExpandedDetails && (
          <button
            type="button"
            data-testid="mobile-pin-more-details-btn"
            aria-expanded={detailsOpen}
            onClick={() => setDetailsOpen((prev) => !prev)}
            className="inline-flex items-center gap-1 px-3 py-2 min-h-[44px] rounded-xl bg-paper-bg text-ink-primary border border-control-border hover:bg-surface-muted text-xs font-semibold transition-colors cursor-pointer"
          >
            <span>{detailsOpen ? 'Less details' : 'More details'}</span>
            <ChevronDown
              className={getRotatingChevronClass(detailsOpen, 'w-3.5 h-3.5')}
              aria-hidden="true"
            />
          </button>
        )}
      </div>

      <div role="status" aria-live="polite" className="sr-only">
        {shareFeedback ?? ''}
      </div>
    </aside>
  );
});
