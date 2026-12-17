import { GALLERY_BY_FILE } from './galleryData';
import type { GalleryItem } from './types';

export {
  GALLERY_ONLY_FILES,
  HOUSE_GALLERY_FILES,
  RESIDENT_EVIDENCE,
  TERRACE_EVIDENCE,
  TIMELINE_EVIDENCE,
} from './evidenceLinkFiles';

export function resolveEvidenceItems(files: readonly string[]): GalleryItem[] {
  const items: GalleryItem[] = [];
  for (const file of files) {
    const match = GALLERY_BY_FILE.get(file);
    if (match) {
      items.push(match);
    } else if ((import.meta as { env?: { DEV?: boolean } }).env?.DEV) {
      throw new Error(`[evidenceLinks] Missing gallery manifest entry for "${file}"`);
    }
  }
  return items;
}
