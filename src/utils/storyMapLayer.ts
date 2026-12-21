import type { HistoricOverlayId } from '../data/mapRegistry';

export interface StoryMapLayerSelection {
  layerId: HistoricOverlayId;
  yearLabel: string;
  eraTitle: string;
}

const STORY_HISTORIC_LAYERS: readonly {
  layerId: HistoricOverlayId;
  focalYear: number;
  yearLabel: string;
  eraTitle: string;
}[] = [
  {
    layerId: 'nls-6inch-1st',
    focalYear: 1882,
    yearLabel: '1880s',
    eraTitle: '1880s OS 6-inch 1st Edition',
  },
  {
    layerId: 'nls-6inch',
    focalYear: 1900,
    yearLabel: '1900',
    eraTitle: 'c. 1900 OS 6-inch 2nd Edition',
  },
  {
    layerId: 'nls-popular-1919',
    focalYear: 1922,
    yearLabel: '1920s',
    eraTitle: '1920s OS Popular Edition',
  },
  {
    layerId: 'nls-land-use-1930s',
    focalYear: 1935,
    yearLabel: '1930s',
    eraTitle: '1930s Land Utilisation Survey',
  },
  {
    layerId: 'nls-newpopular-1945',
    focalYear: 1946,
    yearLabel: '1945',
    eraTitle: '1945 OS New Popular Edition',
  },
  {
    layerId: 'nls-natgrid-10k',
    focalYear: 1959,
    yearLabel: '1950s',
    eraTitle: '1950s OS National Grid 1:10,560',
  },
];

/**
 * Extracts a representative focal year from a story's era string
 * (e.g. "1859–1962", "1940–1945", "c. 1904", "1219–2022").
 */
function extractStoryFocalYear(era: string): number {
  const matches = era.match(/\b(1[2-9]\d{2}|20\d{2})\b/g);
  if (!matches || matches.length === 0) {
    return 1900;
  }
  const years = matches.map((m) => Number(m)).filter((y) => Number.isFinite(y));
  if (years.length === 0) return 1900;
  if (years.length === 1) return years[0];

  const first = years[0];
  const last = years[years.length - 1];
  const span = Math.abs(last - first);
  // For focused periods (e.g. 1940–1945 wartime, 1897–1913 Edwardian), use midpoint.
  if (span <= 25) {
    return Math.round((first + last) / 2);
  }
  // For multi-century spans (e.g. 1219–2022 or 1771–1979), anchor to the origin era
  // so visitors see the earliest reliable historic survey map.
  return first;
}

/**
 * Selects the closest reliable full-corridor historic OS map layer for a story's era.
 */
export function selectHistoricLayerForStory(story: { era: string }): StoryMapLayerSelection {
  const focalYear = extractStoryFocalYear(story.era);
  let best = STORY_HISTORIC_LAYERS[1]; // default c. 1900
  let bestDistance = Number.POSITIVE_INFINITY;

  for (const candidate of STORY_HISTORIC_LAYERS) {
    const distance = Math.abs(focalYear - candidate.focalYear);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = candidate;
    }
  }

  return {
    layerId: best.layerId,
    yearLabel: best.yearLabel,
    eraTitle: best.eraTitle,
  };
}
