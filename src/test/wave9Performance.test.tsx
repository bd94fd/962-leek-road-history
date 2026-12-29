import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('leaflet', async () => {
  const { createLeafletMockState, createLeafletModuleMock } = await import(
    '../components/HistoricMapTab.testUtils'
  );
  return createLeafletModuleMock(createLeafletMockState());
});

import App from '../App';
import ImageComparisonViewer from '../components/ImageComparisonViewer';
import LightboxModal from '../components/LightboxModal';
import { PrintModeContext } from '../components/PrintModeContext';
import TimelineTab from '../components/TimelineTab';
import { COMPARISON_PAIRS } from '../data/comparisonPairs';
import { GALLERY_ITEMS } from '../data/galleryData';
import { FEATURED_VIDEOS, GALLERY_COUNT, SOURCES_COUNT, VIDEOS_COUNT } from '../data/landingData';
import { LANDMARK_INDEX, LANDMARK_INDEX_BY_ID } from '../data/landmarkIndex';
import { MAP_LANDMARKS } from '../data/mapData';
import { VIDEOS } from '../data/overviewData';
import { SOURCES } from '../data/sources';
import { WALKTHROUGH_SUMMARIES } from '../data/walkthroughsIndex';

const REPO_ROOT = path.resolve(__dirname, '..', '..');

const tempDirs: string[] = [];
function makeTempDir(prefix: string): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  vi.useRealTimers();
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
});

