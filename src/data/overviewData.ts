import heroManifest from './heroManifest.json';
import heroVariant from './heroVariant.json';
import type { SourceId } from './sources';
import type { AuditCorrection, GalleryItem, ImageVariant, KeyFact, VideoLink } from './types';

/**
 * Precomputed from src/data/imageManifest.json so the Overview entry chunk does not
 * hoist all 1,761 gallery records. Validated for exact canonical parity in
 * scripts/check-assets.mjs and src/App.test.tsx.
 */
export const GALLERY_COUNT = 3547;

/**
 * Precomputed from src/data/archivalRecords.json so the Overview entry chunk does not
 * hoist deriveHistory.ts or archivalRecords.json. Validated for exact parity in
 * scripts/validate-records.mjs and src/data/archivalRecords.test.ts.
 */
export const RESIDENT_SUMMARY = {
  count: 6,
  minNo: 16,
  maxNo: 81,
  minYear: 1911,
  maxYear: 1960,
};

export const HERO_FILE = 'facade_966_964_962_leek_road.png';

export const HERO_GALLERY_ITEM: GalleryItem = {
  ...(heroManifest as Omit<GalleryItem, 'variant'>),
  variant: heroVariant as ImageVariant,
};

export const KEY_FACTS: KeyFact[] = [
  {
    label: 'Modern Address',
    value: '962 Leek Road, ST1 6AT',
    sourceIds: ['epc_962', 'hmlr_price_paid'],
  },
  {
    label: 'Historic Name',
    value: 'Trent Terrace (renamed early 1950s)',
    sourceIds: ['thepotteries_renaming', 'stoke_archives_renumbering'],
  },
  {
    label: 'Pre-1950s Number',
    value: 'Unproven (awaiting IR 58 / 1950s schedule / HMLR Title)',
    sourceIds: ['tna_ir58_valuation', 'stoke_archives_renumbering', 'hmlr_search_service'],
  },
  {
    label: 'Terrace Position',
    value: '13th bay from River Trent bridge · 12th north of 940 · 9th S of passage',
    sourceIds: ['epc_census_st1_6at', 'osm_terrace'],
  },
  {
    label: 'OS 25-inch Sheet',
    value: 'Staffordshire XII.14 (SJ 898 477)',
    sourceIds: ['tna_ir132_plan', 'alan_godfrey_12_14'],
  },
  {
    label: 'EPC & Floor Area',
    value: 'Band D (64) · 76 m² (EPC 0857-2826-7964-9103-2761; interior uninspected)',
    sourceIds: ['epc_962'],
  },
];

