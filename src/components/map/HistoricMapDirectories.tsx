import {
  Camera,
  ChevronDown,
  ExternalLink,
  Footprints,
  Image as ImageIcon,
  Layers,
  MapPin,
  Pickaxe,
} from 'lucide-react';
import { memo, type RefObject } from 'react';
import type { WalkingAdventureId } from '../../data/localStories';
import {
  type ArcGisGeoJsonOverlay,
  BGS_BOREHOLES,
  type BgsBoreholeRecord,
  type GeologyWmsOverlay,
  type HistoricAerialView,
  type HistoricOverlayLayer,
  type LocalMapPlate,
  type MapComparisonLayerId,
  type MapLandmark,
  STATUTORY_HERITAGE_RECORDS,
  type StatutoryHeritageRecord,
} from '../../data/mapData';
import { MAP_PLATES_BY_FILE } from '../../data/mapPlatesIndex';
import type { CanonicalWmsId } from '../../data/mapRegistry';
import type { GalleryItem } from '../../data/types';
import type { ParsedCoordinateQuery } from '../../utils/osgb';
import { DISCLOSURE_REVEAL_CLASS, getRotatingChevronClass } from '../../utils/overlayPrimitives';
import type { ComparisonMode } from '../../utils/splitClip';
import {
  formatPlainDistance,
  type GeoPoint,
  getWalkingDistanceFromHome,
  getWalkingDistanceFromOrigin,
} from '../../utils/walkingDistance';
import { EmptyFilterState } from '../EmptyFilterState';
import { SearchInput } from '../SearchInput';
import {
  BOREHOLE_GEORECORDS_COUNT,
  BOREHOLE_PDF_SCAN_COUNT,
  LANDMARK_BY_ID,
  LANDMARK_WALK_BY_ID,
  type PinFilter,
} from './mapLeafletIcons';

interface HistoricMapDirectoriesProps {
  keyword: string;
  q: string;
  onKeywordChange: (value: string) => void;
  parsedCoordinateQuery: ParsedCoordinateQuery | null;
  onJumpToCoordinate: (parsed: ParsedCoordinateQuery) => void;
  totalMatchingLayersAndPlates: number;
  matchingHistoricOverlays: readonly HistoricOverlayLayer[];
  matchingWmsOverlays: readonly GeologyWmsOverlay[];
  matchingArcGisOverlays: readonly ArcGisGeoJsonOverlay[];
  matchingAerialViews: readonly HistoricAerialView[];
  matchingLocalPlates: readonly LocalMapPlate[];
  historicLayerId: MapComparisonLayerId;
  activeWmsIds: readonly CanonicalWmsId[];
  comparisonMode: ComparisonMode;
  onActivateHistoricOverlay: (layerId: MapComparisonLayerId) => void;
  onActivateWmsOverlay: (layerId: CanonicalWmsId) => void;
  onActivateAerialView: (view: HistoricAerialView) => void;
  onActivateLocalPlate: (plate: LocalMapPlate) => void;
  filteredLandmarks: readonly MapLandmark[];
  selectedLandmarkId: string;
  userLocation: GeoPoint | null;
  selectedTrailId: WalkingAdventureId | null;
  onSelectLandmark: (landmark: MapLandmark, opts?: { scrollAndFocus?: boolean }) => void;
  onResetFilters: () => void;
  onSelectImage: (item: GalleryItem, items?: GalleryItem[]) => void;
  filteredBoreholes: readonly BgsBoreholeRecord[];
  filteredStatutoryHeritage: readonly StatutoryHeritageRecord[];
  focusedItemId?: string | null;
  referenceSectionRef: RefObject<HTMLElement | null>;
  referencePanelOpen: boolean;
  onToggleReferencePanel: () => void;
  isReferenceRecordFocused: boolean;
  isPrinting: boolean;
  onFocusStatutoryHeritage: (rec: StatutoryHeritageRecord) => void;
  onFocusBorehole: (bh: BgsBoreholeRecord) => void;
  setPinFilter?: (filter: PinFilter) => void;
}

