import {
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Columns2,
  Compass,
  Expand,
  ExternalLink,
  FileText,
  Film,
  HelpCircle,
  Images,
  Lightbulb,
  MapPin,
  Navigation,
  Pause,
  Play,
  Repeat,
  Share2,
  ShieldAlert,
  Volume2,
  X,
} from 'lucide-react';
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ARCHIVAL_PALETTE } from '../constants/archivalPalette';
import { AUDIO_NARRATION_ENABLED } from '../constants/featureFlags';
import { AudioTourShellProvider } from '../contexts/AudioTourShellProvider';
import {
  formatAudioTime,
  getSpeechRateMeta,
  useAudioTourActions,
  useAudioTourActionsOptional,
  useAudioTourPlayback,
  useAudioTourProgress,
  useAudioTourTime,
} from '../contexts/audioTourTypes';
import { findComparisonIdsForStory, getComparisonPairLabel } from '../data/comparisonPairsIndex';
import { TIMELINE_EVENTS_BY_LANDMARK_ID } from '../data/landmarkTimelineIndex';
import type { EnrichedLocalStory } from '../data/localStories';
import {
  getStorySummaryById,
  LOCAL_STORY_SUMMARIES,
  type LocalStorySummary,
  WALKING_ADVENTURES_INDEX,
  type WalkingAdventureId,
} from '../data/localStoriesIndex';
import type { MapLandmark } from '../data/mapData';
import type { HistoricOverlayId } from '../data/mapRegistry';
import {
  filterSamePlaceComparisonIdsForStory,
  getInlinePhotosForStory,
  getSamePlaceComparisonExplanation,
  type StoryInlinePhotoCue,
} from '../data/storyNarrativePolish';
import type { GalleryItem, TimelineEvent } from '../data/types';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';
import { useCopyFeedback } from '../hooks/useCopyFeedback';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { shouldUseArchivalMatte } from '../utils/mediaFraming';
import { prefersReducedMotion } from '../utils/motion';
import { DESKTOP_MODAL_RADIUS_CLASS, DISCLOSURE_REVEAL_CLASS } from '../utils/overlayPrimitives';
import {
  filterPublicStories,
  filterPublicStoryIds,
  isPrivateStoryId,
} from '../utils/publicVisibility';
import { createRetryableLazy } from '../utils/retryableLazy';
import { shareStoryLink } from '../utils/shareStory';
import {
  getCachedStoryManifest,
  loadStoryManifest,
  prefetchStoryManifest,
  type StoryManifestPayload,
} from '../utils/storyManifestLoader';
import { selectHistoricLayerForStory } from '../utils/storyMapLayer';
import { buildGoogleMapsDirectionsUrl, formatPlainDistance } from '../utils/walkingDistance';
import { CitationList } from './CitationList';
import { CopyActionButton } from './CopyActionButton';
import { LiteYouTubeEmbed } from './LiteYouTubeEmbed';
import { ResponsivePicture } from './ResponsivePicture';

const inlineThenNowCompareLazy = createRetryableLazy(() =>
  import('./InlineThenNowCompare').then((m) => ({ default: m.InlineThenNowCompare }))
);
const LazyInlineThenNowCompare = inlineThenNowCompareLazy.getComponent();

type StoryNavEntry = EnrichedLocalStory | LocalStorySummary;

function isFullStory(entry: StoryNavEntry): entry is EnrichedLocalStory {
  return 'paragraphs' in entry;
}

function buildFallbackStoryFromSummary(summary: LocalStorySummary): EnrichedLocalStory {
  const landmarkStub: MapLandmark = {
    id: summary.landmarkId,
    title: summary.title,
    shortTitle: summary.title,
    category: 'Civic & Heritage',
    isCoreLandmark: false,
    lat: summary.lat,
    lon: summary.lon,
    gridRef: '',
    gridSquare: '',
    era: summary.era,
    summary: summary.hook,
    imageFile: summary.heroImageFile,
    sourceIds: [],
  };
  return {
    id: summary.id,
    title: summary.title,
    hook: summary.hook,
    adventureId: summary.adventureId,
    routeTier: summary.routeTier,
    themeIds: summary.themeIds,
    timelineEras: summary.timelineEras,
    era: summary.era,
    landmarkId: summary.landmarkId,
    heroImageFile: summary.heroImageFile,
    galleryQuery: summary.galleryQuery,
    ...(summary.preferredHistoricLayerId
      ? { preferredHistoricLayerId: summary.preferredHistoricLayerId }
      : {}),
    ...(typeof summary.focalMapYear === 'number' ? { focalMapYear: summary.focalMapYear } : {}),
    paragraphs: [],
    spotToday: '',
    didYouKnow: '',
    sourceIds: [],
    landmark: landmarkStub,
    walk: summary.walk,
  };
}

interface StoryReaderModalProps {
  story?: EnrichedLocalStory;
  stories?: readonly EnrichedLocalStory[];
  storyId?: string;
  storyIds?: readonly string[];
  onNavigate?: (story: EnrichedLocalStory) => void;
  onNavigateId?: (storyId: string) => void;
  onClose: () => void;
  onShowOnMap: (
    landmarkId: string,
    trailId?: WalkingAdventureId,
    storyId?: string,
    historicLayerId?: HistoricOverlayId
  ) => void;
  onJumpToCompare?: (pairId: string) => void;
  onJumpToGalleryQuery?: (query: string) => void;
  onJumpToTimelineEvent?: (eventId: string) => void;
  onJumpToTimelineEra?: (era: TimelineEvent['era']) => void;
  onOpenLimeKilnDossier?: () => void;
  onSelectImage: (item: GalleryItem, items?: GalleryItem[]) => void;
  isLightboxOpen?: boolean;
  includePrivate962?: boolean;
}

const WAVEFORM_BAR_COUNT = 36;

function buildStoryWaveformBars(storyId: string): readonly { id: string; heightPct: number }[] {
  let seed = 2166136261;
  for (let i = 0; i < storyId.length; i += 1) {
    seed ^= storyId.charCodeAt(i);
    seed = Math.imul(seed, 16777619);
  }
  const bars: { id: string; heightPct: number }[] = [];
  for (let i = 0; i < WAVEFORM_BAR_COUNT; i += 1) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const envelope = Math.sin(((i + 0.5) / WAVEFORM_BAR_COUNT) * Math.PI);
    const jitter = (seed % 100) / 100;
    const height = Math.round(24 + (0.45 * envelope + 0.55 * jitter) * 76);
    bars.push({ id: `${storyId}-bar-${i}`, heightPct: Math.max(22, Math.min(100, height)) });
  }
  return bars;
}

function StoryAudioWaveformTimeline({
  storyId,
  isCurrentStoryAudio,
  isPlaying,
  currentSegmentIndex,
  speechSegmentsLength,
  readAloudPercent,
  manifestDurationSec,
}: {
  storyId: string;
  isCurrentStoryAudio: boolean;
  isPlaying: boolean;
  currentSegmentIndex: number;
  speechSegmentsLength: number;
  readAloudPercent: number;
  manifestDurationSec?: number;
}) {
  const { currentTimeSec: rawCurrentTimeSec, durationSec: rawDurationSec } = useAudioTourTime();
  const { seekToTime, seekToSegment } = useAudioTourActions();

  const currentTimeSec = isCurrentStoryAudio ? rawCurrentTimeSec : 0;
  const durationSec =
    isCurrentStoryAudio && rawDurationSec > 0 ? rawDurationSec : (manifestDurationSec ?? 0);
  const bars = useMemo(() => buildStoryWaveformBars(storyId), [storyId]);

  const progressRatio =
    isPlaying && durationSec > 0
      ? Math.max(0, Math.min(1, currentTimeSec / durationSec))
      : isPlaying
        ? Math.max(0, Math.min(1, readAloudPercent / 100))
        : 0;

  const canSeekTime = isPlaying && durationSec > 0;
  const canSeekSegments = isPlaying && !canSeekTime && speechSegmentsLength > 1;
  const maxSec = Math.max(1, Math.ceil(durationSec));

  return (
    <div className="space-y-1.5">
      <div className="relative rounded-xl bg-paper-bg border border-border-hairline px-3 py-2.5">
        <div
          aria-hidden="true"
          data-testid="story-audio-waveform"
          className="flex items-center justify-between gap-[3px] h-9"
        >
          {bars.map((bar, idx) => {
            const barRatio = (idx + 0.5) / bars.length;
            const isFilled = progressRatio > 0 && barRatio <= progressRatio;
            return (
              <span
                key={bar.id}
                className={`flex-1 rounded-full transition-colors duration-150 ${
                  isFilled ? 'bg-potteries-brick' : 'bg-control-border/45'
                }`}
                style={{ height: `${bar.heightPct}%` }}
              />
            );
          })}
        </div>

        {canSeekTime ? (
          <input
            type="range"
            data-testid="story-audio-scrubber"
            aria-label="Read-aloud timeline"
            aria-valuetext={`${formatAudioTime(currentTimeSec)} of ${formatAudioTime(durationSec)}`}
            min={0}
            max={maxSec}
            step={1}
            value={Math.max(0, Math.min(Math.round(currentTimeSec), maxSec))}
            onChange={(e) => seekToTime?.(Number(e.target.value))}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
        ) : canSeekSegments ? (
          <input
            type="range"
            data-testid="story-audio-scrubber"
            aria-label="Read-aloud timeline"
            aria-valuetext={`Segment ${currentSegmentIndex + 1} of ${speechSegmentsLength}`}
            min={0}
            max={speechSegmentsLength - 1}
            step={1}
            value={Math.min(currentSegmentIndex, speechSegmentsLength - 1)}
            onChange={(e) => seekToSegment?.(Number(e.target.value))}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
        ) : (
          <div
            role="progressbar"
            aria-label="Read-aloud progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={readAloudPercent}
            className="sr-only"
          />
        )}
      </div>

      <div className="flex items-center justify-between text-xs font-mono-ref text-ink-secondary tabular-nums px-0.5">
        <span data-testid="story-audio-elapsed">{formatAudioTime(currentTimeSec)}</span>
        <span data-testid="story-audio-duration">
          {durationSec > 0 ? formatAudioTime(durationSec) : '—'}
        </span>
      </div>
    </div>
  );
}

