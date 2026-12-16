import type { ChecklistItem, SoldPriceRecord, TerraceSale } from '../data/types';
import { computePricePerSqm } from './priceParsers';

/**
 * RFC 4180 CSV serialization with spreadsheet formula neutralization,
 * pretty JSON formatting, and browser Blob download with URL cleanup.
 */

const FORMULA_TRIGGER_RE = /^[=+\-@\t\r]/;

export function sanitizeCsvCell(value: unknown): string {
  const raw = value == null ? '' : String(value);
  const safe = FORMULA_TRIGGER_RE.test(raw) ? `'${raw}` : raw;
  if (/[",\r\n]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function toCsv(headers: readonly string[], rows: readonly (readonly unknown[])[]): string {
  const lines: string[] = [headers.map(sanitizeCsvCell).join(',')];
  for (const row of rows) {
    lines.push(row.map(sanitizeCsvCell).join(','));
  }
  return `${lines.join('\r\n')}\r\n`;
}

export function toPrettyJson(data: unknown): string {
  return `${JSON.stringify(data, null, 2)}\n`;
}

export function buildPricesCsv(sales: readonly TerraceSale[]): string {
  const headers = [
    'House No.',
    'Floor Area & EPC',
    'EPC Status',
    'EPC Valid Until',
    'Earliest Sale',
    'Latest Sale',
    'Price per m² (£/m²)',
    'Notes',
  ];
  const rows = sales.map((row) => {
    const perSqm = computePricePerSqm(row.latest, row.area);
    return [
      row.houseNo,
      row.area,
      row.epcStatus,
      row.epcValidUntil ?? '',
      row.earliest,
      row.latest,
      perSqm !== null ? Math.round(perSqm) : '',
      row.notes,
    ];
  });
  return toCsv(headers, rows);
}

export function buildPricesJson(
  sales962: readonly SoldPriceRecord[],
  terraceSales: readonly TerraceSale[]
): string {
  return toPrettyJson({
    exportedAt: new Date().toISOString(),
    property: '962 Leek Road, Bucknall, Stoke-on-Trent, ST1 6AT',
    soldPrices962: sales962,
    terraceSales: terraceSales.map((row) => ({
      ...row,
      pricePerSqmGbp: (() => {
        const val = computePricePerSqm(row.latest, row.area);
        return val !== null ? Math.round(val) : null;
      })(),
    })),
  });
}

export function buildChecklistCsv(
  items: readonly ChecklistItem[],
  doneIds: readonly string[],
  notes: Readonly<Record<string, string>>
): string {
  const doneSet = new Set(doneIds);
  const headers = [
    'ID',
    'Status',
    'Priority',
    'Title',
    'Reference / What to Request',
    'Detail',
    'Research Notes',
  ];
  const rows = items.map((item) => {
    const status =
      item.repositoryStatus === 'verified'
        ? 'Verified in repository'
        : doneSet.has(item.id)
          ? 'Completed'
          : 'Remaining';
    return [
      item.id,
      status,
      item.priority,
      item.title,
      item.reference,
      item.detail,
      notes[item.id] ?? '',
    ];
  });
  return toCsv(headers, rows);
}

export function buildChecklistJson(
  items: readonly ChecklistItem[],
  doneIds: readonly string[],
  notes: Readonly<Record<string, string>>
): string {
  const doneSet = new Set(doneIds);
  return toPrettyJson({
    version: 2,
    exportedAt: new Date().toISOString(),
    doneIds: [...doneIds],
    notes: { ...notes },
    items: items.map((item) => ({
      id: item.id,
      priority: item.priority,
      title: item.title,
      reference: item.reference,
      detail: item.detail,
      repositoryStatus: item.repositoryStatus ?? 'pending',
      completed: item.repositoryStatus === 'verified' || doneSet.has(item.id),
      note: notes[item.id] ?? '',
    })),
  });
}

export function downloadTextFile(
  filename: string,
  content: string,
  mimeType = 'text/plain;charset=utf-8'
): boolean {
  if (
    typeof document === 'undefined' ||
    typeof URL === 'undefined' ||
    typeof URL.createObjectURL !== 'function'
  ) {
    return false;
  }

  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  if (typeof URL.revokeObjectURL === 'function') {
    URL.revokeObjectURL(url);
  }
  return true;
}
