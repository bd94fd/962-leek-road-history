// @vitest-environment node
import { describe, expect, it } from 'vitest';
import archivalRecords from '../data/archivalRecords.json';
import { SOURCES_COUNT } from '../data/landingData';
import { LOCAL_STORIES } from '../data/localStories';
import secondaryLeads from '../data/secondaryLeads.json';
import { SOURCES } from '../data/sources';

describe('Notion Research Archive Sync #27 (20 December 2026)', () => {
  it('updates wsas_vol7_p103_edw1_assize_bukenhale with 1302 p. 103/108 seneschal details and identity guardrail across sources, archivalRecords, and stories', () => {
    expect(Object.keys(SOURCES).length).toBe(SOURCES_COUNT);

    const assize1302 = SOURCES.wsas_vol7_p103_edw1_assize_bukenhale;
    expect(assize1302).toBeDefined();
    expect(assize1302.label).toContain('pp. 103, 108');
    expect(assize1302.label).toContain('m. 14 dorsum');
    expect(assize1302.label).toContain('seneschal of Theobald de Verdun');
    expect(assize1302.accessNote).toContain('26 November 1302');
    expect(assize1302.accessNote).toContain('Tatemanneslowe');
    expect(assize1302.accessNote).toContain('Pirehill Hundred');
    expect(assize1302.accessNote).toContain('XMS489/7a');

    const record = archivalRecords.transcriptions.find(
      (r) => r.id === 'rec-wave50-b3-medieval-rolls-canal-municipal'
    );
    expect(record?.transcriptionText).toContain('WSAS Vol. 7 pp. 103, 108');
    expect(record?.transcriptionText).toContain('seneschal of Theobald de Verdun');

    const medievalStory = LOCAL_STORIES.find(
      (s) => s.id === 'medieval-buckenhale-manor-and-subsidies'
    );
    expect(medievalStory?.sourceIds).toContain('wsas_vol7_p103_edw1_assize_bukenhale');
    expect(medievalStory?.paragraphs.join(' ')).toContain('seneschal of Theobald de Verdun');
    expect(medievalStory?.paragraphs.join(' ')).toContain('Pirehill Hundred');
  });

  it('links Past Track 42601 in Finney Gardens story and quarantines the Hanley & Shelton township-boundary question', () => {
    const tithe42601 = SOURCES.pasttrack_42601_tithe_map_1845;
    expect(tithe42601).toBeDefined();
    expect(tithe42601.url).toBe(
      'https://www.search.staffspasttrack.org.uk/Details.aspx?PageIndex=13&ResourceID=42601&SearchType=2&ThemeID=774'
    );
    expect(tithe42601.archiveRef).toContain('B/A/15/62');
    expect(tithe42601.archiveRef).toContain('B/A/15/420');

    const finneyStory = LOCAL_STORIES.find((s) => s.id === 'finney-gardens-brass-bands');
    expect(finneyStory?.sourceIds).toContain('pasttrack_42601_tithe_map_1845');
    expect(finneyStory?.paragraphs[0]).toContain('Theophilus Cartlidge');

    const boundaryLead = secondaryLeads.leads.find(
      (l) => l.id === 'lead_staffs_name_indexes_shelton_finney_township_boundary'
    );
    expect(boundaryLead).toBeDefined();
    expect(boundaryLead?.verificationStatus).toBe('unverified');
    expect(boundaryLead?.promotedRecordId).toBeNull();
    expect(boundaryLead?.sourceUrl).toContain('Town=shelton');
  });

  it('reconciles all four EPNS D593/B/1/20 leads (three promoted in Phase 5A; bokenhale_13c remaining strictly quarantined) and notes AALT CP 25/1/209/7–9 range on 1293 Final Concord', () => {
    const promotedEpnsIds = [
      'lead_epns_d593_b_1_20_1_4_hylton_1255',
      'lead_epns_d593_b_1_20_1_5_fenton_normacot_1255',
      'lead_epns_d593_b_1_20_normanecothe_mill_13c',
    ];
    for (const id of promotedEpnsIds) {
      const lead = secondaryLeads.leads.find((l) => l.id === id);
      expect(lead).toBeDefined();
      expect(lead?.verificationStatus).toBe('promoted');
      expect(lead?.promotedRecordId).toBeTruthy();
    }

    const quarantinedEpnsIds = ['lead_epns_d593_b_1_20_bokenhale_13c'];
    for (const id of quarantinedEpnsIds) {
      const lead = secondaryLeads.leads.find((l) => l.id === id);
      expect(lead).toBeDefined();
      expect(lead?.verificationStatus).toBe('unverified');
      expect(lead?.promotedRecordId).toBeNull();
    }

    const normacotLead = secondaryLeads.leads.find(
      (l) => l.id === 'lead_epns_d593_b_1_20_normanecothe_mill_13c'
    );
    expect(normacotLead?.claims.join(' ')).toContain('D3272/5/11/1');

    const fine1293 = SOURCES.wsas_1911_p48_final_concord_1293_buckenhale;
    expect(fine1293.accessNote).toContain('CP 25/1/209/7–9');

    const xmsLead = secondaryLeads.leads.find(
      (l) => l.id === 'lead_bham_cadbury_xms489_7a_1293_buckenhale'
    );
    expect(xmsLead?.notes).toContain('CP 25/1/209/7–9');
  });
});
