// @vitest-environment node
import { describe, expect, it } from 'vitest';
import archivalRecords from '../data/archivalRecords.json';
import { TIMELINE_EVIDENCE } from '../data/evidenceLinkFiles';
import { GALLERY_BY_FILE, GALLERY_ITEMS } from '../data/galleryData';
import { GALLERY_COUNT, SOURCES_COUNT } from '../data/landingData';
import { MAP_LANDMARKS } from '../data/mapData';
import { SOURCES, type SourceRecord } from '../data/sources';
import { TIMELINE } from '../data/timelineData';

const SOURCES_MAP: Record<string, SourceRecord> = SOURCES;

describe('Wave 32 — Cohesive Archival Integration (Sync #10, War Memorials, Industrial Records & Bucknall Hospital / Carmountside)', () => {
  it('maintains merged Wave 32 scale counts and strictly unique source URLs', () => {
    expect(Object.keys(SOURCES).length).toBe(SOURCES_COUNT);
    expect(SOURCES_COUNT).toBeGreaterThan(0);
    expect(GALLERY_ITEMS.length).toBe(GALLERY_COUNT);
    expect(GALLERY_COUNT).toBeGreaterThan(0);
    expect(MAP_LANDMARKS.length).toBeGreaterThan(0);
    expect(TIMELINE.length).toBeGreaterThan(0);

    const urls = new Map<string, string>();
    for (const [id, src] of Object.entries(SOURCES_MAP)) {
      if (src.url) {
        expect(
          urls.has(src.url),
          `Duplicate URL ${src.url} on ${id} and ${urls.get(src.url)}`
        ).toBe(false);
        urls.set(src.url, id);
      }
    }
  });

  it('Workstream 1 (Sync #10): records Ward 1843 split, Past Track 35675 ref, CAA Appendix B note, and preserves Saw Mills pin coordinates', () => {
    expect(SOURCES.ward_1843_ivy_house_waterworks).toBeDefined();
    expect(SOURCES.pasttrack_35675.archiveRef).toContain('SD1480/195-18');
    expect(SOURCES.stoke_caldon_canal_caa_2012.accessNote).toContain('Appendix B');

    const sawMillsPin = MAP_LANDMARKS.find((lm) => lm.id === 'bucknall-saw-mills-gas-depot');
    expect(sawMillsPin).toBeDefined();
    expect(sawMillsPin?.lat).toBe(53.0291);
    expect(sawMillsPin?.lon).toBe(-2.1489);
    expect(sawMillsPin?.sourceIds).toContain('pasttrack_35675');
    expect(sawMillsPin?.summary).toContain('SD1480/195-18');

    const abbeyLanePin = MAP_LANDMARKS.find((lm) => lm.id === 'abbey-lane-colliery-ground-1964');
    expect(abbeyLanePin?.sourceIds).toContain('ward_1843_ivy_house_waterworks');

    const poolHouseRec = archivalRecords.transcriptions.find(
      (r) => r.id === 'rec-pasttrack-38852-pool-house-farm-1964'
    );
    expect(poolHouseRec).toBeDefined();
    expect(poolHouseRec?.notes).toContain('Ward (1843');
    expect(poolHouseRec?.notes).toContain("John Smith's 1820 Water-Works");

    const sawMillsFollowup = archivalRecords.followUpTasks.find(
      (r) => r.id === 'followup-bucknall-saw-mills-location-conflict'
    );
    expect(sawMillsFollowup).toBeDefined();
    expect(sawMillsFollowup?.sourceIds).toContain('pasttrack_35675');
    expect(sawMillsFollowup?.sourceIds).toContain('bjmh_pringle_2026_cylinder_depot');
  });

  it('Workstream 2: integrates 5 corridor war memorials (IWM), 15 TNA wartime files, 2 London Gazette 1941 notices, and Bucknall War Memorial landmark & photo', () => {
    const iwmRecord = archivalRecords.transcriptions.find(
      (r) => r.id === 'cat-iwm-wmo-corridor-war-memorials'
    );
    expect(iwmRecord).toBeDefined();
    expect(iwmRecord?.repositoryCode).toBe('IWM');
    expect(iwmRecord?.sourceIds).toHaveLength(6);

    const warMemorialSources = [
      'wmo_110138_bucknall_war_memorial',
      'wmo_255614_carmountside_cwgc_screen_wall',
      'wmo_279947_birches_head_st_matthew_wwi',
      'wmo_283884_northwood_holy_trinity_wwi',
      'wmo_283885_northwood_holy_trinity_wwii',
      'commons_2006_bucknall_war_memorial_120594',
      'tna_ho207_1071',
      'tna_ho207_1144',
      'tna_ho250_15_613a',
      'tna_ho250_15_613b',
      'tna_ho250_15_613c',
      'tna_t336_20_32',
      'tna_t336_20_33',
      'tna_t336_20_34',
      'tna_t336_18_83',
      'tna_t336_18_84',
      'tna_t336_18_85',
      'tna_t336_18_86',
      'tna_ho187_1671',
      'tna_adm157_3497_6',
      'tna_adm157_3511_37',
      'london_gazette_1941_meiklejohn_35111',
      'london_gazette_1941_stanier_35095',
    ];
    for (const sid of warMemorialSources) {
      expect(SOURCES_MAP[sid], `Missing source ${sid}`).toBeDefined();
    }

    const warMemorialPin = MAP_LANDMARKS.find((lm) => lm.id === 'bucknall-war-memorial');
    expect(warMemorialPin).toBeDefined();
    expect(warMemorialPin?.lat).toBe(53.024879);
    expect(warMemorialPin?.lon).toBe(-2.143158);
    expect(GALLERY_BY_FILE.get('commons_2006_bucknall_war_memorial_120594.jpg')).toBeDefined();

    for (const id of [
      '1914-corridor-war-memorials-rmlc',
      '1939-stoke-wwii-shelters-arp-gallantry',
      '1947-stoke-postwar-fire-service',
    ]) {
      expect(TIMELINE.some((t) => t.id === id)).toBe(true);
      expect(TIMELINE_EVIDENCE[id]?.length).toBeGreaterThan(0);
    }
  });

  it('Workstream 3: integrates Milton & Berry Hill industrial primary records (Josiah Hardman, Berry Hill Colliery, Bullers, British Aluminium)', () => {
    const industrialSources = [
      'london_gazette_1873_hardman_24036',
      'london_gazette_1878_hardman_24652',
      'london_gazette_1897_hardman_26845',
      'london_gazette_1922_hardman_32738',
      'tna_j13_9617_hardman',
      'sro_dw1733_c_3_96_berry_hill',
      'hansard_1946_berry_hill_new_haden',
      'london_gazette_1952_berry_hill_39592',
      'london_gazette_1956_berry_hill_40787',
      'london_gazette_1965_berry_hill_43568',
      'london_gazette_1969_berry_hill_44961',
      'london_gazette_1970_berry_hill_45024',
      'tna_coal34_74_berry_hill',
      'tna_coal34_1049_berry_hill',
      'tna_coal35_85_berry_hill',
      'tna_coal38_944_berry_hill',
      'tna_coal77_558_berry_hill',
      'tna_coal77_559_berry_hill',
      'tna_coal80_95_berry_hill',
      'tna_coal80_96_berry_hill',
      'tna_coal80_1292_berry_hill',
      'tna_coal80_1293_berry_hill',
      'tna_bt31_4891_32518_bullers',
      'tna_bt34_726_32518_bullers',
      'london_gazette_1900_bullers_27186',
      'london_gazette_1969_bullers_44772',
      'lancs_ddx1219_1_57_bullers',
      'sro_4531_2_5_bullers',
      'sro_4531_2_9_bullers',
      'sro_4531_2_11_bullers',
      'tna_bt31_5856_41104_british_aluminium',
      'tna_j13_3628_british_aluminium',
    ];
    for (const sid of industrialSources) {
      expect(SOURCES_MAP[sid], `Missing industrial source ${sid}`).toBeDefined();
    }

    expect(TIMELINE.some((t) => t.id === '1803-berry-hill-colliery-brickworks')).toBe(true);
    expect(TIMELINE_EVIDENCE['1803-berry-hill-colliery-brickworks']?.length).toBeGreaterThan(0);
    expect(
      archivalRecords.excludedHomonyms.some(
        (h) => h.name.includes('Berry Hill') || h.location.includes('Mansfield')
      )
    ).toBe(true);
    expect(
      archivalRecords.excludedHomonyms.some(
        (h) => h.name.includes('Carmountside') || h.reason.includes('Carmountside')
      )
    ).toBe(true);
  });

  it('Workstream 4: integrates Bucknall Hospital & Carmountside primary records and 5 CC BY-SA 2.0 Geograph photos', () => {
    const hospitalAndCarmountsideSources = [
      'yhl_po_pb_1_1880_43and44v1n70',
      'vch_staffs_vol8_stoke_local_gov',
      'tna_mh12_11499',
      'yhl_po_pb_1_1896_59and60v1n19',
      'tna_mh12_11508',
      'yhl_po_pb_1_1898_61and62v1n277',
      'yhl_po_pb_1_1902_2e7n102',
      'yhl_po_pb_1_1904_4e7clxiv',
      'tna_mh48_311',
      'yhl_po_pb_3_plan1921_s1',
      'sro_3399_parcel_5_bucknall_hospital',
      'uksi_1993_2635_nsch_trust',
      'uksi_1998_2972_nsch_trust',
      'tna_mh12_11200_343_carmountside',
      'tna_os69_10481_carmountside',
      'hansard_1937_carmountside_school',
      'sro_bc12_13_57_carmountside',
      'parks_gardens_carmountside_cemetery',
    ];
    for (const sid of hospitalAndCarmountsideSources) {
      expect(SOURCES_MAP[sid], `Missing source ${sid}`).toBeDefined();
    }

    const hospitalPhotos = [
      'commons_2007_bucknall_hospital_339394.jpg',
      'commons_2012_bucknall_hospital_4255269.jpg',
      'commons_2012_bucknall_hospital_4255275.jpg',
      'commons_2012_bucknall_hospital_4255312.jpg',
      'commons_2015_bucknall_hospital_wall_4397935.jpg',
    ];
    const hospitalPin = MAP_LANDMARKS.find((lm) => lm.id === 'bucknall-hospital');
    expect(hospitalPin).toBeDefined();
    for (const file of hospitalPhotos) {
      expect(GALLERY_BY_FILE.get(file), `Missing gallery entry ${file}`).toBeDefined();
      expect(hospitalPin?.secondaryImageFiles).toContain(file);
    }
  });
});
