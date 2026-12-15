import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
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
  it('renders the initial Overview tab with key facts, clickable citations, audit rows, geology/environment, films, and hero image', () => {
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
  });

  it('switches across all 7 archive tabs and renders each section heading and content including 7 residents', async () => {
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
      expect(screen.getByRole('heading', { level: 2, name: heading })).toBeTruthy();
      expect(screen.getAllByText(content).length).toBeGreaterThan(0);
    }

    // Verify all 7 residents render in Residents tab
    await user.click(within(nav).getByRole('button', { name: 'Residents' }));
    expect(RESIDENTS).toHaveLength(7);
    expect(screen.getByText(/7 confirmed anchor households/i)).toBeTruthy();
    expect(screen.getByText(/Nos\. 24–81/i)).toBeTruthy();
    expect(screen.getByText(/No\. 81 Trent Terrace/i)).toBeTruthy();
  });

  it('filters the Archive Gallery across all 6 categories with exact expected image counts', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: `Archive Gallery (${GALLERY_ITEMS.length})` }));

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
      expect(screen.getAllByRole('figure')).toHaveLength(expectedCount);
    }
  });

  it('opens and closes the Lightbox from Overview hero and Gallery cards with structured provenance', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Open from Overview hero image — resolves full provenance from GALLERY_ITEMS
    await user.click(
      screen.getByAltText('Facade of 966, 964 and 962 Leek Road with 962 plaque visible')
    );
    expect(screen.getByRole('button', { name: 'Close lightbox' })).toBeTruthy();
    const filenameLabel = screen.getByText('facade_966_964_962_leek_road.png');
    expect(filenameLabel).toBeTruthy();
    expect(screen.getByText('OnTheMarket 12615548 (facade)')).toBeTruthy();
    expect(screen.getByRole('link', { name: /View original record/i }).getAttribute('href')).toBe(
      'https://www.onthemarket.com/details/12615548/'
    );

    // Inner content click keeps lightbox open
    await user.click(filenameLabel);
    expect(screen.getByRole('button', { name: 'Close lightbox' })).toBeTruthy();

    // Close via close button
    await user.click(screen.getByRole('button', { name: 'Close lightbox' }));
    expect(screen.queryByRole('button', { name: 'Close lightbox' })).toBeNull();

    // Open from a Gallery card
    await user.click(screen.getByRole('button', { name: `Archive Gallery (${GALLERY_ITEMS.length})` }));
    const figures = screen.getAllByRole('figure');
    await user.click(figures[0]);
    const closeButton = screen.getByRole('button', { name: 'Close lightbox' });
    expect(closeButton).toBeTruthy();
    expect(screen.getByText('0857-2826-7964-9103-2761')).toBeTruthy();

    // Close via backdrop click
    const backdrop = closeButton.closest('.fixed');
    expect(backdrop).toBeTruthy();
    await user.click(backdrop!);
    expect(screen.queryByRole('button', { name: 'Close lightbox' })).toBeNull();
  });

  it('toggles Archive Checklist items, persists to localStorage, and rehydrates on fresh mount', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);

    await user.click(screen.getByRole('button', { name: 'Archive Checklist' }));
    expect(screen.getByText(`0 / ${CHECKLIST.length} completed`)).toBeTruthy();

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
    expect(screen.getByText(`1 / ${CHECKLIST.length} completed`)).toBeTruthy();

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
      expect(screen.getByText(`0 / ${CHECKLIST.length} completed`)).toBeTruthy();
      for (const item of CHECKLIST) {
        expect(screen.getByText(item.title)).toBeTruthy();
      }
    }
  );
});
