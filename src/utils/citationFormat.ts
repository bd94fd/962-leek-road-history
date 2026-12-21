import { useCallback, useSyncExternalStore } from 'react';
import type { SourceRecord } from '../data/sources';
import type { ComparisonPair, GalleryItem } from '../data/types';
import { buildHashState } from './hashState';
import { getSourceRecordId } from './recordIds';

export type CitationStyle = 'bho' | 'chicago' | 'mla' | 'harvard' | 'wikipedia' | 'bibtex' | 'ris';

export const CITATION_STYLES: readonly {
  id: CitationStyle;
  label: string;
  fullLabel: string;
}[] = [
  { id: 'bho', label: 'BHO', fullLabel: 'British History Online' },
  { id: 'chicago', label: 'Chicago', fullLabel: 'Chicago' },
  { id: 'mla', label: 'MLA', fullLabel: 'MLA' },
  { id: 'harvard', label: 'Harvard', fullLabel: 'Harvard' },
  { id: 'wikipedia', label: 'Wikipedia', fullLabel: 'Wikipedia {{cite web}}' },
  { id: 'bibtex', label: 'BibTeX', fullLabel: 'BibTeX' },
  { id: 'ris', label: 'RIS', fullLabel: 'RIS' },
];

const VALID_CITATION_STYLES = new Set<string>(CITATION_STYLES.map((s) => s.id));
const CITATION_STYLE_STORAGE_KEY = 'bucknall-citation-style-v1';
const CITATION_STYLE_CHANGE_EVENT = 'bucknall-citation-style-change';
const ARCHIVE_SITE_TITLE = '962 Leek Road & Bucknall Local History Archive';

let memoryCitationStyle: CitationStyle = 'bho';

function parseCitationStyle(raw: string | null | undefined): CitationStyle {
  if (raw && VALID_CITATION_STYLES.has(raw)) {
    return raw as CitationStyle;
  }
  return 'bho';
}

function readPreferredCitationStyle(): CitationStyle {
  if (typeof window === 'undefined') return memoryCitationStyle;
  try {
    const raw = window.localStorage.getItem(CITATION_STYLE_STORAGE_KEY);
    if (raw) {
      memoryCitationStyle = parseCitationStyle(raw);
    }
    return memoryCitationStyle;
  } catch {
    return memoryCitationStyle;
  }
}

function writePreferredCitationStyle(style: CitationStyle): void {
  const next = parseCitationStyle(style);
  memoryCitationStyle = next;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(CITATION_STYLE_STORAGE_KEY, next);
    } catch {
      // Ignore storage quota/private mode errors
    }
    window.dispatchEvent(new Event(CITATION_STYLE_CHANGE_EVENT));
  }
}

function subscribeCitationStyle(listener: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === CITATION_STYLE_STORAGE_KEY) {
      listener();
    }
  };
  const onCustom = () => listener();
  window.addEventListener('storage', onStorage);
  window.addEventListener(CITATION_STYLE_CHANGE_EVENT, onCustom);
  return () => {
    window.removeEventListener('storage', onStorage);
    window.removeEventListener(CITATION_STYLE_CHANGE_EVENT, onCustom);
  };
}

function getServerCitationStyle(): CitationStyle {
  return 'bho';
}

export function useCitationStyle(): readonly [CitationStyle, (style: CitationStyle) => void] {
  const style = useSyncExternalStore(
    subscribeCitationStyle,
    readPreferredCitationStyle,
    getServerCitationStyle
  );
  const setStyle = useCallback((next: CitationStyle) => {
    writePreferredCitationStyle(next);
  }, []);
  return [style, setStyle] as const;
}

