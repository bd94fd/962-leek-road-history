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

const TRACK_A_STORY_ID = 'bullers-milton-electrical-porcelain-and-foundries';
const TRACK_B_STORY_ID = 'staffordshire-sentinel-and-hanley-printers';

const TRACK_A_SOURCE_IDS = [
  'tna_rail797_304_buller_jobson_1887',
  'tna_bt31_3495_21246_buller_jobson_1885',
  'tna_bt34_389_21246_buller_jobson_liquidator',
  'tna_copy1_150_67_bullers_china_plate_1899',
  'tna_copy1_540_308_bullers_lacre_van_1909',
  'tna_j137_25_4_jackson_bros_milton_1955',
  'tna_bt31_6873_48341_taylor_tunnicliff_1896',
  'lancs_ddx1219_1_29_bullers_hanley_machinery_1912',
  'sro_4531_2_6ab_bullers_milton_insurance_plans',
  'sro_4531_2_7_bullers_milton_insurance_1966',
  'sro_4531_2_8_bullers_milton_layout_1966',
  'sro_4531_2_10_bullers_milton_site_plans_1965',
  'sro_4531_2_12ab_bullers_milton_os_copies',
  'sro_4531_2_13_bullers_milton_os_1968',
  'sro_4531_5_1_eoa_hanley_os_1964',
  'lg_23191_buller_divett_joiners_square_1866',
  'lg_23466_buller_and_co_1869',
  'lg_23615_buller_patent_1232_1870',
  'lg_24063_buller_patent_211_1874',
  'lg_24193_buller_hughes_harris_1875',
  'lg_26095_buller_jobson_reconstruction_1890',
  'lg_26102_buller_jobson_confirmation_1890',
  'lg_26720_bullers_ltd_1896',
  'lg_26840_bullers_ltd_1897',
  'lg_26872_ew_buller_estate_1897',
  'lg_27088_bullers_telegraph_construction_1899',
  'lg_41748_allied_insulators_merger_1959',
  'lg_41748_taylor_tunnicliff_creditors_1959',
  'lg_44624_milton_bullers_traffic_order_1968',
  'lg_44847_taylor_tunnicliff_eastwood_water_1969',
  'lg_46229_allied_insulators_dividend_1974',
  'lg_46858_allied_insulators_dividend_1976',
  'lg_47192_allied_insulators_dividend_1977',
  'hansard_1953_06_26_ellis_smith_merchandise_marks',
  'hansard_1985_03_15_winnick_bullers_engineering',
] as const;

const TRACK_B_SOURCE_IDS = [
  'tna_bt41_652_3567_staffs_sentinel_1844',
  'tna_bt31_385_1433_staffs_sentinel_1859',
  'tna_bt31_32904_228146_northcliffe_1928',
  'tna_ho251_361_royal_commission_sentinel_1947',
  'tna_ho251_3_royal_commission_northcliffe_1947',
  'tna_lt8_375_wood_mitchell_lands_tribunal_1976',
  'tna_ir139_123_wood_mitchell_tax_precedent_1977',
  'tna_bt31_8302_60299_allbut_daniel_1899',
  'tna_bt34_1541_60299_allbut_daniel_liquidator',
  'tna_rail532_80_nsr_posters_allbut_daniel',
  'tna_mh13_229_91_board_of_health_sentinel_1855',
  'tna_mh13_64_349_local_govt_sentinel_1863',
  'tna_mh13_84_16_hanley_public_health_1851',
  'wsl_323_43_80_sentinel_issue1_1854',
  'sro_d4023_3_1_sentinel_minnie_pit_1919',
  'sca_sd1256_fh4_830_thomas_allbut_receipts_1830',
  'lse_hca_che_5_67_evening_sentinel_1971',
  'lg_18330_thomas_allbut_hanley_1827',
  'lg_21116_allbut_son_hobson_1850',
  'lg_21397_thomas_edwin_allbut_1852',
  'lg_27540_allbut_daniel_windup_1903',
  'lg_27669_allbut_daniel_liquidation_1904',
  'lg_27751_wood_mitchell_oriel_works_1905',
  'lg_28345_allbut_daniel_strikeoff_1910',
  'lg_48993_sentinel_carmelite_house_1982',
  'lg_61757_webberley_ltd_percy_street_2016',
  'hansard_1924_03_27_lead_poisoning_martha_porter',
  'hansard_1927_06_30_samuel_clowes_pottery_tariff',
  'hansard_1941_09_11_ellis_smith_miners_buses',
  'hansard_1950_11_24_newsprint_rationing_sentinel',
  'hansard_1985_05_07_mark_fisher_sentinel_vat',
  'ia_1805_t_allbut_hanley_imprint_b30389975',
  'ia_1881_spanton_allbut_daniel_b2226842x',
  'ia_1905_faulds_wood_mitchell_b28070021',
  'ia_1915_faulds_wood_mitchell_b30621239',
] as const;

