import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ChecklistTab from '../components/ChecklistTab';
import { CitationList, PrintModeContext } from '../components/CitationList';
import ExploreTab from '../components/ExploreTab';
import GalleryView from '../components/GalleryView';
import HouseSubNav from '../components/HouseSubNav';
import OverviewTab from '../components/OverviewTab';
import ResidentsTab from '../components/ResidentsTab';
import StoryReaderModal from '../components/StoryReaderModal';
import { CHECKLIST, UNCONFIRMED_LEADS } from '../data/checklistData';
import { ENRICHED_LOCAL_STORIES } from '../data/localStories';
import { SOURCES } from '../data/sources';
import type { HouseSubTabId } from '../utils/hashState';

afterEach(() => {
  cleanup();
});

describe('Wave 10 — Workstream 1: Overview Hero Spread & Slim HouseSubNav', () => {
  it('renders flush 760x530 facade hero with unified 6-fact Key Facts band below', () => {
    const { container } = render(<OverviewTab onSelectImage={vi.fn()} />);

    const heroImg = screen.getByRole('img', { name: /962 Leek Road/i });
    expect(heroImg.getAttribute('width')).toBe('760');
    expect(heroImg.getAttribute('height')).toBe('530');
    expect(heroImg.closest('.bg-\\[\\#2B3A4A\\]')).toBeNull();

    const dls = [...container.querySelectorAll('dl')];
    expect(dls).toHaveLength(1);

    // Unified 3-column Key Facts band holds all 6 core facts
    const factLabels = [...dls[0].querySelectorAll('dt')].map((el) => el.textContent?.trim());
    expect(factLabels).toEqual([
      'Modern Address',
      'Historic Name',
      'Terrace Position',
      'OS 25-inch Sheet',
      'Pre-1950s Number',
      'EPC & Floor Area',
    ]);
  });

  it('renders HouseSubNav as a single slim desktop bar with alwaysScrollable overflow cues and Print Dossier button', () => {
    const houseSubTabRefs = {
      current: {} as Partial<Record<HouseSubTabId, HTMLButtonElement | null>>,
    };
    const { container } = render(
      <HouseSubNav
        activeHouseSubTab="overview"
        onSelectTab={vi.fn()}
        houseSubTabRefs={houseSubTabRefs}
        onPrintDossier={vi.fn()}
        isPreparingPrint={false}
      />
    );

    const subTablist = screen.getByRole('tablist', { name: /962 & Archive/i });
    expect(within(subTablist).getAllByRole('tab')).toHaveLength(8);
    expect(screen.getByRole('button', { name: 'Print Dossier' })).toBeTruthy();

    const brandLabel = screen.getByText('962 & Archive');
    expect(brandLabel.tagName).toBe('SPAN');

    // Wave 80: scroller stays overflow-x-auto on desktop (omits sm:overflow-visible) and exposes desktop flanking scroll cues when overflowing
    const scroller = container.querySelector('.overflow-x-auto') as HTMLDivElement;
    expect(scroller).toBeTruthy();
    expect(scroller.className).not.toContain('sm:overflow-visible');

    Object.defineProperty(scroller, 'scrollWidth', { configurable: true, value: 960 });
    Object.defineProperty(scroller, 'clientWidth', { configurable: true, value: 480 });
    Object.defineProperty(scroller, 'scrollLeft', {
      configurable: true,
      writable: true,
      value: 0,
    });
    fireEvent.scroll(scroller);

    const leftCue = screen.getByTestId('scroll-cue-left');
    const rightCue = screen.getByTestId('scroll-cue-right');
    expect(leftCue.className).toContain('hidden sm:flex');
    expect(rightCue.className).toContain('hidden sm:flex');
    expect(
      (
        within(leftCue).getByRole('button', {
          name: 'Scroll 962 & Archive sections left',
        }) as HTMLButtonElement
      ).disabled
    ).toBe(true);
    expect(
      (
        within(rightCue).getByRole('button', {
          name: 'Scroll 962 & Archive sections right',
        }) as HTMLButtonElement
      ).disabled
    ).toBe(false);
  });
});

