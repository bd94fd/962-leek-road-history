import { createContext, use, useContext, useMemo, useSyncExternalStore } from 'react';
import { AUDIO_NARRATION_ENABLED } from '../constants/featureFlags';
import type { EnrichedLocalStory } from '../data/localStories';

export type SpeechRate = 0.85 | 1 | 1.25 | 1.5;

export const SPEECH_RATES: readonly SpeechRate[] = [1, 0.85, 1.25, 1.5];

export type NarratorVoice = 'male' | 'female';

export type AudioPlaybackBackend = 'neural' | 'tts';

export const AUDIO_TOUR_STORAGE_KEY = 'leek962_audio_tour_v1';

export interface PersistedAudioTourPreferences {
  speechRate: SpeechRate;
  autoAdvance: boolean;
  narratorVoice: NarratorVoice;
  preferredVoiceURI: string | null;
}

export type PersistedAudioTourSession =
  | {
      kind: 'story';
      storyId: string;
      queueStoryIds: string[];
      segmentIndex: number;
    }
  | {
      kind: 'guided';
      tourId: string;
      stopId: string;
      segmentIndex: number;
    };

export interface PersistedAudioTourState {
  version: 1;
  prefs: PersistedAudioTourPreferences;
  session: PersistedAudioTourSession | null;
}

export const DEFAULT_AUDIO_PREFS: PersistedAudioTourPreferences = {
  speechRate: 1,
  autoAdvance: false,
  narratorVoice: 'female',
  preferredVoiceURI: null,
};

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

export interface ActiveGuidedStop {
  tourId: string;
  tourTitle: string;
  stopId: string;
  stepNumber: number;
  stopTitle: string;
  layerNote: string;
  narrative: string;
  landmarkId?: string;
  imageFile?: string;
}

export interface AudioTourActionsContextValue {
  speechAvailable: boolean;
  playStory: (story: EnrichedLocalStory, queueIds?: readonly string[], startIndex?: number) => void;
  playStoryById: (storyId: string, queueIds?: readonly string[]) => Promise<boolean>;
  playGuidedStop: (tourId: string, stopId: string) => Promise<boolean>;
  togglePlayPause: (story: EnrichedLocalStory, queueIds?: readonly string[]) => void;
  toggleMiniPlayPause: () => void;
  cycleSpeechRate: () => void;
  toggleAutoAdvance: () => void;
  setAutoAdvance: (enabled: boolean) => void;
  setNarratorVoice?: (voice: NarratorVoice) => void;
  setPreferredVoice?: (voiceURI: string | null) => void;
  seekToSegment?: (index: number) => void;
  seekToTime?: (seconds: number) => void;
  seekBySeconds?: (deltaSeconds: number) => void;
  primeAudioForHandsFree?: () => void;
  skipPrevious: () => void;
  skipNext: () => void;
  retryLastSpeech: () => Promise<boolean>;
  stopSpeech: () => void;
  registerStoryAdvanceListener: (listener: ((storyId: string) => void) | null) => void;
  registerGuidedStopAdvanceListener?: (
    listener: ((tourId: string, stopId: string) => void) | null
  ) => void;
}

export interface AudioTourPlaybackContextValue {
  speechAvailable: boolean;
  isPlaying: boolean;
  isPaused: boolean;
  speechRate: SpeechRate;
  speechError: string | null;
  activeStory: EnrichedLocalStory | null;
  activeGuidedStop: ActiveGuidedStop | null;
  queueStoryIds: readonly string[];
  autoAdvance: boolean;
  narratorVoice?: NarratorVoice;
  playbackBackend?: AudioPlaybackBackend;
  availableVoices?: readonly SpeechSynthesisVoice[];
  preferredVoiceURI?: string | null;
  hasPrev: boolean;
  hasNext: boolean;
}

export interface AudioTourProgressContextValue {
  currentSegmentIndex: number;
  totalSegments: number;
  segments?: readonly string[];
}

export interface AudioTourTimeContextValue {
  currentTimeSec: number;
  durationSec: number;
}

export interface AudioTourTimeStore {
  getSnapshot: () => AudioTourTimeContextValue;
  subscribe: (listener: () => void) => () => void;
  setTime: (currentTimeSec: number, durationSec: number) => void;
}

const IDLE_TIME_SNAPSHOT: AudioTourTimeContextValue = {
  currentTimeSec: 0,
  durationSec: 0,
};

export function createAudioTourTimeStore(): AudioTourTimeStore {
  let snapshot: AudioTourTimeContextValue = IDLE_TIME_SNAPSHOT;
  const listeners = new Set<() => void>();

  return {
    getSnapshot: () => snapshot,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    setTime: (currentTimeSec, durationSec) => {
      if (snapshot.currentTimeSec === currentTimeSec && snapshot.durationSec === durationSec) {
        return;
      }
      snapshot = { currentTimeSec, durationSec };
      for (const listener of listeners) {
        listener();
      }
    },
  };
}

