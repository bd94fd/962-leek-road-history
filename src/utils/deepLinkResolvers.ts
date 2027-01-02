import type { GalleryItem } from '../data/types';
import type { TabId } from './hashState';
import { filterPublicStories, filterPublicStoryIds, isPrivateStoryId } from './publicVisibility';
import {
  getChecklistRecordId,
  getEpcOnlyRecordId,
  getExcludedHomonymRecordId,
  getFollowUpRecordId,
  getLeadRecordId,
  getOverviewAuditId,
  getOverviewContextId,
  getOverviewFactId,
  getOverviewVideoId,
  getPriceRecordId,
  getResidentRecordId,
  getSecondaryLeadRecordId,
  getSoldPrice962RecordId,
  getSourceRecordId,
  getTerraceBayRecordId,
  getTimelineRecordId,
  TERRACE_PASSAGE_RECORD_ID,
} from './recordIds';

interface DeepLinkImageResult {
  item: GalleryItem;
  items: GalleryItem[];
}

export async function loadDeepLinkImage(imgFile: string): Promise<DeepLinkImageResult | null> {
  const { GALLERY_BY_FILE, GALLERY_ITEMS } = await import('../data/galleryData');
  const found = GALLERY_BY_FILE.get(imgFile);
  return found ? { item: found, items: GALLERY_ITEMS } : null;
}

export async function resolveStoryIdsForHashAsync(
  storyId: string | null | undefined,
  includePrivate = false
): Promise<{
  storyId: string;
  storyIds: readonly string[];
  allStoryIds: readonly string[];
} | null> {
  if (!storyId) return null;
  const { getStorySummariesForAdventure, getStorySummaryById, LOCAL_STORY_SUMMARIES } =
    await import('../data/localStoriesIndex');
  const allStoryIds = filterPublicStories(LOCAL_STORY_SUMMARIES, includePrivate).map(
    (story) => story.id
  );
  if (!includePrivate && isPrivateStoryId(storyId)) {
    return { storyId: '', storyIds: [], allStoryIds };
  }
  const summary = getStorySummaryById(storyId);
  if (!summary) return { storyId: '', storyIds: [], allStoryIds };
  const trailStories = filterPublicStories(
    getStorySummariesForAdventure(summary.adventureId),
    includePrivate
  ).map((s) => s.id);
  return {
    storyId: summary.id,
    storyIds: trailStories.length > 0 ? trailStories : allStoryIds,
    allStoryIds,
  };
}

export async function loadDeepLinkStoryFallback(
  storyId: string,
  allStoryIds: readonly string[],
  includePrivate = false
): Promise<{ storyId: string; storyIds: readonly string[] } | null> {
  if (!includePrivate && isPrivateStoryId(storyId)) return null;
  const { ENRICHED_LOCAL_STORIES } = await import('../data/localStories');
  const visibleStories = filterPublicStories(ENRICHED_LOCAL_STORIES, includePrivate);
  const found = visibleStories.find((s) => s.id === storyId);
  if (!found) return null;
  const trailIds = visibleStories
    .filter((s) => s.adventureId === found.adventureId)
    .map((s) => s.id);
  const visibleFallbackIds = filterPublicStoryIds(allStoryIds, includePrivate);
  return {
    storyId: found.id,
    storyIds: trailIds.length > 0 ? trailIds : visibleFallbackIds,
  };
}

export async function hasDeepLinkComparePair(compareId: string): Promise<boolean> {
  if (compareId === 'custom') return true;
  const { COMPARISON_PAIRS } = await import('../data/comparisonPairs');
  return COMPARISON_PAIRS.some((pair) => pair.id === compareId);
}

export async function hasDeepLinkGalleryDecade(decade: string): Promise<boolean> {
  const [{ GALLERY_ITEMS }, { getGalleryDecadeOptions }] = await Promise.all([
    import('../data/galleryData'),
    import('./galleryFilters'),
  ]);
  return getGalleryDecadeOptions(GALLERY_ITEMS).some((opt) => opt.value === decade);
}

export async function resolveDeepLinkSourcesMaxPage(sourcesPerPage = 25): Promise<number> {
  const { loadAllSources } = await import('./lazySources');
  const sources = await loadAllSources();
  const totalCount = Object.values(sources).filter((src) => src !== undefined).length;
  return Math.max(1, Math.ceil(totalCount / Math.max(1, sourcesPerPage)));
}

