import heroVariant from './heroVariant.json';
import type { AuditCorrection, GalleryItem, ImageVariant, KeyFact, VideoLink } from './types';

export const GALLERY_COUNT = 77;

/**
 * Precomputed from src/data/archivalRecords.json so the Overview entry chunk does not
 * hoist deriveHistory.ts or archivalRecords.json. Validated for exact parity in
 * scripts/validate-records.mjs and src/data/archivalRecords.test.ts.
 */
export const RESIDENT_SUMMARY = { count: 8, minNo: 16, maxNo: 81 };

export const HERO_GALLERY_ITEM: GalleryItem = {
  file: 'facade_966_964_962_leek_road.png',
  caption:
    'Facade of 966, 964 and 962 Leek Road — the "962" number plaque is visible at the right edge (OnTheMarket listing for 964)',
  alt: 'Street-level colour photograph of Edwardian red-brick terraced houses at 966, 964 and 962 Leek Road with white-painted keystone lintels, Staffordshire blue-brick plinth and the 962 door plaque visible at the right edge',
  category: 'Architecture & 962',
  source: 'OnTheMarket property listing (964 Leek Road)',
  archiveRef: 'OnTheMarket 12615548 (facade)',
  date: '2022–2023',
  license: 'Private archive copy (property-listing photograph, attributed)',
  sourceUrl: 'https://www.onthemarket.com/details/12615548/',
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
    verdict: 'Disproven',
    reality:
      'Stoke-on-Trent street-renaming tables prove Trent Terrace, Abbey Terrace, Abbey Road and Winton Terrace were absorbed into Leek Road and renumbered (R) in the early 1950s. Eight confirmed 1911–1946 residents carried low mixed odd/even numbers spanning Nos. 16–81.',
    sourceIds: ['thepotteries_renaming', 'ia_john_bull_1913', 'london_gazette_1923_dutton', 'stoke_archives_renumbering'],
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

export const VIDEOS: VideoLink[] = [
  {
    title: 'Carnival of the Queens (1937)',
    channel: 'MACE / BFI Replay',
    url: 'https://www.macearchive.org/films/carnival-queens-1937',
    description: '4m 18s colour/silent archival newsreel (MACE work52470) featuring Abbey Hulton Queens processions.',
    sourceIds: ['mace_archive'],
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
    description: '25m 42s B&W documentary filmed weeks before Bert Bentley photographed Trent Terrace in October 1964.',
    sourceIds: ['mace_archive'],
  },
  {
    title: 'The Caldon Canal — A Cut Above the Rest (1972)',
    channel: 'MACE Archive',
    url: 'https://www.macearchive.org/films/caldon-canal-cut-above-rest',
    description: '17m colour documentary along the parallel Caldon Canal corridor through Hanley, Milton and Cheddleton.',
    sourceIds: ['mace_archive'],
  },
  {
    title: "There's Diamonds Under the Dirt (1972)",
    channel: 'MACE Archive',
    url: 'https://www.macearchive.org/films/theres-diamonds-under-dirt',
    description: 'Archival Stoke-on-Trent documentary film held by the Media Archive for Central England.',
    sourceIds: ['mace_archive'],
  },
  {
    title: 'Biddulph Valley Coal Train (terminating at Bucknall Station remains)',
    channel: '@5DVIDEO (YouTube)',
    url: 'https://www.youtube.com/watch?v=k0Hcpi4JNOg',
    description: 'Archive rail footage running along the Biddulph Valley branch directly behind 962 Leek Road.',
    sourceIds: ['youtube_local_films'],
  },
  {
    title: 'Finney Gardens Miniature Railway — Bucknall Park',
    channel: 'YouTube Archive',
    url: 'https://www.youtube.com/watch?v=D9lKTqq31xY',
    description: 'Early footage of the now-closed 7¼-inch gauge steam railway in Bucknall Park adjacent to Finney Gardens.',
    sourceIds: ['youtube_local_films'],
  },
  {
    title: 'Disused & Tracked Down | The Biddulph Valley Way',
    channel: '@GLovesTrains (YouTube)',
    url: 'https://www.youtube.com/watch?v=x901bsel244',
    description: 'Full trackbed walk tracing the southern continuation through Bucknall & Northwood towards Fenton Manor and Stoke.',
    sourceIds: ['youtube_local_films'],
  },
];
