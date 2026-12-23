// @vitest-environment node
import { describe, expect, it } from 'vitest';
import archivalRecordsJson from '../data/archivalRecords.json';
import audioManifestJson from '../data/audioManifest.json';
import { TIMELINE_EVIDENCE } from '../data/evidenceLinkFiles';
import { SOURCES_COUNT, STORIES_COUNT } from '../data/landingData';
import { LOCAL_STORIES } from '../data/localStories';
import { LOCAL_STORY_SUMMARIES } from '../data/localStoriesIndex';
import { MAP_LANDMARKS } from '../data/mapData';
import { SOURCES } from '../data/sources';
import { TIMELINE } from '../data/timelineData';

const BUNDLE3_SAMPLE_SOURCE_IDS = [
  // Theme 1: Board Schools, Secondary/Technical/Art Schools & Mining Subsidence (1833-1960)
  'tna_ed16_272_stoke_lea_supply_1870_1878',
  'tna_ed21_510_hanley_higher_grade_1892_1905',
  'tna_ed21_16128_hanley_eastwood_vale_1879_1912',
  'tna_ed29_132_hanley_school_of_design_1866_1902',
  'tna_ed35_2275_hanley_secondary_school_1902_1921',
  'tna_ed41_645_hanley_technical_evening_1921_1926',
  'tna_ed57_21_potteries_pupil_teachers_centre_1899_1902',
  'tna_ed109_5309_hanley_high_inspection_1905',
  'tna_c54_15984_6_hanley_school_trust_deed_1862',
  'sca_sd1532_eastwood_vale_infants_punishment_book',
  'london_gazette_1871_hanley_school_board_23769',
  'london_gazette_1898_stoke_school_board_26933',
  'ia_cce_1891_92_report_grea',
  'hansard_1937_12_14_stoke_school_subsidence',
  'hansard_1945_04_24_hanley_high_school_subsidence',
  // Theme 2: Shelton Bar Ironworks, Hanley Pottery & Brick Firms & Ceramic Society Closure (1862-1975)
  'tna_c16_1065_s14a_shelton_bar_iron_1875',
  'tna_bt31_3655_22608_shelton_iron_steel_1886',
  'tna_coal36_91_shelton_nationalisation_1946_1949',
  'tna_bt43_67_153823_baddeley_eastwood_vale_1862',
  'tna_bt45_30_6571_twyford_hanley_1882',
  'tna_ir62_1019_twyford_hanley_museum_bequest_1921_1924',
  'london_gazette_1896_enoch_hampton_eastwood_brick_26705',
  'london_gazette_1896_taylor_tunnicliff_eastwood_vale_26758',
  'london_gazette_1951_shelton_steel_nationalisation_39156',
  'ia_colliery_guardian_v104_1912_shelton_electrification',
  'ia_ceramic_soc_v18_1918_1919',
  'hansard_1949_03_03_pottery_industry_development',
  'hansard_1958_05_13_clean_air_pottery_kilns',
  'hansard_1975_02_04_shelton_beswick_closure_review',
  // Theme 3: Bucknall & Hanley Policing, Stipendiary Magistrates, Coroners & Elections (1837-1968)
  'tna_ho64_7_48_hanley_canal_murder_1837',
  'tna_ho45_3601_harding_coroner_mines_1851',
  'tna_ho45_9569_76574_hanley_quarter_sessions_1878_1880',
  'tna_ho45_10590_184418_stoke_borough_police_1909_1919',
  'sro_d3612_8_2_2_hanley_licensing_minutes_1882_1898',
  'sro_d4347_b_3_46_lucy_wedgwood_police_court_diary_1920_1924',
  'sca_c_pc_14_stoke_borough_police_1885_1968',
  'london_gazette_1845_hanley_coroner_district_20471',
  'london_gazette_1885_hanley_mp_woodall_25541',
  'london_gazette_1910_hanley_mp_edwards_28338',
  'ukla_1839_potteries_stipendiary_justice_act',
  'ukla_1918_representation_of_the_people_act',
  'hansard_1917_12_10_hanley_prohibited_meeting',
  // Theme 4: Friendly Societies, Co-operatives, Unions, Strikes & First Whitley Council (1843-1934)
  'tna_fs9_15_2278_northwood_loan_society_1864_1865',
  'tna_fs8_11_332_potteries_industrial_coop_1850_1863',
  'tna_fs12_214_national_society_pottery_workers_1914_1919',
  'tna_lab2_452_ir277_pottery_jic_whitley_1921',
  'tna_lab83_1692_pottery_north_staffs_1919_1926',
  'london_gazette_1899_oddfellows_bucknall_road_27055',
  'hansard_1918_04_23_pottery_first_whitley_council',
  'hansard_1926_07_05_coal_mines_bill_north_staffs',
  'ia_board_of_trade_1913_strikes_lockouts_cu31924091712293',
] as const;

const NEW_STORY_IDS = [
  'shelton-bar-ironworks-and-corridor-industry',
  'corridor-policing-courts-and-elections',
  'corridor-friendly-societies-unions-whitley-council',
] as const;

