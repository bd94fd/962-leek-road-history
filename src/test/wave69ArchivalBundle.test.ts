// @vitest-environment node
import { describe, expect, it } from 'vitest';
import archivalRecords from '../data/archivalRecords.json';
import { GALLERY_ITEMS } from '../data/galleryData';
import { GALLERY_COUNT, SOURCES_COUNT } from '../data/landingData';
import { SOURCES, type SourceId } from '../data/sources';
import { TIMELINE } from '../data/timelineData';

const TRACK_A_IDS: readonly SourceId[] = [
  'tna_ho45_260_staffs_1842_disturbances',
  'tna_ho45_260a_staffs_1842_chartist_leader',
  'tna_ho45_270a_staffs_1842_strikes',
  'tna_ho45_431_staffs_1843_disturbances',
  'tna_ho45_647_staffs_1844_coal_miners',
  'tna_ho41_16_disturbance_entry_book_1840_1842',
  'tna_ho41_17_disturbance_entry_book_1842_1843',
  'tna_assi6_6_hanley_special_commission_1842',
  'tna_ts11_596_staffs_riots_1842',
  'tna_ts11_597_1955_staffs_riots_1842',
  'tna_ts11_597_1956_staffs_riots_1842',
  'tna_ts11_598_staffs_riots_1842',
  'tna_ts11_599_staffs_riots_1842',
  'tna_ts11_600_staffs_riots_1842',
  'tna_ts11_601_staffs_riots_1842',
  'tna_ts11_602_1961_staffs_riots_1842',
  'tna_ho18_89_62_james_slack_1842',
  'tna_ho18_90_27_william_spilsbury_1842',
  'tna_ho18_94_18_jervis_phillips_1842',
  'tna_ho18_95_22_daniel_steele_1842',
  'tna_ho18_95_41_joseph_whiston_1842',
  'tna_ho18_116_13_charles_simpson_1843',
  'tna_ho18_118_18_joseph_capper_1843_1844',
  'tna_ho18_129_34_henry_gibson_1844',
  'tna_ho18_131_51_george_nixon_1844',
  'tna_mh12_11196_302_stoke_1842_aug',
  'tna_mh12_11196_317_weale_lowndes_1842_sep',
  'gazette_1842_20129_p2211_royal_proclamation',
  'hansard_1842_07_01_vol64_c876_potteries_distress',
  'hansard_1842_07_21_vol65_c433_hanley_collieries',
  'hansard_1843_02_21_vol66_c1040_tindal_stafford',
  'hansard_1843_02_28_vol67_c73_ashley_potteries',
  'hansard_1843_03_28_vol68_c80_stafford_trial',
  'hansard_1843_05_01_vol68_c1132_special_commission_costs',
  'ia_state_trials_ns_vol4_1892_cooper_tindal',
  'ia_life_of_thomas_cooper_1872_crown_bank',
];

const TRACK_B_IDS: readonly SourceId[] = [
  'tna_ho45_7570_potteries_factory_acts_1864_1866',
  'tna_ho45_9851_b12393e_potteries_lead_vol1',
  'tna_ho45_9852_b12393e_potteries_lead_vol2',
  'tna_ho45_9853_b12393e_potteries_lead_vol3',
  'tna_ho45_9933_b26610_potteries_lady_inspector',
  'tna_ho45_9988_x74420_potteries_lead_inquests',
  'tna_ho45_10420_r69_lead_poisoning_return',
  'tna_pin12_25_diseases_pottery_workers',
  'tna_pin12_26_silicosis_committee_pottery',
  'tna_pin12_82_silicosis_medical_scheme_pottery',
  'tna_lab2_2152_shw529084_8_silicosis_draft_1930',
  'tna_lab2_2152_shw529084_28_bpmf_silicosis_1931',
  'tna_lab2_2152_shw529084_31_silicosis_agreement_1932',
  'tna_lab62_36_silicosis_pottery_1942_1943',
  'tna_lab14_270_draft_pottery_welfare_1938_1947',
  'tna_lab14_1014_pottery_welfare_inquiry_1949',
  'tna_lab14_577_pottery_jsc_1954_1959',
  'tna_lab14_653_pottery_pilot_survey_1956_1958',
  'sca_sd4842_1_61_pottery_silicosis_registers',
  'wellcome_qf2g94xt_1843_childrens_employment',
  'wellcome_ue2au54w_1863_childrens_employment',
  'wellcome_x8jwujfw_1864_arlidge_stoke_mortality',
  'wellcome_yb4b65uj_1892_arlidge_occupations',
  'wellcome_px3u7h7w_1893_potteries_inquiry_c7240',
  'wellcome_tfgdgda4_1899_burton_lead_pottery',
  'ukpga_1864_c48_factory_acts_extension',
  'gazette_1932_33829_p3414_pottery_silicosis_regs',
  'gazette_1947_38097_p4807_pottery_health_regs',
  'gazette_1949_38518_p388_draft_pottery_welfare_regs',
  'gazette_1950_38822_p417_pottery_welfare_regs',
  'uksi_1950_65_pottery_health_welfare_regs',
  'hansard_1913_05_01_vol52_potteries_lead_poisoning',
  'hansard_1948_05_11_vol450_stoke_silicosis',
  'hansard_1949_02_01_vol460_north_staffs_pneumoconiosis',
  'hansard_1950_07_13_vol477_north_staffs_disabled_men',
];

