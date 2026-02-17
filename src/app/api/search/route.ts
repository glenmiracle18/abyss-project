import { NextRequest, NextResponse } from 'next/server';

/**
 * GET /api/search?q=titanic
 * Full-text + spatial proximity search.
 */
export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get('q');

  if (!q || q.length < 2) {
    return NextResponse.json({ data: [] });
  }

  // TODO: Wire to PostGIS full-text search
  const mockResults = [
    {
      id: '1',
      name: 'RMS Titanic',
      latitude: 41.726931,
      longitude: -49.948253,
      depthMeters: 3784,
      yearSunk: 1912,
      vesselType: 'passenger',
    },
  ];

  return NextResponse.json({ data: mockResults });
}
