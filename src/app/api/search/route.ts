import { NextRequest, NextResponse } from 'next/server';
import { FAMOUS_WRECKS } from '@/lib/data/famous-wrecks';

/**
 * GET /api/search?q=titanic
 * Full-text search across famous wrecks with enriched results.
 */
export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get('q');

  if (!q || q.length < 2) {
    return NextResponse.json({ data: [] });
  }

  const lower = q.toLowerCase();
  const results = FAMOUS_WRECKS
    .filter(
      (w) =>
        w.name.toLowerCase().includes(lower) ||
        w.type.toLowerCase().includes(lower) ||
        w.nationality.toLowerCase().includes(lower) ||
        w.cause.toLowerCase().includes(lower) ||
        w.description.toLowerCase().includes(lower) ||
        (w.battleName?.toLowerCase().includes(lower) ?? false) ||
        w.historicalEra.toLowerCase().includes(lower)
    )
    .map((w) => ({
      id: w.id,
      name: w.name,
      latitude: w.latitude,
      longitude: w.longitude,
      depthMeters: w.depth,
      yearSunk: w.year,
      vesselType: w.type.toLowerCase(),
      nationality: w.nationality,
      casualties: w.casualties,
      cause: w.cause,
      hasRoute: w.routeOriginCoords !== null,
      cargoValueUsd: w.cargoValueUsd,
    }));

  return NextResponse.json({ data: results });
}
