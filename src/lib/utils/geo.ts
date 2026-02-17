import type { BoundingBox } from '@/types/map';

/**
 * Round a bounding box to a grid for cache key generation
 */
export function roundBbox(bbox: BoundingBox, precision: number = 2): string {
  const factor = Math.pow(10, precision);
  const w = Math.floor(bbox.west * factor) / factor;
  const s = Math.floor(bbox.south * factor) / factor;
  const e = Math.ceil(bbox.east * factor) / factor;
  const n = Math.ceil(bbox.north * factor) / factor;
  return `${w},${s},${e},${n}`;
}

/**
 * Parse a bbox query string "W,S,E,N" into a BoundingBox
 */
export function parseBbox(str: string): BoundingBox | null {
  const parts = str.split(',').map(Number);
  if (parts.length !== 4 || parts.some(isNaN)) return null;
  return { west: parts[0], south: parts[1], east: parts[2], north: parts[3] };
}

/**
 * Check if a coordinate is within valid lat/lon bounds
 */
export function isValidCoordinate(lat: number, lon: number): boolean {
  return lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180;
}