const NEW_TIMELINE_IDS = [
  '1838-potteries-stipendiary-coroner-polling',
  '1850-corridor-friendly-societies-cooperatives',
  '1862-eastwood-hanley-pottery-brick-designs',
  '1871-hanley-stoke-school-board-byelaws',
  '1875-shelton-bar-ironworks-electrification',
  '1878-hanley-quarter-sessions-mps-police',
  '1900-potteries-strike-coal-disputes-whitley',
  '1902-hanley-secondary-technical-art-schools',
  '1948-stoke-electoral-boundaries-stipendiary',
  '1951-shelton-nationalisation-clean-air-beswick',
] as const;

describe('Cohesive Bundle 3 — Primary Textual Records & Local Stories (Part 2)', () => {
  it('keeps live SOURCES_COUNT and STORIES_COUNT synchronized with canonical modules', () => {
    expect(SOURCES_COUNT).toBe(Object.keys(SOURCES).length);
    expect(SOURCES_COUNT).toBeGreaterThanOrEqual(3437);
    expect(STORIES_COUNT).toBe(LOCAL_STORY_SUMMARIES.length);
    expect(STORIES_COUNT).toBe(LOCAL_STORIES.length);
    expect(STORIES_COUNT).toBeGreaterThanOrEqual(39);
  });

  it('registers verified primary sources across all 4 Bundle 3 historical themes', () => {
    for (const id of BUNDLE3_SAMPLE_SOURCE_IDS) {
      const source = SOURCES[id];
      expect(source, `Missing Bundle 3 source: ${id}`).toBeDefined();
      expect(source.url, `Missing URL on Bundle 3 source: ${id}`).toMatch(/^https:\/\//);
    }
  });

  it('publishes all 3 new Local Stories with valid landmarks, sources, and audio tracks', () => {
    const landmarkIds = new Set(MAP_LANDMARKS.map((l) => l.id));
    const audioTrackIds = new Set(Object.keys(audioManifestJson.tracks));

    for (const storyId of NEW_STORY_IDS) {
      const story = LOCAL_STORIES.find((s) => s.id === storyId);
      expect(story, `Missing Local Story: ${storyId}`).toBeDefined();
      if (!story) continue;

      expect(landmarkIds.has(story.landmarkId), `Invalid landmarkId on ${storyId}`).toBe(true);
      expect(story.paragraphs.length).toBeGreaterThanOrEqual(3);
      const minSources = storyId === 'shelton-bar-ironworks-and-corridor-industry' ? 8 : 35;
      expect(story.sourceIds.length).toBeGreaterThanOrEqual(minSources);
      for (const sid of story.sourceIds) {
        expect(SOURCES[sid], `Broken sourceId ${sid} in ${storyId}`).toBeDefined();
      }
      expect(audioTrackIds.has(`story:${storyId}`), `Missing audio track for ${storyId}`).toBe(
        true
      );
    }
  });

  it('registers all 10 new Bundle 3 timeline milestones with valid evidence plates', () => {
    const timelineById = new Map(TIMELINE.map((ev) => [ev.id, ev]));
    for (const id of NEW_TIMELINE_IDS) {
      const ev = timelineById.get(id);
      expect(ev, `Missing timeline milestone: ${id}`).toBeDefined();
      expect(TIMELINE_EVIDENCE[id]?.length, `Missing TIMELINE_EVIDENCE for ${id}`).toBeGreaterThan(
        0
      );
    }
  });

  it('updates followup-ceramic-society-later-vols with Vol. 18 attestation and Vol. 24 IA boundary', () => {
    const followup = archivalRecordsJson.followUpTasks.find(
      (f) => f.id === 'followup-ceramic-society-later-vols'
    );
    expect(followup).toBeDefined();
    expect(followup?.sourceIds).toContain('ia_ceramic_soc_v18_1918_1919');
    expect(followup?.notes).toContain('Vol. 18');
    expect(followup?.notes).toContain('Vol. 24');
    expect(followup?.notes).toContain('ceramicsociety0038unse');
  });

  it('records grouped Bundle 3 archival transcriptions without excluded homonyms', () => {
    const bundle3Records = archivalRecordsJson.transcriptions.filter((r) =>
      r.id.startsWith('bundle3-')
    );
    expect(bundle3Records.length).toBeGreaterThanOrEqual(13);

    const forbiddenPatterns = [
      /Bucknall,\s*Lincolnshire/i,
      /Eastwood,\s*Essex/i,
      /Eastwood,\s*Nottinghamshire/i,
      /Hanley\s+Castle/i,
      /Hanley\s+Swan/i,
      /Norton Green\s*\(ST6\s*8PE\)/i,
    ];
    for (const rec of bundle3Records) {
      const text = JSON.stringify(rec);
      for (const pat of forbiddenPatterns) {
        expect(text, `Forbidden homonym matched in ${rec.id}`).not.toMatch(pat);
      }
    }
  });
});
