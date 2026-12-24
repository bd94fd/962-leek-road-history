import fs from 'node:fs';
import path from 'node:path';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import StoryReaderModal from '../components/StoryReaderModal';
import { AudioTourProvider, useAudioTour } from '../contexts/AudioTourContext';
import audioManifest from '../data/audioManifest.json';
import audioNarrationScripts from '../data/audioNarrationScripts.json';
import { ENRICHED_LOCAL_STORIES } from '../data/localStories';
import { GUIDED_TOURS } from '../data/mapData';

interface MockAudioInstance {
  src: string;
  playbackRate: number;
  readyState: number;
  duration: number;
  muted: boolean;
  error: { code: number } | null;
  onended: (() => void) | null;
  onerror: (() => void) | null;
  ontimeupdate: (() => void) | null;
  onloadedmetadata: (() => void) | null;
  oncanplay: (() => void) | null;
  currentTime: number;
  canPlayType: (mime: string) => string;
  play: ReturnType<typeof vi.fn>;
  pause: ReturnType<typeof vi.fn>;
}

function createMockAudioHarness() {
  const instances: MockAudioInstance[] = [];

  class MockAudio {
    src = '';
    playbackRate = 1;
    readyState = 1;
    duration = 90;
    muted = false;
    error: { code: number } | null = null;
    onended: (() => void) | null = null;
    onerror: (() => void) | null = null;
    ontimeupdate: (() => void) | null = null;
    onloadedmetadata: (() => void) | null = null;
    oncanplay: (() => void) | null = null;
    currentTime = 0;

    canPlayType(mime: string) {
      return mime === 'audio/mpeg' ? 'probably' : '';
    }

    play = vi.fn(() => Promise.resolve());
    pause = vi.fn();

    constructor() {
      instances.push(this as unknown as MockAudioInstance);
    }
  }

  vi.stubGlobal('Audio', MockAudio);
  return { instances };
}

function AudioTourHarness({
  ctxBox,
}: {
  ctxBox: { current: ReturnType<typeof useAudioTour> | null };
}) {
  ctxBox.current = useAudioTour();
  return null;
}

const STOP_WORDS = new Set([
  'about',
  'after',
  'along',
  'around',
  'before',
  'between',
  'could',
  'first',
  'from',
  'local',
  'still',
  'their',
  'there',
  'these',
  'through',
  'today',
  'under',
  'where',
  'which',
  'while',
  'world',
]);

function extractContentWords(text: string): Set<string> {
  const normalized = text
    .toLowerCase()
    .replaceAll('wwi', 'first world war')
    .replaceAll('wwii', 'second world war')
    .replaceAll('300-year-old', 'three hundred year old')
    .replaceAll('three-hundred-year-old', 'three hundred year old');
  const matches = normalized.match(/[a-z]{4,}/g) ?? [];
  return new Set(matches.filter((word) => !STOP_WORDS.has(word)));
}

function overlapRatio(source: Set<string>, target: Set<string>): number {
  if (source.size === 0) return 1;
  let hits = 0;
  for (const word of source) {
    if (target.has(word)) hits += 1;
  }
  return hits / source.size;
}

const FOUR_DIGIT_YEAR_RE = /\b(1\d{3}|20\d{2})\b/g;

function extractFourDigitYears(text: string): Set<string> {
  return new Set(text.match(FOUR_DIGIT_YEAR_RE) ?? []);
}

function findPhantomSpokenYears(scriptText: string, displayedProseText: string): string[] {
  const proseYears = extractFourDigitYears(displayedProseText);
  const spokenYears = extractFourDigitYears(scriptText);
  return [...spokenYears].filter((year) => !proseYears.has(year));
}

function evaluateStoryAudioAlignment(
  story: { title: string; paragraphs: string[] },
  scriptSegments: string[]
): {
  forwardOverlap: number;
  reverseRecall: number;
  phantomYears: string[];
} {
  const storyProseText = [story.title, ...story.paragraphs].join(' ');
  const storyProseWords = extractContentWords(storyProseText);
  const fullScriptText = scriptSegments.join(' ');
  const fullScriptWords = extractContentWords(fullScriptText);

  return {
    forwardOverlap: overlapRatio(fullScriptWords, storyProseWords),
    reverseRecall: overlapRatio(storyProseWords, fullScriptWords),
    phantomYears: findPhantomSpokenYears(fullScriptText, storyProseText),
  };
}

