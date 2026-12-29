import {
  type KeyboardEvent,
  type RefObject,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  getAdventureSummaryById,
  getStorySummariesForAdventure,
  getStorySummariesForLandmark,
  type LocalStorySummary,
  type WalkingAdventureId,
} from '../../data/localStoriesIndex';
import {
  ARCGIS_GEOJSON_OVERLAYS,
  BGS_BOREHOLES,
  GEOLOGY_WMS_OVERLAYS,
  type GuidedTourStop,
  HISTORIC_AERIAL_VIEWS,
  HISTORIC_OVERLAYS,
  LOCAL_MAP_PLATES,
  MAP_LANDMARKS,
  type MapLandmark,
  STATUTORY_HERITAGE_RECORDS,
} from '../../data/mapData';
import { MAP_PLATES_BY_FILE } from '../../data/mapPlatesIndex';
import { MAP_PIN_FILTER_IDS } from '../../data/mapRegistry';
import type { GalleryItem } from '../../data/types';
import { parseCoordinateQuery } from '../../utils/osgb';
import {
  filterPublicLandmarks,
  isPrivateLandmarkId,
  PUBLIC_DEFAULT_LANDMARK_ID,
} from '../../utils/publicVisibility';
import {
  matchesArcGisOverlayQuery,
  matchesBoreholeQuery,
  matchesGeologyWmsQuery,
  matchesHistoricAerialViewQuery,
  matchesHistoricOverlayQuery,
  matchesLandmarkQuery,
  matchesLocalMapPlateQuery,
  matchesStatutoryHeritageQuery,
  normalizeQuery,
} from '../../utils/searchPredicates';
import {
  LANDMARK_BY_ID,
  matchesPinFilter,
  PIN_FILTER_COUNTS,
  type PinFilter,
} from './mapLeafletIcons';

export type GalleryDataModule = typeof import('../../data/galleryData');
let cachedGalleryDataModule: GalleryDataModule | null = null;

export function getCachedGalleryDataModule(): GalleryDataModule | null {
  return cachedGalleryDataModule;
}

export function setCachedGalleryDataModule(mod: GalleryDataModule): void {
  cachedGalleryDataModule = mod;
}

interface UseHistoricMapFiltersOptions {
  isPrinting: boolean;
  keyword: string;
  pinFilter: PinFilter;
  selectedTrailId: WalkingAdventureId | null;
  trailStopIndex: number;
  tourActive: boolean;
  activeTourStops: readonly GuidedTourStop[];
  selectedId: string;
  plottedPackLandmarkIds: readonly string[] | null;
  inspectorTab: 'overview' | 'plates' | 'sources';
  setInspectorTab: (tab: 'overview' | 'plates' | 'sources') => void;
  inspectorTabRefs: RefObject<Record<'overview' | 'plates' | 'sources', HTMLButtonElement | null>>;
  focusedStoryId?: string | null;
  includePrivate962?: boolean;
}

