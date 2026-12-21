import type { SourceRecord } from '../data/sources';
import type { ComparisonPair, GalleryItem } from '../data/types';

export const ARCHIVE_SITE_TITLE = '962 Leek Road & Bucknall Local History Archive';

export interface ArchivedCopyMeta {
  url: string;
  capturedAt: string;
}

export function extractFourDigitYear(text: string | undefined): string | null {
  if (!text) return null;
  const match = text.match(/\b(1[6-9]\d{2}|20\d{2})\b/);
  return match ? match[1] : null;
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

export function cleanRisLine(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

function formatBibtexEntry(
  entryType: string,
  citeKey: string,
  fields: readonly [string, string | null | undefined][]
): string {
  const present = fields.filter(
    (pair): pair is [string, string] => typeof pair[1] === 'string' && pair[1].trim().length > 0
  );
  const lines: string[] = [`@${entryType}{${citeKey},`];
  for (let i = 0; i < present.length; i += 1) {
    const [key, value] = present[i];
    const formatted = key === 'url' ? value.trim() : escapeBibtexValue(value);
    const trailing = i < present.length - 1 ? ',' : '';
    lines.push(`  ${key} = {${formatted}}${trailing}`);
  }
  lines.push('}');
  return lines.join('\n');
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

interface SharedRecordOpts {
  itemNote?: string;
  itemTags?: readonly string[];
  packTitle?: string;
}

export function formatSourceBibtexRecord(
  source: SourceRecord,
  opts: SharedRecordOpts & {
    effectiveUrl?: string | null;
    archivedCopy?: ArchivedCopyMeta | null;
  } = {}
): string {
  const year = extractFourDigitYear(source.archiveRef) ?? extractFourDigitYear(source.label);
  const effectiveUrl = opts.effectiveUrl?.trim() || source.url?.trim() || null;
  const archivedCopy = opts.archivedCopy ?? null;
  const itemNote = opts.itemNote?.trim() || '';
  const itemTags = opts.itemTags ?? [];
  const noteParts = [
    source.archiveRef ? `Archive ref: ${source.archiveRef}` : null,
    `Source tier: ${source.sourceTier}`,
    source.accessNote ? source.accessNote : null,
    archivedCopy ? `Archived copy (${archivedCopy.capturedAt}): ${archivedCopy.url}` : null,
    itemNote ? `Research note: ${itemNote}` : null,
  ].filter(Boolean);
  return formatBibtexEntry('misc', toBibtexKey('src', source.id), [
    ['title', source.label],
    ['author', source.repository],
    ['year', year],
    ['howpublished', source.repository],
    ['url', effectiveUrl],
    ['note', noteParts.join('. ')],
    ['keywords', itemTags.length > 0 ? itemTags.join(', ') : null],
  ]);
}

export function formatSourceRisRecord(
  source: SourceRecord,
  opts: SharedRecordOpts & {
    effectiveUrl?: string | null;
    archivedCopy?: ArchivedCopyMeta | null;
  } = {}
): string {
  const year = extractFourDigitYear(source.archiveRef) ?? extractFourDigitYear(source.label);
  const effectiveUrl = opts.effectiveUrl?.trim() || source.url?.trim() || null;
  const archivedCopy = opts.archivedCopy ?? null;
  const itemNote = opts.itemNote?.trim() || '';
  const packTitle = opts.packTitle?.trim() || '';
  const itemTags = opts.itemTags ?? [];
  const fields: [string, string | null | undefined][] = [
    ['ID', source.id],
    ['TI', source.label],
    ['AU', source.repository],
    ['PB', source.repository],
    ['PY', year],
    ['CN', source.archiveRef],
    ['UR', effectiveUrl],
    ['L2', archivedCopy?.url ?? null],
    ['N1', source.accessNote],
    ['N1', itemNote || null],
    ['N1', packTitle ? `Research Pack: ${packTitle}` : null],
    ['KW', `Source tier: ${source.sourceTier}`],
  ];
  for (const tag of itemTags) {
    fields.push(['KW', tag]);
  }
  return formatRisRecord('MANSCPT', fields);
}

export function formatGalleryBibtexRecord(
  item: GalleryItem,
  opts: SharedRecordOpts & { effectiveUrl?: string | null } = {}
): string {
  const year = extractFourDigitYear(item.date);
  const effectiveUrl = opts.effectiveUrl?.trim() || item.sourceUrl?.trim() || null;
  const itemNote = opts.itemNote?.trim() || '';
  const itemTags = opts.itemTags ?? [];
  const noteParts = [
    `Category: ${item.category}`,
    item.archiveRef ? `Archive ref: ${item.archiveRef}` : null,
    `Licence: ${item.license}`,
    itemNote ? `Research note: ${itemNote}` : null,
  ].filter(Boolean);
  return formatBibtexEntry('misc', toBibtexKey('plate', item.file), [
    ['title', item.caption],
    ['author', item.creator || item.source],
    ['year', year],
    ['howpublished', item.source],
    ['url', effectiveUrl],
    ['note', noteParts.join('. ')],
    ['keywords', itemTags.length > 0 ? itemTags.join(', ') : null],
  ]);
}

export function formatGalleryRisRecord(
  item: GalleryItem,
  opts: SharedRecordOpts & { effectiveUrl?: string | null } = {}
): string {
  const year = extractFourDigitYear(item.date);
  const effectiveUrl = opts.effectiveUrl?.trim() || item.sourceUrl?.trim() || null;
  const itemNote = opts.itemNote?.trim() || '';
  const packTitle = opts.packTitle?.trim() || '';
  const itemTags = opts.itemTags ?? [];
  const fields: [string, string | null | undefined][] = [
    ['ID', item.file],
    ['TI', item.caption],
    ['AU', item.creator || item.source],
    ['PB', item.source],
    ['PY', year],
    ['DA', item.date],
    ['CN', item.archiveRef],
    ['UR', effectiveUrl],
    ['N1', `Category: ${item.category}; Licence: ${item.license}`],
    ['N1', itemNote || null],
    ['N1', packTitle ? `Research Pack: ${packTitle}` : null],
  ];
  for (const tag of itemTags) {
    fields.push(['KW', tag]);
  }
  return formatRisRecord('FIGURE', fields);
}

export function formatComparisonBibtexRecord(
  pair: ComparisonPair,
  opts: SharedRecordOpts & { permalink: string }
): string {
  const year = extractFourDigitYear(pair.beforeLabel) ?? extractFourDigitYear(pair.afterLabel);
  const itemNote = opts.itemNote?.trim() || '';
  const itemTags = opts.itemTags ?? [];
  const noteParts = [
    pair.location ? `${pair.location}. ${pair.notes}` : pair.notes,
    itemNote ? `Research note: ${itemNote}` : null,
  ].filter(Boolean);
  return formatBibtexEntry('misc', toBibtexKey('cmp', pair.id), [
    ['title', `${pair.title} (${pair.beforeLabel} vs ${pair.afterLabel})`],
    ['author', ARCHIVE_SITE_TITLE],
    ['year', year],
    ['howpublished', ARCHIVE_SITE_TITLE],
    ['url', opts.permalink],
    ['note', noteParts.join(' ')],
    ['keywords', itemTags.length > 0 ? itemTags.join(', ') : null],
  ]);
}

export function formatComparisonRisRecord(
  pair: ComparisonPair,
  opts: SharedRecordOpts & { permalink: string }
): string {
  const year = extractFourDigitYear(pair.beforeLabel) ?? extractFourDigitYear(pair.afterLabel);
  const itemNote = opts.itemNote?.trim() || '';
  const packTitle = opts.packTitle?.trim() || '';
  const itemTags = opts.itemTags ?? [];
  const fields: [string, string | null | undefined][] = [
    ['ID', pair.id],
    ['TI', `${pair.title} (${pair.beforeLabel} vs ${pair.afterLabel})`],
    ['AU', ARCHIVE_SITE_TITLE],
    ['PB', ARCHIVE_SITE_TITLE],
    ['PY', year],
    ['CY', pair.location],
    ['UR', opts.permalink],
    ['N1', pair.notes],
    ['N1', itemNote || null],
    ['N1', packTitle ? `Research Pack: ${packTitle}` : null],
  ];
  for (const tag of itemTags) {
    fields.push(['KW', tag]);
  }
  return formatRisRecord('FIGURE', fields);
}

export function formatStoryBibtexRecord(
  story: { id: string; title: string; era: string; hook?: string },
  opts: SharedRecordOpts & { permalink: string }
): string {
  const year = extractFourDigitYear(story.era);
  const itemNote = opts.itemNote?.trim() || '';
  const itemTags = opts.itemTags ?? [];
  const noteParts = [
    story.hook ? `${story.era}. ${story.hook}` : story.era,
    itemNote ? `Research note: ${itemNote}` : null,
  ].filter(Boolean);
  return formatBibtexEntry('misc', toBibtexKey('story', story.id), [
    ['title', story.title],
    ['author', ARCHIVE_SITE_TITLE],
    ['year', year],
    ['howpublished', ARCHIVE_SITE_TITLE],
    ['url', opts.permalink],
    ['note', noteParts.join(' ')],
    ['keywords', itemTags.length > 0 ? itemTags.join(', ') : null],
  ]);
}

export function formatStoryRisRecord(
  story: { id: string; title: string; era: string; hook?: string },
  opts: SharedRecordOpts & { permalink: string }
): string {
  const year = extractFourDigitYear(story.era);
  const itemNote = opts.itemNote?.trim() || '';
  const packTitle = opts.packTitle?.trim() || '';
  const itemTags = opts.itemTags ?? [];
  const fields: [string, string | null | undefined][] = [
    ['ID', story.id],
    ['TI', story.title],
    ['AU', ARCHIVE_SITE_TITLE],
    ['PB', ARCHIVE_SITE_TITLE],
    ['PY', year],
    ['UR', opts.permalink],
    ['N1', story.hook ? `${story.era}. ${story.hook}` : story.era],
    ['N1', itemNote || null],
    ['N1', packTitle ? `Research Pack: ${packTitle}` : null],
  ];
  for (const tag of itemTags) {
    fields.push(['KW', tag]);
  }
  return formatRisRecord('ELEC', fields);
}

export function formatLandmarkBibtexRecord(
  landmark: {
    id: string;
    title: string;
    era: string;
    gridRef: string;
    lat: number;
    lon: number;
    summary?: string;
  },
  opts: SharedRecordOpts & { permalink: string }
): string {
  const year = extractFourDigitYear(landmark.era);
  const itemNote = opts.itemNote?.trim() || '';
  const itemTags = opts.itemTags ?? [];
  const coordLabel = `OS Grid ${landmark.gridRef} (${landmark.lat.toFixed(5)}, ${landmark.lon.toFixed(5)})`;
  const noteParts = [
    landmark.summary ? `${coordLabel}. ${landmark.summary}` : coordLabel,
    itemNote ? `Research note: ${itemNote}` : null,
  ].filter(Boolean);
  return formatBibtexEntry('misc', toBibtexKey('landmark', landmark.id), [
    ['title', landmark.title],
    ['author', ARCHIVE_SITE_TITLE],
    ['year', year],
    ['howpublished', ARCHIVE_SITE_TITLE],
    ['url', opts.permalink],
    ['note', noteParts.join(' ')],
    ['keywords', itemTags.length > 0 ? itemTags.join(', ') : null],
  ]);
}

export function formatLandmarkRisRecord(
  landmark: {
    id: string;
    title: string;
    era: string;
    gridRef: string;
    lat: number;
    lon: number;
    summary?: string;
  },
  opts: SharedRecordOpts & { permalink: string }
): string {
  const year = extractFourDigitYear(landmark.era);
  const itemNote = opts.itemNote?.trim() || '';
  const packTitle = opts.packTitle?.trim() || '';
  const itemTags = opts.itemTags ?? [];
  const coordLabel = `OS Grid ${landmark.gridRef} (${landmark.lat.toFixed(5)}, ${landmark.lon.toFixed(5)})`;
  const fields: [string, string | null | undefined][] = [
    ['ID', landmark.id],
    ['TI', landmark.title],
    ['AU', ARCHIVE_SITE_TITLE],
    ['PB', ARCHIVE_SITE_TITLE],
    ['PY', year],
    ['CY', coordLabel],
    ['UR', opts.permalink],
    ['N1', landmark.summary ?? coordLabel],
    ['N1', itemNote || null],
    ['N1', packTitle ? `Research Pack: ${packTitle}` : null],
  ];
  for (const tag of itemTags) {
    fields.push(['KW', tag]);
  }
  return formatRisRecord('MAP', fields);
}
