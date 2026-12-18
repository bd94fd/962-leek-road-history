import { CHECKLIST } from '../data/checklistData';
import { GALLERY_ITEMS } from '../data/galleryData';
import { ENRICHED_LOCAL_STORIES } from '../data/localStories';
import { MAP_LANDMARKS } from '../data/mapData';
import { AUDIT_CORRECTIONS, KEY_FACTS, VIDEOS } from '../data/overviewData';
import { SOLD_PRICES_962, TERRACE_EPC_ONLY, TERRACE_SALES } from '../data/pricesData';
import { MODERN_RESIDENTS, RESIDENTS } from '../data/residentsData';
import type { SourceId } from '../data/sources';
import { TIMELINE } from '../data/timelineData';
import type { TabId } from './hashState';
import {
  getChecklistRecordId,
  getEpcOnlyRecordId,
  getOverviewAuditId,
  getOverviewFactId,
  getOverviewVideoId,
  getPriceRecordId,
  getResidentRecordId,
  getSoldPrice962RecordId,
  getTimelineRecordId,
} from './recordIds';

export interface SourceBacklink {
  id: string;
  label: string;
  section: string;
  tab: TabId;
  item?: string | null;
  storyId?: string | null;
  img?: string | null;
}

let cachedIndex: ReadonlyMap<string, readonly SourceBacklink[]> | null = null;

function buildSourceBacklinkIndex(): ReadonlyMap<string, readonly SourceBacklink[]> {
  const map = new Map<string, SourceBacklink[]>();
  const seen = new Map<string, Set<string>>();

  const add = (sourceId: SourceId, link: SourceBacklink) => {
    let seenSet = seen.get(sourceId);
    if (!seenSet) {
      seenSet = new Set<string>();
      seen.set(sourceId, seenSet);
    }
    if (seenSet.has(link.id)) return;
    seenSet.add(link.id);

    const list = map.get(sourceId);
    if (list) {
      list.push(link);
    } else {
      map.set(sourceId, [link]);
    }
  };

  for (const ev of TIMELINE) {
    const item = getTimelineRecordId(ev.id);
    for (const sid of ev.sourceIds) {
      add(sid, {
        id: item,
        label: `${ev.year} · ${ev.title}`,
        section: 'Timeline',
        tab: 'timeline',
        item,
      });
    }
  }

  for (const r of RESIDENTS) {
    const item = getResidentRecordId(r.oldNo, r.name);
    for (const sid of r.sourceIds) {
      add(sid, {
        id: item,
        label: `${r.oldNo} Trent Terrace · ${r.name}`,
        section: 'Residents',
        tab: 'residents',
        item,
      });
    }
  }

  for (const r of MODERN_RESIDENTS) {
    const item = getResidentRecordId(`${r.modernHouseNo} Leek Road`, r.name);
    for (const sid of r.sourceIds) {
      add(sid, {
        id: item,
        label: `${r.modernHouseNo} Leek Rd · ${r.name}`,
        section: 'Residents',
        tab: 'residents',
        item,
      });
    }
  }

  for (const sale of SOLD_PRICES_962) {
    const item = getSoldPrice962RecordId(sale.date);
    for (const sid of sale.sourceIds) {
      add(sid, {
        id: item,
        label: `962 Sale (${sale.date})`,
        section: 'Prices',
        tab: 'prices',
        item,
      });
    }
  }

  for (const row of TERRACE_SALES) {
    const item = getPriceRecordId(row.houseNo);
    for (const sid of row.sourceIds) {
      add(sid, {
        id: item,
        label: `No. ${row.houseNo} Sale`,
        section: 'Prices',
        tab: 'prices',
        item,
      });
    }
  }

  for (const epc of TERRACE_EPC_ONLY) {
    const item = getEpcOnlyRecordId(epc.houseNo);
    for (const sid of epc.sourceIds) {
      add(sid, {
        id: item,
        label: `No. ${epc.houseNo} EPC`,
        section: 'Prices',
        tab: 'prices',
        item,
      });
    }
  }

  for (const fact of KEY_FACTS) {
    const item = getOverviewFactId(fact.label);
    for (const sid of fact.sourceIds) {
      add(sid, {
        id: item,
        label: fact.label,
        section: 'Overview',
        tab: 'overview',
        item,
      });
    }
  }

  for (const audit of AUDIT_CORRECTIONS) {
    const item = getOverviewAuditId(audit.premise);
    for (const sid of audit.sourceIds) {
      add(sid, {
        id: item,
        label: `Audit: ${audit.premise}`,
        section: 'Overview',
        tab: 'overview',
        item,
      });
    }
  }

  for (const video of VIDEOS) {
    const item = getOverviewVideoId(video.url);
    for (const sid of video.sourceIds) {
      add(sid, {
        id: item,
        label: video.title,
        section: 'Overview',
        tab: 'overview',
        item,
      });
    }
  }

  for (const task of CHECKLIST) {
    const item = getChecklistRecordId(task.id);
    for (const sid of task.sourceIds) {
      add(sid, {
        id: item,
        label: task.title,
        section: 'Checklist',
        tab: 'checklist',
        item,
      });
    }
  }

  for (const story of ENRICHED_LOCAL_STORIES) {
    for (const sid of story.sourceIds) {
      add(sid, {
        id: `story-${story.id}`,
        label: story.title,
        section: 'Story',
        tab: 'explore',
        storyId: story.id,
      });
    }
  }

  for (const landmark of MAP_LANDMARKS) {
    for (const sid of landmark.sourceIds) {
      add(sid, {
        id: `map-${landmark.id}`,
        label: landmark.shortTitle,
        section: 'Map',
        tab: 'map',
        item: landmark.id,
      });
    }
  }

  for (const plate of GALLERY_ITEMS) {
    if (!plate.sourceId) continue;
    add(plate.sourceId, {
      id: `gallery-${plate.file}`,
      label: `${plate.date} · ${plate.caption}`,
      section: 'Gallery',
      tab: 'gallery',
      img: plate.file,
    });
  }

  cachedIndex = map;
  return map;
}

export function getSourceBacklinkIndex(): ReadonlyMap<string, readonly SourceBacklink[]> {
  return cachedIndex ?? buildSourceBacklinkIndex();
}
