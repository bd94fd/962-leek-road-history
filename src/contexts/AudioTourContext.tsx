import {
  type ReactNode,
  type RefObject,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AUDIO_NARRATION_ENABLED } from '../constants/featureFlags';
import audioManifestData from '../data/audioManifest.json';
import type { EnrichedLocalStory } from '../data/localStories';
import { getStorySummariesForAdventure, WALKING_ADVENTURES_INDEX } from '../data/localStoriesIndex';
import { getExploreMediaVariant } from '../utils/exploreMedia';
import type { PendingAudioAction } from './AudioTourShellProvider';
import { readPersistedAudioTourState, writePersistedAudioTourState } from './audioTourPersistence';
import {
  type ActiveGuidedStop,
  type AudioPlaybackBackend,
  AudioTourActionsContext,
  type AudioTourActionsContextValue,
  AudioTourContext,
  type AudioTourContextValue,
  type AudioTourControllerBundle,
  AudioTourPlaybackContext,
  type AudioTourPlaybackContextValue,
  AudioTourProgressContext,
  type AudioTourProgressContextValue,
  type AudioTourTimeStore,
  AudioTourTimeStoreContext,
  createAudioTourTimeStore,
  isAudioTourPlaybackSupported,
  isHtmlAudioSupported,
  isSpeechSynthesisSupported,
  type NarratorVoice,
  type PersistedAudioTourSession,
  SPEECH_RATES,
  type SpeechRate,
  useAudioTour,
} from './audioTourTypes';

export {
  type ActiveGuidedStop,
  type AudioTourActionsContextValue,
  type AudioTourContextValue,
  type AudioTourPlaybackContextValue,
  type AudioTourProgressContextValue,
  type SpeechRate,
  useAudioTour,
};

interface ManifestSegmentTiming {
  startSec: number;
  endSec: number;
}

interface ManifestTrackEntry {
  src: string;
  durationSec: number;
  segments: ManifestSegmentTiming[];
  revision?: number;
}

interface AudioManifest {
  version: number;
  tracks: Record<string, Partial<Record<NarratorVoice, ManifestTrackEntry>>>;
}

interface AudioNarrationScripts {
  version: number;
  tracks: Record<string, { slug: string; segments: string[] }>;
}

const AUDIO_MANIFEST = audioManifestData as AudioManifest;

let cachedAudioNarrationScripts: AudioNarrationScripts | null = null;
let audioNarrationScriptsPromise: Promise<AudioNarrationScripts | null> | null = null;

function loadAudioNarrationScripts(): Promise<AudioNarrationScripts | null> {
  if (cachedAudioNarrationScripts) {
    return Promise.resolve(cachedAudioNarrationScripts);
  }
  if (!audioNarrationScriptsPromise) {
    audioNarrationScriptsPromise = import('../data/audioNarrationScripts.json')
      .then((mod) => {
        cachedAudioNarrationScripts = mod.default as AudioNarrationScripts;
        return cachedAudioNarrationScripts;
      })
      .catch(() => {
        audioNarrationScriptsPromise = null;
        return null;
      });
  }
  return audioNarrationScriptsPromise;
}

// Minimal valid 1-sample silent WAV data URI for priming mobile HTML5 audio on user gesture
const SILENT_WAV_DATA_URI =
  'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

export function buildStorySpeechSegments(story: EnrichedLocalStory): string[] {
  const scripted = cachedAudioNarrationScripts?.tracks?.[`story:${story.id}`]?.segments;
  if (scripted && scripted.length > 0) {
    return scripted;
  }
  return [story.title, ...story.paragraphs].filter((seg) => seg.trim().length > 0);
}

function buildGuidedStopSpeechSegments(
  stop: Pick<ActiveGuidedStop, 'tourId' | 'stopId' | 'stopTitle' | 'layerNote' | 'narrative'>
): string[] {
  const scripted =
    cachedAudioNarrationScripts?.tracks?.[`guided:${stop.tourId}:${stop.stopId}`]?.segments;
  if (scripted && scripted.length > 0) {
    return scripted;
  }
  return [stop.stopTitle, stop.layerNote, stop.narrative].filter((seg) => seg.trim().length > 0);
}

function getEnglishVoices(): SpeechSynthesisVoice[] {
  if (!isSpeechSynthesisSupported() || typeof window.speechSynthesis.getVoices !== 'function') {
    return [];
  }
  try {
    const voices = window.speechSynthesis.getVoices();
    if (!voices || voices.length === 0) return [];
    const english = voices.filter((v) => v.lang.toLowerCase().startsWith('en'));
    return english.sort((a, b) => {
      const aGb = a.lang.toLowerCase().startsWith('en-gb') ? 0 : 1;
      const bGb = b.lang.toLowerCase().startsWith('en-gb') ? 0 : 1;
      if (aGb !== bGb) return aGb - bGb;
      return a.name.localeCompare(b.name);
    });
  } catch {
    return [];
  }
}

function selectPreferredVoice(preferredURI?: string | null): SpeechSynthesisVoice | null {
  const voices = getEnglishVoices();
  if (voices.length === 0) return null;
  if (preferredURI) {
    const exact = voices.find((v) => v.voiceURI === preferredURI || v.name === preferredURI);
    if (exact) return exact;
  }
  return (
    voices.find((voice) => voice.lang.toLowerCase() === 'en-gb') ??
    voices.find((voice) => voice.lang.toLowerCase().startsWith('en-gb')) ??
    voices[0] ??
    null
  );
}

function withAudioCacheVersion(src: string, revision?: number): string {
  const version = AUDIO_MANIFEST.version;
  let result = src;
  if (typeof version === 'number' && Number.isFinite(version) && version > 1) {
    const sep = result.includes('?') ? '&' : '?';
    result = `${result}${sep}v=${version}`;
  }
  if (typeof revision === 'number' && Number.isFinite(revision) && revision > 1) {
    const sep = result.includes('?') ? '&' : '?';
    result = `${result}${sep}r=${revision}`;
  }
  return result;
}

function isMatchingAudioSrc(audio: HTMLAudioElement, expectedSrc: string): boolean {
  const actualSrc = audio.src;
  if (!actualSrc) return false;
  if (actualSrc === expectedSrc || actualSrc.endsWith(expectedSrc)) return true;
  if (typeof window === 'undefined') return false;
  try {
    return (
      new URL(actualSrc, window.location.href).href ===
      new URL(expectedSrc, window.location.href).href
    );
  } catch {
    return false;
  }
}

function getPlaybackRejectionName(err: unknown): string | null {
  if (err && typeof err === 'object' && 'name' in err && typeof err.name === 'string') {
    return err.name;
  }
  return null;
}

function lookupNeuralTrack(trackKey: string, voice: NarratorVoice): ManifestTrackEntry | null {
  return AUDIO_MANIFEST.tracks?.[trackKey]?.[voice] ?? null;
}

function resolveSegmentIndexForTime(
  timings: readonly ManifestSegmentTiming[],
  currentTime: number
): number {
  if (timings.length === 0) return 0;
  for (let i = timings.length - 1; i >= 0; i -= 1) {
    if (currentTime >= timings[i].startSec - 0.08) {
      return i;
    }
  }
  return 0;
}

interface WakeLockSentinelLike {
  released?: boolean;
  release: () => Promise<void>;
}