afterEach(() => {
  window.localStorage.clear();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('Story-to-audio alignment & playback integrity', () => {
  it('maps every local story and guided stop to matching scripts, manifest tracks, and MP3 files on disk', () => {
    const manifestTracks = audioManifest.tracks as Record<
      string,
      Partial<
        Record<
          'male' | 'female',
          { src: string; durationSec: number; segments: { startSec: number; endSec: number }[] }
        >
      >
    >;
    const scriptTracks = audioNarrationScripts.tracks as Record<
      string,
      { slug: string; segments: string[] }
    >;

    const expectedKeys = [
      ...ENRICHED_LOCAL_STORIES.map((story) => `story:${story.id}`),
      ...GUIDED_TOURS.flatMap((tour) => tour.stops.map((stop) => `guided:${tour.id}:${stop.id}`)),
    ];

    for (const key of expectedKeys) {
      const script = scriptTracks[key];
      const manifestEntry = manifestTracks[key];
      expect(script, `Missing narration script for ${key}`).toBeDefined();
      expect(manifestEntry, `Missing manifest entry for ${key}`).toBeDefined();

      for (const voice of ['male', 'female'] as const) {
        const track = manifestEntry[voice];
        expect(track, `Missing ${voice} track for ${key}`).toBeDefined();
        expect(track?.src).toBe(`/audio/${voice}/${script.slug}.mp3`);
        expect(track?.segments.length).toBe(script.segments.length);
        expect(track?.durationSec).toBeGreaterThan(5);

        const mp3Path = path.resolve(
          process.cwd(),
          'public',
          (track?.src ?? '').replace(/^\//, '')
        );
        expect(fs.existsSync(mp3Path), `Missing MP3 file on disk: ${mp3Path}`).toBe(true);
        expect(fs.statSync(mp3Path).size).toBeGreaterThan(10_000);
      }
    }
  });

  it('keeps every story narration title and paragraph segments aligned 1-to-1 with displayed story prose', () => {
    const scriptTracks = audioNarrationScripts.tracks as Record<
      string,
      { slug: string; segments: string[] }
    >;

    for (const story of ENRICHED_LOCAL_STORIES) {
      const script = scriptTracks[`story:${story.id}`];
      expect(script, `Missing narration script for story:${story.id}`).toBeDefined();
      expect(script.segments.length).toBe(story.paragraphs.length + 1);

      const titleWords = extractContentWords(story.title);
      const spokenTitleWords = extractContentWords(script.segments[0]);
      expect(
        overlapRatio(titleWords, spokenTitleWords),
        `Title narration drifted for ${story.id}: "${story.title}" vs "${script.segments[0]}"`
      ).toBeGreaterThanOrEqual(0.6);

      const { forwardOverlap, reverseRecall, phantomYears } = evaluateStoryAudioAlignment(
        story,
        script.segments
      );
      expect(
        forwardOverlap,
        `Narration script content drifted from displayed prose for ${story.id}`
      ).toBeGreaterThanOrEqual(0.7);
      expect(
        reverseRecall,
        `Displayed prose content dropped from narration script for ${story.id} (reverse recall ${reverseRecall.toFixed(3)} < 0.7)`
      ).toBeGreaterThanOrEqual(0.7);
      expect(
        phantomYears,
        `Phantom spoken 4-digit year(s) not present in displayed prose for ${story.id}: ${phantomYears.join(', ')}`
      ).toEqual([]);

      story.paragraphs.forEach((paragraph, idx) => {
        const paraWords = extractContentWords(paragraph);
        const segWords = extractContentWords(script.segments[idx + 1]);
        expect(
          overlapRatio(segWords, paraWords),
          `Paragraph ${idx + 1} misaligned with narration segment ${idx + 1} for ${story.id}`
        ).toBeGreaterThanOrEqual(0.25);
      });
    }
  });

  it('rejects phantom spoken years and reverse-recall drops in regression fixtures', () => {
    const baseStory = {
      title: 'Bucknall Bridge and the 1948 Strengthening Contract',
      paragraphs: [
        'In July 1948, engineers strengthened the railway bridge at Bucknall and Northwood station.',
        'Contractors replaced cast-iron girders and timber flooring with steel joists encased in concrete.',
      ],
    };

    const cleanResult = evaluateStoryAudioAlignment(baseStory, [
      'Bucknall Bridge and the 1948 Strengthening Contract.',
      'In July 1948, engineers strengthened the railway bridge at Bucknall and Northwood station.',
      'Contractors replaced cast-iron girders and timber flooring with steel joists encased in concrete.',
    ]);
    expect(cleanResult.forwardOverlap).toBeGreaterThanOrEqual(0.7);
    expect(cleanResult.reverseRecall).toBeGreaterThanOrEqual(0.7);
    expect(cleanResult.phantomYears).toEqual([]);

    // Phantom spoken year not in displayed prose (e.g. hallucinated 1952) must be flagged
    const phantomYearResult = evaluateStoryAudioAlignment(baseStory, [
      'Bucknall Bridge and the 1948 Strengthening Contract.',
      'In July 1952, engineers strengthened the railway bridge at Bucknall and Northwood station.',
      'Contractors replaced cast-iron girders and timber flooring with steel joists encased in concrete.',
    ]);
    expect(phantomYearResult.phantomYears).toEqual(['1952']);

    // Reverse-recall drop (script omits most displayed prose) must fail the >= 0.7 gate
    const truncatedScriptResult = evaluateStoryAudioAlignment(baseStory, [
      'Bucknall Bridge.',
      'In July 1948, engineers strengthened the bridge.',
      'Work finished soon after.',
    ]);
    expect(truncatedScriptResult.reverseRecall).toBeLessThan(0.7);
  });

  it('updates audio.src cleanly when switching stories, switching narrator voice, or priming before play', () => {
    const { instances } = createMockAudioHarness();
    const ctxBox: { current: ReturnType<typeof useAudioTour> | null } = { current: null };

    render(
      <AudioTourProvider>
        <AudioTourHarness ctxBox={ctxBox} />
      </AudioTourProvider>
    );

    const storyA = ENRICHED_LOCAL_STORIES[0];
    const storyB = ENRICHED_LOCAL_STORIES[1];

    act(() => {
      ctxBox.current?.primeAudioForHandsFree?.();
      ctxBox.current?.playStory(storyA, [storyA.id, storyB.id]);
    });

    const player = instances.find((inst) => inst.src.length > 0);
    expect(player).toBeDefined();
    expect(player?.src).toContain(`/audio/female/story-${storyA.id}.mp3?v=5&r=3`);

    act(() => {
      ctxBox.current?.playStory(storyB, [storyA.id, storyB.id]);
    });

    expect(player?.pause).toHaveBeenCalled();
    expect(player?.src).toContain(`/audio/female/story-${storyB.id}.mp3?v=5&r=4`);

    act(() => {
      ctxBox.current?.setNarratorVoice?.('male');
    });

    expect(player?.src).toContain(`/audio/male/story-${storyB.id}.mp3?v=5&r=4`);
  });

  it('prevents a slow playStoryById load from overwriting a newer story selection', async () => {
    const { instances } = createMockAudioHarness();
    const ctxBox: { current: ReturnType<typeof useAudioTour> | null } = { current: null };

    render(
      <AudioTourProvider>
        <AudioTourHarness ctxBox={ctxBox} />
      </AudioTourProvider>
    );

    const storyA = ENRICHED_LOCAL_STORIES[0];
    const storyB = ENRICHED_LOCAL_STORIES[1];

    let pendingPromise: Promise<boolean> | undefined;
    act(() => {
      pendingPromise = ctxBox.current?.playStoryById(storyA.id, [storyA.id, storyB.id]);
      ctxBox.current?.playStory(storyB, [storyA.id, storyB.id]);
    });

    const startedA = await pendingPromise;
    expect(startedA).toBe(false);
    expect(ctxBox.current?.activeStory?.id).toBe(storyB.id);
    const player = instances.find((inst) => inst.src.length > 0);
    expect(player?.src).toContain(`/audio/female/story-${storyB.id}.mp3`);
  });

  it('shows a clear notice and switches audio cleanly when StoryReaderModal opens a different story during playback', async () => {
    const user = userEvent.setup();
    const { instances } = createMockAudioHarness();
    const ctxBox: { current: ReturnType<typeof useAudioTour> | null } = { current: null };

    const storyA = ENRICHED_LOCAL_STORIES[0];
    const storyB = ENRICHED_LOCAL_STORIES[1];

    render(
      <AudioTourProvider>
        <AudioTourHarness ctxBox={ctxBox} />
        <StoryReaderModal
          story={storyB}
          stories={[storyA, storyB]}
          onClose={vi.fn()}
          onShowOnMap={vi.fn()}
          onSelectImage={vi.fn()}
        />
      </AudioTourProvider>
    );

    act(() => {
      ctxBox.current?.playStory(storyA, [storyA.id, storyB.id]);
    });

    const notice = screen.getByTestId('story-other-audio-notice');
    expect(notice.textContent).toContain(storyA.title);
    const player = instances.find((inst) => inst.src.length > 0);
    expect(player?.src).toContain(`/audio/female/story-${storyA.id}.mp3`);

    await user.click(screen.getByRole('button', { name: 'Switch to this story' }));

    expect(ctxBox.current?.activeStory?.id).toBe(storyB.id);
    expect(player?.src).toContain(`/audio/female/story-${storyB.id}.mp3`);
    expect(screen.queryByTestId('story-other-audio-notice')).toBeNull();
  });
});
