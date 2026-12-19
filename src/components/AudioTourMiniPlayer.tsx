import {
  AlertCircle,
  BookOpen,
  MapPin,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  SkipBack,
  SkipForward,
  Volume2,
  X,
} from 'lucide-react';
import { useEffect, useRef } from 'react';
import {
  getSpeechRateMeta,
  useAudioTourActions,
  useAudioTourPlayback,
  useAudioTourProgress,
} from '../contexts/audioTourTypes';

export interface AudioTourMiniPlayerProps {
  onOpenStory: (storyId: string, queueStoryIds: readonly string[]) => void;
  onOpenGuidedStop?: (
    tourId: string,
    stopId: string,
    stepNumber: number,
    landmarkId?: string
  ) => void;
}

function MiniPlayerSegmentStatus() {
  const { currentSegmentIndex, totalSegments } = useAudioTourProgress();
  if (totalSegments <= 0) return null;
  return (
    <>{` · Segment ${Math.min(currentSegmentIndex + 1, totalSegments)} of ${totalSegments}`}</>
  );
}

function MiniPlayerRetryButton() {
  const { retryLastSpeech } = useAudioTourActions();

  return (
    <button
      type="button"
      onClick={() => {
        void retryLastSpeech();
      }}
      className="inline-flex items-center justify-center gap-1 px-3 min-h-[36px] rounded-full bg-potteries-brick hover:bg-potteries-brick-hover text-white text-xs font-semibold transition-colors cursor-pointer"
    >
      <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>Retry</span>
    </button>
  );
}

