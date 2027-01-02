import { describe, expect, it } from 'vitest';
import archivalRecords from '../data/archivalRecords.json';
import { SOURCES_COUNT } from '../data/landingData';
import { LANDMARK_INDEX } from '../data/landmarkIndex';
import { LOCAL_STORIES } from '../data/localStories';
import secondaryLeads from '../data/secondaryLeads.json';
import { SOURCES } from '../data/sources';
import { TIMELINE } from '../data/timelineData';

const NEW_SYNC_145_TO_154A_SOURCE_IDS = [
  // Sync #145 (9)
  'london_gazette_19468_p420_manchester_south_union_railway_1837',
  'london_gazette_19470_p508_manchester_south_union_railway_1837',
  'pa_yhl_po_pb_3_plan1837_m6_msur_stoke_leek',
  'pa_yhl_po_pb_3_plan1837_m14_msur_book_of_ref',
  'pa_yhc_cl_pb_6_plan1837_108_msur_commons',
  'pa_yhc_cl_pb_6_plan1838_74_msur_commons_1838',
  'tna_rail466_1_msur_plans_sections_1836',
  'tna_rail1075_416_msur_prospectus_map_1836',
  'wcro_qs_111_104_msur_branches_1837',
  // Sync #147 & #151 (3)
  'wikisource_folklore_journal_1889_booked_for_bucknall',
  'wikisource_alumni_oxonienses_rev_walter_humphrys_bucknall',
  'sro_ex_d_and_c_b_a_13ii_qab_returns_1714_1716',
  // Sync #149 & #152-#154 Part A farms/builders (6)
  'london_gazette_32918_p2242_church_farm_bucknall_1924',
  'london_gazette_34382_p1947_leese_peers_builders_bucknall_1937',
  'london_gazette_24698_p2344_hanley_hayes_farm_wood_1879',
  'london_gazette_35487_p1199_hanley_hayes_farm_auction_1942',
  'london_gazette_44687_p10611_hanley_hayes_farm_goodwin_1968',
  'edinburgh_gazette_19568_p1518_pool_house_farm_weston_1974',
  // Sync #149 & #154 Part A chapels/worship (3)
  'london_gazette_27594_p5555_primitive_methodist_bucknall_1903',
  'london_gazette_47042_p14076_kingdom_hall_ruxley_road_1976',
  'london_gazette_48134_p4476_worship_cancellations_1980',
] as const;

