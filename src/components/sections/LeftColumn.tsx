'use client';

import { useMemo, useState, useEffect, useRef, useCallback } from 'react';
import { Widget } from '@/components/widgets/Widget';
import { BarChart } from '@/components/widgets/BarChart';
import { RingGauge } from '@/components/widgets/RingGauge';
import { Sparkline } from '@/components/widgets/Sparkline';
import { AnimCounter } from '@/components/widgets/AnimCounter';
import { DepthProfile } from '@/components/widgets/DepthProfile';
import { useStats } from '@/hooks/useStats';
import { WIDGET_DELAYS, ERAS } from '@/lib/constants';
import { FAMOUS_WRECKS } from '@/lib/data/famous-wrecks';

function useFluctuatingValue(base: number, range: number, intervalMs: number) {
  const [value, setValue] = useState(base);
  useEffect(() => {
    const tick = () => {
      setValue(Math.round(base + (Math.random() * 2 - 1) * range));
    };
    const id = setInterval(tick, intervalMs);
    return () => clearInterval(id);
  }, [base, range, intervalMs]);
  return value;
}

function useGrowingSparkline(initial: number[], interval: number, maxPoints: number) {
  const [data, setData] = useState(initial);
  const lastRef = useRef(initial[initial.length - 1]);

  const grow = useCallback(() => {
    setData((prev) => {
      const last = lastRef.current;
      const next = Math.max(0, last + Math.round((Math.random() * 2 - 1) * 5));
      lastRef.current = next;
      return [...prev.slice(-(maxPoints - 1)), next];
    });
  }, [maxPoints]);

  useEffect(() => {
    const id = setInterval(grow, interval);
    return () => clearInterval(id);
  }, [grow, interval]);

  return data;
}

export function LeftColumn() {
  const { data: stats, isFetching } = useStats();

  const eraData = useMemo(() => {
    if (!stats?.eraDistribution) return ERAS.map(() => 0);
    return ERAS.map((era) => stats.eraDistribution[era.id] ?? 0);
  }, [stats]);

  const eraLabels = ERAS.map((e) => e.label);

  const leakBase = stats?.leakingCount ?? 2847;
  const munitionsBase = stats?.munitionsCount ?? 892;
  const activeLeaks = useFluctuatingValue(leakBase, 50, 8000);
  const munitions = useFluctuatingValue(munitionsBase, 20, 12000);
  const threatData = useGrowingSparkline([45, 52, 48, 55, 60, 58, 65, 70, 68, 75, 78, 82], 10_000, 15);
  const recoveryData = useGrowingSparkline([12, 15, 14, 18, 22, 25, 28, 30, 32, 35, 38, 40, 42, 44, 42], 10_000, 15);

  // Find nearest leaking wreck
  const nearestLeak = useMemo(() => {
    const leaking = FAMOUS_WRECKS.filter((w) => w.isLeaking);
    return leaking.length > 0 ? leaking[0] : null;
  }, []);

  // Top 3 salvage targets
  const topTargets = useMemo(() => {
    return [...FAMOUS_WRECKS]
      .filter((w) => w.cargoValueUsd !== null && w.cargoValueUsd > 0)
      .sort((a, b) => (b.cargoValueUsd ?? 0) - (a.cargoValueUsd ?? 0))
      .slice(0, 3);
  }, []);

  const totalCargoValue = stats?.totalCargoValue ?? 580_000_000_000;
  const totalRecoveredValue = stats?.totalRecoveredValue ?? 42_000_000_000;

  // Convert to billions for display
  const cargoBillions = Math.round(totalCargoValue / 1_000_000_000);
  const recoveredBillions = Math.round(totalRecoveredValue / 1_000_000_000);

  function formatUsd(val: number): string {
    if (val >= 1_000_000_000) return `$${(val / 1_000_000_000).toFixed(1)}B`;
    if (val >= 1_000_000) return `$${(val / 1_000_000).toFixed(0)}M`;
    return `$${val.toLocaleString()}`;
  }

  return (
    <>
      <Widget title="Historical Chronology" delay={WIDGET_DELAYS.leftChronology} refreshing={isFetching}>
        <BarChart data={eraData} labels={eraLabels} height={80} />
      </Widget>

      <Widget title="Environmental Threat Index" delay={WIDGET_DELAYS.leftThreat} refreshing={isFetching}>
        <div className="flex items-center gap-4">
          <RingGauge value={activeLeaks} max={5000} label="Active Leaks" color="#ff4444" size={64} />
          <RingGauge value={munitions} max={2000} label="Munitions" color="#ffaa00" size={64} />
          <div className="flex-1 flex flex-col gap-1">
            <Sparkline data={threatData} color="#ff4444" width={100} height={30} />
            <span style={{ fontSize: 'var(--text-2xs)', color: '#ff4444' }}>
              &#9650; 12% threat increase
            </span>
          </div>
        </div>
        {nearestLeak && (
          <div className="mt-2 pt-2" style={{ borderTop: '1px solid var(--color-border-glow)' }}>
            <span
              className="uppercase"
              style={{
                fontSize: 'var(--text-2xs)',
                letterSpacing: 'var(--tracking-label)',
                color: 'var(--color-status-alert)',
              }}
            >
              Nearest Leak: {nearestLeak.name}
            </span>
          </div>
        )}
      </Widget>

      <Widget title="Salvage Economics" delay={WIDGET_DELAYS.leftSalvage}>
        <div className="flex flex-col gap-2">
          <span
            className="uppercase"
            style={{
              fontSize: 'var(--text-2xs)',
              letterSpacing: 'var(--tracking-label)',
              color: 'var(--color-text-dim)',
            }}
          >
            EST. TOTAL VALUE
          </span>
          <div className="flex items-baseline gap-3">
            <AnimCounter
              end={cargoBillions || 580}
              duration={2500}
              prefix="$"
              suffix="B"
              className="font-bold"
              style={{ fontSize: 'var(--text-4xl)', color: 'var(--color-text-bright)' }}
            />
            <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-status-ok)' }}>
              <AnimCounter end={recoveredBillions || 42} duration={2000} prefix="$" suffix="B" style={{ fontSize: 'var(--text-xs)' }} /> recovered
            </span>
          </div>
          <Sparkline data={recoveryData} color="#44ff88" height={30} />

          {/* Top salvage targets */}
          {topTargets.length > 0 && (
            <div className="mt-2 pt-2 flex flex-col gap-1" style={{ borderTop: '1px solid var(--color-border-glow)' }}>
              <span
                className="uppercase"
                style={{
                  fontSize: 'var(--text-2xs)',
                  letterSpacing: 'var(--tracking-label)',
                  color: 'var(--color-text-dim)',
                  marginBottom: 2,
                }}
              >
                Top Targets
              </span>
              {topTargets.map((w) => (
                <div key={w.id} className="flex items-center justify-between">
                  <span style={{ fontSize: 'var(--text-2xs)', color: 'var(--color-text-muted)' }}>
                    {w.name}
                  </span>
                  <span style={{ fontSize: 'var(--text-2xs)', color: 'var(--color-status-warn)' }}>
                    {formatUsd(w.cargoValueUsd!)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </Widget>

      <Widget title="Depth Distribution" delay={WIDGET_DELAYS.leftDepth} refreshing={isFetching}>
        <DepthProfile stats={stats} />
      </Widget>
    </>
  );
}