export interface AudioTourContextValue
  extends AudioTourActionsContextValue,
    AudioTourPlaybackContextValue,
    AudioTourProgressContextValue,
    Partial<AudioTourTimeContextValue> {}

export interface AudioTourControllerBundle {
  actions: AudioTourActionsContextValue;
  playback: AudioTourPlaybackContextValue;
  progress: AudioTourProgressContextValue;
  combined: AudioTourContextValue;
}

export function isHtmlAudioSupported(): boolean {
  if (typeof window === 'undefined' || typeof window.Audio !== 'function') return false;
  try {
    const probe = new window.Audio();
    if (typeof probe.play !== 'function') return false;
    if (typeof probe.canPlayType === 'function') {
      const support = probe.canPlayType('audio/mpeg');
      return support === 'probably' || support === 'maybe';
    }
    return true;
  } catch {
    return false;
  }
}

export function isSpeechSynthesisSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.speechSynthesis !== 'undefined' &&
    window.speechSynthesis !== null &&
    typeof window.speechSynthesis.speak === 'function' &&
    typeof window.speechSynthesis.cancel === 'function' &&
    typeof SpeechSynthesisUtterance !== 'undefined'
  );
}

export function isAudioTourPlaybackSupported(): boolean {
  if (!AUDIO_NARRATION_ENABLED) return false;
  return isHtmlAudioSupported() || isSpeechSynthesisSupported();
}

export function formatAudioTime(seconds: number): string {
  const safe = Number.isFinite(seconds) && seconds > 0 ? Math.floor(seconds) : 0;
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export const AudioTourContext = createContext<AudioTourContextValue | null>(null);
export const AudioTourActionsContext = createContext<AudioTourActionsContextValue | null>(null);
export const AudioTourPlaybackContext = createContext<AudioTourPlaybackContextValue | null>(null);
export const AudioTourProgressContext = createContext<AudioTourProgressContextValue | null>(null);
export const AudioTourTimeStoreContext = createContext<AudioTourTimeStore | null>(null);

const NOOP_TIME_SUBSCRIBE = () => () => {};
const GET_IDLE_TIME_SNAPSHOT = () => IDLE_TIME_SNAPSHOT;

export function useAudioTourTime(): AudioTourTimeContextValue {
  const store = useContext(AudioTourTimeStoreContext);
  const legacyCtx = useContext(AudioTourContext);
  const storeSnapshot = useSyncExternalStore(
    store ? store.subscribe : NOOP_TIME_SUBSCRIBE,
    store ? store.getSnapshot : GET_IDLE_TIME_SNAPSHOT,
    GET_IDLE_TIME_SNAPSHOT
  );
  if (store !== null) return storeSnapshot;
  if (
    legacyCtx &&
    (typeof legacyCtx.currentTimeSec === 'number' || typeof legacyCtx.durationSec === 'number')
  ) {
    return {
      currentTimeSec: legacyCtx.currentTimeSec ?? 0,
      durationSec: legacyCtx.durationSec ?? 0,
    };
  }
  return IDLE_TIME_SNAPSHOT;
}

export function useAudioTour(): AudioTourContextValue {
  const ctx = useContext(AudioTourContext);
  if (!ctx) {
    throw new Error('useAudioTour must be used within an AudioTourProvider');
  }
  const time = useAudioTourTime();
  return useMemo(() => ({ ...ctx, ...time }), [ctx, time]);
}

export function useAudioTourActionsOptional(): AudioTourActionsContextValue | null {
  const actions = useContext(AudioTourActionsContext);
  if (actions !== null) return actions;
  return use(AudioTourContext);
}

export function useAudioTourActions(): AudioTourActionsContextValue {
  const ctx = useAudioTourActionsOptional();
  if (!ctx) {
    throw new Error('useAudioTourActions must be used within an AudioTourProvider');
  }
  return ctx;
}

export function useAudioTourPlaybackOptional(): AudioTourPlaybackContextValue | null {
  const playback = useContext(AudioTourPlaybackContext);
  if (playback !== null) return playback;
  return use(AudioTourContext);
}

export function useAudioTourPlayback(): AudioTourPlaybackContextValue {
  const ctx = useAudioTourPlaybackOptional();
  if (!ctx) {
    throw new Error('useAudioTourPlayback must be used within an AudioTourProvider');
  }
  return ctx;
}

export function useAudioTourProgress(): AudioTourProgressContextValue {
  const progress = useContext(AudioTourProgressContext);
  const ctx = progress !== null ? progress : use(AudioTourContext);
  if (!ctx) {
    throw new Error('useAudioTourProgress must be used within an AudioTourProvider');
  }
  return ctx;
}
