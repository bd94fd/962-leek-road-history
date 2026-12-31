// @vitest-environment node
import { describe, expect, it } from 'vitest';
import archivalRecords from '../data/archivalRecords.json';
import audioNarrationScripts from '../data/audioNarrationScripts.json';
import { GALLERY_ITEMS } from '../data/galleryData';
import { SOURCES_COUNT, STORIES_COUNT } from '../data/landingData';
import { LOCAL_STORIES } from '../data/localStories';
import { SOURCES } from '../data/sources';
import { STORY_INLINE_PHOTOS } from '../data/storyNarrativePolish';
import { TIMELINE } from '../data/timelineData';

const TRACK_A_STORY_ID = 'hanley-department-stores-shopping-streets-and-exchange';
const TRACK_B_STORY_ID = 'bucknall-district-nursing-midwifery-and-infant-welfare';

const TRACK_A_SOURCE_IDS = [
  'lg_28005_bratt_dyke_dissolution_1907',
  'lg_34270_mcilroys_hanley_mvl_1936',
  'lg_34284_mcilroys_bon_marche_1936',
  'sro_d1798_684_24_14_bratt_dyke_stafford_1964',
  'lg_46196_bratt_dyke_stafford_street_1974',
  'lg_48277_huntbach_liquidation_1980',
  'lg_48569_bratt_dyke_stafford_dissolution_1981',
  'lg_53025_bratt_dyke_receivership_1992',
  'hansard_1937_12_22_distributive_trades_hanley',
  'he_listed_1195851_tontine_shops_hanley',
  'tna_bt43_72_361927_bold_piccadilly_1881',
  'sca_sd4842_34_13_lowndes_fountain_sq_1898',
  'sro_d3438_29_piccadilly_shop_offices_1931',
  'sro_d4452_4_12_4_48_piccadilly_deeds',
  'sro_4531_6_6_fountain_square_plan',
  'sro_d1502_21_29_huntbach_goodson_access',
  'hansard_1958_05_07_harriet_slater_hanley_shopping',
  'lg_43270_lamb_street_draft_stopping_up_1964',
  'tna_mt78_245_21_lamb_street_order_1964',
  'lg_43373_lamb_street_final_order_1964',
  'lg_46525_fountain_square_traffic_order_1975',
  'lg_46743_hanley_buses_only_loop_1975',
  'lg_50482_hanley_pedestrianisation_order_1986',
  'lg_51797_potteries_shopping_centre_parking_1989',
  'lg_53107_hanley_pedestrian_zone_ban_1992',
  'he_listed_1195853_telephone_buildings_hanley',
  'hansard_1913_04_16_twyford_hanley_telephone',
  'hansard_1914_05_18_hanley_telephone_area',
  'hansard_1924_07_01_hanley_automatic_exchange',
  'lg_39801_james_hetchells_ism_1953',
  'lg_40171_william_bishop_ism_1954',
  'hansard_1959_07_01_stoke_std_exchange',
  'hansard_1959_07_08_stross_hanley_exchange',
  'tna_cabe5_1260_unity_house_hanley_2001',
] as const;

const TRACK_B_SOURCE_IDS = [
  'wellcome_moh_1902_stoke_b30139247',
  'wellcome_moh_1908_stoke_b30139296',
  'wellcome_lgb_1910_infant_mortality_b29006399',
  'wellcome_moh_1920_stoke_b30139375',
  'wellcome_moh_1921_stoke_b30139387',
  'wellcome_moh_1945_stoke_b30139569',
  'wellcome_moh_1948_stoke_b30139594',
  'wellcome_moh_1950_stoke_b30139612',
  'wellcome_moh_1955_stoke_b30139661',
  'wellcome_moh_1964_stoke_b30139752',
  'wellcome_moh_1972_stoke_b30139831',
  'tna_mh52_723_stoke_midwives_welfare_1936',
  'tna_mh52_724_stoke_midwives_act_1936',
  'tna_mh52_732_stoke_nhs_charges_1948',
  'tna_mh52_734_stoke_nhs_aftercare_1947',
  'tna_mh57_290_penkhull_nursery_nurses_1948',
  'tna_dv13_40_cmb_north_staffs_maternity',
  'tna_dt35_507_gnc_north_staffs_nursing_school',
  'hansard_1908_07_29_dilke_potteries_infant_mortality',
  'hansard_1944_03_30_willink_limes_maternity',
  'hansard_1957_04_15_slater_welfare_foods',
  'hansard_1959_03_02_stross_stoke_midwives_analgesia',
  'lg_31114_charles_reid_red_cross_obe_1919',
  'lg_41089_william_williamson_red_cross_bem_1957',
  'lg_46415_bucknall_smoke_control_order_30_1974',
  'ukpga_1902_midwives_act',
  'ukpga_1907_notification_of_births_act',
  'ukpga_1918_maternity_child_welfare_act',
  'ukpga_1936_midwives_act',
  'ukpga_1946_nhs_act',
  'ia_cmb_rules_1907_b28088773',
  'ia_cmb_rules_1939_b32174044',
] as const;