describe('Wave 9 bundle isolation, prerender checks, and media performance', () => {
  it('enforces zero runtime data imports in searchPredicates.ts and zero static archiveSearch imports in lazy tabs', () => {
    const predicatesSrc = fs.readFileSync(
      path.join(REPO_ROOT, 'src', 'utils', 'searchPredicates.ts'),
      'utf8'
    );
    // Strip type-only imports; no runtime import from ../data/ may remain
    const runtimeImportLines = predicatesSrc
      .split('\n')
      .filter((line) => /^\s*import\s+(?!type\b)/.test(line));
    expect(runtimeImportLines.filter((line) => /['"]\.\.\/data\//.test(line))).toEqual([]);

    const tabFiles = [
      'ExploreTab.tsx',
      'TimelineTab.tsx',
      'GalleryView.tsx',
      'HistoricMapTab.tsx',
      'ResidentsTab.tsx',
      'PricesTab.tsx',
      'ChecklistTab.tsx',
    ];
    for (const file of tabFiles) {
      const src = fs.readFileSync(path.join(REPO_ROOT, 'src', 'components', file), 'utf8');
      const staticArchiveSearchImports = src
        .split('\n')
        .filter((line) => /^\s*import\s+(?!type\b).*archiveSearch/.test(line));
      expect(staticArchiveSearchImports, `${file} should import from searchPredicates`).toEqual([]);
    }
  });

  it('maintains 1:1 parity between LANDMARK_INDEX and MAP_LANDMARKS and decouples galleryFilters/TimelineTab from mapData', () => {
    expect(LANDMARK_INDEX).toHaveLength(MAP_LANDMARKS.length);
    const seenHeroFiles = new Set<string>();
    for (let i = 0; i < MAP_LANDMARKS.length; i += 1) {
      const idx = LANDMARK_INDEX[i];
      const full = MAP_LANDMARKS[i];
      expect(idx.id).toBe(full.id);
      expect(idx.shortTitle).toBe(full.shortTitle);
      expect(idx.lat).toBe(full.lat);
      expect(idx.lon).toBe(full.lon);
      expect(idx.imageFile).toBe(full.imageFile);
      expect(idx.secondaryImageFiles).toEqual(full.secondaryImageFiles);
      expect(
        seenHeroFiles.has(idx.imageFile),
        `Duplicate hero imageFile ${idx.imageFile} on ${idx.id}`
      ).toBe(false);
      seenHeroFiles.add(idx.imageFile);
      if (idx.secondaryImageFiles) {
        expect(
          idx.secondaryImageFiles,
          `${idx.id} must not repeat imageFile in secondaryImageFiles`
        ).not.toContain(idx.imageFile);
      }
    }

    const galleryFiltersSrc = fs.readFileSync(
      path.join(REPO_ROOT, 'src', 'utils', 'galleryFilters.ts'),
      'utf8'
    );
    const timelineTabSrc = fs.readFileSync(
      path.join(REPO_ROOT, 'src', 'components', 'TimelineTab.tsx'),
      'utf8'
    );
    expect(galleryFiltersSrc).not.toMatch(/from\s+['"]\.\.\/data\/mapData['"]/);
    expect(timelineTabSrc).not.toMatch(/from\s+['"]\.\.\/data\/mapData['"]/);

    // walkthroughsIndex.ts stays decoupled from landmarkIndex.ts with 1:1 stop parity
    const walkthroughsIndexSrc = fs.readFileSync(
      path.join(REPO_ROOT, 'src', 'data', 'walkthroughsIndex.ts'),
      'utf8'
    );
    expect(walkthroughsIndexSrc).not.toMatch(/from\s+['"]\.\/landmarkIndex['"]/);
    for (const wt of WALKTHROUGH_SUMMARIES) {
      for (const stop of wt.stops) {
        const lm = LANDMARK_INDEX_BY_ID.get(stop.landmarkId);
        expect(lm, `Missing landmark ${stop.landmarkId}`).toBeDefined();
        if (lm) {
          if (wt.kind === 'walking-trail') {
            expect(stop.shortTitle).toBe(lm.shortTitle);
          } else {
            expect(stop.lat).toBe(lm.lat);
            expect(stop.lon).toBe(lm.lon);
          }
        }
      }
    }

    // ExploreTab.tsx does not statically import searchPredicates.ts
    const exploreTabSrc = fs.readFileSync(
      path.join(REPO_ROOT, 'src', 'components', 'ExploreTab.tsx'),
      'utf8'
    );
    const staticSearchPredicateImports = exploreTabSrc
      .split('\n')
      .filter((line) => /^\s*import\s+(?!type\b).*searchPredicates/.test(line));
    expect(staticSearchPredicateImports).toEqual([]);
  });

  it('keeps landingData.ts in sync with overviewData/galleryData and trims App.tsx / corridorCenter.ts eager imports', () => {
    expect(GALLERY_COUNT).toBe(GALLERY_ITEMS.length);
    expect(SOURCES_COUNT).toBe(Object.keys(SOURCES).length);
    expect(VIDEOS_COUNT).toBe(VIDEOS.length);
    expect(FEATURED_VIDEOS).toEqual(VIDEOS.slice(0, 4));

    const corridorSrc = fs.readFileSync(
      path.join(REPO_ROOT, 'src', 'data', 'corridorCenter.ts'),
      'utf8'
    );
    expect(corridorSrc).not.toMatch(/^\s*import\s+.*os(?:Grid|gb)/m);

    const appSrc = fs.readFileSync(path.join(REPO_ROOT, 'src', 'App.tsx'), 'utf8');
    const runtimeAppImports = appSrc
      .split('\n')
      .filter((line) => /^\s*import\s+(?!type\b)/.test(line));
    expect(runtimeAppImports.some((l) => /overviewData/.test(l))).toBe(false);
    expect(runtimeAppImports.some((l) => /HouseSubNav/.test(l))).toBe(false);
    expect(runtimeAppImports.some((l) => /PrintDossierView/.test(l))).toBe(false);

    const archiveSearchSrc = fs.readFileSync(
      path.join(REPO_ROOT, 'src', 'components', 'ArchiveSearch.tsx'),
      'utf8'
    );
    const runtimeSearchImports = archiveSearchSrc
      .split('\n')
      .filter((line) => /^\s*import\s+(?!type\b)/.test(line));
    expect(runtimeSearchImports.some((l) => /ArchiveSearchPopover/.test(l))).toBe(false);
  });

  it('renders zero .font-mono-ref elements on the cold Explore landing view', () => {
    window.history.replaceState(null, '', '/');
    const { container } = render(<App />);
    expect(container.querySelectorAll('.font-mono-ref')).toHaveLength(0);
  });

  it('debounces URL hash replaceState writes on rapid Explore search keystrokes', async () => {
    window.history.replaceState(null, '', '/');
    const replaceSpy = vi.spyOn(window.history, 'replaceState');

    render(<App />);
    const searchInput = await screen.findByLabelText('Search local stories');
    vi.useFakeTimers();
    replaceSpy.mockClear();

    fireEvent.change(searchInput, { target: { value: 'c' } });
    fireEvent.change(searchInput, { target: { value: 'ca' } });
    fireEvent.change(searchInput, { target: { value: 'can' } });
    fireEvent.change(searchInput, { target: { value: 'cana' } });
    fireEvent.change(searchInput, { target: { value: 'canal' } });

    // Not written synchronously on every keystroke
    expect(replaceSpy).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(160);
    });
    expect(replaceSpy).toHaveBeenCalledTimes(1);
    expect(window.location.hash).toContain('q=canal');
    replaceSpy.mockRestore();
  });

  it('gates ImageComparisonViewer print:grid on PrintModeContext and caps TimelineTab lead photos at thumbnail widths', () => {
    const pair = COMPARISON_PAIRS[0];
    const onSelectPair = vi.fn();
    const { container, rerender } = render(
      <PrintModeContext value={false}>
        <ImageComparisonViewer selectedPairId={pair.id} onSelectPair={onSelectPair} />
      </PrintModeContext>
    );
    // Only interactive before/after pictures (2), no hidden print:grid duplicates
    expect(container.querySelectorAll('picture')).toHaveLength(2);

    rerender(
      <PrintModeContext value={true}>
        <ImageComparisonViewer selectedPairId={pair.id} onSelectPair={onSelectPair} />
      </PrintModeContext>
    );
    // Interactive (2) + print:grid (2) = 4 pictures when printing
    expect(container.querySelectorAll('picture')).toHaveLength(4);

    // TimelineTab lead photos use thumbnail mode (max srcset width <= 800w)
    const { container: timelineContainer } = render(
      <TimelineTab onSelectImage={vi.fn()} onJumpToMap={vi.fn()} />
    );
    const fullChronologyBtn = timelineContainer.querySelector(
      '[data-testid="timeline-full-chronology-btn"]'
    ) as HTMLElement | null;
    if (fullChronologyBtn) fireEvent.click(fullChronologyBtn);
    const leadSources = timelineContainer.querySelectorAll(
      'source[sizes="(min-width: 768px) 176px, 92vw"]'
    );
    expect(leadSources.length).toBeGreaterThan(0);
    for (const source of leadSources) {
      const srcset = source.getAttribute('srcset') ?? '';
      const widths = [...srcset.matchAll(/(\d+)w/g)].map((m) => Number(m[1]));
      for (const w of widths) {
        expect(w).toBeLessThanOrEqual(800);
      }
    }
  });

  it('verifies prerendered #root markup and zero inline <script> tags in scripts/check-dist.mjs', async () => {
    const { verifyDistDirectory } = await import(
      pathToFileURL(path.join(REPO_ROOT, 'scripts', 'check-dist.mjs')).href
    );
    const dir = makeTempDir('check-dist-prerender-');
    fs.writeFileSync(path.join(dir, '_headers'), '/*\n  X-Frame-Options: DENY\n', 'utf8');
    fs.mkdirSync(path.join(dir, 'images', 'optimized'), { recursive: true });
    fs.writeFileSync(
      path.join(dir, 'images', 'optimized', 'sample.480w.12345678.avif'),
      'avif',
      'utf8'
    );

    // Empty #root fails when requirePrerender is true
    fs.writeFileSync(
      path.join(dir, 'index.html'),
      '<!doctype html><html><body><div id="root"></div></body></html>',
      'utf8'
    );
    const emptyRes = verifyDistDirectory({
      distDir: dir,
      publicHeadersPath: null,
      requirePrerender: true,
    });
    expect(emptyRes.errors.some((e: string) => /empty #root/i.test(e))).toBe(true);

    // Inline <script> fails CSP check
    fs.writeFileSync(
      path.join(dir, 'index.html'),
      '<!doctype html><html><body><div id="root"><main><picture><img src="/images/optimized/sample.480w.12345678.avif" alt="x"/></picture></main></div><script>window.__INLINE=1</script></body></html>',
      'utf8'
    );
    const inlineScriptRes = verifyDistDirectory({
      distDir: dir,
      publicHeadersPath: null,
      requirePrerender: true,
    });
    expect(inlineScriptRes.errors.some((e: string) => /inline <script>/i.test(e))).toBe(true);

    // Valid prerendered HTML with <picture> and no inline <script> passes
    fs.writeFileSync(
      path.join(dir, 'index.html'),
      '<!doctype html><html><body><div id="root"><main><picture><img src="/images/optimized/sample.480w.12345678.avif" alt="x"/></picture></main></div></body></html>',
      'utf8'
    );
    const okRes = verifyDistDirectory({
      distDir: dir,
      publicHeadersPath: null,
      requirePrerender: true,
    });
    expect(okRes.errors).toEqual([]);
  });

  it('serves full-resolution AVIF in zoomed LightboxModal when avif.full is present', () => {
    const plate = GALLERY_ITEMS[0];
    const plateWithFullAvif = {
      ...plate,
      variant: {
        ...(plate.variant ?? {
          full: '/images/optimized/test.full.12345678.webp',
          width: 2400,
          height: 1600,
        }),
        profile: 'photo' as const,
        avif: {
          ...(plate.variant?.avif ?? {}),
          full: '/images/optimized/test.full.12345678.avif',
        },
      },
    };
    render(
      <LightboxModal item={plateWithFullAvif} items={[plateWithFullAvif]} onClose={vi.fn()} />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Zoom in' }));
    const dialog = screen.getByRole('dialog');
    const avifSource = dialog.querySelector('picture source[type="image/avif"]');
    expect(avifSource?.getAttribute('srcset')).toBe('/images/optimized/test.full.12345678.avif');
  });
});
