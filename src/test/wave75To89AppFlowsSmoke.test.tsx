import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('leaflet', async () => {
  const { createLeafletMockState, createLeafletModuleMock } = await import(
    '../components/HistoricMapTab.testUtils'
  );
  return createLeafletModuleMock(createLeafletMockState());
});

import App from '../App';

describe('Wave 75–89 — End-to-end <App /> smoke flows', () => {
  beforeEach(() => {
    window.history.replaceState(null, '', '/');
    localStorage.clear();
  });

  it('supports Tap & See map controls and Era & Fade disclosure in Story-Year Map', async () => {
    window.history.replaceState(null, '', '/#tab=map');
    const user = userEvent.setup();
    render(<App />);

    const map1900Btn = await screen.findByRole('button', { name: '1900 Map' }, { timeout: 5000 });
    const todayBtn = screen.getByRole('button', { name: 'Today' });
    const eraFadeBtn = screen.getByRole('button', { name: /Era & Fade/i });

    expect(map1900Btn.getAttribute('aria-pressed')).toBe('true');
    expect(eraFadeBtn.getAttribute('aria-expanded')).toBe('false');

    // Tap & See toggle: switch to Today
    await user.click(todayBtn);
    expect(todayBtn.getAttribute('aria-pressed')).toBe('true');
    expect(map1900Btn.getAttribute('aria-pressed')).toBe('false');

    // Expand Era & Fade controls
    await user.click(eraFadeBtn);
    expect(eraFadeBtn.getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByTestId('map-dual-layer-bar')).toBeTruthy();
  });

  it('switches Midlands neural narrator voices (Female <-> Male) and scrubs AudioTourMiniPlayer timeline', async () => {
    const canPlayTypeSpy = vi
      .spyOn(HTMLMediaElement.prototype, 'canPlayType')
      .mockImplementation(() => 'probably');
    const audioPlaySpy = vi
      .spyOn(HTMLMediaElement.prototype, 'play')
      .mockImplementation(() => Promise.resolve());
    const audioPauseSpy = vi
      .spyOn(HTMLMediaElement.prototype, 'pause')
      .mockImplementation(() => {});

    try {
      const user = userEvent.setup();
      render(<App />);

      const readBtns = await screen.findAllByRole('button', { name: /Read story/i });
      await user.click(readBtns[0]);
      const dialog = await screen.findByRole('dialog');

      await user.click(within(dialog).getByRole('button', { name: /Play read-aloud/i }));
      await waitFor(() => {
        expect(audioPlaySpy).toHaveBeenCalled();
      });

      await user.click(within(dialog).getByRole('button', { name: 'Close story' }));
      const miniPlayer = await screen.findByTestId('audio-tour-mini-player');
      expect(miniPlayer.textContent).toContain('Midlands Female');

      // Switch neural narrator voice to Midlands Male
      const maleBtn = within(miniPlayer).getByRole('button', { name: 'Midlands Male narrator' });
      await user.click(maleBtn);
      await waitFor(() => {
        expect(maleBtn.getAttribute('aria-pressed')).toBe('true');
        expect(miniPlayer.textContent).toContain('Midlands Male');
      });

      // Scrub the audio timeline control
      const scrubber = within(miniPlayer).getByTestId('mini-player-scrubber') as HTMLInputElement;
      fireEvent.change(scrubber, { target: { value: '15' } });
      expect(screen.getByTestId('audio-tour-mini-player')).toBeTruthy();

      // Stop playback cleanly
      await user.click(within(miniPlayer).getByRole('button', { name: 'Stop audio tour' }));
      await waitFor(() => {
        expect(screen.queryByTestId('audio-tour-mini-player')).toBeNull();
      });
    } finally {
      canPlayTypeSpy.mockRestore();
      audioPlaySpy.mockRestore();
      audioPauseSpy.mockRestore();
    }
  });

  it('opens a Timeline 9-chapter card and hands off a chapter story into StoryReaderModal', async () => {
    window.history.replaceState(null, '', '/#tab=timeline');
    const user = userEvent.setup();
    render(<App />);

    const chaptersGrid = await screen.findByTestId(
      'timeline-story-chapters',
      {},
      { timeout: 5000 }
    );
    const chapterCards = chaptersGrid.querySelectorAll('[data-testid^="timeline-chapter-card-"]');
    expect(chapterCards.length).toBe(9);

    const interwarCard = within(chaptersGrid).getByTestId('timeline-chapter-card-Interwar & WWII');
    await user.click(within(interwarCard).getByRole('button', { name: /Interwar & WWII/i }));

    const chapterStories = await screen.findByTestId(
      'timeline-chapter-stories',
      {},
      { timeout: 5000 }
    );
    const storyBtns = within(chapterStories).getAllByRole('button');
    expect(storyBtns.length).toBeGreaterThan(0);

    await user.click(storyBtns[0]);
    const dialog = await screen.findByRole('dialog', {}, { timeout: 5000 });
    expect(dialog).toBeTruthy();
    await waitFor(() => {
      expect(window.location.hash).toContain('story=');
    });
  });

  it('renders InlineThenNowCompare inside StoryReaderModal with interactive wipe slider', async () => {
    window.history.replaceState(null, '', '/#story=steam-trains-down-the-road');
    render(<App />);

    const dialog = await screen.findByRole('dialog', {}, { timeout: 5000 });
    const inlineCompare = await within(dialog).findByTestId(
      'inline-then-now-compare',
      {},
      { timeout: 5000 }
    );
    expect(within(inlineCompare).getByTestId('inline-compare-before-badge')).toBeTruthy();
    expect(within(inlineCompare).getByTestId('inline-compare-after-badge')).toBeTruthy();

    const rangeInput = within(inlineCompare).getByRole('slider') as HTMLInputElement;
    fireEvent.change(rangeInput, { target: { value: '70' } });
    expect(rangeInput.value).toBe('70');
  });

  it('creates and switches multiple Research Packs inside SavedCollectionDrawer', async () => {
    window.history.replaceState(null, '', '/#private/962');
    const user = userEvent.setup();
    render(<App />);

    const trigger = await screen.findByTestId('saved-collection-trigger', {}, { timeout: 5000 });
    await user.click(trigger);

    const drawer = await screen.findByTestId('saved-collection-drawer', {}, { timeout: 5000 });
    const packToolsToggle = within(drawer).getByTestId('collection-pack-tools-toggle');
    await user.click(packToolsToggle);

    const createPackBtn = await within(drawer).findByRole(
      'button',
      { name: 'Create new research pack' },
      { timeout: 5000 }
    );
    await user.click(createPackBtn);

    const packSelect = (await within(drawer).findByTestId(
      'collection-pack-select',
      {},
      { timeout: 5000 }
    )) as HTMLSelectElement;
    expect(packSelect.options.length).toBe(2);
    const secondPackId = packSelect.value;
    const firstPackId = packSelect.options[0].value;
    expect(secondPackId).not.toBe(firstPackId);

    // Switch back to Default Pack
    await user.selectOptions(packSelect, firstPackId);
    expect(packSelect.value).toBe(firstPackId);
  });
});
