import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import App from '../App';
import { ArchiveSearch } from '../components/ArchiveSearch';
import ChecklistTab from '../components/ChecklistTab';
import { CitationList } from '../components/CitationList';
import ExploreTab from '../components/ExploreTab';
import { ExportMenu } from '../components/ExportMenu';
import GalleryView from '../components/GalleryView';
import HistoricMapTab from '../components/HistoricMapTab';
import ImageComparisonViewer from '../components/ImageComparisonViewer';
import LightboxModal from '../components/LightboxModal';
import SavedCollectionDrawer from '../components/SavedCollectionDrawer';
import SourcesTab from '../components/SourcesTab';
import TimelineTab from '../components/TimelineTab';
import { COMPARISON_PAIRS } from '../data/comparisonPairs';
import { GALLERY_ITEMS } from '../data/galleryData';
import * as citationFormat from '../utils/citationFormat';

/**
 * Computes visible text inside an interactive element by walking text nodes and
 * excluding `aria-hidden="true"` and `.sr-only` subtrees (works reliably in happy-dom).
 */
function getVisibleLabelText(element: HTMLElement): string {
  const parts: string[] = [];
  const walk = (node: Node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const value = node.textContent ?? '';
      if (value.trim()) parts.push(value);
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    const el = node as HTMLElement;
    if (el.getAttribute('aria-hidden') === 'true') return;
    if (el.classList.contains('sr-only')) return;
    for (const child of Array.from(el.childNodes)) {
      walk(child);
    }
  };
  walk(element);
  return parts.join(' ').replace(/\s+/g, ' ').trim();
}

/**
 * Computes the accessible name for a button (`aria-label` when present, otherwise full textContent).
 */
function getButtonAccessibleName(button: HTMLElement): string {
  const ariaLabel = button.getAttribute('aria-label');
  if (ariaLabel !== null) return ariaLabel.replace(/\s+/g, ' ').trim();
  const parts: string[] = [];
  const walk = (node: Node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const value = node.textContent ?? '';
      if (value.trim()) parts.push(value);
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    const el = node as HTMLElement;
    if (el.getAttribute('aria-hidden') === 'true') return;
    for (const child of Array.from(el.childNodes)) {
      walk(child);
    }
  };
  walk(button);
  return parts.join(' ').replace(/\s+/g, ' ').trim();
}

/**
 * Verifies WCAG 2.2 SC 2.5.3 Label in Name for every button inside `container`
 * that renders visible text: the normalized accessible name must contain the
 * normalized visible label text.
 */
function assertButtonsSatisfyLabelInName(container: HTMLElement) {
  const buttons = Array.from(container.querySelectorAll<HTMLButtonElement>('button'));
  for (const button of buttons) {
    const visible = getVisibleLabelText(button).toLowerCase();
    if (!visible) continue;
    const accessible = getButtonAccessibleName(button).toLowerCase();
    expect(
      accessible,
      `WCAG 2.5.3 mismatch: visible label "${visible}" not found in accessible name "${accessible}"`
    ).toContain(visible);
  }
}

