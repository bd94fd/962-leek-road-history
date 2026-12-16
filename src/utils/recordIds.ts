export function getTimelineRecordId(year: string, title: string): string {
  return `timeline-${year}-${title}`;
}

export function getResidentRecordId(oldNo: string, name: string): string {
  return `resident-${oldNo}-${name}`;
}

export function getPriceRecordId(houseNo: string): string {
  return `price-${houseNo}`;
}

export function getChecklistRecordId(id: string): string {
  return `checklist-${id}`;
}

export function getOverviewFactId(label: string): string {
  return `overview-fact-${label}`;
}

export function getOverviewAuditId(premise: string): string {
  return `overview-audit-${premise}`;
}

export function getOverviewContextId(id: string): string {
  return `overview-context-${id}`;
}

export function getOverviewVideoId(url: string): string {
  return `overview-video-${url}`;
}

export function getTerraceBayRecordId(displayLabel: string): string {
  return `terrace-bay-${displayLabel}`;
}

export const TERRACE_PASSAGE_RECORD_ID = 'terrace-central-passage';

export function getStoryRecordId(id: string): string {
  return `story-${id}`;
}
