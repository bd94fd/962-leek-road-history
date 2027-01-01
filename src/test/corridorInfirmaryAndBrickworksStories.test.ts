// @vitest-environment node
import { describe, expect, it } from 'vitest';
import audioNarrationScripts from '../data/audioNarrationScripts.json';
import { SOURCES_COUNT, STORIES_COUNT } from '../data/landingData';
import { LOCAL_STORIES } from '../data/localStories';
import { SOURCES } from '../data/sources';
import { STORY_INLINE_PHOTOS } from '../data/storyNarrativePolish';

const STORY_A_SOURCE_IDS = [
  'tna_birm_1815_nsi_subscribers_ms3219',
  'tna_c54_10321_6_hartshill_infirmary_1825',
  'tna_c54_16183_16_hartshill_infirmary_1864',
  'lma_nightingale_1868_harrowby_wardroper',
  'lma_nightingale_1868_bishop_wardroper',
  'lma_nightingale_1871_nsi_byelaws',
  'lma_nightingale_1873_wedgwood_bonham_carter',
  'tna_copy1_392_294_nsi_medical_staff_1888',
  'sro_d5188_a_nsri_committee_minutes',
  'sro_d3357_nsri_institutional_records',
  'sca_sd1321_nsri_admin_records',
  'sro_d6140_nsri_hospital_saturday_1935',
  'epmc_1899_bmj_arlidge_obituary',
  'epmc_1913_hospital_nsi_remodelling',
  'epmc_1917_hospital_nsi_workers_subscriptions',
  'epmc_1922_bmj_spanton_obituary',
  'tna_mh13_84_76_stoke_guardians_1853',
  'tna_mh12_11500_stoke_union_1897',
  'sro_ad12_stoke_wolstanton_poor_law_union',
  'sca_sd1891_city_general_hospital_london_road',
  'sro_d4883_london_road_chaplain_reports',
  'tna_mh52_727_london_road_mental_wards_1936',
  'tna_mh52_728_london_road_maternity_unit_1936',
  'lg_1875_24233_nsi_rcs_accreditation',
  'eg_1919_13483_nsi_sister_marian_gilmore',
  'tna_ho144_5282_nsri_royal_prefix_1925',
  'lg_1925_33057_king_george_v_nsi_stone',
  'tna_mh66_911_stoke_health_survey_1935',
  'tna_dt33_1538_city_general_nurse_training',
  'sca_sd2007_stoke_hmc_nhs_finance_1948',
  'tna_mh52_729_national_assistance_scheme_1949',
  'wellcome_stoke_moh_1893',
  'wellcome_stoke_moh_1947',
  'hansard_1947_national_assistance_bill_stross',
  'hansard_1956_pneumoconiosis_north_staffs',
  'hansard_1957_nsi_wooden_huts_extensions',
  'ia_hmso_1959_pottery_industrial_health_survey',
] as const;

