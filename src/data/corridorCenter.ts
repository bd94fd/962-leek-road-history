import { wgs84ToOsGrid } from '../utils/osGrid';

const CORRIDOR_LAT = 53.02656;
const CORRIDOR_LON = -2.15276;
const { gridRef: CORRIDOR_GRID_REF, gridSquare: CORRIDOR_GRID_SQUARE } = wgs84ToOsGrid(
  CORRIDOR_LAT,
  CORRIDOR_LON
);

export const CORRIDOR_CENTER = {
  lat: CORRIDOR_LAT,
  lon: CORRIDOR_LON,
  zoom: 16,
  gridRef: CORRIDOR_GRID_REF,
  gridSquare: CORRIDOR_GRID_SQUARE,
  postcode: 'ST1 6AT',
} as const;
