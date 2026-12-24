// @vitest-environment node
import { describe, expect, it } from 'vitest';
import archivalRecords from '../data/archivalRecords.json';
import homonymExclusions from '../data/homonymExclusions.json';
import { SOURCES_COUNT, STORIES_COUNT } from '../data/landingData';
import { LOCAL_STORIES } from '../data/localStories';
import { MAP_LANDMARKS } from '../data/mapData';
import secondaryLeads from '../data/secondaryLeads.json';
import { SOURCES } from '../data/sources';
import { TIMELINE } from '../data/timelineData';

describe('Phase 6B Archival Records (5 Batches) & Notion Sync #50', () => {
  it('maintains live count parity for SOURCES_COUNT, TIMELINE, and STORIES_COUNT', () => {
    expect(Object.keys(SOURCES).length).toBe(SOURCES_COUNT);
    expect(SOURCES_COUNT).toBeGreaterThanOrEqual(4374);
    expect(LOCAL_STORIES.length).toBe(STORIES_COUNT);
    expect(STORIES_COUNT).toBeGreaterThanOrEqual(45);
    expect(TIMELINE.length).toBeGreaterThanOrEqual(163);
  });

  it('registers all 5 Phase 6B verified archival transcriptions and updates rec-hanley-cemetery-and-municipal-utilities', () => {
    const byId = new Map(archivalRecords.transcriptions.map((t) => [t.id, t]));

    const expectedIds = [
      'rec-phase6b-corridor-secondary-nursery-catholic-schools',
      'rec-phase6b-corridor-sanitary-ware-china-works',
      'rec-phase6b-hanley-power-station-caldon-flint-mills',
      'rec-phase6b-corridor-coops-workingmens-clubs-retail',
      'rec-phase6b-victorian-anglican-corridor-parishes',
    ];
    for (const id of expectedIds) {
      const rec = byId.get(id);
      expect(rec, `Missing archival record ${id}`).toBeDefined();
      expect(rec?.transcriptionStatus).toBe('verified');
      expect(rec?.evidenceConfidence).toBe('verified');
      for (const sid of rec?.sourceIds ?? []) {
        expect(sid in SOURCES, `Unknown sourceId ${sid} in ${id}`).toBe(true);
      }
    }

    const hc = byId.get('rec-hanley-cemetery-and-municipal-utilities');
    expect(hc?.sourceIds).toContain('london_gazette_21916_st_johns_hanley_burials_1856');
    expect(hc?.sourceIds).toContain('london_gazette_21981_st_marks_shelton_burials_1857');
    expect(hc?.sourceIds).toContain('tna_mh13_84_181_stamer_shelton_1860');
    expect(hc?.sourceIds).toContain('tna_ho45_10305_119620_hanley_burials_1904');
  });

  it('promotes the 6 Hanley Cemetery and Victorian Anglican parish leads with valid promotedRecordId values', () => {
    const recIds = new Set(archivalRecords.transcriptions.map((t) => t.id));
    const leadsById = new Map(secondaryLeads.leads.map((l) => [l.id, l]));

    const promotedIds = [
      'lead_tp_lost_roads_22_hanley_cemetery',
      'lead_acny_shelton_st_mark',
      'lead_acny_northwood_holy_trinity',
      'lead_acny_birches_head_st_matthew',
      'lead_wave6_wishful_milton_ss_philip_james',
      'lead_potteries_milton_church_index',
    ];
    for (const id of promotedIds) {
      const lead = leadsById.get(id);
      expect(lead, `Missing lead ${id}`).toBeDefined();
      expect(lead?.verificationStatus).toBe('promoted');
      expect(lead?.evidenceConfidence).toBe('unconfirmed');
      expect(lead?.promotedRecordId).toBeTruthy();
      expect(recIds.has(lead?.promotedRecordId ?? '')).toBe(true);
    }
  });

  it('adds homonym exclusion regex guards for Shelton (Shrewsbury), Milton (Gnosall), and LG 22731', () => {
    const patterns = homonymExclusions.homonymPatterns.map((p) => new RegExp(p, 'i'));
    expect(patterns.some((re) => re.test('Shelton, Shrewsbury'))).toBe(true);
    expect(patterns.some((re) => re.test('Milton, Gnosall'))).toBe(true);

    const bankPatterns = homonymExclusions.excludedBankruptcyPatterns.map(
      (p) => new RegExp(p, 'i')
    );
    expect(bankPatterns.some((re) => re.test('London Gazette Issue 22731'))).toBe(true);
  });

  it('wires new primary sourceIds onto hanley-municipal-cemetery and northwood-parish-hall-hanley', () => {
    const hc = MAP_LANDMARKS.find((l) => l.id === 'hanley-municipal-cemetery');
    expect(hc?.sourceIds).toContain('london_gazette_21916_st_johns_hanley_burials_1856');
    expect(hc?.sourceIds).toContain('tna_mh13_84_181_stamer_shelton_1860');

    const nw = MAP_LANDMARKS.find((l) => l.id === 'northwood-parish-hall-hanley');
    expect(nw?.sourceIds).toContain('tna_ho129_371_3_holy_trinity_northwood_1851');
  });

  it('applies Notion Sync #50 wording, FreeREG register chronology split, and Red Lion lead quarantines', () => {
    const stMarys = LOCAL_STORIES.find((s) => s.id === 'village-school-and-st-marys');
    expect(stMarys).toBeDefined();
    expect(stMarys?.paragraphs.length).toBeGreaterThanOrEqual(4);
    const prose = stMarys?.paragraphs.join(' ') ?? '';
    expect(prose).toContain('inside St Mary');
    expect(prose).not.toContain('chancel beam');

    const rec48 = archivalRecords.transcriptions.find(
      (t) => t.id === 'rec-notion-sync-48-bucknall-st-marys-1718-rebuilding'
    );
    expect(rec48?.transcriptionText).toContain('an inscription in the interior');
    expect(rec48?.notes).toContain('13,293');
    expect(rec48?.notes).toContain('Extract of a Register');
    expect(rec48?.notes).toContain('10,840');

    const indCoope = secondaryLeads.leads.find(
      (l) => l.id === 'lead_brewery_history_ind_coope_1961_bucknall'
    );
    expect(indCoope?.verificationStatus).toBe('unverified');
    expect(indCoope?.evidenceConfidence).toBe('unconfirmed');
    expect(indCoope?.promotedRecordId).toBeNull();
    expect(indCoope?.notes).toContain('TENURE NOT STATED BUT ASSUMED TO BE FREEHOLD');

    const camra = secondaryLeads.leads.find(
      (l) => l.id === 'lead_camra_pot_1027_red_lion_bucknall'
    );
    expect(camra?.verificationStatus).toBe('unverified');
    expect(camra?.evidenceConfidence).toBe('unconfirmed');
    expect(camra?.promotedRecordId).toBeNull();
    expect(camra?.notes).toContain('01/11/2016');
    expect(camra?.notes).toContain('18/10/2018');
  });
});
