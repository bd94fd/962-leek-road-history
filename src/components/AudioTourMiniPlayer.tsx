import {
  AlertCircle,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  FileText,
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
import { useEffect, useRef, useState } from 'react';
import {
  formatAudioTime,
  getSpeechRateMeta,
  useAudioTourActions,
  useAudioTourPlayback,
  useAudioTourProgress,
  useAudioTourTime,
} from '../contexts/audioTourTypes';
import { getRotatingChevronClass } from '../utils/overlayPrimitives';

export interface AudioTourMiniPlayerProps {
  onOpenStory: (storyId: string, queueStoryIds: readonly string[]) => void;
  onOpenGuidedStop?: (
    tourId: string,
    stopId: string,
    stepNumber: number,
    landmarkId?: string
  ) => void;
}

function MiniPlayerTimelineScrubber() {
  const { currentSegmentIndex, totalSegments } = useAudioTourProgress();
  const { currentTimeSec, durationSec } = useAudioTourTime();
  const { seekToTime, seekToSegment } = useAudioTourActions();
  const { playbackBackend = 'neural' } = useAudioTourPlayback();

  const isNeuralTimed = playbackBackend === 'neural' && durationSec > 0;
  if (!isNeuralTimed && totalSegments <= 1) return null;

  if (isNeuralTimed) {
    const maxSec = Math.max(1, Math.ceil(durationSec));
    const currentVal = Math.max(0, Math.min(Math.round(currentTimeSec), maxSec));
    return (
      <div className="flex items-center gap-2 pt-0.5">
        <span
          data-testid="mini-player-elapsed"
          className="text-xs font-mono-ref text-white/75 tabular-nums w-10 text-right shrink-0"
        >
          {formatAudioTime(currentTimeSec)}
        </span>
        <input
          type="range"
          data-testid="mini-player-scrubber"
          aria-label="Audio playback timeline"
          aria-valuetext={`${formatAudioTime(currentTimeSec)} of ${formatAudioTime(durationSec)}`}
          min={0}
          max={maxSec}
          step={1}
          value={currentVal}
          onChange={(e) => seekToTime?.(Number(e.target.value))}
          className="flex-1 h-2 accent-potteries-brick cursor-pointer"
        />
        <span
          data-testid="mini-player-duration"
          className="text-xs font-mono-ref text-white/75 tabular-nums w-10 shrink-0"
        >
          {formatAudioTime(durationSec)}
        </span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 pt-0.5">
      <span className="text-xs font-mono-ref text-white/75 tabular-nums shrink-0">
        {currentSegmentIndex + 1}/{totalSegments}
      </span>
      <input
        type="range"
        data-testid="mini-player-scrubber"
        aria-label="Audio playback timeline"
        aria-valuetext={`Segment ${currentSegmentIndex + 1} of ${totalSegments}`}
        min={0}
        max={totalSegments - 1}
        step={1}
        value={Math.min(currentSegmentIndex, totalSegments - 1)}
        onChange={(e) => seekToSegment?.(Number(e.target.value))}
        className="flex-1 h-2 accent-potteries-brick cursor-pointer"
      />
    </div>
  );
}

function MiniPlayerSegmentStatus() {
  const { currentSegmentIndex, totalSegments } = useAudioTourProgress();
  if (totalSegments <= 0) return null;
  return (
    <>{` · Segment ${Math.min(currentSegmentIndex + 1, totalSegments)} of ${totalSegments}`}</>
  );
}

function MiniPlayerSegmentStepper() {
  const { currentSegmentIndex, totalSegments } = useAudioTourProgress();
  const { seekToSegment } = useAudioTourActions();
  if (totalSegments <= 1) return null;
  const canPrev = currentSegmentIndex > 0;
  const canNext = currentSegmentIndex < totalSegments - 1;
  return (
    <>
      <button
        type="button"
        disabled={!canPrev || !seekToSegment}
        onClick={() => seekToSegment?.(currentSegmentIndex - 1)}
        aria-label="Previous segment"
        title="Previous segment"
        className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] md:min-w-[30px] md:min-h-[30px] rounded-full text-white/85 hover:bg-white/15 disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
      >
        <ChevronLeft className="w-4 h-4" aria-hidden="true" />
      </button>
      <button
        type="button"
        disabled={!canNext || !seekToSegment}
        onClick={() => seekToSegment?.(currentSegmentIndex + 1)}
        aria-label="Next segment"
        title="Next segment"
        className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] md:min-w-[30px] md:min-h-[30px] rounded-full text-white/85 hover:bg-white/15 disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
      >
        <ChevronRight className="w-4 h-4" aria-hidden="true" />
      </button>
    </>
  );
}

