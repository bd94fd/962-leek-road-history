import { Bookmark, BookOpen, Columns2, Image as ImageIcon, MapPin } from 'lucide-react';
import { COMPARISON_PAIRS } from '../data/comparisonPairs';
import { GALLERY_BY_FILE } from '../data/galleryData';
import { MAP_LANDMARKS } from '../data/mapData';
import { SOURCES, type SourceRecord } from '../data/sources';
import type { ComparisonPair, GalleryItem } from '../data/types';
import {
  type CitationStyle,
  formatGalleryCitation,
  formatSourceCitation,
} from '../utils/citationFormat';
import { LANDMARKS_BY_GALLERY_FILE } from '../utils/galleryFilters';
import { getSavedItemKey, type SavedCollectionState } from '../utils/savedCollection';
import { PrintableCorridorMap } from './PrintableCorridorMap';
import { ResponsivePicture } from './ResponsivePicture';

export interface CollectionPrintSheetProps {
  collection: SavedCollectionState;
  citationStyle?: CitationStyle;
}

const COMPARISON_BY_ID = new Map<string, ComparisonPair>(
  COMPARISON_PAIRS.map((pair) => [pair.id, pair])
);
const LANDMARK_BY_ID = new Map(MAP_LANDMARKS.map((lm) => [lm.id, lm]));

