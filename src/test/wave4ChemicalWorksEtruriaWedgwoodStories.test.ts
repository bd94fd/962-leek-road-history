// @vitest-environment node
import { describe, expect, it } from 'vitest';
import archivalRecords from '../data/archivalRecords.json';
import { SOURCES_COUNT, STORIES_COUNT } from '../data/landingData';
import { LOCAL_STORIES } from '../data/localStories';
import { MAP_LANDMARKS, STATUTORY_HERITAGE_RECORDS } from '../data/mapData';
import { SOURCES } from '../data/sources';
import { TIMELINE } from '../data/timelineData';

const CHEMICAL_WORKS_WAVE4_SOURCE_IDS = [
  'tna_bt31_43723_harrison_son_hanley_fvol',
  'tna_bt31_43724_harrison_son_hanley_avol',
  'tna_bt31_41298_44182_wengers_etruria_fvol',
  'tna_bt31_41299_44182_wengers_etruria_avol1',
  'tna_bt51_75_226046_albert_wenger_design_1894',
  'tna_rail532_181_wengers_etruria_sidings_1899_1957',
  'tna_lab10_711_wengers_nspw_wages_1947',
  'tna_lt13_2616_podmore_river_dove_1958',
  'tna_bt70_62_s1279_38_blythe_colour_1938',
  'tna_bt28_482_blythe_colour_storage_1942_1943',
  'tna_dsir26_897_thorpe_lead_poisoning_1901_1909',
  'tna_dsir26_67_fritted_lead_glaze_1901_1923',
  'tna_hlg55_224_alkali_works_potteries_1958_1959',
  'lg_1878_24568_emery_cobridge_dissolution',
  'lg_1918_30714_keeling_walker_nonferrous',
  'lg_1927_33295_podmore_potters_millers',
  'lg_1964_43421_p7365_wengers_egm_winding_up',
  'lg_1964_43421_p7367_wengers_liquidator',
  'lg_1965_43607_phoenix_chemical_creditors',
  'lg_1967_44406_phoenix_chemical_egm',
  'lg_1971_45500_harrison_son_winding_up',
  'hansard_1899_07_07_dilke_thorpe_oliver_glaze',
  'hansard_1900_07_13_dilke_prendergast_fritted_lead',
  'hansard_1912_07_17_hills_buxton_low_solubility',
  'hansard_1958_05_14_stross_alkali_works_order',
  'hansard_1963_04_29_stross_alkali_act_centenary',
  'ia_1914_specimens_of_wengers_collection_etruria',
  'wellcome_b22428707_thomason_fritted_lead_1910',
  'ia_1919_ceramic_society_vol19_wengers_ramsden',
  'wellcome_b30139697_stoke_moh_1958_alkali',
  'wellcome_b30139703_stoke_moh_1959_kiln_reg',
  'ukpga_1906_edw7_6_14_alkali_works_act',
  'uksi_1958_497_alkali_works_order',
] as const;

const ETRURIA_WEDGWOOD_WAVE4_SOURCE_IDS = [
  'tna_bt43_64_39746_wedgwood_plate_1846',
  'tna_bt43_70_304133_wedgwood_dinner_1876',
  'tna_bt50_50_37428_wedgwood_salad_bowl_1885',
  'tna_copy1_467_143_etruria_works_postcards_1903',
  'tna_mh13_84_83_lamaster_etruria_hall_1853',
  'tna_c54_10506_2_etruria_methodists_1827_1828',
  'tna_c54_15116_19_etruria_wesleyan_school_1857',
  'tna_ho129_371_23_etruria_wesleyan_census_1851',
  'tna_ho129_371_17_st_matthews_etruria_census_1851',
  'tna_mt6_109_7_nsr_etruria_junction_1873',
  'tna_mt6_1622_3_nsr_etruria_junction_1907',
  'tna_ho45_19094_baronets_wedgwood_etruria_1942',
  'tna_at42_75_ngf_derelict_land_1980_1986',
  'lg_1786_12740_josiah_wedgwood_executor',
  'lg_1842_20092_wedgwood_sons_retire_josiah2',
  'lg_1870_23683_wedgwood_sons_retire_francis',
  'lg_1889_25982_wedgwood_retire_godfrey_cecil',
  'lg_1895_26610_shelton_iron_etruria_hall',
  'lg_1953_39993_holditch_mines_etruria_hall',
  'lg_1972_45856_etruria_road_side_roads_order',
  'lg_1980_48278_etruria_road_a53_improvement',
  'lg_1985_50331_etruria_ngf_parking_zones',
  'lg_1988_51266_ngf86_etruria_hall_liquidation',
  'lg_1990_52195_festival_park_path_diversion',
  'hansard_1936_11_16_lloyd_wedgwood_bicentenary_1930',
  'hansard_1986_04_22_lang_ngf_community_jobs',
  'hansard_1986_06_05_skelmersdale_stoke_garden_festival',
  'hansard_1991_05_22_shrewsbury_blatch_festival_park',
  'nhle_etruria_1195817_etruria_hall',
  'nhle_etruria_1291071_the_round_house',
  'nhle_etruria_1297934_wesleyan_chapel',
  'ia_1779_wedgwood_bentley_intaglios_catalogue',
  'ia_1920_barnard_hodgkiss_artes_etruriae',
  'ia_1924_wedgwood_sons_etruria_trade_catalogue',
] as const;

