import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StrictMode, useState } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import {
  LightboxModal,
  selectNeighborPreloadUrl,
  shouldSkipNeighborPreload,
} from './components/LightboxModal';
import {
  buildAvifSrcSet,
  buildWebpSrcSet,
  ResponsivePicture,
} from './components/ResponsivePicture';
import { CHECKLIST } from './data/checklistData';
import { ARCHIVAL_DATASET, deriveBayNumberingBridge } from './data/deriveHistory';
import { GALLERY_BY_FILE, GALLERY_ITEMS } from './data/galleryData';
import { MAP_LANDMARKS } from './data/mapData';
import {
  AUDIT_CORRECTIONS,
  GALLERY_COUNT,
  HERO_GALLERY_ITEM,
  KEY_FACTS,
  RESIDENT_SUMMARY,
  VIDEOS,
} from './data/overviewData';
import { OVERVIEW_EVIDENCE_STUBS } from './data/overviewEvidence';
import { OVERVIEW_SOURCES } from './data/overviewSources';
import { TERRACE_EPC_ONLY } from './data/pricesData';
import { MODERN_RESIDENTS, RESIDENTS } from './data/residentsData';
import { SOURCES, type SourceId } from './data/sources';
import { TIMELINE } from './data/timelineData';
import type { GalleryItem, ImageVariant } from './data/types';
import { shouldUseArchivalMatte } from './utils/mediaFraming';

function must<T>(value: T | null | undefined, label = 'value'): T {
  if (value === null || value === undefined) {
    throw new Error(`Expected ${label} to be defined`);
  }
  return value;
}

import { searchArchive } from './utils/archiveSearch';
import { buildHashState, parseHashState } from './utils/hashState';
import { prefersReducedMotion } from './utils/motion';

function LightboxHarness({ first, second }: { first: GalleryItem; second: GalleryItem }) {
  const [current, setCurrent] = useState<GalleryItem | null>(null);
  return (
    <div>
      <button type="button" onClick={() => setCurrent(first)}>
        Open Test Plate
      </button>
      <LightboxModal
        item={current}
        items={[first, second]}
        onNavigate={(next) => setCurrent(next)}
        onClose={() => setCurrent(null)}
      />
    </div>
  );
}

