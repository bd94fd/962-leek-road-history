import {
  LOCAL_STORY_SUMMARIES,
  type StoryRouteTier,
  WALKING_ADVENTURES_INDEX,
  type WalkingAdventureId,
} from './localStoriesIndex';
import type { CanonicalGuidedTourId } from './mapRegistry';

export type WalkthroughId = WalkingAdventureId | CanonicalGuidedTourId;

/**
 * Minimal stop metadata for walkthroughs so walkthroughsIndex.ts never pulls the
 * full 800-line landmarkIndex.ts into the initial Explore entry bundle.
 * Verified 1:1 against LANDMARK_INDEX_BY_ID in unit tests.
 */
// BEGIN GENERATED: WALKTHROUGH_LANDMARK_META
const WALKTHROUGH_LANDMARK_META: Readonly<
  Record<string, { shortTitle: string; lat: number; lon: number }>
> = {
  '962-leek-road': {
    shortTitle: '962 Leek Road (Trent Terrace)',
    lat: 53.02656,
    lon: -2.15276,
  },
  'a5009-a52-bucknall-junction': {
    shortTitle: 'A5009 / A52 Junction',
    lat: 53.02397,
    lon: -2.1559,
  },
  'adderley-green-bucknall-mineral-railway': {
    shortTitle: 'Adderley Green–Bucknall Mineral Railway',
    lat: 53.00775,
    lon: -2.12677,
  },
  'ash-hall-bucknall': {
    shortTitle: 'Ash Hall, Werrington (overlooking Bucknall)',
    lat: 53.02344,
    lon: -2.1087,
  },
  'ash-hall-lodge-meigh-estate': {
    shortTitle: 'Ash Hall Lodge & Meigh Estate',
    lat: 53.02171,
    lon: -2.10604,
  },
  'bentilee-ubberley-postwar-estate': {
    shortTitle: 'Bentilee, Ubberley & Bucknall New Rd Renewal',
    lat: 53.0145,
    lon: -2.1295,
  },
  'berry-hill-brickworks': {
    shortTitle: 'Berry Hill Colliery & Brickworks',
    lat: 53.0124,
    lon: -2.1518,
  },
  'berry-hill-colliery': {
    shortTitle: 'Berry Hill Colliery',
    lat: 53.0198,
    lon: -2.1558,
  },
  'bethesda-methodist-chapel-hanley': {
    shortTitle: 'Bethesda Methodist Chapel, Hanley',
    lat: 53.0236,
    lon: -2.1772,
  },
  'birches-head-st-matthew-corridor': {
    shortTitle: 'Birches Head & St Matthew’s Parish Corridor',
    lat: 53.0328,
    lon: -2.1605,
  },
  'birches-head-water-reservoir': {
    shortTitle: 'Birches Head Water Reservoir',
    lat: 53.0369,
    lon: -2.1592,
  },
  'botteslow-manor-brook-house': {
    shortTitle: 'Botteslow Manor & Brook House',
    lat: 53.0205,
    lon: -2.155,
  },
  'bucknall-china-works': {
    shortTitle: 'Bucknall China Works',
    lat: 53.023547,
    lon: -2.149402,
  },
  'bucknall-flint-mill': {
    shortTitle: 'Bucknall Flint Mill',
    lat: 53.0241,
    lon: -2.1489,
  },
  'bucknall-hospital': {
    shortTitle: 'Bucknall Hospital',
    lat: 53.0285,
    lon: -2.13518,
  },
  'bucknall-methodist-pentecostal-chapels': {
    shortTitle: 'Bucknall Methodist & Pentecostal Chapels',
    lat: 53.02836,
    lon: -2.1344,
  },
  'bucknall-new-road-corridor': {
    shortTitle: 'Bucknall New Road Corridor, Hanley',
    lat: 53.0258,
    lon: -2.1618,
  },
  'bucknall-northwood-station': {
    shortTitle: 'Bucknall & Northwood Station',
    lat: 53.0227,
    lon: -2.1557,
  },
  'bucknall-saw-mills-gas-depot': {
    shortTitle: 'Bucknall Saw Mills (1917 Gas Depot)',
    lat: 53.0291,
    lon: -2.1489,
  },
  'bucknall-village-werrington-road-methodist': {
    shortTitle: 'Bucknall Village & Methodist Church',
    lat: 53.0256,
    lon: -2.1374,
  },
  'bucknall-war-memorial': {
    shortTitle: 'Bucknall War Memorial (WMO 110138)',
    lat: 53.024879,
    lon: -2.143158,
  },
  'caldon-canal-cromer-road-bridge': {
    shortTitle: 'Cromer Road Bridge (Canal)',
    lat: 53.028031,
    lon: -2.157767,
  },
  'cauldon-canal': {
    shortTitle: 'Cauldon Canal',
    lat: 53.0235,
    lon: -2.1598,
  },
  'cromer-road-destructor': {
    shortTitle: 'Cromer Road Destructor',
    lat: 53.0273,
    lon: -2.1566,
  },
  'eastwood-emma-bridgewater-pottery': {
    shortTitle: 'Eastwood & Emma Bridgewater Pottery',
    lat: 53.0209,
    lon: -2.1695,
  },
  'eaves-lane-greasley-road-abbey-hulton': {
    shortTitle: 'Eaves Lane & Greasley Road',
    lat: 53.0307,
    lon: -2.1292,
  },
  'etruria-hall-wedgwood-works': {
    shortTitle: 'Etruria Hall & Wedgwood Works',
    lat: 53.02614,
    lon: -2.195227,
  },
  'etruria-staircase-lock-caldon-junction': {
    shortTitle: 'Etruria Staircase Lock & Junction',
    lat: 53.0191,
    lon: -2.1901,
  },
  'fenton-manor-station': {
    shortTitle: 'Fenton Manor Station',
    lat: 53.0047,
    lon: -2.164,
  },
  'fenton-town-hall-court-house': {
    shortTitle: 'Fenton Town Hall & Court House',
    lat: 52.998067,
    lon: -2.164452,
  },
  'finney-gardens': {
    shortTitle: 'Finney Gardens',
    lat: 53.0249,
    lon: -2.1498,
  },
  'goodwin-ivy-house-foundry': {
    shortTitle: 'Goodwin Ivy House Foundry',
    lat: 53.0226,
    lon: -2.1604,
  },
  'hanley-bucknall-colliery': {
    shortTitle: 'Hanley & Bucknall Colliery',
    lat: 53.0298,
    lon: -2.1462,
  },
  'hanley-etruria-gasworks-utilities': {
    shortTitle: 'Hanley & Etruria Gasworks / Utilities',
    lat: 53.0182,
    lon: -2.1926,
  },
  'hanley-municipal-cemetery': {
    shortTitle: 'Hanley Municipal Cemetery (1860)',
    lat: 53.0143,
    lon: -2.1875,
  },
  'hanley-pall-mall-library-museum': {
    shortTitle: 'Hanley Library, Museum & Art School',
    lat: 53.0235,
    lon: -2.1726,
  },
  'hanley-park-registered-garden': {
    shortTitle: 'Hanley Park (Grade II* Registered Garden)',
    lat: 53.0146,
    lon: -2.1759,
  },
  'hanley-pottery-bucknall-new-road': {
    shortTitle: 'Hanley Pottery & Bucknall New Road',
    lat: 53.0228,
    lon: -2.1675,
  },
  'hanley-railway-station': {
    shortTitle: 'Hanley Railway Station (Loop Line)',
    lat: 53.0257,
    lon: -2.1805,
  },
  'hardmans-tar-works-milton-leek-line': {
    shortTitle: 'Hardman’s & Milton Works',
    lat: 53.0418,
    lon: -2.14906,
  },
  'hartshill-royal-infirmary-and-workhouse': {
    shortTitle: 'Hartshill Royal Infirmary & Workhouse',
    lat: 53.0056,
    lon: -2.2096,
  },
  'hazelhurst-aqueduct-and-locks': {
    shortTitle: 'Hazelhurst Aqueduct & Locks',
    lat: 53.0802,
    lon: -2.0744,
  },
  'heath-house-1942-bomb': {
    shortTitle: '1942 WWII Bomb Crater',
    lat: 53.0274,
    lon: -2.149,
  },
  'holdcroft-road-1964': {
    shortTitle: '1964 Holdcroft Road',
    lat: 53.0309,
    lon: -2.1355,
  },
  'hulton-abbey-scheduled-monument': {
    shortTitle: 'Hulton Abbey Ruins',
    lat: 53.039,
    lon: -2.1427,
  },
  'ivy-house-bridge-1979-bus': {
    shortTitle: '1979 Ivy House Bridge Bus',
    lat: 53.02414,
    lon: -2.15844,
  },
  'ivy-house-lift-bridge': {
    shortTitle: 'Ivy House Lift Bridge',
    lat: 53.02235,
    lon: -2.16097,
  },
  'jack-hayes-farmhouse-milton': {
    shortTitle: 'Jack Hayes Farmhouse & Upper Caldon Bridges (Grade II)',
    lat: 53.046141,
    lon: -2.113883,
  },
  'joiners-square-caldon-gateway': {
    shortTitle: 'Joiners Square & Caldon Quay Gateway',
    lat: 53.0148,
    lon: -2.1699,
  },
  'lillydale-colliery': {
    shortTitle: 'Lillydale Colliery (1856–1922)',
    lat: 53.0212,
    lon: -2.1416,
  },
  'limekiln-bank-1950s-aerial': {
    shortTitle: '1950s Limekiln Bank Aerial',
    lat: 53.0218,
    lon: -2.1592,
  },
  'meakin-cricket-club': {
    shortTitle: 'Meakin Cricket Club',
    lat: 53.023336,
    lon: -2.159926,
  },
  'milton-crossroads-caldon-canal': {
    shortTitle: 'Milton Crossroads & Canal',
    lat: 53.04863,
    lon: -2.14479,
  },
  'milton-parish-cruck-house': {
    shortTitle: 'Milton Parish & Easters Road Cruck House',
    lat: 53.0499,
    lon: -2.1426,
  },
  'milton-railway-station': {
    shortTitle: 'Milton Station',
    lat: 53.05083,
    lon: -2.15139,
  },
  'northwood-parish-hall-hanley': {
    shortTitle: 'Northwood Parish Hall & Park Aerials',
    lat: 53.0294,
    lon: -2.1641,
  },
  'northwood-school-hanley': {
    shortTitle: 'Northwood School (1857–1971)',
    lat: 53.029904,
    lon: -2.16754,
  },
  'norton-in-the-moors-parish-ridge': {
    shortTitle: 'Norton-in-the-Moors Parish Ridge',
    lat: 53.0609,
    lon: -2.1588,
  },
  'phoenix-chemical-works-hanley': {
    shortTitle: 'Phoenix Chemical Works (Hanley)',
    lat: 53.0218,
    lon: -2.1778,
  },
  'potteries-loop-line': {
    shortTitle: 'Potteries Loop Line',
    lat: 53.0308,
    lon: -2.1645,
  },
  'river-trent-bucknall-park': {
    shortTitle: 'River Trent (Bucknall Park)',
    lat: 53.02429,
    lon: -2.152,
  },
  'ruxley-road-bucknall-village': {
    shortTitle: 'Ruxley Road, Bucknall',
    lat: 53.0217,
    lon: -2.146,
  },
  'simfields-moated-site-bucknall': {
    shortTitle: 'Simfields Moated Site (Scheduled Monument 1009965)',
    lat: 53.019329,
    lon: -2.119148,
  },
  'sneyd-colliery-sneyd-hill': {
    shortTitle: 'Sneyd Colliery & Sneyd Hill Park',
    lat: 53.0428,
    lon: -2.1828,
  },
  'st-benedict-rc-church-abbey-hulton': {
    shortTitle: 'St Benedict RC Church, Abbey Hulton',
    lat: 53.0314,
    lon: -2.144,
  },
  'st-mary-the-virgin-church-bucknall': {
    shortTitle: 'St Mary the Virgin Church',
    lat: 53.024517,
    lon: -2.142219,
  },
  'the-foxley-milton': {
    shortTitle: 'The Foxley & Foxley Canal Corridor',
    lat: 53.04775,
    lon: -2.1496,
  },
  'travellers-rest-inn-bucknall': {
    shortTitle: 'Travellers Rest & Corridor Inns',
    lat: 53.0258,
    lon: -2.1355,
  },
  'trent-sanitary-works-caldon-canal': {
    shortTitle: 'Trent Sanitary Works & Caldon Canal',
    lat: 53.0204,
    lon: -2.1674,
  },
  'victoria-hall-hanley-cinemas': {
    shortTitle: 'Victoria Hall & Hanley Cinemas',
    lat: 53.0241,
    lon: -2.1763,
  },
  'werrington-road-a52-finney': {
    shortTitle: 'Werrington Road (A52)',
    lat: 53.02382,
    lon: -2.14895,
  },
};
// END GENERATED: WALKTHROUGH_LANDMARK_META

