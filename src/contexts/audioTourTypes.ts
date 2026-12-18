import { createContext, useContext } from 'react';
import type { EnrichedLocalStory } from '../data/localStories';

export type SpeechRate = 0.85 | 1 | 1.25 | 1.5;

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

export interface ActiveGuidedStop {
  tourId: string;
  tourTitle: string;
  stopId: string;
  stopTitle: string;
  layerNote: string;
  narrative: string;
  landmarkId?: string;
}

export interface AudioTourContextValue {
  speechAvailable: boolean;
  isPlaying: boolean;
  isPaused: boolean;
  speechRate: SpeechRate;
  currentSegmentIndex: number;
  totalSegments: number;
  speechError: string | null;
  activeStory: EnrichedLocalStory | null;
  activeGuidedStop: ActiveGuidedStop | null;
  queueStoryIds: readonly string[];
  autoAdvance: boolean;
  hasPrev: boolean;
  hasNext: boolean;
  playStory: (story: EnrichedLocalStory, queueIds?: readonly string[], startIndex?: number) => void;
  playStoryById: (storyId: string, queueIds?: readonly string[]) => Promise<boolean>;
  playGuidedStop: (tourId: string, stopId: string) => Promise<boolean>;
  togglePlayPause: (story: EnrichedLocalStory, queueIds?: readonly string[]) => void;
  toggleMiniPlayPause: () => void;
  cycleSpeechRate: () => void;
  toggleAutoAdvance: () => void;
  setAutoAdvance: (enabled: boolean) => void;
  skipPrevious: () => void;
  skipNext: () => void;
  stopSpeech: () => void;
  registerStoryAdvanceListener: (listener: ((storyId: string) => void) | null) => void;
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

export const AudioTourContext = createContext<AudioTourContextValue | null>(null);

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
