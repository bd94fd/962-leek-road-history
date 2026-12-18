import { CORRIDOR_CENTER, GUIDED_TOURS, MAP_LANDMARKS } from '../data/mapData';
import { PrintableCorridorMap } from './PrintableCorridorMap';

export default function HistoricMapPrintSummary() {
  const coreLandmarks = MAP_LANDMARKS.filter((lm) => lm.isCoreLandmark || lm.isTarget);
  const plottedLandmarks = coreLandmarks.length > 0 ? coreLandmarks : MAP_LANDMARKS.slice(0, 12);

  return (
    <section className="bg-white rounded-2xl border border-border-hairline p-6 space-y-4">
      <h2 className="text-xl font-bold">
        Interactive Historic Map — Plotted Corridor Landmarks ({CORRIDOR_CENTER.gridRef})
      </h2>
      <p className="text-sm text-ink-secondary">
        Centred on 962 Leek Road / Trent Terrace ({CORRIDOR_CENTER.lat.toFixed(5)}°N,{' '}
        {Math.abs(CORRIDOR_CENTER.lon).toFixed(5)}°W · OS Grid {CORRIDOR_CENTER.gridRef} ·{' '}
        {CORRIDOR_CENTER.postcode}). Interactive NLS Ordnance Survey, OpenStreetMap, Esri Aerial,
        and British Geological Survey geology layers are available in the live web archive.
      </p>
      <PrintableCorridorMap
        plateKey="osm"
        title="962 Leek Road & Bucknall Corridor Overview"
        pins={plottedLandmarks.map((lm, index) => ({
          id: lm.id,
          label: lm.title,
          badge: lm.isTarget ? '★' : String(index + 1),
          lat: lm.lat,
          lon: lm.lon,
          highlighted: Boolean(lm.isTarget),
        }))}
      />
      <table className="w-full text-left text-xs border-collapse">
        <thead>
          <tr className="border-b border-border-hairline text-ink-secondary">
            <th className="py-1.5 pr-3">Landmark</th>
            <th className="py-1.5 pr-3">Era</th>
            <th className="py-1.5 pr-3">Grid Ref</th>
            <th className="py-1.5">Coordinates</th>
          </tr>
        </thead>
        <tbody>
          {MAP_LANDMARKS.map((lm) => (
            <tr key={lm.id} className="border-b border-border-hairline/60">
              <td className="py-1.5 pr-3 font-medium">{lm.title}</td>
              <td className="py-1.5 pr-3">{lm.era}</td>
              <td className="py-1.5 pr-3 font-mono-ref">{lm.gridRef}</td>
              <td className="py-1.5 font-mono-ref">
                {lm.lat.toFixed(5)}, {lm.lon.toFixed(5)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="pt-4 border-t border-border-hairline space-y-5">
        {GUIDED_TOURS.map((tour) => (
          <div key={tour.id} className="space-y-2.5">
            <div>
              <h3 className="text-base font-bold text-ink-primary">
                {tour.title} ({tour.stops.length} Stops)
              </h3>
              <p className="text-xs text-ink-secondary">{tour.subtitle}</p>
            </div>
            <ol className="space-y-2.5 text-xs text-ink-primary">
              {tour.stops.map((stop) => (
                <li
                  key={stop.id}
                  className="border-l-2 pl-3 space-y-0.5"
                  style={{ borderColor: tour.routeColor }}
                >
                  <p className="font-semibold">
                    {stop.stepNumber}. {stop.era} · {stop.title}
                  </p>
                  <p className="text-ink-secondary">{stop.narrative}</p>
                  <p className="font-mono-ref text-[11px] text-ink-secondary">
                    Map Preset: {stop.layerNote}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>
    </section>
  );
}
