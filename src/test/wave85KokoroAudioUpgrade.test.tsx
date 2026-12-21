import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import AudioTourMiniPlayer from '../components/AudioTourMiniPlayer';
import { AudioTourContext, type AudioTourContextValue } from '../contexts/audioTourTypes';
import audioManifest from '../data/audioManifest.json';
import { ENRICHED_LOCAL_STORIES } from '../data/localStories';
import { GUIDED_TOURS } from '../data/mapData';

function createSwHarness(fetchImpl?: (req: Request | string) => Promise<Response>) {
  const store = new Map<string, Map<string, Response>>();
  const normalizeKey = (req: Request | string) => {
    if (typeof req === 'string') {
      if (req.startsWith('http')) {
        const parsed = new URL(req);
        return `${parsed.pathname}${parsed.search}`;
      }
      return req;
    }
    const parsed = new URL(req.url);
    return `${parsed.pathname}${parsed.search}`;
  };

  const getBucket = (name: string) => {
    let bucket = store.get(name);
    if (!bucket) {
      bucket = new Map();
      store.set(name, bucket);
    }
    return {
      async put(req: Request | string, res: Response) {
        bucket.set(normalizeKey(req), res);
      },
      async match(req: Request | string) {
        const hit = bucket.get(normalizeKey(req));
        return hit ? hit.clone() : undefined;
      },
      async keys() {
        return [...bucket.keys()].map((k) => new Request(`https://example.test${k}`));
      },
      async delete(req: Request | string) {
        return bucket.delete(normalizeKey(req));
      },
    };
  };

  const listeners = new Map<string, (event: unknown) => void>();
  const swPath = path.resolve(process.cwd(), 'public', 'sw.js');
  const swCode = fs
    .readFileSync(swPath, 'utf8')
    .replaceAll('__BUILD_CACHE_VERSION__', 'wave85test01');

  vm.runInNewContext(swCode, {
    self: {
      location: { origin: 'https://example.test' },
      addEventListener: (type: string, fn: (event: unknown) => void) => {
        listeners.set(type, fn);
      },
      skipWaiting: async () => {},
      clients: { claim: async () => {} },
    },
    caches: {
      async open(name: string) {
        return getBucket(name);
      },
      async keys() {
        return [...store.keys()];
      },
      async delete(name: string) {
        return store.delete(name);
      },
    },
    fetch: fetchImpl ?? (async () => new Response(new Uint8Array([1, 2, 3, 4]), { status: 200 })),
    URL,
    Request,
    Response,
    Headers,
    Promise,
    Set,
    Map,
    Uint8Array,
    ArrayBuffer,
  });

  async function dispatchActivate() {
    const waits: Promise<unknown>[] = [];
    listeners.get('activate')?.({
      waitUntil: (p: Promise<unknown>) => waits.push(p),
    });
    await Promise.all(waits);
  }

  async function dispatchFetch(request: {
    url: string;
    method?: string;
    headers?: Headers;
  }): Promise<Response | undefined> {
    let responded: Promise<Response> | null = null;
    const waits: Promise<unknown>[] = [];
    listeners.get('fetch')?.({
      request: {
        url: request.url,
        method: request.method ?? 'GET',
        mode: 'cors',
        headers: request.headers ?? new Headers(),
      },
      respondWith: (p: Promise<Response>) => {
        responded = p;
      },
      waitUntil: (p: Promise<unknown>) => waits.push(p),
    });
    const res = responded ? await responded : undefined;
    await Promise.allSettled(waits);
    return res;
  }

  return { store, dispatchActivate, dispatchFetch };
}

function makeMockAudioContext(narratorVoice: 'male' | 'female'): AudioTourContextValue {
  const sampleStory = ENRICHED_LOCAL_STORIES[0];
  return {
    speechAvailable: true,
    isPlaying: true,
    isPaused: false,
    speechRate: 1,
    speechError: null,
    activeStory: sampleStory,
    activeGuidedStop: null,
    queueStoryIds: [sampleStory.id],
    autoAdvance: false,
    narratorVoice,
    playbackBackend: 'neural',
    availableVoices: [],
    preferredVoiceURI: null,
    hasPrev: false,
    hasNext: false,
    currentSegmentIndex: 0,
    totalSegments: 2,
    segments: ['Segment one.', 'Segment two.'],
    playStory: vi.fn(),
    playStoryById: vi.fn().mockResolvedValue(true),
    playGuidedStop: vi.fn().mockResolvedValue(true),
    togglePlayPause: vi.fn(),
    toggleMiniPlayPause: vi.fn(),
    cycleSpeechRate: vi.fn(),
    toggleAutoAdvance: vi.fn(),
    setAutoAdvance: vi.fn(),
    setNarratorVoice: vi.fn(),
    setPreferredVoice: vi.fn(),
    seekToSegment: vi.fn(),
    primeAudioForHandsFree: vi.fn(),
    skipPrevious: vi.fn(),
    skipNext: vi.fn(),
    retryLastSpeech: vi.fn().mockResolvedValue(true),
    stopSpeech: vi.fn(),
    registerStoryAdvanceListener: vi.fn(),
  };
}

