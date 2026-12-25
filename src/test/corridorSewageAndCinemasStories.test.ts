import { describe, expect, it } from 'vitest';
import audioNarrationScripts from '../data/audioNarrationScripts.json';
import { SOURCES_COUNT, STORIES_COUNT } from '../data/landingData';
import { LOCAL_STORIES } from '../data/localStories';
import { SOURCES } from '../data/sources';
import { STORY_INLINE_PHOTOS } from '../data/storyNarrativePolish';

const SEWAGE_DESTRUCTOR_SOURCE_IDS = [
  'tna_mh13_84_45_hanley_shelton_sewerage_1853',
  'tna_mh13_84_208_hanley_drainage_flooding_1862',
  'tna_mh13_84_239_hanley_sanitary_byelaws_1867',
  'tna_mh13_84_249_hanley_nuisances_removal_1868',
  'tna_mh13_84_257_hanley_rawlinson_report_1868',
  'tna_mh113_41_53_copeman_hanley_sanitary_1905',
  'tna_hlg1_741_stoke_sewerage_public_buildings_1901_1919',
  'tna_yhl_po_pb_3_plan1923_s3_stoke_sewage_lands_1923',
  'tna_hlg50_752_strongford_sewage_works_1927_1928',
  'tna_maf326_197_fowlea_brook_sewage_dept_1929',
  'wellcome_wab97a7e_hanley_moh_1896_destructor_call',
  'wellcome_x589vprq_hanley_moh_1897_leeds_destructor',
  'wellcome_sszwupbt_hanley_moh_1907_sewage_enteric',
  'wellcome_zrpa3he5_hanley_moh_1908_destructor_works',
  'wellcome_uypvqw4y_staffs_moh_1902_hanley_experimental_filters',
  'wellcome_mse9d7kq_staffs_moh_1903_hanley_trials',
  'wellcome_dcj8kn6m_staffs_moh_1904_willcox_raikes_fowlea',
  'wellcome_juyeh9hp_staffs_moh_1905_hanley_2_5_acres',
  'wellcome_x4gfny6z_staffs_moh_1906_hanley_dry_weather',
  'wellcome_shkkjv72_staffs_moh_1908_hanley_regional_model',
  'hansard_1947_07_16_fowlea_brook_phenol_pollution',
  'hansard_1951_05_31_stoke_modern_sewerage_works',
  'hansard_1957_01_31_subsidence_baths_sewage_works',
  'hansard_1958_05_19_trent_pollution_gas_liquor',
  'hansard_1970_10_29_trent_pollution_1_5m_sewage_works',
  'hansard_2021_06_22_fowlea_brook_culverts_rewilding',
  'hansard_2024_12_16_trent_fowlea_sewage_discharges',
  'london_gazette_23327_trent_purification_1867',
  'london_gazette_23681_potteries_joint_sewage_committee_1870',
  'london_gazette_23799_fowlea_brook_burslem_1871',
  'london_gazette_52294_cliffe_vale_fowlea_storm_sewage_1990',
  'london_gazette_52426_ivy_house_hanley_green_overflow_1991',
  'ia_b21358229_martin_sewage_problem_hanley_1905',
  'ia_b21358266_kershaw_royal_commission_guide_hanley_1915',
  'uk_legislation_stoke_corporation_act_1970',
] as const;

