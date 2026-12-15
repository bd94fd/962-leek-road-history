export interface OverviewEvidenceStub {
  file: string;
  caption: string;
  archiveRef?: string;
}

/**
 * Lightweight Overview-only plate stubs (file + pill label/title).
 * Full GalleryItem metadata and WebP variants load on demand when a pill is clicked.
 */
const OVERVIEW_STUB_BY_FILE: Record<string, OverviewEvidenceStub> = {
  'ia_1913_john_bull_16_trent_terrace.png': {
    file: 'ia_1913_john_bull_16_trent_terrace.png',
    caption:
      'John Bull, 19 Jul 1913 (p. 107) — W. Callear, 16, Trent-terr., Hanley (earliest exact-date Hanley attestation)',
    archiveRef: 'John Bull Vol. 15, #372 (19 Jul 1913), p. 107',
  },
  'ia_1914_john_bull_41_trent_terrace.png': {
    file: 'ia_1914_john_bull_41_trent_terrace.png',
    caption: 'John Bull, 7 Nov 1914 — Sam Brereton, 41 Trent Terrace, Abbey Rd., Hanley',
    archiveRef: 'John Bull Vol. 17, #440 (7 Nov 1914)',
  },
  'ia_1925_ceramic_society_38_trent_terrace.png': {
    file: 'ia_1925_ceramic_society_38_trent_terrace.png',
    caption:
      'Transactions of the Ceramic Society Vol. 24 (1925, p. xii) — H. F. Cooper, 38 Trent Terrace',
    archiveRef: 'Trans. Ceramic Soc. Vol. 24 (1925), p. xii',
  },
  'michelin_1938_mayor_timmis.png': {
    file: 'michelin_1938_mayor_timmis.png',
    caption:
      'Michelin Index — Timmis, G. J., Lord Mayor of Stoke-on-Trent, June 1938 (SD 1680/3/1)',
    archiveRef: 'SD 1680/3/1',
  },
  'tna_ir132_6_bucknall.png': {
    file: 'tna_ir132_6_bucknall.png',
    caption:
      'TNA Discovery — IR 132/6 Valuation Office record plans, Staffordshire XII.14 SE (Bucknall)',
    archiveRef: 'TNA IR 132/6/128',
  },
  'potteries_1940_os_abbey_hulton.png': {
    file: 'potteries_1940_os_abbey_hulton.png',
    caption:
      '1940 OS extract of Abbey Terrace and Leek Road immediately north of Trent Terrace (ThePotteries.org)',
    archiveRef: 'OS 25-inch XII.14 (1940 extract)',
  },
  'osm_terrace_blocks_zoom.png': {
    file: 'osm_terrace_blocks_zoom.png',
    caption:
      'Zoomed OpenStreetMap view of the east-side terrace polygons and dividing passage on Leek Road',
    archiveRef: 'OSM Ways 556817736 & 556817735',
  },
  'epc_962_leek_road.png': {
    file: 'epc_962_leek_road.png',
    caption: 'Official GOV.UK EPC Certificate for 962 Leek Road, ST1 6AT (Band D 64, 76 m²)',
    archiveRef: '0857-2826-7964-9103-2761',
  },
  'bgs_geology_st1_6at.png': {
    file: 'bgs_geology_st1_6at.png',
    caption: 'BGS 1:50,000 bedrock and superficial geology at ST1 6AT',
    archiveRef: 'BGS 1:50,000 ST1 6AT',
  },
  'coal_mine_entries_2026.png': {
    file: 'coal_mine_entries_2026.png',
    caption:
      'Mining Remediation Authority (formerly Coal Authority): recorded mine entries around ST1 6AT (2026)',
    archiveRef: 'MRA Mine Entries 2026 (ST1 6AT)',
  },
  'coal_shallow_workings_2026.png': {
    file: 'coal_shallow_workings_2026.png',
    caption:
      'Mining Remediation Authority: probable shallow coal workings around ST1 6AT (2026)',
    archiveRef: 'MRA Shallow Workings 2026 (ST1 6AT)',
  },
};

export const OVERVIEW_EVIDENCE_STUBS: Record<
  'audit_numbering' | 'audit_os_sheet' | 'audit_terrace_bays' | 'geology_mining',
  OverviewEvidenceStub[]
> = {
  audit_numbering: [
    OVERVIEW_STUB_BY_FILE['ia_1913_john_bull_16_trent_terrace.png'],
    OVERVIEW_STUB_BY_FILE['ia_1914_john_bull_41_trent_terrace.png'],
    OVERVIEW_STUB_BY_FILE['ia_1925_ceramic_society_38_trent_terrace.png'],
    OVERVIEW_STUB_BY_FILE['michelin_1938_mayor_timmis.png'],
  ],
  audit_os_sheet: [
    OVERVIEW_STUB_BY_FILE['tna_ir132_6_bucknall.png'],
    OVERVIEW_STUB_BY_FILE['potteries_1940_os_abbey_hulton.png'],
  ],
  audit_terrace_bays: [
    OVERVIEW_STUB_BY_FILE['osm_terrace_blocks_zoom.png'],
    OVERVIEW_STUB_BY_FILE['epc_962_leek_road.png'],
  ],
  geology_mining: [
    OVERVIEW_STUB_BY_FILE['bgs_geology_st1_6at.png'],
    OVERVIEW_STUB_BY_FILE['coal_mine_entries_2026.png'],
    OVERVIEW_STUB_BY_FILE['coal_shallow_workings_2026.png'],
  ],
};
