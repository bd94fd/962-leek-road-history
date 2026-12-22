import { act, cleanup, render, renderHook, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ChecklistTab from '../components/ChecklistTab';
import GalleryView from '../components/GalleryView';
import OverviewTab from '../components/OverviewTab';
import SavedCollectionDrawer from '../components/SavedCollectionDrawer';
import { SpyglassLensOverlay } from '../components/SpyglassLensOverlay';
import StoryReaderModal from '../components/StoryReaderModal';
import { GALLERY_BY_FILE, GALLERY_ITEMS } from '../data/galleryData';
import { ENRICHED_LOCAL_STORIES } from '../data/localStories';
import { shouldUseArchivalMatte } from '../utils/mediaFraming';
import {
  type SavedCollectionState,
  toggleSavedPlate,
  useSavedCollection,
} from '../utils/savedCollection';

function readCollection(): SavedCollectionState {
  const { result, unmount } = renderHook(() => useSavedCollection());
  const snap = result.current.collection;
  unmount();
  return snap;
}

function clearCollection(): void {
  const { result, unmount } = renderHook(() => useSavedCollection());
  act(() => {
    result.current.clearAll();
  });
  unmount();
}

afterEach(() => {
  cleanup();
  clearCollection();
  window.localStorage.clear();
  vi.restoreAllMocks();
});

describe('Wave 53 — Visual Craftsmanship & Product Excellence', () => {
  it('falls back to in-memory storage when localStorage throws QuotaExceededError in savedCollection', () => {
    const quotaError = new DOMException('Quota exceeded', 'QuotaExceededError');
    const setItemSpy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw quotaError;
    });

    try {
      const added = toggleSavedPlate(GALLERY_ITEMS[0].file);
      expect(added).toBe(true);
      expect(readCollection().plates).toContain(GALLERY_ITEMS[0].file);

      clearCollection();
      expect(readCollection().plates).toHaveLength(0);
    } finally {
      setItemSpy.mockRestore();
    }
  });

  it('requires inline confirmation before clearing SavedCollectionDrawer and provides a 10-second Undo', async () => {
    const user = userEvent.setup();
    toggleSavedPlate(GALLERY_ITEMS[0].file);
    toggleSavedPlate(GALLERY_ITEMS[1].file);

    render(
      <SavedCollectionDrawer
        open={true}
        onClose={vi.fn()}
        onJumpToPlate={vi.fn()}
        onJumpToComparison={vi.fn()}
        onJumpToSource={vi.fn()}
      />
    );

    expect(readCollection().plates).toHaveLength(2);

    // Open Pack tools, then first click reveals inline confirmation rather than immediately wiping saved items
    await user.click(screen.getByTestId('collection-pack-tools-toggle'));
    await user.click(await screen.findByRole('button', { name: /^Clear$/i }));
    expect(readCollection().plates).toHaveLength(2);
    expect(screen.getByRole('button', { name: /^Confirm$/i })).toBeTruthy();

    // Confirming clears items and exposes Undo banner
    await user.click(screen.getByRole('button', { name: /^Confirm$/i }));
    expect(readCollection().plates).toHaveLength(0);
    const undoBtn = screen.getByRole('button', { name: /^Undo$/i });
    expect(undoBtn).toBeTruthy();

    // Clicking Undo restores the 2 saved items
    await user.click(undoBtn);
    expect(readCollection().plates).toHaveLength(2);
  });

  it('hides the Parish filter on ChecklistTab All and Open Checks and shows it on Leads to Check', async () => {
    const user = userEvent.setup();
    render(<ChecklistTab />);

    await user.click(screen.getByRole('tab', { name: /Archive Research Queue/i }));

    // Default chip is All -> sub-filters are hidden until a specific queue is chosen
    expect(screen.queryByRole('group', { name: /Filter.*parish/i })).toBeNull();

    // Switching to Open Checks keeps the Parish filter group hidden (only Archive filter applies)
    await user.click(screen.getByRole('button', { name: /Open Checks/i }));
    expect(screen.queryByRole('group', { name: /Filter.*parish/i })).toBeNull();

    // Switching to Leads to Check reveals the Parish filter group
    await user.click(screen.getByRole('button', { name: /Leads to Check/i }));
    expect(screen.getByRole('group', { name: /Filter.*parish/i })).toBeTruthy();
  });

  it('excludes Saved from GalleryView Filters & sort badge count and omits the Licence filter', async () => {
    const user = userEvent.setup();
    toggleSavedPlate(GALLERY_ITEMS[0].file);
    render(<GalleryView onSelectImage={vi.fn()} />);

    const filtersBtn = screen.getByRole('button', { name: /Filters & sort/i });
    await user.click(filtersBtn);
    expect(screen.queryByLabelText(/Filter by licence/i)).toBeNull();

    // Close Filters & sort and toggle Saved only chip
    await user.click(filtersBtn);
    const savedChip = screen.getByRole('button', { name: /Saved only/i });
    await user.click(savedChip);
    expect(filtersBtn.textContent).not.toContain('1');
  });

  it('renders OverviewTab with Key Findings heading and 3-column dossier footer', () => {
    render(
      <OverviewTab
        onSelectImage={vi.fn()}
        onJumpToTerraceBay13={vi.fn()}
        onJumpToChecklist={vi.fn()}
      />
    );

    expect(screen.getByText(/Key Findings/i)).toBeTruthy();
    const footer = screen.getByTestId('overview-dossier-footer');
    expect(within(footer).getAllByRole('button').length).toBeGreaterThanOrEqual(2);
  });

  it('gates StoryReaderModal hero bottom scrim when the hero uses archival matte', () => {
    const portraitGalleryItem = [...GALLERY_BY_FILE.values()].find((item) =>
      shouldUseArchivalMatte(item.variant, 16 / 10)
    );
    expect(portraitGalleryItem).toBeDefined();
    if (!portraitGalleryItem) return;

    const matteStory = {
      ...ENRICHED_LOCAL_STORIES[0],
      heroImageFile: portraitGalleryItem.file,
    };

    const { container } = render(
      <StoryReaderModal
        story={matteStory}
        onClose={vi.fn()}
        onSelectImage={vi.fn()}
        onShowOnMap={vi.fn()}
      />
    );

    const dialog = within(container).getByRole('dialog');
    // When archival matte is active, the dark bottom gradient overlay over the hero image is omitted
    expect(dialog.querySelector('.from-ink-primary\\/80')).toBeNull();
  });

  it('renders SpyglassLensOverlay with a draggable circular rim handle', () => {
    const containerRef = createRef<HTMLDivElement>();
    render(
      <div ref={containerRef}>
        <SpyglassLensOverlay
          value={{ x: 200, y: 180, radius: 120 }}
          onCommit={vi.fn()}
          containerRef={containerRef}
          lensLabel="1898 OS 6-inch"
          baseLabel="Modern Street Map"
        />
      </div>
    );

    const rim = screen.getByTestId('spyglass-lens-rim');
    expect(rim).toBeTruthy();
    expect(rim.getAttribute('class')).toContain('cursor-grab');
    expect(rim.getAttribute('pointer-events')).toBe('stroke');
  });
});
