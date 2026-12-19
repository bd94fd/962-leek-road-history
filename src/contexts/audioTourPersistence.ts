import {
  AUDIO_TOUR_STORAGE_KEY,
  DEFAULT_AUDIO_PREFS,
  type NarratorVoice,
  type PersistedAudioTourPreferences,
  type PersistedAudioTourSession,
  type PersistedAudioTourState,
  type SpeechRate,
} from './audioTourTypes';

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
