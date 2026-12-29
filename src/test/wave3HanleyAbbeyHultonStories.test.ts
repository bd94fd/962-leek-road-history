// @vitest-environment node
import { describe, expect, it } from 'vitest';
import archivalRecords from '../data/archivalRecords.json';
import { SOURCES_COUNT, STORIES_COUNT } from '../data/landingData';
import { LOCAL_STORIES } from '../data/localStories';
import { MAP_LANDMARKS } from '../data/mapData';
import { SOURCES } from '../data/sources';
import { TIMELINE } from '../data/timelineData';

const HANLEY_WAVE3_SOURCE_IDS = [
  'tna_ed37_259_hanley_school_of_art_1887',
  'tna_ed37_717_hanley_school_of_art_1908',
  'tna_ed29_137_stoke_school_of_art_1866_1901',
  'tna_ed114_832_hanley_art_schools_1919',
  'tna_ed114_833_six_towns_art_schools_1925',
  'tna_ed167_457_stoke_college_of_art_1945_1955',
  'tna_ed167_458_stoke_college_of_art_1956_1965',
  'tna_ed167_459_stoke_college_of_art_premises_1936_1955',
  'tna_ed90_215_nstc_1919_1933',
  'tna_ed90_217_nstc_premises_1924_1933',
  'tna_ed90_492_nstc_wartime_1936_1943',
  'tna_ed114_1283_5_nstc_hmi_1952_1955',
  'tna_pro85_92_stoke_central_library_pod_1988',
  'tna_pro85_2045_stoke_central_library_pod_1997',
  'lg_1866_23149_hanley_art_awards',
  'lg_1932_33856_stoke_city_museum_approved',
  'lg_1973_45876_hanley_central_library_broad_st',
  'lg_1974_46243_hanley_central_library_structure_plan',
  'lg_1978_47520_hanley_central_library_deposit',
  'hansard_1887_08_23_woodall_hanley_art_museum',
  'hansard_1938_07_27_hollins_nstc_silicosis',
  'hansard_1956_06_21_eccles_nstc_technical',
  'hansard_1974_12_13_neave_stoke_museum_grant',
  'hansard_2023_01_18_gullis_potteries_museum_cdf',
  'ia_1849_select_committee_schools_of_design_hanley',
  'ia_1859_sixth_report_science_art_hanley_pall_mall',
  'ia_1868_hanley_school_of_art_building_grant',
  'ia_1870_hanley_school_of_art_james_carter',
  'ia_1890_greenwood_public_libraries_3rd_ed_hanley',
  'ia_1891_greenwood_public_libraries_4th_ed_hanley',
  'ia_1901_museums_journal_vol1_hanley_museum',
  'ia_1911_directory_of_museums_hanley_caddie',
  'ia_mccolvin_year_book_hanley_libraries',
  'ukpga_1964_75_public_libraries_museums_act',
  'uksi_1992_2097_stoke_college_fe_corporation',
] as const;

