import { computeChainedRouteSummary } from '../utils/walkingDistance';
import {
  ENRICHED_LOCAL_STORIES,
  type EnrichedLocalStory,
  WALKING_ADVENTURES,
  type WalkingAdventureId,
} from './localStories';
import { GUIDED_TOURS, type GuidedTourStop, MAP_LANDMARKS, type MapLandmark } from './mapData';
import type { WalkthroughKind } from './walkthroughsIndex';

export interface WalkthroughStop {
  id: string;
  stampId: string;
  landmarkId: string;
  title: string;
  shortTitle: string;
  era: string;
  lat: number;
  lon: number;
  story?: EnrichedLocalStory;
  tourStop?: GuidedTourStop;
}

export interface Walkthrough {
  id: string;
  kind: WalkthroughKind;
  title: string;
  shortTitle: string;
  subtitle: string;
  accentColor: string;
  routeDashed: boolean;
  durationLabel?: string;
  adventureId?: WalkingAdventureId;
  guidedTourId?: string;
  stops: readonly WalkthroughStop[];
}

const LANDMARK_BY_ID = new Map<string, MapLandmark>(MAP_LANDMARKS.map((lm) => [lm.id, lm]));
const STORY_BY_LANDMARK_ID = new Map<string, EnrichedLocalStory>();
for (const story of ENRICHED_LOCAL_STORIES) {
  if (!STORY_BY_LANDMARK_ID.has(story.landmarkId)) {
    STORY_BY_LANDMARK_ID.set(story.landmarkId, story);
  }
}

const WALKING_TRAIL_WALKTHROUGHS: readonly Walkthrough[] = WALKING_ADVENTURES.map((adventure) => {
  const stops: WalkthroughStop[] = ENRICHED_LOCAL_STORIES.filter(
    (story) => story.adventureId === adventure.id
  ).map((story) => ({
    id: story.id,
    stampId: story.id,
    landmarkId: story.landmarkId,
    title: story.title,
    shortTitle: story.landmark.shortTitle,
    era: story.era,
    lat: story.landmark.lat,
    lon: story.landmark.lon,
    story,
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
});

const GUIDED_TOUR_WALKTHROUGHS: readonly Walkthrough[] = GUIDED_TOURS.map((tour) => {
  const seenLandmarksInTour = new Set<string>();
  const stops: WalkthroughStop[] = tour.stops.map((stop) => {
    const landmark = LANDMARK_BY_ID.get(stop.landmarkId) ?? MAP_LANDMARKS[0];
    const linkedStory = STORY_BY_LANDMARK_ID.get(stop.landmarkId);
    const isDuplicateLandmark = seenLandmarksInTour.has(stop.landmarkId);
    seenLandmarksInTour.add(stop.landmarkId);
    return {
      id: stop.id,
      stampId: isDuplicateLandmark ? stop.id : (linkedStory?.id ?? stop.landmarkId),
      landmarkId: stop.landmarkId,
      title: stop.title,
      shortTitle: stop.shortTitle,
      era: stop.era,
      lat: landmark.lat,
      lon: landmark.lon,
      story: linkedStory,
      tourStop: stop,
    };
  });
  return {
    id: tour.id,
    kind: 'guided-tour',
    title: tour.title,
    shortTitle: tour.shortTitle,
    subtitle: tour.subtitle,
    accentColor: tour.routeColor,
    routeDashed: Boolean(tour.routeDashed),
    durationLabel: computeChainedRouteSummary(stops).durationLabel,
    guidedTourId: tour.id,
    stops,
  };
});

/**
 * Full unified walkthrough registry modeling both Explore walking trails and
 * Historic Map guided tours under one typed schema while preserving
 * WALKING_ADVENTURES and GUIDED_TOURS exports for backward compatibility.
 */
export const WALKTHROUGHS: readonly Walkthrough[] = [
  ...WALKING_TRAIL_WALKTHROUGHS,
  ...GUIDED_TOUR_WALKTHROUGHS,
];

export function getWalkthroughById(id: string): Walkthrough | undefined {
  return WALKTHROUGHS.find((wt) => wt.id === id);
}