export function buildArchivePermalink(hash: string): string {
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

function buildSourceArchivePermalink(source: SourceRecord): string {
  return buildArchivePermalink(
    buildHashState({ tab: 'sources', cat: 'All', img: null, item: getSourceRecordId(source.id) })
  );
}

function buildGalleryArchivePermalink(item: GalleryItem): string {
  return buildArchivePermalink(buildHashState({ tab: 'gallery', cat: 'All', img: item.file }));
}

function buildComparisonArchivePermalink(pair: ComparisonPair): string {
  return buildArchivePermalink(
    buildHashState({ tab: 'gallery', cat: 'All', img: null, compare: pair.id })
  );
}

function buildStoryArchivePermalink(storyId: string): string {
  return buildArchivePermalink(
    buildHashState({ tab: 'explore', cat: 'All', img: null, story: storyId })
  );
}

function buildLandmarkArchivePermalink(landmarkId: string): string {
  return buildArchivePermalink(
    buildHashState({ tab: 'map', cat: 'All', img: null, item: landmarkId })
  );
}

function formatAccessDateUk(date: Date): string {
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function formatAccessDateUs(date: Date): string {
  return date.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

function formatAccessDateIso(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function extractYear(text: string | undefined): string | null {
  if (!text) return null;
  const match = text.match(/\b(1[6-9]\d{2}|20\d{2})\b/);
  return match ? match[1] : null;
}

function escapeWikiParam(value: string): string {
  return value
    .replace(/\r?\n+/g, ' ')
    .replace(/\|/g, '{{!}}')
    .trim();
}

function escapeBibtex(value: string): string {
  return value
    .replace(/\r?\n+/g, ' ')
    .replace(/\\/g, '\\textbackslash{}')
    .replace(/([{}%&#_$])/g, '\\$1')
    .replace(/\^/g, '\\textasciicircum{}')
    .replace(/~/g, '\\textasciitilde{}')
    .trim();
}

function toBibtexKey(prefix: string, rawId: string): string {
  const cleaned = rawId
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .toLowerCase();
  return `${prefix}_${cleaned || 'record'}`;
}

function formatBibtexEntryInline(
  type: string,
  citeKey: string,
  fields: readonly [string, string | null | undefined][]
): string {
  const present = fields.filter(
    (entry): entry is [string, string] => typeof entry[1] === 'string' && entry[1].trim().length > 0
  );
  const lines = [`@${type}{${citeKey},`];
  present.forEach(([key, value], idx) => {
    const suffix = idx < present.length - 1 ? ',' : '';
    const formatted = key === 'url' ? value.trim() : escapeBibtex(value);
    lines.push(`  ${key} = {${formatted}}${suffix}`);
  });
  lines.push('}');
  return lines.join('\n');
}

function formatRisRecordInline(
  typeCode: string,
  fields: readonly [string, string | null | undefined][]
): string {
  const lines: string[] = [`TY  - ${typeCode}`];
  for (const [tag, value] of fields) {
    if (typeof value === 'string' && value.trim().length > 0) {
      lines.push(`${tag}  - ${value.replace(/[\r\n]+/g, ' ').trim()}`);
    }
  }
  lines.push('ER  -');
  return lines.join('\r\n');
}

interface SourceArchivedCopy {
  url: string;
  capturedAt: string;
}

/**
 * Formats a SourceRecord into BHO, Chicago, MLA, Harvard, Wikipedia, BibTeX, or RIS style.
 */
export function formatSourceCitation(
  source: SourceRecord,
  style: CitationStyle = 'bho',
  accessDate: Date = new Date(),
  archivedCopyInput: SourceArchivedCopy | null = null
): string {
  const rawSourceUrl = source.url?.trim() || '';
  const effectiveUrl = rawSourceUrl || buildSourceArchivePermalink(source);
  const archivedCopy = rawSourceUrl ? archivedCopyInput : null;
  const refPart = source.archiveRef ? ` [${source.archiveRef}]` : '';
  const urlPart = effectiveUrl ? ` ${effectiveUrl}` : '';
  const ukDate = formatAccessDateUk(accessDate);
  const usDate = formatAccessDateUs(accessDate);
  const isoDate = formatAccessDateIso(accessDate);
  const year = extractYear(source.archiveRef) ?? extractYear(source.label);

  if (style === 'bibtex') {
    const noteParts = [
      source.archiveRef ? `Archive ref: ${source.archiveRef}` : null,
      `Source tier: ${source.sourceTier}`,
      source.accessNote ? source.accessNote : null,
      archivedCopy ? `Archived copy (${archivedCopy.capturedAt}): ${archivedCopy.url}` : null,
    ].filter(Boolean);
    return formatBibtexEntryInline('misc', toBibtexKey('src', source.id), [
      ['title', source.label],
      ['author', source.repository],
      ['year', year],
      ['howpublished', source.repository],
      ['url', effectiveUrl],
      ['note', noteParts.join('. ')],
    ]);
  }

  if (style === 'ris') {
    return formatRisRecordInline('MANSCPT', [
      ['ID', source.id],
      ['TI', source.label],
      ['AU', source.repository],
      ['PB', source.repository],
      ['PY', year],
      ['CN', source.archiveRef],
      ['UR', effectiveUrl],
      ['L2', archivedCopy?.url ?? null],
      ['N1', source.accessNote],
      ['KW', `Source tier: ${source.sourceTier}`],
    ]);
  }

  if (style === 'harvard') {
    const yearPart = year ? `(${year})` : '(n.d.)';
    const refSegment = source.archiveRef ? ` [${source.archiveRef}].` : '.';
    const archiveSegment = archivedCopy
      ? ` (Archived at: ${archivedCopy.url}, ${archivedCopy.capturedAt})`
      : '';
    return `${source.repository} ${yearPart} '${source.label}'${refSegment} Available at: ${effectiveUrl}${archiveSegment} (Accessed: ${ukDate}).`;
  }

  if (style === 'wikipedia') {
    const parts = [
      '{{cite web',
      `title=${escapeWikiParam(source.label)}`,
      `url=${escapeWikiParam(effectiveUrl)}`,
      `publisher=${escapeWikiParam(source.repository)}`,
      `website=${escapeWikiParam(ARCHIVE_SITE_TITLE)}`,
    ];
    if (year) parts.push(`date=${year}`);
    if (source.archiveRef) parts.push(`id=${escapeWikiParam(source.archiveRef)}`);
    if (archivedCopy) {
      parts.push(`archive-url=${escapeWikiParam(archivedCopy.url)}`);
      parts.push(`archive-date=${archivedCopy.capturedAt}`);
      parts.push('url-status=live');
    }
    parts.push(`access-date=${isoDate}`);
    return `${parts.join(' | ')}}}`;
  }

  if (style === 'chicago') {
    const refSegment = source.archiveRef ? `, ${source.archiveRef}` : '';
    const urlSegment = effectiveUrl ? ` ${effectiveUrl}.` : '';
    const archiveSegment = archivedCopy
      ? ` Archived ${archivedCopy.capturedAt} at ${archivedCopy.url}.`
      : '';
    return `${source.repository}. "${source.label}."${refSegment} Accessed ${usDate}.${urlSegment}${archiveSegment}`.trim();
  }

  if (style === 'mla') {
    const refSegment = source.archiveRef ? `, ${source.archiveRef}` : '';
    const urlSegment = effectiveUrl ? `, ${effectiveUrl}` : '';
    const archiveSegment = archivedCopy
      ? ` Archived ${archivedCopy.capturedAt} at ${archivedCopy.url}.`
      : '';
    return `"${source.label}." ${source.repository}${refSegment}${urlSegment}. Accessed ${ukDate}.${archiveSegment}`;
  }

  // BHO style (British History Online house style)
  const archiveSegment = archivedCopy
    ? ` (archived ${archivedCopy.capturedAt}: ${archivedCopy.url})`
    : '';
  return `'${source.label}', ${source.repository}${refPart}${urlPart ? `,${urlPart}` : ''}${archiveSegment} [accessed ${ukDate}].`;
}

/**
 * Formats a SourceRecord asynchronously, dynamically loading `sourceArchives.ts`
 * (and `dataExport.ts` for BibTeX/RIS) so Wayback archive metadata is included
 * without statically bundling `sourceArchives` into lightweight tab chunks.
 */
export async function formatSourceCitationAsync(
  source: SourceRecord,
  style: CitationStyle = 'bho',
  accessDate: Date = new Date()
): Promise<string> {
  const rawSourceUrl = source.url?.trim() || '';
  if (style === 'bibtex' || style === 'ris') {
    const effectiveUrl = rawSourceUrl || buildSourceArchivePermalink(source);
    const { buildSourcesBibtex, buildSourcesRis } = await import('./dataExport');
    return (
      style === 'bibtex'
        ? buildSourcesBibtex([{ ...source, url: effectiveUrl }])
        : buildSourcesRis([{ ...source, url: effectiveUrl }])
    ).trim();
  }
  let archivedCopy: SourceArchivedCopy | null = null;
  if (rawSourceUrl) {
    const { buildWaybackUrl, getSourceArchiveById } = await import('../data/sourceArchives');
    const archiveRecord = getSourceArchiveById(source.id);
    if (archiveRecord.status === 'captured') {
      archivedCopy = {
        url: buildWaybackUrl(archiveRecord.timestamp, rawSourceUrl),
        capturedAt: archiveRecord.capturedAt,
      };
    }
  }
  return formatSourceCitation(source, style, accessDate, archivedCopy);
}

/**
 * Formats a GalleryItem into BHO, Chicago, MLA, Harvard, Wikipedia, BibTeX, or RIS style.
 */
export function formatGalleryCitation(
  item: GalleryItem,
  style: CitationStyle = 'bho',
  accessDate: Date = new Date()
): string {
  const ukDate = formatAccessDateUk(accessDate);
  const usDate = formatAccessDateUs(accessDate);
  const isoDate = formatAccessDateIso(accessDate);
  const creator = item.creator?.trim();
  const ref = item.archiveRef?.trim();
  const effectiveUrl = item.sourceUrl?.trim() || buildGalleryArchivePermalink(item);
  const year = extractYear(item.date);

  if (style === 'bibtex') {
    const noteParts = [
      `Category: ${item.category}`,
      item.archiveRef ? `Archive ref: ${item.archiveRef}` : null,
      `Licence: ${item.license}`,
    ].filter(Boolean);
    return formatBibtexEntryInline('misc', toBibtexKey('plate', item.file), [
      ['title', item.caption],
      ['author', item.creator || item.source],
      ['year', year],
      ['howpublished', item.source],
      ['url', effectiveUrl],
      ['note', noteParts.join('. ')],
    ]);
  }

  if (style === 'ris') {
    return formatRisRecordInline('FIGURE', [
      ['ID', item.file],
      ['TI', item.caption],
      ['AU', item.creator || item.source],
      ['PB', item.source],
      ['PY', year],
      ['DA', item.date],
      ['CN', item.archiveRef],
      ['UR', effectiveUrl],
      ['N1', `Category: ${item.category}; Licence: ${item.license}`],
    ]);
  }

  if (style === 'harvard') {
    const author = creator || item.source;
    const datePart = item.date?.trim() ? `(${item.date.trim()})` : '(n.d.)';
    const refPart = ref ? ` [${ref}]` : '';
    return `${author} ${datePart} '${item.caption}', ${item.source}${refPart}. Available at: ${effectiveUrl} (Accessed: ${ukDate}).`;
  }

  if (style === 'wikipedia') {
    const parts = [
      '{{cite web',
      `title=${escapeWikiParam(item.caption)}`,
      `url=${escapeWikiParam(effectiveUrl)}`,
    ];
    if (creator) parts.push(`author=${escapeWikiParam(creator)}`);
    if (item.date?.trim()) parts.push(`date=${escapeWikiParam(item.date)}`);
    else if (year) parts.push(`date=${year}`);
    parts.push(`publisher=${escapeWikiParam(item.source)}`);
    parts.push(`website=${escapeWikiParam(ARCHIVE_SITE_TITLE)}`);
    if (ref) parts.push(`id=${escapeWikiParam(ref)}`);
    parts.push(`access-date=${isoDate}`);
    return `${parts.join(' | ')}}}`;
  }

  if (style === 'chicago') {
    const parts: string[] = [];
    if (creator) parts.push(`${creator}.`);
    parts.push(`"${item.caption}."`);
    parts.push(`${item.date}.`);
    parts.push(`${item.source}${ref ? `, ${ref}` : ''}.`);
    parts.push(`${item.license}.`);
    parts.push(`Accessed ${usDate}.`);
    if (effectiveUrl) parts.push(`${effectiveUrl}.`);
    return parts.join(' ');
  }

  if (style === 'mla') {
    const parts: string[] = [];
    if (creator) parts.push(`${creator}.`);
    parts.push(`"${item.caption}."`);
    parts.push(
      `${item.source}, ${item.date}${ref ? `, ${ref}` : ''}${effectiveUrl ? `, ${effectiveUrl}` : ''}.`
    );
    parts.push(`Accessed ${ukDate}.`);
    return parts.join(' ');
  }

  // BHO style
  const creatorPart = creator ? `${creator}, ` : '';
  const refPart = ref ? ` [${ref}]` : '';
  const urlPart = effectiveUrl ? `, ${effectiveUrl}` : '';
  return `${creatorPart}'${item.caption}' (${item.date}), ${item.source}${refPart}, ${item.license}${urlPart} [accessed ${ukDate}].`;
}

/**
 * Formats a Then & Now ComparisonPair into any supported CitationStyle.
 */
export function formatComparisonCitation(
  pair: ComparisonPair,
  style: CitationStyle = 'bho',
  accessDate: Date = new Date()
): string {
  const ukDate = formatAccessDateUk(accessDate);
  const usDate = formatAccessDateUs(accessDate);
  const isoDate = formatAccessDateIso(accessDate);
  const permalink = buildComparisonArchivePermalink(pair);
  const spanLabel = `${pair.beforeLabel} vs ${pair.afterLabel}`;
  const year = extractYear(pair.beforeLabel) ?? extractYear(pair.afterLabel);

  if (style === 'bibtex') {
    const citeKey = `cmp_${pair.id
      .replace(/[^a-zA-Z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .toLowerCase()}`;
    const lines = [
      `@misc{${citeKey || 'cmp_record'},`,
      `  title = {${escapeBibtex(`${pair.title} (${spanLabel})`)}},`,
      `  author = {${escapeBibtex(ARCHIVE_SITE_TITLE)}},`,
      ...(year ? [`  year = {${year}},`] : []),
      `  howpublished = {${escapeBibtex(pair.location)}},`,
      `  url = {${permalink}},`,
      `  note = {${escapeBibtex(pair.notes)}}`,
      '}',
    ];
    return lines.join('\n');
  }

  if (style === 'ris') {
    const lines = [
      'TY  - COMP',
      `ID  - ${pair.id}`,
      `TI  - ${pair.title} (${spanLabel})`,
      `PB  - ${ARCHIVE_SITE_TITLE}`,
      ...(year ? [`PY  - ${year}`] : []),
      `CY  - ${pair.location}`,
      `UR  - ${permalink}`,
      `N1  - ${pair.notes.replace(/[\r\n]+/g, ' ').trim()}`,
      'ER  -',
    ];
    return lines.join('\r\n');
  }

  if (style === 'harvard') {
    const yearPart = year ? `(${year})` : '(n.d.)';
    return `${ARCHIVE_SITE_TITLE} ${yearPart} '${pair.title} (${spanLabel})', ${pair.location}. Available at: ${permalink} (Accessed: ${ukDate}).`;
  }

  if (style === 'wikipedia') {
    const parts = [
      '{{cite web',
      `title=${escapeWikiParam(`${pair.title} (${spanLabel})`)}`,
      `url=${escapeWikiParam(permalink)}`,
      `website=${escapeWikiParam(ARCHIVE_SITE_TITLE)}`,
      `location=${escapeWikiParam(pair.location)}`,
      `access-date=${isoDate}`,
    ];
    return `${parts.join(' | ')}}}`;
  }

  if (style === 'chicago') {
    return `${ARCHIVE_SITE_TITLE}. "${pair.title} (${spanLabel})." ${pair.location}. Accessed ${usDate}. ${permalink}.`;
  }

  if (style === 'mla') {
    return `"${pair.title} (${spanLabel})." ${ARCHIVE_SITE_TITLE}, ${pair.location}, ${permalink}. Accessed ${ukDate}.`;
  }

  // BHO style
  return `'${pair.title}' (${spanLabel}), ${pair.location}, ${ARCHIVE_SITE_TITLE}, ${permalink} [accessed ${ukDate}].`;
}

export interface StoryCitationInput {
  id: string;
  title: string;
  era: string;
  hook?: string;
  landmarkId?: string;
  landmarkTitle?: string;
}

/**
 * Formats a Local Story (`LocalStorySummary` or `EnrichedLocalStory`) into any supported CitationStyle.
 */
export function formatStoryCitation(
  story: StoryCitationInput,
  style: CitationStyle = 'bho',
  accessDate: Date = new Date()
): string {
  const ukDate = formatAccessDateUk(accessDate);
  const usDate = formatAccessDateUs(accessDate);
  const isoDate = formatAccessDateIso(accessDate);
  const permalink = buildStoryArchivePermalink(story.id);
  const year = extractYear(story.era);

  if (style === 'bibtex') {
    return formatBibtexEntryInline('misc', toBibtexKey('story', story.id), [
      ['title', story.title],
      ['author', ARCHIVE_SITE_TITLE],
      ['year', year],
      ['howpublished', ARCHIVE_SITE_TITLE],
      ['url', permalink],
      ['note', story.hook ? `${story.era}. ${story.hook}` : story.era],
    ]);
  }

  if (style === 'ris') {
    return formatRisRecordInline('ELEC', [
      ['ID', story.id],
      ['TI', story.title],
      ['AU', ARCHIVE_SITE_TITLE],
      ['PB', ARCHIVE_SITE_TITLE],
      ['PY', year],
      ['UR', permalink],
      ['N1', story.hook ? `${story.era}. ${story.hook}` : story.era],
    ]);
  }

  if (style === 'harvard') {
    const yearPart = year ? `(${year})` : '(n.d.)';
    return `${ARCHIVE_SITE_TITLE} ${yearPart} '${story.title}' (${story.era}). Available at: ${permalink} (Accessed: ${ukDate}).`;
  }

  if (style === 'wikipedia') {
    const parts = [
      '{{cite web',
      `title=${escapeWikiParam(story.title)}`,
      `url=${escapeWikiParam(permalink)}`,
      `website=${escapeWikiParam(ARCHIVE_SITE_TITLE)}`,
    ];
    if (year) parts.push(`date=${year}`);
    parts.push(`access-date=${isoDate}`);
    return `${parts.join(' | ')}}}`;
  }

  if (style === 'chicago') {
    return `${ARCHIVE_SITE_TITLE}. "${story.title}." ${story.era}. Accessed ${usDate}. ${permalink}.`;
  }

  if (style === 'mla') {
    return `"${story.title}." ${ARCHIVE_SITE_TITLE}, ${story.era}, ${permalink}. Accessed ${ukDate}.`;
  }

  // BHO style
  return `'${story.title}' (${story.era}), ${ARCHIVE_SITE_TITLE}, ${permalink} [accessed ${ukDate}].`;
}

export interface LandmarkCitationInput {
  id: string;
  title: string;
  era: string;
  gridRef: string;
  lat: number;
  lon: number;
  summary?: string;
}

/**
 * Formats a corridor `MapLandmark` into any supported CitationStyle.
 */
export function formatLandmarkCitation(
  landmark: LandmarkCitationInput,
  style: CitationStyle = 'bho',
  accessDate: Date = new Date()
): string {
  const ukDate = formatAccessDateUk(accessDate);
  const usDate = formatAccessDateUs(accessDate);
  const isoDate = formatAccessDateIso(accessDate);
  const permalink = buildLandmarkArchivePermalink(landmark.id);
  const year = extractYear(landmark.era);
  const coordLabel = `OS Grid ${landmark.gridRef} (${landmark.lat.toFixed(5)}, ${landmark.lon.toFixed(5)})`;

  if (style === 'bibtex') {
    const note = landmark.summary ? `${coordLabel}. ${landmark.summary}` : coordLabel;
    return formatBibtexEntryInline('misc', toBibtexKey('landmark', landmark.id), [
      ['title', landmark.title],
      ['author', ARCHIVE_SITE_TITLE],
      ['year', year],
      ['howpublished', ARCHIVE_SITE_TITLE],
      ['url', permalink],
      ['note', note],
    ]);
  }

  if (style === 'ris') {
    return formatRisRecordInline('MAP', [
      ['ID', landmark.id],
      ['TI', landmark.title],
      ['AU', ARCHIVE_SITE_TITLE],
      ['PB', ARCHIVE_SITE_TITLE],
      ['PY', year],
      ['CY', coordLabel],
      ['UR', permalink],
      ['N1', landmark.summary ?? coordLabel],
    ]);
  }

  if (style === 'harvard') {
    const yearPart = year ? `(${year})` : '(n.d.)';
    return `${ARCHIVE_SITE_TITLE} ${yearPart} '${landmark.title}', ${coordLabel}. Available at: ${permalink} (Accessed: ${ukDate}).`;
  }

  if (style === 'wikipedia') {
    const parts = [
      '{{cite web',
      `title=${escapeWikiParam(landmark.title)}`,
      `url=${escapeWikiParam(permalink)}`,
      `website=${escapeWikiParam(ARCHIVE_SITE_TITLE)}`,
      `location=${escapeWikiParam(coordLabel)}`,
    ];
    if (year) parts.push(`date=${year}`);
    parts.push(`access-date=${isoDate}`);
    return `${parts.join(' | ')}}}`;
  }

  if (style === 'chicago') {
    return `${ARCHIVE_SITE_TITLE}. "${landmark.title}." ${coordLabel}. Accessed ${usDate}. ${permalink}.`;
  }

  if (style === 'mla') {
    return `"${landmark.title}." ${ARCHIVE_SITE_TITLE}, ${coordLabel}, ${permalink}. Accessed ${ukDate}.`;
  }

  // BHO style
  return `'${landmark.title}' (${landmark.era}), ${coordLabel}, ${ARCHIVE_SITE_TITLE}, ${permalink} [accessed ${ukDate}].`;
}

/**
 * Copies plain text to the clipboard using `navigator.clipboard.writeText`
 * with a graceful `<textarea>` fallback for older or insecure contexts.
 */
export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to legacy textarea copy
    }
  }

  if (typeof document === 'undefined' || !document.body) {
    return false;
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    textarea.style.pointerEvents = 'none';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = typeof document.execCommand === 'function' && document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