describe('Wave 85 — Kokoro-82M Audio Upgrade & Service Worker Cache Busting', () => {
  it('bumps AUDIO_CACHE to bucknall-archive-audio-v5 and purges stale v1/v3/v4 audio caches on SW activate', async () => {
    const swSource = fs.readFileSync(path.resolve(process.cwd(), 'public', 'sw.js'), 'utf8');
    expect(swSource).toContain("const AUDIO_CACHE = 'bucknall-archive-audio-v6';");

    const harness = createSwHarness();
    harness.store.set(
      'bucknall-archive-audio-v1',
      new Map([['/audio/male/story-trent-terrace.mp3', new Response('stale-v1')]])
    );
    harness.store.set(
      'bucknall-archive-audio-v3',
      new Map([['/audio/male/story-trent-terrace.mp3?v=2', new Response('stale-v3')]])
    );
    harness.store.set(
      'bucknall-archive-audio-v4',
      new Map([['/audio/male/story-trent-terrace.mp3?v=3', new Response('stale-v4')]])
    );
    harness.store.set(
      'bucknall-archive-audio-v5',
      new Map([['/audio/male/story-trent-terrace.mp3?v=4', new Response('stale-v5')]])
    );
    harness.store.set(
      'bucknall-archive-audio-v6',
      new Map([['/audio/male/story-trent-terrace.mp3?v=5&r=2', new Response('fresh')]])
    );

    await harness.dispatchActivate();

    expect(harness.store.has('bucknall-archive-audio-v1')).toBe(false);
    expect(harness.store.has('bucknall-archive-audio-v3')).toBe(false);
    expect(harness.store.has('bucknall-archive-audio-v4')).toBe(false);
    expect(harness.store.has('bucknall-archive-audio-v5')).toBe(false);
    expect(harness.store.has('bucknall-archive-audio-v6')).toBe(true);
  });

  it('caches and slices Range requests for versioned ?v=3 audio URLs without hitting stale unversioned SAVED_TRAIL_CACHE entries', async () => {
    const freshBytes = new Uint8Array([9, 8, 7, 6, 5, 4]);
    const harness = createSwHarness(async (req) => {
      const range = typeof req === 'string' ? null : req.headers?.get('Range');
      if (range) {
        return new Response(freshBytes.slice(0, 2), {
          status: 206,
          headers: { 'Content-Range': 'bytes 0-1/6', 'Content-Type': 'audio/mpeg' },
        });
      }
      return new Response(freshBytes, {
        status: 200,
        headers: { 'Content-Type': 'audio/mpeg' },
      });
    });

    // Seed stale unversioned entry in SAVED_TRAIL_CACHE
    harness.store.set(
      'bucknall-archive-saved-trails-v1',
      new Map([
        [
          '/audio/female/story-trent-terrace.mp3',
          new Response(new Uint8Array([0, 0, 0, 0]), { status: 200 }),
        ],
      ])
    );

    const res = await harness.dispatchFetch({
      url: 'https://example.test/audio/female/story-trent-terrace.mp3?v=3',
      headers: new Headers({ Range: 'bytes=0-131071' }),
    });
    expect(res?.status).toBe(206);
    expect(Array.from(new Uint8Array(await (res as Response).arrayBuffer()))).toEqual([9, 8]);

    const v6Bucket = harness.store.get('bucknall-archive-audio-v6');
    expect(v6Bucket?.has('/audio/female/story-trent-terrace.mp3?v=3')).toBe(true);
  });

  it('publishes Chatterbox-Turbo v4 audioManifest metadata covering all stories and guided stops with monotonic timings', () => {
    expect(audioManifest.version).toBeGreaterThanOrEqual(4);
    expect(audioManifest.voices.male.engine).toBe('chatterbox-turbo:midlands-male');
    expect(audioManifest.voices.female.engine).toBe('chatterbox-turbo:midlands-female');
    expect(audioManifest.voices.male.label).toBe('Midlands Male');
    expect(audioManifest.voices.female.label).toBe('Midlands Female');

    const expectedCount =
      ENRICHED_LOCAL_STORIES.length +
      GUIDED_TOURS.reduce((sum, tour) => sum + tour.stops.length, 0);
    const tracks = audioManifest.tracks as Record<
      string,
      Record<
        'male' | 'female',
        { src: string; durationSec: number; segments: { startSec: number; endSec: number }[] }
      >
    >;
    expect(Object.keys(tracks)).toHaveLength(expectedCount);

    for (const [trackId, voices] of Object.entries(tracks)) {
      for (const voiceKey of ['male', 'female'] as const) {
        const entry = voices[voiceKey];
        expect(entry.src, `${trackId}.${voiceKey}`).toMatch(/^\/audio\/(male|female)\/.+\.mp3$/);
        expect(entry.durationSec, `${trackId}.${voiceKey}`).toBeGreaterThan(3);
        expect(entry.segments.length, `${trackId}.${voiceKey}`).toBeGreaterThan(0);
        let prevEnd = 0;
        for (const seg of entry.segments) {
          expect(seg.startSec).toBeGreaterThanOrEqual(prevEnd - 0.05);
          expect(seg.endSec).toBeGreaterThan(seg.startSec);
          expect(seg.endSec).toBeLessThanOrEqual(entry.durationSec + 0.1);
          prevEnd = seg.endSec;
        }
      }
    }
  });

  it('displays Midlands Female and Midlands Male narrator labels in AudioTourMiniPlayer', () => {
    const { rerender } = render(
      <AudioTourContext value={makeMockAudioContext('female')}>
        <AudioTourMiniPlayer onOpenStory={vi.fn()} />
      </AudioTourContext>
    );
    expect(screen.getByText(/Midlands Female/i)).toBeTruthy();

    rerender(
      <AudioTourContext value={makeMockAudioContext('male')}>
        <AudioTourMiniPlayer onOpenStory={vi.fn()} />
      </AudioTourContext>
    );
    expect(screen.getByText(/Midlands Male/i)).toBeTruthy();
  });
});
