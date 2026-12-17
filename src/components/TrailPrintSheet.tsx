import { Compass, Footprints, MapPin, Stamp } from 'lucide-react';
import {
  ENRICHED_LOCAL_STORIES,
  type EnrichedLocalStory,
  getAdventureById,
  WALKING_ADVENTURES,
  type WalkingAdventure,
  type WalkingAdventureId,
} from '../data/localStories';
import { wgs84ToOsGrid } from '../utils/osGrid';

export interface TrailPrintSheetProps {
  adventureId: WalkingAdventureId | 'all';
}

function renderTrailBlock(adventure: WalkingAdventure, stops: readonly EnrichedLocalStory[]) {
  return (
    <section
      key={adventure.id}
      aria-labelledby={`print-trail-${adventure.id}`}
      className="print-section space-y-4 border border-[#D8CFC0] rounded-2xl bg-white p-5"
    >
      <header className="border-b border-[#E5DEC9] pb-3 space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold text-white"
            style={{ backgroundColor: adventure.accentColor }}
          >
            <Footprints className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Walking Adventure Field Guide</span>
          </span>
          <span className="text-xs font-mono-ref text-[#57524C] tabular-nums">
            {adventure.durationLabel} · {stops.length} {stops.length === 1 ? 'stop' : 'stops'}
          </span>
        </div>
        <h2
          id={`print-trail-${adventure.id}`}
          className="text-2xl font-semibold text-[#1E1C1A] leading-tight"
        >
          {adventure.title}
        </h2>
        <p className="text-sm font-medium text-[#57524C]">{adventure.subtitle}</p>
        <p className="text-sm text-[#2B2723] leading-relaxed">{adventure.description}</p>
      </header>

      <ol className="space-y-4 list-none p-0 m-0">
        {stops.map((stop, index) => {
          const gridRef =
            stop.landmark.gridRef || wgs84ToOsGrid(stop.landmark.lat, stop.landmark.lon).gridRef;
          return (
            <li
              key={stop.id}
              className="print-avoid-break rounded-xl border border-[#DFD8CC] bg-[#FAF8F4] p-4 space-y-2"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex items-start gap-2.5 min-w-0">
                  <span
                    className="inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold text-white shrink-0 mt-0.5 tabular-nums"
                    style={{ backgroundColor: adventure.accentColor }}
                  >
                    {index + 1}
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-base font-semibold text-[#1E1C1A] leading-snug">
                      {stop.title}
                    </h3>
                    <p className="text-xs text-[#57524C]">
                      {stop.landmark.title} · {stop.era}
                    </p>
                  </div>
                </div>
                <div className="text-right text-xs font-mono-ref text-[#2B3A4A] tabular-nums shrink-0">
                  <div>{stop.walk.label} from 962</div>
                  <div className="inline-flex items-center gap-1 text-[#57524C]">
                    <MapPin className="w-3 h-3" aria-hidden="true" />
                    <span>
                      {gridRef} ({stop.landmark.lat.toFixed(5)}, {stop.landmark.lon.toFixed(5)})
                    </span>
                  </div>
                </div>
              </div>

              <p className="text-sm text-[#2B2723] leading-relaxed">{stop.hook}</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                <div className="rounded-lg bg-[#EEF4F0] border border-[#3E5C45]/30 p-2.5 text-xs text-[#1E2E24] space-y-1">
                  <div className="flex items-center gap-1.5 font-semibold text-[#3E5C45]">
                    <Compass className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Spot it on your walk</span>
                  </div>
                  <p className="leading-relaxed">{stop.spotToday}</p>
                </div>
                <div className="rounded-lg bg-white border border-[#DFD8CC] p-2.5 text-xs text-[#2B2723] space-y-1">
                  <div className="flex items-center justify-between gap-1.5 font-semibold text-[#2B3A4A]">
                    <span className="inline-flex items-center gap-1.5">
                      <Stamp className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Stamp Book Check</span>
                    </span>
                    <span
                      aria-hidden="true"
                      className="inline-block w-4 h-4 rounded border border-[#57524C]"
                    />
                  </div>
                  <p className="leading-relaxed text-[#57524C]">Did you know? {stop.didYouKnow}</p>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

export default function TrailPrintSheet({ adventureId }: TrailPrintSheetProps) {
  const trails: readonly WalkingAdventure[] =
    adventureId === 'all'
      ? WALKING_ADVENTURES
      : [getAdventureById(adventureId)].filter((a): a is WalkingAdventure => Boolean(a));

  return (
    <div className="space-y-6" data-testid="trail-print-sheet">
      <div className="border-b border-[#D8CFC0] pb-3 flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <p className="text-xs font-mono-ref uppercase tracking-wider text-[#9B3D26]">
            Bucknall &amp; the Caldon Canal — Printable Field Guide
          </p>
          <h1 className="text-xl font-semibold text-[#1E1C1A]">
            {trails.length === 1 ? trails[0].title : 'All Walking Adventures'}
          </h1>
        </div>
        <p className="text-xs font-mono-ref text-[#57524C]">
          Start / Finish: 962 Leek Road, Bucknall (ST1 6AT · SJ 8987 4771)
        </p>
      </div>

      {trails.map((adventure) => {
        const stops = ENRICHED_LOCAL_STORIES.filter((s) => s.adventureId === adventure.id);
        return renderTrailBlock(adventure, stops);
      })}
    </div>
  );
}
