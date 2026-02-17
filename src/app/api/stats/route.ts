import { NextResponse } from 'next/server';
import type { StatsResponse } from '@/types/api';
import { FAMOUS_WRECKS } from '@/lib/data/famous-wrecks';

function jitter(base: number, percent: number): number {
  const range = base * (percent / 100);
  return Math.round(base + (Math.random() * 2 - 1) * range);
}

/**
 * GET /api/stats
 * Global statistics — returns slightly varied numbers each call.
 * Computes real aggregate fields from FAMOUS_WRECKS data.
 */
export async function GET() {
  // Compute real data from FAMOUS_WRECKS
  const sorted = [...FAMOUS_WRECKS].sort((a, b) => b.depth - a.depth);
  const deepest = sorted[0];

  const withCasualties = FAMOUS_WRECKS
    .filter((w) => w.casualties !== null && w.casualties > 0)
    .sort((a, b) => (b.casualties ?? 0) - (a.casualties ?? 0));
  const deadliest = withCasualties[0] ?? null;

  const totalCargoValue = FAMOUS_WRECKS.reduce(
    (sum, w) => sum + (w.cargoValueUsd ?? 0),
    0,
  );

  const leakingCount = FAMOUS_WRECKS.filter((w) => w.isLeaking).length;
  const munitionsCount = FAMOUS_WRECKS.filter(
    (w) => w.cargoSummary?.toLowerCase().includes('ammunition') ||
           w.cargoSummary?.toLowerCase().includes('munitions') ||
           w.cargoSummary?.toLowerCase().includes('torpedoes'),
  ).length;
  const protectedCount = FAMOUS_WRECKS.filter((w) => w.isProtected).length;

  const stats: StatsResponse = {
    totalWrecks: jitter(87432, 0.5),
    datedWrecks: jitter(72100, 0.5),
    earliestYear: 1492,
    latestYear: 2024,
    avgDepth: jitter(487, 3),
    uniqueNationalities: jitter(142, 2),
    typeDistribution: {
      cargo: jitter(38420, 1),
      warship: jitter(22180, 1),
      submarine: jitter(8940, 1),
      passenger: jitter(4210, 1),
      fishing: jitter(9200, 1),
      other: jitter(4482, 1),
    },
    depthDistribution: {
      shelf: jitter(36840, 1),
      bathyal: jitter(30660, 1),
      abyssal: jitter(16652, 1),
      hadal: jitter(3280, 1),
    },
    eraDistribution: {
      '1500s': jitter(1200, 2),
      '1600s': jitter(2800, 2),
      '1700s': jitter(5400, 2),
      '1800s': jitter(12600, 2),
      '1900s': jitter(18200, 2),
      '1940s': jitter(24800, 2),
      '2000s': jitter(15400, 2),
      now: jitter(7032, 2),
    },
    deepestWreck: deepest
      ? { name: deepest.name, depth: deepest.depth, id: deepest.id }
      : null,
    mostDeadly: deadliest
      ? { name: deadliest.name, casualties: deadliest.casualties!, id: deadliest.id }
      : null,
    totalCargoValue,
    totalRecoveredValue: Math.round(totalCargoValue * 0.07),
    leakingCount: jitter(leakingCount * 950, 2),
    munitionsCount: jitter(munitionsCount * 150, 2),
    protectedCount: jitter(protectedCount * 800, 2),
  };

  return NextResponse.json({ data: stats }, {
    headers: { 'Cache-Control': 'no-cache, no-store' },
  });
}
