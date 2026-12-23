import type { EnrichedLocalStory, LocalStory } from '../data/localStories';
import { getStorySummaryById } from '../data/localStoriesIndex';
import type { MapLandmark } from '../data/mapData';
import { buildStoryManifestUrl } from '../data/storyManifestVersion';
import { getInlinePhotosForStory } from '../data/storyNarrativePolish';
import type { ComparisonPair, GalleryItem } from '../data/types';
import { hydrateImageVariant, type RawImageVariantEntry } from './imageVariantHydration';
import { getWalkingDistanceFromHome } from './walkingDistance';

type CompactPlateRecord = Omit<GalleryItem, 'variant'> & { v?: RawImageVariantEntry };

interface RawStoryManifestJson {
  story: LocalStory;
  plates: readonly CompactPlateRecord[];
  comparisonPairs: readonly ComparisonPair[];
}

export interface StoryManifestPayload {
  story: EnrichedLocalStory;
  platesByFile: ReadonlyMap<string, GalleryItem>;
  comparisonPairs: readonly ComparisonPair[];
}

const resolvedManifests = new Map<string, StoryManifestPayload>();
const inflightManifests = new Map<string, Promise<StoryManifestPayload | null>>();

function hydratePlatesMap(plates: readonly CompactPlateRecord[]): ReadonlyMap<string, GalleryItem> {
  const map = new Map<string, GalleryItem>();
  for (const { v, ...rest } of plates) {
    map.set(rest.file, {
      ...rest,
      variant: hydrateImageVariant(rest.file, v),
    });
  }
  return map;
}

function hydrateManifestJson(raw: RawStoryManifestJson): StoryManifestPayload {
  const summary = getStorySummaryById(raw.story.id);
  const landmarkStub: MapLandmark = {
    id: raw.story.landmarkId,
    title: raw.story.title,
    shortTitle: raw.story.title,
    category: 'Civic & Heritage',
    isCoreLandmark: false,
    lat: summary?.lat ?? 53.02116,
    lon: summary?.lon ?? -2.15587,
    gridRef: '',
    gridSquare: '',
    era: raw.story.era,
    summary: raw.story.hook,
    imageFile: raw.story.heroImageFile,
    sourceIds: raw.story.sourceIds,
  };
  const enrichedStory: EnrichedLocalStory = {
    ...raw.story,
    ...((raw.story.preferredHistoricLayerId ?? summary?.preferredHistoricLayerId)
      ? {
          preferredHistoricLayerId:
            raw.story.preferredHistoricLayerId ?? summary?.preferredHistoricLayerId,
        }
      : {}),
    ...(typeof (raw.story.focalMapYear ?? summary?.focalMapYear) === 'number'
      ? { focalMapYear: raw.story.focalMapYear ?? summary?.focalMapYear }
      : {}),
    landmark: landmarkStub,
    walk:
      summary?.walk ??
      getWalkingDistanceFromHome(summary?.lat ?? 53.02116, summary?.lon ?? -2.15587),
  };
  return {
    story: enrichedStory,
    platesByFile: hydratePlatesMap(raw.plates ?? []),
    comparisonPairs: raw.comparisonPairs ?? [],
  };
}

async function loadStoryManifestFallback(storyId: string): Promise<StoryManifestPayload | null> {
  const [storiesMod, storyPlatesMod, comparisonMod, comparisonPlatesMod] = await Promise.all([
    import('../data/localStories'),
    import('../data/storyPlatesIndex'),
    import('../data/comparisonPairs'),
    import('../data/comparisonPlatesIndex'),
  ]);

  const story = storiesMod.ENRICHED_LOCAL_STORIES.find((entry) => entry.id === storyId);
  if (!story) return null;

  const comparisonPairs = comparisonMod.COMPARISON_PAIRS.filter(
    (pair) =>
      pair.storyId === story.id ||
      Boolean(pair.storyIds?.includes(story.id)) ||
      pair.landmarkId === story.landmarkId
  );
  const platesByFile = new Map<string, GalleryItem>();
  const heroPlate = storyPlatesMod.STORY_PLATES_BY_FILE.get(story.heroImageFile);
  if (heroPlate) platesByFile.set(heroPlate.file, heroPlate);
  for (const cue of getInlinePhotosForStory(story.id)) {
    const plate = storyPlatesMod.STORY_PLATES_BY_FILE.get(cue.file);
    if (plate) platesByFile.set(plate.file, plate);
  }
  for (const film of story.matchedFilms ?? []) {
    if (film.kind === 'archive' && film.stillImageFile) {
      const plate = storyPlatesMod.STORY_PLATES_BY_FILE.get(film.stillImageFile);
      if (plate) platesByFile.set(plate.file, plate);
    }
  }
  for (const pair of comparisonPairs) {
    const beforePlate = comparisonPlatesMod.COMPARISON_PLATES_BY_FILE.get(pair.beforeFile);
    if (beforePlate) platesByFile.set(beforePlate.file, beforePlate);
    const afterPlate = comparisonPlatesMod.COMPARISON_PLATES_BY_FILE.get(pair.afterFile);
    if (afterPlate) platesByFile.set(afterPlate.file, afterPlate);
  }

  return {
    story,
    platesByFile,
    comparisonPairs,
  };
}

export function getCachedStoryManifest(storyId: string): StoryManifestPayload | null {
  return resolvedManifests.get(storyId) ?? null;
}

export function loadStoryManifest(storyId: string): Promise<StoryManifestPayload | null> {
  const cached = resolvedManifests.get(storyId);
  if (cached) return Promise.resolve(cached);

  const existing = inflightManifests.get(storyId);
  if (existing) return existing;

  const task = (async (): Promise<StoryManifestPayload | null> => {
    if (typeof fetch === 'function') {
      try {
        const response = await fetch(buildStoryManifestUrl(storyId));
        if (response?.ok) {
          const contentType = response.headers?.get?.('content-type') ?? '';
          if (!contentType || contentType.includes('json')) {
            const raw = (await response.json()) as Partial<RawStoryManifestJson>;
            if (raw?.story?.id === storyId) {
              const hydrated = hydrateManifestJson(raw as RawStoryManifestJson);
              resolvedManifests.set(storyId, hydrated);
              return hydrated;
            }
          }
        }
      } catch {
        // Fall back to dynamic module import when fetch is unavailable or offline
      }
    }

    const fallback = await loadStoryManifestFallback(storyId);
    if (fallback) {
      resolvedManifests.set(storyId, fallback);
    }
    return fallback;
  })().finally(() => {
    inflightManifests.delete(storyId);
  });

  inflightManifests.set(storyId, task);
  return task;
}

export function prefetchStoryManifest(storyId: string): void {
  if (!storyId || resolvedManifests.has(storyId) || inflightManifests.has(storyId)) return;
  void loadStoryManifest(storyId).catch(() => {
    // Best-effort prefetch
  });
}
