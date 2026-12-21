import { buildWaybackUrl, getSourceArchiveById } from '../data/sourceArchives';
import type { SourceRecord } from '../data/sources';
import type {
  ChecklistItem,
  ComparisonPair,
  GalleryItem,
  SoldPriceRecord,
  TerraceEpcOnlyRecord,
  TerraceSale,
} from '../data/types';
import {
  cleanRisLine,
  extractFourDigitYear,
  formatComparisonBibtexRecord,
  formatComparisonRisRecord,
  formatGalleryBibtexRecord,
  formatGalleryRisRecord,
  formatLandmarkBibtexRecord,
  formatLandmarkRisRecord,
  formatSourceBibtexRecord,
  formatSourceRisRecord,
  formatStoryBibtexRecord,
  formatStoryRisRecord,
} from './citationRecords';
import { buildHashState } from './hashState';
import { computePricePerSqm } from './priceParsers';
import { getSourceRecordId } from './recordIds';

/**
 * RFC 4180 CSV serialization with spreadsheet formula neutralization,
 * pretty JSON formatting, BibTeX/RIS scholarly bibliography builders,
 * and browser Blob download with URL cleanup.
 */

export type ExportFormat = 'bib' | 'ris' | 'csl' | 'md' | 'csv' | 'json';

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

function buildExportArchivePermalink(hash: string): string {
  const normalizedHash = hash.startsWith('#') ? hash : `#${hash}`;
  if (typeof window === 'undefined' || !window.location) {
    return normalizedHash;
  }
  const origin = window.location.origin;
  const pathname = window.location.pathname || '/';
  if (!origin || origin === 'null') {
    return normalizedHash;
  }
  return `${origin}${pathname}${normalizedHash}`;
}

function buildSourceExportPermalink(source: SourceRecord): string {
  return buildExportArchivePermalink(
    buildHashState({ tab: 'sources', cat: 'All', img: null, item: getSourceRecordId(source.id) })
  );
}

function buildGalleryExportPermalink(item: GalleryItem): string {
  return buildExportArchivePermalink(
    buildHashState({ tab: 'gallery', cat: 'All', img: item.file })
  );
}

function buildComparisonExportPermalink(pair: ComparisonPair): string {
  return buildExportArchivePermalink(
    buildHashState({ tab: 'gallery', cat: 'All', img: null, compare: pair.id })
  );
}

function buildStoryExportPermalink(storyId: string): string {
  return buildExportArchivePermalink(
    buildHashState({ tab: 'explore', cat: 'All', img: null, story: storyId })
  );
}

function buildLandmarkExportPermalink(landmarkId: string): string {
  return buildExportArchivePermalink(
    buildHashState({ tab: 'map', cat: 'All', img: null, item: landmarkId })
  );
}

export function buildPricesCsv(
  sales: readonly TerraceSale[],
  epcOnly: readonly TerraceEpcOnlyRecord[] = [],
  sales962: readonly SoldPriceRecord[] = []
): string {
  const headers = [
    'House No.',
    'Floor Area & EPC',
    'EPC Status',
    'EPC Valid Until',
    'Earliest Sale',
    'Latest Sale',
    'Price per m² (£/m²)',
    'Notes',
    'Source IDs',
    'EPC Reference',
    'Wall Construction',
    'Is Target',
  ];
  const rows: unknown[][] = [];
  for (const sale of sales962) {
    rows.push([
      '962',
      '',
      '',
      '',
      sale.date,
      `${sale.date} (${sale.price})`,
      '',
      sale.note,
      (sale.sourceIds ?? []).join('; '),
      '',
      '',
      'Yes',
    ]);
  }
  for (const row of sales) {
    const perSqm = computePricePerSqm(row.latest, row.area);
    const areaAndEpc = row.epc ? `${row.area} · ${row.epc}` : row.area;
    rows.push([
      row.houseNo,
      areaAndEpc,
      row.epcStatus,
      row.epcValidUntil ?? '',
      row.earliest,
      row.latest,
      perSqm !== null ? Math.round(perSqm) : '',
      row.notes,
      (row.sourceIds ?? []).join('; '),
      '',
      '',
      row.isTarget ? 'Yes' : 'No',
    ]);
  }
  for (const row of epcOnly) {
    const areaAndEpc = row.epc ? `${row.area} · ${row.epc}` : row.area;
    rows.push([
      row.houseNo,
      areaAndEpc,
      row.epcStatus,
      row.epcValidUntil ?? '',
      '',
      '',
      '',
      row.notes,
      (row.sourceIds ?? []).join('; '),
      row.epcRef ?? '',
      row.wallConstruction ?? '',
      'No',
    ]);
  }
  return toCsv(headers, rows);
}

