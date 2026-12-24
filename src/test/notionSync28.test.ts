// @vitest-environment node
import { describe, expect, it } from 'vitest';
import archivalRecords from '../data/archivalRecords.json';
import secondaryLeads from '../data/secondaryLeads.json';
import { SOURCES } from '../data/sources';

const SYNC_28_PROMOTED_REFS = ['D421/2/6', 'D421/2/7', 'D421/2/9', 'D421/2/12', 'D1002'] as const;
const SYNC_28_REJECTED_REFS = [
  'D615/PX/9/3',
  '5249/1/31',
  '6753',
  'D4574',
  'D3189/6',
  '4888/7214',
  'D4721/K/1/6/8',
] as const;

describe('Notion Research Archive Sync #28 (Home-Front Lead Quarantine & Lincolnshire Homonyms)', () => {
  it('reconciles all 12 Staffordshire Record Office TNA Discovery home-front leads (5 promoted, 7 out-of-locality rejected in Phase 5A) and keeps the Stoke-on-Trent City Archives SD series WWI lead quarantined', () => {
    const sync28Leads = secondaryLeads.leads.filter((lead) => lead.id.startsWith('lead_sync28_'));
    expect(sync28Leads).toHaveLength(13);

    for (const ref of SYNC_28_PROMOTED_REFS) {
      const lead = sync28Leads.find((l) =>
        l.citedPrimaryReferences.some((citation) => citation.reference === ref)
      );
      expect(lead, `Expected promoted Sync #28 lead for ${ref}`).toBeDefined();
      expect(lead?.verificationStatus).toBe('promoted');
      expect(lead?.evidenceConfidence).toBe('unconfirmed');
      expect(lead?.promotedRecordId).toBeTruthy();
    }

    for (const ref of SYNC_28_REJECTED_REFS) {
      const lead = sync28Leads.find((l) =>
        l.citedPrimaryReferences.some((citation) => citation.reference === ref)
      );
      expect(lead, `Expected rejected out-of-locality Sync #28 lead for ${ref}`).toBeDefined();
      expect(lead?.verificationStatus).toBe('rejected');
      expect(lead?.evidenceConfidence).toBe('unconfirmed');
      expect(lead?.promotedRecordId).toBeNull();
    }

    const stokeWwiLead = secondaryLeads.leads.find(
      (l) => l.id === 'lead_sync28_stoke_city_archives_sd_wwi_tribunal_belgian_refugees'
    );
    expect(stokeWwiLead).toBeDefined();
    expect(stokeWwiLead?.verificationStatus).toBe('unverified');
    expect(stokeWwiLead?.evidenceConfidence).toBe('unconfirmed');
    expect(stokeWwiLead?.promotedRecordId).toBeNull();
    expect(stokeWwiLead?.citedPrimaryReferences[0]?.repository).toContain(
      'Stoke-on-Trent City Archives'
    );
    expect(stokeWwiLead?.citedPrimaryReferences[0]?.reference).toContain('SD series');

    // Confirm none of the 7 rejected out-of-locality Sync #28 leads were promoted into verified primary sources
    const sourcesJson = JSON.stringify(SOURCES);
    for (const ref of SYNC_28_REJECTED_REFS) {
      const escaped = ref.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      expect(sourcesJson).not.toMatch(new RegExp(`(?<![0-9A-Za-z])${escaped}(?![0-9A-Za-z])`));
    }
  });

  it('excludes all three out-of-county Bucknall, Lincolnshire TNA Discovery homonyms in archivalRecords.json', () => {
    const expectedHomonyms = [
      { ref: 'FS 15/408', code: 'C3117431', keyword: 'Pig Club Society' },
      { ref: 'ED 21/34084', code: 'C5238084', keyword: 'School No: 41' },
      { ref: 'ED 21/56461', code: 'C6071021', keyword: 'School No: 41' },
    ];

    for (const expected of expectedHomonyms) {
      const match = archivalRecords.excludedHomonyms.find(
        (h) =>
          h.name.includes(expected.ref) &&
          h.name.includes(expected.code) &&
          h.name.includes(expected.keyword)
      );
      expect(match, `Expected excluded homonym for ${expected.ref}`).toBeDefined();
      expect(match?.location).toContain('Lincolnshire');
    }
  });
});
