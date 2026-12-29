import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

vi.mock('leaflet', async () => {
  const { createLeafletMockState, createLeafletModuleMock } = await import(
    '../components/HistoricMapTab.testUtils'
  );
  return createLeafletModuleMock(createLeafletMockState());
});

import App from '../App';
import ChecklistTab from '../components/ChecklistTab';
import { EraMapPlateStage, shouldUseCompactDesktopPins } from '../components/EraMapPlateStage';
import GalleryView from '../components/GalleryView';
import { HorizontalScrollStrip } from '../components/HorizontalScrollStrip';
import ResidentsTab from '../components/ResidentsTab';
import SourcesTab from '../components/SourcesTab';
import TimelineTab from '../components/TimelineTab';
import { TIMELINE_SPATIAL_LAYERS } from '../data/timelineSpatialLayers';
import { TIMELINE_SPATIAL_PLATES_BY_FILE } from '../data/timelineSpatialPlatesIndex';

describe('Wave 66 — Research Visual Presentation', () => {
  it('collapses dense desktop minimap pin labels into numbered markers with hover/focus reveal and keeps sparse eras expanded', () => {
    const victorianLayer = TIMELINE_SPATIAL_LAYERS.Victorian;
    expect(shouldUseCompactDesktopPins(victorianLayer.landmarks)).toBe(true);

    // Sparse single-pin or widely separated 2-pin sets stay expanded
    expect(shouldUseCompactDesktopPins(victorianLayer.landmarks.slice(0, 1))).toBe(false);
    expect(
      shouldUseCompactDesktopPins([
        { landmarkId: 'a', label: 'North Bridge', xPercent: 25, yPercent: 25 },
        { landmarkId: 'b', label: 'South Wharf', xPercent: 75, yPercent: 78 },
      ])
    ).toBe(false);

    const activeMapItem = TIMELINE_SPATIAL_PLATES_BY_FILE.get(victorianLayer.mapFile);
    expect(activeMapItem).toBeDefined();
    if (!activeMapItem) return;

    const onJumpToMap = vi.fn();
    render(
      <EraMapPlateStage
        activeMapItem={activeMapItem}
        activePlatePins={victorianLayer.landmarks}
        highlightedLandmarkId={victorianLayer.landmarks[0].landmarkId}
        activeMapHandoff={{}}
        variant="panel"
        onJumpToMap={onJumpToMap}
      />
    );

    // Dense Victorian era shows numbered desktop badges and only 1 active label at a time
    const desktopBadges = screen.getAllByTestId('timeline-pin-dot');
    expect(desktopBadges.length).toBe(victorianLayer.landmarks.length);
    expect(desktopBadges[0].getAttribute('data-compact-pin')).toBe('true');
    expect(desktopBadges[0].textContent).toBe('1');
    const visibleLabels = screen.getAllByTestId('timeline-desktop-pin-label');
    expect(visibleLabels.length).toBe(1);
    expect(visibleLabels[0].textContent).toBe(victorianLayer.landmarks[0].label);

    // Focusing another pin reveals its label instead
    const secondPinButton = screen.getByRole('button', {
      name: `Open ${victorianLayer.landmarks[1].label} on Full Map`,
    });
    fireEvent.focus(secondPinButton);
    const hoveredLabels = screen.getAllByTestId('timeline-desktop-pin-label');
    expect(hoveredLabels.length).toBe(1);
    expect(hoveredLabels[0].textContent).toBe(victorianLayer.landmarks[1].label);

    fireEvent.click(secondPinButton);
    expect(onJumpToMap).toHaveBeenCalledWith(victorianLayer.landmarks[1].landmarkId, {});
  });

  it('fixes 1950s decade stripping, wraps Timeline map layer buttons without 27-char slicing, and renders a 12px footer scroll cue', async () => {
    const user = userEvent.setup();
    render(<TimelineTab onSelectImage={vi.fn()} onJumpToMap={vi.fn()} />);

    // Switch to Post-War era to check the 1950s aerial layer button
    const postWarTab = screen.getByRole('button', { name: /Post-War/i });
    await user.click(postWarTab);

    await waitFor(() => {
      const layerGroup = screen.getByRole('group', { name: 'Era map layers' });
      const layerButtons = within(layerGroup).getAllByRole('button');
      const aerialBtn = layerButtons.find((btn) => /1950s/i.test(btn.textContent ?? ''));
      expect(aerialBtn).toBeDefined();
      expect(aerialBtn?.textContent).not.toMatch(/\bs aerial photo\b/i);
      expect(aerialBtn?.textContent).toMatch(/c\.1950s\s*·\s*Aerial photo/i);
      expect(aerialBtn?.className).toContain('whitespace-normal');
      expect(aerialBtn?.querySelector('.line-clamp-2')).toBeTruthy();
    });

    // Dense era exposes interactive numbered legend on desktop too (no lg:hidden)
    const legend = screen.getByTestId('timeline-mobile-pin-legend');
    expect(legend.className).not.toContain('lg:hidden');

    // Simulate scrollable spatial rail overflow so the dedicated 12px footer cue renders
    const railBody = document.getElementById('timeline-era-map-body') as HTMLDivElement;
    expect(railBody).toBeTruthy();
    Object.defineProperty(railBody, 'scrollHeight', { configurable: true, value: 760 });
    Object.defineProperty(railBody, 'clientHeight', { configurable: true, value: 420 });
    Object.defineProperty(railBody, 'scrollTop', {
      configurable: true,
      writable: true,
      value: 0,
    });
    const scrollBySpy = vi.fn();
    railBody.scrollBy = scrollBySpy;
    fireEvent.scroll(railBody);

    const footerCue = await screen.findByTestId('timeline-rail-scroll-cue');
    expect(footerCue.className).not.toContain('absolute');
    const cueBtn = within(footerCue).getByRole('button', { name: /More layers & plates/i });
    expect(cueBtn.className).toContain('text-xs');
    await user.click(cueBtn);
    expect(scrollBySpy).toHaveBeenCalled();
  });

  it('defaults HorizontalScrollStrip to fade-only on mobile and keeps desktop chevrons for alwaysScrollable strips', () => {
    const { container, rerender } = render(
      <HorizontalScrollStrip nudgeLabel="gallery categories">
        <div className="flex flex-nowrap w-max">
          <button type="button">All</button>
          <button type="button">Maps &amp; Aerials</button>
        </div>
      </HorizontalScrollStrip>
    );

    const scroller = container.querySelector('.overflow-x-auto') as HTMLDivElement;
    Object.defineProperty(scroller, 'scrollWidth', { configurable: true, value: 640 });
    Object.defineProperty(scroller, 'clientWidth', { configurable: true, value: 240 });
    Object.defineProperty(scroller, 'scrollLeft', {
      configurable: true,
      writable: true,
      value: 50,
    });
    fireEvent.scroll(scroller);

    // Default mobileControls="fade-only" omits flanking chevron buttons when not alwaysScrollable
    expect(screen.queryByTestId('scroll-cue-left')).toBeNull();
    expect(screen.queryByTestId('scroll-cue-right')).toBeNull();

    // With alwaysScrollable, flanking chevrons render as hidden sm:flex (desktop-only)
    rerender(
      <HorizontalScrollStrip alwaysScrollable nudgeLabel="key era plates">
        <div className="flex flex-nowrap w-max">
          <button type="button">Plate 1</button>
          <button type="button">Plate 2</button>
        </div>
      </HorizontalScrollStrip>
    );
    fireEvent.scroll(scroller);

    const leftCue = screen.getByTestId('scroll-cue-left');
    const rightCue = screen.getByTestId('scroll-cue-right');
    expect(leftCue.className).toContain('hidden sm:flex');
    expect(rightCue.className).toContain('hidden sm:flex');
  });

  it('renders responsive masthead eyebrow copy and concise mobile-friendly search placeholders while preserving screen-reader labels', () => {
    render(<App />);
    const header = screen.getByRole('banner');
    expect(within(header).getByText('Local History Stories · Stoke-on-Trent')).toBeTruthy();
    expect(within(header).queryByText(/on Foot/i)).toBeNull();

    const checklist = render(<ChecklistTab />);
    const checklistInput = within(checklist.container).getByLabelText(
      /Filter archive checklist by keyword or reference/i
    ) as HTMLInputElement;
    expect(checklistInput.placeholder).toBe('Filter checklist…');

    const residents = render(<ResidentsTab />);
    const residentsInput = within(residents.container).getByLabelText(
      /Filter residents by surname, house number or trade/i
    ) as HTMLInputElement;
    expect(residentsInput.placeholder).toBe('Filter residents…');

    const timeline = render(<TimelineTab onSelectImage={vi.fn()} />);
    const timelineInput = within(timeline.container).getByLabelText(
      /Filter timeline events by keyword/i
    ) as HTMLInputElement;
    expect(timelineInput.placeholder).toBe('Filter timeline…');
  });

  it('extracts gallery series eyebrows, renders 3-line captions with verbatim title tooltips, and widens desktop Sources Cited by chips', async () => {
    const user = userEvent.setup();
    const gallery = render(<GalleryView onSelectImage={vi.fn()} />);

    const searchInput = within(gallery.container).getByLabelText(/Search gallery/i);
    await user.type(searchInput, '38889');

    const eyebrows = await within(gallery.container).findAllByTestId('gallery-series-eyebrow');
    expect(
      eyebrows.some((el) => el.tagName === 'SPAN' && /^Bert Bentley$/i.test(el.textContent ?? ''))
    ).toBe(true);
    const captionEl = within(gallery.container).getByTitle(
      /October 1964 Bert Bentley front view of Trent Terrace looking south from Heath House Lane \(38889\)/i
    );
    expect(captionEl.className).toContain('line-clamp-3');
    expect(captionEl.textContent).toMatch(/^Front view of Trent Terrace/i);

    // Britain from Above series prefix extraction
    await user.clear(searchInput);
    await user.type(searchInput, 'EPW036109');
    const bfaEyebrows = await within(gallery.container).findAllByTestId('gallery-series-eyebrow');
    expect(bfaEyebrows.some((el) => /Britain from Above/i.test(el.textContent ?? ''))).toBe(true);
    const bfaCaption = within(gallery.container).getByTitle(
      /Britain from Above July 1931 EPW036109/i
    );
    expect(bfaCaption.textContent).toMatch(/^EPW036109/i);

    // Unmatched caption falls back to raw caption with no series eyebrow and retains line-clamp-3 + title
    await user.clear(searchInput);
    await user.type(searchInput, 'Rightmove');
    const rightmoveCard = await within(gallery.container).findAllByTitle(/Rightmove/i);
    expect(rightmoveCard.length).toBeGreaterThan(0);
    const firstCaption = rightmoveCard.find((el) => el.className.includes('line-clamp-3'));
    expect(firstCaption).toBeDefined();

    // Sources tab: Cited by chips remove 220px cap and wrap cleanly across all viewports (Wave 92)
    const sources = render(<SourcesTab onNavigateTab={vi.fn()} />);
    const citedByChips = await within(sources.container).findAllByTitle(/ · /);
    expect(citedByChips.length).toBeGreaterThan(0);
    expect(citedByChips[0].getAttribute('title')).toMatch(/.+ · .+/);
    expect(citedByChips[0].innerHTML).not.toContain('max-w-[220px]');
    expect(citedByChips[0].innerHTML).not.toContain('truncate');
    expect(citedByChips[0].innerHTML).toContain('whitespace-normal');
    expect(citedByChips[0].innerHTML).toContain('break-words');
  });
});
