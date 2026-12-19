import L from 'leaflet';
import { ARCHIVAL_PALETTE } from '../constants/archivalPalette';
import {
  type ClusterNode,
  clusterProjectedPins,
  computeSpiderfyPositions,
  getClusterRadiusForZoom,
  type ProjectedPin,
} from '../utils/mapClustering';

export interface ClusterablePinItem {
  id: string;
  lat: number;
  lon: number;
}

export interface RenderClusteredPinsOptions<T extends ClusterablePinItem> {
  map: L.Map;
  items: readonly T[];
  markersLayer: L.LayerGroup;
  spiderfyLayer: L.LayerGroup;
  expandedClusterId: string | null;
  zoom: number;
  selectedId?: string | null;
  renderSingleMarker: (
    item: T,
    latLng: L.LatLngExpression,
    options: { isSpiderfied: boolean; isSelected: boolean }
  ) => L.Marker;
  renderClusterMarker: (
    cluster: ClusterNode<T> & { kind: 'cluster' },
    isExpanded: boolean
  ) => L.Marker;
  spiderLegColor?: string;
}

/**
 * Shared Leaflet screen-space clustering and radial spiderfy renderer built on
 * `src/utils/mapClustering.ts`. Used by HistoricMapTab (primary & side-by-side maps)
 * and GalleryMapView so cluster radius, expansion, and leg rendering stay consistent.
 */
export function renderClusteredLeafletPins<T extends ClusterablePinItem>({
  map,
  items,
  markersLayer,
  spiderfyLayer,
  expandedClusterId,
  zoom,
  selectedId = null,
  renderSingleMarker,
  renderClusterMarker,
  spiderLegColor = ARCHIVAL_PALETTE.blueBrick,
}: RenderClusteredPinsOptions<T>): {
  nodes: ClusterNode<T>[];
  markerById: Map<string, L.Marker>;
} {
  markersLayer.clearLayers();
  spiderfyLayer.clearLayers();
  const markerById = new Map<string, L.Marker>();

  if (items.length === 0) {
    return { nodes: [], markerById };
  }

  const canProject = typeof map.latLngToLayerPoint === 'function';
  const projected: ProjectedPin<T>[] = items.map((item) => {
    const pt = canProject
      ? map.latLngToLayerPoint([item.lat, item.lon])
      : { x: item.lon * 10000, y: -item.lat * 10000 };
    return {
      id: item.id,
      lat: item.lat,
      lon: item.lon,
      x: pt.x,
      y: pt.y,
      item,
    };
  });

  const radius = getClusterRadiusForZoom(zoom);
  const nodes = clusterProjectedPins(projected, radius);

  for (const node of nodes) {
    if (node.kind === 'single') {
      const item = node.pin.item;
      const marker = renderSingleMarker(item, [item.lat, item.lon], {
        isSpiderfied: false,
        isSelected: item.id === selectedId,
      });
      marker.addTo(markersLayer);
      markerById.set(item.id, marker);
      continue;
    }

    const isExpanded = expandedClusterId === node.id;
    if (isExpanded && canProject && typeof map.layerPointToLatLng === 'function') {
      const offsets = computeSpiderfyPositions({ x: node.x, y: node.y }, node.pins.length);
      node.pins.forEach((pin, idx) => {
        const pos = offsets[idx];
        const spiderLatLng = map.layerPointToLatLng(L.point(pos.x, pos.y));
        L.polyline(
          [
            [node.lat, node.lon],
            [spiderLatLng.lat, spiderLatLng.lng],
          ],
          {
            color: spiderLegColor,
            weight: 1.5,
            opacity: 0.7,
            dashArray: '3 3',
            interactive: false,
          }
        ).addTo(spiderfyLayer);

        const marker = renderSingleMarker(pin.item, [spiderLatLng.lat, spiderLatLng.lng], {
          isSpiderfied: true,
          isSelected: pin.item.id === selectedId,
        });
        marker.addTo(spiderfyLayer);
        markerById.set(pin.item.id, marker);
      });
      continue;
    }

    const clusterMarker = renderClusterMarker(node, false);
    clusterMarker.addTo(markersLayer);
  }

  return { nodes, markerById };
}
