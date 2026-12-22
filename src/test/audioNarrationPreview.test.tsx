import fs from 'node:fs';
import path from 'node:path';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from '../App';
import { AUDIO_NARRATION_ENABLED } from '../constants/featureFlags';
import audioManifest from '../data/audioManifest.json';
import audioNarrationScripts from '../data/audioNarrationScripts.json';
import { ENRICHED_LOCAL_STORIES } from '../data/localStories';
import { GUIDED_TOURS } from '../data/mapData';

afterEach(() => {
  window.localStorage.clear();
  window.history.replaceState(null, '', '/');
  vi.restoreAllMocks();
});

describe('British Midlands Audio Narration Rollout — Live Controls, Voices & 102 Manifest MP3s', () => {
  it('enables AUDIO_NARRATION_ENABLED, publishes Midlands Male & Female voices, and ships all 102 non-empty MP3s on disk', () => {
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
    expect(expectedTrackKeys).toHaveLength(51);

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

    expect(mp3Count).toBe(102);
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

      // Map guided tour Listen button is visible
      window.history.replaceState(null, '', '/#tab=map&tour=chronological-era&tourStep=1');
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
