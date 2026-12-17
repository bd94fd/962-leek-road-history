import { LANDMARK_INDEX_BY_ID } from './landmarkIndex';
import {
  LOCAL_STORY_SUMMARIES,
  WALKING_ADVENTURES_INDEX,
  type WalkingAdventureId,
} from './localStoriesIndex';

export type WalkthroughKind = 'walking-trail' | 'guided-tour';

export interface WalkthroughStopSummary {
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
    accentColor: '#9A3412',
    routeDashed: false,
    stops: [
      {
        id: 'tour-1840-1890-meadows',
        landmarkId: 'finney-gardens',
        title: '1840 Turnpike & Meadowland Pre-History',
        shortTitle: '1840s Meadows',
        era: '1840–1890',
      },
      {
        id: 'tour-1890-1908-terrace-rise',
        landmarkId: '962-leek-road',
        title: 'Rise of Trent Terrace (41 Edwardian Bays)',
        shortTitle: 'Terrace Built',
        era: '1890–1908',
      },
      {
        id: 'tour-1910-1921-valuation-wwi',
        landmarkId: 'bucknall-saw-mills-gas-depot',
        title: '1910 Valuation, WWI Gas Depot & Fallen Railwaymen',
        shortTitle: 'WWI & Valuation',
        era: '1910–1921',
      },
      {
        id: 'tour-1922-1945-interwar-blitz',
        landmarkId: 'heath-house-1942-bomb',
        title: 'Interwar Civic Life & 1942 Blitz Bomb Crater',
        shortTitle: '1942 Bomb Crater',
        era: '1922–1945',
      },
      {
        id: 'tour-1953-1967-renaming-bentley',
        landmarkId: 'bucknall-northwood-station',
        title: '1953 Street Renaming, Station Closure & 1964 Bentley Survey',
        shortTitle: '1964 Survey',
        era: '1953–1967',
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
        era: '1869–1905',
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
        era: '1777–1964',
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

const WALKING_TRAIL_SUMMARIES: readonly WalkthroughSummary[] = WALKING_ADVENTURES_INDEX.map(
  (adventure) => {
    const stops: WalkthroughStopSummary[] = LOCAL_STORY_SUMMARIES.filter(
      (story) => story.adventureId === adventure.id
    ).map((story) => ({
      id: story.id,
      stampId: story.id,
      landmarkId: story.landmarkId,
      title: story.title,
      shortTitle: LANDMARK_INDEX_BY_ID.get(story.landmarkId)?.shortTitle ?? story.title,
      era: story.era,
      lat: story.lat,
      lon: story.lon,
      storyId: story.id,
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

const GUIDED_TOUR_SUMMARIES: readonly WalkthroughSummary[] = GUIDED_TOUR_SEEDS.map((tour) => ({
  id: tour.id,
  kind: 'guided-tour',
  title: tour.title,
  shortTitle: tour.shortTitle,
  subtitle: tour.subtitle,
  accentColor: tour.accentColor,
  routeDashed: tour.routeDashed,
  guidedTourId: tour.id,
  stops: tour.stops.map((stop) => {
    const landmark = LANDMARK_INDEX_BY_ID.get(stop.landmarkId);
    const linkedStoryId = STORY_ID_BY_LANDMARK_ID.get(stop.landmarkId);
    return {
      id: stop.id,
      stampId: linkedStoryId ?? stop.id,
      landmarkId: stop.landmarkId,
      title: stop.title,
      shortTitle: stop.shortTitle,
      era: stop.era,
      lat: landmark?.lat ?? 53.02656,
      lon: landmark?.lon ?? -2.15276,
      storyId: linkedStoryId,
    };
  }),
}));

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

export function getWalkthroughSummaryById(id: string): WalkthroughSummary | undefined {
  return WALKTHROUGH_SUMMARIES.find((wt) => wt.id === id);
}

export function resolveCanonicalStampId(stopOrLandmarkId: string): string | null {
  for (const wt of WALKTHROUGH_SUMMARIES) {
    for (const stop of wt.stops) {
      if (stop.id === stopOrLandmarkId || stop.stampId === stopOrLandmarkId) {
        return stop.stampId;
      }
    }
  }
  const byLandmark = STORY_ID_BY_LANDMARK_ID.get(stopOrLandmarkId);
  if (byLandmark) return byLandmark;
  for (const wt of WALKTHROUGH_SUMMARIES) {
    for (const stop of wt.stops) {
      if (stop.landmarkId === stopOrLandmarkId) {
        return stop.stampId;
      }
    }
  }
  return null;
}
