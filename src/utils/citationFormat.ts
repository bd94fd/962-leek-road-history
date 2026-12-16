import type { SourceRecord } from '../data/sources';
import type { GalleryItem } from '../data/types';

export type CitationStyle = 'bho' | 'chicago' | 'mla';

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

/**
 * Formats a SourceRecord into BHO, Chicago, or MLA academic citation style.
 */
export function formatSourceCitation(
  source: SourceRecord,
  style: CitationStyle = 'bho',
  accessDate: Date = new Date()
): string {
  const refPart = source.archiveRef ? ` [${source.archiveRef}]` : '';
  const urlPart = source.url ? ` ${source.url}` : '';
  const ukDate = formatAccessDateUk(accessDate);
  const usDate = formatAccessDateUs(accessDate);

  if (style === 'chicago') {
    const refSegment = source.archiveRef ? `, ${source.archiveRef}` : '';
    const urlSegment = source.url ? ` ${source.url}.` : '';
    return `${source.repository}. "${source.label}."${refSegment} Accessed ${usDate}.${urlSegment}`.trim();
  }

  if (style === 'mla') {
    const refSegment = source.archiveRef ? `, ${source.archiveRef}` : '';
    const urlSegment = source.url ? `, ${source.url}` : '';
    return `"${source.label}." ${source.repository}${refSegment}${urlSegment}. Accessed ${ukDate}.`;
  }

  // BHO style (British History Online house style)
  return `'${source.label}', ${source.repository}${refPart}${urlPart ? `,${urlPart}` : ''} [accessed ${ukDate}].`;
}

/**
 * Formats a GalleryItem into BHO, Chicago, or MLA academic citation style.
 */
export function formatGalleryCitation(
  item: GalleryItem,
  style: CitationStyle = 'bho',
  accessDate: Date = new Date()
): string {
  const ukDate = formatAccessDateUk(accessDate);
  const usDate = formatAccessDateUs(accessDate);
  const creator = item.creator?.trim();
  const ref = item.archiveRef?.trim();
  const url = item.sourceUrl?.trim();

  if (style === 'chicago') {
    const parts: string[] = [];
    if (creator) parts.push(`${creator}.`);
    parts.push(`"${item.caption}."`);
    parts.push(`${item.date}.`);
    parts.push(`${item.source}${ref ? `, ${ref}` : ''}.`);
    parts.push(`${item.license}.`);
    parts.push(`Accessed ${usDate}.`);
    if (url) parts.push(`${url}.`);
    return parts.join(' ');
  }

  if (style === 'mla') {
    const parts: string[] = [];
    if (creator) parts.push(`${creator}.`);
    parts.push(`"${item.caption}."`);
    parts.push(`${item.source}, ${item.date}${ref ? `, ${ref}` : ''}${url ? `, ${url}` : ''}.`);
    parts.push(`Accessed ${ukDate}.`);
    return parts.join(' ');
  }

  // BHO style
  const creatorPart = creator ? `${creator}, ` : '';
  const refPart = ref ? ` [${ref}]` : '';
  const urlPart = url ? `, ${url}` : '';
  return `${creatorPart}'${item.caption}' (${item.date}), ${item.source}${refPart}, ${item.license}${urlPart} [accessed ${ukDate}].`;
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
