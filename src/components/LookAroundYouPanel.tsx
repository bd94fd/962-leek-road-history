import {
  BookOpen,
  Check,
  Compass,
  ExternalLink,
  Eye,
  LoaderCircle,
  MapPin,
  Navigation,
  Pause,
  Play,
  Share2,
  Volume2,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  useAudioTourActionsOptional,
  useAudioTourPlaybackOptional,
} from '../contexts/audioTourTypes';
import { CORRIDOR_CENTER } from '../data/corridorCenter';
import { ENRICHED_LOCAL_STORIES } from '../data/localStories';
import { useDeviceCompass } from '../hooks/useDeviceCompass';
import { getExploreMediaEntry } from '../utils/exploreMedia';
import { shouldUseArchivalMatte } from '../utils/mediaFraming';
import { DISCLOSURE_REVEAL_CLASS } from '../utils/overlayPrimitives';
import { filterPublicStories } from '../utils/publicVisibility';
import { shareStoryLink } from '../utils/shareStory';
import {
  buildGoogleMapsDirectionsUrl,
  computeBearingDegrees,
  formatCardinalDirection,
  formatPlainDistance,
  getWalkingDistanceFromOrigin,
} from '../utils/walkingDistance';
import { ResponsivePicture } from './ResponsivePicture';

interface LocalAnchor {
  id: string;
  label: string;
  shortLabel: string;
  lat: number;
  lon: number;
}

/**
 * Real verified local Bucknall & Potteries landmarks with exact coordinates
 * from CORRIDOR_CENTER, STORY_SUMMARY_BASES, and landmarkIndex.ts.
 */
const LOCAL_ANCHORS: readonly LocalAnchor[] = [
  {
    id: '962-trent-terrace',
    label: '962 / Trent Terrace',
    shortLabel: '962 / Trent Terrace',
    lat: CORRIDOR_CENTER.lat,
    lon: CORRIDOR_CENTER.lon,
  },
  {
    id: 'caldon-canal-ivy-house',
    label: 'Caldon Canal / Ivy House',
    shortLabel: 'Caldon Canal',
    lat: 53.02235,
    lon: -2.16097,
  },
  {
    id: 'bucknall-village-st-marys',
    label: 'Bucknall Village / St Mary’s',
    shortLabel: 'Bucknall Village',
    lat: 53.024517,
    lon: -2.142219,
  },
  {
    id: 'loop-line-station',
    label: 'Loop Line / Bucknall Station',
    shortLabel: 'Loop Line',
    lat: 53.0243,
    lon: -2.1536,
  },
  {
    id: 'berry-hill',
    label: 'Berry Hill / Eaton Park',
    shortLabel: 'Berry Hill',
    lat: 53.0169,
    lon: -2.1429,
  },
  {
    id: 'milton',
    label: 'Milton',
    shortLabel: 'Milton',
    lat: 53.04863,
    lon: -2.14479,
  },
  {
    id: 'abbey-hulton',
    label: 'Abbey Hulton',
    shortLabel: 'Abbey Hulton',
    lat: 53.039,
    lon: -2.1427,
  },
  {
    id: 'hanley-park-joiners-square',
    label: 'Hanley Park / Joiners Square',
    shortLabel: 'Hanley Park',
    lat: 53.0146,
    lon: -2.1759,
  },
  {
    id: 'northwood',
    label: 'Northwood',
    shortLabel: 'Northwood',
    lat: 53.02815,
    lon: -2.16589,
  },
  {
    id: 'birches-head',
    label: 'Birches Head',
    shortLabel: 'Birches Head',
    lat: 53.030985,
    lon: -2.151903,
  },
];

const PRIVATE_ANCHOR_ID = '962-trent-terrace';
const PUBLIC_DEFAULT_ANCHOR_ID = 'bucknall-village-st-marys';

interface LookAroundYouPanelProps {
  onOpenStory: (storyId: string, storyIds: readonly string[]) => void;
  onShowOnMap?: (landmarkId: string) => void;
  onClose?: () => void;
  compact?: boolean;
  externalUserLocation?: { lat: number; lon: number; heading?: number | null } | null;
  includePrivate962?: boolean;
}

