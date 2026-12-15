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
