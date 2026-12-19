import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { CitationList } from '../components/CitationList';
import GalleryView from '../components/GalleryView';
import HistoricMapTab from '../components/HistoricMapTab';
import { HorizontalScrollStrip } from '../components/HorizontalScrollStrip';
import ImageComparisonViewer from '../components/ImageComparisonViewer';
import OverviewTab from '../components/OverviewTab';
import { PrintModeContext } from '../components/PrintModeContext';
import {
  clampSpyglassLens,
  getResponsiveSpyglassPresets,
  SpyglassLensOverlay,
} from '../components/SpyglassLensOverlay';
import TimelineTab from '../components/TimelineTab';
import { COMPARISON_PAIRS } from '../data/comparisonPairs';
import { SOURCES_COUNT } from '../data/landingData';
import { SOURCES } from '../data/sources';
import { TIMELINE } from '../data/timelineData';

describe('Wave 39 — Visual Polish & Sync #11 1845 Tithe-Index Integration', () => {
  it('renders GalleryView with mobile-safe segmented switcher, full-width mobile search, and readable plate captions & pagination', () => {
    const { container } = render(<GalleryView onSelectImage={vi.fn()} />);

    const modeSwitcher = screen.getByRole('group', { name: 'Pictures view mode' });
    expect(modeSwitcher.className).toContain('w-full');
    expect(modeSwitcher.className).toContain('sm:w-auto');
    expect(modeSwitcher.className).toContain('max-w-full');

    // Decorative icons inside mode switcher hide on compact mobile screens
    const switcherIcons = modeSwitcher.querySelectorAll('svg');
    expect(switcherIcons.length).toBeGreaterThan(0);
    for (const icon of switcherIcons) {
      expect(icon.getAttribute('class')).toContain('hidden');
      expect(icon.getAttribute('class')).toContain('sm:inline-block');
    }

    // Plate source caption uses text-copy-secondary (15px)
    const figcaptions = container.querySelectorAll('figcaption');
    expect(figcaptions.length).toBeGreaterThan(0);
    const firstCaptionParagraphs = figcaptions[0].querySelectorAll('p');
    const sourceParagraph = Array.from(firstCaptionParagraphs).find((p) =>
      p.className.includes('text-copy-secondary')
    );
    expect(sourceParagraph).toBeTruthy();

    // Pagination counter uses text-copy-meta and font-mono-ref
    const paginationCounter = screen.getByText(/Showing \d+/i);
    expect(paginationCounter.className).toContain('text-copy-meta');
    expect(paginationCounter.className).toContain('font-mono-ref');
  });

  it('locks ImageComparisonViewer stage width proportionally to height cap and wraps secondary toolbar', async () => {
    const user = userEvent.setup();
    const pair = COMPARISON_PAIRS[0];
    render(
      <ImageComparisonViewer
        selectedPairId={pair.id}
        onSelectPair={vi.fn()}
        onSelectImage={vi.fn()}
        onJumpToMap={vi.fn()}
      />
    );

    const wipeStage = screen.getByTestId('comparison-wipe-stage');
    expect(wipeStage.className).toContain('max-h-[min(58vh,540px)]');
    expect(wipeStage.style.maxWidth).toContain('calc(min(58vh, 540px) *');

    // Consolidated More menu exposes Zoom in without overflowing narrow viewports
    const moreBtn = screen.getByRole('button', { name: /^More$/i });
    const toolbar = moreBtn.closest('div.flex-wrap');
    expect(toolbar).toBeTruthy();
    expect(toolbar?.className).toContain('max-w-full');
    await user.click(moreBtn);
    expect(screen.getByRole('button', { name: /Zoom in/i })).toBeTruthy();
    await user.click(moreBtn);

    // Fade mode also enforces proportional maxWidth
    await user.click(screen.getByRole('button', { name: /^Fade$/i }));
    const fadeStage = screen.getByTestId('comparison-fade-stage');
    expect(fadeStage.className).toContain('max-h-[min(58vh,540px)]');
    expect(fadeStage.style.maxWidth).toContain('calc(min(58vh, 540px) *');

    // Toggle mode also enforces proportional maxWidth
    await user.click(screen.getByRole('button', { name: /^Toggle$/i }));
    const toggleStage = screen.getByTestId('comparison-toggle-stage');
    expect(toggleStage.className).toContain('max-h-[min(58vh,540px)]');
    expect(toggleStage.style.maxWidth).toContain('calc(min(58vh, 540px) *');
  });

  it('supports collapsible CitationList with Escape cascade, PrintMode auto-expand, and 12px badge floor', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <CitationList
        sourceIds={['tna_ir58_valuation', 'epc_962', 'thepotteries_renaming']}
        collapsible
      />
    );

    const toggle = screen.getByTestId('citation-disclosure-toggle');
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(toggle.textContent).toMatch(/3 sources/i);
    expect(screen.queryByRole('button', { name: /Copy citation/i })).toBeNull();

    // Expand citations
    await user.click(toggle);
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(screen.getAllByRole('button', { name: /Copy citation/i }).length).toBe(3);

    // No sub-12px badge typography
    expect(container.innerHTML).not.toContain('text-[10px]');
    expect(container.innerHTML).not.toContain('text-[11px]');

    // Open an access note, then verify first Escape closes the note while keeping panel open
    const noteBtn = screen.getAllByRole('button', { name: /Show verification note/i })[0];
    await user.click(noteBtn);
    expect(noteBtn.getAttribute('aria-expanded')).toBe('true');

    await user.keyboard('{Escape}');
    expect(noteBtn.getAttribute('aria-expanded')).toBe('false');
    expect(toggle.getAttribute('aria-expanded')).toBe('true');

    // Second Escape collapses the disclosure panel
    await user.keyboard('{Escape}');
    expect(toggle.getAttribute('aria-expanded')).toBe('false');

    // PrintMode auto-expands collapsible citations without requiring click
    const printRender = render(
      <PrintModeContext value={true}>
        <CitationList sourceIds={['tna_ir58_valuation', 'epc_962']} collapsible />
      </PrintModeContext>
    );
    expect(
      within(printRender.container).getAllByRole('button', { name: /Copy citation/i }).length
    ).toBe(2);
  });

  it('splits long Overview audit correction prose into structured paragraphs', () => {
    render(<OverviewTab onSelectImage={vi.fn()} />);

    const structuredProse = screen.getByTestId('audit-structured-prose');
    const paragraphs = structuredProse.querySelectorAll('p');
    expect(paragraphs.length).toBeGreaterThanOrEqual(2);
    expect(structuredProse.textContent).toContain('Trent Terrace');
  });

  it('hides duplicate Spyglass pills on mobile, removes floating size bar from canvas, and clamps mobile radii', () => {
    const containerRef = createRef<HTMLDivElement>();
    render(
      <div ref={containerRef} style={{ width: 800, height: 500, position: 'relative' }}>
        <SpyglassLensOverlay
          value={{ x: 50, y: 50, radius: 120 }}
          onCommit={vi.fn()}
          containerRef={containerRef}
          lensLabel="1900 OS 1:2500 (Staffordshire XVIII.3)"
          baseLabel="Modern OSM"
        />
      </div>
    );

    const pills = screen.getByTestId('spyglass-overlay-pills');
    expect(pills.className).toContain('hidden');
    expect(pills.className).toContain('sm:flex');
    expect(pills.className).toContain('left-14');
    expect(pills.className).toContain('right-3');
    expect(pills.className).toContain('flex-wrap');
    expect(pills.innerHTML).not.toContain('truncate');

    // Size controls now live in HistoricMapTab toolbar rather than floating on the canvas
    expect(screen.queryByRole('group', { name: /Spyglass lens size/i })).toBeNull();

    // Mobile presets stay distinct and clear of mobile GPS button / canvas edges
    const mobilePresets = getResponsiveSpyglassPresets(366, 472);
    expect(mobilePresets[0].radius).toBeLessThan(mobilePresets[1].radius);
    expect(mobilePresets[1].radius).toBeLessThan(mobilePresets[2].radius);
    expect(mobilePresets[2].radius).toBeLessThan(120);

    // Desktop presets retain 75 / 120 / 170px defaults
    const desktopPresets = getResponsiveSpyglassPresets(800, 600);
    expect(desktopPresets.map((p) => p.radius)).toEqual([75, 120, 170]);

    // Clamping keeps the 32x32px drag handle inside a 366x472 mobile canvas
    const clamped = clampSpyglassLens({ x: 183, y: 460, radius: 115 }, 366, 472);
    expect(clamped.y + clamped.radius + 22).toBeLessThanOrEqual(472);
  });

  it('enforces a 12px minimum typography floor across all non-test source files and map matching layers', async () => {
    const collectNonTestSourceFiles = (dir: string, out: string[] = []): string[] => {
      for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const full = resolve(dir, entry.name);
        if (entry.isDirectory()) {
          if (entry.name === 'test' || entry.name === '__tests__') continue;
          collectNonTestSourceFiles(full, out);
        } else if (
          /\.(tsx?|css)$/.test(entry.name) &&
          !entry.name.endsWith('.test.ts') &&
          !entry.name.endsWith('.test.tsx')
        ) {
          out.push(full);
        }
      }
      return out;
    };

    const srcRoot = resolve(process.cwd(), 'src');
    const sourceFiles = collectNonTestSourceFiles(srcRoot);
    expect(sourceFiles.length).toBeGreaterThan(20);

    const sub12Patterns = [
      /\btext-\[(?:[0-9]|1[01])(?:\.\d+)?px\]/,
      /font-size\s*:\s*(?:[0-9]|1[01])(?:\.\d+)?px/i,
      /fontSize\s*:\s*['"]?(?:[0-9]|1[01])(?:\.\d+)?px['"]?/,
    ];
    for (const fullPath of sourceFiles) {
      const source = readFileSync(fullPath, 'utf8');
      for (const pattern of sub12Patterns) {
        expect(source, `${fullPath} must not match ${pattern}`).not.toMatch(pattern);
      }
    }

    const user = userEvent.setup();
    render(<HistoricMapTab onSelectImage={vi.fn()} />);
    await user.click(screen.getByRole('button', { name: /More map tools/i }));
    const searchInput = document.getElementById('map-search') as HTMLInputElement;
    expect(searchInput).toBeTruthy();
    await user.type(searchInput, '1900');
    const matchingLayers = await screen.findByTestId('map-matching-layers');
    expect(matchingLayers.innerHTML).not.toContain('text-[10px]');
    expect(matchingLayers.innerHTML).not.toContain('text-[11px]');
  });

  it('supports fade-only mobile scroll strip and readable TimelineTab map typography', () => {
    const stripRender = render(
      <HorizontalScrollStrip mobileControls="fade-only" nudgeLabel="Era filters">
        <button type="button">All Eras</button>
        <button type="button">Victorian</button>
      </HorizontalScrollStrip>
    );

    // Fade-only mobile mode omits flanking scroll buttons on mobile
    expect(stripRender.container.querySelectorAll('button[aria-label^="Scroll"]').length).toBe(0);

    const timelineRender = render(<TimelineTab onSelectImage={vi.fn()} onJumpToMap={vi.fn()} />);
    fireEvent.click(within(timelineRender.container).getByTestId('timeline-full-chronology-btn'));
    const spatialHeading = within(timelineRender.container).getByText(/Era Spatial Context/i);
    expect(spatialHeading.parentElement?.className ?? '').toContain('text-xs');

    // Spatial summary paragraph uses text-base leading-relaxed
    const spatialSection = spatialHeading.closest('section') as HTMLElement;
    const summaryParagraph = spatialSection.querySelector('p.text-base.leading-relaxed');
    expect(summaryParagraph).toBeTruthy();
  });

  it('integrates Sync #11 1845 Bucknall & Bagnall tithe-index sources and caveats with synchronized SOURCES_COUNT', () => {
    const sync11Ids = [
      'pasttrack_42601_tithe_map_1845',
      'staffs_name_index_tithe_1845_ridgway_1305_1321',
      'staffs_name_index_tithe_1845_ridgway_1248',
      'staffs_name_index_tithe_1845_ridgway_1238_1239',
      'staffs_name_index_tithe_1845_stanley_reservoir_153',
    ] as const;

    for (const id of sync11Ids) {
      const source = SOURCES[id];
      expect(source, `Missing Sync #11 source ${id}`).toBeDefined();
      expect(source.sourceTier).toBe('primary');
      if ('url' in source && source.url) {
        expect(source.url).toMatch(/^https:\/\//);
      }
    }

    // Updated existing 1845 tithe source notes B/A/15/420 and Staffordshire Name Indexes
    expect(SOURCES.pasttrack_21355_tithe_1845.accessNote).toContain('B/A/15/420');
    expect(SOURCES.pasttrack_21355_tithe_1845.accessNote).toContain('Staffordshire Name Indexes');
    expect(SOURCES.pasttrack_42601_tithe_map_1845.archiveRef).toContain('B/A/15/62');

    // SOURCES_COUNT stays exactly synchronized with SOURCES keys
    expect(SOURCES_COUNT).toBe(Object.keys(SOURCES).length);
    expect(SOURCES_COUNT).toBeGreaterThanOrEqual(1017);

    // 1845 timeline event cites all 6 tithe sources and records required caveats
    const titheEvent = TIMELINE.find((ev) => ev.id === '1845-tithe-apportionment-finney');
    expect(titheEvent).toBeDefined();
    for (const id of ['pasttrack_21355_tithe_1845', ...sync11Ids]) {
      expect(titheEvent?.sourceIds).toContain(id);
    }
    const detail = titheEvent?.detail ?? '';
    expect(detail).toContain('1305');
    expect(detail).toContain('1310');
    expect(detail).toContain('1318');
    expect(detail).toContain('1248');
    expect(detail).toContain('1238');
    expect(detail).toContain('1239');
    expect(detail).toContain('153');
    expect(detail).toContain('153a');
    expect(detail).toContain('Stanley Reservoir');
    expect(detail).toMatch(/Pool House Farm/i);
    expect(detail).toMatch(/John Smith/i);
    expect(detail).toMatch(/Ivy House Paper Mill/i);

    // archivalRecords.json rec-bucknall-tithe-1845-whites-1851 stays synchronized with Sync #11
    const archivalJson = JSON.parse(
      readFileSync(resolve(process.cwd(), 'src/data/archivalRecords.json'), 'utf8')
    ) as {
      transcriptions: Array<{
        id: string;
        sourceIds: string[];
        transcriptionText: string;
        notes?: string;
      }>;
    };
    const titheRec = archivalJson.transcriptions.find(
      (r) => r.id === 'rec-bucknall-tithe-1845-whites-1851'
    );
    expect(titheRec).toBeDefined();
    expect(titheRec?.sourceIds[0]).toBe('pasttrack_21355_tithe_1845');
    for (const id of sync11Ids) {
      expect(titheRec?.sourceIds).toContain(id);
    }
    expect(titheRec?.transcriptionText).not.toContain('25 KB apportionment transcript');
    expect(titheRec?.transcriptionText).toContain('Past Track 21120');
    expect(titheRec?.transcriptionText).toContain('1305');
    expect(titheRec?.transcriptionText).toContain('1248');
    expect(titheRec?.transcriptionText).toContain('1238');
    expect(titheRec?.transcriptionText).toContain('Stanley Reservoir');
    expect(titheRec?.notes ?? '').toMatch(/Pool House Farm/i);
    expect(titheRec?.notes ?? '').toMatch(/Ivy House Paper Mill/i);
  });
});
