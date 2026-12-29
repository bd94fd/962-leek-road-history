import type { HistoricOverlayId } from '../data/mapRegistry';

export interface StoryMapLayerSelection {
  layerId: HistoricOverlayId;
  yearLabel: string;
  eraTitle: string;
}

type PlateBounds = readonly [readonly [number, number], readonly [number, number]];

interface StoryHistoricLayerCandidate {
  layerId: HistoricOverlayId;
  focalYear: number;
  yearLabel: string;
  eraTitle: string;
  plateBounds?: PlateBounds;
  explicitOnly?: boolean;
  maxAutoYear?: number;
}

const STORY_HISTORIC_LAYERS: readonly StoryHistoricLayerCandidate[] = [
  {
    layerId: 'bl-osd-346-stoke-1836',
    focalYear: 1836,
    yearLabel: '1836',
    eraTitle: '1836 OS Surveyors Drawing (Stoke)',
    plateBounds: [
      [53.0025, -2.182554],
      [53.0505, -2.123046],
    ],
    maxAutoYear: 1858,
  },
  {
    layerId: 'bl-osd-347-cheadle-1837',
    focalYear: 1837,
    yearLabel: '1837',
    eraTitle: '1837 OS Surveyors Drawing (Cheadle)',
    plateBounds: [
      [52.9825, -2.139968],
      [53.0675, -2.010032],
    ],
    maxAutoYear: 1858,
  },
  {
    layerId: 'tithe-bucknall-bagnall-1845',
    focalYear: 1845,
    yearLabel: '1845',
    eraTitle: '1845 Bucknall & Bagnall Tithe Map',
    plateBounds: [
      [53.0185, -2.155019],
      [53.0425, -2.127981],
    ],
    maxAutoYear: 1858,
  },
  {
    layerId: 'ivy-house-bucknall-1848',
    focalYear: 1848,
    yearLabel: '1848',
    eraTitle: '1848 Bucknall & Ivy House Map',
    plateBounds: [
      [53.0195, -2.17055],
      [53.0335, -2.14845],
    ],
    maxAutoYear: 1858,
  },
  {
    layerId: 'tithe-botteslow-1849',
    focalYear: 1849,
    yearLabel: '1849',
    eraTitle: '1849 Botteslow Tithe Map',
    plateBounds: [
      [53.016, -2.169932],
      [53.027, -2.139068],
    ],
    maxAutoYear: 1858,
  },
  {
    layerId: 'nls-6inch-1st',
    focalYear: 1882,
    yearLabel: '1880s',
    eraTitle: '1880s OS 6-inch 1st Edition',
  },
  {
    layerId: 'os-milton-caldon-1890',
    focalYear: 1890,
    yearLabel: '1890',
    eraTitle: '1890 OS Milton & Caldon Canal Map',
    plateBounds: [
      [53.0395, -2.154259],
      [53.0555, -2.122741],
    ],
  },
  {
    layerId: 'hanley-park-plans-1897',
    focalYear: 1897,
    yearLabel: '1897',
    eraTitle: '1897 Hanley Park Plans',
    plateBounds: [
      [53.01325, -2.181793],
      [53.02175, -2.168207],
    ],
  },
  {
    layerId: 'ash-hall-os-1899',
    focalYear: 1899,
    yearLabel: '1899',
    eraTitle: '1899 OS Ash Hall Estate Map',
    plateBounds: [
      [53.0195, -2.113458],
      [53.0275, -2.103942],
    ],
  },
  {
    layerId: 'nls-6inch',
    focalYear: 1900,
    yearLabel: '1900',
    eraTitle: 'c. 1900 OS 6-inch 2nd Edition',
  },
  {
    layerId: 'nls-25inch',
    focalYear: 1900,
    yearLabel: '1900',
    eraTitle: 'c. 1900 OS 25-inch Town Detail',
    explicitOnly: true,
    plateBounds: [
      [53.024696, -2.158813],
      [53.031304, -2.145081],
    ],
  },
  {
    layerId: 'bucknall-hospital-1902',
    focalYear: 1902,
    yearLabel: '1902',
    eraTitle: '1902 Bucknall Hospital Block Plan',
    plateBounds: [
      [53.027, -2.137332],
      [53.0298, -2.131468],
    ],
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
    layerId: 'ash-hall-os-1937',
    focalYear: 1937,
    yearLabel: '1937',
    eraTitle: '1937 OS Ash Hall Estate Map',
    plateBounds: [
      [53.0203, -2.116288],
      [53.0267, -2.101112],
    ],
  },
  {
    layerId: 'nls-newpopular-1945',
    focalYear: 1946,
    yearLabel: '1945',
    eraTitle: '1945 OS New Popular Edition',
  },
  {
    layerId: 'nls-natgrid-1250',
    focalYear: 1955,
    yearLabel: '1950s',
    eraTitle: '1950s OS 1:1,250 Street Plan',
    explicitOnly: true,
    plateBounds: [
      [53.024696, -2.158813],
      [53.031304, -2.145081],
    ],
  },
  {
    layerId: 'nls-natgrid-10k',
    focalYear: 1959,
    yearLabel: '1950s',
    eraTitle: '1950s OS National Grid 1:10,560',
  },
  {
    layerId: 'os-natgrid-abbey-hulton-1967',
    focalYear: 1967,
    yearLabel: '1967',
    eraTitle: '1967 OS National Grid (Abbey Hulton)',
    plateBounds: [
      [53.0285, -2.15032],
      [53.0465, -2.12068],
    ],
  },
];

function isPointWithinBounds(lat: number, lon: number, bounds: PlateBounds): boolean {
  const [[south, west], [north, east]] = bounds;
  return lat >= south && lat <= north && lon >= west && lon <= east;
}

