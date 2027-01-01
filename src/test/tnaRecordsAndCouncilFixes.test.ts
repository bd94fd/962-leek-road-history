import { describe, expect, it } from 'vitest';
import archivalRecords from '../data/archivalRecords.json';
import homonymExclusions from '../data/homonymExclusions.json';
import { SOURCES_COUNT } from '../data/landingData';
import { ENRICHED_LOCAL_STORIES } from '../data/localStories';
import secondaryLeads from '../data/secondaryLeads.json';
import { SOURCES } from '../data/sources';
import { TIMELINE } from '../data/timelineData';

describe('Part A & Part B: Verified TNA/SRO/SCA records, council primary sources & lead fixes', () => {
  const sourcesMap = SOURCES as Record<
    string,
    { id: string; label: string; repository: string; sourceTier: string; url?: string }
  >;

  it('registers all 3 official Stoke-on-Trent City Council ModernGov sources and keeps SOURCES_COUNT in sync', () => {
    const decision = sourcesMap.stoke_cabinet_carmountside_cemetery_decision_2023;
    const report = sourcesMap.stoke_dph_carmountside_cemetery_report_2023;
    const budget = sourcesMap.stoke_budget_council_minutes_2011_02_24;

    expect(decision).toBeDefined();
    expect(decision.sourceTier).toBe('official');
    expect(decision.url).toBe(
      'https://www.moderngov.stoke.gov.uk/ieDecisionDetails.aspx?AIId=95619'
    );

    expect(report).toBeDefined();
    expect(report.sourceTier).toBe('official');
    expect(report.url).toBe('https://www.moderngov.stoke.gov.uk/mgConvert2PDF.aspx?ID=153738');

    expect(budget).toBeDefined();
    expect(budget.sourceTier).toBe('official');
    expect(budget.url).toBe('https://www.moderngov.stoke.gov.uk/mgAi.aspx?ID=27339');

    expect(SOURCES_COUNT).toBe(Object.keys(SOURCES).length);
  });

  it('registers all 28 net-new verified TNA/SRO/SCA/Parliamentary/WSL primary source entries', () => {
    const expectedIds = [
      'sca_sd1256_emt11_933_sneyd_collieries_1933',
      'tna_coal36_94_sneyd_collieries_assets_1946_1951',
      'tna_coal36_95_sneyd_collieries_swimming_pool_1946_1949',
      'tna_coal34_763_sneyd_collieries_wm_1949_1953',
      'tna_coal37_584_sneyd_collieries_values_1951',
      'tna_coal38_702_sneyd_collieries_interests_1946_1952',
      'tna_coal38_1501_sneyd_collieries_interests_plan_1946_1951',
      'tna_coal77_6450_sneyd_consultative_committee_1955',
      'tna_coal77_6451_sneyd_price_lists_1943_1963',
      'tna_coal77_6449_sneyd_audit_reports_1961_1966',
      'tna_coal77_6452_sneyd_production_control_1965_1966',
      'tna_coal80_913_13_sneyd_rescue_team_1913',
      'tna_coal80_913_15_sneyd_rescue_team_1914',
      'tna_coal80_913_16_sneyd_colliery_view_1931',
      'tna_coal80_913_17_sneyd_workshops_1968',
      'tna_coal80_913_18_sneyd_workshops_1968',
      'sro_qrut_3_40_1_35_newcastle_leek_turnpike_1823_1875',
      'sro_qrut_3_37_1_56_newcastle_blyth_marsh_turnpike_1822_1875',
      'sro_qrut_4_4_1_newcastle_blyth_marsh_act_1840',
      'sro_qrut_4_4_2_great_chell_shelton_turnpike_agreement_1841',
      'yhl_po_pb_3_plan1823_n1_newcastle_blyth_marsh_1823',
      'yhl_po_pu_1_1762_2g3n61_ashborne_leek_blyth_marsh_act',
      'yhl_po_pu_1_1782_22g3n149_blyth_marsh_ashborne_leek_act',
      'sro_d3272_5_30_2_37_44_hanley_leek_turnpike_deeds_1856_1924',
      'tna_rail878_trent_mersey_canal_company_1777_1853',
      'tna_rail878_nsr_canal_traffic_committee_1852_1875',
      'tna_rail878_117_trent_mersey_distances_1795',
      'wsl_d1981_1_38_caldon_low_limestone_froghall',
    ];

    for (const id of expectedIds) {
      expect(sourcesMap[id], `Missing source ${id}`).toBeDefined();
      expect(sourcesMap[id].sourceTier).toBe('primary');
    }
  });

  it('upgrades Carmountside (10 October 2023) and Bucknall City Farm records to verified SCA entries', () => {
    const carmountside = archivalRecords.transcriptions.find(
      (r) => r.id === 'rec-bbc-carmountside-cemetery-2023'
    );
    expect(carmountside).toBeDefined();
    expect(carmountside?.repositoryCode).toBe('SCA');
    expect(carmountside?.transcriptionStatus).toBe('verified');
    expect(carmountside?.evidenceConfidence).toBe('verified');
    expect(carmountside?.sourceUrl).toBe(
      'https://www.moderngov.stoke.gov.uk/ieDecisionDetails.aspx?AIId=95619'
    );
    expect(carmountside?.sourceIds).toEqual(
      expect.arrayContaining([
        'stoke_cabinet_carmountside_cemetery_decision_2023',
        'stoke_dph_carmountside_cemetery_report_2023',
        'bbc_stoke_carmountside_cemetery_2023',
      ])
    );
    expect(carmountside?.transcriptionText).toContain('10 October 2023');
    expect(carmountside?.transcriptionText).toContain('1947');
    expect(carmountside?.transcriptionText).toContain('1,489');

    const cityFarm = archivalRecords.transcriptions.find(
      (r) => r.id === 'rec-bbc-bucknall-city-farm-2011'
    );
    expect(cityFarm).toBeDefined();
    expect(cityFarm?.repositoryCode).toBe('SCA');
    expect(cityFarm?.transcriptionStatus).toBe('verified');
    expect(cityFarm?.evidenceConfidence).toBe('verified');
    expect(cityFarm?.sourceUrl).toBe('https://www.moderngov.stoke.gov.uk/mgAi.aspx?ID=27339');
    expect(cityFarm?.sourceIds).toEqual(
      expect.arrayContaining([
        'stoke_budget_council_minutes_2011_02_24',
        'bbc_bucknall_city_farm_2011',
      ])
    );
    expect(cityFarm?.transcriptionText).toContain('12655787');

    const carmountsideTimeline = TIMELINE.find(
      (e) => e.landmarkId === 'carmountside-crematorium-cemetery' && e.detail.includes('1,489')
    );
    expect(carmountsideTimeline?.detail).toContain('10 October 2023');
    expect(carmountsideTimeline?.sourceIds).toEqual(
      expect.arrayContaining([
        'stoke_cabinet_carmountside_cemetery_decision_2023',
        'stoke_dph_carmountside_cemetery_report_2023',
      ])
    );
  });

  it('promotes Carmountside, Bucknall City Farm, and Grace Guide Sneyd leads while keeping quarantined leads intact', () => {
    const leadsById = new Map(secondaryLeads.leads.map((lead) => [lead.id, lead]));

    const carmountsideLead = leadsById.get('lead_bbc_stoke_carmountside_cemetery_2023');
    expect(carmountsideLead?.verificationStatus).toBe('promoted');
    expect(carmountsideLead?.promotedRecordId).toBe('rec-bbc-carmountside-cemetery-2023');
    expect(carmountsideLead?.dates).toEqual(['2023-10-10', '2023-10-16']);

    const cityFarmLead = leadsById.get('lead_bbc_bucknall_city_farm_2011');
    expect(cityFarmLead?.verificationStatus).toBe('promoted');
    expect(cityFarmLead?.promotedRecordId).toBe('rec-bbc-bucknall-city-farm-2011');

    const sneydLead = leadsById.get('lead_graces_guide_sneyd_collieries');
    expect(sneydLead?.verificationStatus).toBe('promoted');
    expect(sneydLead?.promotedRecordId).toBe('rec-sneyd-collieries-1906-mining-yearbook');

    const botteslowLead = leadsById.get('lead_bbc_botteslow_street_factory_fire_2011');
    expect(botteslowLead?.verificationStatus).toBe('in_review');
    expect(botteslowLead?.promotedRecordId).toBeNull();
    expect(botteslowLead?.notes).toContain('5 m');
    expect(botteslowLead?.notes).toContain('1,699 m');
    expect(botteslowLead?.notes).toContain('53368');

    const coinLead = leadsById.get('lead_sync130_abbey_hulton_roman_silver_coins');
    expect(coinLead?.verificationStatus).toBe('unverified');
    expect(coinLead?.promotedRecordId).toBeNull();
    expect(coinLead?.sourceUrl).toBe('https://archive.org/details/numismaticchroni00unse_24');
    expect(coinLead?.sourceTitle).not.toMatch(/\bRoman\b/i);
    expect(coinLead?.claims.join(' ')).not.toMatch(/\bRoman\b/i);
    expect(coinLead?.notes).not.toMatch(/\bRoman\b/i);
    expect(coinLead?.notes).toContain('minervainternati00aur_ce0');
    expect(coinLead?.notes).toContain('Dep. c.1943 40 AR');

    const westonLead = leadsById.get('lead_sync129_tna_c3_48_62_weston_bucknall_1568');
    expect(westonLead?.verificationStatus).toBe('unverified');
    expect(westonLead?.promotedRecordId).toBeNull();
    expect(westonLead?.personalNames).toContain('Roger Crues alias Roger Yemans');
    expect(westonLead?.personalNames).toContain('Henry Bowen');
    expect(westonLead?.notes).toContain('bill only');
  });

  it('blocks RAIL 879 (C13067, Trent Navigation Company) in homonymExclusions.json and enriches the 4 linked corridor Stories', () => {
    expect(homonymExclusions.homonymPatterns).toEqual(
      expect.arrayContaining([
        '\\bRAIL\\s+879\\b',
        '\\bC13067\\b',
        '\\bTrent\\s+Navigation\\s+Company\\b',
      ])
    );

    const storiesById = new Map(ENRICHED_LOCAL_STORIES.map((s) => [s.id, s]));
    expect(
      storiesById.get('deep-pit-sneyd-and-mossfield-disasters')?.paragraphs.join(' ')
    ).toContain('swimming pool');
    expect(storiesById.get('turnpike-road-and-buses')?.paragraphs.join(' ')).toContain('1762');
    expect(storiesById.get('narrowboats-caldon-canal')?.paragraphs.join(' ')).toContain(
      'distance table'
    );
    expect(storiesById.get('statutory-heritage-caldon-and-abbey')?.paragraphs.join(' ')).toContain(
      'distance table'
    );
  });
});
