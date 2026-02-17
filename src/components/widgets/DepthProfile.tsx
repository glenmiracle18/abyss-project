'use client';

import { useEffect, useMemo, useState } from 'react';
import type { StatsResponse } from '@/types/api';
import { FAMOUS_WRECKS } from '@/lib/data/famous-wrecks';

const DEFAULT_ZONES = [
  { label: 'Continental Shelf', depth: '0-200m', key: 'shelf' as const, color: 'var(--color-depth-shelf)', maxDepth: 200 },
  { label: 'Bathyal Zone', depth: '200-2000m', key: 'bathyal' as const, color: 'var(--color-depth-bathyal)', maxDepth: 2000 },
  { label: 'Abyssal Plain', depth: '2000-6000m', key: 'abyssal' as const, color: 'var(--color-depth-abyssal)', maxDepth: 6000 },
  { label: 'Hadal Zone', depth: '6000m+', key: 'hadal' as const, color: 'var(--color-depth-hadal)', maxDepth: 11000 },
];

interface DepthProfileProps {
  stats?: StatsResponse | null;
}

export function DepthProfile({ stats }: DepthProfileProps) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  // Find most notable wreck per depth zone
  const notableWrecks = useMemo(() => {
    const result: Record<string, string> = {};
    for (const zone of DEFAULT_ZONES) {
      const minDepth = zone.key === 'shelf' ? 0 : DEFAULT_ZONES[DEFAULT_ZONES.indexOf(zone) - 1]?.maxDepth ?? 0;
      const wrecksInZone = FAMOUS_WRECKS.filter(
        (w) => w.depth >= minDepth && w.depth < zone.maxDepth,
      );
      // Pick the most famous (first by casualties, then by name recognition)
      const notable = wrecksInZone.sort(
        (a, b) => (b.casualties ?? 0) - (a.casualties ?? 0),
      )[0];
      if (notable) {
        result[zone.key] = notable.name;
      }
    }
    return result;
  }, []);

  const zones = useMemo(() => {
    const dist = stats?.depthDistribution;
    const total = dist
      ? Object.values(dist).reduce((a, b) => a + b, 0)
      : 87432;

    return DEFAULT_ZONES.map((zone) => {
      const count = dist?.[zone.key] ?? { shelf: 36840, bathyal: 30660, abyssal: 16652, hadal: 3280 }[zone.key];
      const percent = total > 0 ? Math.round((count / total) * 100) : 0;
      return { ...zone, count, percent };
    });
  }, [stats]);

  return (
    <div className="flex flex-col gap-2">
      {zones.map((zone, i) => (
        <div key={zone.label} className="flex flex-col gap-0.5">
          <div className="flex items-center gap-2">
            <span
              className="shrink-0 uppercase"
              style={{
                fontSize: 'var(--text-2xs)',
                letterSpacing: 'var(--tracking-label)',
                color: 'var(--color-text-muted)',
                width: 80,
              }}
            >
              {zone.label}
            </span>

            <div className="flex-1 h-3 rounded-sm overflow-hidden" style={{ background: 'var(--color-cyan-ghost)' }}>
              <div
                className="h-full rounded-sm"
                style={{
                  width: mounted ? `${zone.percent}%` : '0%',
                  background: zone.color,
                  transition: `width 1s ease-out ${i * 0.05}s`,
                }}
              />
            </div>

            <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-bright)', width: 28, textAlign: 'right' }}>
              {zone.percent}%
            </span>

            <span style={{ fontSize: 'var(--text-2xs)', color: 'var(--color-text-dim)', width: 36, textAlign: 'right' }}>
              {zone.count.toLocaleString()}
            </span>
          </div>

          {notableWrecks[zone.key] && (
            <div className="flex items-center gap-2">
              <span style={{ width: 80 }} />
              <span style={{ fontSize: 'var(--text-2xs)', color: 'var(--color-text-ghost)', fontStyle: 'italic' }}>
                {notableWrecks[zone.key]}
              </span>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
