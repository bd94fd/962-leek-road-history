export type SourceTier = 'primary' | 'official' | 'secondary';

export interface SourceRecord {
  id: string;
  label: string;
  repository: string;
  sourceTier: SourceTier;
  archiveRef?: string;
  url?: string;
  accessNote?: string;
}

/**
 * Lightweight subset of SOURCES used on the initial Overview tab.
 * Re-exported via spread into src/data/sources.ts so each record is defined once.
 */
export const OVERVIEW_SOURCES = {
  epc_962: {
    id: 'epc_962',
    label: '962 Leek Road EPC (0857-2826-7964-9103-2761)',
    repository: 'GOV.UK EPC Register',
    sourceTier: 'official',
    archiveRef: '0857-2826-7964-9103-2761',
    url: 'https://find-energy-certificate.service.gov.uk/energy-certificate/0857-2826-7964-9103-2761',
  },
  hmlr_price_paid: {
    id: 'hmlr_price_paid',
    label: 'HM Land Registry Price Paid Data (ST1 6AT)',
    repository: 'HM Land Registry',
    sourceTier: 'official',
    archiveRef: '115 ST1 6AT transactions (1995–2026)',
    url: 'https://www.gov.uk/government/statistical-data-sets/price-paid-data-downloads',
  },
  thepotteries_renaming: {
    id: 'thepotteries_renaming',
    label: 'Stoke-on-Trent Street Renaming Tables',
    repository: 'ThePotteries.org',
    sourceTier: 'secondary',
    url: 'https://www.thepotteries.org/streets/re_dist_01.htm',
  },
  stoke_archives_renumbering: {
    id: 'stoke_archives_renumbering',
    label: 'Stoke-on-Trent City Archives (Renumbering & Electoral Registers)',
    repository: 'Stoke-on-Trent City Archives',
    sourceTier: 'primary',
    archiveRef: 'SD 1085; SD 1222',
    accessNote:
      'Offline microfiche and council schedules at The Potteries Museum & Art Gallery, Hanley.',
  },
  tna_ir58_valuation: {
    id: 'tna_ir58_valuation',
    label: '1910 Valuation Survey Field Books (IR 58)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA IR 58/79861–80011',
    accessNote:
      'Offline field books at The National Archives, Kew (Hanley North 79861–79936; Hanley South 79937–80011).',
  },
  hmlr_search_service: {
    id: 'hmlr_search_service',
    label: 'HM Land Registry Title Register & Plan',
    repository: 'HM Land Registry',
    sourceTier: 'official',
    url: 'https://www.gov.uk/search-property-information-land-registry',
    accessNote: '£7 per digital copy; automated access blocked by Cloudflare.',
  },
  epc_census_st1_6at: {
    id: 'epc_census_st1_6at',
    label: 'ST1 6AT EPC Terrace Census (28 certificates)',
    repository: 'GOV.UK EPC Register',
    sourceTier: 'official',
    url: 'https://find-energy-certificate.service.gov.uk/find-a-certificate/search-by-postcode?postcode=ST1+6AT',
  },
  osm_terrace: {
    id: 'osm_terrace',
    label: 'OpenStreetMap Terrace Polygons (Ways 556817736 & 556817735)',
    repository: 'OpenStreetMap',
    sourceTier: 'secondary',
    archiveRef: 'Ways 556817736 & 556817735',
    url: 'https://www.openstreetmap.org/way/556817736',
    accessNote:
      'Links to southern block polygon (Way 556817736); northern block is adjacent Way 556817735.',
  },
  tna_ir132_plan: {
    id: 'tna_ir132_plan',
    label: '1910 Valuation Record Plan (Staffs XII.14 SE)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA IR 132/6/128',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1657094',
    accessNote: 'Physical OS 25-inch Valuation Office plan held at The National Archives, Kew.',
  },
  alan_godfrey_12_14: {
    id: 'alan_godfrey_12_14',
    label: 'OS 25-inch Staffordshire Sheet XII.14 (1898)',
    repository: 'Alan Godfrey Maps',
    sourceTier: 'secondary',
    archiveRef: 'Staffordshire Sheet XII.14',
    url: 'https://www.alangodfreymaps.co.uk/staffs1214.htm',
  },
  ia_john_bull_1913: {
    id: 'ia_john_bull_1913',
    label: 'John Bull, #372 Vol. 15 (19 Jul 1913, p. 107)',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'Vol. 15, #372 (19 Jul 1913), p. 107 (leaf n35)',
    url: 'https://archive.org/details/john-bull/1910-1919/1913/John%20Bull%20%230372v015%20%281913-07-19%29%20%28BNA%29/page/n35/mode/1up?q=%22Trent-terr%22',
  },
  london_gazette_1923_dutton: {
    id: 'london_gazette_1923_dutton',
    label: 'The London Gazette, Issue 32813 p. 2696 (1923)',
    repository: 'The London Gazette',
    sourceTier: 'primary',
    archiveRef: 'Issue 32813, p. 2696',
    url: 'https://www.thegazette.co.uk/London/issue/32813/page/2696',
  },
  mace_archive: {
    id: 'mace_archive',
    label: 'Media Archive for Central England (MACE) / BFI',
    repository: 'MACE / BFI',
    sourceTier: 'secondary',
    url: 'https://www.macearchive.org/',
    accessNote:
      'Archive repository portal; direct film deep links are provided on each card in Archival & Local Films.',
  },
  youtube_local_films: {
    id: 'youtube_local_films',
    label: 'YouTube Archival & Local Walkthrough Footage',
    repository: 'YouTube',
    sourceTier: 'secondary',
    url: 'https://www.youtube.com/',
    accessNote:
      'Video platform portal; direct video links are provided on each card in Archival & Local Films.',
  },
  bgs_geology: {
    id: 'bgs_geology',
    label: 'BGS Geology Viewer (ST1 6AT)',
    repository: 'British Geological Survey',
    sourceTier: 'official',
    url: 'https://geologyviewer.bgs.ac.uk/#lat=53.02656&lon=-2.15276&zoom=16',
    accessNote:
      'Interactive BGS map viewer centred on 962 Leek Road (ST1 6AT) for 1:50,000 bedrock and superficial geology.',
  },
  coal_authority_2026: {
    id: 'coal_authority_2026',
    label: 'Mining Remediation Authority Layers (2026)',
    repository: 'Mining Remediation Authority',
    sourceTier: 'official',
    url: 'https://ukerc.rl.ac.uk/TOOLS/MiningRemediationMap/index.html',
    accessNote: 'DHRA layer requires conveyancer login; CON29M recommended.',
  },
  ea_flood_warning: {
    id: 'ea_flood_warning',
    label: 'EA Flood Warning Area 033FWF3TRENT03',
    repository: 'Environment Agency (GOV.UK)',
    sourceTier: 'official',
    archiveRef: '033FWF3TRENT03',
    url: 'https://check-for-flooding.service.gov.uk/target-area/033FWF3TRENT03',
  },
  brownfield_61283: {
    id: 'brownfield_61283',
    label: 'Brownfield Land Register Ref 61283 (Permission Expired, 2022)',
    repository: 'Planning Data (GOV.UK)',
    sourceTier: 'official',
    archiveRef: 'brownfield-land:61283 (entity 1715889)',
    url: 'https://www.planning.data.gov.uk/entity/1715889',
  },
  brownfield_0363: {
    id: 'brownfield_0363',
    label: 'Brownfield Land Register Site 0363 (superseded)',
    repository: 'Planning Data (GOV.UK)',
    sourceTier: 'official',
    archiveRef: 'brownfield-land:0363 (entity 1715499)',
    url: 'https://www.planning.data.gov.uk/entity/1715499',
    accessNote:
      'Logged 2018-12-31 as permissioned; superseded on 2022-04-01 by ref 61283 (entity 1715889, not-permissioned, Permission Expired).',
  },
} satisfies Record<string, SourceRecord>;