const ABBEY_HULTON_WAVE3_SOURCE_IDS = [
  'tna_char12_6_23_william_richard_sutton_will_1900',
  'tna_ts18_639_sutton_v_ag_schemes_1903_1926',
  'tna_ts18_1190_sutton_v_ag_bequest_1901_1927',
  'tna_hlg49_1497_sutton_model_dwellings_1913_1926',
  'tna_hlg43_93_stoke_housing_schemes_1919_1929',
  'tna_hlg44_507_stoke_housing_plan_1928_1929',
  'tna_hlg23_2101_tinkersclough_hanley_no1_1934',
  'tna_hlg23_2102_tinkersclough_hanley_no2_1934',
  'tna_hlg23_7495_hanley_no8_clearance_1936',
  'tna_hlg23_11973_hanley_no16_clearance_1937',
  'tna_hlg23_19664_hanley_no40_clearance_1939',
  'tna_ed21_39716_hamilton_rd_school_1922_1931',
  'tna_ed21_61039_hamilton_rd_school_1936',
  'tla_acc2983_010_sutton_octavia_hill_1906',
  'tla_acc2983_031_sutton_minutes_1927_1931',
  'tla_acc2983_032_sutton_minutes_1931_1934',
  'tla_acc2983_033_sutton_minutes_1934_1938',
  'tla_acc2983_034_sutton_minutes_1939_1942',
  'wellcome_b30139399_stoke_moh_1923',
  'wellcome_b30139405_stoke_moh_1924',
  'wellcome_b30139442_stoke_moh_1933',
  'wellcome_b30139454_stoke_moh_1934',
  'wellcome_b30139478_stoke_moh_1936',
  'wellcome_b3013948x_stoke_moh_1937',
  'wellcome_b30139491_stoke_moh_1938',
  'hansard_1928_12_12_stoke_council_houses_shacks',
  'hansard_1933_06_07_stoke_first_five_year_clearance',
  'hansard_1934_04_09_stoke_rental_shortfall',
  'hansard_1938_02_15_ellis_smith_hanley_overcrowding',
  'lg_1922_32717_copeland_farm_abbey_hulton',
  'lg_1936_34329_abbey_pharmacy_abbey_hulton',
  'lg_1937_34434_james_rowley_postman_abbey_hulton',
  'ukpga_1924_wheatley_housing_act',
  'ukpga_1930_greenwood_housing_act',
  'ukpga_1936_housing_act_consolidation',
] as const;

describe('Wave 3 — Hanley Library/Museum/Art School & Interwar Abbey Hulton Estates Stories', () => {
  it('registers all 70 net-new primary records with synced archive counts', () => {
    expect(Object.keys(SOURCES).length).toBe(SOURCES_COUNT);
    expect(SOURCES_COUNT).toBeGreaterThanOrEqual(5758);
    expect(STORIES_COUNT).toBe(70);
    expect(LOCAL_STORIES.length).toBeGreaterThanOrEqual(70);
    expect(MAP_LANDMARKS.length).toBeGreaterThanOrEqual(141);
    expect(TIMELINE.length).toBeGreaterThanOrEqual(230);

    expect(HANLEY_WAVE3_SOURCE_IDS).toHaveLength(35);
    expect(ABBEY_HULTON_WAVE3_SOURCE_IDS).toHaveLength(35);

    for (const sid of [...HANLEY_WAVE3_SOURCE_IDS, ...ABBEY_HULTON_WAVE3_SOURCE_IDS]) {
      expect(sid in SOURCES, `Missing Wave 3 sourceId: ${sid}`).toBe(true);
    }
  });

  it('publishes both new public From-0 Stories with unique covers, landmarks, and curated films', () => {
    const hanley = LOCAL_STORIES.find((s) => s.id === 'hanley-libraries-museum-art-school');
    const abbey = LOCAL_STORIES.find(
      (s) => s.id === 'abbey-hulton-interwar-estates-sutton-dwellings'
    );

    expect(hanley).toBeDefined();
    expect(abbey).toBeDefined();
    expect(hanley?.landmarkId).toBe('hanley-pall-mall-library-museum');
    expect(hanley?.heroImageFile).toBe(
      'pasttrack_1963_pall_mall_and_the_old_central_libr_38212.jpg'
    );
    expect(abbey?.landmarkId).toBe('eaves-lane-greasley-road-abbey-hulton');
    expect(abbey?.heroImageFile).toBe('pasttrack_1964_greasley_road_abbey_hulton_33111.jpg');
    expect(abbey?.matchedFilms?.some((f) => f.title.includes('Carnival of the Queens'))).toBe(true);
  });

  it('records both Wave 3 dossiers and homonym exclusions in archivalRecords.json', () => {
    const ids = new Set(archivalRecords.transcriptions.map((t) => t.id));
    expect(ids.has('rec-hanley-library-museum-art-school-1847-2023')).toBe(true);
    expect(ids.has('rec-abbey-hulton-interwar-estates-sutton-dwellings-1900-1939')).toBe(true);

    const excludedNames = archivalRecords.excludedHomonyms.map((h) => h.name);
    expect(excludedNames.some((n) => n.includes('Hanley Castle'))).toBe(true);
    expect(excludedNames.some((n) => n.includes('Trent Vale'))).toBe(true);
  });
});
