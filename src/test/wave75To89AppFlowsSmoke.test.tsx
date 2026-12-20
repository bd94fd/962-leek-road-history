import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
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

  it('supports Tap & See map controls, Print Map -> HistoricMapPrintSummary, and afterprint cleanup', async () => {
    const originalPrint = window.print;
    const printSpy = vi.fn();
    Object.defineProperty(window, 'print', {
      configurable: true,
      writable: true,
      value: printSpy,
    });
    window.history.replaceState(null, '', '/#tab=map');

    try {
      const user = userEvent.setup();
      render(<App />);

      const map1900Btn = await screen.findByRole('button', { name: '1900 Map' }, { timeout: 5000 });
      const todayBtn = screen.getByRole('button', { name: 'Today' });
      const moreToolsBtn = screen.getByRole('button', { name: /More map tools/i });

      expect(map1900Btn.getAttribute('aria-pressed')).toBe('true');
      expect(moreToolsBtn.getAttribute('aria-expanded')).toBe('false');

      // Tap & See toggle: switch to Today
      await user.click(todayBtn);
      expect(todayBtn.getAttribute('aria-pressed')).toBe('true');
      expect(map1900Btn.getAttribute('aria-pressed')).toBe('false');

      // Expand More map tools, open the compact More menu, and trigger Print Map
      await user.click(moreToolsBtn);
      expect(moreToolsBtn.getAttribute('aria-expanded')).toBe('true');

      const moreMenuBtn = await screen.findByRole('button', { name: /^More$/i }, { timeout: 5000 });
      await user.click(moreMenuBtn);

      const printMapBtn = await screen.findByTestId(
        'historic-map-print-btn',
        {},
        { timeout: 5000 }
      );
      await user.click(printMapBtn);

      await waitFor(
        () => {
          expect(screen.getByTestId('historic-map-print-summary')).toBeTruthy();
        },
        { timeout: 5000 }
      );
      await waitFor(
        () => {
          expect(printSpy).toHaveBeenCalledTimes(1);
        },
        { timeout: 5000 }
      );

      // afterprint tears down the print summary and restores interactive map
      act(() => {
        window.dispatchEvent(new Event('afterprint'));
      });
      await waitFor(() => {
        expect(screen.queryByTestId('historic-map-print-summary')).toBeNull();
      });
    } finally {
      Object.defineProperty(window, 'print', {
        configurable: true,
        writable: true,
        value: originalPrint,
      });
    }
  });

  it('opens Look Around You from Map, switches local anchor, and hands off to StoryReader', async () => {
    window.history.replaceState(null, '', '/#tab=map');
    const user = userEvent.setup();
    render(<App />);

    const lookAroundBtn = await screen.findByRole(
      'button',
      { name: 'Look Around You' },
      { timeout: 5000 }
    );
    await user.click(lookAroundBtn);

    const panel = await screen.findByTestId('look-around-you-panel', {}, { timeout: 5000 });
    expect(panel.textContent).toContain('962 / Trent Terrace');

    // Switch local anchor to Caldon Canal / Ivy House
    const caldonAnchorBtn = within(panel).getByRole('button', {
      name: 'Caldon Canal / Ivy House',
    });
    await user.click(caldonAnchorBtn);
    expect(caldonAnchorBtn.getAttribute('aria-pressed')).toBe('true');
    expect(panel.textContent).toContain('3 closest true stories from Caldon Canal / Ivy House:');

    // Handoff from closest story card into StoryReader modal
    const readStoryBtns = within(panel).getAllByRole('button', { name: /Read the story/i });
    await user.click(readStoryBtns[0]);

    const dialog = await screen.findByRole('dialog', {}, { timeout: 5000 });
    expect(dialog).toBeTruthy();
    await waitFor(() => {
      expect(window.location.hash).toContain('story=');
    });
  });

  it('switches British neural narrator voices (Sonia <-> Ryan) and scrubs AudioTourMiniPlayer timeline', async () => {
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
      expect(miniPlayer.textContent).toContain('British Female (Sonia)');

      // Switch neural narrator voice to British Male (Ryan)
      const maleBtn = within(miniPlayer).getByRole('button', { name: 'British Male narrator' });
      await user.click(maleBtn);
      await waitFor(() => {
        expect(maleBtn.getAttribute('aria-pressed')).toBe('true');
        expect(miniPlayer.textContent).toContain('British Male (Ryan)');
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

  it('renders InlineThenNowCompare inside StoryReaderModal and hands off to Full Compare', async () => {
    window.history.replaceState(null, '', '/#story=steam-trains-down-the-road');
    const user = userEvent.setup();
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

    const fullCompareBtn = within(inlineCompare).getByRole('button', { name: /Full Compare/i });
    await user.click(fullCompareBtn);

    await waitFor(
      () => {
        expect(window.location.hash).toContain('tab=gallery');
        expect(window.location.hash).toContain('compare=bucknall-northwood-station');
      },
      { timeout: 5000 }
    );
  });

  it('creates and switches multiple Research Packs inside SavedCollectionDrawer', async () => {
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