export default function LookAroundYouPanel({
  onOpenStory,
  onShowOnMap,
  onClose,
  compact = false,
  externalUserLocation = null,
  includePrivate962 = false,
}: LookAroundYouPanelProps) {
  const visibleAnchors = useMemo(
    () =>
      includePrivate962
        ? LOCAL_ANCHORS
        : LOCAL_ANCHORS.filter((anchor) => anchor.id !== PRIVATE_ANCHOR_ID),
    [includePrivate962]
  );
  const [selectedAnchorId, setSelectedAnchorId] = useState<string>(() =>
    includePrivate962 ? PRIVATE_ANCHOR_ID : PUBLIC_DEFAULT_ANCHOR_ID
  );
  const [manualAnchorOverride, setManualAnchorOverride] = useState(false);
  const [gpsCoords, setGpsCoords] = useState<{ lat: number; lon: number } | null>(() =>
    externalUserLocation ? { lat: externalUserLocation.lat, lon: externalUserLocation.lon } : null
  );
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsMessage, setGpsMessage] = useState<string | null>(() =>
    externalUserLocation ? 'Showing the 3 closest verified stories to your current spot.' : null
  );
  const [shareFeedback, setShareFeedback] = useState<{ id: string; message: string } | null>(null);
  const audioPlayback = useAudioTourPlaybackOptional();
  const audioActions = useAudioTourActionsOptional();

  useEffect(() => {
    if (!shareFeedback) return;
    const timer = window.setTimeout(() => setShareFeedback(null), 2600);
    return () => window.clearTimeout(timer);
  }, [shareFeedback]);

  const handleShareNearbyStory = useCallback(
    async (story: { id: string; title: string; hook: string }) => {
      const outcome = await shareStoryLink({
        storyId: story.id,
        title: story.title,
        hook: story.hook,
      });
      if (outcome === 'shared') {
        setShareFeedback({ id: story.id, message: 'Story shared' });
      } else if (outcome === 'copied') {
        setShareFeedback({ id: story.id, message: 'Link copied' });
      } else if (outcome === 'failed') {
        setShareFeedback({ id: story.id, message: 'Copy link' });
      }
    },
    []
  );

  const activeAnchor = useMemo(
    () =>
      visibleAnchors.find((anchor) => anchor.id === selectedAnchorId) ??
      visibleAnchors.find((anchor) => anchor.id === PUBLIC_DEFAULT_ANCHOR_ID) ??
      visibleAnchors[0],
    [visibleAnchors, selectedAnchorId]
  );

  const effectiveGpsCoords =
    !manualAnchorOverride && externalUserLocation
      ? { lat: externalUserLocation.lat, lon: externalUserLocation.lon }
      : gpsCoords;

  const externalHeading =
    !manualAnchorOverride &&
    typeof externalUserLocation?.heading === 'number' &&
    Number.isFinite(externalUserLocation.heading)
      ? externalUserLocation.heading
      : null;

  const {
    heading: deviceCompassHeading,
    permissionState: compassPermissionState,
    requestPermission: requestCompassPermission,
  } = useDeviceCompass(Boolean(effectiveGpsCoords) && externalHeading === null);

  const liveHeading = externalHeading ?? deviceCompassHeading;

  const origin = useMemo(
    () =>
      effectiveGpsCoords
        ? { lat: effectiveGpsCoords.lat, lon: effectiveGpsCoords.lon, label: 'your current spot' }
        : { lat: activeAnchor.lat, lon: activeAnchor.lon, label: activeAnchor.label },
    [effectiveGpsCoords, activeAnchor]
  );

  const sortedByProximity = useMemo(() => {
    return filterPublicStories(ENRICHED_LOCAL_STORIES, includePrivate962)
      .map((story) => {
        const walk = getWalkingDistanceFromOrigin(origin, story.landmark.lat, story.landmark.lon);
        const bearingDeg = computeBearingDegrees(
          origin.lat,
          origin.lon,
          story.landmark.lat,
          story.landmark.lon
        );
        const cardinal = formatCardinalDirection(bearingDeg);
        return { story, walk, bearingDeg, cardinal };
      })
      .sort((a, b) => a.walk.meters - b.walk.meters);
  }, [origin, includePrivate962]);

  const proximityStoryIds = useMemo(
    () => sortedByProximity.map(({ story }) => story.id),
    [sortedByProximity]
  );

  const closestStories = useMemo(() => sortedByProximity.slice(0, 3), [sortedByProximity]);

  const handleUseMyLocation = useCallback(() => {
    setManualAnchorOverride(false);
    if (externalUserLocation) {
      setGpsCoords({ lat: externalUserLocation.lat, lon: externalUserLocation.lon });
      setGpsMessage('Showing the 3 closest verified stories to your current spot.');
      return;
    }
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGpsMessage(
        'Location isn’t available on this device — tap any local landmark above instead.'
      );
      return;
    }
    setGpsLoading(true);
    setGpsMessage(null);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setGpsCoords({
          lat: position.coords.latitude,
          lon: position.coords.longitude,
        });
        setGpsLoading(false);
        setGpsMessage('Showing the 3 closest verified stories to your current spot.');
      },
      () => {
        setGpsLoading(false);
        setGpsMessage(
          'Could not read GPS right now — pick any nearby Bucknall landmark above instead.'
        );
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 60_000 }
    );
  }, [externalUserLocation]);

  return (
    <section
      aria-labelledby="look-around-you-heading"
      data-testid="look-around-you-panel"
      className={`${DISCLOSURE_REVEAL_CLASS} rounded-2xl bg-surface-muted border border-border-hairline shadow-card space-y-4 ${
        compact ? 'p-3.5 sm:p-4' : 'p-4 sm:p-6'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <span className="inline-flex items-center gap-1.5 text-micro-label text-blue-brick">
            <Compass className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>30-Second Local Compass</span>
          </span>
          <h2
            id="look-around-you-heading"
            className="text-xl sm:text-2xl font-semibold text-ink-primary leading-tight"
          >
            Look Around You
          </h2>
          <p className="text-copy-secondary text-ink-secondary">
            Tap where you are standing — or use GPS — to see the 3 closest true stories and what to
            spot on the pavement today.
          </p>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Look Around You"
            className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-full bg-paper-bg text-ink-primary border border-control-border hover:bg-surface-muted transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* "I'm near..." Local Landmark Buttons + Optional GPS */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
            I’m near…
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            {effectiveGpsCoords &&
              externalHeading === null &&
              compassPermissionState === 'prompt' && (
                <button
                  type="button"
                  data-testid="look-around-enable-compass"
                  onClick={() => void requestCompassPermission()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[44px] sm:min-h-[36px] rounded-full bg-card-surface text-potteries-brick border border-potteries-brick/45 hover:bg-paper-bg text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Compass className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Enable Live Compass</span>
                </button>
              )}
            <button
              type="button"
              onClick={handleUseMyLocation}
              disabled={gpsLoading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[44px] sm:min-h-[36px] rounded-full bg-card-surface text-blue-brick border border-control-border hover:bg-paper-bg text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60"
            >
              {gpsLoading ? (
                <LoaderCircle className="w-3.5 h-3.5 animate-spin motion-reduce:animate-none" />
              ) : (
                <Navigation className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              )}
              <span>{gpsLoading ? 'Locating…' : 'Use my location'}</span>
            </button>
          </div>
        </div>

        {/* biome-ignore lint/a11y/useSemanticElements: compact local landmark selector uses ARIA group */}
        <div
          role="group"
          aria-label="Choose a nearby Bucknall landmark"
          className="flex flex-wrap gap-1.5"
        >
          {visibleAnchors.map((anchor) => {
            const active = !effectiveGpsCoords && anchor.id === activeAnchor.id;
            return (
              <button
                key={anchor.id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setManualAnchorOverride(true);
                  setGpsCoords(null);
                  setGpsMessage(null);
                  setSelectedAnchorId(anchor.id);
                }}
                className={`px-3 py-2 min-h-[44px] sm:min-h-[38px] rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                  active
                    ? 'bg-potteries-brick text-scrim-espresso border-potteries-brick shadow-card'
                    : 'bg-card-surface text-ink-primary border-control-border hover:bg-paper-bg'
                }`}
              >
                {anchor.label}
              </button>
            );
          })}
        </div>

        {gpsMessage && (
          <p role="status" aria-live="polite" className="text-xs font-medium text-blue-brick">
            {gpsMessage}
          </p>
        )}
      </div>

      {/* 3 Closest Verified Stories */}
      <div className="space-y-2.5">
        <p className="text-xs font-semibold text-ink-secondary">
          3 closest true stories from <strong className="text-ink-primary">{origin.label}</strong>:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {closestStories.map(({ story, walk, bearingDeg, cardinal }) => {
            const photo = getExploreMediaEntry(story.heroImageFile);
            const useMatte = photo ? shouldUseArchivalMatte(photo.variant, 16 / 10) : false;
            const showCompass = walk.meters >= 40;
            const arrowAngle =
              liveHeading !== null
                ? Math.round((bearingDeg - liveHeading + 360) % 360)
                : Math.round(bearingDeg);
            const isThisStoryActive =
              audioPlayback?.activeStory?.id === story.id && Boolean(audioPlayback.isPlaying);
            const isThisStoryPlaying = isThisStoryActive && !audioPlayback?.isPaused;
            const directionsHref = buildGoogleMapsDirectionsUrl(
              story.landmark.lat,
              story.landmark.lon,
              origin
            );
            const distanceLabel = formatPlainDistance(walk.meters);
            return (
              <article
                key={story.id}
                data-testid={`look-around-card-${story.id}`}
                className="bg-card-surface rounded-2xl border border-border-hairline overflow-hidden shadow-card hover:shadow-floating hover:border-control-border transition-[border-color,box-shadow] flex flex-col group"
              >
                {photo && (
                  <div
                    data-look-around-media-mode={useMatte ? 'matte' : 'cover'}
                    className={`relative aspect-[16/10] w-full overflow-hidden shrink-0 ${
                      useMatte ? 'bg-surface-muted/80' : 'bg-scrim-espresso'
                    }`}
                  >
                    <ResponsivePicture
                      file={photo.file}
                      alt={photo.alt}
                      variant={photo.variant}
                      mode="thumbnail"
                      sizes="(min-width: 768px) 340px, 95vw"
                      loading="lazy"
                      decoding="async"
                      pictureClassName={
                        useMatte
                          ? 'flex items-center justify-center w-full h-full p-2'
                          : 'block w-full h-full'
                      }
                      className={
                        useMatte
                          ? 'max-w-full max-h-full w-auto h-auto object-contain group-hover:scale-[1.02] transition-transform duration-300 motion-reduce:transform-none motion-reduce:transition-none'
                          : 'w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300 motion-reduce:transform-none motion-reduce:transition-none'
                      }
                    />
                    {!useMatte && (
                      <>
                        <div
                          aria-hidden="true"
                          data-testid="look-around-card-scrim"
                          className="absolute inset-x-0 bottom-0 h-20 bg-linear-to-t from-scrim-espresso/70 to-transparent"
                        />
                        <div className="absolute bottom-2 left-2 flex flex-wrap items-center gap-1">
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-scrim-espresso/75 text-white text-xs font-semibold tabular-nums backdrop-blur-xs">
                            <MapPin className="w-3 h-3 text-[#F4D39E]" aria-hidden="true" />
                            <span>{distanceLabel}</span>
                          </span>
                          {showCompass && (
                            <span
                              data-testid={`look-around-bearing-${story.id}`}
                              data-compass-live={liveHeading !== null ? 'true' : 'false'}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-scrim-espresso/75 text-white text-xs font-semibold tabular-nums backdrop-blur-xs"
                              title={
                                liveHeading !== null
                                  ? `Live compass: bearing ${Math.round(bearingDeg)}° (${cardinal}), heading ${Math.round(liveHeading)}°`
                                  : `Bearing ${Math.round(bearingDeg)}° (${cardinal})`
                              }
                            >
                              <Navigation
                                className="w-3 h-3 text-[#F4D39E] transition-transform motion-reduce:transition-none"
                                style={{ transform: `rotate(${arrowAngle}deg)` }}
                                aria-hidden="true"
                              />
                              <span>{cardinal}</span>
                            </span>
                          )}
                        </div>
                        <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-full bg-scrim-espresso/85 text-ink-primary text-xs font-semibold tabular-nums">
                          {story.era}
                        </span>
                      </>
                    )}
                  </div>
                )}

                <div className="p-3.5 flex-1 flex flex-col gap-2.5">
                  {photo && useMatte && (
                    <div
                      data-testid="look-around-card-matte-meta"
                      className="flex flex-wrap items-center justify-between gap-1.5"
                    >
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-paper-bg text-ink-primary border border-border-hairline text-xs font-semibold tabular-nums">
                          <MapPin className="w-3 h-3 text-potteries-brick" aria-hidden="true" />
                          <span>{distanceLabel}</span>
                        </span>
                        {showCompass && (
                          <span
                            data-testid={`look-around-bearing-${story.id}`}
                            data-compass-live={liveHeading !== null ? 'true' : 'false'}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-paper-bg text-ink-primary border border-border-hairline text-xs font-semibold tabular-nums"
                            title={
                              liveHeading !== null
                                ? `Live compass: bearing ${Math.round(bearingDeg)}° (${cardinal}), heading ${Math.round(liveHeading)}°`
                                : `Bearing ${Math.round(bearingDeg)}° (${cardinal})`
                            }
                          >
                            <Navigation
                              className="w-3 h-3 text-potteries-brick transition-transform motion-reduce:transition-none"
                              style={{ transform: `rotate(${arrowAngle}deg)` }}
                              aria-hidden="true"
                            />
                            <span>{cardinal}</span>
                          </span>
                        )}
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-paper-bg text-ink-primary border border-border-hairline text-xs font-semibold tabular-nums">
                        {story.era}
                      </span>
                    </div>
                  )}
                  <h3 className="text-base font-bold text-ink-primary leading-snug">
                    {story.title}
                  </h3>

                  {/* Verified "Look for this today" pavement clue */}
                  <div className="rounded-xl bg-paper-bg border border-potteries-brick/35 p-2.5 space-y-1 flex-1">
                    <span className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wide text-potteries-brick">
                      <Eye className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Look for this today</span>
                    </span>
                    <p className="text-xs text-ink-primary leading-relaxed">{story.spotToday}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    <button
                      type="button"
                      onClick={() => onOpenStory(story.id, proximityStoryIds)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[44px] rounded-xl bg-potteries-brick text-scrim-espresso hover:bg-potteries-brick-hover text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Read the story</span>
                    </button>
                    {audioActions?.speechAvailable && audioPlayback && (
                      <button
                        type="button"
                        data-testid={`look-around-listen-${story.id}`}
                        aria-pressed={isThisStoryActive}
                        aria-label={
                          isThisStoryPlaying
                            ? `Pause narration for ${story.title}`
                            : isThisStoryActive
                              ? `Resume narration for ${story.title}`
                              : `Listen to ${story.title}`
                        }
                        onClick={() => audioActions.togglePlayPause(story, proximityStoryIds)}
                        className={`inline-flex items-center justify-center gap-1 px-3 py-2 min-h-[44px] rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                          isThisStoryActive
                            ? 'bg-ink-primary text-scrim-espresso border-ink-primary hover:bg-potteries-brick'
                            : 'bg-paper-bg text-ink-primary border-control-border hover:bg-surface-muted'
                        }`}
                      >
                        {isThisStoryPlaying ? (
                          <Pause className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        ) : isThisStoryActive ? (
                          <Play className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        ) : (
                          <Volume2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        )}
                        <span>
                          {isThisStoryPlaying ? 'Pause' : isThisStoryActive ? 'Resume' : 'Listen'}
                        </span>
                      </button>
                    )}
                    <a
                      href={directionsHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-testid={`look-around-directions-${story.id}`}
                      aria-label={`Get directions to ${story.title} (opens in new tab)`}
                      className="inline-flex items-center justify-center gap-1 px-3 py-2 min-h-[44px] rounded-xl bg-paper-bg text-blue-brick border border-control-border hover:bg-surface-muted text-xs font-semibold transition-colors"
                    >
                      <span>Get directions</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    </a>
                    {onShowOnMap && (
                      <button
                        type="button"
                        onClick={() => onShowOnMap(story.landmarkId)}
                        aria-label={`Show ${story.title} on Map`}
                        className="inline-flex items-center justify-center gap-1 px-3 py-2 min-h-[44px] rounded-xl bg-paper-bg text-blue-brick border border-control-border hover:bg-surface-muted text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>Map</span>
                      </button>
                    )}
                    <button
                      type="button"
                      data-testid={`look-around-share-${story.id}`}
                      onClick={() => void handleShareNearbyStory(story)}
                      aria-label={
                        shareFeedback?.id === story.id
                          ? `${shareFeedback.message}: ${story.title}`
                          : `Share story: ${story.title}`
                      }
                      className="inline-flex items-center justify-center gap-1 min-w-[44px] min-h-[44px] px-3 py-2 rounded-xl bg-paper-bg text-ink-primary border border-control-border hover:bg-surface-muted text-xs font-semibold transition-colors cursor-pointer"
                    >
                      {shareFeedback?.id === story.id ? (
                        <>
                          <Check
                            className="w-3.5 h-3.5 shrink-0 text-potteries-brick"
                            aria-hidden="true"
                          />
                          <span>{shareFeedback.message}</span>
                        </>
                      ) : (
                        <>
                          <Share2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>Share</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
        <div role="status" aria-live="polite" className="sr-only">
          {shareFeedback ? `${shareFeedback.message}` : ''}
        </div>
      </div>
    </section>
  );
}
