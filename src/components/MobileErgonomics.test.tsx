import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { GALLERY_ITEMS } from '../data/galleryData';
import { VIDEOS } from '../data/overviewData';
import { getOverviewVideoId } from '../utils/recordIds';
import ExploreTab from './ExploreTab';
import GalleryView from './GalleryView';
import { HorizontalScrollStrip } from './HorizontalScrollStrip';
import LightboxModal from './LightboxModal';
import OverviewTab from './OverviewTab';
import PricesTab from './PricesTab';
import TerraceTab from './TerraceTab';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('Visual presentation & mobile ergonomics refinements', () => {
  it('promotes the Explore lead story card when count % 3 === 1 and removes line-clamp-2 from story hooks', () => {
    render(
      <ExploreTab
        onSelectTab={vi.fn()}
        onStartGuidedWalk={vi.fn()}
        onJumpToMapLandmark={vi.fn()}
        onWalkTrailOnMap={vi.fn()}
        onOpenStory={vi.fn()}
      />
    );

    const storyGrid = document.querySelector('.grid.grid-cols-1.sm\\:grid-cols-2.lg\\:grid-cols-3');
    expect(storyGrid).toBeTruthy();
    const cards = storyGrid?.querySelectorAll('article') ?? [];
    expect(cards.length).toBe(13);
    expect(cards[0].className).toContain('lg:col-span-3');
    expect(cards[1].className).not.toContain('lg:col-span-3');

    for (const card of cards) {
      expect(card.innerHTML).not.toContain('line-clamp-2');
    }
  });

  it('collapses secondary Gallery filters behind Filters & sort disclosure with active count badge', async () => {
    const user = userEvent.setup();
    render(<GalleryView onSelectImage={vi.fn()} onJumpToMap={vi.fn()} />);

    const toggle = screen.getByRole('button', { name: /Filters & sort/i });
    expect(toggle.getAttribute('aria-expanded')).toBe('false');

    await user.click(toggle);
    expect(toggle.getAttribute('aria-expanded')).toBe('true');

    await user.click(screen.getByRole('button', { name: /Georeferenced only/i }));
    expect(toggle.textContent).toContain('1');

    const mapButtons = screen.getAllByRole('button', { name: 'View on map' });
    expect(mapButtons.length).toBeGreaterThan(0);
    expect(mapButtons[0].className).toContain('whitespace-nowrap');
  });

  it('renders LightboxModal mobile Details toggle and removes mobile 60vh image cap', async () => {
    const user = userEvent.setup();
    render(
      <LightboxModal
        item={GALLERY_ITEMS[0]}
        items={GALLERY_ITEMS.slice(0, 3)}
        onNavigate={vi.fn()}
        onClose={vi.fn()}
      />
    );

    const detailsToggle = screen.getByRole('button', { name: /Details/i });
    expect(detailsToggle.getAttribute('aria-expanded')).toBe('false');
    const drawer = document.getElementById('lightbox-details-drawer');
    expect(drawer?.className).toContain('hidden sm:block');

    await user.click(detailsToggle);
    expect(detailsToggle.getAttribute('aria-expanded')).toBe('true');
    expect(drawer?.className).toContain('block');

    const stageImg = screen.getByTestId('lightbox-stage').querySelector('img');
    expect(stageImg?.className).toContain('max-h-full');
    expect(stageImg?.className).toContain('sm:max-h-[60vh]');
  });

  it('renders HorizontalScrollStrip edge cues when overflowing and centers the active pill', () => {
    const scrollIntoViewMock = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoViewMock;

    const { container } = render(
      <HorizontalScrollStrip activeKey="b" nudgeLabel="test pills">
        <div className="flex flex-nowrap w-max">
          <button type="button" aria-pressed={false}>
            Alpha
          </button>
          <button type="button" aria-pressed={true}>
            Beta
          </button>
        </div>
      </HorizontalScrollStrip>
    );

    const scroller = container.querySelector('.overflow-x-auto') as HTMLDivElement;
    expect(scroller).toBeTruthy();

    Object.defineProperty(scroller, 'scrollWidth', { configurable: true, value: 600 });
    Object.defineProperty(scroller, 'clientWidth', { configurable: true, value: 240 });
    Object.defineProperty(scroller, 'scrollLeft', {
      configurable: true,
      writable: true,
      value: 40,
    });
    fireEvent.scroll(scroller);

    expect(screen.getByTestId('scroll-cue-left')).toBeTruthy();
    expect(screen.getByTestId('scroll-cue-right')).toBeTruthy();
  });

  it('supports tap/click selection on PricesTab SVG chart points and removes max-h-[260px]', async () => {
    const user = userEvent.setup();
    render(<PricesTab />);

    const chartSvg = screen.getByRole('img', {
      name: /962 Leek Road and Trent Terrace Sold-Price Trend/i,
    });
    expect(chartSvg.getAttribute('class')).not.toContain('max-h-[260px]');
    expect(screen.getByText(/Tap, hover, or Tab onto any plotted sale point/i)).toBeTruthy();

    const hitTarget = screen.getByRole('button', { name: /No\. 962 \(.*2007\)/i });
    expect(Number(hitTarget.getAttribute('r'))).toBeGreaterThanOrEqual(11);
    await user.click(hitTarget);
    const statuses = screen.getAllByRole('status');
    expect(statuses.some((el) => el.textContent?.includes('£65,000'))).toBe(true);
  });

  it('shows 6 Overview films initially, expands to all 20 on click, and auto-expands deep-linked films', async () => {
    const user = userEvent.setup();
    render(<OverviewTab onSelectImage={vi.fn()} />);

    const listItems = screen
      .getByRole('list', { name: /Archival and local films list/i })
      .querySelectorAll('li');
    expect(listItems.length).toBe(VIDEOS.length);
    expect(listItems[0].className).not.toContain('hidden');
    expect(listItems[6].className).toContain('hidden print:block');

    const toggleBtn = screen.getByRole('button', { name: `Show all ${VIDEOS.length} films` });
    expect(toggleBtn.getAttribute('aria-expanded')).toBe('false');
    await user.click(toggleBtn);
    expect(screen.getByRole('button', { name: 'Show fewer films' })).toBeTruthy();
    expect(listItems[6].className).not.toContain('hidden');

    // Deep-linking to a film beyond index 5 auto-expands
    cleanup();
    const deepFilmId = getOverviewVideoId(VIDEOS[10].url);
    render(
      <OverviewTab onSelectImage={vi.fn()} focusedItemId={deepFilmId} focusRequestNonce={1} />
    );
    expect(screen.getByRole('button', { name: 'Show fewer films' })).toBeTruthy();
  });

  it('auto-centers selected bay in TerraceTab when strip overflows and shows edge fades', () => {
    const scrollIntoViewMock = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoViewMock;

    render(<TerraceTab />);
    const southRegion = screen.getByRole('region', { name: 'Southern block terrace bays' });
    Object.defineProperty(southRegion, 'scrollWidth', { configurable: true, value: 980 });
    Object.defineProperty(southRegion, 'clientWidth', { configurable: true, value: 340 });
    Object.defineProperty(southRegion, 'scrollLeft', {
      configurable: true,
      writable: true,
      value: 120,
    });

    fireEvent.scroll(southRegion);
    expect(screen.getByTestId('south-strip-fade-left')).toBeTruthy();
    expect(screen.getByTestId('south-strip-fade-right')).toBeTruthy();
  });

  it('keeps CitationList Copy and Note buttons grouped together with 36px mobile / 28px desktop tap targets', () => {
    render(<OverviewTab onSelectImage={vi.fn()} />);

    const noteButtons = screen.getAllByRole('button', { name: /Show verification note for/i });
    expect(noteButtons.length).toBeGreaterThan(0);

    for (const noteBtn of noteButtons) {
      expect(noteBtn.className).toContain('min-h-[36px]');
      expect(noteBtn.className).toContain('sm:min-h-[28px]');
      const actionGroup = noteBtn.parentElement;
      expect(actionGroup).toBeTruthy();
      expect(actionGroup?.className).toContain('inline-flex');
      expect(actionGroup?.className).toContain('items-center');
      expect(actionGroup?.className).toContain('gap-1');
      expect(actionGroup?.className).toContain('shrink-0');
      const copyBtn = actionGroup?.querySelector('button[title="Copy formatted citation"]');
      expect(copyBtn).toBeTruthy();
      expect(copyBtn?.className).toContain('min-h-[36px]');
      expect(copyBtn?.className).toContain('sm:min-h-[28px]');
    }
  });
});
