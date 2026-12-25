import archiveSearchCoreIndex from '../data/archiveSearchCoreIndex.json';
import archiveSearchResearchIndex from '../data/archiveSearchResearchIndex.json';
import type { EnrichedLocalStory, WalkingAdventureId } from '../data/localStories';
import type { GalleryItem } from '../data/types';
import type { HashHistoricLayerId, HashMapLayerId, HashWmsId, TabId } from './hashState';
import {
  matchesPreNormalizedTokens,
  matchesTokenInHaystack,
  normalizeQuery,
  normalizeSearchText,
  type StoryAdventureMetadata,
  tokenizeQuery,
} from './searchPredicates';

export type { StoryAdventureMetadata };

export type ArchiveSearchOverflowMode = 'section-filter' | 'inline-expand';

export interface ArchiveSearchHit {
  id: string;
  focusTargetId?: string;
  section: string;
  tab: TabId;
  title: string;
  subtitle: string;
  galleryFile?: string;
  galleryItem?: GalleryItem;
  storyId?: string;
  story?: EnrichedLocalStory;
  adventureId?: WalkingAdventureId;
  tourId?: string;
  tourStep?: number;
  comparePairId?: string;
  historicLayerId?: HashHistoricLayerId;
  wmsLayerId?: HashWmsId;
  aerialViewId?: string;
  localPlateLayerId?: HashMapLayerId;
}

export interface ArchiveSearchGroup {
  providerId: string;
  section: string;
  tab: TabId;
  overflowMode: ArchiveSearchOverflowMode;
  hits: ArchiveSearchHit[];
  totalHitCount: number;
}

interface CompactHitNav {
  ft?: string;
  gf?: string;
  sid?: string;
  aid?: WalkingAdventureId;
  tid?: string;
  ts?: number;
  cp?: string;
  hl?: HashHistoricLayerId;
  wl?: HashWmsId;
  av?: string;
  lp?: HashMapLayerId;
}

type CompactSearchEntry = [
  id: string,
  title: string,
  subtitle: string,
  extraLower: string,
  nav?: CompactHitNav,
];

interface CompactSearchProvider {
  id: string;
  section: string;
  tab: TabId;
  overflowMode: ArchiveSearchOverflowMode;
  entries: CompactSearchEntry[];
}

interface IndexedSearchEntry {
  hit: ArchiveSearchHit;
  haystackLower: string;
  titleLower: string;
  subtitleLower: string;
}

interface IndexedProvider {
  id: string;
  section: string;
  tab: TabId;
  overflowMode: ArchiveSearchOverflowMode;
  entries: IndexedSearchEntry[];
}

const RAW_CORE_PROVIDERS = archiveSearchCoreIndex as unknown as CompactSearchProvider[];
const RAW_RESEARCH_PROVIDERS = archiveSearchResearchIndex as unknown as CompactSearchProvider[];

function hydrateCompactProvider(raw: CompactSearchProvider): IndexedProvider {
  const entries: IndexedSearchEntry[] = new Array(raw.entries.length);
  for (let i = 0; i < raw.entries.length; i += 1) {
    const [id, title, subtitle, extraLower, nav] = raw.entries[i];
    const titleLower = normalizeSearchText(title);
    const subtitleLower = normalizeSearchText(subtitle);
    const haystackLower = extraLower
      ? `${titleLower} ${subtitleLower} ${extraLower}`
      : `${titleLower} ${subtitleLower}`;
    const hit: ArchiveSearchHit = {
      id,
      section: raw.section,
      tab: raw.tab,
      title,
      subtitle,
    };
    if (nav) {
      if (nav.ft !== undefined) hit.focusTargetId = nav.ft;
      if (nav.gf !== undefined) hit.galleryFile = nav.gf;
      if (nav.sid !== undefined) hit.storyId = nav.sid;
      if (nav.aid !== undefined) hit.adventureId = nav.aid;
      if (nav.tid !== undefined) hit.tourId = nav.tid;
      if (nav.ts !== undefined) hit.tourStep = nav.ts;
      if (nav.cp !== undefined) hit.comparePairId = nav.cp;
      if (nav.hl !== undefined) hit.historicLayerId = nav.hl;
      if (nav.wl !== undefined) hit.wmsLayerId = nav.wl;
      if (nav.av !== undefined) hit.aerialViewId = nav.av;
      if (nav.lp !== undefined) hit.localPlateLayerId = nav.lp;
    }
    entries[i] = {
      hit,
      haystackLower,
      titleLower,
      subtitleLower,
    };
  }
  return {
    id: raw.id,
    section: raw.section,
    tab: raw.tab,
    overflowMode: raw.overflowMode,
    entries,
  };
}

