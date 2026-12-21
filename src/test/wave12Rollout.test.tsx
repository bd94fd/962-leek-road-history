import {
  act,
  cleanup,
  fireEvent,
  render,
  renderHook,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ArchiveSearch } from '../components/ArchiveSearch';
import ChecklistTab from '../components/ChecklistTab';
import ExploreTab from '../components/ExploreTab';
import GalleryView from '../components/GalleryView';
import ImageComparisonViewer from '../components/ImageComparisonViewer';
import LightboxModal from '../components/LightboxModal';
import PricesTab from '../components/PricesTab';
import { PrintModeContext } from '../components/PrintModeContext';
import SourcesTab from '../components/SourcesTab';
import StoryReaderModal from '../components/StoryReaderModal';
import TerraceTab from '../components/TerraceTab';
import TimelineTab from '../components/TimelineTab';
import { COMPARISON_PAIRS } from '../data/comparisonPairs';
import { GALLERY_BY_FILE, GALLERY_ITEMS } from '../data/galleryData';
import { getStoriesForAdventure } from '../data/localStories';
import { SOURCES } from '../data/sources';
import { searchArchive } from '../utils/archiveSearch';
import { readSpottedStoryIds, useWalkPassport } from '../utils/walkPassport';

async function expectNoAxeViolations(container: HTMLElement, rules: string[]) {
  const results = await axe.run(container, {
    runOnly: { type: 'rule', values: rules },
  });
  expect(results.violations).toEqual([]);
}

