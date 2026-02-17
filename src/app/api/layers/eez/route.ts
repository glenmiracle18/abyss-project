import { NextResponse } from 'next/server';

/**
 * GET /api/layers/eez
 * Returns EEZ boundary GeoJSON (simplified for current zoom).
 * TODO: Load from PostGIS / Mapbox tileset in production.
 */
export async function GET() {
  // Placeholder — return empty FeatureCollection
  return NextResponse.json({
    type: 'FeatureCollection',
    features: [],
  });
}
