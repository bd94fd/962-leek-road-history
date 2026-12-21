import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ExploreTab from '../components/ExploreTab';
import GalleryView from '../components/GalleryView';
import HistoricMapTab from '../components/HistoricMapTab';
import ImageComparisonViewer from '../components/ImageComparisonViewer';
import OverviewTab from '../components/OverviewTab';
import StoryReaderModal from '../components/StoryReaderModal';
import TimelineTab from '../components/TimelineTab';
import { COMPARISON_PAIRS } from '../data/comparisonPairs';
import { GALLERY_BY_FILE } from '../data/galleryData';
import { ENRICHED_LOCAL_STORIES } from '../data/localStories';
import { computeComparisonStageAspect, getDefaultPlateFit } from '../utils/comparisonFraming';
import { shouldUseArchivalMatte } from '../utils/mediaFraming';

afterEach(() => {
  cleanup();
});

describe('Wave 29 — Visual Craftsmanship Rollout', () => {
  it('registers the 10-token archival palette and 3-tier elevation scale in src/index.css @theme', () => {
    const css = readFileSync(resolve(process.cwd(), 'src/index.css'), 'utf-8');
    for (const token of [
      '--color-paper-bg: #f7f4ee;',
      '--color-card-surface: #ffffff;',
      '--color-surface-muted: #efeae0;',
      '--color-ink-primary: #1e1c1a;',
      '--color-ink-secondary: #57524c;',
      '--color-potteries-brick: #9b3d26;',
      '--color-blue-brick: #2b3a4a;',
      '--color-brass-gold: #b08434;',
      '--color-border-hairline: #dfd8cc;',
      '--color-control-border: #8c8377;',
      '--shadow-card:',
      '--shadow-floating:',
      '--shadow-modal:',
    ]) {
      expect(css).toContain(token);
    }
  });

  it('balances Overview hero without dark-slate void, unifies 6 Key Facts with flat citations, and aligns all 4 section elevations', () => {
    const { container } = render(<OverviewTab onSelectImage={vi.fn()} />);

    // Unified 3-column Key Facts band below the balanced hero split
    const dls = [...container.querySelectorAll('dl')];
    expect(dls).toHaveLength(1);
    expect(dls[0].className).toContain('lg:grid-cols-3');
    expect(dls[0].querySelectorAll('dt')).toHaveLength(6);

    // Flattened citations inside Key Facts have no nested card wrapper
    const factGroups = [...dls[0].querySelectorAll(':scope > div')];
    for (const group of factGroups) {
      expect(group.querySelector('.bg-paper-bg.rounded-xl')).toBeNull();
    }

    // All 4 Overview sections share standardized rounded-2xl + shadow-card surface styling
    const sections = [...container.querySelectorAll('section')];
    expect(sections).toHaveLength(4);
    for (const section of sections) {
      expect(section.className).toContain('rounded-2xl');
      expect(section.className).toContain('shadow-card');
    }
  });

  it('bounds Timeline sticky rail height, compacts desktop map frame to 248px, and uses HorizontalScrollStrip for Key Era Plates', () => {
    const { container } = render(<TimelineTab />);
    const fullBtn = container.querySelector(
      '[data-testid="timeline-full-chronology-btn"]'
    ) as HTMLButtonElement | null;
    if (fullBtn) fireEvent.click(fullBtn);

    const aside = container.querySelector('aside') as HTMLElement;
    expect(aside).toBeTruthy();
    expect(aside.className).toContain(
      'lg:max-h-[calc(100vh-var(--sticky-nav-height,57px)-var(--sticky-subbar-height,7.5rem)-2rem)]'
    );
    expect(aside.className).toContain('flex-col');

    const mapFrame = screen.getByTestId('timeline-era-map-frame');
    expect(mapFrame.className).toContain('lg:max-h-[248px]');

    const scrollBody = document.getElementById('timeline-era-map-body');
    expect(scrollBody?.className).toContain('lg:overflow-y-auto');
    expect(scrollBody?.className).toContain('spatial-scroll');

    // Key Era Plates rendered inside a horizontal scroll strip
    const platesStrip = screen.getByTestId('timeline-era-plates-strip');
    expect(platesStrip).toBeTruthy();
  });

  it('consolidates Guided Era Tour sidebar into one top utility row, removes duplicate sidebar exit button, and anchors stepper footer', async () => {
    const user = userEvent.setup();
    render(<HistoricMapTab onSelectImage={vi.fn()} />);

    await user.click(screen.getByRole('button', { name: /More map tools/i }));
    await user.click(screen.getByRole('button', { name: 'Guided Era Tour' }));

    const tourAside = screen.getByRole('complementary', { name: 'Guided Era Tour' });
    const header = screen.getByTestId('guided-tour-header');
    const footer = screen.getByTestId('guided-tour-footer');

    // Top utility row inside tourAside holds Era Tour / Landmark Details toggle + tour <select>
    expect(within(tourAside).getByRole('button', { name: 'Era Tour' })).toBeTruthy();
    expect(within(tourAside).getByRole('button', { name: 'Landmark Details' })).toBeTruthy();
    expect(within(tourAside).getByLabelText('Select guided tour')).toBeTruthy();

    // Compact header holds Stop counter, era, and walking distance
    expect(header.textContent).toContain('Stop 1 of');

    // No duplicate X exit button inside the tour sidebar (toolbar owns Exit Era Tour)
    expect(within(tourAside).queryByRole('button', { name: 'Exit Guided Era Tour' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Exit Era Tour' })).toBeTruthy();

    // Bottom stepper footer holds Previous, 1-6 stop pills, and Next in one row
    expect(within(footer).getByRole('button', { name: 'Previous' })).toBeTruthy();
    expect(within(footer).getByRole('button', { name: 'Next' })).toBeTruthy();
    expect(within(footer).getByRole('button', { name: /1\./i })).toBeTruthy();
    expect(within(footer).getByRole('button', { name: /6\./i })).toBeTruthy();
  });

  it('computes adaptive 4:3–16:9 comparison stage aspect, <=18% Fill vs >18% Fit defaults, and exterior Then/Now bar', async () => {
    const user = userEvent.setup();
    // Aspect clamping bounds
    expect(
      computeComparisonStageAspect(
        { profile: 'photo', width: 600, height: 800 },
        { profile: 'photo', width: 600, height: 800 }
      )
    ).toBeCloseTo(4 / 3, 4);
    expect(
      computeComparisonStageAspect(
        { profile: 'photo', width: 2400, height: 800 },
        { profile: 'photo', width: 2400, height: 800 }
      )
    ).toBeCloseTo(16 / 9, 4);

    // Closely matched plates (<=18% worst-case crop) default to Fill ('cover')
    const matchedAspect = computeComparisonStageAspect(
      { profile: 'photo', width: 1200, height: 800 },
      { profile: 'photo', width: 1200, height: 900 }
    );
    expect(
      getDefaultPlateFit(
        { profile: 'photo', width: 1200, height: 800 },
        { profile: 'photo', width: 1200, height: 900 },
        matchedAspect
      )
    ).toBe('cover');

    // High-mismatch plates (>18% worst-case crop) fall back to Fit ('contain')
    const mismatchAspect = computeComparisonStageAspect(
      { profile: 'photo', width: 800, height: 1000 },
      { profile: 'photo', width: 1600, height: 900 }
    );
    expect(
      getDefaultPlateFit(
        { profile: 'photo', width: 800, height: 1000 },
        { profile: 'photo', width: 1600, height: 900 },
        mismatchAspect
      )
    ).toBe('contain');

    // Verify Pair 6 (high-mismatch pair) matches getDefaultPlateFit in UI
    const pair6 = COMPARISON_PAIRS[5];
    const pair6Before = GALLERY_BY_FILE.get(pair6.beforeFile);
    const pair6After = GALLERY_BY_FILE.get(pair6.afterFile);
    const pair6Aspect = computeComparisonStageAspect(pair6Before?.variant, pair6After?.variant);
    const pair6ExpectedFit = getDefaultPlateFit(
      pair6Before?.variant,
      pair6After?.variant,
      pair6Aspect
    );

    render(<ImageComparisonViewer selectedPairId={pair6.id} onSelectPair={vi.fn()} />);

    await user.click(screen.getByRole('button', { name: /^More$/i }));
    const fitBtn = screen.getByRole('button', { name: /^Fit$/i });
    const fillBtn = screen.getByRole('button', { name: /^Fill$/i });
    expect(fitBtn.getAttribute('aria-pressed')).toBe(
      pair6ExpectedFit === 'contain' ? 'true' : 'false'
    );
    expect(fillBtn.getAttribute('aria-pressed')).toBe(
      pair6ExpectedFit === 'cover' ? 'true' : 'false'
    );

    // Exterior Then/Now bar sits outside the stage without max-w-[46%] truncation
    const labelBar = screen.getByTestId('comparison-exterior-labels');
    expect(labelBar.textContent).toContain('Then');
    expect(labelBar.textContent).toContain('Now');
    expect(labelBar.innerHTML).not.toContain('max-w-[46%]');

    // Stage uses dark ink-primary archival matte
    const stage = screen.getByTestId('comparison-wipe-stage');
    expect(stage.className).toContain('bg-ink-primary');
  });

  it('deduplicates repeated date prefixes in Story Reader extra photo strip and avoids block + line-clamp-2 conflict', async () => {
    const storyWithExtras = ENRICHED_LOCAL_STORIES.find(
      (s) => (s.galleryImageFiles?.length ?? 0) > 0
    );
    expect(storyWithExtras).toBeDefined();
    if (!storyWithExtras) return;

    render(
      <StoryReaderModal
        story={storyWithExtras}
        stories={ENRICHED_LOCAL_STORIES}
        onNavigate={vi.fn()}
        onClose={vi.fn()}
        onShowOnMap={vi.fn()}
        onSelectImage={vi.fn()}
      />
    );

    const extraHeading = await screen.findByRole('heading', {
      name: /More photos from this place/i,
    });
    const extraSection = extraHeading.closest('section') as HTMLElement;
    expect(extraSection).toBeTruthy();

    const clampedSpans = extraSection.querySelectorAll('.line-clamp-2');
    expect(clampedSpans.length).toBeGreaterThan(0);
    for (const span of clampedSpans) {
      expect(span.className).not.toContain('block');
      expect(span.parentElement?.className).toContain('p-2.5');
      // Verify no caption duplicates its leading date prefix (e.g. "1964 · 1964")
      const text = span.textContent?.trim() ?? '';
      const dotParts = text.split(' · ');
      if (dotParts.length >= 2) {
        expect(dotParts[1].toLowerCase().startsWith(dotParts[0].toLowerCase())).toBe(false);
      }
    }
  });

  it('pins a uniform Gallery card footer strip and frames matted plates in recessed archival bevel mounts', () => {
    render(<GalleryView onSelectImage={vi.fn()} onJumpToMap={vi.fn()} />);

    const figures = screen.getAllByRole('figure');
    expect(figures.length).toBeGreaterThan(0);

    // Every card has a pinned bottom footer strip (Compare/Map or quiet View plate)
    let viewPlateCount = 0;
    let bevelMountCount = 0;
    for (const figure of figures) {
      const figcaption = figure.querySelector('figcaption') as HTMLElement;
      expect(figcaption).toBeTruthy();
      const footer = figcaption.lastElementChild as HTMLElement;
      expect(footer.className).toContain('mt-auto');
      if (footer.textContent?.includes('View picture')) {
        viewPlateCount += 1;
      }
      if (
        figure.querySelector('img.object-contain') &&
        figure.innerHTML.includes('bg-surface-muted')
      ) {
        bevelMountCount += 1;
      }
    }
    expect(viewPlateCount).toBeGreaterThan(0);
    expect(bevelMountCount).toBeGreaterThan(0);
  });

  it('frames standard photographic Explore cards edge-to-edge while matting document-lossless scans and panoramic photos (>1.25x mismatch)', async () => {
    // Gallery/Timeline shared helper still mattes tall portrait photos and document scans
    expect(shouldUseArchivalMatte({ profile: 'photo', width: 600, height: 900 }, 4 / 3)).toBe(true);
    expect(
      shouldUseArchivalMatte({ profile: 'document-lossless', width: 1200, height: 900 }, 4 / 3)
    ).toBe(true);
    expect(shouldUseArchivalMatte({ profile: 'photo', width: 1280, height: 836 }, 4 / 3)).toBe(
      false
    );

    const { container } = render(
      <ExploreTab
        onSelectTab={vi.fn()}
        onStartGuidedWalk={vi.fn()}
        onJumpToMapLandmark={vi.fn()}
        onOpenStory={vi.fn()}
      />
    );

    // Standard photographic story cards render full-bleed object-cover without archival matte
    const storyCards = await waitFor(() => {
      const cards = [...container.querySelectorAll('article')];
      expect(cards.length).toBeGreaterThan(0);
      return cards;
    });
    const coverCardImg = storyCards
      .map((card) => card.querySelector('[data-explore-media-mode="cover"] img'))
      .find(Boolean);
    expect(coverCardImg).toBeTruthy();
    expect(coverCardImg?.className).toContain('object-cover');
    expect(coverCardImg?.className).not.toContain('object-contain');

    // 1962 Bucknall & Northwood station photo (640x337, 1.90:1) uses archival matte inside a standard 4:3 Explore card (1.43x mismatch > 1.25x) so locomotive edges are never cropped
    const stationImg = container.querySelector(
      '[data-explore-media-mode] img[src*="commons_1962_bucknall_northwood_station"]'
    );
    expect(stationImg).toBeTruthy();
    expect(stationImg?.className).toContain('object-contain');
    expect(
      stationImg?.closest('[data-explore-media-mode]')?.getAttribute('data-explore-media-mode')
    ).toBe('matte');
  });
});
