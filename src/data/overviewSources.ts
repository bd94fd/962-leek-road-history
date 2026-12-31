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
    sourceTier: 'official',
    archiveRef: 'Issue 32813, p. 2696',
    url: 'https://www.thegazette.co.uk/London/issue/32813/page/2696',
  },
  mace_archive: {
    id: 'mace_archive',
    label: 'Media Archive for Central England (MACE) / BFI — Caldon Canal Film',
    repository: 'MACE / BFI',
    sourceTier: 'primary',
    url: 'https://www.macearchive.org/films/caldon-canal-cut-above-rest',
    accessNote:
      'Representative MACE archival film for the Caldon Canal corridor; additional direct film links appear on each card in Archival & Local Films.',
  },
  youtube_local_films: {
    id: 'youtube_local_films',
    label: 'YouTube Archival & Local Walkthrough Footage — Potteries & Caldon Canal',
    repository: 'YouTube',
    sourceTier: 'secondary',
    url: 'https://www.youtube.com/watch?v=k0Hcpi4JNOg',
    accessNote:
      'Representative local archival film walkthrough; additional direct video links appear on each card in Archival & Local Films.',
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
  ea_station_4040: {
    id: 'ea_station_4040',
    label: 'Environment Agency Flood-Monitoring Station 4040 (Bucknall, RLOIid 2116)',
    repository: 'Environment Agency (GOV.UK)',
    sourceTier: 'official',
    archiveRef: 'Station 4040 / RLOIid 2116 (E 389220, N 346710, datum 113.165 m AOD)',
    url: 'https://environment.data.gov.uk/flood-monitoring/id/stations/4040',
  },
  ea_flood_alert_033waf309: {
    id: 'ea_flood_alert_033waf309',
    label: 'Environment Agency Flood Alert Area 033WAF309 (River Trent in Stoke-on-Trent)',
    repository: 'Environment Agency (GOV.UK)',
    sourceTier: 'official',
    archiveRef: '033WAF309',
    url: 'https://check-for-flooding.service.gov.uk/target-area/033WAF309',
  },
  planning_stoke_aqma_35060: {
    id: 'planning_stoke_aqma_35060',
    label: 'Stoke-on-Trent Air Quality Management Area 2011 (Planning Data Entity 35060)',
    repository: 'Planning Data (GOV.UK)',
    sourceTier: 'official',
    archiveRef: 'air-quality-management-area (entity 35060)',
    url: 'https://www.planning.data.gov.uk/entity/35060',
  },
  bgs_boreholes_1971_cromer: {
    id: 'bgs_boreholes_1971_cromer',
    label:
      'BGS Onshore Borehole Index — 1971 Proposed City Works Cromer Road (SJ84NE204–213, 10 open PDFs)',
    repository: 'British Geological Survey',
    sourceTier: 'official',
    archiveRef: 'SJ84NE204–SJ84NE213 (sobi-scans items/995089–995098)',
    url: 'https://api.bgs.ac.uk/sobi-scans/v1/borehole/scans/items/995089',
  },
  bgs_boreholes_1973_leek_rd: {
    id: 'bgs_boreholes_1973_leek_rd',
    label: 'BGS Onshore Borehole Index — 1973 Leek Road Series (SJ84NE568–571)',
    repository: 'British Geological Survey',
    sourceTier: 'official',
    archiveRef: 'SJ84NE568–SJ84NE571 (1973)',
    url: 'https://ogcapi.bgs.ac.uk/collections/onshoreboreholeindex/items?reference=SJ84NE568',
    accessNote: 'Confidential / unrecorded-depth logs available via BGS GeoRecords request.',
  },
  bgs_boreholes_1974_sewer: {
    id: 'bgs_boreholes_1974_sewer',
    label: 'BGS Onshore Borehole Index — 1974 Eastern Valley Intercepting Sewer (SJ84NE685–687)',
    repository: 'British Geological Survey',
    sourceTier: 'official',
    archiveRef: 'SJ84NE685–SJ84NE687 (1974)',
    url: 'https://ogcapi.bgs.ac.uk/collections/onshoreboreholeindex/items?reference=SJ84NE685',
    accessNote: 'Unrecorded-depth sewer investigation logs available via BGS GeoRecords request.',
  },
  bgs_boreholes_1981_1044: {
    id: 'bgs_boreholes_1981_1044',
    label: 'BGS Onshore Borehole Index — 1981 1044 Leek Road Series (SJ84NE950–951)',
    repository: 'British Geological Survey',
    sourceTier: 'official',
    archiveRef: 'SJ84NE950–SJ84NE951 (1981)',
    url: 'https://ogcapi.bgs.ac.uk/collections/onshoreboreholeindex/items?reference=SJ84NE950',
    accessNote: 'Unrecorded-depth borehole logs available via BGS GeoRecords request.',
  },
  planning_caldon_conservation_21: {
    id: 'planning_caldon_conservation_21',
    label: 'Caldon Canal Conservation Area Ref 21 (Designated 15 Dec 2022, Entity 44014432)',
    repository: 'Planning Data (GOV.UK) / Stoke-on-Trent City Council',
    sourceTier: 'official',
    archiveRef: 'Conservation Area Ref 21 (entity 44014432)',
    url: 'https://www.planning.data.gov.uk/entity/44014432',
  },
  toms_wills_stoke_index: {
    id: 'toms_wills_stoke_index',
    label:
      'Tom’s Wills Stoke-on-Trent Probate Card Index (Mis-Dated 1931–1939 Header; Post-War 1956–1967 Leek Road Rows)',
    repository: 'Tom’s Wills Online Index (Derivative)',
    sourceTier: 'secondary',
    archiveRef: 'Tom’s Wills Stoke-on-Trent Index (page 3)',
    url: 'https://www.haine.org.uk/toms_wills/wills_data.php?page=3&parish=Stoke-on-Trent',
    accessNote:
      'Mis-dated derivative index: despite its 1931–1939 header, the twelve 900/1000-series Leek Road rows on page 3 carry post-war grant years (1956–1967), and 940, 976, 994, and 1108 do not appear on the cited URL today. Independent visual inspection of original National Probate Calendar PDF scans on GOV.UK (probatesearch.service.gov.uk) verified Clarence Adams at 946 Leek-road (died 13 Nov 1956; Admin. 11 Feb 1957) and Bertram Brereton at 978 Trent Terrace, Leek Road (died 13 Apr 1958; Probate 21 May 1958), resolving the 1930s anomaly—neither is 1930s evidence, and Bertram Brereton (978, 1958) must not be conflated with Sam Brereton of No. 41 Trent Terrace (1914).',
  },
  probate_calendar_1957_adams_946: {
    id: 'probate_calendar_1957_adams_946',
    label:
      'National Probate Calendar (England and Wales), 1957 p. 17 — Clarence Adams, 946 Leek-road, Hanley (d. 13 Nov 1956)',
    repository: 'HM Courts & Tribunals Service (GOV.UK Find a Will / National Probate Calendar)',
    sourceTier: 'official',
    archiveRef: 'National Probate Calendar 1957, p. 17 (right col., PDF 000018_adams_1957.pdf)',
    accessNote:
      'Visually verified original National Probate Calendar PDF scan on GOV.UK (probatesearch.service.gov.uk): "ADAMS Clarence of 946 Leek-road Hanley Stoke-upon-Trent died 13 November 1956 Administration London 11 February to Alice Adams widow. Effects £680 9s." Confirms 946 Leek-road is a post-war (1956/1957) grant, not a 1931–1939 entry.',
  },
  probate_calendar_1958_brereton_978: {
    id: 'probate_calendar_1958_brereton_978',
    label:
      'National Probate Calendar (England and Wales), 1958 p. 713 — Bertram Brereton, 978 Trent Terrace, Leek Road, Hanley (d. 13 Apr 1958)',
    repository: 'HM Courts & Tribunals Service (GOV.UK Find a Will / National Probate Calendar)',
    sourceTier: 'official',
    archiveRef: 'National Probate Calendar 1958, p. 713 (left col., PDF 001008_brentnall_1958.pdf)',
    accessNote:
      'Visually verified original National Probate Calendar PDF scan on GOV.UK (probatesearch.service.gov.uk): "BRERETON Bertram of 978 Trent Terrace Leek Road Hanley Stoke-upon-Trent died 13 April 1958 Probate Chester 21 May to Ethel Brereton widow. Effects £1143 14s. 3d." Proves the 900-series number (978) and old terrace name (Trent Terrace) were used together in 1958 (not 1930s evidence); keep strictly distinct from Sam Brereton of No. 41 Trent Terrace (1914) and do not claim a bay-to-old-number bridge for 962 Leek Road.',
  },
  nottingham_re_dp_936_418: {
    id: 'nottingham_re_dp_936_418',
    label:
      'University of Nottingham Manuscripts — 1940 Gas-Main Plan (RE/DP/936 item 418, Leek Road / Bucknall Corridor)',
    repository: 'University of Nottingham Manuscripts and Special Collections',
    sourceTier: 'primary',
    archiveRef: 'RE/DP/936 item 418 (1940)',
    url: 'https://mss-cat.nottingham.ac.uk/CALMVIEW/TreeBrowse.aspx?field=RefNo&key=RE%2FDP%2F936&src=CalmView.Catalog',
    accessNote:
      'Offline 1940 gas-main plan catalogued in CalmView (RE/DP/936 item 418); key archival route for 1930s–1940s Leek Road / Trent Terrace numbering.',
  },
  staffs_archive_guide_9_electoral: {
    id: 'staffs_archive_guide_9_electoral',
    label: 'Staffordshire Archive Service Guide to Sources No. 9: Electoral Registers (2010)',
    repository: 'Staffordshire History Centre / Archive Service',
    sourceTier: 'official',
    archiveRef: 'Guide to Sources No. 9 (Ward 28, S.I. 1955/172)',
    url: 'https://staffordshirehistorycentre.blog/wp-content/uploads/2023/05/guide-to-sources-no.9-electoral-registers-2010.pdf',
    accessNote:
      'Confirms Stoke-on-Trent Central 1950s electoral-register holdings (Ward 28, S.I. 1955/172), Stoke-on-Trent City Archives move to Potteries Museum & Art Gallery (ST1 3DW), and copying restrictions.',
  },
  mace_work52468_stage_presentation_carnival_queens_1937: {
    id: 'mace_work52468_stage_presentation_carnival_queens_1937',
    label:
      'MACE Archive (work52468, 1937): Stage Presentation of Carnival Queens at Hanley Park — companion reel to Carnival of the Queens (work52470)',
    repository: 'Media Archive for Central England (MACE)',
    sourceTier: 'primary',
    archiveRef: 'MACE work52468 (cross-referenced with work52470)',
    url: 'https://www.macearchive.org/films/stage-presentation-carnival-queens-hanley-park-1937',
    accessNote:
      'Cross-referenced with MACE work52470 (Carnival of the Queens, 1937); note the catalogue stock-change caveat (mixed colour/monochrome stock across the 1937 carnival reels) and inspect footage directly before asserting frame-level Abbey Hulton attributions.',
  },
} satisfies Record<string, SourceRecord>;
