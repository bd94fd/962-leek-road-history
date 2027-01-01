import { describe, expect, it } from 'vitest';
import archivalRecords from '../data/archivalRecords.json';
import audioNarrationScripts from '../data/audioNarrationScripts.json';
import { SOURCES_COUNT } from '../data/landingData';
import { LOCAL_STORIES } from '../data/localStories';
import { SOURCES } from '../data/sources';

const TRACK_1_SOURCE_IDS = [
  'sro_d4452_1_29_1_6_moss_simpson_birches_head_1894_1915',
  'sro_d4452_1_29_1_9_moss_simpson_hanley_enfranchisement_1897',
  'ba_ms917_1729_homer_whitfield_conveyance_1878',
] as const;

const TRACK_2_STORY_SOURCES = {
  'northwood-park-schools-and-loop-line': [
    'tna_rail532_119_potteries_loop_line_contract_1870',
    'tna_ylan_20_potteries_loop_line_plans_1865',
    'sca_sd4842_22_potteries_loop_line_deeds_1871_1946',
  ],
  'hardmans-tar-works-milton-works': [
    'sro_d3272_1_19_1_1_11_milton_farm_hardman_1839_1877',
    'ba_ms917_2780_milton_ironstone_caldon_canal_1924',
    'tna_rail1019_15_37_caldon_bill_objections_1796',
    'tna_rail1019_15_42_chester_canal_case_1797',
  ],
  'shelton-bar-ironworks-and-corridor-industry': [
    'ba_ms4000_6_1_73a_shelton_bar_tapes_1973',
    'hansard_1975_02_19_lords_shelton_bar_beswick',
    'hansard_1976_01_19_commons_shelton_bar_arc_furnaces',
  ],
  'eastwood-emma-bridgewater-pottery': [
    'sro_d1798_565_4_eastwood_meadow_deeds_1874',
    'tna_bt50_417_371386_taylor_tunnicliffe_1901',
    'tna_bt50_422_373472_taylor_tunnicliffe_1901',
  ],
  'botteslow-manor-brook-house': [
    'tna_c1_992_26_goodwyn_v_wyttemore_1538_1544',
    'sro_d4452_1_14_1_2_apedale_bucknall_manors_1588',
    'sro_d1229_1_3_31_machin_burslem_settlement_1672',
    'sro_d1798_590_16_cole_a_moore_house_1717',
    'sca_sd4842_12_1_19_botteslow_manor_fine_1807',
  ],
} as const;

describe('1 Jan 2027 primary archive sweep (Loop jIl-rDrSUyc)', () => {
  it('registers all 21 net-new verified primary archive sources and keeps SOURCES_COUNT synced', () => {
    const allNewIds = [...TRACK_1_SOURCE_IDS, ...Object.values(TRACK_2_STORY_SOURCES).flat()];
    expect(allNewIds).toHaveLength(21);
    for (const id of allNewIds) {
      const record = SOURCES[id];
      expect(record, `missing source ${id}`).toBeDefined();
      expect(record.url).toMatch(/^https:\/\//);
    }
    expect(Object.keys(SOURCES)).toHaveLength(SOURCES_COUNT);
    expect(SOURCES_COUNT).toBeGreaterThanOrEqual(6271);
  });

  it('records completion of the remote D4452/1/29/1 and D4452/1 catalogue sweep and promotes Track 1 & Track 2 records', () => {
    const task = archivalRecords.followUpTasks.find(
      (item) => item.id === 'followup-d4452-1-29-moss-simpson-house-bundles'
    );
    expect(task).toBeDefined();
    expect(task?.notes).toContain('all 16 children');
    expect(task?.notes).toContain('D4452/1/29/1/10');
    expect(task?.notes).toContain('D4452/1/29/1/12');
    expect(task?.notes).not.toMatch(/#private\/962|view=private-962/i);

    const expectedRecordIds = [
      'rec-sro-d4452-1-29-1-6-9-moss-simpson-hanley-1894-1915',
      'rec-ba-ms917-1729-homer-whitfield-1878',
      'rec-loop-line-plans-contract-deeds-1865-1946',
      'rec-milton-farm-hardman-ironstone-caldon-1796-1924',
      'rec-shelton-bar-tapes-hansard-1973-1976',
      'rec-eastwood-meadow-taylor-tunnicliffe-1874-1901',
      'rec-botteslow-bucknall-tudor-regency-1538-1807',
    ];
    for (const id of expectedRecordIds) {
      const rec = archivalRecords.transcriptions.find((item) => item.id === id);
      expect(rec, `missing archival record ${id}`).toBeDefined();
      expect(rec?.evidenceConfidence).toBe('verified');
    }
  });

  it('links all Track 2 sources into the 5 target public Stories with aligned narration scripts and strict #private/962 isolation', () => {
    const tracks = audioNarrationScripts.tracks as Record<string, { segments: string[] }>;

    for (const [storyId, expectedSources] of Object.entries(TRACK_2_STORY_SOURCES)) {
      const story = LOCAL_STORIES.find((item) => item.id === storyId);
      expect(story, `missing story ${storyId}`).toBeDefined();
      for (const sourceId of expectedSources) {
        expect(story?.sourceIds).toContain(sourceId);
      }
      for (const privateId of TRACK_1_SOURCE_IDS) {
        expect(story?.sourceIds).not.toContain(privateId);
      }

      const prose = [story?.hook ?? '', ...(story?.paragraphs ?? []), story?.didYouKnow ?? ''].join(
        ' '
      );
      expect(prose).not.toMatch(
        /962\s+Leek\s+Road|Trent\s+Terrace|Moss\s+and\s+Simpson|MS\s*917\/1729|D4452/i
      );

      const script = tracks[`story:${storyId}`];
      expect(script, `missing narration script for story:${storyId}`).toBeDefined();
      expect(script.segments).toHaveLength((story?.paragraphs.length ?? 0) + 1);
      const spoken = script.segments.join(' ');
      expect(spoken).not.toMatch(/962\s+Leek\s+Road|Trent\s+Terrace|Moss\s+and\s+Simpson/i);
    }
  });
});
