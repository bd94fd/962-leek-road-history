export function getTimelineRecordId(id: string): string {
  return `timeline-${id}`;
}

export function getResidentRecordId(oldNo: string, name: string): string {
  return `resident-${oldNo}-${name}`;
}

export function getPriceRecordId(houseNo: string): string {
  return `price-${houseNo}`;
}

export function getSoldPrice962RecordId(date: string): string {
  return `price-962-${date
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')}`;
}

export function getEpcOnlyRecordId(houseNo: string): string {
  return `price-epc-${houseNo}`;
}

export function getChecklistRecordId(id: string): string {
  return `checklist-${id}`;
}

export function getLeadRecordId(id: string): string {
  return `lead-${id}`;
}

export function getFollowUpRecordId(id: string): string {
  return `followup-${id}`;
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

export function getSourceRecordId(id: string): string {
  return `source-${id}`;
}

export function getExcludedHomonymRecordId(name: string): string {
  return `homonym-${name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')}`;
}

export function getSecondaryLeadRecordId(id: string): string {
  return `secondary-lead-${id}`;
}
