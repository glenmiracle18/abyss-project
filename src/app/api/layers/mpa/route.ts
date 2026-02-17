import { NextResponse } from 'next/server';

/**
 * GET /api/layers/mpa
 * Returns Marine Protected Areas GeoJSON.
 * TODO: Load from PostGIS / Mapbox tileset in production.
 */
export async function GET() {
  return NextResponse.json({
    type: 'FeatureCollection',
    features: [],
  });
}
