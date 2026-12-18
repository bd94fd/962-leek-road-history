import {
  type MutableRefObject,
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { EnrichedLocalStory } from '../data/localStories';
import { getStorySummariesForAdventure, WALKING_ADVENTURES_INDEX } from '../data/localStoriesIndex';
import { getExploreMediaVariant } from '../utils/exploreMedia';
import type { PendingAudioAction } from './AudioTourShellProvider';
import {
  AudioTourContext,
  type AudioTourContextValue,
  isSpeechSynthesisSupported,
  type SpeechRate,
  useAudioTour,
  useAudioTourOptional,
} from './audioTourTypes';

export {
  type AudioTourContextValue,
  isSpeechSynthesisSupported,
  type SpeechRate,
  useAudioTour,
  useAudioTourOptional,
};

export const SPEECH_RATES: readonly SpeechRate[] = [1, 0.85, 1.25, 1.5];

export function getSpeechRateMeta(rate: SpeechRate): { prefix: string; badge: string } {
  switch (rate) {
    case 0.85:
      return { prefix: 'Slow ', badge: '0.85x' };
    case 1:
      return { prefix: 'Normal ', badge: '1.0x' };
    case 1.25:
      return { prefix: 'Brisk ', badge: '1.25x' };
    case 1.5:
      return { prefix: 'Fast ', badge: '1.5x' };
  }
}

export function buildStorySpeechSegments(story: EnrichedLocalStory): string[] {
  return [
    story.title,
    ...story.paragraphs,
    `Spot it on your walk: ${story.spotToday}`,
    `Did you know? ${story.didYouKnow}`,
  ];
}

function selectPreferredVoice(): SpeechSynthesisVoice | null {
  if (!isSpeechSynthesisSupported() || typeof window.speechSynthesis.getVoices !== 'function') {
    return null;
  }
  try {
    const voices = window.speechSynthesis.getVoices();
    if (!voices || voices.length === 0) return null;
    return (
      voices.find((voice) => voice.lang.toLowerCase() === 'en-gb') ??
      voices.find((voice) => voice.lang.toLowerCase().startsWith('en-gb')) ??
      voices.find((voice) => voice.lang.toLowerCase().startsWith('en')) ??
      null
    );
  } catch {
    return null;
  }
}

interface WakeLockSentinelLike {
  released?: boolean;
  release: () => Promise<void>;
}

function useAudioTourEngineValue(): AudioTourContextValue {
  const speechAvailable = isSpeechSynthesisSupported();
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [speechRate, setSpeechRate] = useState<SpeechRate>(1);
  const [currentSegmentIndex, setCurrentSegmentIndex] = useState(0);
  const [speechError, setSpeechError] = useState<string | null>(null);
  const [activeStory, setActiveStory] = useState<EnrichedLocalStory | null>(null);
  const [queueStoryIds, setQueueStoryIds] = useState<readonly string[]>([]);
  const [autoAdvance, setAutoAdvanceState] = useState(false);

  const preferredVoiceRef = useRef<SpeechSynthesisVoice | null>(selectPreferredVoice());
  const speechSessionRef = useRef(0);
  const speechRateRef = useRef<SpeechRate>(1);
  speechRateRef.current = speechRate;
  const activeStoryRef = useRef<EnrichedLocalStory | null>(null);
  activeStoryRef.current = activeStory;
  const queueStoryIdsRef = useRef<readonly string[]>([]);
  queueStoryIdsRef.current = queueStoryIds;
  const autoAdvanceRef = useRef(false);
  autoAdvanceRef.current = autoAdvance;
  const isPlayingRef = useRef(false);
  isPlayingRef.current = isPlaying;
  const isPausedRef = useRef(false);
  isPausedRef.current = isPaused;
  const currentSegmentIndexRef = useRef(0);
  currentSegmentIndexRef.current = currentSegmentIndex;
  const storyCacheRef = useRef<Map<string, EnrichedLocalStory>>(new Map());
  const storyAdvanceListenerRef = useRef<((storyId: string) => void) | null>(null);
  const wakeLockRef = useRef<WakeLockSentinelLike | null>(null);

  // Sync preferred en-GB voice when voices load asynchronously
  useEffect(() => {
    if (!speechAvailable) return undefined;
    const synth = window.speechSynthesis;
    const syncVoice = () => {
      preferredVoiceRef.current = selectPreferredVoice();
    };
    syncVoice();
    if (typeof synth.addEventListener === 'function') {
      synth.addEventListener('voiceschanged', syncVoice);
      return () => {
        synth.removeEventListener?.('voiceschanged', syncVoice);
      };
    }
    return undefined;
  }, [speechAvailable]);

  const releaseWakeLock = useCallback(() => {
    const sentinel = wakeLockRef.current;
    wakeLockRef.current = null;
    if (sentinel && !sentinel.released) {
      try {
        void sentinel.release().catch(() => {});
      } catch {
        // Ignore release errors on unsupported browsers
      }
    }
  }, []);

  const acquireWakeLock = useCallback(() => {
    if (typeof navigator === 'undefined') return;
    const wakeLock = (
      navigator as Navigator & {
        wakeLock?: { request?: (type: 'screen') => Promise<WakeLockSentinelLike> };
      }
    ).wakeLock;
    if (!wakeLock || typeof wakeLock.request !== 'function') return;
    if (wakeLockRef.current && !wakeLockRef.current.released) return;
    try {
      void wakeLock
        .request('screen')
        .then((sentinel) => {
          if (isPlayingRef.current && !isPausedRef.current) {
            wakeLockRef.current = sentinel;
          } else {
            void sentinel.release().catch(() => {});
          }
        })
        .catch(() => {});
    } catch {
      // Ignore wake lock errors when denied or unsupported
    }
  }, []);

  // Manage screen wake lock lifecycle while actively playing
  useEffect(() => {
    if (isPlaying && !isPaused) {
      acquireWakeLock();
    } else {
      releaseWakeLock();
    }
  }, [isPlaying, isPaused, acquireWakeLock, releaseWakeLock]);

  // Re-acquire wake lock when returning to a visible tab while playing
  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && isPlayingRef.current && !isPausedRef.current) {
        acquireWakeLock();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [acquireWakeLock]);

  const resolveStoryById = useCallback(
    async (storyId: string): Promise<EnrichedLocalStory | null> => {
      const cached = storyCacheRef.current.get(storyId);
      if (cached) return cached;
      try {
        const mod = await import('../data/localStories');
        for (const entry of mod.ENRICHED_LOCAL_STORIES) {
          storyCacheRef.current.set(entry.id, entry);
        }
        return storyCacheRef.current.get(storyId) ?? null;
      } catch {
        return null;
      }
    },
    []
  );

  const stopSpeech = useCallback(() => {
    speechSessionRef.current += 1;
    if (isSpeechSynthesisSupported()) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore cancel errors
      }
    }
    releaseWakeLock();
    setIsPlaying(false);
    setIsPaused(false);
    setSpeechError(null);
    setCurrentSegmentIndex(0);
    setActiveStory(null);
  }, [releaseWakeLock]);

  // Clean up speech & wake lock on provider unmount
  useEffect(() => {
    return () => {
      speechSessionRef.current += 1;
      if (isSpeechSynthesisSupported()) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // Ignore
        }
      }
      releaseWakeLock();
    };
  }, [releaseWakeLock]);

  const speakStoryFromIndex = useCallback(
    (
      story: EnrichedLocalStory,
      startIndex: number,
      rate: SpeechRate,
      queueIdsOverride?: readonly string[]
    ) => {
      if (!isSpeechSynthesisSupported()) return;

      storyCacheRef.current.set(story.id, story);
      const nextQueue =
        queueIdsOverride && queueIdsOverride.length > 0
          ? queueIdsOverride
          : queueStoryIdsRef.current.includes(story.id)
            ? queueStoryIdsRef.current
            : getStorySummariesForAdventure(story.adventureId).map((s) => s.id);

      setActiveStory(story);
      activeStoryRef.current = story;
      setQueueStoryIds(nextQueue);
      queueStoryIdsRef.current = nextQueue;

      const segments = buildStorySpeechSegments(story);
      const sessionId = ++speechSessionRef.current;
      setSpeechError(null);
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore cancel errors
      }

      const speakNext = (idx: number) => {
        if (speechSessionRef.current !== sessionId) return;
        if (idx >= segments.length) {
          if (autoAdvanceRef.current) {
            const currentQueue = queueStoryIdsRef.current;
            const currentPos = currentQueue.indexOf(story.id);
            const nextStoryId =
              currentPos >= 0 && currentPos < currentQueue.length - 1
                ? currentQueue[currentPos + 1]
                : null;
            if (nextStoryId) {
              const cachedNext = storyCacheRef.current.get(nextStoryId);
              if (cachedNext) {
                storyAdvanceListenerRef.current?.(cachedNext.id);
                speakStoryFromIndex(cachedNext, 0, speechRateRef.current, currentQueue);
                return;
              }
              void resolveStoryById(nextStoryId).then((loadedNext) => {
                if (speechSessionRef.current !== sessionId) {
                  return;
                }
                if (!loadedNext) {
                  setIsPlaying(false);
                  setIsPaused(false);
                  setSpeechError(
                    'Could not load the next story while offline. Tap Retry or try again when reconnected.'
                  );
                  return;
                }
                storyAdvanceListenerRef.current?.(loadedNext.id);
                speakStoryFromIndex(loadedNext, 0, speechRateRef.current, currentQueue);
              });
              return;
            }
          }
          setIsPlaying(false);
          setIsPaused(false);
          setCurrentSegmentIndex(0);
          return;
        }

        setCurrentSegmentIndex(idx);
        currentSegmentIndexRef.current = idx;
        const utterance = new SpeechSynthesisUtterance(segments[idx]);
        utterance.lang = 'en-GB';
        utterance.rate = rate;
        const preferredVoice = preferredVoiceRef.current ?? selectPreferredVoice();
        if (preferredVoice) {
          preferredVoiceRef.current = preferredVoice;
          utterance.voice = preferredVoice;
        }
        utterance.onend = () => {
          if (speechSessionRef.current === sessionId) {
            speakNext(idx + 1);
          }
        };
        utterance.onerror = (event) => {
          if (speechSessionRef.current !== sessionId) return;
          const errorCode = (event as SpeechSynthesisErrorEvent | undefined)?.error;
          setIsPlaying(false);
          setIsPaused(false);
          if (errorCode !== 'canceled' && errorCode !== 'interrupted') {
            setSpeechError(
              'Read-aloud could not start on this device. Tap play to try again or read the story below.'
            );
          }
        };
        try {
          window.speechSynthesis.speak(utterance);
        } catch {
          setIsPlaying(false);
          setIsPaused(false);
          setSpeechError(
            'Read-aloud could not start on this device. Tap play to try again or read the story below.'
          );
        }
      };

      setIsPlaying(true);
      setIsPaused(false);
      isPlayingRef.current = true;
      isPausedRef.current = false;
      speakNext(startIndex);
    },
    [resolveStoryById]
  );

  const playStory = useCallback(
    (story: EnrichedLocalStory, queueIds?: readonly string[], startIndex = 0) => {
      speakStoryFromIndex(story, startIndex, speechRateRef.current, queueIds);
    },
    [speakStoryFromIndex]
  );

  const playStoryById = useCallback(
    async (storyId: string, queueIds?: readonly string[]): Promise<boolean> => {
      if (!isSpeechSynthesisSupported()) return false;
      const story = await resolveStoryById(storyId);
      if (!story) {
        setIsPlaying(false);
        setIsPaused(false);
        setSpeechError(
          'Could not load that story for read-aloud. Check your connection and try again.'
        );
        return false;
      }
      speakStoryFromIndex(story, 0, speechRateRef.current, queueIds);
      return true;
    },
    [resolveStoryById, speakStoryFromIndex]
  );

  const pauseCurrentSpeech = useCallback(() => {
    speechSessionRef.current += 1;
    if (isSpeechSynthesisSupported()) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }
    setIsPaused(true);
    isPausedRef.current = true;
  }, []);

  const togglePlayPause = useCallback(
    (story: EnrichedLocalStory, queueIds?: readonly string[]) => {
      if (!speechAvailable) return;
      const sameStory = activeStoryRef.current?.id === story.id;

      if (sameStory && isPlayingRef.current && !isPausedRef.current) {
        pauseCurrentSpeech();
        return;
      }

      if (sameStory && isPlayingRef.current && isPausedRef.current) {
        speakStoryFromIndex(story, currentSegmentIndexRef.current, speechRateRef.current, queueIds);
        return;
      }

      if (sameStory && speechError) {
        speakStoryFromIndex(story, currentSegmentIndexRef.current, speechRateRef.current, queueIds);
        return;
      }

      speakStoryFromIndex(story, 0, speechRateRef.current, queueIds);
    },
    [speechAvailable, speechError, pauseCurrentSpeech, speakStoryFromIndex]
  );

  const toggleMiniPlayPause = useCallback(() => {
    const current = activeStoryRef.current;
    if (!current) return;
    togglePlayPause(current, queueStoryIdsRef.current);
  }, [togglePlayPause]);

  const cycleSpeechRate = useCallback(() => {
    const currentIdx = SPEECH_RATES.indexOf(speechRateRef.current);
    const nextRate: SpeechRate = SPEECH_RATES[(currentIdx + 1) % SPEECH_RATES.length];
    setSpeechRate(nextRate);
    speechRateRef.current = nextRate;
    const current = activeStoryRef.current;
    if (current && isPlayingRef.current && !isPausedRef.current) {
      speakStoryFromIndex(
        current,
        currentSegmentIndexRef.current,
        nextRate,
        queueStoryIdsRef.current
      );
    }
  }, [speakStoryFromIndex]);

  const setAutoAdvance = useCallback((enabled: boolean) => {
    setAutoAdvanceState(enabled);
    autoAdvanceRef.current = enabled;
  }, []);

  const toggleAutoAdvance = useCallback(() => {
    setAutoAdvanceState((prev) => {
      const next = !prev;
      autoAdvanceRef.current = next;
      return next;
    });
  }, []);

  const currentQueueIndex = activeStory ? queueStoryIds.indexOf(activeStory.id) : -1;
  const hasPrev = currentQueueIndex > 0;
  const hasNext = currentQueueIndex >= 0 && currentQueueIndex < queueStoryIds.length - 1;

  const skipByOffset = useCallback(
    (delta: -1 | 1) => {
      const current = activeStoryRef.current;
      const queue = queueStoryIdsRef.current;
      if (!current || queue.length === 0) return;
      const idx = queue.indexOf(current.id);
      const targetIdx = idx + delta;
      if (targetIdx < 0 || targetIdx >= queue.length) return;
      const targetId = queue[targetIdx];
      const cached = storyCacheRef.current.get(targetId);
      if (cached) {
        storyAdvanceListenerRef.current?.(cached.id);
        speakStoryFromIndex(cached, 0, speechRateRef.current, queue);
      } else {
        const sessionId = speechSessionRef.current;
        void resolveStoryById(targetId).then((loaded) => {
          if (speechSessionRef.current !== sessionId) return;
          if (!loaded) {
            setIsPlaying(false);
            setIsPaused(false);
            setSpeechError(
              'Could not load that story while offline. Tap Retry or try again when reconnected.'
            );
            return;
          }
          storyAdvanceListenerRef.current?.(loaded.id);
          speakStoryFromIndex(loaded, 0, speechRateRef.current, queue);
        });
      }
    },
    [resolveStoryById, speakStoryFromIndex]
  );

  const skipPrevious = useCallback(() => skipByOffset(-1), [skipByOffset]);
  const skipNext = useCallback(() => skipByOffset(1), [skipByOffset]);

  const registerStoryAdvanceListener = useCallback(
    (listener: ((storyId: string) => void) | null) => {
      storyAdvanceListenerRef.current = listener;
    },
    []
  );

  // Sync Media Session metadata & lock-screen action handlers when supported
  useEffect(() => {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return undefined;
    const ms = navigator.mediaSession;
    if (!ms) return undefined;

    if (!activeStory || !isPlaying) {
      try {
        ms.playbackState = 'none';
      } catch {
        // Ignore
      }
      return undefined;
    }

    try {
      ms.playbackState = isPaused ? 'paused' : 'playing';
      if (typeof MediaMetadata !== 'undefined') {
        const adventure = WALKING_ADVENTURES_INDEX.find(
          (entry) => entry.id === activeStory.adventureId
        );
        const heroVariant = getExploreMediaVariant(activeStory.heroImageFile);
        const artworkSrc = heroVariant?.w480 ?? heroVariant?.w640 ?? heroVariant?.full;
        ms.metadata = new MediaMetadata({
          title: activeStory.title,
          artist: adventure?.title ?? 'Bucknall & Caldon Canal Audio Tour',
          album: '962 Leek Road Archive',
          artwork: artworkSrc ? [{ src: artworkSrc, sizes: '480x360', type: 'image/webp' }] : [],
        });
      }

      if (typeof ms.setActionHandler === 'function') {
        ms.setActionHandler('play', () => {
          const current = activeStoryRef.current;
          if (current) {
            speakStoryFromIndex(
              current,
              currentSegmentIndexRef.current,
              speechRateRef.current,
              queueStoryIdsRef.current
            );
          }
        });
        ms.setActionHandler('pause', () => {
          pauseCurrentSpeech();
        });
        ms.setActionHandler('previoustrack', hasPrev ? () => skipPrevious() : null);
        ms.setActionHandler('nexttrack', hasNext ? () => skipNext() : null);
        ms.setActionHandler('stop', () => {
          stopSpeech();
        });
      }
    } catch {
      // Ignore Media Session errors on partial implementations
    }

    return () => {
      try {
        if (typeof ms.setActionHandler === 'function') {
          ms.setActionHandler('play', null);
          ms.setActionHandler('pause', null);
          ms.setActionHandler('previoustrack', null);
          ms.setActionHandler('nexttrack', null);
          ms.setActionHandler('stop', null);
        }
      } catch {
        // Ignore
      }
    };
  }, [
    activeStory,
    isPlaying,
    isPaused,
    hasPrev,
    hasNext,
    pauseCurrentSpeech,
    skipNext,
    skipPrevious,
    speakStoryFromIndex,
    stopSpeech,
  ]);

  const value = useMemo<AudioTourContextValue>(
    () => ({
      speechAvailable,
      isPlaying,
      isPaused,
      speechRate,
      currentSegmentIndex,
      speechError,
      activeStory,
      queueStoryIds,
      autoAdvance,
      hasPrev,
      hasNext,
      playStory,
      playStoryById,
      togglePlayPause,
      toggleMiniPlayPause,
      cycleSpeechRate,
      toggleAutoAdvance,
      setAutoAdvance,
      skipPrevious,
      skipNext,
      stopSpeech,
      registerStoryAdvanceListener,
    }),
    [
      speechAvailable,
      isPlaying,
      isPaused,
      speechRate,
      currentSegmentIndex,
      speechError,
      activeStory,
      queueStoryIds,
      autoAdvance,
      hasPrev,
      hasNext,
      playStory,
      playStoryById,
      togglePlayPause,
      toggleMiniPlayPause,
      cycleSpeechRate,
      toggleAutoAdvance,
      setAutoAdvance,
      skipPrevious,
      skipNext,
      stopSpeech,
      registerStoryAdvanceListener,
    ]
  );

  return value;
}