const TRACK_C_IDS: readonly SourceId[] = [
  'tna_mh12_stoke_425_subseries',
  'tna_mh12_11458_stoke_union_1834_1838',
  'tna_mh12_11459_stoke_union_1839_1841',
  'tna_mh12_11503_hanley_sanitary_1893_1896',
  'tna_mh12_11504_hanley_sanitary_1897_1900',
  'tna_mh32_22_farnall_midland_1848_1852',
  'tna_mh13_84_64_gbh_stoke_hanley_1853',
  'tna_mh13_84_136_gbh_stoke_hanley_1854',
  'gazette_1894_26583_p7649_stoke_union_order',
  'gazette_1909_28252_p3767_workhouse_stocktaker',
  'gazette_1912_28671_p9486_workhouse_nurses',
  'cced_loc_3031_bucknall_chapel_1540_1716',
  'cced_loc_2874_bucknall_parish_1716_1835',
  'cced_loc_2937_hanley_st_john_1740_1835',
  'cced_loc_12008_bucknall_chapelry_school_1639',
  'cced_loc_3114_bucknall_school_1767',
  'gazette_1845_20435_p206_cobridge_bucknall_boundary',
  'gazette_1865_23014_p4464_cobridge_bucknall_boundary',
  'tna_prob11_1508_20_george_taylor_hanley_1810',
  'tna_prob11_1622_359_john_mare_hanley_1819',
  'tna_prob11_1939_320_ralph_leigh_hanley_1841',
  'tna_prob11_2015_243_thomas_cox_hanley_1845',
  'tna_prob11_2092_154_rev_aitkens_hanley_1849',
  'tna_c1_277_30_alleyn_v_abbot_hulton_1504',
  'tna_c1_374_73_walkelate_v_neke_1504',
  'tna_c1_1058_64_65_rowley_v_cradoke_1538',
  'tna_c1_1236_6_7_hanley_v_bolde_1544',
  'tna_c2_eliz_m9_44_machem_v_cradock_bucknall',
  'tna_c3_185_3_vyse_v_egerton_botteslow',
  'tna_c11_846_152_boulton_v_prichard_1715',
  'tna_c11_2260_32_colclough_v_sudell_1740',
  'tna_c54_14621_6_botteslow_pilkington_charity_1853',
  'tna_sc6_henviii_7428_hulton_abbey_1537_1539',
  'tna_sc6_henviii_3353_hulton_abbey_1538_1540',
  'tna_dl30_240_1_duchy_court_rolls_1649_1650',
];

const TRACK_D_IDS: readonly SourceId[] = [
  'tna_wo416_353_151_gilbert_talbot_pow',
  'tna_adm363_588_141_samuel_barlow_rn',
  'tna_wo69_1_387_william_buxton_rha_1805',
  'tna_adm158_53_5_35_thomas_keeling_rm',
  'tna_wo69_150_103_robert_proctor_ra_1847',
  'tna_adm188_98_90830_joseph_trickett_1875',
  'tna_adm188_186_135800_james_kay_1885',
  'tna_adm188_344_198600_john_bayley_1898',
  'tna_adm188_1107_101045_jesse_best_1904',
  'tna_adm188_913_23065_jesse_best_1914',
  'tna_adm188_1095_1491_john_newbrooks_1905',
  'tna_adm188_1063_22583_thomas_hodgkinson_1916',
  'tna_adm157_3052_11_james_smith_rm_1897',
  'lpl_cc_arch_4_20_11_bucknall_church_hall_1956',
  'ia_pottery_gazette_vol35_1910_p312_ashworth',
  'ia_ceramic_society_vol17_1918_p21_preston',
  'ia_vch_stafford_vol1_1908_p64_p338',
  'ia_wsas_vol3_1882_p323_subsidy_1583',
  'ia_wsas_vol15_1894_p365_p391_final_concords',
  'ia_wsas_1913_p367_bucknall_ipm_1355',
  'ia_wsas_1916_p111_badecanwell_bucknall',
  'ia_wsas_1917_p154_stephen_de_ireton',
  'gazette_1839_19792_p2316_corridor_railway_notice',
  'gazette_1863_22787_p5315_pirehill_highway_district',
  'gazette_1863_22790_p5614_abbey_hulton_canal_rail',
  'gazette_1895_26684_p6922_botteslow_tramways',
  'gazette_1919_31656_p14444_omnibus_route_3',
  'gazette_1921_32360_p4818_st_jude_hanley_boundary',
  'gazette_1937_34448_p6743_abbey_hulton_curacy',
  'hansard_1949_03_22_vol463_remploy_leek_road',
  'hansard_1959_07_22_vol609_stoke_milton_road',
  'hansard_2020_10_20_vol682_local_clean_air_bucknall',
];