export default function StoryReaderModal(props: StoryReaderModalProps) {
  const existingAudioActions = useAudioTourActionsOptional();
  if (existingAudioActions) {
    return <StoryReaderModalInner {...props} hasExternalAudioProvider />;
  }
  return (
    <AudioTourShellProvider>
      <StoryReaderModalInner {...props} hasExternalAudioProvider={false} />
    </AudioTourShellProvider>
  );
}

function StoryReaderModalInner({
  story: storyProp,
  stories: storiesProp,
  storyId,
  storyIds,
  onNavigate,
  onNavigateId,
  onClose,
  onShowOnMap,
  onJumpToCompare,
  onJumpToGalleryQuery,
  onJumpToTimelineEvent,
  onJumpToTimelineEra,
  onOpenLimeKilnDossier,
  onSelectImage,
  isLightboxOpen = false,
  includePrivate962 = false,
  hasExternalAudioProvider,
}: StoryReaderModalProps & { hasExternalAudioProvider: boolean }) {
  const stories = useMemo<readonly StoryNavEntry[]>(() => {
    if (storiesProp && storiesProp.length > 0) return storiesProp;
    if (storyIds && storyIds.length > 0) {
      const resolved = filterPublicStoryIds(storyIds, includePrivate962)
        .map((id) => getStorySummaryById(id))
        .filter((entry): entry is LocalStorySummary => Boolean(entry));
      if (resolved.length > 0) return resolved;
    }
    return filterPublicStories(LOCAL_STORY_SUMMARIES, includePrivate962);
  }, [storiesProp, storyIds, includePrivate962]);

  const activeStoryId = useMemo(() => {
    if (storyProp) return storyProp.id;
    if (
      storyId &&
      (includePrivate962 || !isPrivateStoryId(storyId)) &&
      getStorySummaryById(storyId)
    ) {
      return storyId;
    }
    return (
      stories[0]?.id ??
      filterPublicStories(LOCAL_STORY_SUMMARIES, includePrivate962)[0]?.id ??
      LOCAL_STORY_SUMMARIES[0].id
    );
  }, [storyProp, storyId, stories, includePrivate962]);

  const hasInlineFullStory = useMemo(() => {
    if (storyProp) return true;
    const matchedPropEntry = stories.find((entry) => entry.id === activeStoryId);
    return Boolean(matchedPropEntry && isFullStory(matchedPropEntry));
  }, [storyProp, stories, activeStoryId]);

  const isSmUp = useMediaQuery('(min-width: 640px)', { defaultValue: true });
  const [manifest, setManifest] = useState<StoryManifestPayload | null>(() =>
    getCachedStoryManifest(activeStoryId)
  );
  const [manifestStatus, setManifestStatus] = useState<'loading' | 'ready' | 'error'>(() =>
    hasInlineFullStory || getCachedStoryManifest(activeStoryId) ? 'ready' : 'loading'
  );
  const [manifestRetryCount, setManifestRetryCount] = useState(0);

  useEffect(() => {
    void manifestRetryCount;
    let active = true;
    const cached = getCachedStoryManifest(activeStoryId);
    if (cached) {
      setManifest(cached);
      setManifestStatus('ready');
      return () => {
        active = false;
      };
    }
    if (!hasInlineFullStory) {
      setManifestStatus('loading');
    } else {
      setManifestStatus('ready');
    }
    void loadStoryManifest(activeStoryId)
      .then((loaded) => {
        if (!active) return;
        if (loaded) {
          setManifest(loaded);
          setManifestStatus('ready');
        } else if (!hasInlineFullStory) {
          setManifestStatus('error');
        }
      })
      .catch(() => {
        if (active && !hasInlineFullStory) {
          setManifestStatus('error');
        }
      });
    return () => {
      active = false;
    };
  }, [activeStoryId, hasInlineFullStory, manifestRetryCount]);

  const activeManifest = manifest?.story.id === activeStoryId ? manifest : null;

  const fullStory = useMemo<EnrichedLocalStory | null>(() => {
    if (storyProp) return storyProp;
    if (activeManifest) return activeManifest.story;
    const matchedPropEntry = stories.find((entry) => entry.id === activeStoryId);
    if (matchedPropEntry && isFullStory(matchedPropEntry)) {
      return matchedPropEntry;
    }
    return null;
  }, [storyProp, activeManifest, stories, activeStoryId]);

  const story = useMemo<EnrichedLocalStory>(() => {
    if (fullStory) return fullStory;
    const summary = getStorySummaryById(activeStoryId) ?? LOCAL_STORY_SUMMARIES[0];
    return buildFallbackStoryFromSummary(summary);
  }, [fullStory, activeStoryId]);

  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const scrollBodyRef = useRef<HTMLDivElement | null>(null);
  const onCloseRef = useRef(onClose);
  const onNavigateRef = useRef(onNavigate);
  const onNavigateIdRef = useRef(onNavigateId);
  onCloseRef.current = onClose;
  onNavigateRef.current = onNavigate;
  onNavigateIdRef.current = onNavigateId;

  const storyMapLayer = useMemo(
    () =>
      selectHistoricLayerForStory({
        era: story.era,
        lat: story.landmark?.lat,
        lon: story.landmark?.lon,
        preferredHistoricLayerId: story.preferredHistoricLayerId,
        focalMapYear: story.focalMapYear,
      }),
    [
      story.era,
      story.landmark?.lat,
      story.landmark?.lon,
      story.preferredHistoricLayerId,
      story.focalMapYear,
    ]
  );
  const [transcriptOpen, setTranscriptOpen] = useState(false);
  const [manifestDurationSec, setManifestDurationSec] = useState<number | undefined>(undefined);
  const [spokenScriptState, setSpokenScriptState] = useState<{
    storyId: string;
    segments: readonly string[];
  } | null>(null);
  const spokenScriptSegments =
    spokenScriptState?.storyId === story.id ? spokenScriptState.segments : null;

  // Persistent app-level read-aloud audio tour state (split contexts avoid per-second modal re-renders)
  const audioActions = useAudioTourActions();
  const audioPlayback = useAudioTourPlayback();
  const audioProgress = useAudioTourProgress();
  const speechAvailable = audioPlayback.speechAvailable;
  const narratorVoice = audioPlayback.narratorVoice ?? 'female';
  const isCurrentStoryAudio = audioPlayback.activeStory?.id === story.id;
  const isPlaying = isCurrentStoryAudio && audioPlayback.isPlaying;
  const isPaused = isCurrentStoryAudio && audioPlayback.isPaused;
  const otherPlayingTitle =
    !isCurrentStoryAudio && audioPlayback.isPlaying
      ? (audioPlayback.activeStory?.title ?? audioPlayback.activeGuidedStop?.stopTitle ?? null)
      : null;
  const speechRate = audioPlayback.speechRate;
  const currentSegmentIndex = isCurrentStoryAudio ? audioProgress.currentSegmentIndex : 0;
  const speechError = isCurrentStoryAudio ? audioPlayback.speechError : null;
  const autoAdvance = audioPlayback.autoAdvance;
  const segmentRefs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    let active = true;
    void import('../data/audioManifest.json')
      .then((mod) => {
        if (!active) return;
        const payload = mod.default as {
          tracks?: Record<
            string,
            { male?: { durationSec?: number }; female?: { durationSec?: number } }
          >;
        };
        const track = payload.tracks?.[`story:${story.id}`];
        const sec =
          track?.[narratorVoice]?.durationSec ??
          track?.female?.durationSec ??
          track?.male?.durationSec;
        setManifestDurationSec(sec);
      })
      .catch(() => {
        // Fallback to active audio element duration when playing
      });
    return () => {
      active = false;
    };
  }, [story.id, narratorVoice]);

  useEffect(() => {
    if (!transcriptOpen) return;
    let active = true;
    void import('../data/audioNarrationScripts.json')
      .then((mod) => {
        if (!active) return;
        const payload = mod.default as {
          tracks?: Record<string, { segments?: string[] }>;
        };
        const segs = payload.tracks?.[`story:${story.id}`]?.segments;
        setSpokenScriptState(
          segs && segs.length > 0 ? { storyId: story.id, segments: segs } : null
        );
      })
      .catch(() => {
        if (active) setSpokenScriptState(null);
      });
    return () => {
      active = false;
    };
  }, [story.id, transcriptOpen]);

  const queueIds = useMemo(() => stories.map((entry) => entry.id), [stories]);

  const currentIndex = useMemo(
    () => stories.findIndex((entry) => entry.id === story.id),
    [stories, story.id]
  );
  const safeIndex = Math.max(currentIndex, 0);
  const hasPrev = safeIndex > 0;
  const hasNext = safeIndex < stories.length - 1;
  const prevStory = hasPrev ? stories[safeIndex - 1] : null;
  const nextStory = hasNext ? stories[safeIndex + 1] : null;

  // Prefetch the next stop's compact JSON manifest in the background for instant Next Stop transitions
  useEffect(() => {
    if (nextStory?.id) {
      prefetchStoryManifest(nextStory.id);
    }
  }, [nextStory?.id]);

  const adventure = useMemo(
    () => WALKING_ADVENTURES_INDEX.find((entry) => entry.id === story.adventureId),
    [story.adventureId]
  );
  const trailAccent = adventure?.accentColor ?? ARCHIVAL_PALETTE.potteriesBrick;
  const trailProgressPercent =
    stories.length > 0 ? Math.round(((safeIndex + 1) / stories.length) * 100) : 100;

  const speechSegments = useMemo(
    () => [story.title, ...story.paragraphs].filter((seg) => seg.trim().length > 0),
    [story.title, story.paragraphs]
  );

  const estimatedMinutes = useMemo(() => {
    const words = speechSegments.join(' ').trim().split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.round(words / 155));
  }, [speechSegments]);

  const handleTogglePlayPause = useCallback(() => {
    if (fullStory) {
      audioActions.togglePlayPause(fullStory, queueIds);
    } else if (isCurrentStoryAudio && isPlaying) {
      audioActions.toggleMiniPlayPause();
    } else {
      void audioActions.playStoryById(story.id, queueIds);
    }
  }, [audioActions, fullStory, isCurrentStoryAudio, isPlaying, story.id, queueIds]);

  const handleToggleSpeed = useCallback(() => {
    audioActions.cycleSpeechRate();
  }, [audioActions]);

  const handleClose = useCallback(() => {
    // Keep audio playing in the persistent mini-player when mounted inside App's AudioTourProvider.
    // When rendered standalone without an outer provider, stop speech so audio is not orphaned.
    if (!hasExternalAudioProvider) {
      audioActions.stopSpeech();
    }
    onCloseRef.current();
  }, [audioActions, hasExternalAudioProvider]);

  const handleNavigate = useCallback(
    (target: StoryNavEntry) => {
      if (isCurrentStoryAudio) {
        if (audioPlayback.isPlaying && !audioPlayback.isPaused) {
          if (isFullStory(target)) {
            audioActions.playStory(target, queueIds);
          } else {
            void audioActions.playStoryById(target.id, queueIds);
          }
        } else {
          audioActions.stopSpeech();
        }
      }
      onNavigateIdRef.current?.(target.id);
      if (onNavigateRef.current) {
        if (isFullStory(target)) {
          onNavigateRef.current(target);
        } else {
          void loadStoryManifest(target.id)
            .then((loaded) => {
              if (loaded) onNavigateRef.current?.(loaded.story);
            })
            .catch(() => {
              // Handled by the activeStoryId manifest effect error state
            });
        }
      }
    },
    [audioActions, audioPlayback.isPaused, audioPlayback.isPlaying, isCurrentStoryAudio, queueIds]
  );

  // Sync modal stop view when auto-advance or Media Session skips to another stop
  const registerStoryAdvanceListener = audioActions.registerStoryAdvanceListener;
  useEffect(() => {
    registerStoryAdvanceListener((nextStoryId) => {
      onNavigateIdRef.current?.(nextStoryId);
      if (onNavigateRef.current) {
        void loadStoryManifest(nextStoryId)
          .then((loaded) => {
            if (loaded) onNavigateRef.current?.(loaded.story);
          })
          .catch(() => {
            // Handled by the activeStoryId manifest effect error state
          });
      }
    });
    return () => {
      registerStoryAdvanceListener(null);
    };
  }, [registerStoryAdvanceListener]);

  const [sourcesExpanded, setSourcesExpanded] = useState(false);
  const {
    notice: shareStatus,
    showNotice: showShareNotice,
    reset: resetShareStatus,
  } = useCopyFeedback({
    successDurationMs: 2600,
    failureDurationMs: 2600,
  });
  const sourcesDetailsRef = useRef<HTMLDetailsElement | null>(null);
  const thenAndNowSectionRef = useRef<HTMLDivElement | null>(null);

  const comparisonPairIds = useMemo(
    () =>
      filterSamePlaceComparisonIdsForStory(
        story.id,
        findComparisonIdsForStory(story.id, story.landmarkId)
      ),
    [story.id, story.landmarkId]
  );
  const [activeComparisonPairId, setActiveComparisonPairId] = useState<string | null>(
    () => comparisonPairIds[0] ?? null
  );
  const resolvedComparisonPairId =
    activeComparisonPairId && comparisonPairIds.includes(activeComparisonPairId)
      ? activeComparisonPairId
      : (comparisonPairIds[0] ?? null);
  const activeComparisonExplanation = useMemo(
    () =>
      resolvedComparisonPairId
        ? getSamePlaceComparisonExplanation(story.id, resolvedComparisonPairId)
        : null,
    [story.id, resolvedComparisonPairId]
  );

  const inlineComparisonPair = useMemo(
    () =>
      activeManifest?.comparisonPairs.find((pair) => pair.id === resolvedComparisonPairId) ?? null,
    [activeManifest, resolvedComparisonPairId]
  );

  const storyDistanceLabel = useMemo(
    () => formatPlainDistance(story.walk.meters),
    [story.walk.meters]
  );
  const storyDirectionsUrl = useMemo(
    () => buildGoogleMapsDirectionsUrl(story.landmark.lat, story.landmark.lon),
    [story.landmark.lat, story.landmark.lon]
  );

  useEffect(() => {
    if (!story.id) return;
    setActiveComparisonPairId(comparisonPairIds[0] ?? null);
    resetShareStatus();
  }, [story.id, comparisonPairIds, resetShareStatus]);

  const handleShareStory = useCallback(async () => {
    const outcome = await shareStoryLink({
      storyId: story.id,
      title: story.title,
      hook: story.hook,
    });
    if (outcome === 'shared') {
      showShareNotice('Story shared');
    } else if (outcome === 'copied') {
      showShareNotice('Story link copied');
    } else if (outcome === 'failed') {
      showShareNotice('Copy link from address bar');
    }
  }, [story.hook, story.id, story.title, showShareNotice]);

  const handleJumpToSources = useCallback(() => {
    setSourcesExpanded(true);
    const detailsEl = sourcesDetailsRef.current;
    if (detailsEl) {
      detailsEl.open = true;
      detailsEl.scrollIntoView?.({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'nearest',
      });
    }
  }, []);

  const heroGalleryItem = activeManifest?.platesByFile.get(story.heroImageFile) ?? null;

  const storyPhotos = useMemo(() => {
    if (!activeManifest) return [];
    const inlineFiles = getInlinePhotosForStory(story.id).map((cue) => cue.file);
    const files = Array.from(new Set([story.heroImageFile, ...inlineFiles]));
    const resolved: GalleryItem[] = [];
    for (const file of files) {
      const plate = activeManifest.platesByFile.get(file);
      if (plate) resolved.push(plate);
    }
    return resolved;
  }, [activeManifest, story.heroImageFile, story.id]);

  const inlinePhotosByParagraph = useMemo(() => {
    const map = new Map<number, { cue: StoryInlinePhotoCue; plate: GalleryItem }[]>();
    if (!activeManifest) return map;
    for (const cue of getInlinePhotosForStory(story.id)) {
      const plate = activeManifest.platesByFile.get(cue.file);
      if (!plate) continue;
      const bucket = map.get(cue.paragraphIndex) ?? [];
      bucket.push({ cue, plate });
      map.set(cue.paragraphIndex, bucket);
    }
    return map;
  }, [activeManifest, story.id]);

  useBodyScrollLock(true);

  // Open native <dialog> and restore focus on close
  useEffect(() => {
    const dialog = dialogRef.current;
    const previouslyFocused = document.activeElement as HTMLElement | null;

    if (dialog && !dialog.open) {
      if (typeof dialog.showModal === 'function') {
        dialog.showModal();
      } else {
        dialog.setAttribute('open', '');
      }
    }
    closeBtnRef.current?.focus();

    return () => {
      if (dialog?.open && typeof dialog.close === 'function') {
        dialog.close();
      }
      previouslyFocused?.focus?.();
    };
  }, []);

  // Scroll reader body back to top and ensure focus stays inside dialog when switching stops
  useEffect(() => {
    if (story.id && scrollBodyRef.current) {
      scrollBodyRef.current.scrollTop = 0;
    }
    const dialog = dialogRef.current;
    if (story.id && dialog && !isLightboxOpen && !dialog.contains(document.activeElement)) {
      closeBtnRef.current?.focus();
    }
  }, [story.id, isLightboxOpen]);

  // Keyboard navigation (Escape, ArrowLeft, ArrowRight) when Lightbox is not open on top
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (isLightboxOpen) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        handleClose();
        return;
      }
      const target = event.target;
      if (
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement ||
        (target instanceof HTMLElement && target.isContentEditable)
      ) {
        return;
      }
      if (event.key === 'ArrowLeft' && prevStory) {
        event.preventDefault();
        handleNavigate(prevStory);
      } else if (event.key === 'ArrowRight' && nextStory) {
        event.preventDefault();
        handleNavigate(nextStory);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isLightboxOpen, prevStory, nextStory, handleClose, handleNavigate]);

  const readAloudPercent = isPlaying
    ? Math.min(100, Math.round(((currentSegmentIndex + 1) / speechSegments.length) * 100))
    : 0;

  // Scroll the active spoken segment into view while respecting prefers-reduced-motion
  useEffect(() => {
    if (!isPlaying) return;
    const activeEl = segmentRefs.current[currentSegmentIndex];
    if (!activeEl || typeof activeEl.scrollIntoView !== 'function') return;
    activeEl.scrollIntoView({
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      block: 'nearest',
    });
  }, [isPlaying, currentSegmentIndex]);

  const didYouKnowSegmentIndex = -1;
  const isDidYouKnowActive = false;
  const isWhatsStillThereAudioActive =
    isPlaying && speechSegments.length > 1 && currentSegmentIndex === speechSegments.length - 1;

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: native <dialog> handles Escape via onCancel and window keydown; onClick closes on backdrop click
    <dialog
      ref={dialogRef}
      aria-modal="true"
      aria-labelledby="story-reader-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!isLightboxOpen) {
          handleClose();
        }
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) {
          handleClose();
        }
      }}
      className={`lightbox-dialog fixed inset-0 z-40 m-0 sm:m-auto w-full h-full max-w-none max-h-none sm:w-[calc(100%-2rem)] sm:max-w-3xl sm:h-[92dvh] sm:max-h-[92dvh] bg-paper-bg text-ink-primary p-0 ${DESKTOP_MODAL_RADIUS_CLASS} shadow-modal overflow-hidden backdrop:bg-scrim-espresso/75 backdrop:backdrop-blur-xs`}
    >
      <div className="lightbox-panel-reveal flex flex-col h-full w-full overflow-hidden">
        {/* Top Trail Progress Bar */}
        <header className="shrink-0 bg-paper-bg border-b border-border-hairline">
          <div className="px-3 sm:px-6 py-1.5 sm:py-2.5 flex items-center justify-between gap-1.5 sm:gap-2">
            <div className="min-w-0 flex items-center gap-1.5 sm:gap-2">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: trailAccent }}
                aria-hidden="true"
              />
              <p className="text-copy-meta font-semibold text-ink-primary min-w-0 truncate tabular-nums leading-snug">
                <span>
                  Story {safeIndex + 1} of {stories.length}
                </span>
                {adventure && (
                  <span className="hidden sm:inline">
                    <span aria-hidden="true"> · </span>
                    <span className="text-ink-primary font-semibold">{adventure.shortTitle}</span>
                  </span>
                )}
              </p>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <CopyActionButton
                copied={Boolean(shareStatus)}
                idleLabel="Share"
                idleContext={`story: ${story.title}`}
                copiedContext={`story link: ${story.title}`}
                idleIcon={
                  <Share2 className="w-4 h-4 sm:w-3.5 sm:h-3.5 shrink-0" aria-hidden="true" />
                }
                copiedIcon={
                  <Check
                    className="w-4 h-4 sm:w-3.5 sm:h-3.5 shrink-0 text-[#C8E6C9]"
                    aria-hidden="true"
                  />
                }
                labelClassName="hidden sm:inline"
                onClick={() => void handleShareStory()}
                className="inline-flex items-center justify-center gap-1.5 min-w-[44px] min-h-[44px] sm:min-w-0 sm:min-h-[40px] px-2.5 sm:px-3 py-2 rounded-full bg-surface-muted text-ink-primary hover:bg-card-surface border border-control-border text-xs font-semibold transition-colors cursor-pointer"
              />

              <button
                type="button"
                data-testid="story-explore-year-map-btn"
                onClick={() => {
                  onShowOnMap(story.landmarkId, story.adventureId, story.id, storyMapLayer.layerId);
                }}
                aria-label={`Explore on the ${storyMapLayer.yearLabel} Map`}
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 min-h-[44px] sm:min-h-[40px] rounded-full bg-potteries-brick text-scrim-espresso hover:bg-potteries-brick-hover text-xs font-semibold transition-colors cursor-pointer shadow-card whitespace-nowrap"
              >
                <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>
                  <span className="hidden sm:inline">Explore on the </span>
                  {storyMapLayer.yearLabel} Map
                </span>
              </button>

              <button
                ref={closeBtnRef}
                type="button"
                onClick={handleClose}
                aria-label="Close story"
                className="inline-flex items-center justify-center w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-surface-muted text-ink-primary hover:bg-border-hairline border border-control-border transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Thin Trail-Coloured Progress Bar */}
          <div className="h-1 w-full bg-border-hairline overflow-hidden" aria-hidden="true">
            <div
              className="h-full w-full origin-left transition-transform duration-300 motion-reduce:transition-none"
              style={{
                transform: `scaleX(${trailProgressPercent / 100})`,
                backgroundColor: trailAccent,
              }}
            />
          </div>
        </header>

        {/* Visually hidden polite announcer for story changes and share status */}
        <div role="status" aria-live="polite" className="sr-only">
          {shareStatus
            ? `${shareStatus}: ${story.title}`
            : `Story ${safeIndex + 1} of ${stories.length}: ${story.title}`}
        </div>

        {/* Scrollable Illustrated Story Body */}
        <div ref={scrollBodyRef} className="flex-1 min-h-0 overflow-y-auto">
          <div
            key={story.id}
            className="view-reveal px-4 sm:px-8 pt-2.5 sm:pt-5 pb-7 space-y-3 sm:space-y-6 max-w-2xl mx-auto"
          >
            {/* Story Title & Hook (narrative-first above the fold on mobile) */}
            <div className="space-y-2 sm:space-y-2.5 pb-3 sm:pb-4 border-b border-border-hairline">
              <h2
                id="story-reader-title"
                className="text-2xl sm:text-3xl font-semibold text-ink-primary leading-tight"
              >
                {story.title}
              </h2>
              <p className="font-serif italic font-normal text-base sm:text-lg text-ink-secondary leading-relaxed">
                {story.hook}
              </p>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleJumpToSources}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[44px] sm:min-h-[36px] rounded-full bg-surface-muted text-ink-secondary hover:text-ink-primary hover:bg-card-surface border border-control-border text-xs font-semibold transition-colors cursor-pointer"
                >
                  <BookOpen
                    className="w-3.5 h-3.5 shrink-0 text-potteries-brick"
                    aria-hidden="true"
                  />
                  <span>{story.sourceIds.length} verified sources</span>
                </button>
                {(() => {
                  const linkedTimelineEvent =
                    TIMELINE_EVENTS_BY_LANDMARK_ID[story.landmarkId]?.[0] ?? null;
                  const fallbackEra = story.timelineEras?.[0] ?? null;
                  if (linkedTimelineEvent && onJumpToTimelineEvent) {
                    return (
                      <button
                        type="button"
                        data-testid="story-reader-timeline-link"
                        onClick={() => onJumpToTimelineEvent(linkedTimelineEvent.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[44px] sm:min-h-[36px] rounded-full bg-surface-muted text-ink-secondary hover:text-ink-primary hover:bg-card-surface border border-control-border text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <Clock
                          className="w-3.5 h-3.5 shrink-0 text-potteries-brick"
                          aria-hidden="true"
                        />
                        <span>View on Timeline ({linkedTimelineEvent.year})</span>
                      </button>
                    );
                  }
                  if (fallbackEra && onJumpToTimelineEra) {
                    return (
                      <button
                        type="button"
                        data-testid="story-reader-timeline-link"
                        onClick={() => onJumpToTimelineEra(fallbackEra)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[44px] sm:min-h-[36px] rounded-full bg-surface-muted text-ink-secondary hover:text-ink-primary hover:bg-card-surface border border-control-border text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <Clock
                          className="w-3.5 h-3.5 shrink-0 text-potteries-brick"
                          aria-hidden="true"
                        />
                        <span>View on Timeline ({fallbackEra})</span>
                      </button>
                    );
                  }
                  return null;
                })()}
                {onJumpToCompare && comparisonPairIds.length > 0 && (
                  <button
                    type="button"
                    data-testid="story-reader-then-now-jump"
                    onClick={() => {
                      thenAndNowSectionRef.current?.scrollIntoView?.({
                        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
                        block: 'nearest',
                      });
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[44px] sm:min-h-[36px] rounded-full bg-surface-muted text-blue-brick hover:text-ink-primary hover:bg-card-surface border border-control-border text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <Columns2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      Then &amp; Now
                      {comparisonPairIds.length > 1 ? ` (${comparisonPairIds.length})` : ''}
                    </span>
                  </button>
                )}
              </div>
            </div>

            {/* Option C: Waveform Audio Deck (Midlands Neural MP3 Narration — immediately visible above the fold) */}
            {AUDIO_NARRATION_ENABLED && (
              <section
                data-testid="story-waveform-audio-deck"
                aria-label="Listen Together read-aloud player"
                className="rounded-2xl bg-card-surface border border-border-hairline p-3 sm:p-5 space-y-2 sm:space-y-3 shadow-card"
              >
                {speechAvailable ? (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-2.5">
                      <div className="flex items-center gap-3 min-w-0">
                        <button
                          type="button"
                          onClick={handleTogglePlayPause}
                          aria-label={
                            isPlaying && !isPaused
                              ? 'Pause read-aloud'
                              : otherPlayingTitle
                                ? 'Play this story instead'
                                : 'Play read-aloud'
                          }
                          className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-potteries-brick text-scrim-espresso hover:bg-potteries-brick-hover transition-colors cursor-pointer shrink-0 shadow-card"
                        >
                          {isPlaying && !isPaused ? (
                            <Pause className="w-5 h-5" aria-hidden="true" />
                          ) : (
                            <Play className="w-5 h-5 translate-x-0.5" aria-hidden="true" />
                          )}
                        </button>
                        <div className="min-w-0">
                          <span className="inline-flex items-center gap-1.5 text-sm font-bold text-ink-primary">
                            <Volume2
                              className="w-4 h-4 text-potteries-brick shrink-0"
                              aria-hidden="true"
                            />
                            <span>Listen Together</span>
                          </span>
                          <p className="text-xs text-ink-secondary">
                            Midlands narrator · ~{estimatedMinutes} min read
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        {/* Female / Male Midlands Voice Toggle */}
                        {audioActions.setNarratorVoice && (
                          /* biome-ignore lint/a11y/useSemanticElements: segmented voice toggle uses ARIA group */
                          <div
                            role="group"
                            aria-label="Narrator voice"
                            data-testid="story-voice-toggle"
                            className="inline-flex p-0.5 rounded-full bg-surface-muted border border-control-border"
                          >
                            {(['female', 'male'] as const).map((voice) => {
                              const active = narratorVoice === voice;
                              return (
                                <button
                                  key={voice}
                                  type="button"
                                  aria-pressed={active}
                                  onClick={() => audioActions.setNarratorVoice?.(voice)}
                                  className={`px-2.5 py-1.5 min-h-[44px] sm:min-h-[36px] rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                                    active
                                      ? 'bg-potteries-brick text-scrim-espresso shadow-card'
                                      : 'text-ink-primary hover:bg-card-surface/70'
                                  }`}
                                >
                                  {voice === 'female' ? 'Female' : 'Male'}
                                </button>
                              );
                            })}
                          </div>
                        )}

                        {(() => {
                          const rateMeta = getSpeechRateMeta(speechRate);
                          return (
                            <button
                              type="button"
                              data-testid="story-speed-toggle"
                              onClick={handleToggleSpeed}
                              aria-label={`Read-aloud speed: ${rateMeta.prefix}${rateMeta.badge}. Tap to cycle speed.`}
                              className="px-3 py-1.5 min-h-[44px] sm:min-h-[36px] rounded-full bg-paper-bg text-ink-primary border border-control-border hover:bg-surface-muted text-xs font-semibold whitespace-nowrap cursor-pointer shrink-0 tabular-nums"
                            >
                              <span className="hidden sm:inline">{rateMeta.prefix}</span>
                              <span>{rateMeta.badge}</span>
                            </button>
                          );
                        })()}
                      </div>
                    </div>

                    {/* Interactive Seekable Waveform Timeline */}
                    <StoryAudioWaveformTimeline
                      storyId={story.id}
                      isCurrentStoryAudio={isCurrentStoryAudio}
                      isPlaying={isPlaying}
                      currentSegmentIndex={currentSegmentIndex}
                      speechSegmentsLength={speechSegments.length}
                      readAloudPercent={readAloudPercent}
                      manifestDurationSec={manifestDurationSec}
                    />

                    {speechError ? (
                      <div
                        role="alert"
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-potteries-brick/10 border border-potteries-brick/35 px-3 py-2 text-xs text-potteries-brick"
                      >
                        <span className="font-medium">{speechError}</span>
                        <button
                          type="button"
                          onClick={() =>
                            audioActions.playStory(story, queueIds, currentSegmentIndex)
                          }
                          className="inline-flex items-center gap-1 px-3 py-1.5 min-h-[44px] sm:min-h-[36px] rounded-full bg-potteries-brick text-scrim-espresso font-semibold hover:bg-potteries-brick-hover transition-colors cursor-pointer shrink-0"
                        >
                          Retry
                        </button>
                      </div>
                    ) : otherPlayingTitle ? (
                      <div
                        role="status"
                        aria-live="polite"
                        data-testid="story-other-audio-notice"
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-paper-bg border border-control-border px-3 py-2 text-xs text-ink-primary"
                      >
                        <span className="min-w-0 flex-1">
                          {audioPlayback.isPaused
                            ? 'Paused on another story: '
                            : 'Currently playing: '}
                          <strong className="font-semibold">{otherPlayingTitle}</strong>
                        </span>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={handleTogglePlayPause}
                            className="inline-flex items-center gap-1 px-3 py-1.5 min-h-[44px] sm:min-h-[34px] rounded-full bg-potteries-brick text-scrim-espresso font-semibold hover:bg-potteries-brick-hover transition-colors cursor-pointer"
                          >
                            Switch to this story
                          </button>
                          <button
                            type="button"
                            onClick={audioActions.stopSpeech}
                            className="inline-flex items-center gap-1 px-3 py-1.5 min-h-[44px] sm:min-h-[34px] rounded-full bg-surface-muted text-ink-primary border border-control-border hover:bg-card-surface font-semibold transition-colors cursor-pointer"
                          >
                            Stop
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                        <p role="status" aria-live="polite" className="text-xs text-ink-secondary">
                          {isPlaying
                            ? isPaused
                              ? 'Paused — tap play to continue listening.'
                              : `Listening (${currentSegmentIndex + 1} of ${speechSegments.length})…`
                            : 'Tap play to hear this story narrated with a Midlands voice.'}
                        </p>
                        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            data-testid="story-transcript-toggle"
                            aria-expanded={transcriptOpen}
                            aria-controls="story-spoken-transcript"
                            onClick={() => setTranscriptOpen((prev) => !prev)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[44px] sm:min-h-[36px] rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                              transcriptOpen
                                ? 'bg-potteries-brick text-scrim-espresso border-potteries-brick'
                                : 'bg-paper-bg text-ink-primary border-control-border hover:bg-surface-muted'
                            }`}
                          >
                            <FileText className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>{transcriptOpen ? 'Hide transcript' : 'Transcript'}</span>
                          </button>
                          <button
                            type="button"
                            aria-pressed={autoAdvance}
                            onClick={audioActions.toggleAutoAdvance}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[44px] sm:min-h-[36px] rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                              autoAdvance
                                ? 'bg-[#3E5C45] text-white border-[#3E5C45]'
                                : 'bg-paper-bg text-ink-primary border-control-border hover:bg-surface-muted'
                            }`}
                          >
                            <Repeat className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>Auto-advance {autoAdvance ? 'on' : 'off'}</span>
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Collapsible Spoken Transcript Panel */}
                    {transcriptOpen && (
                      <div
                        id="story-spoken-transcript"
                        data-testid="story-spoken-transcript"
                        className={`${DISCLOSURE_REVEAL_CLASS} rounded-xl bg-paper-bg border border-border-hairline p-3.5 space-y-2 max-h-56 overflow-y-auto`}
                      >
                        <p className="text-micro-label text-potteries-brick font-sans">
                          Spoken Narration Script
                        </p>
                        <ol className="space-y-1.5 text-xs leading-relaxed text-ink-secondary">
                          {(spokenScriptSegments ?? speechSegments).map((line, idx) => {
                            const activeLine = isPlaying && currentSegmentIndex === idx;
                            const lineKey = `${story.id}-line-${line.slice(0, 32)}-${line.length}`;
                            return (
                              <li key={lineKey}>
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (isCurrentStoryAudio && isPlaying) {
                                      audioActions.seekToSegment?.(idx);
                                    } else {
                                      audioActions.playStory(story, queueIds, idx);
                                    }
                                  }}
                                  className={`w-full text-left rounded-lg px-2.5 py-1.5 transition-colors cursor-pointer ${
                                    activeLine
                                      ? 'bg-potteries-brick/12 text-ink-primary font-semibold'
                                      : 'hover:bg-surface-muted text-ink-secondary'
                                  }`}
                                >
                                  {line}
                                </button>
                              </li>
                            );
                          })}
                        </ol>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="flex items-start gap-2.5 text-copy-secondary text-ink-secondary">
                    <Volume2
                      className="w-4 h-4 text-potteries-brick shrink-0 mt-1"
                      aria-hidden="true"
                    />
                    <span>
                      <strong className="text-ink-primary">Listen Together:</strong> Read-aloud
                      audio is unavailable in this browser, but you can read the full story below.
                    </span>
                  </div>
                )}
              </section>
            )}

            <div className="flex flex-col gap-4 sm:gap-6">
              {heroGalleryItem &&
                (() => {
                  const heroFrameAspect = 16 / 10;
                  const useHeroMatte = shouldUseArchivalMatte(
                    heroGalleryItem.variant,
                    heroFrameAspect
                  );
                  return (
                    <figure className="order-2 sm:order-1 bg-surface-muted rounded-2xl sm:rounded-3xl border border-border-hairline p-1.5 sm:p-4 space-y-2 shadow-card">
                      <div
                        data-story-hero-media-mode={useHeroMatte ? 'matte' : 'cover'}
                        className={`relative group rounded-t-2xl sm:rounded-t-[2.25rem] rounded-b-xl sm:rounded-b-2xl overflow-hidden has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[#1F5E5B] ${
                          useHeroMatte ? 'bg-surface-muted/70' : 'bg-[#1A1816]'
                        }`}
                      >
                        <ResponsivePicture
                          file={heroGalleryItem.file}
                          alt={heroGalleryItem.alt}
                          variant={heroGalleryItem.variant}
                          mode={isSmUp ? 'display' : 'thumbnail'}
                          sizes="(min-width: 768px) 672px, calc(100vw - 32px)"
                          width={heroGalleryItem.variant?.width ?? 1200}
                          height={heroGalleryItem.variant?.height ?? 800}
                          loading="eager"
                          decoding="async"
                          fetchPriority="high"
                          pictureClassName={
                            useHeroMatte
                              ? 'flex items-center justify-center w-full aspect-[16/10] max-h-[220px] sm:max-h-[360px] p-1.5 sm:p-2'
                              : 'block w-full aspect-[16/10] max-h-[220px] sm:max-h-[360px]'
                          }
                          className={
                            useHeroMatte
                              ? 'max-w-full max-h-full w-auto h-auto object-contain group-hover:scale-[1.01] transition-transform duration-300 motion-reduce:transform-none motion-reduce:transition-none'
                              : 'w-full h-full object-cover group-hover:scale-[1.01] transition-transform duration-300 motion-reduce:transform-none motion-reduce:transition-none'
                          }
                        />
                        {!useHeroMatte && (
                          <>
                            <div
                              data-testid="story-hero-scrim"
                              aria-hidden="true"
                              className="absolute inset-x-0 bottom-0 h-20 bg-linear-to-t from-scrim-espresso/75 to-transparent"
                            />
                            <div className="absolute bottom-3 left-3 right-3 sm:right-32 flex flex-wrap items-center gap-1.5 pointer-events-none">
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-potteries-brick text-scrim-espresso text-xs font-semibold shadow-card">
                                <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>{storyDistanceLabel}</span>
                              </span>
                              <span className="px-2.5 py-1 rounded-full bg-scrim-espresso/85 text-ink-primary border border-white/15 backdrop-blur-xs text-xs font-semibold tabular-nums shadow-card">
                                {story.era}
                              </span>
                            </div>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={() => onSelectImage(heroGalleryItem, storyPhotos)}
                          aria-label={
                            useHeroMatte ? `Zoom photograph: ${heroGalleryItem.caption}` : undefined
                          }
                          className="absolute inset-0 z-10 flex items-start sm:items-end justify-end p-3 cursor-pointer focus:outline-hidden"
                        >
                          {!useHeroMatte && (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-scrim-espresso/75 text-white text-xs font-medium backdrop-blur-xs border border-white/15">
                              <Expand className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Tap to zoom</span>
                              <span className="sr-only">
                                {' '}
                                photograph: {heroGalleryItem.caption}
                              </span>
                            </span>
                          )}
                        </button>
                      </div>
                      {useHeroMatte && (
                        <div
                          data-testid="story-hero-matte-meta"
                          className="flex flex-wrap items-center justify-between gap-2 px-1"
                        >
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-potteries-brick text-scrim-espresso text-xs font-semibold shadow-card">
                              <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>{storyDistanceLabel}</span>
                            </span>
                            <span className="px-2.5 py-1 rounded-full bg-card-surface text-ink-primary border border-border-hairline text-xs font-semibold tabular-nums shadow-card">
                              {story.era}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => onSelectImage(heroGalleryItem, storyPhotos)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[44px] sm:min-h-[36px] rounded-full bg-card-surface text-ink-primary border border-control-border hover:bg-potteries-brick hover:text-scrim-espresso text-xs font-medium transition-colors cursor-pointer"
                          >
                            <Expand className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Tap to zoom</span>
                            <span className="sr-only"> photograph: {heroGalleryItem.caption}</span>
                          </button>
                        </div>
                      )}
                      <figcaption className="px-1 text-copy-secondary text-ink-secondary">
                        <strong className="text-ink-primary">{heroGalleryItem.date}</strong> ·{' '}
                        {heroGalleryItem.caption}
                      </figcaption>
                    </figure>
                  );
                })()}

              {/* Read-Aloud Story Paragraphs (narrative-first above hero photo on mobile) */}
              <div
                data-testid="story-reader-paragraphs"
                className="order-1 sm:order-2 space-y-4 sm:space-y-5 text-[17px] sm:text-[18px] leading-[1.8] text-ink-primary"
              >
                {!fullStory && manifestStatus === 'loading' ? (
                  <div
                    role="status"
                    aria-live="polite"
                    data-testid="story-reader-loading-skeleton"
                    className="space-y-4 py-2 animate-pulse motion-reduce:animate-none"
                  >
                    <span className="sr-only">Loading story details…</span>
                    <div className="space-y-2">
                      <div className="h-4 w-full rounded bg-surface-muted" />
                      <div className="h-4 w-11/12 rounded bg-surface-muted" />
                      <div className="h-4 w-4/5 rounded bg-surface-muted" />
                    </div>
                    <div className="space-y-2">
                      <div className="h-4 w-full rounded bg-surface-muted" />
                      <div className="h-4 w-10/12 rounded bg-surface-muted" />
                      <div className="h-4 w-3/4 rounded bg-surface-muted" />
                    </div>
                  </div>
                ) : !fullStory && manifestStatus === 'error' ? (
                  <div
                    role="alert"
                    data-testid="story-reader-load-error"
                    className="rounded-2xl bg-surface-muted border border-border-hairline p-4 sm:p-5 space-y-3"
                  >
                    <p className="text-sm font-semibold text-ink-primary m-0">
                      Could not load the full story right now.
                    </p>
                    <p className="text-copy-secondary text-ink-secondary m-0">
                      Check your connection and try again to read the full paragraphs, Quick Fact,
                      and map clue.
                    </p>
                    <button
                      type="button"
                      data-testid="story-reader-retry-btn"
                      onClick={() => {
                        setManifestStatus('loading');
                        setManifestRetryCount((prev) => prev + 1);
                      }}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2 min-h-[44px] rounded-full bg-potteries-brick text-scrim-espresso hover:bg-potteries-brick-hover text-xs font-semibold shadow-card transition-colors cursor-pointer"
                    >
                      <span>Retry</span>
                    </button>
                  </div>
                ) : (
                  story.paragraphs.map((paragraph, idx) => {
                    const segIdx = Math.min(Math.max(1, speechSegments.length - 1), idx + 1);
                    const isActiveSegment =
                      (isPlaying || Boolean(speechError)) && currentSegmentIndex === segIdx;
                    const inlinePhotos = inlinePhotosByParagraph.get(idx) ?? [];
                    return (
                      <div key={paragraph} className="space-y-3.5">
                        <div
                          ref={(el) => {
                            segmentRefs.current[segIdx] = el;
                          }}
                          aria-current={isActiveSegment ? 'true' : undefined}
                          data-active-segment={isActiveSegment ? 'true' : undefined}
                          className={`flex items-start gap-2.5 rounded-r-xl border-l-4 transition-[background-color,border-color] duration-200 ${
                            isActiveSegment
                              ? 'border-potteries-brick bg-potteries-brick/10 pl-3.5 pr-2.5 py-2 text-ink-primary'
                              : 'border-transparent pl-0 py-0.5'
                          }`}
                        >
                          <p className="flex-1 min-w-0 m-0">{paragraph}</p>
                          {speechAvailable && (
                            <button
                              type="button"
                              onClick={() => audioActions.playStory(story, queueIds, segIdx)}
                              aria-label={`Read aloud from paragraph ${idx + 1}`}
                              title={`Listen from paragraph ${idx + 1}`}
                              className={`shrink-0 mt-0.5 inline-flex items-center justify-center w-11 h-11 sm:w-9 sm:h-9 rounded-full border transition-colors cursor-pointer ${
                                isActiveSegment
                                  ? 'bg-potteries-brick text-scrim-espresso border-potteries-brick'
                                  : 'bg-surface-muted text-potteries-brick border-control-border hover:bg-potteries-brick hover:text-scrim-espresso'
                              }`}
                            >
                              <Volume2 className="w-4 h-4" aria-hidden="true" />
                            </button>
                          )}
                        </div>

                        {inlinePhotos.map(({ cue, plate }) => {
                          const useInlineMatte = shouldUseArchivalMatte(plate.variant, 16 / 10);
                          return (
                            <figure
                              key={cue.file}
                              data-testid="story-inline-photo"
                              data-paragraph-index={idx}
                              data-audio-synced={isActiveSegment ? 'true' : undefined}
                              className={`rounded-2xl border p-3 sm:p-3.5 space-y-2.5 shadow-card transition-[border-color,box-shadow,background-color] duration-200 ${
                                isActiveSegment
                                  ? 'bg-card-surface border-potteries-brick ring-2 ring-potteries-brick/25'
                                  : 'bg-surface-muted border-border-hairline'
                              }`}
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="text-xs font-semibold text-ink-secondary tabular-nums">
                                  {plate.date}
                                </span>
                                {isActiveSegment && (
                                  <span
                                    data-testid="story-inline-photo-active-badge"
                                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-potteries-brick text-scrim-espresso text-xs font-semibold"
                                  >
                                    <Volume2 className="w-3 h-3 shrink-0" aria-hidden="true" />
                                    <span>Now narrating</span>
                                  </span>
                                )}
                              </div>

                              <button
                                type="button"
                                onClick={() => onSelectImage(plate, storyPhotos)}
                                aria-label={`Zoom photograph: ${plate.caption}`}
                                className={`group relative block w-full rounded-xl overflow-hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-potteries-brick ${
                                  useInlineMatte ? 'bg-paper-bg/80' : 'bg-scrim-espresso'
                                }`}
                              >
                                <span
                                  className={
                                    useInlineMatte
                                      ? 'flex items-center justify-center w-full aspect-[16/10] max-h-[260px] p-1.5'
                                      : 'block w-full aspect-[16/10] max-h-[260px]'
                                  }
                                >
                                  <ResponsivePicture
                                    file={plate.file}
                                    alt={plate.alt}
                                    variant={plate.variant}
                                    mode={isSmUp ? 'display' : 'thumbnail'}
                                    sizes="(min-width: 768px) 620px, calc(100vw - 40px)"
                                    width={plate.variant?.width ?? 1200}
                                    height={plate.variant?.height ?? 800}
                                    loading="lazy"
                                    decoding="async"
                                    pictureClassName={
                                      useInlineMatte
                                        ? 'flex items-center justify-center w-full h-full'
                                        : 'block w-full h-full'
                                    }
                                    className={
                                      useInlineMatte
                                        ? 'max-w-full max-h-full w-auto h-auto object-contain group-hover:scale-[1.01] transition-transform duration-200 motion-reduce:transform-none motion-reduce:transition-none'
                                        : 'w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200 motion-reduce:transform-none motion-reduce:transition-none'
                                    }
                                  />
                                </span>
                                <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-scrim-espresso/80 text-ink-primary border border-white/15 text-xs font-medium backdrop-blur-xs">
                                  <Expand className="w-3 h-3 shrink-0" aria-hidden="true" />
                                  <span>Zoom</span>
                                </span>
                              </button>

                              <figcaption className="space-y-1 text-copy-secondary leading-relaxed">
                                <p className="m-0 text-ink-primary">
                                  <strong className="text-potteries-brick font-semibold">
                                    What it shows:{' '}
                                  </strong>
                                  {cue.whatItShows}
                                </p>
                                <p className="m-0 text-ink-secondary">
                                  <strong className="text-ink-primary font-semibold">
                                    Why it matters:{' '}
                                  </strong>
                                  {cue.whyItMatters}
                                </p>
                              </figcaption>
                            </figure>
                          );
                        })}
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Quick Fact · Show a Kid Callout */}
            {story.didYouKnow.trim().length > 0 && (
              <section
                ref={(el) => {
                  segmentRefs.current[didYouKnowSegmentIndex] = el;
                }}
                aria-current={isDidYouKnowActive ? 'true' : undefined}
                data-active-segment={isDidYouKnowActive ? 'true' : undefined}
                className={`rounded-2xl bg-card-surface border p-4 sm:p-5 space-y-1.5 transition-[border-color,box-shadow] duration-200 ${
                  isDidYouKnowActive
                    ? 'border-potteries-brick border-l-4 ring-2 ring-potteries-brick/20'
                    : 'border-potteries-brick/45'
                }`}
              >
                <div className="flex items-center gap-2 text-potteries-brick">
                  <Lightbulb className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <h3 className="text-micro-label font-sans">Quick Fact · Show a Kid</h3>
                </div>
                <p className="text-copy-secondary text-ink-primary leading-relaxed">
                  {story.didYouKnow}
                </p>
              </section>
            )}

            {/* Inline Finger-Swipe Same-Place Then & Now Comparison */}
            {resolvedComparisonPairId && (
              <div ref={thenAndNowSectionRef} className="space-y-2.5">
                {comparisonPairIds.length > 1 && (
                  <fieldset
                    data-testid="story-inline-comparison-switcher"
                    aria-label="Choose Then & Now comparison plate"
                    className="flex flex-wrap items-center gap-1.5 border-0 p-0 m-0"
                  >
                    <span className="text-micro-label text-ink-secondary mr-1">
                      Then &amp; Now ({comparisonPairIds.length}):
                    </span>
                    {comparisonPairIds.map((pairId) => {
                      const isSelected = pairId === resolvedComparisonPairId;
                      return (
                        <button
                          key={pairId}
                          type="button"
                          onClick={() => setActiveComparisonPairId(pairId)}
                          aria-pressed={isSelected}
                          className={`min-h-[44px] sm:min-h-[36px] px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                            isSelected
                              ? 'bg-potteries-brick text-scrim-espresso border-potteries-brick'
                              : 'bg-surface-muted text-ink-primary border-control-border hover:border-potteries-brick hover:text-potteries-brick'
                          }`}
                        >
                          {getComparisonPairLabel(pairId)}
                        </button>
                      );
                    })}
                  </fieldset>
                )}
                <Suspense fallback={null}>
                  <LazyInlineThenNowCompare
                    pairId={resolvedComparisonPairId}
                    initialPair={inlineComparisonPair}
                    platesByFile={activeManifest?.platesByFile}
                    explanation={activeComparisonExplanation}
                    onOpenFullCompare={onJumpToCompare}
                  />
                </Suspense>
                {onJumpToCompare && comparisonPairIds.length > 0 && (
                  <div
                    data-testid="story-reader-compare-actions"
                    className="flex flex-wrap items-center gap-2 pt-1"
                  >
                    {comparisonPairIds.map((pairId) => (
                      <button
                        key={pairId}
                        type="button"
                        onClick={() => onJumpToCompare(pairId)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[44px] sm:min-h-[36px] rounded-xl bg-paper-bg text-potteries-brick border border-control-border hover:bg-surface-muted hover:border-potteries-brick text-xs font-semibold cursor-pointer transition-colors"
                      >
                        <Columns2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>
                          {comparisonPairIds.length > 1
                            ? `Compare: ${getComparisonPairLabel(pairId)}`
                            : 'Compare Then & Now'}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* "What's still there today" Clue + Distance + Map Spotlight & Get Directions CTAs */}
            {story.spotToday.trim().length > 0 && (
              <section
                data-testid="story-whats-still-there-today"
                data-audio-synced={isWhatsStillThereAudioActive ? 'true' : undefined}
                aria-labelledby="whats-still-there-heading"
                className={`rounded-2xl bg-card-surface border p-4 sm:p-5 space-y-3.5 shadow-card transition-[border-color,box-shadow] duration-200 ${
                  isWhatsStillThereAudioActive
                    ? 'border-potteries-brick ring-2 ring-potteries-brick/25'
                    : 'border-potteries-brick/45'
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2 text-potteries-brick">
                      <Compass className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <h3 id="whats-still-there-heading" className="text-micro-label font-sans">
                        What&apos;s still there today
                      </h3>
                      {isWhatsStillThereAudioActive && (
                        <span
                          data-testid="story-map-clue-audio-badge"
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-potteries-brick text-scrim-espresso text-xs font-semibold"
                        >
                          <MapPin className="w-3 h-3 shrink-0" aria-hidden="true" />
                          <span>Where to look on the map</span>
                        </span>
                      )}
                    </div>
                    <span
                      data-testid="story-distance-pill"
                      className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-surface-muted border border-border-hairline text-xs font-semibold text-ink-secondary tabular-nums"
                    >
                      <MapPin
                        className="w-3 h-3 text-potteries-brick shrink-0"
                        aria-hidden="true"
                      />
                      <span>{storyDistanceLabel}</span>
                    </span>
                  </div>
                  <p className="text-copy-secondary text-ink-primary leading-relaxed m-0">
                    {story.spotToday}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-0.5">
                  <button
                    type="button"
                    data-testid="story-spot-today-map-btn"
                    onClick={() =>
                      onShowOnMap(
                        story.landmarkId,
                        story.adventureId,
                        story.id,
                        storyMapLayer.layerId
                      )
                    }
                    className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-xl bg-potteries-brick text-scrim-espresso hover:bg-potteries-brick-hover text-xs font-semibold shadow-card transition-colors cursor-pointer"
                  >
                    <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Spotlight on the {storyMapLayer.yearLabel} Map</span>
                  </button>
                  <a
                    data-testid="story-get-directions-link"
                    href={storyDirectionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-xl bg-surface-muted text-ink-primary border border-control-border hover:bg-paper-bg hover:border-potteries-brick text-xs font-semibold transition-colors"
                  >
                    <Navigation
                      className="w-3.5 h-3.5 shrink-0 text-potteries-brick"
                      aria-hidden="true"
                    />
                    <span>Get directions</span>
                    <ExternalLink
                      className="w-3 h-3 shrink-0 text-ink-secondary"
                      aria-hidden="true"
                    />
                    <span className="sr-only"> (opens in new tab)</span>
                  </a>
                </div>
              </section>
            )}

            {/* Still Unresolved / Open Trail (renders only when populated) */}
            {story.openQuestions && story.openQuestions.length > 0 && (
              <section
                data-testid="story-open-questions"
                aria-labelledby="story-open-questions-heading"
                className="rounded-2xl bg-card-surface border border-border-hairline p-4 sm:p-5 space-y-3 shadow-card"
              >
                <div className="flex items-center gap-2 text-potteries-brick">
                  <HelpCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <h3 id="story-open-questions-heading" className="text-micro-label font-sans">
                    Still Unresolved / Open Trail
                  </h3>
                </div>
                <ul className="space-y-3 list-none p-0 m-0">
                  {story.openQuestions.map((item) => (
                    <li
                      key={item.question}
                      className="rounded-xl bg-surface-muted border border-border-hairline p-3.5 space-y-1.5"
                    >
                      <p className="font-serif text-base text-ink-primary leading-relaxed m-0">
                        {item.question}
                      </p>
                      {item.clue && (
                        <p className="text-copy-secondary text-ink-secondary leading-relaxed m-0">
                          <strong className="text-ink-primary font-semibold">Next clue: </strong>
                          {item.clue}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Matched Archival Films (renders only when populated) */}
            {story.matchedFilms && story.matchedFilms.length > 0 && (
              <section
                data-testid="story-matched-films"
                aria-labelledby="story-matched-films-heading"
                className="rounded-2xl bg-card-surface border border-border-hairline p-4 sm:p-5 space-y-3.5 shadow-card"
              >
                <div className="flex items-center gap-2 text-potteries-brick">
                  <Film className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <h3 id="story-matched-films-heading" className="text-micro-label font-sans">
                    Matched Archival Films
                  </h3>
                </div>
                <div className="space-y-3">
                  {story.matchedFilms.map((film) => {
                    if (film.kind === 'youtube') {
                      return (
                        <LiteYouTubeEmbed
                          key={`yt-${film.youtubeId}-${film.startSeconds ?? 0}`}
                          youtubeId={film.youtubeId}
                          title={film.title}
                          channel={film.channel}
                          startSeconds={film.startSeconds}
                          matchNote={film.matchNote}
                        />
                      );
                    }
                    const stillPlate = film.stillImageFile
                      ? (activeManifest?.platesByFile.get(film.stillImageFile) ?? null)
                      : null;
                    return (
                      <article
                        key={`archive-${film.url}`}
                        data-testid="story-matched-archive-film-card"
                        className="rounded-2xl bg-surface-muted border border-border-hairline overflow-hidden shadow-card"
                      >
                        {stillPlate && (
                          <div className="w-full aspect-video max-h-[220px] bg-scrim-espresso overflow-hidden">
                            <ResponsivePicture
                              file={stillPlate.file}
                              alt={stillPlate.alt}
                              variant={stillPlate.variant}
                              mode="thumbnail"
                              sizes="(min-width: 768px) 620px, calc(100vw - 40px)"
                              width={stillPlate.variant?.width ?? 1200}
                              height={stillPlate.variant?.height ?? 675}
                              loading="lazy"
                              decoding="async"
                              pictureClassName="block w-full h-full"
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}
                        <div className="p-3.5 sm:p-4 space-y-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-potteries-brick text-scrim-espresso text-xs font-semibold">
                              <Film className="w-3 h-3 shrink-0" aria-hidden="true" />
                              <span>{film.archive}</span>
                            </span>
                            {film.year && (
                              <span className="px-2.5 py-0.5 rounded-full bg-paper-bg border border-border-hairline text-xs font-mono-ref text-ink-secondary tabular-nums">
                                {film.year}
                              </span>
                            )}
                          </div>
                          <h4 className="font-serif text-base font-semibold text-ink-primary leading-snug m-0">
                            {film.title}
                          </h4>
                          <p className="text-copy-secondary text-ink-secondary leading-relaxed m-0">
                            {film.matchNote}
                          </p>
                          <div className="pt-1">
                            <a
                              href={film.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] sm:min-h-[36px] rounded-xl bg-paper-bg text-ink-primary border border-control-border hover:border-potteries-brick text-xs font-semibold transition-colors"
                            >
                              <span>Watch in {film.archive} Archive</span>
                              <ExternalLink
                                className="w-3.5 h-3.5 shrink-0 text-potteries-brick"
                                aria-hidden="true"
                              />
                              <span className="sr-only"> (opens in new tab)</span>
                            </a>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Lime Kiln Road-Safety Interactive Dossier Jump */}
            {story.id === 'lime-kiln-junction-road-safety' && onOpenLimeKilnDossier && (
              <div className="rounded-xl bg-surface-muted border border-potteries-brick/45 p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-0.5 min-w-0">
                  <div className="text-sm font-semibold text-ink-primary">
                    Explore the full Lime Kiln collision register
                  </div>
                  <p className="text-xs text-ink-secondary">
                    Filter all 280 documented incidents, inspect the interactive 75m map, and read
                    the 20 council &amp; governance studies.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onOpenLimeKilnDossier}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-potteries-brick text-scrim-espresso hover:bg-potteries-brick-hover text-xs sm:text-sm font-semibold transition-colors cursor-pointer shadow-card"
                >
                  <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Open Interactive Road-Safety Dossier</span>
                </button>
              </div>
            )}

            {/* Private Archive Gallery Jump (unlisted #private/962 only) */}
            {onJumpToGalleryQuery && (
              <div className="flex items-center justify-end">
                <button
                  type="button"
                  onClick={() => onJumpToGalleryQuery(story.galleryQuery)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[44px] sm:min-h-[36px] rounded-full bg-card-surface text-ink-primary border border-control-border hover:bg-surface-muted hover:border-potteries-brick text-xs font-semibold cursor-pointer transition-colors"
                >
                  <Images
                    className="w-3.5 h-3.5 shrink-0 text-potteries-brick"
                    aria-hidden="true"
                  />
                  <span>See all nearby photos</span>
                </button>
              </div>
            )}

            {/* Quiet Collapsible Archive Sources Footer */}
            <details
              ref={sourcesDetailsRef}
              className="group pt-4 border-t border-border-hairline text-xs"
              onToggle={(event) => {
                if (event.currentTarget.open) {
                  setSourcesExpanded(true);
                }
              }}
            >
              <summary className="list-none flex items-center justify-between gap-2 min-h-[44px] text-ink-secondary hover:text-ink-primary font-medium cursor-pointer py-1">
                <span>Archive sources ({story.sourceIds.length})</span>
                <ChevronDown
                  className="w-4 h-4 shrink-0 transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none"
                  aria-hidden="true"
                />
              </summary>
              {sourcesExpanded && (
                <div className="pt-2.5">
                  <CitationList sourceIds={story.sourceIds} compact />
                </div>
              )}
            </details>
          </div>
        </div>

        {/* Trail-Aware Sticky Footer */}
        <footer className="shrink-0 px-4 sm:px-6 py-3 bg-surface-muted border-t border-border-hairline flex items-center justify-between gap-2.5 sm:gap-3">
          <button
            type="button"
            aria-disabled={!prevStory || undefined}
            onClick={() => {
              if (!prevStory) return;
              handleNavigate(prevStory);
            }}
            className={`inline-flex items-center justify-center gap-1 px-3 sm:px-3.5 py-2.5 min-w-[48px] min-h-[48px] rounded-xl bg-paper-bg text-ink-primary border border-control-border text-xs sm:text-sm font-semibold transition-colors shrink-0 ${
              prevStory ? 'hover:bg-card-surface cursor-pointer' : 'opacity-40 cursor-not-allowed'
            }`}
          >
            <ChevronLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span aria-hidden="true" className="sm:hidden">
              Prev
            </span>
            <span className="sr-only sm:not-sr-only">Previous Story</span>
          </button>

          <button
            type="button"
            aria-disabled={!nextStory || undefined}
            onClick={() => {
              if (!nextStory) return;
              handleNavigate(nextStory);
            }}
            className={`flex-1 sm:flex-initial min-w-0 inline-flex items-center justify-between sm:justify-center gap-2 px-3.5 sm:px-4 py-2 min-h-[48px] rounded-xl bg-potteries-brick text-scrim-espresso text-xs sm:text-sm font-semibold transition-colors ${
              nextStory
                ? 'hover:bg-potteries-brick-hover cursor-pointer'
                : 'opacity-40 cursor-not-allowed'
            }`}
          >
            <span className="flex flex-col items-start text-left min-w-0 sm:hidden">
              <span className="text-xs uppercase tracking-wider text-scrim-espresso font-semibold leading-tight">
                {nextStory ? 'Next Story' : 'All Stories Read'}
              </span>
              <span className="text-xs font-semibold leading-snug">
                {nextStory ? nextStory.title : 'End of Stories'}
              </span>
            </span>
            <span className="hidden sm:inline">
              {nextStory ? `Next Story: ${nextStory.title}` : 'End of Stories'}
            </span>
            <ChevronRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
        </footer>
      </div>
    </dialog>
  );
}
