// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { validateComparisonPairsGeoProximity } from './comparison-geo.mjs';

describe('validateComparisonPairsGeoProximity', () => {
  const landmarkById = new Map([
    ['bucknall-station', { id: 'bucknall-station', lat: 53.0243, lon: -2.1536 }],
  ]);

  const geoByFile = new Map([
    ['near_before.jpg', { lat: 53.0245, lon: -2.1535, toleranceMeters: 1000 }],
    ['near_after.jpg', { lat: 53.0246, lon: -2.1534, toleranceMeters: 1000 }],
    ['far_alt_before.jpg', { lat: 53.05, lon: -2.1536, toleranceMeters: 1000 }],
    ['far_alt_after.jpg', { lat: 53.01, lon: -2.1536, toleranceMeters: 1000 }],
  ]);

  it('validates primary before/after and all alternates.before / alternates.after entries', () => {
    const errors = validateComparisonPairsGeoProximity(
      [
        {
          id: 'station-pair',
          landmarkId: 'bucknall-station',
          beforeFile: 'near_before.jpg',
          afterFile: 'near_after.jpg',
          alternates: {
            before: ['near_before.jpg', 'far_alt_before.jpg'],
            after: ['near_after.jpg', 'far_alt_after.jpg'],
          },
        },
      ],
      landmarkById,
      geoByFile
    );

    expect(errors).toHaveLength(2);
    expect(errors.some((e) => e.includes('far_alt_before.jpg'))).toBe(true);
    expect(errors.some((e) => e.includes('far_alt_after.jpg'))).toBe(true);
  });

  it('deduplicates repeated filenames within a comparison pair to avoid duplicate errors', () => {
    const errors = validateComparisonPairsGeoProximity(
      [
        {
          id: 'dup-pair',
          landmarkId: 'bucknall-station',
          beforeFile: 'far_alt_before.jpg',
          afterFile: 'near_after.jpg',
          alternates: {
            before: ['far_alt_before.jpg'],
            after: [],
          },
        },
      ],
      landmarkById,
      geoByFile
    );

    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain('far_alt_before.jpg');
  });
});