const WAVE_69_MILESTONE_IDS = [
  '1355-bucknall-inquisition-post-mortem',
  '1537-hulton-abbey-ministers-accounts-chancery',
  '1584-bucknall-clergy-succession-pcc-wills',
  '1834-stoke-poor-law-union-sanitary-orders',
  '1842-july-hanley-colliery-stoppages',
  '1842-aug-hanley-crown-bank-riots',
  '1842-oct-stafford-special-commission',
  '1864-potteries-factory-acts-extension',
  '1893-potteries-lead-poisoning-inquiry',
  '1919-hanley-milton-omnibus-route-3',
  '1932-potteries-silicosis-welfare-regulations',
  '1959-leek-road-widening-safety-debate',
] as const;

describe('Wave 69 — 138 Primary Historical Records & 12 Timeline Milestones', () => {
  it('maintains synchronized SOURCES_COUNT and preserves all private archive images', () => {
    expect(GALLERY_COUNT).toBe(GALLERY_ITEMS.length);
    expect(GALLERY_ITEMS.length).toBeGreaterThanOrEqual(1271);
    expect(SOURCES_COUNT).toBeGreaterThanOrEqual(2403);
    expect(Object.keys(SOURCES)).toHaveLength(SOURCES_COUNT);
  });

  it('registers all 138 verified primary/official records across Tracks A–D with zero duplicates', () => {
    expect(TRACK_A_IDS).toHaveLength(36);
    expect(TRACK_B_IDS).toHaveLength(35);
    expect(TRACK_C_IDS).toHaveLength(35);
    expect(TRACK_D_IDS).toHaveLength(32);

    const allIds = [...TRACK_A_IDS, ...TRACK_B_IDS, ...TRACK_C_IDS, ...TRACK_D_IDS];
    expect(new Set(allIds).size).toBe(138);

    for (const id of allIds) {
      const record = SOURCES[id];
      expect(record, `Missing source ${id}`).toBeDefined();
      expect(['primary', 'official']).toContain(record.sourceTier);
      expect('url' in record ? record.url : '').toMatch(/^https:\/\//);
    }

    const gazette20435 = Object.values(SOURCES).filter(
      (s) => 'url' in s && s.url === 'https://www.thegazette.co.uk/London/issue/20435/page/206'
    );
    expect(gazette20435).toHaveLength(1);
  });

  it('covers all 138 new sources in verified archivalRecords.json archive_slot entries and logs homonym exclusions', () => {
    const w69Records = archivalRecords.transcriptions.filter((t) => t.id.startsWith('w69_track_'));
    expect(w69Records).toHaveLength(17);

    const ledgerSourceIds = new Set(w69Records.flatMap((t) => t.sourceIds));
    const allIds = [...TRACK_A_IDS, ...TRACK_B_IDS, ...TRACK_C_IDS, ...TRACK_D_IDS];
    for (const id of allIds) {
      expect(ledgerSourceIds.has(id), `Missing ledger link for ${id}`).toBe(true);
    }

    expect(archivalRecords.excludedHomonyms.some((h) => h.name.includes('20144'))).toBe(true);
    expect(archivalRecords.excludedHomonyms.some((h) => h.name.includes('HO 45/268'))).toBe(true);
    expect(archivalRecords.excludedHomonyms.some((h) => h.name.includes('HO 52'))).toBe(true);
    expect(archivalRecords.excludedHomonyms.some((h) => h.name.includes('Shropshire'))).toBe(true);
  });

  it('adds all 12 chronological timeline milestones with valid source links', () => {
    expect(TIMELINE.length).toBeGreaterThanOrEqual(113);
    const byId = new Map(TIMELINE.map((e) => [e.id, e]));
    for (const id of WAVE_69_MILESTONE_IDS) {
      const ev = byId.get(id);
      expect(ev, `Missing timeline milestone ${id}`).toBeDefined();
      expect(ev?.sourceIds.length).toBeGreaterThanOrEqual(3);
    }
  });
});
