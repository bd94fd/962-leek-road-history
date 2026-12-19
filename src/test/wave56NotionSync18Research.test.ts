// @vitest-environment node
import { describe, expect, it } from 'vitest';
import archivalRecords from '../data/archivalRecords.json';
import { SOURCES_COUNT } from '../data/landingData';
import secondaryLeads from '../data/secondaryLeads.json';
import { SOURCES } from '../data/sources';
import { TIMELINE } from '../data/timelineData';

describe('Wave 56 — Notion Sync #18 Verified Historical Additions & Quarantine', () => {
  it('registers visually verified 1904 & 1912 Kelly’s Directory Bowling Green Inn sources and syncs SOURCES_COUNT', () => {
    expect(Object.keys(SOURCES).length).toBe(SOURCES_COUNT);
    expect(SOURCES_COUNT).toBeGreaterThanOrEqual(1835);

    const kellys1904 = SOURCES.leicester_kellys_1904_staffs_p813;
    expect(kellys1904).toBeDefined();
    expect(kellys1904.sourceTier).toBe('primary');
    expect(kellys1904.url).toBe(
      'https://leicester.contentdm.oclc.org/digital/collection/p16445coll4/id/128038'
    );
    expect(kellys1904.archiveRef).toContain('p. 813');
    expect(kellys1904.archiveRef).toContain('PUB 813');
    expect(kellys1904.archiveRef).toContain('835');
    expect(kellys1904.accessNote).toContain(
      '"Bowling Green inn, T. Painter, High st. Bucknall, Stoke"'
    );
    expect(kellys1904.accessNote).toContain('pasttrack_21375_whites_1851');
    expect(kellys1904.accessNote).toContain('D3272/5/20/2/2-35');
    expect(kellys1904.accessNote).toContain('remains to be confirmed');

    const kellys1912 = SOURCES.leicester_kellys_1912_staffs_p877;
    expect(kellys1912).toBeDefined();
    expect(kellys1912.sourceTier).toBe('primary');
    expect(kellys1912.url).toBe(
      'https://leicester.contentdm.oclc.org/digital/collection/p16445coll4/id/81596'
    );
    expect(kellys1912.archiveRef).toContain('p. 877');
    expect(kellys1912.archiveRef).toContain('PUB 877');
    expect(kellys1912.archiveRef).toContain('882');
    expect(kellys1912.accessNote).toContain('lacks title page and preface');
    expect(kellys1912.accessNote).toContain(
      '"Bowling Green inn, Jn. Baskeyfield, High st. Bucknall, Stoke"'
    );
    expect(kellys1912.accessNote).toContain('remains to be confirmed');

    const innsEvent = TIMELINE.find((ev) => ev.id === '1788-corridor-inns-and-licensing');
    expect(innsEvent).toBeDefined();
    expect(innsEvent?.sourceIds).toContain('leicester_kellys_1904_staffs_p813');
    expect(innsEvent?.sourceIds).toContain('leicester_kellys_1912_staffs_p877');
    expect(innsEvent?.detail).toContain('T. Painter');
    expect(innsEvent?.detail).toContain('Jn. Baskeyfield');
    expect(innsEvent?.detail).toContain('remains to be confirmed');
  });

  it('records the verified High Street → Ruxley Road 1950s renaming catalogue note on pasttrack_38933 with secondary-caption caveat', () => {
    const pt38933 = SOURCES.pasttrack_38933;
    expect(pt38933).toBeDefined();
    expect(pt38933.archiveRef).toContain('SD1480/194-04');
    expect(pt38933.accessNote).toContain(
      '"Ruxley Road was originally known as High Street until the 1950s renaming."'
    );
    expect(pt38933.accessNote).toContain('secondary archive catalogue caption');
    expect(pt38933.accessNote).toContain('formal council street-renaming order');

    const bentleyEvent = TIMELINE.find((ev) => ev.id === '1956-bucknall-park-bentley-survey');
    expect(bentleyEvent).toBeDefined();
    expect(bentleyEvent?.sourceIds).toContain('pasttrack_38933');
    expect(bentleyEvent?.detail).toContain(
      '"Ruxley Road was originally known as High Street until the 1950s renaming."'
    );
    expect(bentleyEvent?.detail).toContain('secondary archive catalogue caption');
  });

  it('quarantines the Brewery History Society Wiki Ind Coope 1961 compilation strictly in secondaryLeads.json', () => {
    const lead = secondaryLeads.leads.find(
      (entry) => entry.id === 'lead_brewery_history_ind_coope_1961_bucknall'
    );
    expect(lead).toBeDefined();
    expect(lead?.sourceCategory).toBe('society_page');
    expect(lead?.sourceUrl).toBe(
      'https://breweryhistory.com/wiki/index.php/List_of_tied_houses_transferred_to_Ind_Coope_%28South_Midlands%29_Ltd._in_1961'
    );
    expect(lead?.verificationStatus).toBe('unverified');
    expect(lead?.evidenceConfidence).toBe('unconfirmed');
    expect(lead?.promotedRecordId).toBeNull();

    const claimsText = lead?.claims.join(' ') ?? '';
    expect(claimsText).toContain('Red Lion Inn, 266 Ruxley Road (f. High Street), Bucknall, Stoke');
    expect(claimsText).toContain('3rd November 1911');
    expect(claimsText).toContain("Showell's Brewery Co. Ltd.");
    expect(claimsText).toContain('Spring Cottage Inn, Ubberley Road, Bucknall, Stoke');
    expect(claimsText).toContain('28th April 1955');
    expect(claimsText).toContain('retrospective secondary compilation');
    expect(claimsText).toContain('William Austin');

    // Strictly isolated from primary archival registries and SOURCES
    expect(JSON.stringify(archivalRecords)).not.toContain('breweryhistory.com');
    expect(JSON.stringify(SOURCES)).not.toContain('breweryhistory.com');
  });
});
