import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  type createLeafletMockState,
  resetLeafletMockState,
} from '../components/HistoricMapTab.testUtils';

const leafletMockState = vi.hoisted(() => ({
  state: null as ReturnType<typeof createLeafletMockState> | null,
}));

vi.mock('leaflet', async () => {
  const { createLeafletMockState: createState, createLeafletModuleMock: createModule } =
    await import('../components/HistoricMapTab.testUtils');
  const state = createState();
  leafletMockState.state = state;
  return createModule(state);
});

import App from '../App';
import { AUDIO_NARRATION_ENABLED } from '../constants/featureFlags';
import audioManifest from '../data/audioManifest.json';
import audioNarrationScripts from '../data/audioNarrationScripts.json';
import { ENRICHED_LOCAL_STORIES } from '../data/localStories';
import { GUIDED_TOURS } from '../data/mapData';

const CHECK_ASSETS_URL = pathToFileURL(
  path.resolve(process.cwd(), 'scripts', 'check-assets.mjs')
).href;

async function loadCheckAssets() {
  return (await import(CHECK_ASSETS_URL)) as {
    CHATTERBOX_PROVENANCE_TAGS: Record<'male' | 'female', string>;
    GRANDFATHERED_SPEECH_HYGIENE_TRACKS: Set<string>;
    inspectMp3Buffer: (buf: Buffer) => {
      durationSec: number;
      sampleRate: number | null;
      bitrate: number | null;
      isMono: boolean | null;
      foreignEncoder: string | null;
      provenanceTag: string | null;
    } | null;
    validateAudioManifest: (opts: {
      audioManifestPath: string;
      publicAudioDir: string;
      audioNarrationScriptsPath?: string | null;
      addError: (msg: string) => void;
    }) => void;
    validateAudioNarrationScriptHygiene: (opts: {
      trackId: string;
      segments: string[];
      addError: (msg: string) => void;
      allowlist?: Set<string>;
      maxSentenceWords?: number;
    }) => void;
  };
}

/** Build a minimal synthetic valid MPEG-2 Layer 3 MP3 buffer for offline fixture tests. */
function buildSyntheticMp3({
  frames = 120,
  sampleRate = 24000,
  bitrateKbps = 64,
  mono = true,
  comment = '',
  encoderTag = 'Lavf60.16.100',
}: {
  frames?: number;
  sampleRate?: number;
  bitrateKbps?: number;
  mono?: boolean;
  comment?: string;
  encoderTag?: string;
} = {}): Buffer {
  const metaText = `${encoderTag} ${comment}`.trim();
  const metaBytes = Buffer.from(metaText, 'latin1');
  const id3Size = metaBytes.length;
  const id3Header = Buffer.alloc(10);
  id3Header.write('ID3', 0, 'latin1');
  id3Header[3] = 3; // ID3v2.3
  id3Header[6] = (id3Size >> 21) & 0x7f;
  id3Header[7] = (id3Size >> 14) & 0x7f;
  id3Header[8] = (id3Size >> 7) & 0x7f;
  id3Header[9] = id3Size & 0x7f;

  // MPEG-2 Layer 3: versionBits = 2 (0b10), layerBits = 1 (0b01) -> byte1 = 0xf3
  const bitratesV2 = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160, 0];
  const ratesV2 = [22050, 24000, 16000, 0];
  const brIdx = bitratesV2.indexOf(bitrateKbps);
  const srIdx = ratesV2.indexOf(sampleRate);
  if (brIdx < 1 || srIdx < 0) {
    throw new Error(`Unsupported synthetic MP3 params: ${sampleRate}Hz ${bitrateKbps}kbps`);
  }
  const frameLen = Math.floor(((576 / 8) * (bitrateKbps * 1000)) / sampleRate);
  const frame = Buffer.alloc(frameLen);
  frame[0] = 0xff;
  frame[1] = 0xf3;
  frame[2] = (brIdx << 4) | (srIdx << 2);
  frame[3] = mono ? 0xc0 : 0x00;

  return Buffer.concat([id3Header, metaBytes, ...Array.from({ length: frames }, () => frame)]);
}

afterEach(() => {
  window.localStorage.clear();
  window.history.replaceState(null, '', '/');
  if (leafletMockState.state) {
    resetLeafletMockState(leafletMockState.state);
  }
  vi.restoreAllMocks();
});