export async function hasDeepLinkItem(tab: TabId, itemId: string): Promise<boolean> {
  switch (tab) {
    case 'sources': {
      const { loadAllSources } = await import('./lazySources');
      const sources = await loadAllSources();
      return Object.values(sources).some(
        (src) => src !== undefined && getSourceRecordId(src.id) === itemId
      );
    }
    case 'checklist': {
      const [
        { CHECKLIST, EXCLUDED_HOMONYMS, FOLLOW_UP_TASKS, UNCONFIRMED_LEADS },
        { SECONDARY_LEADS },
      ] = await Promise.all([
        import('../data/checklistData'),
        import('../data/secondaryLeadsData'),
      ]);
      return (
        CHECKLIST.some((item) => getChecklistRecordId(item.id) === itemId) ||
        EXCLUDED_HOMONYMS.some((homonym) => getExcludedHomonymRecordId(homonym.name) === itemId) ||
        UNCONFIRMED_LEADS.some((lead) => getLeadRecordId(lead.id) === itemId) ||
        FOLLOW_UP_TASKS.some((task) => getFollowUpRecordId(task.id) === itemId) ||
        SECONDARY_LEADS.some((lead) => getSecondaryLeadRecordId(lead.id) === itemId)
      );
    }
    case 'residents': {
      const { RESIDENTS, MODERN_RESIDENTS } = await import('../data/residentsData');
      return (
        RESIDENTS.some((r) => getResidentRecordId(r.oldNo, r.name) === itemId) ||
        MODERN_RESIDENTS.some(
          (r) => getResidentRecordId(`${r.modernHouseNo} Leek Road`, r.name) === itemId
        )
      );
    }
    case 'terrace': {
      if (itemId === TERRACE_PASSAGE_RECORD_ID) return true;
      const { TERRACE_BAYS } = await import('../data/terraceLedger');
      return TERRACE_BAYS.some((bay) => getTerraceBayRecordId(bay.displayLabel) === itemId);
    }
    case 'prices': {
      const { TERRACE_SALES, SOLD_PRICES_962, TERRACE_EPC_ONLY } = await import(
        '../data/pricesData'
      );
      return (
        TERRACE_SALES.some((row) => getPriceRecordId(row.houseNo) === itemId) ||
        SOLD_PRICES_962.some((record) => getSoldPrice962RecordId(record.date) === itemId) ||
        TERRACE_EPC_ONLY.some((entry) => getEpcOnlyRecordId(entry.houseNo) === itemId)
      );
    }
    case 'timeline': {
      const { TIMELINE } = await import('../data/timelineData');
      return TIMELINE.some((ev) => getTimelineRecordId(ev.id) === itemId);
    }
    case 'overview':
    case 'house': {
      const { KEY_FACTS, AUDIT_CORRECTIONS, OVERVIEW_CONTEXT_ITEMS, VIDEOS } = await import(
        '../data/overviewData'
      );
      return (
        KEY_FACTS.some((fact) => getOverviewFactId(fact.label) === itemId) ||
        AUDIT_CORRECTIONS.some((audit) => getOverviewAuditId(audit.premise) === itemId) ||
        OVERVIEW_CONTEXT_ITEMS.some((ctx) => getOverviewContextId(ctx.id) === itemId) ||
        VIDEOS.some((video) => getOverviewVideoId(video.url) === itemId)
      );
    }
    case 'map': {
      const { LANDMARK_INDEX_BY_ID } = await import('../data/landmarkIndex');
      if (LANDMARK_INDEX_BY_ID.has(itemId)) return true;
      const {
        ARCGIS_GEOJSON_OVERLAYS,
        BGS_BOREHOLES,
        STATUTORY_HERITAGE_RECORDS,
        HISTORIC_AERIAL_VIEWS,
      } = await import('../data/mapData');
      return (
        BGS_BOREHOLES.some((bh) => `bgs-borehole-${bh.id}` === itemId) ||
        STATUTORY_HERITAGE_RECORDS.some((rec) => `statutory-heritage-${rec.id}` === itemId) ||
        HISTORIC_AERIAL_VIEWS.some((view) => `map-aerial-${view.id}` === itemId) ||
        ARCGIS_GEOJSON_OVERLAYS.some((overlay) => `map-arcgis-${overlay.id}` === itemId)
      );
    }
    case 'explore': {
      if (itemId === 'family-stamp-book-heading') return true;
      if (itemId.startsWith('glossary-')) {
        const { LOCAL_GLOSSARY_TERMS } = await import('../data/localGlossary');
        return LOCAL_GLOSSARY_TERMS.some((entry) => `glossary-${entry.id}` === itemId);
      }
      return false;
    }
    case 'gallery': {
      return false;
    }
  }
}
