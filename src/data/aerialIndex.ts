export interface AerialIndexEntry {
  id: string;
  title: string;
  imageFile: string;
  lat: number;
  lon: number;
}

/**
 * Lightweight georeferenced index of Britain from Above historic aerial plates.
 * Kept separate from `mapData.ts` so `LightboxModal` can resolve aerial plate
 * coordinates without pulling Leaflet map data into the gallery/lightbox bundle.
 */
export const AERIAL_INDEX: readonly AerialIndexEntry[] = [
  {
    id: 'aerial-epw053357',
    title: 'Residential Area off Bucknall New Road, Hanley',
    imageFile: 'bfa_1937_epw053357_bucknall_new_road.jpg',
    lat: 53.0258,
    lon: -2.1618,
  },
  {
    id: 'aerial-epw036110',
    title: 'Trent Sanitary Works & Environs from the East, Hanley',
    imageFile: 'bfa_1931_epw036110_trent_sanitary_works_east.jpg',
    lat: 53.0226,
    lon: -2.1642,
  },
  {
    id: 'aerial-epw053358',
    title: 'Trent Sanitary Works (Earthenware), Hanley',
    imageFile: 'bfa_1937_epw053358_trent_sanitary_works.jpg',
    lat: 53.0221,
    lon: -2.1665,
  },
  {
    id: 'aerial-epw042671',
    title: 'Harrison & Son Phoenix Chemical Works, Hanley',
    imageFile: 'bfa_1933_epw042671_phoenix_chemical_works.jpg',
    lat: 53.0205,
    lon: -2.1682,
  },
  {
    id: 'aerial-epw042669',
    title: 'Stoke-on-Trent Electricity Works & Flint Mills, Caldon Canal',
    imageFile: 'bfa_1933_epw042669_electricity_works_caldon_canal.jpg',
    lat: 53.0208,
    lon: -2.1712,
  },
  {
    id: 'aerial-epw036108',
    title: 'Hanley Park, Caldon Canal & Environs, Hanley',
    imageFile: 'bfa_1931_epw036108_hanley_park_caldon_canal.jpg',
    lat: 53.0168,
    lon: -2.1745,
  },
];

export const AERIAL_INDEX_BY_FILE = new Map<string, AerialIndexEntry>(
  AERIAL_INDEX.map((entry) => [entry.imageFile, entry])
);