let cachedCoreProviders: IndexedProvider[] | null = null;
let coreHydrateCursor = 0;
let partialCoreProviders: IndexedProvider[] = [];
let cachedResearchProviders: IndexedProvider[] | null = null;

function hydrateNextCoreProvider(): boolean {
  if (cachedCoreProviders) return true;
  if (coreHydrateCursor < RAW_CORE_PROVIDERS.length) {
    partialCoreProviders.push(hydrateCompactProvider(RAW_CORE_PROVIDERS[coreHydrateCursor]));
    coreHydrateCursor += 1;
  }
  if (coreHydrateCursor >= RAW_CORE_PROVIDERS.length) {
    cachedCoreProviders = partialCoreProviders;
    partialCoreProviders = [];
    return true;
  }
  return false;
}

function getCoreProviders(): IndexedProvider[] {
  if (cachedCoreProviders) return cachedCoreProviders;
  while (!hydrateNextCoreProvider()) {
    // Hydrate remaining compact providers
  }
  return cachedCoreProviders ?? [];
}

function getResearchProviders(): IndexedProvider[] {
  if (!cachedResearchProviders) {
    cachedResearchProviders = RAW_RESEARCH_PROVIDERS.map(hydrateCompactProvider);
  }
  return cachedResearchProviders;
}

/**
 * Incrementally hydrates the prebuilt compact search index during idle frames.
 * Returns `true` once the core index is fully hydrated in memory.
 */
export function warmSearchIndex(deadline?: { timeRemaining: () => number }): boolean {
  if (cachedCoreProviders) return true;
  if (!deadline) {
    getCoreProviders();
    return true;
  }
  while (!cachedCoreProviders) {
    if (hydrateNextCoreProvider()) return true;
    if (deadline.timeRemaining() <= 2) return false;
  }
  return true;
}

const PROVIDER_TIE_PRIORITY: Readonly<Record<string, number>> = {
  overview: 15,
  terrace: 14,
  residents: 13,
  prices: 12,
  map: 11,
  gallery: 10,
  'then-and-now': 9,
  'guided-tours': 8,
  timeline: 7,
  stories: 6,
  'walking-trails': 5,
  checklist: 5,
  'unverified-leads': 4,
  'secondary-leads': 3,
  'excluded-homonyms': 2,
  'archival-transcriptions': 1,
  'archival-sources': 0,
};

function isWordCharCode(code: number): boolean {
  return (code >= 48 && code <= 57) || (code >= 97 && code <= 122);
}

function hasWholeWordOccurrence(text: string, needle: string): boolean {
  if (!needle) return false;
  let fromIndex = 0;
  while (fromIndex <= text.length - needle.length) {
    const idx = text.indexOf(needle, fromIndex);
    if (idx === -1) return false;
    const leftOk = idx === 0 || !isWordCharCode(text.charCodeAt(idx - 1));
    const rightIdx = idx + needle.length;
    const rightOk = rightIdx === text.length || !isWordCharCode(text.charCodeAt(rightIdx));
    if (leftOk && rightOk) return true;
    fromIndex = idx + 1;
  }
  return false;
}