export type WalkthroughKind = 'walking-trail' | 'guided-tour';

interface WalkthroughStopSummary {
  /** Canonical stop ID (story ID for walking trails, tour stop ID for guided tours). */
  id: string;
  /** Canonical Stamp Book ID shared across trails & guided tours when they visit the same landmark. */
  stampId: string;
  landmarkId: string;
  title: string;
  shortTitle: string;
  era: string;
  lat: number;
  lon: number;
  storyId?: string;
  routeTier?: StoryRouteTier;
}

export interface WalkthroughSummary {
  id: string;
  kind: WalkthroughKind;
  title: string;
  shortTitle: string;
  subtitle: string;
  accentColor: string;
  routeDashed?: boolean;
  durationLabel?: string;
  adventureId?: WalkingAdventureId;
  guidedTourId?: string;
  stops: readonly WalkthroughStopSummary[];
}

interface GuidedTourStopSeed {
  id: string;
  landmarkId: string;
  title: string;
  shortTitle: string;
  era: string;
}

const STORY_ID_BY_LANDMARK_ID = new Map<string, string>();
for (const story of LOCAL_STORY_SUMMARIES) {
  if (!STORY_ID_BY_LANDMARK_ID.has(story.landmarkId)) {
    STORY_ID_BY_LANDMARK_ID.set(story.landmarkId, story.id);
  }
}

