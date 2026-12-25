import L from 'leaflet';
import { type RefObject, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type {
  AudioTourActionsContextValue,
  AudioTourPlaybackContextValue,
} from '../../contexts/audioTourTypes';
import { getStorySummariesForAdventure } from '../../data/localStoriesIndex';
import type { MapLandmark } from '../../data/mapData';
import { useDeviceCompass } from '../../hooks/useDeviceCompass';
import { wgs84ToOsgb36GridRef } from '../../utils/osgb';
import {
  computeDistanceMeters,
  findNearestStop,
  type GeoPoint,
  type WalkingDistanceInfo,
} from '../../utils/walkingDistance';
import type { LiveOsgbReadoutHandle } from './HistoricMapWidgets';
import {
  createUserLocationIcon,
  type GeofenceRadiusMeters,
  LANDMARK_BY_ID,
  loadHandsFreeAudioPrefs,
  resolveGpsArrivalTarget,
  setMapView,
} from './mapLeafletIcons';

interface UseHistoricMapGpsOptions {
  isActive: boolean;
  isPrinting: boolean;
  mapInstanceRef: RefObject<L.Map | null>;
  userLocationLayerRef: RefObject<L.LayerGroup | null>;
  osgbReadoutRef: RefObject<LiveOsgbReadoutHandle | null>;
  filteredLandmarks: readonly MapLandmark[];
  audioTour: AudioTourActionsContextValue | null;
  audioPlaybackRef: RefObject<AudioTourPlaybackContextValue | null>;
  tourActive: boolean;
  activeTourId: string;
  tourStepIndex: number;
  setLiveStatus: (status: string) => void;
}

export function useHistoricMapGps({
  isActive,
  isPrinting,
  mapInstanceRef,
  userLocationLayerRef,
  osgbReadoutRef,
  filteredLandmarks,
  audioTour,
  audioPlaybackRef,
  tourActive,
  activeTourId,
  tourStepIndex,
  setLiveStatus,
}: UseHistoricMapGpsOptions) {
  const initialHandsFreePrefs = loadHandsFreeAudioPrefs();
  const [handsFreeAudio, setHandsFreeAudio] = useState<boolean>(initialHandsFreePrefs.enabled);
  const [geofenceRadius, setGeofenceRadius] = useState<GeofenceRadiusMeters>(
    initialHandsFreePrefs.radius
  );
  const [isTrackingGps, setIsTrackingGps] = useState<boolean>(false);
  const [isLocating, setIsLocating] = useState<boolean>(false);
  const [locationStatus, setLocationStatus] = useState<string | null>(null);
  const [gpsFollowPaused, setGpsFollowPaused] = useState<boolean>(false);
  const [userLocation, setUserLocation] = useState<{
    lat: number;
    lon: number;
    accuracy?: number;
    heading?: number | null;
  } | null>(null);
  const [arrivalBannerStop, setArrivalBannerStop] = useState<{
    stop: MapLandmark;
    walk: WalkingDistanceInfo;
  } | null>(null);

  const nearestStop = useMemo(
    () => (userLocation ? findNearestStop(userLocation, filteredLandmarks) : null),
    [userLocation, filteredLandmarks]
  );

  const watchIdRef = useRef<number | null>(null);
  const userMarkerRef = useRef<L.Marker | null>(null);
  const lastGpsFixRef = useRef<GeoPoint | null>(null);
  const consecutiveGpsErrorsRef = useRef(0);
  const autoPlayedStopIdsRef = useRef<Set<string>>(new Set());
  const suppressedArrivalIdsRef = useRef<Set<string>>(new Set());
  const isTrackingGpsRef = useRef<boolean>(false);
  isTrackingGpsRef.current = isTrackingGps;
  const gpsFollowPausedRef = useRef<boolean>(false);
  gpsFollowPausedRef.current = gpsFollowPaused;

  const {
    heading: compassHeading,
    permissionState: compassPermissionState,
    requestPermission: requestCompassPermission,
  } = useDeviceCompass(isTrackingGps && isActive && !isPrinting);
  const compassHeadingRef = useRef<number | null>(compassHeading);
  compassHeadingRef.current = compassHeading;

  const fusedUserLocation = useMemo(() => {
    if (!userLocation) return null;
    const fusedHeading = compassHeading ?? userLocation.heading ?? null;
    if (fusedHeading === userLocation.heading) return userLocation;
    return { ...userLocation, heading: fusedHeading };
  }, [userLocation, compassHeading]);

  useEffect(() => {
    if (!userMarkerRef.current || !fusedUserLocation) return;
    userMarkerRef.current.setIcon(createUserLocationIcon(fusedUserLocation.heading));
  }, [fusedUserLocation]);

  const stopGpsTracking = useCallback(
    (clearMarker = true) => {
      if (
        watchIdRef.current !== null &&
        typeof navigator !== 'undefined' &&
        navigator.geolocation &&
        typeof navigator.geolocation.clearWatch === 'function'
      ) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
      watchIdRef.current = null;
      lastGpsFixRef.current = null;
      consecutiveGpsErrorsRef.current = 0;
      autoPlayedStopIdsRef.current.clear();
      setIsTrackingGps(false);
      setIsLocating(false);
      setGpsFollowPaused(false);
      if (clearMarker) {
        userLocationLayerRef.current?.clearLayers();
        userMarkerRef.current = null;
        setUserLocation(null);
      }
    },
    [userLocationLayerRef]
  );

  useEffect(() => {
    if (!isActive || isPrinting) {
      if (watchIdRef.current !== null || isTrackingGpsRef.current) stopGpsTracking(true);
    }
  }, [isActive, isPrinting, stopGpsTracking]);

  useEffect(() => () => stopGpsTracking(false), [stopGpsTracking]);

  const applyGpsPosition = useCallback(
    (position: GeolocationPosition) => {
      consecutiveGpsErrorsRef.current = 0;
      setIsLocating(false);
      const { latitude, longitude, accuracy, heading } = position.coords;
      const validHeading = typeof heading === 'number' && Number.isFinite(heading) ? heading : null;
      const prevFix = lastGpsFixRef.current;
      if (prevFix && computeDistanceMeters(prevFix.lat, prevFix.lon, latitude, longitude) < 10) {
        return;
      }
      lastGpsFixRef.current = { lat: latitude, lon: longitude };
      setUserLocation({ lat: latitude, lon: longitude, accuracy, heading: validHeading });

      const map = mapInstanceRef.current;
      const group = userLocationLayerRef.current;
      const userGridRef = wgs84ToOsgb36GridRef(latitude, longitude, 8);
      const effectiveHeading = compassHeadingRef.current ?? validHeading;
      if (group) {
        group.clearLayers();
        if (Number.isFinite(accuracy) && accuracy > 0 && typeof L.circle === 'function') {
          L.circle([latitude, longitude], {
            radius: Math.min(accuracy, 1500),
            color: '#1F5E5B',
            weight: 1.5,
            fillColor: '#1F5E5B',
            fillOpacity: 0.14,
          }).addTo(group);
        }
        const marker = L.marker([latitude, longitude], {
          icon: createUserLocationIcon(effectiveHeading),
          title: 'You are here',
          alt: 'You are here',
          zIndexOffset: 700,
        })
          .bindTooltip(userGridRef ? `You are here (${userGridRef})` : 'You are here', {
            direction: 'top',
            offset: [0, -14],
          })
          .addTo(group);
        userMarkerRef.current = marker;
      }
      if (!gpsFollowPausedRef.current) {
        setMapView(map, latitude, longitude, Math.max(map?.getZoom?.() ?? 16, 16));
      }
      osgbReadoutRef.current?.setCoords(latitude, longitude);
      const accNote = Number.isFinite(accuracy) ? ` (±${Math.round(accuracy)} m)` : '';
      setLocationStatus(
        userGridRef
          ? `Showing your location on the map — OS Grid ${userGridRef}${accNote}.`
          : `Showing your location on the map${accNote}.`
      );
    },
    [mapInstanceRef, userLocationLayerRef, osgbReadoutRef]
  );

  const handleLocateMe = useCallback(() => {
    if (isTrackingGpsRef.current) {
      stopGpsTracking(true);
      setLocationStatus('Live GPS walking mode stopped.');
      return;
    }
    if (
      typeof navigator === 'undefined' ||
      !navigator.geolocation ||
      (typeof navigator.geolocation.watchPosition !== 'function' &&
        typeof navigator.geolocation.getCurrentPosition !== 'function')
    ) {
      setLocationStatus(
        'Location isn’t available in this browser — you can still explore every Bucknall place freely.'
      );
      return;
    }

    setIsLocating(true);
    setGpsFollowPaused(false);
    autoPlayedStopIdsRef.current.clear();
    setLocationStatus('Finding your location…');

    const isWatching = typeof navigator.geolocation.watchPosition === 'function';
    consecutiveGpsErrorsRef.current = 0;

    const onError = (error: GeolocationPositionError) => {
      if (error && error.code === 1) {
        stopGpsTracking(true);
        setLocationStatus(
          'Location access was declined — enable location in your browser settings if you’d like to see yourself on the map.'
        );
        return;
      }
      consecutiveGpsErrorsRef.current += 1;
      if (!isWatching || consecutiveGpsErrorsRef.current >= 3) {
        stopGpsTracking(false);
        setLocationStatus(
          'Couldn’t determine your location right now — you can still browse all places on the map.'
        );
      } else {
        setIsLocating(false);
        setLocationStatus('Waiting for a clearer GPS signal — live walking mode is still active.');
      }
    };

    const geoOptions: PositionOptions = {
      enableHighAccuracy: true,
      timeout: 8000,
      maximumAge: 15000,
    };

    if (isWatching) {
      setIsTrackingGps(true);
      watchIdRef.current = navigator.geolocation.watchPosition(
        applyGpsPosition,
        onError,
        geoOptions
      );
    } else {
      navigator.geolocation.getCurrentPosition(applyGpsPosition, onError, geoOptions);
    }
  }, [applyGpsPosition, stopGpsTracking]);

  const handleRecenterOnUser = useCallback(() => {
    if (!userLocation) return;
    setGpsFollowPaused(false);
    const map = mapInstanceRef.current;
    setMapView(map, userLocation.lat, userLocation.lon, Math.max(map?.getZoom?.() ?? 16, 16));
  }, [userLocation, mapInstanceRef]);

  // GPS proximity arrival detector with active-tour priority & duplicate-landmark handling
  useEffect(() => {
    if (!isTrackingGps || !userLocation) {
      setArrivalBannerStop(null);
      return;
    }

    const exitHysteresisMeters = geofenceRadius + 30;
    for (const suppressedId of Array.from(suppressedArrivalIdsRef.current)) {
      const lm = LANDMARK_BY_ID.get(suppressedId);
      if (lm) {
        const dist = computeDistanceMeters(userLocation.lat, userLocation.lon, lm.lat, lm.lon);
        if (dist > exitHysteresisMeters) suppressedArrivalIdsRef.current.delete(suppressedId);
      }
    }

    if (
      nearestStop &&
      nearestStop.walk.meters <= geofenceRadius &&
      !suppressedArrivalIdsRef.current.has(nearestStop.stop.id)
    ) {
      setArrivalBannerStop((prev) =>
        prev?.stop.id === nearestStop.stop.id && prev.walk.meters === nearestStop.walk.meters
          ? prev
          : nearestStop
      );

      if (handsFreeAudio && audioTour?.speechAvailable && !audioPlaybackRef.current?.isPlaying) {
        const target = resolveGpsArrivalTarget(nearestStop.stop.id, {
          tourActive,
          activeTourId,
          tourStepIndex,
          autoPlayedKeys: autoPlayedStopIdsRef.current,
        });
        if (target.kind === 'guided' && !autoPlayedStopIdsRef.current.has(target.playbackKey)) {
          autoPlayedStopIdsRef.current.add(target.playbackKey);
          void audioTour.playGuidedStop(target.tourId, target.stopId);
          setLiveStatus(
            `Hands-Free Audio started for ${nearestStop.stop.shortTitle} (${nearestStop.walk.meters} m away).`
          );
        } else if (
          target.kind === 'story' &&
          !autoPlayedStopIdsRef.current.has(target.playbackKey)
        ) {
          autoPlayedStopIdsRef.current.add(target.playbackKey);
          const trailQueue = getStorySummariesForAdventure(target.story.adventureId).map(
            (s) => s.id
          );
          void audioTour.playStoryById(target.story.id, trailQueue);
          setLiveStatus(
            `Hands-Free Audio started for ${nearestStop.stop.shortTitle} (${nearestStop.walk.meters} m away).`
          );
        }
      }
      return;
    }

    setArrivalBannerStop((prev) => {
      if (!prev) return null;
      const dist = computeDistanceMeters(
        userLocation.lat,
        userLocation.lon,
        prev.stop.lat,
        prev.stop.lon
      );
      return dist > exitHysteresisMeters ? null : prev;
    });
  }, [
    isTrackingGps,
    userLocation,
    nearestStop,
    geofenceRadius,
    handsFreeAudio,
    audioTour,
    audioPlaybackRef,
    tourActive,
    activeTourId,
    tourStepIndex,
    setLiveStatus,
  ]);

  const dismissArrivalBanner = useCallback((landmarkId: string) => {
    suppressedArrivalIdsRef.current.add(landmarkId);
    setArrivalBannerStop(null);
  }, []);

  return {
    handsFreeAudio,
    setHandsFreeAudio,
    geofenceRadius,
    setGeofenceRadius,
    isTrackingGps,
    isTrackingGpsRef,
    isLocating,
    locationStatus,
    setLocationStatus,
    gpsFollowPaused,
    setGpsFollowPaused,
    userLocation: fusedUserLocation,
    compassHeading,
    compassPermissionState,
    requestCompassPermission,
    nearestStop,
    arrivalBannerStop,
    dismissArrivalBanner,
    handleLocateMe,
    handleRecenterOnUser,
  };
}