function scoreEntryMatch(
  entry: IndexedSearchEntry,
  phrase: string,
  tokens: readonly string[],
  providerId: string
): number {
  let score = 0;
  const title = entry.titleLower;
  const subtitle = entry.subtitleLower;

  if (title === phrase) {
    score += 130;
  } else if (hasWholeWordOccurrence(title, phrase)) {
    score += 85;
  } else if (matchesTokenInHaystack(title, phrase)) {
    score += 65;
  } else if (tokens.length > 1 && matchesPreNormalizedTokens(title, tokens)) {
    score += 58;
  }

  let titleWholeWordTokens = 0;
  for (let i = 0; i < tokens.length; i += 1) {
    if (hasWholeWordOccurrence(title, tokens[i])) {
      titleWholeWordTokens += 1;
    }
  }
  score += Math.min(titleWholeWordTokens * 12, 36);

  // Primary-entity bonuses so exact house numbers, postcodes, and resident names outrank mentions
  if (providerId === 'residents') {
    const rawTitle = entry.hit.title;
    const namePart = rawTitle.includes('— ')
      ? normalizeSearchText(rawTitle.slice(rawTitle.indexOf('— ') + 2))
      : title;
    if (
      hasWholeWordOccurrence(namePart, phrase) ||
      tokens.some((t) => hasWholeWordOccurrence(namePart, t))
    ) {
      score += 24;
    }
  } else if (providerId === 'terrace') {
    if (titleWholeWordTokens > 0 && tokens.some((t) => /^\d/.test(t))) {
      score += 26;
    }
  } else if (providerId === 'overview') {
    if (titleWholeWordTokens > 0 && tokens.some((t) => /\d/.test(t))) {
      score += 28;
    }
  } else if (providerId === 'prices') {
    if (titleWholeWordTokens > 0 && tokens.some((t) => /^\d/.test(t))) {
      score += 16;
    }
  }

  if (score === 0) {
    if (hasWholeWordOccurrence(subtitle, phrase)) {
      score += 40;
    } else if (matchesTokenInHaystack(subtitle, phrase)) {
      score += 32;
    } else if (tokens.length > 1 && matchesPreNormalizedTokens(subtitle, tokens)) {
      score += 26;
    } else {
      score += 12;
      if (tokens.every((t) => hasWholeWordOccurrence(entry.haystackLower, t))) {
        score += 6;
      }
    }
  }

  return score;
}

interface ScoredCandidate {
  hit: ArchiveSearchHit;
  score: number;
  order: number;
}

function searchIndexedProviderRanked(
  provider: IndexedProvider,
  phrase: string,
  tokens: readonly string[],
  maxHits?: number
): { hits: ArchiveSearchHit[]; totalHitCount: number; bestScore: number } {
  const limit = maxHits && maxHits > 0 ? maxHits : 0;

  if (limit > 0) {
    // Top-K insertion maintains exact (score desc, order asc) order without sorting all matches
    const topK: ScoredCandidate[] = [];
    let totalHitCount = 0;

    for (let i = 0; i < provider.entries.length; i += 1) {
      const entry = provider.entries[i];
      if (!matchesPreNormalizedTokens(entry.haystackLower, tokens)) continue;
      totalHitCount += 1;
      const score = scoreEntryMatch(entry, phrase, tokens, provider.id);

      if (topK.length === limit) {
        const worst = topK[limit - 1];
        if (score <= worst.score) continue;
      }

      let insertAt = topK.length;
      while (insertAt > 0 && score > topK[insertAt - 1].score) {
        insertAt -= 1;
      }
      if (insertAt < limit) {
        topK.splice(insertAt, 0, { hit: entry.hit, score, order: i });
        if (topK.length > limit) {
          topK.pop();
        }
      }
    }

    if (totalHitCount === 0) {
      return { hits: [], totalHitCount: 0, bestScore: 0 };
    }
    return {
      hits: topK.map((s) => s.hit),
      totalHitCount,
      bestScore: topK[0].score,
    };
  }

  const scored: ScoredCandidate[] = [];
  for (let i = 0; i < provider.entries.length; i += 1) {
    const entry = provider.entries[i];
    if (!matchesPreNormalizedTokens(entry.haystackLower, tokens)) continue;
    const score = scoreEntryMatch(entry, phrase, tokens, provider.id);
    scored.push({ hit: entry.hit, score, order: i });
  }

  if (scored.length === 0) {
    return { hits: [], totalHitCount: 0, bestScore: 0 };
  }

  scored.sort((a, b) => b.score - a.score || a.order - b.order);
  return {
    hits: scored.map((s) => s.hit),
    totalHitCount: scored.length,
    bestScore: scored[0].score,
  };
}

