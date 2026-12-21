import {
  Bookmark,
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Columns2,
  Compass,
  Copy,
  Expand,
  FileText,
  Footprints,
  Images,
  Lightbulb,
  MapPin,
  Pause,
  Play,
  Repeat,
  Share2,
  Users,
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
import { findGlossaryTermsInText } from '../data/localGlossary';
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
import type { GalleryItem, TimelineEvent } from '../data/types';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';
import { useCopyFeedback } from '../hooks/useCopyFeedback';
import { CITATION_STYLES, formatStoryCitation, useCitationStyle } from '../utils/citationFormat';
import { shouldUseArchivalMatte } from '../utils/mediaFraming';
import { prefersReducedMotion } from '../utils/motion';
import {
  DESKTOP_MODAL_RADIUS_CLASS,
  DISCLOSURE_REVEAL_CLASS,
  getRotatingChevronClass,
} from '../utils/overlayPrimitives';
import { getResidentRecordId } from '../utils/recordIds';
import { createRetryableLazy } from '../utils/retryableLazy';
import { toggleSavedStory, useIsSavedItem } from '../utils/savedCollection';
import { shareStoryLink } from '../utils/shareStory';
import {
  getCachedStoryManifest,
  loadStoryManifest,
  prefetchStoryManifest,
  type StoryManifestPayload,
} from '../utils/storyManifestLoader';
import { selectHistoricLayerForStory } from '../utils/storyMapLayer';
import { CitationList } from './CitationList';
import { CopyActionButton } from './CopyActionButton';
import { HorizontalScrollStrip } from './HorizontalScrollStrip';
import { ResponsivePicture } from './ResponsivePicture';

const inlineThenNowCompareLazy = createRetryableLazy(() =>
  import('./InlineThenNowCompare').then((m) => ({ default: m.InlineThenNowCompare }))
);
const LazyInlineThenNowCompare = inlineThenNowCompareLazy.getComponent();

type StoryNavEntry = EnrichedLocalStory | LocalStorySummary;

function isFullStory(entry: StoryNavEntry): entry is EnrichedLocalStory {
  return 'paragraphs' in entry;
}

function formatExtraPhotoCaption(date: string, caption: string): string {
  const trimmedDate = date.trim();
  const trimmedCaption = caption.trim();
  if (!trimmedDate) return trimmedCaption;
  const normalize = (value: string) =>
    value.replace(/[–—]/g, '-').replace(/\s+/g, ' ').trim().toLowerCase();
  if (normalize(trimmedCaption).startsWith(normalize(trimmedDate))) {
    return trimmedCaption;
  }
  return `${trimmedDate} · ${trimmedCaption}`;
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
    galleryImageFiles: [],
    galleryQuery: summary.galleryQuery,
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
  onJumpToResident?: (residentRecordId: string) => void;
  onSelectImage: (item: GalleryItem, items?: GalleryItem[]) => void;
  isLightboxOpen?: boolean;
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
  onJumpToResident,
  onSelectImage,
  isLightboxOpen = false,
  hasExternalAudioProvider,
}: StoryReaderModalProps & { hasExternalAudioProvider: boolean }) {
  const stories = useMemo<readonly StoryNavEntry[]>(() => {
    if (storiesProp && storiesProp.length > 0) return storiesProp;
    if (storyIds && storyIds.length > 0) {
      const resolved = storyIds
        .map((id) => getStorySummaryById(id))
        .filter((entry): entry is LocalStorySummary => Boolean(entry));
      if (resolved.length > 0) return resolved;
    }
    return LOCAL_STORY_SUMMARIES;
  }, [storiesProp, storyIds]);

  const activeStoryId = useMemo(() => {
    if (storyProp) return storyProp.id;
    if (storyId && getStorySummaryById(storyId)) return storyId;
    return stories[0]?.id ?? LOCAL_STORY_SUMMARIES[0].id;
  }, [storyProp, storyId, stories]);

  const hasInlineFullStory = useMemo(() => {
    if (storyProp) return true;
    const matchedPropEntry = stories.find((entry) => entry.id === activeStoryId);
    return Boolean(matchedPropEntry && isFullStory(matchedPropEntry));
  }, [storyProp, stories, activeStoryId]);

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

  const isStorySaved = useIsSavedItem('story', story.id);
  const storyMapLayer = useMemo(() => selectHistoricLayerForStory(story), [story]);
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
  const [activeGlossaryTerm, setActiveGlossaryTerm] = useState<string | null>(null);
  const [citePanelOpen, setCitePanelOpen] = useState(false);
  const [citationStyle, setCitationStyle] = useCitationStyle();
  const {
    copied: copiedStoryCitation,
    copy: copyStoryCitation,
    reset: resetCitationStatus,
  } = useCopyFeedback();
  const sourcesDetailsRef = useRef<HTMLDetailsElement | null>(null);
  const thenAndNowSectionRef = useRef<HTMLDivElement | null>(null);

  const comparisonPairIds = useMemo(
    () => findComparisonIdsForStory(story.id, story.landmarkId),
    [story.id, story.landmarkId]
  );
  const [activeComparisonPairId, setActiveComparisonPairId] = useState<string | null>(
    () => comparisonPairIds[0] ?? null
  );
  const resolvedComparisonPairId =
    activeComparisonPairId && comparisonPairIds.includes(activeComparisonPairId)
      ? activeComparisonPairId
      : (comparisonPairIds[0] ?? null);

  const glossaryMatches = useMemo(() => {
    const combinedText = [
      story.title,
      story.hook,
      ...story.paragraphs,
      story.spotToday,
      story.didYouKnow,
    ].join(' ');
    return findGlossaryTermsInText(combinedText);
  }, [story]);

  const storyResidents = activeManifest?.residents ?? [];
  const inlineComparisonPair = useMemo(
    () =>
      activeManifest?.comparisonPairs.find((pair) => pair.id === resolvedComparisonPairId) ?? null,
    [activeManifest, resolvedComparisonPairId]
  );

  useEffect(() => {
    if (!story.id) return;
    setActiveGlossaryTerm(null);
    setActiveComparisonPairId(comparisonPairIds[0] ?? null);
    setCitePanelOpen(false);
    resetShareStatus();
    resetCitationStatus();
  }, [story.id, comparisonPairIds, resetShareStatus, resetCitationStatus]);

  const handleCopyStoryCitation = useCallback(async () => {
    const formatted = formatStoryCitation(
      {
        id: story.id,
        title: story.title,
        era: story.era,
        hook: story.hook,
        landmarkId: story.landmarkId,
        landmarkTitle: story.landmark?.title,
      },
      citationStyle
    );
    await copyStoryCitation(formatted);
  }, [
    citationStyle,
    copyStoryCitation,
    story.era,
    story.hook,
    story.id,
    story.landmark?.title,
    story.landmarkId,
    story.title,
  ]);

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
    const files = Array.from(new Set([story.heroImageFile, ...(story.galleryImageFiles ?? [])]));
    const resolved: GalleryItem[] = [];
    for (const file of files) {
      const plate = activeManifest.platesByFile.get(file);
      if (plate) resolved.push(plate);
    }
    return resolved;
  }, [activeManifest, story.heroImageFile, story.galleryImageFiles]);

  const extraPhotos = useMemo(
    () => storyPhotos.filter((entry) => entry.file !== story.heroImageFile),
    [storyPhotos, story.heroImageFile]
  );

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
  const spotItSegmentIndex = -1;
  const isSpotItActive = false;
  const isDidYouKnowActive = false;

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
          <div className="px-4 sm:px-6 py-2 sm:py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 sm:gap-2">
            <div className="w-full sm:w-auto min-w-0 flex items-center gap-2">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: trailAccent }}
                aria-hidden="true"
              />
              <p className="text-copy-meta font-semibold text-ink-primary min-w-0 truncate tabular-nums leading-snug">
                <span>
                  Stop {safeIndex + 1} of {stories.length}
                </span>
                {adventure && (
                  <>
                    <span aria-hidden="true"> · </span>
                    <span className="text-ink-secondary sm:text-ink-primary font-medium sm:font-semibold">
                      {adventure.title}
                    </span>
                  </>
                )}
              </p>
            </div>

            <div className="w-full sm:w-auto flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                type="button"
                data-testid="story-save-toggle"
                aria-pressed={isStorySaved}
                onClick={() => toggleSavedStory(story.id)}
                aria-label={
                  isStorySaved
                    ? `Saved in research pack, remove: ${story.title}`
                    : `Save story to research pack: ${story.title}`
                }
                className={`inline-flex items-center justify-center gap-1.5 min-w-[44px] min-h-[44px] sm:min-w-0 sm:min-h-[40px] px-2.5 sm:px-3 py-2 rounded-full border text-xs font-semibold transition-colors cursor-pointer ${
                  isStorySaved
                    ? 'bg-potteries-brick text-scrim-espresso border-potteries-brick hover:bg-potteries-brick-hover'
                    : 'bg-surface-muted text-ink-primary hover:bg-card-surface border-control-border'
                }`}
              >
                <Bookmark
                  className={`w-4 h-4 sm:w-3.5 sm:h-3.5 shrink-0 ${isStorySaved ? 'fill-current' : ''}`}
                  aria-hidden="true"
                />
                <span className="hidden sm:inline">{isStorySaved ? 'Saved' : 'Save'}</span>
              </button>

              <button
                type="button"
                data-testid="story-cite-toggle"
                aria-expanded={citePanelOpen}
                aria-controls="story-citation-panel"
                onClick={() => setCitePanelOpen((prev) => !prev)}
                aria-label={`Cite story: ${story.title}`}
                className={`inline-flex items-center justify-center gap-1.5 min-w-[44px] min-h-[44px] sm:min-w-0 sm:min-h-[40px] px-2.5 sm:px-3 py-2 rounded-full border text-xs font-semibold transition-colors cursor-pointer ${
                  citePanelOpen
                    ? 'bg-potteries-brick text-scrim-espresso border-potteries-brick'
                    : 'bg-surface-muted text-ink-primary hover:bg-card-surface border-control-border'
                }`}
              >
                <Copy className="w-4 h-4 sm:w-3.5 sm:h-3.5 shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">Cite</span>
                <ChevronDown
                  className={`hidden sm:inline ${getRotatingChevronClass(citePanelOpen)}`}
                  aria-hidden="true"
                />
              </button>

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
                    className="w-4 h-4 sm:w-3.5 sm:h-3.5 shrink-0 text-[#3E5C45]"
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
                className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] sm:min-h-[40px] rounded-full bg-potteries-brick text-scrim-espresso hover:bg-potteries-brick-hover text-xs font-semibold transition-colors cursor-pointer shadow-card"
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
                className="ml-auto sm:ml-0 inline-flex items-center justify-center w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-surface-muted text-ink-primary hover:bg-border-hairline border border-control-border transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Collapsible 7-style Story Citation Panel */}
          {citePanelOpen && (
            <div
              id="story-citation-panel"
              data-testid="story-citation-panel"
              className={`${DISCLOSURE_REVEAL_CLASS} px-4 sm:px-6 py-2 bg-surface-muted/80 border-t border-border-hairline flex flex-wrap items-center justify-between gap-2`}
            >
              {/* biome-ignore lint/a11y/useSemanticElements: compact segmented citation format control uses ARIA group */}
              <div
                role="group"
                aria-label="Story citation format"
                className="inline-flex flex-wrap items-center gap-1"
              >
                {CITATION_STYLES.map((style) => (
                  <button
                    key={style.id}
                    type="button"
                    aria-pressed={citationStyle === style.id}
                    onClick={() => setCitationStyle(style.id)}
                    className={`px-2 py-1 min-h-[32px] rounded-md text-xs font-mono-ref font-semibold cursor-pointer transition-colors ${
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
                data-testid="story-copy-citation-btn"
                onClick={() => void handleCopyStoryCitation()}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  copiedStoryCitation
                    ? 'bg-[#2B593F] text-white'
                    : 'bg-ink-primary text-scrim-espresso hover:bg-potteries-brick'
                }`}
              >
                {copiedStoryCitation ? (
                  <>
                    <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Copy citation</span>
                  </>
                )}
              </button>
            </div>
          )}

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

        {/* Visually hidden polite announcer for stop changes and share status */}
        <div role="status" aria-live="polite" className="sr-only">
          {shareStatus
            ? `${shareStatus}: ${story.title}`
            : `Stop ${safeIndex + 1} of ${stories.length}: ${story.title}`}
        </div>

        {/* Scrollable Illustrated Story Body */}
        <div ref={scrollBodyRef} className="flex-1 min-h-0 overflow-y-auto">
          <div
            key={story.id}
            className="view-reveal px-4 sm:px-8 pt-3 sm:pt-5 pb-7 space-y-4 sm:space-y-6 max-w-2xl mx-auto"
          >
            {/* Refined Arched Archival Photo Hero */}
            {/* Story Title & Hook (narrative-first above the fold on mobile) */}
            <div className="space-y-2.5 pb-4 border-b border-border-hairline">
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
                className="rounded-2xl bg-card-surface border border-border-hairline p-4 sm:p-5 space-y-3 shadow-card"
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
                                  className={`px-2.5 py-1.5 min-h-[36px] rounded-full text-xs font-semibold transition-colors cursor-pointer ${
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
                              className="px-3 py-1.5 min-h-[38px] rounded-full bg-paper-bg text-ink-primary border border-control-border hover:bg-surface-muted text-xs font-semibold whitespace-nowrap cursor-pointer shrink-0 tabular-nums"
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
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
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
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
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

            {heroGalleryItem &&
              (() => {
                const heroFrameAspect = 16 / 10;
                const useHeroMatte = shouldUseArchivalMatte(
                  heroGalleryItem.variant,
                  heroFrameAspect
                );
                return (
                  <figure className="bg-surface-muted rounded-2xl sm:rounded-3xl border border-border-hairline p-1.5 sm:p-4 space-y-2 shadow-card">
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
                        mode="display"
                        sizes="(min-width: 768px) 672px, 100vw"
                        width={heroGalleryItem.variant?.width ?? 1200}
                        height={heroGalleryItem.variant?.height ?? 800}
                        loading="eager"
                        decoding="async"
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
                              <Footprints className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>{story.walk.shortLabel}</span>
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
                            <span className="sr-only"> photograph: {heroGalleryItem.caption}</span>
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
                            <Footprints className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{story.walk.shortLabel}</span>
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

            {/* Read-Aloud Story Paragraphs (airy Option A editorial typography) */}
            <div
              data-testid="story-reader-paragraphs"
              className="space-y-4 sm:space-y-5 text-[17px] sm:text-[18px] leading-[1.8] text-ink-primary"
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
                    Check your connection and try again to read the full paragraphs, Quick Fact, and
                    walking clue.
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
                  return (
                    <div
                      key={paragraph}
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
                  );
                })
              )}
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

            {/* "Look for this today" Location Clue + Story-Year Map CTA */}
            {story.spotToday.trim().length > 0 && (
              <section
                ref={(el) => {
                  segmentRefs.current[spotItSegmentIndex] = el;
                }}
                aria-current={isSpotItActive ? 'true' : undefined}
                data-active-segment={isSpotItActive ? 'true' : undefined}
                aria-labelledby="spot-it-heading"
                className="rounded-2xl bg-card-surface border border-[#3E5C45]/60 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4 shadow-card"
              >
                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex items-center gap-2 text-[#C8E6C9]">
                    <Compass className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <h3 id="spot-it-heading" className="text-micro-label font-sans">
                      Look for this today
                    </h3>
                  </div>
                  <p className="text-copy-secondary text-ink-primary leading-relaxed">
                    {story.spotToday}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onShowOnMap(
                      story.landmarkId,
                      story.adventureId,
                      story.id,
                      storyMapLayer.layerId
                    )
                  }
                  className="shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-xl bg-potteries-brick text-scrim-espresso hover:bg-potteries-brick-hover text-xs font-semibold shadow-card transition-colors cursor-pointer"
                >
                  <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Explore on the {storyMapLayer.yearLabel} Map</span>
                </button>
              </section>
            )}

            {/* Inline Finger-Swipe Then & Now Comparison */}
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
                              ? 'bg-[#1F5E5B] text-white border-[#1F5E5B]'
                              : 'bg-surface-muted text-ink-primary border-control-border hover:border-[#1F5E5B] hover:text-[#1F5E5B]'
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
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[44px] sm:min-h-[36px] rounded-xl bg-paper-bg text-blue-brick border border-control-border hover:bg-surface-muted hover:border-blue-brick text-xs font-semibold cursor-pointer transition-colors"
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

            {/* Factual Census & Directory Snapshot: Who Lived Nearby */}
            {storyResidents.length > 0 &&
              (() => {
                let minYear = Number.POSITIVE_INFINITY;
                let maxYear = Number.NEGATIVE_INFINITY;
                for (const resident of storyResidents) {
                  const matches = resident.dates.match(/\b(1[6-9]\d{2}|20\d{2})\b/g);
                  if (!matches) continue;
                  for (const match of matches) {
                    const y = Number(match);
                    if (y < minYear) minYear = y;
                    if (y > maxYear) maxYear = y;
                  }
                }
                const residentSpanLabel =
                  Number.isFinite(minYear) && Number.isFinite(maxYear)
                    ? minYear === maxYear
                      ? `Verified ${minYear} Census & Directories`
                      : `Verified ${minYear}–${maxYear} Census & Directories`
                    : 'Verified Census & Directories';
                return (
                  <section
                    aria-labelledby="who-lived-here-heading"
                    className="rounded-2xl bg-card-surface border border-border-hairline p-4 sm:p-5 space-y-3 shadow-card"
                  >
                    <div className="flex items-center gap-2 text-blue-brick">
                      <Users className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <h3 id="who-lived-here-heading" className="text-micro-label font-sans">
                        Who Lived Nearby? · {residentSpanLabel}
                      </h3>
                    </div>
                    <p className="text-copy-secondary text-ink-secondary">
                      Real neighbours recorded in Trent Terrace along Leek Road in verified census
                      returns and Kelly&apos;s trade directories:
                    </p>
                    <ul className="space-y-2.5">
                      {storyResidents.map((resident) => {
                        const residentRecordId = getResidentRecordId(resident.oldNo, resident.name);
                        const cardContent = (
                          <>
                            <span className="flex flex-wrap items-baseline justify-between gap-2">
                              <span className="text-sm font-semibold text-ink-primary">
                                {resident.name}
                              </span>
                              <span className="text-xs font-semibold text-potteries-brick tabular-nums">
                                {resident.oldNo}, Trent Terrace · {resident.dates}
                              </span>
                            </span>
                            <span className="block text-copy-secondary font-medium text-blue-brick">
                              {resident.tradeOrRole}
                            </span>
                            <span className="block text-copy-secondary text-ink-secondary">
                              {resident.biography}
                            </span>
                            {onJumpToResident && (
                              <span className="inline-flex items-center gap-1 pt-1 text-xs font-semibold text-potteries-brick">
                                <span>View in Residents directory</span>
                                <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                              </span>
                            )}
                          </>
                        );
                        return (
                          <li key={`${resident.oldNo}-${resident.name}`}>
                            {onJumpToResident ? (
                              <button
                                type="button"
                                data-testid={`story-resident-link-${residentRecordId}`}
                                onClick={() => onJumpToResident(residentRecordId)}
                                className="w-full text-left rounded-xl bg-paper-bg border border-control-border hover:border-potteries-brick hover:bg-surface-muted p-3 space-y-1 transition-colors cursor-pointer"
                              >
                                {cardContent}
                              </button>
                            ) : (
                              <div className="rounded-xl bg-paper-bg border border-border-hairline p-3 space-y-1">
                                {cardContent}
                              </div>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </section>
                );
              })()}

            {/* Local Words Explained (Potteries & North Staffordshire Glossary) */}
            {glossaryMatches.length > 0 && (
              <section
                aria-labelledby="local-words-heading"
                className="rounded-2xl bg-surface-muted border border-border-hairline p-4 sm:p-5 space-y-3"
              >
                <div className="space-y-0.5">
                  <h3
                    id="local-words-heading"
                    className="text-micro-label text-potteries-brick font-sans"
                  >
                    Local Words Explained
                  </h3>
                  <p className="text-copy-secondary text-ink-secondary">
                    Tap any Potteries or archive word to read what it means here in Bucknall.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {glossaryMatches.map((entry) => {
                    const isOpen = activeGlossaryTerm === entry.term;
                    return (
                      <button
                        key={entry.term}
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() =>
                          setActiveGlossaryTerm((prev) => (prev === entry.term ? null : entry.term))
                        }
                        className={`px-3 py-1.5 min-h-[44px] sm:min-h-[40px] rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                          isOpen
                            ? 'bg-potteries-brick text-scrim-espresso border-potteries-brick'
                            : 'bg-card-surface text-ink-primary border-control-border hover:bg-paper-bg'
                        }`}
                      >
                        {entry.term}
                      </button>
                    );
                  })}
                </div>
                {activeGlossaryTerm &&
                  (() => {
                    const selected = glossaryMatches.find((e) => e.term === activeGlossaryTerm);
                    if (!selected) return null;
                    return (
                      <section
                        aria-label={`Meaning of ${selected.term}`}
                        className={`${DISCLOSURE_REVEAL_CLASS} rounded-xl bg-card-surface border border-border-hairline p-3 space-y-1 text-copy-secondary`}
                      >
                        <p className="font-semibold text-ink-primary">{selected.term}</p>
                        <p className="text-ink-secondary">{selected.plainEnglish}</p>
                      </section>
                    );
                  })()}
              </section>
            )}

            {/* Extra Archival Photographs Strip */}
            {(extraPhotos.length > 0 || onJumpToGalleryQuery) && (
              <section aria-label="More photos from this story" className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-micro-label text-ink-secondary font-sans">
                    {extraPhotos.length > 0
                      ? `More photos from this place (${extraPhotos.length})`
                      : 'Archive photographs nearby'}
                  </h3>
                  {onJumpToGalleryQuery && (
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
                  )}
                </div>
                {extraPhotos.length > 0 && (
                  <HorizontalScrollStrip
                    key={story.id}
                    alwaysScrollable
                    surfaceColor="#171614"
                    nudgeLabel="more photos from this place"
                    scrollerClassName="pb-1"
                  >
                    <div className="flex gap-3 w-max">
                      {extraPhotos.map((photo) => {
                        const useTileMatte = shouldUseArchivalMatte(photo.variant, 4 / 3);
                        return (
                          <button
                            key={photo.file}
                            type="button"
                            onClick={() => onSelectImage(photo, storyPhotos)}
                            className="shrink-0 w-44 sm:w-48 text-left rounded-xl overflow-hidden bg-card-surface border border-control-border hover:border-potteries-brick transition-colors cursor-pointer group"
                          >
                            <span
                              className={
                                useTileMatte
                                  ? 'aspect-[4/3] w-full flex items-center justify-center bg-surface-muted/70 p-1.5 overflow-hidden'
                                  : 'aspect-[4/3] w-full block bg-surface-muted overflow-hidden'
                              }
                            >
                              <ResponsivePicture
                                file={photo.file}
                                alt=""
                                variant={photo.variant}
                                mode="thumbnail"
                                sizes="192px"
                                width={photo.variant?.width ?? 400}
                                height={photo.variant?.height ?? 300}
                                loading="lazy"
                                decoding="async"
                                pictureClassName={
                                  useTileMatte
                                    ? 'flex items-center justify-center w-full h-full'
                                    : 'block w-full h-full'
                                }
                                className={
                                  useTileMatte
                                    ? 'max-w-full max-h-full w-auto h-auto object-contain group-hover:scale-[1.02] transition-transform duration-200 motion-reduce:transform-none motion-reduce:transition-none'
                                    : 'w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200 motion-reduce:transform-none motion-reduce:transition-none'
                                }
                              />
                            </span>
                            <span className="block p-2.5">
                              <span className="text-sm text-ink-primary font-medium leading-snug line-clamp-2">
                                {formatExtraPhotoCaption(photo.date, photo.caption)}
                              </span>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </HorizontalScrollStrip>
                )}
              </section>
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
            <span className="sr-only sm:not-sr-only">Previous Stop</span>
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
              <span className="text-xs uppercase tracking-wider text-scrim-espresso/75 font-semibold leading-tight">
                {nextStory ? 'Next Stop' : 'Trail Complete'}
              </span>
              <span className="text-xs font-semibold leading-snug line-clamp-2">
                {nextStory ? nextStory.title : 'End of Trail'}
              </span>
            </span>
            <span className="hidden sm:inline truncate">
              {nextStory ? `Next Stop: ${nextStory.title}` : 'End of Trail'}
            </span>
            <ChevronRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
        </footer>
      </div>
    </dialog>
  );
}
