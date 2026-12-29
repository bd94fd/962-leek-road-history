// @vitest-environment node
import { describe, expect, it } from 'vitest';
import archivalRecords from '../data/archivalRecords.json';
import imageManifest from '../data/imageManifest.json';
import { GALLERY_COUNT as LANDING_GALLERY_COUNT, SOURCES_COUNT } from '../data/landingData';
import { STATUTORY_HERITAGE_RECORDS } from '../data/mapData';
import { GALLERY_COUNT as OVERVIEW_GALLERY_COUNT } from '../data/overviewData';
import secondaryLeads from '../data/secondaryLeads.json';
import { SOURCES, type SourceId } from '../data/sources';
import { STORY_INLINE_PHOTOS } from '../data/storyNarrativePolish';
import { TIMELINE } from '../data/timelineData';

const BLYTH_MARSH_NEW_IDS: readonly SourceId[] = [
  'gazette_1840_19864_p1393_blyth_marsh_turnpike',
  'gazette_1874_24122_p4020_blyth_marsh_continuance',
];

const CALDON_CANAL_19_IDS: readonly SourceId[] = [
  'nhle_caldon_1195818',
  'nhle_caldon_1003720',
  'nhle_caldon_1242003',
  'nhle_caldon_1268635',
  'nhle_caldon_1268636',
  'nhle_caldon_1268637',
  'nhle_caldon_1268638',
  'nhle_caldon_1037807',
  'nhle_caldon_1037809',
  'nhle_caldon_1191276',
  'nhle_caldon_1038043',
  'nhle_caldon_1038082',
  'nhle_caldon_1260518',
  'nhle_caldon_1189143',
  'hansard_1962_04_03_vol657_burslem_arm_closure',
  'hansard_1966_11_18_vol736_caldon_canal_waterways',
  'hansard_2006_12_06_vol454_caldon_canal_waterways',
  'hansard_2010_06_24_vol512_caldon_canal_waterways',
  'ukpga_1968_73_schedule_12_part_2_waterways',
];

const REFINED_QUARANTINED_LEAD_IDS = [
  'lead_sync58_tollhouse_st1_abbey_hulton',
  'lead_sync58_tollhouse_st53_canal_bridge',
  'lead_sync58_tollhouse_st43_bucknall',
  'lead_phs_abbey_hulton',
  'lead_blog_heritage_calling_stoke_8_places_2025',
  'lead_phs_historic_buildings_benefits',
  'lead_cuct_caldon_canal',
  'lead_cuct_caldon_introduction',
  'lead_phs_how_created_caldon_canal',
  'lead_iwa_caldon_canal',
  'lead_graces_guide_caldon_canal',
  'lead_potteries_waterways_cauldon_canal',
  'lead_fred_hughes_ash_jack_hayes_milton',
  'lead_tp_city_limits_017_sneyd_green',
] as const;

