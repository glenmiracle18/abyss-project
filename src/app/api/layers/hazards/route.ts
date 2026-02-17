import { NextResponse } from 'next/server';

/**
 * GET /api/layers/hazards
 * Returns environmental hazard points (dumped munitions, leaking wrecks).
 * TODO: Load from PostGIS in production.
 */
export async function GET() {
  return NextResponse.json({
    type: 'FeatureCollection',
    features: [],
  });
}
