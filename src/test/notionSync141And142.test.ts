import { describe, expect, it } from 'vitest';
import archivalRecords from '../data/archivalRecords.json';
import { LOCAL_STORIES } from '../data/localStories';
import secondaryLeads from '../data/secondaryLeads.json';
import { SOURCES } from '../data/sources';

const SYNC_141_142_SOURCE_IDS = [
  'sro_d5100_14_cuny_weston_coyney_bucknall_1543',
  'pa_yhl_po_pb_1_1813_53g3n258_turnpike_act',
  'london_gazette_19475_p689_manchester_south_union_railway_1837',
  'london_gazette_19478_p813_manchester_south_union_railway_1837',
  'ia_wellcome_b30139880_stoke_rural_moh_1894',
  'ia_wellcome_b30139910_stoke_rural_moh_1903',
  'ia_wellcome_b30139922_stoke_rural_moh_1904',
  'ia_wellcome_b30139946_stoke_rural_moh_1906',
  'ia_wellcome_b29409974_hanley_moh_1894',
  'ia_wellcome_b29410010_hanley_moh_1898',
] as const;

describe('Notion Sync #141 & #142 — Verified Records, Quarantined Leads & Story Expansions', () => {
  it('registers all 10 verified primary sources in SOURCES', () => {
    for (const id of SYNC_141_142_SOURCE_IDS) {
      expect(SOURCES[id], `Missing source ${id}`).toBeDefined();
      expect(SOURCES[id].url).toMatch(/^https:\/\//);
    }
  });

  it('promotes SRO D5100/14 (1543) and Parliamentary Archives YHL/PO/PB/1/1813/53G3n258 into archivalRecords.json', () => {
    const tudorRec = archivalRecords.transcriptions.find(
      (r) => r.id === 'rec-bucknall-medieval-tudor-stuart-deeds-1346-1670'
    );
    expect(tudorRec).toBeDefined();
    expect(tudorRec?.sourceIds).toContain('sro_d5100_14_cuny_weston_coyney_bucknall_1543');
    expect(tudorRec?.archiveReference).toContain('D5100/14');
    expect(tudorRec?.transcriptionText).toContain('20 May 1543');
    expect(tudorRec?.transcriptionText).toContain('John Cuny');

    const turnpikeRec = archivalRecords.transcriptions.find(
      (r) => r.id === 'cat-gazette-1813-turnpike-trust'
    );
    expect(turnpikeRec).toBeDefined();
    expect(turnpikeRec?.sourceIds).toContain('pa_yhl_po_pb_1_1813_53g3n258_turnpike_act');
    expect(turnpikeRec?.archiveReference).toContain('YHL/PO/PB/1/1813/53G3n258');
  });

  it('keeps Sync #141 leads strictly quarantined with updated primary verification details', () => {
    const westonLead = secondaryLeads.leads.find(
      (l) => l.id === 'lead_sync129_tna_c3_48_62_weston_bucknall_1568'
    );
    expect(westonLead).toBeDefined();
    expect(westonLead?.verificationStatus).toBe('unverified');
    expect(westonLead?.evidenceConfidence).toBe('unconfirmed');
    expect(westonLead?.promotedRecordId).toBeNull();
    expect(westonLead?.claims.join(' ')).toContain('SRO D5100/14');

    const matthewsLead = secondaryLeads.leads.find(
      (l) => l.id === 'lead_gazette_1904_john_frederick_matthews_17_leek_road_milton'
    );
    expect(matthewsLead).toBeDefined();
    expect(matthewsLead?.verificationStatus).toBe('unverified');
    expect(matthewsLead?.evidenceConfidence).toBe('unconfirmed');
    expect(matthewsLead?.promotedRecordId).toBeNull();
    expect(matthewsLead?.claims.join(' ')).toContain('27752');
    expect(matthewsLead?.claims.join(' ')).toContain('No. 24');
    expect(matthewsLead?.claims.join(' ')).toContain('31 December 1904');
  });

  it('weaves Sync #141 and #142 sources into the five expanded public Stories without leaking #private/962', () => {
    const storyExpectations: Array<{ id: string; sourceIds: string[] }> = [
      {
        id: 'medieval-buckenhale-manor-and-subsidies',
        sourceIds: ['sro_d5100_14_cuny_weston_coyney_bucknall_1543'],
      },
      {
        id: 'milton-fenton-manor-branch-railways',
        sourceIds: [
          'london_gazette_19475_p689_manchester_south_union_railway_1837',
          'london_gazette_19478_p813_manchester_south_union_railway_1837',
        ],
      },
      {
        id: 'bucknall-hospital-and-ash-hall',
        sourceIds: [
          'ia_wellcome_b29409974_hanley_moh_1894',
          'ia_wellcome_b29410010_hanley_moh_1898',
          'ia_wellcome_b30139910_stoke_rural_moh_1903',
          'ia_wellcome_b30139922_stoke_rural_moh_1904',
        ],
      },
      {
        id: 'village-school-and-st-marys',
        sourceIds: [
          'ia_wellcome_b30139880_stoke_rural_moh_1894',
          'ia_wellcome_b30139910_stoke_rural_moh_1903',
          'ia_wellcome_b30139922_stoke_rural_moh_1904',
          'ia_wellcome_b30139946_stoke_rural_moh_1906',
        ],
      },
      {
        id: 'bagnall-and-corridor-churches',
        sourceIds: [
          'ia_wellcome_b30139880_stoke_rural_moh_1894',
          'ia_wellcome_b30139910_stoke_rural_moh_1903',
          'ia_wellcome_b30139922_stoke_rural_moh_1904',
          'ia_wellcome_b30139946_stoke_rural_moh_1906',
        ],
      },
    ];

    for (const { id, sourceIds } of storyExpectations) {
      const story = LOCAL_STORIES.find((s) => s.id === id);
      expect(story, `Missing story ${id}`).toBeDefined();
      for (const sid of sourceIds) {
        expect(story?.sourceIds).toContain(sid);
      }
      const prose = story?.paragraphs.join(' ') ?? '';
      expect(prose).not.toMatch(/962\s+Leek\s+Road|Trent\s+Terrace|#private\/962/i);
    }
  });
});
