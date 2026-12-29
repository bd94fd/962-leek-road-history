import type L from 'leaflet';
import { type RefObject, useCallback, useEffect, useMemo, useRef } from 'react';
import type {
  AudioTourActionsContextValue,
  AudioTourPlaybackContextValue,
} from '../../contexts/audioTourTypes';
import { getStorySummaryForLandmark, type WalkingAdventureId } from '../../data/localStoriesIndex';
import {
  GUIDED_TOURS,
  type GuidedTour,
  MAP_LANDMARKS,
  type MapComparisonLayerId,
} from '../../data/mapData';
import { resolveMapPlateItems } from '../../data/mapPlatesIndex';
import type { CanonicalWmsId } from '../../data/mapRegistry';
import { prefersReducedMotion } from '../../utils/motion';
import { LANDMARK_BY_ID, type MeasureMode, type PinFilter } from './mapLeafletIcons';

interface UseHistoricMapTourParams {
  isActive: boolean;
  isPrinting: boolean;
  includePrivate962?: boolean;
  autoStartTour: boolean;
  activeTourId: string;
  setActiveTourId: (id: string) => void;
  tourActive: boolean;
  setTourActive: (active: boolean) => void;
  tourStepIndex: number;
  setTourStepIndex: (index: number) => void;
  setRailMode: (mode: 'tour' | 'landmark') => void;
  setMobileTourNarrativeOpen: (open: boolean) => void;
  setSelectedTrailId: (id: WalkingAdventureId | null) => void;
  onSelectTrail?: (trailId: WalkingAdventureId | null) => void;
  onPrepareForGuidedTour?: () => void;
  setMeasureMode: (mode: MeasureMode) => void;
  setMeasurePoints: (points: [number, number][]) => void;
  setPinFilter: (filter: PinFilter) => void;
  setSelectedId: (id: string) => void;
  setBaseLayerId: (id: MapComparisonLayerId) => void;
  setHistoricLayerId: (id: MapComparisonLayerId) => void;
  setHistoricOpacity: (opacity: number) => void;
  setActiveWmsIds: (ids: CanonicalWmsId[]) => void;
  setShowTerraceOutline: (show: boolean) => void;
  mapInstanceRef: RefObject<L.Map | null>;
  tourToggleBtnRef: RefObject<HTMLButtonElement | null>;
  audioTour: AudioTourActionsContextValue | null;
  audioPlaybackRef?: RefObject<AudioTourPlaybackContextValue | null>;
}

