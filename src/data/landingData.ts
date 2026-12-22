import type { VideoLink } from './types';

/**
 * Lightweight landing-page metadata split out of src/data/overviewData.ts so
 * the initial Explore entry chunk does not hoist KEY_FACTS, AUDIT_CORRECTIONS,
 * OVERVIEW_CONTEXT_ITEMS, heroManifest.json, heroVariant.json, or all 20 films.
 * Exact parity with overviewData.ts is verified in unit tests.
 */
export const GALLERY_COUNT = 1777;

export const SOURCES_COUNT = 3437;

export const VIDEOS_COUNT = 20;

export const STORIES_COUNT = 39;

export const FEATURED_STORY = {
  id: 'steam-trains-down-the-road',
  title: 'When Steam Trains Stopped Down the Road',
  heroImageFile: 'commons_1962_bucknall_northwood_station.jpg',
  walkShortLabel: '0.3 mi away',
} as const;

export const FEATURED_VIDEOS: readonly VideoLink[] = [
  {
    title: 'Carnival of the Queens (1937)',
    channel: 'MACE / BFI Replay',
    url: 'https://www.macearchive.org/films/carnival-queens-1937',
    description:
      '4m 18s colour/silent archival newsreel (MACE work52470) featuring Abbey Hulton Queens processions.',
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
    description:
      '25m 42s B&W documentary filmed weeks before Bert Bentley photographed Trent Terrace in October 1964.',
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
];