export const HistoricMapDirectories = memo(function HistoricMapDirectories({
  keyword,
  q,
  onKeywordChange,
  parsedCoordinateQuery,
  onJumpToCoordinate,
  totalMatchingLayersAndPlates,
  matchingHistoricOverlays,
  matchingWmsOverlays,
  matchingArcGisOverlays,
  matchingAerialViews,
  matchingLocalPlates,
  historicLayerId,
  activeWmsIds,
  onActivateHistoricOverlay,
  onActivateWmsOverlay,
  onActivateAerialView,
  onActivateLocalPlate,
  filteredLandmarks,
  selectedLandmarkId,
  userLocation,
  onSelectLandmark,
  onResetFilters,
  onSelectImage,
  filteredBoreholes,
  filteredStatutoryHeritage,
  focusedItemId,
  referenceSectionRef,
  referencePanelOpen,
  onToggleReferencePanel,
  isReferenceRecordFocused,
  isPrinting,
  onFocusStatutoryHeritage,
  onFocusBorehole,
}: HistoricMapDirectoriesProps) {
  const totalReferenceRecords = BGS_BOREHOLES.length + STATUTORY_HERITAGE_RECORDS.length;
  const hasReferenceSearchMatch =
    q.length > 0 && (filteredBoreholes.length > 0 || filteredStatutoryHeritage.length > 0);
  const isReferencePanelExpanded =
    referencePanelOpen || isReferenceRecordFocused || hasReferenceSearchMatch || isPrinting;

  return (
    <>
      {/* Accessible Keyboard-Navigable Landmark & Corridor Photo Directory */}
      <section className="bg-card-surface rounded-2xl border border-border-hairline shadow-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <h3 className="text-lg font-medium text-ink-primary">
              Corridor Landmarks &amp; Geo-Tagged Archive Directory ({filteredLandmarks.length})
            </h3>
            <p className="prose-measure text-copy-secondary text-ink-secondary">
              Select any landmark below to focus the map and inspect its linked historical plates
              with keyboard or screen reader navigation.
            </p>
          </div>
          <div className="print-hidden w-full md:w-72 shrink-0">
            <SearchInput
              id="map-search"
              value={keyword}
              onChange={onKeywordChange}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && parsedCoordinateQuery) {
                  event.preventDefault();
                  onJumpToCoordinate(parsedCoordinateQuery);
                }
              }}
              label="Filter corridor landmarks"
              placeholder="Place, era, OS grid (SJ 906 471), Easting/Northing, or lat, lon…"
              clearLabel="Clear corridor landmarks filter"
            />
          </div>
        </div>

        {parsedCoordinateQuery && (
          <div
            data-testid="coordinate-search-jump"
            className="print-hidden flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-lg bg-paper-bg border border-potteries-brick/40 text-xs text-ink-primary"
          >
            <div className="flex items-center gap-2 min-w-0">
              <MapPin className="w-4 h-4 text-potteries-brick shrink-0" aria-hidden="true" />
              <span>
                Coordinate recognised:{' '}
                <strong className="font-mono-ref">{parsedCoordinateQuery.displayLabel}</strong>
              </span>
            </div>
            <button
              type="button"
              onClick={() => onJumpToCoordinate(parsedCoordinateQuery)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[44px] sm:min-h-[34px] rounded-lg bg-potteries-brick text-scrim-espresso hover:bg-potteries-brick-hover font-semibold cursor-pointer shrink-0"
            >
              <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Jump to {parsedCoordinateQuery.displayLabel}</span>
            </button>
          </div>
        )}

        {q && totalMatchingLayersAndPlates > 0 && (
          <div
            data-testid="map-matching-layers"
            className="print-hidden rounded-xl bg-paper-bg border border-control-border p-3.5 space-y-2.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-brick">
                Matching Map Layers, Aerial Viewpoints &amp; Local Plates (
                {totalMatchingLayersAndPlates})
              </p>
              <span className="text-xs font-mono-ref text-ink-secondary">
                Click any match to activate on the map
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {matchingHistoricOverlays.map((layer) => {
                const active = historicLayerId === layer.id;
                return (
                  <button
                    key={`hist-${layer.id}`}
                    type="button"
                    onClick={() => onActivateHistoricOverlay(layer.id)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[34px] rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                      active
                        ? 'bg-blue-brick text-scrim-espresso border-blue-brick'
                        : 'bg-card-surface text-ink-primary border-control-border hover:bg-surface-muted'
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{layer.label}</span>
                  </button>
                );
              })}
              {matchingWmsOverlays.map((layer) => {
                const active = activeWmsIds.includes(layer.id);
                return (
                  <button
                    key={`wms-${layer.id}`}
                    type="button"
                    onClick={() => onActivateWmsOverlay(layer.id)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[34px] rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                      active
                        ? 'bg-blue-brick text-scrim-espresso border-blue-brick'
                        : 'bg-card-surface text-ink-primary border-control-border hover:bg-surface-muted'
                    }`}
                  >
                    <Pickaxe className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{layer.label}</span>
                  </button>
                );
              })}
              {matchingArcGisOverlays.map((layer) => {
                const active = activeWmsIds.includes(layer.id);
                return (
                  <button
                    key={`arcgis-${layer.id}`}
                    type="button"
                    onClick={() => onActivateWmsOverlay(layer.id)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[34px] rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                      active
                        ? 'bg-blue-brick text-scrim-espresso border-blue-brick'
                        : 'bg-card-surface text-ink-primary border-control-border hover:bg-surface-muted'
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{layer.label}</span>
                  </button>
                );
              })}
              {matchingAerialViews.map((view) => (
                <button
                  key={`aerial-${view.id}`}
                  type="button"
                  onClick={() => {
                    onActivateAerialView(view);
                    const plate = MAP_PLATES_BY_FILE.get(view.imageFile);
                    if (plate) {
                      onSelectImage(plate, [plate]);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[34px] rounded-lg border border-control-border bg-card-surface text-ink-primary hover:bg-surface-muted text-xs font-medium cursor-pointer transition-colors"
                >
                  <Camera
                    className="w-3.5 h-3.5 shrink-0 text-potteries-brick"
                    aria-hidden="true"
                  />
                  <span>
                    {view.archiveRef} ({view.year}) — {view.title}
                  </span>
                </button>
              ))}
              {matchingLocalPlates.map((plate) => (
                <button
                  key={`plate-${plate.layerId}`}
                  type="button"
                  onClick={() => onActivateLocalPlate(plate)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[34px] rounded-lg border border-control-border bg-card-surface text-ink-primary hover:bg-surface-muted text-xs font-medium cursor-pointer transition-colors"
                >
                  <ImageIcon className="w-3.5 h-3.5 shrink-0 text-blue-brick" aria-hidden="true" />
                  <span>{plate.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {filteredLandmarks.length === 0 &&
        !parsedCoordinateQuery &&
        totalMatchingLayersAndPlates === 0 ? (
          <EmptyFilterState
            message="No corridor landmarks match your current search or filter."
            resetLabel="Reset filters"
            onReset={onResetFilters}
          />
        ) : filteredLandmarks.length > 0 ? (
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredLandmarks.map((landmark) => {
              const active = landmark.id === selectedLandmarkId;
              const walk = userLocation
                ? getWalkingDistanceFromOrigin(userLocation, landmark.lat, landmark.lon)
                : (LANDMARK_WALK_BY_ID.get(landmark.id) ??
                  getWalkingDistanceFromHome(landmark.lat, landmark.lon));
              return (
                <li key={landmark.id}>
                  <button
                    type="button"
                    aria-pressed={active}
                    onClick={() => onSelectLandmark(landmark, { scrollAndFocus: true })}
                    className={`w-full text-left p-3.5 rounded-lg border transition-colors cursor-pointer space-y-1.5 ${
                      active
                        ? 'bg-surface-muted border-potteries-brick ring-1 ring-potteries-brick'
                        : 'bg-paper-bg border-control-border hover:bg-surface-muted/70'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 text-xs text-blue-brick font-semibold">
                        <Footprints
                          className="w-3 h-3 shrink-0 text-potteries-brick"
                          aria-hidden="true"
                        />
                        <span>
                          {userLocation
                            ? `${formatPlainDistance(walk.meters)} from you`
                            : formatPlainDistance(walk.meters)}
                        </span>
                      </span>
                      <span className="text-xs text-ink-secondary font-medium tabular-nums">
                        {landmark.era}
                      </span>
                    </div>
                    <p className="text-copy-value font-semibold text-ink-primary">
                      {landmark.shortTitle}
                    </p>
                    <p className="text-copy-meta text-ink-secondary">{landmark.category}</p>
                  </button>
                </li>
              );
            })}
          </ul>
        ) : null}
      </section>

      {/* BGS Onshore Boreholes & Statutory Heritage Reference Panel (collapsed by default) */}
      <section
        ref={referenceSectionRef}
        aria-label="Geological Boreholes and Listed Heritage Records"
        className="bg-card-surface rounded-2xl border border-border-hairline shadow-card p-5 sm:p-6 space-y-5"
      >
        <button
          type="button"
          aria-expanded={isReferencePanelExpanded}
          aria-controls="historic-map-reference-panel"
          onClick={onToggleReferencePanel}
          className="w-full flex items-center justify-between gap-3 text-left cursor-pointer group"
        >
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-ink-primary group-hover:text-blue-brick transition-colors">
              Geological Boreholes &amp; Listed Heritage Records ({totalReferenceRecords})
            </h3>
            <p className="prose-measure text-copy-secondary text-ink-secondary">
              {BGS_BOREHOLES.length} British Geological Survey boreholes ({BOREHOLE_PDF_SCAN_COUNT}{' '}
              open PDF scan logs across SJ84NE &amp; SJ94NW + {BOREHOLE_GEORECORDS_COUNT} GeoRecords
              entries) and {STATUTORY_HERITAGE_RECORDS.length} statutory heritage designations
              across the Bucknall corridor.
            </p>
          </div>
          <ChevronDown
            className={`${getRotatingChevronClass(isReferencePanelExpanded, 'w-5 h-5')} text-ink-secondary`}
            aria-hidden="true"
          />
        </button>

        {isReferencePanelExpanded && (
          <div
            id="historic-map-reference-panel"
            className={`${DISCLOSURE_REVEAL_CLASS} grid grid-cols-1 lg:grid-cols-2 gap-5 items-start pt-2 border-t border-border-hairline`}
          >
            {/* Statutory Heritage */}
            <div className="space-y-3">
              <h4 className="text-xs font-mono-ref uppercase tracking-wider font-semibold text-blue-brick">
                Statutory Heritage Designations (
                {q
                  ? `${filteredStatutoryHeritage.length} of ${STATUTORY_HERITAGE_RECORDS.length}`
                  : STATUTORY_HERITAGE_RECORDS.length}
                )
              </h4>
              <div className="space-y-2">
                {filteredStatutoryHeritage.length === 0 ? (
                  <p className="text-xs text-ink-secondary italic">
                    No statutory heritage designations match “{keyword.trim()}”.
                  </p>
                ) : (
                  filteredStatutoryHeritage.map((rec) => {
                    const targetLandmark = rec.landmarkId
                      ? LANDMARK_BY_ID.get(rec.landmarkId)
                      : undefined;
                    const recordId = `statutory-heritage-${rec.id}`;
                    const isFocused = focusedItemId === recordId;
                    return (
                      <article
                        key={rec.id}
                        data-record-id={recordId}
                        tabIndex={-1}
                        className={`scroll-target-record rounded-lg border p-3 space-y-1.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-brick ${
                          isFocused
                            ? 'bg-potteries-brick/10 border-potteries-brick ring-2 ring-potteries-brick'
                            : 'bg-paper-bg border-control-border'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-mono-ref font-semibold px-2 py-0.5 rounded bg-blue-brick text-scrim-espresso">
                            {rec.reference}
                          </span>
                          <span className="text-xs text-ink-secondary">{rec.designation}</span>
                        </div>
                        <p className="text-copy-value font-semibold text-ink-primary">{rec.name}</p>
                        <p className="text-copy-secondary text-ink-secondary">
                          {rec.distanceNote}
                          {rec.designatedDate ? ` · Designated ${rec.designatedDate}` : ''} ·{' '}
                          {rec.authority}
                        </p>
                        <div className="print-hidden flex flex-wrap items-center gap-3 pt-1">
                          <a
                            href={rec.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-potteries-brick hover:underline"
                          >
                            <span>Official Record</span>
                            <ExternalLink className="w-3 h-3" aria-hidden="true" />
                          </a>
                          <button
                            type="button"
                            onClick={() => onFocusStatutoryHeritage(rec)}
                            className="text-xs font-semibold text-blue-brick hover:underline cursor-pointer"
                          >
                            Focus on Map
                            {targetLandmark ? ` (${targetLandmark.shortTitle})` : ''}
                          </button>
                        </div>
                      </article>
                    );
                  })
                )}
              </div>
            </div>

            {/* BGS Onshore Boreholes */}
            <div className="space-y-3">
              <h4 className="text-xs font-mono-ref uppercase tracking-wider font-semibold text-blue-brick">
                BGS Onshore Boreholes — Bucknall Corridor (
                {q
                  ? `${filteredBoreholes.length} of ${BGS_BOREHOLES.length}`
                  : BGS_BOREHOLES.length}
                )
              </h4>
              <div className="space-y-2 max-h-[460px] overflow-y-auto pr-1">
                {filteredBoreholes.length === 0 ? (
                  <p className="text-xs text-ink-secondary italic">
                    No BGS boreholes match “{keyword.trim()}”.
                  </p>
                ) : (
                  filteredBoreholes.map((bh) => {
                    const targetLandmark = bh.landmarkId
                      ? LANDMARK_BY_ID.get(bh.landmarkId)
                      : undefined;
                    const recordId = `bgs-borehole-${bh.id}`;
                    const isFocused = focusedItemId === recordId;
                    return (
                      <article
                        key={bh.id}
                        data-record-id={recordId}
                        tabIndex={-1}
                        className={`scroll-target-record rounded-lg border p-3 space-y-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-brick ${
                          isFocused
                            ? 'bg-potteries-brick/10 border-potteries-brick ring-2 ring-potteries-brick'
                            : 'bg-paper-bg border-control-border'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-mono-ref font-semibold text-ink-primary">
                            {bh.id} · {bh.year}
                          </span>
                          <span
                            className={`text-xs font-semibold px-2 py-0.5 rounded ${
                              bh.depthRecorded
                                ? 'bg-blue-brick/15 text-blue-brick'
                                : 'bg-brass-gold/15 text-brass-gold'
                            }`}
                          >
                            {bh.depthLabel}
                          </span>
                        </div>
                        <p className="text-copy-value font-semibold text-ink-primary">
                          {bh.series}
                        </p>
                        <p className="text-copy-secondary text-ink-secondary">{bh.accessNote}</p>
                        <div className="print-hidden flex flex-wrap items-center gap-3 pt-0.5">
                          {bh.scanUrl ? (
                            <a
                              href={bh.scanUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-semibold text-potteries-brick hover:underline"
                            >
                              <span>Open BGS PDF Scan</span>
                              <ExternalLink className="w-3 h-3" aria-hidden="true" />
                            </a>
                          ) : (
                            <a
                              href="https://www.bgs.ac.uk/information-hub/borehole-records/"
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-semibold text-ink-secondary hover:text-ink-primary hover:underline"
                            >
                              <span>Request via BGS GeoRecords</span>
                              <ExternalLink className="w-3 h-3" aria-hidden="true" />
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => onFocusBorehole(bh)}
                            className="text-xs font-semibold text-blue-brick hover:underline cursor-pointer"
                          >
                            Focus on Map
                            {targetLandmark ? ` (${targetLandmark.shortTitle})` : ''}
                          </button>
                        </div>
                      </article>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        )}
      </section>
    </>
  );
});