function useAudioTourEngineValue(timeStore: AudioTourTimeStore): AudioTourControllerBundle {
  const speechAvailable = isAudioTourPlaybackSupported();
  const initialPersisted = useMemo(() => readPersistedAudioTourState(), []);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [speechRate, setSpeechRate] = useState<SpeechRate>(initialPersisted.prefs.speechRate);
  const [currentSegmentIndex, setCurrentSegmentIndex] = useState(0);
  const [segments, setSegments] = useState<readonly string[]>([]);
  const [speechError, setSpeechError] = useState<string | null>(null);
  const [activeStory, setActiveStory] = useState<EnrichedLocalStory | null>(null);
  const [activeGuidedStop, setActiveGuidedStop] = useState<ActiveGuidedStop | null>(null);
  const [queueStoryIds, setQueueStoryIds] = useState<readonly string[]>([]);
  const [guidedStopQueue, setGuidedStopQueue] = useState<readonly ActiveGuidedStop[]>([]);
  const [autoAdvance, setAutoAdvanceState] = useState(initialPersisted.prefs.autoAdvance);
  const [narratorVoice, setNarratorVoiceState] = useState<NarratorVoice>(
    initialPersisted.prefs.narratorVoice
  );
  const [playbackBackend, setPlaybackBackend] = useState<AudioPlaybackBackend>(
    isHtmlAudioSupported() ? 'neural' : 'tts'
  );
  const [availableVoices, setAvailableVoices] = useState<readonly SpeechSynthesisVoice[]>(() =>
    getEnglishVoices()
  );
  const [preferredVoiceURI, setPreferredVoiceURIState] = useState<string | null>(
    initialPersisted.prefs.preferredVoiceURI
  );

  const preferredVoiceRef = useRef<SpeechSynthesisVoice | null>(
    selectPreferredVoice(initialPersisted.prefs.preferredVoiceURI)
  );
  const preferredVoiceURIRef = useRef<string | null>(initialPersisted.prefs.preferredVoiceURI);
  preferredVoiceURIRef.current = preferredVoiceURI;
  const narratorVoiceRef = useRef<NarratorVoice>(initialPersisted.prefs.narratorVoice);
  narratorVoiceRef.current = narratorVoice;
  const playbackBackendRef = useRef<AudioPlaybackBackend>(playbackBackend);
  playbackBackendRef.current = playbackBackend;
  const speechSessionRef = useRef(0);
  const speechRateRef = useRef<SpeechRate>(initialPersisted.prefs.speechRate);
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
  const autoAdvanceRef = useRef(initialPersisted.prefs.autoAdvance);
  autoAdvanceRef.current = autoAdvance;
  const isPlayingRef = useRef(false);
  isPlayingRef.current = isPlaying;
  const isPausedRef = useRef(false);
  isPausedRef.current = isPaused;
  const currentSegmentIndexRef = useRef(0);
  currentSegmentIndexRef.current = currentSegmentIndex;
  const segmentsRef = useRef<readonly string[]>([]);
  segmentsRef.current = segments;
  const currentTimeSecRef = useRef(0);
  const publishedTimeSecRef = useRef(0);
  const durationSecRef = useRef(0);
  const lastMediaSessionPosRef = useRef<{ sec: number; dur: number; rate: number } | null>(null);

  const setCurrentTimeSec = useCallback(
    (next: number) => {
      currentTimeSecRef.current = next;
      publishedTimeSecRef.current = next;
      timeStore.setTime(next, durationSecRef.current);
    },
    [timeStore]
  );

  const setDurationSec = useCallback(
    (next: number) => {
      durationSecRef.current = next;
      timeStore.setTime(publishedTimeSecRef.current, next);
    },
    [timeStore]
  );
  const storyCacheRef = useRef<Map<string, EnrichedLocalStory>>(new Map());
  const storyAdvanceListenerRef = useRef<((storyId: string) => void) | null>(null);
  const guidedAdvanceListenerRef = useRef<((tourId: string, stopId: string) => void) | null>(null);
  const wakeLockRef = useRef<WakeLockSentinelLike | null>(null);

  // HTML5 <audio> state refs
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const activeNeuralTrackKeyRef = useRef<string | null>(null);
  const activeNeuralVoiceRef = useRef<NarratorVoice | null>(null);
  const activeNeuralTimingsRef = useRef<readonly ManifestSegmentTiming[]>([]);
  const pendingSeekSecRef = useRef<number | null>(null);
  const restoredSessionRef = useRef(false);

  const persistState = useCallback(
    (overrides?: {
      speechRate?: SpeechRate;
      autoAdvance?: boolean;
      narratorVoice?: NarratorVoice;
      preferredVoiceURI?: string | null;
      session?: PersistedAudioTourSession | null;
    }) => {
      const nextRate = overrides?.speechRate ?? speechRateRef.current;
      const nextAuto = overrides?.autoAdvance ?? autoAdvanceRef.current;
      const nextNarrator = overrides?.narratorVoice ?? narratorVoiceRef.current;
      const nextVoiceURI =
        overrides && 'preferredVoiceURI' in overrides
          ? (overrides.preferredVoiceURI ?? null)
          : preferredVoiceURIRef.current;

      let nextSession: PersistedAudioTourSession | null;
      if (overrides && 'session' in overrides) {
        nextSession = overrides.session ?? null;
      } else if (activeStoryRef.current && isPlayingRef.current) {
        nextSession = {
          kind: 'story',
          storyId: activeStoryRef.current.id,
          queueStoryIds: [...queueStoryIdsRef.current],
          segmentIndex: currentSegmentIndexRef.current,
        };
      } else if (activeGuidedStopRef.current && isPlayingRef.current) {
        nextSession = {
          kind: 'guided',
          tourId: activeGuidedStopRef.current.tourId,
          stopId: activeGuidedStopRef.current.stopId,
          segmentIndex: currentSegmentIndexRef.current,
        };
      } else {
        nextSession = null;
      }

      writePersistedAudioTourState({
        version: 1,
        prefs: {
          speechRate: nextRate,
          autoAdvance: nextAuto,
          narratorVoice: nextNarrator,
          preferredVoiceURI: nextVoiceURI,
        },
        session: nextSession,
      });
    },
    []
  );

  const stopAudioElement = useCallback(() => {
    const audio = audioElRef.current;
    if (audio) {
      audio.onended = null;
      audio.onerror = null;
      audio.ontimeupdate = null;
      audio.onloadedmetadata = null;
      audio.oncanplay = null;
      try {
        audio.pause();
      } catch {
        // Ignore pause errors
      }
    }
    activeNeuralTrackKeyRef.current = null;
    activeNeuralVoiceRef.current = null;
    activeNeuralTimingsRef.current = [];
    pendingSeekSecRef.current = null;
    setCurrentTimeSec(0);
    setDurationSec(0);
    lastMediaSessionPosRef.current = null;
  }, [setCurrentTimeSec, setDurationSec]);

  const syncMediaSessionPositionState = useCallback(
    (
      positionOverride?: number,
      durationOverride?: number,
      rateOverride?: number,
      force = false
    ) => {
      if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
      const ms = navigator.mediaSession;
      if (!ms || typeof ms.setPositionState !== 'function') return;
      const rawDuration = durationOverride ?? durationSecRef.current;
      if (!Number.isFinite(rawDuration) || rawDuration <= 0) return;
      const rawPosition = positionOverride ?? currentTimeSecRef.current;
      const clampedPosition = Number.isFinite(rawPosition)
        ? Math.max(0, Math.min(rawPosition, rawDuration))
        : 0;
      const rate = rateOverride ?? speechRateRef.current;
      const effectiveRate = Number.isFinite(rate) && rate > 0 ? rate : 1;
      const quantizedSec = Math.floor(clampedPosition);
      const last = lastMediaSessionPosRef.current;
      if (
        !force &&
        last !== null &&
        last.sec === quantizedSec &&
        last.dur === rawDuration &&
        last.rate === effectiveRate
      ) {
        return;
      }
      lastMediaSessionPosRef.current = {
        sec: quantizedSec,
        dur: rawDuration,
        rate: effectiveRate,
      };
      try {
        ms.setPositionState({
          duration: rawDuration,
          playbackRate: effectiveRate,
          position: clampedPosition,
        });
      } catch {
        // Ignore on partial Media Session implementations
      }
    },
    []
  );

  // Sync available English voices when voices load asynchronously
  useEffect(() => {
    if (!isSpeechSynthesisSupported()) return undefined;
    const synth = window.speechSynthesis;
    const syncVoices = () => {
      const list = getEnglishVoices();
      setAvailableVoices(list);
      preferredVoiceRef.current = selectPreferredVoice(preferredVoiceURIRef.current);
    };
    syncVoices();
    if (typeof synth.addEventListener === 'function') {
      synth.addEventListener('voiceschanged', syncVoices);
      return () => {
        synth.removeEventListener?.('voiceschanged', syncVoices);
      };
    }
    return undefined;
  }, []);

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

  // Restore any saved active session into a PAUSED state on mount (never auto-speaking!)
  useEffect(() => {
    if (restoredSessionRef.current) return;
    restoredSessionRef.current = true;
    const saved = initialPersisted.session;
    if (!saved) return;

    let cancelled = false;
    if (saved.kind === 'story') {
      void resolveStoryById(saved.storyId).then((story) => {
        if (cancelled) return;
        // Do not overwrite if user already started playback before restore resolved
        if (activeStoryRef.current || activeGuidedStopRef.current) return;
        if (!story) {
          persistState({ session: null });
          return;
        }
        const segs = buildStorySpeechSegments(story);
        const clampedIdx = Math.max(0, Math.min(saved.segmentIndex, Math.max(0, segs.length - 1)));
        const validQueue =
          saved.queueStoryIds.length > 0 && saved.queueStoryIds.includes(story.id)
            ? saved.queueStoryIds
            : getStorySummariesForAdventure(story.adventureId).map((s) => s.id);
        setActiveStory(story);
        activeStoryRef.current = story;
        setQueueStoryIds(validQueue);
        queueStoryIdsRef.current = validQueue;
        setSegments(segs);
        segmentsRef.current = segs;
        setCurrentSegmentIndex(clampedIdx);
        currentSegmentIndexRef.current = clampedIdx;
        setIsPlaying(true);
        isPlayingRef.current = true;
        setIsPaused(true);
        isPausedRef.current = true;
        if (isHtmlAudioSupported()) {
          const trackKey = `story:${story.id}`;
          const voice = narratorVoiceRef.current;
          const track = lookupNeuralTrack(trackKey, voice);
          if (track) {
            const manifestDurationSec =
              Number.isFinite(track.durationSec) && track.durationSec > 0
                ? track.durationSec
                : (track.segments[track.segments.length - 1]?.endSec ?? 0);
            const hydratedTimeSec = track.segments[clampedIdx]?.startSec ?? 0;
            activeNeuralTrackKeyRef.current = trackKey;
            activeNeuralVoiceRef.current = voice;
            activeNeuralTimingsRef.current = track.segments;
            setPlaybackBackend('neural');
            playbackBackendRef.current = 'neural';
            setDurationSec(manifestDurationSec);
            durationSecRef.current = manifestDurationSec;
            setCurrentTimeSec(hydratedTimeSec);
            currentTimeSecRef.current = hydratedTimeSec;
          }
        }
      });
    } else if (saved.kind === 'guided') {
      void import('../data/mapData')
        .then(({ GUIDED_TOURS, MAP_LANDMARKS }) => {
          if (cancelled) return;
          if (activeStoryRef.current || activeGuidedStopRef.current) return;
          const tour = GUIDED_TOURS.find((entry) => entry.id === saved.tourId);
          if (!tour) {
            persistState({ session: null });
            return;
          }
          const landmarkImageById = new Map(
            MAP_LANDMARKS.filter((lm) => Boolean(lm.imageFile)).map((lm) => [lm.id, lm.imageFile])
          );
          const queue: ActiveGuidedStop[] = tour.stops.map((stop, idx) => ({
            tourId: tour.id,
            tourTitle: tour.title,
            stopId: stop.id,
            stepNumber: idx + 1,
            stopTitle: stop.title,
            layerNote: stop.layerNote,
            narrative: stop.narrative,
            landmarkId: stop.landmarkId,
            imageFile: stop.landmarkId ? landmarkImageById.get(stop.landmarkId) : undefined,
          }));
          const target = queue.find((entry) => entry.stopId === saved.stopId);
          if (!target) {
            persistState({ session: null });
            return;
          }
          const segs = buildGuidedStopSpeechSegments(target);
          const clampedIdx = Math.max(
            0,
            Math.min(saved.segmentIndex, Math.max(0, segs.length - 1))
          );
          setActiveGuidedStop(target);
          activeGuidedStopRef.current = target;
          setGuidedStopQueue(queue);
          guidedStopQueueRef.current = queue;
          setSegments(segs);
          segmentsRef.current = segs;
          setCurrentSegmentIndex(clampedIdx);
          currentSegmentIndexRef.current = clampedIdx;
          setIsPlaying(true);
          isPlayingRef.current = true;
          setIsPaused(true);
          isPausedRef.current = true;
          if (isHtmlAudioSupported()) {
            const trackKey = `guided:${target.tourId}:${target.stopId}`;
            const voice = narratorVoiceRef.current;
            const track = lookupNeuralTrack(trackKey, voice);
            if (track) {
              const manifestDurationSec =
                Number.isFinite(track.durationSec) && track.durationSec > 0
                  ? track.durationSec
                  : (track.segments[track.segments.length - 1]?.endSec ?? 0);
              const hydratedTimeSec = track.segments[clampedIdx]?.startSec ?? 0;
              activeNeuralTrackKeyRef.current = trackKey;
              activeNeuralVoiceRef.current = voice;
              activeNeuralTimingsRef.current = track.segments;
              setPlaybackBackend('neural');
              playbackBackendRef.current = 'neural';
              setDurationSec(manifestDurationSec);
              durationSecRef.current = manifestDurationSec;
              setCurrentTimeSec(hydratedTimeSec);
              currentTimeSecRef.current = hydratedTimeSec;
            }
          }
        })
        .catch(() => {
          persistState({ session: null });
        });
    }

    return () => {
      cancelled = true;
    };
  }, [initialPersisted.session, persistState, resolveStoryById, setCurrentTimeSec, setDurationSec]);

  const failedRequestRef = useRef<
    | { kind: 'story'; storyId: string; queueIds?: readonly string[] }
    | { kind: 'guidedStop'; tourId: string; stopId: string }
    | null
  >(null);

  const stopSpeech = useCallback(() => {
    speechSessionRef.current += 1;
    failedRequestRef.current = null;
    stopAudioElement();
    if (isSpeechSynthesisSupported()) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore cancel errors
      }
    }
    releaseWakeLock();
    setIsPlaying(false);
    isPlayingRef.current = false;
    setIsPaused(false);
    isPausedRef.current = false;
    setSpeechError(null);
    setCurrentSegmentIndex(0);
    currentSegmentIndexRef.current = 0;
    setSegments([]);
    segmentsRef.current = [];
    setActiveStory(null);
    activeStoryRef.current = null;
    setActiveGuidedStop(null);
    activeGuidedStopRef.current = null;
    setGuidedStopQueue([]);
    guidedStopQueueRef.current = [];
    // Clear active session in localStorage while retaining preferences
    persistState({ session: null });
  }, [persistState, releaseWakeLock, stopAudioElement]);

  // Clean up audio, speech & wake lock on provider unmount
  useEffect(() => {
    return () => {
      speechSessionRef.current += 1;
      stopAudioElement();
      if (isSpeechSynthesisSupported()) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // Ignore
        }
      }
      releaseWakeLock();
    };
  }, [releaseWakeLock, stopAudioElement]);

  const speakSegmentsWithTts = useCallback(
    (
      trackKey: string,
      segs: readonly string[],
      startIndex: number,
      rate: SpeechRate,
      sessionId: number,
      onComplete: () => void,
      errorMessage: string
    ) => {
      if (!isSpeechSynthesisSupported()) {
        setIsPlaying(false);
        isPlayingRef.current = false;
        setIsPaused(false);
        isPausedRef.current = false;
        setSpeechError(errorMessage);
        return;
      }

      setPlaybackBackend('tts');
      playbackBackendRef.current = 'tts';

      const startSpeaking = (activeSegs: readonly string[]) => {
        if (speechSessionRef.current !== sessionId) return;
        const clampedStart = Math.max(0, Math.min(startIndex, Math.max(0, activeSegs.length - 1)));
        try {
          window.speechSynthesis.cancel();
        } catch {
          // Ignore cancel errors
        }

        const speakNext = (idx: number) => {
          if (speechSessionRef.current !== sessionId) return;
          if (idx >= activeSegs.length) {
            onComplete();
            return;
          }

          setCurrentSegmentIndex(idx);
          currentSegmentIndexRef.current = idx;
          persistState();

          const utterance = new SpeechSynthesisUtterance(activeSegs[idx]);
          utterance.lang = 'en-GB';
          utterance.rate = rate;
          const preferredVoice =
            preferredVoiceRef.current ?? selectPreferredVoice(preferredVoiceURIRef.current);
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
            isPlayingRef.current = false;
            setIsPaused(false);
            isPausedRef.current = false;
            if (errorCode !== 'canceled' && errorCode !== 'interrupted') {
              setSpeechError(errorMessage);
            }
          };
          try {
            window.speechSynthesis.speak(utterance);
          } catch {
            setIsPlaying(false);
            isPlayingRef.current = false;
            setIsPaused(false);
            isPausedRef.current = false;
            setSpeechError(errorMessage);
          }
        };

        speakNext(clampedStart);
      };

      if (cachedAudioNarrationScripts && startIndex === 0) {
        const scripted = cachedAudioNarrationScripts.tracks?.[trackKey]?.segments;
        if (scripted && scripted.length > 0 && scripted !== segs) {
          setSegments(scripted);
          segmentsRef.current = scripted;
          startSpeaking(scripted);
          return;
        }
        startSpeaking(segs);
        return;
      }

      if (segs.length > 0) {
        // Start synchronously inside the user gesture (required by iOS Safari SpeechSynthesis)
        // while warming scripted TTS segments in the background for subsequent tracks.
        startSpeaking(segs);
        void loadAudioNarrationScripts();
        return;
      }

      void loadAudioNarrationScripts().then((scripts) => {
        if (speechSessionRef.current !== sessionId) return;
        const scripted = scripts?.tracks?.[trackKey]?.segments;
        if (scripted && scripted.length > 0) {
          setSegments(scripted);
          segmentsRef.current = scripted;
          startSpeaking(scripted);
          return;
        }
        startSpeaking(segs);
      });
    },
    [persistState]
  );

  const playNeuralOrFallback = useCallback(
    (
      trackKey: string,
      segs: readonly string[],
      startIndex: number,
      rate: SpeechRate,
      voice: NarratorVoice,
      sessionId: number,
      onComplete: () => void,
      errorMessage: string,
      startTimeSecOverride?: number
    ) => {
      const clampedStart = Math.max(0, Math.min(startIndex, Math.max(0, segs.length - 1)));
      setCurrentSegmentIndex(clampedStart);
      currentSegmentIndexRef.current = clampedStart;
      persistState();

      const track = isHtmlAudioSupported() ? lookupNeuralTrack(trackKey, voice) : null;
      if (!track) {
        stopAudioElement();
        speakSegmentsWithTts(
          trackKey,
          segs,
          clampedStart,
          rate,
          sessionId,
          onComplete,
          errorMessage
        );
        return;
      }

      if (isSpeechSynthesisSupported()) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // Ignore
        }
      }

      const hadLoadedAudio = Boolean(audioElRef.current);
      const audio = audioElRef.current ?? new window.Audio();
      audioElRef.current = audio;
      audio.onended = null;
      audio.onerror = null;
      audio.ontimeupdate = null;
      audio.onloadedmetadata = null;
      audio.oncanplay = null;
      pendingSeekSecRef.current = null;

      const manifestDurationSec =
        Number.isFinite(track.durationSec) && track.durationSec > 0
          ? track.durationSec
          : (track.segments[track.segments.length - 1]?.endSec ?? 0);
      const startSec =
        typeof startTimeSecOverride === 'number' && Number.isFinite(startTimeSecOverride)
          ? Math.max(
              0,
              manifestDurationSec > 0
                ? Math.min(startTimeSecOverride, manifestDurationSec)
                : startTimeSecOverride
            )
          : (track.segments[clampedStart]?.startSec ?? 0);
      const expectedSrc = withAudioCacheVersion(track.src, track.revision);
      const isSameLoadedTrack =
        hadLoadedAudio &&
        activeNeuralTrackKeyRef.current === trackKey &&
        activeNeuralVoiceRef.current === voice &&
        isMatchingAudioSrc(audio, expectedSrc);

      activeNeuralTrackKeyRef.current = trackKey;
      activeNeuralVoiceRef.current = voice;
      activeNeuralTimingsRef.current = track.segments;
      setPlaybackBackend('neural');
      playbackBackendRef.current = 'neural';
      setDurationSec(manifestDurationSec);
      durationSecRef.current = manifestDurationSec;
      setCurrentTimeSec(startSec);
      currentTimeSecRef.current = startSec;
      syncMediaSessionPositionState(startSec, manifestDurationSec, rate);

      const fallbackToTts = () => {
        if (speechSessionRef.current !== sessionId) return;
        stopAudioElement();
        speakSegmentsWithTts(
          trackKey,
          segs,
          currentSegmentIndexRef.current,
          speechRateRef.current,
          sessionId,
          onComplete,
          errorMessage
        );
      };

      audio.playbackRate = rate;
      audio.ontimeupdate = () => {
        if (speechSessionRef.current !== sessionId) return;
        const pos = Number.isFinite(audio.currentTime) ? audio.currentTime : 0;
        const quantizedPos = Math.max(0, Math.floor(pos));
        const dur =
          Number.isFinite(audio.duration) && audio.duration > 0
            ? audio.duration
            : durationSecRef.current;
        currentTimeSecRef.current = pos;
        const durationChanged = dur > 0 && dur !== durationSecRef.current;
        if (durationChanged) {
          durationSecRef.current = dur;
        }
        if (durationChanged || quantizedPos !== publishedTimeSecRef.current) {
          publishedTimeSecRef.current = quantizedPos;
          timeStore.setTime(quantizedPos, durationSecRef.current);
        }
        syncMediaSessionPositionState(pos, dur, audio.playbackRate);
        const nextIdx = resolveSegmentIndexForTime(track.segments, pos);
        if (nextIdx !== currentSegmentIndexRef.current) {
          setCurrentSegmentIndex(nextIdx);
          currentSegmentIndexRef.current = nextIdx;
          persistState();
        }
      };
      const applyPendingSeek = () => {
        const pending = pendingSeekSecRef.current;
        if (pending === null) return;
        if (typeof audio.readyState === 'number' && audio.readyState < 1) return;
        pendingSeekSecRef.current = null;
        try {
          audio.currentTime = pending;
        } catch {
          // Ignore seek errors
        }
      };

      audio.onended = () => {
        if (speechSessionRef.current !== sessionId) return;
        onComplete();
      };
      audio.onerror = () => {
        if (speechSessionRef.current !== sessionId) return;
        if (!isMatchingAudioSrc(audio, expectedSrc)) return;
        // Ignore MEDIA_ERR_ABORTED (code 1) from superseded loads or rapid switching
        if (audio.error && audio.error.code === 1) return;
        fallbackToTts();
      };

      const handleMediaReady = () => {
        if (speechSessionRef.current !== sessionId) return;
        const metaDur =
          Number.isFinite(audio.duration) && audio.duration > 0
            ? audio.duration
            : manifestDurationSec;
        if (metaDur > 0) {
          setDurationSec(metaDur);
          durationSecRef.current = metaDur;
        }
        applyPendingSeek();
        const effectivePos = Number.isFinite(audio.currentTime)
          ? audio.currentTime
          : currentTimeSecRef.current;
        syncMediaSessionPositionState(effectivePos, metaDur, audio.playbackRate);
      };

      audio.onloadedmetadata = handleMediaReady;
      audio.oncanplay = handleMediaReady;

      if (!isSameLoadedTrack) {
        try {
          audio.pause();
        } catch {
          // Ignore pause errors before switching tracks
        }
        // Queue seek until loadedmetadata/canplay — never set currentTime before metadata on Safari/iOS
        pendingSeekSecRef.current = startSec > 0 ? startSec : null;
        audio.src = expectedSrc;
      } else if (typeof audio.readyState === 'number' && audio.readyState < 1) {
        pendingSeekSecRef.current = startSec;
      } else {
        try {
          audio.currentTime = startSec;
        } catch {
          pendingSeekSecRef.current = startSec;
        }
      }

      const handlePlayRejection = (err: unknown) => {
        if (speechSessionRef.current !== sessionId) return;
        const errName = getPlaybackRejectionName(err);
        if (errName === 'AbortError') {
          return;
        }
        if (errName === 'NotAllowedError') {
          // Autoplay blocked on mobile/Safari — pause cleanly awaiting user tap instead of robotic TTS
          setIsPaused(true);
          isPausedRef.current = true;
          persistState();
          return;
        }
        fallbackToTts();
      };

      try {
        const playPromise = audio.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          void playPromise.catch(handlePlayRejection);
        }
      } catch (err: unknown) {
        handlePlayRejection(err);
      }
    },
    [
      persistState,
      setCurrentTimeSec,
      setDurationSec,
      speakSegmentsWithTts,
      stopAudioElement,
      syncMediaSessionPositionState,
      timeStore,
    ]
  );

  const speakStoryFromIndex = useCallback(
    (
      story: EnrichedLocalStory,
      startIndex: number,
      rate: SpeechRate,
      queueIdsOverride?: readonly string[],
      voiceOverride?: NarratorVoice,
      startTimeSecOverride?: number
    ) => {
      if (!isAudioTourPlaybackSupported()) return;

      storyCacheRef.current.set(story.id, story);
      const nextQueue =
        queueIdsOverride && queueIdsOverride.length > 0
          ? queueIdsOverride
          : queueStoryIdsRef.current.includes(story.id)
            ? queueStoryIdsRef.current
            : getStorySummariesForAdventure(story.adventureId).map((s) => s.id);

      const isSameStoryMidTrack =
        activeStoryRef.current?.id === story.id && startIndex > 0 && segmentsRef.current.length > 0;
      const segs = isSameStoryMidTrack ? segmentsRef.current : buildStorySpeechSegments(story);

      setActiveGuidedStop(null);
      activeGuidedStopRef.current = null;
      setGuidedStopQueue([]);
      guidedStopQueueRef.current = [];
      setActiveStory(story);
      activeStoryRef.current = story;
      setQueueStoryIds(nextQueue);
      queueStoryIdsRef.current = nextQueue;

      setSegments(segs);
      segmentsRef.current = segs;
      const sessionId = ++speechSessionRef.current;
      setSpeechError(null);
      setIsPlaying(true);
      isPlayingRef.current = true;
      setIsPaused(false);
      isPausedRef.current = false;

      const onComplete = () => {
        if (speechSessionRef.current !== sessionId) return;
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
              if (speechSessionRef.current !== sessionId) return;
              if (!loadedNext) {
                setIsPlaying(false);
                isPlayingRef.current = false;
                setIsPaused(false);
                isPausedRef.current = false;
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
        isPlayingRef.current = false;
        setIsPaused(false);
        isPausedRef.current = false;
        setCurrentSegmentIndex(0);
        currentSegmentIndexRef.current = 0;
        persistState({ session: null });
      };

      playNeuralOrFallback(
        `story:${story.id}`,
        segs,
        startIndex,
        rate,
        voiceOverride ?? narratorVoiceRef.current,
        sessionId,
        onComplete,
        'Read-aloud could not start on this device. Tap play to try again or read the story below.',
        startTimeSecOverride
      );
    },
    [persistState, playNeuralOrFallback, resolveStoryById]
  );

  const playStory = useCallback(
    (story: EnrichedLocalStory, queueIds?: readonly string[], startIndex = 0) => {
      if (!AUDIO_NARRATION_ENABLED) return;
      speakStoryFromIndex(story, startIndex, speechRateRef.current, queueIds);
    },
    [speakStoryFromIndex]
  );

  const playStoryById = useCallback(
    async (storyId: string, queueIds?: readonly string[]): Promise<boolean> => {
      if (!isAudioTourPlaybackSupported()) return false;
      const requestSessionId = ++speechSessionRef.current;
      const story = await resolveStoryById(storyId);
      if (speechSessionRef.current !== requestSessionId) return false;
      if (!story) {
        failedRequestRef.current = { kind: 'story', storyId, queueIds };
        setIsPlaying(false);
        isPlayingRef.current = false;
        setIsPaused(false);
        isPausedRef.current = false;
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
      queue: readonly ActiveGuidedStop[],
      voiceOverride?: NarratorVoice,
      startTimeSecOverride?: number
    ) => {
      if (!isAudioTourPlaybackSupported()) return;

      setActiveStory(null);
      activeStoryRef.current = null;
      setQueueStoryIds([]);
      queueStoryIdsRef.current = [];
      setActiveGuidedStop(stop);
      activeGuidedStopRef.current = stop;
      setGuidedStopQueue(queue);
      guidedStopQueueRef.current = queue;

      const segs = buildGuidedStopSpeechSegments(stop);
      setSegments(segs);
      segmentsRef.current = segs;
      const sessionId = ++speechSessionRef.current;
      setSpeechError(null);
      setIsPlaying(true);
      isPlayingRef.current = true;
      setIsPaused(false);
      isPausedRef.current = false;

      const onComplete = () => {
        if (speechSessionRef.current !== sessionId) return;
        if (autoAdvanceRef.current) {
          const currentQueue = guidedStopQueueRef.current;
          const currentPos = currentQueue.findIndex((entry) => entry.stopId === stop.stopId);
          const nextStop =
            currentPos >= 0 && currentPos < currentQueue.length - 1
              ? currentQueue[currentPos + 1]
              : null;
          if (nextStop) {
            guidedAdvanceListenerRef.current?.(nextStop.tourId, nextStop.stopId);
            speakGuidedStopFromIndex(nextStop, 0, speechRateRef.current, currentQueue);
            return;
          }
        }
        setIsPlaying(false);
        isPlayingRef.current = false;
        setIsPaused(false);
        isPausedRef.current = false;
        setCurrentSegmentIndex(0);
        currentSegmentIndexRef.current = 0;
        persistState({ session: null });
      };

      playNeuralOrFallback(
        `guided:${stop.tourId}:${stop.stopId}`,
        segs,
        startIndex,
        rate,
        voiceOverride ?? narratorVoiceRef.current,
        sessionId,
        onComplete,
        'Read-aloud could not start on this device. Tap play to try again or read the stop notes below.',
        startTimeSecOverride
      );
    },
    [persistState, playNeuralOrFallback]
  );

  const playGuidedStop = useCallback(
    async (tourId: string, stopId: string): Promise<boolean> => {
      if (!isAudioTourPlaybackSupported()) return false;
      const requestSessionId = ++speechSessionRef.current;
      try {
        const { GUIDED_TOURS, MAP_LANDMARKS } = await import('../data/mapData');
        if (speechSessionRef.current !== requestSessionId) return false;
        const tour = GUIDED_TOURS.find((entry) => entry.id === tourId);
        if (!tour) {
          failedRequestRef.current = { kind: 'guidedStop', tourId, stopId };
          setIsPlaying(false);
          isPlayingRef.current = false;
          setIsPaused(false);
          isPausedRef.current = false;
          setSpeechError('Could not load that guided tour stop for read-aloud. Please try again.');
          return false;
        }
        const landmarkImageById = new Map(
          MAP_LANDMARKS.filter((lm) => Boolean(lm.imageFile)).map((lm) => [lm.id, lm.imageFile])
        );
        const queue: ActiveGuidedStop[] = tour.stops.map((stop, idx) => ({
          tourId: tour.id,
          tourTitle: tour.title,
          stopId: stop.id,
          stepNumber: idx + 1,
          stopTitle: stop.title,
          layerNote: stop.layerNote,
          narrative: stop.narrative,
          landmarkId: stop.landmarkId,
          imageFile: stop.landmarkId ? landmarkImageById.get(stop.landmarkId) : undefined,
        }));
        const target = queue.find((entry) => entry.stopId === stopId);
        if (!target) {
          failedRequestRef.current = { kind: 'guidedStop', tourId, stopId };
          setIsPlaying(false);
          isPlayingRef.current = false;
          setIsPaused(false);
          isPausedRef.current = false;
          setSpeechError('Could not load that guided tour stop for read-aloud. Please try again.');
          return false;
        }
        failedRequestRef.current = null;
        speakGuidedStopFromIndex(target, 0, speechRateRef.current, queue);
        return true;
      } catch {
        failedRequestRef.current = { kind: 'guidedStop', tourId, stopId };
        setIsPlaying(false);
        isPlayingRef.current = false;
        setIsPaused(false);
        isPausedRef.current = false;
        setSpeechError('Could not load that guided tour stop for read-aloud. Please try again.');
        return false;
      }
    },
    [speakGuidedStopFromIndex]
  );

  const retryLastSpeech = useCallback(async (): Promise<boolean> => {
    if (!AUDIO_NARRATION_ENABLED) return false;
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
    if (
      playbackBackendRef.current === 'neural' &&
      audioElRef.current &&
      activeNeuralTrackKeyRef.current
    ) {
      try {
        audioElRef.current.pause();
      } catch {
        // Ignore
      }
    } else {
      speechSessionRef.current += 1;
      if (isSpeechSynthesisSupported()) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // Ignore
        }
      }
    }
    setIsPaused(true);
    isPausedRef.current = true;
    persistState();
  }, [persistState]);

  const resumeCurrentPlayback = useCallback(() => {
    const current = activeStoryRef.current;
    const guided = activeGuidedStopRef.current;
    const expectedKey = current
      ? `story:${current.id}`
      : guided
        ? `guided:${guided.tourId}:${guided.stopId}`
        : null;

    const expectedTrack = expectedKey
      ? lookupNeuralTrack(expectedKey, narratorVoiceRef.current)
      : null;
    const expectedSrc = expectedTrack
      ? withAudioCacheVersion(expectedTrack.src, expectedTrack.revision)
      : null;

    if (
      expectedKey &&
      expectedSrc &&
      playbackBackendRef.current === 'neural' &&
      audioElRef.current &&
      activeNeuralTrackKeyRef.current === expectedKey &&
      activeNeuralVoiceRef.current === narratorVoiceRef.current &&
      isMatchingAudioSrc(audioElRef.current, expectedSrc)
    ) {
      const audio = audioElRef.current;
      const resumeSessionId = speechSessionRef.current;
      audio.playbackRate = speechRateRef.current;
      setIsPaused(false);
      isPausedRef.current = false;
      try {
        const playPromise = audio.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          void playPromise.catch((err: unknown) => {
            if (speechSessionRef.current !== resumeSessionId) return;
            const errName = getPlaybackRejectionName(err);
            if (errName === 'AbortError') return;
            if (errName === 'NotAllowedError') {
              setIsPaused(true);
              isPausedRef.current = true;
              persistState();
              return;
            }
            const resumeSec = currentTimeSecRef.current > 0 ? currentTimeSecRef.current : undefined;
            if (current) {
              speakStoryFromIndex(
                current,
                currentSegmentIndexRef.current,
                speechRateRef.current,
                queueStoryIdsRef.current,
                undefined,
                resumeSec
              );
            } else if (guided) {
              speakGuidedStopFromIndex(
                guided,
                currentSegmentIndexRef.current,
                speechRateRef.current,
                guidedStopQueueRef.current,
                undefined,
                resumeSec
              );
            }
          });
        }
        return;
      } catch {
        // Fall through to full restart
      }
    }

    const resumeTimeOverride =
      expectedKey &&
      playbackBackendRef.current === 'neural' &&
      activeNeuralTrackKeyRef.current === expectedKey &&
      activeNeuralVoiceRef.current === narratorVoiceRef.current &&
      currentTimeSecRef.current > 0
        ? currentTimeSecRef.current
        : undefined;

    if (current) {
      speakStoryFromIndex(
        current,
        currentSegmentIndexRef.current,
        speechRateRef.current,
        queueStoryIdsRef.current,
        undefined,
        resumeTimeOverride
      );
      return;
    }
    if (guided) {
      speakGuidedStopFromIndex(
        guided,
        currentSegmentIndexRef.current,
        speechRateRef.current,
        guidedStopQueueRef.current,
        undefined,
        resumeTimeOverride
      );
    }
  }, [persistState, speakGuidedStopFromIndex, speakStoryFromIndex]);

  const togglePlayPause = useCallback(
    (story: EnrichedLocalStory, queueIds?: readonly string[]) => {
      if (!speechAvailable) return;
      const sameStory = activeStoryRef.current?.id === story.id;

      if (sameStory && isPlayingRef.current && !isPausedRef.current) {
        pauseCurrentSpeech();
        return;
      }

      if (sameStory && isPlayingRef.current && isPausedRef.current) {
        resumeCurrentPlayback();
        return;
      }

      if (sameStory && speechErrorRef.current) {
        speakStoryFromIndex(story, currentSegmentIndexRef.current, speechRateRef.current, queueIds);
        return;
      }

      speakStoryFromIndex(story, 0, speechRateRef.current, queueIds);
    },
    [speechAvailable, pauseCurrentSpeech, resumeCurrentPlayback, speakStoryFromIndex]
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
    resumeCurrentPlayback();
  }, [togglePlayPause, speechAvailable, pauseCurrentSpeech, resumeCurrentPlayback]);

  const seekToSegment = useCallback(
    (index: number) => {
      const segs = segmentsRef.current;
      if (segs.length === 0) return;
      const clamped = Math.max(0, Math.min(Math.floor(index), segs.length - 1));
      setCurrentSegmentIndex(clamped);
      currentSegmentIndexRef.current = clamped;
      persistState();

      const activelyPlaying = isPlayingRef.current && !isPausedRef.current;
      if (
        playbackBackendRef.current === 'neural' &&
        audioElRef.current &&
        activeNeuralTrackKeyRef.current
      ) {
        const audio = audioElRef.current;
        const targetSec = activeNeuralTimingsRef.current[clamped]?.startSec ?? 0;
        if (typeof audio.readyState === 'number' && audio.readyState < 1) {
          pendingSeekSecRef.current = targetSec;
        } else {
          pendingSeekSecRef.current = null;
          try {
            audio.currentTime = targetSec;
          } catch {
            pendingSeekSecRef.current = targetSec;
          }
        }
        setCurrentTimeSec(targetSec);
        currentTimeSecRef.current = targetSec;
        syncMediaSessionPositionState(targetSec);
        return;
      }

      if (activelyPlaying) {
        const current = activeStoryRef.current;
        if (current) {
          speakStoryFromIndex(current, clamped, speechRateRef.current, queueStoryIdsRef.current);
          return;
        }
        const guided = activeGuidedStopRef.current;
        if (guided) {
          speakGuidedStopFromIndex(
            guided,
            clamped,
            speechRateRef.current,
            guidedStopQueueRef.current
          );
        }
      }
    },
    [
      persistState,
      setCurrentTimeSec,
      speakGuidedStopFromIndex,
      speakStoryFromIndex,
      syncMediaSessionPositionState,
    ]
  );

  const seekToTime = useCallback(
    (seconds: number) => {
      if (!Number.isFinite(seconds)) return;
      if (playbackBackendRef.current === 'neural' && activeNeuralTrackKeyRef.current) {
        const audio = audioElRef.current;
        const maxDuration =
          audio && Number.isFinite(audio.duration) && audio.duration > 0
            ? audio.duration
            : durationSecRef.current;
        const clamped =
          maxDuration > 0 ? Math.max(0, Math.min(seconds, maxDuration)) : Math.max(0, seconds);
        if (audio) {
          if (typeof audio.readyState === 'number' && audio.readyState < 1) {
            pendingSeekSecRef.current = clamped;
          } else {
            pendingSeekSecRef.current = null;
            try {
              audio.currentTime = clamped;
            } catch {
              pendingSeekSecRef.current = clamped;
            }
          }
        }
        setCurrentTimeSec(clamped);
        currentTimeSecRef.current = clamped;
        const timings = activeNeuralTimingsRef.current;
        if (timings.length > 0) {
          const nextIdx = resolveSegmentIndexForTime(timings, clamped);
          if (nextIdx !== currentSegmentIndexRef.current) {
            setCurrentSegmentIndex(nextIdx);
            currentSegmentIndexRef.current = nextIdx;
            persistState();
          }
        }
        syncMediaSessionPositionState(clamped, maxDuration > 0 ? maxDuration : undefined);
      }
    },
    [persistState, setCurrentTimeSec, syncMediaSessionPositionState]
  );

  const seekBySeconds = useCallback(
    (deltaSeconds: number) => {
      if (!Number.isFinite(deltaSeconds) || deltaSeconds === 0) return;
      if (playbackBackendRef.current === 'neural' && activeNeuralTrackKeyRef.current) {
        const audio = audioElRef.current;
        const current =
          audio && Number.isFinite(audio.currentTime)
            ? audio.currentTime
            : currentTimeSecRef.current;
        seekToTime(current + deltaSeconds);
        return;
      }
      const step = deltaSeconds > 0 ? 1 : -1;
      seekToSegment(currentSegmentIndexRef.current + step);
    },
    [seekToSegment, seekToTime]
  );

  const cycleSpeechRate = useCallback(() => {
    const currentIdx = SPEECH_RATES.indexOf(speechRateRef.current);
    const nextRate: SpeechRate = SPEECH_RATES[(currentIdx + 1) % SPEECH_RATES.length];
    setSpeechRate(nextRate);
    speechRateRef.current = nextRate;
    persistState({ speechRate: nextRate });

    if (
      playbackBackendRef.current === 'neural' &&
      audioElRef.current &&
      activeNeuralTrackKeyRef.current
    ) {
      audioElRef.current.playbackRate = nextRate;
      syncMediaSessionPositionState(undefined, undefined, nextRate);
      return;
    }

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
  }, [persistState, speakStoryFromIndex, speakGuidedStopFromIndex, syncMediaSessionPositionState]);

  const setNarratorVoice = useCallback(
    (voice: NarratorVoice) => {
      if (voice === narratorVoiceRef.current) return;
      setNarratorVoiceState(voice);
      narratorVoiceRef.current = voice;
      persistState({ narratorVoice: voice });

      if (isPlayingRef.current && !isPausedRef.current) {
        const current = activeStoryRef.current;
        if (current) {
          speakStoryFromIndex(
            current,
            currentSegmentIndexRef.current,
            speechRateRef.current,
            queueStoryIdsRef.current,
            voice
          );
          return;
        }
        const guided = activeGuidedStopRef.current;
        if (guided) {
          speakGuidedStopFromIndex(
            guided,
            currentSegmentIndexRef.current,
            speechRateRef.current,
            guidedStopQueueRef.current,
            voice
          );
        }
      }
    },
    [persistState, speakGuidedStopFromIndex, speakStoryFromIndex]
  );

  const setPreferredVoice = useCallback(
    (voiceURI: string | null) => {
      setPreferredVoiceURIState(voiceURI);
      preferredVoiceURIRef.current = voiceURI;
      preferredVoiceRef.current = selectPreferredVoice(voiceURI);
      persistState({ preferredVoiceURI: voiceURI });

      if (playbackBackendRef.current === 'tts' && isPlayingRef.current && !isPausedRef.current) {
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
      }
    },
    [persistState, speakGuidedStopFromIndex, speakStoryFromIndex]
  );

  const primeAudioForHandsFree = useCallback(() => {
    // Prime HTML5 <audio> on the user gesture that enables Hands-Free Audio
    if (isHtmlAudioSupported()) {
      try {
        const audio = audioElRef.current ?? new window.Audio();
        audioElRef.current = audio;
        if (!activeNeuralTrackKeyRef.current) {
          audio.onerror = null;
          audio.src = SILENT_WAV_DATA_URI;
          audio.muted = true;
          const p = audio.play();
          if (p && typeof p.then === 'function') {
            void p
              .then(() => {
                audio.pause();
                audio.muted = false;
              })
              .catch(() => {
                audio.muted = false;
              });
          } else {
            audio.pause();
            audio.muted = false;
          }
        }
      } catch {
        // Ignore priming errors
      }
    }

    // Prime Web Speech API synthesis as well for fallback mode
    if (isSpeechSynthesisSupported()) {
      try {
        const silentUtterance = new SpeechSynthesisUtterance('');
        silentUtterance.volume = 0;
        silentUtterance.lang = 'en-GB';
        window.speechSynthesis.speak(silentUtterance);
      } catch {
        // Ignore priming errors
      }
    }
  }, []);

  const setAutoAdvance = useCallback(
    (enabled: boolean) => {
      setAutoAdvanceState(enabled);
      autoAdvanceRef.current = enabled;
      persistState({ autoAdvance: enabled });
    },
    [persistState]
  );

  const toggleAutoAdvance = useCallback(() => {
    setAutoAdvanceState((prev) => {
      const next = !prev;
      autoAdvanceRef.current = next;
      persistState({ autoAdvance: next });
      return next;
    });
  }, [persistState]);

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
              isPlayingRef.current = false;
              setIsPaused(false);
              isPausedRef.current = false;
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
      const nextGuided = guidedQueue[targetIdx];
      guidedAdvanceListenerRef.current?.(nextGuided.tourId, nextGuided.stopId);
      speakGuidedStopFromIndex(nextGuided, 0, speechRateRef.current, guidedQueue);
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

  const registerGuidedStopAdvanceListener = useCallback(
    (listener: ((tourId: string, stopId: string) => void) | null) => {
      guidedAdvanceListenerRef.current = listener;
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
          const stopVariant = activeGuidedStop.imageFile
            ? getExploreMediaVariant(activeGuidedStop.imageFile)
            : null;
          const stopArtworkSrc = stopVariant?.w480 ?? stopVariant?.w640 ?? stopVariant?.full;
          ms.metadata = new MediaMetadata({
            title: activeGuidedStop.stopTitle,
            artist: activeGuidedStop.tourTitle,
            album: '962 Leek Road Archive',
            artwork: stopArtworkSrc
              ? [{ src: stopArtworkSrc, sizes: '480x360', type: 'image/webp' }]
              : [],
          });
        }
      }

      syncMediaSessionPositionState();

      if (typeof ms.setActionHandler === 'function') {
        ms.setActionHandler('play', () => {
          resumeCurrentPlayback();
        });
        ms.setActionHandler('pause', () => {
          pauseCurrentSpeech();
        });
        ms.setActionHandler('previoustrack', hasPrev ? () => skipPrevious() : null);
        ms.setActionHandler('nexttrack', hasNext ? () => skipNext() : null);
        ms.setActionHandler('seekbackward', (details) => {
          const offset =
            details && typeof details.seekOffset === 'number' && details.seekOffset > 0
              ? details.seekOffset
              : 10;
          seekBySeconds(-offset);
        });
        ms.setActionHandler('seekforward', (details) => {
          const offset =
            details && typeof details.seekOffset === 'number' && details.seekOffset > 0
              ? details.seekOffset
              : 10;
          seekBySeconds(offset);
        });
        ms.setActionHandler('seekto', (details) => {
          if (
            details &&
            typeof details.seekTime === 'number' &&
            Number.isFinite(details.seekTime)
          ) {
            seekToTime(details.seekTime);
          }
        });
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
          ms.setActionHandler('seekbackward', null);
          ms.setActionHandler('seekforward', null);
          ms.setActionHandler('seekto', null);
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
    resumeCurrentPlayback,
    seekBySeconds,
    seekToTime,
    skipNext,
    skipPrevious,
    stopSpeech,
    syncMediaSessionPositionState,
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
      setNarratorVoice,
      setPreferredVoice,
      seekToSegment,
      seekToTime,
      seekBySeconds,
      primeAudioForHandsFree,
      skipPrevious,
      skipNext,
      retryLastSpeech,
      stopSpeech,
      registerStoryAdvanceListener,
      registerGuidedStopAdvanceListener,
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
      setNarratorVoice,
      setPreferredVoice,
      seekToSegment,
      seekToTime,
      seekBySeconds,
      primeAudioForHandsFree,
      skipPrevious,
      skipNext,
      retryLastSpeech,
      stopSpeech,
      registerStoryAdvanceListener,
      registerGuidedStopAdvanceListener,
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
      narratorVoice,
      playbackBackend,
      availableVoices,
      preferredVoiceURI,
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
      narratorVoice,
      playbackBackend,
      availableVoices,
      preferredVoiceURI,
      hasPrev,
      hasNext,
    ]
  );

  const progress = useMemo<AudioTourProgressContextValue>(
    () => ({
      currentSegmentIndex,
      totalSegments: segments.length,
      segments,
    }),
    [currentSegmentIndex, segments]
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
  const timeStore = useMemo(() => createAudioTourTimeStore(), []);
  const bundle = useAudioTourEngineValue(timeStore);
  return (
    <AudioTourTimeStoreContext value={timeStore}>
      <AudioTourActionsContext value={bundle.actions}>
        <AudioTourPlaybackContext value={bundle.playback}>
          <AudioTourProgressContext value={bundle.progress}>
            <AudioTourContext value={bundle.combined}>{children}</AudioTourContext>
          </AudioTourProgressContext>
        </AudioTourPlaybackContext>
      </AudioTourActionsContext>
    </AudioTourTimeStoreContext>
  );
}

