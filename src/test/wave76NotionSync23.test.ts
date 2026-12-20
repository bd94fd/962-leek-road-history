// @vitest-environment node
import { describe, expect, it } from 'vitest';
import archivalRecords from '../data/archivalRecords.json';
import { GALLERY_COUNT, SOURCES_COUNT } from '../data/landingData';
import secondaryLeads from '../data/secondaryLeads.json';
import { SOURCES } from '../data/sources';
import { TIMELINE } from '../data/timelineData';

describe('Wave 76 (Notion Sync #23): 25 Feb 1293 Buckenhale Final Concord & quarantined Shropshire/Flintshire cross-references', () => {
  it('synchronizes SOURCES_COUNT to 2631, leaves all 1,496 archive images untouched, and registers the 1293 Buckenhale Final Concord with honest provenance guardrails', () => {
    expect(GALLERY_COUNT).toBeGreaterThanOrEqual(1496);
    expect(SOURCES_COUNT).toBeGreaterThanOrEqual(2631);
    expect(Object.keys(SOURCES).length).toBe(SOURCES_COUNT);

    const fine1293 = SOURCES.wsas_1911_p48_final_concord_1293_buckenhale;
    expect(fine1293).toBeDefined();
    expect(fine1293.sourceTier).toBe('primary');
    expect(fine1293.url).toBe(
      'https://archive.org/details/collectionsfor1911stafuoft/page/48/mode/2up'
    );
    expect(fine1293.label).toContain('25 February 1293');
    expect(fine1293.label).toContain('21 Edw. I');
    expect(fine1293.label).toContain('printed calendar of PRO transcripts');
    expect(fine1293.label).toContain('1 messuage, 50 acres land & 18 acres wood in Buckenhale');
    expect(fine1293.label).toContain('1 rose');
    expect(fine1293.label).toContain('does not style Robert "clerk" or call Cecily his wife');
    expect(fine1293.archiveRef).toContain('1911 printed calendar of PRO transcripts');
    expect(fine1293.archiveRef).not.toMatch(/CP 25\/1\/\d+/);
  });

  it('cross-links the 1293 Buckenhale Final Concord directly with the 1330–1331 De Banco plea roll in timeline and archival records', () => {
    const deBanco1330 = SOURCES.wsas_vol11_p26_de_banco_1330_bokenhale;
    expect(deBanco1330.url).toBe(
      'https://archive.org/details/collectionsforhi11staf/page/26/mode/2up'
    );
    expect(deBanco1330.label).toContain('m. 276d');
    expect(deBanco1330.label).toContain('Hugh son of Cicely, daughter of David de Newenham');
    expect(deBanco1330.label).toContain('25 February 1293 Final Concord');

    expect(TIMELINE.length).toBeGreaterThanOrEqual(115);
    const event = TIMELINE.find(
      (e) => e.id === '1293-1331-buckenhale-final-concord-newenham-estate'
    );
    expect(event).toBeDefined();
    expect(event?.era).toBe('Medieval');
    expect(event?.year).toBe('1293–1331');
    expect(event?.landmarkId).toBe('st-mary-the-virgin-church-bucknall');
    expect(event?.sourceIds).toEqual([
      'wsas_1911_p48_final_concord_1293_buckenhale',
      'wsas_vol11_p26_de_banco_1330_bokenhale',
    ]);
    expect(event?.detail).toContain('25 February 1293');
    expect(event?.detail).toContain('Cecil (Cecily), daughter of David de Newenham');
    expect(event?.detail).toContain('Robert de Buckenhale');
    expect(event?.detail).toContain('one rose');
    expect(event?.detail).toContain('Thomas, son of Cecily');
    expect(event?.detail).toContain('Henry, brother of Thomas');
    expect(event?.detail).toContain('neither styles Robert "clerk" nor calls Cecily his wife');
    expect(event?.detail).toContain('m. 276d');
    expect(event?.detail).toContain('Hugh, son of Cicely, daughter of David de Newenham');

    const medievalRecord = archivalRecords.transcriptions.find(
      (r) => r.id === 'rec-wave50-b3-medieval-rolls-canal-municipal'
    );
    expect(medievalRecord).toBeDefined();
    expect(medievalRecord?.sourceIds).toContain('wsas_1911_p48_final_concord_1293_buckenhale');
    expect(medievalRecord?.sourceIds).toContain('wsas_vol11_p26_de_banco_1330_bokenhale');
    expect(medievalRecord?.transcriptionText).toContain('25 February 1293');
    expect(medievalRecord?.transcriptionText).toContain('m. 276d');
  });

  it('enriches lead_bham_cadbury_xms489_7a_1293_buckenhale with 1291–1310 Shropshire/Flintshire cross-references while keeping it strictly quarantined and unpromoted', () => {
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
    expect(refsText).toContain('p. 412');
    expect(refsText).toContain(
      'https://archive.org/details/calendarofpatent00grea_0/page/412/mode/2up'
    );
    expect(refsText).toContain('CP 25/1/193/6, no. 67B');
    expect(refsText).toContain(
      'https://www.medievalgenealogy.org.uk/fines/abstracts/CP_25_1_193_6.shtml'
    );
    expect(refsText).toContain('pp. 10, 21');
    expect(refsText).toContain(
      'https://archive.org/details/calendaroffinero02lond/page/10/mode/2up'
    );
    expect(refsText).toContain('TNA C 143/79/7');
    expect(refsText).toContain('https://discovery.nationalarchives.gov.uk/details/r/C7570346');
    expect(refsText).toContain('CP 25/1/194/8, no. 18');
    expect(refsText).toContain(
      'https://www.medievalgenealogy.org.uk/fines/abstracts/CP_25_1_194_8.shtml'
    );
    expect(refsText).toContain('Albrighton Hussey and Harlescott');
    expect(cadburyLead?.notes).toContain('out-of-county (Shropshire/Flintshire)');
    expect(cadburyLead?.notes).toContain('remains unproved');

    // Guardrail: none of the out-of-county Shropshire/Flintshire records are promoted into primary SOURCES
    const allSourcesJson = JSON.stringify(SOURCES);
    expect(allSourcesJson).not.toContain('CP_25_1_193_6');
    expect(allSourcesJson).not.toContain('CP_25_1_194_8');
    expect(allSourcesJson).not.toContain('C7570346');
    expect(allSourcesJson).not.toContain('calendarofpatent00grea_0');
    expect(allSourcesJson).not.toContain('calendaroffinero02lond');
  });
});
