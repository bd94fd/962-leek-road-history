import fs from 'node:fs';
import path from 'node:path';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from '../App';
import { AUDIO_NARRATION_ENABLED } from '../constants/featureFlags';
import { AUDIO_TOUR_STORAGE_KEY } from '../contexts/audioTourTypes';
import { isAudioPreviewHash } from '../utils/hashState';

const EXPECTED_PREVIEW_MP3S = [
  'steam-trains-midlands-male.mp3',
  'steam-trains-midlands-female.mp3',
  'when-bombs-fell-1942-midlands-male.mp3',
  'when-bombs-fell-1942-midlands-female.mp3',
  'steam-trains-stuart-bell.mp3',
  'steam-trains-caro-davy.mp3',
  'when-bombs-fell-1942-stuart-bell.mp3',
  'when-bombs-fell-1942-caro-davy.mp3',
] as const;

afterEach(() => {
  window.localStorage.clear();
  window.history.replaceState(null, '', '/');
  vi.restoreAllMocks();
});

describe('Audio Narration Overhaul — Feature Flag & Unlisted #/audio-preview Route', () => {
  it('sets AUDIO_NARRATION_ENABLED to false and ships all 8 non-empty preview MP3s on disk', () => {
    expect(AUDIO_NARRATION_ENABLED).toBe(false);

    const previewDir = path.resolve(process.cwd(), 'public', 'audio', 'preview');
    for (const fileName of EXPECTED_PREVIEW_MP3S) {
      const fullPath = path.join(previewDir, fileName);
      expect(fs.existsSync(fullPath), `Missing ${fileName}`).toBe(true);
      const sizeBytes = fs.statSync(fullPath).size;
      expect(sizeBytes, `${fileName} should be a full continuous MP3`).toBeGreaterThan(100_000);
    }
  });

  it('recognizes #/audio-preview hash variants via isAudioPreviewHash', () => {
    expect(isAudioPreviewHash('#/audio-preview')).toBe(true);
    expect(isAudioPreviewHash('#/audio-preview/')).toBe(true);
    expect(isAudioPreviewHash('#audio-preview')).toBe(true);
    expect(isAudioPreviewHash('#/AUDIO-PREVIEW?ref=test')).toBe(true);
    expect(isAudioPreviewHash('#tab=explore')).toBe(false);
    expect(isAudioPreviewHash('')).toBe(false);
  });

  it('hides all legacy main-site audio controls and never links #/audio-preview in main navigation or footer', async () => {
    // Seed persisted legacy audio tour state to confirm AudioTourShellProvider does not hydrate or show mini-player
    window.localStorage.setItem(
      AUDIO_TOUR_STORAGE_KEY,
      JSON.stringify({
        version: 1,
        prefs: {
          speechRate: 1,
          autoAdvance: true,
          narratorVoice: 'female',
          preferredVoiceURI: null,
        },
        session: {
          kind: 'story',
          storyId: 'steam-trains-down-the-road',
          queueStoryIds: ['steam-trains-down-the-road'],
          segmentIndex: 0,
        },
      })
    );

    const user = userEvent.setup();
    const { container } = render(<App />);

    // Wait for Explore below-fold to mount
    const readBtns = await screen.findAllByRole('button', { name: /Read story/i });
    expect(readBtns.length).toBeGreaterThan(0);

    // No Start Audio Tour buttons or Mini-Player on main site
    expect(screen.queryByTestId('quick-start-audio-tour')).toBeNull();
    expect(screen.queryByTestId('audio-tour-mini-player')).toBeNull();
    expect(screen.queryByRole('button', { name: /Start Audio Tour/i })).toBeNull();

    // Unlisted route must NOT appear in main navigation, footer, or anywhere on main site
    expect(container.innerHTML).not.toContain('audio-preview');

    // Opening a story hides Listen Together and paragraph listen buttons
    await user.click(readBtns[0]);
    const dialog = await screen.findByRole('dialog');
    expect(
      within(dialog).queryByRole('region', { name: 'Listen Together read-aloud player' })
    ).toBeNull();
    expect(within(dialog).queryByRole('button', { name: /Play read-aloud/i })).toBeNull();
    expect(within(dialog).queryByRole('button', { name: /Read aloud from paragraph/i })).toBeNull();
  });

  it('renders the unlisted #/audio-preview route with both stories, featured Midlands voices above earlier comparison tracks, Bucknall transcripts, mutual pause, and Back to main archive', async () => {
    window.history.replaceState(null, '', '/#/audio-preview');
    const user = userEvent.setup();
    render(<App />);

    const page = await screen.findByTestId('audio-preview-page');
    expect(page).toBeTruthy();

    // Both stories are shown
    expect(
      screen.getByRole('heading', { level: 2, name: 'When Steam Trains Stopped Down the Road' })
    ).toBeTruthy();
    expect(
      screen.getByRole('heading', {
        level: 2,
        name: 'When a Wartime Bomb Fell Behind Heath House Lane',
      })
    ).toBeTruthy();

    // Featured Midlands voices appear above earlier comparison tracks on each story card
    for (const storyId of ['steam-trains-down-the-road', 'when-bombs-fell-1942']) {
      const featured = screen.getByTestId(`audio-preview-featured-${storyId}`);
      const comparison = screen.getByTestId(`audio-preview-comparison-${storyId}`);
      expect(
        Boolean(featured.compareDocumentPosition(comparison) & Node.DOCUMENT_POSITION_FOLLOWING),
        `Featured Midlands section should precede comparison section for ${storyId}`
      ).toBe(true);
      expect(within(featured).getByText('Midlands Male')).toBeTruthy();
      expect(within(featured).getByText('Midlands Female')).toBeTruthy();
      expect(within(comparison).getByText('Stuart Bell')).toBeTruthy();
      expect(within(comparison).getByText('Caro Davy')).toBeTruthy();
    }

    // All 8 native <audio controls> players exist with expected preview MP3 paths
    const audioEls = Array.from(page.querySelectorAll('audio'));
    expect(audioEls).toHaveLength(8);
    for (const fileName of EXPECTED_PREVIEW_MP3S) {
      const match = audioEls.find((el) =>
        el.getAttribute('src')?.endsWith(`/audio/preview/${fileName}`)
      );
      expect(match, `Expected <audio> for ${fileName}`).toBeTruthy();
      expect(match?.hasAttribute('controls')).toBe(true);
    }

    // Playing a second track (including across featured and comparison tracks) pauses the first track if playing
    const pauseSpy = vi.spyOn(audioEls[0], 'pause').mockImplementation(() => {});
    Object.defineProperty(audioEls[0], 'paused', { configurable: true, get: () => false });
    fireEvent.play(audioEls[2]);
    expect(pauseSpy).toHaveBeenCalledTimes(1);

    // Collapsible read-along transcript uses proper "Bucknall" spelling (never "Bucknel")
    const transcriptBtns = screen.getAllByRole('button', { name: /Show read-along transcript/i });
    expect(transcriptBtns).toHaveLength(2);
    await user.click(transcriptBtns[0]);
    expect(page.textContent).toContain('Bucknall and Northwood Station');
    expect(page.textContent).not.toContain('Bucknel');

    await user.click(transcriptBtns[1]);
    expect(page.textContent).toContain("Bucknall's doorstep");
    expect(page.textContent).not.toContain('Bucknel');

    // Clicking "Back to main archive" returns to the main Stories view cleanly
    await user.click(screen.getByRole('button', { name: /Back to main archive/i }));
    await waitFor(() => {
      expect(screen.queryByTestId('audio-preview-page')).toBeNull();
      expect(screen.getByTestId('explore-stories-hero')).toBeTruthy();
    });
  });
});