export function buildPricesJson(
  sales962: readonly SoldPriceRecord[],
  terraceSales: readonly TerraceSale[],
  terraceEpcOnly: readonly TerraceEpcOnlyRecord[] = []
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
    terraceEpcOnly,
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
    'Source IDs',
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
      (item.sourceIds ?? []).join('; '),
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
      sourceIds: item.sourceIds ?? [],
    })),
  });
}

function capturedArchive(source: SourceRecord) {
  const archive = getSourceArchiveById(source.id);
  if (archive.status !== 'captured' || !source.url) return undefined;
  return {
    archivedUrl: buildWaybackUrl(archive.timestamp, source.url),
    capturedAt: archive.capturedAt,
  };
}

export function buildSourcesCsv(sources: readonly SourceRecord[]): string {
  const headers = [
    'ID',
    'Tier',
    'Repository',
    'Title / Label',
    'Archive Reference',
    'URL',
    'Archived Copy',
    'Archived At',
    'Access Note',
  ];
  const rows = sources.map((src) => {
    const archive = capturedArchive(src);
    return [
      src.id,
      src.sourceTier,
      src.repository,
      src.label,
      src.archiveRef ?? '',
      src.url ?? '',
      archive?.archivedUrl ?? '',
      archive?.capturedAt ?? '',
      src.accessNote ?? '',
    ];
  });
  return toCsv(headers, rows);
}

export function buildSourcesJson(sources: readonly SourceRecord[]): string {
  return toPrettyJson({
    exportedAt: new Date().toISOString(),
    count: sources.length,
    sources: sources.map((src) => {
      const archive = capturedArchive(src);
      return {
        id: src.id,
        sourceTier: src.sourceTier,
        repository: src.repository,
        label: src.label,
        archiveRef: src.archiveRef ?? null,
        url: src.url ?? null,
        archivedUrl: archive?.archivedUrl ?? null,
        archivedAt: archive?.capturedAt ?? null,
        accessNote: src.accessNote ?? null,
      };
    }),
  });
}

export function buildSourcesBibtex(sources: readonly SourceRecord[]): string {
  if (sources.length === 0) return '';
  const entries = sources.map((src) => {
    const archive = capturedArchive(src);
    const effectiveUrl = src.url?.trim() || buildSourceExportPermalink(src);
    return formatSourceBibtexRecord(src, {
      effectiveUrl,
      archivedCopy: archive ? { url: archive.archivedUrl, capturedAt: archive.capturedAt } : null,
    });
  });
  return `${entries.join('\n\n')}\n`;
}

export function buildSourcesRis(sources: readonly SourceRecord[]): string {
  if (sources.length === 0) return '';
  const entries = sources.map((src) => {
    const archive = capturedArchive(src);
    const effectiveUrl = src.url?.trim() || buildSourceExportPermalink(src);
    return formatSourceRisRecord(src, {
      effectiveUrl,
      archivedCopy: archive ? { url: archive.archivedUrl, capturedAt: archive.capturedAt } : null,
    });
  });
  return `${entries.join('\r\n\r\n')}\r\n`;
}

export function buildGalleryCsv(items: readonly GalleryItem[]): string {
  const headers = [
    'File',
    'Category',
    'Date',
    'Caption',
    'Alt Text',
    'Creator',
    'Source',
    'Archive Reference',
    'Source ID',
    'Licence',
    'Licence URL',
    'Source URL',
    'Linkage Scope',
  ];
  const rows = items.map((item) => [
    item.file,
    item.category,
    item.date,
    item.caption,
    item.alt ?? '',
    item.creator ?? '',
    item.source,
    item.archiveRef ?? '',
    item.sourceId ?? '',
    item.license,
    item.licenseUrl ?? '',
    item.sourceUrl ?? '',
    item.linkageScope ?? '',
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
      alt: item.alt ?? null,
      creator: item.creator ?? null,
      source: item.source,
      archiveRef: item.archiveRef ?? null,
      sourceId: item.sourceId ?? null,
      license: item.license,
      licenseUrl: item.licenseUrl ?? null,
      sourceUrl: item.sourceUrl ?? null,
      linkageScope: item.linkageScope ?? null,
    })),
  });
}

