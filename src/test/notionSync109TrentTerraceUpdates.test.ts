// @vitest-environment node
import { describe, expect, it } from 'vitest';
import archivalRecords from '../data/archivalRecords.json';
import { LOCAL_STORIES } from '../data/localStories';
import { RESIDENTS } from '../data/residentsData';
import secondaryLeads from '../data/secondaryLeads.json';
import { SOURCES } from '../data/sources';

describe('Notion Sync #109 — Sam Brereton (John Bull p. 11) & H. F. Cooper (Ceramic Society Vols. 22–24)', () => {
  it('updates res-no41-brereton-1914 with printed p. 11 (leaf n30), £2 10s. prize, and verbatim 107th Bullets caption', () => {
    const rec = archivalRecords.transcriptions.find((r) => r.id === 'res-no41-brereton-1914');
    expect(rec).toBeDefined();
    expect(rec?.transcriptionStatus).toBe('verified');
    expect(rec?.evidenceConfidence).toBe('verified');
    expect(rec?.archiveReference).toContain('p. 11 (leaf n30)');
    expect(rec?.transcriptionText).toContain('107TH BULLETS COMPETITION');
    expect(rec?.transcriptionText).toContain('£2 10s.');
    expect(rec?.transcriptionText).toContain('NOT FAST ENOUGH—SAVINGS-BOX LID USUALLY.');

    const resident = RESIDENTS.find((r) => r.oldNo === 'No. 41');
    expect(resident?.name).toBe('Sam Brereton');
    expect(resident?.biography).toContain('£2 10s.');
    expect(resident?.biography).toContain('107th Bullets');
  });

  it('keeps followup-brereton-vital-records pending/unconfirmed with context correction and leaves NSR lead uncorroborated', () => {
    const followup = archivalRecords.followUpTasks.find(
      (f) => f.id === 'followup-brereton-vital-records'
    );
    expect(followup).toBeDefined();
    expect(followup?.transcriptionStatus).toBe('pending');
    expect(followup?.evidenceConfidence).toBe('unconfirmed');
    expect(followup?.archiveReference).toContain('p. 11 (leaf n30)');
    expect(followup?.notes).toMatch(/wordplay competition/i);
    expect(followup?.notes).toMatch(/no age, occupation, household, or service detail/i);

    const lead = secondaryLeads.leads.find((l) => l.id === 'lead_wave7_nsrsg_remembrance');
    expect(lead).toBeDefined();
    expect(lead?.verificationStatus).toBe('unverified');
    expect(lead?.evidenceConfidence).toBe('unconfirmed');
    expect(lead?.promotedRecordId).toBeNull();
  });

  it('weaves Sam Brereton’s £2 10s. John Bull wordplay win into the unlisted #private/962 story without changing paragraph count', () => {
    const story962 = LOCAL_STORIES.find((s) => s.id === '962-leek-road-trent-terrace');
    expect(story962).toBeDefined();
    expect(story962?.paragraphs).toHaveLength(11);
    expect(story962?.paragraphs[4]).toContain('Sam Brereton');
    expect(story962?.paragraphs[4]).toContain('£2 10s.');
    expect(story962?.paragraphs[4]).toContain('John Bull');
    expect(story962?.paragraphs[4]).toContain('Not fast enough—savings-box lid usually.');
    expect(story962?.sourceIds).toContain('ia_john_bull_1914');
  });

  it('fixes ia_ceramic_soc_v22 (n81, p. lxxvi) and ia_ceramic_soc_v23 (n17, p. xii) and preserves ia_ceramic_soc_v24 (n17, p. xii)', () => {
    expect(SOURCES.ia_ceramic_soc_v22.url).toBe(
      'https://archive.org/details/transactionsofce22stok/page/n81/mode/1up'
    );
    expect(SOURCES.ia_ceramic_soc_v22.archiveRef).toContain('p. lxxvi');
    expect(SOURCES.ia_ceramic_soc_v22.archiveRef).toContain('n81');

    expect(SOURCES.ia_ceramic_soc_v23.url).toBe(
      'https://archive.org/details/transactionsofce23stok/page/n17/mode/1up'
    );
    expect(SOURCES.ia_ceramic_soc_v23.archiveRef).toContain('p. xii');
    expect(SOURCES.ia_ceramic_soc_v23.archiveRef).toContain('n17');

    expect(SOURCES.ia_ceramic_soc_v24.url).toContain(
      'https://archive.org/details/transactionsofce24stok/page/n17/mode/1up'
    );
    expect(SOURCES.ia_ceramic_soc_v24.archiveRef).toContain('p. xii');
    expect(SOURCES.ia_ceramic_soc_v24.archiveRef).toContain('n17');
  });

  it('updates res-no38-cooper-1921-1925 with page-verified Vols. XXII–XXIV citations and records negative result on followup-cooper-vital-records', () => {
    const rec = archivalRecords.transcriptions.find((r) => r.id === 'res-no38-cooper-1921-1925');
    expect(rec).toBeDefined();
    expect(rec?.transcriptionStatus).toBe('verified');
    expect(rec?.evidenceConfidence).toBe('verified');
    expect(rec?.archiveReference).toContain('Vol. XXII p. lxxvi leaf n81');
    expect(rec?.archiveReference).toContain('Vol. XXIII p. xii leaf n17');
    expect(rec?.archiveReference).toContain('Vol. XXIV p. xii leaf n17');
    expect(rec?.transcriptionText).toBe('COOPER, H. F., 38, Trent Terrace, Hanley .. (1921-22)');

    const followup = archivalRecords.followUpTasks.find(
      (f) => f.id === 'followup-cooper-vital-records'
    );
    expect(followup).toBeDefined();
    expect(followup?.transcriptionStatus).toBe('pending');
    expect(followup?.evidenceConfidence).toBe('unconfirmed');
    expect(followup?.notes).toMatch(/initials only/i);
    expect(followup?.notes).toMatch(/no forenames, employer, or occupation/i);
  });
});