/**
 * Headless audio engine mounted lazily inside `AudioTourShellProvider` when a visitor
 * initiates playback, configures audio controls, or has a saved audio session.
 */
export function AudioTourEngine({
  timeStore,
  onControllerChange,
  pendingActionsRef,
  initialAdvanceListenerRef,
  initialGuidedAdvanceListenerRef,
}: {
  timeStore: AudioTourTimeStore;
  onControllerChange: (bundle: AudioTourControllerBundle) => void;
  pendingActionsRef: RefObject<PendingAudioAction[]>;
  initialAdvanceListenerRef: RefObject<((storyId: string) => void) | null>;
  initialGuidedAdvanceListenerRef?: RefObject<((tourId: string, stopId: string) => void) | null>;
}) {
  const bundle = useAudioTourEngineValue(timeStore);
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
    const initialGuidedListener = initialGuidedAdvanceListenerRef?.current;
    if (initialGuidedListener) {
      ctrl.registerGuidedStopAdvanceListener?.(initialGuidedListener);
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
        case 'setNarratorVoice':
          ctrl.setNarratorVoice?.(action.voice);
          break;
        case 'setPreferredVoice':
          ctrl.setPreferredVoice?.(action.voiceURI);
          break;
        case 'seekToSegment':
          ctrl.seekToSegment?.(action.index);
          break;
        case 'seekToTime':
          ctrl.seekToTime?.(action.seconds);
          break;
        case 'seekBySeconds':
          ctrl.seekBySeconds?.(action.deltaSeconds);
          break;
        case 'primeAudioForHandsFree':
          ctrl.primeAudioForHandsFree?.();
          break;
      }
    }
  }, [initialAdvanceListenerRef, initialGuidedAdvanceListenerRef, pendingActionsRef]);

  return null;
}
