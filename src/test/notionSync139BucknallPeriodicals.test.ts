import { describe, expect, it } from 'vitest';
import archivalRecords from '../data/archivalRecords.json';
import { SOURCES_COUNT } from '../data/landingData';
import { LOCAL_STORIES } from '../data/localStories';
import secondaryLeads from '../data/secondaryLeads.json';
import { SOURCES } from '../data/sources';

const BUILDER_1897_ID = 'ia_builder_1897_01_30_bucknall_sewerage_boilers' as const;
const BUILDER_1897_URL =
  'https://archive.org/details/sim_building-uk_1897-01-30_72_2817/page/n20/mode/1up';

const BUILDER_1892_ID = 'ia_builder_1892_01_09_northwood_church_bell' as const;
const BUILDER_1892_URL =
  'https://archive.org/details/sim_building-uk_1892-01-09_62_2553/page/n13/mode/1up';

const GENTLEMANS_1863_ID = 'ia_gentlemans_mag_1863_11_ashworth_meigh_bucknall' as const;
const GENTLEMANS_1863_URL = 'https://archive.org/details/sim_gentlemans-magazine_1863-11_215';

const SPECTATOR_1828_ID = 'ia_spectator_1828_08_02_bucknall_maltsters' as const;
const SPECTATOR_1828_URL = 'https://archive.org/details/sim_spectator-uk_1828-08-02_1_5';

const ECONOMIST_1867_ID = 'ia_economist_1867_05_04_bucknall_potter_jackson' as const;
const ECONOMIST_1867_URL = 'https://archive.org/details/sim_economist_1867-05-04_25_1236';

const NURSING_TIMES_1942_ID = 'ia_nursing_times_1942_07_08_bucknall_queens_nurses' as const;
const NURSING_TIMES_1942_URL = 'https://archive.org/details/sim_nursing-times_1942-07-11_38_1941';