describe('962 Leek Road House History Archive — Bundle 4 & regression tests', () => {
  beforeEach(() => {
    window.history.replaceState(null, '', '/');
    localStorage.clear();
  });

  it('renders skip link, semantic landmarks, Overview key facts, citations, films with new-tab notices, and distinct hero alt text under Our House (#tab=overview)', async () => {
    window.history.replaceState(null, '', '/#tab=overview');
    render(<App />);

    // Skip link & semantic landmarks
    const skipLink = screen.getByRole('link', { name: 'Skip to main content' });
    expect(skipLink.getAttribute('href')).toBe('#main-content');
    expect(screen.getByRole('banner')).toBeTruthy();
    expect(screen.getByRole('navigation', { name: 'Archive sections' })).toBeTruthy();
    expect(screen.getByRole('navigation', { name: 'Mobile navigation' })).toBeTruthy();
    const main = screen.getByRole('main');
    expect(main.getAttribute('id')).toBe('main-content');
    expect(screen.getByRole('contentinfo')).toBeTruthy();

    expect(
      screen.getByRole('heading', { level: 1, name: /Bucknall & the Caldon Canal/i })
    ).toBeTruthy();
    expect(
      await screen.findByRole('heading', { level: 2, name: 'Executive Headline' })
    ).toBeTruthy();
    expect(screen.getAllByText(/Nos\. 16–81/i).length).toBeGreaterThan(0);

    for (const fact of KEY_FACTS) {
      expect(screen.getByText(fact.label)).toBeTruthy();
      expect(screen.getByText(fact.value)).toBeTruthy();
    }

    // Clickable inline citation check (e.g. 962 EPC certificate) with new-tab notice
    const epcCitationLink = screen.getAllByRole('link', {
      name: /962 Leek Road EPC \(0857-2826-7964-9103-2761\)/i,
    })[0];
    expect(epcCitationLink.getAttribute('href')).toBe(
      'https://find-energy-certificate.service.gov.uk/energy-certificate/0857-2826-7964-9103-2761'
    );
    expect(epcCitationLink.getAttribute('target')).toBe('_blank');
    expect(epcCitationLink.getAttribute('rel')).toContain('noopener');
    expect(epcCitationLink.textContent).toContain('(opens in new tab)');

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
    expect(screen.getAllByText(/61283/i).length).toBeGreaterThan(0);
    const brownfield61283Link = screen.getByRole('link', {
      name: /Brownfield Land Register Ref 61283/i,
    });
    expect(brownfield61283Link.getAttribute('href')).toBe(
      'https://www.planning.data.gov.uk/entity/1715889'
    );

    expect(screen.getByRole('heading', { level: 2, name: 'Archival & Local Films' })).toBeTruthy();
    for (const video of VIDEOS) {
      const link = screen.getByRole('link', {
        name: new RegExp(video.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'),
      });
      expect(link.getAttribute('href')).toBe(video.url);
      expect(link.getAttribute('rel')).toContain('noopener');
      expect(link.textContent).toContain('(opens in new tab)');
    }

    // Hero image uses distinct descriptive alt inside a semantic <button>
    const heroImage = screen.getByAltText(HERO_GALLERY_ITEM.alt);
    expect(heroImage.closest('button')).toBeTruthy();
    expect(heroImage.getAttribute('src')).toBe(
      HERO_GALLERY_ITEM.variant?.w800 ?? HERO_GALLERY_ITEM.variant?.thumbNative
    );
    expect(heroImage.getAttribute('width')).toBe('760');
    expect(heroImage.getAttribute('height')).toBe('570');
    expect(heroImage.getAttribute('decoding')).toBe('sync');
    expect(heroImage.getAttribute('fetchpriority')).toBe('high');

    const heroPicture = heroImage.closest('picture');
    expect(heroPicture).toBeTruthy();
    const sources = Array.from(must(heroPicture, 'heroPicture').querySelectorAll('source'));
    expect(sources[0]?.getAttribute('type')).toBe('image/avif');
    expect(sources[1]?.getAttribute('type')).toBe('image/webp');
    const webpSource = sources[1];
    expect(must(webpSource, 'webpSource').getAttribute('srcset')).toContain(
      '/images/optimized/facade_966_964_962_leek_road.480w.'
    );
    expect(must(webpSource, 'webpSource').getAttribute('srcset')).toContain(
      '/images/optimized/facade_966_964_962_leek_road.640w.'
    );
    expect(must(webpSource, 'webpSource').getAttribute('srcset')).toContain(
      '/images/optimized/facade_966_964_962_leek_road.full.'
    );
    expect(must(webpSource, 'webpSource').getAttribute('sizes')).toBe(
      '(min-width: 1024px) 672px, 100vw'
    );
  });

  it('supports WAI-ARIA tablist keyboard navigation (ArrowRight/ArrowLeft/Home/End) across all 5 primary tabs', async () => {
    const user = userEvent.setup();
    render(<App />);

    const tablist = screen.getByRole('tablist', { name: 'Archive sections' });
    const tabs = within(tablist).getAllByRole('tab');
    expect(tabs).toHaveLength(5);
    expect(tabs[0].getAttribute('aria-selected')).toBe('true');
    expect(tabs[0].getAttribute('tabindex')).toBe('0');
    expect(tabs[1].getAttribute('tabindex')).toBe('-1');

    // Keyboard roving tabindex: ArrowRight -> Map, End -> Our House, ArrowLeft -> Timeline, ArrowLeft -> Pictures, Home -> Explore
    tabs[0].focus();
    await user.keyboard('{ArrowRight}');
    expect(document.activeElement).toBe(tabs[1]);
    expect(tabs[1].getAttribute('aria-selected')).toBe('true');
    expect(
      await screen.findByRole('heading', {
        level: 2,
        name: /Time Travel Map — Bucknall & Hanley/i,
      })
    ).toBeTruthy();

    await user.keyboard('{End}');
    expect(document.activeElement).toBe(tabs[4]);
    expect(tabs[4].getAttribute('aria-selected')).toBe('true');
    expect(
      await screen.findByRole('heading', { level: 2, name: 'Executive Headline' })
    ).toBeTruthy();

    await user.keyboard('{ArrowLeft}');
    expect(document.activeElement).toBe(tabs[3]);
    expect(
      await screen.findByRole(
        'heading',
        { level: 2, name: 'Chronological History: 1066–2026' },
        { timeout: 3000 }
      )
    ).toBeTruthy();

    await user.keyboard('{ArrowLeft}');
    expect(document.activeElement).toBe(tabs[2]);
    expect(
      await screen.findByRole(
        'heading',
        { level: 2, name: `Verified Archive Gallery (${GALLERY_ITEMS.length} Images)` },
        { timeout: 3000 }
      )
    ).toBeTruthy();

    await user.keyboard('{Home}');
    expect(document.activeElement).toBe(tabs[0]);
    expect(
      screen.getByRole('heading', { level: 2, name: /Walks Through Time in Bucknall & Hanley/i })
    ).toBeTruthy();
    expect(screen.getByRole('tabpanel')).toBeTruthy();
  });

  it('switches across all 5 Our House sub-tabs starting at /#tab=overview and renders verified residents', async () => {
    window.history.replaceState(null, '', '/#tab=overview');
    const user = userEvent.setup();
    render(<App />);

    expect(
      await screen.findByRole('heading', { level: 2, name: 'Executive Headline' })
    ).toBeTruthy();

    const houseTablist = screen.getByRole('tablist', { name: 'Our House sections' });
    const houseTabs = within(houseTablist).getAllByRole('tab');
    expect(houseTabs).toHaveLength(5);
    expect(
      within(houseTablist)
        .getByRole('tab', { name: 'Overview & Audit' })
        .getAttribute('aria-selected')
    ).toBe('true');

    const houseTabExpectations: { tabName: string; heading: string; content: RegExp }[] = [
      {
        tabName: 'Terrace (41 Bays)',
        heading: 'Terrace Block Geometry (21 + 20 Bays)',
        content: /Edwardian Elevation & Handed Pairing/i,
      },
      {
        tabName: 'Residents',
        heading: 'Verified Trent Terrace & Leek Road Residents',
        content: /George Henry Dutton/i,
      },
      {
        tabName: 'Sold Prices',
        heading: '962 Leek Road — Complete 4-Sale Record',
        content: /Full Terrace Sold-Price Benchmark/i,
      },
      {
        tabName: 'Checklist',
        heading: 'Decisive Offline Archive Checklist',
        content: /Order TNA 1910 Valuation Survey/i,
      },
    ];

    for (const { tabName, heading, content } of houseTabExpectations) {
      await user.click(within(houseTablist).getByRole('tab', { name: tabName }));
      expect(await screen.findByRole('heading', { level: 2, name: heading })).toBeTruthy();
      expect(screen.getAllByText(content).length).toBeGreaterThan(0);
    }

    await user.click(within(houseTablist).getByRole('tab', { name: 'Residents' }));
    expect(RESIDENTS).toHaveLength(6);
    expect(await screen.findByText(/6 confirmed pre-1950s anchor households/i)).toBeTruthy();
    expect(screen.getByText(/Nos\. 16–81/i)).toBeTruthy();
    expect(screen.getByText(/No\. 81 Trent Terrace/i)).toBeTruthy();
  });

  it('synchronises activeTab, galleryCategory, and open lightbox image with URL hash parameters and handles hashchange', async () => {
    window.history.replaceState(
      null,
      '',
      '/#tab=gallery&cat=Archive+Records&img=ia_1914_john_bull_41_trent_terrace.png'
    );
    const user = userEvent.setup();
    render(<App />);

    // Restores gallery tab, category filter, and open lightbox directly from URL hash
    expect(
      await screen.findByRole('heading', {
        level: 2,
        name: `Verified Archive Gallery (${GALLERY_ITEMS.length} Images)`,
      })
    ).toBeTruthy();
    expect(
      screen.getByRole('button', { name: 'Archive Records (7)' }).getAttribute('aria-pressed')
    ).toBe('true');
    expect(await screen.findByRole('button', { name: 'Close lightbox' })).toBeTruthy();
    expect(screen.getByText('ia_1914_john_bull_41_trent_terrace.png')).toBeTruthy();

    // Closing lightbox clears img from hash while preserving tab & cat
    await user.click(screen.getByRole('button', { name: 'Close lightbox' }));
    expect(window.location.hash).toContain('tab=gallery');
    expect(window.location.hash).not.toContain('img=');

    // Simulating hashchange navigates to Residents tab
    act(() => {
      window.location.hash = '#tab=residents';
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    expect(
      await screen.findByRole('heading', {
        level: 2,
        name: 'Verified Trent Terrace & Leek Road Residents',
      })
    ).toBeTruthy();

    // Invalid hash falls back safely to Explore
    act(() => {
      window.location.hash = '#tab=nonexistent&img=does_not_exist.png';
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    expect(
      await screen.findByRole('heading', {
        level: 2,
        name: /Walks Through Time in Bucknall & Hanley/i,
      })
    ).toBeTruthy();
  });

  it('filters the Archive Gallery across all 6 categories with exact counts, distinct alt text, no line-clamp-2, and keyword search', async () => {
    vi.stubGlobal('IntersectionObserver', undefined);
    try {
      const user = userEvent.setup();
      render(<App />);

      const totalGallery = GALLERY_ITEMS.length;
      const countByCat = (cat: string) =>
        GALLERY_ITEMS.filter((item) => item.category === cat).length;

      // Verify all manifest items have distinct alt >= 40 chars
      expect(totalGallery).toBe(232);
      for (const item of GALLERY_ITEMS) {
        expect(item.alt.trim().length).toBeGreaterThanOrEqual(40);
        expect(item.alt.trim().toLowerCase()).not.toBe(item.caption.trim().toLowerCase());
      }

      await user.click(screen.getByRole('tab', { name: `Pictures (${totalGallery})` }));
      await screen.findByRole('button', { name: `All (${totalGallery})` });

      const categoryCounts: [string, number][] = [
        [`All (${totalGallery})`, totalGallery],
        [
          `Architecture & 962 (${countByCat('Architecture & 962')})`,
          countByCat('Architecture & 962'),
        ],
        [
          `Historic Photographs (${countByCat('Historic Photographs')})`,
          countByCat('Historic Photographs'),
        ],
        [`Maps & Aerials (${countByCat('Maps & Aerials')})`, countByCat('Maps & Aerials')],
        [`Archive Records (${countByCat('Archive Records')})`, countByCat('Archive Records')],
        [`Geology & Mining (${countByCat('Geology & Mining')})`, countByCat('Geology & Mining')],
      ];

      for (const [buttonLabel, expectedCount] of categoryCounts) {
        const filterBtn = screen.getByRole('button', { name: buttonLabel });
        await user.click(filterBtn);
        expect(filterBtn.getAttribute('aria-pressed')).toBe('true');

        const figures = screen.getAllByRole('figure');
        expect(figures).toHaveLength(Math.min(expectedCount, 24));
        expect(figures[0].className).toContain('gallery-card');
        expect(figures[0].querySelector('button[type="button"]')).toBeTruthy();
        expect(figures[0].innerHTML).not.toContain('line-clamp-2');

        const img = figures[0].querySelector('img');
        const source = figures[0].querySelector('picture > source[type="image/webp"]');
        expect(img?.getAttribute('loading')).toBe('lazy');
        expect(img?.getAttribute('decoding')).toBe('async');
        expect(img?.getAttribute('width')).toBeTruthy();
        expect(img?.getAttribute('height')).toBeTruthy();
        expect(source?.getAttribute('srcset')).toContain('/images/optimized/');
      }

      // Keyword search inside Gallery
      await user.click(screen.getByRole('button', { name: `All (${totalGallery})` }));
      await user.type(screen.getByLabelText(/Search gallery/i), 'Bentley');
      expect(screen.getAllByRole('figure').length).toBeGreaterThan(0);
      expect(screen.getAllByRole('figure').length).toBeLessThan(totalGallery);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('renders all Archive Gallery cards immediately in a row-major CSS Grid with lazy image attributes and category filtering', async () => {
    const user = userEvent.setup();
    render(<App />);

    const totalGallery = GALLERY_ITEMS.length;
    const historicCount = GALLERY_ITEMS.filter(
      (item) => item.category === 'Historic Photographs'
    ).length;

    await user.click(screen.getByRole('tab', { name: `Pictures (${totalGallery})` }));
    await screen.findByRole('button', { name: `All (${totalGallery})` });

    const initialFigures = screen.getAllByRole('figure');
    expect(initialFigures).toHaveLength(24);
    expect(screen.queryByTestId('gallery-load-sentinel')).toBeNull();

    // Expanding all remaining plates renders the full grid
    await user.click(screen.getByRole('button', { name: /Show all remaining/i }));
    const allFigures = screen.getAllByRole('figure');
    expect(allFigures).toHaveLength(totalGallery);

    const gridContainer = must(allFigures[0].parentElement, 'gridContainer');
    expect(gridContainer.className).toContain('grid');
    expect(gridContainer.className).toContain('lg:grid-cols-3');
    expect(gridContainer.className).toContain('items-stretch');
    expect(gridContainer.className).not.toContain('columns-1');
    expect(allFigures[0].className).not.toContain('break-inside-avoid');
    expect(allFigures[0].className).not.toContain('mb-4');

    const gallerySearch = screen.getByLabelText('Search gallery captions, sources or dates');
    expect(gallerySearch.getAttribute('placeholder')).toBe('Search caption, source or year…');
    expect(gallerySearch.closest('.md\\:max-w-sm')).toBeTruthy();

    // Every gallery img retains native lazy loading, async decoding, explicit dimensions, uniform 4:3 mat, WebP srcset, and aspect-aware framing (object-cover for well-matched photos, object-contain in archival matte for document-lossless plates or aspect-mismatched photos)
    const matteFiles = new Set(
      GALLERY_ITEMS.filter((item) => shouldUseArchivalMatte(item.variant, 4 / 3)).map(
        (item) => item.file
      )
    );
    let sawPhotoCover = false;
    let sawMatteContain = false;
    for (const fig of allFigures) {
      const img = fig.querySelector('img');
      const source = fig.querySelector('picture > source[type="image/webp"]');
      const src = img?.getAttribute('src') ?? '';
      const usesArchivalMatte = [...matteFiles].some((file) =>
        src.includes(file.replace(/\.[^.]+$/, ''))
      );
      expect(img?.getAttribute('loading')).toBe('lazy');
      expect(img?.getAttribute('decoding')).toBe('async');
      expect(img?.getAttribute('width')).toBeTruthy();
      expect(img?.getAttribute('height')).toBeTruthy();
      if (usesArchivalMatte) {
        expect(img?.className).toContain('object-contain');
        sawMatteContain = true;
      } else {
        expect(img?.className).toContain('object-cover');
        sawPhotoCover = true;
      }
      expect(fig.querySelector('.aspect-\\[4\\/3\\]')).toBeTruthy();
      expect(source?.getAttribute('srcset')).toContain('/images/optimized/');
    }
    expect(sawPhotoCover).toBe(true);
    expect(sawMatteContain).toBe(true);

    await user.click(
      screen.getByRole('button', { name: `Historic Photographs (${historicCount})` })
    );
    expect(screen.getAllByRole('figure')).toHaveLength(Math.min(historicCount, 24));
    expect(screen.queryByTestId('gallery-load-sentinel')).toBeNull();
  });

  it('opens and closes accessible native <dialog> Lightbox with Escape, ArrowLeft/ArrowRight, zoom, backdrop click, and focus restoration', async () => {
    const user = userEvent.setup();
    document.body.style.overflow = 'auto';
    window.history.replaceState(null, '', '/#tab=overview');
    render(<App />);

    // Open from Overview hero button trigger
    const heroTrigger = must(
      screen.getByAltText(HERO_GALLERY_ITEM.alt).closest('button'),
      'heroTrigger'
    );
    heroTrigger.focus();
    await user.click(heroTrigger);

    const closeBtn = await screen.findByRole('button', { name: 'Close lightbox' });
    expect(closeBtn).toBeTruthy();
    const dialog = closeBtn.closest('dialog');
    expect(dialog).toBeTruthy();
    expect(dialog?.getAttribute('aria-modal')).toBe('true');
    expect(document.activeElement).toBe(closeBtn);
    expect(document.body.style.overflow).toBe('hidden');
    expect(screen.getByText('facade_966_964_962_leek_road.png')).toBeTruthy();
    expect(screen.getByText('OnTheMarket 12615548 (facade)')).toBeTruthy();

    // Toggle zoom button
    const zoomBtn = screen.getByRole('button', { name: /Zoom image to 200%/i });
    await user.click(zoomBtn);
    expect(
      screen.getByRole('button', { name: /Reset zoom to 100%/i }).getAttribute('aria-pressed')
    ).toBe('true');

    // Close via Escape and verify focus returns to hero trigger & scroll lock restores
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('button', { name: 'Close lightbox' })).toBeNull();
    expect(document.body.style.overflow).toBe('auto');
    expect(document.activeElement).toBe(heroTrigger);

    // Open from Archive Gallery card and navigate with ArrowRight / ArrowLeft
    const totalGallery = GALLERY_ITEMS.length;
    await user.click(screen.getByRole('tab', { name: `Pictures (${totalGallery})` }));
    await screen.findByRole('button', { name: `All (${totalGallery})` });
    const firstCardBtn = must(
      screen.getAllByRole('figure')[0].querySelector('button'),
      'firstCardBtn'
    );
    await user.click(firstCardBtn);

    expect(screen.getByText('pasttrack_1964_trent_terrace_front.png')).toBeTruthy();
    expect(screen.getByText(`1 of ${totalGallery}`)).toBeTruthy();

    await user.keyboard('{ArrowRight}');
    expect(screen.getByText(`2 of ${totalGallery}`)).toBeTruthy();
    expect(screen.getByText('pasttrack_1964_trent_terrace_rear.png')).toBeTruthy();

    await user.keyboard('{ArrowLeft}');
    expect(screen.getByText(`1 of ${totalGallery}`)).toBeTruthy();

    // Verify lossy WebP display <source> inside unzoomed dialog (lossless .full.webp loads on 200% zoom)
    const openDialog = must(
      screen.getByRole('button', { name: 'Close lightbox' }).closest('dialog'),
      'openDialog'
    );
    const lightboxWebpSource = openDialog.querySelector('picture > source[type="image/webp"]');
    expect(lightboxWebpSource?.getAttribute('srcset')).toContain(
      '/images/optimized/pasttrack_1964_trent_terrace_front.'
    );

    // Close via backdrop click
    await user.click(openDialog);
    expect(screen.queryByRole('button', { name: 'Close lightbox' })).toBeNull();
    expect(document.body.style.overflow).toBe('auto');
  });

  it('supports unified cross-archive search and per-section filters & numeric sorting', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Unified header search for "Timmis" returns grouped matches across Timeline, Residents, Sold Prices, Gallery
    const globalSearch = screen.getByLabelText('Search entire archive');
    await user.type(globalSearch, 'Timmis');
    const resultsListbox = screen.getByRole('listbox', { name: 'Archive search results' });
    expect(await within(resultsListbox).findByText('Timeline')).toBeTruthy();
    expect(within(resultsListbox).getByText('Residents')).toBeTruthy();
    expect(within(resultsListbox).getByText('Sold Prices')).toBeTruthy();
    expect(within(resultsListbox).getByText('Gallery')).toBeTruthy();

    // Selecting a Timeline hit jumps straight to Timeline tab and highlights the record
    await user.click(
      within(resultsListbox).getByRole('option', {
        name: /Resident G\. J\. Timmis Serves as Lord Mayor/i,
      })
    );
    expect(
      await screen.findByRole('heading', { level: 2, name: 'Chronological History: 1066–2026' })
    ).toBeTruthy();

    // Timeline era filter & keyword search
    const edwardianCount = TIMELINE.filter((ev) => ev.era === 'Edwardian & WWI').length;
    expect(TIMELINE).toHaveLength(46);
    expect(edwardianCount).toBe(6);
    const edwardianBtn = screen.getByRole('button', {
      name: new RegExp(`Edwardian & WWI \\(${edwardianCount}\\)`, 'i'),
    });
    await user.click(edwardianBtn);
    expect(edwardianBtn.getAttribute('aria-pressed')).toBe('true');
    expect(
      screen.getByText(
        new RegExp(`Showing ${edwardianCount} of ${TIMELINE.length} chronological entries`, 'i')
      )
    ).toBeTruthy();
    expect(
      screen.getByRole('heading', {
        level: 3,
        name: /WWI National Poison Gas Cylinder Depot & Matron Ellen Payne M\.B\.E\./i,
      })
    ).toBeTruthy();

    // Inline evidence pill on Timeline opens Lightbox directly
    await user.click(screen.getByRole('button', { name: /TNA IR 132\/6\/128/i }));
    expect(await screen.findByRole('button', { name: 'Close lightbox' })).toBeTruthy();
    expect(screen.getByText('tna_ir132_6_bucknall.png')).toBeTruthy();
    await user.keyboard('{Escape}');

    // Residents keyword search (under Our House)
    await user.click(screen.getByRole('tab', { name: 'Our House' }));
    await user.click(screen.getByRole('tab', { name: 'Residents' }));
    await screen.findByLabelText(/Filter residents by surname/i);
    await user.type(screen.getByLabelText(/Filter residents by surname/i), 'Cooper');
    expect(screen.getByText(/Showing 1 of 9 verified households/i)).toBeTruthy();
    expect(screen.getByText('H. F. Cooper')).toBeTruthy();

    // Sold Prices table semantics & numeric sorting (6 columns including £/m²)
    await user.click(screen.getByRole('tab', { name: 'Sold Prices' }));
    const table = await screen.findByRole('table');
    expect(table.querySelector('caption')).toBeTruthy();
    expect(table.querySelectorAll('th[scope="col"]')).toHaveLength(6);

    const mostRecentHeaderBtn = within(table).getByRole('button', { name: /Most Recent/i });
    await user.click(mostRecentHeaderBtn);
    expect(mostRecentHeaderBtn.closest('th')?.getAttribute('aria-sort')).toBe('descending');
    // Highest sale (£112,000 at No. 978) should now be first row
    const firstRowHouse = table.querySelector('tbody tr th[scope="row"]')?.textContent?.trim();
    expect(firstRowHouse).toBe('978');
  });

  it('provides interactive Terrace bay buttons, legend, passage divider, and inline bay inspector with thumbnails', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('tab', { name: 'Our House' }));
    await user.click(screen.getByRole('tab', { name: 'Terrace (41 Bays)' }));
    expect(
      await screen.findByRole('heading', {
        level: 2,
        name: 'Terrace Block Geometry (21 + 20 Bays)',
      })
    ).toBeTruthy();

    // Legend & Central Passage divider
    expect(screen.getByText(/Target property \(No\. 962\)/i)).toBeTruthy();
    expect(screen.getByRole('separator', { name: /Central Passage/i })).toBeTruthy();

    // Default inspector shows No. 962
    const bay962Btn = screen.getByRole('button', { name: /^962 Leek Road, Target property/i });
    expect(bay962Btn.getAttribute('aria-pressed')).toBe('true');
    expect(bay962Btn.hasAttribute('aria-label')).toBe(false);
    expect(
      screen.getByRole('heading', { level: 3, name: /962 Leek Road \(Target Property\)/i })
    ).toBeTruthy();

    // Clicking bay 938/a normalizes lookup to 938 sales record
    const bay938Btn = screen.getByRole('button', { name: /^938\/a \(No\. 938\/938a\)/i });
    await user.click(bay938Btn);
    expect(bay938Btn.getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByText(/Bay 1 corner florist shop/i)).toBeTruthy();

    // Clicking bay 956 shows sales data & clickable thumbnails that open lightbox
    const bay956Btn = screen.getByRole('button', { name: /^956 Leek Road, Comparable/i });
    await user.click(bay956Btn);
    expect(screen.getByText(/Linked Archival Plates for No\. 956/i)).toBeTruthy();
    await user.click(screen.getByRole('button', { name: /956 Leek Road agent floorplan/i }));
    expect(screen.getByRole('button', { name: 'Close lightbox' })).toBeTruthy();
    expect(screen.getByText('floorplan_956_cellar.png')).toBeTruthy();
    await user.keyboard('{Escape}');

    // Clicking an EPC-only bay (942) shows structured EPC record and None since 1995
    const bay942Btn = screen.getByRole('button', { name: /^942 Leek Road, EPC-only bay/i });
    await user.click(bay942Btn);
    expect(screen.getByText('None since 1995')).toBeTruthy();
    expect(screen.getByText('0532-8320-1209-0431-1296')).toBeTruthy();

    // Clicking an unrecorded bay (946) shows concise archival fallback
    const bay946Btn = screen.getByRole('button', { name: /^946 Leek Road, Standard terrace bay/i });
    await user.click(bay946Btn);
    expect(
      screen.getByText(/No individual HM Land Registry comparable record is logged/i)
    ).toBeTruthy();
  });

  it('toggles Archive Checklist items with WCAG AA full-opacity contrast, status filters, and localStorage persistence', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);

    await user.click(screen.getByRole('tab', { name: 'Our House' }));
    await user.click(screen.getByRole('tab', { name: 'Checklist' }));
    expect(await screen.findByText(`0 / ${CHECKLIST.length} completed`)).toBeTruthy();

    const firstItemCheckbox = screen.getByRole('checkbox', {
      name: /Order TNA 1910 Valuation Survey/i,
    });
    expect(firstItemCheckbox.getAttribute('aria-checked')).toBe('false');

    await user.click(firstItemCheckbox);
    expect(firstItemCheckbox.getAttribute('aria-checked')).toBe('true');
    expect(screen.getByText(`1 / ${CHECKLIST.length} completed`)).toBeTruthy();

    // Completed card must NOT use opacity-75 dimming and uses high-contrast solid parchment + brick left bar
    const completedCard = must(
      firstItemCheckbox.closest('[data-completed="true"]'),
      'completedCard'
    );
    expect(completedCard.className).not.toContain('opacity-75');
    expect(completedCard.className).toContain('bg-[#EFEAE0]');
    expect(completedCard.className).toContain('border-l-[#9E3B2E]');

    // Status filter: Completed shows 1, Remaining shows N-1
    await user.click(screen.getByRole('button', { name: 'Completed (1)' }));
    expect(screen.getAllByRole('checkbox')).toHaveLength(1);
    await user.click(screen.getByRole('button', { name: `Remaining (${CHECKLIST.length - 1})` }));
    expect(screen.getAllByRole('checkbox')).toHaveLength(CHECKLIST.length - 1);
    await user.click(screen.getByRole('button', { name: `All (${CHECKLIST.length})` }));
    expect(screen.getAllByRole('checkbox')).toHaveLength(CHECKLIST.length);

    expect(JSON.parse(localStorage.getItem('leek962-checklist') ?? '{}')).toEqual({
      version: 2,
      doneIds: [CHECKLIST[0].id],
      notes: {},
    });

    // Unmount and re-mount to verify localStorage rehydration
    unmount();
    render(<App />);
    await user.click(screen.getByRole('tab', { name: 'Our House' }));
    await user.click(screen.getByRole('tab', { name: 'Checklist' }));
    expect(await screen.findByText(`1 / ${CHECKLIST.length} completed`)).toBeTruthy();

    // Toggle back to 0
    await user.click(screen.getByRole('checkbox', { name: /Order TNA 1910 Valuation Survey/i }));
    expect(screen.getByText(`0 / ${CHECKLIST.length} completed`)).toBeTruthy();
    expect(JSON.parse(localStorage.getItem('leek962-checklist') ?? '{}')).toEqual({
      version: 2,
      doneIds: [],
      notes: {},
    });
  });

  it.each(['{bad', '{}', 'null'])(
    'recovers safely from corrupted or non-array localStorage value %s',
    async (badValue) => {
      localStorage.setItem('leek962-checklist', badValue);
      const user = userEvent.setup();
      render(<App />);

      await user.click(screen.getByRole('tab', { name: 'Our House' }));
      await user.click(screen.getByRole('tab', { name: 'Checklist' }));
      expect(await screen.findByText(`0 / ${CHECKLIST.length} completed`)).toBeTruthy();
      for (const item of CHECKLIST) {
        expect(screen.getByText(item.title)).toBeTruthy();
      }
    }
  );

  it('renders 994 official EPC, Expired badges in PricesTab and TerraceTab, and supports filtering by expired status', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('tab', { name: 'Our House' }));
    await user.click(screen.getByRole('tab', { name: 'Sold Prices' }));
    const table = await screen.findByRole('table');

    // 994 row renders 76 m², E (53), Expired badge, and direct epc_994 link
    const row994Header = within(table).getByRole('rowheader', { name: '994' });
    const row994 = must(row994Header.closest('tr'), 'row994');
    expect(row994.textContent).toContain('76 m²');
    expect(row994.textContent).toContain('E (53)');
    expect(row994.textContent).toContain('Expired (7 May 2022)');
    const epc994Link = within(row994).getByRole('link', {
      name: /994 Leek Road EPC \(2478-7067-6214-9172-8980, expired\)/i,
    });
    expect(epc994Link.getAttribute('href')).toBe(
      'https://find-energy-certificate.service.gov.uk/energy-certificate/2478-7067-6214-9172-8980'
    );

    // 958 and 1012 have no EPC and must not display an Expired badge
    const row958 = must(
      within(table).getByRole('rowheader', { name: '958' }).closest('tr'),
      'row958'
    );
    expect(row958.textContent).toContain('No EPC · —');
    expect(row958.textContent).not.toContain('Expired');

    const row1012 = must(
      within(table).getByRole('rowheader', { name: '1012' }).closest('tr'),
      'row1012'
    );
    expect(row1012.textContent).toContain('No EPC · —');
    expect(row1012.textContent).toContain('26 Jun 1998 (£29,000)');
    expect(row1012.textContent).not.toContain('Expired');

    // Newly restored HMLR rows (990, 996, 1000) and EPC-only census note (942, 1004)
    expect(
      within(table).getByRole('rowheader', { name: '990' }).closest('tr')?.textContent
    ).toContain('75 m²');
    expect(
      within(table).getByRole('rowheader', { name: '996' }).closest('tr')?.textContent
    ).toContain('C (69)');
    expect(
      within(table).getByRole('rowheader', { name: '1000' }).closest('tr')?.textContent
    ).toContain('D (60)');
    expect(screen.getByText(/EPC-only terrace houses \(zero HMLR sales\)/i)).toBeTruthy();
    expect(screen.getAllByText(/0532-8320-1209-0431-1296/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/9537-2724-3200-0227-5206/).length).toBeGreaterThan(0);

    // Filtering by "expired" matches all 8 expired TERRACE_SALES rows (940, 968, 972, 978, 982, 994, 996, 1000) plus 1018 (notes mention prior 2013 expired EPC)
    await user.type(screen.getByLabelText(/Filter sold prices/i), 'expired');
    const filteredRows = [...table.querySelectorAll('tbody tr')];
    const filteredHouseNos = filteredRows.map((r) =>
      r.querySelector('th[scope="row"]')?.textContent?.trim()
    );
    for (const houseNo of ['940', '968', '972', '978', '982', '994', '996', '1000']) {
      expect(filteredHouseNos).toContain(houseNo);
      const row = must(
        within(table).getByRole('rowheader', { name: houseNo }).closest('tr'),
        'row'
      );
      expect(row.textContent).toContain('Expired');
    }
    const row1018 = must(
      within(table).getByRole('rowheader', { name: '1018' }).closest('tr'),
      'row1018'
    );
    expect(row1018.querySelector('td')?.textContent).not.toContain('Expired');

    // Terrace bay inspector also renders Expired badge for No. 994
    await user.click(screen.getByRole('tab', { name: 'Terrace (41 Bays)' }));
    const bay994Btn = await screen.findByRole('button', { name: /^994 Leek Road, Comparable/i });
    await user.click(bay994Btn);
    const inspector = screen.getByLabelText('Selected terrace bay inspector');
    expect(inspector.textContent).toContain('E (53)');
    expect(inspector.textContent).toContain('Expired (7 May 2022)');
  });

  it('surfaces Primary/Official/Secondary tier badges, keyboard-accessible caveat disclosures, print-expanded footnotes, and VIDEOS citations', async () => {
    const user = userEvent.setup();
    window.history.replaceState(null, '', '/#tab=overview');
    render(<App />);

    // Tier labels render on Overview citations
    expect(screen.getAllByText('Primary').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Official').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Secondary').length).toBeGreaterThan(0);

    // All 20 VIDEOS cards render their attributed MACE (Primary) or YouTube (Secondary) citation chips
    const filmsHeading = screen.getByRole('heading', { level: 2, name: 'Archival & Local Films' });
    const filmsSection = must(filmsHeading.closest('section'), 'filmsSection');
    const filmItems = within(filmsSection).getAllByRole('listitem');
    expect(filmItems).toHaveLength(20);
    const maceCitations = within(filmsSection).getAllByRole('link', {
      name: /Media Archive for Central England \(MACE\) \/ BFI/i,
    });
    const youtubeCitations = within(filmsSection).getAllByRole('link', {
      name: /YouTube Archival & Local Walkthrough Footage/i,
    });
    expect(maceCitations).toHaveLength(5);
    expect(youtubeCitations).toHaveLength(15);

    // No citation chip relies on hover-only title attribute for accessNote
    const checklistTab = screen.getByRole('tab', { name: 'Checklist' });
    await user.click(checklistTab);
    const rg14Links = await screen.findAllByRole('link', {
      name: /1911 Census of England & Wales \(RG 14/i,
    });
    expect(rg14Links[0].getAttribute('title')).toBeNull();

    // Keyboard toggle (Enter / Escape) reveals and hides tna_1911_census_rg14 accessNote inline
    const rg14Toggles = screen.getAllByRole('button', {
      name: /Show verification note for 1911 Census of England & Wales \(RG 14/i,
    });
    const rg14Toggle = rg14Toggles[0];
    expect(rg14Toggle.getAttribute('aria-expanded')).toBe('false');
    expect(rg14Toggle.className).toContain('print-hidden');
    expect(screen.queryByText(/awaiting direct RG 14 piece\/schedule verification/i)).toBeNull();

    rg14Toggle.focus();
    await user.keyboard('{Enter}');
    expect(rg14Toggle.getAttribute('aria-expanded')).toBe('true');
    const noteEl = screen.getByText(/awaiting direct RG 14 piece\/schedule verification/i);
    expect(noteEl.closest('[role="note"]')).toBeTruthy();

    await user.keyboard('{Escape}');
    expect(rg14Toggle.getAttribute('aria-expanded')).toBe('false');
    expect(screen.queryByText(/awaiting direct RG 14 piece\/schedule verification/i)).toBeNull();

    // Print mode automatically expands all caveats as visible footnotes
    act(() => {
      window.dispatchEvent(new Event('beforeprint'));
    });
    expect(
      await screen.findAllByText(/awaiting direct RG 14 piece\/schedule verification/i)
    ).toBeTruthy();
    expect(screen.getAllByRole('note').length).toBeGreaterThan(0);

    act(() => {
      window.dispatchEvent(new Event('afterprint'));
    });
  });

  it('builds thumbnail (800w-capped), display (1600w-capped), responsive, and full WebP/AVIF srcSets in ResponsivePicture', () => {
    const highResMap: ImageVariant = {
      width: 3399,
      height: 4096,
      profile: 'photo',
      full: '/images/optimized/map.full.aaaa1111.webp',
      w480: '/images/optimized/map.480w.bbbb2222.webp',
      w640: '/images/optimized/map.640w.eeee5555.webp',
      w800: '/images/optimized/map.800w.cccc3333.webp',
      w1600: '/images/optimized/map.1600w.dddd4444.webp',
      avif: {
        w480: '/images/optimized/map.480w.bbbb2222.avif',
        w640: '/images/optimized/map.640w.eeee5555.avif',
        w800: '/images/optimized/map.800w.cccc3333.avif',
        w1600: '/images/optimized/map.1600w.dddd4444.avif',
      },
    };
    const standardPhoto: ImageVariant = {
      width: 1280,
      height: 712,
      profile: 'photo',
      full: '/images/optimized/facade.full.1111aaaa.webp',
      w480: '/images/optimized/facade.480w.2222bbbb.webp',
      w640: '/images/optimized/facade.640w.4444dddd.webp',
      w800: '/images/optimized/facade.800w.3333cccc.webp',
      avif: {
        full: '/images/optimized/facade.full.1111aaaa.avif',
        w480: '/images/optimized/facade.480w.2222bbbb.avif',
        w640: '/images/optimized/facade.640w.4444dddd.avif',
        w800: '/images/optimized/facade.800w.3333cccc.avif',
      },
    };
    const smallLosslessDoc: ImageVariant = {
      width: 640,
      height: 480,
      profile: 'document-lossless',
      full: '/images/optimized/doc.full.9999aaaa.webp',
      thumbNative: '/images/optimized/doc.thumb.8888bbbb.webp',
      w480: '/images/optimized/doc.480w.7777cccc.webp',
      avif: {
        thumbNative: '/images/optimized/doc.thumb.8888bbbb.avif',
        w480: '/images/optimized/doc.480w.7777cccc.avif',
      },
    };

    // thumbnail mode caps at 800w and omits 1600w / .full.
    const thumbHighRes = buildWebpSrcSet(highResMap, 'thumbnail');
    expect(thumbHighRes).toContain('480w');
    expect(thumbHighRes).toContain('640w');
    expect(thumbHighRes).toContain('800w');
    expect(thumbHighRes).not.toContain('1600w');
    expect(thumbHighRes).not.toContain('.full.');

    // thumbnail mode uses lossy thumbNative for small (<= 800px) lossless documents
    const thumbSmallDoc = buildWebpSrcSet(smallLosslessDoc, 'thumbnail');
    expect(thumbSmallDoc).toContain('/images/optimized/doc.480w.7777cccc.webp 480w');
    expect(thumbSmallDoc).toContain('/images/optimized/doc.thumb.8888bbbb.webp 640w');
    expect(thumbSmallDoc).not.toContain('.full.');

    // display mode caps high-res images at w1600 and omits .full.webp
    const displayHighRes = buildWebpSrcSet(highResMap, 'display');
    expect(displayHighRes).toContain('480w');
    expect(displayHighRes).toContain('640w');
    expect(displayHighRes).toContain('800w');
    expect(displayHighRes).toContain('/images/optimized/map.1600w.dddd4444.webp 1600w');
    expect(displayHighRes).not.toContain('.full.');

    // display mode falls back to full when image width <= 1600px (no w1600)
    const displayStandard = buildWebpSrcSet(standardPhoto, 'display');
    expect(displayStandard).toContain('/images/optimized/facade.full.1111aaaa.webp 1280w');

    // responsive mode includes w1600 plus full native width
    const responsiveHighRes = buildWebpSrcSet(highResMap, 'responsive');
    expect(responsiveHighRes).toContain('1600w');
    expect(responsiveHighRes).toContain('3399w');

    // full mode returns native .full.webp only
    expect(buildWebpSrcSet(highResMap, 'full')).toBe('/images/optimized/map.full.aaaa1111.webp');

    // AVIF srcSet matches tiers and omits full mode for document-lossless
    expect(buildAvifSrcSet(highResMap, 'thumbnail')).toContain('.640w.eeee5555.avif 640w');
    expect(buildAvifSrcSet(highResMap, 'thumbnail')).not.toContain('1600w');
    expect(buildAvifSrcSet(smallLosslessDoc, 'thumbnail')).toContain('.thumb.8888bbbb.avif 640w');
    expect(buildAvifSrcSet(smallLosslessDoc, 'full')).toBeUndefined();

    // ResponsivePicture emits AVIF <source> before WebP <source> and uses WebP <img src> fallback
    const { container } = render(
      <ResponsivePicture
        file="map.png"
        alt="Test map"
        variant={highResMap}
        mode="thumbnail"
        sizes="360px"
      />
    );
    const picSources = Array.from(container.querySelectorAll('picture > source'));
    expect(picSources.map((s) => s.getAttribute('type'))).toEqual(['image/avif', 'image/webp']);
    expect(container.querySelector('img')?.getAttribute('src')).toBe(
      '/images/optimized/map.800w.cccc3333.webp'
    );
  });

  it('upgrades LightboxModal from display (1600w) to full on 200% zoom and gates neighbor preloading behind onLoad and Save-Data', async () => {
    const map1962 = must(
      GALLERY_ITEMS.find((i) => i.file === 'commons_1962_os_one_inch_sheet_110.jpg'),
      'map1962'
    );
    const neighborMap = must(
      GALLERY_ITEMS.find((i) => i.file === 'commons_1947_os_one_inch_sheet_110.jpg'),
      'neighborMap'
    );
    expect(map1962.variant?.w1600).toBeTruthy();
    expect(neighborMap.variant?.w1600).toBeTruthy();

    const createdPreloads: string[] = [];
    const OriginalImage = globalThis.Image;
    class TrackingImage {
      decoding = 'async';
      private _src = '';
      set src(val: string) {
        this._src = val;
        if (val) createdPreloads.push(val);
      }
      get src() {
        return this._src;
      }
    }

    vi.stubGlobal('Image', TrackingImage);
    vi.stubGlobal('requestIdleCallback', (cb: () => void) => {
      cb();
      return 1;
    });
    vi.stubGlobal('cancelIdleCallback', vi.fn());

    try {
      const user = userEvent.setup();
      const { rerender, unmount } = render(
        <LightboxModal item={map1962} items={[map1962, neighborMap]} onClose={() => {}} />
      );

      // Unzoomed 100% view uses display mode (capped at 1600w, no .full.webp), lightbox sizes, and fetchPriority="high"
      const dialog = must(
        screen.getByRole('button', { name: 'Close lightbox' }).closest('dialog'),
        'dialog'
      );
      const source = must(dialog.querySelector('picture > source[type="image/webp"]'), 'source');
      const img = must(dialog.querySelector('picture > img'), 'img');
      expect(source.getAttribute('srcset')).toContain('.1600w.');
      expect(source.getAttribute('srcset')).not.toContain('.full.');
      expect(source.getAttribute('sizes')).toBe('(min-width: 1024px) 960px, 92vw');
      expect(img.getAttribute('fetchpriority')).toBe('high');

      // No neighbor preload before active image fires onLoad
      expect(createdPreloads).toHaveLength(0);

      // Firing onLoad triggers idle neighbor preload using display tier (never .full.webp for >1600px images)
      fireEvent.load(img);
      expect(createdPreloads).toHaveLength(1);
      expect(createdPreloads[0]).not.toContain('.full.');

      // Viewport-tier URL helper selects w800 on <768px and w1600 on >=768px
      expect(selectNeighborPreloadUrl(neighborMap, 390)).toBe(neighborMap.variant?.w800);
      expect(selectNeighborPreloadUrl(neighborMap, 1280)).toBe(neighborMap.variant?.w1600);

      // Toggling 200% zoom upgrades <source> to native .full.webp
      await user.click(screen.getByRole('button', { name: /Zoom image to 200%/i }));
      expect(source.getAttribute('srcset')).toBe(map1962.variant?.full);

      // Save-Data / slow cellular connections suppress neighbor preloading
      Object.defineProperty(navigator, 'connection', {
        configurable: true,
        value: { saveData: true, effectiveType: '4g' },
      });
      expect(shouldSkipNeighborPreload()).toBe(true);

      createdPreloads.length = 0;
      rerender(
        <LightboxModal item={neighborMap} items={[map1962, neighborMap]} onClose={() => {}} />
      );
      fireEvent.load(must(dialog.querySelector('picture > img'), 'lightbox img'));
      expect(createdPreloads).toHaveLength(0);

      Object.defineProperty(navigator, 'connection', {
        configurable: true,
        value: { saveData: false, effectiveType: '3g' },
      });
      expect(shouldSkipNeighborPreload()).toBe(true);

      Object.defineProperty(navigator, 'connection', {
        configurable: true,
        value: undefined,
      });
      expect(shouldSkipNeighborPreload()).toBe(false);

      unmount();
    } finally {
      vi.stubGlobal('Image', OriginalImage);
      vi.unstubAllGlobals();
    }
  });

  it('keeps decoupled Overview data, citations, and evidence stubs in sync with canonical archive modules', () => {
    const residentOrders = RESIDENTS.map((r) => r.numericOrder);
    const verifiedResidentYears = ARCHIVAL_DATASET.transcriptions
      .filter(
        (r) =>
          r.recordType === 'resident_attestation' &&
          r.transcriptionStatus === 'verified' &&
          r.evidenceConfidence === 'verified' &&
          Boolean(r.historicAddress?.numericOrder)
      )
      .flatMap((r) => {
        const s = String(r.resident?.earliestAttested ?? '').match(/^(\d{4})\b/)?.[1];
        const e = String(r.resident?.latestAttested ?? '').match(/^(\d{4})\b/)?.[1];
        return [s, e].filter(Boolean).map(Number);
      });
    expect(RESIDENT_SUMMARY).toEqual({
      count: RESIDENTS.length,
      minNo: Math.min(...residentOrders),
      maxNo: Math.max(...residentOrders),
      minYear: Math.min(...verifiedResidentYears),
      maxYear: Math.max(...verifiedResidentYears),
    });

    const targetBridge = deriveBayNumberingBridge(
      ARCHIVAL_DATASET.property.targetBayIndexFromRiver,
      ARCHIVAL_DATASET
    );
    expect(KEY_FACTS.find((f) => f.label === 'Modern Address')?.value).toBe(
      ARCHIVAL_DATASET.property.modernAddress
    );
    expect(KEY_FACTS.find((f) => f.label === 'Historic Name')?.value).toContain(
      ARCHIVAL_DATASET.property.historicTerraceName
    );
    expect(KEY_FACTS.find((f) => f.label === 'OS 25-inch Sheet')?.value).toBe(
      ARCHIVAL_DATASET.property.osSheet
    );
    expect(KEY_FACTS.find((f) => f.label === 'Terrace Position')?.value).toContain(
      `${ARCHIVAL_DATASET.property.targetBayIndexFromRiver}th bay from River Trent bridge`
    );
    expect(KEY_FACTS.find((f) => f.label === 'Pre-1950s Number')?.value).toBe(
      targetBridge.status === 'proven'
        ? `${targetBridge.pre1950sNumber} Trent Terrace (${targetBridge.primaryArchiveRef})`
        : 'Unproven (awaiting IR 58 / 1950s schedule / HMLR Title)'
    );

    for (const [id, record] of Object.entries(OVERVIEW_SOURCES)) {
      expect(record).toBe(SOURCES[id as SourceId]);
    }

    for (const stubs of Object.values(OVERVIEW_EVIDENCE_STUBS)) {
      for (const stub of stubs) {
        const canonical = GALLERY_BY_FILE.get(stub.file);
        expect(canonical).toBeDefined();
        expect(stub.caption).toBe(canonical?.caption);
        expect(stub.archiveRef).toBe(canonical?.archiveRef);
      }
    }
  });

  it('enforces WAI-ARIA combobox/listbox semantics and Ctrl+K / Cmd+K shortcut without hijacking bare slash', async () => {
    const user = userEvent.setup();
    render(<App />);

    const searchInput = screen.getByRole('combobox', { name: 'Search entire archive' });
    expect(searchInput.getAttribute('aria-expanded')).toBe('false');
    expect(searchInput.getAttribute('aria-autocomplete')).toBe('list');
    expect(searchInput.hasAttribute('aria-controls')).toBe(false);
    expect(searchInput.getAttribute('placeholder')).toContain('Ctrl+K');

    // Bare '/' outside inputs must not steal focus
    document.body.focus();
    fireEvent.keyDown(window, { key: '/' });
    expect(document.activeElement).not.toBe(searchInput);

    // Ctrl+K focuses search input
    fireEvent.keyDown(window, { key: 'k', ctrlKey: true });
    expect(document.activeElement).toBe(searchInput);

    // Meta+K (Cmd+K) also focuses search input
    searchInput.blur();
    fireEvent.keyDown(window, { key: 'k', metaKey: true });
    expect(document.activeElement).toBe(searchInput);

    // Typing opens listbox and binds aria-controls & aria-activedescendant
    await user.type(searchInput, 'Timmis');
    expect(searchInput.getAttribute('aria-expanded')).toBe('true');
    expect(searchInput.getAttribute('aria-controls')).toBe('global-archive-search-results');
    const listbox = screen.getByRole('listbox', { name: 'Archive search results' });
    expect(await within(listbox).findByText('Timeline')).toBeTruthy();
    await waitFor(() => {
      expect(searchInput.getAttribute('aria-activedescendant')).toBe('archive-search-opt-0');
    });

    // Escape closes listbox and removes aria-controls
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('listbox', { name: 'Archive search results' })).toBeNull();
    expect(searchInput.getAttribute('aria-expanded')).toBe('false');
    expect(searchInput.hasAttribute('aria-controls')).toBe(false);
  });

  it('uses valid <dl> content model, solid control borders on inactive tabs, and 24x24px target size classes on citations and checklist', async () => {
    const user = userEvent.setup();
    window.history.replaceState(null, '', '/#tab=overview');
    render(<App />);

    // Overview <dl> groups contain only <dt> and <dd> children
    const keyFactsDl = document.querySelector('main dl');
    expect(keyFactsDl).toBeTruthy();
    const groups = must(keyFactsDl, 'keyFactsDl').querySelectorAll(':scope > div');
    expect(groups.length).toBe(KEY_FACTS.length);
    for (const group of groups) {
      const childTags = [...group.children].map((el) => el.tagName.toLowerCase());
      expect(childTags.every((tag) => tag === 'dt' || tag === 'dd')).toBe(true);
    }

    // Inactive navigation tabs use solid border-control-border without /70 opacity modifier
    const tabs = within(screen.getByRole('tablist', { name: 'Archive sections' })).getAllByRole(
      'tab'
    );
    const inactiveTabs = tabs.filter((t) => t.getAttribute('aria-selected') === 'false');
    expect(inactiveTabs.length).toBe(4);
    for (const tab of inactiveTabs) {
      expect(tab.className).toContain('border-control-border');
      expect(tab.className).not.toContain('border-[#8C8377]/70');
    }

    // CitationList links and Note buttons enforce 36px mobile / 28px desktop minimum target size classes
    const epcLink = screen.getAllByRole('link', {
      name: /962 Leek Road EPC/i,
    })[0];
    expect(epcLink.className).toContain('min-h-[36px]');
    expect(epcLink.className).toContain('sm:min-h-[28px]');
    expect(epcLink.className).toContain('min-w-[36px]');
    expect(epcLink.className).toContain('sm:min-w-[28px]');

    // ChecklistTab adds top separation above CitationList and Note buttons have upgraded target size classes
    await user.click(screen.getByRole('tab', { name: 'Checklist' }));
    const firstCheckbox = await screen.findByRole('checkbox', {
      name: /Order TNA 1910 Valuation Survey/i,
    });
    const citationWrapper = firstCheckbox.nextElementSibling as HTMLElement;
    expect(citationWrapper.className).toContain('pt-1.5');
    const noteButtons = screen.getAllByRole('button', { name: /Show verification note for/i });
    expect(noteButtons.length).toBeGreaterThan(0);
    for (const btn of noteButtons) {
      expect(btn.className).toContain('min-h-[36px]');
      expect(btn.className).toContain('sm:min-h-[28px]');
      expect(btn.className).toContain('min-w-[36px]');
      expect(btn.className).toContain('sm:min-w-[28px]');
    }
  });

  it('renders valid Gallery <figure>/<figcaption> markup with aria-labelledby and curated alt text', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('tab', { name: `Pictures (${GALLERY_ITEMS.length})` }));
    await screen.findByRole('button', { name: `All (${GALLERY_ITEMS.length})` });

    const figures = screen.getAllByRole('figure');
    const firstFigure = figures[0];
    const button = must(firstFigure.querySelector('button[type="button"]'), 'button');
    const figcaption = must(firstFigure.querySelector(':scope > figcaption'), 'figcaption');

    expect(figcaption).toBeTruthy();
    expect(button.contains(figcaption)).toBe(false);
    expect(button.hasAttribute('aria-label')).toBe(false);
    expect(button.getAttribute('aria-labelledby')).toBe(figcaption.getAttribute('id'));
    expect(button.querySelector('div, p, figcaption')).toBeNull();
    const leadGalleryItem = must(
      GALLERY_ITEMS.find((item) => item.file === 'pasttrack_1964_trent_terrace_front.png'),
      'leadGalleryItem'
    );
    expect(button.querySelector('img')?.getAttribute('alt')).toBe(leadGalleryItem.alt);
  });

  it('supports accessible counter text, label-in-name zoom button, and keyboard panning when zoomed in LightboxModal', async () => {
    const user = userEvent.setup();
    const onNavigate = vi.fn();
    const first = GALLERY_ITEMS[0];
    const second = GALLERY_ITEMS[1];

    render(
      <LightboxModal
        item={first}
        items={[first, second]}
        onNavigate={onNavigate}
        onClose={() => {}}
      />
    );

    // Counter badge has no aria-label on generic span and exposes sr-only "Image " prefix
    const counterText = screen.getByText('1 of 2');
    const counterContainer = must(counterText.parentElement, 'counterContainer');
    expect(counterContainer.hasAttribute('aria-label')).toBe(false);
    expect(counterContainer.textContent).toBe('Image 1 of 2');

    // Zoom button has no aria-label and accessible name starts with visible percentage
    const zoomBtn = screen.getByRole('button', { name: /^100%\s*, zoom image to 200%$/i });
    expect(zoomBtn.hasAttribute('aria-label')).toBe(false);
    expect(zoomBtn.getAttribute('aria-pressed')).toBe('false');

    const stage = screen.getByTestId('lightbox-stage');
    expect(stage.hasAttribute('tabindex')).toBe(false);
    expect(stage.hasAttribute('role')).toBe(false);

    // Zoom to 200%
    await user.click(zoomBtn);
    const resetZoomBtn = screen.getByRole('button', { name: /^200%\s*, reset zoom to 100%$/i });
    expect(resetZoomBtn.getAttribute('aria-pressed')).toBe('true');

    expect(stage.getAttribute('tabindex')).toBe('0');
    expect(stage.getAttribute('role')).toBe('region');
    expect(stage.getAttribute('aria-label')).toContain(first.caption);
    expect(screen.getByText(/Arrows Pan/i)).toBeTruthy();

    // Focusing the zoomed stage allows arrow-key transform panning without switching slides
    stage.focus();
    const imgWrapper = stage.firstElementChild as HTMLElement;
    fireEvent.keyDown(stage, { key: 'ArrowRight' });
    fireEvent.keyDown(stage, { key: 'ArrowDown' });
    expect(imgWrapper.style.transform).toContain('translate3d(-60px, -60px, 0) scale(2)');
    expect(onNavigate).not.toHaveBeenCalled();
  });

  it('syncs --sticky-nav-height via ResizeObserver and cleans up on unmount', () => {
    let resizeCallback: ResizeObserverCallback | null = null;
    const disconnectMock = vi.fn();
    const observeMock = vi.fn();

    class MockResizeObserver {
      constructor(cb: ResizeObserverCallback) {
        resizeCallback = cb;
      }
      observe = observeMock;
      unobserve = vi.fn();
      disconnect = disconnectMock;
    }

    vi.stubGlobal('ResizeObserver', MockResizeObserver);
    const rectSpy = vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
      width: 1200,
      height: 64,
      top: 0,
      left: 0,
      bottom: 64,
      right: 1200,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });

    try {
      const { unmount } = render(<App />);
      expect(observeMock).toHaveBeenCalledTimes(2);
      expect(document.documentElement.style.getPropertyValue('--sticky-nav-height')).toBe('64px');
      expect(document.documentElement.style.getPropertyValue('--mobile-bottom-nav-height')).toBe(
        '64px'
      );

      rectSpy.mockReturnValue({
        width: 1200,
        height: 78,
        top: 0,
        left: 0,
        bottom: 78,
        right: 1200,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      });
      act(() => {
        resizeCallback?.([], {} as ResizeObserver);
      });
      expect(document.documentElement.style.getPropertyValue('--mobile-bottom-nav-height')).toBe(
        '78px'
      );

      unmount();
      expect(disconnectMock).toHaveBeenCalledTimes(2);
      expect(document.documentElement.style.getPropertyValue('--sticky-nav-height')).toBe('');
      expect(document.documentElement.style.getPropertyValue('--mobile-bottom-nav-height')).toBe(
        ''
      );
    } finally {
      rectSpy.mockRestore();
      vi.unstubAllGlobals();
    }
  });

  it('preloads all 7 lazy tabs before window.print() and cleans up on afterprint', async () => {
    const user = userEvent.setup();
    let sectionsAtPrint = 0;
    let fallbacksAtPrint = -1;
    const originalPrint = window.print;
    const printSpy = vi.fn(() => {
      sectionsAtPrint = document.querySelectorAll('.print-section').length;
      fallbacksAtPrint = document.querySelectorAll('[data-testid="tab-loading-fallback"]').length;
    });
    Object.defineProperty(window, 'print', {
      configurable: true,
      writable: true,
      value: printSpy,
    });

    try {
      window.history.replaceState(null, '', '/#tab=overview');
      render(<App />);
      const printBtn = screen.getByRole('button', { name: 'Print Dossier' });
      await user.click(printBtn);

      await waitFor(
        () => {
          expect(printSpy).toHaveBeenCalledTimes(1);
        },
        { timeout: 5000 }
      );
      expect(sectionsAtPrint).toBe(8);
      expect(fallbacksAtPrint).toBe(0);

      // Dispatch afterprint and confirm return to single-tab interactive mode
      act(() => {
        window.dispatchEvent(new Event('afterprint'));
      });
      await waitFor(() => {
        expect(document.querySelectorAll('.print-section')).toHaveLength(0);
      });
      expect(screen.getAllByRole('tabpanel').length).toBeGreaterThanOrEqual(1);
      expect(document.getElementById('panel-house')).toBeTruthy();
      expect(document.getElementById('house-panel-overview')).toBeTruthy();
      expect(screen.getByRole('button', { name: 'Print Dossier' }).hasAttribute('disabled')).toBe(
        false
      );
    } finally {
      Object.defineProperty(window, 'print', {
        configurable: true,
        writable: true,
        value: originalPrint,
      });
    }
  });

  it('uses a clean local-history masthead, moves Print Dossier into Our House, and places 6 Key Facts in a 3-column lower hero band', () => {
    window.history.replaceState(null, '', '/#tab=overview');
    render(<App />);

    const header = screen.getByRole('banner');
    // Clean local-history masthead with no house-dossier jargon or Print Dossier button
    expect(header.textContent).toContain('Bucknall & the Caldon Canal');
    expect(header.textContent).not.toContain('OS Sheet XII.14');
    expect(header.textContent).not.toContain('962 Leek Road');
    expect(within(header).queryByRole('button', { name: 'Print Dossier' })).toBeNull();

    // Print Dossier and OS Sheet XII.14 live inside the Our House research bar
    expect(screen.getByRole('button', { name: 'Print Dossier' })).toBeTruthy();
    expect(document.body.textContent).toContain('OS Sheet XII.14');

    // Overview hero Key Facts <dl> uses 3-column desktop grid in lower band
    const keyFactsDl = must(document.querySelector('main dl'), 'keyFactsDl');
    expect(keyFactsDl.className).toContain('grid-cols-1');
    expect(keyFactsDl.className).toContain('sm:grid-cols-2');
    expect(keyFactsDl.className).toContain('lg:grid-cols-3');

    // Hero citation links wrap cleanly without truncation or mouse-only title tooltips
    const heroLinks = within(keyFactsDl as HTMLElement).getAllByRole('link');
    expect(heroLinks.length).toBeGreaterThan(0);
    for (const link of heroLinks) {
      expect(link.getAttribute('title')).toBeNull();
      expect(link.querySelector('.truncate')).toBeNull();
    }
  });

  it('declares streamlined self-hosted WOFF2 fonts, Linux serif fallback, @theme font tokens, gallery content-visibility, WebKit search cancel hiding, and reduced-motion CSS in src/index.css', () => {
    const css = readFileSync(resolve(process.cwd(), 'src/index.css'), 'utf-8');
    expect(css).toContain('inter-latin-wght-normal.woff2');
    expect(css).toContain('newsreader-latin-700-normal.woff2');
    expect(css).toContain('jetbrains-mono-latin-400-normal.woff2');
    expect(css).toContain('jetbrains-mono-latin-600-normal.woff2');
    // Unused initial faces are pruned to minimize transfer
    expect(css).not.toContain('inter-latin-wght-italic.woff2');
    expect(css).not.toContain('newsreader-latin-600-normal.woff2');
    expect(css).not.toContain('jetbrains-mono-latin-700-normal.woff2');
    expect(css).not.toMatch(/\.woff['")\s]/);
    expect(css).toContain("local('Liberation Serif')");
    expect(css).toContain('--font-sans:');
    expect(css).toContain('--font-serif:');
    expect(css).toContain('--font-mono:');
    expect(css).toContain('.gallery-card');
    expect(css).toContain('content-visibility: auto;');
    expect(css).toContain('content-visibility: visible;');
    expect(css).toContain('::-webkit-search-cancel-button');
    expect(css).toContain('@media (prefers-reduced-motion: reduce)');
  });

  it('keeps overviewData.ts and ExploreTab.tsx decoupled from imageManifest.json, preserves hero/count parity, and resolves hero #img= deep link synchronously', async () => {
    const overviewSrc = readFileSync(resolve(process.cwd(), 'src/data/overviewData.ts'), 'utf-8');
    const exploreSrc = readFileSync(
      resolve(process.cwd(), 'src/components/ExploreTab.tsx'),
      'utf-8'
    );
    expect(overviewSrc).not.toMatch(/from\s+['"]\.\/imageManifest\.json['"]/);
    expect(exploreSrc).not.toMatch(/from\s+['"]\.\.\/data\/galleryData['"]/);
    expect(GALLERY_COUNT).toBe(GALLERY_ITEMS.length);
    expect(HERO_GALLERY_ITEM).toEqual(GALLERY_BY_FILE.get(HERO_GALLERY_ITEM.file));

    window.history.replaceState(null, '', `/#img=${HERO_GALLERY_ITEM.file}`);
    render(<App />);
    const dialog = await screen.findByRole('dialog');
    expect(dialog.textContent).toContain(HERO_GALLERY_ITEM.caption);
  });

  it('omits .view-reveal opacity animation on initial mount and applies it on subsequent tab navigation', async () => {
    const user = userEvent.setup();
    render(<App />);

    const initialPanel = must(document.querySelector('[role="tabpanel"]'), 'initialPanel');
    expect(initialPanel.querySelector('.view-reveal')).toBeNull();

    await user.click(screen.getByRole('tab', { name: /House/i }));
    const nextPanel = must(document.querySelector('[role="tabpanel"]'), 'nextPanel');
    expect(nextPanel.querySelector('.view-reveal')).toBeTruthy();
  });

  it('respects prefersReducedMotion() for utility checks and mobile tab scrollIntoView', async () => {
    const originalMatchMedia = window.matchMedia;
    const scrollIntoViewMock = vi.fn();
    const originalScrollIntoView = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = scrollIntoViewMock;

    try {
      // Default motion
      window.matchMedia = vi.fn().mockReturnValue({ matches: false }) as typeof window.matchMedia;
      expect(prefersReducedMotion()).toBe(false);

      // Reduced motion
      window.matchMedia = vi.fn().mockReturnValue({ matches: true }) as typeof window.matchMedia;
      expect(prefersReducedMotion()).toBe(true);

      const user = userEvent.setup();
      render(<App />);
      const nav = screen.getByRole('navigation', { name: 'Archive sections' });
      Object.defineProperty(nav, 'scrollWidth', { configurable: true, value: 900 });
      Object.defineProperty(nav, 'clientWidth', { configurable: true, value: 360 });

      scrollIntoViewMock.mockClear();
      await user.click(screen.getByRole('tab', { name: 'Timeline' }));
      expect(scrollIntoViewMock).toHaveBeenCalledWith(
        expect.objectContaining({ behavior: 'auto' })
      );
    } finally {
      window.matchMedia = originalMatchMedia;
      Element.prototype.scrollIntoView = originalScrollIntoView;
    }
  });

  it('splits LightboxModal stage with pinned controls, safe m-auto centering, shrink-0 chrome bars, and scroll reset on zoom toggle', async () => {
    const user = userEvent.setup();
    const first = GALLERY_ITEMS[0];
    const second = GALLERY_ITEMS[1];

    render(
      <LightboxModal
        item={first}
        items={[first, second]}
        onNavigate={() => {}}
        onClose={() => {}}
      />
    );

    const stage = screen.getByTestId('lightbox-stage');
    expect(stage.className).not.toContain('items-center');
    expect(stage.className).not.toContain('justify-center');
    expect(stage.className).toContain('overflow-hidden');

    const imgWrapper = stage.firstElementChild as HTMLElement;
    expect(imgWrapper.className).toContain('m-auto');
    expect(imgWrapper.className).toContain('shrink-0');
    expect(imgWrapper.className).not.toContain('w-[180%]');

    // Prev/Next controls render as siblings outside the stage container
    const prevBtn = screen.getByRole('button', { name: 'Previous image' });
    const nextBtn = screen.getByRole('button', { name: 'Next image' });
    expect(stage.contains(prevBtn)).toBe(false);
    expect(stage.contains(nextBtn)).toBe(false);

    // Zooming to 200% applies scale(2) and resetting restores 100% / translate3d(0px, 0px, 0)
    await user.click(screen.getByRole('button', { name: /Zoom image to 200%/i }));
    expect(imgWrapper.style.transform).toContain('scale(2)');
    await user.click(screen.getByRole('button', { name: /reset zoom to 100%/i }));
    expect(imgWrapper.style.transform).toBe('translate3d(0px, 0px, 0) scale(1)');
  });

  it('indexes all 53 MAP_LANDMARKS, supports combobox keyboard navigation, and deep-links to focused records with highlight', async () => {
    // All 53 landmarks are searchable under Historic Map
    expect(MAP_LANDMARKS).toHaveLength(53);
    const ivyGroups = searchArchive('Ivy House');
    const mapGroup = ivyGroups.find((g) => g.section === 'Historic Map');
    expect(mapGroup).toBeTruthy();
    expect(must(mapGroup, 'mapGroup').hits.length).toBeGreaterThan(0);

    // Hash state round-trips item and q parameters
    const hash = buildHashState({ tab: 'prices', cat: 'All', img: null, item: 'price-956' });
    expect(hash).toBe('#tab=prices&item=price-956');
    expect(parseHashState(hash)).toMatchObject({
      tab: 'prices',
      cat: 'All',
      img: null,
      item: 'price-956',
      q: null,
      bay: null,
    });

    const user = userEvent.setup();
    render(<App />);

    const searchInput = screen.getByRole('combobox', { name: 'Search entire archive' });
    await user.type(searchInput, '956');
    const listbox = await screen.findByRole('listbox', { name: 'Archive search results' });
    const priceOption = await within(listbox).findByRole('option', {
      name: /956 Leek Road \(.*79 m²/i,
    });

    // Keyboard navigation moves aria-activedescendant across options
    await user.keyboard('{End}');
    const allOptions = within(listbox).getAllByRole('option');
    expect(searchInput.getAttribute('aria-activedescendant')).toBe(
      allOptions[allOptions.length - 1].getAttribute('id')
    );
    await user.keyboard('{Home}');
    expect(searchInput.getAttribute('aria-activedescendant')).toBe(
      allOptions[0].getAttribute('id')
    );

    // Clicking the Sold Prices hit navigates to #tab=prices&item=price-956 and highlights row 956
    await user.click(priceOption);
    expect(window.location.hash).toBe('#tab=prices&item=price-956');
    const table = await screen.findByRole('table');
    const row956 = table.querySelector('tr[data-record-id="price-956"]') as HTMLElement;
    expect(row956).toBeTruthy();
    expect(row956.className).toContain('ring-[#9E3B2E]');
    // Neighboring terrace rows remain visible
    expect(table.querySelectorAll('tbody tr').length).toBeGreaterThan(10);
    // Dismissible highlight banner clears focus
    await user.click(screen.getByRole('button', { name: 'Dismiss highlight' }));
    expect(window.location.hash).not.toContain('item=');
  });

  it('renders the editorial Explore landing page by default with Walking Adventures, Story Reader modal, Show on Map links, mobile bottom nav, and Our House navigation', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Default landing view is Explore with editorial local-history hero & Walking Adventures
    expect(
      screen.getByRole('heading', { level: 2, name: /Walks Through Time in Bucknall & Hanley/i })
    ).toBeTruthy();
    expect(screen.getByRole('heading', { level: 2, name: /Walking Adventures/i })).toBeTruthy();
    expect(
      screen.getByRole('heading', { level: 2, name: /Stories Around Every Corner/i })
    ).toBeTruthy();

    // Mobile bottom nav bar renders all 5 primary destinations
    const mobileNav = screen.getByRole('navigation', { name: 'Mobile navigation' });
    expect(
      within(mobileNav).getByRole('button', { name: 'Explore' }).getAttribute('aria-current')
    ).toBe('page');
    expect(within(mobileNav).getByRole('button', { name: 'Map' })).toBeTruthy();
    expect(within(mobileNav).getByRole('button', { name: 'Pictures' })).toBeTruthy();
    expect(within(mobileNav).getByRole('button', { name: 'Timeline' })).toBeTruthy();
    expect(within(mobileNav).getByRole('button', { name: 'House' })).toBeTruthy();

    // Filter stories by walking proximity
    const under5Btn = screen.getByRole('button', { name: 'Under 5 min' });
    await user.click(under5Btn);
    expect(under5Btn.getAttribute('aria-pressed')).toBe('true');

    // Open a story in the Full-Screen Story Reader Modal
    const readStoryButtons = screen.getAllByRole('button', { name: /Read story/i });
    expect(readStoryButtons.length).toBeGreaterThan(0);
    await user.click(readStoryButtons[0]);

    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByText(/What to spot today/i)).toBeTruthy();
    expect(within(dialog).getByText(/Did you know\?/i)).toBeTruthy();
    expect(within(dialog).getByText(/Archive sources/i)).toBeTruthy();

    // Navigate to Next story inside the Story Reader
    const nextStoryBtn = within(dialog).getByRole('button', { name: /Next/i });
    await user.click(nextStoryBtn);

    // Clicking "Show on Map" deep-links straight to the Time Travel Map tab with focused landmark
    await user.click(within(dialog).getByRole('button', { name: /Show on Map/i }));
    expect(window.location.hash).toContain('tab=map');
    expect(window.location.hash).toContain('item=');
    expect(
      await screen.findByRole('heading', {
        level: 2,
        name: /Time Travel Map — Bucknall & Hanley/i,
      })
    ).toBeTruthy();

    // Timeline renders inline archival photographs and Show on Map buttons
    await user.click(within(mobileNav).getByRole('button', { name: 'Timeline' }));
    expect(
      await screen.findByRole('heading', { level: 2, name: 'Chronological History: 1066–2026' })
    ).toBeTruthy();
    expect(screen.getAllByRole('button', { name: /Show on Map/i }).length).toBeGreaterThan(0);

    // Mobile bottom nav "House" opens Our House section cleanly
    await user.click(within(mobileNav).getByRole('button', { name: 'House' }));
    expect(
      await screen.findByRole('heading', { level: 2, name: 'Executive Headline' })
    ).toBeTruthy();
  });

  it('preserves active tab and URL hash when activating Skip to main content or Back to top and ignores landmark hashchange', async () => {
    const user = userEvent.setup();
    window.history.replaceState(null, '', '#tab=gallery&cat=Maps%20%26%20Aerials');
    render(<App />);

    await screen.findByRole('button', { name: /^Maps & Aerials \(/i });
    const initialHash = window.location.hash;

    const skipLink = screen.getByRole('link', { name: 'Skip to main content' });
    await user.click(skipLink);
    expect(window.location.hash).toBe(initialHash);
    expect(document.activeElement?.id).toBe('main-content');

    const backToTopLink = screen.getByRole('link', { name: /Back to top/i });
    await user.click(backToTopLink);
    expect(window.location.hash).toBe(initialHash);
    expect(document.activeElement?.id).toBe('top');

    // Direct landmark hashchange must not reset the active Gallery tab
    window.history.replaceState(null, '', '#main-content');
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    expect(screen.getByRole('button', { name: /^Maps & Aerials \(/i })).toBeTruthy();
  });

  it('dismisses ArchiveSearch popover on Tab blur and sets tabIndex=-1 on the listbox', async () => {
    const user = userEvent.setup();
    render(<App />);

    const searchInput = screen.getByRole('combobox', { name: 'Search entire archive' });
    await user.type(searchInput, 'Timmis');
    const listbox = await screen.findByRole('listbox', { name: 'Archive search results' });
    expect(listbox.getAttribute('tabindex')).toBe('-1');

    // Tabbing out of the search widget closes the popover
    await user.tab();
    await user.tab();
    expect(screen.queryByRole('listbox', { name: 'Archive search results' })).toBeNull();
  });

  it('restores focus after closing LightboxModal, retains focus on Next across slide changes, and uses flex-1 min-h-0 stage', async () => {
    const user = userEvent.setup();
    const first = GALLERY_ITEMS[0];
    const second = GALLERY_ITEMS[1];

    render(
      <StrictMode>
        <LightboxHarness first={first} second={second} />
      </StrictMode>
    );
    const triggerBtn = screen.getByRole('button', { name: 'Open Test Plate' });
    await user.click(triggerBtn);

    const stage = screen.getByTestId('lightbox-stage');
    expect(stage.className).toContain('flex-1');
    expect(stage.className).toContain('min-h-0');

    const nextBtn = screen.getByRole('button', { name: 'Next image' });
    nextBtn.focus();
    await user.click(nextBtn);
    expect(document.activeElement).toBe(nextBtn);

    await user.click(screen.getByRole('button', { name: 'Close lightbox' }));
    expect(document.activeElement).toBe(triggerBtn);
  });

  it('supports 41-bay roving tabindex across Central Passage and syncs #tab=terrace&bay=... in URL hash', async () => {
    const user = userEvent.setup();
    window.history.replaceState(null, '', '#tab=terrace&bay=978');
    render(<App />);

    const bay978 = await screen.findByRole('button', { name: /^978\b/i });
    const bay980 = screen.getByRole('button', { name: /^980\b/i });
    expect(bay978.getAttribute('aria-pressed')).toBe('true');
    expect(bay978.getAttribute('tabindex')).toBe('0');
    expect(bay980.getAttribute('tabindex')).toBe('-1');

    // ArrowRight crosses Central Passage from 978 to 980
    bay978.focus();
    await user.keyboard('{ArrowRight}');
    expect(document.activeElement).toBe(bay980);
    expect(bay980.getAttribute('tabindex')).toBe('0');
    expect(bay978.getAttribute('tabindex')).toBe('-1');
    expect(window.location.hash).toBe('#tab=terrace&bay=980');

    // Home jumps to 938/a, End jumps to 1018
    await user.keyboard('{Home}');
    const bay938 = screen.getByRole('button', { name: /^938\/a\b/i });
    expect(document.activeElement).toBe(bay938);
    expect(window.location.hash).toBe('#tab=terrace&bay=938%2Fa');

    await user.keyboard('{End}');
    const bay1018 = screen.getByRole('button', { name: /^1018\b/i });
    expect(document.activeElement).toBe(bay1018);
    expect(window.location.hash).toBe('#tab=terrace&bay=1018');
  });

  it('searches Overview (CON29M) and Terrace (1004) records with focus handoff and Return to search', async () => {
    const user = userEvent.setup();
    render(<App />);

    const searchInput = screen.getByRole('combobox', { name: 'Search entire archive' });
    await user.type(searchInput, 'CON29M');
    const listbox = await screen.findByRole('listbox', { name: 'Archive search results' });
    const miningOpt = await within(listbox).findByRole('option', {
      name: /Mining Remediation Authority \(2026\)/i,
    });
    await user.click(miningOpt);

    // Navigates to Our House Overview and displays Return to search banner
    const returnBtn = await screen.findByRole('button', { name: 'Return to search' });
    expect(returnBtn).toBeTruthy();
    await user.click(returnBtn);
    expect(document.activeElement).toBe(searchInput);

    // Search for EPC-only bay 1004 in Terrace
    await user.clear(searchInput);
    await user.type(searchInput, '1004');
    const terraceListbox = await screen.findByRole('listbox', { name: 'Archive search results' });
    const bay1004Opt = await within(terraceListbox).findByRole('option', {
      name: /No\. 1004 Leek Road/i,
    });
    await user.click(bay1004Opt);

    expect(
      await screen.findByRole('heading', { level: 3, name: /^1004 Leek Road$/i })
    ).toBeTruthy();
    expect(window.location.hash).toContain('tab=terrace');
    expect(window.location.hash).toContain('bay=1004');
  });

  it('hoists shared HMLR citation in Sold Prices, uses lg table breakpoint, and renders EPC-only callout', async () => {
    const user = userEvent.setup();
    window.history.replaceState(null, '', '/#tab=prices');
    render(<App />);

    await screen.findByRole('heading', {
      level: 2,
      name: '962 Leek Road — Complete 4-Sale Record',
    });

    // Shared HMLR citation is hoisted once per section (2 total: 962 section + benchmark section), not repeated 27+ times
    const hmlrLinks = screen.getAllByRole('link', { name: /HM Land Registry Price Paid Data/i });
    expect(hmlrLinks).toHaveLength(2);

    // Table switches at lg breakpoint while mobile/tablet cards hide at lg
    const table = screen.getByRole('table');
    const tableWrapper = must(table.parentElement, 'tableWrapper');
    expect(tableWrapper.className).toContain('hidden');
    expect(tableWrapper.className).toContain('lg:block');
    expect(tableWrapper.className).toContain('print:block');

    // EPC-only callout lists Nos. 942 and 1004
    const epcOnlyCallout = screen.getByText(
      /EPC-only terrace houses \(zero HMLR sales\)/i
    ).parentElement;
    expect(epcOnlyCallout?.textContent).toContain('942');
    expect(epcOnlyCallout?.textContent).toContain('1004');

    // Two-way #q= sync in Sold Prices
    const priceSearch = screen.getByLabelText('Filter sold prices by house number or notes');
    await user.type(priceSearch, '956');
    expect(window.location.hash).toContain('q=956');
    await user.clear(priceSearch);
    expect(window.location.hash).not.toContain('q=');
  });

  it('aligns Residents two-column grid with items-start and syncs inline Checklist & Timeline #q= filters', async () => {
    const user = userEvent.setup();
    window.history.replaceState(null, '', '/#tab=residents');
    render(<App />);

    await screen.findByRole('heading', {
      level: 2,
      name: 'Verified Trent Terrace & Leek Road Residents',
    });
    const firstArticle = screen.getAllByRole('article')[0];
    expect(firstArticle.parentElement?.className).toContain('items-start');

    // Navigate to Checklist via #tab=checklist&q=valuation and verify inline filter hydrates
    window.history.replaceState(null, '', '/#tab=checklist&q=valuation');
    fireEvent(window, new HashChangeEvent('hashchange'));
    const checklistSearch = (await screen.findByLabelText(
      'Filter archive checklist by keyword or reference'
    )) as HTMLInputElement;
    expect(checklistSearch.value).toBe('valuation');
    expect(screen.getAllByRole('checkbox').length).toBeGreaterThan(0);

    await user.clear(checklistSearch);
    expect(window.location.hash).not.toContain('q=');
  });

  it('supports Terrace Bay Inspector cross-tab links and Overview Films print unclipping + Lightbox broken-image retry', async () => {
    const user = userEvent.setup();
    window.history.replaceState(null, '', '/#tab=terrace');
    render(<App />);

    await screen.findByRole('heading', {
      level: 2,
      name: 'Terrace Block Geometry (21 + 20 Bays)',
    });
    expect(screen.getByText(/EPC-only bay \(2 bays\)/i)).toBeTruthy();

    // Cross-tab navigation from Terrace Bay 962 to Sold Prices
    await user.click(screen.getByRole('button', { name: 'View in Sold Prices' }));
    expect(
      await screen.findByRole('heading', {
        level: 2,
        name: '962 Leek Road — Complete 4-Sale Record',
      })
    ).toBeTruthy();

    // Check Overview Films scroll container print-unclipping classes & Lightbox broken-image fallback
    await user.click(screen.getByRole('tab', { name: 'Overview & Audit' }));
    const filmsList = await screen.findByRole('list', { name: 'Archival and local films list' });
    expect(filmsList.className).toContain('print:max-h-none');
    expect(filmsList.className).toContain('print:overflow-visible');

    const heroTrigger = must(
      screen.getByAltText(HERO_GALLERY_ITEM.alt).closest('button'),
      'heroTrigger'
    );
    await user.click(heroTrigger);
    const closeBtn = await screen.findByRole('button', { name: 'Close lightbox' });
    const dialog = must(closeBtn.closest('dialog'), 'lightboxDialog');
    const lightboxImg = must(dialog.querySelector('img'), 'lightboxImg');

    fireEvent.error(lightboxImg);
    const retryImgBtn = screen.getByRole('button', { name: /Retry image/i });
    expect(retryImgBtn).toBeTruthy();
    await user.click(retryImgBtn);
    expect(screen.queryByRole('button', { name: /Retry image/i })).toBeNull();
  });

  it('enforces header z-40 stacking, mobile search focus & two-step Escape, AccessibleTabList semantics, ExploreTab search, #story= hash sync, and AVIF Lightbox preloading', async () => {
    const user = userEvent.setup();
    window.history.replaceState(null, '', '/');
    render(<App />);

    // 1. Header establishes z-40 stacking context above sticky nav
    const header = screen.getByRole('banner');
    expect(header.className).toContain('z-40');

    // 2. Mobile search drawer opens with aria-controls, receives focus, and closes via two-step Escape
    const mobileSearchToggle = screen.getByRole('button', { name: /Open archive search/i });
    expect(mobileSearchToggle.getAttribute('aria-controls')).toBe('mobile-archive-search-panel');
    await user.click(mobileSearchToggle);
    const mobilePanel = must(document.getElementById('mobile-archive-search-panel'), 'mobilePanel');
    expect(mobilePanel.classList.contains('hidden')).toBe(false);
    const mobileInput = within(mobilePanel).getByRole('combobox');
    await waitFor(() => {
      expect(document.activeElement).toBe(mobileInput);
    });
    // Step 1: Escape closes the search popover while keeping focus in the input
    await user.keyboard('{Escape}');
    expect(mobileSearchToggle.getAttribute('aria-expanded')).toBe('true');
    // Step 2: Second Escape collapses the mobile drawer and restores focus to toggle
    await user.keyboard('{Escape}');
    await waitFor(() => {
      expect(mobileSearchToggle.getAttribute('aria-expanded')).toBe('false');
      expect(mobilePanel.classList.contains('hidden')).toBe(true);
    });

    // 3. AccessibleTabList omits dangling aria-controls on inactive tabs
    const primaryTabs = within(
      screen.getByRole('navigation', { name: 'Archive sections' })
    ).getAllByRole('tab');
    const inactiveTabs = primaryTabs.filter((tab) => tab.getAttribute('aria-selected') === 'false');
    expect(inactiveTabs.length).toBeGreaterThan(0);
    for (const tab of inactiveTabs) {
      expect(tab.hasAttribute('aria-controls')).toBe(false);
    }

    // 4. ExploreTab inline search filters stories and keeps zero block children inside buttons
    const exploreSearch = screen.getByLabelText('Search local stories and trails');
    await user.type(exploreSearch, 'Bucknall');
    await waitFor(() => {
      expect(screen.getByText(/Showing \d+ of \d+ stories for “Bucknall”/i)).toBeTruthy();
    });
    const storyButtons = screen.getAllByRole('button', { name: /Read story/i });
    expect(storyButtons.length).toBeGreaterThan(0);
    for (const btn of storyButtons) {
      expect(btn.querySelector('div, p, h1, h2, h3, h4, section, article')).toBeNull();
    }

    // 5. Opening a story syncs #story= in URL hash and clears it on close
    await user.click(storyButtons[0]);
    const storyDialog = await screen.findByRole('dialog');
    expect(window.location.hash).toContain('story=');
    await user.click(within(storyDialog).getByRole('button', { name: 'Close story' }));
    expect(window.location.hash).not.toContain('story=');

    // 6. LightboxModal selectNeighborPreloadUrl prefers AVIF when supported and falls back cleanly
    const avifCandidate = must(
      GALLERY_ITEMS.find((item) => Boolean(item.variant?.avif?.w1600 && item.variant?.w1600)),
      'avifCandidate'
    );
    expect(selectNeighborPreloadUrl(avifCandidate, 1280, true)).toMatch(/\.avif$/);
    expect(selectNeighborPreloadUrl(avifCandidate, 1280, false)).toMatch(/\.webp$/);
  });

  it('covers Phase 2B-1 post-1950s residents, EPC-only wall/validity metadata, and archive search indexing', async () => {
    const user = userEvent.setup();

    // 1. EPC-only terrace records include epcValidUntil and wallConstruction
    const no942 = must(
      TERRACE_EPC_ONLY.find((r) => r.houseNo === '942'),
      '942 Leek Road'
    );
    expect(no942.epcValidUntil).toBe('24 Oct 2032');
    expect(no942.wallConstruction).toMatch(/Cavity wall/i);

    const no1004 = must(
      TERRACE_EPC_ONLY.find((r) => r.houseNo === '1004'),
      '1004 Leek Road'
    );
    expect(no1004.epcValidUntil).toBe('8 Apr 2033');
    expect(no1004.wallConstruction).toMatch(/Solid brick/i);

    // 2. Post-1950s residents derived separately from pre-1950s Trent Terrace anchors
    expect(RESIDENTS).toHaveLength(6);
    expect(MODERN_RESIDENTS).toHaveLength(3);
    expect(MODERN_RESIDENTS.map((r) => r.name)).toEqual([
      'May Billings',
      'Mary Jane Lawton',
      'Arthur Bratt Chell',
    ]);

    // 3. Residents tab era filter pills filter to Post-1950s (3)
    window.history.replaceState(null, '', '/#tab=residents');
    render(<App />);
    await screen.findByRole('heading', {
      level: 2,
      name: 'Verified Trent Terrace & Leek Road Residents',
    });
    const eraGroup = screen.getByRole('group', { name: 'Filter residents by era' });
    expect(within(eraGroup).getByRole('button', { name: 'All (9)' })).toBeTruthy();
    expect(within(eraGroup).getByRole('button', { name: 'Pre-1950s (6)' })).toBeTruthy();
    const postBtn = within(eraGroup).getByRole('button', { name: 'Post-1950s (3)' });
    await user.click(postBtn);
    expect(screen.getByText('May Billings')).toBeTruthy();
    expect(screen.getByText('Mary Jane Lawton')).toBeTruthy();
    expect(screen.getByText('Arthur Bratt Chell')).toBeTruthy();

    // 4. Archive search indexes newly added Phase 2B-1 records across tabs
    for (const query of [
      'Ellen Payne',
      '53 Geo. III',
      'Railway No. 4',
      'Fletcher',
      'Q/RUt/3/31/1-51',
      'SJ84NE204',
      '1119707',
      'May Billings',
    ]) {
      const hits = searchArchive(query);
      expect(hits.length, `Expected searchArchive("${query}") to return hits`).toBeGreaterThan(0);
    }
  });
});
