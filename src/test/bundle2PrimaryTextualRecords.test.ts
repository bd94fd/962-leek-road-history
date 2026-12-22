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

const BUNDLE2_SAMPLE_SOURCE_IDS = [
  // Theme 1: Nonconformist Chapels, Methodism & Religious Dissent (1786-1971)
  'tna_rg4_1871_hanley_tabernacle_1786_1816',
  'tna_rg4_2881_hanley_independent_1816_1837',
  'tna_rg4_3199_bethesda_shelton_1797_1820',
  'tna_rg4_2724_bethesda_shelton_1803_1837',
  'tna_ho129_371_18_bethesda_shelton_1851',
  'tna_ho129_371_19_eastwood_vale_mnc_1851',
  'tna_c54_9941_11_hanley_methodists_1820',
  'london_gazette_1837_hanley_tabernacle_19527',
  'london_gazette_1932_hanley_clifford_st_baptist_33791',
  'london_gazette_1965_ebenezer_bucknall_43699',
  'ia_1851_religious_worship_census_blue_book_1853',
  'ukla_1855_places_of_worship_registration_act',
  'ukla_1929_methodist_church_union_act',
  // Theme 2: Bucknall Isolation Hospital, Hanley Gasworks/Power & Housing Clearance (1864-1972)
  'wellcome_mjcnvnuj_hanley_moh_1898',
  'wellcome_nhusfgvk_hanley_moh_1904',
  'wellcome_ad4kapfc_hanley_sewage_1904',
  'tna_mh48_310_stanfield_tb_hospital_1912_1919',
  'tna_mh52_730_shelton_dispensary_1934_1936',
  'tna_bt31_982_1447c_hanley_gas_consumers_1864',
  'tna_powe12_637_strongford_power_station_1939',
  'tna_powe52_5_ncb_stoke_mineworker_housing_1962_1963',
  'hansard_1948_11_25_stoke_gas_order',
  // Theme 3: WWI & WWII Home Front & Civil Defence (1914-1946)
  'tna_ho207_1142_staffs_wardens_posts_1944_1950',
  'tna_work28_178_campbell_place_tunnel_1952',
  'tna_work28_179_clough_street_footpath_1952_1953',
  'tna_ed134_186_stoke_lea_evacuation_1940_1944',
  'tna_wo199_3365_13th_bn_north_staffs_home_guard_1940_1945',
  'tna_supp5_1212_rof_swynnerton_accident_1944',
  'london_gazette_1916_staffs_liquor_control_29552',
  'london_gazette_1941_lockett_arp_35184',
  'hansard_1918_03_12_ubberley_food_control_hanley',
  'ia_wellcome_b3029907x_cassel_hospital_1940',
  'ia_wellcome_b3013951x_stoke_moh_1940',
  'ia_okw_1941_industriestadt_hanley_bb16',
  // Theme 4: Postal, Telegraph, Telephone, Savings Bank & Building Societies (1841-1980)
  'tna_t1_13371_hanley_post_office_1883',
  'tna_work13_181_hanley_post_office_1904',
  'tna_copy1_502_443_hanley_post_office_opening_1906',
  'tna_fs6_196_4staff_hanley_shelton_provident_1841_1850',
  'tna_fs14_145_hanley_economic_bs_1913_1950',
  'tna_fs14_1416_hanley_economic_bs_1971_1980',
  'london_gazette_1955_north_staffs_bs_transfer_40618',
  'edinburgh_gazette_1959_hanley_economic_trustee_17726',
  'london_gazette_1980_stoke_permanent_britannia_48293',
  'hansard_1928_03_20_hanley_telephone_operators',
  'ia_gpo_british_postal_guide_1856_may',
  'ia_gpo_post_office_guide_1881',
  'ia_gpo_post_office_guide_1911',
] as const;

const NEW_STORY_IDS = [
  'corridor-nonconformist-chapels',
  'corridor-home-front-civil-defence',
  'corridor-post-office-savings-building-societies',
] as const;

const NEW_TIMELINE_IDS = [
  '1841-corridor-building-societies-gpo-guides',
  '1904-hanley-post-office-telephone-exchange',
  '1916-wwi-home-front-liquor-food-control',
  '1921-stoke-gas-consolidation-abbey-hulton',
  '1929-methodist-union-corridor-chapel-closures',
  '1935-hanley-slum-clearance-ncb-housing',
  '1939-strongford-meaford-power-stations',
  '1955-building-society-trustee-transfers',
] as const;

describe('Cohesive Bundle 2 — Primary Textual Records & Local Stories', () => {
  it('keeps live SOURCES_COUNT and STORIES_COUNT synchronized with canonical modules', () => {
    expect(SOURCES_COUNT).toBe(Object.keys(SOURCES).length);
    expect(SOURCES_COUNT).toBeGreaterThanOrEqual(3297);
    expect(STORIES_COUNT).toBe(LOCAL_STORY_SUMMARIES.length);
    expect(STORIES_COUNT).toBe(LOCAL_STORIES.length);
    expect(STORIES_COUNT).toBeGreaterThanOrEqual(36);
  });

  it('registers verified primary sources across all 4 Bundle 2 historical themes', () => {
    for (const id of BUNDLE2_SAMPLE_SOURCE_IDS) {
      const source = SOURCES[id];
      expect(source, `Missing Bundle 2 source: ${id}`).toBeDefined();
      expect(source.url, `Missing URL on Bundle 2 source: ${id}`).toMatch(/^https:\/\//);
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
      expect(story.sourceIds.length).toBeGreaterThanOrEqual(30);
      for (const sid of story.sourceIds) {
        expect(SOURCES[sid], `Broken sourceId ${sid} in ${storyId}`).toBeDefined();
      }
      expect(audioTrackIds.has(`story:${storyId}`), `Missing audio track for ${storyId}`).toBe(
        true
      );
    }
  });

  it('registers all 8 new Bundle 2 timeline milestones with valid evidence plates', () => {
    const timelineById = new Map(TIMELINE.map((ev) => [ev.id, ev]));
    for (const id of NEW_TIMELINE_IDS) {
      const ev = timelineById.get(id);
      expect(ev, `Missing timeline milestone: ${id}`).toBeDefined();
      expect(TIMELINE_EVIDENCE[id]?.length, `Missing TIMELINE_EVIDENCE for ${id}`).toBeGreaterThan(
        0
      );
    }
  });

  it('records grouped Bundle 2 archival transcriptions without excluded homonyms', () => {
    const bundle2Records = archivalRecordsJson.transcriptions.filter((r) =>
      r.id.startsWith('bundle2-')
    );
    expect(bundle2Records.length).toBeGreaterThanOrEqual(15);

    const forbiddenPatterns = [
      /Bucknall,\s*Lincolnshire/i,
      /Norton Green\s*\(ST6\s*8PE\)/i,
      /Trent Road,\s*Tunstall/i,
    ];
    for (const rec of bundle2Records) {
      const text = JSON.stringify(rec);
      for (const pat of forbiddenPatterns) {
        expect(text, `Forbidden homonym matched in ${rec.id}`).not.toMatch(pat);
      }
    }
  });
});