describe('Archival Turnpike, Caldon Canal, Ash Hall & Notion Syncs #77–#78 bundle', () => {
  it('keeps live SOURCES_COUNT and GALLERY_COUNT synchronized with canonical modules', () => {
    expect(SOURCES_COUNT).toBe(Object.keys(SOURCES).length);
    expect(SOURCES_COUNT).toBeGreaterThanOrEqual(5615);
    expect(OVERVIEW_GALLERY_COUNT).toBe(imageManifest.length);
    expect(LANDING_GALLERY_COUNT).toBe(imageManifest.length);
    expect(imageManifest.length).toBeGreaterThanOrEqual(3316);
  });

  it('corrects London Gazette 19792 p. 2316 from railway to Blyth Marsh Turnpike Bill and registers 2 new notices', () => {
    const g1839 = SOURCES.gazette_1839_19792_p2316_corridor_railway_notice;
    expect(g1839.label).toContain('Blyth Marsh Turnpike Trust');
    expect(g1839.label).toContain('3 & 4 Vict. c. 116');
    expect(g1839.label.toLowerCase()).not.toContain('proposed railway');

    for (const id of BLYTH_MARSH_NEW_IDS) {
      expect(SOURCES[id]).toBeDefined();
    }

    const w69 = archivalRecords.transcriptions.find(
      (t) => t.id === 'w69_track_d_gazette_corridor_transport_parish_1839_1937'
    );
    expect(w69?.transcriptionText).toContain('Blyth Marsh Turnpike Trust');
    expect(w69?.transcriptionText?.toLowerCase()).not.toContain('1839 proposed railway');

    const blythRec = archivalRecords.transcriptions.find(
      (t) => t.id === 'rec-blyth-marsh-turnpike-gazette-1840-1874'
    );
    expect(blythRec).toBeDefined();
    expect(blythRec?.repositoryCode).toBe('GAZETTE');
    expect(blythRec?.evidenceConfidence).toBe('verified');
    for (const id of BLYTH_MARSH_NEW_IDS) {
      expect(blythRec?.sourceIds).toContain(id);
    }

    const omnibusTimeline = TIMELINE.find((e) => e.id === '1919-hanley-milton-omnibus-route-3');
    expect(omnibusTimeline?.detail).toContain('Blyth Marsh turnpike branch');
  });

  it('fixes 1771 vs 1813 Hanley & Bucknall turnpike wording and records SD1256/EMT11/836 non-proof guardrail', () => {
    const turnpike1813 = archivalRecords.transcriptions.find(
      (t) => t.id === 'cat-gazette-1813-turnpike-trust'
    );
    expect(turnpike1813?.transcriptionText).not.toContain(
      'established under 53 Geo. III c. cxxxv (1813)'
    );
    expect(turnpike1813?.transcriptionText).toContain('11 Geo. III c. 87');
    expect(turnpike1813?.transcriptionText).toContain(
      'Road from Shelton to Blakeley Lane Head and from Bucknall to Weston Coyney (Staffordshire) Act 1813'
    );

    const meighRec = archivalRecords.transcriptions.find(
      (t) => t.id === 'rec-job-meigh-ash-hall-primary-deeds-1750-1855'
    );
    expect(meighRec?.notes).toContain('SD1256/EMT11/836');
    expect(meighRec?.notes).toContain('does NOT identify the Ash Estate purchase from Mary Ash');
  });

  it('registers all 19 verified Caldon Canal primary sources, 14 statutory heritage records, and dossier transcription', () => {
    for (const id of CALDON_CANAL_19_IDS) {
      expect(SOURCES[id]).toBeDefined();
    }

    const nhleSourceIds = CALDON_CANAL_19_IDS.slice(0, 14);
    for (const sid of nhleSourceIds) {
      const record = STATUTORY_HERITAGE_RECORDS.find((r) => r.sourceId === sid);
      expect(record, `Missing STATUTORY_HERITAGE_RECORDS entry for ${sid}`).toBeDefined();
    }

    const caldonDossier = archivalRecords.transcriptions.find(
      (t) => t.id === 'rec-caldon-canal-statutory-hansard-1962-2010'
    );
    expect(caldonDossier).toBeDefined();
    expect(caldonDossier?.evidenceConfidence).toBe('verified');
    for (const id of CALDON_CANAL_19_IDS) {
      expect(caldonDossier?.sourceIds).toContain(id);
    }
  });

  it('ingests Staffordshire Past Track 13138 (Ash Hall) and wires it into corridor-home-front-civil-defence', () => {
    expect(SOURCES.pasttrack_13138).toBeDefined();
    expect(SOURCES.pasttrack_13138.archiveRef).toContain('C/P/65/7/1/3/19/2 (43/13138)');

    const img = imageManifest.find((i) => i.file === 'pasttrack_ash_hall_entrance_porch_13138.jpg');
    expect(img).toBeDefined();
    expect(img?.sourceId).toBe('pasttrack_13138');
    expect(img?.creator).toBe('County Archaeology Department');
    expect(img?.caption).toContain('1837');
    expect(img?.caption).toContain('Circa 1841');

    const cues = STORY_INLINE_PHOTOS['corridor-home-front-civil-defence'] ?? [];
    expect(cues.some((c) => c.file === 'pasttrack_ash_hall_entrance_porch_13138.jpg')).toBe(true);
  });

  it('keeps all 14 refined leads strictly quarantined with verified caveats and guardrails', () => {
    const leads = secondaryLeads.leads;
    for (const id of REFINED_QUARANTINED_LEAD_IDS) {
      const lead = leads.find((l) => l.id === id);
      expect(lead, `Missing lead ${id}`).toBeDefined();
      expect(lead?.verificationStatus).toBe('unverified');
      expect(lead?.evidenceConfidence).toBe('unconfirmed');
      expect(lead?.promotedRecordId).toBeNull();
    }

    const st1 = leads.find((l) => l.id === 'lead_sync58_tollhouse_st1_abbey_hulton');
    expect(st1?.dates).not.toContain('1813–1878');
    expect(st1?.notes).toContain('Newcastle-under-Lyme to Leek');

    const st53 = leads.find((l) => l.id === 'lead_sync58_tollhouse_st53_canal_bridge');
    expect(st53?.notes).toContain('maybe a canal tollhouse');

    const st43 = leads.find((l) => l.id === 'lead_sync58_tollhouse_st43_bucknall');
    expect(st43?.notes).toContain('Withystakes');
    expect(st43?.notes).toContain('Wheatley Cottage');

    const ash7 = leads.find((l) => l.id === 'lead_fred_hughes_ash_jack_hayes_milton');
    expect(ash7?.sourceTitle).not.toContain('Milton');
    expect(ash7?.dates).not.toContain('1223');
    expect(ash7?.placeNames).not.toContain('Milton');
    expect(ash7?.placeNames).not.toContain('Foxley');
    expect(ash7?.notes).toContain('1836-vs-1837');

    const sneyd = leads.find((l) => l.id === 'lead_tp_city_limits_017_sneyd_green');
    expect(sneyd?.dates).toContain('1770');
    expect(sneyd?.notes).toContain('Leek New Road');
  });
});
