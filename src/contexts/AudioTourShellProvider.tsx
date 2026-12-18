import { lazy, type ReactNode, Suspense, useCallback, useMemo, useRef, useState } from 'react';
import type { EnrichedLocalStory } from '../data/localStories';
import {
  AudioTourContext,
  type AudioTourContextValue,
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

const LazyAudioTourEngine = lazy(() =>
  import('./AudioTourContext').then((mod) => ({ default: mod.AudioTourEngine }))
);

/**
 * Lightweight root audio tour shell mounted around `<App />`.
 *
 * Keeps `<AudioTourContext.Provider>` mounted at a stable tree position (so `<App />`
 * never remounts when audio starts) while deferring the full `AudioTourContext.tsx`
 * playback engine until a visitor starts or configures audio playback.
 */
export function AudioTourShellProvider({ children }: { children: ReactNode }) {
  const [controller, setController] = useState<AudioTourContextValue | null>(null);
  const [engineRequested, setEngineRequested] = useState(false);
  const pendingActionsRef = useRef<PendingAudioAction[]>([]);
  const advanceListenerRef = useRef<((storyId: string) => void) | null>(null);

  const enqueueAction = useCallback((action: PendingAudioAction) => {
    pendingActionsRef.current.push(action);
    setEngineRequested(true);
  }, []);

  const speechAvailable = isSpeechSynthesisSupported();

  const idleProxyValue = useMemo<AudioTourContextValue>(
    () => ({
      speechAvailable,
      isPlaying: false,
      isPaused: false,
      speechRate: 1,
      currentSegmentIndex: 0,
      totalSegments: 0,
      speechError: null,
      activeStory: null,
      activeGuidedStop: null,
      queueStoryIds: [],
      autoAdvance: false,
      hasPrev: false,
      hasNext: false,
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
      stopSpeech: () => {},
      registerStoryAdvanceListener: (listener) => {
        advanceListenerRef.current = listener;
      },
    }),
    [enqueueAction, speechAvailable]
  );

  return (
    <AudioTourContext.Provider value={controller ?? idleProxyValue}>
      {engineRequested && (
        <Suspense fallback={null}>
          <LazyAudioTourEngine
            onControllerChange={setController}
            pendingActionsRef={pendingActionsRef}
            initialAdvanceListenerRef={advanceListenerRef}
          />
        </Suspense>
      )}
      {children}
    </AudioTourContext.Provider>
  );
}
