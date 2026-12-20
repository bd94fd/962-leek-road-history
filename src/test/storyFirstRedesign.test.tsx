import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('leaflet', async () => {
  const { createLeafletMockState, createLeafletModuleMock } = await import(
    '../components/HistoricMapTab.testUtils'
  );
  return createLeafletModuleMock(createLeafletMockState());
});

import App from '../App';
import HistoricMapTab from '../components/HistoricMapTab';
import LookAroundYouPanel from '../components/LookAroundYouPanel';
import StoryReaderModal from '../components/StoryReaderModal';
import { ENRICHED_LOCAL_STORIES } from '../data/localStories';

describe('Story-First Mobile Redesign — 5 Pillars Verification', () => {
  beforeEach(() => {
    window.history.replaceState(null, '', '/');
    localStorage.clear();
  });

  afterEach(() => {
    cleanup();
  });

  it('Pillar 1: renders Three Clear Doors (Stories, Map, 962 & Archive) and preserves legacy #tab= deep-links', async () => {
    render(<App />);

    const desktopNav = screen.getByRole('tablist', { name: 'Archive sections' });
    const tabs = within(desktopNav).getAllByRole('tab');
    expect(tabs.map((t) => t.textContent?.trim())).toEqual(['Stories', 'Map', '962 & Archive']);

    const mobileNav = screen.getByRole('navigation', { name: 'Mobile navigation' });
    const mobileBtns = within(mobileNav).getAllByRole('button');
    expect(mobileBtns.map((b) => b.textContent?.trim())).toEqual([
      'Stories',
      'Map',
      '962 & Archive',
    ]);

    cleanup();

    // Legacy #tab=timeline deep-link still opens Timeline inside 962 & Archive (defaulting to Story Chapters by Era)
    window.history.replaceState(null, '', '/#tab=timeline');
    render(<App />);
    expect(
      await screen.findByRole('heading', {
        level: 2,
        name: 'Story Chapters by Era',
      })
    ).toBeTruthy();
    const houseTablist = await screen.findByRole('tablist', { name: '962 & Archive sections' });
    expect(
      within(houseTablist).getByRole('tab', { name: 'Timeline' }).getAttribute('aria-selected')
    ).toBe('true');
  });

  it('Pillar 2 & 5: StoryReaderModal includes quiet source pill, Quick Fact · Show a Kid, inline Then & Now slider, verified Who Lived Nearby census snapshot, Local Words Explained, and one-tap Share', async () => {
    const user = userEvent.setup();
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: writeTextMock },
    });

    // Narrowboats & Caldon Canal story has a verified comparison pair AND Potteries glossary terms
    const canalStory =
      ENRICHED_LOCAL_STORIES.find((s) => s.id === 'narrowboats-caldon-canal') ??
      ENRICHED_LOCAL_STORIES[0];

    render(
      <StoryReaderModal
        story={canalStory}
        stories={ENRICHED_LOCAL_STORIES}
        onClose={vi.fn()}
        onShowOnMap={vi.fn()}
        onJumpToCompare={vi.fn()}
        onSelectImage={vi.fn()}
      />
    );

    const dialog = screen.getByRole('dialog');

    // Quiet tappable source pill
    const sourcesPill = within(dialog).getByRole('button', {
      name: new RegExp(`${canalStory.sourceIds.length} verified sources`, 'i'),
    });
    expect(sourcesPill).toBeTruthy();

    // Quick Fact · Show a Kid callout
    expect(within(dialog).getByText(/Quick Fact · Show a Kid/i)).toBeTruthy();
    expect(within(dialog).getByText(canalStory.didYouKnow)).toBeTruthy();

    // Factual Who Lived Nearby census & directory snapshot (loaded from per-story manifest)
    expect(await within(dialog).findByText(/Who Lived Nearby\?/i)).toBeTruthy();
    expect(within(dialog).getAllByText(/Trent Terrace/i).length).toBeGreaterThan(0);

    // Inline finger-swipe Then & Now comparison slider loads dynamically
    const slider = await within(dialog).findByRole(
      'slider',
      { name: /Compare .* historic view/i },
      { timeout: 5000 }
    );
    expect(slider).toBeTruthy();

    // Local Words Explained Potteries glossary
    expect(within(dialog).getByText(/Local Words Explained/i)).toBeTruthy();
    const liftBridgeTerm = within(dialog).getByRole('button', { name: /^Lift bridge$/i });
    await user.click(liftBridgeTerm);
    expect(liftBridgeTerm.getAttribute('aria-expanded')).toBe('true');
    expect(within(dialog).getByRole('region', { name: /Meaning of Lift bridge/i })).toBeTruthy();

    // One-tap Share Story button copies deep link
    const shareBtn = within(dialog).getByRole('button', {
      name: new RegExp(`Share story: ${canalStory.title}`, 'i'),
    });
    await user.click(shareBtn);
    await waitFor(() => {
      expect(writeTextMock).toHaveBeenCalledWith(
        expect.stringContaining(`#tab=explore&story=${encodeURIComponent(canalStory.id)}`)
      );
    });
  });

  it('Pillar 2: Stories tab provides local theme filter pills alongside walking-time filters', async () => {
    const user = userEvent.setup();
    render(<App />);

    const themeGroup = await screen.findByRole('group', { name: 'Filter stories by local theme' });
    const canalPill = within(themeGroup).getByRole('button', { name: 'Caldon Canal & Trent' });
    await user.click(canalPill);
    expect(canalPill.getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByText(/Showing \d+ of 28 stories/i)).toBeTruthy();
  });

  it('Pillar 3: Map defaults to simplified Tap & See mode with 1900 vs Today toggle, colour-coded local theme pills, and collapsed More map tools', async () => {
    const user = userEvent.setup();
    render(<HistoricMapTab onSelectImage={vi.fn()} onOpenStory={vi.fn()} />);

    // Simple 1900 vs Today toggle is visible immediately
    const eraToggle = screen.getByRole('group', { name: '1900 vs Today map view' });
    const map1900Btn = within(eraToggle).getByRole('button', { name: '1900 Map' });
    const todayBtn = within(eraToggle).getByRole('button', { name: 'Today' });
    expect(map1900Btn.getAttribute('aria-pressed')).toBe('true');
    expect(todayBtn.getAttribute('aria-pressed')).toBe('false');

    await user.click(todayBtn);
    expect(todayBtn.getAttribute('aria-pressed')).toBe('true');

    // Colour-coded local theme pills visible immediately
    const themePills = screen.getByRole('group', { name: 'Filter map pins by local theme' });
    expect(within(themePills).getByRole('button', { name: 'Caldon Canal' })).toBeTruthy();
    expect(within(themePills).getByRole('button', { name: '962 & Terrace' })).toBeTruthy();

    // Advanced tools are collapsed by default behind "More map tools"
    const moreToolsBtn = screen.getByRole('button', { name: /More map tools/i });
    expect(moreToolsBtn.getAttribute('aria-expanded')).toBe('false');
    expect(screen.queryByRole('button', { name: 'Split Curtain' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Guided Era Tour' })).toBeNull();

    // Expanding "More map tools" reveals advanced controls
    await user.click(moreToolsBtn);
    expect(moreToolsBtn.getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByRole('button', { name: 'Split Curtain' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Guided Era Tour' })).toBeTruthy();
  });

  it('Pillar 4: Look Around You shows 7 local landmark buttons, 3 closest true stories with pavement clues, and graceful GPS fallback', async () => {
    const user = userEvent.setup();
    const onOpenStory = vi.fn();
    const onShowOnMap = vi.fn();

    // Stub geolocation to simulate denial
    const originalGeo = navigator.geolocation;
    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: {
        getCurrentPosition: (_ok: unknown, err: (e: { code: number }) => void) => err({ code: 1 }),
      },
    });

    try {
      render(<LookAroundYouPanel onOpenStory={onOpenStory} onShowOnMap={onShowOnMap} />);

      const landmarkGroup = screen.getByRole('group', {
        name: 'Choose a nearby Bucknall landmark',
      });
      const landmarkButtons = within(landmarkGroup).getAllByRole('button');
      expect(landmarkButtons).toHaveLength(7);

      // Tap Caldon Canal / Ivy House -> immediately updates to 3 closest verified stories
      await user.click(within(landmarkGroup).getByRole('button', { name: /Caldon Canal/i }));
      const storyCards = screen.getAllByRole('article');
      expect(storyCards).toHaveLength(3);
      expect(screen.getAllByText(/Look for this today/i)).toHaveLength(3);

      // Tap Read Story on first nearby card
      const readBtns = screen.getAllByRole('button', { name: /Read the story/i });
      await user.click(readBtns[0]);
      expect(onOpenStory).toHaveBeenCalledTimes(1);

      // Tap Use my location -> graceful fallback message without crashing
      await user.click(screen.getByRole('button', { name: /Use my location/i }));
      expect(screen.getByText(/Could not read GPS right now/i)).toBeTruthy();
    } finally {
      Object.defineProperty(navigator, 'geolocation', {
        configurable: true,
        value: originalGeo,
      });
    }
  });

  it('Polish items 1, 2, 4 & 5: story-first cards with plain-English photo counts, 9-chapter Timeline browser, Quick Fact & Look for this today above paragraph 1, and clean narrative prose', async () => {
    const user = userEvent.setup();

    // Item 4: Narrative prose & didYouKnow of the 4 cleaned stories are free of raw archival catalogue codes while preserving sourceIds
    const cleanedIds = [
      'coal-miners-under-bucknall',
      'village-school-and-st-marys',
      'bucknall-hospital-and-ash-hall',
      'statutory-heritage-caldon-and-abbey',
    ];
    const rawCodePattern =
      /\b(BT\s*31\/|SJ94NE\/|v0047600|1195823|1204508|1038007|1005926|MH\s*12\/)\b/i;
    for (const id of cleanedIds) {
      const story = ENRICHED_LOCAL_STORIES.find((s) => s.id === id);
      expect(story).toBeDefined();
      expect(story?.sourceIds.length).toBeGreaterThan(0);
      expect(rawCodePattern.test(story?.didYouKnow ?? '')).toBe(false);
      for (const p of story?.paragraphs ?? []) {
        expect(rawCodePattern.test(p)).toBe(false);
      }
    }

    // Item 4: Quick Fact & Look for this today appear in DOM before paragraph 1 in StoryReaderModal
    const firstStory = ENRICHED_LOCAL_STORIES[0];
    const { unmount: unmountModal } = render(
      <StoryReaderModal
        story={firstStory}
        stories={ENRICHED_LOCAL_STORIES}
        onClose={vi.fn()}
        onShowOnMap={vi.fn()}
        onSelectImage={vi.fn()}
      />
    );
    const dialog = screen.getByRole('dialog');
    const quickFactEl = within(dialog).getByText(/Quick Fact · Show a Kid/i);
    const spotTodayEl = within(dialog).getByText(/Look for this today/i);
    const firstParaEl = within(dialog).getByText(firstStory.paragraphs[0]);
    expect(
      quickFactEl.compareDocumentPosition(firstParaEl) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
    expect(
      spotTodayEl.compareDocumentPosition(firstParaEl) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
    unmountModal();

    // Item 1: Explore landing puts Stories Around Every Corner first, uses plain-English "photos" (not "plates"), and collapses Trails & Passport
    render(<App />);
    const storiesHeading = await screen.findByRole('heading', {
      level: 2,
      name: /Stories Around Every Corner/i,
    });
    const trailsToggle = await screen.findByTestId('trails-passport-toggle');
    expect(trailsToggle.getAttribute('aria-expanded')).toBe('false');
    expect(
      storiesHeading.compareDocumentPosition(trailsToggle) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
    expect(screen.queryByText(/\b\d+\s+plates?\b/i)).toBeNull();
    expect(screen.getAllByText(/\b\d+\s+photos?\b/i).length).toBeGreaterThan(0);

    // Item 2: Timeline defaults to 9-chapter Story Chapters by Era browser; tapping Victorian opens era + matching stories
    await user.click(screen.getByRole('tab', { name: '962 & Archive' }));
    const houseTablist = await screen.findByRole('tablist', { name: '962 & Archive sections' });
    await user.click(within(houseTablist).getByRole('tab', { name: 'Timeline' }));
    const chaptersGrid = await screen.findByTestId('timeline-story-chapters');
    expect(within(chaptersGrid).getAllByRole('article')).toHaveLength(9);

    await user.click(within(chaptersGrid).getByRole('button', { name: /Victorian/i }));
    expect(await screen.findByTestId('timeline-chapter-stories')).toBeTruthy();
    await user.click(screen.getByTestId('timeline-back-to-chapters-btn'));
    expect(await screen.findByTestId('timeline-story-chapters')).toBeTruthy();
  });
});
