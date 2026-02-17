'use client';

import { useMemo } from 'react';
import { Widget } from '@/components/widgets/Widget';
import { SonarPing } from '@/components/widgets/SonarPing';
import { WreckTypeCard } from '@/components/widgets/WreckTypeCard';
import { LiveFeed } from '@/components/widgets/LiveFeed';
import { WIDGET_DELAYS, WRECK_TYPES } from '@/lib/constants';
import type { VesselType } from '@/types/wreck';
import { useFilterStore } from '@/stores/filterStore';
import { useStats } from '@/hooks/useStats';
import { useAIS } from '@/hooks/useAIS';

export function RightColumn() {
  const selectedType = useFilterStore((s) => s.selectedType);
  const setType = useFilterStore((s) => s.setType);
  const { data: stats } = useStats();
  const { vessels } = useAIS(true);

  const vesselPositions = useMemo(
    () => vessels.map((v) => ({ latitude: v.latitude, longitude: v.longitude })),
    [vessels]
  );

  const totalTypeCount = useMemo(() => {
    if (!stats?.typeDistribution) return 0;
    return Object.values(stats.typeDistribution).reduce((a, b) => a + b, 0);
  }, [stats]);

  return (
    <>
      {/* Sonar Detection Radar */}
      <Widget title="Sonar Detection" delay={WIDGET_DELAYS.rightSonar}>
        <SonarPing
          size={160}
          vesselCount={vessels.length}
          vesselPositions={vesselPositions}
          totalWrecks={stats?.totalWrecks}
        />
      </Widget>

      {/* Wreck Classifications */}
      <Widget title="Wreck Classifications" delay={WIDGET_DELAYS.rightClassification}>
        <div className="flex flex-col gap-1.5">
          {WRECK_TYPES.map((wt) => (
            <WreckTypeCard
              key={wt.type}
              type={wt.type}
              label={wt.label}
              icon={wt.icon}
              count={stats?.typeDistribution[wt.type] ?? 0}
              total={totalTypeCount}
              active={selectedType === wt.type}
              onClick={() =>
                setType(selectedType === wt.type ? null : (wt.type as VesselType))
              }
            />
          ))}
        </div>
      </Widget>

      {/* Live Intelligence Feed */}
      <Widget title="Live Intel Feed" delay={WIDGET_DELAYS.rightFeed} refreshing>
        <LiveFeed />
      </Widget>
    </>
  );
}