const STORY_B_SOURCE_IDS = [
  'tna_coal36_96_sneyd_collieries_brickworks',
  'sro_d4452_4_12_3_sneyd_brickworks_exchange_1965',
  'tna_bt31_9325_cobridge_hall_fireclay_1901',
  'tna_bt34_1741_cobridge_hall_fireclay_liquidator',
  'cheshire_sp4_4937_7_cobridge_brickworks_lease_1914',
  'cheshire_sp4_5098_19_cobridge_mines_barrier_1915',
  'sro_d5102_20_eastwood_mousecroft_brickworks',
  'sro_d5102_41_highfield_tileries_etruria_marl_1915',
  'sro_d5102_69_sun_street_hanley_marl_workings',
  'sro_d5374_4_22_23_oldfield_brickworks_fenton_1955',
  'tna_bt31_6624_hanley_brick_co_1896',
  'tna_bt31_9419_northwood_brick_marl_1901',
  'sca_sd4842_1802_fenton_vivian_marl_lease',
  'sro_d3272_3_3_fenton_low_brick_tile_1878',
  'sro_d3272_1_17_hanley_church_street_marl_1847',
  'sro_dw1752_1844_shelton_hanley_marl_bank',
  'tna_bt31_10240_burslem_brick_marl_1903',
  'tna_bt34_1898_burslem_brick_marl_liquidator',
  'tna_bt51_107_woolliscroft_brick_design_1901',
  'lpl_ece_1930_hanley_rectory_johnson_fireclay',
  'lg_1878_24565_fenton_low_brick_dissolution',
  'lg_1902_27476_cobridge_hall_fireclay_egm',
  'lg_1902_27498_cobridge_hall_fireclay_creditors',
  'lg_1905_27814_burslem_brick_marl_winding_up',
  'lg_1906_27899_hanley_brick_co_winding_up',
  'lg_1907_28019_northwood_brick_marl_strikeoff',
  'lg_1966_43946_sneyd_brickworks_water_licence',
  'lg_1985_50320_berry_hill_brickworks_winding_up',
  'lg_1986_50585_berry_hill_brickworks_final_meeting',
  'hansard_1954_marl_holes_sports_facilities',
  'hansard_1956_marl_holes_housing_subsidies',
  'hansard_1957_berry_hill_brick_stockpiles',
  'hansard_1959_marl_holes_four_times_chamber',
  'hansard_1971_stoke_marl_hole_reclamation',
  'hansard_1975_etruria_marl_cushion_subsidence',
  'bgs_lexicon_etruria_formation_etm',
  'bgs_borehole_sj94nw17_berry_hill',
  'bgs_borehole_sj84se76_fenton_manor',
] as const;

describe('Corridor Infirmary/Workhouse & Brickworks/Marl Holes Stories regression suite', () => {
  it('registers all 75 cited primary records (74 net-new + reused 1947 MOH) with synced counts', () => {
    expect(Object.keys(SOURCES).length).toBe(SOURCES_COUNT);
    expect(LOCAL_STORIES.length).toBe(STORIES_COUNT);
    expect(STORIES_COUNT).toBe(71);

    for (const sid of [...STORY_A_SOURCE_IDS, ...STORY_B_SOURCE_IDS]) {
      expect(sid in SOURCES, `Missing sourceId: ${sid}`).toBe(true);
    }
  });

  it('publishes both new stories with unique covers, inline cues, and aligned audio scripts', () => {
    const storyA = LOCAL_STORIES.find((s) => s.id === 'corridor-hartshill-infirmary-and-workhouse');
    const storyB = LOCAL_STORIES.find((s) => s.id === 'corridor-brickworks-and-marl-holes');
    expect(storyA).toBeDefined();
    expect(storyB).toBeDefined();

    expect(storyA?.heroImageFile).toBe('bfa_1927_epw020009_the_north_staffordshir.jpg');
    expect(storyA?.landmarkId).toBe('hartshill-royal-infirmary-and-workhouse');
    expect(storyB?.heroImageFile).toBe('pasttrack_marl_hole_and_coal_mine_berry_hill_s_11787.jpg');

    const covers = LOCAL_STORIES.map((s) => s.heroImageFile);
    expect(new Set(covers).size).toBe(covers.length);

    expect(
      STORY_INLINE_PHOTOS['corridor-hartshill-infirmary-and-workhouse']?.length
    ).toBeGreaterThanOrEqual(5);
    expect(
      STORY_INLINE_PHOTOS['corridor-brickworks-and-marl-holes']?.length
    ).toBeGreaterThanOrEqual(7);

    const tracks = audioNarrationScripts.tracks as Record<
      string,
      { slug: string; segments: string[] }
    >;
    expect(tracks['story:corridor-hartshill-infirmary-and-workhouse']?.segments.length).toBe(
      (storyA?.paragraphs.length ?? 0) + 1
    );
    expect(tracks['story:corridor-brickworks-and-marl-holes']?.segments.length).toBe(
      (storyB?.paragraphs.length ?? 0) + 1
    );
  });
});