export function AudioTourProvider({ children }: { children: ReactNode }) {
  const value = useAudioTourEngineValue();
  return <AudioTourContext.Provider value={value}>{children}</AudioTourContext.Provider>;
}

/**
 * Headless audio engine mounted lazily inside `AudioTourShellProvider` when a visitor
 * initiates playback or configures audio controls.
 */
export function AudioTourEngine({
  onControllerChange,
  pendingActionsRef,
  initialAdvanceListenerRef,
}: {
  onControllerChange: (value: AudioTourContextValue) => void;
  pendingActionsRef: MutableRefObject<PendingAudioAction[]>;
  initialAdvanceListenerRef: MutableRefObject<((storyId: string) => void) | null>;
}) {
  const value = useAudioTourEngineValue();
  const valueRef = useRef(value);
  valueRef.current = value;
  const flushedRef = useRef(false);

  useEffect(() => {
    onControllerChange(value);
  }, [onControllerChange, value]);

  useEffect(() => {
    if (flushedRef.current) return;
    flushedRef.current = true;
    const ctrl = valueRef.current;
    if (initialAdvanceListenerRef.current) {
      ctrl.registerStoryAdvanceListener(initialAdvanceListenerRef.current);
    }
    const pending = pendingActionsRef.current.splice(0);
    for (const action of pending) {
      switch (action.type) {
        case 'playStory':
          ctrl.playStory(action.story, action.queueIds, action.startIndex);
          break;
        case 'playStoryById':
          void ctrl.playStoryById(action.storyId, action.queueIds).then(action.resolve);
          break;
        case 'togglePlayPause':
          ctrl.togglePlayPause(action.story, action.queueIds);
          break;
        case 'cycleSpeechRate':
          ctrl.cycleSpeechRate();
          break;
        case 'toggleAutoAdvance':
          ctrl.toggleAutoAdvance();
          break;
        case 'setAutoAdvance':
          ctrl.setAutoAdvance(action.enabled);
          break;
      }
    }
  }, [initialAdvanceListenerRef, pendingActionsRef]);

  return null;
}
