// @vitest-environment node
import { describe, expect, it } from 'vitest';
import archivalRecords from '../data/archivalRecords.json';
import homonymExclusions from '../data/homonymExclusions.json';
import { SOURCES_COUNT, STORIES_COUNT } from '../data/landingData';
import { LOCAL_STORIES } from '../data/localStories';
import secondaryLeads from '../data/secondaryLeads.json';
import { SOURCES } from '../data/sources';

const NEW_SOURCE_IDS = [
  // Sync #52 — 3 SRO D5102 marl-mine plans
  'sro_d5102_65_sneyd_burslem_peacock_marl_1896',
  'sro_d5102_66_sneyd_green_peacock_marl',
  'sro_d5102_10_bycars_burslem_cobridge_brick_1913',
  // Sync #54 — 2 1807 Act archival copies
  'sa_3614_2_105_stoke_rectory_act_1807',
  'sro_ex_dc_b_a_24_stoke_rectory_acts_1730_1900',
  // Sync #55 — 3 TNA RAIL 532 holdings
  'tna_rail532_50_nsr_plans_index_1909',
  'tna_rail532_67_nsr_register_clerks_traffic_1847_1922',
  'tna_rail532_26_nsr_directors_reports_1847_1868',
  // Sync #56 — Historic England 2026 HAR 4638
  'he_har_4638_caldon_canal_ca_2026',
  // Milton & Bucknall Parish Promotions — 10 verified primary sources
  'tna_rg13_2598_burslem_milton_1901',
  'tna_rg78_1021_burslem_milton_1911',
  'tna_rg15_12641_milton_1921',
  'tna_rg15_12642_milton_1921',
  'tna_os31_2685_milton_hanley_burslem_1887_1899',
  'ba_ms917_114_milton_burial_ground_faculty_1885',
  'sro_bc12_4_45_milton_church_extension_1964',
  'sro_bc12_8_39_milton_baptistry_1968',
  'sro_bc12_3_15_bucknall_choir_stalls_1963',
  'sro_bc12_3_16_bucknall_choir_vestry_1963',
  // Job Meigh Ash Hall Promotions — 10 verified primary sources
  'sca_sd1256_emt8_789b_jervis_to_job_meigh_1789',
  'sca_sd1256_emt11_802_meigh_hicks_1802',
  'sca_sd1256_emt11_803b_meigh_hicks_1803',
  'sca_sd1256_emt11_815a_well_st_meigh_hicks_1815',
  'sca_sd1256_emt11_815b_well_st_meigh_hicks_1815',
  'sca_sd1256_emt14_823a_job_charles_meigh_1823',
  'sca_sd1256_emt11_836_job_meigh_ii_to_charles_1836',
  'keele_ugsd_65_meigh_abstracts_of_title_1750_1834',
  'tna_c15_53_m76_meigh_v_leak_1853',
  'tna_bt43_66_100816_charles_meigh_design_1855',
] as const;

