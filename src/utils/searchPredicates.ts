import type { FollowUpTask, UnconfirmedLeadItem } from '../data/deriveHistory';
import type { EnrichedLocalStory, WalkingAdventure } from '../data/localStories';
import type { MapLandmark } from '../data/mapData';
import type {
  ChecklistItem,
  GalleryItem,
  ModernResidentRecord,
  ResidentRecord,
  TerraceSale,
  TimelineEvent,
} from '../data/types';

export type StoryAdventureMetadata = Pick<WalkingAdventure, 'title' | 'subtitle' | 'description'>;

export function normalizeQuery(query: string): string {
  return query.trim().toLowerCase();
}

export function matchesTimelineQuery(ev: TimelineEvent, normalizedQuery: string): boolean {
  if (!normalizedQuery) return true;
  return `${ev.year} ${ev.era} ${ev.title} ${ev.detail}`.toLowerCase().includes(normalizedQuery);
}

export function matchesResidentQuery(r: ResidentRecord, normalizedQuery: string): boolean {
  if (!normalizedQuery) return true;
  return `${r.oldNo} ${r.name} ${r.dates} ${r.tradeOrRole} ${r.biography} ${r.highlight ?? ''}`
    .toLowerCase()
    .includes(normalizedQuery);
}

export function matchesModernResidentQuery(
  r: ModernResidentRecord,
  normalizedQuery: string
): boolean {
  if (!normalizedQuery) return true;
  return `${r.modernHouseNo} Leek Road Bay ${r.bayIndexFromRiver} ${r.addressAsRecorded ?? ''} ${r.parish ?? ''} ${r.name} ${r.dates} ${r.tradeOrRole} ${r.biography} ${r.highlight ?? ''} post-1950s`
    .toLowerCase()
    .includes(normalizedQuery);
}

export function matchesSaleQuery(row: TerraceSale, normalizedQuery: string): boolean {
  if (!normalizedQuery) return true;
  return `${row.houseNo} ${row.area} ${row.epc} ${row.epcStatus ?? ''} ${row.epcValidUntil ?? ''} ${row.earliest} ${row.latest} ${row.notes}`
    .toLowerCase()
    .includes(normalizedQuery);
}

export function matchesGalleryQuery(item: GalleryItem, normalizedQuery: string): boolean {
  if (!normalizedQuery) return true;
  return `${item.caption} ${item.alt} ${item.category} ${item.source} ${item.date} ${item.creator ?? ''} ${item.license} ${item.archiveRef ?? ''} ${item.file}`
    .toLowerCase()
    .includes(normalizedQuery);
}

export function matchesLandmarkQuery(landmark: MapLandmark, normalizedQuery: string): boolean {
  if (!normalizedQuery) return true;
  return `${landmark.title} ${landmark.shortTitle} ${landmark.category} ${landmark.gridRef} ${landmark.era} ${landmark.summary}`
    .toLowerCase()
    .includes(normalizedQuery);
}

export function matchesChecklistQuery(item: ChecklistItem, normalizedQuery: string): boolean {
  if (!normalizedQuery) return true;
  return `${item.priority} ${item.title} ${item.reference} ${item.detail}`
    .toLowerCase()
    .includes(normalizedQuery);
}

export function matchesUnconfirmedLeadQuery(
  lead: UnconfirmedLeadItem,
  normalizedQuery: string
): boolean {
  if (!normalizedQuery) return true;
  return `${lead.title} ${lead.oldNo ?? ''} ${lead.parish} ${lead.repositoryCode} ${lead.archiveReference} ${lead.sourceCitation} ${lead.summary} ${lead.notes ?? ''}`
    .toLowerCase()
    .includes(normalizedQuery);
}

export function matchesFollowUpTaskQuery(task: FollowUpTask, normalizedQuery: string): boolean {
  if (!normalizedQuery) return true;
  return `${task.subject} ${task.relatedOldNo ?? ''} ${task.repositoryCode} ${task.archiveReference} ${task.sourceCitation} ${task.notes}`
    .toLowerCase()
    .includes(normalizedQuery);
}

export function matchesStoryQuery(
  story: EnrichedLocalStory,
  normalizedQuery: string,
  adventure?: StoryAdventureMetadata
): boolean {
  if (!normalizedQuery) return true;
  return `${story.title} ${story.era} ${story.hook} ${story.paragraphs.join(' ')} ${story.spotToday} ${story.didYouKnow} ${story.landmark.title} ${adventure?.title ?? ''} ${adventure?.subtitle ?? ''} ${adventure?.description ?? ''}`
    .toLowerCase()
    .includes(normalizedQuery);
}