export interface ArchiveSearchOptions {
  includeResearchNotes?: boolean;
  /** When set, non-expanded providers only compute and return the top K ranked hits. */
  maxHitsPerGroup?: number;
  /** Provider IDs that should return all matching hits even when `maxHitsPerGroup` is set. */
  expandedProviderIds?: ReadonlySet<string>;
  /** Optional allowlist of provider IDs to scan instead of searching every archive provider. */
  providerIds?: ReadonlySet<string> | readonly string[];
}

export function countHiddenResearchHits(rawQuery: string): number {
  const q = normalizeQuery(rawQuery);
  if (!q) return 0;
  const tokens = tokenizeQuery(q);
  if (tokens.length === 0) return 0;

  const providers = getResearchProviders();
  let count = 0;
  for (let i = 0; i < providers.length; i += 1) {
    const provider = providers[i];
    for (let j = 0; j < provider.entries.length; j += 1) {
      if (matchesPreNormalizedTokens(provider.entries[j].haystackLower, tokens)) {
        count += 1;
      }
    }
  }
  return count;
}

export function searchArchive(
  rawQuery: string,
  options?: ArchiveSearchOptions
): ArchiveSearchGroup[] {
  const includeResearchNotes = options?.includeResearchNotes ?? false;
  const maxHitsPerGroup = options?.maxHitsPerGroup;
  const expandedProviderIds = options?.expandedProviderIds;
  const providerIdFilter = options?.providerIds
    ? options.providerIds instanceof Set
      ? options.providerIds
      : new Set(options.providerIds)
    : null;
  const q = normalizeQuery(rawQuery);
  if (!q) return [];
  const tokens = tokenizeQuery(q);
  if (tokens.length === 0) return [];

  const coreProviders = getCoreProviders();
  const allProviders = includeResearchNotes
    ? [...coreProviders, ...getResearchProviders()]
    : coreProviders;
  const providers = providerIdFilter
    ? allProviders.filter((provider) => providerIdFilter.has(provider.id))
    : allProviders;

  const scoredGroups: {
    group: ArchiveSearchGroup;
    bestScore: number;
    tiePriority: number;
    order: number;
  }[] = [];

  for (let i = 0; i < providers.length; i += 1) {
    const provider = providers[i];
    const providerLimit =
      maxHitsPerGroup && !expandedProviderIds?.has(provider.id) ? maxHitsPerGroup : undefined;
    const { hits, totalHitCount, bestScore } = searchIndexedProviderRanked(
      provider,
      q,
      tokens,
      providerLimit
    );
    if (totalHitCount > 0) {
      scoredGroups.push({
        group: {
          providerId: provider.id,
          section: provider.section,
          tab: provider.tab,
          overflowMode: provider.overflowMode,
          hits,
          totalHitCount,
        },
        bestScore,
        tiePriority: PROVIDER_TIE_PRIORITY[provider.id] ?? 0,
        order: i,
      });
    }
  }

  scoredGroups.sort(
    (a, b) => b.bestScore - a.bestScore || b.tiePriority - a.tiePriority || a.order - b.order
  );

  return scoredGroups.map((item) => item.group);
}
