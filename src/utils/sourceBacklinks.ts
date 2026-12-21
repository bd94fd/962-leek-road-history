import { CHECKLIST, FOLLOW_UP_TASKS, UNCONFIRMED_LEADS } from '../data/checklistData';
import { COMPARISON_PAIRS } from '../data/comparisonPairs';
import { deriveArchiveSlots } from '../data/deriveHistory';
import { GALLERY_ITEMS } from '../data/galleryData';
import { ENRICHED_LOCAL_STORIES } from '../data/localStories';
import {
  BGS_BOREHOLES,
  GUIDED_TOURS,
  HISTORIC_AERIAL_VIEWS,
  MAP_LANDMARKS,
  STATUTORY_HERITAGE_RECORDS,
} from '../data/mapData';
import { AUDIT_CORRECTIONS, GEOLOGY_SOURCE_IDS, KEY_FACTS, VIDEOS } from '../data/overviewData';
import { SOLD_PRICES_962, TERRACE_EPC_ONLY, TERRACE_SALES } from '../data/pricesData';
import { MODERN_RESIDENTS, RESIDENTS } from '../data/residentsData';
import type { SourceId } from '../data/sources';
import { TIMELINE } from '../data/timelineData';
import type { TabId } from './hashState';
import {
  getChecklistRecordId,
  getEpcOnlyRecordId,
  getFollowUpRecordId,
  getLeadRecordId,
  getOverviewAuditId,
  getOverviewContextId,
  getOverviewFactId,
  getOverviewVideoId,
  getPriceRecordId,
  getResidentRecordId,
  getSoldPrice962RecordId,
  getSourceRecordId,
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
  comparePairId?: string | null;
  tourId?: string | null;
  tourStep?: number | null;
  q?: string | null;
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

  for (const tour of GUIDED_TOURS) {
    for (const stop of tour.stops) {
      for (const sid of stop.sourceIds) {
        add(sid, {
          id: `guided-tour-${tour.id}-${stop.id}`,
          label: `${tour.shortTitle} · Stop ${stop.stepNumber}: ${stop.shortTitle}`,
          section: 'Guided Tour',
          tab: 'map',
          tourId: tour.id,
          tourStep: stop.stepNumber,
        });
      }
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

  for (const rec of STATUTORY_HERITAGE_RECORDS) {
    const item = `statutory-heritage-${rec.id}`;
    add(rec.sourceId, {
      id: item,
      label: `${rec.name} (${rec.reference})`,
      section: 'Map',
      tab: 'map',
      item,
    });
  }

  for (const bh of BGS_BOREHOLES) {
    const item = `bgs-borehole-${bh.id}`;
    add(bh.sourceId, {
      id: item,
      label: `BGS Borehole ${bh.id}`,
      section: 'Map',
      tab: 'map',
      item,
    });
  }

  for (const view of HISTORIC_AERIAL_VIEWS) {
    const item = `map-aerial-${view.id}`;
    add(view.sourceId, {
      id: item,
      label: `${view.year} Aerial · ${view.title}`,
      section: 'Map',
      tab: 'map',
      item,
    });
  }

  const floodPlanningItem = getOverviewContextId('flood-planning');
  for (const sid of GEOLOGY_SOURCE_IDS) {
    add(sid, {
      id: floodPlanningItem,
      label: 'Geology, Mining & Flood Context',
      section: 'Overview',
      tab: 'overview',
      item: floodPlanningItem,
    });
  }

  for (const task of FOLLOW_UP_TASKS) {
    const item = getFollowUpRecordId(task.id);
    for (const sid of task.sourceIds) {
      add(sid, {
        id: item,
        label: task.subject,
        section: 'Checklist',
        tab: 'checklist',
        item,
      });
    }
  }

  for (const lead of UNCONFIRMED_LEADS) {
    const item = getLeadRecordId(lead.id);
    for (const sid of lead.sourceIds) {
      add(sid, {
        id: item,
        label: lead.title,
        section: 'Checklist',
        tab: 'checklist',
        item,
      });
    }
  }

  for (const pair of COMPARISON_PAIRS) {
    for (const sid of pair.sourceIds) {
      add(sid, {
        id: `compare-${pair.id}`,
        label: pair.title,
        section: 'Compare',
        tab: 'gallery',
        comparePairId: pair.id,
      });
    }
  }

  for (const rec of deriveArchiveSlots()) {
    if (rec.sourceIds.length <= 1) continue;
    for (const sid of rec.sourceIds) {
      add(sid, {
        id: `archive-slot-${rec.id}`,
        label: `${rec.repositoryCode} · ${rec.archiveReference}`,
        section: 'Archive',
        tab: 'sources',
        item: getSourceRecordId(sid),
        q: `archive-slot:${rec.id}`,
      });
    }
  }

  cachedIndex = map;
  return map;
}

export function getSourceBacklinkIndex(): ReadonlyMap<string, readonly SourceBacklink[]> {
  return cachedIndex ?? buildSourceBacklinkIndex();
}