const CINEMAS_DANCE_HALLS_SOURCE_IDS = [
  'tna_bt31_13069_staffs_cinematograph_1910',
  'tna_bt34_2304_staffs_cinematograph_liquidator_1910',
  'sro_d570_60_2_staffs_cinematograph_hanley_plan',
  'twa_dt_trm_1_107_grand_theatre_hanley_plans_1918',
  'tna_bt31_26220_empire_picture_house_hanley_1920',
  'tna_bt34_4617_empire_picture_house_liquidator_1920',
  'tna_bt31_26224_savoy_picture_house_hanley_1920',
  'tna_bt34_4618_savoy_picture_house_liquidator_1920',
  'tna_j13_9812_savoy_picture_house_winding_up_1922',
  'tna_bt31_32451_majestic_cinema_stoke_1920',
  'gmcro_308_1_grand_theatre_hanley_quintet',
  'pa_yhc_cl_jo_10_536_118_sunday_cinemas_stoke_1943',
  'pa_yhl_po_jo_10_10_1260_179_sunday_entertainments_stoke_1943',
  'pa_yhc_cl_jo_10_568_902_sunday_cinemas_stoke_1947',
  'sca_n15660922_north_staffs_cinema_memories_1984',
  'lg_1911_28516_staffs_cinematograph_winding_up',
  'lg_1912_28643_staffs_cinematograph_final_meeting',
  'lg_1922_32565_staffs_cinematograph_1912_resolution',
  'lg_1922_32658_savoy_picture_house_petition',
  'lg_1927_33275_empire_picture_house_liquidation',
  'lg_1932_33883_grand_theatre_hanley_creditors',
  'lg_1935_34188_majestic_cinema_stoke_resolution',
  'lg_1938_34571_danilo_stoke_land_registry',
  'lg_1943_36060_odeon_hanley_liquidation',
  'lg_1948_38262_danilo_stoke_ritz_tunstall_winding_up',
  'lg_1963_42912_smallthorne_picture_palace_strikeoff',
  'lg_1976_46847_potteries_theatres_winding_up',
  'lg_1977_47330_fenton_picture_palace_dissolved',
  'hansard_1943_01_28_sunday_cinema_opening_stoke',
  'hansard_1947_07_29_sunday_cinematograph_stoke',
  'hansard_1951_06_04_theatres_cinemas_smoking_stross',
  'hansard_1952_10_27_cinematograph_bill_clause5_stross',
  'hansard_1956_06_26_entertainments_duty_stross',
  'ukpga_1932_sunday_entertainments_act',
  'ukpga_1952_cinematograph_act',
] as const;

describe('Corridor Sewage/Destructor/Baths & Cinemas/Dance Halls Stories regression suite', () => {
  it('registers all 70 net-new primary records with synced live counts', () => {
    expect(SEWAGE_DESTRUCTOR_SOURCE_IDS).toHaveLength(35);
    expect(CINEMAS_DANCE_HALLS_SOURCE_IDS).toHaveLength(35);
    expect(Object.keys(SOURCES).length).toBe(SOURCES_COUNT);
    expect(SOURCES_COUNT).toBeGreaterThanOrEqual(5261);
    expect(LOCAL_STORIES.length).toBe(STORIES_COUNT);
    expect(STORIES_COUNT).toBe(58);

    for (const sid of [...SEWAGE_DESTRUCTOR_SOURCE_IDS, ...CINEMAS_DANCE_HALLS_SOURCE_IDS]) {
      expect(sid in SOURCES, `Missing sourceId: ${sid}`).toBe(true);
    }
  });

  it('publishes both stories with unique covers, inline plates, and aligned audio scripts', () => {
    const sewageStory = LOCAL_STORIES.find((s) => s.id === 'corridor-sewage-destructor-baths');
    const cinemaStory = LOCAL_STORIES.find((s) => s.id === 'corridor-cinemas-dance-halls');
    expect(sewageStory).toBeDefined();
    expect(cinemaStory).toBeDefined();

    expect(sewageStory?.landmarkId).toBe('cromer-road-destructor');
    expect(sewageStory?.heroImageFile).toBe('pasttrack_1964_cromer_road_destructor_38983.jpg');
    expect(cinemaStory?.heroImageFile).toBe(
      'pasttrack_1963_capitol_cinema_goodson_street_hanley_38471.jpg'
    );

    const covers = LOCAL_STORIES.map((s) => s.heroImageFile);
    expect(new Set(covers).size).toBe(covers.length);

    expect(STORY_INLINE_PHOTOS['corridor-sewage-destructor-baths']?.length).toBe(5);
    expect(STORY_INLINE_PHOTOS['corridor-cinemas-dance-halls']?.length).toBe(7);

    const tracks = audioNarrationScripts.tracks as Record<
      string,
      { slug: string; segments: string[] }
    >;
    expect(tracks['story:corridor-sewage-destructor-baths']?.segments.length).toBe(
      (sewageStory?.paragraphs.length ?? 0) + 1
    );
    expect(tracks['story:corridor-cinemas-dance-halls']?.segments.length).toBe(
      (cinemaStory?.paragraphs.length ?? 0) + 1
    );
  });
});
