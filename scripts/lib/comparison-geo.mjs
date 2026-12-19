/**
 * Offline WGS84 haversine proximity validation for Then & Now comparison pairs
 * (primary before/after files and all alternates.before / alternates.after entries).
 */

export function haversineMeters(lat1, lon1, lat2, lon2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 6_371_000 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function validateComparisonPairsGeoProximity(comparisonPairs, landmarkById, geoByFile) {
  const errors = [];
  if (!Array.isArray(comparisonPairs)) return errors;

  for (const pair of comparisonPairs) {
    if (!pair?.landmarkId) continue;
    const lm = landmarkById.get(pair.landmarkId);
    if (!lm) continue;

    const files = new Set();
    if (typeof pair.beforeFile === 'string' && pair.beforeFile.trim()) {
      files.add(pair.beforeFile.trim());
    }
    if (typeof pair.afterFile === 'string' && pair.afterFile.trim()) {
      files.add(pair.afterFile.trim());
    }
    if (Array.isArray(pair.alternates?.before)) {
      for (const file of pair.alternates.before) {
        if (typeof file === 'string' && file.trim()) {
          files.add(file.trim());
        }
      }
    }
    if (Array.isArray(pair.alternates?.after)) {
      for (const file of pair.alternates.after) {
        if (typeof file === 'string' && file.trim()) {
          files.add(file.trim());
        }
      }
    }

    for (const file of files) {
      const geo = geoByFile.get(file);
      if (!geo) continue;
      const dist = haversineMeters(lm.lat, lm.lon, geo.lat, geo.lon);
      const maxM = Math.max(geo.toleranceMeters ?? 1000, 1000);
      if (dist > maxM) {
        errors.push(
          `src/data/comparisonPairs.ts (${pair.id}): image "${file}" geoLat/geoLon (${geo.lat}, ${geo.lon}) is ${Math.round(dist)} m from landmark "${pair.landmarkId}" (${lm.lat}, ${lm.lon}) (> ${maxM} m)`
        );
      }
    }
  }

  return errors;
}
