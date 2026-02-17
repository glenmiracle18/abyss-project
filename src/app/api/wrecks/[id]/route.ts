import { NextRequest, NextResponse } from 'next/server';
import { FAMOUS_WRECKS_BY_ID } from '@/lib/data/famous-wrecks';

/**
 * GET /api/wrecks/[id]
 * Returns full wreck detail for any of the 15 famous wrecks.
 */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const wreck = FAMOUS_WRECKS_BY_ID[id] ?? FAMOUS_WRECKS_BY_ID['titanic'];

  const detail = {
    id: wreck.id,
    name: wreck.name,
    description: wreck.description,
    latitude: wreck.latitude,
    longitude: wreck.longitude,
    depthMeters: wreck.depth,
    yearSunk: wreck.year,
    datePrecision: 'exact',
    nationality: wreck.nationality,
    vesselType: wreck.type.toLowerCase(),
    tonnageGross: wreck.tonnageGross,
    lengthMeters: wreck.lengthMeters,
    builder: wreck.builder,
    launched: wreck.launched,
    cause: wreck.cause,
    cargoSummary: wreck.cargoSummary,
    cargoValueUsd: wreck.cargoValueUsd,
    isLeaking: wreck.isLeaking,
    isProtected: wreck.isProtected,
    salvageStatus: wreck.salvageStatus,
    source: 'manual',
    isFeatured: true,
    imageUrl: wreck.image,
    wikipediaUrl: wreck.wikipediaUrl,
    story: {
      narrative: wreck.description,
      cargoManifest: null,
      casualties: wreck.casualties,
      survivors: wreck.survivors,
      historicalEra: wreck.historicalEra,
      battleName: wreck.battleName,
      routeOrigin: wreck.routeOrigin,
      routeDest: wreck.routeDest,
      discoveryYear: wreck.discoveryYear,
      discoveredBy: wreck.discoveredBy,
      mediaUrls: [],
      sources: wreck.sources,
    },
    eezs: [],
  };

  return NextResponse.json({ data: detail });
}