describe('Wave 10 — Workstreams 2 & 3: Editorial Type Scale, GPU Motion & Read-Aloud Highlighting', () => {
  it('declares variable upright Newsreader WOFF2, distinct heading weights, and .text-micro-label in src/index.css', () => {
    const css = readFileSync(resolve(process.cwd(), 'src/index.css'), 'utf-8');
    expect(css).toContain('newsreader-latin-wght-normal.woff2');
    expect(css).not.toContain('newsreader-latin-wght-italic.woff2');
    expect(css).not.toContain('newsreader-latin-400-italic.woff2');
    expect(css).not.toContain('newsreader-latin-500-normal.woff2');
    expect(css).not.toContain('newsreader-latin-600-normal.woff2');
    expect(css).not.toContain('newsreader-latin-700-normal.woff2');
    expect(css).toContain('.text-micro-label');
    expect(css).toMatch(/h2\s*\{[^}]*font-weight:\s*600/s);
    expect(css).toMatch(/h3\s*\{[^}]*font-weight:\s*500/s);
  });

  it('uses scaleX GPU progress bars, italic serif hook, keyed view-reveal, rotating chevron, and no transition-all in StoryReaderModal', () => {
    const story = ENRICHED_LOCAL_STORIES[0];
    const { container } = render(
      <StoryReaderModal
        story={story}
        stories={ENRICHED_LOCAL_STORIES}
        onClose={vi.fn()}
        onNavigate={vi.fn()}
        onSelectImage={vi.fn()}
        onShowOnMap={vi.fn()}
      />
    );

    // Story hook uses italic serif deck
    const hook = screen.getByText(story.hook);
    expect(hook.className).toContain('font-serif');
    expect(hook.className).toContain('italic');

    // Progress bar uses scaleX transform instead of transition-[width]
    expect(container.innerHTML).toContain('origin-left');
    expect(container.innerHTML).toContain('scaleX(');
    expect(container.innerHTML).not.toContain('transition-[width]');
    expect(container.innerHTML).not.toContain('transition-all');

    // Keyed view-reveal wraps story body
    expect(container.querySelector('.view-reveal')).toBeTruthy();

    // Collapsible archive sources chevron rotates on open
    expect(container.innerHTML).toContain('group-open:rotate-180');
  });

  it('removes broad transition-all from ExploreTab and GalleryView and converts ExploreTab eyebrows to spans', async () => {
    const { container: exploreContainer } = render(
      <ExploreTab
        onSelectTab={vi.fn()}
        onStartGuidedWalk={vi.fn()}
        onJumpToMapLandmark={vi.fn()}
        onOpenStory={vi.fn()}
      />
    );
    expect(exploreContainer.innerHTML).not.toContain('transition-all');
    fireEvent.click(await screen.findByTestId('trails-passport-toggle'));
    const passportLabel = screen.getByText('Explorer Passport');
    expect(passportLabel.tagName.toLowerCase()).toBe('span');

    cleanup();

    const { container: galleryContainer } = render(
      <GalleryView onSelectImage={vi.fn()} onJumpToMap={vi.fn()} />
    );
    expect(galleryContainer.innerHTML).not.toContain('transition-all');
  });
});

describe('Wave 10 — Workstream 4: Compact Gallery Toolbar & Uniform Cards', () => {
  it('toggles Filters & sort popover with Escape dismissal and renders dismissible active-filter chips', async () => {
    const user = userEvent.setup();
    render(<GalleryView onSelectImage={vi.fn()} onJumpToMap={vi.fn()} />);

    const toggleBtn = screen.getByRole('button', { name: /Filters & sort/i });
    expect(toggleBtn.getAttribute('aria-expanded')).toBe('false');

    await user.click(toggleBtn);
    expect(toggleBtn.getAttribute('aria-expanded')).toBe('true');

    // Select an era filter inside the popover
    await user.click(screen.getByRole('button', { name: /1950s-1960s/i }));

    // Dismiss popover via Escape
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(toggleBtn.getAttribute('aria-expanded')).toBe('false');

    // Active-filter chip appears and can clear the era filter
    const clearEraChip = screen.getByRole('button', { name: /Era: 1950s-1960s — clear filter/i });
    expect(clearEraChip).toBeTruthy();
    await user.click(clearEraChip);
    expect(screen.queryByRole('button', { name: /Era: 1950s-1960s — clear filter/i })).toBeNull();
  });
});

