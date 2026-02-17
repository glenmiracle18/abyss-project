import { NextRequest, NextResponse } from 'next/server';

/**
 * GET /api/wrecks/[id]
 * Returns full wreck detail with story, EEZ, enrichment.
 */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  // TODO: Fetch from PostGIS once DB is seeded
  const mockDetail = {
    id,
    name: 'RMS Titanic',
    description: 'RMS Titanic was a British passenger liner that sank in the North Atlantic Ocean on 15 April 1912.',
    latitude: 41.726931,
    longitude: -49.948253,
    depthMeters: 3784,
    yearSunk: 1912,
    datePrecision: 'exact',
    nationality: 'GBR',
    vesselType: 'passenger',
    tonnageGross: 46328,
    cause: 'collision',
    cargoSummary: 'Passenger belongings, fine china, wine, machinery parts',
    cargoValueUsd: 168000000,
    isLeaking: false,
    isProtected: true,
    salvageStatus: 'protected',
    source: 'manual',
    isFeatured: true,
    imageUrl: null,
    wikipediaUrl: 'https://en.wikipedia.org/wiki/Titanic',
    story: {
      narrative: 'The Titanic struck an iceberg at 11:40 PM on April 14, 1912...',
      cargoManifest: null,
      casualties: 1517,
      survivors: 710,
      historicalEra: 'Edwardian',
      battleName: null,
      routeOrigin: 'Southampton, England',
      routeDest: 'New York City, USA',
      mediaUrls: [],
      sources: ['British Wreck Commissioner\'s Inquiry', 'US Senate Inquiry'],
    },
    eezs: [
      {
        eezName: 'Canadian EEZ',
        sovereign: 'CAN',
        isDisputed: false,
        disputeParties: [],
      },
    ],
  };

  return NextResponse.json({ data: mockDetail });
}