export default function CollectionPrintSheet({
  collection,
  citationStyle = 'bho',
}: CollectionPrintSheetProps) {
  const plates: GalleryItem[] = collection.plates
    .map((file) => GALLERY_BY_FILE.get(file))
    .filter((item): item is GalleryItem => Boolean(item));
  const comparisons: ComparisonPair[] = collection.comparisons
    .map((id) => COMPARISON_BY_ID.get(id))
    .filter((pair): pair is ComparisonPair => Boolean(pair));
  const sources: SourceRecord[] = collection.sources
    .map((id) => (SOURCES as Record<string, SourceRecord | undefined>)[id])
    .filter((src): src is SourceRecord => Boolean(src));

  const mappedLandmarkIds = new Set<string>();
  for (const plate of plates) {
    for (const landmarkId of LANDMARKS_BY_GALLERY_FILE.get(plate.file) ?? []) {
      mappedLandmarkIds.add(landmarkId);
    }
  }
  for (const pair of comparisons) {
    if (pair.landmarkId) {
      mappedLandmarkIds.add(pair.landmarkId);
    }
  }

  const mappedLandmarks = Array.from(mappedLandmarkIds)
    .map((id) => LANDMARK_BY_ID.get(id))
    .filter((lm): lm is (typeof MAP_LANDMARKS)[number] => Boolean(lm));

  const packTitle = collection.title?.trim() || 'Saved Research Pack';
  const packDescription = collection.description?.trim();
  const totalCount = plates.length + comparisons.length + sources.length;

  return (
    <article
      data-testid="collection-print-sheet"
      aria-label="Printable Research Brief"
      className="print-section space-y-6 border border-border-hairline rounded-2xl bg-white p-6 text-ink-primary"
    >
      <header className="border-b border-border-hairline pb-4 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-potteries-brick text-white">
            <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
            <span>962 Leek Road &amp; Bucknall Archive · Research Brief</span>
          </span>
          <span className="text-xs font-mono-ref text-ink-secondary tabular-nums">
            {totalCount} {totalCount === 1 ? 'item' : 'items'} · {plates.length} plates ·{' '}
            {comparisons.length} comparisons · {sources.length} sources
          </span>
        </div>
        <h1 className="text-2xl font-semibold text-ink-primary leading-tight">{packTitle}</h1>
        {packDescription && (
          <p className="text-sm text-ink-secondary leading-relaxed">{packDescription}</p>
        )}
      </header>

      {mappedLandmarks.length > 0 && (
        <section aria-label="Mapped locations in this research pack" className="space-y-2">
          <h2 className="flex items-center gap-1.5 text-sm font-semibold text-ink-primary">
            <MapPin className="w-4 h-4 text-potteries-brick" aria-hidden="true" />
            <span>Mapped Corridor Locations ({mappedLandmarks.length})</span>
          </h2>
          <PrintableCorridorMap
            plateKey="osm"
            title={`${packTitle} — Corridor Locations`}
            pins={mappedLandmarks.map((lm, index) => ({
              id: lm.id,
              label: `${index + 1}. ${lm.shortTitle}`,
              badge: String(index + 1),
              lat: lm.lat,
              lon: lm.lon,
              highlighted: lm.isTarget,
            }))}
          />
        </section>
      )}

      {plates.length > 0 && (
        <section aria-label="Archival plates" className="space-y-3">
          <h2 className="flex items-center gap-1.5 text-base font-semibold text-ink-primary border-b border-border-hairline pb-1.5">
            <ImageIcon className="w-4 h-4 text-potteries-brick" aria-hidden="true" />
            <span>Archival Plates ({plates.length})</span>
          </h2>
          <ol className="space-y-3 list-none p-0 m-0">
            {plates.map((plate) => {
              const key = getSavedItemKey('plate', plate.file);
              const note = collection.notes?.[key];
              const tags = collection.tags?.[key] ?? [];
              return (
                <li
                  key={plate.file}
                  className="print-avoid-break rounded-xl border border-border-hairline bg-paper-bg p-3.5 flex items-start gap-3"
                >
                  <div className="w-24 h-20 rounded-lg overflow-hidden bg-surface-muted shrink-0">
                    <ResponsivePicture
                      file={plate.file}
                      alt={plate.alt}
                      variant={plate.variant}
                      mode="thumbnail"
                      sizes="96px"
                      width={96}
                      height={80}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="text-xs font-mono-ref font-semibold text-potteries-brick">
                      {plate.date} · {plate.category}
                      {plate.archiveRef ? ` · ${plate.archiveRef}` : ''}
                    </p>
                    <p className="text-sm font-semibold text-ink-primary leading-snug">
                      {plate.caption}
                    </p>
                    <p className="text-xs text-ink-secondary leading-relaxed">
                      {formatGalleryCitation(plate, citationStyle)}
                    </p>
                    {tags.length > 0 && (
                      <p className="text-[11px] font-mono-ref text-blue-brick">
                        Tags: {tags.join(', ')}
                      </p>
                    )}
                    {note && (
                      <p className="text-xs italic text-ink-primary bg-white border border-border-hairline rounded-md px-2.5 py-1.5 mt-1">
                        Research note: {note}
                      </p>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
      )}

      {comparisons.length > 0 && (
        <section aria-label="Then and Now comparisons" className="space-y-3">
          <h2 className="flex items-center gap-1.5 text-base font-semibold text-ink-primary border-b border-border-hairline pb-1.5">
            <Columns2 className="w-4 h-4 text-potteries-brick" aria-hidden="true" />
            <span>Then &amp; Now Comparisons ({comparisons.length})</span>
          </h2>
          <ol className="space-y-3 list-none p-0 m-0">
            {comparisons.map((pair) => {
              const key = getSavedItemKey('comparison', pair.id);
              const note = collection.notes?.[key];
              const tags = collection.tags?.[key] ?? [];
              return (
                <li
                  key={pair.id}
                  className="print-avoid-break rounded-xl border border-border-hairline bg-paper-bg p-3.5 space-y-1.5"
                >
                  <p className="text-sm font-semibold text-ink-primary">{pair.title}</p>
                  <p className="text-xs font-mono-ref text-blue-brick">
                    {pair.location} · {pair.beforeLabel} vs {pair.afterLabel}
                  </p>
                  <p className="text-xs text-ink-secondary leading-relaxed">{pair.notes}</p>
                  {tags.length > 0 && (
                    <p className="text-[11px] font-mono-ref text-blue-brick">
                      Tags: {tags.join(', ')}
                    </p>
                  )}
                  {note && (
                    <p className="text-xs italic text-ink-primary bg-white border border-border-hairline rounded-md px-2.5 py-1.5">
                      Research note: {note}
                    </p>
                  )}
                </li>
              );
            })}
          </ol>
        </section>
      )}

      {sources.length > 0 && (
        <section aria-label="Bibliography sources" className="space-y-3">
          <h2 className="flex items-center gap-1.5 text-base font-semibold text-ink-primary border-b border-border-hairline pb-1.5">
            <BookOpen className="w-4 h-4 text-potteries-brick" aria-hidden="true" />
            <span>Bibliography &amp; Primary Sources ({sources.length})</span>
          </h2>
          <ol className="space-y-2.5 list-none p-0 m-0">
            {sources.map((src) => {
              const key = getSavedItemKey('source', src.id);
              const note = collection.notes?.[key];
              const tags = collection.tags?.[key] ?? [];
              return (
                <li
                  key={src.id}
                  className="print-avoid-break rounded-xl border border-border-hairline bg-paper-bg p-3 space-y-1"
                >
                  <p className="text-xs font-mono-ref font-semibold text-blue-brick">
                    {src.repository}
                  </p>
                  <p className="text-xs text-ink-primary leading-relaxed">
                    {formatSourceCitation(src, citationStyle)}
                  </p>
                  {tags.length > 0 && (
                    <p className="text-[11px] font-mono-ref text-blue-brick">
                      Tags: {tags.join(', ')}
                    </p>
                  )}
                  {note && (
                    <p className="text-xs italic text-ink-primary bg-white border border-border-hairline rounded-md px-2.5 py-1.5">
                      Research note: {note}
                    </p>
                  )}
                </li>
              );
            })}
          </ol>
        </section>
      )}
    </article>
  );
}
