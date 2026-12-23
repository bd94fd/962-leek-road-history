// @vitest-environment node
import { describe, expect, it } from 'vitest';
import archivalRecords from '../data/archivalRecords.json';
import archivalSchema from '../data/archivalRecords.schema.json';
import { GALLERY_ITEMS } from '../data/galleryData';
import { GALLERY_COUNT, SOURCES_COUNT } from '../data/landingData';
import { LOCAL_STORY_SUMMARIES } from '../data/localStoriesIndex';
import { MAP_LANDMARKS, STATUTORY_HERITAGE_RECORDS } from '../data/mapData';
import type { SourceRecord } from '../data/overviewSources';
import { SOURCES } from '../data/sources';
import { TIMELINE } from '../data/timelineData';

describe('Wave 49 — Cohesive Integration of All 8 Historical Lead Bundles', () => {
  it('synchronizes canonical counts across gallery, sources, landmarks, statutory heritage, and timeline', () => {
    expect(GALLERY_ITEMS.length).toBeGreaterThanOrEqual(1271);
    expect(GALLERY_COUNT).toBe(GALLERY_ITEMS.length);
    expect(Object.keys(SOURCES).length).toBe(SOURCES_COUNT);
    expect(SOURCES_COUNT).toBeGreaterThanOrEqual(1275);
    expect(MAP_LANDMARKS.length).toBeGreaterThanOrEqual(127);
    expect(STATUTORY_HERITAGE_RECORDS.length).toBeGreaterThanOrEqual(66);
    expect(TIMELINE.length).toBeGreaterThanOrEqual(101);
    expect(archivalRecords.excludedHomonyms.length).toBeGreaterThanOrEqual(49);
  });

  it('integrates Sync #16 Keele Sneyd leads and Hob Hill / OS Sheet 72 provenance guardrails', () => {
    expect(SOURCES.keele_sneyd_deeds_a_k.archiveRef).toContain('41–43');
    expect(SOURCES.keele_sneyd_deeds_a_k.archiveRef).toContain('S504');
    expect(SOURCES.keele_sneyd_deeds_a_k.accessNote).toContain('Thomas Mellor');
    expect(SOURCES.keele_sneyd_purchase_sp_1.archiveRef).toContain('GB 172 SP Item 1');
    expect(SOURCES.keele_sneyd_estate_manorial.archiveRef).toContain('2080');
    expect(SOURCES.keele_sneyd_estate_manorial.archiveRef).toContain('2086A');
    expect(SOURCES.keele_sneyd_estate_manorial.archiveRef).toContain('2363');
    expect(SOURCES.pasttrack_38856.accessNote).toContain('Hob Hill');
    expect(SOURCES.horovitz_2003_place_names_staffs.accessNote).toContain('1 June 1836');
    expect(SOURCES.charles_close_os_old_series_72.url).toContain('charlesclosesociety.org');
  });

  it('registers Hanley Deep Pit, 1942 Sneyd Colliery, Hanley Cemetery, Hanley Park Grade II*, Post-War, Inns, Chapels & Ash Hall records without cross-bundle duplicates', () => {
    // PMC added to RepositoryCode schema
    expect(archivalSchema.$defs.RepositoryCode.enum).toContain('PMC');

    // Grade II* Registered Park & Garden + Hanley Cemetery Grade II listings + Stoke CA 22
    const nhle1001328 = STATUTORY_HERITAGE_RECORDS.find((r) => r.id === 'nhle-1001328');
    expect(nhle1001328?.designation).toBe('Grade II* Registered Park and Garden');
    expect(STATUTORY_HERITAGE_RECORDS.filter((r) => r.id === 'caldon-canal-ca-21')).toHaveLength(1);
    expect(STATUTORY_HERITAGE_RECORDS.filter((r) => r.id === 'nhle-1220184')).toHaveLength(1);
    expect(STATUTORY_HERITAGE_RECORDS.filter((r) => r.id === 'hanley-park-ca-22')).toHaveLength(1);

    // Cross-bundle shared records registered ONCE
    const allSources: SourceRecord[] = Object.values(SOURCES);
    expect(allSources.filter((s) => s.archiveRef?.includes('C 93/55/13'))).toHaveLength(1);
    expect(allSources.filter((s) => s.archiveRef?.includes('HLG 23/29056'))).toHaveLength(1);
    expect(allSources.filter((s) => s.url?.includes('vch/staffs/vol8/pp276-307'))).toHaveLength(1);
    expect(allSources.filter((s) => s.url?.includes('1957-03-05'))).toHaveLength(1);

    // Ash Hall Cassel Hospital story plateCount synced (hero + curated inline cues after galleryImageFiles retirement)
    const ashStory = LOCAL_STORY_SUMMARIES.find((s) => s.id === 'bucknall-hospital-and-ash-hall');
    expect(ashStory?.plateCount).toBeGreaterThanOrEqual(1);

    // Key sources from each bundle present
    expect(SOURCES.tna_powe8_1087_sneyd_1942).toBeDefined();
    expect(SOURCES.sca_sd4842_35_2_hanley_sewage_1906).toBeDefined();
    expect(SOURCES.tna_wdb86_9_27_mawson_hanley_park).toBeDefined();
    expect(SOURCES.london_gazette_42812_smoke_control_1962).toBeDefined();
    expect(SOURCES.sro_qsr146_pirehill_alehouses_1618).toBeDefined();
    expect(SOURCES.tna_ho129_371_41_bucknall_mnc_1851).toBeDefined();
    expect(SOURCES.wellcome_wxkv7hsb_cassel_1946_1948).toBeDefined();
    expect(SOURCES.pmc_5092785_cassel_ash_hall).toBeDefined();
  });
});