describe('Notion Syncs #145-#154 Part A ingestion & verification', () => {
  it('registers all 21 net-new verified primary sources and keeps SOURCES_COUNT in sync', () => {
    expect(NEW_SYNC_145_TO_154A_SOURCE_IDS).toHaveLength(21);
    expect(SOURCES_COUNT).toBe(Object.keys(SOURCES).length);
    for (const id of NEW_SYNC_145_TO_154A_SOURCE_IDS) {
      expect(SOURCES[id], `Missing source ${id}`).toBeDefined();
    }
  });

  it('fixes the Ward (1843) citation error across sources, timeline, archive, and St Marys story', () => {
    const ward = SOURCES.ward_1843_bucknall_st_marys_rebuilding;
    expect(ward).toBeDefined();
    expect(ward?.label).not.toMatch(/1714.*Shallcross.*Wood/i);
    expect(ward?.archiveRef).toMatch(/n343/);
    expect(ward?.archiveRef).toMatch(/n587/);

    const evt = TIMELINE.find((e) => e.id === '1695-bucknall-charities-parish-separation');
    expect(evt).toBeDefined();
    const evtText = `${evt?.title ?? ''} ${evt?.detail ?? ''}`;
    expect(evtText).not.toMatch(/1714.*Shallcross.*Wood/i);
    expect(evt?.sourceIds).toContain('sro_ex_d_and_c_b_a_13ii_qab_returns_1714_1716');

    const story = LOCAL_STORIES.find((s) => s.id === 'village-school-and-st-marys');
    expect(story).toBeDefined();
    expect(story?.paragraphs.join(' ')).not.toMatch(/four years after local benefactors/i);
    expect(story?.sourceIds).toContain('sro_ex_d_and_c_b_a_13ii_qab_returns_1714_1716');
    expect(story?.sourceIds).toContain('wikisource_folklore_journal_1889_booked_for_bucknall');
    expect(story?.sourceIds).toContain('wikisource_alumni_oxonienses_rev_walter_humphrys_bucknall');
  });

  it('isolates narrowed TNA census ranges to #private/962 and excludes RG 14/19787 Bucknall Lincs', () => {
    const excluded = archivalRecords.excludedHomonyms as Array<{
      name: string;
      reason: string;
    }>;
    expect(excluded.some((e) => e.name.includes('RG 14/19787'))).toBe(true);

    const slot = archivalRecords.transcriptions.find((r) => r.id === 'slot-tna-censuses-1911-1939');
    expect(slot).toBeDefined();
    expect(slot?.archiveReference).toMatch(/RG 14\/16512–16548, 16609–16613/);
    expect(slot?.archiveReference).toMatch(/RG 15\/12643–12681, 12751–12756/);
    expect(slot?.archiveReference).toMatch(/RG 101\/5273–5315/);
    expect(slot?.notes).toMatch(/private house-dossier slot/i);
  });

  it('enriches Raikes (1908) metrics and keeps Abbey Hulton silver threepence lead quarantined', () => {
    const raikes = SOURCES.ia_b21358278_raikes_1908_hanley_sewage_works;
    expect(raikes).toBeDefined();
    expect(raikes?.label).toMatch(/97%/);
    expect(raikes?.label).toMatch(/65,000/);
    expect(raikes?.label).toMatch(/George Kent/);

    const lead = secondaryLeads.leads.find(
      (l) => l.id === 'lead_sync130_abbey_hulton_roman_silver_coins'
    );
    expect(lead).toBeDefined();
    expect(lead?.verificationStatus).toBe('unverified');
    expect(lead?.notes).toMatch(/Numismatic Chronicle/i);
    expect(lead?.notes).toMatch(/WWII-era deposit/i);
    expect(lead?.notes).toMatch(/NOT ancient or Romano-British antiquity/i);
  });

  it('cross-links verified corridor Wikidata Q-ids and weaves all 21 sources into the 5 target Stories', () => {
    const wikidataIds = LANDMARK_INDEX.map((l) => l.wikidataId).filter(Boolean);
    for (const qid of [
      'Q4983423',
      'Q4983425',
      'Q1334635',
      'Q4664035',
      'Q104248875',
      'Q26490391',
      'Q4894871',
    ]) {
      expect(wikidataIds).toContain(qid);
    }

    const wikidataRecord = archivalRecords.transcriptions.find(
      (r) => r.id === 'rec-sync149-154a-bucknall-farms-builders-wikidata'
    );
    expect(wikidataRecord).toBeDefined();
    const wdBlob = `${wikidataRecord?.transcriptionText ?? ''} ${wikidataRecord?.notes ?? ''}`;
    for (const qid of [
      'Q4983423',
      'Q105784277',
      'Q104248875',
      'Q4983425',
      'Q1334635',
      'Q4664035',
      'Q105775012',
      'Q26490391',
      'Q4894871',
    ]) {
      expect(wdBlob).toContain(qid);
    }

    const targetStoryIds = [
      'milton-fenton-manor-branch-railways',
      'village-school-and-st-marys',
      'bucknall-farms-allotments-charities',
      'corridor-nonconformist-chapels',
      'corridor-sewage-destructor-baths',
    ] as const;

    const covered = new Set<string>();
    for (const storyId of targetStoryIds) {
      const story = LOCAL_STORIES.find((s) => s.id === storyId);
      expect(story, `Missing story ${storyId}`).toBeDefined();
      for (const sid of story?.sourceIds ?? []) {
        covered.add(sid);
      }
    }
    for (const sid of NEW_SYNC_145_TO_154A_SOURCE_IDS) {
      expect(covered.has(sid), `New source ${sid} not linked in target Stories`).toBe(true);
    }
  });
});