/**
 * Extracts a representative focal year from a story's era string
 * (e.g. "1859–1962", "1860s–1935", "1940–1945", "c. 1904", "1219–2022", "1950–2019").
 */
export function extractStoryFocalYear(era: string): number {
  const matches = [...era.matchAll(/\b(1\d{3}|20\d{2})(s)?\b/g)];
  if (matches.length === 0) {
    return 1900;
  }
  const years = matches.map((m) => Number(m[1]) + (m[2] ? 5 : 0)).filter((y) => Number.isFinite(y));
  if (years.length === 0) return 1900;
  if (years.length === 1) return years[0];

  const first = years[0];
  const last = years[years.length - 1];
  const span = Math.abs(last - first);
  // For focused periods (e.g. 1940–1945 wartime, 1897–1913 Edwardian), use midpoint.
  if (span <= 25) {
    return Math.round((first + last) / 2);
  }
  // Post-war spans (e.g. 1950–2019) should map to the 1950s National Grid layer rather than 1945.
  if (first >= 1950) {
    return Math.max(1955, first);
  }
  // Victorian and 20th-century spans starting after 1850 (e.g. 1854–1962, 1860s–1935),
  // as well as mid-19th-century Victorian spans running to the 1890s+ (e.g. 1843–1904),
  // use a representative midpoint so Stories do not snap back to pre-railway 1836–1849 maps.
  if (first > 1850 || (first >= 1840 && last >= 1890)) {
    return Math.round((first + last) / 2);
  }
  // Multi-century spans that begin in the early-modern or pre-1850 industrial era
  // and run deep into the 20th century (e.g. 1771–1979, 1813–1996, 1841–1992)
  // resolve to a representative late-Victorian/20th-century midpoint rather than
  // snapping to the earliest incidental 1836 survey.
  if (first >= 1750 && last >= 1900 && span > 80) {
    return Math.max(1882, Math.min(1955, Math.round((first + last) / 2)));
  }
  // For genuinely medieval or pre-1750 spans (e.g. 1219–1538, 1086–Today),
  // anchor to the origin era so visitors see the earliest reliable historic survey map.
  return first;
}

/**
 * Looks up a canonical StoryMapLayerSelection by active HistoricOverlayId so manual
 * layer switches in the Map toolbar keep the spotlight banner era label and description
 * synchronized with the displayed historic map.
 */
export function getStoryMapLayerById(
  layerId: HistoricOverlayId,
  fallback?: { era?: string; shortLabel?: string; label?: string }
): StoryMapLayerSelection | null {
  const matched = STORY_HISTORIC_LAYERS.find((candidate) => candidate.layerId === layerId);
  if (matched) {
    return {
      layerId: matched.layerId,
      yearLabel: matched.yearLabel,
      eraTitle: matched.eraTitle,
    };
  }
  if (fallback?.era || fallback?.shortLabel || fallback?.label) {
    return {
      layerId,
      yearLabel: fallback.era ?? fallback.shortLabel ?? layerId,
      eraTitle: fallback.shortLabel ?? fallback.label ?? layerId,
    };
  }
  return null;
}

/**
 * Selects the closest geographically valid historic OS map layer for a story's era,
 * honoring explicit metadata overrides (`preferredHistoricLayerId`, `focalMapYear`)
 * and filtering narrow local plates against optional story coordinates (`lat`, `lon`
 * or `landmark.lat`, `landmark.lon`).
 */
export function selectHistoricLayerForStory(story: {
  era: string;
  lat?: number;
  lon?: number;
  landmark?: { lat?: number; lon?: number };
  preferredHistoricLayerId?: HistoricOverlayId;
  focalMapYear?: number;
}): StoryMapLayerSelection {
  const resolvedLat = story.lat ?? story.landmark?.lat;
  const resolvedLon = story.lon ?? story.landmark?.lon;
  const hasCoords =
    typeof resolvedLat === 'number' &&
    Number.isFinite(resolvedLat) &&
    typeof resolvedLon === 'number' &&
    Number.isFinite(resolvedLon);

  if (story.preferredHistoricLayerId) {
    const preferred = STORY_HISTORIC_LAYERS.find(
      (candidate) => candidate.layerId === story.preferredHistoricLayerId
    );
    const isCovered =
      !preferred?.plateBounds ||
      !hasCoords ||
      isPointWithinBounds(resolvedLat as number, resolvedLon as number, preferred.plateBounds);
    if (preferred && isCovered) {
      return {
        layerId: preferred.layerId,
        yearLabel: preferred.yearLabel,
        eraTitle: preferred.eraTitle,
      };
    }
  }

  const focalYear =
    typeof story.focalMapYear === 'number' && Number.isFinite(story.focalMapYear)
      ? story.focalMapYear
      : extractStoryFocalYear(story.era);

  const defaultCandidate =
    STORY_HISTORIC_LAYERS.find((c) => c.layerId === 'nls-6inch') ?? STORY_HISTORIC_LAYERS[0];
  let best = defaultCandidate;
  let bestDistance = Number.POSITIVE_INFINITY;

  for (const candidate of STORY_HISTORIC_LAYERS) {
    if (candidate.explicitOnly) continue;
    if (typeof candidate.maxAutoYear === 'number' && focalYear > candidate.maxAutoYear) {
      continue;
    }
    if (candidate.plateBounds) {
      if (!hasCoords) continue;
      if (
        !isPointWithinBounds(resolvedLat as number, resolvedLon as number, candidate.plateBounds)
      ) {
        continue;
      }
    }
    const distance = Math.abs(focalYear - candidate.focalYear);
    if (distance <= bestDistance) {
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
