import fs from 'node:fs';
import path from 'node:path';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ArchiveSearch } from '../components/ArchiveSearch';
import PricesTab from '../components/PricesTab';
import { PrintModeContext } from '../components/PrintModeContext';
import StoryReaderModal from '../components/StoryReaderModal';
import TimelineTab from '../components/TimelineTab';
import * as evidenceLinks from '../data/evidenceLinks';
import { ENRICHED_LOCAL_STORIES } from '../data/localStories';
import { TERRACE_SALES } from '../data/pricesData';
import { searchArchive } from '../utils/archiveSearch';
import * as priceParsers from '../utils/priceParsers';
import { getPriceRecordId } from '../utils/recordIds';
import * as walkingDistance from '../utils/walkingDistance';

const SRC_DIR = path.resolve(process.cwd(), 'src');

function readSource(relPath: string): string {
  return fs.readFileSync(path.join(SRC_DIR, relPath), 'utf8');
}

function mockMatchMedia(matchesDesktop: boolean, matchesPrint = false) {
  const listeners = new Map<string, Set<(event: MediaQueryListEvent) => void>>();
  const state = { matchesDesktop, matchesPrint };

  const impl = vi.fn().mockImplementation((query: string) => {
    const isDesktopQuery = query.includes('1024px');
    const isPrintQuery = query === 'print';
    const currentMatches = isDesktopQuery
      ? state.matchesDesktop
      : isPrintQuery
        ? state.matchesPrint
        : false;
    return {
      get matches() {
        return isDesktopQuery
          ? state.matchesDesktop
          : isPrintQuery
            ? state.matchesPrint
            : currentMatches;
      },
      media: query,
      onchange: null,
      addEventListener: (_type: string, cb: (event: MediaQueryListEvent) => void) => {
        const set = listeners.get(query) ?? new Set();
        set.add(cb);
        listeners.set(query, set);
      },
      removeEventListener: (_type: string, cb: (event: MediaQueryListEvent) => void) => {
        listeners.get(query)?.delete(cb);
      },
      addListener: (cb: (event: MediaQueryListEvent) => void) => {
        const set = listeners.get(query) ?? new Set();
        set.add(cb);
        listeners.set(query, set);
      },
      removeListener: (cb: (event: MediaQueryListEvent) => void) => {
        listeners.get(query)?.delete(cb);
      },
      dispatchEvent: vi.fn(),
    };
  });

  const original = window.matchMedia;
  window.matchMedia = impl as unknown as typeof window.matchMedia;

  return {
    setDesktop(next: boolean) {
      state.matchesDesktop = next;
      const set = listeners.get('(min-width: 1024px)');
      if (set) {
        for (const cb of set) {
          cb({ matches: next, media: '(min-width: 1024px)' } as MediaQueryListEvent);
        }
      }
    },
    restore() {
      window.matchMedia = original;
    },
  };
}

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('Wave 27 performance improvements', () => {
  it('keeps heavy manifest, gallery, and runtime SOURCES imports out of house tabs, viewers, and search', () => {
    const houseTabs = [
      'components/OverviewTab.tsx',
      'components/ResidentsTab.tsx',
      'components/TerraceTab.tsx',
      'components/PricesTab.tsx',
      'components/ChecklistTab.tsx',
    ];

    for (const file of houseTabs) {
      const src = readSource(file);
      expect(src, `${file} should not statically import imageManifest.json`).not.toMatch(
        /^\s*import\s+[^;]*imageManifest\.json/m
      );
      expect(src, `${file} should not statically import galleryData`).not.toMatch(
        /^\s*import\s+(?!type\s)[^;]*from\s+['"][^'"]*galleryData['"]/m
      );
      expect(src, `${file} should not statically import runtime SOURCES`).not.toMatch(
        /^\s*import\s+\{[^}]*\bSOURCES\b[^}]*\}\s+from\s+['"][^'"]*sources['"]/m
      );
    }

    for (const file of [
      'components/ImageComparisonViewer.tsx',
      'components/StoryReaderModal.tsx',
    ]) {
      const src = readSource(file);
      expect(src, `${file} should not statically import runtime SOURCES`).not.toMatch(
        /^\s*import\s+\{[^}]*\bSOURCES\b[^}]*\}\s+from\s+['"][^'"]*sources['"]/m
      );
    }

    const searchSrc = readSource('utils/archiveSearch.ts');
    expect(searchSrc).not.toContain('galleryData');
    expect(searchSrc).not.toContain('imageVariants');

    const predicatesSrc = readSource('utils/searchPredicates.ts');
    expect(predicatesSrc).not.toMatch(/^\s*import\s+(?!type\s)[^;]*from\s+['"]\.\.\/data\//m);

    const timelineSrc = readSource('components/TimelineTab.tsx');
    expect(timelineSrc).not.toMatch(/^\s*import\s+(?!type\s)[^;]*from\s+['"][^'"]*mapData['"]/m);
    expect(timelineSrc).not.toMatch(
      /^\s*import\s+(?!type\s)[^;]*from\s+['"][^'"]*archiveSearch['"]/m
    );
  });

  it('defers StoryReaderModal CitationList mount until Archive sources disclosure is opened', async () => {
    const storyWithSources = ENRICHED_LOCAL_STORIES.find((s) => s.sourceIds.length > 0);
    expect(storyWithSources).toBeDefined();
    if (!storyWithSources) return;

    render(
      <StoryReaderModal
        storyId={storyWithSources.id}
        storyIds={[storyWithSources.id]}
        onNavigate={vi.fn()}
        onClose={vi.fn()}
        onShowOnMap={vi.fn()}
        onSelectImage={vi.fn()}
      />
    );

    const summary = screen.getByText(/Archive sources/i);
    const details = summary.closest('details');
    expect(details).toBeTruthy();
    expect(details?.open).toBe(false);
    // CitationList is not mounted while collapsed
    expect(details?.querySelector('a[target="_blank"]')).toBeNull();

    // Expanding <details> mounts CitationList and resolves lazy sources
    if (details) {
      details.open = true;
      fireEvent(details, new Event('toggle'));
    }

    await waitFor(() => {
      expect(details?.querySelector('a[target="_blank"]')).toBeTruthy();
    });
  });

  it('defers ArchiveSearch loading on bare focus, ranks phrase hits cleanly, and keeps aria-activedescendant synced', async () => {
    const user = userEvent.setup();
    render(
      <ArchiveSearch
        onSelectHit={vi.fn()}
        onViewAllInSection={vi.fn()}
        onSelectGalleryItem={vi.fn()}
      />
    );

    const input = screen.getByRole('combobox', { name: 'Search entire archive' });
    await user.click(input);
    expect(input.getAttribute('aria-expanded')).toBe('false');
    expect(screen.queryByRole('listbox')).toBeNull();

    // Typing triggers search and opens listbox
    await user.type(input, '962');
    await waitFor(() => {
      expect(input.getAttribute('aria-expanded')).toBe('true');
      expect(screen.getByRole('listbox')).toBeTruthy();
    });

    // Keyboard navigation keeps aria-activedescendant in sync and resets to first option on query edit
    expect(input.getAttribute('aria-activedescendant')).toBe('archive-search-opt-0');

    await user.keyboard('{ArrowDown}');
    expect(input.getAttribute('aria-activedescendant')).toBe('archive-search-opt-1');

    await user.keyboard('{ArrowDown}');
    expect(input.getAttribute('aria-activedescendant')).toBe('archive-search-opt-2');

    await user.type(input, ' Leek');
    await waitFor(() => {
      expect(input.getAttribute('aria-activedescendant')).toBe('archive-search-opt-0');
    });

    // Phrase-match priority in pre-normalized index: within a group, title match beats non-title match
    const groups = searchArchive('962 leek road');
    const mapGroup = groups.find((g) => g.tab === 'map');
    expect(mapGroup && mapGroup.hits.length > 0).toBe(true);
    expect(mapGroup?.hits[0].title.toLowerCase()).toContain('962 leek road');
  });

  it('keeps TimelineTab hover sweeps free of per-hover evidence and walking-distance recomputation', () => {
    const evidenceSpy = vi.spyOn(evidenceLinks, 'resolveEvidenceItems');
    const walkSpy = vi.spyOn(walkingDistance, 'getWalkingDistanceFromHome');

    render(<TimelineTab onSelectImage={vi.fn()} />);
    fireEvent.click(screen.getByTestId('timeline-full-chronology-btn'));

    // Reset counts after initial mount (module-level precomputation already ran at import time)
    evidenceSpy.mockClear();
    walkSpy.mockClear();

    const cards = Array.from(document.querySelectorAll('[data-record-id^="timeline-"]'));
    expect(cards.length).toBeGreaterThan(5);

    for (const card of cards.slice(0, 6)) {
      fireEvent.mouseEnter(card);
    }

    expect(evidenceSpy).toHaveBeenCalledTimes(0);
    expect(walkSpy).toHaveBeenCalledTimes(0);
  });

  it('mounts only one PricesTab layout per viewport, respects PrintModeContext, and sorts with zero runtime price parser calls', async () => {
    const user = userEvent.setup();
    const mm = mockMatchMedia(true, false);

    try {
      const { rerender } = render(<PricesTab />);

      // Desktop: table mounted, mobile cards unmounted, exactly 1 data-record-id per house
      expect(screen.getByRole('table')).toBeTruthy();
      expect(screen.queryByLabelText('Sold price comparables cards')).toBeNull();
      const firstRecordId = getPriceRecordId(TERRACE_SALES[0].houseNo);
      expect(document.querySelectorAll(`[data-record-id="${firstRecordId}"]`)).toHaveLength(1);

      // Sorting across all 6 sort keys triggers 0 runtime calls to priceParsers
      const parseHouseSpy = vi.spyOn(priceParsers, 'parseHouseNumber');
      const parseAreaSpy = vi.spyOn(priceParsers, 'parseAreaSqm');
      const parsePoundSpy = vi.spyOn(priceParsers, 'parsePoundPrice');
      const parseTimestampSpy = vi.spyOn(priceParsers, 'parseSaleTimestamp');
      const computeSqmSpy = vi.spyOn(priceParsers, 'computePricePerSqm');

      const sortSelect = screen.getByLabelText('Sort by:');
      for (const value of [
        'house:desc',
        'area:desc',
        'earliest:asc',
        'latest:desc',
        'latestDate:desc',
        'pricePerSqm:desc',
        'pricePerSqm:asc',
      ]) {
        await user.selectOptions(sortSelect, value);
      }

      expect(parseHouseSpy).toHaveBeenCalledTimes(0);
      expect(parseAreaSpy).toHaveBeenCalledTimes(0);
      expect(parsePoundSpy).toHaveBeenCalledTimes(0);
      expect(parseTimestampSpy).toHaveBeenCalledTimes(0);
      expect(computeSqmSpy).toHaveBeenCalledTimes(0);

      // Switch to mobile viewport (< 1024px): mobile cards mount, desktop table unmounts
      act(() => {
        mm.setDesktop(false);
      });
      expect(screen.queryByRole('table')).toBeNull();
      expect(screen.getByLabelText('Sold price comparables cards')).toBeTruthy();
      expect(document.querySelectorAll(`[data-record-id="${firstRecordId}"]`)).toHaveLength(1);

      // PrintModeContext forces desktop table even on narrow viewport
      rerender(
        <PrintModeContext value={true}>
          <PricesTab />
        </PrintModeContext>
      );
      expect(screen.getByRole('table')).toBeTruthy();
      expect(screen.queryByLabelText('Sold price comparables cards')).toBeNull();
    } finally {
      mm.restore();
    }
  });

  it('uses incremental marker reconciliation in HistoricMapTab and gates hidden map props in App.tsx', () => {
    const mapSrc = `${readSource('components/HistoricMapTab.tsx')}\n${readSource('components/map/usePrimaryMapOverlays.ts')}`;
    expect(mapSrc).toContain('clusterMarkerByIdRef');
    expect(mapSrc).toContain('reconcileLandmarkMarker');
    expect(mapSrc).toContain('prevSpiderfyKeyRef');
    expect(mapSrc).toContain('mapZoomRef');

    const appSrc = readSource('App.tsx');
    expect(appSrc).toContain('lastHouseSubTabRef');
    expect(appSrc).toContain("focusedItemId={activeTab === 'map' ? focusedItemId : null}");
    expect(appSrc).toContain("focusRequestNonce={activeTab === 'map' ? focusRequestNonce : 0}");
  });
});