export function useHistoricMapFilters({
  isPrinting,
  keyword,
  pinFilter,
  selectedTrailId,
  trailStopIndex,
  tourActive,
  activeTourStops,
  selectedId,
  plottedPackLandmarkIds,
  inspectorTab,
  setInspectorTab,
  inspectorTabRefs,
  focusedStoryId = null,
  includePrivate962 = false,
}: UseHistoricMapFiltersOptions) {
  const visibleMapLandmarks = useMemo(
    () => filterPublicLandmarks(MAP_LANDMARKS, includePrivate962),
    [includePrivate962]
  );
  const pinFilterCounts = useMemo<Record<PinFilter, number>>(() => {
    if (includePrivate962) return PIN_FILTER_COUNTS;
    const counts = {} as Record<PinFilter, number>;
    for (const filter of MAP_PIN_FILTER_IDS) {
      counts[filter] = visibleMapLandmarks.filter((lm) => matchesPinFilter(lm, filter)).length;
    }
    return counts;
  }, [includePrivate962, visibleMapLandmarks]);
  const defaultLandmark = useMemo(
    () =>
      includePrivate962
        ? MAP_LANDMARKS[0]
        : (LANDMARK_BY_ID.get(PUBLIC_DEFAULT_LANDMARK_ID) ??
          visibleMapLandmarks[0] ??
          MAP_LANDMARKS[0]),
    [includePrivate962, visibleMapLandmarks]
  );
  const activeAdventure = useMemo(
    () => (selectedTrailId ? getAdventureSummaryById(selectedTrailId) : undefined),
    [selectedTrailId]
  );
  const activeTrailStories = useMemo(
    () => (selectedTrailId ? getStorySummariesForAdventure(selectedTrailId) : []),
    [selectedTrailId]
  );
  const trailStopsByLandmarkId = useMemo(() => {
    const map = new Map<
      string,
      Array<{ story: LocalStorySummary; stopNumber: number; stopIndex: number }>
    >();
    activeTrailStories.forEach((story, idx) => {
      const list = map.get(story.landmarkId) ?? [];
      list.push({ story, stopNumber: idx + 1, stopIndex: idx });
      map.set(story.landmarkId, list);
    });
    return map;
  }, [activeTrailStories]);

  const trailStoryByLandmarkId = useMemo(() => {
    const map = new Map<string, { story: LocalStorySummary; stopNumber: number }>();
    for (const [landmarkId, stops] of trailStopsByLandmarkId.entries()) {
      const activeEntry = stops.find((entry) => entry.stopIndex === trailStopIndex) ?? stops[0];
      map.set(landmarkId, { story: activeEntry.story, stopNumber: activeEntry.stopNumber });
    }
    return map;
  }, [trailStopsByLandmarkId, trailStopIndex]);

  const q = normalizeQuery(keyword);
  const parsedCoordinateQuery = useMemo(() => parseCoordinateQuery(keyword), [keyword]);
  const plottedPackLandmarkSet = useMemo(
    () =>
      plottedPackLandmarkIds && plottedPackLandmarkIds.length > 0
        ? new Set(plottedPackLandmarkIds)
        : null,
    [plottedPackLandmarkIds]
  );

  const activeTourLandmarks = useMemo(() => {
    if (!tourActive) return [];
    const seen = new Set<string>();
    const result: MapLandmark[] = [];
    for (const stop of activeTourStops) {
      if (seen.has(stop.landmarkId)) continue;
      const lm = LANDMARK_BY_ID.get(stop.landmarkId);
      if (lm) {
        seen.add(stop.landmarkId);
        result.push(lm);
      }
    }
    return result;
  }, [tourActive, activeTourStops]);

  const activeTrailLandmarks = useMemo(() => {
    if (!selectedTrailId) return [];
    const seen = new Set<string>();
    const result: MapLandmark[] = [];
    for (const story of activeTrailStories) {
      if (seen.has(story.landmarkId)) continue;
      const lm = LANDMARK_BY_ID.get(story.landmarkId);
      if (!lm) continue;
      seen.add(story.landmarkId);
      result.push(lm);
    }
    return result;
  }, [selectedTrailId, activeTrailStories]);

  const filteredLandmarks = useMemo(() => {
    const base = plottedPackLandmarkSet
      ? visibleMapLandmarks.filter((l) => plottedPackLandmarkSet.has(l.id))
      : tourActive && activeTourLandmarks.length > 0
        ? filterPublicLandmarks(activeTourLandmarks, includePrivate962)
        : selectedTrailId
          ? filterPublicLandmarks(activeTrailLandmarks, includePrivate962)
          : pinFilter === 'All'
            ? visibleMapLandmarks
            : visibleMapLandmarks.filter((l) => matchesPinFilter(l, pinFilter));
    return q ? base.filter((l) => matchesLandmarkQuery(l, q)) : base;
  }, [
    visibleMapLandmarks,
    includePrivate962,
    plottedPackLandmarkSet,
    tourActive,
    activeTourLandmarks,
    selectedTrailId,
    activeTrailLandmarks,
    pinFilter,
    q,
  ]);

  const visibleBoreholes = useMemo(
    () =>
      includePrivate962
        ? BGS_BOREHOLES
        : BGS_BOREHOLES.filter((bh) => bh.landmarkId !== '962-leek-road'),
    [includePrivate962]
  );
  const filteredBoreholes = useMemo(
    () =>
      isPrinting || !q
        ? visibleBoreholes
        : visibleBoreholes.filter((bh) => matchesBoreholeQuery(bh, q)),
    [isPrinting, q, visibleBoreholes]
  );
  const filteredStatutoryHeritage = useMemo(
    () =>
      isPrinting || !q
        ? STATUTORY_HERITAGE_RECORDS
        : STATUTORY_HERITAGE_RECORDS.filter((rec) => matchesStatutoryHeritageQuery(rec, q)),
    [isPrinting, q]
  );
  const matchingHistoricOverlays = useMemo(
    () => (q ? HISTORIC_OVERLAYS.filter((layer) => matchesHistoricOverlayQuery(layer, q)) : []),
    [q]
  );
  const matchingWmsOverlays = useMemo(
    () => (q ? GEOLOGY_WMS_OVERLAYS.filter((layer) => matchesGeologyWmsQuery(layer, q)) : []),
    [q]
  );
  const matchingArcGisOverlays = useMemo(
    () => (q ? ARCGIS_GEOJSON_OVERLAYS.filter((layer) => matchesArcGisOverlayQuery(layer, q)) : []),
    [q]
  );
  const matchingAerialViews = useMemo(
    () =>
      q ? HISTORIC_AERIAL_VIEWS.filter((view) => matchesHistoricAerialViewQuery(view, q)) : [],
    [q]
  );
  const matchingLocalPlates = useMemo(
    () =>
      q
        ? Object.values(LOCAL_MAP_PLATES).filter((plate) => matchesLocalMapPlateQuery(plate, q))
        : [],
    [q]
  );
  const totalMatchingLayersAndPlates =
    matchingHistoricOverlays.length +
    matchingWmsOverlays.length +
    matchingArcGisOverlays.length +
    matchingAerialViews.length +
    matchingLocalPlates.length;

  const selectedLandmark = useMemo(() => {
    const inFiltered = filteredLandmarks.find((l) => l.id === selectedId);
    if (inFiltered) return inFiltered;
    if (includePrivate962 || !isPrivateLandmarkId(selectedId)) {
      const byId = LANDMARK_BY_ID.get(selectedId);
      if (byId) return byId;
    }
    return defaultLandmark;
  }, [filteredLandmarks, selectedId, includePrivate962, defaultLandmark]);

  const selectedGalleryItem = MAP_PLATES_BY_FILE.get(selectedLandmark.imageFile) ?? null;
  const secondaryImageFiles = selectedLandmark.secondaryImageFiles ?? [];
  const [galleryDataMod, setGalleryDataMod] = useState<GalleryDataModule | null>(
    () => cachedGalleryDataModule
  );
  const [secondaryPlatesLoading, setSecondaryPlatesLoading] = useState(false);
  const [secondaryPlatesError, setSecondaryPlatesError] = useState(false);
  const [secondaryPlatesRetryNonce, setSecondaryPlatesRetryNonce] = useState(0);

  useEffect(() => {
    void secondaryPlatesRetryNonce;
    if (inspectorTab !== 'plates' || secondaryImageFiles.length === 0 || galleryDataMod) return;
    let active = true;
    setSecondaryPlatesLoading(true);
    setSecondaryPlatesError(false);
    void import('../../data/galleryData')
      .then((mod) => {
        cachedGalleryDataModule = mod;
        if (active) setGalleryDataMod(mod);
      })
      .catch(() => {
        if (active) setSecondaryPlatesError(true);
      })
      .finally(() => {
        if (active) setSecondaryPlatesLoading(false);
      });
    return () => {
      active = false;
    };
  }, [inspectorTab, secondaryImageFiles.length, galleryDataMod, secondaryPlatesRetryNonce]);

  const secondaryGalleryItems = useMemo(() => {
    if (!galleryDataMod || secondaryImageFiles.length === 0) return [];
    const resolved: GalleryItem[] = [];
    for (const file of secondaryImageFiles) {
      const item = galleryDataMod.GALLERY_BY_FILE.get(file);
      if (item) resolved.push(item);
    }
    return resolved;
  }, [galleryDataMod, secondaryImageFiles]);

  const inspectorTabs = useMemo(() => {
    const tabs: Array<{ id: 'overview' | 'plates' | 'sources'; label: string }> = [
      { id: 'overview', label: 'Overview' },
    ];
    if (secondaryImageFiles.length > 0) {
      tabs.push({ id: 'plates', label: `Photos (${secondaryImageFiles.length})` });
    }
    tabs.push({ id: 'sources', label: `Sources (${selectedLandmark.sourceIds.length})` });
    return tabs;
  }, [secondaryImageFiles.length, selectedLandmark.sourceIds.length]);

  useEffect(() => {
    if (selectedLandmark.id) setInspectorTab('overview');
  }, [selectedLandmark.id, setInspectorTab]);

  const handleInspectorTabKeyDown = useCallback(
    (event: KeyboardEvent<HTMLButtonElement>, currentIndex: number) => {
      let nextIndex: number | null = null;
      if (event.key === 'ArrowRight') nextIndex = (currentIndex + 1) % inspectorTabs.length;
      else if (event.key === 'ArrowLeft')
        nextIndex = (currentIndex - 1 + inspectorTabs.length) % inspectorTabs.length;
      else if (event.key === 'Home') nextIndex = 0;
      else if (event.key === 'End') nextIndex = inspectorTabs.length - 1;
      if (nextIndex !== null) {
        event.preventDefault();
        const nextTab = inspectorTabs[nextIndex];
        setInspectorTab(nextTab.id);
        inspectorTabRefs.current[nextTab.id]?.focus();
      }
    },
    [inspectorTabs, setInspectorTab, inspectorTabRefs]
  );

  const activeTrailStopIndex = useMemo(() => {
    if (!selectedTrailId || activeTrailStories.length === 0) return -1;
    if (
      trailStopIndex >= 0 &&
      trailStopIndex < activeTrailStories.length &&
      activeTrailStories[trailStopIndex].landmarkId === selectedLandmark.id
    ) {
      return trailStopIndex;
    }
    return activeTrailStories.findIndex((story) => story.landmarkId === selectedLandmark.id);
  }, [selectedTrailId, activeTrailStories, trailStopIndex, selectedLandmark.id]);

  const selectedLandmarkStories = useMemo(() => {
    const linked = getStorySummariesForLandmark(selectedLandmark.id);
    if (!focusedStoryId || linked.length <= 1) return linked;
    const focused = linked.find((story) => story.id === focusedStoryId);
    if (!focused) return linked;
    return [focused, ...linked.filter((story) => story.id !== focusedStoryId)];
  }, [selectedLandmark.id, focusedStoryId]);

  const selectedLandmarkStory = useMemo(() => {
    if (selectedTrailId && activeTrailStopIndex >= 0) {
      return activeTrailStories[activeTrailStopIndex];
    }
    return selectedLandmarkStories[0];
  }, [selectedTrailId, activeTrailStopIndex, activeTrailStories, selectedLandmarkStories]);

  const prevTrailStop =
    activeTrailStopIndex > 0 ? activeTrailStories[activeTrailStopIndex - 1] : null;
  const nextTrailStop =
    activeTrailStopIndex >= 0 && activeTrailStopIndex < activeTrailStories.length - 1
      ? activeTrailStories[activeTrailStopIndex + 1]
      : null;

  return {
    visibleMapLandmarks,
    pinFilterCounts,
    activeAdventure,
    activeTrailStories,
    trailStopsByLandmarkId,
    trailStoryByLandmarkId,
    q,
    parsedCoordinateQuery,
    plottedPackLandmarkSet,
    filteredLandmarks,
    filteredBoreholes,
    filteredStatutoryHeritage,
    matchingHistoricOverlays,
    matchingWmsOverlays,
    matchingArcGisOverlays,
    matchingAerialViews,
    matchingLocalPlates,
    totalMatchingLayersAndPlates,
    selectedLandmark,
    selectedGalleryItem,
    secondaryImageFiles,
    galleryDataMod,
    secondaryPlatesLoading,
    secondaryPlatesError,
    setSecondaryPlatesRetryNonce,
    secondaryGalleryItems,
    inspectorTabs,
    handleInspectorTabKeyDown,
    selectedLandmarkStory,
    selectedLandmarkStories,
    activeTrailStopIndex,
    prevTrailStop,
    nextTrailStop,
  };
}
