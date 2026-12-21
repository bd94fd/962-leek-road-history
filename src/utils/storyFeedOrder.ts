/**
 * Editorial ordering for the public Stories feed so visitors immediately
 * encounter the most gripping, dramatic verified local stories above the fold
 * (medieval Hulton Abbey, 1942 WWII bomb crater, secret WWI gas depot,
 * vanished Potteries Loop Line railway, deep colliery disasters, and glowing
 * steel foundry) while gentler canal and routine infrastructure stories sit
 * further down the feed.
 *
 * Walking-trail stop order in `STORY_SUMMARY_BASES` remains untouched so
 * chained-loop walking durations stay exact when filtering by a specific trail.
 */
const EDITORIAL_STORY_PRIORITY: readonly string[] = [
  // Top dramatic lead stories (above the fold on desktop & mobile)
  'monks-of-hulton-abbey',
  'when-bombs-fell-1942',
  'secret-wwi-gas-depot',
  'northwood-park-schools-and-loop-line',
  'deep-pit-sneyd-and-mossfield-disasters',
  'coal-miners-under-bucknall',
  'steam-trains-down-the-road',
  'glowing-steel-ivy-house-foundry',
  'bucknall-hospital-and-ash-hall',
  // High-drama historical unrest, wartime home front & medieval manor
  'potteries-unrest-1842-and-clean-air',
  'corridor-home-front-civil-defence',
  'carmountside-and-bucknall-war-memorials',
  'medieval-buckenhale-manor-and-subsidies',
  'waterwheel-flint-mill',
  'shelton-bar-ironworks-and-corridor-industry',
  'hardmans-tar-works-milton-works',
  'corridor-policing-courts-and-elections',
  'corridor-poor-law-unions-and-workhouses',
  'corridor-friendly-societies-unions-whitley-council',
  // Potteries, local landmarks, pubs, chapels & neighbourhood life
  'eastwood-emma-bridgewater-pottery',
  'hanley-pottery-bucknall-new-road',
  'botteslow-eastwood-industrial-corridor',
  'hanley-etruria-gasworks-and-junction',
  'finney-gardens-brass-bands',
  'village-school-and-st-marys',
  'corridor-inns-and-pubs',
  'corridor-nonconformist-chapels',
  'hanley-park-and-joiners-square',
  '962-leek-road-trent-terrace',
  'bagnall-and-corridor-churches',
  'bentilee-ubberley-postwar-renewal',
  'young-river-trent',
  // Caldon Canal & routine corridor infrastructure further down the feed
  'narrowboats-caldon-canal',
  'turnpike-road-and-buses',
  'canal-milemarker-winding-hole',
  'statutory-heritage-caldon-and-abbey',
  'milton-canal-wharves-and-station',
  'hazelhurst-aqueduct-and-upper-caldon',
  'corridor-post-office-savings-building-societies',
];

const EDITORIAL_PRIORITY_RANK = new Map<string, number>(
  EDITORIAL_STORY_PRIORITY.map((id, index) => [id, index])
);

export function orderStoriesForEditorialFeed<T extends { id: string }>(stories: readonly T[]): T[] {
  return [...stories].sort((a, b) => {
    const rankA = EDITORIAL_PRIORITY_RANK.get(a.id) ?? Number.MAX_SAFE_INTEGER;
    const rankB = EDITORIAL_PRIORITY_RANK.get(b.id) ?? Number.MAX_SAFE_INTEGER;
    return rankA - rankB;
  });
}