// BEGIN GENERATED: GUIDED_TOUR_SEEDS
const GUIDED_TOUR_SEEDS: readonly {
  id: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  accentColor: string;
  routeDashed: boolean;
  stops: readonly GuidedTourStopSeed[];
}[] = [
  {
    id: 'chronological-era',
    title: 'Guided Era Tour — Chronological Corridor Walkthrough',
    shortTitle: 'Chronological Era',
    subtitle: '6 stops tracing Bucknall & Trent Terrace from 1840 turnpike meadows to 2026',
    accentColor: '#E09F3E',
    routeDashed: false,
    stops: [
      {
        id: 'tour-1840-turnpike-tithe',
        landmarkId: 'finney-gardens',
        title: 'Pre-Terrace Turnpike & Tithe Meadow',
        shortTitle: 'Turnpike & Tithe',
        era: '1840–1845',
      },
      {
        id: 'tour-1859-railway-colliery',
        landmarkId: 'hanley-bucknall-colliery',
        title: 'Biddulph Valley Railway & Hanley–Bucknall Colliery',
        shortTitle: 'Railway & Colliery',
        era: '1859–1892',
      },
      {
        id: 'tour-1900-trent-terrace',
        landmarkId: '962-leek-road',
        title: 'Building of Trent Terrace & Earliest Residents',
        shortTitle: 'Trent Terrace Built',
        era: 'c.1900–1914',
      },
      {
        id: 'tour-1917-wwi-wwii',
        landmarkId: 'bucknall-saw-mills-gas-depot',
        title: 'WWI Poison Gas Depot & WWII Home Front',
        shortTitle: 'WWI & WWII Era',
        era: '1916–1942',
      },
      {
        id: 'tour-1950s-renumbering-bentley',
        landmarkId: 'bucknall-northwood-station',
        title: 'Renumbering, Station Closure & Bert Bentley Survey',
        shortTitle: '1950s–67 Transition',
        era: '1950s–1967',
      },
      {
        id: 'tour-2009-2026-modern-corridor',
        landmarkId: '962-leek-road',
        title: 'Modern Corridor, Greenway & Subsurface Legacy',
        shortTitle: 'Modern Corridor',
        era: '2009–2026',
      },
    ],
  },
  {
    id: 'industrial-mining-railway',
    title: 'Industrial Mining & Railway Tour',
    shortTitle: 'Mining & Rail',
    subtitle:
      '6 stops across collieries, Biddulph Valley & Loop Line railways, and the Caldon Canal',
    accentColor: '#3B6E8C',
    routeDashed: true,
    stops: [
      {
        id: 'ind-hanley-bucknall-colliery',
        landmarkId: 'hanley-bucknall-colliery',
        title: 'Hanley & Bucknall Colliery (Fellbrook)',
        shortTitle: 'Fellbrook Colliery',
        era: '1867–1932',
      },
      {
        id: 'ind-berry-hill-colliery',
        landmarkId: 'berry-hill-colliery',
        title: 'Berry Hill Colliery & Spoil Horizon',
        shortTitle: 'Berry Hill Colliery',
        era: '1880s–1963',
      },
      {
        id: 'ind-bucknall-northwood-station',
        landmarkId: 'bucknall-northwood-station',
        title: 'Bucknall & Northwood Station & Mineral Line',
        shortTitle: 'Bucknall Station',
        era: '1859–1962',
      },
      {
        id: 'ind-potteries-loop-line',
        landmarkId: 'potteries-loop-line',
        title: 'Potteries Loop Line & MACE 1964 Film Record',
        shortTitle: 'Potteries Loop Line',
        era: '1873–1964',
      },
      {
        id: 'ind-caldon-canal-corridor',
        landmarkId: 'caldon-canal-cromer-road-bridge',
        title: 'Caldon Canal Towpath, Bridges & Winding Hole',
        shortTitle: 'Caldon Canal',
        era: '1779–1964',
      },
      {
        id: 'ind-trent-terrace-miners-railmen',
        landmarkId: '962-leek-road',
        title: 'Trent Terrace — Homes for Railwaymen, Colliers & Foundry Workers',
        shortTitle: '962 Leek Road',
        era: '1900–2026',
      },
    ],
  },
];
// END GENERATED: GUIDED_TOUR_SEEDS