export const AUDIT_CORRECTIONS: AuditCorrection[] = [
  {
    premise: '900s even numbering was active in the 1930s (1939 Register under 962 Leek Road)',
    verdict: 'Corrected',
    reality:
      'Stoke-on-Trent street-renaming tables record Trent Terrace, Abbey Terrace, Abbey Road and Winton Terrace being absorbed into Leek Road and renumbered (R) in the early 1950s (already active by November 1953, when JBIS listed 1039 Leek Road, Bucknall), and six confirmed 1911–1960 residents carried low mixed odd/even numbers spanning Nos. 16–81. Earlier 1930s caveat withdrawn: Tom’s Wills (haine.org.uk, page 3) is mis-dated as 1931–1939—its twelve 900/1000-series Leek Road rows actually carry post-war grant years (1956–1967), and 940, 976, 994, and 1108 do not appear on the cited URL today. Visual inspection of original National Probate Calendar PDF scans on GOV.UK verified Clarence Adams at 946 Leek-road (died 13 November 1956; Administration London 11 February 1957 to widow Alice Adams, £680 9s.) and Bertram Brereton at 978 Trent Terrace, Leek Road (died 13 April 1958; Probate Chester 21 May 1958 to widow Ethel Brereton, £1143 14s. 3d.)—proving 978 and Trent Terrace were used together post-war (not 1930s evidence, and distinct from Sam Brereton of No. 41 Trent Terrace in 1914). Definitive bay-to-number resolution for 962 Leek Road still requires offline archival checks (TNA IR 58 / IR 132/6/128, 1940 & 1953 gas-main plans RE/DP/936 item 418 & RE/DP/775 item 1092, 1932 Kelly’s Directory / Midland Ancestors K 4 33, and 1950s Ward 28 electoral registers per Staffs Archive Guide No. 9).',
    sourceIds: [
      'thepotteries_renaming',
      'ia_john_bull_1913',
      'london_gazette_1923_dutton',
      'stoke_archives_renumbering',
      'toms_wills_stoke_index',
      'probate_calendar_1957_adams_946',
      'probate_calendar_1958_brereton_978',
      'nottingham_re_dp_936_418',
      'staffs_archive_guide_9_electoral',
    ],
  },
  {
    premise: 'OS 25-inch Staffordshire Sheet XVIII.2',
    verdict: 'Corrected',
    reality:
      'The terrace sits on Staffordshire Sheet XII.14 (specifically XII.14 SE for Bucknall — TNA Valuation Plan IR 132/6/128), not XVIII.2.',
    sourceIds: ['tna_ir132_plan', 'alan_godfrey_12_14'],
  },
  {
    premise: 'Terrace starts at 940 as an end-terrace (making 962 the 12th bay from the river)',
    verdict: 'Corrected',
    reality:
      'EPC census across 28 certificates proves 938 (florist, 107 m²) + 938a (flat, 64 m²) occupy bay 1 abutting 940, making 940 mid-terrace. The row is 41 physical bays: 21 southern bays (938/938a–978), a central passage, then 20 northern houses (980–1018). No. 962 is the 13th bay from the River Trent bridge (12th house north of 940, 9th bay south of the passage).',
    sourceIds: ['epc_census_st1_6at', 'osm_terrace'],
  },
];

export interface OverviewContextItem {
  id: string;
  heading: string;
  searchText: string;
}

export const OVERVIEW_CONTEXT_ITEMS: readonly OverviewContextItem[] = [
  {
    id: 'bedrock',
    heading: 'Bedrock',
    searchText:
      'Bedrock: Pennine Middle Coal Measures (mudstone, siltstone, sandstone, 309.5–318 Ma) beneath Devensian glaciofluvial sand & gravel and nearby River Trent alluvium (BGS).',
  },
  {
    id: 'mining',
    heading: 'Mining Remediation Authority (2026)',
    searchText:
      'Mining Remediation Authority (2026): No recorded mine entry at No. 962, but dense shafts lie east and west (Hanley & Bucknall Colliery) and the terrace sits in a narrow gap between bands of probable shallow workings. A CON29M search is recommended before purchase or remortgage.',
  },
  {
    id: 'flood-planning',
    heading: 'Flood & Planning References',
    searchText:
      'Flood & Planning References: Modern statutory open-data metadata at 962 Leek Road (53.02656, -2.15276 — not historical records): HMLR title-boundary entity 12045481873 (title number 45481873, start 2010-05-24, entry 2026-12-07), Environment Agency flood-risk-zone entity 65366123 (ref 366124/2, Flood Risk Level 2, "Fluvial Models"), and ward entity 805455 (E05014559, "Birches Head & Northwood"), with confirmation that no conservation-area entity covers the point. Also inside/adjacent to EA Flood Warning Area 033FWF3TRENT03 (River Trent at Abbey Hulton and Bucknall); nearby land off Leek Road (0.31 ha) is logged on the Brownfield Land Register as ref 61283 (2022-04-01, not-permissioned, Permission Expired), superseding earlier site 0363.',
  },
];

export const GEOLOGY_SOURCE_IDS: SourceId[] = [
  'bgs_geology',
  'bgs_boreholes_1971_cromer',
  'bgs_boreholes_1973_leek_rd',
  'bgs_boreholes_1974_sewer',
  'bgs_boreholes_1981_1044',
  'coal_authority_2026',
  'ea_flood_warning',
  'ea_station_4040',
  'ea_flood_alert_033waf309',
  'planning_caldon_conservation_21',
  'planning_stoke_aqma_35060',
  'brownfield_61283',
  'brownfield_0363',
];

