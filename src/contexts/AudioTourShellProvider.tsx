import { type ReactNode, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { TabErrorBoundary } from '../components/TabErrorBoundary';
import { AUDIO_NARRATION_ENABLED } from '../constants/featureFlags';
import type { EnrichedLocalStory } from '../data/localStories';
import { createRetryableLazy } from '../utils/retryableLazy';
import {
  AUDIO_TOUR_STORAGE_KEY,
  AudioTourActionsContext,
  type AudioTourActionsContextValue,
  AudioTourContext,
  type AudioTourContextValue,
  type AudioTourControllerBundle,
  AudioTourPlaybackContext,
  type AudioTourPlaybackContextValue,
  AudioTourProgressContext,
  type AudioTourProgressContextValue,
  AudioTourTimeStoreContext,
  createAudioTourTimeStore,
  DEFAULT_AUDIO_PREFS,
  isAudioTourPlaybackSupported,
  isHtmlAudioSupported,
  type NarratorVoice,
} from './audioTourTypes';

export type PendingAudioAction =
  | {
      type: 'playStory';
      story: EnrichedLocalStory;
      queueIds?: readonly string[];
      startIndex?: number;
    }
  | {
      type: 'playStoryById';
      storyId: string;
      queueIds?: readonly string[];
      resolve: (started: boolean) => void;
    }
  | {
      type: 'playGuidedStop';
      tourId: string;
      stopId: string;
      resolve: (started: boolean) => void;
    }
  | { type: 'togglePlayPause'; story: EnrichedLocalStory; queueIds?: readonly string[] }
  | { type: 'cycleSpeechRate' }
  | { type: 'toggleAutoAdvance' }
  | { type: 'setAutoAdvance'; enabled: boolean }
  | { type: 'setNarratorVoice'; voice: NarratorVoice }
  | { type: 'setPreferredVoice'; voiceURI: string | null }
  | { type: 'seekToSegment'; index: number }
  | { type: 'seekToTime'; seconds: number }
  | { type: 'seekBySeconds'; deltaSeconds: number }
  | { type: 'primeAudioForHandsFree' };

const audioTourEngineLazy = createRetryableLazy(() =>
  import('./AudioTourContext').then((mod) => ({ default: mod.AudioTourEngine }))
);

const IDLE_PROGRESS_VALUE: AudioTourProgressContextValue = {
  currentSegmentIndex: 0,
  totalSegments: 0,
  segments: [],
};

/**
 * Lightweight root audio tour shell mounted around `<App />`.
 *
 * Keeps `<AudioTourContext>` and its split providers mounted at a stable tree
 * position (so `<App />` never remounts when audio starts) while deferring the full
 * `AudioTourContext.tsx` playback engine until a visitor starts playback or has a
 * saved active audio session in `localStorage`.
 */
export function AudioTourShellProvider({ children }: { children: ReactNode }) {
  const [controller, setController] = useState<AudioTourControllerBundle | null>(null);
  const [engineRequested, setEngineRequested] = useState(false);
  const [engineRetryTick, setEngineRetryTick] = useState(0);
  const timeStore = useMemo(() => createAudioTourTimeStore(), []);
  const pendingActionsRef = useRef<PendingAudioAction[]>([]);
  const advanceListenerRef = useRef<((storyId: string) => void) | null>(null);
  const guidedAdvanceListenerRef = useRef<((tourId: string, stopId: string) => void) | null>(null);

  // Only load the lazy engine on mount if narration is enabled and persisted audio state exists
  useEffect(() => {
    if (!AUDIO_NARRATION_ENABLED) return;
    try {
      if (typeof window !== 'undefined' && window.localStorage?.getItem(AUDIO_TOUR_STORAGE_KEY)) {
        setEngineRequested(true);
      }
    } catch {
      // Ignore private browsing storage access errors
    }
  }, []);

  const enqueueAction = useCallback((action: PendingAudioAction) => {
    if (!AUDIO_NARRATION_ENABLED) {
      if (action.type === 'playStoryById' || action.type === 'playGuidedStop') {
        action.resolve(false);
      }
      return;
    }
    pendingActionsRef.current.push(action);
    setEngineRequested(true);
  }, []);

  const handleRetryEngine = useCallback(() => {
    audioTourEngineLazy.retry();
    setEngineRetryTick((prev) => prev + 1);
  }, []);

  const handleCloseEngineError = useCallback(() => {
    const queued = pendingActionsRef.current;
    pendingActionsRef.current = [];
    for (const action of queued) {
      if (action.type === 'playStoryById' || action.type === 'playGuidedStop') {
        action.resolve(false);
      }
    }
    setEngineRequested(false);
  }, []);

  const speechAvailable = isAudioTourPlaybackSupported();

  const idleActionsValue = useMemo<AudioTourActionsContextValue>(
    () => ({
      speechAvailable,
      playStory: (story, queueIds, startIndex) => {
        enqueueAction({ type: 'playStory', story, queueIds, startIndex });
      },
      playStoryById: (storyId, queueIds) => {
        if (!isAudioTourPlaybackSupported()) return Promise.resolve(false);
        return new Promise<boolean>((resolve) => {
          enqueueAction({ type: 'playStoryById', storyId, queueIds, resolve });
        });
      },
      playGuidedStop: (tourId, stopId) => {
        if (!isAudioTourPlaybackSupported()) return Promise.resolve(false);
        return new Promise<boolean>((resolve) => {
          enqueueAction({ type: 'playGuidedStop', tourId, stopId, resolve });
        });
      },
      togglePlayPause: (story, queueIds) => {
        enqueueAction({ type: 'togglePlayPause', story, queueIds });
      },
      toggleMiniPlayPause: () => {},
      cycleSpeechRate: () => {
        enqueueAction({ type: 'cycleSpeechRate' });
      },
      toggleAutoAdvance: () => {
        enqueueAction({ type: 'toggleAutoAdvance' });
      },
      setAutoAdvance: (enabled) => {
        enqueueAction({ type: 'setAutoAdvance', enabled });
      },
      setNarratorVoice: (voice) => {
        enqueueAction({ type: 'setNarratorVoice', voice });
      },
      setPreferredVoice: (voiceURI) => {
        enqueueAction({ type: 'setPreferredVoice', voiceURI });
      },
      seekToSegment: (index) => {
        enqueueAction({ type: 'seekToSegment', index });
      },
      seekToTime: (seconds) => {
        enqueueAction({ type: 'seekToTime', seconds });
      },
      seekBySeconds: (deltaSeconds) => {
        enqueueAction({ type: 'seekBySeconds', deltaSeconds });
      },
      primeAudioForHandsFree: () => {
        enqueueAction({ type: 'primeAudioForHandsFree' });
      },
      skipPrevious: () => {},
      skipNext: () => {},
      retryLastSpeech: () => Promise.resolve(false),
      stopSpeech: () => {},
      registerStoryAdvanceListener: (listener) => {
        advanceListenerRef.current = listener;
      },
      registerGuidedStopAdvanceListener: (listener) => {
        guidedAdvanceListenerRef.current = listener;
      },
    }),
    [enqueueAction, speechAvailable]
  );

  const idlePlaybackValue = useMemo<AudioTourPlaybackContextValue>(
    () => ({
      speechAvailable,
      isPlaying: false,
      isPaused: false,
      speechRate: DEFAULT_AUDIO_PREFS.speechRate,
      speechError: null,
      activeStory: null,
      activeGuidedStop: null,
      queueStoryIds: [],
      autoAdvance: DEFAULT_AUDIO_PREFS.autoAdvance,
      narratorVoice: DEFAULT_AUDIO_PREFS.narratorVoice,
      playbackBackend: isHtmlAudioSupported() ? 'neural' : 'tts',
      availableVoices: [],
      preferredVoiceURI: DEFAULT_AUDIO_PREFS.preferredVoiceURI,
      hasPrev: false,
      hasNext: false,
    }),
    [speechAvailable]
  );

  const idleCombinedValue = useMemo<AudioTourContextValue>(
    () => ({
      ...idleActionsValue,
      ...idlePlaybackValue,
      ...IDLE_PROGRESS_VALUE,
    }),
    [idleActionsValue, idlePlaybackValue]
  );

  return (
    <AudioTourTimeStoreContext value={timeStore}>
      <AudioTourActionsContext value={controller?.actions ?? idleActionsValue}>
        <AudioTourPlaybackContext value={controller?.playback ?? idlePlaybackValue}>
          <AudioTourProgressContext value={controller?.progress ?? IDLE_PROGRESS_VALUE}>
            <AudioTourContext value={controller?.combined ?? idleCombinedValue}>
              {AUDIO_NARRATION_ENABLED &&
                engineRequested &&
                (() => {
                  const AudioTourEngine = audioTourEngineLazy.getComponent();
                  return (
                    <TabErrorBoundary
                      variant="compact"
                      title="Could not load the audio tour player"
                      description="The narration engine could not load right now. Check your connection and try again."
                      resetKey={`audio-tour-engine-${engineRetryTick}`}
                      onRetry={handleRetryEngine}
                      onClose={handleCloseEngineError}
                    >
                      <Suspense key={engineRetryTick} fallback={null}>
                        <AudioTourEngine
                          timeStore={timeStore}
                          onControllerChange={setController}
                          pendingActionsRef={pendingActionsRef}
                          initialAdvanceListenerRef={advanceListenerRef}
                          initialGuidedAdvanceListenerRef={guidedAdvanceListenerRef}
                        />
                      </Suspense>
                    </TabErrorBoundary>
                  );
                })()}
              {children}
            </AudioTourContext>
          </AudioTourProgressContext>
        </AudioTourPlaybackContext>
      </AudioTourActionsContext>
    </AudioTourTimeStoreContext>
  );
}
