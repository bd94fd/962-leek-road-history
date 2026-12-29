// @vitest-environment node
import { describe, expect, it } from 'vitest';
import archivalRecords from '../data/archivalRecords.json';
import { SOURCES_COUNT } from '../data/landingData';
import { LOCAL_STORIES } from '../data/localStories';
import { AUDIT_CORRECTIONS } from '../data/overviewData';
import { MODERN_RESIDENTS } from '../data/residentsData';
import sourceArchives from '../data/sourceArchives.json';
import { SOURCES } from '../data/sources';
import { TIMELINE } from '../data/timelineData';

describe('Notion Sync #104 — Withdraw Mis-Dated 1930s Tom’s Wills Caveat & Add Verified 1956/1958 Probate Records', () => {
  it('registers verified GOV.UK National Probate Calendar sources and keeps SOURCES_COUNT and exemptions synced', () => {
    expect(Object.keys(SOURCES).length).toBe(SOURCES_COUNT);

    const adamsSrc = SOURCES.probate_calendar_1957_adams_946;
    expect(adamsSrc).toBeDefined();
    expect(adamsSrc.sourceTier).toBe('official');
    expect(adamsSrc.archiveRef).toContain('000018_adams_1957.pdf');
    expect(adamsSrc.accessNote).toContain('probatesearch.service.gov.uk');

    const breretonSrc = SOURCES.probate_calendar_1958_brereton_978;
    expect(breretonSrc).toBeDefined();
    expect(breretonSrc.sourceTier).toBe('official');
    expect(breretonSrc.archiveRef).toContain('001008_brentnall_1958.pdf');
    expect(breretonSrc.accessNote).toContain('probatesearch.service.gov.uk');

    expect(sourceArchives.exempt.probate_calendar_1957_adams_946).toBeTruthy();
    expect(sourceArchives.exempt.probate_calendar_1958_brereton_978).toBeTruthy();
  });

  it('adds Clarence Adams (946, Bay 5, 1956/1957) and Bertram Brereton (978 Trent Terrace, Bay 21, 1958) as verified post-war residents', () => {
    const adamsRec = archivalRecords.transcriptions.find((r) => r.id === 'res-946-adams-1956-1957');
    expect(adamsRec).toBeDefined();
    expect(adamsRec?.transcriptionStatus).toBe('verified');
    expect(adamsRec?.evidenceConfidence).toBe('verified');
    expect(adamsRec?.transcriptionText).toContain('13 November 1956');
    expect(adamsRec?.transcriptionText).toContain('£680 9s.');

    const breretonRec = archivalRecords.transcriptions.find(
      (r) => r.id === 'res-978-brereton-1958'
    );
    expect(breretonRec).toBeDefined();
    expect(breretonRec?.transcriptionStatus).toBe('verified');
    expect(breretonRec?.evidenceConfidence).toBe('verified');
    expect(breretonRec?.transcriptionText).toContain('13 April 1958');
    expect(breretonRec?.transcriptionText).toContain('£1143 14s. 3d.');

    expect(
      MODERN_RESIDENTS.some((r) => r.name === 'Clarence Adams' && r.modernHouseNo === '946')
    ).toBe(true);
    expect(
      MODERN_RESIDENTS.some((r) => r.name === 'Bertram Brereton' && r.modernHouseNo === '978')
    ).toBe(true);
  });

  it('withdraws the mis-dated 1930s Tom’s Wills caveat in overviewData, timelineData, archivalRecords, and private 962 story', () => {
    const auditRow = AUDIT_CORRECTIONS[0];
    expect(auditRow.verdict).toBe('Corrected');
    expect(auditRow.reality).toContain('Earlier 1930s caveat withdrawn');
    expect(auditRow.reality).toContain('Clarence Adams');
    expect(auditRow.reality).toContain('Bertram Brereton');
    expect(auditRow.sourceIds).toContain('probate_calendar_1957_adams_946');
    expect(auditRow.sourceIds).toContain('probate_calendar_1958_brereton_978');

    const tomsLead = archivalRecords.transcriptions.find(
      (r) => r.id === 'lead-toms-wills-1931-1939-leek-road-renumbering'
    );
    expect(tomsLead?.transcriptionText).toContain('1930s caveat withdrawn');
    expect(tomsLead?.transcriptionText).toContain('1956–1967');

    const timelineRow = TIMELINE.find((e) => e.id === '1953-renumbering-leek-road');
    expect(timelineRow?.detail).toContain('Clarence Adams');
    expect(timelineRow?.detail).toContain('Bertram Brereton');
    expect(timelineRow?.detail).not.toContain('BRERE..');
    expect(timelineRow?.sourceIds).toContain('probate_calendar_1957_adams_946');
    expect(timelineRow?.sourceIds).toContain('probate_calendar_1958_brereton_978');

    const story962 = LOCAL_STORIES.find((s) => s.id === '962-leek-road-trent-terrace');
    expect(story962).toBeDefined();
    expect(story962?.paragraphs).toHaveLength(11);
    expect(story962?.paragraphs[8]).toContain('Clarence Adams');
    expect(story962?.paragraphs[8]).toContain('Bertram Brereton');
    expect(story962?.paragraphs[8]).toContain('978 Trent Terrace');
    expect(story962?.paragraphs[10]).not.toContain('Unverified probate index cards');
    expect(story962?.sourceIds).toContain('probate_calendar_1957_adams_946');
    expect(story962?.sourceIds).toContain('probate_calendar_1958_brereton_978');
  });
});