describe('Notion Sync #139 — Bucknall Periodicals (1828–1942) Promotion & Darius Roberts Homonym Quarantine', () => {
  it('registers all six verified Bucknall periodical primary sources with visual-scan and Gazette corrections and keeps SOURCES_COUNT synced', () => {
    const builder1897 = SOURCES[BUILDER_1897_ID];
    expect(builder1897).toBeDefined();
    expect(builder1897.url).toBe(BUILDER_1897_URL);
    expect(builder1897.sourceTier).toBe('primary');
    expect(builder1897.archiveRef).toContain('p. 111');
    expect(builder1897.archiveRef).toContain('n20');
    expect(builder1897.accessNote).toContain('Renshaw & Co., Phoenix Works, Stoke-on-Trent');
    expect(builder1897.accessNote).toContain('£279');
    expect(builder1897.accessNote).toContain('Bartlem (Bucknall)');
    expect(builder1897.accessNote).toContain('Larner Sugden');
    expect(builder1897.accessNote).toContain('not "[B]enshaw & Co."');

    const builder1892 = SOURCES[BUILDER_1892_ID];
    expect(builder1892).toBeDefined();
    expect(builder1892.url).toBe(BUILDER_1892_URL);
    expect(builder1892.sourceTier).toBe('primary');
    expect(builder1892.archiveRef).toContain('p. 34');
    expect(builder1892.archiveRef).toContain('n13');
    expect(builder1892.accessNote).toContain('Charles Carr, of Smethwick');
    expect(builder1892.accessNote).toContain('singular "the bell"');
    expect(builder1892.accessNote).toContain('22¾ cwts.');

    const gentlemans1863 = SOURCES[GENTLEMANS_1863_ID];
    expect(gentlemans1863).toBeDefined();
    expect(gentlemans1863.url).toBe(GENTLEMANS_1863_URL);
    expect(gentlemans1863.sourceTier).toBe('primary');
    expect(gentlemans1863.archiveRef).toContain('p. 636');
    expect(gentlemans1863.accessNote).toContain('Taylor Ashworth');
    expect(gentlemans1863.accessNote).toContain('Cleveland-house, Shelton');
    expect(gentlemans1863.accessNote).toContain('Wm. Mellor Meigh');
    expect(gentlemans1863.accessNote).toContain('Ash-hall');

    const spectator1828 = SOURCES[SPECTATOR_1828_ID];
    expect(spectator1828).toBeDefined();
    expect(spectator1828.url).toBe(SPECTATOR_1828_URL);
    expect(spectator1828.sourceTier).toBe('primary');
    expect(spectator1828.accessNote).toContain('J. Locker and J. Taylor');
    expect(spectator1828.accessNote).toContain('maltsters');
    expect(spectator1828.accessNote).toMatch(
      /dissolved Bucknall malting partnership gazetted 1 August 1828, not a trade-directory listing/i
    );

    const economist1867 = SOURCES[ECONOMIST_1867_ID];
    expect(economist1867).toBeDefined();
    expect(economist1867.url).toBe(ECONOMIST_1867_URL);
    expect(economist1867.sourceTier).toBe('primary');
    expect(economist1867.accessNote).toContain('W. Jackson, Bucknall, Staffordshire, potter');
    expect(economist1867.accessNote).toMatch(
      /bankruptcy adjudication gazetted 30 April 1867, not a trade-directory entry/i
    );

    const nursing1942 = SOURCES[NURSING_TIMES_1942_ID];
    expect(nursing1942).toBeDefined();
    expect(nursing1942.url).toBe(NURSING_TIMES_1942_URL);
    expect(nursing1942.sourceTier).toBe('primary');
    expect(nursing1942.accessNote).toContain('1941, 1942, 1943, and 1945');
    expect(nursing1942.accessNote).toContain("Queen's Nurses");
    expect(nursing1942.accessNote).toContain('4 July 1942 (no. 1940)');
    expect(nursing1942.accessNote).toContain('BUCKNALL STOKE-ON-TREN');

    expect(Object.keys(SOURCES).length).toBe(SOURCES_COUNT);
    expect(SOURCES_COUNT).toBeGreaterThanOrEqual(6208);
  });

  it('retires lead_sync129_ia_unopened_bucknall_periodicals_1828_1942 cleanly and links promoted records in archivalRecords.json', () => {
    const retiredLead = secondaryLeads.leads.find(
      (l) => l.id === 'lead_sync129_ia_unopened_bucknall_periodicals_1828_1942'
    );
    expect(retiredLead).toBeDefined();
    expect(retiredLead?.verificationStatus).toBe('promoted');
    expect(retiredLead?.promotedRecordId).toBe('rec-sync139-bucknall-periodicals-1828-1942');

    const consolidated = archivalRecords.transcriptions.find(
      (r) => r.id === 'rec-sync139-bucknall-periodicals-1828-1942'
    );
    expect(consolidated).toBeDefined();
    expect(consolidated?.sourceIds).toEqual(
      expect.arrayContaining([
        BUILDER_1897_ID,
        BUILDER_1892_ID,
        GENTLEMANS_1863_ID,
        SPECTATOR_1828_ID,
        ECONOMIST_1867_ID,
        NURSING_TIMES_1942_ID,
      ])
    );

    const sewageRec = archivalRecords.transcriptions.find(
      (r) => r.id === 'rec-hanley-sewage-works-trent-hay-engineering-1881-1999'
    );
    expect(sewageRec?.sourceIds).toContain(BUILDER_1897_ID);

    const northwoodRec = archivalRecords.transcriptions.find(
      (r) => r.id === 'rec-nhle-holy-trinity-northwood-1297963'
    );
    expect(northwoodRec?.sourceIds).toContain(BUILDER_1892_ID);

    const ashHallRec = archivalRecords.transcriptions.find(
      (r) => r.id === 'rec-ash-hall-cassel-hospital-and-farmsteads'
    );
    expect(ashHallRec?.sourceIds).toContain(GENTLEMANS_1863_ID);

    const tradesRec = archivalRecords.transcriptions.find(
      (r) => r.id === 'w63_bucknall_inns_trades_gazette_sro'
    );
    expect(tradesRec?.sourceIds).toContain(SPECTATOR_1828_ID);
    expect(tradesRec?.sourceIds).toContain(ECONOMIST_1867_ID);

    const nursingRec = archivalRecords.transcriptions.find(
      (r) => r.id === 'rec-bucknall-midwifery-nursing-tna-hansard-statutes-1902-1983'
    );
    expect(nursingRec?.sourceIds).toContain(NURSING_TIMES_1942_ID);
  });

  it('keeps lead_ia_staffordshire_potters_1781_1900_darius_roberts strictly quarantined with the 5 August 1927 Liverpool Gazette homonym exclusion', () => {
    const dariusLead = secondaryLeads.leads.find(
      (l) => l.id === 'lead_ia_staffordshire_potters_1781_1900_darius_roberts'
    );
    expect(dariusLead).toBeDefined();
    expect(dariusLead?.verificationStatus).toBe('unverified');
    expect(dariusLead?.evidenceConfidence).toBe('unconfirmed');
    expect(dariusLead?.promotedRecordId).toBeNull();
    expect(dariusLead?.notes).toContain('HTTP 403');
    expect(dariusLead?.notes).toContain('fulltext/inside.php');
    expect(dariusLead?.notes).toContain('33300');
    expect(dariusLead?.notes).toContain('5152');
    expect(dariusLead?.notes).toContain('5 August 1927');
    expect(dariusLead?.notes).toContain('25 Aug 1927');
    expect(dariusLead?.notes).toContain('Edward Darius Roberts');
    expect(dariusLead?.notes).toContain('15 Cornice-road, Stoneycroft, Liverpool');

    const promotedToArchival = archivalRecords.transcriptions.some((r) =>
      `${r.id} ${r.transcriptionText} ${r.notes ?? ''}`.includes('Darius Roberts')
    );
    expect(promotedToArchival).toBe(false);
  });

  it('enriches the six existing public Stories while preserving their exact paragraph counts and linking the new sources', () => {
    const sewageStory = LOCAL_STORIES.find((s) => s.id === 'corridor-sewage-destructor-baths');
    expect(sewageStory?.paragraphs).toHaveLength(14);
    expect(sewageStory?.sourceIds).toContain(BUILDER_1897_ID);
    expect(sewageStory?.paragraphs.join(' ')).toContain('Renshaw and Company of Stoke');
    expect(sewageStory?.paragraphs.join(' ')).toContain('Larner Sugden');

    const churchesStory = LOCAL_STORIES.find((s) => s.id === 'bagnall-and-corridor-churches');
    expect(churchesStory?.paragraphs.length).toBeGreaterThanOrEqual(13);
    expect(churchesStory?.sourceIds).toContain(BUILDER_1892_ID);
    expect(churchesStory?.paragraphs.join(' ')).toContain('Charles Carr');
    expect(churchesStory?.paragraphs.join(' ')).toContain('Northwood Church');

    const ashHallStory = LOCAL_STORIES.find((s) => s.id === 'job-meigh-ash-hall-estate');
    expect(ashHallStory?.paragraphs).toHaveLength(10);
    expect(ashHallStory?.sourceIds).toContain(GENTLEMANS_1863_ID);
    expect(ashHallStory?.paragraphs.join(' ')).toContain('Annie Meigh of Ash Hall');
    expect(ashHallStory?.paragraphs.join(' ')).toContain('Taylor Ashworth');

    const nursingStory = LOCAL_STORIES.find(
      (s) => s.id === 'bucknall-district-nursing-midwifery-and-infant-welfare'
    );
    expect(nursingStory?.paragraphs).toHaveLength(10);
    expect(nursingStory?.sourceIds).toContain(NURSING_TIMES_1942_ID);
    expect(nursingStory?.paragraphs.join(' ')).toContain('Queen’s Nurses for Bucknall');

    const innsStory = LOCAL_STORIES.find((s) => s.id === 'corridor-inns-and-pubs');
    expect(innsStory?.paragraphs).toHaveLength(11);
    expect(innsStory?.sourceIds).toContain(SPECTATOR_1828_ID);
    expect(innsStory?.paragraphs.join(' ')).toContain('J. Locker and J. Taylor');

    const potteryStory = LOCAL_STORIES.find((s) => s.id === 'eastwood-emma-bridgewater-pottery');
    expect(potteryStory?.paragraphs.length).toBeGreaterThanOrEqual(10);
    expect(potteryStory?.sourceIds).toContain(ECONOMIST_1867_ID);
    expect(potteryStory?.paragraphs.join(' ')).toContain('Bucknall potter W. Jackson');
  });
});
