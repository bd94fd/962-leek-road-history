// @vitest-environment node
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import archivalRecords from '../data/archivalRecords.json';
import { SOURCES_COUNT } from '../data/landingData';
import secondaryLeads from '../data/secondaryLeads.json';
import { SOURCES } from '../data/sources';
import { TIMELINE } from '../data/timelineData';

const DOSSIER_PATH = path.resolve(process.cwd(), 'docs/962_leek_road_dossier.md');

describe('Wave 45 — Notion Research Syncs #12–#15 (Census, Keele Estate & Abbey Hulton Leads)', () => {
  it('registers all 9 new Sync #12–#15 sources with synchronized SOURCES_COUNT', () => {
    const wave45Ids = [
      'freecen_1861_rg9_1933',
      'freecen_1871_1901_bucknall_pieces',
      'tna_census_research_guide',
      'pasttrack_21120_census_1871_transcript',
      'keele_gb172_bedson_handlist',
      'keele_sneyd_household_legal_s3328',
      'pasttrack_12855_abbey_hulton_tithe',
      'pasttrack_12906_richard_mellor_will_1715',
      'horovitz_2003_place_names_staffs',
    ] as const;

    for (const id of wave45Ids) {
      const source = SOURCES[id];
      expect(source, `Missing Wave 45 source ${id}`).toBeDefined();
      if ('url' in source && source.url) {
        expect(source.url).toMatch(/^https:\/\//);
      }
    }

    expect(SOURCES_COUNT).toBe(Object.keys(SOURCES).length);
    expect(SOURCES_COUNT).toBeGreaterThanOrEqual(1275);
  });

  it('integrates Sync #12–#14 Keele GB 172 S, GB 172 Bedson, 1795 map qualification, and census finding aids', () => {
    expect(SOURCES.keele_sneyd_estate_manorial.accessNote).toContain('S1657–S1658');
    expect(SOURCES.keele_sneyd_estate_manorial.accessNote).toContain('S1838');
    expect(SOURCES.keele_sneyd_estate_manorial.accessNote).toContain('S2122');
    expect(SOURCES.keele_sneyd_estate_manorial.accessNote).toContain('S2205');
    expect(SOURCES.keele_sneyd_estate_manorial.accessNote).toContain('S2211');
    expect(SOURCES.keele_sneyd_estate_manorial.accessNote).toContain('S2239');
    expect(SOURCES.keele_sneyd_estate_manorial.accessNote).toContain('S2259');
    expect(SOURCES.keele_sneyd_estate_manorial.accessNote).toContain('S1605');
    expect(SOURCES.keele_sneyd_estate_manorial.accessNote).toContain('S1613');
    expect(SOURCES.keele_sneyd_estate_manorial.accessNote).toContain('S2238');
    expect(SOURCES.keele_sneyd_estate_manorial.accessNote).toContain('no 1795 Bucknall');

    expect(SOURCES.keele_gb172_bedson_handlist.accessNote).toContain('SEM 19');
    expect(SOURCES.keele_gb172_bedson_handlist.accessNote).toContain('Map 3');
    expect(SOURCES.keele_gb172_bedson_handlist.accessNote).toContain('S2224');
    expect(SOURCES.keele_gb172_bedson_handlist.accessNote).toContain('Folder 66');

    expect(SOURCES.pasttrack_21120_census_1871_transcript.accessNote).toContain(
      'census schedule numbers, not house numbers'
    );
    expect(SOURCES.pasttrack_21120_census_1871_transcript.accessNote).toContain('John Gratton');

    const censusRecord = archivalRecords.transcriptions.find(
      (r) => r.id === 'rec-bucknall-censuses-1861-1901-finding-aids'
    );
    expect(censusRecord).toBeDefined();
    expect(censusRecord?.transcriptionText).toContain('RG9/1933');
    expect(censusRecord?.transcriptionText).toContain('RG10/2861');
    expect(censusRecord?.transcriptionText).toContain('RG11/2721');
    expect(censusRecord?.transcriptionText).toContain('RG12/2169');
    expect(censusRecord?.transcriptionText).toContain('RG13/2603');
    expect(censusRecord?.transcriptionText).toContain('census schedule numbers, not house numbers');

    const bedsonRecord = archivalRecords.transcriptions.find(
      (r) => r.id === 'rec-keele-gb172-bedson-and-s3328-leads'
    );
    expect(bedsonRecord).toBeDefined();
    expect(bedsonRecord?.transcriptionText).toContain('SEM 19');
    expect(bedsonRecord?.transcriptionText).toContain('S3328');
    expect(bedsonRecord?.notes).toContain('do not cite as proving Sneyd ownership');
  });

  it('quarantines Londonderry’s War Proctor claims and integrates Sync #15 Abbey Hulton & no-cost boundary', () => {
    const proctorLead = secondaryLeads.leads.find(
      (lead) => lead.id === 'lead_londonderrys_war_proctor_1918'
    );
    expect(proctorLead).toBeDefined();
    expect(proctorLead?.verificationStatus).toBe('rejected');
    expect(proctorLead?.notes).toContain('Foyle Infectious Disease Hospital');

    const proctorRecord = archivalRecords.transcriptions.find(
      (r) => r.id === 'res-no77-proctor-1918-1947'
    );
    expect(proctorRecord?.notes).toContain("Londonderry's War");
    expect(proctorRecord?.notes).toContain('must remain excluded');

    const abbeyTitheMellor = archivalRecords.transcriptions.find(
      (r) => r.id === 'rec-abbey-hulton-tithe-and-mellor-will-1715'
    );
    expect(abbeyTitheMellor).toBeDefined();
    expect(abbeyTitheMellor?.transcriptionText).toContain('Abbey Pool and Abbey Farm only');
    expect(abbeyTitheMellor?.transcriptionText).toContain('Richard Mellor');
    expect(abbeyTitheMellor?.transcriptionText).toContain('SJ 9148');

    const censusEvent = TIMELINE.find((ev) => ev.id === '1841-bucknall-cum-bagnall-censuses');
    expect(censusEvent?.sourceIds).toContain('freecen_1861_rg9_1933');
    expect(censusEvent?.sourceIds).toContain('pasttrack_21120_census_1871_transcript');

    const titheEvent = TIMELINE.find((ev) => ev.id === '1845-tithe-apportionment-finney');
    expect(titheEvent?.sourceIds).toContain('pasttrack_12855_abbey_hulton_tithe');

    const dossier = fs.readFileSync(DOSSIER_PATH, 'utf8');
    expect(dossier).toContain('Remote-Only & No-Cost Research Boundary');
    expect(dossier).toContain('18 December 2026');
    expect(dossier).toContain('Staffordshire HER');
  });
});