function AudioTourMiniPlayer({ onOpenStory, onOpenGuidedStop }: AudioTourMiniPlayerProps) {
  const {
    activeStory,
    activeGuidedStop,
    queueStoryIds,
    isPlaying,
    isPaused,
    speechRate,
    speechError,
    autoAdvance,
    hasPrev,
    hasNext,
  } = useAudioTourPlayback();
  const {
    toggleMiniPlayPause,
    cycleSpeechRate,
    toggleAutoAdvance,
    skipPrevious,
    skipNext,
    stopSpeech,
  } = useAudioTourActions();

  const asideRef = useRef<HTMLElement | null>(null);
  const shouldRender =
    Boolean(speechError) || (Boolean(activeStory || activeGuidedStop) && isPlaying);

  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    const root = document.documentElement;
    if (!shouldRender) {
      root.style.removeProperty('--audio-miniplayer-clearance');
      return undefined;
    }

    const syncClearance = () => {
      const el = asideRef.current;
      if (!el) return;
      const height = Math.ceil(el.getBoundingClientRect().height);
      root.style.setProperty('--audio-miniplayer-clearance', `${height + 24}px`);
    };

    syncClearance();
    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && asideRef.current) {
      observer = new ResizeObserver(syncClearance);
      observer.observe(asideRef.current);
    }

    return () => {
      observer?.disconnect();
      root.style.removeProperty('--audio-miniplayer-clearance');
    };
  }, [shouldRender]);

  if (!shouldRender) return null;

  const activeTitle = activeStory?.title ?? activeGuidedStop?.stopTitle ?? 'Audio tour';
  const rateMeta = getSpeechRateMeta(speechRate);

  return (
    <aside
      ref={asideRef}
      aria-label="Audio tour mini-player"
      data-testid="audio-tour-mini-player"
      className="dark-surface miniplayer-reveal print-hidden fixed left-2 right-2 bottom-[calc(var(--mobile-bottom-nav-height,4.25rem)+env(safe-area-inset-bottom,0px)+0.75rem)] md:bottom-4 md:left-auto md:right-4 md:w-[480px] z-35 rounded-2xl bg-ink-primary text-paper-bg border border-white/15 shadow-modal px-3 py-2"
    >
      {speechError ? (
        <div
          role="alert"
          className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="min-w-0 flex items-start gap-2 flex-1">
            <span
              className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-potteries-brick text-white shrink-0 mt-0.5 sm:mt-0"
              aria-hidden="true"
            >
              <AlertCircle className="w-4 h-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-white truncate">{activeTitle}</p>
              <p className="text-[11px] text-white/85 leading-snug">{speechError}</p>
            </div>
          </div>
          <div className="flex items-center justify-end gap-1.5 shrink-0">
            <MiniPlayerRetryButton />
            <button
              type="button"
              onClick={stopSpeech}
              className="inline-flex items-center justify-center gap-1 px-3 min-h-[36px] rounded-full bg-white/15 hover:bg-white/25 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Dismiss</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between sm:gap-2">
          {/* Row 1 on mobile (<sm): Volume icon, full-width story/stop title/status, and Stop button */}
          <div className="min-w-0 flex items-center justify-between gap-2 sm:flex-1">
            <div className="min-w-0 flex items-center gap-2 flex-1">
              <span
                className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-potteries-brick text-white shrink-0"
                aria-hidden="true"
              >
                <Volume2 className="w-4 h-4" />
              </span>
              <div className="min-w-0 flex-1" aria-live="polite">
                <p className="text-xs font-semibold text-white truncate">{activeTitle}</p>
                <p className="text-[11px] text-white/75 truncate tabular-nums">
                  {isPaused ? 'Paused' : 'Playing audio tour'}
                  <MiniPlayerSegmentStatus />
                  {autoAdvance ? ' · Auto-advance on' : ''}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={stopSpeech}
              aria-label="Stop audio tour"
              className="sm:hidden inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-full text-white/80 hover:bg-white/15 hover:text-white transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {/* Row 2 on mobile (<sm): Transport controls, speed cycler, and Open Story / Open Stop button */}
          <div className="flex items-center justify-between sm:justify-end gap-1 shrink-0">
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={!hasPrev}
                onClick={skipPrevious}
                aria-label="Previous audio stop"
                className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] md:min-w-[34px] md:min-h-[34px] rounded-full text-white/90 hover:bg-white/15 disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <SkipBack className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={toggleMiniPlayPause}
                aria-label={isPaused ? 'Resume audio tour' : 'Pause audio tour'}
                className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] md:min-w-[36px] md:min-h-[36px] rounded-full bg-potteries-brick text-white hover:bg-potteries-brick-hover transition-colors cursor-pointer"
              >
                {isPaused ? (
                  <Play className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Pause className="w-4 h-4" aria-hidden="true" />
                )}
              </button>

              <button
                type="button"
                disabled={!hasNext}
                onClick={skipNext}
                aria-label="Next audio stop"
                className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] md:min-w-[34px] md:min-h-[34px] rounded-full text-white/90 hover:bg-white/15 disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <SkipForward className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                data-testid="mini-player-rate-btn"
                onClick={cycleSpeechRate}
                aria-label={`Change playback speed (currently ${rateMeta.prefix.trim()} ${rateMeta.badge})`}
                title="Cycle narration speed"
                className="inline-flex items-center justify-center px-2 min-w-[44px] min-h-[44px] md:min-w-[38px] md:min-h-[34px] rounded-full bg-white/10 hover:bg-white/20 text-white text-[11px] font-mono-ref font-semibold tabular-nums transition-colors cursor-pointer"
              >
                {rateMeta.badge}
              </button>

              <button
                type="button"
                aria-pressed={autoAdvance}
                onClick={toggleAutoAdvance}
                aria-label={autoAdvance ? 'Auto-advance on' : 'Auto-advance off'}
                title="Auto-advance to next stop"
                className={`inline-flex items-center justify-center min-w-[44px] min-h-[44px] md:min-w-[34px] md:min-h-[34px] rounded-full transition-colors cursor-pointer ${
                  autoAdvance ? 'bg-[#3E5C45] text-white' : 'text-white/80 hover:bg-white/15'
                }`}
              >
                <Repeat className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex items-center gap-1">
              {activeStory ? (
                <button
                  type="button"
                  onClick={() => onOpenStory(activeStory.id, queueStoryIds)}
                  aria-label="Open story"
                  className="inline-flex items-center justify-center gap-1.5 px-3 min-w-[44px] min-h-[44px] md:min-h-[34px] rounded-full bg-white/15 hover:bg-white/25 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Open Story</span>
                </button>
              ) : activeGuidedStop && onOpenGuidedStop ? (
                <button
                  type="button"
                  onClick={() =>
                    onOpenGuidedStop(
                      activeGuidedStop.tourId,
                      activeGuidedStop.stopId,
                      activeGuidedStop.stepNumber,
                      activeGuidedStop.landmarkId
                    )
                  }
                  aria-label="Open guided tour stop on Historic Map"
                  className="inline-flex items-center justify-center gap-1.5 px-3 min-w-[44px] min-h-[44px] md:min-h-[34px] rounded-full bg-white/15 hover:bg-white/25 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Open Stop</span>
                </button>
              ) : null}

              <button
                type="button"
                onClick={stopSpeech}
                aria-label="Stop audio tour"
                className="hidden sm:inline-flex items-center justify-center min-w-[44px] min-h-[44px] md:min-w-[34px] md:min-h-[34px] rounded-full text-white/80 hover:bg-white/15 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}

export default AudioTourMiniPlayer;
