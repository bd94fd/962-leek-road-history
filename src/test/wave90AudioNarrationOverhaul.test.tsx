import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { act, render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AudioTourProvider, useAudioTour } from '../contexts/AudioTourContext';
import audioManifest from '../data/audioManifest.json';
import { ENRICHED_LOCAL_STORIES } from '../data/localStories';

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
  currentTimeWrites: number[];
  canPlayType: (mime: string) => string;
  play: ReturnType<typeof vi.fn>;
  pause: ReturnType<typeof vi.fn>;
}

function createMockAudioHarness(playImpl?: () => Promise<void> | undefined) {
  const instances: MockAudioInstance[] = [];

  class MockAudio {
    src = '';
    playbackRate = 1;
    readyState = 0;
    duration = 120;
    muted = false;
    error: { code: number } | null = null;
    onended: (() => void) | null = null;
    onerror: (() => void) | null = null;
    ontimeupdate: (() => void) | null = null;
    onloadedmetadata: (() => void) | null = null;
    oncanplay: (() => void) | null = null;
    currentTimeWrites: number[] = [];
    private _currentTime = 0;

    get currentTime(): number {
      return this._currentTime;
    }

    set currentTime(val: number) {
      this._currentTime = val;
      this.currentTimeWrites.push(val);
    }

    canPlayType(mime: string) {
      return mime === 'audio/mpeg' ? 'probably' : '';
    }

    play = vi.fn(() => (playImpl ? playImpl() : Promise.resolve()));
    pause = vi.fn();

    constructor() {
      instances.push(this as unknown as MockAudioInstance);
    }
  }

  vi.stubGlobal('Audio', MockAudio);
  return { instances };
}

function createSwHarness() {
  const store = new Map<string, Map<string, Response>>();
  const listeners = new Map<string, (event: unknown) => void>();
  const swPath = path.resolve(process.cwd(), 'public', 'sw.js');
  const swCode = fs
    .readFileSync(swPath, 'utf8')
    .replaceAll('__BUILD_CACHE_VERSION__', 'wave90test01');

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
        let bucket = store.get(name);
        if (!bucket) {
          bucket = new Map();
          store.set(name, bucket);
        }
        return {
          async put(req: Request | string, res: Response) {
            bucket.set(typeof req === 'string' ? req : new URL(req.url).pathname, res);
          },
          async match(req: Request | string) {
            return bucket.get(typeof req === 'string' ? req : new URL(req.url).pathname);
          },
          async keys() {
            return [...bucket.keys()];
          },
          async delete(req: Request | string) {
            return bucket.delete(typeof req === 'string' ? req : new URL(req.url).pathname);
          },
        };
      },
      async keys() {
        return [...store.keys()];
      },
      async delete(name: string) {
        return store.delete(name);
      },
    },
    fetch: async () => new Response(new Uint8Array([1, 2, 3, 4]), { status: 200 }),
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

  return { store, dispatchActivate };
}

function AudioTourHarness({
  ctxBox,
}: {
  ctxBox: { current: ReturnType<typeof useAudioTour> | null };
}) {
  ctxBox.current = useAudioTour();
  return null;
}

afterEach(() => {
  window.localStorage.clear();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('Wave 90 — Edge Neural British Voices, v4 SW Cache Busting & Playback Hardening', () => {
  it('purges v1, v2, and v3 audio caches on SW activate while preserving bucknall-archive-audio-v4', async () => {
    const harness = createSwHarness();
    harness.store.set(
      'bucknall-archive-audio-v1',
      new Map([['/audio/male/a.mp3', new Response()]])
    );
    harness.store.set(
      'bucknall-archive-audio-v2',
      new Map([['/audio/male/a.mp3?v=2', new Response()]])
    );
    harness.store.set(
      'bucknall-archive-audio-v3',
      new Map([['/audio/male/a.mp3?v=2', new Response()]])
    );
    harness.store.set(
      'bucknall-archive-audio-v4',
      new Map([['/audio/male/a.mp3?v=3', new Response()]])
    );

    await harness.dispatchActivate();

    expect(harness.store.has('bucknall-archive-audio-v1')).toBe(false);
    expect(harness.store.has('bucknall-archive-audio-v2')).toBe(false);
    expect(harness.store.has('bucknall-archive-audio-v3')).toBe(false);
    expect(harness.store.has('bucknall-archive-audio-v4')).toBe(true);
  });

  it('publishes v3 audioManifest with edge-tts Ryan and Sonia voices', () => {
    expect(audioManifest.version).toBe(3);
    expect(audioManifest.voices.male).toEqual({
      id: 'male',
      label: 'British Male (Ryan)',
      engine: 'edge-tts:en-GB-RyanNeural',
    });
    expect(audioManifest.voices.female).toEqual({
      id: 'female',
      label: 'British Female (Sonia)',
      engine: 'edge-tts:en-GB-SoniaNeural',
    });
  });

  it('blocks playStory, playStoryById, playGuidedStop, and speechSynthesis fallback when AUDIO_NARRATION_ENABLED is false', async () => {
    const { instances } = createMockAudioHarness();
    const speakSpy = vi.fn();
    vi.stubGlobal('speechSynthesis', {
      speak: speakSpy,
      cancel: vi.fn(),
      getVoices: () => [],
    });
    vi.stubGlobal(
      'SpeechSynthesisUtterance',
      class {
        text: string;
        constructor(t: string) {
          this.text = t;
        }
      }
    );

    const ctxBox: { current: ReturnType<typeof useAudioTour> | null } = { current: null };

    render(
      <AudioTourProvider>
        <AudioTourHarness ctxBox={ctxBox} />
      </AudioTourProvider>
    );

    const story = ENRICHED_LOCAL_STORIES[0];
    expect(ctxBox.current?.speechAvailable).toBe(false);

    act(() => {
      ctxBox.current?.playStory(story, [story.id], 2);
    });
    const startedById = await ctxBox.current?.playStoryById(story.id, [story.id]);
    const startedGuided = await ctxBox.current?.playGuidedStop('chronological-era', 'stop-1');

    expect(startedById).toBe(false);
    expect(startedGuided).toBe(false);
    expect(ctxBox.current?.isPlaying).toBe(false);
    expect(instances.filter((inst) => inst.src.length > 0)).toHaveLength(0);
    expect(speakSpy).not.toHaveBeenCalled();
  });
});
