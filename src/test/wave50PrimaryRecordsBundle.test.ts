// @vitest-environment node
import { describe, expect, it } from 'vitest';
import archivalRecords from '../data/archivalRecords.json';
import { TIMELINE_EVIDENCE } from '../data/evidenceLinkFiles';
import { GALLERY_ITEMS } from '../data/galleryData';
import { GALLERY_COUNT, SOURCES_COUNT } from '../data/landingData';
import { MAP_LANDMARKS, STATUTORY_HERITAGE_RECORDS } from '../data/mapData';
import type { SourceRecord } from '../data/overviewSources';
import { SOURCES } from '../data/sources';
import { TIMELINE } from '../data/timelineData';

describe('Wave 50 — Bundled Integration of First 6 Primary-Record Insights', () => {
  it('synchronizes canonical counts across gallery, sources, landmarks, statutory heritage, and timeline', () => {
    expect(GALLERY_ITEMS.length).toBeGreaterThanOrEqual(1271);
    expect(GALLERY_COUNT).toBe(GALLERY_ITEMS.length);
    expect(Object.keys(SOURCES).length).toBe(SOURCES_COUNT);
    expect(SOURCES_COUNT).toBeGreaterThanOrEqual(1443);
    expect(MAP_LANDMARKS.length).toBeGreaterThanOrEqual(127);
    expect(STATUTORY_HERITAGE_RECORDS.length).toBeGreaterThanOrEqual(66);
    expect(TIMELINE.length).toBeGreaterThanOrEqual(96);
    expect(archivalRecords.transcriptions.length).toBeGreaterThanOrEqual(210);
  });

  it('registers all 6 primary-record bundles without cross-bundle duplicates', () => {
    const allSources: SourceRecord[] = Object.values(SOURCES);

    // Cross-bundle shared record RAIL 1019/15/41 registered ONCE
    expect(allSources.filter((s) => s.archiveRef?.includes('RAIL 1019/15/41'))).toHaveLength(1);
    // Previously merged records remain unique
    expect(allSources.filter((s) => s.archiveRef?.includes('IR 18/9343'))).toHaveLength(1);
    expect(allSources.filter((s) => s.archiveRef?.includes('C 1/1405/97'))).toHaveLength(1);
    expect(allSources.filter((s) => s.archiveRef?.includes('HLG 23/29056'))).toHaveLength(1);
    expect(allSources.filter((s) => s.archiveRef?.includes('HLG 23/114'))).toHaveLength(1);

    // Bundle 1: TNA WWII, Valuation, Colliery, Schools, Cary 1806, Lawn Farm NHLE 1011060
    expect(SOURCES.tna_ho192_944_stoke_air_raid_1942).toBeDefined();
    expect(SOURCES.tna_ir132_6_126_hanley_valuation_nw).toBeDefined();
    expect(SOURCES.tna_coal35_165_botteslow_small_mine_1947).toBeDefined();
    expect(SOURCES.bnf_cary_1806_staffordshire_map).toBeDefined();
    expect(SOURCES.he_scheduled_1011060_lawn_farm_moated_site).toBeDefined();
    expect(STATUTORY_HERITAGE_RECORDS.some((r) => r.id === 'nhle-1011060')).toBe(true);

    // Bundle 2: 9 Wellcome MOH reports (1897–1963)
    expect(SOURCES.wellcome_hanley_moh_1897_b29410009).toBeDefined();
    expect(SOURCES.wellcome_hanley_moh_1909_b2941006x).toBeDefined();
    expect(SOURCES.wellcome_stoke_moh_1963_b30139740).toBeDefined();

    // Bundle 3: Medieval rolls, Caldon Canal & Municipal Commissions
    expect(SOURCES.tna_e179_177_2_lay_subsidy_1332).toBeDefined();
    expect(SOURCES.wsas_1921_hearth_tax_1666_bucknall_hulton_botteslow).toBeDefined();
    expect(SOURCES.london_gazette_40919_trent_river_board_bucknall_1956).toBeDefined();

    // Bundle 4: Bucknall Colliery & Inspectorate records + TNA "Henley" typo note
    expect(SOURCES.tna_bt31_2554_13299_hanley_bucknall_coal.accessNote).toContain('Henley');
    expect(SOURCES.tna_powe8_1053_mossfield_interim_1940).toBeDefined();
    expect(SOURCES.hansard_1939_02_17_mining_subsidence_hanley_high_school).toBeDefined();

    // Bundle 5: Waterworks, Tramways & Turnpikes
    expect(SOURCES.ukla_1847_staffs_potteries_waterworks).toBeDefined();
    expect(SOURCES.tna_mt6_973_11_pet_assignment_1900).toBeDefined();
    expect(SOURCES.ukla_1813_shelton_blakeley_bucknall_turnpike).toBeDefined();

    // Bundle 6: Sneyd, Sutherland, Bucknall Manor & Botteslow deeds
    expect(SOURCES.sro_d997_maps_1_1_sneyd_abbey_hulton_1795.accessNote).toContain('plot 610');
    expect(SOURCES.sro_mdr_1_72_00_bucknall_estreats_1378_79).toBeDefined();
    expect(SOURCES.sro_d3272_5_11_1_bucknall_mill_charter_c1290).toBeDefined();
    expect(SOURCES.sro_d1229_1_3_9_botteslow_manor_fine_1787).toBeDefined();
  });

  it('enforces homonym exclusions and pairs every Wave 50 timeline event with verified gallery plates', () => {
    const lincs = archivalRecords.excludedHomonyms.find((h) =>
      h.name.includes('Bucknall, Lincolnshire')
    );
    expect(lincs?.reason).toContain('MON/7/5');
    expect(lincs?.reason).toContain('MON/3/14');

    const wave50TimelineIds = [
      '1564-botteslow-manor-pottery-colliery',
      '1846-staffordshire-potteries-waterworks',
      '1889-abandoned-mine-plans-ubberley-petition',
      '1897-bucknall-hospital-moh-reports',
      '1926-bucknall-moh-sanitation-sandholes',
      '1936-river-trent-catchment-board',
      '1938-hanley-mining-subsidence-debates',
      '1940-mossfield-colliery-explosion-inquiry',
      '1959-water-board-tenders-bucknall-chest-ward',
    ];
    for (const id of wave50TimelineIds) {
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
