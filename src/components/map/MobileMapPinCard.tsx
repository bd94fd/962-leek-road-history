import { BookOpen, Footprints, Image as ImageIcon, Pause, Play, Volume2, X } from 'lucide-react';
import { memo, useMemo } from 'react';
import { AUDIO_NARRATION_ENABLED } from '../../constants/featureFlags';
import {
  useAudioTourActionsOptional,
  useAudioTourPlaybackOptional,
} from '../../contexts/audioTourTypes';
import { ENRICHED_LOCAL_STORIES, type EnrichedLocalStory } from '../../data/localStories';
import { GUIDED_TOURS, type MapLandmark } from '../../data/mapData';
import { MAP_PLATE_ITEMS } from '../../data/mapPlatesIndex';
import type { GalleryItem } from '../../data/types';
import type { WalkingDistanceInfo } from '../../utils/walkingDistance';
import { ResponsivePicture } from '../ResponsivePicture';

interface MobileMapPinCardProps {
  landmark: MapLandmark;
  walk: WalkingDistanceInfo;
  hasUserLocation: boolean;
  story: EnrichedLocalStory | undefined;
  activeTrailStories: readonly EnrichedLocalStory[];
  galleryItem: GalleryItem | null;
  onClose: () => void;
  onOpenStory?: (story: EnrichedLocalStory, stories: readonly EnrichedLocalStory[]) => void;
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
  story,
  activeTrailStories,
  galleryItem,
  onClose,
  onOpenStory,
  onSelectImage,
}: MobileMapPinCardProps) {
  const audioActions = useAudioTourActionsOptional();
  const audioPlayback = useAudioTourPlaybackOptional();

  const plainSentence = useMemo(
    () => extractFirstPlainSentence(story ? story.hook : landmark.summary),
    [story, landmark.summary]
  );

  const guidedStopAudio = useMemo(
    () => (story ? null : findGuidedAudioStopForLandmark(landmark.id)),
    [story, landmark.id]
  );

  const storyQueue = activeTrailStories.length > 0 ? activeTrailStories : ENRICHED_LOCAL_STORIES;
  const storyQueueIds = useMemo(() => storyQueue.map((item) => item.id), [storyQueue]);

  const canListen = Boolean(
    AUDIO_NARRATION_ENABLED &&
      audioActions?.speechAvailable &&
      audioPlayback &&
      (story || guidedStopAudio)
  );

  const isThisMatched = story
    ? audioPlayback?.activeStory?.id === story.id
    : Boolean(
        guidedStopAudio &&
          audioPlayback?.activeGuidedStop?.tourId === guidedStopAudio.tourId &&
          audioPlayback?.activeGuidedStop?.stopId === guidedStopAudio.stopId
      );
  const isThisActive = Boolean(isThisMatched && audioPlayback?.isPlaying);
  const isThisPlaying = Boolean(isThisActive && !audioPlayback?.isPaused);

  const handleListenClick = () => {
    if (!audioActions) return;
    if (story) {
      audioActions.togglePlayPause(story, storyQueueIds);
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

  return (
    <aside
      data-testid="mobile-map-pin-card"
      aria-label={`Selected place: ${landmark.shortTitle}`}
      className="sheet-reveal md:hidden fixed inset-x-3 bottom-[calc(var(--mobile-bottom-nav-height,4.25rem)+env(safe-area-inset-bottom,0px)+0.5rem)] z-40 rounded-2xl bg-white border border-border-hairline shadow-modal p-3.5 space-y-3"
    >
      <div className="flex items-start gap-3">
        {galleryItem && (
          <button
            type="button"
            onClick={() => onSelectImage(galleryItem, MAP_PLATE_ITEMS)}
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
              <h3 className="text-base font-bold text-ink-primary leading-snug">
                {landmark.shortTitle}
              </h3>
              <p className="inline-flex flex-wrap items-center gap-x-1.5 text-xs text-ink-secondary">
                <span className="inline-flex items-center gap-1 text-[#1F5E5B] font-semibold">
                  <Footprints className="w-3 h-3 shrink-0" aria-hidden="true" />
                  <span>{hasUserLocation ? `${walk.label} from you` : walk.shortLabel}</span>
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

          <p className="text-sm text-ink-secondary leading-relaxed">{plainSentence}</p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {story && onOpenStory ? (
          <button
            type="button"
            onClick={() => onOpenStory(story, storyQueue)}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-xl bg-potteries-brick text-white hover:bg-potteries-brick-hover text-xs font-semibold shadow-card transition-colors cursor-pointer"
          >
            <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Read the story</span>
          </button>
        ) : galleryItem ? (
          <button
            type="button"
            onClick={() => onSelectImage(galleryItem, MAP_PLATE_ITEMS)}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-xl bg-potteries-brick text-white hover:bg-potteries-brick-hover text-xs font-semibold shadow-card transition-colors cursor-pointer"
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
                ? 'bg-ink-primary text-white border-ink-primary hover:bg-potteries-brick'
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
      </div>
    </aside>
  );
});