/**
 * Legacy guided-tour stop IDs previously persisted in localStorage before
 * Wave 24 unified tour stamps around canonical `linkedStoryId ?? landmarkId`.
 */
const LEGACY_TOUR_STOP_TO_LANDMARK: Readonly<Record<string, string>> = {
  'tour-1840-1890-meadows': 'finney-gardens',
  'tour-1890-1908-terrace-rise': '962-leek-road',
  'tour-1910-1921-valuation-wwi': 'bucknall-saw-mills-gas-depot',
  'tour-1922-1945-interwar-blitz': 'heath-house-1942-bomb',
  'tour-1953-1967-renaming-bentley': 'bucknall-northwood-station',
};

const WALKING_TRAIL_SUMMARIES: readonly WalkthroughSummary[] = WALKING_ADVENTURES_INDEX.map(
  (adventure) => {
    const stops: WalkthroughStopSummary[] = LOCAL_STORY_SUMMARIES.filter(
      (story) => story.adventureId === adventure.id
    ).map((story) => ({
      id: story.id,
      stampId: story.id,
      landmarkId: story.landmarkId,
      title: story.title,
      shortTitle: WALKTHROUGH_LANDMARK_META[story.landmarkId]?.shortTitle ?? story.title,
      era: story.era,
      lat: story.lat,
      lon: story.lon,
      storyId: story.id,
      routeTier: story.routeTier,
    }));
    return {
      id: adventure.id,
      kind: 'walking-trail',
      title: adventure.title,
      shortTitle: adventure.title,
      subtitle: adventure.subtitle,
      accentColor: adventure.accentColor,
      routeDashed: true,
      durationLabel: adventure.durationLabel,
      adventureId: adventure.id,
      stops,
    };
  }
);