export function useHistoricMapTour({
  isActive,
  isPrinting,
  includePrivate962 = false,
  autoStartTour,
  activeTourId,
  setActiveTourId,
  tourActive,
  setTourActive,
  tourStepIndex,
  setTourStepIndex,
  setRailMode,
  setMobileTourNarrativeOpen,
  setSelectedTrailId,
  onSelectTrail,
  onPrepareForGuidedTour,
  setMeasureMode,
  setMeasurePoints,
  setPinFilter,
  setSelectedId,
  setBaseLayerId,
  setHistoricLayerId,
  setHistoricOpacity,
  setActiveWmsIds,
  setShowTerraceOutline,
  mapInstanceRef,
  tourToggleBtnRef,
  audioTour,
  audioPlaybackRef,
}: UseHistoricMapTourParams) {
  const activeTour: GuidedTour = useMemo(
    () => GUIDED_TOURS.find((t) => t.id === activeTourId) ?? GUIDED_TOURS[0],
    [activeTourId]
  );
  const activeTourStops = activeTour.stops;
  const activeTourStop = activeTourStops[tourStepIndex] ?? activeTourStops[0];
  const activeTourGalleryItems = useMemo(
    () => resolveMapPlateItems(activeTourStop.imageFiles),
    [activeTourStop]
  );
  const activeTourStopStory = useMemo(
    () => getStorySummaryForLandmark(activeTourStop.landmarkId),
    [activeTourStop.landmarkId]
  );

  const applyTourStop = useCallback(
    (index: number, tourOverrideId?: string, syncAudio = true) => {
      if (!includePrivate962) return;
      const tour =
        (tourOverrideId ? GUIDED_TOURS.find((t) => t.id === tourOverrideId) : activeTour) ??
        GUIDED_TOURS[0];
      const clamped = Math.max(0, Math.min(tour.stops.length - 1, index));
      const stop = tour.stops[clamped];
      const targetLandmark = LANDMARK_BY_ID.get(stop.landmarkId) ?? MAP_LANDMARKS[0];
      if (tourOverrideId && tourOverrideId !== activeTourId) setActiveTourId(tourOverrideId);
      if (onPrepareForGuidedTour) {
        onPrepareForGuidedTour();
      } else {
        setSelectedTrailId(null);
        onSelectTrail?.(null);
        setPinFilter('All');
      }
      setMeasureMode('off');
      setMeasurePoints([]);
      setTourStepIndex(clamped);
      setSelectedId(targetLandmark.id);
      setBaseLayerId(stop.baseLayerId);
      setHistoricLayerId(stop.historicLayerId);
      setHistoricOpacity(stop.historicOpacity);
      setActiveWmsIds([...stop.activeWmsIds]);
      setShowTerraceOutline(stop.showTerraceOutline);

      if (syncAudio && audioTour && audioPlaybackRef?.current) {
        const playback = audioPlaybackRef.current;
        const activeGuided = playback.activeGuidedStop;
        if (
          activeGuided &&
          playback.isPlaying &&
          !playback.isPaused &&
          (activeGuided.tourId !== tour.id || activeGuided.stopId !== stop.id)
        ) {
          audioTour.playGuidedStop(tour.id, stop.id);
        }
      }

      const map = mapInstanceRef.current;
      if (map) {
        const reducedMotion = prefersReducedMotion();
        if (!reducedMotion && typeof map.flyTo === 'function') {
          map.flyTo([targetLandmark.lat, targetLandmark.lon], stop.zoom, {
            animate: true,
            duration: 0.85,
          });
        } else if (typeof map.setView === 'function') {
          map.setView([targetLandmark.lat, targetLandmark.lon], stop.zoom, {
            animate: !reducedMotion,
          });
        }
      }
    },
    [
      activeTour,
      activeTourId,
      audioPlaybackRef,
      audioTour,
      includePrivate962,
      mapInstanceRef,
      onPrepareForGuidedTour,
      onSelectTrail,
      setActiveTourId,
      setActiveWmsIds,
      setBaseLayerId,
      setHistoricLayerId,
      setHistoricOpacity,
      setMeasureMode,
      setMeasurePoints,
      setPinFilter,
      setSelectedId,
      setSelectedTrailId,
      setShowTerraceOutline,
      setTourStepIndex,
    ]
  );

  const applyTourStopRef = useRef(applyTourStop);
  applyTourStopRef.current = applyTourStop;

  useEffect(() => {
    if (!includePrivate962 || !audioTour?.registerGuidedStopAdvanceListener) return undefined;
    audioTour.registerGuidedStopAdvanceListener((tourId, stopId) => {
      const tour = GUIDED_TOURS.find((t) => t.id === tourId);
      const stopIndex = tour ? tour.stops.findIndex((s) => s.id === stopId) : -1;
      if (stopIndex >= 0) {
        setTourActive(true);
        setRailMode('tour');
        applyTourStopRef.current(stopIndex, tourId, false);
      }
    });
    return () => audioTour.registerGuidedStopAdvanceListener?.(null);
  }, [audioTour, includePrivate962, setRailMode, setTourActive]);

  const handleToggleTour = useCallback(() => {
    if (!includePrivate962) return;
    if (tourActive) {
      setTourActive(false);
      setMobileTourNarrativeOpen(false);
      setRailMode('landmark');
    } else {
      setSelectedTrailId(null);
      onSelectTrail?.(null);
      setMeasureMode('off');
      setMeasurePoints([]);
      setTourActive(true);
      setRailMode('tour');
      applyTourStop(0);
    }
  }, [
    tourActive,
    includePrivate962,
    applyTourStop,
    onSelectTrail,
    setMeasureMode,
    setMeasurePoints,
    setMobileTourNarrativeOpen,
    setRailMode,
    setSelectedTrailId,
    setTourActive,
  ]);

  const handleExitTour = useCallback(() => {
    setTourActive(false);
    setRailMode('landmark');
    const restoreFocus = () => tourToggleBtnRef.current?.focus();
    if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
      window.requestAnimationFrame(restoreFocus);
    } else {
      restoreFocus();
    }
  }, [setRailMode, setTourActive, tourToggleBtnRef]);

  const autoStartHandledRef = useRef(false);
  useEffect(() => {
    if (!autoStartTour || !includePrivate962) {
      autoStartHandledRef.current = false;
      return;
    }
    if (isActive && !isPrinting && !autoStartHandledRef.current) {
      autoStartHandledRef.current = true;
      setSelectedTrailId(null);
      onSelectTrail?.(null);
      setTourActive(true);
      setRailMode('tour');
      applyTourStop(0, undefined, false);
    }
  }, [
    autoStartTour,
    includePrivate962,
    isActive,
    isPrinting,
    applyTourStop,
    onSelectTrail,
    setRailMode,
    setSelectedTrailId,
    setTourActive,
  ]);

  return {
    activeTour,
    activeTourStops,
    activeTourStop,
    activeTourGalleryItems,
    activeTourStopStory,
    applyTourStop,
    applyTourStopRef,
    handleToggleTour,
    handleExitTour,
  };
}
