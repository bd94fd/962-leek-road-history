import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';
import { COMPARISON_PAIRS } from '../data/comparisonPairs';
import { GALLERY_ITEMS } from '../data/galleryData';
import { encodeCollectionParam } from '../utils/savedCollection';
import { SAVED_COLLECTION_STORAGE_KEY } from '../utils/savedCollectionCount';

function must<T>(value: T | null | undefined, label = 'value'): T {
  if (value === null || value === undefined) {
    throw new Error(`Expected ${label} to be defined`);
  }
  return value;
}

describe('Wave 62 — Lightweight <App /> shell smoke tests for end-to-end flows', () => {
  beforeEach(() => {
    window.history.replaceState(null, '', '/');
    localStorage.clear();
  });

  it('auto-opens SavedCollectionDrawer from #col= hash and persists imported items to localStorage', async () => {
    const samplePlate = GALLERY_ITEMS[0].file;
    const { param: encodedCol } = encodeCollectionParam({
      plates: [samplePlate],
      comparisons: [COMPARISON_PAIRS[0].id],
      sources: [],
    });
    expect(encodedCol).toBeTruthy();

    window.history.replaceState(null, '', `/#col=${encodeURIComponent(encodedCol)}`);
    const user = userEvent.setup();
    render(<App />);

    // Shared collection drawer auto-opens as a dialog
    const drawer = await screen.findByTestId('saved-collection-drawer', {}, { timeout: 5000 });
    expect(drawer).toBeTruthy();

    // Importing/saving shared items persists to localStorage
    const importBtn = await within(drawer).findByRole(
      'button',
      { name: /Merge into my collection/i },
      { timeout: 5000 }
    );
    await user.click(importBtn);
    await waitFor(() => {
      const stored = localStorage.getItem(SAVED_COLLECTION_STORAGE_KEY);
      expect(stored).toContain(samplePlate);
    });
  });

  it('toggles Gallery Map View and syncs #tab=gallery&gview=map in URL hash', async () => {
    window.history.replaceState(null, '', '/#tab=gallery');
    const user = userEvent.setup();
    render(<App />);

    const main = screen.getByRole('main');
    const mapViewBtn = await within(main).findByRole(
      'button',
      { name: /^Map View$/i },
      { timeout: 5000 }
    );
    await user.click(mapViewBtn);

    await waitFor(() => {
      expect(window.location.hash).toContain('tab=gallery');
      expect(window.location.hash).toContain('gview=map');
    });
    expect(mapViewBtn.getAttribute('aria-pressed')).toBe('true');
  });

  it('supports reverse "Inspect in Sources" and "Cited by" round-trip navigation via SourceNavigationContext', async () => {
    window.history.replaceState(null, '', '/#tab=overview');
    const user = userEvent.setup();
    render(<App />);

    // Expand first citation disclosure in Overview and click "Inspect in Sources"
    const toggles = await screen.findAllByTestId(
      'citation-disclosure-toggle',
      {},
      { timeout: 5000 }
    );
    await user.click(toggles[0]);

    const inspectBtns = await screen.findAllByRole(
      'button',
      { name: /Inspect .* in Sources/i },
      { timeout: 5000 }
    );
    await user.click(inspectBtns[0]);

    // Navigates to Sources tab and shows "Cited by" backlinks
    expect(
      await screen.findByRole('heading', { level: 2, name: /Sources & Repositories/i })
    ).toBeTruthy();
    expect(window.location.hash).toContain('tab=sources');

    const citedByLabels = await screen.findAllByText(/Cited by \(\d+\):/i, {}, { timeout: 5000 });
    const citedByContainer = must(citedByLabels[0].closest('div'), 'citedByContainer');
    const backlinkBtn = within(citedByContainer).getAllByRole('button')[0];
    expect(backlinkBtn).toBeTruthy();
    await user.click(backlinkBtn);

    await waitFor(() => {
      expect(window.location.hash).not.toContain('tab=sources');
    });
  });

  it('preserves AudioTourMiniPlayer playback state across tab switches', async () => {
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

      // Open first story in StoryReaderModal and start audio playback
      const readBtns = await screen.findAllByRole('button', { name: /Read story/i });
      await user.click(readBtns[0]);
      const dialog = await screen.findByRole('dialog');

      const listenBtn = within(dialog).getByRole('button', { name: /Play read-aloud/i });
      await user.click(listenBtn);
      await waitFor(() => {
        expect(audioPlaySpy).toHaveBeenCalled();
      });

      // Close modal -> persistent AudioTourMiniPlayer stays visible
      await user.click(within(dialog).getByRole('button', { name: 'Close story' }));
      const miniPlayer = await screen.findByTestId('audio-tour-mini-player');
      expect(miniPlayer).toBeTruthy();

      // Switch to Timeline tab -> mini-player persists without resetting playback
      await user.click(screen.getByRole('tab', { name: 'Timeline' }));
      expect(
        await screen.findByRole('heading', {
          level: 2,
          name: 'Chronological History: Deep Time–2026',
        })
      ).toBeTruthy();
      expect(screen.getByTestId('audio-tour-mini-player')).toBeTruthy();
    } finally {
      canPlayTypeSpy.mockRestore();
      audioPlaySpy.mockRestore();
      audioPauseSpy.mockRestore();
    }
  });

  it('syncs URL hash when switching comparison pairs in ImageComparisonViewer', async () => {
    const firstPair = COMPARISON_PAIRS[0];
    const secondPair = COMPARISON_PAIRS[1];
    window.history.replaceState(
      null,
      '',
      `/#tab=gallery&compare=${encodeURIComponent(firstPair.id)}`
    );
    const user = userEvent.setup();
    render(<App />);

    // ImageComparisonViewer renders with pair selector
    const pairSelect = (await screen.findByRole(
      'combobox',
      { name: /comparison|pair|location/i },
      { timeout: 5000 }
    )) as HTMLSelectElement;
    expect(pairSelect.value).toBe(firstPair.id);

    await user.selectOptions(pairSelect, secondPair.id);
    await waitFor(() => {
      expect(window.location.hash).toContain('tab=gallery');
      expect(window.location.hash).toContain(`compare=${encodeURIComponent(secondPair.id)}`);
    });
  });
});
