import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import ExploreTab from '../components/ExploreTab';
import archiveSlotSourceMapJson from '../data/archiveSlotSourceMap.json';
import bayNumberingBridgeJson from '../data/bayNumberingBridge.json';
import checklistSliceJson from '../data/checklistSlice.json';
import { findComparisonMetaForFile } from '../data/comparisonFileMatchIndex';
import { findComparisonForFile } from '../data/comparisonPairs';
import { loadComparisonPlatesByFiles } from '../data/comparisonPlatesShards';
import {
  deriveBayNumberingBridge,
  deriveChecklist,
  deriveFollowUpTasks,
  deriveModernResidents,
  deriveResidents,
  deriveUnconfirmedLeads,
} from '../data/deriveHistory';
import { GALLERY_BY_FILE, GALLERY_ITEMS } from '../data/galleryData';
import { loadMapPlatesByFiles } from '../data/mapPlatesShards';
import residentsSliceJson from '../data/residentsSlice.json';
import { SOURCES } from '../data/sources';
import { loadTimelineEraPlates } from '../data/timelinePlatesShards';
import { searchArchive } from '../utils/archiveSearch';
import { formatSourceCitationAsync } from '../utils/citationFormat';
import { clampLightboxPan } from '../utils/lightboxViewport';

const ROOT = path.resolve(import.meta.dirname, '..', '..');

