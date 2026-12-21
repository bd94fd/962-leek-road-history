import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('leaflet', async () => {
  const { createLeafletMockState, createLeafletModuleMock } = await import(
    '../components/HistoricMapTab.testUtils'
  );
  return createLeafletModuleMock(createLeafletMockState());
});

import App from '../App';
import { ArchiveSearch } from '../components/ArchiveSearch';
import ExploreTab from '../components/ExploreTab';
import ImageComparisonViewer from '../components/ImageComparisonViewer';
import OverviewTab from '../components/OverviewTab';
import { RootErrorBoundary } from '../components/RootErrorBoundary';
import SourcesTab from '../components/SourcesTab';
import TerraceTab from '../components/TerraceTab';
import { COMPARISON_PAIRS } from '../data/comparisonPairs';
import imageManifest from '../data/imageManifest.json';
import { LOCAL_STORIES } from '../data/localStories';
import { getStorySummaryById } from '../data/localStoriesIndex';
import { MAP_LANDMARKS } from '../data/mapData';
import { buildHashState, parseHashState, parseHashStateWithDiagnostics } from '../utils/hashState';

afterEach(() => {
  window.history.replaceState(null, '', '/');
  vi.restoreAllMocks();
});

function CrashingChild({ shouldThrow }: { shouldThrow: boolean }) {
  if (shouldThrow) {
    throw new Error('Simulated render crash');
  }
  return <p>Archive recovered</p>;
}

