import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Compass, Grid2x2, MapPin, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CORRIDOR_CENTER } from '../data/corridorCenter';
import { LANDMARK_INDEX, type LandmarkIndexEntry } from '../data/landmarkIndex';
import type { GalleryItem } from '../data/types';
import { LANDMARKS_BY_GALLERY_FILE } from '../utils/galleryFilters';
import {
  clusterProjectedPins,
  computeSpiderfyPositions,
  findCoincidentPinGroups,
  getClusterRadiusForZoom,
  type ProjectedPin,
} from '../utils/mapClustering';
import { prefersReducedMotion } from '../utils/motion';
import { ResponsivePicture } from './ResponsivePicture';

export interface GalleryMapViewProps {
  items: readonly GalleryItem[];
  onSelectImage: (item: GalleryItem, contextItems: GalleryItem[]) => void;
  onJumpToMap?: (landmarkId: string) => void;
  onSwitchToGrid: () => void;
}

interface LandmarkGroup {
  landmark: LandmarkIndexEntry;
  plates: GalleryItem[];
}

const LANDMARK_BY_ID = new Map<string, LandmarkIndexEntry>(
  LANDMARK_INDEX.map((entry) => [entry.id, entry])
);

type PopupOpener =
  { kind: 'marker'; landmarkId: string } | { kind: 'chip'; element: HTMLButtonElement };

function formatPinAriaLabel(shortTitle: string, count: number): string {
  return `${shortTitle} (${count} ${count === 1 ? 'plate' : 'plates'})`;
}

function formatClusterLabel(landmarkCount: number, plateCount: number): string {
  return `${landmarkCount} ${landmarkCount === 1 ? 'landmark' : 'landmarks'} · ${plateCount} ${plateCount === 1 ? 'plate' : 'plates'}`;
}

function createPinIcon(count: number, isSelected: boolean): L.DivIcon {
  const bg = isSelected ? '#A63D2F' : '#1F4E5F';
  const ring = isSelected ? '0 0 0 3px rgba(166,61,47,0.28)' : '0 2px 6px rgba(0,0,0,0.28)';
  const label = count > 1 ? String(count) : '•';
  return L.divIcon({
    className: 'gallery-map-pin-icon',
    html: `<span aria-hidden="true" style="display:flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:9999px;background:${bg};color:#ffffff;font-family:var(--font-mono,monospace);font-size:12px;font-weight:700;border:2px solid #ffffff;box-shadow:${ring};cursor:pointer;">${label}</span>`,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
  });
}

function createClusterIcon(plateCount: number, hasSelected: boolean): L.DivIcon {
  const bg = hasSelected ? '#A63D2F' : '#1F4E5F';
  const outerRing = hasSelected ? 'rgba(166,61,47,0.28)' : 'rgba(31,78,95,0.24)';
  const size = plateCount >= 100 ? 44 : 38;
  const anchor = size / 2;
  return L.divIcon({
    className: 'gallery-map-cluster-icon',
    html: `<span aria-hidden="true" style="display:flex;align-items:center;justify-content:center;width:${size}px;height:${size}px;border-radius:9999px;background:${bg};color:#ffffff;font-family:var(--font-mono,monospace);font-size:12px;font-weight:700;border:2.5px solid #ffffff;box-shadow:0 0 0 5px ${outerRing}, 0 2px 8px rgba(0,0,0,0.28);cursor:pointer;">${plateCount}</span>`,
    iconSize: [size, size],
    iconAnchor: [anchor, anchor],
  });
}

function syncGalleryMarkerA11y(
  marker: L.Marker,
  shortTitle: string,
  plateCount: number,
  isSelected: boolean
) {
  const el = marker.getElement?.();
  if (!el) return;
  el.setAttribute('role', 'button');
  el.setAttribute('tabindex', '0');
  el.setAttribute('aria-label', formatPinAriaLabel(shortTitle, plateCount));
  el.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
}