function MiniPlayerTranscriptDrawer() {
  const { currentSegmentIndex, segments = [] } = useAudioTourProgress();
  const { seekToSegment, setPreferredVoice } = useAudioTourActions();
  const {
    playbackBackend = 'neural',
    availableVoices = [],
    preferredVoiceURI = null,
  } = useAudioTourPlayback();

  if (segments.length === 0) return null;

  return (
    <div
      data-testid="audio-tour-transcript-drawer"
      className="popover-reveal-up mt-2 pt-2 border-t border-white/15 space-y-2"
    >
      {playbackBackend === 'tts' && availableVoices.length > 1 && (
        <div className="flex items-center justify-between gap-2 text-xs">
          <label htmlFor="audio-tour-device-voice" className="text-white/75 shrink-0">
            Device voice
          </label>
          <select
            id="audio-tour-device-voice"
            aria-label="Select British or English speech voice"
            value={preferredVoiceURI ?? ''}
            onChange={(event) => setPreferredVoice?.(event.target.value || null)}
            className="min-h-[36px] max-w-[240px] rounded-lg bg-white/10 text-white border border-white/20 px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-potteries-brick"
          >
            <option value="" className="text-ink-primary bg-white">
              Automatic (en-GB)
            </option>
            {availableVoices.map((voice) => (
              <option
                key={voice.voiceURI}
                value={voice.voiceURI}
                className="text-ink-primary bg-white"
              >
                {voice.name} ({voice.lang})
              </option>
            ))}
          </select>
        </div>
      )}

      <section
        aria-label="Live narration transcript"
        className="max-h-44 overflow-y-auto pr-1 space-y-1"
      >
        {segments
          .map((text, pos) => ({
            text,
            pos,
            itemKey: `seg-${pos}-${text.length}-${text.slice(0, 20)}`,
          }))
          .map(({ text, pos, itemKey }) => {
            const isCurrent = pos === currentSegmentIndex;
            return (
              <button
                key={itemKey}
                type="button"
                onClick={() => seekToSegment?.(pos)}
                aria-current={isCurrent ? 'true' : undefined}
                className={`w-full text-left px-2.5 py-2 min-h-[44px] rounded-xl border text-xs leading-snug transition-colors cursor-pointer ${
                  isCurrent
                    ? 'bg-potteries-brick/25 border-potteries-brick text-white font-medium'
                    : 'bg-white/5 border-white/10 text-white/75 hover:bg-white/10 hover:text-white'
                }`}
              >
                <span className="font-mono-ref text-xs text-white/60 mr-1.5">
                  {pos + 1}/{segments.length}
                </span>
                <span>{text}</span>
              </button>
            );
          })}
      </section>
    </div>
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
    narratorVoice = 'female',
    playbackBackend = 'neural',
    hasPrev,
    hasNext,
  } = useAudioTourPlayback();
  const {
    toggleMiniPlayPause,
    cycleSpeechRate,
    toggleAutoAdvance,
    setNarratorVoice,
    skipPrevious,
    skipNext,
    stopSpeech,
  } = useAudioTourActions();

  const [transcriptOpen, setTranscriptOpen] = useState(false);
  const asideRef = useRef<HTMLElement | null>(null);
  const shouldRender =
    Boolean(speechError) || (Boolean(activeStory || activeGuidedStop) && isPlaying);

  useEffect(() => {
    if (!shouldRender) {
      setTranscriptOpen(false);
    }
  }, [shouldRender]);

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
  const narratorBadge =
    playbackBackend === 'neural'
      ? narratorVoice === 'male'
        ? 'British Male (George)'
        : 'British Female (Emma)'
      : 'Device voice';

  return (
    <aside
      ref={asideRef}
      aria-label="Audio tour mini-player"
      data-testid="audio-tour-mini-player"
      className="dark-surface miniplayer-reveal print-hidden fixed left-2 right-2 bottom-[calc(var(--mobile-bottom-nav-height,4.25rem)+env(safe-area-inset-bottom,0px)+0.75rem)] md:bottom-4 md:left-auto md:right-4 md:w-[540px] z-35 rounded-2xl bg-ink-primary text-paper-bg border border-white/15 shadow-modal px-3 py-2"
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
              <p className="text-xs text-white/85 leading-snug">{speechError}</p>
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
        <div>
          <div className="flex flex-col gap-1.5">
            {/* Row 1: Volume icon, title/status, British Male/Female toggle, and Stop */}
            <div className="min-w-0 flex items-center justify-between gap-2">
              <div className="min-w-0 flex items-center gap-2 flex-1">
                <span
                  className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-potteries-brick text-white shrink-0"
                  aria-hidden="true"
                >
                  <Volume2 className="w-4 h-4" />
                </span>
                <div className="min-w-0 flex-1" aria-live="polite">
                  <p className="text-xs font-semibold text-white truncate">{activeTitle}</p>
                  <p className="text-xs text-white/75 truncate tabular-nums">
                    {isPaused ? 'Paused' : 'Playing audio tour'}
                    {` · ${narratorBadge}`}
                    <MiniPlayerSegmentStatus />
                    {autoAdvance ? ' · Auto-advance on' : ''}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <fieldset
                  aria-label="British narrator voice"
                  className="inline-flex items-center rounded-full bg-white/10 p-0.5 border-0 m-0"
                >
                  <button
                    type="button"
                    aria-pressed={narratorVoice === 'female'}
                    onClick={() => setNarratorVoice?.('female')}
                    aria-label="British Female narrator"
                    className={`px-2 min-h-[34px] sm:min-h-[28px] rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                      narratorVoice === 'female'
                        ? 'bg-potteries-brick text-white'
                        : 'text-white/75 hover:text-white'
                    }`}
                  >
                    Female
                  </button>
                  <button
                    type="button"
                    aria-pressed={narratorVoice === 'male'}
                    onClick={() => setNarratorVoice?.('male')}
                    aria-label="British Male narrator"
                    className={`px-2 min-h-[34px] sm:min-h-[28px] rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                      narratorVoice === 'male'
                        ? 'bg-potteries-brick text-white'
                        : 'text-white/75 hover:text-white'
                    }`}
                  >
                    Male
                  </button>
                </fieldset>

                <button
                  type="button"
                  onClick={stopSpeech}
                  aria-label="Stop audio tour"
                  className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] md:min-w-[34px] md:min-h-[34px] rounded-full text-white/80 hover:bg-white/15 hover:text-white transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Scrubbable Audio Timeline */}
            <MiniPlayerTimelineScrubber />

            {/* Row 2: Transport controls, segment steppers, speed, auto-advance, transcript, and Open Story/Stop */}
            <div className="flex items-center justify-between gap-1 flex-wrap">
              <div className="flex items-center gap-0.5">
                <button
                  type="button"
                  disabled={!hasPrev}
                  onClick={skipPrevious}
                  aria-label="Previous audio stop"
                  className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] md:min-w-[32px] md:min-h-[32px] rounded-full text-white/90 hover:bg-white/15 disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  <SkipBack className="w-4 h-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={toggleMiniPlayPause}
                  aria-label={isPaused ? 'Resume audio tour' : 'Pause audio tour'}
                  className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] md:min-w-[34px] md:min-h-[34px] rounded-full bg-potteries-brick text-white hover:bg-potteries-brick-hover transition-colors cursor-pointer"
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
                  className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] md:min-w-[32px] md:min-h-[32px] rounded-full text-white/90 hover:bg-white/15 disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  <SkipForward className="w-4 h-4" aria-hidden="true" />
                </button>

                <MiniPlayerSegmentStepper />

                <button
                  type="button"
                  data-testid="mini-player-rate-btn"
                  onClick={cycleSpeechRate}
                  aria-label={`${rateMeta.badge}, change playback speed, currently ${rateMeta.prefix.trim()}`}
                  title="Cycle narration speed"
                  className="inline-flex items-center justify-center px-2 min-w-[44px] min-h-[44px] md:min-w-[38px] md:min-h-[32px] rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-mono-ref font-semibold tabular-nums transition-colors cursor-pointer"
                >
                  {rateMeta.badge}
                </button>

                <button
                  type="button"
                  aria-pressed={autoAdvance}
                  onClick={toggleAutoAdvance}
                  aria-label={autoAdvance ? 'Auto-advance on' : 'Auto-advance off'}
                  title="Auto-advance to next stop"
                  className={`inline-flex items-center justify-center min-w-[44px] min-h-[44px] md:min-w-[32px] md:min-h-[32px] rounded-full transition-colors cursor-pointer ${
                    autoAdvance ? 'bg-[#3E5C45] text-white' : 'text-white/80 hover:bg-white/15'
                  }`}
                >
                  <Repeat className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  aria-expanded={transcriptOpen}
                  onClick={() => setTranscriptOpen((prev) => !prev)}
                  aria-label={transcriptOpen ? 'Hide live transcript' : 'Show live transcript'}
                  className={`inline-flex items-center justify-center gap-1 px-2.5 min-w-[44px] min-h-[44px] md:min-h-[32px] rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                    transcriptOpen
                      ? 'bg-potteries-brick text-white'
                      : 'bg-white/10 hover:bg-white/20 text-white'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span className="hidden sm:inline">Transcript</span>
                  <ChevronUp
                    className={getRotatingChevronClass(transcriptOpen, 'w-3 h-3')}
                    aria-hidden="true"
                  />
                </button>

                {activeStory ? (
                  <button
                    type="button"
                    onClick={() => onOpenStory(activeStory.id, queueStoryIds)}
                    aria-label="Open story"
                    className="inline-flex items-center justify-center gap-1.5 px-2.5 min-w-[44px] min-h-[44px] md:min-h-[32px] rounded-full bg-white/15 hover:bg-white/25 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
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
                    aria-label="Open Stop on Historic Map"
                    className="inline-flex items-center justify-center gap-1.5 px-2.5 min-w-[44px] min-h-[44px] md:min-h-[32px] rounded-full bg-white/15 hover:bg-white/25 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Open Stop</span>
                  </button>
                ) : null}
              </div>
            </div>
          </div>

          {transcriptOpen && <MiniPlayerTranscriptDrawer />}
        </div>
      )}
    </aside>
  );
}

export default AudioTourMiniPlayer;