describe('Stories #67 & #68 — Bullers/Jackson Bros Milton & Staffordshire Sentinel/Hanley Printers (+70 verified primary records)', () => {
  it('registers all 70 net-new primary/official sources and syncs live SOURCES_COUNT, STORIES_COUNT, and TIMELINE', () => {
    expect(Object.keys(SOURCES).length).toBe(SOURCES_COUNT);
    expect(SOURCES_COUNT).toBeGreaterThanOrEqual(6061);
    expect(STORIES_COUNT).toBe(70);
    expect(LOCAL_STORIES.length).toBeGreaterThanOrEqual(70);
    expect(TIMELINE.length).toBeGreaterThanOrEqual(224);

    for (const sid of [...TRACK_A_SOURCE_IDS, ...TRACK_B_SOURCE_IDS]) {
      expect(sid in SOURCES, `Missing sourceId: ${sid}`).toBe(true);
      expect(['primary', 'official']).toContain(SOURCES[sid].sourceTier);
    }

    const trIds = new Set(archivalRecords.transcriptions.map((t) => t.id));
    expect(trIds.has('rec-bullers-joiners-square-milton-tna-sro-1885-1968')).toBe(true);
    expect(trIds.has('rec-bullers-allied-insulators-gazette-hansard-1866-1985')).toBe(true);
    expect(trIds.has('rec-sentinel-hanley-printers-tna-discovery-1830-1982')).toBe(true);
    expect(trIds.has('rec-sentinel-hanley-printers-gazette-hansard-ia-1805-2016')).toBe(true);
  });

  it('publishes both Expanded From-0 Stories with unique covers, <= 1 matched inline photo per paragraph, and aligned audio scripts', () => {
    const galleryByFile = new Map(GALLERY_ITEMS.map((g) => [g.file, g]));

    const storyA = LOCAL_STORIES.find((s) => s.id === TRACK_A_STORY_ID);
    const storyB = LOCAL_STORIES.find((s) => s.id === TRACK_B_STORY_ID);
    expect(storyA).toBeDefined();
    expect(storyB).toBeDefined();

    expect(storyA?.heroImageFile).toBe(
      'pasttrack_1964_the_view_east_over_bullers_electrical_porc_33182.jpg'
    );
    expect(storyB?.heroImageFile).toBe(
      'potteries_1895_sentinel_newspaper_building_trinity_stre_image.jpg'
    );
    expect(storyB?.landmarkId).toBe('bethesda-methodist-chapel-hanley');

    for (const sid of TRACK_A_SOURCE_IDS) {
      expect(storyA?.sourceIds).toContain(sid);
    }
    for (const sid of TRACK_B_SOURCE_IDS) {
      expect(storyB?.sourceIds).toContain(sid);
    }

    for (const [storyId, expectedInlineCount] of [
      [TRACK_A_STORY_ID, 5],
      [TRACK_B_STORY_ID, 5],
    ] as const) {
      const story = LOCAL_STORIES.find((s) => s.id === storyId);
      const cues = STORY_INLINE_PHOTOS[storyId] ?? [];
      expect(cues).toHaveLength(expectedInlineCount);

      const paraIndices = cues.map((c) => c.paragraphIndex);
      expect(new Set(paraIndices).size).toBe(paraIndices.length);

      for (const cue of cues) {
        const meta = galleryByFile.get(cue.file);
        expect(meta, `Missing gallery item for ${cue.file}`).toBeDefined();
        expect(meta?.linkageScope).not.toBe('wider_potteries_unpinned');
      }

      const script =
        audioNarrationScripts.tracks[
          `story:${storyId}` as keyof typeof audioNarrationScripts.tracks
        ];
      expect(script).toBeDefined();
      expect(script.segments.length).toBe((story?.paragraphs.length ?? 0) + 1);
    }
  });
});
