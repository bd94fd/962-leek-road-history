// @vitest-environment node
import { describe, expect, it } from 'vitest';
import archivalRecords from '../data/archivalRecords.json';
import imageManifest from '../data/imageManifest.json';
import { SOURCES_COUNT } from '../data/landingData';
import { LOCAL_STORIES } from '../data/localStories';
import secondaryLeads from '../data/secondaryLeads.json';
import { SOURCES } from '../data/sources';
import { TIMELINE } from '../data/timelineData';

describe('Research Wave Sync #58–#66 + City Limits / Norton Church + Modern BBC/IWA Leads', () => {
  it('synchronizes SOURCES_COUNT and registers all 15 net-new sources', () => {
    expect(Object.keys(SOURCES)).toHaveLength(SOURCES_COUNT);
    const expectedNewIds = [
      'ukpga_1862_25_26_vict_c72_turnpike_continuance',
      'ukpga_1877_40_41_vict_c64_turnpike_continuance',
      'ukpga_1878_41_42_vict_c62_turnpike_continuance',
      'ia_hc_journal_1792_vol47_turnpike',
      'sro_d3272_ridgway_bankruptcy_1846_1849',
      'sro_d3272_ridgway_title_deeds',
      'bbc_stoke_carmountside_cemetery_2023',
      'bbc_bucknall_city_farm_2011',
      'pasttrack_42594_hanley_shelton_tithe_map_1849',
      'vch_staffs_vol8_burslem',
      'ward_1843_norton_st_bartholomew',
      'blb_nhle_1195835_st_bartholomew_norton',
      'bbc_hanley_park_lottery_grant_2015',
      'bbc_carmountside_crematorium_2025',
      'bbc_abbey_hulton_united_fa_cup_2025',
    ] as const;

    for (const id of expectedNewIds) {
      expect(SOURCES[id]).toBeDefined();
    }
    expect(SOURCES.ia_life_of_thomas_cooper_1872_crown_bank.label).toContain('186–202');
  });

  it('corrects Sync #58 turnpike expiry to 1 May 1878 and quarantines tollhouse & HER leads', () => {
    const rec = archivalRecords.transcriptions.find(
      (r) => r.id === 'cat-gazette-1813-turnpike-trust'
    );
    expect(rec?.notes).toContain('1 May 1878');
    expect(rec?.sourceIds).toEqual(
      expect.arrayContaining([
        'ukpga_1862_25_26_vict_c72_turnpike_continuance',
        'ukpga_1877_40_41_vict_c64_turnpike_continuance',
        'ukpga_1878_41_42_vict_c62_turnpike_continuance',
      ])
    );

    const tl = TIMELINE.find((e) => e.id === '1813-turnpike-trust-bridge-directories');
    expect(tl?.year).toBe('1813–1878');
    expect(tl?.detail).toContain('1 May 1878');

    for (const leadId of [
      'lead_sync58_tollhouse_st43_bucknall',
      'lead_sync58_tollhouse_st53_canal_bridge',
      'lead_sync58_tollhouse_st176_ivy_house',
      'lead_sync58_tollhouse_st1_abbey_hulton',
      'lead_sync58_staffs_her_mst22343',
      'lead_sync58_staffs_her_mst22374',
    ]) {
      const lead = secondaryLeads.leads.find((l) => l.id === leadId);
      expect(lead?.verificationStatus).toBe('unverified');
      expect(lead?.promotedRecordId).toBeNull();
    }
  });

  it('applies Sync #59 D3272 provenance downgrade, 32 Geo. III c. 160 fix, Stone Trent Hay exclusion, and HE leads', () => {
    for (const id of [
      'cat-sro-d3272-1-9-12',
      'cat-sro-d3272-1-21-1-126-1797',
      'cat-sro-d3272-1-21-1-127-132',
    ]) {
      const rec = archivalRecords.transcriptions.find((r) => r.id === id);
      expect(rec?.transcriptionStatus).toBe('pending');
      expect(rec?.evidenceConfidence).toBe('unconfirmed');
    }

    const stoneTrentHay = archivalRecords.excludedHomonyms.find((h) =>
      h.name.includes('SJ 90459 33818')
    );
    expect(stoneTrentHay).toBeDefined();

    const tl1771 = TIMELINE.find((e) => e.id === '1771-turnpike-acts');
    expect(tl1771?.detail).toContain('32 Geo. III c. 160');
    expect(tl1771?.detail).not.toContain('c. 157');
    expect(tl1771?.sourceIds).toContain('ia_hc_journal_1792_vol47_turnpike');

    for (const leadId of [
      'lead_sync59_he_bf101124_bucknall_hospital_1993',
      'lead_sync59_he_2k24866_hulton_abbey_2025',
    ]) {
      const lead = secondaryLeads.leads.find((l) => l.id === leadId);
      expect(lead?.verificationStatus).toBe('unverified');
      expect(lead?.promotedRecordId).toBeNull();
    }
  });

  it('applies Sync #60, #62, #63, #64, and #66 corrections and guardrails', () => {
    const lostRoads18 = secondaryLeads.leads.find(
      (l) => l.id === 'lead_tp_lost_roads_18_hulton_sneyd_green'
    );
    expect(lostRoads18?.dates).not.toContain('1440');
    expect(lostRoads18?.verificationStatus).toBe('unverified');

    const wwiLead = secondaryLeads.leads.find(
      (l) => l.id === 'lead_sync28_stoke_city_archives_sd_wwi_tribunal_belgian_refugees'
    );
    expect(wwiLead?.notes).toContain('Index=O');
    expect(wwiLead?.notes).toContain('Index=M');

    const cargoLead = secondaryLeads.leads.find((l) => l.id === 'lead_cuct_cargo_boats');
    expect(cargoLead?.verificationStatus).toBe('unverified');
    expect(cargoLead?.personalNames).toEqual(
      expect.arrayContaining(['David E. D. Johnson', 'M. E. Braine'])
    );

    const ballLane = archivalRecords.excludedHomonyms.find(
      (h) => h.name === 'Trent Terrace, Ball Lane'
    );
    expect(ballLane?.reason).toContain('Past Track 33485');

    const titheTimeline = TIMELINE.find((e) => e.id === '1845-tithe-apportionment-finney');
    expect(titheTimeline?.year).toBe('1845–1849');
    expect(titheTimeline?.detail).toContain('228, 230, 232, 243, 246, 250, 251');
    expect(titheTimeline?.sourceIds).toContain('pasttrack_42594_hanley_shelton_tithe_map_1849');

    const finneyStory = LOCAL_STORIES.find((s) => s.id === 'finney-gardens-brass-bands');
    expect(finneyStory?.sourceIds).toContain('pasttrack_42594_hanley_shelton_tithe_map_1849');

    const finneyImg = imageManifest.find((img) => img.file === 'tithe_1840s_finney_plots.png');
    expect(finneyImg?.date).toBe('1845–1849');
  });

  it('enriches City Limits / Norton Church records and integrates modern BBC/IWA leads with quarantine discipline', () => {
    const nortonRec = archivalRecords.transcriptions.find(
      (r) => r.id === 'w63_norton_st_bartholomew_primary'
    );
    expect(nortonRec?.sourceIds).toEqual(
      expect.arrayContaining([
        'ward_1843_norton_st_bartholomew',
        'blb_nhle_1195835_st_bartholomew_norton',
      ])
    );

    for (const leadId of [
      'lead_tp_city_limits_015_berryhill',
      'lead_tp_city_limits_017_sneyd_green',
      'lead_tp_city_limits_006_hanley_deep_lane',
      'lead_acny_norton_st_bartholomew_guide',
    ]) {
      const lead = secondaryLeads.leads.find((l) => l.id === leadId);
      expect(lead?.verificationStatus).toBe('unverified');
      expect(lead?.promotedRecordId).toBeNull();
    }

    const modernRec = archivalRecords.transcriptions.find(
      (r) => r.id === 'rec-modern-corridor-bbc-2015-2025'
    );
    expect(modernRec?.repositoryCode).toBe('HE');
    expect(modernRec?.sourceIds).toEqual(
      expect.arrayContaining([
        'bbc_hanley_park_lottery_grant_2015',
        'nhle_1001328_hanley_park',
        'bbc_carmountside_crematorium_2025',
        'bbc_abbey_hulton_united_fa_cup_2025',
      ])
    );

    for (const leadId of [
      'lead_bbc_hanley_park_lottery_grant_2015',
      'lead_bbc_carmountside_crematorium_2025',
      'lead_bbc_abbey_hulton_united_fa_cup_2025',
    ]) {
      const lead = secondaryLeads.leads.find((l) => l.id === leadId);
      expect(lead?.verificationStatus).toBe('promoted');
      expect(lead?.promotedRecordId).toBe('rec-modern-corridor-bbc-2015-2025');
      expect(lead?.evidenceConfidence).toBe('unconfirmed');
    }

    for (const leadId of [
      'lead_bbc_botteslow_street_factory_fire_2011',
      'lead_iwa_caldon_canal_heritage_2022',
    ]) {
      const lead = secondaryLeads.leads.find((l) => l.id === leadId);
      expect(lead?.verificationStatus).toBe('in_review');
      expect(lead?.promotedRecordId).toBeNull();
    }
  });
});