export const VIDEOS: VideoLink[] = [
  {
    title: 'Carnival of the Queens (1937)',
    channel: 'MACE / BFI Replay',
    url: 'https://www.macearchive.org/films/carnival-queens-1937',
    description:
      '4m 18s colour/silent archival newsreel (MACE work52470) featuring Abbey Hulton Queens processions; cross-referenced with companion reel work52468 (note mixed colour/monochrome stock-change caveat across the 1937 carnival reels).',
    sourceIds: ['mace_archive', 'mace_work52468_stage_presentation_carnival_queens_1937'],
  },
  {
    title: 'The Six Towns (1960)',
    channel: 'MACE / ATV / BFI Player',
    url: 'https://www.macearchive.org/films/six-towns',
    description: '24m 20s B&W federation-anniversary documentary survey of Stoke-on-Trent.',
    sourceIds: ['mace_archive'],
  },
  {
    title: 'Look Around: 23.09.1964: The Potteries (1964)',
    channel: 'MACE / ATV / BFI Player',
    url: 'https://www.macearchive.org/films/look-around-23091964-potteries',
    description:
      '25m 42s B&W documentary filmed weeks before Bert Bentley photographed Bucknall and Leek Road in October 1964.',
    sourceIds: ['mace_archive'],
  },
  {
    title: 'The Caldon Canal — A Cut Above the Rest (1972)',
    channel: 'MACE Archive',
    url: 'https://www.macearchive.org/films/caldon-canal-cut-above-rest',
    description:
      '17m colour documentary along the parallel Caldon Canal corridor through Hanley, Milton and Cheddleton.',
    sourceIds: ['mace_archive'],
  },
  {
    title: "There's Diamonds Under the Dirt (1972)",
    channel: 'MACE Archive',
    url: 'https://www.macearchive.org/films/theres-diamonds-under-dirt',
    description:
      'Archival Stoke-on-Trent documentary film held by the Media Archive for Central England.',
    sourceIds: ['mace_archive'],
  },
  {
    title: 'Midlands News: 03.09.1957: North Staffordshire Regiment in Lichfield (1957)',
    channel: 'MACE Archive',
    url: 'https://www.macearchive.org/films/midlands-news-03091957-north-staffordshire-regiment-lichfield',
    description:
      '1957 Midlands News archival film showing the North Staffordshire Regiment parading in Lichfield.',
    sourceIds: ['mace_archive'],
  },
  {
    title: 'Midlands News: 02.02.1959: Amalgamation of the North & South Staffs Regiments (1959)',
    channel: 'MACE Archive',
    url: 'https://www.macearchive.org/films/midlands-news-02021959-amalgamation-north-south-staffs-regiments',
    description:
      '1959 Midlands News archival film recording the formal amalgamation of the North and South Staffordshire Regiments.',
    sourceIds: ['mace_archive'],
  },
  {
    title: 'The Coronation Celebrations in Leek (1953)',
    channel: 'MACE Archive',
    url: 'https://www.macearchive.org/films/coronation-celebrations-leek',
    description:
      '1953 archival film capturing Coronation Day celebrations in Leek at the upper terminus of the Caldon Canal’s Leek Branch.',
    sourceIds: ['mace_archive'],
  },
  {
    title: 'Midlands News: 01.05.1961: Amateur radio enthusiasts rally (1961)',
    channel: 'MACE Archive',
    url: 'https://www.macearchive.org/films/midlands-news-01051961-amateur-radio-enthusiasts-rally',
    description:
      '1961 Midlands News archival report filming an amateur radio enthusiasts rally at Trentham Gardens in Stoke-on-Trent.',
    sourceIds: ['mace_archive'],
  },
  {
    title: 'Midlands News: 18.08.1966: George Eastham transferred to Stoke City (1966)',
    channel: 'MACE Archive',
    url: 'https://www.macearchive.org/films/midlands-news-18081966-george-eastham-transferred-stoke-city',
    description:
      '1966 Midlands News archival report covering England international George Eastham’s transfer to Stoke City.',
    sourceIds: ['mace_archive'],
  },
  {
    title: 'ATV Today: 30.11.1972: Gordon Banks Interview (1972)',
    channel: 'MACE Archive',
    url: 'https://www.macearchive.org/films/atv-today-30111972-gordon-banks-interview',
    description:
      '1972 ATV Today archival interview with Stoke City and England goalkeeper Gordon Banks.',
    sourceIds: ['mace_archive'],
  },
  {
    title: 'Shouts For City! (1975)',
    channel: 'MACE Archive',
    url: 'https://www.macearchive.org/films/shouts-city',
    description:
      '1975 archival film held by MACE celebrating Stoke City Football Club and its Potteries supporters.',
    sourceIds: ['mace_archive'],
  },
  {
    title: 'Central News East: 10.01.1985: Gordon Banks (1985)',
    channel: 'MACE Archive',
    url: 'https://www.macearchive.org/films/central-news-east-10011985-gordon-banks',
    description:
      '1985 Central News East archival feature profiling former Stoke City goalkeeper Gordon Banks.',
    sourceIds: ['mace_archive'],
  },
  {
    title: 'Biddulph Valley Coal Train (terminating at Bucknall Station remains)',
    channel: '@5DVIDEO (YouTube)',
    url: 'https://www.youtube.com/watch?v=k0Hcpi4JNOg',
    description:
      'Archive rail footage running along the Biddulph Valley branch directly behind 962 Leek Road.',
    sourceIds: ['youtube_local_films'],
  },
  {
    title: 'Finney Gardens Miniature Railway — Bucknall Park',
    channel: 'YouTube Archive',
    url: 'https://www.youtube.com/watch?v=D9lKTqq31xY',
    description:
      'Early footage of the now-closed 7¼-inch gauge steam railway in Bucknall Park adjacent to Finney Gardens.',
    sourceIds: ['youtube_local_films'],
  },
  {
    title: 'Disused & Tracked Down | The Biddulph Valley Way',
    channel: '@GLovesTrains (YouTube)',
    url: 'https://www.youtube.com/watch?v=x901bsel244',
    description:
      'Full trackbed walk tracing the southern continuation through Bucknall & Northwood towards Fenton Manor and Stoke.',
    sourceIds: ['youtube_local_films'],
  },
  {
    title: 'Stoke to Leek Mothballed Railway Line (Drone & Historic Photos)',
    channel: '@cowboyonrail (YouTube)',
    url: 'https://www.youtube.com/watch?v=iAAhVvActs4',
    description:
      'DJI Mini 3 Pro drone flight with historical photos; chapter 8:40 covers Bucknall & Northwood Station and tracks the mothballed embankment directly behind 940–1018 Leek Road.',
    sourceIds: ['youtube_local_films'],
  },
  {
    title: 'Bucknall Park & Abbey Hulton Flyby — Part 1',
    channel: 'FLYBYPHIL (YouTube)',
    url: 'https://www.youtube.com/watch?v=csTu0OtPNrM',
    description:
      'Aerial drone flyby over Bucknall Park and Abbey Hulton directly behind Trent Terrace.',
    sourceIds: ['youtube_local_films'],
  },
  {
    title: "Bucknall 60's Stoke-on-Trent in Pictures (Remastered)",
    channel: '@destinationdiscoveryuk (YouTube)',
    url: 'https://www.youtube.com/watch?v=IZLZKK2m8tw',
    description:
      'Remastered Bert Bentley 1960s Bucknall sequence covering Finney Gardens, Eaves Lane, and Werrington Road context.',
    sourceIds: ['youtube_local_films'],
  },
  {
    title: 'Exploring the Abandoned Bucknall & Northwood Station',
    channel: '@HenrysAdventures (YouTube)',
    url: 'https://www.youtube.com/watch?v=5JNdidErbiw',
    description:
      'Ground-level exploration of the abandoned Bucknall & Northwood station site immediately south of Trent Terrace.',
    sourceIds: ['youtube_local_films'],
  },
  {
    title: 'Discovering the Old Milton Junction on the Leek to Stoke-on-Trent Line',
    channel: '@HenrysAdventures (YouTube)',
    url: 'https://www.youtube.com/watch?v=Qyi4LJoEyBY',
    description:
      'Walk exploring the former Milton Junction north of Abbey Hulton along the Stoke-to-Leek railway corridor.',
    sourceIds: ['youtube_local_films'],
  },
  {
    title: 'Staffordshire Walk: Along the Caldon Canal (Botany Bay Rd to Birches Head Rd)',
    channel: '@JohnJoss1 (YouTube)',
    url: 'https://www.youtube.com/watch?v=ZaE3eIv60Ls',
    description: 'Towpath walk along the parallel Caldon Canal immediately west across Leek Road.',
    sourceIds: ['youtube_local_films'],
  },
  {
    title: '(Is This The Way To) Abbey Hulton',
    channel: 'YouTube Local Archive',
    url: 'https://www.youtube.com/watch?v=k7JFFtv_K4o',
    description:
      'Local area overview video covering Abbey Hulton and the surrounding Leek Road corridor.',
    sourceIds: ['youtube_local_films'],
  },
  {
    title: '4609 Telent Toucan Crossing in A5009 Leek Road, Whitehouse',
    channel: 'YouTube Local Archive',
    url: 'https://www.youtube.com/watch?v=XnPRUdPZbRA',
    description:
      'Roadside clip documenting the A5009 Leek Road Toucan crossing at Whitehouse near Abbey Hulton.',
    sourceIds: ['youtube_local_films'],
  },
  {
    title: 'A5009 Leek Road Crossing Clip',
    channel: 'YouTube Local Archive',
    url: 'https://www.youtube.com/watch?v=8xGR2boyymg',
    description:
      'Short street-level footage of the A5009 Leek Road crossing along the Abbey Hulton and Bucknall corridor.',
    sourceIds: ['youtube_local_films'],
  },
  {
    title: 'Mahonsters Leaflet Distribution (964 Leek Road, 2012)',
    channel: '@yell (YouTube)',
    url: 'https://www.youtube.com/watch?v=xyDcDSQwNAU',
    description:
      '2012 business clip for Mahonsters Leaflet Distribution registered next door at 964 Leek Road, ST1 6AT.',
    sourceIds: ['youtube_local_films'],
  },
  {
    title: '1051 Leek Road Virtual Viewing',
    channel: '@austerberryestateagents (YouTube)',
    url: 'https://www.youtube.com/watch?v=MwNUbswGAmA',
    description: 'Estate-agent property walkthrough of 1051 Leek Road just north of Trent Terrace.',
    sourceIds: ['youtube_local_films'],
  },
  {
    title: "What's Really Inside Stoke-on-Trent Archives? Behind the Scenes",
    channel: '@PotteriesAuthor (YouTube)',
    url: 'https://www.youtube.com/watch?v=ALHJnWncT2I',
    description:
      'Behind-the-scenes Hanley strongroom tour with City Archivist Rebecca Jackson showing the Bert Bentley collection, plans, and reading room.',
    sourceIds: ['youtube_local_films'],
  },
  {
    title: 'Stage Presentation of Carnival Queens at Hanley Park (1937)',
    channel: 'MACE Archive',
    url: 'https://www.macearchive.org/films/stage-presentation-carnival-queens-hanley-park-1937',
    description:
      '1937 Hanley Park carnival stage-presentation reel (MACE work52468), cross-referenced alongside Carnival of the Queens (work52470) with the archive stock-change caveat.',
    sourceIds: ['mace_work52468_stage_presentation_carnival_queens_1937'],
  },
];