describe('Wave 10 — Workstream 5: CitationList Disclosure, Residents Era Groups & Checklist Deduplication', () => {
  it('truncates CitationList at maxVisible, expands/collapses on click, and expands fully in PrintModeContext', async () => {
    const user = userEvent.setup();
    const staffsItem = CHECKLIST.find((c) => c.id === 'staffs-ro');
    expect(staffsItem).toBeDefined();
    const sourceIds = staffsItem?.sourceIds ?? [];
    expect(sourceIds.length).toBeGreaterThan(10);

    render(<CitationList sourceIds={sourceIds} sources={SOURCES} compact maxVisible={3} />);

    // Initially shows 3 links + toggle button
    expect(screen.getAllByRole('link')).toHaveLength(3);
    const toggleBtn = screen.getByRole('button', {
      name: new RegExp(`Show all ${sourceIds.length} sources`, 'i'),
    });
    expect(toggleBtn.getAttribute('aria-expanded')).toBe('false');

    // Clicking expands all sources
    await user.click(toggleBtn);
    expect(screen.getAllByRole('link')).toHaveLength(sourceIds.length);
    expect(
      screen.getByRole('button', { name: /Show fewer sources/i }).getAttribute('aria-expanded')
    ).toBe('true');

    // PrintModeContext renders all sources uncollapsed without toggle
    cleanup();
    render(
      <PrintModeContext value={true}>
        <CitationList sourceIds={sourceIds} sources={SOURCES} compact maxVisible={3} />
      </PrintModeContext>
    );
    expect(screen.getAllByRole('link')).toHaveLength(sourceIds.length);
    expect(screen.queryByRole('button', { name: /Show all/i })).toBeNull();
  });

  it('groups ResidentsTab by Pre-1950s Trent Terrace and Post-1950s Leek Road when All is selected and caps Timmis citations at 3', async () => {
    const user = userEvent.setup();
    render(<ResidentsTab onSelectImage={vi.fn()} />);

    expect(screen.getByRole('heading', { level: 3, name: 'Pre-1950s Trent Terrace' })).toBeTruthy();
    expect(screen.getByRole('heading', { level: 3, name: 'Post-1950s Leek Road' })).toBeTruthy();

    // Alderman Timmis's card shows 3 citations initially with Show all 15 sources toggle
    const timmisHeading = screen.getByRole('heading', { name: /Alderman George James Timmis/i });
    const timmisCard = timmisHeading.closest('article') as HTMLElement;
    expect(await within(timmisCard).findAllByRole('link')).toHaveLength(3);
    expect(within(timmisCard).getByRole('button', { name: /Show all 15 sources/i })).toBeTruthy();

    // Filtering by era hides the era group subheadings
    await user.click(screen.getByRole('button', { name: /^Pre-1950s \(/i }));
    expect(screen.queryByRole('heading', { level: 3, name: 'Post-1950s Leek Road' })).toBeNull();
  });

  it('caps staffs-ro citations at 3 on ChecklistTab and deduplicates quarantined lead subtitles', async () => {
    const user = userEvent.setup();
    render(<ChecklistTab />);

    const staffsButton = screen.getByRole('button', { name: /Show all 23 sources/i });
    expect(staffsButton).toBeTruthy();

    await user.click(screen.getByRole('tab', { name: /Archive Research Queue/i }));

    // Verify deriveUnconfirmedLeads produces distinct titles that do not duplicate archiveReference
    for (const id of ['lead-cooper-shelton-iron-steel', 'lead-unproven-death-candidates']) {
      const lead = UNCONFIRMED_LEADS.find((l) => l.id === id);
      expect(lead).toBeDefined();
      expect(lead?.title.trim().toLowerCase()).not.toBe(
        lead?.archiveReference.trim().toLowerCase()
      );
    }

    // Still needed: lead notes render with prose-measure and without text-xs
    const stillNeededLabels = screen.getAllByText('Still needed:');
    expect(stillNeededLabels.length).toBeGreaterThan(0);
    for (const strongEl of stillNeededLabels) {
      const noteParagraph = strongEl.closest('p');
      expect(noteParagraph).toBeTruthy();
      expect(noteParagraph?.className).toContain('prose-measure');
      expect(noteParagraph?.className).not.toContain('text-xs');
    }
  });
});