const GUIDED_TOUR_SUMMARIES: readonly WalkthroughSummary[] = GUIDED_TOUR_SEEDS.map((tour) => {
  const seenLandmarksInTour = new Set<string>();
  return {
    id: tour.id,
    kind: 'guided-tour',
    title: tour.title,
    shortTitle: tour.shortTitle,
    subtitle: tour.subtitle,
    accentColor: tour.accentColor,
    routeDashed: tour.routeDashed,
    guidedTourId: tour.id,
    stops: tour.stops.map((stop) => {
      const landmark = WALKTHROUGH_LANDMARK_META[stop.landmarkId];
      const linkedStoryId = STORY_ID_BY_LANDMARK_ID.get(stop.landmarkId);
      const isDuplicateLandmark = seenLandmarksInTour.has(stop.landmarkId);
      seenLandmarksInTour.add(stop.landmarkId);
      return {
        id: stop.id,
        stampId: isDuplicateLandmark ? stop.id : (linkedStoryId ?? stop.landmarkId),
        landmarkId: stop.landmarkId,
        title: stop.title,
        shortTitle: stop.shortTitle,
        era: stop.era,
        lat: landmark?.lat ?? 53.02656,
        lon: landmark?.lon ?? -2.15276,
        storyId: linkedStoryId,
      };
    }),
  };
});

