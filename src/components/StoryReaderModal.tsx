import {
  Bookmark,
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Columns2,
  Compass,
  Expand,
  Footprints,
  Images,
  Lightbulb,
  MapPin,
  Pause,
  Play,
  Repeat,
  Share2,
  Stamp,
  Users,
  Volume2,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AudioTourProvider,
  buildStorySpeechSegments,
  getSpeechRateMeta,
  useAudioTour,
  useAudioTourOptional,
} from '../contexts/AudioTourContext';
import { formatAudioTime } from '../contexts/audioTourTypes';
import { findComparisonIdsForLandmark, getComparisonPairLabel } from '../data/comparisonPairsIndex';
import { resolveEvidenceItems } from '../data/evidenceLinks';
import { GALLERY_BY_FILE } from '../data/galleryData';
import { findGlossaryTermsInText } from '../data/localGlossary';
import {
  ENRICHED_LOCAL_STORIES,
  type EnrichedLocalStory,
  getAdventureById,
  type WalkingAdventureId,
} from '../data/localStories';
import { RESIDENTS } from '../data/residentsData';
import type { GalleryItem, ResidentRecord } from '../data/types';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';
import { copyTextToClipboard } from '../utils/citationFormat';
import { shouldUseArchivalMatte } from '../utils/mediaFraming';
import { DESKTOP_MODAL_RADIUS_CLASS } from '../utils/overlayPrimitives';
import { toggleSavedStory, useIsSavedItem } from '../utils/savedCollection';
import { useWalkPassport } from '../utils/walkPassport';
import { CitationList } from './CitationList';
import { HorizontalScrollStrip } from './HorizontalScrollStrip';
import { InlineThenNowCompare } from './InlineThenNowCompare';
import { ResponsivePicture } from './ResponsivePicture';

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

const ENRICHED_STORY_BY_ID = new Map<string, EnrichedLocalStory>(
  ENRICHED_LOCAL_STORIES.map((entry) => [entry.id, entry])
);

const STORY_RESIDENT_KEYWORDS: Record<string, readonly string[]> = {
  'coal-miners-under-bucknall': ['miner', 'collier', 'coal', 'pit'],
  'deep-pit-sneyd-and-mossfield-disasters': ['miner', 'collier', 'coal', 'pit'],
  'steam-trains-down-the-road': ['rail', 'engine', 'guard', 'driver', 'clerk', 'carter'],
  'northwood-park-schools-and-loop-line': ['rail', 'clerk', 'potter', 'teacher', 'northwood'],
  'glowing-steel-ivy-house-foundry': ['iron', 'moulder', 'foundry', 'smith', 'engineer', 'fitter'],
  'waterwheel-flint-mill': ['potter', 'miller', 'flint', 'crusher', 'clay', 'kiln'],
  'narrowboats-caldon-canal': ['boat', 'canal', 'wharf', 'carter', 'labourer'],
  'milton-canal-wharves-and-station': ['boat', 'canal', 'wharf', 'rail', 'carter', 'labourer'],
  'turnpike-road-and-buses': ['driver', 'carrier', 'grocer', 'shop', 'keeper', 'post'],
  'corridor-inns-and-pubs': ['inn', 'publican', 'licensed', 'grocer', 'keeper', 'shop'],
  'potteries-unrest-1842-and-clean-air': ['timmis', 'alderman', 'mayor', 'smoke', 'potter'],
  'hanley-park-and-joiners-square': ['potter', 'hanley', 'clerk', 'painter', 'glazer'],
  'carmountside-and-bucknall-war-memorials': ['soldier', 'war', 'army', 'alderman', 'bucknall'],
};

function selectVerifiedResidentsForStory(story: EnrichedLocalStory): readonly ResidentRecord[] {
  const keywords = STORY_RESIDENT_KEYWORDS[story.id] ?? [];
  const matched: ResidentRecord[] = [];
  if (keywords.length > 0) {
    for (const resident of RESIDENTS) {
      const haystack = `${resident.tradeOrRole} ${resident.biography}`.toLowerCase();
      if (keywords.some((kw) => haystack.includes(kw))) {
        matched.push(resident);
      }
      if (matched.length >= 2) break;
    }
  }
  if (matched.length < 2) {
    for (const resident of RESIDENTS) {
      if (!matched.includes(resident)) {
        matched.push(resident);
      }
      if (matched.length >= 2) break;
    }
  }
  return matched;
}

