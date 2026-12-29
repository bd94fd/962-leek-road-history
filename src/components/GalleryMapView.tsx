import { ArrowRight, Grid2x2, Map as MapIcon, MapPin } from 'lucide-react';
import { useMemo } from 'react';
import { LANDMARK_INDEX, type LandmarkIndexEntry } from '../data/landmarkIndex';
import type { GalleryItem } from '../data/types';
import { type GalleryEraFacet, LANDMARKS_BY_GALLERY_FILE } from '../utils/galleryFilters';
import type { MapUrlParams } from '../utils/hashState';
import { suggestLayerForGalleryFilter } from '../utils/leafletLayerHelper';

interface GalleryMapViewProps {
  items: readonly GalleryItem[];
  eraFacet?: GalleryEraFacet;
  selectedDecade?: string;
  onSelectImage: (item: GalleryItem, contextItems: GalleryItem[]) => void;
  onJumpToMap?: (landmarkId: string, mapOverrides?: Partial<MapUrlParams>) => void;
  onSwitchToGrid: () => void;
}

interface LandmarkGroup {
  landmark: LandmarkIndexEntry;
  plates: GalleryItem[];
}

const LANDMARK_BY_ID = new Map<string, LandmarkIndexEntry>(
  LANDMARK_INDEX.map((entry) => [entry.id, entry])
);

/**
 * Lightweight deep-link bridge from Pictures to the primary Time Travel Map (/#tab=map).
 * Retires the duplicate Leaflet map instance so all interactive mapping lives in one place.
 */
export default function GalleryMapView({
  items,
  eraFacet = 'All',
  selectedDecade = 'All',
  onJumpToMap,
  onSwitchToGrid,
}: GalleryMapViewProps) {
  const eraSuggestion = useMemo(
    () => suggestLayerForGalleryFilter(eraFacet, selectedDecade),
    [eraFacet, selectedDecade]
  );

  const mapOverrides = useMemo<Partial<MapUrlParams> | undefined>(() => {
    if (!eraSuggestion) return undefined;
    if (eraSuggestion.kind === 'base') {
      return { base: eraSuggestion.layerId };
    }
    return { historic: eraSuggestion.layerId };
  }, [eraSuggestion]);

  const { groups, mappedPlateCount, unmappedPlateCount } = useMemo(() => {
    const grouped = new Map<string, GalleryItem[]>();
    let mapped = 0;
    let unmapped = 0;

    for (const item of items) {
      const landmarkIds = LANDMARKS_BY_GALLERY_FILE.get(item.file);
      const validIds = landmarkIds?.filter((id) => LANDMARK_BY_ID.has(id)) ?? [];
      if (validIds.length > 0) {
        mapped += 1;
        for (const landmarkId of validIds) {
          const list = grouped.get(landmarkId);
          if (list) {
            list.push(item);
          } else {
            grouped.set(landmarkId, [item]);
          }
        }
      } else {
        unmapped += 1;
      }
    }

    const result: LandmarkGroup[] = [];
    for (const [landmarkId, plates] of grouped.entries()) {
      const landmark = LANDMARK_BY_ID.get(landmarkId);
      if (landmark) {
        result.push({ landmark, plates });
      }
    }
    result.sort((a, b) => b.plates.length - a.plates.length);

    return {
      groups: result,
      mappedPlateCount: mapped,
      unmappedPlateCount: unmapped,
    };
  }, [items]);

  const primaryLandmarkId = groups[0]?.landmark.id ?? '962-leek-road';

  const handleOpenMap = (landmarkId = primaryLandmarkId) => {
    if (onJumpToMap) {
      onJumpToMap(landmarkId, mapOverrides);
      return;
    }
    if (typeof window !== 'undefined') {
      window.location.hash = '#tab=map';
    }
  };

  return (
    <section
      data-testid="gallery-map-view"
      aria-label="Open Pictures on the Time Travel Map"
      className="rounded-2xl bg-card-surface border border-border-hairline p-5 sm:p-6 shadow-card space-y-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5 min-w-0">
          <span className="inline-flex items-center gap-1.5 text-micro-label text-potteries-brick">
            <MapIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Time Travel Map</span>
          </span>
          <h3 className="text-xl font-semibold text-ink-primary leading-snug">
            Explore these locations on the Time Travel Map
          </h3>
          <p
            className="text-sm text-ink-secondary leading-relaxed"
            role="status"
            aria-live="polite"
          >
            <strong>
              {mappedPlateCount} mapped {mappedPlateCount === 1 ? 'photo' : 'photos'}
            </strong>{' '}
            across {groups.length} {groups.length === 1 ? 'landmark' : 'landmarks'}
            {unmappedPlateCount > 0
              ? ` · ${unmappedPlateCount} ${unmappedPlateCount === 1 ? 'photo lacks' : 'photos lack'} map coordinates`
              : ''}
            .
            {eraSuggestion
              ? ` Suggested historic map layer: ${eraSuggestion.label} (${eraSuggestion.reason}).`
              : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {onJumpToMap ? (
            <button
              type="button"
              data-testid="gallery-open-time-travel-map"
              onClick={() => handleOpenMap()}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-xl bg-potteries-brick text-scrim-espresso hover:bg-potteries-brick-hover text-xs font-semibold transition-colors cursor-pointer shadow-card"
            >
              <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Open Time Travel Map</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </button>
          ) : (
            <a
              href="#tab=map"
              data-testid="gallery-open-time-travel-map"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-xl bg-potteries-brick text-scrim-espresso hover:bg-potteries-brick-hover text-xs font-semibold transition-colors shadow-card"
            >
              <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Open Time Travel Map</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </a>
          )}
          <button
            type="button"
            onClick={onSwitchToGrid}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 min-h-[44px] rounded-xl bg-paper-bg text-ink-primary border border-control-border hover:bg-surface-muted text-xs font-semibold transition-colors cursor-pointer"
          >
            <Grid2x2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Back to Pictures Grid</span>
          </button>
        </div>
      </div>

      {groups.length > 0 && (
        <div className="pt-3 border-t border-border-hairline space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
            Jump straight to a mapped landmark
          </p>
          <div className="flex flex-wrap gap-2">
            {groups.slice(0, 12).map(({ landmark, plates }) => (
              <button
                key={landmark.id}
                type="button"
                onClick={() => handleOpenMap(landmark.id)}
                className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-full bg-paper-bg text-ink-primary border border-control-border hover:border-blue-brick hover:text-blue-brick text-xs font-semibold transition-colors cursor-pointer"
              >
                <MapPin className="w-3.5 h-3.5 text-blue-brick shrink-0" aria-hidden="true" />
                <span>{landmark.shortTitle}</span>
                <span className="text-ink-secondary font-normal tabular-nums">
                  ({plates.length})
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