export default function GalleryMapView({
  items,
  onSelectImage,
  onJumpToMap,
  onSwitchToGrid,
}: GalleryMapViewProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const spiderfyLayerRef = useRef<L.LayerGroup | null>(null);
  const markerByIdRef = useRef<Map<string, L.Marker>>(new Map());
  const clusterMetaByIdRef = useRef<
    Map<
      string,
      {
        marker: L.Marker;
        plateCount: number;
        landmarkIds: Set<string>;
      }
    >
  >(new Map());
  const popupOpenerRef = useRef<PopupOpener | null>(null);
  const closePopupBtnRef = useRef<HTMLButtonElement | null>(null);
  const [selectedLandmarkId, setSelectedLandmarkId] = useState<string | null>(null);
  const selectedLandmarkIdRef = useRef<string | null>(selectedLandmarkId);
  selectedLandmarkIdRef.current = selectedLandmarkId;
  const [mapZoom, setMapZoom] = useState<number | null>(null);
  const mapZoomRef = useRef<number>(CORRIDOR_CENTER.zoom);
  if (mapZoom !== null) {
    mapZoomRef.current = mapZoom;
  }
  const [expandedClusterId, setExpandedClusterId] = useState<string | null>(null);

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

    return {
      groups: result,
      mappedPlateCount: mapped,
      unmappedPlateCount: unmapped,
    };
  }, [items]);

  const selectedGroup = useMemo(() => {
    if (!selectedLandmarkId) return null;
    return groups.find((g) => g.landmark.id === selectedLandmarkId) ?? null;
  }, [groups, selectedLandmarkId]);

  useEffect(() => {
    if (selectedLandmarkId && !groups.some((g) => g.landmark.id === selectedLandmarkId)) {
      setSelectedLandmarkId(null);
      popupOpenerRef.current = null;
    }
  }, [groups, selectedLandmarkId]);

  const closePopup = useCallback(() => {
    const opener = popupOpenerRef.current;
    popupOpenerRef.current = null;
    setSelectedLandmarkId(null);
    const restoreFocus = () => {
      if (!opener) return;
      if (opener.kind === 'marker') {
        const el = markerByIdRef.current.get(opener.landmarkId)?.getElement?.();
        if (el?.isConnected) {
          el.focus();
        }
      } else if (opener.element.isConnected) {
        opener.element.focus();
      }
    };
    if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
      window.requestAnimationFrame(restoreFocus);
    } else {
      restoreFocus();
    }
  }, []);

  // Move focus to popup close button when a landmark popup opens
  useEffect(() => {
    if (!selectedGroup) return;
    const focusClose = () => {
      closePopupBtnRef.current?.focus();
    };
    if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
      window.requestAnimationFrame(focusClose);
    } else {
      focusClose();
    }
  }, [selectedGroup]);

  // Allow Escape to dismiss the landmark popup when no modal dialog or global search popover is open
  useEffect(() => {
    if (!selectedLandmarkId) return;
    const handleEscape = (event: globalThis.KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      if (document.querySelector('dialog[open]')) return;
      if (document.getElementById('global-archive-search-results')) return;
      event.preventDefault();
      closePopup();
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [selectedLandmarkId, closePopup]);

  // Initialize Leaflet map once
  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container || mapRef.current) return;

    const map = L.map(container, {
      center: [CORRIDOR_CENTER.lat, CORRIDOR_CENTER.lon],
      zoom: CORRIDOR_CENTER.zoom,
      scrollWheelZoom: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    const spiderfyGroup = L.layerGroup().addTo(map);
    const layerGroup = L.layerGroup().addTo(map);
    mapRef.current = map;
    spiderfyLayerRef.current = spiderfyGroup;
    markersLayerRef.current = layerGroup;

    const handleZoomEnd = () => {
      const nextZoom = typeof map.getZoom === 'function' ? map.getZoom() : CORRIDOR_CENTER.zoom;
      setMapZoom(nextZoom);
      setExpandedClusterId(null);
    };
    map.on('zoomend', handleZoomEnd);

    return () => {
      map.off('zoomend', handleZoomEnd);
      markerByIdRef.current.clear();
      clusterMetaByIdRef.current.clear();
      map.remove();
      mapRef.current = null;
      markersLayerRef.current = null;
      spiderfyLayerRef.current = null;
    };
  }, []);

  // Auto-fit bounds whenever filtered groups change
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    setExpandedClusterId(null);

    if (typeof map.invalidateSize === 'function') {
      map.invalidateSize();
    }

    if (groups.length === 0) {
      map.setView([CORRIDOR_CENTER.lat, CORRIDOR_CENTER.lon], CORRIDOR_CENTER.zoom);
      setMapZoom(CORRIDOR_CENTER.zoom);
      return;
    }

    if (!selectedLandmarkIdRef.current) {
      if (groups.length === 1) {
        map.setView([groups[0].landmark.lat, groups[0].landmark.lon], 16);
      } else {
        const boundsPoints: [number, number][] = groups.map((g) => [
          g.landmark.lat,
          g.landmark.lon,
        ]);
        map.fitBounds(L.latLngBounds(boundsPoints), {
          padding: [32, 32],
          maxZoom: 16,
        });
      }
      setMapZoom(typeof map.getZoom === 'function' ? map.getZoom() : CORRIDOR_CENTER.zoom);
    }
  }, [groups]);

  // Build clustered / spiderfied markers whenever groups, zoom, or expanded cluster changes
  useEffect(() => {
    const map = mapRef.current;
    const layerGroup = markersLayerRef.current;
    const spiderfyGroup = spiderfyLayerRef.current;
    if (!map || !layerGroup || mapZoom === null) return;

    layerGroup.clearLayers();
    spiderfyGroup?.clearLayers();
    markerByIdRef.current.clear();
    clusterMetaByIdRef.current.clear();

    if (groups.length === 0) {
      return;
    }

    const mountSinglePin = (group: LandmarkGroup, overrideLatLng?: [number, number]) => {
      const { landmark, plates } = group;
      const isSelected = landmark.id === selectedLandmarkIdRef.current;
      const ariaLabel = formatPinAriaLabel(landmark.shortTitle, plates.length);
      const marker = L.marker(overrideLatLng ?? [landmark.lat, landmark.lon], {
        icon: createPinIcon(plates.length, isSelected),
        title: ariaLabel,
        alt: ariaLabel,
        zIndexOffset: isSelected ? 400 : 100,
      });

      marker.on('click', () => {
        popupOpenerRef.current = { kind: 'marker', landmarkId: landmark.id };
        setSelectedLandmarkId(landmark.id);
      });
      marker.on('keydown', (leafletEvent: L.LeafletKeyboardEvent) => {
        const orig = (leafletEvent as { originalEvent?: globalThis.KeyboardEvent })?.originalEvent;
        if (!orig) return;
        const key = orig.key;
        if (key === 'Enter' || key === ' ' || key === 'Spacebar') {
          orig.preventDefault();
          orig.stopPropagation();
          popupOpenerRef.current = { kind: 'marker', landmarkId: landmark.id };
          setSelectedLandmarkId(landmark.id);
        }
      });
      marker.addTo(layerGroup);
      syncGalleryMarkerA11y(marker, landmark.shortTitle, plates.length, isSelected);
      markerByIdRef.current.set(landmark.id, marker);
    };

    const canProject =
      typeof map.latLngToLayerPoint === 'function' && typeof map.layerPointToLatLng === 'function';

    if (!canProject) {
      for (const group of groups) {
        mountSinglePin(group);
      }
      return;
    }

    const projected: ProjectedPin<LandmarkGroup>[] = groups.map((group) => {
      const pt = map.latLngToLayerPoint([group.landmark.lat, group.landmark.lon]);
      return {
        id: group.landmark.id,
        lat: group.landmark.lat,
        lon: group.landmark.lon,
        x: pt.x,
        y: pt.y,
        item: group,
      };
    });

    const spiderfyGroupPins = (
      hub: { lat: number; lon: number; x: number; y: number },
      pins: ProjectedPin<LandmarkGroup>[],
      minRadiusPx: number,
      dashArray: string
    ) => {
      const offsets = computeSpiderfyPositions({ x: hub.x, y: hub.y }, pins.length, minRadiusPx);
      pins.forEach((pin, idx) => {
        const offset = offsets[idx];
        const fannedLatLng = map.layerPointToLatLng(L.point(offset.x, offset.y));
        if (spiderfyGroup) {
          L.polyline(
            [
              [hub.lat, hub.lon],
              [fannedLatLng.lat, fannedLatLng.lng],
            ],
            {
              color: '#57524C',
              weight: 1.5,
              dashArray,
              opacity: 0.8,
            }
          ).addTo(spiderfyGroup);
        }
        mountSinglePin(pin.item, [fannedLatLng.lat, fannedLatLng.lng]);
      });
    };

    const radius = getClusterRadiusForZoom(mapZoom);
    if (radius === 0) {
      const { coincidentGroups, standalonePins } = findCoincidentPinGroups(projected, 5);
      for (const pin of standalonePins) {
        mountSinglePin(pin.item);
      }
      for (const groupPins of coincidentGroups) {
        const cx = groupPins.reduce((acc, p) => acc + p.x, 0) / groupPins.length;
        const cy = groupPins.reduce((acc, p) => acc + p.y, 0) / groupPins.length;
        const hubLat = groupPins.reduce((acc, p) => acc + p.lat, 0) / groupPins.length;
        const hubLon = groupPins.reduce((acc, p) => acc + p.lon, 0) / groupPins.length;
        spiderfyGroupPins({ lat: hubLat, lon: hubLon, x: cx, y: cy }, groupPins, 32, '3 3');
      }
      return;
    }

    const nodes = clusterProjectedPins(projected, radius);
    for (const node of nodes) {
      if (node.kind === 'single') {
        mountSinglePin(node.pin.item);
      } else if (expandedClusterId === node.id) {
        spiderfyGroupPins(
          { lat: node.lat, lon: node.lon, x: node.x, y: node.y },
          node.pins,
          34,
          '4 3'
        );
      } else {
        const landmarkCount = node.pins.length;
        const plateCount = node.pins.reduce((sum, p) => sum + p.item.plates.length, 0);
        const landmarkIds = new Set(node.pins.map((p) => p.id));
        const hasSelected =
          selectedLandmarkIdRef.current !== null && landmarkIds.has(selectedLandmarkIdRef.current);
        const summary = formatClusterLabel(landmarkCount, plateCount);
        const actionHint = mapZoom >= 17 ? 'expand' : 'zoom in';
        const tooltipLabel = `${summary} — click to ${actionHint}`;
        const ariaLabel = `${summary} — press Enter to ${actionHint}`;

        const clusterMarker = L.marker([node.lat, node.lon], {
          icon: createClusterIcon(plateCount, hasSelected),
          title: tooltipLabel,
          alt: ariaLabel,
          zIndexOffset: hasSelected ? 350 : 250,
        });
        clusterMarker.bindTooltip?.(tooltipLabel, { direction: 'top', offset: [0, -20] });

        const activateCluster = () => {
          const currentZoom = mapZoomRef.current;
          if (currentZoom >= 17) {
            setExpandedClusterId(node.id);
            return;
          }
          const animate = !prefersReducedMotion();
          const hasSpread = node.pins.some(
            (p) =>
              Math.abs(p.lat - node.pins[0].lat) > 1e-5 || Math.abs(p.lon - node.pins[0].lon) > 1e-5
          );
          if (hasSpread && typeof map.fitBounds === 'function') {
            map.fitBounds(
              L.latLngBounds(node.pins.map((p) => [p.lat, p.lon] as [number, number])),
              {
                padding: [48, 48],
                maxZoom: 17,
                animate,
              }
            );
            const afterZoom = typeof map.getZoom === 'function' ? map.getZoom() : currentZoom;
            if (afterZoom <= currentZoom && typeof map.setView === 'function') {
              map.setView([node.lat, node.lon], Math.min(17, currentZoom + 2), { animate });
            }
          } else if (typeof map.setView === 'function') {
            map.setView([node.lat, node.lon], Math.min(17, currentZoom + 2), { animate });
          }
        };

        clusterMarker.on('click', activateCluster);
        clusterMarker.on('keydown', (leafletEvent: L.LeafletKeyboardEvent) => {
          const orig = (leafletEvent as { originalEvent?: globalThis.KeyboardEvent })
            ?.originalEvent;
          if (!orig) return;
          if (orig.key === 'Enter' || orig.key === ' ' || orig.key === 'Spacebar') {
            orig.preventDefault();
            orig.stopPropagation();
            activateCluster();
          }
        });
        clusterMarker.addTo(layerGroup);
        const el = clusterMarker.getElement?.();
        if (el) {
          el.setAttribute('role', 'button');
          el.setAttribute('tabindex', '0');
          el.setAttribute('aria-label', ariaLabel);
        }
        clusterMetaByIdRef.current.set(node.id, {
          marker: clusterMarker,
          plateCount,
          landmarkIds,
        });
      }
    }
  }, [groups, mapZoom, expandedClusterId]);

  // Update live marker and cluster icons in place on selection change
  useEffect(() => {
    for (const { landmark, plates } of groups) {
      const marker = markerByIdRef.current.get(landmark.id);
      if (!marker) continue;
      const isSelected = landmark.id === selectedLandmarkId;
      marker.setIcon(createPinIcon(plates.length, isSelected));
      syncGalleryMarkerA11y(marker, landmark.shortTitle, plates.length, isSelected);
    }
    for (const meta of clusterMetaByIdRef.current.values()) {
      const hasSelected = selectedLandmarkId !== null && meta.landmarkIds.has(selectedLandmarkId);
      meta.marker.setIcon(createClusterIcon(meta.plateCount, hasSelected));
    }
  }, [groups, selectedLandmarkId]);

  return (
    <div data-testid="gallery-map-view" className="space-y-3">
      {/* Status bar reporting mapped vs unmapped plate counts */}
      <div
        role="status"
        aria-live="polite"
        className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white border border-border-hairline px-4 py-2.5 shadow-card"
      >
        <div className="flex flex-wrap items-center gap-2 text-xs text-ink-primary">
          <MapPin className="w-4 h-4 text-[#1F4E5F] shrink-0" aria-hidden="true" />
          <span className="font-semibold">
            {mappedPlateCount} mapped {mappedPlateCount === 1 ? 'plate' : 'plates'} across{' '}
            {groups.length} {groups.length === 1 ? 'landmark' : 'landmarks'}
          </span>
          {unmappedPlateCount > 0 && (
            <span className="font-mono-ref text-ink-secondary">
              · {unmappedPlateCount} {unmappedPlateCount === 1 ? 'plate lacks' : 'plates lack'} map
              coordinates
            </span>
          )}
        </div>
        {unmappedPlateCount > 0 && (
          <button
            type="button"
            onClick={onSwitchToGrid}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[44px] sm:min-h-[34px] rounded-lg bg-paper-bg border border-control-border text-xs font-semibold text-ink-primary hover:bg-surface-muted cursor-pointer transition-colors"
          >
            <Grid2x2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>View all in All Plates</span>
          </button>
        )}
      </div>

      {groups.length === 0 && (
        <div className="rounded-2xl bg-white border border-border-hairline p-8 text-center space-y-3 shadow-card">
          <p className="text-sm font-semibold text-ink-primary">
            None of the {items.length} filtered {items.length === 1 ? 'plate has' : 'plates have'}{' '}
            map coordinates.
          </p>
          <p className="text-xs text-ink-secondary">
            Switch back to All Plates to inspect unmapped archival records, or broaden your filters.
          </p>
          <button
            type="button"
            onClick={onSwitchToGrid}
            className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[44px] rounded-xl bg-ink-primary text-white hover:bg-potteries-brick text-xs font-semibold cursor-pointer transition-colors"
          >
            <Grid2x2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Switch to All Plates</span>
          </button>
        </div>
      )}

      <section
        aria-label="Interactive map of filtered archival gallery plates"
        aria-hidden={groups.length === 0 || undefined}
        className={`relative rounded-2xl border border-border-hairline bg-white overflow-hidden shadow-card ${
          groups.length === 0 ? 'hidden' : ''
        }`}
      >
        <div ref={mapContainerRef} className="w-full h-[56vh] min-h-[360px] max-h-[620px] z-0" />

        {/* Selected landmark thumbnail popup overlay */}
        {selectedGroup && (
          <aside
            data-testid="gallery-map-popup"
            aria-label={`Plates at ${selectedGroup.landmark.shortTitle}`}
            className="popover-reveal absolute inset-x-3 bottom-3 sm:inset-x-auto sm:right-3 sm:top-3 sm:bottom-3 sm:w-80 z-[400] rounded-2xl bg-white/95 backdrop-blur-sm border border-control-border shadow-floating flex flex-col max-h-[55%] sm:max-h-none overflow-hidden"
          >
            <div className="shrink-0 flex items-start justify-between gap-2 px-3.5 py-2.5 border-b border-border-hairline bg-paper-bg">
              <div className="min-w-0">
                <p className="text-xs font-mono-ref text-potteries-brick font-semibold">
                  {selectedGroup.plates.length}{' '}
                  {selectedGroup.plates.length === 1 ? 'matching plate' : 'matching plates'}
                </p>
                <h3 className="text-sm font-semibold text-ink-primary leading-snug">
                  {selectedGroup.landmark.shortTitle}
                </h3>
              </div>
              <button
                ref={closePopupBtnRef}
                type="button"
                onClick={closePopup}
                aria-label="Close landmark plates popup"
                className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] sm:min-w-[32px] sm:min-h-[32px] rounded-lg text-ink-secondary hover:bg-surface-muted hover:text-ink-primary transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto p-2.5 space-y-2">
              {selectedGroup.plates.map((plate) => (
                <button
                  key={plate.file}
                  type="button"
                  onClick={() => onSelectImage(plate, selectedGroup.plates)}
                  className="w-full text-left flex items-start gap-2.5 p-2 min-h-[44px] rounded-xl border border-control-border bg-white hover:border-potteries-brick hover:bg-paper-bg cursor-pointer transition-colors"
                >
                  <span className="w-16 h-12 rounded-lg overflow-hidden bg-surface-muted shrink-0 block">
                    <ResponsivePicture
                      file={plate.file}
                      alt={plate.alt}
                      variant={plate.variant}
                      mode="thumbnail"
                      sizes="64px"
                      width={64}
                      height={48}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  </span>
                  <span className="min-w-0 flex-1 space-y-0.5">
                    <span className="block text-[11px] font-mono-ref font-semibold text-potteries-brick">
                      {plate.date}
                    </span>
                    <span className="block text-xs font-medium text-ink-primary line-clamp-2 leading-snug">
                      {plate.caption}
                    </span>
                  </span>
                </button>
              ))}
            </div>

            {onJumpToMap && (
              <div className="shrink-0 px-3 py-2 border-t border-border-hairline bg-paper-bg">
                <button
                  type="button"
                  onClick={() => onJumpToMap(selectedGroup.landmark.id)}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[44px] sm:min-h-[36px] rounded-xl bg-[#1F4E5F] hover:bg-[#163B49] text-white text-xs font-semibold cursor-pointer transition-colors"
                >
                  <Compass className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Open in Historic Map</span>
                </button>
              </div>
            )}
          </aside>
        )}
      </section>

      {/* Accessible keyboard landmark quick-index below map */}
      {groups.length > 0 && (
        <div className="rounded-2xl bg-white border border-border-hairline p-3 shadow-card space-y-2">
          <p className="text-[11px] font-mono-ref text-ink-secondary">
            Select a map pin or landmark below to inspect its matching plates:
          </p>
          <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
            {groups.map(({ landmark, plates }) => {
              const active = selectedLandmarkId === landmark.id;
              return (
                <button
                  key={landmark.id}
                  type="button"
                  aria-pressed={active}
                  onClick={(event) => {
                    popupOpenerRef.current = { kind: 'chip', element: event.currentTarget };
                    setSelectedLandmarkId(landmark.id);
                    setExpandedClusterId(null);
                    mapRef.current?.setView([landmark.lat, landmark.lon], 18, {
                      animate: !prefersReducedMotion(),
                    });
                  }}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[44px] sm:min-h-[32px] rounded-full text-xs font-medium border cursor-pointer transition-colors ${
                    active
                      ? 'bg-potteries-brick text-white border-potteries-brick'
                      : 'bg-paper-bg text-ink-primary border-control-border hover:bg-surface-muted'
                  }`}
                >
                  <span>{landmark.shortTitle}</span>
                  <span
                    className={`font-mono-ref text-[10px] px-1.5 py-0.5 rounded-full ${
                      active ? 'bg-white/20 text-white' : 'bg-surface-muted text-ink-secondary'
                    }`}
                  >
                    {plates.length}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