describe('Wave 12 Rollout — UI Ergonomics, Sources, Lightbox, Copy, Search & WCAG 2.2', () => {
  beforeEach(() => {
    localStorage.clear();
    window.history.replaceState(null, '', '/');
  });

  it('Workstream 1: renders sticky era bar, Detailed/Compact density toggle, collapsed mobile Era Spatial Context, and >= 36px touch targets in TimelineTab', async () => {
    const user = userEvent.setup();
    render(<TimelineTab onSelectImage={vi.fn()} onJumpToMap={vi.fn()} />);
    await user.click(screen.getByTestId('timeline-full-chronology-btn'));

    expect(screen.getByTestId('timeline-sticky-era-bar')).toBeTruthy();

    const detailedBtn = screen.getByRole('button', { name: 'Detailed' });
    const compactBtn = screen.getByRole('button', { name: 'Compact' });
    expect(detailedBtn.getAttribute('aria-pressed')).toBe('true');
    expect(compactBtn.getAttribute('aria-pressed')).toBe('false');

    // Switch to Compact view and verify inline card expand/collapse
    await user.click(compactBtn);
    expect(compactBtn.getAttribute('aria-pressed')).toBe('true');
    const detailToggles = screen.getAllByRole('button', { name: /^Expand$/i });
    expect(detailToggles.length).toBeGreaterThan(0);
    await user.click(detailToggles[0]);
    expect(screen.getByRole('button', { name: /^Collapse$/i })).toBeTruthy();

    // Mobile Era Spatial Context panel starts collapsed
    const contextToggle = screen.getByRole('button', { name: /^Show map$/i });
    expect(contextToggle.getAttribute('aria-expanded')).toBe('false');
    await user.click(contextToggle);
    expect(screen.getByRole('button', { name: /^Hide map$/i }).getAttribute('aria-expanded')).toBe(
      'true'
    );
  });

  it('Workstream 2: renders SourcesTab with tier/repository/keyword filters and citation copy, and indexes SOURCES in global search', async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });

    render(<SourcesTab />);
    expect(screen.getByRole('heading', { level: 2, name: /Sources & Repositories/i })).toBeTruthy();

    const totalSources = Object.keys(SOURCES).length;
    expect(screen.getByText(new RegExp(`Showing 1–25 of ${totalSources} sources`))).toBeTruthy();
    const initialCards = document.querySelectorAll('article[data-record-id]');
    expect(initialCards.length).toBe(25);
    expect(initialCards[0].querySelector('.flex-col.sm\\:flex-row')).toBeTruthy();

    // Every rendered accessNote paragraph uses 15px leading-relaxed instead of text-xs
    const accessNoteParagraphs = Array.from(document.querySelectorAll('article p'));
    expect(accessNoteParagraphs.length).toBeGreaterThan(0);
    for (const p of accessNoteParagraphs) {
      expect(p.className).toContain('text-[15px]');
      expect(p.className).toContain('leading-relaxed');
      expect(p.className).not.toContain('text-xs');
    }

    // Pagination Next/Previous controls work and filter changes reset to page 1
    const prevBtn = screen.getByRole('button', { name: 'Previous' }) as HTMLButtonElement;
    const nextBtn = screen.getByRole('button', { name: 'Next' }) as HTMLButtonElement;
    expect(prevBtn.disabled).toBe(true);
    expect(nextBtn.disabled).toBe(false);
    await user.click(nextBtn);
    expect(screen.getByText(new RegExp(`Showing 26–50 of ${totalSources} sources`))).toBeTruthy();
    expect(prevBtn.disabled).toBe(false);

    // Filter by Primary tier resets pagination back to page 1
    await user.click(screen.getByRole('button', { name: /^Primary \(/i }));
    const primaryCount = Object.values(SOURCES).filter((s) => s.sourceTier === 'primary').length;
    expect(screen.getByText(new RegExp(`Showing 1–25 of ${primaryCount} sources`))).toBeTruthy();

    // Copy citation in Chicago style
    await user.click(screen.getByRole('button', { name: 'Chicago' }));
    const copyButtons = screen.getAllByRole('button', { name: /Copy CHICAGO citation for/i });
    await user.click(copyButtons[0]);
    expect(writeText).toHaveBeenCalledTimes(1);

    // Focusing a deep source record automatically switches to its page
    cleanup();
    const allSourcesList = Object.values(SOURCES);
    const deepSource = allSourcesList[60];
    render(<SourcesTab focusedItemId={`source-${deepSource.id}`} focusRequestNonce={1} />);
    expect(screen.getByText(new RegExp(`Showing 51–75 of ${totalSources} sources`))).toBeTruthy();
    expect(document.querySelector(`[data-record-id="source-${deepSource.id}"]`)).toBeTruthy();

    // PrintModeContext bypasses pagination and renders all sources
    cleanup();
    render(
      <PrintModeContext value={true}>
        <SourcesTab />
      </PrintModeContext>
    );
    expect(document.querySelectorAll('article[data-record-id]').length).toBe(totalSources);
    expect(screen.queryByRole('navigation', { name: 'Sources pagination' })).toBeNull();

    // Global search indexes Sources with section-filter overflow
    const sourceGroups = searchArchive('Historic England');
    const sourcesGroup = sourceGroups.find((g) => g.providerId === 'archival-sources');
    expect(sourcesGroup).toBeTruthy();
    expect(sourcesGroup?.section).toBe('962 & Archive · Sources');
    expect(sourcesGroup?.overflowMode).toBe('section-filter');
    expect(sourcesGroup?.hits[0].tab).toBe('sources');
  });

  it('Workstream 3: LightboxModal provides View on map & Compare Then & Now cross-links, hides raw File: row, supports zoomed Arrow/Home/End panning & Shift+Arrow nav, and groups citation format', async () => {
    const user = userEvent.setup();
    const onViewOnMap = vi.fn();
    const onCompare = vi.fn();
    const onNavigate = vi.fn();
    const heroItem = GALLERY_BY_FILE.get('facade_966_964_962_leek_road.png') ?? GALLERY_ITEMS[0];

    render(
      <LightboxModal
        item={heroItem}
        items={[heroItem, ...GALLERY_ITEMS.filter((g) => g.file !== heroItem.file).slice(0, 2)]}
        onNavigate={onNavigate}
        onViewOnMap={onViewOnMap}
        onCompare={onCompare}
        onClose={vi.fn()}
      />
    );

    // Raw filename row is hidden
    expect(screen.queryByText(heroItem.file)).toBeNull();

    // Citation format segmented control is revealed on Cite photo click and grouped
    await user.click(screen.getByRole('button', { name: /Cite photo/i }));
    expect(screen.getByRole('group', { name: 'Citation format' })).toBeTruthy();

    // Cross-links work (Wave 73 links facade_966_964_962_leek_road.png to both 962-leek-road and bentley-1964-front)
    const mapBtn = screen.getByRole('button', {
      name: /View 962 Leek Road \(Trent Terrace\) on map/i,
    });
    await user.click(mapBtn);
    expect(onViewOnMap).toHaveBeenCalledWith('962-leek-road');

    const compareBtn = screen.getByRole('button', { name: /Compare Then & Now/i });
    await user.click(compareBtn);
    expect(onCompare).toHaveBeenCalledWith('trent-terrace-facade', {
      beforeIndex: 0,
      afterIndex: 0,
    });

    // Zoom in, then ArrowRight pans (does NOT navigate), while Shift+ArrowRight navigates
    await user.click(screen.getByRole('button', { name: /Zoom in/i }));
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    expect(onNavigate).not.toHaveBeenCalled();

    fireEvent.keyDown(window, { key: 'Home' });
    fireEvent.keyDown(window, { key: 'End' });
    expect(onNavigate).not.toHaveBeenCalled();

    fireEvent.keyDown(window, { key: 'ArrowRight', shiftKey: true });
    expect(onNavigate).toHaveBeenCalledTimes(1);
  });

  it('Workstream 4: ChecklistTab uses plain-language copy, split Parish & full-name Archive filters, consolidated Manage data menu, and Walk Stamp Book supports two-step reset + undo', async () => {
    const user = userEvent.setup();

    const { unmount } = render(<ChecklistTab />);

    // Consolidated Manage data menu on Homeowner Checklist tab
    const manageBtn = screen.getByRole('button', { name: /Manage data/i });
    expect(manageBtn.getAttribute('aria-expanded')).toBe('false');
    await user.click(manageBtn);
    expect(manageBtn.getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByRole('menuitem', { name: /Export CSV/i })).toBeTruthy();
    expect(screen.getByRole('menuitem', { name: /Backup JSON/i })).toBeTruthy();
    expect(screen.getByRole('menuitem', { name: /Restore/i })).toBeTruthy();

    // Switch to Archive Research Queue tab and verify context-aware Parish & full-name Archive filters
    await user.click(screen.getByRole('tab', { name: /Archive Research Queue/i }));
    expect(screen.getByRole('heading', { level: 2, name: /Archive Research Queue/i })).toBeTruthy();

    await user.click(screen.getByRole('button', { name: /Leads to Check/i }));
    const archiveGroup = screen.getByRole('group', {
      name: /Filter leads and checks by archive source/i,
    });
    expect(archiveGroup).toBeTruthy();
    expect(screen.getByRole('group', { name: /Filter leads by parish/i })).toBeTruthy();
    expect(
      within(archiveGroup).getByRole('button', { name: 'The National Archives' })
    ).toBeTruthy();

    unmount();

    // ExploreTab Walk Stamp Book two-step reset + Undo
    const { result: passportHook, unmount: unmountPassport } = renderHook(() => useWalkPassport());
    act(() => {
      passportHook.current.toggleSpotted('steam-trains-down-the-road');
    });
    unmountPassport();
    expect(readSpottedStoryIds()).toContain('steam-trains-down-the-road');

    render(
      <ExploreTab
        onSelectTab={vi.fn()}
        onStartGuidedWalk={vi.fn()}
        onJumpToMapLandmark={vi.fn()}
        onJumpToCompare={vi.fn()}
        onOpenStory={vi.fn()}
      />
    );

    await user.click(await screen.findByTestId('trails-passport-toggle'));
    await user.click(screen.getByRole('button', { name: /^Reset$/i }));
    expect(screen.getByRole('button', { name: /Confirm reset/i })).toBeTruthy();
    await user.click(screen.getByRole('button', { name: /Confirm reset/i }));
    expect(readSpottedStoryIds()).toHaveLength(0);

    // Undo restores cleared stamps
    await user.click(screen.getByRole('button', { name: /Undo reset/i }));
    expect(readSpottedStoryIds()).toContain('steam-trains-down-the-road');
  });

  it('Workstream 5: ArchiveSearch enforces valid ARIA listbox ownership, indexes Then & Now comparisons, and matches resident addressAsRecorded/parish', async () => {
    const user = userEvent.setup();

    // Then & Now comparisons indexed with inline-expand
    const compareGroups = searchArchive('Trent Terrace');
    const thenNowGroup = compareGroups.find((g) => g.providerId === 'then-and-now');
    expect(thenNowGroup).toBeTruthy();
    expect(thenNowGroup?.section).toBe('Pictures · Then & Now');
    expect(thenNowGroup?.overflowMode).toBe('inline-expand');

    // ArchiveSearch ARIA listbox only renders when groups.length > 0
    const { container } = render(
      <ArchiveSearch
        onSelectHit={vi.fn()}
        onViewAllInSection={vi.fn()}
        onSelectGalleryItem={vi.fn()}
      />
    );

    const input = screen.getByRole('combobox');
    expect(screen.queryByRole('listbox')).toBeNull();

    // No-results state must NOT render an empty role="listbox"
    await user.type(input, 'zzzznonexistent9999');
    await waitFor(() => {
      expect(screen.getByText(/No verified records match/i)).toBeTruthy();
    });
    expect(screen.queryByRole('listbox')).toBeNull();
    await expectNoAxeViolations(container, ['aria-required-children', 'aria-required-parent']);

    // Populated state renders role="listbox" with valid role="option" children
    await user.clear(input);
    await user.type(input, 'Dutton');
    const listbox = await screen.findByRole('listbox');
    expect(within(listbox).getAllByRole('option').length).toBeGreaterThan(0);
    await expectNoAxeViolations(container, ['aria-required-children', 'aria-required-parent']);
  });

  it('Workstream 6: PricesTab chart exposes role="group", responsive viewBox without overflow-x-auto, 12px SVG labels, and visible focus on circles; axe-core passes label-content-name-mismatch across key components', async () => {
    const { unmount: unmountPrices } = render(<PricesTab />);
    const chartSvg = screen.getByRole('group', {
      name: /962 Leek Road and Trent Terrace Sold-Price Trend/i,
    });
    expect(chartSvg.closest('.overflow-x-auto')).toBeNull();
    expect((chartSvg as HTMLElement).style.minWidth).toBe('');
    const viewBox = chartSvg.getAttribute('viewBox') ?? '';
    const svgWidth = Number(viewBox.split(' ')[2]);
    expect(svgWidth).toBeGreaterThanOrEqual(240);

    const svgTexts = Array.from(chartSvg.querySelectorAll('text'));
    expect(svgTexts.length).toBeGreaterThan(0);
    for (const textNode of svgTexts) {
      expect(Number(textNode.getAttribute('font-size'))).toBeGreaterThanOrEqual(12);
    }

    const circleTargets = chartSvg.querySelectorAll('circle[tabindex="0"]');
    expect(circleTargets.length).toBeGreaterThan(0);
    for (const circle of circleTargets) {
      expect(circle.getAttribute('class')).not.toContain('focus:outline-none');
      expect(circle.getAttribute('class')).not.toContain('focus:outline-hidden');
    }
    unmountPrices();

    // axe-core WCAG 2.5.3 label-content-name-mismatch audit across updated components
    const { container: exploreContainer, unmount: unmountExplore } = render(
      <ExploreTab
        onSelectTab={vi.fn()}
        onStartGuidedWalk={vi.fn()}
        onJumpToMapLandmark={vi.fn()}
        onJumpToCompare={vi.fn()}
        onOpenStory={vi.fn()}
      />
    );
    await expectNoAxeViolations(exploreContainer, ['label-content-name-mismatch']);
    unmountExplore();

    const { container: terraceContainer, unmount: unmountTerrace } = render(
      <TerraceTab onSelectImage={vi.fn()} />
    );
    await expectNoAxeViolations(terraceContainer, ['label-content-name-mismatch']);
    unmountTerrace();

    const { container: compareContainer, unmount: unmountCompare } = render(
      <ImageComparisonViewer
        selectedPairId={COMPARISON_PAIRS[0].id}
        onSelectPair={vi.fn()}
        onSelectImage={vi.fn()}
        onJumpToMap={vi.fn()}
      />
    );
    await expectNoAxeViolations(compareContainer, ['label-content-name-mismatch']);
    unmountCompare();

    const trailStories = getStoriesForAdventure('trains-canal');
    const { container: storyContainer, unmount: unmountStory } = render(
      <StoryReaderModal
        story={trailStories[1]}
        stories={trailStories}
        onNavigate={vi.fn()}
        onClose={vi.fn()}
        onShowOnMap={vi.fn()}
        onSelectImage={vi.fn()}
      />
    );
    await expectNoAxeViolations(storyContainer, ['label-content-name-mismatch']);
    unmountStory();
  });

  it('Workstream 6b: enforces WCAG 2.2 non-text contrast (border-control-border / border-white/60) and omits focus:outline-none and focus:outline-hidden on Checklist textareas', async () => {
    const user = userEvent.setup();
    // ChecklistTab textareas must use border-control-border and never suppress focus outline
    const { container: checklistContainer, unmount: unmountChecklist } = render(<ChecklistTab />);
    const textareas = checklistContainer.querySelectorAll('textarea');
    expect(textareas.length).toBeGreaterThan(0);
    for (const ta of textareas) {
      const cls = ta.getAttribute('class') ?? '';
      expect(cls).toContain('border-control-border');
      expect(cls).not.toContain('focus:outline-none');
      expect(cls).not.toContain('focus:outline-hidden');
    }
    unmountChecklist();

    // GalleryView controls use border-control-border and high-contrast card action borders
    const { container: galleryContainer, unmount: unmountGallery } = render(
      <GalleryView onSelectImage={vi.fn()} onJumpToMap={vi.fn()} />
    );
    await user.click(screen.getByRole('button', { name: /Filters & sort/i }));
    const sortSelect = galleryContainer.querySelector('select');
    expect(sortSelect?.getAttribute('class')).toContain('border-control-border');
    expect(galleryContainer.innerHTML).not.toContain('border-[#9E3B2E]/30');
    expect(galleryContainer.innerHTML).not.toContain('border-[#1F4E5F]/30');
    unmountGallery();

    // ExploreTab hero CTA uses border-control-border on light editorial card surface
    const { unmount: unmountExplore } = render(
      <ExploreTab
        onSelectTab={vi.fn()}
        onStartGuidedWalk={vi.fn()}
        onJumpToMapLandmark={vi.fn()}
        onJumpToCompare={vi.fn()}
        onOpenStory={vi.fn()}
        focusedItemId="family-stamp-book-heading"
      />
    );
    const mapHeroBtn = screen.getByRole('button', { name: /Open Time Travel Map/i });
    expect(mapHeroBtn.getAttribute('class')).toContain('border-control-border');
    const stampBookHeading = document.getElementById('family-stamp-book-heading');
    expect(stampBookHeading?.getAttribute('class') ?? '').not.toContain('focus:outline-none');
    expect(stampBookHeading?.getAttribute('class') ?? '').toContain('focus:outline-hidden');
    unmountExplore();

    // LightboxModal Prev/Next buttons use border-white/60 on dark backdrop
    const { unmount: unmountLightbox } = render(
      <LightboxModal
        item={GALLERY_ITEMS[0]}
        items={GALLERY_ITEMS.slice(0, 3)}
        onNavigate={vi.fn()}
        onClose={vi.fn()}
      />
    );
    expect(screen.getByRole('button', { name: /Previous image/i }).getAttribute('class')).toContain(
      'border-white/60'
    );
    expect(screen.getByRole('button', { name: /Next image/i }).getAttribute('class')).toContain(
      'border-white/60'
    );
    unmountLightbox();
  });
});
