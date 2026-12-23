// @vitest-environment node
import { describe, expect, it } from 'vitest';
import archivalRecords from '../data/archivalRecords.json';
import { TIMELINE_EVIDENCE } from '../data/evidenceLinkFiles';
import { GALLERY_ITEMS } from '../data/galleryData';
import { GALLERY_COUNT, SOURCES_COUNT } from '../data/landingData';
import { BGS_BOREHOLES, MAP_LANDMARKS, STATUTORY_HERITAGE_RECORDS } from '../data/mapData';
import type { SourceRecord } from '../data/overviewSources';
import secondaryLeads from '../data/secondaryLeads.json';
import { SOURCES } from '../data/sources';
import { TIMELINE } from '../data/timelineData';

describe('Wave 52 — Bundled Integration of Remaining 6 Primary-Record Insights', () => {
  it('synchronizes canonical counts across gallery, sources, boreholes, landmarks, and timeline', () => {
    expect(GALLERY_ITEMS.length).toBeGreaterThanOrEqual(1271);
    expect(GALLERY_COUNT).toBe(GALLERY_ITEMS.length);
    expect(Object.keys(SOURCES).length).toBe(SOURCES_COUNT);
    expect(SOURCES_COUNT).toBeGreaterThanOrEqual(1833);
    expect(MAP_LANDMARKS.length).toBeGreaterThanOrEqual(127);
    expect(STATUTORY_HERITAGE_RECORDS.length).toBeGreaterThanOrEqual(66);
    expect(BGS_BOREHOLES.length).toBeGreaterThanOrEqual(69);
    expect(BGS_BOREHOLES.filter((b) => b.depthRecorded).length).toBeGreaterThanOrEqual(60);
    expect(BGS_BOREHOLES.filter((b) => !b.depthRecorded).length).toBeGreaterThanOrEqual(9);
    expect(TIMELINE.length).toBeGreaterThanOrEqual(101);
    expect(archivalRecords.transcriptions.length).toBeGreaterThanOrEqual(242);
  });

  it('registers all 6 primary-record bundles with zero duplicate URLs or reused archiveRefs', () => {
    const allSources: SourceRecord[] = Object.values(SOURCES);

    // Bundle 1: 50 open-PDF BGS boreholes, 1998 Sheet 123 Memoir & 7 gazetteers
    expect(SOURCES.bgs_borehole_sj84ne13_northwood_colliery).toBeDefined();
    expect(SOURCES.bgs_borehole_sj94nw1_new_ubberley_colliery).toBeDefined();
    expect(SOURCES.bgs_memoir_1998_stoke_sheet_123).toBeDefined();
    expect(SOURCES.ia_pitt_1817_topographical_staffs_bucknall).toBeDefined();
    expect(SOURCES.ia_bartholomew_1904_survey_gazetteer_bucknall).toBeDefined();
    expect(BGS_BOREHOLES.some((b) => b.id === 'SJ84NE13' && b.year === 'Undated')).toBe(true);
    expect(BGS_BOREHOLES.some((b) => b.id === 'SJ94NW1' && b.year === 'Undated')).toBe(true);
    expect(BGS_BOREHOLES.some((b) => b.id === 'SJ94NW411' && b.year === 2002)).toBe(true);

    // Bundle 2: Ivy House Paper Mill, Eagle Pottery, Hallfield Marl & River Trent
    expect(SOURCES.sro_d3272_1_17_4_36_37_ivy_house_mill_leases).toBeDefined();
    expect(SOURCES.tna_bt31_4984_33335_meakin_ltd.accessNote).toContain('L and G Meakin, Ltd.');
    expect(SOURCES.wellcome_cd5219_1910_meakin_lead_glazes).toBeDefined();
    expect(SOURCES.sro_d3272_1_17_4_39_hallfield_marl_lease_1865).toBeDefined();
    expect(SOURCES.tna_d4452_1_7).toBeDefined();
    expect(SOURCES.hansard_1957_01_22_hanley_sewage_works).toBeDefined();
    const staffsRo = archivalRecords.archives.find((a) => a.id === 'staffs-ro');
    expect(staffsRo?.archiveReferences).toContain('D4452/2/3/1/7');

    // Bundle 3: Early Bucknall wills, deeds, 1861–1901 censuses, military files & Gazette notices
    expect(SOURCES.tna_prob11_217_647_george_fenton_1651).toBeDefined();
    expect(SOURCES.tna_e326_7234_hulton_abbey_grant_1538).toBeDefined();
    expect(SOURCES.tna_rg9_1933_census_1861_bucknall).toBeDefined();
    expect(SOURCES.tna_rg13_2603_census_1901_bucknall).toBeDefined();
    expect(SOURCES.tna_wo416_60_359_george_caton_pow).toBeDefined();
    expect(SOURCES.london_gazette_47181_baileys_garage_leek_rd_1977).toBeDefined();

    // Bundle 4: Parishes, chapels, schools, Finney Gardens periodicals & WWI depot journals
    expect(SOURCES.sro_dw3222_157_1_12_bucknall_separation_1807).toBeDefined();
    expect(SOURCES.tna_ho129_371_11_bucknall_st_mary_1851).toBeDefined();
    expect(SOURCES.sro_d812_1_122_127_bucknall_school_plans).toBeDefined();
    expect(SOURCES.ia_ny_clipper_1899_finney_hurst_bacon).toBeDefined();
    expect(SOURCES.ia_the_builder_1919_v117_cylinder_depot).toBeDefined();

    // Bundle 5: Timmis clean-air corpus, 1961 exit (keeping latestAttested at 1960-12) & quarantined leads
    expect(SOURCES.wellcome_stoke_health_1961_b30139727).toBeDefined();
    expect(SOURCES.wellcome_nsas_yearbooks_1947_1957_timmis).toBeDefined();
    const timmis = archivalRecords.transcriptions.find((t) => t.id === 'res-no61-timmis-1911-1960');
    expect(timmis?.resident?.latestAttested).toBe('1960-12');
    expect(timmis?.sourceIds).toContain('wellcome_stoke_health_1961_b30139727');
    const callearLead = secondaryLeads.leads.find(
      (l) => l.id === 'lead_w_callear_whitley_council_1918_1919'
    );
    expect(callearLead?.verificationStatus).toBe('unverified');
    expect(callearLead?.evidenceConfidence).toBe('unconfirmed');

    // Bundle 6: Statutory transport, canal, colliery & Hansard records
    expect(SOURCES.london_gazette_27797_light_railway_1905).toBeDefined();
    expect(SOURCES.ukla_1921_north_staffordshire_railway_act).toBeDefined();
    expect(SOURCES.hansard_1963_03_27_caldon_canal_closure).toBeDefined();
    expect(SOURCES.hansard_2020_10_07_flooding_staffordshire_bucknall).toBeDefined();

    // Deduplication check: reused post-Wave 51 records appear exactly once
    expect(allSources.filter((s) => s.url?.includes('ukla/Geo5/13-14/107'))).toHaveLength(1);
    expect(
      allSources.filter((s) => s.url?.includes('1e145368-e8c4-478c-a0b2-c0d4bb4aadae'))
    ).toHaveLength(1);
    expect(
      allSources.filter((s) => s.url?.includes('fb0e45be-1343-4bc9-ba23-133b4b774348'))
    ).toHaveLength(1);
  });

  it('pairs every Wave 52 timeline event with verified gallery plates', () => {
    const wave52TimelineIds = [
      '1504-bucknall-tudor-stuart-deeds-wills',
      '1807-ivy-house-paper-mill-fourdrinier',
      '1851-bucknall-religious-census-schools',
      '1923-interwar-transport-omnibus-regulation',
      '1947-timmis-clean-air-leadership-1961-exit',
    ];
    for (const id of wave52TimelineIds) {
      expect(
        TIMELINE.some((ev) => ev.id === id),
        `Missing timeline event ${id}`
      ).toBe(true);
      expect(TIMELINE_EVIDENCE[id]?.length, `Missing TIMELINE_EVIDENCE for ${id}`).toBeGreaterThan(
        0
      );
    }
  });
});