export function buildGalleryBibtex(items: readonly GalleryItem[]): string {
  if (items.length === 0) return '';
  const entries = items.map((item) =>
    formatGalleryBibtexRecord(item, {
      effectiveUrl: item.sourceUrl?.trim() || buildGalleryExportPermalink(item),
    })
  );
  return `${entries.join('\n\n')}\n`;
}

export function buildGalleryRis(items: readonly GalleryItem[]): string {
  if (items.length === 0) return '';
  const entries = items.map((item) =>
    formatGalleryRisRecord(item, {
      effectiveUrl: item.sourceUrl?.trim() || buildGalleryExportPermalink(item),
    })
  );
  return `${entries.join('\r\n\r\n')}\r\n`;
}

interface CollectionStoryExportItem {
  id: string;
  title: string;
  era: string;
  hook: string;
  landmarkId: string;
  landmarkTitle?: string;
  sourceIds?: readonly string[];
}

interface CollectionLandmarkExportItem {
  id: string;
  title: string;
  era: string;
  gridRef: string;
  lat: number;
  lon: number;
  summary: string;
  sourceIds?: readonly string[];
}

interface CollectionExportInput {
  plates: readonly GalleryItem[];
  comparisons: readonly ComparisonPair[];
  sources: readonly SourceRecord[];
  stories?: readonly CollectionStoryExportItem[];
  landmarks?: readonly CollectionLandmarkExportItem[];
  title?: string;
  description?: string;
  notes?: Readonly<Record<string, string>>;
  tags?: Readonly<Record<string, readonly string[]>>;
}

function buildCslIssued(yearText: string | undefined): { 'date-parts': [[number]] } | undefined {
  const yr = extractFourDigitYear(yearText);
  if (!yr) return undefined;
  const num = Number.parseInt(yr, 10);
  if (!Number.isFinite(num)) return undefined;
  return { 'date-parts': [[num]] };
}

