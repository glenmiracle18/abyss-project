/**
 * Great-circle arc interpolation using spherical linear interpolation (slerp).
 * Returns an array of [lng, lat] points along the shortest path between two coordinates.
 */

type Coord = [number, number]; // [lng, lat]

const EARTH_RADIUS_KM = 6371;

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

function toDeg(rad: number): number {
  return (rad * 180) / Math.PI;
}

/**
 * Haversine great-circle distance between two [lng, lat] coords.
 * Returns distance in kilometres.
 */
export function greatCircleDistance(start: Coord, end: Coord): number {
  const [lng1, lat1] = [toRad(start[0]), toRad(start[1])];
  const [lng2, lat2] = [toRad(end[0]), toRad(end[1])];

  const dLat = lat2 - lat1;
  const dLng = lng2 - lng1;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.asin(Math.sqrt(a));

  return EARTH_RADIUS_KM * c;
}

/**
 * Interpolate `numPoints` positions along the great-circle arc from `start` to `end`.
 * Both inputs and outputs are [longitude, latitude] in degrees.
 */
export function greatCircleArc(
  start: Coord,
  end: Coord,
  numPoints = 64,
): Coord[] {
  const [lng1, lat1] = [toRad(start[0]), toRad(start[1])];
  const [lng2, lat2] = [toRad(end[0]), toRad(end[1])];

  // Central angle via Haversine
  const dLat = lat2 - lat1;
  const dLng = lng2 - lng1;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  const d = 2 * Math.asin(Math.sqrt(a));

  // Degenerate case: start ≈ end
  if (d < 1e-10) {
    return Array.from({ length: numPoints }, () => [...start] as Coord);
  }

  const points: Coord[] = [];
  for (let i = 0; i < numPoints; i++) {
    const f = i / (numPoints - 1);
    const A = Math.sin((1 - f) * d) / Math.sin(d);
    const B = Math.sin(f * d) / Math.sin(d);

    const x = A * Math.cos(lat1) * Math.cos(lng1) + B * Math.cos(lat2) * Math.cos(lng2);
    const y = A * Math.cos(lat1) * Math.sin(lng1) + B * Math.cos(lat2) * Math.sin(lng2);
    const z = A * Math.sin(lat1) + B * Math.sin(lat2);

    const lat = Math.atan2(z, Math.sqrt(x * x + y * y));
    const lng = Math.atan2(y, x);

    points.push([toDeg(lng), toDeg(lat)]);
  }

  return points;
}