describe('Notion Syncs #51–#56 + Milton/Bucknall & Job Meigh Primary Promotions', () => {
  it('maintains live SOURCES_COUNT and STORIES_COUNT parity and registers all 29 net-new primary sources', () => {
    expect(Object.keys(SOURCES).length).toBe(SOURCES_COUNT);
    expect(SOURCES_COUNT).toBeGreaterThanOrEqual(4403);
    expect(LOCAL_STORIES.length).toBe(STORIES_COUNT);
    expect(STORIES_COUNT).toBe(48);

    for (const sid of NEW_SOURCE_IDS) {
      expect(sid in SOURCES, `Missing sourceId ${sid}`).toBe(true);
      const src = SOURCES[sid];
      expect(['primary', 'official']).toContain(src.sourceTier);
    }
  });

  it('applies Sync #52, #54, and #55 scope refinements in sourcesNational.ts and archivalRecords.json', () => {
    // Sync #52: BT 31/15802/53098 covering dates & no-succession caveat
    expect(SOURCES.tna_bt31_15802_53098_scotia_sneyd_green_marl.archiveRef).toContain(
      '1897-[1932]'
    );
    expect(SOURCES.tna_bt31_15802_53098_scotia_sneyd_green_marl.label).toContain('no succession');

    // Sync #54: 1807 Act five-chapelry scope
    const act1807 = SOURCES.pa_yhl_1807_47g3s2n243_bucknall_bagnall_act.label;
    expect(act1807).toContain('five chapelries');
    expect(act1807).toContain('Newcastle-under-Lyme');
    expect(act1807).toContain('Burslem');
    expect(act1807).toContain('Whitmore');
    expect(act1807).toContain('Bucknall and Bagnall');
    expect(act1807).toContain('Norton-in-the-Moors');

    // Sync #55: RAIL 532/46 & RAIL 532/47 scope tightening (no overstated Bucknall views)
    expect(SOURCES.tna_rail532_47.label).not.toContain('Bucknall');
    expect(SOURCES.tna_rail532_47.label).toContain('Fenton Manor');
    expect(SOURCES.tna_rail532_46.label).toContain('Jamage Branch');

    const byId = new Map(archivalRecords.transcriptions.map((t) => [t.id, t]));
    const r47 = byId.get('cat-tna-rail532-47');
    expect(r47?.transcriptionText).toContain('37 photographs');
    expect(r47?.transcriptionText).not.toContain('Bucknall');
    const r46 = byId.get('cat-tna-rail532-46');
    expect(r46?.transcriptionText).toContain('Jamage Branch');
    expect(r46?.transcriptionText).not.toContain('James Branch');
  });

  it('registers all 7 new verified archivalRecords.json transcriptions with valid sourceIds', () => {
    const byId = new Map(archivalRecords.transcriptions.map((t) => [t.id, t]));
    const expectedIds = [
      'rec-sync52-sro-d5102-peacock-marl-plans',
      'rec-sync54-stoke-1807-rectory-act-copies',
      'rec-sync55-tna-rail532-nsr-holdings',
      'rec-sync56-he-har-4638-caldon-canal-2026',
      'rec-milton-civil-parish-chronology-1885-1968',
      'rec-bucknall-st-mary-1963-faculties',
      'rec-job-meigh-ash-hall-primary-deeds-1750-1855',
    ];
    for (const id of expectedIds) {
      const rec = byId.get(id);
      expect(rec, `Missing transcription ${id}`).toBeDefined();
      expect(rec?.transcriptionStatus).toBe('verified');
      expect(rec?.evidenceConfidence).toBe('verified');
      for (const sid of rec?.sourceIds ?? []) {
        expect(sid in SOURCES, `Unknown sourceId ${sid} in ${id}`).toBe(true);
      }
    }

    // Verify Job Meigh transcription cites all 10 new sources and documents 1802–1803 joint holding
    const meighRec = byId.get('rec-job-meigh-ash-hall-primary-deeds-1750-1855');
    expect(meighRec?.sourceIds).toHaveLength(10);
    expect(meighRec?.transcriptionText).toContain('SD1256/EMT11/802');
    expect(meighRec?.transcriptionText).toContain('SD1256/EMT11/803B');
    expect(meighRec?.transcriptionText).toContain('four years before the secondary 1807');

    // Verify Milton civil parish chronology corrects Kelly's 1895 misdating to 1894
    const miltonRec = byId.get('rec-milton-civil-parish-chronology-1885-1968');
    expect(miltonRec?.transcriptionText).toContain('formed in 1894');
    expect(miltonRec?.transcriptionText).toContain('1 April 1896');
    expect(miltonRec?.transcriptionText).toContain('1 December 1905');
    expect(miltonRec?.transcriptionText).toContain('1 April 1922');
  });

  it('promotes the 5 Milton/Bucknall & Job Meigh leads and keeps all 14 audited leads strictly quarantined', () => {
    const recIds = new Set(archivalRecords.transcriptions.map((t) => t.id));
    const leadsById = new Map(secondaryLeads.leads.map((l) => [l.id, l]));

    const promotedExpectations: Array<[string, string]> = [
      ['lead_acny_bucknall_st_mary', 'rec-bucknall-st-mary-1963-faculties'],
      ['lead_ukbmd_leek_rd', 'rec-milton-civil-parish-chronology-1885-1968'],
      ['lead_ukbmd_wolstanton_rd', 'rec-milton-civil-parish-chronology-1885-1968'],
      ['lead_wishful_thinking_milton_kelly_1896', 'rec-milton-civil-parish-chronology-1885-1968'],
      ['lead_potteries_ash_hall_walk', 'rec-job-meigh-ash-hall-primary-deeds-1750-1855'],
    ];
    for (const [leadId, expectedRecId] of promotedExpectations) {
      const lead = leadsById.get(leadId);
      expect(lead, `Missing lead ${leadId}`).toBeDefined();
      expect(lead?.verificationStatus).toBe('promoted');
      expect(lead?.evidenceConfidence).toBe('unconfirmed');
      expect(lead?.promotedRecordId).toBe(expectedRecId);
      expect(recIds.has(expectedRecId)).toBe(true);
    }

    const quarantinedIds = [
      'lead_potteries_streets_norton',
      'lead_potteries_streets_northwood',
      'lead_potteries_streets_birches_head',
      'lead_wishful_thinking_norton_mis',
      'lead_potteries_streets_sneyd_green',
      'lead_wave6_thepotteries_sneyd_green_mine_1896',
      'lead_genuki_stoke',
      'lead_genuki_hanley',
      'lead_genuki_burslem',
      'lead_potteries_streets_berry_hill',
      'lead_wave7_nsrsg_rail532',
      'lead_wave6_thepotteries_hanley_bucknall_colliery',
      'lead_epns_d593_b_1_20_bokenhale_13c',
      'lead_phs_heritage_at_risk_2026',
    ];
    for (const id of quarantinedIds) {
      const lead = leadsById.get(id);
      expect(lead, `Missing quarantined lead ${id}`).toBeDefined();
      expect(lead?.verificationStatus).toBe('unverified');
      expect(lead?.evidenceConfidence).toBe('unconfirmed');
      expect(lead?.promotedRecordId).toBeNull();
    }

    // Spot-check key Sync #51–#56 lead audit corrections
    expect(leadsById.get('lead_wishful_thinking_norton_mis')?.notes).toContain('365');
    expect(leadsById.get('lead_wishful_thinking_norton_mis')?.notes).toContain('Tim Bucknell');
    expect(leadsById.get('lead_potteries_streets_sneyd_green')?.claims.join(' ')).toContain(
      'between Milton and Ruston Grange, Cobridge'
    );
    expect(leadsById.get('lead_genuki_hanley')?.notes).toContain('1789');
    expect(leadsById.get('lead_wave6_thepotteries_hanley_bucknall_colliery')?.notes).not.toContain(
      'unverified 1896 mine headcounts remain strictly quarantined'
    );
  });

  it('enforces Norton-parish Leek Road homonym exclusion and logs Sync #51–#56 exclusions', () => {
    const patterns = homonymExclusions.homonymPatterns.map((p) => new RegExp(p, 'i'));
    expect(patterns.some((re) => re.test('Leek Road, Norton-in-the-Moors'))).toBe(true);
    expect(patterns.some((re) => re.test('Leek Rd, Cobridge'))).toBe(true);
    expect(patterns.some((re) => re.test('962 Leek Road, Bucknall, ST1 6AT'))).toBe(false);

    const exclusionText = archivalRecords.excludedHomonyms
      .map((e) => `${e.name} ${e.reason}`)
      .join(' | ');
    expect(exclusionText).toContain('Endon Road');
    expect(exclusionText).toContain('Peacock Hay');
    expect(exclusionText).toContain('RAIL 532/49');
    expect(exclusionText).toContain('D593/T/1/36');
    expect(exclusionText).toContain('SK 25670 22117');
  });
});
