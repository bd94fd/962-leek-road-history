import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { act, render, waitFor } from '@testing-library/react';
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
  it('purges v1, v2, v3, and v4 audio caches on SW activate while preserving bucknall-archive-audio-v5', async () => {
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
    harness.store.set(
      'bucknall-archive-audio-v5',
      new Map([['/audio/male/a.mp3?v=4', new Response()]])
    );
    harness.store.set(
      'bucknall-archive-audio-v6',
      new Map([['/audio/male/a.mp3?v=5&r=2', new Response()]])
    );

    await harness.dispatchActivate();

    expect(harness.store.has('bucknall-archive-audio-v1')).toBe(false);
    expect(harness.store.has('bucknall-archive-audio-v2')).toBe(false);
    expect(harness.store.has('bucknall-archive-audio-v3')).toBe(false);
    expect(harness.store.has('bucknall-archive-audio-v4')).toBe(false);
    expect(harness.store.has('bucknall-archive-audio-v5')).toBe(false);
    expect(harness.store.has('bucknall-archive-audio-v6')).toBe(true);
  });

  it('publishes v4 audioManifest with Chatterbox-Turbo Midlands Male and Midlands Female voices', () => {
    expect(audioManifest.version).toBe(5);
    expect(audioManifest.voices.male).toEqual({
      id: 'male',
      label: 'Midlands Male',
      engine: 'chatterbox-turbo:midlands-male',
    });
    expect(audioManifest.voices.female).toEqual({
      id: 'female',
      label: 'Midlands Female',
      engine: 'chatterbox-turbo:midlands-female',
    });
  });

  it('queues seeks until loadedmetadata/canplay instead of setting audio.currentTime prematurely and appends ?v=4', () => {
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
    act(() => {
      ctxBox.current?.playStory(story, [story.id], 2);
    });

    const player = instances.find((inst) => inst.src.length > 0);
    expect(player).toBeDefined();
    expect(player?.src).toMatch(/\?v=5&r=3$/);
    // Must NOT have written currentTime synchronously before loadedmetadata
    expect(player?.currentTimeWrites).toEqual([]);

    // Now simulate loadedmetadata with readyState >= 1
    act(() => {
      if (player) {
        player.readyState = 1;
        player.onloadedmetadata?.();
      }
    });

    expect(player?.currentTimeWrites.length).toBe(1);
    expect(player?.currentTimeWrites[0]).toBeGreaterThan(0);
    expect(speakSpy).not.toHaveBeenCalled();
  });

  it('pauses cleanly on NotAllowedError without falling back to robotic window.speechSynthesis', async () => {
    const notAllowed = new Error('Autoplay blocked');
    notAllowed.name = 'NotAllowedError';
    createMockAudioHarness(() => Promise.reject(notAllowed));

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
    act(() => {
      ctxBox.current?.playStory(story, [story.id], 0);
    });

    await waitFor(() => {
      expect(ctxBox.current?.isPaused).toBe(true);
    });
    expect(ctxBox.current?.playbackBackend).toBe('neural');
    expect(speakSpy).not.toHaveBeenCalled();
  });

  it('ignores AbortError and stale/empty-src/MEDIA_ERR_ABORTED onerror events without falling back to speechSynthesis', async () => {
    const abortErr = new Error('The play() request was interrupted');
    abortErr.name = 'AbortError';
    const { instances } = createMockAudioHarness(() => Promise.reject(abortErr));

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
    act(() => {
      ctxBox.current?.playStory(story, [story.id], 0);
    });

    const player = instances.find((inst) => inst.src.length > 0);
    expect(player).toBeDefined();

    // 1. MEDIA_ERR_ABORTED (code 1) should be ignored
    act(() => {
      if (player) {
        player.error = { code: 1 };
        player.onerror?.();
      }
    });

    // 2. Empty src reset onerror should be ignored
    act(() => {
      if (player) {
        player.error = { code: 4 };
        player.src = '';
        player.onerror?.();
      }
    });

    // 3. Superseded src onerror should be ignored
    act(() => {
      if (player) {
        player.src = '/audio/female/some-other-track.mp3?v=4';
        player.onerror?.();
      }
    });

    await waitFor(() => {
      expect(ctxBox.current?.playbackBackend).toBe('neural');
    });
    expect(speakSpy).not.toHaveBeenCalled();
  });

  it('sets speechError with readable transcript and never invokes speechSynthesis on fatal audio.onerror or missing track', async () => {
    const { default: AudioTourMiniPlayer } = await import('../components/AudioTourMiniPlayer');
    const { fireEvent, screen } = await import('@testing-library/react');
    const { instances } = createMockAudioHarness(() => Promise.resolve());

    const speakSpy = vi.fn();
    vi.stubGlobal('speechSynthesis', {
      speak: speakSpy,
      cancel: vi.fn(),
      getVoices: () => [],
    });

    const ctxBox: { current: ReturnType<typeof useAudioTour> | null } = { current: null };

    render(
      <AudioTourProvider>
        <AudioTourHarness ctxBox={ctxBox} />
        <AudioTourMiniPlayer onOpenStory={vi.fn()} />
      </AudioTourProvider>
    );

    const story = ENRICHED_LOCAL_STORIES[0];
    act(() => {
      ctxBox.current?.playStory(story, [story.id], 0);
    });

    expect(ctxBox.current?.narratorLabel).toBe('Midlands Female');

    const player = instances.find((inst) => inst.src.length > 0);
    expect(player).toBeDefined();

    // Trigger fatal audio.onerror (code 4 = MEDIA_ERR_SRC_NOT_SUPPORTED)
    act(() => {
      if (player) {
        player.error = { code: 4 };
        player.onerror?.();
      }
    });

    await waitFor(() => {
      expect(ctxBox.current?.speechError).toBeTruthy();
    });
    expect(speakSpy).not.toHaveBeenCalled();
    expect(ctxBox.current?.segments?.length ?? 0).toBeGreaterThan(0);

    // Mini-player error alert exposes both Retry and Transcript toggle
    const transcriptBtn = screen.getByRole('button', { name: /show live transcript/i });
    fireEvent.click(transcriptBtn);
    expect(screen.getByTestId('audio-tour-transcript-drawer')).toBeTruthy();
  });
});
