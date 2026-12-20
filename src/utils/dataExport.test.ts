// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { CHECKLIST } from '../data/checklistData';
import { COMPARISON_PAIRS } from '../data/comparisonPairs';
import { GALLERY_ITEMS } from '../data/galleryData';
import { SOLD_PRICES_962, TERRACE_EPC_ONLY, TERRACE_SALES } from '../data/pricesData';
import { SOURCES, type SourceRecord } from '../data/sources';
import {
  buildChecklistCsv,
  buildChecklistJson,
  buildCollectionExport,
  buildGalleryCsv,
  buildGalleryJson,
  buildPricesCsv,
  buildPricesJson,
} from './dataExport';

describe('Wave 58 client data export parity (CSV & JSON)', () => {
  it('buildPricesCsv and buildPricesJson include row.epc, sourceIds, and TERRACE_EPC_ONLY rows', () => {
    const csv = buildPricesCsv(TERRACE_SALES, TERRACE_EPC_ONLY);
    const lines = csv.trim().split('\r\n');
    expect(lines[0]).toContain('Floor Area & EPC');
    expect(lines[0]).toContain('EPC Reference');
    expect(lines[0]).toContain('Wall Construction');
    expect(lines[0]).toContain('Source IDs');
    expect(lines).toHaveLength(1 + TERRACE_SALES.length + TERRACE_EPC_ONLY.length);

    const row962 = lines.find((l) => l.startsWith('962,'));
    expect(row962).toBeDefined();
    expect(row962).toContain('EPC');

    const row942 = lines.find((l) => l.startsWith('942,'));
    expect(row942).toBeDefined();
    expect(row942).not.toContain('1004');
    const row1004 = lines.find((l) => l.startsWith('1004,'));
    expect(row1004).toBeDefined();

    const parsed = JSON.parse(
      buildPricesJson(SOLD_PRICES_962, TERRACE_SALES, TERRACE_EPC_ONLY)
    ) as {
      terraceSales: Array<{ houseNo: string; sourceIds?: string[] }>;
      terraceEpcOnly: Array<{ houseNo: string; epc: string }>;
    };
    expect(parsed.terraceEpcOnly.map((r) => r.houseNo)).toEqual(['942', '1004']);
    expect(parsed.terraceSales.some((r) => (r.sourceIds?.length ?? 0) > 0)).toBe(true);
  });

  it('buildChecklistCsv and buildChecklistJson emit sourceIds and neutralize spreadsheet formulas', () => {
    const subset = CHECKLIST.slice(0, 3);
    const notes = { [subset[0].id]: '=CMD("calc")' };
    const csv = buildChecklistCsv(subset, [subset[0].id], notes);
    expect(csv.split('\r\n')[0]).toContain('Source IDs');
    expect(csv).toContain(`"'=CMD(""calc"")"`);

    const parsed = JSON.parse(buildChecklistJson(subset, [subset[0].id], notes)) as {
      items: Array<{ id: string; sourceIds: string[] }>;
    };
    expect(parsed.items).toHaveLength(3);
    expect(Array.isArray(parsed.items[0].sourceIds)).toBe(true);
  });

  it('buildGalleryCsv and buildGalleryJson include sourceId, licenseUrl, and alt', () => {
    const plate = GALLERY_ITEMS.find((item) => item.sourceId && item.licenseUrl && item.alt);
    expect(plate).toBeDefined();
    const subset = plate ? [plate] : GALLERY_ITEMS.slice(0, 1);

    const csv = buildGalleryCsv(subset);
    const header = csv.split('\r\n')[0];
    expect(header).toContain('Alt Text');
    expect(header).toContain('Source ID');
    expect(header).toContain('Licence URL');
    expect(csv).toContain(subset[0].sourceId ?? '');
    expect(csv).toContain(subset[0].licenseUrl ?? '');

    const parsed = JSON.parse(buildGalleryJson(subset)) as {
      plates: Array<{ sourceId: string | null; licenseUrl: string | null; alt: string | null }>;
    };
    expect(parsed.plates[0].sourceId).toBe(subset[0].sourceId ?? null);
    expect(parsed.plates[0].licenseUrl).toBe(subset[0].licenseUrl ?? null);
    expect(parsed.plates[0].alt).toBe(subset[0].alt ?? null);
  });

  it('buildCollectionExport CSV & JSON include Creator, Licence, Access Note, Source ID, licenseUrl, alt, and comparison metadata', () => {
    const plate =
      GALLERY_ITEMS.find((item) => item.sourceId && item.licenseUrl && item.alt) ??
      GALLERY_ITEMS[0];
    const pair =
      COMPARISON_PAIRS.find((p) => p.landmarkId && (p.sourceIds?.length ?? 0) > 0) ??
      COMPARISON_PAIRS[0];
    const allSources = Object.values(SOURCES) as SourceRecord[];
    const source = allSources.find((s) => Boolean(s.accessNote)) ?? allSources[0];

    const csv = buildCollectionExport(
      { plates: [plate], comparisons: [pair], sources: [source] },
      'csv'
    );
    const header = csv.split('\r\n')[0];
    expect(header).toContain('Category');
    expect(header).toContain('Alt Text');
    expect(header).toContain('Creator');
    expect(header).toContain('Licence');
    expect(header).toContain('Licence URL');
    expect(header).toContain('Access Note');
    expect(header).toContain('Source ID');
    expect(header).toContain('Short Label');
    expect(header).toContain('Before File');
    expect(header).toContain('After File');
    expect(header).toContain('Landmark ID');
    expect(header).toContain('Alternates');
    expect(csv).toContain(plate.sourceId ?? '');
    expect(csv).toContain(source.accessNote ?? '');

    const parsed = JSON.parse(
      buildCollectionExport({ plates: [plate], comparisons: [pair], sources: [source] }, 'json')
    ) as {
      plates: Array<{ sourceId: string | null; licenseUrl: string | null; alt: string | null }>;
      comparisons: Array<{
        shortLabel: string | null;
        landmarkId: string | null;
        sourceIds: string[];
        alternates: unknown;
      }>;
    };
    expect(parsed.plates[0].sourceId).toBe(plate.sourceId ?? null);
    expect(parsed.plates[0].licenseUrl).toBe(plate.licenseUrl ?? null);
    expect(parsed.plates[0].alt).toBe(plate.alt ?? null);
    expect(parsed.comparisons[0].shortLabel).toBe(pair.shortLabel ?? null);
    expect(parsed.comparisons[0].landmarkId).toBe(pair.landmarkId ?? null);
    expect(parsed.comparisons[0].sourceIds).toEqual(pair.sourceIds ?? []);
    expect(parsed.comparisons[0]).toHaveProperty('alternates');
  });

  it('Wave 91: includes SOLD_PRICES_962 + Is Target in CSV, linkageScope in gallery/collection, story/landmark sourceIds, and citationFormat-aligned comparison BibTeX/RIS', () => {
    const csvWithTarget = buildPricesCsv(TERRACE_SALES, TERRACE_EPC_ONLY, SOLD_PRICES_962);
    const lines = csvWithTarget.trim().split('\r\n');
    expect(lines[0]).toContain('Is Target');
    expect(lines).toHaveLength(
      1 + SOLD_PRICES_962.length + TERRACE_SALES.length + TERRACE_EPC_ONLY.length
    );
    expect(lines[1]).toMatch(/^962,.*,Yes$/);

    const scopedPlate =
      GALLERY_ITEMS.find((item) => Boolean(item.linkageScope)) ?? GALLERY_ITEMS[0];
    expect(buildGalleryCsv([scopedPlate]).split('\r\n')[0]).toContain('Linkage Scope');
    const galleryJson = JSON.parse(buildGalleryJson([scopedPlate])) as {
      plates: Array<{ linkageScope: string | null }>;
    };
    expect(galleryJson.plates[0].linkageScope).toBe(scopedPlate.linkageScope ?? null);

    const pair = COMPARISON_PAIRS[0];
    const storyItem = {
      id: 'story-test',
      title: 'Test Story',
      era: 'Victorian',
      hook: 'Test hook',
      landmarkId: 'leek-road-962',
      landmarkTitle: '962 Leek Road',
      sourceIds: ['epc_962', 'hmlr_price_paid'],
    };
    const landmarkItem = {
      id: 'leek-road-962',
      title: '962 Leek Road (Trent Terrace)',
      era: 'c. 1898–2026',
      gridRef: 'SJ 898 477',
      lat: 53.02656,
      lon: -2.15276,
      summary: 'Target terrace house.',
      sourceIds: ['epc_962'],
    };
    const colCsv = buildCollectionExport(
      {
        plates: [scopedPlate],
        comparisons: [pair],
        sources: [],
        stories: [storyItem],
        landmarks: [landmarkItem],
      },
      'csv'
    );
    expect(colCsv.split('\r\n')[0]).toContain('Linkage Scope');
    expect(colCsv).toContain('epc_962; hmlr_price_paid');

    const colBib = buildCollectionExport({ plates: [], comparisons: [pair], sources: [] }, 'bib');
    expect(colBib).toContain(`@misc{cmp_`);
    expect(colBib).toContain('author = {962 Leek Road');
    expect(colBib).toContain('url = {');

    const colRis = buildCollectionExport({ plates: [], comparisons: [pair], sources: [] }, 'ris');
    expect(colRis).toContain('TY  - COMP');
    expect(colRis).toContain('UR  - ');
  });
});