/**
 * Lightweight unified walkthrough registry covering both Explore walking trails
 * and Historic Map guided tours without pulling heavy narratives or map configs.
 */
export const WALKTHROUGH_SUMMARIES: readonly WalkthroughSummary[] = [
  ...WALKING_TRAIL_SUMMARIES,
  ...GUIDED_TOUR_SUMMARIES,
];

export const ALL_WALKTHROUGH_STAMP_IDS: readonly string[] = Array.from(
  new Set(WALKTHROUGH_SUMMARIES.flatMap((wt) => wt.stops.map((stop) => stop.stampId)))
);

export function resolveCanonicalStampId(stopOrLandmarkId: string): string | null {
  for (const wt of WALKTHROUGH_SUMMARIES) {
    for (const stop of wt.stops) {
      if (stop.id === stopOrLandmarkId || stop.stampId === stopOrLandmarkId) {
        return stop.stampId;
      }
    }
  }
  const legacyLandmarkId = Object.hasOwn(LEGACY_TOUR_STOP_TO_LANDMARK, stopOrLandmarkId)
    ? LEGACY_TOUR_STOP_TO_LANDMARK[stopOrLandmarkId]
    : undefined;
  const lookupLandmarkId = legacyLandmarkId ?? stopOrLandmarkId;
  const byLandmark = STORY_ID_BY_LANDMARK_ID.get(lookupLandmarkId);
  if (byLandmark) return byLandmark;
  for (const wt of WALKTHROUGH_SUMMARIES) {
    for (const stop of wt.stops) {
      if (stop.landmarkId === lookupLandmarkId) {
        return stop.stampId;
      }
    }
  }
  return null;
}