export function buildCollectionExport(input: CollectionExportInput, format: ExportFormat): string {
  const { plates, comparisons, sources, notes, tags } = input;
  const stories = input.stories ?? [];
  const landmarks = input.landmarks ?? [];
  const packTitle = input.title?.trim() || '';
  const packDescription = input.description?.trim() || '';

  const getItemNote = (
    kind: 'plate' | 'comparison' | 'source' | 'story' | 'landmark',
    id: string
  ): string => notes?.[`${kind}:${id}`]?.trim() ?? '';
  const getItemTags = (
    kind: 'plate' | 'comparison' | 'source' | 'story' | 'landmark',
    id: string
  ): readonly string[] => tags?.[`${kind}:${id}`] ?? [];

  if (format === 'csl') {
    const cslItems: Record<string, unknown>[] = [];
    for (const item of plates) {
      const itemNote = getItemNote('plate', item.file);
      const itemTags = getItemTags('plate', item.file);
      const issued = buildCslIssued(item.date);
      const noteParts = [
        `Category: ${item.category}`,
        item.archiveRef ? `Archive ref: ${item.archiveRef}` : null,
        `Licence: ${item.license}`,
        itemNote ? `Research note: ${itemNote}` : null,
        itemTags.length > 0 ? `Tags: ${itemTags.join(', ')}` : null,
      ].filter(Boolean);
      cslItems.push({
        id: `plate_${item.file}`,
        type: 'graphic',
        title: item.caption,
        author: [{ literal: item.creator || item.source }],
        publisher: item.source,
        ...(issued ? { issued } : {}),
        ...(item.archiveRef
          ? { 'archive-place': item.source, archive_location: item.archiveRef }
          : {}),
        ...(item.sourceUrl ? { URL: item.sourceUrl } : {}),
        ...(noteParts.length > 0 ? { note: noteParts.join('. ') } : {}),
      });
    }
    for (const pair of comparisons) {
      const itemNote = getItemNote('comparison', pair.id);
      const itemTags = getItemTags('comparison', pair.id);
      const issued = buildCslIssued(pair.beforeLabel) ?? buildCslIssued(pair.afterLabel);
      const permalink = buildComparisonExportPermalink(pair);
      const linkedMeta = [
        pair.timelineEventId ? `Timeline event: ${pair.timelineEventId}` : null,
        pair.storyId ? `Story: ${pair.storyId}` : null,
      ].filter(Boolean);
      const noteParts = [
        `${pair.location}. ${pair.notes}`,
        linkedMeta.length > 0 ? linkedMeta.join('; ') : null,
        itemNote ? `Research note: ${itemNote}` : null,
        itemTags.length > 0 ? `Tags: ${itemTags.join(', ')}` : null,
      ].filter(Boolean);
      cslItems.push({
        id: `comparison_${pair.id}`,
        type: 'graphic',
        title: `${pair.title} (${pair.beforeLabel} vs ${pair.afterLabel})`,
        author: [{ literal: '962 Leek Road & Bucknall Local History Archive' }],
        publisher: '962 Leek Road & Bucknall Local History Archive',
        ...(issued ? { issued } : {}),
        URL: permalink,
        note: noteParts.join(' '),
      });
    }
    for (const src of sources) {
      const itemNote = getItemNote('source', src.id);
      const itemTags = getItemTags('source', src.id);
      const issued = buildCslIssued(src.archiveRef) ?? buildCslIssued(src.label);
      const archive = capturedArchive(src);
      const noteParts = [
        src.archiveRef ? `Archive ref: ${src.archiveRef}` : null,
        `Source tier: ${src.sourceTier}`,
        src.accessNote || null,
        archive ? `Archived copy (${archive.capturedAt}): ${archive.archivedUrl}` : null,
        itemNote ? `Research note: ${itemNote}` : null,
        itemTags.length > 0 ? `Tags: ${itemTags.join(', ')}` : null,
      ].filter(Boolean);
      cslItems.push({
        id: `source_${src.id}`,
        type: 'manuscript',
        title: src.label,
        author: [{ literal: src.repository }],
        publisher: src.repository,
        ...(issued ? { issued } : {}),
        ...(src.archiveRef ? { archive_location: src.archiveRef } : {}),
        ...(src.url ? { URL: src.url } : {}),
        ...(noteParts.length > 0 ? { note: noteParts.join('. ') } : {}),
      });
    }
    for (const story of stories) {
      const itemNote = getItemNote('story', story.id);
      const itemTags = getItemTags('story', story.id);
      const issued = buildCslIssued(story.era);
      const permalink = buildStoryExportPermalink(story.id);
      const noteParts = [
        story.hook,
        itemNote ? `Research note: ${itemNote}` : null,
        itemTags.length > 0 ? `Tags: ${itemTags.join(', ')}` : null,
      ].filter(Boolean);
      cslItems.push({
        id: `story_${story.id}`,
        type: 'webpage',
        title: story.title,
        author: [{ literal: '962 Leek Road & Bucknall Local History Archive' }],
        'container-title': '962 Leek Road & Bucknall Local History Archive',
        ...(issued ? { issued } : {}),
        URL: permalink,
        note: noteParts.join(' '),
      });
    }
    for (const lm of landmarks) {
      const itemNote = getItemNote('landmark', lm.id);
      const itemTags = getItemTags('landmark', lm.id);
      const issued = buildCslIssued(lm.era);
      const permalink = buildLandmarkExportPermalink(lm.id);
      const noteParts = [
        `OS Grid ${lm.gridRef} (${lm.lat.toFixed(5)}, ${lm.lon.toFixed(5)}). ${lm.summary}`,
        itemNote ? `Research note: ${itemNote}` : null,
        itemTags.length > 0 ? `Tags: ${itemTags.join(', ')}` : null,
      ].filter(Boolean);
      cslItems.push({
        id: `landmark_${lm.id}`,
        type: 'map',
        title: lm.title,
        author: [{ literal: '962 Leek Road & Bucknall Local History Archive' }],
        ...(issued ? { issued } : {}),
        URL: permalink,
        note: noteParts.join(' '),
      });
    }
    return toPrettyJson(cslItems);
  }

  if (format === 'md') {
    const lines: string[] = [];
    lines.push(`# ${packTitle || 'Saved Research Pack'}`);
    lines.push('');
    lines.push(
      `> 962 Leek Road & Bucknall Local History Archive · Exported ${new Date().toISOString().slice(0, 10)}`
    );
    if (packDescription) {
      lines.push('');
      lines.push(packDescription);
    }
    lines.push('');
    const total =
      plates.length + comparisons.length + sources.length + stories.length + landmarks.length;
    lines.push(
      `**Summary:** ${total} ${total === 1 ? 'item' : 'items'} (${plates.length} plates · ${comparisons.length} comparisons · ${sources.length} sources · ${stories.length} stories · ${landmarks.length} landmarks)`
    );

    if (plates.length > 0) {
      lines.push('', `## Archival Plates (${plates.length})`, '');
      for (const item of plates) {
        const itemNote = getItemNote('plate', item.file);
        const itemTags = getItemTags('plate', item.file);
        lines.push(`- **${item.caption}** (${item.date} · ${item.category})`);
        lines.push(
          `  - Source: ${item.source}${item.archiveRef ? ` [${item.archiveRef}]` : ''} · Licence: ${item.license}`
        );
        if (item.sourceUrl) lines.push(`  - URL: ${item.sourceUrl}`);
        if (itemTags.length > 0)
          lines.push(`  - Tags: ${itemTags.map((t) => `\`${t}\``).join(', ')}`);
        if (itemNote) lines.push(`  - *Research note:* ${itemNote}`);
      }
    }

    if (comparisons.length > 0) {
      lines.push('', `## Then & Now Comparisons (${comparisons.length})`, '');
      for (const pair of comparisons) {
        const itemNote = getItemNote('comparison', pair.id);
        const itemTags = getItemTags('comparison', pair.id);
        const permalink = buildComparisonExportPermalink(pair);
        lines.push(`- **${pair.title}** (${pair.beforeLabel} vs ${pair.afterLabel})`);
        lines.push(`  - Location: ${pair.location}`);
        lines.push(`  - ${pair.notes}`);
        if (pair.timelineEventId) lines.push(`  - Timeline event: ${pair.timelineEventId}`);
        if (pair.storyId) lines.push(`  - Story: ${pair.storyId}`);
        lines.push(`  - URL: ${permalink}`);
        if (itemTags.length > 0)
          lines.push(`  - Tags: ${itemTags.map((t) => `\`${t}\``).join(', ')}`);
        if (itemNote) lines.push(`  - *Research note:* ${itemNote}`);
      }
    }

    if (stories.length > 0) {
      lines.push('', `## Local Stories (${stories.length})`, '');
      for (const story of stories) {
        const itemNote = getItemNote('story', story.id);
        const itemTags = getItemTags('story', story.id);
        const permalink = buildStoryExportPermalink(story.id);
        lines.push(`- **${story.title}** (${story.era})`);
        lines.push(`  - ${story.hook}`);
        if (story.landmarkTitle) lines.push(`  - Landmark: ${story.landmarkTitle}`);
        lines.push(`  - URL: ${permalink}`);
        if (itemTags.length > 0)
          lines.push(`  - Tags: ${itemTags.map((t) => `\`${t}\``).join(', ')}`);
        if (itemNote) lines.push(`  - *Research note:* ${itemNote}`);
      }
    }

    if (landmarks.length > 0) {
      lines.push('', `## Corridor Landmarks (${landmarks.length})`, '');
      for (const lm of landmarks) {
        const itemNote = getItemNote('landmark', lm.id);
        const itemTags = getItemTags('landmark', lm.id);
        const permalink = buildLandmarkExportPermalink(lm.id);
        lines.push(`- **${lm.title}** (${lm.era})`);
        lines.push(
          `  - Coordinates: OS Grid ${lm.gridRef} (${lm.lat.toFixed(5)}, ${lm.lon.toFixed(5)})`
        );
        lines.push(`  - ${lm.summary}`);
        lines.push(`  - URL: ${permalink}`);
        if (itemTags.length > 0)
          lines.push(`  - Tags: ${itemTags.map((t) => `\`${t}\``).join(', ')}`);
        if (itemNote) lines.push(`  - *Research note:* ${itemNote}`);
      }
    }

    if (sources.length > 0) {
      lines.push('', `## Bibliography & Primary Sources (${sources.length})`, '');
      for (const src of sources) {
        const itemNote = getItemNote('source', src.id);
        const itemTags = getItemTags('source', src.id);
        const archive = capturedArchive(src);
        lines.push(
          `- **${src.label}** — ${src.repository}${src.archiveRef ? ` [${src.archiveRef}]` : ''}`
        );
        if (src.url) lines.push(`  - URL: ${src.url}`);
        if (archive)
          lines.push(`  - Archived copy (${archive.capturedAt}): ${archive.archivedUrl}`);
        if (src.accessNote) lines.push(`  - Access note: ${src.accessNote}`);
        if (itemTags.length > 0)
          lines.push(`  - Tags: ${itemTags.map((t) => `\`${t}\``).join(', ')}`);
        if (itemNote) lines.push(`  - *Research note:* ${itemNote}`);
      }
    }

    lines.push('');
    return lines.join('\n');
  }

  if (format === 'json') {
    return toPrettyJson({
      exportedAt: new Date().toISOString(),
      ...(packTitle ? { packTitle } : {}),
      ...(packDescription ? { packDescription } : {}),
      counts: {
        total:
          plates.length + comparisons.length + sources.length + stories.length + landmarks.length,
        plates: plates.length,
        comparisons: comparisons.length,
        sources: sources.length,
        ...(stories.length > 0 ? { stories: stories.length } : {}),
        ...(landmarks.length > 0 ? { landmarks: landmarks.length } : {}),
      },
      plates: plates.map((item) => {
        const itemNote = getItemNote('plate', item.file);
        const itemTags = getItemTags('plate', item.file);
        return {
          file: item.file,
          category: item.category,
          date: item.date,
          caption: item.caption,
          alt: item.alt ?? null,
          creator: item.creator ?? null,
          source: item.source,
          archiveRef: item.archiveRef ?? null,
          sourceId: item.sourceId ?? null,
          license: item.license,
          licenseUrl: item.licenseUrl ?? null,
          sourceUrl: item.sourceUrl ?? null,
          linkageScope: item.linkageScope ?? null,
          ...(itemNote ? { note: itemNote } : {}),
          ...(itemTags.length > 0 ? { tags: [...itemTags] } : {}),
        };
      }),
      comparisons: comparisons.map((pair) => {
        const itemNote = getItemNote('comparison', pair.id);
        const itemTags = getItemTags('comparison', pair.id);
        return {
          id: pair.id,
          title: pair.title,
          shortLabel: pair.shortLabel ?? null,
          location: pair.location,
          beforeLabel: pair.beforeLabel,
          beforeFile: pair.beforeFile,
          afterLabel: pair.afterLabel,
          afterFile: pair.afterFile,
          notes: pair.notes,
          landmarkId: pair.landmarkId ?? null,
          timelineEventId: pair.timelineEventId ?? null,
          storyId: pair.storyId ?? null,
          url: buildComparisonExportPermalink(pair),
          sourceIds: pair.sourceIds ?? [],
          alternates: pair.alternates ?? null,
          ...(itemNote ? { note: itemNote } : {}),
          ...(itemTags.length > 0 ? { tags: [...itemTags] } : {}),
        };
      }),
      sources: sources.map((src) => {
        const itemNote = getItemNote('source', src.id);
        const itemTags = getItemTags('source', src.id);
        const archive = capturedArchive(src);
        return {
          id: src.id,
          sourceTier: src.sourceTier,
          repository: src.repository,
          label: src.label,
          archiveRef: src.archiveRef ?? null,
          url: src.url ?? null,
          archivedUrl: archive?.archivedUrl ?? null,
          archivedAt: archive?.capturedAt ?? null,
          accessNote: src.accessNote ?? null,
          ...(itemNote ? { note: itemNote } : {}),
          ...(itemTags.length > 0 ? { tags: [...itemTags] } : {}),
        };
      }),
      ...(stories.length > 0
        ? {
            stories: stories.map((story) => {
              const itemNote = getItemNote('story', story.id);
              const itemTags = getItemTags('story', story.id);
              return {
                id: story.id,
                title: story.title,
                era: story.era,
                hook: story.hook,
                landmarkId: story.landmarkId,
                ...(story.landmarkTitle ? { landmarkTitle: story.landmarkTitle } : {}),
                url: buildStoryExportPermalink(story.id),
                sourceIds: [...(story.sourceIds ?? [])],
                ...(itemNote ? { note: itemNote } : {}),
                ...(itemTags.length > 0 ? { tags: [...itemTags] } : {}),
              };
            }),
          }
        : {}),
      ...(landmarks.length > 0
        ? {
            landmarks: landmarks.map((lm) => {
              const itemNote = getItemNote('landmark', lm.id);
              const itemTags = getItemTags('landmark', lm.id);
              return {
                id: lm.id,
                title: lm.title,
                era: lm.era,
                gridRef: lm.gridRef,
                lat: lm.lat,
                lon: lm.lon,
                summary: lm.summary,
                url: buildLandmarkExportPermalink(lm.id),
                sourceIds: [...(lm.sourceIds ?? [])],
                ...(itemNote ? { note: itemNote } : {}),
                ...(itemTags.length > 0 ? { tags: [...itemTags] } : {}),
              };
            }),
          }
        : {}),
    });
  }

  if (format === 'csv') {
    const headers = [
      'Record Type',
      'ID / File',
      'Title / Caption',
      'Date / Era',
      'Creator',
      'Repository / Location',
      'Archive Reference / Details',
      'Licence',
      'Access Note',
      'Source ID',
      'URL',
      'Research Note',
      'Tags',
      'Category',
      'Alt Text',
      'Licence URL',
      'Short Label',
      'Before File',
      'After File',
      'Landmark ID',
      'Alternates',
      'Linkage Scope',
      'Archived Copy',
      'Archived At',
      'Timeline Event ID',
      'Story ID',
    ];
    const rows: unknown[][] = [];
    for (const item of plates) {
      rows.push([
        'Gallery Plate',
        item.file,
        item.caption,
        item.date,
        item.creator ?? '',
        item.source,
        item.archiveRef ?? '',
        item.license,
        '',
        item.sourceId ?? '',
        item.sourceUrl ?? '',
        getItemNote('plate', item.file),
        getItemTags('plate', item.file).join('; '),
        item.category,
        item.alt ?? '',
        item.licenseUrl ?? '',
        '',
        '',
        '',
        '',
        '',
        item.linkageScope ?? '',
        '',
        '',
        '',
        '',
      ]);
    }
    for (const pair of comparisons) {
      const altFiles = [...(pair.alternates?.before ?? []), ...(pair.alternates?.after ?? [])].join(
        '; '
      );
      rows.push([
        'Then & Now Comparison',
        pair.id,
        pair.title,
        `${pair.beforeLabel} vs ${pair.afterLabel}`,
        '',
        pair.location,
        pair.notes,
        '',
        '',
        (pair.sourceIds ?? []).join('; '),
        buildComparisonExportPermalink(pair),
        getItemNote('comparison', pair.id),
        getItemTags('comparison', pair.id).join('; '),
        '',
        '',
        '',
        pair.shortLabel,
        pair.beforeFile,
        pair.afterFile,
        pair.landmarkId ?? '',
        altFiles,
        '',
        '',
        '',
        pair.timelineEventId ?? '',
        pair.storyId ?? '',
      ]);
    }
    for (const src of sources) {
      const archive = capturedArchive(src);
      rows.push([
        `Bibliography (${src.sourceTier})`,
        src.id,
        src.label,
        '',
        '',
        src.repository,
        src.archiveRef ?? '',
        '',
        src.accessNote ?? '',
        src.id,
        src.url ?? '',
        getItemNote('source', src.id),
        getItemTags('source', src.id).join('; '),
        '',
        '',
        '',
        '',
        '',
        '',
        '',
        '',
        '',
        archive?.archivedUrl ?? '',
        archive?.capturedAt ?? '',
        '',
        '',
      ]);
    }
    for (const story of stories) {
      rows.push([
        'Local Story',
        story.id,
        story.title,
        story.era,
        '',
        story.landmarkTitle ?? '',
        story.hook,
        '',
        '',
        (story.sourceIds ?? []).join('; '),
        buildStoryExportPermalink(story.id),
        getItemNote('story', story.id),
        getItemTags('story', story.id).join('; '),
        '',
        '',
        '',
        '',
        '',
        '',
        story.landmarkId,
        '',
        '',
        '',
        '',
        '',
        story.id,
      ]);
    }
    for (const lm of landmarks) {
      rows.push([
        'Corridor Landmark',
        lm.id,
        lm.title,
        lm.era,
        '',
        `${lm.gridRef} (${lm.lat.toFixed(5)}, ${lm.lon.toFixed(5)})`,
        lm.summary,
        '',
        '',
        (lm.sourceIds ?? []).join('; '),
        buildLandmarkExportPermalink(lm.id),
        getItemNote('landmark', lm.id),
        getItemTags('landmark', lm.id).join('; '),
        '',
        '',
        '',
        '',
        '',
        '',
        lm.id,
        '',
        '',
        '',
        '',
        '',
        '',
      ]);
    }
    return toCsv(headers, rows);
  }

  if (format === 'bib') {
    const headerLines: string[] = [];
    if (packTitle) headerLines.push(`% Research Pack: ${cleanRisLine(packTitle)}`);
    if (packDescription) headerLines.push(`% Description: ${cleanRisLine(packDescription)}`);

    const blocks: string[] = [];
    for (const item of plates) {
      blocks.push(
        formatGalleryBibtexRecord(item, {
          effectiveUrl: item.sourceUrl?.trim() || buildGalleryExportPermalink(item),
          itemNote: getItemNote('plate', item.file),
          itemTags: getItemTags('plate', item.file),
        })
      );
    }
    for (const pair of comparisons) {
      blocks.push(
        formatComparisonBibtexRecord(pair, {
          permalink: buildComparisonExportPermalink(pair),
          itemNote: getItemNote('comparison', pair.id),
          itemTags: getItemTags('comparison', pair.id),
        })
      );
    }
    for (const src of sources) {
      const archive = capturedArchive(src);
      blocks.push(
        formatSourceBibtexRecord(src, {
          effectiveUrl: src.url?.trim() || buildSourceExportPermalink(src),
          archivedCopy: archive
            ? { url: archive.archivedUrl, capturedAt: archive.capturedAt }
            : null,
          itemNote: getItemNote('source', src.id),
          itemTags: getItemTags('source', src.id),
        })
      );
    }
    for (const story of stories) {
      blocks.push(
        formatStoryBibtexRecord(story, {
          permalink: buildStoryExportPermalink(story.id),
          itemNote: getItemNote('story', story.id),
          itemTags: getItemTags('story', story.id),
        })
      );
    }
    for (const lm of landmarks) {
      blocks.push(
        formatLandmarkBibtexRecord(lm, {
          permalink: buildLandmarkExportPermalink(lm.id),
          itemNote: getItemNote('landmark', lm.id),
          itemTags: getItemTags('landmark', lm.id),
        })
      );
    }
    if (blocks.length === 0) return '';
    const prefix = headerLines.length > 0 ? `${headerLines.join('\n')}\n\n` : '';
    return `${prefix}${blocks.join('\n\n')}\n`;
  }

  // RIS
  const blocks: string[] = [];
  for (const item of plates) {
    blocks.push(
      formatGalleryRisRecord(item, {
        effectiveUrl: item.sourceUrl?.trim() || buildGalleryExportPermalink(item),
        itemNote: getItemNote('plate', item.file),
        packTitle,
        itemTags: getItemTags('plate', item.file),
      })
    );
  }
  for (const pair of comparisons) {
    blocks.push(
      formatComparisonRisRecord(pair, {
        permalink: buildComparisonExportPermalink(pair),
        itemNote: getItemNote('comparison', pair.id),
        packTitle,
        itemTags: getItemTags('comparison', pair.id),
      })
    );
  }
  for (const src of sources) {
    const archive = capturedArchive(src);
    blocks.push(
      formatSourceRisRecord(src, {
        effectiveUrl: src.url?.trim() || buildSourceExportPermalink(src),
        archivedCopy: archive ? { url: archive.archivedUrl, capturedAt: archive.capturedAt } : null,
        itemNote: getItemNote('source', src.id),
        packTitle,
        itemTags: getItemTags('source', src.id),
      })
    );
  }
  for (const story of stories) {
    blocks.push(
      formatStoryRisRecord(story, {
        permalink: buildStoryExportPermalink(story.id),
        itemNote: getItemNote('story', story.id),
        packTitle,
        itemTags: getItemTags('story', story.id),
      })
    );
  }
  for (const lm of landmarks) {
    blocks.push(
      formatLandmarkRisRecord(lm, {
        permalink: buildLandmarkExportPermalink(lm.id),
        itemNote: getItemNote('landmark', lm.id),
        packTitle,
        itemTags: getItemTags('landmark', lm.id),
      })
    );
  }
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
