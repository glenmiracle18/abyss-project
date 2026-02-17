import { NextResponse } from 'next/server';
import type { StatsResponse } from '@/types/api';

/**
 * GET /api/stats
 * Global statistics from materialized view.
 */
export async function GET() {
  // TODO: Wire to materialized view query
  const stats: StatsResponse = {
    totalWrecks: 87432,
    datedWrecks: 72100,
    earliestYear: 1492,
    latestYear: 2024,
    avgDepth: 487,
    uniqueNationalities: 142,
    typeDistribution: {
      cargo: 38420,
      warship: 22180,
      submarine: 8940,
      passenger: 4210,
      fishing: 9200,
      other: 4482,
    },
    depthDistribution: {
      shelf: 36840,
      bathyal: 30660,
      abyssal: 16652,
      hadal: 3280,
    },
    eraDistribution: {
      '1500s': 1200,
      '1600s': 2800,
      '1700s': 5400,
      '1800s': 12600,
      '1900s': 18200,
      '1940s': 24800,
      '2000s': 15400,
      now: 7032,
    },
  };

  return NextResponse.json({ data: stats });
}
