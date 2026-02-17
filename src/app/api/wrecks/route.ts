import { NextRequest, NextResponse } from 'next/server';
import { parseBbox } from '@/lib/utils/geo';

/**
 * GET /api/wrecks?bbox=W,S,E,N&zoom=Z&year_min=&year_max=&type=&depth_min=&depth_max=
 * Returns wrecks within the bounding box, filtered by optional params.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const bboxStr = searchParams.get('bbox');

  if (!bboxStr) {
    return NextResponse.json(
      { error: 'bbox parameter is required (format: W,S,E,N)' },
      { status: 400 }
    );
  }

  const bbox = parseBbox(bboxStr);
  if (!bbox) {
    return NextResponse.json(
      { error: 'Invalid bbox format. Expected: W,S,E,N' },
      { status: 400 }
    );
  }

  // TODO: Wire to PostGIS spatial query once DB is seeded
  // For now, return mock data
  const mockWrecks = [
    {
      id: '1',
      name: 'RMS Titanic',
      latitude: 41.726931,
      longitude: -49.948253,
      depthMeters: 3784,
      yearSunk: 1912,
      vesselType: 'passenger',
      nationality: 'GBR',
      cause: 'collision',
      source: 'manual',
    },
    {
      id: '2',
      name: 'SS Thistlegorm',
      latitude: 27.8126,
      longitude: 33.9216,
      depthMeters: 30,
      yearSunk: 1941,
      vesselType: 'cargo',
      nationality: 'GBR',
      cause: 'war',
      source: 'manual',
    },
  ];

  return NextResponse.json({
    data: mockWrecks,
    meta: { total: mockWrecks.length, limit: 500, offset: 0 },
  });
}
