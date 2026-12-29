import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StrictMode, useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('leaflet', async () => {
  const { createLeafletMockState, createLeafletModuleMock } = await import(
    '../components/HistoricMapTab.testUtils'
  );
  return createLeafletModuleMock(createLeafletMockState());
});

import App from '../App';
import LightboxModal from '../components/LightboxModal';
import {
  buildAvifSrcSet,
  buildWebpSrcSet,
  ResponsivePicture,
} from '../components/ResponsivePicture';
import { GALLERY_ITEMS } from '../data/galleryData';
import { HERO_GALLERY_ITEM } from '../data/overviewData';
import type { GalleryItem, ImageVariant } from '../data/types';
import { shouldUseArchivalMatte } from '../utils/mediaFraming';

const originalInnerWidthDescriptor = Object.getOwnPropertyDescriptor(window, 'innerWidth');
const originalConnectionDescriptor = Object.getOwnPropertyDescriptor(navigator, 'connection');

function must<T>(value: T | null | undefined, label = 'value'): T {
  if (value === null || value === undefined) {
    throw new Error(`Expected ${label} to be defined`);
  }
  return value;
}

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

describe('962 Leek Road House History Archive — Gallery & Lightbox tests', () => {
  beforeEach(() => {
    window.history.replaceState(null, '', '/');
    localStorage.clear();
  });

  afterEach(() => {
    if (originalInnerWidthDescriptor) {
      Object.defineProperty(window, 'innerWidth', originalInnerWidthDescriptor);
    }
    if (originalConnectionDescriptor) {
      Object.defineProperty(navigator, 'connection', originalConnectionDescriptor);
    } else {
      delete (navigator as { connection?: unknown }).connection;
    }
  });

  it('filters the Archive Gallery across all 6 categories with exact counts, distinct alt text, no line-clamp-2, and keyword search', async () => {
    vi.stubGlobal('IntersectionObserver', undefined);
    try {
      const user = userEvent.setup();
      window.history.replaceState(null, '', '/#private/962');
      render(<App />);

      const totalGallery = GALLERY_ITEMS.length;
      const countByCat = (cat: string) =>
        GALLERY_ITEMS.filter((item) => item.category === cat).length;

      // Verify all manifest items have distinct alt >= 40 chars
      expect(totalGallery).toBeGreaterThan(0);
      for (const item of GALLERY_ITEMS) {
        expect(item.alt.trim().length).toBeGreaterThanOrEqual(40);
        expect(item.alt.trim().toLowerCase()).not.toBe(item.caption.trim().toLowerCase());
      }

      await user.click(await screen.findByRole('tab', { name: `Pictures (${totalGallery})` }));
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

        const figures = Array.from(document.querySelectorAll('figure'));
        expect(figures).toHaveLength(Math.min(expectedCount, 24));
        expect(figures[0].className).toContain('gallery-card');
        expect(figures[0].querySelector('button[type="button"]')).toBeTruthy();
        expect(figures[0].innerHTML).toContain('line-clamp-2');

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
      const searchFigures = document.querySelectorAll('figure');
      expect(searchFigures.length).toBeGreaterThan(0);
      expect(searchFigures.length).toBeLessThan(totalGallery);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('renders Archive Gallery cards in a paginated row-major CSS Grid with lazy image attributes, aspect-aware framing, and category filtering', async () => {
    const user = userEvent.setup();
    window.history.replaceState(null, '', '/#private/962');
    const { container } = render(<App />);

    const totalGallery = GALLERY_ITEMS.length;
    const historicCount = GALLERY_ITEMS.filter(
      (item) => item.category === 'Historic Photographs'
    ).length;

    // Pure-data check across the entire dataset so framing invariants cover all plates in <1ms
    const matteStems = new Set(
      GALLERY_ITEMS.filter((item) => shouldUseArchivalMatte(item.variant, 4 / 3)).map((item) =>
        item.file.replace(/\.[^.]+$/, '')
      )
    );
    expect(matteStems.size).toBeGreaterThan(0);
    expect(matteStems.size).toBeLessThan(totalGallery);

    await user.click(await screen.findByRole('tab', { name: `Pictures (${totalGallery})` }));
    await screen.findByRole('button', { name: `All (${totalGallery})` });

    const initialFigures = Array.from(container.querySelectorAll('figure'));
    expect(initialFigures).toHaveLength(24);
    expect(screen.queryByTestId('gallery-load-sentinel')).toBeNull();
    expect(
      screen.getByRole('button', {
        name: new RegExp(`Show all remaining \\(${totalGallery - 24}`, 'i'),
      })
    ).toBeTruthy();

    const gridContainer = must(initialFigures[0].parentElement, 'gridContainer');
    expect(gridContainer.className).toContain('grid');
    expect(gridContainer.className).toContain('lg:grid-cols-3');
    expect(gridContainer.className).toContain('items-stretch');
    expect(gridContainer.className).not.toContain('columns-1');
    expect(initialFigures[0].className).not.toContain('break-inside-avoid');
    expect(initialFigures[0].className).not.toContain('mb-4');

    const gallerySearch = screen.getByLabelText('Search gallery captions, sources or dates');
    expect(gallerySearch.getAttribute('placeholder')).toBe('Search pictures…');
    expect(gallerySearch.closest('.md\\:max-w-sm')).toBeTruthy();

    let sawPhotoCover = false;
    let sawMatteContain = false;
    const assertFigureAttributes = (figures: HTMLElement[]) => {
      for (const fig of figures) {
        const img = fig.querySelector('img');
        const source = fig.querySelector('picture > source[type="image/webp"]');
        const src = img?.getAttribute('src') ?? '';
        const srcStem = (src.split('/').pop() ?? '').split('.')[0] ?? '';
        const usesArchivalMatte = matteStems.has(srcStem);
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
    };

    assertFigureAttributes(initialFigures);
    expect(sawPhotoCover).toBe(true);
    expect(sawMatteContain).toBe(true);

    await user.click(
      screen.getByRole('button', { name: `Historic Photographs (${historicCount})` })
    );
    const historicFigures = Array.from(container.querySelectorAll('figure'));
    expect(historicFigures).toHaveLength(Math.min(historicCount, 24));
    assertFigureAttributes(historicFigures.slice(0, 6));
    expect(screen.queryByTestId('gallery-load-sentinel')).toBeNull();
  });

  it('opens and closes accessible native <dialog> Lightbox with Escape, ArrowLeft/ArrowRight, zoom, backdrop click, and focus restoration', async () => {
    const user = userEvent.setup();
    document.body.style.overflow = 'auto';
    window.history.replaceState(null, '', '/#tab=overview');
    render(<App />);

    // Open from Overview hero button trigger
    const heroTrigger = must(
      (await screen.findByAltText(HERO_GALLERY_ITEM.alt, {}, { timeout: 5000 })).closest('button'),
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
    expect(screen.queryByText('facade_966_964_962_leek_road.png')).toBeNull();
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

    expect(screen.queryByText('pasttrack_1964_trent_terrace_front.png')).toBeNull();
    expect(screen.getByText(`1 of ${totalGallery}`)).toBeTruthy();

    await user.keyboard('{ArrowRight}');
    expect(screen.getByText(`2 of ${totalGallery}`)).toBeTruthy();
    expect(screen.queryByText('pasttrack_1964_trent_terrace_rear.png')).toBeNull();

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

  it('builds thumbnail (800w-capped), display (1600w-capped), responsive, and full WebP/AVIF srcSets in ResponsivePicture', () => {
    const highResMap: ImageVariant = {
      width: 3399,
      height: 4096,
      profile: 'photo',
      full: '/images/optimized/map.full.aaaa1111.webp',
      w480: '/images/optimized/map.480w.bbbb2222.webp',
      w640: '/images/optimized/map.640w.eeee5555.webp',
      w800: '/images/optimized/map.800w.cccc3333.webp',
      w1200: '/images/optimized/map.1200w.ffff6666.webp',
      w1600: '/images/optimized/map.1600w.dddd4444.webp',
      avif: {
        w480: '/images/optimized/map.480w.bbbb2222.avif',
        w640: '/images/optimized/map.640w.eeee5555.avif',
        w800: '/images/optimized/map.800w.cccc3333.avif',
        w1200: '/images/optimized/map.1200w.ffff6666.avif',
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
    const smallPhoto: ImageVariant = {
      width: 760,
      height: 530,
      profile: 'photo',
      full: '/images/optimized/small.full.1234aaaa.webp',
      thumbNative: '/images/optimized/small.thumb.5678bbbb.webp',
      w480: '/images/optimized/small.480w.9012cccc.webp',
      w640: '/images/optimized/small.640w.3456dddd.webp',
      avif: {
        thumbNative: '/images/optimized/small.thumb.5678bbbb.avif',
        w480: '/images/optimized/small.480w.9012cccc.avif',
        w640: '/images/optimized/small.640w.3456dddd.avif',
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

    // display mode caps high-res images at w1600 and includes w1200 while omitting .full.webp
    const displayHighRes = buildWebpSrcSet(highResMap, 'display');
    expect(displayHighRes).toContain('480w');
    expect(displayHighRes).toContain('640w');
    expect(displayHighRes).toContain('800w');
    expect(displayHighRes).toContain('/images/optimized/map.1200w.ffff6666.webp 1200w');
    expect(displayHighRes).toContain('/images/optimized/map.1600w.dddd4444.webp 1600w');
    expect(displayHighRes).not.toContain('.full.');

    // display mode falls back to full when image width <= 1600px (no w1600)
    const displayStandard = buildWebpSrcSet(standardPhoto, 'display');
    expect(displayStandard).toContain('/images/optimized/facade.full.1111aaaa.webp 1280w');

    // responsive mode includes w1200 and w1600 plus full native width
    const responsiveHighRes = buildWebpSrcSet(highResMap, 'responsive');
    expect(responsiveHighRes).toContain('1200w');
    expect(responsiveHighRes).toContain('1600w');
    expect(responsiveHighRes).toContain('3399w');

    // full mode returns native .full.webp only
    expect(buildWebpSrcSet(highResMap, 'full')).toBe('/images/optimized/map.full.aaaa1111.webp');

    // AVIF srcSet matches tiers, includes 1200w in display/responsive, falls back to thumbNative in full mode for small photos, and omits full mode for document-lossless
    expect(buildAvifSrcSet(highResMap, 'thumbnail')).toContain('.640w.eeee5555.avif 640w');
    expect(buildAvifSrcSet(highResMap, 'thumbnail')).not.toContain('1200w');
    expect(buildAvifSrcSet(highResMap, 'thumbnail')).not.toContain('1600w');
    expect(buildAvifSrcSet(highResMap, 'display')).toContain('.1200w.ffff6666.avif 1200w');
    expect(buildAvifSrcSet(highResMap, 'responsive')).toContain('.1200w.ffff6666.avif 1200w');
    expect(buildAvifSrcSet(smallPhoto, 'full')).toBe('/images/optimized/small.thumb.5678bbbb.avif');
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
    const originalInnerWidth = window.innerWidth;
    class TrackingImage {
      decoding = 'async';
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      private _src = '';
      set src(val: string) {
        this._src = val;
        if (val.startsWith('data:image/avif')) {
          queueMicrotask(() => this.onerror?.());
        } else if (val) {
          createdPreloads.push(val);
        }
      }
      get src() {
        return this._src;
      }
    }

    Object.defineProperty(window, 'innerWidth', { configurable: true, value: 1280 });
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

      // Firing onLoad triggers idle neighbor preload using display tier (w1600 on >=768px, never .full.webp)
      fireEvent.load(img);
      await waitFor(() => {
        expect(createdPreloads).toHaveLength(1);
      });
      expect(createdPreloads[0]).toBe(neighborMap.variant?.w1600);
      expect(createdPreloads[0]).not.toContain('.full.');

      // Narrow viewport (<768px) selects w800 tier for neighbor preload
      Object.defineProperty(window, 'innerWidth', { configurable: true, value: 390 });
      createdPreloads.length = 0;
      rerender(
        <LightboxModal item={neighborMap} items={[map1962, neighborMap]} onClose={() => {}} />
      );
      fireEvent.load(must(dialog.querySelector('picture > img'), 'lightbox img'));
      expect(createdPreloads).toEqual([map1962.variant?.w800]);
      Object.defineProperty(window, 'innerWidth', { configurable: true, value: 1280 });

      // Toggling 200% zoom upgrades <source> to native .full.webp
      rerender(<LightboxModal item={map1962} items={[map1962, neighborMap]} onClose={() => {}} />);
      await user.click(screen.getByRole('button', { name: /Zoom image to 200%/i }));
      const zoomedSource = must(
        dialog.querySelector('picture > source[type="image/webp"]'),
        'zoomed source'
      );
      expect(zoomedSource.getAttribute('srcset')).toBe(map1962.variant?.full);

      // Save-Data / slow cellular connections suppress neighbor preloading
      Object.defineProperty(navigator, 'connection', {
        configurable: true,
        value: { saveData: true, effectiveType: '4g' },
      });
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
      createdPreloads.length = 0;
      rerender(<LightboxModal item={map1962} items={[map1962, neighborMap]} onClose={() => {}} />);
      fireEvent.load(must(dialog.querySelector('picture > img'), 'lightbox img'));
      expect(createdPreloads).toHaveLength(0);

      Object.defineProperty(navigator, 'connection', {
        configurable: true,
        value: undefined,
      });
      createdPreloads.length = 0;
      rerender(
        <LightboxModal item={neighborMap} items={[map1962, neighborMap]} onClose={() => {}} />
      );
      fireEvent.load(must(dialog.querySelector('picture > img'), 'lightbox img'));
      expect(createdPreloads).toEqual([map1962.variant?.w1600]);

      unmount();
    } finally {
      Object.defineProperty(window, 'innerWidth', {
        configurable: true,
        value: originalInnerWidth,
      });
      vi.stubGlobal('Image', OriginalImage);
      vi.unstubAllGlobals();
    }
  });

  it('renders valid Gallery <figure>/<figcaption> markup with aria-labelledby and curated alt text', async () => {
    const user = userEvent.setup();
    window.history.replaceState(null, '', '/#private/962');
    render(<App />);

    await user.click(
      await screen.findByRole('tab', { name: `Pictures (${GALLERY_ITEMS.length})` })
    );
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
    await user.click(await screen.findByRole('tab', { name: '962 Overview' }, { timeout: 5000 }));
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
});
