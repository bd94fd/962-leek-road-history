// @vitest-environment node
import { describe, expect, it } from 'vitest';
import archivalRecords from '../data/archivalRecords.json';
import imageManifest from '../data/imageManifest.json';
import { GALLERY_COUNT as LANDING_GALLERY_COUNT, SOURCES_COUNT } from '../data/landingData';
import { LANDMARK_INDEX } from '../data/landmarkIndex';
import { GALLERY_COUNT as OVERVIEW_GALLERY_COUNT } from '../data/overviewData';
import pastTrackSources from '../data/pastTrackSources.json';
import secondaryLeads from '../data/secondaryLeads.json';
import { SOURCES } from '../data/sources';
import { NATIONAL_SOURCES } from '../data/sourcesNational';
import { STORY_INLINE_PHOTOS } from '../data/storyNarrativePolish';

describe('Notion Sync #57 (TNA HO 198 leads & Commons negative control) and 116-photo ingestion', () => {
  it('registers all 7 verified TNA HO 198 Bomb Census catalogue leads as uninspected Kew leads', () => {
    const expectedIds = [
      ['tna_ho198_62_bomb_census_stoke_1940_1945', 'C4285225'],
      ['tna_ho198_63_bomb_census_stoke_1942', 'C4285226'],
      ['tna_ho198_96_bomb_census_stoke_1940_1945', 'C4285259'],
      ['tna_ho198_224_bomb_census_stoke_1940_1945', 'C4285387'],
      ['tna_ho198_236_bomb_census_stoke_1940_1945', 'C4285399'],
      ['tna_ho198_243_bomb_census_stoke_1940_1945', 'C4285406'],
      ['tna_ho198_247_bomb_census_stoke_1940_1945', 'C4285410'],
    ] as const;

    for (const [id, cRef] of expectedIds) {
      const src = NATIONAL_SOURCES[id];
      expect(src, `missing NATIONAL_SOURCES.${id}`).toBeDefined();
      expect(src.url).toBe(`https://discovery.nationalarchives.gov.uk/details/r/${cRef}`);
      expect(src.label.toLowerCase()).toContain('uninspected kew catalogue lead');
    }

    const rec = archivalRecords.transcriptions.find(
      (r) => r.id === 'rec-sync57-tna-ho198-bomb-census-leads'
    );
    expect(rec).toBeDefined();
    expect(rec?.sourceIds).toContain('tna_ho192_944_stoke_air_raid_1942');
    expect(rec?.transcriptionText?.toLowerCase()).toContain('not digitised online');
    expect(rec?.transcriptionText?.toLowerCase()).toContain('no street-level bomb damage');
  });

  it('logs the exhaustive 74-file Wikimedia Commons Category:Bucknall, Staffordshire negative control', () => {
    const lead = secondaryLeads.leads.find(
      (l) => l.id === 'lead_sync57_commons_bucknall_negative_control'
    );
    expect(lead).toBeDefined();
    expect(lead?.evidenceConfidence).toBe('unconfirmed');
    expect(lead?.verificationStatus).toBe('rejected');
    expect(lead?.claims.join(' ')).toContain('74 files');
    expect(lead?.claims.join(' ')).toContain('0 photographs');
  });

  it('maintains cross-file count parity and minimum bounds across manifest, Past Track catalog, and landing/overview constants', () => {
    expect(imageManifest.length).toBeGreaterThanOrEqual(2522);
    expect(OVERVIEW_GALLERY_COUNT).toBe(imageManifest.length);
    expect(LANDING_GALLERY_COUNT).toBe(imageManifest.length);
    expect(pastTrackSources.length).toBeGreaterThanOrEqual(672);
    expect(Object.keys(SOURCES).length).toBe(SOURCES_COUNT);
  });

  it('preserves exact photographic capture dates on flagged capture-date traps', () => {
    const byArchiveRef = new Map(imageManifest.map((item) => [item.archiveRef, item]));
    expect(byArchiveRef.get('Past Track 33446')?.date).toBe('1956');
    expect(byArchiveRef.get('Past Track 25657')?.date).toBe('1987–1990');
    expect(byArchiveRef.get('Past Track 5456')?.date).toBe('1960');
    expect(byArchiveRef.get('Past Track 23615')?.date).toBe('June 1949');
    expect(byArchiveRef.get('Past Track 38322')?.date).toBe('1972');
    expect(byArchiveRef.get('Past Track 38270')?.date).toBe('October 1963');
  });

  it('keeps all 9 wider-Potteries unpinned plates out of LANDMARK_INDEX and STORY_INLINE_PHOTOS', () => {
    const widerRefs = [
      'Past Track 35362',
      'Past Track 35476',
      'Past Track 33656',
      'Past Track 38682',
      'Past Track 38497',
      'Past Track 38762',
      'ThePotteries.org loop_line/burslem_2.htm (burslem_front.jpg)',
      'ThePotteries.org loop_line/burslem_3.htm (burslem_side.jpg)',
      'ThePotteries.org loop_line/burslem_3.htm (burslem_1960s.jpg)',
    ];
    const pinnedFiles = new Set(
      LANDMARK_INDEX.flatMap((lm) => [lm.imageFile, ...(lm.secondaryImageFiles ?? [])])
    );
    const inlineFiles = new Set(
      Object.values(STORY_INLINE_PHOTOS).flatMap((cues) => cues.map((c) => c.file))
    );

    for (const ref of widerRefs) {
      const item = imageManifest.find((e) => e.archiveRef === ref);
      expect(item, `missing ${ref}`).toBeDefined();
      expect(item?.linkageScope).toBe('wider_potteries_unpinned');
      expect('mapCoords' in (item ?? {})).toBe(false);
      expect(pinnedFiles.has(item?.file ?? '')).toBe(false);
      expect(inlineFiles.has(item?.file ?? '')).toBe(false);
    }
  });
});
