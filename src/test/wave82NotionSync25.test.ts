// @vitest-environment node
import { describe, expect, it } from 'vitest';
import archivalRecords from '../data/archivalRecords.json';
import { ENRICHED_LOCAL_STORIES } from '../data/localStories';
import secondaryLeads from '../data/secondaryLeads.json';
import { SOURCES } from '../data/sources';

describe('Wave 82 — Notion Sync #25 (Quarantined Robert de Buckenhale Shropshire lead)', () => {
  it('enriches lead_bham_cadbury_xms489_7a_1293_buckenhale with 12 Dec 1309 Patent Roll mortmain licence and Eyton/SAT Hussey tenancy context while remaining strictly quarantined', () => {
    const cadburyLead = secondaryLeads.leads.find(
      (l) => l.id === 'lead_bham_cadbury_xms489_7a_1293_buckenhale'
    );
    expect(cadburyLead).toBeDefined();
    expect(cadburyLead?.verificationStatus).toBe('unverified');
    expect(cadburyLead?.evidenceConfidence).toBe('unconfirmed');
    expect(cadburyLead?.promotedRecordId).toBeNull();

    const refsText = (cadburyLead?.citedPrimaryReferences ?? [])
      .map((r) => `${r.repository} ${r.reference} ${'notes' in r ? (r.notes ?? '') : ''}`)
      .join(' ');
    const leadJson = JSON.stringify(cadburyLead);

    // Verified 12 December 1309 Edward II Patent Roll mortmain licence
    expect(refsText).toContain('Edward II, Vol. I (1307–1313)');
    expect(refsText).toContain('p. 202');
    expect(refsText).toContain('3 Edw. II, m. 26');
    expect(refsText).toContain('12 December 1309');
    expect(refsText).toContain('https://archive.org/details/calendarofpaten01grea');
    expect(refsText).toContain('Adbrygton, Husee, and Harlascote');

    // Guardrail: no invented C 66 piece number and no mismatched Elizabeth I volume
    expect(leadJson).not.toContain('C 66');
    expect(leadJson).not.toContain('calendarpatentr08offigoog');

    // Secondary Shropshire Hussey tenancy context
    expect(refsText).toContain('Antiquities of Shropshire, Vol. X, pp. 82–84');
    expect(refsText).toContain('https://www.melocki.org.uk/eyton/Vol10.html');
    expect(refsText).toContain(
      'Shropshire Archaeological Transactions, Vol. 28 Pt. 1 (1905), p. 77'
    );
    expect(refsText).toContain('8s. 4d.');
    expect(refsText).toContain('John Husee of Adbrighton');
    expect(refsText).toContain('Earl of Arundel');

    // Quarantine guardrails: never promoted into primary registries or public stories
    const allSourcesJson = JSON.stringify(SOURCES);
    const allStoriesJson = JSON.stringify(ENRICHED_LOCAL_STORIES);
    const allRecordsJson = JSON.stringify(archivalRecords);
    for (const primaryCorpus of [allSourcesJson, allStoriesJson, allRecordsJson]) {
      expect(primaryCorpus).not.toContain('calendarofpaten01grea');
      expect(primaryCorpus).not.toContain('melocki.org.uk/eyton/Vol10.html');
      expect(primaryCorpus).not.toContain('Adbrygton');
    }
  });
});
