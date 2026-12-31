import { describe, expect, it } from 'vitest';
import archivalRecords from '../data/archivalRecords.json';
import { SOURCES_COUNT } from '../data/landingData';
import { LOCAL_STORIES } from '../data/localStories';
import { SOURCES } from '../data/sources';
import { TIMELINE } from '../data/timelineData';

const BUILDER_1920_URL =
  'https://archive.org/details/sim_building-uk_1920-01-09_118_4014/page/n32/mode/1up';
const BUILDER_1920_VERBATIM =
  'NO DATE. — Hanley. — Sale by Private Tender by Order of the Disposal Board, Ministry of Munitions surplus chlorine gas cylinders, also welded steel gas tanks laying at Cylinder Depot, Abbey-road, Hanley, Staffs.';

const GOODWIN_SOURCE_ID = 'ia_wellcome_b31684981_haywood_hospital_1938_goodwin' as const;
const GOODWIN_URL = 'https://archive.org/details/b31684981/page/n43/mode/1up';
const GOODWIN_VERBATIM = 'Goodwin, Miss, 80 Abbey Road, Hanley .. .. £2 2s 0d';

describe('Notion Sync #137 — 1920 Cylinder Depot Citation Correction & 1938 Miss Goodwin Abbey Road Record', () => {
  it('corrects ia_builder_1920_cylinder_depot to printed p. 71 (leaf n32) with visually verified verbatim notice', () => {
    const src = SOURCES.ia_builder_1920_cylinder_depot;
    expect(src).toBeDefined();
    expect(src.url).toBe(BUILDER_1920_URL);
    expect(src.url).not.toContain('/page/32/');
    expect(src.archiveRef).toContain('printed p. 71');
    expect(src.archiveRef).toContain('leaf n32');
    expect(src.archiveRef).toContain('Auction Sales, Tenders, &c.');
    expect(src.accessNote).toContain(BUILDER_1920_VERBATIM);

    const timelineEntry = TIMELINE.find((e) => e.id === '1917-wwi-gas-cylinder-depot');
    expect(timelineEntry).toBeDefined();
    expect(timelineEntry?.detail).toContain('printed p. 71 / leaf n32');
    expect(timelineEntry?.detail).not.toContain('p. 32');
    expect(timelineEntry?.detail).toContain('chlorine gas cylinders');
    expect(timelineEntry?.detail).toContain('welded steel gas tanks');

    const archiveRec = archivalRecords.transcriptions.find(
      (r) => r.id === 'rec-wwi-cylinder-depot-trade-journals-1919-1920'
    );
    expect(archiveRec).toBeDefined();
    expect(archiveRec?.sourceIds).toContain('ia_builder_1920_cylinder_depot');
    expect(archiveRec?.transcriptionText).toContain(BUILDER_1920_VERBATIM);
  });

  it('enriches secret-wwi-gas-depot prose with Disposal Board private tender, chlorine gas cylinders, and welded steel gas tanks', () => {
    const story = LOCAL_STORIES.find((s) => s.id === 'secret-wwi-gas-depot');
    expect(story).toBeDefined();
    expect(story?.paragraphs).toHaveLength(10);
    const prose = story?.paragraphs.join(' ') ?? '';
    expect(prose).toContain('Ministry of Munitions Disposal Board');
    expect(prose).toContain('private tender');
    expect(prose).toContain('chlorine gas cylinders');
    expect(prose).toContain('welded steel gas tanks');
  });

  it('registers the 1938 Miss Goodwin Haywood Hospital donor record strictly as a wider Abbey Road corridor record', () => {
    const src = SOURCES[GOODWIN_SOURCE_ID];
    expect(src).toBeDefined();
    expect(src.url).toBe(GOODWIN_URL);
    expect(src.sourceTier).toBe('primary');
    expect(src.archiveRef).toContain('b31684981');
    expect(src.archiveRef).toContain('printed p. 36');
    expect(src.archiveRef).toContain('leaf n43');
    expect(src.accessNote).toContain(GOODWIN_VERBATIM);
    expect(src.accessNote).toMatch(/separate numbering schemes/i);
    expect(src.accessNote).toMatch(/zero claim of any link to 962 Leek Road/i);

    expect(Object.keys(SOURCES).length).toBe(SOURCES_COUNT);
    expect(SOURCES_COUNT).toBeGreaterThanOrEqual(6200);

    const rec = archivalRecords.transcriptions.find(
      (r) => r.id === 'rec-wellcome-1938-haywood-hospital-goodwin-80-abbey-road'
    );
    expect(rec).toBeDefined();
    expect(rec?.transcriptionStatus).toBe('verified');
    expect(rec?.evidenceConfidence).toBe('verified');
    expect(rec?.sourceUrl).toBe(GOODWIN_URL);
    expect(rec?.sourceIds).toContain(GOODWIN_SOURCE_ID);
    expect(rec?.transcriptionText).toContain(GOODWIN_VERBATIM);
    expect(rec?.transcriptionText).toContain('W. Emmett of Wolstanton');
    expect(rec?.transcriptionText).toContain('Mr. H. Gaskell of Burslem');
    expect(rec?.notes).toMatch(/not mapped to Trent Terrace bay 13/i);
    expect(rec?.notes).toMatch(/zero claim of any link to 962 Leek Road/i);
  });
});