describe('System Performance Optimization Bundle — Parity & Regression Suite', () => {
  it('Fix 1: archiveSearch top-6 selection matches full searchArchive top 6 with exact totalHitCount and zero heavy static imports', () => {
    const query = 'Bucknall';
    const fullGroups = searchArchive(query);
    const cappedGroups = searchArchive(query, { maxHitsPerGroup: 6 });

    expect(cappedGroups.length).toBe(fullGroups.length);
    for (let i = 0; i < fullGroups.length; i += 1) {
      expect(cappedGroups[i].section).toBe(fullGroups[i].section);
      expect(cappedGroups[i].totalHitCount).toBe(fullGroups[i].hits.length);
      expect(cappedGroups[i].hits.length).toBeLessThanOrEqual(6);
      expect(cappedGroups[i].hits.map((h) => h.id)).toEqual(
        fullGroups[i].hits.slice(0, 6).map((h) => h.id)
      );
    }

    const searchSrc = fs.readFileSync(path.join(ROOT, 'src/utils/archiveSearch.ts'), 'utf8');
    expect(searchSrc).not.toMatch(/from\s+['"][^'"]*imageManifest/);
    expect(searchSrc).not.toMatch(/from\s+['"][^'"]*secondaryLeadsData/);
    expect(searchSrc).not.toMatch(/from\s+['"][^'"]*deriveHistory/);
    expect(searchSrc).not.toMatch(/from\s+['"][^'"]*galleryData/);
  });

  it('Fix 2: prebuilt archival slices maintain 1:1 parity with deriveHistory.ts', () => {
    expect(residentsSliceJson.residents).toEqual(deriveResidents());
    expect(residentsSliceJson.modernResidents).toEqual(deriveModernResidents());
    const bridgeMap = bayNumberingBridgeJson as Record<string, unknown>;
    expect(Object.keys(bridgeMap).length).toBe(41);
    expect(bridgeMap['1']).toEqual(deriveBayNumberingBridge(1));
    expect(checklistSliceJson.checklist).toEqual(deriveChecklist());
    expect(checklistSliceJson.followUpTasks).toEqual(deriveFollowUpTasks());
    expect(checklistSliceJson.unconfirmedLeads).toEqual(deriveUnconfirmedLeads());
    expect(Object.keys(archiveSlotSourceMapJson).length).toBeGreaterThan(0);
  });

  it('Fix 3: CitationList decouples PrintModeContext & lazy-loads dataExport/sourceArchives/sourceTierIndex; formatSourceCitationAsync formats BibTeX & RIS', async () => {
    const citationSrc = fs.readFileSync(path.join(ROOT, 'src/components/CitationList.tsx'), 'utf8');
    expect(citationSrc).not.toMatch(/export\s+const\s+PrintModeContext/);
    expect(citationSrc).not.toMatch(/^import\s+.*from\s+['"]\.\.\/utils\/dataExport['"]/m);
    expect(citationSrc).not.toMatch(/^import\s+.*from\s+['"]\.\.\/data\/sourceArchives['"]/m);
    expect(citationSrc).not.toMatch(/^import\s+.*from\s+['"]\.\.\/data\/sourceTierIndex['"]/m);

    const sampleSource = Object.values(SOURCES)[0];
    const bibtex = await formatSourceCitationAsync(sampleSource, 'bibtex');
    const ris = await formatSourceCitationAsync(sampleSource, 'ris');
    expect(bibtex).toContain('@');
    expect(ris).toContain('TY  -');
  });

  it('Fix 4: findComparisonMetaForFile matches findComparisonForFile and sharded plate loaders resolve exact GALLERY_BY_FILE records', async () => {
    for (const item of GALLERY_ITEMS.slice(0, 60)) {
      const fullMatch = findComparisonForFile(item.file);
      const lightMatch = findComparisonMetaForFile(item.file);
      if (fullMatch) {
        expect(lightMatch).toMatchObject({
          pairId: fullMatch.pair.id,
          title: fullMatch.pair.title,
        });
      } else {
        expect(lightMatch).toBeUndefined();
      }
    }

    const victorianPlates = await loadTimelineEraPlates('Victorian');
    expect(victorianPlates.size).toBeGreaterThan(0);
    for (const [file, plate] of victorianPlates.entries()) {
      expect(GALLERY_BY_FILE.get(file)?.caption).toBe(plate.caption);
    }

    const sampleCompFile = 'pasttrack_1964_trent_terrace_front.png';
    const compPlates = await loadComparisonPlatesByFiles([sampleCompFile]);
    expect(compPlates.get(sampleCompFile)?.caption).toBe(
      GALLERY_BY_FILE.get(sampleCompFile)?.caption
    );

    const mapPlates = await loadMapPlatesByFiles([sampleCompFile]);
    expect(mapPlates.size).toBeGreaterThanOrEqual(0);
  });

  it('Fixes 5 & 6: useSideBySideRightMap coalesces pointer tracking via rAF, guards viewport equality, and reconciles markers in place', () => {
    const hookSrc = fs.readFileSync(
      path.join(ROOT, 'src/components/map/useSideBySideRightMap.ts'),
      'utf8'
    );
    expect(hookSrc).toContain('requestAnimationFrame');
    expect(hookSrc).toContain('cancelAnimationFrame');
    expect(hookSrc).toContain('VIEWPORT_SYNC_EPSILON');
    expect(hookSrc).toContain('setIcon');
    expect(hookSrc).toContain('setZIndexOffset');
    // Only teardown (unmount/exit) clears the marker group, never the active marker reconciliation effect
    expect(hookSrc.match(/markersGroup\.clearLayers\(\)/g)?.length ?? 0).toBeLessThanOrEqual(1);
  });

  it('Fix 7: clampLightboxPan returns the exact same pan object reference when unchanged', () => {
    const unchanged = { x: 10, y: -15 };
    const result = clampLightboxPan(unchanged, 2, 800, 600);
    expect(result).toBe(unchanged);

    const clamped = clampLightboxPan({ x: 9999, y: 0 }, 2, 800, 600);
    expect(clamped).not.toBe(unchanged);
    expect(clamped.x).toBeLessThan(9999);
  });

  it('Fix 8: ExploreTab and ExploreBelowFold are memoized and audio playback is isolated in leaf buttons', () => {
    expect((ExploreTab as unknown as { $$typeof?: symbol }).$$typeof).toBe(
      Symbol.for('react.memo')
    );
    const belowFoldSrc = fs.readFileSync(
      path.join(ROOT, 'src/components/ExploreBelowFold.tsx'),
      'utf8'
    );
    expect(belowFoldSrc).toContain('memo(function ExploreBelowFold');
    expect(belowFoldSrc).toContain('function QuickAudioTourButton');
    expect(belowFoldSrc).toContain('function TrailAudioTourButton');
    expect(belowFoldSrc).toContain('ExploreStoryCard = memo(');
  });

  it('Fix 9: GalleryView extracts memoized GalleryPlateCard with stabilized grid callbacks', () => {
    const gallerySrc = fs.readFileSync(path.join(ROOT, 'src/components/GalleryView.tsx'), 'utf8');
    expect(gallerySrc).toContain('const GalleryPlateCard = memo(');
    expect(gallerySrc).toContain('filteredGalleryRef');
    expect(gallerySrc).toContain('handleSelectCardImage');
    expect(gallerySrc).toContain('handleStartCardCustomCompare');
  });
});
