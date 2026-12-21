import { Check, Compass, Footprints, MapPin, Navigation, Stamp } from 'lucide-react';
import { getAdventureById, type WalkingAdventureId } from '../data/localStories';
import {
  getWalkthroughById,
  WALKTHROUGHS,
  type Walkthrough,
  type WalkthroughStop,
} from '../data/walkthroughs';
import { wgs84ToOsGrid } from '../utils/osgb';
import { readSpottedStoryIds } from '../utils/walkPassport';
import { PrintableCorridorMap } from './PrintableCorridorMap';

interface TrailPrintSheetProps {
  adventureId: WalkingAdventureId | 'all' | (string & {});
}

function renderWalkthroughBlock(walkthrough: Walkthrough, spottedSet: ReadonlySet<string>) {
  const isGuidedTour = walkthrough.kind === 'guided-tour';
  const adventureMeta = walkthrough.adventureId
    ? getAdventureById(walkthrough.adventureId)
    : undefined;
  const uniqueStampIds = Array.from(new Set(walkthrough.stops.map((stop) => stop.stampId)));
  const stampedCount = uniqueStampIds.filter((id) => spottedSet.has(id)).length;
  const coreStops = walkthrough.stops.filter((stop) => stop.story?.routeTier !== 'extension');
  const extensionStops = walkthrough.stops.filter((stop) => stop.story?.routeTier === 'extension');

  const renderStopItem = (
    stop: WalkthroughStop,
    index: number,
    badgeLabel: string,
    isExtension: boolean
  ) => {
    const gridRef = stop.story?.landmark.gridRef || wgs84ToOsGrid(stop.lat, stop.lon).gridRef;
    const isStamped = spottedSet.has(stop.stampId);
    const leadText = isGuidedTour
      ? (stop.tourStop?.narrative ?? stop.story?.hook ?? '')
      : (stop.story?.hook ?? stop.tourStop?.narrative ?? '');
    const fieldHintTitle = isGuidedTour
      ? 'Map layers & overlays'
      : stop.story
        ? 'Spot it on your walk'
        : 'Map layers & overlays';
    const fieldHintBody = isGuidedTour
      ? (stop.tourStop?.layerNote ??
        'Compare the historic OS overlay with modern aerial photography at this stop.')
      : (stop.story?.spotToday ??
        stop.tourStop?.layerNote ??
        'Compare the historic OS overlay with modern aerial photography at this stop.');
    const factText = isGuidedTour
      ? stop.story
        ? `Linked walk fact: ${stop.story.didYouKnow}`
        : `Tick this box when you explore Stop ${index + 1} (${stop.era}) on the map or on foot.`
      : stop.story
        ? `Did you know? ${stop.story.didYouKnow}`
        : 'Record your visit in the Bucknall Walk Passport.';

    return (
      <li
        key={`${walkthrough.id}-${stop.id}`}
        className="print-avoid-break rounded-xl border border-border-hairline bg-paper-bg p-4 space-y-2"
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="flex items-start gap-2.5 min-w-0">
            <span
              className="inline-flex items-center justify-center min-w-[24px] h-6 px-1.5 rounded-full text-xs font-bold text-white shrink-0 mt-0.5 tabular-nums"
              style={{ backgroundColor: isExtension ? '#4A6378' : walkthrough.accentColor }}
            >
              {badgeLabel}
            </span>
            <div className="min-w-0">
              <h3 className="text-base font-semibold text-ink-primary leading-snug">
                {stop.title}
              </h3>
              <p className="text-xs text-ink-secondary">
                {stop.story?.landmark.title ?? stop.shortTitle} · {stop.era}
              </p>
            </div>
          </div>
          <div className="text-right text-xs font-mono-ref text-blue-brick tabular-nums shrink-0">
            {stop.story ? (
              <div>{stop.story.walk.label} from 962</div>
            ) : (
              <div>Guided stop {index + 1}</div>
            )}
            <div className="inline-flex items-center gap-1 text-ink-secondary">
              <MapPin className="w-3 h-3" aria-hidden="true" />
              <span>
                {gridRef} ({stop.lat.toFixed(5)}, {stop.lon.toFixed(5)})
              </span>
            </div>
          </div>
        </div>

        {leadText && <p className="text-sm text-[#2B2723] leading-relaxed">{leadText}</p>}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
          <div className="rounded-lg bg-[#EEF4F0] border border-[#3E5C45]/30 p-2.5 text-xs text-[#1F3A26] space-y-1">
            <div className="flex items-center gap-1.5 font-semibold text-[#3E5C45]">
              <Compass className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{fieldHintTitle}</span>
            </div>
            <p className="leading-relaxed">{fieldHintBody}</p>
          </div>
          <div className="rounded-lg bg-white border border-border-hairline p-2.5 text-xs text-[#2B2723] space-y-1">
            <div className="flex items-center justify-between gap-1.5 font-semibold text-blue-brick">
              <span className="inline-flex items-center gap-1.5">
                <Stamp className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Stamp Book Check</span>
              </span>
              <span
                role="img"
                data-testid={`print-stamp-${stop.stampId}`}
                data-stamped={isStamped ? 'true' : 'false'}
                aria-label={isStamped ? 'Stamped in Walk Passport' : 'Not yet stamped'}
                className={`inline-flex items-center justify-center w-4 h-4 rounded border ${
                  isStamped
                    ? 'bg-[#3E5C45] border-[#3E5C45] text-white'
                    : 'border-ink-secondary bg-white'
                }`}
              >
                {isStamped && <Check className="w-3 h-3" aria-hidden="true" />}
              </span>
            </div>
            <p className="leading-relaxed text-ink-secondary">{factText}</p>
          </div>
        </div>
      </li>
    );
  };

  return (
    <section
      key={walkthrough.id}
      aria-labelledby={`print-trail-${walkthrough.id}`}
      className="print-section space-y-4 border border-border-hairline rounded-2xl bg-white p-5"
    >
      <header className="border-b border-border-hairline pb-3 space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold text-white"
            style={{ backgroundColor: walkthrough.accentColor }}
          >
            {isGuidedTour ? (
              <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <Footprints className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span>
              {isGuidedTour ? 'Guided Map Tour Field Guide' : 'Walking Adventure Field Guide'}
            </span>
          </span>
          <span className="text-xs font-mono-ref text-ink-secondary tabular-nums">
            {walkthrough.durationLabel ? `${walkthrough.durationLabel} · ` : ''}
            {coreStops.length} {extensionStops.length > 0 ? 'core ' : ''}
            {coreStops.length === 1 ? 'stop' : 'stops'}
            {extensionStops.length > 0 ? ` (+${extensionStops.length} extensions)` : ''} ·{' '}
            {stampedCount}/{uniqueStampIds.length} stamped
          </span>
        </div>
        <h2
          id={`print-trail-${walkthrough.id}`}
          className="text-2xl font-semibold text-ink-primary leading-tight"
        >
          {walkthrough.title}
        </h2>
        <p className="text-sm font-medium text-ink-secondary">{walkthrough.subtitle}</p>
        {adventureMeta?.description && (
          <p className="text-sm text-[#2B2723] leading-relaxed">{adventureMeta.description}</p>
        )}
      </header>

      <PrintableCorridorMap
        plateKey="osm"
        title={`${walkthrough.title} — Core Corridor Route`}
        pins={coreStops.map((stop, index) => ({
          id: `${walkthrough.id}-${stop.id}-${index}`,
          label: `${index + 1}. ${stop.title}`,
          badge: String(index + 1),
          lat: stop.lat,
          lon: stop.lon,
          highlighted: stop.landmarkId === '962-leek-road',
        }))}
        showRoute
        routeColor={walkthrough.accentColor}
        routeDashed={walkthrough.routeDashed}
      />

      <ol className="space-y-4 list-none p-0 m-0">
        {coreStops.map((stop: WalkthroughStop, index: number) =>
          renderStopItem(stop, index, String(index + 1), false)
        )}
      </ol>

      {extensionStops.length > 0 && (
        <div
          data-testid={`print-corridor-extensions-${walkthrough.id}`}
          className="pt-3 border-t border-border-hairline space-y-3"
        >
          <div className="space-y-0.5">
            <h3 className="text-base font-semibold text-ink-primary">
              Corridor Extensions ({extensionStops.length})
            </h3>
            <p className="text-xs text-ink-secondary">
              Wider-corridor stops beyond the local Bucknall street plate — ideal as separate walks
              or bus/canal outings, and fully stampable in your Bucknall Walk Passport.
            </p>
          </div>
          <ol className="space-y-4 list-none p-0 m-0">
            {extensionStops.map((stop: WalkthroughStop, index: number) =>
              renderStopItem(stop, coreStops.length + index, `E${index + 1}`, true)
            )}
          </ol>
        </div>
      )}
    </section>
  );
}

export default function TrailPrintSheet({ adventureId }: TrailPrintSheetProps) {
  const spottedSet = new Set(readSpottedStoryIds());
  const walkthroughs: readonly Walkthrough[] =
    adventureId === 'all'
      ? WALKTHROUGHS
      : [getWalkthroughById(adventureId)].filter((wt): wt is Walkthrough => Boolean(wt));

  return (
    <div className="space-y-6" data-testid="trail-print-sheet">
      <div className="border-b border-border-hairline pb-3 flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <p className="text-xs font-mono-ref uppercase tracking-wider text-potteries-brick">
            Bucknall &amp; the Caldon Canal — Printable Field Guide
          </p>
          <h1 className="text-xl font-semibold text-ink-primary">
            {walkthroughs.length === 1
              ? walkthroughs[0].title
              : 'All Walking Adventures & Guided Tours'}
          </h1>
        </div>
        <p className="text-xs font-mono-ref text-ink-secondary">
          Start / Finish: 962 Leek Road, Bucknall (ST1 6AT · SJ 8987 4771)
        </p>
      </div>

      {walkthroughs.map((walkthrough) => renderWalkthroughBlock(walkthrough, spottedSet))}
    </div>
  );
}
