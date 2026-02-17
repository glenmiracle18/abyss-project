'use client';

import { useMemo } from 'react';
import { Widget } from '@/components/widgets/Widget';
import { BarChart } from '@/components/widgets/BarChart';
import { RingGauge } from '@/components/widgets/RingGauge';
import { Sparkline } from '@/components/widgets/Sparkline';
import { AnimCounter } from '@/components/widgets/AnimCounter';
import { DepthProfile } from '@/components/widgets/DepthProfile';
import { useStats } from '@/hooks/useStats';
import { WIDGET_DELAYS, ERAS } from '@/lib/constants';

const THREAT_TREND = [45, 52, 48, 55, 60, 58, 65, 70, 68, 75, 78, 82];
const RECOVERY_TREND = [12, 15, 14, 18, 22, 25, 28, 30, 32, 35, 38, 40, 42, 44, 42];

export function LeftColumn() {
  const { data: stats } = useStats();

  const eraData = useMemo(() => {
    if (!stats?.eraDistribution) return ERAS.map(() => 0);
    return ERAS.map((era) => stats.eraDistribution[era.id] ?? 0);
  }, [stats]);

  const eraLabels = ERAS.map((e) => e.label);

  return (
    <>
      {/* Historical Chronology */}
      <Widget title="Historical Chronology" delay={WIDGET_DELAYS.leftChronology}>
        <BarChart data={eraData} labels={eraLabels} height={80} />
      </Widget>

      {/* Environmental Threat Index */}
      <Widget title="Environmental Threat Index" delay={WIDGET_DELAYS.leftThreat}>
        <div className="flex items-center gap-4">
          <RingGauge value={2847} max={5000} label="Active Leaks" color="#ff4444" size={64} />
          <RingGauge value={892} max={2000} label="Munitions" color="#ffaa00" size={64} />
          <div className="flex-1 flex flex-col gap-1">
            <Sparkline data={THREAT_TREND} color="#ff4444" width={100} height={30} />
            <span style={{ fontSize: '7px', color: '#ff4444' }}>
              &#9650; 12% threat increase
            </span>
          </div>
        </div>
      </Widget>

      {/* Salvage Economics */}
      <Widget title="Salvage Economics" delay={WIDGET_DELAYS.leftSalvage}>
        <div className="flex flex-col gap-2">
          <div className="flex items-baseline gap-2">
            <span style={{ fontSize: '7px', color: '#4a6670', letterSpacing: '1px' }}>
              EST. TOTAL VALUE
            </span>
          </div>
          <div className="flex items-baseline gap-3">
            <AnimCounter
              end={580}
              duration={2500}
              prefix="$"
              suffix="B"
              className="font-bold"
              style={{ fontSize: '22px', color: '#e0f0f0' }}
            />
            <span style={{ fontSize: '8px', color: '#44ff88' }}>
              <AnimCounter end={42} duration={2000} prefix="$" suffix="B" style={{ fontSize: '8px' }} /> recovered
            </span>
          </div>
          <Sparkline data={RECOVERY_TREND} color="#44ff88" height={30} />
        </div>
      </Widget>

      {/* Depth Distribution */}
      <Widget title="Depth Distribution" delay={WIDGET_DELAYS.leftDepth}>
        <DepthProfile stats={stats} />
      </Widget>
    </>
  );
}
