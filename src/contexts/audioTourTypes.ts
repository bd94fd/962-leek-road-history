import { createContext, use, useContext } from 'react';
import type { EnrichedLocalStory } from '../data/localStories';

export type SpeechRate = 0.85 | 1 | 1.25 | 1.5;

export const SPEECH_RATES: readonly SpeechRate[] = [1, 0.85, 1.25, 1.5];

export type NarratorVoice = 'male' | 'female';

export type AudioPlaybackBackend = 'neural' | 'tts';

const AUDIO_TOUR_STORAGE_KEY = 'leek962_audio_tour_v1';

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

const DEFAULT_AUDIO_PREFS: PersistedAudioTourPreferences = {
  speechRate: 1,
  autoAdvance: false,
  narratorVoice: 'female',
  preferredVoiceURI: null,
};

function isValidSpeechRate(value: unknown): value is SpeechRate {
  return value === 0.85 || value === 1 || value === 1.25 || value === 1.5;
}

function isValidNarratorVoice(value: unknown): value is NarratorVoice {
  return value === 'male' || value === 'female';
}

export function readPersistedAudioTourState(): PersistedAudioTourState {
  const fallback: PersistedAudioTourState = {
    version: 1,
    prefs: { ...DEFAULT_AUDIO_PREFS },
    session: null,
  };
  if (typeof window === 'undefined' || !window.localStorage) return fallback;
  try {
    const raw = window.localStorage.getItem(AUDIO_TOUR_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return fallback;
    const obj = parsed as Record<string, unknown>;
    if (obj.version !== 1) return fallback;

    const rawPrefs =
      obj.prefs && typeof obj.prefs === 'object' && !Array.isArray(obj.prefs)
        ? (obj.prefs as Record<string, unknown>)
        : {};
    const prefs: PersistedAudioTourPreferences = {
      speechRate: isValidSpeechRate(rawPrefs.speechRate)
        ? rawPrefs.speechRate
        : DEFAULT_AUDIO_PREFS.speechRate,
      autoAdvance:
        typeof rawPrefs.autoAdvance === 'boolean'
          ? rawPrefs.autoAdvance
          : DEFAULT_AUDIO_PREFS.autoAdvance,
      narratorVoice: isValidNarratorVoice(rawPrefs.narratorVoice)
        ? rawPrefs.narratorVoice
        : DEFAULT_AUDIO_PREFS.narratorVoice,
      preferredVoiceURI:
        typeof rawPrefs.preferredVoiceURI === 'string' &&
        rawPrefs.preferredVoiceURI.trim().length > 0
          ? rawPrefs.preferredVoiceURI.trim()
          : null,
    };

    let session: PersistedAudioTourSession | null = null;
    if (obj.session && typeof obj.session === 'object' && !Array.isArray(obj.session)) {
      const rawSession = obj.session as Record<string, unknown>;
      const segIdx =
        typeof rawSession.segmentIndex === 'number' &&
        Number.isInteger(rawSession.segmentIndex) &&
        rawSession.segmentIndex >= 0
          ? rawSession.segmentIndex
          : 0;
      if (
        rawSession.kind === 'story' &&
        typeof rawSession.storyId === 'string' &&
        rawSession.storyId.trim().length > 0
      ) {
        const queueStoryIds = Array.isArray(rawSession.queueStoryIds)
          ? rawSession.queueStoryIds.filter(
              (entry): entry is string => typeof entry === 'string' && entry.trim().length > 0
            )
          : [];
        session = {
          kind: 'story',
          storyId: rawSession.storyId.trim(),
          queueStoryIds,
          segmentIndex: segIdx,
        };
      } else if (
        rawSession.kind === 'guided' &&
        typeof rawSession.tourId === 'string' &&
        rawSession.tourId.trim().length > 0 &&
        typeof rawSession.stopId === 'string' &&
        rawSession.stopId.trim().length > 0
      ) {
        session = {
          kind: 'guided',
          tourId: rawSession.tourId.trim(),
          stopId: rawSession.stopId.trim(),
          segmentIndex: segIdx,
        };
      }
    }

    return { version: 1, prefs, session };
  } catch {
    return fallback;
  }
}

export function writePersistedAudioTourState(state: PersistedAudioTourState): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(AUDIO_TOUR_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota or private browsing storage errors
  }
}

export function hasSavedAudioTourSession(): boolean {
  return readPersistedAudioTourState().session !== null;
}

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
  primeAudioForHandsFree?: () => void;
  skipPrevious: () => void;
  skipNext: () => void;
  retryLastSpeech: () => Promise<boolean>;
  stopSpeech: () => void;
  registerStoryAdvanceListener: (listener: ((storyId: string) => void) | null) => void;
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

export interface AudioTourContextValue
  extends AudioTourActionsContextValue,
    AudioTourPlaybackContextValue,
    AudioTourProgressContextValue {}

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
  return isHtmlAudioSupported() || isSpeechSynthesisSupported();
}

export const AudioTourContext = createContext<AudioTourContextValue | null>(null);
export const AudioTourActionsContext = createContext<AudioTourActionsContextValue | null>(null);
export const AudioTourPlaybackContext = createContext<AudioTourPlaybackContextValue | null>(null);
export const AudioTourProgressContext = createContext<AudioTourProgressContextValue | null>(null);

export function useAudioTourOptional(): AudioTourContextValue | null {
  return useContext(AudioTourContext);
}

export function useAudioTour(): AudioTourContextValue {
  const ctx = useContext(AudioTourContext);
  if (!ctx) {
    throw new Error('useAudioTour must be used within an AudioTourProvider');
  }
  return ctx;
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
