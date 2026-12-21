import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Profiler } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { GALLERY_ITEMS } from '../data/galleryData';
import { VIDEOS } from '../data/overviewData';
import { TIMELINE_SPATIAL_LAYERS } from '../data/timelineSpatialLayers';
import { getOverviewVideoId } from '../utils/recordIds';
import ChecklistTab from './ChecklistTab';
import { CitationList } from './CitationList';
import ExploreTab from './ExploreTab';
import GalleryView from './GalleryView';
import { HorizontalScrollStrip } from './HorizontalScrollStrip';
import LightboxModal from './LightboxModal';
import OverviewTab from './OverviewTab';
import PricesTab from './PricesTab';
import { PrintModeContext } from './PrintModeContext';
import { SourceNavigationContext } from './SourceNavigationContext';
import TerraceTab from './TerraceTab';
import TimelineTab from './TimelineTab';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('Visual presentation & mobile ergonomics refinements', () => {
  it('promotes the Explore lead story card when count % 3 === 1 and removes line-clamp-2 from story hooks', async () => {
    const { unmount } = render(
      <ExploreTab
        onSelectTab={vi.fn()}
        onStartGuidedWalk={vi.fn()}
        onJumpToMapLandmark={vi.fn()}
        onWalkTrailOnMap={vi.fn()}
        onOpenStory={vi.fn()}
      />
    );

    const storyGrid = await waitFor(() => {
      const el = document.querySelector('.grid.grid-cols-1.sm\\:grid-cols-2.lg\\:grid-cols-3');
      expect(el).toBeTruthy();
      return el;
    });
    const allCards = storyGrid?.querySelectorAll('article') ?? [];
    expect(allCards.length).toBe(32);

    for (const card of allCards) {
      expect(card.innerHTML).not.toContain('line-clamp-2');
    }
    unmount();

    // Filter to a subset with count % 3 === 1 ('trains-canal' -> 10 stories) so the lead story card is promoted to lg:col-span-3
    render(
      <ExploreTab
        onSelectTab={vi.fn()}
        onStartGuidedWalk={vi.fn()}
        onJumpToMapLandmark={vi.fn()}
        onWalkTrailOnMap={vi.fn()}
        onOpenStory={vi.fn()}
        initialAdventureId="trains-canal"
      />
    );
    const filteredGrid = await waitFor(() => {
      const el = document.querySelector('.grid.grid-cols-1.sm\\:grid-cols-2.lg\\:grid-cols-3');
      expect(el).toBeTruthy();
      return el;
    });
    const filteredCards = filteredGrid?.querySelectorAll('article') ?? [];
    expect(filteredCards.length).toBeGreaterThanOrEqual(4);
    expect(filteredCards.length % 3).toBe(1);
    expect(filteredCards[0].className).toContain('lg:col-span-3');
    expect(filteredCards[1].className).not.toContain('lg:col-span-3');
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
    expect(mapButtons[0].parentElement?.className).toContain('relative');
    expect(mapButtons[0].parentElement?.className).toContain('z-10');

    // Source attributions wrap to 2 lines instead of single-line truncate (licence badge removed in Wave 53)
    const firstCard = mapButtons[0].closest('figure');
    expect(firstCard).toBeTruthy();
    const sourceLine = firstCard?.querySelector('figcaption p.text-copy-secondary[title]');
    if (sourceLine) {
      expect(sourceLine.className).toContain('line-clamp-2');
      expect(sourceLine.className).not.toContain('truncate');
    }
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
    expect(stageImg?.className).not.toContain('sm:max-h-[60vh]');
    expect(screen.getByTestId('lightbox-panel').className).toContain('sm:h-[88vh]');
    expect(screen.getByTestId('lightbox-stage').className).toContain('sm:px-16');
    expect(screen.getByTestId('lightbox-transform-wrapper').className).toContain('h-full');
    expect(screen.getByTestId('lightbox-transform-wrapper').className).toContain('w-full');

    const metaList = document.getElementById('lightbox-meta');
    expect(metaList).toBeTruthy();
    const cellWrappers = metaList?.querySelectorAll(':scope > div') ?? [];
    expect(cellWrappers.length).toBeGreaterThan(0);
    for (const cell of cellWrappers) {
      expect(cell.className).toContain('min-w-0');
    }
    expect(metaList?.textContent).not.toContain(GALLERY_ITEMS[0].file);
  });

  it('pins LightboxModal mobile navigation outside the Details scroll drawer and exposes Download/Copy link in Image tools tray on mobile', async () => {
    const user = userEvent.setup();
    const originalMatchMedia = window.matchMedia;
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query === '(max-width: 639px)',
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    try {
      render(
        <LightboxModal
          item={GALLERY_ITEMS[0]}
          items={GALLERY_ITEMS.slice(0, 3)}
          onNavigate={vi.fn()}
          onClose={vi.fn()}
        />
      );

      const mobileFooter = screen.getByTestId('lightbox-mobile-nav-footer');
      const detailsScroll = screen.getByTestId('lightbox-details-scroll');
      expect(detailsScroll.contains(mobileFooter)).toBe(false);
      expect(mobileFooter.className).toContain('shrink-0');
      expect(within(mobileFooter).getByRole('button', { name: 'Previous image' })).toBeTruthy();
      expect(within(mobileFooter).getByRole('button', { name: 'Next image' })).toBeTruthy();

      expect(screen.getByRole('button', { name: 'Copy link to image' })).toBeTruthy();

      const toolsBtn = screen.getByRole('button', { name: 'Image tools' });
      expect(toolsBtn.getAttribute('aria-expanded')).toBe('false');
      await user.click(toolsBtn);
      expect(toolsBtn.getAttribute('aria-expanded')).toBe('true');

      const toolsTray = screen.getByTestId('lightbox-mobile-tools-tray');
      expect(within(toolsTray).getByRole('link', { name: /Download/i })).toBeTruthy();
      expect(within(toolsTray).getByRole('button', { name: 'Zoom in' })).toBeTruthy();
    } finally {
      window.matchMedia = originalMatchMedia;
    }
  });

  it('renders HorizontalScrollStrip edge cues when overflowing and centers the active pill', () => {
    const scrollIntoViewMock = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoViewMock;

    const { container } = render(
      <HorizontalScrollStrip activeKey="b" mobileControls="flanking" nudgeLabel="test pills">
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

    const leftCue = screen.getByTestId('scroll-cue-left');
    const rightCue = screen.getByTestId('scroll-cue-right');
    expect(leftCue).toBeTruthy();
    expect(rightCue).toBeTruthy();
    expect(leftCue.className).not.toContain('absolute');
    expect(rightCue.className).not.toContain('absolute');
    expect(scroller.contains(leftCue)).toBe(false);
    expect(scroller.contains(rightCue)).toBe(false);

    // At the start edge, left chevron stays mounted and disabled instead of unmounting
    scroller.scrollLeft = 0;
    fireEvent.scroll(scroller);
    const leftBtn = within(screen.getByTestId('scroll-cue-left')).getByRole('button');
    const rightBtn = within(screen.getByTestId('scroll-cue-right')).getByRole('button');
    expect((leftBtn as HTMLButtonElement).disabled).toBe(true);
    expect((rightBtn as HTMLButtonElement).disabled).toBe(false);
  });

  it('supports tap/click and keyboard selection on PricesTab SVG chart points and removes max-h-[260px]', async () => {
    const user = userEvent.setup();
    render(<PricesTab />);

    const chartSvg = screen.getByRole('group', {
      name: /962 Leek Road and Trent Terrace Sold-Price Trend/i,
    });
    expect(chartSvg.getAttribute('class')).not.toContain('max-h-[260px]');
    expect(screen.getByText(/Tap, hover, or Tab onto any plotted sale point/i)).toBeTruthy();

    // Both reference-line labels render at default desktop width
    expect(screen.getByTestId('chart-avg-label-2026').textContent).toContain('2026 avg £92,833');
    expect(screen.getByTestId('chart-avg-label-3yr').textContent).toContain('3-yr avg £90,100');

    // No. 962 target marker: click pins, Enter toggles off, Space toggles back on
    const targetHit = screen.getByRole('button', { name: /No\. 962 \(.*2007\)/i });
    expect(Number(targetHit.getAttribute('r'))).toBeGreaterThanOrEqual(11);
    expect(targetHit.getAttribute('aria-pressed')).toBe('false');
    await user.click(targetHit);
    expect(targetHit.getAttribute('aria-pressed')).toBe('true');
    expect(screen.getAllByRole('status').some((el) => el.textContent?.includes('£65,000'))).toBe(
      true
    );

    fireEvent.keyDown(targetHit, { key: 'Enter' });
    expect(targetHit.getAttribute('aria-pressed')).toBe('false');
    fireEvent.keyDown(targetHit, { key: ' ' });
    expect(targetHit.getAttribute('aria-pressed')).toBe('true');
    fireEvent.keyDown(targetHit, { key: ' ' });
    expect(targetHit.getAttribute('aria-pressed')).toBe('false');

    // Terrace scatter marker: focus updates status, blur clears, Enter/Space pins
    const scatterHit = within(chartSvg)
      .getAllByRole('button')
      .find((el) => el.getAttribute('aria-label')?.includes('Leek Road:'));
    expect(scatterHit).toBeTruthy();
    if (scatterHit) {
      expect(scatterHit.getAttribute('aria-pressed')).toBe('false');
      const scatterLabel = scatterHit.getAttribute('aria-label') ?? '';
      const housePrefix = scatterLabel.split(':')[0];
      fireEvent.focus(scatterHit);
      expect(
        screen.getAllByRole('status').some((el) => el.textContent?.includes(housePrefix))
      ).toBe(true);
      fireEvent.blur(scatterHit);
      expect(screen.getByText(/Tap, hover, or Tab onto any plotted sale point/i)).toBeTruthy();

      fireEvent.keyDown(scatterHit, { key: 'Enter' });
      expect(scatterHit.getAttribute('aria-pressed')).toBe('true');
      expect(
        screen.getAllByRole('status').some((el) => el.textContent?.includes(housePrefix))
      ).toBe(true);
      fireEvent.keyDown(scatterHit, { key: ' ' });
      expect(scatterHit.getAttribute('aria-pressed')).toBe('false');
    }
  });

  it('shows 6 Overview films initially, expands to all 20 on click, and auto-expands deep-linked films', async () => {
    const user = userEvent.setup();
    render(<OverviewTab onSelectImage={vi.fn()} />);

    const listItems = screen
      .getByRole('list', { name: /Archival and local films list/i })
      .querySelectorAll('li');
    expect(listItems.length).toBe(VIDEOS.length);
    expect(listItems[0].classList.contains('hidden')).toBe(false);
    expect(listItems[6].className).toContain('hidden print:block');

    const toggleBtn = screen.getByRole('button', { name: `Show all ${VIDEOS.length} films` });
    expect(toggleBtn.getAttribute('aria-expanded')).toBe('false');
    await user.click(toggleBtn);
    expect(screen.getByRole('button', { name: 'Show fewer films' })).toBeTruthy();
    expect(listItems[6].classList.contains('hidden')).toBe(false);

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

  it('frames TerraceTab linked archival plates adaptively (4:3 cover for photos, clamped aspect matte for documents) with 14px captions across bays', async () => {
    const user = userEvent.setup();
    render(<TerraceTab />);
    const heading = screen.getByRole('heading', { name: /Linked Archival Plates for No\. 962/i });
    const section = heading.parentElement;
    expect(section).toBeTruthy();
    const grid = section?.querySelector('div.grid');
    expect(grid?.className).toContain('items-start');

    const buttons = Array.from(section?.querySelectorAll('button') ?? []);
    expect(buttons.length).toBe(3);

    for (const btn of buttons) {
      expect(btn.className).toContain('flex-col');
      const captionDiv = btn.lastElementChild as HTMLElement;
      expect(captionDiv.className).toContain('text-sm');
      expect(captionDiv.className).toContain('leading-normal');

      const frame = btn.firstElementChild as HTMLElement;
      const mode = frame.getAttribute('data-terrace-plate-mode');
      const img = btn.querySelector('img');
      expect(frame.className).toContain('overflow-hidden');
      if (mode === 'cover') {
        expect(frame.className).toContain('aspect-[4/3]');
        expect(frame.className).not.toContain('h-28');
        expect(img?.className).toContain('object-cover');
      } else {
        expect(mode).toBe('matte');
        expect(frame.style.aspectRatio).toBeTruthy();
        const aspect = Number.parseFloat(frame.style.aspectRatio);
        expect(aspect).toBeGreaterThanOrEqual(1);
        expect(aspect).toBeLessThanOrEqual(3.2);
        expect(img?.className).toContain('object-contain');
      }
    }

    // Bay 962 includes 1 photo (cover) + 2 document-lossless plates (matte)
    expect(section?.querySelectorAll('[data-terrace-plate-mode="cover"]').length).toBe(1);
    expect(section?.querySelectorAll('[data-terrace-plate-mode="matte"]').length).toBe(2);

    // Bay 956 (landscape cellar floorplan) and Bay 1018 (portrait floorplan clamped >= 1) stay uncropped
    await user.click(screen.getByRole('button', { name: /^956 Leek Road/i }));
    const heading956 = screen.getByRole('heading', {
      name: /Linked Archival Plates for No\. 956/i,
    });
    const matte956 = heading956.parentElement?.querySelectorAll(
      '[data-terrace-plate-mode="matte"]'
    );
    expect(matte956?.length ?? 0).toBeGreaterThan(0);

    await user.click(screen.getByRole('button', { name: /^1018 Leek Road/i }));
    const heading1018 = screen.getByRole('heading', {
      name: /Linked Archival Plates for No\. 1018/i,
    });
    const matte1018 = Array.from(
      heading1018.parentElement?.querySelectorAll<HTMLElement>(
        '[data-terrace-plate-mode="matte"]'
      ) ?? []
    );
    expect(matte1018.length).toBeGreaterThan(0);
    for (const el of matte1018) {
      expect(Number.parseFloat(el.style.aspectRatio)).toBeGreaterThanOrEqual(1);
    }
  });

  it('renders TimelineTab era maps with adaptive framing, circular CSS dots, and mobile numbered badges + legend strip', async () => {
    const user = userEvent.setup();
    render(<TimelineTab onSelectImage={vi.fn()} onJumpToMap={vi.fn()} />);
    await user.click(screen.getByTestId('timeline-full-chronology-btn'));

    const eraPanel = screen.getByRole('complementary', { name: 'Synchronized Era Map Panel' });
    const mapFrame = within(eraPanel).getByTestId('timeline-era-map-frame');
    expect(mapFrame.className).not.toContain('aspect-[4/3]');
    expect(mapFrame.style.aspectRatio).toBeTruthy();
    expect(mapFrame.querySelector('svg[preserveAspectRatio="none"]')).toBeNull();

    const dots = within(eraPanel).getAllByTestId('timeline-pin-dot');
    expect(dots.length).toBe(TIMELINE_SPATIAL_LAYERS.All.landmarks.length);
    for (const dot of dots) {
      expect(dot.className).toContain('rounded-full');
    }

    const badges = within(eraPanel).getAllByTestId('timeline-mobile-pin-badge');
    expect(badges.length).toBe(TIMELINE_SPATIAL_LAYERS.All.landmarks.length);
    expect(badges[0].textContent).toBe('1');

    const legend = within(eraPanel).getByTestId('timeline-mobile-pin-legend');
    expect(
      within(legend).getByRole('button', {
        name: `1. ${TIMELINE_SPATIAL_LAYERS.All.landmarks[0].label}`,
      })
    ).toBeTruthy();

    // Switching to Victorian 012-SE (calibrated in Wave 73) shows calibrated mobile badges and legend
    await user.click(screen.getByRole('button', { name: /Victorian \(/i }));
    let altPlateBtn: HTMLElement | undefined;
    await waitFor(() => {
      const layerBtns = within(
        within(eraPanel).getByRole('group', { name: 'Era map layers' })
      ).getAllByRole('button');
      altPlateBtn = layerBtns.find((btn) => (btn.getAttribute('title') ?? '').includes('012-SE'));
      expect(altPlateBtn).toBeTruthy();
    });
    if (altPlateBtn) {
      await user.click(altPlateBtn);
    }
    expect(within(eraPanel).getByTestId('timeline-mobile-pin-legend')).toBeTruthy();
    expect(within(eraPanel).getAllByTestId('timeline-mobile-pin-badge').length).toBeGreaterThan(0);
  });

  it('shows color-matched benchmark header pills in PricesTab and hides in-plot average labels below 480px', () => {
    const OriginalResizeObserver = globalThis.ResizeObserver;
    let observerCallback: ResizeObserverCallback | null = null;
    class MockResizeObserver {
      constructor(cb: ResizeObserverCallback) {
        observerCallback = cb;
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    }
    vi.stubGlobal('ResizeObserver', MockResizeObserver);

    try {
      render(<PricesTab />);

      // Header pills always render both benchmark values
      expect(screen.getAllByText('2026 avg £92,833').length).toBeGreaterThanOrEqual(1);
      expect(screen.getAllByText('3-yr avg £90,100').length).toBeGreaterThanOrEqual(1);

      // Wide chart (>= 480px) renders in-plot labels cleanly
      expect(screen.getByTestId('chart-avg-label-2026')).toBeTruthy();
      expect(screen.getByTestId('chart-avg-label-3yr')).toBeTruthy();

      // Narrow mobile container (300px) scales SVG to container width, hides duplicate in-plot labels, and compacts X-axis ticks
      if (observerCallback) {
        const cb = observerCallback as ResizeObserverCallback;
        act(() => {
          cb(
            [{ contentRect: { width: 300 } } as unknown as ResizeObserverEntry],
            {} as ResizeObserver
          );
        });
      }
      expect(screen.queryByTestId('chart-avg-label-2026')).toBeNull();
      expect(screen.queryByTestId('chart-avg-label-3yr')).toBeNull();
      expect(screen.getAllByText('2026 avg £92,833').length).toBe(1);
      expect(screen.getAllByText('3-yr avg £90,100').length).toBe(1);
      const narrowSvg = screen.getByRole('group', {
        name: /962 Leek Road and Trent Terrace Sold-Price Trend/i,
      });
      expect(narrowSvg.getAttribute('viewBox')).toBe('0 0 300 270');
      const tickLabels = Array.from(narrowSvg.querySelectorAll('text')).map((t) => t.textContent);
      expect(tickLabels).toContain('1995');
      expect(tickLabels).toContain('2026');
      expect(tickLabels).not.toContain('2000');
    } finally {
      vi.stubGlobal('ResizeObserver', OriginalResizeObserver);
    }
  });

  it('avoids redundant React commits during unchanged-fade TerraceTab scrolls and zoomed LightboxModal pointerMove drags', async () => {
    const user = userEvent.setup();
    let terraceUpdates = 0;
    render(
      <Profiler
        id="terrace"
        onRender={(_id, phase) => {
          if (phase === 'update') terraceUpdates += 1;
        }}
      >
        <TerraceTab />
      </Profiler>
    );

    const southRegion = screen.getByRole('region', { name: 'Southern block terrace bays' });
    Object.defineProperty(southRegion, 'scrollWidth', { configurable: true, value: 980 });
    Object.defineProperty(southRegion, 'clientWidth', { configurable: true, value: 340 });
    Object.defineProperty(southRegion, 'scrollLeft', {
      configurable: true,
      writable: true,
      value: 120,
    });
    // First scroll flips left/right fades to true
    fireEvent.scroll(southRegion);
    const commitsAfterInitialToggle = terraceUpdates;

    // 20 subsequent scrolls where left & right fades stay true must trigger 0 React commits
    for (let i = 1; i <= 20; i += 1) {
      southRegion.scrollLeft = 120 + i * 5;
      fireEvent.scroll(southRegion);
    }
    expect(terraceUpdates).toBe(commitsAfterInitialToggle);

    cleanup();

    // Zoomed LightboxModal pointerMove drag must trigger 0 React commits during pointermove
    let lightboxUpdates = 0;
    render(
      <Profiler
        id="lightbox"
        onRender={(_id, phase) => {
          if (phase === 'update') lightboxUpdates += 1;
        }}
      >
        <LightboxModal
          item={GALLERY_ITEMS[0]}
          items={GALLERY_ITEMS.slice(0, 3)}
          onNavigate={vi.fn()}
          onClose={vi.fn()}
        />
      </Profiler>
    );

    await user.click(screen.getByRole('button', { name: 'Zoom in' }));
    const stage = screen.getByTestId('lightbox-stage');
    fireEvent.pointerDown(stage, { pointerId: 1, button: 0, clientX: 200, clientY: 200 });
    const commitsAfterPointerDown = lightboxUpdates;

    for (let i = 1; i <= 20; i += 1) {
      fireEvent.pointerMove(stage, {
        pointerId: 1,
        clientX: 200 + i * 3,
        clientY: 200 + i * 2,
      });
    }
    expect(lightboxUpdates).toBe(commitsAfterPointerDown);

    fireEvent.pointerUp(stage, { pointerId: 1, clientX: 260, clientY: 240 });
    expect(lightboxUpdates).toBeGreaterThan(commitsAfterPointerDown);
  });

  it('keeps CitationList Copy and Note buttons grouped together with 36px mobile / 28px desktop tap targets', async () => {
    const user = userEvent.setup();
    render(<OverviewTab onSelectImage={vi.fn()} />);

    // Expand the EPC & Floor Area collapsible source disclosure first
    const epcFactCard = screen.getByText('EPC & Floor Area').closest('div') as HTMLElement;
    await user.click(within(epcFactCard).getByTestId('citation-disclosure-toggle'));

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

    // Citation titles wrap cleanly across multiple lines without single-line truncate or overflow-hidden
    const epcLink = screen.getAllByRole('link', { name: /962 Leek Road EPC/i })[0];
    expect(epcLink.className).not.toContain('overflow-hidden');
    expect(epcLink.className).toContain('whitespace-normal');
    expect(epcLink.querySelector('.truncate')).toBeNull();
  });

  it('establishes relative containing blocks on Walking Adventures carousel, cards, and footer sr-only controls', async () => {
    render(
      <ExploreTab
        onSelectTab={vi.fn()}
        onStartGuidedWalk={vi.fn()}
        onJumpToMapLandmark={vi.fn()}
        onPrintTrail={vi.fn()}
        onOpenStory={vi.fn()}
      />
    );

    fireEvent.click(await screen.findByTestId('trails-passport-toggle'));
    const adventuresHeading = screen.getByRole('heading', { name: /Walking Adventures/i });
    const adventuresSection = adventuresHeading.closest('section') as HTMLElement;
    const carousel = adventuresSection.querySelector('.overflow-x-auto') as HTMLElement;
    expect(carousel).toBeTruthy();
    expect(carousel.className).toContain('relative');

    const adventureCards = Array.from(carousel.querySelectorAll('article'));
    expect(adventureCards.length).toBe(3);
    for (const card of adventureCards) {
      expect(card.className).toContain('relative');
      const srOnlySpans = Array.from(card.querySelectorAll('button .sr-only, a .sr-only'));
      expect(srOnlySpans.length).toBeGreaterThanOrEqual(2);
      for (const span of srOnlySpans) {
        const control = span.closest('button, a');
        expect(control?.className).toContain('relative');
      }
    }
  });

  it('omits flanking chevron buttons on HorizontalScrollStrip when mobileControls="fade-only"', () => {
    render(
      <HorizontalScrollStrip mobileControls="fade-only" nudgeLabel="eras">
        <div className="flex gap-2">
          <button type="button" aria-pressed="true">
            All
          </button>
          <button type="button">Victorian</button>
        </div>
      </HorizontalScrollStrip>
    );

    const scroller = document.querySelector('.overflow-x-auto') as HTMLElement;
    Object.defineProperty(scroller, 'clientWidth', { configurable: true, value: 312 });
    Object.defineProperty(scroller, 'scrollWidth', { configurable: true, value: 900 });
    Object.defineProperty(scroller, 'scrollLeft', { configurable: true, writable: true, value: 0 });
    fireEvent.scroll(scroller);

    expect(screen.queryByTestId('scroll-cue-left')).toBeNull();
    expect(screen.queryByTestId('scroll-cue-right')).toBeNull();
  });

  it('frames OverviewTab hero facade photo at its natural 760:530 ratio with object-contain', () => {
    render(<OverviewTab onSelectImage={vi.fn()} />);

    const heroBtn = screen.getByRole('button', {
      name: /Inspect full-resolution facade photograph/i,
    });
    expect(heroBtn.style.aspectRatio).toBe('760 / 530');
    expect(heroBtn.className).not.toContain('flex-1');

    const heroImg = heroBtn.querySelector('img');
    expect(heroImg).toBeTruthy();
    expect(heroImg?.className).toContain('object-contain');
    expect(heroImg?.className).not.toContain('object-cover');
  });

  it('sizes all 9 ChecklistTab Research notes textareas to two rows with min-h-[48px] and sm:pl-12 wrapper', () => {
    const { container } = render(<ChecklistTab />);
    const textareas = Array.from(container.querySelectorAll('textarea'));
    expect(textareas.length).toBe(9);
    for (const ta of textareas) {
      expect(ta.getAttribute('rows')).toBe('2');
      expect(ta.className).toContain('min-h-[48px]');
      const wrapper = ta.parentElement;
      expect(wrapper).toBeTruthy();
      expect(wrapper?.className).toContain('sm:pl-12');
      expect(wrapper?.className.split(/\s+/)).not.toContain('pl-12');
    }
  });

  it('uses container queries, compact Sources button label, and non-orphan icon markup in CitationList', () => {
    const { container } = render(
      <SourceNavigationContext value={vi.fn()}>
        <CitationList sourceIds={['hmlr_price_paid']} />
      </SourceNavigationContext>
    );

    const outer = container.firstElementChild as HTMLElement;
    expect(outer.className).toContain('@container');

    const row = outer.querySelector('[id$="-list"] > span');
    expect(row?.className).toContain('@[520px]:flex-row');
    expect(row?.className).not.toContain('sm:flex-row');

    const sourcesBtn = screen.getByRole('button', { name: /Inspect .* in Sources/i });
    const sourcesLabel = within(sourcesBtn).getByText('Sources');
    expect(sourcesLabel.className).toContain('hidden');
    expect(sourcesLabel.className).toContain('@[340px]:inline');
    expect(sourcesLabel.className).not.toContain('sm:inline');

    const link = screen.getByRole('link', { name: /^HM Land Registry/i });
    const nowrapJoin = link.querySelector('span.whitespace-nowrap');
    expect(nowrapJoin).toBeTruthy();
    expect(nowrapJoin?.querySelector('svg')).toBeTruthy();
  });

  it('collapses Overview Geology and Terrace Comparable citations by default, top-aligns Terrace cards, and expands all in PrintMode', async () => {
    const user = userEvent.setup();

    const overviewRender = render(<OverviewTab onSelectImage={vi.fn()} />);
    const geologyToggle = within(overviewRender.container).getByRole('button', {
      name: /13 sources · 13 Official/i,
    });
    expect(geologyToggle.getAttribute('aria-expanded')).toBe('false');
    await user.click(geologyToggle);
    expect(geologyToggle.getAttribute('aria-expanded')).toBe('true');
    expect(
      within(overviewRender.container).getByRole('button', {
        name: /Show all 13 sources \(\+10 more\)/i,
      })
    ).toBeTruthy();
    overviewRender.unmount();

    const terraceRender = render(<TerraceTab />);
    const comparablesHeading = within(terraceRender.container).getByRole('heading', {
      name: /Comparable Interior Layouts/i,
    });
    const pairedGrid = comparablesHeading.closest('section');
    expect(pairedGrid?.className).toContain('items-start');

    const terraceToggle = within(terraceRender.container).getByRole('button', {
      name: /10 sources · 2 Official, 8 Secondary/i,
    });
    expect(terraceToggle.getAttribute('aria-expanded')).toBe('false');
    await user.click(terraceToggle);
    expect(terraceToggle.getAttribute('aria-expanded')).toBe('true');
    expect(
      within(terraceRender.container).getByRole('button', {
        name: /Show all 10 sources \(\+7 more\)/i,
      })
    ).toBeTruthy();
    terraceRender.unmount();

    // PrintMode renders all 13 Overview Geology and all 10 Terrace Comparable citations expanded
    const printOverview = render(
      <PrintModeContext value={true}>
        <OverviewTab onSelectImage={vi.fn()} />
      </PrintModeContext>
    );
    const geologyHeading = within(printOverview.container).getByRole('heading', {
      name: /Geology, Mining & Environmental Context/i,
    });
    const geologySection = geologyHeading.closest('section') as HTMLElement;
    expect(within(geologySection).getAllByRole('link').length).toBeGreaterThanOrEqual(13);
    printOverview.unmount();

    const printTerrace = render(
      <PrintModeContext value={true}>
        <TerraceTab />
      </PrintModeContext>
    );
    const printComparablesHeading = within(printTerrace.container).getByRole('heading', {
      name: /Comparable Interior Layouts/i,
    });
    const printComparablesCard = printComparablesHeading.closest('div') as HTMLElement;
    expect(within(printComparablesCard).getAllByRole('link').length).toBeGreaterThanOrEqual(10);
  });

  it('Wave 80: wraps Stories theme and walking-time filter strips in HorizontalScrollStrip with #F7F4EE edge fades while preserving sm:overflow-visible', async () => {
    render(
      <ExploreTab
        onSelectTab={vi.fn()}
        onStartGuidedWalk={vi.fn()}
        onJumpToMapLandmark={vi.fn()}
        onWalkTrailOnMap={vi.fn()}
        onOpenStory={vi.fn()}
      />
    );

    const themeGroup = await screen.findByRole('group', {
      name: 'Filter stories by local theme',
    });
    const themeScroller = themeGroup.parentElement as HTMLDivElement;
    expect(themeScroller.className).toContain('overflow-x-auto');
    expect(themeScroller.className).toContain('sm:overflow-visible');

    Object.defineProperty(themeScroller, 'scrollWidth', { configurable: true, value: 760 });
    Object.defineProperty(themeScroller, 'clientWidth', { configurable: true, value: 360 });
    Object.defineProperty(themeScroller, 'scrollLeft', {
      configurable: true,
      writable: true,
      value: 0,
    });
    fireEvent.scroll(themeScroller);

    // Fade-only mobile mode: no flanking chevron buttons, soft #F7F4EE right-edge fade overlay
    const themeWrapper = themeScroller.parentElement as HTMLDivElement;
    expect(screen.queryByTestId('scroll-cue-right')).toBeNull();
    const fadeOverlays = [...themeWrapper.querySelectorAll<HTMLDivElement>('[aria-hidden="true"]')];
    expect(fadeOverlays).toHaveLength(1);
    expect(fadeOverlays[0].className).toContain('sm:hidden');
    expect(fadeOverlays[0].style.background).toContain('linear-gradient');

    // Scrolling right reveals both left and right edge fades
    themeScroller.scrollLeft = 80;
    fireEvent.scroll(themeScroller);
    expect(themeWrapper.querySelectorAll('[aria-hidden="true"]')).toHaveLength(2);

    // Walking-time filter strip is also wrapped in HorizontalScrollStrip
    const walkingGroup = screen.getByRole('group', {
      name: 'Filter stories by walking time',
    });
    const walkingScroller = walkingGroup.parentElement as HTMLDivElement;
    expect(walkingScroller.className).toContain('overflow-x-auto');
    expect(walkingScroller.className).toContain('sm:overflow-visible');
  });

  it('Wave 91: locks mobile hero aspect ratio, reserves below-fold CLS placeholder, uses 16:9 mobile story card media, and keeps landingData in sync with localStoriesIndex', async () => {
    const [{ FEATURED_STORY, STORIES_COUNT }, { LOCAL_STORY_SUMMARIES }] = await Promise.all([
      import('../data/landingData'),
      import('../data/localStoriesIndex'),
    ]);

    expect(STORIES_COUNT).toBe(LOCAL_STORY_SUMMARIES.length);
    expect(FEATURED_STORY.id).toBe(LOCAL_STORY_SUMMARIES[0].id);
    expect(FEATURED_STORY.heroImageFile).toBe(LOCAL_STORY_SUMMARIES[0].heroImageFile);
    expect(FEATURED_STORY.walkShortLabel).toBe(LOCAL_STORY_SUMMARIES[0].walk.shortLabel);

    const { container } = render(
      <ExploreTab
        onSelectTab={vi.fn()}
        onStartGuidedWalk={vi.fn()}
        onJumpToMapLandmark={vi.fn()}
        onWalkTrailOnMap={vi.fn()}
        onOpenStory={vi.fn()}
      />
    );

    const heroMedia = container.querySelector('section picture')?.parentElement?.parentElement;
    expect(heroMedia?.className).toContain('min-h-[188px]');
    expect(heroMedia?.className).toContain('sm:aspect-[19/10]');
    expect(heroMedia?.className).toContain('sm:min-h-[360px]');

    const storyGrid = await waitFor(() => {
      const el = document.querySelector('.grid.grid-cols-1.sm\\:grid-cols-2.lg\\:grid-cols-3');
      expect(el).toBeTruthy();
      return el;
    });
    const cards = storyGrid?.querySelectorAll('article') ?? [];
    expect(cards.length).toBe(STORIES_COUNT);
    const firstCardMedia = cards[0].querySelector('[data-explore-media-mode]');
    expect(firstCardMedia?.className).toContain('aspect-[16/9]');
    expect(firstCardMedia?.className).toContain('sm:aspect-[4/3]');
  });

  it('Wave 92: wraps citation-disclosure-toggle labels with text-left and no single-line truncation', () => {
    render(
      <CitationList
        sourceIds={['vch_staffs_vol8', 'academic_klemperer_boothroyd_2004', 'alan_godfrey_12_14']}
        compact
        collapsible
      />
    );

    const toggle = screen.getByTestId('citation-disclosure-toggle');
    expect(toggle.className).toContain('text-left');
    expect(toggle.className).toContain('max-w-full');
    expect(toggle.className).toContain('self-start');

    const labelSpan = toggle.querySelector('span');
    expect(labelSpan).toBeTruthy();
    expect(labelSpan?.className).toContain('min-w-0');
    expect(labelSpan?.className).toContain('whitespace-normal');
    expect(labelSpan?.className).toContain('break-words');
    expect(labelSpan?.className).toContain('leading-snug');
    expect(labelSpan?.className).not.toContain('truncate');

    const chevron = toggle.querySelector('svg');
    expect(chevron?.getAttribute('class')).toContain('shrink-0');
  });

  it('Wave 92: switches Explore story cards and StoryReaderModal hero matte framing cleanly between desktop and mobile viewports', async () => {
    const [{ ENRICHED_LOCAL_STORIES }, { default: StoryReaderModal }] = await Promise.all([
      import('../data/localStories'),
      import('./StoryReaderModal'),
    ]);

    const originalMatchMedia = window.matchMedia;
    const mockViewport = (isSmUp: boolean, isLgUp: boolean) => {
      window.matchMedia = vi.fn().mockImplementation((query: string) => ({
        matches:
          query === '(min-width: 640px)'
            ? isSmUp
            : query === '(min-width: 1024px)'
              ? isLgUp
              : false,
        media: query,
        onchange: null,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        addListener: vi.fn(),
        removeListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }));
    };

    try {
      // Desktop (sm+ and lg+): 16:9 story cards use archival matte inside 4:3 frames; 4:3 cards stay cover
      mockViewport(true, true);
      const desktopExplore = render(
        <ExploreTab
          onSelectTab={vi.fn()}
          onStartGuidedWalk={vi.fn()}
          onJumpToMapLandmark={vi.fn()}
          onWalkTrailOnMap={vi.fn()}
          onOpenStory={vi.fn()}
        />
      );
      await waitFor(() => {
        expect(desktopExplore.container.querySelectorAll('article').length).toBe(32);
      });
      const desktopNorthwood = desktopExplore.container
        .querySelector('[data-explore-media-mode] img[src*="commons_2024_aerial_northwood_park"]')
        ?.closest('[data-explore-media-mode]');
      const desktopHazelhurst = desktopExplore.container
        .querySelector('[data-explore-media-mode] img[src*="commons_2024_hazelhurst_aqueduct"]')
        ?.closest('[data-explore-media-mode]');
      const desktopWarMemorial = desktopExplore.container
        .querySelector('[data-explore-media-mode] img[src*="commons_2006_bucknall_war_memorial"]')
        ?.closest('[data-explore-media-mode]');
      expect(desktopNorthwood?.getAttribute('data-explore-media-mode')).toBe('matte');
      expect(desktopHazelhurst?.getAttribute('data-explore-media-mode')).toBe('matte');
      expect(desktopWarMemorial?.getAttribute('data-explore-media-mode')).toBe('cover');
      desktopExplore.unmount();

      // Mobile (< 640px): 4:3 cards use archival matte inside mobile 16:9 frames; 16:9 cards stay cover
      mockViewport(false, false);
      const mobileExplore = render(
        <ExploreTab
          onSelectTab={vi.fn()}
          onStartGuidedWalk={vi.fn()}
          onJumpToMapLandmark={vi.fn()}
          onWalkTrailOnMap={vi.fn()}
          onOpenStory={vi.fn()}
        />
      );
      await waitFor(() => {
        expect(mobileExplore.container.querySelectorAll('article').length).toBe(32);
      });
      const mobileNorthwood = mobileExplore.container
        .querySelector('[data-explore-media-mode] img[src*="commons_2024_aerial_northwood_park"]')
        ?.closest('[data-explore-media-mode]');
      const mobileWarMemorial = mobileExplore.container
        .querySelector('[data-explore-media-mode] img[src*="commons_2006_bucknall_war_memorial"]')
        ?.closest('[data-explore-media-mode]');
      expect(mobileNorthwood?.getAttribute('data-explore-media-mode')).toBe('cover');
      expect(mobileWarMemorial?.getAttribute('data-explore-media-mode')).toBe('matte');
      mobileExplore.unmount();

      // StoryReaderModal: wide 1.78:1 - 1.90:1 covers stay cover on mobile 16:9 and desktop 16:10 (while 4:3 covers use matte on mobile 16:9)
      const wideIds = [
        'steam-trains-down-the-road',
        'northwood-park-schools-and-loop-line',
        'hazelhurst-aqueduct-and-upper-caldon',
      ];
      for (const id of wideIds) {
        const story = ENRICHED_LOCAL_STORIES.find((s) => s.id === id);
        expect(story).toBeDefined();
        if (!story) continue;

        mockViewport(false, false);
        const mobileReader = render(
          <StoryReaderModal
            story={story}
            onClose={vi.fn()}
            onSelectImage={vi.fn()}
            onShowOnMap={vi.fn()}
          />
        );
        await waitFor(() => {
          expect(
            mobileReader.container
              .querySelector('[data-story-hero-media-mode]')
              ?.getAttribute('data-story-hero-media-mode')
          ).toBe('cover');
        });
        mobileReader.unmount();

        mockViewport(true, true);
        const desktopReader = render(
          <StoryReaderModal
            story={story}
            onClose={vi.fn()}
            onSelectImage={vi.fn()}
            onShowOnMap={vi.fn()}
          />
        );
        await waitFor(() => {
          expect(
            desktopReader.container
              .querySelector('[data-story-hero-media-mode]')
              ?.getAttribute('data-story-hero-media-mode')
          ).toBe('cover');
        });
        desktopReader.unmount();
      }
    } finally {
      window.matchMedia = originalMatchMedia;
    }
  });
});
