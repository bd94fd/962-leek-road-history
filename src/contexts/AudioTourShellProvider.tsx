import { type ReactNode, Suspense, useCallback, useMemo, useRef, useState } from 'react';
import { TabErrorBoundary } from '../components/TabErrorBoundary';
import type { EnrichedLocalStory } from '../data/localStories';
import { createRetryableLazy } from '../utils/retryableLazy';
import {
  AudioTourActionsContext,
  type AudioTourActionsContextValue,
  AudioTourContext,
  type AudioTourContextValue,
  type AudioTourControllerBundle,
  AudioTourPlaybackContext,
  type AudioTourPlaybackContextValue,
  AudioTourProgressContext,
  type AudioTourProgressContextValue,
  isSpeechSynthesisSupported,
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
  | { type: 'setAutoAdvance'; enabled: boolean };

const audioTourEngineLazy = createRetryableLazy(() =>
  import('./AudioTourContext').then((mod) => ({ default: mod.AudioTourEngine }))
);

const IDLE_PROGRESS_VALUE: AudioTourProgressContextValue = {
  currentSegmentIndex: 0,
  totalSegments: 0,
};

/**
 * Lightweight root audio tour shell mounted around `<App />`.
 *
 * Keeps `<AudioTourContext>` and its split providers mounted at a stable tree
 * position (so `<App />` never remounts when audio starts) while deferring the full
 * `AudioTourContext.tsx` playback engine until a visitor starts or configures audio playback.
 */
export function AudioTourShellProvider({ children }: { children: ReactNode }) {
  const [controller, setController] = useState<AudioTourControllerBundle | null>(null);
  const [engineRequested, setEngineRequested] = useState(false);
  const [engineRetryTick, setEngineRetryTick] = useState(0);
  const pendingActionsRef = useRef<PendingAudioAction[]>([]);
  const advanceListenerRef = useRef<((storyId: string) => void) | null>(null);

  const enqueueAction = useCallback((action: PendingAudioAction) => {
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

  const speechAvailable = isSpeechSynthesisSupported();

  const idleActionsValue = useMemo<AudioTourActionsContextValue>(
    () => ({
      speechAvailable,
      playStory: (story, queueIds, startIndex) => {
        enqueueAction({ type: 'playStory', story, queueIds, startIndex });
      },
      playStoryById: (storyId, queueIds) => {
        if (!isSpeechSynthesisSupported()) return Promise.resolve(false);
        return new Promise<boolean>((resolve) => {
          enqueueAction({ type: 'playStoryById', storyId, queueIds, resolve });
        });
      },
      playGuidedStop: (tourId, stopId) => {
        if (!isSpeechSynthesisSupported()) return Promise.resolve(false);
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
      skipPrevious: () => {},
      skipNext: () => {},
      retryLastSpeech: () => Promise.resolve(false),
      stopSpeech: () => {},
      registerStoryAdvanceListener: (listener) => {
        advanceListenerRef.current = listener;
      },
    }),
    [enqueueAction, speechAvailable]
  );

  const idlePlaybackValue = useMemo<AudioTourPlaybackContextValue>(
    () => ({
      speechAvailable,
      isPlaying: false,
      isPaused: false,
      speechRate: 1,
      speechError: null,
      activeStory: null,
      activeGuidedStop: null,
      queueStoryIds: [],
      autoAdvance: false,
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
    <AudioTourActionsContext value={controller?.actions ?? idleActionsValue}>
      <AudioTourPlaybackContext value={controller?.playback ?? idlePlaybackValue}>
        <AudioTourProgressContext value={controller?.progress ?? IDLE_PROGRESS_VALUE}>
          <AudioTourContext value={controller?.combined ?? idleCombinedValue}>
            {engineRequested &&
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
                        onControllerChange={setController}
                        pendingActionsRef={pendingActionsRef}
                        initialAdvanceListenerRef={advanceListenerRef}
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
  );
}
