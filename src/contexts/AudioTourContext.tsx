import {
  type ReactNode,
  type RefObject,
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
  type ActiveGuidedStop,
  AudioTourActionsContext,
  type AudioTourActionsContextValue,
  AudioTourContext,
  type AudioTourContextValue,
  type AudioTourControllerBundle,
  AudioTourPlaybackContext,
  type AudioTourPlaybackContextValue,
  AudioTourProgressContext,
  type AudioTourProgressContextValue,
  getSpeechRateMeta,
  isSpeechSynthesisSupported,
  SPEECH_RATES,
  type SpeechRate,
  useAudioTour,
  useAudioTourOptional,
} from './audioTourTypes';

export {
  type ActiveGuidedStop,
  type AudioTourActionsContextValue,
  type AudioTourContextValue,
  type AudioTourPlaybackContextValue,
  type AudioTourProgressContextValue,
  getSpeechRateMeta,
  type SpeechRate,
  useAudioTour,
  useAudioTourOptional,
};

export function buildStorySpeechSegments(story: EnrichedLocalStory): string[] {
  return [
    story.title,
    ...story.paragraphs,
    `Spot it on your walk: ${story.spotToday}`,
    `Did you know? ${story.didYouKnow}`,
  ];
}

function buildGuidedStopSpeechSegments(
  stop: Pick<ActiveGuidedStop, 'stopTitle' | 'layerNote' | 'narrative'>
): string[] {
  return [stop.stopTitle, stop.layerNote, stop.narrative].filter((seg) => seg.trim().length > 0);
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

function useAudioTourEngineValue(): AudioTourControllerBundle {
  const speechAvailable = isSpeechSynthesisSupported();
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [speechRate, setSpeechRate] = useState<SpeechRate>(1);
  const [currentSegmentIndex, setCurrentSegmentIndex] = useState(0);
  const [totalSegments, setTotalSegments] = useState(0);
  const [speechError, setSpeechError] = useState<string | null>(null);
  const [activeStory, setActiveStory] = useState<EnrichedLocalStory | null>(null);
  const [activeGuidedStop, setActiveGuidedStop] = useState<ActiveGuidedStop | null>(null);
  const [queueStoryIds, setQueueStoryIds] = useState<readonly string[]>([]);
  const [guidedStopQueue, setGuidedStopQueue] = useState<readonly ActiveGuidedStop[]>([]);
  const [autoAdvance, setAutoAdvanceState] = useState(false);

  const preferredVoiceRef = useRef<SpeechSynthesisVoice | null>(null);
  const speechSessionRef = useRef(0);
  const speechRateRef = useRef<SpeechRate>(1);
  speechRateRef.current = speechRate;
  const speechErrorRef = useRef<string | null>(null);
  speechErrorRef.current = speechError;
  const activeStoryRef = useRef<EnrichedLocalStory | null>(null);
  activeStoryRef.current = activeStory;
  const activeGuidedStopRef = useRef<ActiveGuidedStop | null>(null);
  activeGuidedStopRef.current = activeGuidedStop;
  const queueStoryIdsRef = useRef<readonly string[]>([]);
  queueStoryIdsRef.current = queueStoryIds;
  const guidedStopQueueRef = useRef<readonly ActiveGuidedStop[]>([]);
  guidedStopQueueRef.current = guidedStopQueue;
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

  const failedRequestRef = useRef<
    | { kind: 'story'; storyId: string; queueIds?: readonly string[] }
    | { kind: 'guidedStop'; tourId: string; stopId: string }
    | null
  >(null);

  const stopSpeech = useCallback(() => {
    speechSessionRef.current += 1;
    failedRequestRef.current = null;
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
    setTotalSegments(0);
    setActiveStory(null);
    activeStoryRef.current = null;
    setActiveGuidedStop(null);
    activeGuidedStopRef.current = null;
    setGuidedStopQueue([]);
    guidedStopQueueRef.current = [];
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

      setActiveGuidedStop(null);
      activeGuidedStopRef.current = null;
      setGuidedStopQueue([]);
      guidedStopQueueRef.current = [];
      setActiveStory(story);
      activeStoryRef.current = story;
      setQueueStoryIds(nextQueue);
      queueStoryIdsRef.current = nextQueue;

      const segments = buildStorySpeechSegments(story);
      setTotalSegments(segments.length);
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
        failedRequestRef.current = { kind: 'story', storyId, queueIds };
        setIsPlaying(false);
        setIsPaused(false);
        setSpeechError(
          'Could not load that story for read-aloud. Check your connection and try again.'
        );
        return false;
      }
      failedRequestRef.current = null;
      speakStoryFromIndex(story, 0, speechRateRef.current, queueIds);
      return true;
    },
    [resolveStoryById, speakStoryFromIndex]
  );

  const speakGuidedStopFromIndex = useCallback(
    (
      stop: ActiveGuidedStop,
      startIndex: number,
      rate: SpeechRate,
      queue: readonly ActiveGuidedStop[]
    ) => {
      if (!isSpeechSynthesisSupported()) return;

      setActiveStory(null);
      activeStoryRef.current = null;
      setQueueStoryIds([]);
      queueStoryIdsRef.current = [];
      setActiveGuidedStop(stop);
      activeGuidedStopRef.current = stop;
      setGuidedStopQueue(queue);
      guidedStopQueueRef.current = queue;

      const segments = buildGuidedStopSpeechSegments(stop);
      setTotalSegments(segments.length);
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
            const currentQueue = guidedStopQueueRef.current;
            const currentPos = currentQueue.findIndex((entry) => entry.stopId === stop.stopId);
            const nextStop =
              currentPos >= 0 && currentPos < currentQueue.length - 1
                ? currentQueue[currentPos + 1]
                : null;
            if (nextStop) {
              speakGuidedStopFromIndex(nextStop, 0, speechRateRef.current, currentQueue);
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
              'Read-aloud could not start on this device. Tap play to try again or read the stop notes below.'
            );
          }
        };
        try {
          window.speechSynthesis.speak(utterance);
        } catch {
          setIsPlaying(false);
          setIsPaused(false);
          setSpeechError(
            'Read-aloud could not start on this device. Tap play to try again or read the stop notes below.'
          );
        }
      };

      setIsPlaying(true);
      setIsPaused(false);
      isPlayingRef.current = true;
      isPausedRef.current = false;
      speakNext(startIndex);
    },
    []
  );

  const playGuidedStop = useCallback(
    async (tourId: string, stopId: string): Promise<boolean> => {
      if (!isSpeechSynthesisSupported()) return false;
      try {
        const { GUIDED_TOURS } = await import('../data/mapData');
        const tour = GUIDED_TOURS.find((entry) => entry.id === tourId);
        if (!tour) {
          failedRequestRef.current = { kind: 'guidedStop', tourId, stopId };
          setIsPlaying(false);
          setIsPaused(false);
          setSpeechError('Could not load that guided tour stop for read-aloud. Please try again.');
          return false;
        }
        const queue: ActiveGuidedStop[] = tour.stops.map((stop, idx) => ({
          tourId: tour.id,
          tourTitle: tour.title,
          stopId: stop.id,
          stepNumber: idx + 1,
          stopTitle: stop.title,
          layerNote: stop.layerNote,
          narrative: stop.narrative,
          landmarkId: stop.landmarkId,
        }));
        const target = queue.find((entry) => entry.stopId === stopId);
        if (!target) {
          failedRequestRef.current = { kind: 'guidedStop', tourId, stopId };
          setIsPlaying(false);
          setIsPaused(false);
          setSpeechError('Could not load that guided tour stop for read-aloud. Please try again.');
          return false;
        }
        failedRequestRef.current = null;
        speakGuidedStopFromIndex(target, 0, speechRateRef.current, queue);
        return true;
      } catch {
        failedRequestRef.current = { kind: 'guidedStop', tourId, stopId };
        setIsPlaying(false);
        setIsPaused(false);
        setSpeechError('Could not load that guided tour stop for read-aloud. Please try again.');
        return false;
      }
    },
    [speakGuidedStopFromIndex]
  );

  const retryLastSpeech = useCallback(async (): Promise<boolean> => {
    const failed = failedRequestRef.current;
    if (failed) {
      if (failed.kind === 'story') {
        return playStoryById(failed.storyId, failed.queueIds);
      }
      return playGuidedStop(failed.tourId, failed.stopId);
    }
    const currentStory = activeStoryRef.current;
    if (currentStory) {
      speakStoryFromIndex(
        currentStory,
        currentSegmentIndexRef.current,
        speechRateRef.current,
        queueStoryIdsRef.current
      );
      return true;
    }
    const currentStop = activeGuidedStopRef.current;
    if (currentStop) {
      speakGuidedStopFromIndex(
        currentStop,
        currentSegmentIndexRef.current,
        speechRateRef.current,
        guidedStopQueueRef.current
      );
      return true;
    }
    return false;
  }, [playGuidedStop, playStoryById, speakGuidedStopFromIndex, speakStoryFromIndex]);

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

      if (sameStory && speechErrorRef.current) {
        speakStoryFromIndex(story, currentSegmentIndexRef.current, speechRateRef.current, queueIds);
        return;
      }

      speakStoryFromIndex(story, 0, speechRateRef.current, queueIds);
    },
    [speechAvailable, pauseCurrentSpeech, speakStoryFromIndex]
  );

  const toggleMiniPlayPause = useCallback(() => {
    const current = activeStoryRef.current;
    if (current) {
      togglePlayPause(current, queueStoryIdsRef.current);
      return;
    }
    const guided = activeGuidedStopRef.current;
    if (!guided || !speechAvailable) return;
    if (isPlayingRef.current && !isPausedRef.current) {
      pauseCurrentSpeech();
      return;
    }
    speakGuidedStopFromIndex(
      guided,
      currentSegmentIndexRef.current,
      speechRateRef.current,
      guidedStopQueueRef.current
    );
  }, [togglePlayPause, speechAvailable, pauseCurrentSpeech, speakGuidedStopFromIndex]);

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
      return;
    }
    const guided = activeGuidedStopRef.current;
    if (guided && isPlayingRef.current && !isPausedRef.current) {
      speakGuidedStopFromIndex(
        guided,
        currentSegmentIndexRef.current,
        nextRate,
        guidedStopQueueRef.current
      );
    }
  }, [speakStoryFromIndex, speakGuidedStopFromIndex]);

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

  const currentQueueIndex = activeStory
    ? queueStoryIds.indexOf(activeStory.id)
    : activeGuidedStop
      ? guidedStopQueue.findIndex((entry) => entry.stopId === activeGuidedStop.stopId)
      : -1;
  const activeQueueLength = activeStory ? queueStoryIds.length : guidedStopQueue.length;
  const hasPrev = currentQueueIndex > 0;
  const hasNext = currentQueueIndex >= 0 && currentQueueIndex < activeQueueLength - 1;

  const skipByOffset = useCallback(
    (delta: -1 | 1) => {
      const current = activeStoryRef.current;
      if (current) {
        const queue = queueStoryIdsRef.current;
        if (queue.length === 0) return;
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
        return;
      }

      const guided = activeGuidedStopRef.current;
      const guidedQueue = guidedStopQueueRef.current;
      if (!guided || guidedQueue.length === 0) return;
      const idx = guidedQueue.findIndex((entry) => entry.stopId === guided.stopId);
      const targetIdx = idx + delta;
      if (targetIdx < 0 || targetIdx >= guidedQueue.length) return;
      speakGuidedStopFromIndex(guidedQueue[targetIdx], 0, speechRateRef.current, guidedQueue);
    },
    [resolveStoryById, speakStoryFromIndex, speakGuidedStopFromIndex]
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

    if ((!activeStory && !activeGuidedStop) || !isPlaying) {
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
        if (activeStory) {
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
        } else if (activeGuidedStop) {
          ms.metadata = new MediaMetadata({
            title: activeGuidedStop.stopTitle,
            artist: activeGuidedStop.tourTitle,
            album: '962 Leek Road Archive',
          });
        }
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
            return;
          }
          const guided = activeGuidedStopRef.current;
          if (guided) {
            speakGuidedStopFromIndex(
              guided,
              currentSegmentIndexRef.current,
              speechRateRef.current,
              guidedStopQueueRef.current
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
    activeGuidedStop,
    isPlaying,
    isPaused,
    hasPrev,
    hasNext,
    pauseCurrentSpeech,
    skipNext,
    skipPrevious,
    speakStoryFromIndex,
    speakGuidedStopFromIndex,
    stopSpeech,
  ]);

  const actions = useMemo<AudioTourActionsContextValue>(
    () => ({
      speechAvailable,
      playStory,
      playStoryById,
      playGuidedStop,
      togglePlayPause,
      toggleMiniPlayPause,
      cycleSpeechRate,
      toggleAutoAdvance,
      setAutoAdvance,
      skipPrevious,
      skipNext,
      retryLastSpeech,
      stopSpeech,
      registerStoryAdvanceListener,
    }),
    [
      speechAvailable,
      playStory,
      playStoryById,
      playGuidedStop,
      togglePlayPause,
      toggleMiniPlayPause,
      cycleSpeechRate,
      toggleAutoAdvance,
      setAutoAdvance,
      skipPrevious,
      skipNext,
      retryLastSpeech,
      stopSpeech,
      registerStoryAdvanceListener,
    ]
  );

  const playback = useMemo<AudioTourPlaybackContextValue>(
    () => ({
      speechAvailable,
      isPlaying,
      isPaused,
      speechRate,
      speechError,
      activeStory,
      activeGuidedStop,
      queueStoryIds,
      autoAdvance,
      hasPrev,
      hasNext,
    }),
    [
      speechAvailable,
      isPlaying,
      isPaused,
      speechRate,
      speechError,
      activeStory,
      activeGuidedStop,
      queueStoryIds,
      autoAdvance,
      hasPrev,
      hasNext,
    ]
  );

  const progress = useMemo<AudioTourProgressContextValue>(
    () => ({
      currentSegmentIndex,
      totalSegments,
    }),
    [currentSegmentIndex, totalSegments]
  );

  const combined = useMemo<AudioTourContextValue>(
    () => ({
      ...actions,
      ...playback,
      ...progress,
    }),
    [actions, playback, progress]
  );

  return useMemo<AudioTourControllerBundle>(
    () => ({ actions, playback, progress, combined }),
    [actions, playback, progress, combined]
  );
}

export function AudioTourProvider({ children }: { children: ReactNode }) {
  const bundle = useAudioTourEngineValue();
  return (
    <AudioTourActionsContext value={bundle.actions}>
      <AudioTourPlaybackContext value={bundle.playback}>
        <AudioTourProgressContext value={bundle.progress}>
          <AudioTourContext value={bundle.combined}>{children}</AudioTourContext>
        </AudioTourProgressContext>
      </AudioTourPlaybackContext>
    </AudioTourActionsContext>
  );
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
  onControllerChange: (bundle: AudioTourControllerBundle) => void;
  pendingActionsRef: RefObject<PendingAudioAction[]>;
  initialAdvanceListenerRef: RefObject<((storyId: string) => void) | null>;
}) {
  const bundle = useAudioTourEngineValue();
  const valueRef = useRef(bundle.combined);
  valueRef.current = bundle.combined;
  const flushedRef = useRef(false);

  useEffect(() => {
    onControllerChange(bundle);
  }, [onControllerChange, bundle]);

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
        case 'playGuidedStop':
          void ctrl.playGuidedStop(action.tourId, action.stopId).then(action.resolve);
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
