// @vitest-environment node
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import archivalRecords from '../data/archivalRecords.json';
import { mapArchivalCatalogueRows, mapStatutoryHeritageRows } from '../data/hfDatasetMappers';
import { LANDMARK_INDEX } from '../data/landmarkIndex';
import { LOCAL_STORIES } from '../data/localStories';
import { STORY_SUMMARY_BASES } from '../data/localStoriesIndex';
import { LOCAL_MAP_PLATES, STATUTORY_HERITAGE_RECORDS } from '../data/mapData';
import { SOURCES } from '../data/sources';
import { TIMELINE } from '../data/timelineData';
import { TIMELINE_SPATIAL_LAYERS } from '../data/timelineSpatialLayers';
import { TIMELINE_ERAS } from '../data/types';

describe('Wave 48 — Historical Research Quality Guardrails', () => {
  it('removes 1975 personal bankruptcy Issue 46732 and blocks it in ingestion-gate', async () => {
    // @ts-expect-error -- untyped ESM helper module in scripts/lib
    const gate = await import('../../scripts/lib/ingestion-gate.mjs');
    expect('london_gazette_1975_tanners_rd_23' in SOURCES).toBe(false);
    expect(
      gate.isExcludedBankruptcyReference(
        'https://www.thegazette.co.uk/London/issue/46732/page/14011'
      )
    ).toBe(true);
    expect(gate.isExcludedBankruptcyReference("Receiving Order on Debtor's Petition")).toBe(true);
    expect(
      gate.isExcludedBankruptcyReference('Bucknall Saw Mills Ltd members voluntary winding-up')
    ).toBe(false);

    const check = gate.validateCandidateTranscription({
      id: 'rec-test-bankruptcy',
      recordType: 'archive_slot',
      repositoryCode: 'GAZETTE',
      archiveReference: 'Issue 46732',
      transcriptionStatus: 'verified',
      evidenceConfidence: 'verified',
      sourceCitation: 'London Gazette Issue 46732',
      sourceUrl: 'https://www.thegazette.co.uk/London/issue/46732/page/14011',
      transcriptionText: 'Receiving Order at 23 Tanners Road',
    });
    expect(check.valid).toBe(false);
  });

  it('re-geocodes Bucknall Hospital, Holdcroft Road, and decouples 5 off-pin NHLE listings', () => {
    const hospital = LANDMARK_INDEX.find((lm) => lm.id === 'bucknall-hospital');
    expect(hospital).toBeDefined();
    if (!hospital) throw new Error('Expected bucknall-hospital landmark');
    expect(hospital.lat).toBeCloseTo(53.0285, 4);
    expect(hospital.lon).toBeCloseTo(-2.13518, 4);

    const [[s, w], [n, e]] = LOCAL_MAP_PLATES['bucknall-hospital-1902'].bounds;
    expect(hospital.lat).toBeGreaterThanOrEqual(s);
    expect(hospital.lat).toBeLessThanOrEqual(n);
    expect(hospital.lon).toBeGreaterThanOrEqual(w);
    expect(hospital.lon).toBeLessThanOrEqual(e);

    const holdcroft = LANDMARK_INDEX.find((lm) => lm.id === 'holdcroft-road-1964');
    expect(holdcroft?.lat).toBeCloseTo(53.0309, 4);
    expect(holdcroft?.lon).toBeCloseTo(-2.1355, 4);

    const decoupledIds = ['nhle-1119707', 'nhle-1290918', 'nhle-1291067', 'nhle-1297963'];
    for (const id of decoupledIds) {
      const rec = STATUTORY_HERITAGE_RECORDS.find((r) => r.id === id);
      expect(rec).toBeDefined();
      expect(rec?.landmarkId).toBeUndefined();
      expect(rec?.distanceNote).toBe('Within 1.5 km of Leek Road, Bucknall');
    }
    const allSaints = STATUTORY_HERITAGE_RECORDS.find((r) => r.id === 'nhle-1245925');
    expect(allSaints?.landmarkId).toBe('all-saints-church-joiners-square');

    const mappedRows = mapStatutoryHeritageRows(STATUTORY_HERITAGE_RECORDS);
    const decoupledRow = mappedRows.find((r) => r.id === 'nhle-1119707');
    expect(decoupledRow?.landmark_id).toBeNull();
  });

  it('quarantines Past Track 21120 etymology in archivalRecords and excludes it from HF catalogue export', () => {
    const etymology = archivalRecords.transcriptions.find(
      (r) => r.id === 'rec-anglo-saxon-bucknall-etymology'
    );
    expect(etymology?.recordType).toBe('unconfirmed_lead');
    expect(etymology?.evidenceConfidence).toBe('unconfirmed');

    const rows = mapArchivalCatalogueRows(
      archivalRecords as unknown as Parameters<typeof mapArchivalCatalogueRows>[0]
    );
    expect(rows.some((r) => r.source_url?.includes('ResourceID=21120'))).toBe(false);
  });

  it('adds Tudor & Stuart era, fixes timeline factual details, and aligns local story dates & primary sources', () => {
    expect(TIMELINE_ERAS).toContain('Tudor & Stuart');
    expect(TIMELINE_SPATIAL_LAYERS['Tudor & Stuart']).toBeDefined();
    expect(TIMELINE_SPATIAL_LAYERS.Medieval.heading).toContain('1066–1485');

    for (const id of [
      '1537-hulton-abbey-dissolution-aston',
      '1556-bucknall-water-mills',
      '1570-trent-hay-farm',
      '1672-abbey-hulton-feoffment-land-tax',
    ]) {
      expect(TIMELINE.find((e) => e.id === id)?.era).toBe('Tudor & Stuart');
    }
    expect(TIMELINE.find((e) => e.id === '1917-abbey-road-deeds-liquidation')?.era).toBe(
      'Edwardian & WWI'
    );
    expect(TIMELINE.find((e) => e.id === '1946-timmis-obe')?.detail).toContain('p. 3124');
    expect(TIMELINE.find((e) => e.id === '1923-george-henry-dutton-81')?.detail).toContain(
      'formerly carrying on business as a Grocer at 81, Trent-terrace, Hanley'
    );
    expect(
      TIMELINE.find((e) => e.id === '1813-turnpike-trust-bridge-directories')?.detail
    ).toContain('Hanley & Bucknall Turnpike Trust survive for 1822–1875');

    expect(STORY_SUMMARY_BASES.find((s) => s.id === 'coal-miners-under-bucknall')?.era).toBe(
      '1649–1939'
    );
    expect(STORY_SUMMARY_BASES.find((s) => s.id === 'turnpike-road-and-buses')?.era).toBe(
      '1771–1979'
    );
    const foundryStory = LOCAL_STORIES.find((s) => s.id === 'glowing-steel-ivy-house-foundry');
    expect(foundryStory?.sourceIds).toContain('pasttrack_38578');
    expect(foundryStory?.sourceIds).toContain('bfa_epw036110');
  });

  it('reclassifies modern Geograph/Commons photos and secondary sites out of primary tier', () => {
    expect(SOURCES.open_domesday_bucknall.sourceTier).toBe('secondary');
    expect(SOURCES.thepotteries_goodwin.sourceTier).toBe('secondary');
    expect(SOURCES.commons_goodwin_foundry_2007.sourceTier).toBe('secondary');
    // Genuine pre-2000 archival scans on Commons remain primary
    expect(SOURCES.commons_wellcome_v0047600.sourceTier).toBe('primary');

    // link-allowlist.json no longer skips thegazette.co.uk
    const allowlist = JSON.parse(
      fs.readFileSync(path.resolve(process.cwd(), 'scripts/link-allowlist.json'), 'utf8')
    );
    expect(allowlist.domains.some((d: { domain: string }) => d.domain === 'thegazette.co.uk')).toBe(
      false
    );
  });
});