describe('Stories #69 & #70 — Hanley Department Stores/Exchange & Bucknall District Nursing/Midwifery (+66 verified primary records)', () => {
  it('registers all 66 net-new primary/official sources and syncs live SOURCES_COUNT, STORIES_COUNT, and TIMELINE', () => {
    expect(Object.keys(SOURCES).length).toBe(SOURCES_COUNT);
    expect(SOURCES_COUNT).toBeGreaterThanOrEqual(6127);
    expect(STORIES_COUNT).toBe(71);
    expect(LOCAL_STORIES.length).toBeGreaterThanOrEqual(70);
    expect(TIMELINE.length).toBeGreaterThanOrEqual(230);

    for (const sid of [...TRACK_A_SOURCE_IDS, ...TRACK_B_SOURCE_IDS]) {
      expect(sid in SOURCES, `Missing sourceId: ${sid}`).toBe(true);
      expect(['primary', 'official']).toContain(SOURCES[sid].sourceTier);
    }

    const trIds = new Set(archivalRecords.transcriptions.map((t) => t.id));
    expect(trIds.has('rec-hanley-department-stores-retail-streets-1815-1992')).toBe(true);
    expect(trIds.has('rec-hanley-telephone-exchange-gpo-bt-1913-2001')).toBe(true);
    expect(trIds.has('rec-bucknall-hanley-moh-infant-welfare-wellcome-1902-1972')).toBe(true);
    expect(trIds.has('rec-bucknall-midwifery-nursing-tna-hansard-statutes-1902-1983')).toBe(true);
  });

  it('publishes both Expanded From-0 Stories with unique covers, <= 1 matched inline photo per paragraph, and aligned audio scripts', () => {
    const galleryByFile = new Map(GALLERY_ITEMS.map((g) => [g.file, g]));

    const storyA = LOCAL_STORIES.find((s) => s.id === TRACK_A_STORY_ID);
    const storyB = LOCAL_STORIES.find((s) => s.id === TRACK_B_STORY_ID);
    expect(storyA).toBeDefined();
    expect(storyB).toBeDefined();

    expect(storyA?.heroImageFile).toBe(
      'pasttrack_1963_lewis_department_store_fountain_sq_38503.jpg'
    );
    expect(storyB?.heroImageFile).toBe('pasttrack_1964_nursing_headquarters_marychurch_38930.jpg');

    for (const story of [storyA, storyB]) {
      if (!story) continue;
      expect(story.paragraphs.length).toBeGreaterThanOrEqual(8);
      expect(story.openQuestions?.length ?? 0).toBeGreaterThanOrEqual(2);
      expect(story.matchedFilms?.length ?? 0).toBeGreaterThanOrEqual(2);

      const cues = STORY_INLINE_PHOTOS[story.id] ?? [];
      expect(cues.length).toBeGreaterThanOrEqual(4);

      const seenParas = new Set<number>();
      for (const cue of cues) {
        expect(seenParas.has(cue.paragraphIndex)).toBe(false);
        seenParas.add(cue.paragraphIndex);
        expect(cue.file).not.toBe(story.heroImageFile);
        const meta = galleryByFile.get(cue.file);
        expect(meta, `Missing gallery item for ${cue.file}`).toBeDefined();
        expect(meta?.linkageScope).not.toBe('wider_potteries_unpinned');
      }

      const heroMeta = galleryByFile.get(story.heroImageFile);
      expect(heroMeta).toBeDefined();
      expect(heroMeta?.linkageScope).not.toBe('wider_potteries_unpinned');

      const scripts = audioNarrationScripts.tracks as Record<
        string,
        { slug: string; segments: string[] }
      >;
      const script = scripts[`story:${story.id}`];
      expect(script, `Missing audio script for story:${story.id}`).toBeDefined();
      expect(script.segments).toHaveLength(1 + story.paragraphs.length);
    }
  });
});
