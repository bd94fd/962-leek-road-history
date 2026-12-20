import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('leaflet', async () => {
  const { createLeafletMockState, createLeafletModuleMock } = await import(
    '../components/HistoricMapTab.testUtils'
  );
  return createLeafletModuleMock(createLeafletMockState());
});

import App from '../App';
import { COMPARISON_PAIRS } from '../data/comparisonPairs';
import { GALLERY_ITEMS } from '../data/galleryData';
import { getStoryForLandmark } from '../data/localStories';
import { GUIDED_TOURS } from '../data/mapData';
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

      // Switch to 962 & Archive -> Timeline sub-tab -> mini-player persists without resetting playback
      await user.click(screen.getByRole('tab', { name: '962 & Archive' }));
      const houseTablist = await screen.findByRole('tablist', { name: '962 & Archive sections' });
      await user.click(within(houseTablist).getByRole('tab', { name: 'Timeline' }));
      expect(
        await screen.findByRole('heading', {
          level: 2,
          name: 'Story Chapters by Era',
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

  it('triggers CollectionPrintSheet from Saved Collection Print Research Brief, calls window.print(), and restores view on afterprint', async () => {
    const samplePlate = GALLERY_ITEMS[0].file;
    const { param: encodedCol } = encodeCollectionParam({
      plates: [samplePlate],
      comparisons: [COMPARISON_PAIRS[0].id],
      sources: [],
    });
    window.history.replaceState(null, '', `/#col=${encodeURIComponent(encodedCol)}`);

    const originalPrint = Object.getOwnPropertyDescriptor(window, 'print');
    const printSpy = vi.fn();
    Object.defineProperty(window, 'print', {
      value: printSpy,
      configurable: true,
      writable: true,
    });
    const rafSpy = vi
      .spyOn(window, 'requestAnimationFrame')
      .mockImplementation((cb: FrameRequestCallback) => {
        cb(0);
        return 1;
      });

    try {
      const user = userEvent.setup();
      render(<App />);

      const drawer = await screen.findByTestId('saved-collection-drawer', {}, { timeout: 5000 });
      await user.click(within(drawer).getByTestId('collection-pack-tools-toggle'));
      const printBtn = await within(drawer).findByRole(
        'button',
        { name: /Print Research Brief/i },
        { timeout: 5000 }
      );
      await user.click(printBtn);

      const printSheet = await screen.findByTestId('collection-print-sheet', {}, { timeout: 5000 });
      expect(printSheet).toBeTruthy();
      await waitFor(() => {
        expect(printSpy).toHaveBeenCalledTimes(1);
      });

      act(() => {
        window.dispatchEvent(new Event('afterprint'));
      });

      await waitFor(() => {
        expect(screen.queryByTestId('collection-print-sheet')).toBeNull();
      });
    } finally {
      if (originalPrint) {
        Object.defineProperty(window, 'print', originalPrint);
      } else {
        delete (window as { print?: unknown }).print;
      }
      rafSpy.mockRestore();
    }
  });

  it('plots a Saved Collection pack on the Historic Map and updates #tab=map&item= in the URL hash', async () => {
    const mappedPair = must(
      COMPARISON_PAIRS.find((p) => Boolean(p.landmarkId)),
      'mapped comparison pair'
    );
    const { param: encodedCol } = encodeCollectionParam({
      plates: [],
      comparisons: [mappedPair.id],
      sources: [],
    });
    window.history.replaceState(null, '', `/#col=${encodeURIComponent(encodedCol)}`);

    const user = userEvent.setup();
    render(<App />);

    const drawer = await screen.findByTestId('saved-collection-drawer', {}, { timeout: 5000 });
    await user.click(within(drawer).getByTestId('collection-pack-tools-toggle'));
    const plotBtn = await within(drawer).findByRole(
      'button',
      { name: /Plot pack on Map/i },
      { timeout: 5000 }
    );
    await waitFor(() => {
      expect((plotBtn as HTMLButtonElement).disabled).toBe(false);
    });
    await user.click(plotBtn);

    await waitFor(() => {
      expect(window.location.hash).toContain('tab=map');
      expect(window.location.hash).toContain(
        `item=${encodeURIComponent(must(mappedPair.landmarkId, 'landmarkId'))}`
      );
    });
  });

  it('recovers from an invalid #col= shared collection hash by clearing col, closing the drawer, and showing a route notice', async () => {
    window.history.replaceState(null, '', '/#col=not-a-valid-collection-payload!!!');
    render(<App />);

    const notice = await screen.findByTestId('route-notice-banner', {}, { timeout: 5000 });
    expect(notice.textContent).toMatch(/shared collection link could not be loaded/i);
    await waitFor(() => {
      expect(window.location.hash).not.toContain('col=');
      expect(screen.queryByTestId('saved-collection-drawer')).toBeNull();
    });
  });

  it('hands off Lightbox custom compare by closing the lightbox and setting #tab=gallery&compare=custom&cmode=wipe&cb=', async () => {
    const comparisonFiles = new Set<string>(
      COMPARISON_PAIRS.flatMap((pair) => [
        pair.beforeFile,
        pair.afterFile,
        ...(pair.alternates?.before ?? []),
        ...(pair.alternates?.after ?? []),
      ])
    );
    const standalonePlate = must(
      GALLERY_ITEMS.find((item) => !comparisonFiles.has(item.file)),
      'standalone gallery plate'
    );
    window.history.replaceState(
      null,
      '',
      `/#tab=gallery&img=${encodeURIComponent(standalonePlate.file)}`
    );

    const user = userEvent.setup();
    render(<App />);

    const dialog = await screen.findByRole('dialog', {}, { timeout: 5000 });
    const customCompareBtn = await within(dialog).findByRole(
      'button',
      { name: /Compare with another photo/i },
      { timeout: 5000 }
    );
    await user.click(customCompareBtn);

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).toBeNull();
      expect(window.location.hash).toContain('tab=gallery');
      expect(window.location.hash).toContain('compare=custom');
      expect(window.location.hash).toContain(`cb=${encodeURIComponent(standalonePlate.file)}`);
      expect(window.location.hash).not.toContain('cmode=side');
    });
  });

  it('navigates from AudioTourMiniPlayer Open Stop to the Historic Map with clean tour and step parameters', async () => {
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
      let targetTourId = GUIDED_TOURS[0].id;
      let targetStepNumber = 1;
      for (const candidateTour of GUIDED_TOURS) {
        const stopIdx = candidateTour.stops.findIndex(
          (stop) => !getStoryForLandmark(stop.landmarkId)
        );
        if (stopIdx !== -1) {
          targetTourId = candidateTour.id;
          targetStepNumber = stopIdx + 1;
          break;
        }
      }

      window.history.replaceState(
        null,
        '',
        `/#tab=map&tour=${encodeURIComponent(targetTourId)}&tourStep=${targetStepNumber}`
      );
      const user = userEvent.setup();
      render(<App />);

      const listenBtn = await screen.findByTestId('guided-tour-listen-btn', {}, { timeout: 5000 });
      await user.click(listenBtn);

      const miniPlayer = await screen.findByTestId('audio-tour-mini-player', {}, { timeout: 5000 });
      expect(miniPlayer).toBeTruthy();

      // Switch away to 962 & Archive -> Timeline, then jump back via Open Stop
      await user.click(screen.getByRole('tab', { name: '962 & Archive' }));
      const houseTablist = await screen.findByRole('tablist', { name: '962 & Archive sections' });
      await user.click(within(houseTablist).getByRole('tab', { name: 'Timeline' }));
      expect(
        await screen.findByRole('heading', {
          level: 2,
          name: 'Story Chapters by Era',
        })
      ).toBeTruthy();

      const openStopBtn = await within(screen.getByTestId('audio-tour-mini-player')).findByRole(
        'button',
        { name: /Open Stop on Historic Map/i },
        { timeout: 5000 }
      );
      await user.click(openStopBtn);

      await waitFor(() => {
        expect(window.location.hash).toContain('tab=map');
        expect(window.location.hash).toContain(`tour=${encodeURIComponent(targetTourId)}`);
        expect(window.location.hash).toContain(`tourStep=${targetStepNumber}`);
      });
    } finally {
      canPlayTypeSpy.mockRestore();
      audioPlaySpy.mockRestore();
      audioPauseSpy.mockRestore();
    }
  });
});
