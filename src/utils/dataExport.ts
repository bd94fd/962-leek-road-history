import type { SourceRecord } from '../data/sources';
import type {
  ChecklistItem,
  ComparisonPair,
  GalleryItem,
  SoldPriceRecord,
  TerraceSale,
} from '../data/types';
import { computePricePerSqm } from './priceParsers';

/**
 * RFC 4180 CSV serialization with spreadsheet formula neutralization,
 * pretty JSON formatting, BibTeX/RIS scholarly bibliography builders,
 * and browser Blob download with URL cleanup.
 */

export type ExportFormat = 'bib' | 'ris' | 'csv' | 'json';

const FORMULA_TRIGGER_RE = /^[=+\-@\t\r]/;

function sanitizeCsvCell(value: unknown): string {
  const raw = value == null ? '' : String(value);
  const safe = FORMULA_TRIGGER_RE.test(raw) ? `'${raw}` : raw;
  if (/[",\r\n]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

function toCsv(headers: readonly string[], rows: readonly (readonly unknown[])[]): string {
  const lines: string[] = [headers.map(sanitizeCsvCell).join(',')];
  for (const row of rows) {
    lines.push(row.map(sanitizeCsvCell).join(','));
  }
  return `${lines.join('\r\n')}\r\n`;
}

function toPrettyJson(data: unknown): string {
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

function toBibtexKey(prefix: string, rawId: string): string {
  const cleaned = rawId
    .replace(/\.[^.]+$/, '')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .toLowerCase();
  return `${prefix}_${cleaned || 'record'}`;
}

function escapeBibtexValue(value: string): string {
  return value
    .replace(/\r?\n+/g, ' ')
    .replace(/\\/g, '\\textbackslash{}')
    .replace(/([{}%&#_$])/g, '\\$1')
    .replace(/\^/g, '\\textasciicircum{}')
    .replace(/~/g, '\\textasciitilde{}')
    .trim();
}

function extractFourDigitYear(text: string | undefined): string | null {
  if (!text) return null;
  const match = text.match(/\b(1[6-9]\d{2}|20\d{2})\b/);
  return match ? match[1] : null;
}

function formatBibtexEntry(
  entryType: string,
  citeKey: string,
  fields: readonly [string, string | null | undefined][]
): string {
  const lines: string[] = [`@${entryType}{${citeKey},`];
  const present = fields.filter(
    (pair): pair is [string, string] => typeof pair[1] === 'string' && pair[1].trim().length > 0
  );
  for (let i = 0; i < present.length; i += 1) {
    const [key, value] = present[i];
    const escaped = key === 'url' ? value.trim() : escapeBibtexValue(value);
    const trailing = i < present.length - 1 ? ',' : '';
    lines.push(`  ${key} = {${escaped}}${trailing}`);
  }
  lines.push('}');
  return lines.join('\n');
}

function cleanRisLine(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

function formatRisRecord(
  typeCode: string,
  fields: readonly [string, string | null | undefined][]
): string {
  const lines: string[] = [`TY  - ${typeCode}`];
  for (const [tag, value] of fields) {
    if (typeof value === 'string' && value.trim().length > 0) {
      lines.push(`${tag}  - ${cleanRisLine(value)}`);
    }
  }
  lines.push('ER  -');
  return lines.join('\r\n');
}

export function buildSourcesCsv(sources: readonly SourceRecord[]): string {
  const headers = [
    'ID',
    'Tier',
    'Repository',
    'Title / Label',
    'Archive Reference',
    'URL',
    'Access Note',
  ];
  const rows = sources.map((src) => [
    src.id,
    src.sourceTier,
    src.repository,
    src.label,
    src.archiveRef ?? '',
    src.url ?? '',
    src.accessNote ?? '',
  ]);
  return toCsv(headers, rows);
}

export function buildSourcesJson(sources: readonly SourceRecord[]): string {
  return toPrettyJson({
    exportedAt: new Date().toISOString(),
    count: sources.length,
    sources: sources.map((src) => ({
      id: src.id,
      sourceTier: src.sourceTier,
      repository: src.repository,
      label: src.label,
      archiveRef: src.archiveRef ?? null,
      url: src.url ?? null,
      accessNote: src.accessNote ?? null,
    })),
  });
}

export function buildSourcesBibtex(sources: readonly SourceRecord[]): string {
  if (sources.length === 0) return '';
  const entries = sources.map((src) => {
    const year = extractFourDigitYear(src.archiveRef) ?? extractFourDigitYear(src.label);
    const noteParts = [
      src.archiveRef ? `Archive ref: ${src.archiveRef}` : null,
      `Source tier: ${src.sourceTier}`,
      src.accessNote ? src.accessNote : null,
    ].filter(Boolean);
    return formatBibtexEntry('misc', toBibtexKey('src', src.id), [
      ['title', src.label],
      ['author', src.repository],
      ['year', year],
      ['howpublished', src.repository],
      ['url', src.url],
      ['note', noteParts.join('. ')],
    ]);
  });
  return `${entries.join('\n\n')}\n`;
}

export function buildSourcesRis(sources: readonly SourceRecord[]): string {
  if (sources.length === 0) return '';
  const entries = sources.map((src) => {
    const year = extractFourDigitYear(src.archiveRef) ?? extractFourDigitYear(src.label);
    return formatRisRecord('MANSCPT', [
      ['ID', src.id],
      ['TI', src.label],
      ['AU', src.repository],
      ['PB', src.repository],
      ['PY', year],
      ['CN', src.archiveRef],
      ['UR', src.url],
      ['N1', src.accessNote],
      ['KW', `Source tier: ${src.sourceTier}`],
    ]);
  });
  return `${entries.join('\r\n\r\n')}\r\n`;
}

export function buildGalleryCsv(items: readonly GalleryItem[]): string {
  const headers = [
    'File',
    'Category',
    'Date',
    'Caption',
    'Creator',
    'Source',
    'Archive Reference',
    'Licence',
    'Source URL',
  ];
  const rows = items.map((item) => [
    item.file,
    item.category,
    item.date,
    item.caption,
    item.creator ?? '',
    item.source,
    item.archiveRef ?? '',
    item.license,
    item.sourceUrl ?? '',
  ]);
  return toCsv(headers, rows);
}

export function buildGalleryJson(items: readonly GalleryItem[]): string {
  return toPrettyJson({
    exportedAt: new Date().toISOString(),
    count: items.length,
    plates: items.map((item) => ({
      file: item.file,
      category: item.category,
      date: item.date,
      caption: item.caption,
      creator: item.creator ?? null,
      source: item.source,
      archiveRef: item.archiveRef ?? null,
      license: item.license,
      licenseUrl: item.licenseUrl ?? null,
      sourceUrl: item.sourceUrl ?? null,
    })),
  });
}

export function buildGalleryBibtex(items: readonly GalleryItem[]): string {
  if (items.length === 0) return '';
  const entries = items.map((item) => {
    const year = extractFourDigitYear(item.date);
    const noteParts = [
      `Category: ${item.category}`,
      item.archiveRef ? `Archive ref: ${item.archiveRef}` : null,
      `Licence: ${item.license}`,
    ].filter(Boolean);
    return formatBibtexEntry('misc', toBibtexKey('plate', item.file), [
      ['title', item.caption],
      ['author', item.creator || item.source],
      ['year', year],
      ['howpublished', item.source],
      ['url', item.sourceUrl],
      ['note', noteParts.join('. ')],
    ]);
  });
  return `${entries.join('\n\n')}\n`;
}

export function buildGalleryRis(items: readonly GalleryItem[]): string {
  if (items.length === 0) return '';
  const entries = items.map((item) => {
    const year = extractFourDigitYear(item.date);
    return formatRisRecord('FIGURE', [
      ['ID', item.file],
      ['TI', item.caption],
      ['AU', item.creator || item.source],
      ['PB', item.source],
      ['PY', year],
      ['DA', item.date],
      ['CN', item.archiveRef],
      ['UR', item.sourceUrl],
      ['N1', `Category: ${item.category}; Licence: ${item.license}`],
    ]);
  });
  return `${entries.join('\r\n\r\n')}\r\n`;
}

export interface CollectionExportInput {
  plates: readonly GalleryItem[];
  comparisons: readonly ComparisonPair[];
  sources: readonly SourceRecord[];
}

export function buildCollectionExport(input: CollectionExportInput, format: ExportFormat): string {
  const { plates, comparisons, sources } = input;

  if (format === 'json') {
    return toPrettyJson({
      exportedAt: new Date().toISOString(),
      counts: {
        total: plates.length + comparisons.length + sources.length,
        plates: plates.length,
        comparisons: comparisons.length,
        sources: sources.length,
      },
      plates: plates.map((item) => ({
        file: item.file,
        category: item.category,
        date: item.date,
        caption: item.caption,
        creator: item.creator ?? null,
        source: item.source,
        archiveRef: item.archiveRef ?? null,
        license: item.license,
        sourceUrl: item.sourceUrl ?? null,
      })),
      comparisons: comparisons.map((pair) => ({
        id: pair.id,
        title: pair.title,
        location: pair.location,
        beforeLabel: pair.beforeLabel,
        beforeFile: pair.beforeFile,
        afterLabel: pair.afterLabel,
        afterFile: pair.afterFile,
        notes: pair.notes,
      })),
      sources: sources.map((src) => ({
        id: src.id,
        sourceTier: src.sourceTier,
        repository: src.repository,
        label: src.label,
        archiveRef: src.archiveRef ?? null,
        url: src.url ?? null,
        accessNote: src.accessNote ?? null,
      })),
    });
  }

  if (format === 'csv') {
    const headers = [
      'Record Type',
      'ID / File',
      'Title / Caption',
      'Date / Era',
      'Repository / Location',
      'Archive Reference / Details',
      'URL',
    ];
    const rows: unknown[][] = [];
    for (const item of plates) {
      rows.push([
        'Gallery Plate',
        item.file,
        item.caption,
        item.date,
        item.source,
        item.archiveRef ?? item.license,
        item.sourceUrl ?? '',
      ]);
    }
    for (const pair of comparisons) {
      rows.push([
        'Then & Now Comparison',
        pair.id,
        pair.title,
        `${pair.beforeLabel} vs ${pair.afterLabel}`,
        pair.location,
        pair.notes,
        '',
      ]);
    }
    for (const src of sources) {
      rows.push([
        `Bibliography (${src.sourceTier})`,
        src.id,
        src.label,
        '',
        src.repository,
        src.archiveRef ?? src.accessNote ?? '',
        src.url ?? '',
      ]);
    }
    return toCsv(headers, rows);
  }

  if (format === 'bib') {
    const blocks: string[] = [];
    const platesBib = buildGalleryBibtex(plates).trim();
    if (platesBib) blocks.push(platesBib);
    for (const pair of comparisons) {
      const year = extractFourDigitYear(pair.beforeLabel) ?? extractFourDigitYear(pair.afterLabel);
      blocks.push(
        formatBibtexEntry('misc', toBibtexKey('compare', pair.id), [
          ['title', `${pair.title} (${pair.beforeLabel} vs ${pair.afterLabel})`],
          ['howpublished', '962 Leek Road & Bucknall Local History Archive'],
          ['year', year],
          ['note', `${pair.location}. ${pair.notes}`],
        ])
      );
    }
    const sourcesBib = buildSourcesBibtex(sources).trim();
    if (sourcesBib) blocks.push(sourcesBib);
    return blocks.length > 0 ? `${blocks.join('\n\n')}\n` : '';
  }

  // RIS
  const blocks: string[] = [];
  const platesRis = buildGalleryRis(plates).trim();
  if (platesRis) blocks.push(platesRis);
  for (const pair of comparisons) {
    const year = extractFourDigitYear(pair.beforeLabel) ?? extractFourDigitYear(pair.afterLabel);
    blocks.push(
      formatRisRecord('FIGURE', [
        ['ID', pair.id],
        ['TI', `${pair.title} (${pair.beforeLabel} vs ${pair.afterLabel})`],
        ['PB', '962 Leek Road & Bucknall Local History Archive'],
        ['PY', year],
        ['CY', pair.location],
        ['N1', pair.notes],
      ])
    );
  }
  const sourcesRis = buildSourcesRis(sources).trim();
  if (sourcesRis) blocks.push(sourcesRis);
  return blocks.length > 0 ? `${blocks.join('\r\n\r\n')}\r\n` : '';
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
    setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 60_000);
  }
  return true;
}