interface StoryReaderModalProps {
  story?: EnrichedLocalStory;
  stories?: readonly EnrichedLocalStory[];
  storyId?: string;
  storyIds?: readonly string[];
  onNavigate?: (story: EnrichedLocalStory) => void;
  onNavigateId?: (storyId: string) => void;
  onClose: () => void;
  onShowOnMap: (landmarkId: string, trailId?: WalkingAdventureId) => void;
  onJumpToCompare?: (pairId: string) => void;
  onJumpToGalleryQuery?: (query: string) => void;
  onSelectImage: (item: GalleryItem, items?: GalleryItem[]) => void;
  isLightboxOpen?: boolean;
}

export default function StoryReaderModal(props: StoryReaderModalProps) {
  const existingAudioTour = useAudioTourOptional();
  if (existingAudioTour) {
    return <StoryReaderModalInner {...props} hasExternalAudioProvider />;
  }
  return (
    <AudioTourProvider>
      <StoryReaderModalInner {...props} hasExternalAudioProvider={false} />
    </AudioTourProvider>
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
  onSelectImage,
  isLightboxOpen = false,
  hasExternalAudioProvider,
}: StoryReaderModalProps & { hasExternalAudioProvider: boolean }) {
  const stories = useMemo<readonly EnrichedLocalStory[]>(() => {
    if (storiesProp && storiesProp.length > 0) return storiesProp;
    if (storyIds && storyIds.length > 0) {
      const resolved = storyIds
        .map((id) => ENRICHED_STORY_BY_ID.get(id))
        .filter((entry): entry is EnrichedLocalStory => Boolean(entry));
      if (resolved.length > 0) return resolved;
    }
    return ENRICHED_LOCAL_STORIES;
  }, [storiesProp, storyIds]);

  const story = useMemo<EnrichedLocalStory>(() => {
    if (storyProp) return storyProp;
    if (storyId) {
      return ENRICHED_STORY_BY_ID.get(storyId) ?? stories[0] ?? ENRICHED_LOCAL_STORIES[0];
    }
    return stories[0] ?? ENRICHED_LOCAL_STORIES[0];
  }, [storyProp, storyId, stories]);

  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const scrollBodyRef = useRef<HTMLDivElement | null>(null);
  const onCloseRef = useRef(onClose);
  const onNavigateRef = useRef(onNavigate);
  const onNavigateIdRef = useRef(onNavigateId);
  onCloseRef.current = onClose;
  onNavigateRef.current = onNavigate;
  onNavigateIdRef.current = onNavigateId;

  const { isSpotted, toggleSpotted } = useWalkPassport();
  const spotted = isSpotted(story.id);
  const isStorySaved = useIsSavedItem('story', story.id);

  // Persistent app-level read-aloud audio tour state
  const audioTour = useAudioTour();
  const speechAvailable = audioTour.speechAvailable;
  const isCurrentStoryAudio = audioTour.activeStory?.id === story.id;
  const isPlaying = isCurrentStoryAudio && audioTour.isPlaying;
  const isPaused = isCurrentStoryAudio && audioTour.isPaused;
  const speechRate = audioTour.speechRate;
  const currentSegmentIndex = isCurrentStoryAudio ? audioTour.currentSegmentIndex : 0;
  const currentTimeSec = isCurrentStoryAudio ? (audioTour.currentTimeSec ?? 0) : 0;
  const durationSec = isCurrentStoryAudio ? (audioTour.durationSec ?? 0) : 0;
  const playbackBackend = audioTour.playbackBackend ?? 'neural';
  const speechError = isCurrentStoryAudio ? audioTour.speechError : null;
  const autoAdvance = audioTour.autoAdvance;
  const segmentRefs = useRef<(HTMLElement | null)[]>([]);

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

  const adventure = useMemo(() => getAdventureById(story.adventureId), [story.adventureId]);
  const trailAccent = adventure?.accentColor ?? '#9B3D26';
  const trailProgressPercent =
    stories.length > 0 ? Math.round(((safeIndex + 1) / stories.length) * 100) : 100;

  const speechSegments = useMemo(() => buildStorySpeechSegments(story), [story]);

  const estimatedMinutes = useMemo(() => {
    const words = speechSegments.join(' ').trim().split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.round(words / 155));
  }, [speechSegments]);

  const handleTogglePlayPause = useCallback(() => {
    audioTour.togglePlayPause(story, queueIds);
  }, [audioTour, story, queueIds]);

  const handleToggleSpeed = useCallback(() => {
    audioTour.cycleSpeechRate();
  }, [audioTour]);

  const handleClose = useCallback(() => {
    // Keep audio playing in the persistent mini-player when mounted inside App's AudioTourProvider.
    // When rendered standalone without an outer provider, stop speech so audio is not orphaned.
    if (!hasExternalAudioProvider) {
      audioTour.stopSpeech();
    }
    onCloseRef.current();
  }, [audioTour, hasExternalAudioProvider]);

  const handleNavigate = useCallback(
    (target: EnrichedLocalStory) => {
      if (isCurrentStoryAudio) {
        if (audioTour.isPlaying && !audioTour.isPaused) {
          audioTour.playStory(target, queueIds);
        } else {
          audioTour.stopSpeech();
        }
      }
      onNavigateRef.current?.(target);
      onNavigateIdRef.current?.(target.id);
    },
    [audioTour, isCurrentStoryAudio, queueIds]
  );

  // Sync modal stop view when auto-advance or Media Session skips to another stop
  useEffect(() => {
    audioTour.registerStoryAdvanceListener((nextStoryId) => {
      const target = ENRICHED_STORY_BY_ID.get(nextStoryId);
      if (target) {
        onNavigateRef.current?.(target);
      }
      onNavigateIdRef.current?.(nextStoryId);
    });
    return () => {
      audioTour.registerStoryAdvanceListener(null);
    };
  }, [audioTour]);

  const [sourcesExpanded, setSourcesExpanded] = useState(false);
  const [shareStatus, setShareStatus] = useState<string | null>(null);
  const [activeGlossaryTerm, setActiveGlossaryTerm] = useState<string | null>(null);
  const sourcesDetailsRef = useRef<HTMLDetailsElement | null>(null);

  const comparisonPairIds = useMemo(
    () => findComparisonIdsForLandmark(story.landmarkId),
    [story.landmarkId]
  );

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

  const storyResidents = useMemo(() => selectVerifiedResidentsForStory(story), [story]);

  useEffect(() => {
    if (!story.id) return;
    setActiveGlossaryTerm(null);
    setShareStatus(null);
  }, [story.id]);

  const handleShareStory = useCallback(async () => {
    const shareUrl =
      typeof window !== 'undefined'
        ? `${window.location.origin}${window.location.pathname}#tab=explore&story=${encodeURIComponent(story.id)}`
        : `#tab=explore&story=${encodeURIComponent(story.id)}`;
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: `${story.title} — 962 Leek Road & Bucknall History`,
          text: story.hook,
          url: shareUrl,
        });
        setShareStatus('Story shared');
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
      }
    }
    const copied = await copyTextToClipboard(shareUrl);
    setShareStatus(copied ? 'Story link copied' : 'Copy link from address bar');
  }, [story.hook, story.id, story.title]);

  useEffect(() => {
    if (!shareStatus || typeof window === 'undefined') return;
    const timer = window.setTimeout(() => setShareStatus(null), 2600);
    return () => window.clearTimeout(timer);
  }, [shareStatus]);

  const handleJumpToSources = useCallback(() => {
    setSourcesExpanded(true);
    const detailsEl = sourcesDetailsRef.current;
    if (detailsEl) {
      detailsEl.open = true;
      detailsEl.scrollIntoView?.({ behavior: 'smooth', block: 'nearest' });
    }
  }, []);

  const heroGalleryItem = GALLERY_BY_FILE.get(story.heroImageFile) ?? null;

  const storyPhotos = useMemo(() => {
    const files = [story.heroImageFile, ...(story.galleryImageFiles ?? [])];
    return resolveEvidenceItems(Array.from(new Set(files)));
  }, [story.heroImageFile, story.galleryImageFiles]);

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
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    activeEl.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'nearest',
    });
  }, [isPlaying, currentSegmentIndex]);

  const didYouKnowSegmentIndex = 1;
  const spotItSegmentIndex = 2;
  const isSpotItActive = isPlaying && currentSegmentIndex === spotItSegmentIndex;
  const isDidYouKnowActive = isPlaying && currentSegmentIndex === didYouKnowSegmentIndex;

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
      className={`lightbox-dialog fixed inset-0 z-40 m-0 sm:m-auto w-full h-full max-w-none max-h-none sm:w-[calc(100%-2rem)] sm:max-w-3xl sm:h-[92dvh] sm:max-h-[92dvh] bg-paper-bg text-ink-primary p-0 ${DESKTOP_MODAL_RADIUS_CLASS} shadow-modal overflow-hidden backdrop:bg-black/75 backdrop:backdrop-blur-xs`}
    >
      <div className="lightbox-panel-reveal flex flex-col h-full w-full overflow-hidden">
        {/* Top Trail Progress Bar */}
        <header className="shrink-0 bg-paper-bg border-b border-border-hairline">
          <div className="px-4 sm:px-6 py-2.5 flex items-center justify-between gap-2">
            <div className="min-w-0 flex items-center gap-2">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: trailAccent }}
                aria-hidden="true"
              />
              <p className="text-xs sm:text-sm font-semibold text-ink-primary leading-snug min-w-0 tabular-nums">
                <span className="block sm:inline">
                  Stop {safeIndex + 1} of {stories.length}
                </span>
                {adventure && (
                  <>
                    <span className="hidden sm:inline"> · </span>
                    <span className="block sm:inline truncate text-ink-secondary sm:text-ink-primary font-medium sm:font-semibold">
                      {adventure.title}
                    </span>
                  </>
                )}
              </p>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                type="button"
                data-testid="story-save-toggle"
                aria-pressed={isStorySaved}
                onClick={() => toggleSavedStory(story.id)}
                aria-label={
                  isStorySaved
                    ? `Remove story from research pack: ${story.title}`
                    : `Save story to research pack: ${story.title}`
                }
                className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] sm:min-h-[40px] rounded-full border text-xs font-semibold transition-colors cursor-pointer ${
                  isStorySaved
                    ? 'bg-potteries-brick text-white border-potteries-brick hover:bg-potteries-brick-hover'
                    : 'bg-surface-muted text-ink-primary hover:bg-white border-control-border'
                }`}
              >
                <Bookmark
                  className={`w-3.5 h-3.5 shrink-0 ${isStorySaved ? 'fill-current' : ''}`}
                  aria-hidden="true"
                />
                <span className="hidden sm:inline">{isStorySaved ? 'Saved' : 'Save'}</span>
              </button>

              <button
                type="button"
                onClick={() => void handleShareStory()}
                aria-label={`Share story: ${story.title}`}
                className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] sm:min-h-[40px] rounded-full bg-surface-muted text-ink-primary hover:bg-white border border-control-border text-xs font-semibold transition-colors cursor-pointer"
              >
                {shareStatus ? (
                  <Check className="w-3.5 h-3.5 shrink-0 text-[#3E5C45]" aria-hidden="true" />
                ) : (
                  <Share2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                )}
                <span className="hidden sm:inline">{shareStatus ? 'Copied' : 'Share'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onShowOnMap(story.landmarkId, story.adventureId);
                }}
                aria-label="Show on Map"
                className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] sm:min-h-[40px] rounded-full bg-[#1F5E5B] text-white hover:bg-[#174846] text-xs font-semibold transition-colors cursor-pointer shadow-card"
              >
                <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>
                  <span className="hidden sm:inline">Show on </span>Map
                </span>
              </button>

              <button
                ref={closeBtnRef}
                type="button"
                onClick={handleClose}
                aria-label="Close story"
                className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-surface-muted text-ink-primary hover:bg-border-hairline border border-control-border transition-colors cursor-pointer"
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
            className="view-reveal px-4 sm:px-8 pt-5 pb-7 space-y-6 max-w-2xl mx-auto"
          >
            {/* Refined Arched Archival Photo Hero */}
            {heroGalleryItem &&
              (() => {
                const useHeroMatte = shouldUseArchivalMatte(heroGalleryItem.variant, 16 / 10);
                return (
                  <figure className="bg-surface-muted rounded-3xl border border-border-hairline p-3 sm:p-4 space-y-2.5 shadow-card">
                    <div
                      className={`relative group rounded-t-[2.25rem] rounded-b-2xl overflow-hidden has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[#1F5E5B] ${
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
                            ? 'flex items-center justify-center w-full aspect-[4/3] sm:aspect-[16/10] max-h-[360px] p-2'
                            : 'block w-full aspect-[4/3] sm:aspect-[16/10] max-h-[360px]'
                        }
                        className={
                          useHeroMatte
                            ? 'max-w-full max-h-full w-auto h-auto object-contain group-hover:scale-[1.01] transition-transform duration-300 motion-reduce:transform-none'
                            : 'w-full h-full object-cover group-hover:scale-[1.01] transition-transform duration-300 motion-reduce:transform-none'
                        }
                      />
                      {!useHeroMatte && (
                        <>
                          <div
                            data-testid="story-hero-scrim"
                            aria-hidden="true"
                            className="absolute inset-x-0 bottom-0 h-20 bg-linear-to-t from-black/75 to-transparent"
                          />
                          <div className="absolute bottom-3 left-3 right-3 sm:right-32 flex flex-wrap items-center gap-1.5 pointer-events-none">
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-potteries-brick text-white text-xs font-semibold shadow-card">
                              <Footprints className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>{story.walk.shortLabel}</span>
                            </span>
                            <span className="px-2.5 py-1 rounded-full bg-white/92 text-ink-primary text-xs font-semibold tabular-nums shadow-card">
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
                          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/75 text-white text-xs font-medium backdrop-blur-xs border border-white/15">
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
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-potteries-brick text-white text-xs font-semibold shadow-card">
                            <Footprints className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{story.walk.shortLabel}</span>
                          </span>
                          <span className="px-2.5 py-1 rounded-full bg-white text-ink-primary border border-border-hairline text-xs font-semibold tabular-nums shadow-card">
                            {story.era}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => onSelectImage(heroGalleryItem, storyPhotos)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[44px] sm:min-h-[36px] rounded-full bg-ink-primary text-white hover:bg-potteries-brick text-xs font-medium transition-colors cursor-pointer"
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

            {/* Story Title & Hook */}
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
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[44px] sm:min-h-[36px] rounded-full bg-surface-muted text-ink-secondary hover:text-ink-primary hover:bg-white border border-control-border text-xs font-semibold transition-colors cursor-pointer"
                >
                  <BookOpen
                    className="w-3.5 h-3.5 shrink-0 text-potteries-brick"
                    aria-hidden="true"
                  />
                  <span>{story.sourceIds.length} verified sources</span>
                </button>
                {onJumpToCompare && comparisonPairIds.length > 0 && (
                  <div
                    data-testid="story-reader-compare-actions"
                    className="flex flex-wrap items-center gap-2"
                  >
                    {comparisonPairIds.map((pairId) => (
                      <button
                        key={pairId}
                        type="button"
                        onClick={() => onJumpToCompare(pairId)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-xl bg-paper-bg text-[#1F4E5F] border border-control-border hover:bg-surface-muted hover:border-[#1F4E5F] text-xs font-semibold cursor-pointer transition-colors"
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
            </div>

            {/* "Listen Together" Read-Aloud Audio Player */}
            <section
              aria-label="Listen Together read-aloud player"
              className="rounded-2xl bg-surface-muted border border-border-hairline p-3.5 sm:p-4 space-y-2.5"
            >
              {speechAvailable ? (
                <>
                  <div className="grid grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-2.5 sm:gap-y-1">
                    <button
                      type="button"
                      onClick={handleTogglePlayPause}
                      aria-label={isPlaying && !isPaused ? 'Pause read-aloud' : 'Play read-aloud'}
                      className="col-start-1 row-start-1 sm:row-span-2 inline-flex items-center justify-center w-12 h-12 rounded-full bg-potteries-brick text-white hover:bg-potteries-brick-hover transition-colors cursor-pointer shrink-0 shadow-card"
                    >
                      {isPlaying && !isPaused ? (
                        <Pause className="w-5 h-5" aria-hidden="true" />
                      ) : (
                        <Play className="w-5 h-5 translate-x-0.5" aria-hidden="true" />
                      )}
                    </button>

                    <div className="col-start-2 row-start-1 min-w-0 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 sm:gap-2">
                      <span className="inline-flex items-center gap-1.5 text-sm font-bold text-ink-primary whitespace-nowrap">
                        <Volume2 className="w-4 h-4 text-[#1F5E5B] shrink-0" aria-hidden="true" />
                        <span>Listen Together</span>
                      </span>
                      <span className="text-xs font-medium text-ink-secondary whitespace-nowrap">
                        ~{estimatedMinutes} min read
                      </span>
                    </div>

                    {(() => {
                      const rateMeta = getSpeechRateMeta(speechRate);
                      return (
                        <button
                          type="button"
                          onClick={handleToggleSpeed}
                          aria-label={`Read-aloud speed: ${rateMeta.prefix}${rateMeta.badge}. Tap to cycle speed.`}
                          className="col-start-3 row-start-1 sm:row-span-2 px-3 py-2 min-h-[44px] rounded-full bg-paper-bg text-ink-primary border border-control-border hover:bg-white text-xs font-semibold whitespace-nowrap cursor-pointer shrink-0 tabular-nums"
                        >
                          <span className="hidden sm:inline">{rateMeta.prefix}</span>
                          <span>{rateMeta.badge}</span>
                        </button>
                      );
                    })()}

                    {/* Canal Teal Scrubbable Timeline: full width on mobile, inline on sm+ */}
                    {isPlaying && playbackBackend === 'neural' && durationSec > 0 ? (
                      <div className="col-span-3 row-start-2 sm:col-span-1 sm:col-start-2 flex items-center gap-2">
                        <span
                          data-testid="story-audio-elapsed"
                          className="text-xs font-mono-ref text-ink-secondary tabular-nums w-10 text-right shrink-0"
                        >
                          {formatAudioTime(currentTimeSec)}
                        </span>
                        <input
                          type="range"
                          data-testid="story-audio-scrubber"
                          aria-label="Read-aloud timeline"
                          aria-valuetext={`${formatAudioTime(currentTimeSec)} of ${formatAudioTime(durationSec)}`}
                          min={0}
                          max={Math.max(1, Math.ceil(durationSec))}
                          step={1}
                          value={Math.max(
                            0,
                            Math.min(
                              Math.round(currentTimeSec),
                              Math.max(1, Math.ceil(durationSec))
                            )
                          )}
                          onChange={(e) => audioTour.seekToTime?.(Number(e.target.value))}
                          className="flex-1 h-2 accent-[#1F5E5B] cursor-pointer"
                        />
                        <span
                          data-testid="story-audio-duration"
                          className="text-xs font-mono-ref text-ink-secondary tabular-nums w-10 shrink-0"
                        >
                          {formatAudioTime(durationSec)}
                        </span>
                      </div>
                    ) : isPlaying && speechSegments.length > 1 ? (
                      <div className="col-span-3 row-start-2 sm:col-span-1 sm:col-start-2 flex items-center gap-2">
                        <span className="text-xs font-mono-ref text-ink-secondary tabular-nums shrink-0">
                          {currentSegmentIndex + 1}/{speechSegments.length}
                        </span>
                        <input
                          type="range"
                          data-testid="story-audio-scrubber"
                          aria-label="Read-aloud timeline"
                          aria-valuetext={`Segment ${currentSegmentIndex + 1} of ${speechSegments.length}`}
                          min={0}
                          max={speechSegments.length - 1}
                          step={1}
                          value={Math.min(currentSegmentIndex, speechSegments.length - 1)}
                          onChange={(e) => audioTour.seekToSegment?.(Number(e.target.value))}
                          className="flex-1 h-2 accent-[#1F5E5B] cursor-pointer"
                        />
                      </div>
                    ) : (
                      <div
                        role="progressbar"
                        aria-label="Read-aloud progress"
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={readAloudPercent}
                        className="col-span-3 row-start-2 sm:col-span-1 sm:col-start-2 h-2 w-full rounded-full bg-paper-bg border border-control-border overflow-hidden"
                      >
                        <div
                          className="h-full w-full origin-left bg-[#1F5E5B] transition-transform duration-300 motion-reduce:transition-none"
                          style={{ transform: `scaleX(${readAloudPercent / 100})` }}
                        />
                      </div>
                    )}
                  </div>
                  {speechError ? (
                    <div
                      role="alert"
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-potteries-brick/10 border border-potteries-brick/35 px-3 py-2 text-xs text-potteries-brick"
                    >
                      <span className="font-medium">{speechError}</span>
                      <button
                        type="button"
                        onClick={() => audioTour.playStory(story, queueIds, currentSegmentIndex)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 min-h-[44px] sm:min-h-[36px] rounded-full bg-potteries-brick text-white font-semibold hover:bg-potteries-brick-hover transition-colors cursor-pointer shrink-0"
                      >
                        Retry
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center justify-between gap-2 sm:pl-15">
                      <p
                        role="status"
                        aria-live="polite"
                        className="text-copy-secondary text-ink-secondary"
                      >
                        {isPlaying
                          ? isPaused
                            ? 'Paused — tap play to continue reading aloud.'
                            : `Reading aloud (${currentSegmentIndex + 1} of ${speechSegments.length})…`
                          : 'Reads the story, spot-it clue, and fact aloud together.'}
                      </p>
                      <button
                        type="button"
                        aria-pressed={autoAdvance}
                        onClick={audioTour.toggleAutoAdvance}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[44px] sm:min-h-[34px] rounded-full text-xs font-semibold border transition-colors cursor-pointer shrink-0 ${
                          autoAdvance
                            ? 'bg-[#3E5C45] text-white border-[#3E5C45]'
                            : 'bg-paper-bg text-ink-primary border-control-border hover:bg-white'
                        }`}
                      >
                        <Repeat className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>Auto-advance {autoAdvance ? 'on' : 'off'}</span>
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <div className="flex items-start gap-2.5 text-copy-secondary text-ink-secondary">
                  <Volume2 className="w-4 h-4 text-[#1F5E5B] shrink-0 mt-1" aria-hidden="true" />
                  <span>
                    <strong className="text-ink-primary">Listen Together:</strong> Read-aloud audio
                    is unavailable in this browser, but you can read the full story below.
                  </span>
                </div>
              )}
            </section>

            {/* Quick Fact · Show a Kid Callout (above paragraph 1 for immediate family sharing) */}
            <section
              ref={(el) => {
                segmentRefs.current[didYouKnowSegmentIndex] = el;
              }}
              aria-current={isDidYouKnowActive ? 'true' : undefined}
              data-active-segment={isDidYouKnowActive ? 'true' : undefined}
              className={`rounded-2xl bg-[#FDF3E7] border p-4 sm:p-5 space-y-1.5 transition-[border-color,box-shadow] duration-200 ${
                isDidYouKnowActive
                  ? 'border-[#E7D09D] border-l-4 border-l-potteries-brick ring-2 ring-potteries-brick/20'
                  : 'border-[#E7D09D]'
              }`}
            >
              <div className="flex items-center gap-2 text-[#7A5714]">
                <Lightbulb className="w-4 h-4 shrink-0" aria-hidden="true" />
                <h3 className="text-micro-label font-sans">Quick Fact · Show a Kid</h3>
              </div>
              <p className="text-copy-secondary text-[#3A2B12]">{story.didYouKnow}</p>
            </section>

            {/* Interactive "Look for this today" Ink-Stamp Card (above paragraph 1) */}
            <section
              ref={(el) => {
                segmentRefs.current[spotItSegmentIndex] = el;
              }}
              aria-current={isSpotItActive ? 'true' : undefined}
              data-active-segment={isSpotItActive ? 'true' : undefined}
              aria-labelledby="spot-it-heading"
              className={`rounded-2xl bg-[#EEF4F0] border-2 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4 shadow-card transition-[border-color,box-shadow] duration-200 ${
                isSpotItActive
                  ? 'border-[#3E5C45]/55 border-l-4 border-l-potteries-brick ring-2 ring-potteries-brick/20'
                  : 'border-[#3E5C45]/55'
              }`}
            >
              <div className="flex-1 min-w-0 space-y-1.5">
                <div className="flex items-center gap-2 text-[#3E5C45]">
                  <Compass className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <h3 id="spot-it-heading" className="text-micro-label font-sans">
                    Look for this today · Spot it on your walk
                  </h3>
                </div>
                <p className="text-copy-secondary text-[#1F3A26]">{story.spotToday}</p>
              </div>

              <button
                type="button"
                aria-pressed={spotted}
                onClick={() => toggleSpotted(story.id)}
                className={`shrink-0 self-center sm:self-auto w-24 h-24 rounded-full border-2 flex flex-col items-center justify-center text-center px-2 transition-[background-color,border-color,color,box-shadow] cursor-pointer ${
                  spotted
                    ? 'bg-[#3E5C45] text-white border-[#1F3A26] shadow-floating stamp-pop'
                    : 'bg-paper-bg text-[#3E5C45] border-dashed border-[#3E5C45] hover:bg-white'
                }`}
              >
                {spotted ? (
                  <>
                    <Check className="w-6 h-6 mb-0.5" aria-hidden="true" />
                    <span className="text-xs font-bold leading-tight">Spotted! ✓</span>
                  </>
                ) : (
                  <>
                    <Stamp className="w-5 h-5 mb-1" aria-hidden="true" />
                    <span className="text-xs font-bold leading-tight">Tap to Stamp: Spotted!</span>
                  </>
                )}
              </button>
            </section>

            {/* Read-Aloud Story Paragraphs */}
            <div className="space-y-3 text-[16.5px] sm:text-[17px] leading-[1.72] text-[#2B2723]">
              {story.paragraphs.map((paragraph, idx) => {
                const segIdx = idx + 3;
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
                        ? 'border-[#1F5E5B] bg-[#1F5E5B]/8 pl-3.5 pr-2.5 py-2 text-ink-primary'
                        : 'border-transparent pl-0 py-0.5'
                    }`}
                  >
                    <p className="flex-1 min-w-0 m-0">{paragraph}</p>
                    {speechAvailable && (
                      <button
                        type="button"
                        onClick={() => audioTour.playStory(story, queueIds, segIdx)}
                        aria-label={`Read aloud from paragraph ${idx + 1}`}
                        title={`Listen from paragraph ${idx + 1}`}
                        className={`shrink-0 mt-0.5 inline-flex items-center justify-center w-11 h-11 sm:w-9 sm:h-9 rounded-full border transition-colors cursor-pointer ${
                          isActiveSegment
                            ? 'bg-[#1F5E5B] text-white border-[#1F5E5B]'
                            : 'bg-surface-muted text-[#1F5E5B] border-control-border hover:bg-[#1F5E5B] hover:text-white'
                        }`}
                      >
                        <Volume2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Inline Finger-Swipe Then & Now Comparison */}
            {comparisonPairIds.length > 0 && (
              <InlineThenNowCompare
                pairId={comparisonPairIds[0]}
                onOpenFullCompare={onJumpToCompare}
              />
            )}

            {/* Factual Census & Directory Snapshot: Who Lived Nearby */}
            {storyResidents.length > 0 && (
              <section
                aria-labelledby="who-lived-here-heading"
                className="rounded-2xl bg-white border border-border-hairline p-4 sm:p-5 space-y-3 shadow-card"
              >
                <div className="flex items-center gap-2 text-[#1F4E5F]">
                  <Users className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <h3 id="who-lived-here-heading" className="text-micro-label font-sans">
                    Who Lived Nearby? · Verified 1891–1932 Census &amp; Directories
                  </h3>
                </div>
                <p className="text-xs text-ink-secondary">
                  Real neighbours recorded in Trent Terrace along Leek Road in verified census
                  returns and Kelly&apos;s trade directories:
                </p>
                <ul className="space-y-2.5">
                  {storyResidents.map((resident) => (
                    <li
                      key={`${resident.oldNo}-${resident.name}`}
                      className="rounded-xl bg-paper-bg border border-border-hairline p-3 space-y-1"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="text-sm font-semibold text-ink-primary">
                          {resident.name}
                        </span>
                        <span className="text-xs font-semibold text-potteries-brick tabular-nums">
                          {resident.oldNo}, Trent Terrace · {resident.dates}
                        </span>
                      </div>
                      <p className="text-xs font-medium text-[#1F5E5B]">{resident.tradeOrRole}</p>
                      <p className="text-xs text-ink-secondary leading-relaxed">
                        {resident.biography}
                      </p>
                    </li>
                  ))}
                </ul>
              </section>
            )}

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
                  <p className="text-xs text-ink-secondary">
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
                            ? 'bg-[#1F5E5B] text-white border-[#1F5E5B]'
                            : 'bg-white text-ink-primary border-control-border hover:bg-paper-bg'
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
                        className="rounded-xl bg-white border border-border-hairline p-3 space-y-1 text-xs"
                      >
                        <p className="font-semibold text-ink-primary">{selected.term}</p>
                        <p className="text-ink-secondary leading-relaxed">
                          {selected.plainEnglish}
                        </p>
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
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[44px] sm:min-h-[36px] rounded-full bg-white text-ink-primary border border-control-border hover:bg-surface-muted hover:border-potteries-brick text-xs font-semibold cursor-pointer transition-colors"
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
                    surfaceColor="#F7F4EE"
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
                            className="shrink-0 w-44 sm:w-48 text-left rounded-xl overflow-hidden bg-white border border-control-border hover:border-potteries-brick transition-colors cursor-pointer group"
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
                                    ? 'max-w-full max-h-full w-auto h-auto object-contain group-hover:scale-[1.02] transition-transform duration-200 motion-reduce:transform-none'
                                    : 'w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200 motion-reduce:transform-none'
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
              prevStory ? 'hover:bg-white cursor-pointer' : 'opacity-40 cursor-not-allowed'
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
            className={`flex-1 sm:flex-initial min-w-0 inline-flex items-center justify-between sm:justify-center gap-2 px-3.5 sm:px-4 py-2 min-h-[48px] rounded-xl bg-potteries-brick text-white text-xs sm:text-sm font-semibold transition-colors ${
              nextStory
                ? 'hover:bg-potteries-brick-hover cursor-pointer'
                : 'opacity-40 cursor-not-allowed'
            }`}
          >
            <span className="flex flex-col items-start text-left min-w-0 sm:hidden">
              <span className="text-xs uppercase tracking-wider text-white/80 font-semibold leading-tight">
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