describe('Wave 28 — WCAG 2.2 Accessibility Fixes', () => {
  describe('1. Browser zoom passthrough & character shortcut guards (SC 1.4.4, SC 2.1.4)', () => {
    it('never intercepts Ctrl/Cmd browser zoom shortcuts in LightboxModal and ignores bare character keys outside zoom controls', () => {
      const sampleItem = GALLERY_ITEMS[0];
      render(
        <LightboxModal item={sampleItem} items={GALLERY_ITEMS.slice(0, 3)} onClose={vi.fn()} />
      );

      const zoomToggle = screen.getByRole('button', { name: /100%/i });
      const closeBtn = screen.getByRole('button', { name: 'Close lightbox' });

      // All Ctrl and Cmd browser zoom combinations pass through uncancelled
      const browserZoomCombos: KeyboardEventInit[] = [
        { key: '+', code: 'Equal', ctrlKey: true, cancelable: true },
        { key: '=', code: 'Equal', ctrlKey: true, cancelable: true },
        { key: '-', code: 'Minus', ctrlKey: true, cancelable: true },
        { key: '_', code: 'Minus', ctrlKey: true, cancelable: true },
        { key: '0', code: 'Digit0', ctrlKey: true, cancelable: true },
        { key: '+', code: 'Equal', metaKey: true, cancelable: true },
        { key: '=', code: 'Equal', metaKey: true, cancelable: true },
        { key: '-', code: 'Minus', metaKey: true, cancelable: true },
        { key: '0', code: 'Digit0', metaKey: true, cancelable: true },
      ];

      for (const init of browserZoomCombos) {
        const evt = new KeyboardEvent('keydown', init);
        window.dispatchEvent(evt);
        expect(evt.defaultPrevented).toBe(false);
        expect(zoomToggle.textContent).toContain('100%');
      }

      // Bare character keys while focus is on Close button do NOT zoom
      closeBtn.focus();
      for (const key of ['+', '=', '-', '_', '0']) {
        const evt = new KeyboardEvent('keydown', { key, cancelable: true });
        window.dispatchEvent(evt);
        expect(evt.defaultPrevented).toBe(false);
        expect(zoomToggle.textContent).toContain('100%');
      }

      // Alt + Equal / Minus / Digit0 (using event.code) zoom deliberately
      fireEvent.keyDown(window, { key: '≠', code: 'Equal', altKey: true });
      expect(screen.getByRole('button', { name: /150%/i })).toBeTruthy();

      fireEvent.keyDown(window, { key: '–', code: 'Minus', altKey: true });
      expect(screen.getByRole('button', { name: /100%/i })).toBeTruthy();

      // Bare zoom keys work only when focus is inside the zoom control group
      zoomToggle.focus();
      fireEvent.keyDown(window, { key: '+' });
      expect(screen.getByRole('button', { name: /150%/i })).toBeTruthy();
      fireEvent.keyDown(window, { key: '0' });
      expect(screen.getByRole('button', { name: /100%/i })).toBeTruthy();

      // Desktop shortcut hint reflects Alt-modified zoom bindings
      expect(screen.getByText(/Alt \+ \/ - Zoom/i)).toBeTruthy();
    });

    it('deduplicates Ctrl+K / Cmd+K search shortcut and ignores bare slash globally', () => {
      render(<App />);
      const searchInput = screen.getByRole('combobox', { name: 'Search entire archive' });

      document.body.focus();
      const slashEvent = new KeyboardEvent('keydown', { key: '/', cancelable: true });
      window.dispatchEvent(slashEvent);
      expect(slashEvent.defaultPrevented).toBe(false);
      expect(document.activeElement).not.toBe(searchInput);

      fireEvent.keyDown(window, { key: 'k', ctrlKey: true });
      expect(document.activeElement).toBe(searchInput);

      searchInput.blur();
      fireEvent.keyDown(window, { key: 'k', metaKey: true });
      expect(document.activeElement).toBe(searchInput);
    });
  });

  describe('3. Label in Name verification across all 5 affected views (SC 2.5.3)', () => {
    it('satisfies SC 2.5.3 on ExploreTab in idle and busy-print states', () => {
      const { container, rerender } = render(
        <ExploreTab
          onSelectTab={vi.fn()}
          onStartGuidedWalk={vi.fn()}
          onJumpToMapLandmark={vi.fn()}
          onPrintTrail={vi.fn()}
          onOpenStory={vi.fn()}
          isPreparingPrint={false}
        />
      );
      assertButtonsSatisfyLabelInName(container);

      rerender(
        <ExploreTab
          onSelectTab={vi.fn()}
          onStartGuidedWalk={vi.fn()}
          onJumpToMapLandmark={vi.fn()}
          onPrintTrail={vi.fn()}
          onOpenStory={vi.fn()}
          isPreparingPrint={true}
        />
      );
      assertButtonsSatisfyLabelInName(container);
    });

    it('satisfies SC 2.5.3 on GalleryView with all active FilterChipButton chips rendered', () => {
      const { container } = render(
        <GalleryView
          onSelectImage={vi.fn()}
          eraFacet="1950s-1960s"
          decade="1950s"
          source="Staffordshire Past Track"
          geoOnly={true}
          licenceTier="open"
        />
      );
      assertButtonsSatisfyLabelInName(container);
      expect(
        screen.getByRole('button', { name: /^Georeferenced only — clear filter$/i })
      ).toBeTruthy();
      expect(
        screen.getByRole('button', { name: /^Era: 1950s-1960s — clear filter$/i })
      ).toBeTruthy();
    });

    it('satisfies SC 2.5.3 on ImageComparisonViewer in side-by-side mode', async () => {
      const user = userEvent.setup();
      const { container } = render(
        <ImageComparisonViewer
          selectedPairId={COMPARISON_PAIRS[0].id}
          onSelectPair={vi.fn()}
          onSelectImage={vi.fn()}
        />
      );
      await user.click(screen.getByRole('button', { name: /Side-by-Side/i }));
      assertButtonsSatisfyLabelInName(container);
      expect(screen.getByRole('button', { name: /^Full screen Then —/i })).toBeTruthy();
      expect(screen.getByRole('button', { name: /^Full screen Now —/i })).toBeTruthy();
    });

    it('satisfies SC 2.5.3 on LightboxModal and HistoricMapTab copy buttons in idle and Copied states', async () => {
      const user = userEvent.setup();
      const copySpy = vi.spyOn(citationFormat, 'copyTextToClipboard').mockResolvedValue(true);

      try {
        const { container: lightboxContainer } = render(
          <LightboxModal
            item={GALLERY_ITEMS[0]}
            items={GALLERY_ITEMS.slice(0, 2)}
            onClose={vi.fn()}
          />
        );
        assertButtonsSatisfyLabelInName(lightboxContainer);
        const copyLinkBtn = screen.getByRole('button', { name: 'Copy link to image' });
        await user.click(copyLinkBtn);
        await waitFor(() => {
          expect(screen.getByRole('button', { name: 'Copied link to image' })).toBeTruthy();
        });
        assertButtonsSatisfyLabelInName(lightboxContainer);

        const { container: mapContainer } = render(<HistoricMapTab onSelectImage={vi.fn()} />);
        assertButtonsSatisfyLabelInName(mapContainer);
        const copyCoordsBtn = screen.getByRole('button', {
          name: 'Copy National Grid reference and coordinates',
        });
        await user.click(copyCoordsBtn);
        await waitFor(() => {
          expect(
            screen.getByRole('button', {
              name: 'Copied National Grid reference and coordinates',
            })
          ).toBeTruthy();
        });
        assertButtonsSatisfyLabelInName(mapContainer);
      } finally {
        copySpy.mockRestore();
      }
    });
  });

  describe('4. Keyboard navigation & focus containment across Search, Gallery, and Checklist', () => {
    it('allows Tab navigation into ArchiveSearchPopover filter chips & zero-result suggestions and restores focus on Escape', async () => {
      const user = userEvent.setup();
      render(
        <ArchiveSearch
          onSelectHit={vi.fn()}
          onSelectGalleryItem={vi.fn()}
          onViewAllInSection={vi.fn()}
        />
      );

      const input = screen.getByRole('combobox', { name: 'Search entire archive' });
      await user.type(input, 'Timmis');

      const sectionGroup = await screen.findByRole('group', {
        name: 'Filter search results by section',
      });
      const filterButtons = within(sectionGroup).getAllByRole('button');
      expect(filterButtons.length).toBeGreaterThan(1);
      for (const btn of filterButtons) {
        expect(btn.getAttribute('tabindex')).toBeNull();
      }

      // Tab from input -> clear button -> Include research notes toggle -> first section filter chip
      await user.tab();
      await user.tab();
      await user.tab();
      expect(document.activeElement).toBe(filterButtons[0]);

      // Activating a section chip keeps popover open
      await user.click(filterButtons[1]);
      expect(screen.getByRole('listbox', { name: 'Archive search results' })).toBeTruthy();

      // Pressing Escape from a focused filter chip closes popover and returns focus to input
      filterButtons[1].focus();
      await user.keyboard('{Escape}');
      expect(screen.queryByRole('listbox', { name: 'Archive search results' })).toBeNull();
      expect(document.activeElement).toBe(input);

      // Zero-result suggestions are also keyboard focusable and update the query
      await user.clear(input);
      await user.type(input, 'zzzznonexistentquery999');
      const suggestionBtn = await screen.findByRole('button', { name: 'Timmis' });
      expect(suggestionBtn.getAttribute('tabindex')).toBeNull();
      suggestionBtn.focus();
      await user.keyboard('{Enter}');
      expect((input as HTMLInputElement).value).toBe('Timmis');
      expect(document.activeElement).toBe(input);
    });

    it('applies modal dialog semantics and focus trapping on GalleryView mobile sheet (<640px) while keeping desktop non-modal', async () => {
      const user = userEvent.setup();
      const originalMatchMedia = window.matchMedia;

      const stubMatchMedia = (mobile: boolean) => {
        window.matchMedia = vi.fn().mockImplementation((query: string) => ({
          matches: query.includes('max-width: 639px') ? mobile : false,
          media: query,
          onchange: null,
          addListener: vi.fn(),
          removeListener: vi.fn(),
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
          dispatchEvent: vi.fn(),
        }));
      };

      try {
        // Mobile (<640px): modal dialog + focus trap + trigger restoration
        stubMatchMedia(true);
        const { unmount } = render(<GalleryView onSelectImage={vi.fn()} />);

        const toggleBtn = screen.getByRole('button', { name: /Filters & sort/i });
        await user.click(toggleBtn);

        const dialog = screen.getByRole('dialog', { name: /Filter by Era & Sort/i });
        expect(dialog.getAttribute('aria-modal')).toBe('true');
        expect(dialog.contains(document.activeElement)).toBe(true);

        const closeBtn = within(dialog).getByRole('button', { name: 'Close filters and sort' });
        const doneBtn = within(dialog).getByRole('button', { name: 'Done' });
        expect(document.activeElement).toBe(closeBtn);

        // Shift+Tab on first focusable wraps to last (Done)
        fireEvent.keyDown(document, { key: 'Tab', shiftKey: true });
        expect(document.activeElement).toBe(doneBtn);

        // Tab on last focusable wraps to first (Close)
        fireEvent.keyDown(document, { key: 'Tab' });
        expect(document.activeElement).toBe(closeBtn);

        // Escape closes dialog and restores focus to trigger
        fireEvent.keyDown(document, { key: 'Escape' });
        expect(screen.queryByRole('dialog')).toBeNull();
        expect(document.activeElement).toBe(toggleBtn);
        unmount();

        // Desktop (>=640px): non-modal popover without dialog role
        stubMatchMedia(false);
        render(<GalleryView onSelectImage={vi.fn()} />);
        const desktopToggle = screen.getByRole('button', { name: /Filters & sort/i });
        await user.click(desktopToggle);
        expect(screen.queryByRole('dialog')).toBeNull();
        expect(screen.getByText(/Filter by Era & Sort/i)).toBeTruthy();
      } finally {
        window.matchMedia = originalMatchMedia;
      }
    });

    it('implements APG Menu Button keyboard handling and Reset focus handoff in ChecklistTab', async () => {
      const user = userEvent.setup();
      render(<ChecklistTab />);

      const trigger = screen.getByRole('button', { name: /Manage data/i });
      trigger.focus();

      // ArrowDown opens menu and focuses first menuitem (Export CSV)
      fireEvent.keyDown(trigger, { key: 'ArrowDown' });
      const menu = screen.getByRole('menu', { name: 'Manage checklist data' });
      const items = within(menu).getAllByRole('menuitem');
      expect(items).toHaveLength(4);

      await waitFor(() => {
        expect(document.activeElement).toBe(items[0]);
      });

      // ArrowDown, End, Home, ArrowUp cycle with wraparound
      fireEvent.keyDown(menu, { key: 'ArrowDown' });
      expect(document.activeElement).toBe(items[1]);
      fireEvent.keyDown(menu, { key: 'End' });
      expect(document.activeElement).toBe(items[3]);
      fireEvent.keyDown(menu, { key: 'ArrowDown' });
      expect(document.activeElement).toBe(items[0]);
      fireEvent.keyDown(menu, { key: 'ArrowUp' });
      expect(document.activeElement).toBe(items[3]);
      fireEvent.keyDown(menu, { key: 'Home' });
      expect(document.activeElement).toBe(items[0]);

      // Escape closes menu and restores focus to trigger
      fireEvent.keyDown(menu, { key: 'Escape' });
      expect(screen.queryByRole('menu', { name: 'Manage checklist data' })).toBeNull();
      expect(document.activeElement).toBe(trigger);

      // ArrowUp on trigger opens and focuses last item (Reset progress)
      fireEvent.keyDown(trigger, { key: 'ArrowUp' });
      const reopenedMenu = screen.getByRole('menu', { name: 'Manage checklist data' });
      const reopenedItems = within(reopenedMenu).getAllByRole('menuitem');
      await waitFor(() => {
        expect(document.activeElement).toBe(reopenedItems[3]);
      });

      // Activating Reset progress moves focus into inline confirmation controls
      await user.click(reopenedItems[3]);
      const confirmBtn = screen.getByRole('button', { name: 'Confirm' });
      expect(document.activeElement).toBe(confirmBtn);

      // Cancelling reset returns focus to Manage data trigger
      await user.click(screen.getByRole('button', { name: 'Cancel' }));
      expect(document.activeElement).toBe(screen.getByRole('button', { name: /Manage data/i }));
    });
  });

  describe('5. Active control border contrast & Timeline pin dual-tone focus (SC 1.4.11)', () => {
    it('renders solid high-contrast borders on ExploreTab guided-tour badges and dual-tone focus on TimelineTab pins', () => {
      const { container: exploreContainer } = render(
        <ExploreTab
          onSelectTab={vi.fn()}
          onStartGuidedWalk={vi.fn()}
          onJumpToMapLandmark={vi.fn()}
          onOpenStory={vi.fn()}
        />
      );
      fireEvent.click(within(exploreContainer).getByTestId('trails-passport-toggle'));
      expect(exploreContainer.innerHTML).not.toContain('border-[#1F4E5F]/55');
      expect(exploreContainer.innerHTML).toContain('border-[#1F4E5F]');

      const { container: timelineContainer } = render(<TimelineTab />);
      fireEvent.click(within(timelineContainer).getByTestId('timeline-full-chronology-btn'));
      const pinDots = timelineContainer.querySelectorAll('[data-testid="timeline-pin-dot"]');
      expect(pinDots.length).toBeGreaterThan(0);
      const pinLabel = pinDots[0].nextElementSibling;
      expect(pinLabel?.className).toContain('group-focus-visible:ring-paper-bg');
      expect(pinLabel?.className).toContain('group-focus-visible:outline-2');
      expect(pinLabel?.className).toContain('group-focus-visible:outline-ink-primary');
    });
  });

  describe('6. Saved collection header trigger Label in Name (SC 2.5.3)', () => {
    it('omits overriding aria-label, uses sr-only sm:not-sr-only with relative positioning, and exposes singular/plural accessible name', async () => {
      window.localStorage.removeItem('bucknall-saved-collection-v1');
      const { container, unmount } = render(<App />);

      const trigger = screen.getByTestId('saved-collection-trigger');
      expect(trigger.hasAttribute('aria-label')).toBe(false);
      expect(trigger.className).toContain('relative');
      expect(trigger.innerHTML).toContain('sr-only sm:not-sr-only');
      expect(getButtonAccessibleName(trigger)).toBe('Saved 0 items in collection');
      assertButtonsSatisfyLabelInName(container);
      unmount();

      window.localStorage.setItem(
        'bucknall-saved-collection-v1',
        JSON.stringify({
          plates: [GALLERY_ITEMS[0].file],
          comparisons: [],
          sources: [],
        })
      );
      const { container: savedContainer } = render(<App />);
      const savedTrigger = screen.getByTestId('saved-collection-trigger');
      expect(savedTrigger.hasAttribute('aria-label')).toBe(false);
      expect(getButtonAccessibleName(savedTrigger)).toBe('Saved 1 item in collection');
      assertButtonsSatisfyLabelInName(savedContainer);
      window.localStorage.removeItem('bucknall-saved-collection-v1');
    });
  });

  describe('7. Wave 46 — Button border contrast (SC 1.4.11) & ExportMenu WAI-ARIA menu navigation (SC 4.1.2, 2.4.3)', () => {
    it('ensures interactive buttons in SourcesTab, CitationList, and ImageComparisonViewer do not use border-border-hairline', async () => {
      const { container: citationContainer, unmount: unmountCitation } = render(
        <CitationList sourceIds={['hmlr_price_paid', 'epc_962']} collapsible />
      );
      const toggleBtn = citationContainer.querySelector<HTMLButtonElement>(
        '[data-testid="citation-disclosure-toggle"]'
      );
      expect(toggleBtn?.className).toContain('border-control-border');
      expect(toggleBtn?.className).not.toContain('border-border-hairline');
      unmountCitation();

      const { container: sourcesContainer, unmount: unmountSources } = render(<SourcesTab />);
      await screen.findAllByText(/Cited by \(/i);
      for (const btn of Array.from(sourcesContainer.querySelectorAll('button'))) {
        expect(btn.className).not.toContain('border-border-hairline');
      }
      unmountSources();

      const { container: compareContainer, unmount: unmountCompare } = render(
        <ImageComparisonViewer selectedPairId={COMPARISON_PAIRS[0].id} onSelectPair={vi.fn()} />
      );
      for (const btn of Array.from(compareContainer.querySelectorAll('button'))) {
        expect(btn.className).not.toContain('border-border-hairline');
      }
      unmountCompare();
    });

    it('supports WAI-ARIA ArrowDown/ArrowUp/Home/End/Tab navigation, focus return, status announcement, and nested SavedCollectionDrawer Escape isolation in ExportMenu', async () => {
      const user = userEvent.setup();
      const buildContent = vi.fn(() => '@misc{test}');
      const createObjectUrlSpy = vi
        .spyOn(URL, 'createObjectURL')
        .mockReturnValue('blob:test-export');
      const revokeObjectUrlSpy = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});

      const { unmount } = render(
        <ExportMenu
          label="Export"
          itemCount={3}
          filenamePrefix="test-archive"
          buildContent={buildContent}
        />
      );

      const trigger = screen.getByRole('button', { name: 'Export' });
      trigger.focus();

      // ArrowDown opens menu and focuses first menuitem (BibTeX)
      fireEvent.keyDown(trigger, { key: 'ArrowDown' });
      const menu = await screen.findByRole('menu', { name: 'Export format options' });
      const items = within(menu).getAllByRole('menuitem');
      expect(items).toHaveLength(4);
      const countEl = within(menu).getByText('Export 3 records');
      expect(countEl.getAttribute('role')).toBe('none');

      await waitFor(() => {
        expect(document.activeElement).toBe(items[0]);
      });

      // ArrowDown, End, Home, ArrowUp wrap-around
      fireEvent.keyDown(menu, { key: 'ArrowDown' });
      expect(document.activeElement).toBe(items[1]);
      fireEvent.keyDown(menu, { key: 'End' });
      expect(document.activeElement).toBe(items[3]);
      fireEvent.keyDown(menu, { key: 'ArrowDown' });
      expect(document.activeElement).toBe(items[0]);
      fireEvent.keyDown(menu, { key: 'ArrowUp' });
      expect(document.activeElement).toBe(items[3]);
      fireEvent.keyDown(menu, { key: 'Home' });
      expect(document.activeElement).toBe(items[0]);

      // Selecting format closes menu, announces status, and restores focus to trigger
      await user.click(items[0]);
      expect(screen.queryByRole('menu')).toBeNull();
      expect(document.activeElement).toBe(trigger);
      expect(screen.getByRole('status').textContent).toContain('CSV (.csv)');

      // ArrowUp on closed trigger opens menu and focuses last item (JSON)
      fireEvent.keyDown(trigger, { key: 'ArrowUp' });
      const reopenedMenu = await screen.findByRole('menu', { name: 'Export format options' });
      const reopenedItems = within(reopenedMenu).getAllByRole('menuitem');
      await waitFor(() => {
        expect(document.activeElement).toBe(reopenedItems[3]);
      });

      // Tab closes menu without trapping focus
      fireEvent.keyDown(reopenedMenu, { key: 'Tab' });
      expect(screen.queryByRole('menu')).toBeNull();
      unmount();

      // Nested Escape inside SavedCollectionDrawer closes only ExportMenu and keeps drawer open
      window.localStorage.setItem(
        'bucknall-saved-collection-v1',
        JSON.stringify({
          plates: [GALLERY_ITEMS[0].file],
          comparisons: [],
          sources: [],
        })
      );
      const onCloseDrawer = vi.fn();
      render(
        <SavedCollectionDrawer
          open={true}
          onClose={onCloseDrawer}
          onJumpToPlate={vi.fn()}
          onJumpToComparison={vi.fn()}
          onJumpToSource={vi.fn()}
        />
      );
      const packToolsToggle = await screen.findByTestId('collection-pack-tools-toggle');
      await user.click(packToolsToggle);
      const exportPackBtn = await screen.findByRole('button', { name: /Export pack/i });
      await user.click(exportPackBtn);
      await screen.findByRole('menu', { name: /Export pack format options/i });
      fireEvent.keyDown(document, { key: 'Escape' });
      expect(screen.queryByRole('menu')).toBeNull();
      expect(onCloseDrawer).not.toHaveBeenCalled();
      expect(document.activeElement).toBe(exportPackBtn);

      window.localStorage.removeItem('bucknall-saved-collection-v1');
      createObjectUrlSpy.mockRestore();
      revokeObjectUrlSpy.mockRestore();
    });
  });
});