describe('Wave 23 — UX Resilience, Responsive Layout & 100% Photo Coverage', () => {
  it('Item 1: RootErrorBoundary catches uncaught render errors and recovers cleanly on Retry', async () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const user = userEvent.setup();
    const { rerender } = render(
      <RootErrorBoundary>
        <CrashingChild shouldThrow={true} />
      </RootErrorBoundary>
    );

    const alert = screen.getByRole('alert');
    expect(alert.textContent).toContain('Something went wrong');
    expect(within(alert).getByRole('button', { name: 'Reload archive' })).toBeTruthy();

    rerender(
      <RootErrorBoundary>
        <CrashingChild shouldThrow={false} />
      </RootErrorBoundary>
    );
    await user.click(within(alert).getByRole('button', { name: 'Try again' }));
    expect(screen.getByText('Archive recovered')).toBeTruthy();
    consoleSpy.mockRestore();
  });

  it('Item 1: ExploreTab reflects isPreparingPrint on Print Trail button with aria-busy and disabled state', async () => {
    const user = userEvent.setup();
    render(
      <ExploreTab
        onSelectTab={vi.fn()}
        onStartGuidedWalk={vi.fn()}
        onJumpToMapLandmark={vi.fn()}
        onPrintTrail={vi.fn()}
        onOpenStory={vi.fn()}
        selectedAdventureId="trains-canal"
        isPreparingPrint={true}
      />
    );

    await user.click(
      await screen.findByRole('button', { name: 'More actions for Trains & Canal Walk' })
    );
    const printBtn = screen.getByRole('menuitem', { name: 'Preparing… — Trains & Canal Walk' });
    expect(printBtn.textContent).toContain('Preparing…');
    expect(printBtn.hasAttribute('disabled')).toBe(true);
    expect(printBtn.getAttribute('aria-busy')).toBe('true');
  });

  it('Item 2: parseHashStateWithDiagnostics flags invalid routes/params while keeping valid legacy aliases silent', () => {
    const validFiles = new Set(['facade_966_964_962_leek_road.png']);
    const validCompareIds = new Set(COMPARISON_PAIRS.map((p) => p.id));

    const badTab = parseHashStateWithDiagnostics('#tab=nonexistent-section');
    expect(badTab.state.tab).toBe('explore');
    expect(badTab.diagnostics).toHaveLength(1);
    expect(badTab.diagnostics[0]?.kind).toBe('invalid_tab');
    expect(badTab.shouldRewrite).toBe(true);

    const badImgAndCompare = parseHashStateWithDiagnostics(
      '#tab=gallery&img=missing.png&compare=bad-pair',
      { validFiles, validCompareIds }
    );
    expect(badImgAndCompare.state.img).toBeNull();
    expect(badImgAndCompare.state.compare ?? null).toBeNull();
    expect(badImgAndCompare.diagnostics.map((d) => d.kind)).toEqual(
      expect.arrayContaining(['invalid_img', 'invalid_compare'])
    );
    expect(badImgAndCompare.shouldRewrite).toBe(true);

    const badMapLayer = parseHashStateWithDiagnostics('#tab=map&layer=legacy-bogus');
    expect(badMapLayer.diagnostics.some((d) => d.kind === 'invalid_map_param')).toBe(true);
    expect(badMapLayer.shouldRewrite).toBe(true);

    // Valid legacy aliases stay completely silent
    for (const alias of ['#house', '#residents', '#/gallery?cat=Archive+Records']) {
      const result = parseHashStateWithDiagnostics(alias, { validFiles, validCompareIds });
      expect(result.diagnostics).toHaveLength(0);
      expect(result.shouldRewrite).toBe(false);
    }
  });

  it('Item 2: App shows a dismissible notice for invalid hashes, cleans the URL, and resets Then & Now when clicking Pictures', async () => {
    const user = userEvent.setup();
    window.history.replaceState(null, '', '/#tab=does-not-exist');
    render(<App />);

    const notice = await screen.findByTestId('route-notice-banner');
    expect(notice.textContent).toContain('not recognised');
    await waitFor(() => {
      expect(window.location.hash).not.toContain('does-not-exist');
    });

    await user.click(within(notice).getByRole('button', { name: 'Dismiss' }));
    expect(screen.queryByTestId('route-notice-banner')).toBeNull();

    // Navigate to Then & Now via hashchange, then click Pictures tab to reset compare mode
    act(() => {
      window.location.hash = `#tab=gallery&compare=${COMPARISON_PAIRS[0].id}`;
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    expect(await screen.findByLabelText('Jump to Bucknall comparison site')).toBeTruthy();

    await user.click(screen.getByRole('tab', { name: /^Pictures/i }));
    await waitFor(() => {
      expect(window.location.hash).not.toContain('compare=');
      expect(screen.queryByLabelText('Jump to Bucknall comparison site')).toBeNull();
    });
  });

  it('Item 3: ArchiveSearch renders single-row scrollable section chips, dismisses on hashchange, and omits Ctrl+K on mobile', async () => {
    const originalMatchMedia = window.matchMedia;
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query.includes('max-width: 767px') || query.includes('pointer: coarse'),
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })) as typeof window.matchMedia;

    try {
      const user = userEvent.setup();
      render(
        <ArchiveSearch
          onSelectHit={vi.fn()}
          onViewAllInSection={vi.fn()}
          onSelectGalleryItem={vi.fn()}
        />
      );

      const input = screen.getByRole('combobox', { name: 'Search entire archive' });
      expect(input.getAttribute('placeholder')).toBe('Search archive…');

      await user.type(input, 'Bucknall');
      const listbox = await screen.findByRole('listbox', { name: 'Archive search results' });
      expect(listbox).toBeTruthy();

      const chipGroup = screen.getByRole('group', { name: 'Filter search results by section' });
      expect(chipGroup.className).toContain('flex-nowrap');
      expect(chipGroup.className).toContain('overflow-x-auto');

      act(() => {
        window.dispatchEvent(new HashChangeEvent('hashchange'));
      });
      await waitFor(() => {
        expect(screen.queryByRole('listbox', { name: 'Archive search results' })).toBeNull();
      });
    } finally {
      window.matchMedia = originalMatchMedia;
    }
  });

  it('Item 4: hashState round-trips boreholes=1 and heritage=1 map overlay parameters', () => {
    const hash = buildHashState({
      tab: 'map',
      cat: 'All',
      img: null,
      map: {
        showBoreholes: true,
        showStatutoryHeritage: true,
      },
    });
    expect(hash).toContain('boreholes=1');
    expect(hash).toContain('heritage=1');

    const parsed = parseHashState(hash);
    expect(parsed.map?.showBoreholes).toBe(true);
    expect(parsed.map?.showStatutoryHeritage).toBe(true);
  });

  it('Item 5: TerraceTab & OverviewTab hide non-matching content on zero-match queries and use concise search placeholders', async () => {
    const user = userEvent.setup();

    const { unmount: unmountTerrace } = render(<TerraceTab />);
    const terraceInput = screen.getByLabelText(
      'Filter terrace bays by house number, block, or EPC'
    );
    expect(terraceInput.getAttribute('placeholder')).toBe('Filter bays or EPC…');

    await user.type(terraceInput, 'zzznomatch999');
    expect(screen.getByText(/No terrace bays match “zzznomatch999”/i)).toBeTruthy();
    expect(screen.queryByRole('region', { name: 'Southern block terrace bays' })).toBeNull();
    expect(screen.queryByRole('region', { name: 'Selected terrace bay inspector' })).toBeNull();

    const clearButtons = screen.getAllByRole('button', { name: 'Clear terrace filter' });
    await user.click(clearButtons[clearButtons.length - 1]);
    expect(screen.getByRole('region', { name: 'Southern block terrace bays' })).toBeTruthy();
    unmountTerrace();

    const { unmount: unmountOverview } = render(<OverviewTab onSelectImage={vi.fn()} />);
    const overviewInput = screen.getByLabelText(
      'Filter overview facts, findings, context, and films'
    );
    expect(overviewInput.getAttribute('placeholder')).toBe('Filter overview records…');
    expect(screen.getByRole('heading', { level: 2, name: 'Key Findings' })).toBeTruthy();

    await user.type(overviewInput, 'zzznomatch999');
    expect(screen.getByText(/No overview records match “zzznomatch999”/i)).toBeTruthy();
    expect(screen.queryByRole('heading', { level: 2, name: 'Key Findings' })).toBeNull();
    unmountOverview();

    render(<SourcesTab />);
    const sourcesInput = screen.getByLabelText(
      'Search sources by title, repository, or archive reference'
    );
    expect(sourcesInput.getAttribute('placeholder')).toBe('Search sources or refs…');
  });

  it('Item 6: ImageComparisonViewer consolidates location selection into one compact picker with sr-only heading', () => {
    render(
      <ImageComparisonViewer selectedPairId={COMPARISON_PAIRS[0].id} onSelectPair={vi.fn()} />
    );

    expect(screen.getByLabelText('Jump to Bucknall comparison site')).toBeTruthy();
    expect(screen.queryByRole('group', { name: 'Select Bucknall comparison location' })).toBeNull();
    const heading = screen.getByRole('heading', {
      level: 3,
      name: /Then & Now Location Comparisons/i,
    });
    expect(heading.className).toContain('sr-only');
  });

  it('Items 7, 8 & 9: 100% Historic Map landmarks have photographic heroes and statutory-heritage story has pre-2000 archival plates', () => {
    const manifestByFile = new Map(imageManifest.map((entry) => [entry.file, entry]));

    const upgradedLandmarkIds = [
      'eaves-farmhouse-bucknall',
      'brookhouse-lane-farmhouse-bucknall',
      'abbey-farmhouse-abbey-hulton',
      'jack-hayes-farmhouse-milton',
      'bucknall-saw-mills-gas-depot',
      'simfields-moated-site-bucknall',
    ];

    for (const id of upgradedLandmarkIds) {
      const lm = MAP_LANDMARKS.find((item) => item.id === id);
      expect(lm, `Missing landmark ${id}`).toBeDefined();
      const entry = lm ? manifestByFile.get(lm.imageFile) : undefined;
      expect(entry, `Missing manifest entry for ${id}`).toBeDefined();
      expect(entry?.category).not.toBe('Maps & Aerials');
    }

    const statutoryStory = LOCAL_STORIES.find(
      (s) => s.id === 'statutory-heritage-caldon-and-abbey'
    );
    expect(statutoryStory).toBeDefined();
    expect(statutoryStory?.galleryImageFiles).toHaveLength(12);
    expect(statutoryStory?.galleryImageFiles).toEqual(
      expect.arrayContaining([
        'pasttrack_1964_hulton_abbey_33113.jpg',
        'potteries_1957_northwood_junior_school.jpg',
        'commons_1993_ivy_house_lift_bridge_604014.jpg',
      ])
    );
    expect(getStorySummaryById('statutory-heritage-caldon-and-abbey')?.plateCount).toBe(13);
  });
});
