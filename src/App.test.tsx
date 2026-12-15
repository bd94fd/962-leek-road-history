import { describe, expect, it, vi } from 'vitest';
import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';
import {
  AUDIT_CORRECTIONS,
  CHECKLIST,
  GALLERY_ITEMS,
  KEY_FACTS,
  RESIDENTS,
  VIDEOS,
} from './data/historyData';

describe('962 Leek Road House History Archive smoke tests', () => {
  it('renders the initial Overview tab with key facts, clickable citations, audit rows, geology/environment, films, and responsive WebP hero image', () => {
    render(<App />);

    expect(screen.getByRole('heading', { level: 1, name: /962 Leek Road/i })).toBeTruthy();
    expect(screen.getByRole('heading', { level: 2, name: 'Executive Headline' })).toBeTruthy();
    expect(screen.getAllByText(/Nos\. 24–81/i).length).toBeGreaterThan(0);

    for (const fact of KEY_FACTS) {
      expect(screen.getByText(fact.label)).toBeTruthy();
      expect(screen.getByText(fact.value)).toBeTruthy();
    }

    // Clickable inline citation check (e.g. 962 EPC certificate)
    const epcCitationLink = screen.getAllByRole('link', {
      name: /962 Leek Road EPC \(0857-2826-7964-9103-2761\)/i,
    })[0];
    expect(epcCitationLink.getAttribute('href')).toBe(
      'https://find-energy-certificate.service.gov.uk/energy-certificate/0857-2826-7964-9103-2761'
    );
    expect(epcCitationLink.getAttribute('target')).toBe('_blank');

    expect(
      screen.getByRole('heading', {
        level: 2,
        name: 'Research Audit: Original Brief vs Verified Reality',
      })
    ).toBeTruthy();
    for (const row of AUDIT_CORRECTIONS) {
      expect(screen.getByText(row.premise)).toBeTruthy();
    }

    expect(
      screen.getByRole('heading', { level: 2, name: 'Geology, Mining & Environmental Context' })
    ).toBeTruthy();
    expect(screen.getByText(/Pennine Middle Coal Measures/i)).toBeTruthy();
    expect(screen.getAllByText(/033FWF3TRENT03/i).length).toBeGreaterThan(0);

    expect(
      screen.getByRole('heading', { level: 2, name: 'Archival & Local Films' })
    ).toBeTruthy();
    for (const video of VIDEOS) {
      const link = screen.getByRole('link', { name: video.title });
      expect(link.getAttribute('href')).toBe(video.url);
    }

    const heroImage = screen.getByAltText(
      'Facade of 966, 964 and 962 Leek Road with 962 plaque visible'
    );
    expect(heroImage.getAttribute('src')).toBe('/images/facade_966_964_962_leek_road.png');
    expect(heroImage.getAttribute('width')).toBe('1280');
    expect(heroImage.getAttribute('height')).toBe('712');
    expect(heroImage.getAttribute('decoding')).toBe('sync');
    expect(heroImage.getAttribute('fetchpriority')).toBe('high');

    const heroPicture = heroImage.closest('picture');
    expect(heroPicture).toBeTruthy();
    const webpSource = heroPicture!.querySelector('source[type="image/webp"]');
    expect(webpSource).toBeTruthy();
    expect(webpSource!.getAttribute('srcset')).toContain('/images/optimized/facade_966_964_962_leek_road.480w.');
    expect(webpSource!.getAttribute('srcset')).toContain('/images/optimized/facade_966_964_962_leek_road.800w.');
    expect(webpSource!.getAttribute('sizes')).toBe('(min-width: 1024px) 672px, 100vw');
  });

  it('switches across all 7 archive tabs (including React.lazy tabs) and renders each section heading and content including 7 residents', async () => {
    const user = userEvent.setup();
    render(<App />);

    const nav = screen.getByRole('navigation', { name: 'Archive sections' });

    const tabExpectations: { tabName: string; heading: string; content: RegExp }[] = [
      {
        tabName: 'Timeline (1066–2026)',
        heading: 'Chronological History: 1066–2026',
        content: /Domesday Book — Bucknall/i,
      },
      {
        tabName: 'Terrace & Architecture',
        heading: 'Terrace Block Geometry (21 + 20 Bays)',
        content: /Edwardian Elevation & Handed Pairing/i,
      },
      {
        tabName: 'Residents',
        heading: 'Verified Pre-1950s Trent Terrace Residents',
        content: /George Henry Dutton/i,
      },
      {
        tabName: 'Sold Prices',
        heading: '962 Leek Road — Complete 4-Sale Record',
        content: /Full Terrace Sold-Price Benchmark/i,
      },
      {
        tabName: `Archive Gallery (${GALLERY_ITEMS.length})`,
        heading: `Verified Archive Gallery (${GALLERY_ITEMS.length} Images)`,
        content: /Click any photograph, map, floorplan or document/i,
      },
      {
        tabName: 'Archive Checklist',
        heading: 'Decisive Offline Archive Checklist',
        content: new RegExp(`0 / ${CHECKLIST.length} completed`, 'i'),
      },
      {
        tabName: 'Overview & Audit',
        heading: 'Executive Headline',
        content: /Research Audit: Original Brief vs Verified Reality/i,
      },
    ];

    for (const { tabName, heading, content } of tabExpectations) {
      await user.click(within(nav).getByRole('button', { name: tabName }));
      expect(await screen.findByRole('heading', { level: 2, name: heading })).toBeTruthy();
      expect(screen.getAllByText(content).length).toBeGreaterThan(0);
    }

    // Verify all 7 residents render in Residents tab
    await user.click(within(nav).getByRole('button', { name: 'Residents' }));
    expect(RESIDENTS).toHaveLength(7);
    expect(await screen.findByText(/7 confirmed anchor households/i)).toBeTruthy();
    expect(screen.getByText(/Nos\. 24–81/i)).toBeTruthy();
    expect(screen.getByText(/No\. 81 Trent Terrace/i)).toBeTruthy();
  });

  it('filters the Archive Gallery across all 6 categories with exact expected image counts when IntersectionObserver is unavailable', async () => {
    vi.stubGlobal('IntersectionObserver', undefined);
    try {
      const user = userEvent.setup();
      render(<App />);

      await user.click(screen.getByRole('button', { name: `Archive Gallery (${GALLERY_ITEMS.length})` }));
      await screen.findByRole('button', { name: 'All' });

      const categoryCounts: [string, number][] = [
        ['All', 53],
        ['Architecture & 962', 10],
        ['Historic Photographs', 19],
        ['Maps & Aerials', 16],
        ['Archive Records', 5],
        ['Geology & Mining', 3],
      ];

      for (const [category, expectedCount] of categoryCounts) {
        await user.click(screen.getByRole('button', { name: category }));
        const figures = screen.getAllByRole('figure');
        expect(figures).toHaveLength(expectedCount);
        expect(figures[0].className).toContain('gallery-card');
        const img = figures[0].querySelector('img');
        const source = figures[0].querySelector('picture > source[type="image/webp"]');
        expect(img?.getAttribute('loading')).toBe('lazy');
        expect(img?.getAttribute('decoding')).toBe('async');
        expect(img?.getAttribute('width')).toBeTruthy();
        expect(img?.getAttribute('height')).toBeTruthy();
        expect(source?.getAttribute('srcset')).toContain('/images/optimized/');
      }
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('mounts Archive Gallery cards in scroll-gated batches of 9 with IntersectionObserver and resets on category switch', async () => {
    let observerCallback: IntersectionObserverCallback | null = null;
    const observeMock = vi.fn();
    const disconnectMock = vi.fn();

    class MockIntersectionObserver implements IntersectionObserver {
      readonly root = null;
      readonly rootMargin = '200px';
      readonly thresholds = [0];
      constructor(callback: IntersectionObserverCallback) {
        observerCallback = callback;
      }
      observe = observeMock;
      unobserve = vi.fn();
      disconnect = disconnectMock;
      takeRecords = () => [];
    }

    vi.stubGlobal('IntersectionObserver', MockIntersectionObserver);
    try {
      const user = userEvent.setup();
      render(<App />);

      await user.click(screen.getByRole('button', { name: `Archive Gallery (${GALLERY_ITEMS.length})` }));
      await screen.findByRole('button', { name: 'All' });

      // Initial batch is 9 cards
      expect(screen.getAllByRole('figure')).toHaveLength(9);
      expect(screen.getByTestId('gallery-load-sentinel')).toBeTruthy();
      expect(observeMock).toHaveBeenCalled();

      // Trigger intersection to load next batch -> 18 cards
      act(() => {
        observerCallback?.(
          [{ isIntersecting: true } as IntersectionObserverEntry],
          {} as IntersectionObserver
        );
      });
      expect(screen.getAllByRole('figure')).toHaveLength(18);

      // Switching category resets visible batch to 9
      await user.click(screen.getByRole('button', { name: 'Historic Photographs' }));
      expect(screen.getAllByRole('figure')).toHaveLength(9);

      // Triggering intersection twice loads all 19 Historic Photographs and removes sentinel
      act(() => {
        observerCallback?.(
          [{ isIntersecting: true } as IntersectionObserverEntry],
          {} as IntersectionObserver
        );
      });
      expect(screen.getAllByRole('figure')).toHaveLength(18);

      act(() => {
        observerCallback?.(
          [{ isIntersecting: true } as IntersectionObserverEntry],
          {} as IntersectionObserver
        );
      });
      expect(screen.getAllByRole('figure')).toHaveLength(19);
      expect(screen.queryByTestId('gallery-load-sentinel')).toBeNull();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('opens and closes the Lightbox with Escape, body scroll lock, WebP full-res source, and structured provenance', async () => {
    const user = userEvent.setup();
    document.body.style.overflow = 'auto';
    render(<App />);

    // Open from Overview hero image — resolves full provenance
    await user.click(
      screen.getByAltText('Facade of 966, 964 and 962 Leek Road with 962 plaque visible')
    );
    expect(screen.getByRole('button', { name: 'Close lightbox' })).toBeTruthy();
    expect(document.body.style.overflow).toBe('hidden');
    const filenameLabel = screen.getByText('facade_966_964_962_leek_road.png');
    expect(filenameLabel).toBeTruthy();
    expect(screen.getByText('OnTheMarket 12615548 (facade)')).toBeTruthy();
    expect(screen.getByRole('link', { name: /View original record/i }).getAttribute('href')).toBe(
      'https://www.onthemarket.com/details/12615548/'
    );

    // Inner content click keeps lightbox open
    await user.click(filenameLabel);
    expect(screen.getByRole('button', { name: 'Close lightbox' })).toBeTruthy();

    // Close via Escape key and verify body overflow is restored
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('button', { name: 'Close lightbox' })).toBeNull();
    expect(document.body.style.overflow).toBe('auto');

    // Open from a Gallery card (EPC lossless document)
    await user.click(screen.getByRole('button', { name: `Archive Gallery (${GALLERY_ITEMS.length})` }));
    await screen.findByRole('button', { name: 'All' });
    const figures = screen.getAllByRole('figure');
    await user.click(figures[0]);
    const closeButton = screen.getByRole('button', { name: 'Close lightbox' });
    expect(closeButton).toBeTruthy();
    expect(document.body.style.overflow).toBe('hidden');
    expect(screen.getByText('0857-2826-7964-9103-2761')).toBeTruthy();

    // Verify full-res WebP <source> inside lightbox
    const backdrop = closeButton.closest('.fixed');
    expect(backdrop).toBeTruthy();
    const lightboxWebpSource = backdrop!.querySelector('picture > source[type="image/webp"]');
    expect(lightboxWebpSource?.getAttribute('srcset')).toContain('/images/optimized/epc_962_leek_road.full.');

    // Close via backdrop click and verify scroll lock restoration
    await user.click(backdrop!);
    expect(screen.queryByRole('button', { name: 'Close lightbox' })).toBeNull();
    expect(document.body.style.overflow).toBe('auto');
  });

  it('toggles Archive Checklist items, persists to localStorage, and rehydrates on fresh mount', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);

    await user.click(screen.getByRole('button', { name: 'Archive Checklist' }));
    expect(await screen.findByText(`0 / ${CHECKLIST.length} completed`)).toBeTruthy();

    const firstItemButton = screen.getByRole('button', {
      name: /Order TNA 1910 Valuation Survey/i,
    });

    await user.click(firstItemButton);
    expect(screen.getByText(`1 / ${CHECKLIST.length} completed`)).toBeTruthy();
    expect(JSON.parse(localStorage.getItem('leek962-checklist') ?? '[]')).toEqual([
      CHECKLIST[0].id,
    ]);

    // Unmount and re-mount to verify localStorage rehydration
    unmount();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Archive Checklist' }));
    expect(await screen.findByText(`1 / ${CHECKLIST.length} completed`)).toBeTruthy();

    // Toggle back to 0
    await user.click(
      screen.getByRole('button', { name: /Order TNA 1910 Valuation Survey/i })
    );
    expect(screen.getByText(`0 / ${CHECKLIST.length} completed`)).toBeTruthy();
    expect(JSON.parse(localStorage.getItem('leek962-checklist') ?? '[]')).toEqual([]);
  });

  it.each(['{bad', '{}', 'null'])(
    'recovers safely from corrupted or non-array localStorage value %s',
    async (badValue) => {
      localStorage.setItem('leek962-checklist', badValue);
      const user = userEvent.setup();
      render(<App />);

      await user.click(screen.getByRole('button', { name: 'Archive Checklist' }));
      expect(await screen.findByText(`0 / ${CHECKLIST.length} completed`)).toBeTruthy();
      for (const item of CHECKLIST) {
        expect(screen.getByText(item.title)).toBeTruthy();
      }
    }
  );
});