describe('Wave 4 — Caldon Canal Colour/Chemical Works & Etruria Hall/Wedgwood/1930 Pageant Stories', () => {
  it('registers all 67 net-new primary records and 3 statutory NHLE listings with synced counts', () => {
    expect(Object.keys(SOURCES).length).toBe(SOURCES_COUNT);
    expect(SOURCES_COUNT).toBeGreaterThanOrEqual(5758);
    expect(STORIES_COUNT).toBe(71);
    expect(LOCAL_STORIES.length).toBeGreaterThanOrEqual(70);
    expect(MAP_LANDMARKS.length).toBeGreaterThanOrEqual(141);
    expect(TIMELINE.length).toBeGreaterThanOrEqual(230);
    expect(STATUTORY_HERITAGE_RECORDS.length).toBeGreaterThanOrEqual(83);

    expect(CHEMICAL_WORKS_WAVE4_SOURCE_IDS).toHaveLength(33);
    expect(ETRURIA_WEDGWOOD_WAVE4_SOURCE_IDS).toHaveLength(34);

    for (const sid of [...CHEMICAL_WORKS_WAVE4_SOURCE_IDS, ...ETRURIA_WEDGWOOD_WAVE4_SOURCE_IDS]) {
      expect(sid in SOURCES, `Missing Wave 4 sourceId: ${sid}`).toBe(true);
    }

    const etruriaHall = STATUTORY_HERITAGE_RECORDS.find((r) => r.reference === 'NHLE 1195817');
    const roundHouse = STATUTORY_HERITAGE_RECORDS.find((r) => r.reference === 'NHLE 1291071');
    const chapel = STATUTORY_HERITAGE_RECORDS.find((r) => r.reference === 'NHLE 1297934');
    const boneMill = STATUTORY_HERITAGE_RECORDS.filter((r) => r.reference === 'NHLE 1195818');

    expect(etruriaHall?.designation).toBe('Grade II Listed Building');
    expect(roundHouse?.designation).toBe('Grade II* Listed Building');
    expect(chapel?.designation).toBe('Grade II Listed Building');
    expect(boneMill).toHaveLength(1);
  });

  it('publishes both new public From-0 Stories with unique covers, landmarks, and curated films', () => {
    const chemical = LOCAL_STORIES.find((s) => s.id === 'corridor-colour-glaze-chemical-works');
    const etruria = LOCAL_STORIES.find((s) => s.id === 'etruria-hall-wedgwood-and-1930-pageant');

    expect(chemical).toBeDefined();
    expect(etruria).toBeDefined();
    expect(chemical?.landmarkId).toBe('phoenix-chemical-works-hanley');
    expect(chemical?.heroImageFile).toBe(
      'bfa_1933_epw042672_harrison_and_son_phoenix_chemical_wo.jpg'
    );
    expect(etruria?.landmarkId).toBe('etruria-hall-wedgwood-works');
    expect(etruria?.heroImageFile).toBe(
      'pasttrack_1930_stoke_on_trent_historical_pageant_wedgwood_22176.jpg'
    );
    expect(chemical?.matchedFilms?.length).toBeGreaterThan(0);
    expect(etruria?.matchedFilms?.length).toBeGreaterThan(0);
  });

  it('records both Wave 4 dossiers and homonym exclusions in archivalRecords.json', () => {
    const ids = new Set(archivalRecords.transcriptions.map((t) => t.id));
    expect(ids.has('rec-corridor-colour-glaze-chemical-works-1878-1972')).toBe(true);
    expect(ids.has('rec-etruria-hall-wedgwood-1930-pageant-1779-1991')).toBe(true);

    const excludedNames = archivalRecords.excludedHomonyms.map((h) => h.name);
    expect(excludedNames.some((n) => n.includes('S. Wenger Limited'))).toBe(true);
    expect(excludedNames.some((n) => n.includes('SS Etruria'))).toBe(true);
    expect(excludedNames.some((n) => n.includes('Liverpool International Garden Festival'))).toBe(
      true
    );
  });
});