describe('British Midlands Audio Narration Rollout — Live Controls, Voices & Manifest MP3s', () => {
  it('enables AUDIO_NARRATION_ENABLED, publishes Midlands Male & Female voices, and ships all non-empty MP3s on disk', () => {
    expect(AUDIO_NARRATION_ENABLED).toBe(true);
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

    const expectedTrackKeys = [
      ...ENRICHED_LOCAL_STORIES.map((story) => `story:${story.id}`),
      ...GUIDED_TOURS.flatMap((tour) => tour.stops.map((stop) => `guided:${tour.id}:${stop.id}`)),
    ];
    const guidedStopCount = GUIDED_TOURS.reduce((sum, tour) => sum + tour.stops.length, 0);
    expect(expectedTrackKeys).toHaveLength(ENRICHED_LOCAL_STORIES.length + guidedStopCount);
    expect(expectedTrackKeys.length).toBeGreaterThanOrEqual(62);

    const tracks = audioManifest.tracks as Record<
      string,
      Record<
        'male' | 'female',
        { src: string; durationSec: number; segments: { startSec: number; endSec: number }[] }
      >
    >;
    const scripts = audioNarrationScripts.tracks as Record<
      string,
      { slug: string; segments: string[] }
    >;

    const publicDir = path.resolve(process.cwd(), 'public');
    let mp3Count = 0;

    for (const key of expectedTrackKeys) {
      expect(scripts[key], `Missing spoken-first script for ${key}`).toBeDefined();
      expect(scripts[key].segments.length).toBeGreaterThanOrEqual(3);
      for (const seg of scripts[key].segments) {
        expect(seg).not.toMatch(/^(Quick fact:|Look for this today:|Why it matters:)/i);
        expect(seg).not.toMatch(/\(Ref\.|NHLE\s+\d|Past Track\s+\d/i);
      }

      const entry = tracks[key];
      expect(entry, `Missing audioManifest entry for ${key}`).toBeDefined();
      for (const voice of ['male', 'female'] as const) {
        const track = entry[voice];
        expect(track.src).toMatch(/^\/audio\/(male|female)\/.+\.mp3$/);
        expect(track.durationSec).toBeGreaterThan(5);
        expect(track.segments).toHaveLength(scripts[key].segments.length);
        const fullPath = path.join(publicDir, track.src.replace(/^\//, ''));
        expect(fs.existsSync(fullPath), `Missing MP3 on disk: ${track.src}`).toBe(true);
        expect(fs.statSync(fullPath).size, `Empty MP3 on disk: ${track.src}`).toBeGreaterThan(
          50_000
        );
        mp3Count += 1;
      }
    }

    expect(mp3Count).toBe(expectedTrackKeys.length * 2);
    expect(mp3Count).toBeGreaterThanOrEqual(124);
    // Temporary preview directory has been cleanly removed
    expect(fs.existsSync(path.join(publicDir, 'audio', 'preview'))).toBe(false);
  });

  it('shows Listen controls on Stories and Map and switches between Midlands Female and Midlands Male voices', async () => {
    const canPlayTypeSpy = vi
      .spyOn(HTMLMediaElement.prototype, 'canPlayType')
      .mockImplementation(() => 'probably');
    const audioPlaySpy = vi
      .spyOn(HTMLMediaElement.prototype, 'play')
      .mockImplementation(() => Promise.resolve());

    try {
      const user = userEvent.setup();
      render(<App />);

      // Stories Listen controls are visible
      const readBtns = await screen.findAllByRole('button', { name: /Read story/i });
      expect(readBtns.length).toBeGreaterThan(0);

      await user.click(readBtns[0]);
      const dialog = await screen.findByRole('dialog');
      const playBtn = within(dialog).getByRole('button', { name: /Play read-aloud/i });
      await user.click(playBtn);

      await waitFor(() => {
        expect(audioPlaySpy).toHaveBeenCalled();
      });

      await user.click(within(dialog).getByRole('button', { name: 'Close story' }));

      // Mini-player displays Midlands Female and switches cleanly to Midlands Male
      const miniPlayer = await screen.findByTestId('audio-tour-mini-player');
      expect(miniPlayer.textContent).toContain('Midlands Female');

      const maleBtn = within(miniPlayer).getByRole('button', { name: 'Midlands Male narrator' });
      await user.click(maleBtn);
      await waitFor(() => {
        expect(maleBtn.getAttribute('aria-pressed')).toBe('true');
        expect(miniPlayer.textContent).toContain('Midlands Male');
      });

      const femaleBtn = within(miniPlayer).getByRole('button', {
        name: 'Midlands Female narrator',
      });
      await user.click(femaleBtn);
      await waitFor(() => {
        expect(femaleBtn.getAttribute('aria-pressed')).toBe('true');
        expect(miniPlayer.textContent).toContain('Midlands Female');
      });

      await user.click(within(miniPlayer).getByRole('button', { name: 'Stop audio tour' }));
      await waitFor(() => {
        expect(screen.queryByTestId('audio-tour-mini-player')).toBeNull();
      });

      // Map guided tour Listen button is visible in private-962 session
      window.history.replaceState(
        null,
        '',
        '/?view=private-962#tab=map&tour=chronological-era&tourStep=1'
      );
      window.dispatchEvent(new HashChangeEvent('hashchange'));
      const mapListenBtn = await screen.findByTestId(
        'guided-tour-listen-btn',
        {},
        { timeout: 5000 }
      );
      expect(mapListenBtn).toBeTruthy();
    } finally {
      canPlayTypeSpy.mockRestore();
      audioPlaySpy.mockRestore();
    }
  });
});

describe('Offline CI Audio QA Gates — Provenance, Revisions, Pauses & Speech Hygiene', () => {
  it('enforces concise spoken-first speech hygiene across all story scripts with zero allowlist', async () => {
    const { GRANDFATHERED_SPEECH_HYGIENE_TRACKS, validateAudioNarrationScriptHygiene } =
      await loadCheckAssets();
    expect(GRANDFATHERED_SPEECH_HYGIENE_TRACKS.size).toBe(0);

    const scripts = audioNarrationScripts.tracks as Record<
      string,
      { slug: string; segments: string[] }
    >;
    const storyTrackKeys = ENRICHED_LOCAL_STORIES.map((story) => `story:${story.id}`);
    expect(storyTrackKeys).toHaveLength(ENRICHED_LOCAL_STORIES.length);
    expect(storyTrackKeys.length).toBeGreaterThanOrEqual(50);

    const errors: string[] = [];
    for (const trackId of storyTrackKeys) {
      const spec = scripts[trackId];
      expect(spec, `Missing narration script for ${trackId}`).toBeDefined();
      validateAudioNarrationScriptHygiene({
        trackId,
        segments: spec.segments,
        addError: (msg: string) => errors.push(msg),
        allowlist: GRANDFATHERED_SPEECH_HYGIENE_TRACKS,
      });
    }
    expect(errors).toEqual([]);

    // All stories strictly enforce <= 35 words per sentence with zero allowlist
    const strictErrors: string[] = [];
    for (const trackId of storyTrackKeys) {
      validateAudioNarrationScriptHygiene({
        trackId,
        segments: scripts[trackId].segments,
        addError: (msg: string) => strictErrors.push(msg),
        allowlist: new Set(),
        maxSentenceWords: 35,
      });
    }
    expect(strictErrors).toEqual([]);
  });

  it('rejects speech-hygiene regressions on new or edited story scripts', async () => {
    const { validateAudioNarrationScriptHygiene } = await loadCheckAssets();
    const errors: string[] = [];
    validateAudioNarrationScriptHygiene({
      trackId: 'story:new-fixture-story',
      segments: [
        'Test Story Title.',
        "Number 962's history in Bucknall-cum-Bagnall remains unproven pending checks by Thomas W. Twyford.",
        `${Array.from({ length: 48 }, (_, i) => `word${i}`).join(' ')}.`,
      ],
      addError: (msg: string) => errors.push(msg),
      allowlist: new Set(),
    });

    expect(errors.some((e) => e.includes('raw archival disclaimer'))).toBe(true);
    expect(errors.some((e) => e.includes('raw Latin "-cum-"'))).toBe(true);
    expect(errors.some((e) => e.includes('numeric possessive "962\'s"'))).toBe(true);
    expect(errors.some((e) => e.includes('middle-initial period "W. Twyford"'))).toBe(true);
    expect(errors.some((e) => e.includes('overlong spoken sentence'))).toBe(true);
  });

  it('rejects missing revision, zero-pause concatenation, non-canonical MP3s, foreign encoders, and missing provenance tags', async () => {
    const { CHATTERBOX_PROVENANCE_TAGS, inspectMp3Buffer, validateAudioManifest } =
      await loadCheckAssets();
    const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'leek962-audio-qa-'));
    try {
      const audioDir = path.join(tmpRoot, 'audio');
      fs.mkdirSync(path.join(audioDir, 'male'), { recursive: true });
      fs.mkdirSync(path.join(audioDir, 'female'), { recursive: true });

      const validMaleBuf = buildSyntheticMp3({
        frames: 250,
        comment: CHATTERBOX_PROVENANCE_TAGS.male,
      });
      const validFemaleBuf = buildSyntheticMp3({
        frames: 250,
        comment: CHATTERBOX_PROVENANCE_TAGS.female,
      });
      const validDur = Number((inspectMp3Buffer(validMaleBuf)?.durationSec ?? 6).toFixed(2));

      // 1. Valid new track passes with zero errors
      fs.writeFileSync(path.join(audioDir, 'male', 'story-fixture-ok.mp3'), validMaleBuf);
      fs.writeFileSync(path.join(audioDir, 'female', 'story-fixture-ok.mp3'), validFemaleBuf);
      const okManifestPath = path.join(tmpRoot, 'manifest-ok.json');
      const okScriptsPath = path.join(tmpRoot, 'scripts-ok.json');
      fs.writeFileSync(
        okScriptsPath,
        JSON.stringify({
          version: 1,
          tracks: {
            'story:fixture-ok': {
              slug: 'story-fixture-ok',
              segments: ['Fixture Title.', 'First clean paragraph.', 'Second clean paragraph.'],
            },
          },
        })
      );
      fs.writeFileSync(
        okManifestPath,
        JSON.stringify({
          version: 5,
          tracks: {
            'story:fixture-ok': {
              male: {
                src: '/audio/male/story-fixture-ok.mp3',
                durationSec: validDur,
                revision: 2,
                segments: [
                  { startSec: 0, endSec: 1.5 },
                  { startSec: 2.1, endSec: 3.8 },
                  { startSec: 4.22, endSec: validDur },
                ],
              },
              female: {
                src: '/audio/female/story-fixture-ok.mp3',
                durationSec: validDur,
                revision: 2,
                segments: [
                  { startSec: 0, endSec: 1.5 },
                  { startSec: 2.1, endSec: 3.8 },
                  { startSec: 4.22, endSec: validDur },
                ],
              },
            },
          },
        })
      );

      const okErrors: string[] = [];
      validateAudioManifest({
        audioManifestPath: okManifestPath,
        publicAudioDir: audioDir,
        audioNarrationScriptsPath: okScriptsPath,
        addError: (msg: string) => okErrors.push(msg),
      });
      expect(okErrors).toEqual([]);

      // 2. Bad track triggers missing revision, zero-pause, foreign encoder, non-canonical stereo, and missing provenance
      const badMaleBuf = buildSyntheticMp3({
        frames: 250,
        encoderTag: 'Lavf63.1.102 LAME4.1',
        comment: '',
      });
      const badFemaleBuf = buildSyntheticMp3({
        frames: 250,
        mono: false,
        bitrateKbps: 128,
        comment: '',
      });
      fs.writeFileSync(path.join(audioDir, 'male', 'story-fixture-bad.mp3'), badMaleBuf);
      fs.writeFileSync(path.join(audioDir, 'female', 'story-fixture-bad.mp3'), badFemaleBuf);

      const badManifestPath = path.join(tmpRoot, 'manifest-bad.json');
      const badScriptsPath = path.join(tmpRoot, 'scripts-bad.json');
      fs.writeFileSync(
        badScriptsPath,
        JSON.stringify({
          version: 1,
          tracks: {
            'story:fixture-ok': {
              slug: 'story-fixture-ok',
              segments: ['Fixture Title.', 'First clean paragraph.', 'Second clean paragraph.'],
            },
            'story:fixture-bad': {
              slug: 'story-fixture-bad',
              segments: ['Bad Title.', 'Verified city archives list this.', 'Final paragraph.'],
            },
          },
        })
      );
      fs.writeFileSync(
        badManifestPath,
        JSON.stringify({
          version: 5,
          tracks: {
            'story:fixture-ok': JSON.parse(fs.readFileSync(okManifestPath, 'utf8')).tracks[
              'story:fixture-ok'
            ],
            'story:fixture-bad': {
              male: {
                src: '/audio/male/story-fixture-bad.mp3',
                durationSec: validDur,
                segments: [
                  { startSec: 0, endSec: 2.0 },
                  { startSec: 2.0, endSec: 4.0 },
                  { startSec: 4.0, endSec: validDur },
                ],
              },
              female: {
                src: '/audio/female/story-fixture-bad.mp3',
                durationSec: validDur,
                segments: [
                  { startSec: 0, endSec: 2.0 },
                  { startSec: 2.0, endSec: 4.0 },
                  { startSec: 4.0, endSec: validDur },
                ],
              },
            },
          },
        })
      );

      const badErrors: string[] = [];
      validateAudioManifest({
        audioManifestPath: badManifestPath,
        publicAudioDir: audioDir,
        audioNarrationScriptsPath: badScriptsPath,
        addError: (msg: string) => badErrors.push(msg),
      });

      expect(badErrors.some((e) => e.includes('revision must be a positive integer'))).toBe(true);
      expect(badErrors.some((e) => e.includes('missing documentary inter-segment pause'))).toBe(
        true
      );
      expect(badErrors.some((e) => e.includes('rejected foreign non-Chatterbox encoder'))).toBe(
        true
      );
      expect(badErrors.some((e) => e.includes('non-canonical MP3 format'))).toBe(true);
      expect(badErrors.some((e) => e.includes('missing Chatterbox-Turbo v5 provenance tag'))).toBe(
        true
      );
      expect(badErrors.some((e) => e.includes('raw archival disclaimer'))).toBe(true);
    } finally {
      fs.rmSync(tmpRoot, { recursive: true, force: true });
    }
  });
});
