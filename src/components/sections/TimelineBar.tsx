'use client';

import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Sparkline } from '@/components/widgets/Sparkline';
import { AnimCounter } from '@/components/widgets/AnimCounter';
import { ERAS } from '@/lib/constants';
import { useFilterStore } from '@/stores/filterStore';
import { useStats } from '@/hooks/useStats';
import { useAudio } from '@/hooks/useAudio';

function formatCount(n: number): string {
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(n);
}

export function TimelineBar() {
  const selectedEra = useFilterStore((s) => s.selectedEra);
  const setEra = useFilterStore((s) => s.setEra);
  const { playClick, playHover } = useAudio();
  const { data: stats } = useStats();

  const eraCounts = useMemo(() => {
    if (!stats?.eraDistribution) return ERAS.map(() => 0);
    return ERAS.map((era) => stats.eraDistribution[era.id] ?? 0);
  }, [stats]);

  const maxCount = useMemo(() => Math.max(...eraCounts, 1), [eraCounts]);

  const sparklineData = useMemo(() => eraCounts.map((c) => c || 0), [eraCounts]);

  const totalWrecks = stats?.totalWrecks ?? 87432;

  const selectedIndex = ERAS.findIndex((e) => e.id === selectedEra);
  const scrubberPosition = selectedIndex >= 0
    ? ((selectedIndex + 0.5) / ERAS.length) * 100
    : 0;

  const selectedEraData = selectedIndex >= 0
    ? {
        era: ERAS[selectedIndex],
        count: eraCounts[selectedIndex],
        percent: totalWrecks > 0 ? ((eraCounts[selectedIndex] / totalWrecks) * 100).toFixed(1) : '0',
      }
    : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.7, ease: [0.16, 1, 0.3, 1] }}
      className="widget-panel scan-lines pointer-events-auto"
      style={{
        position: 'fixed',
        bottom: 32,
        left: 16,
        right: 16,
        zIndex: 20,
        padding: '10px 16px',
      }}
    >
      {/* Top row: title + sparkline + total counter */}
      <div className="flex items-center gap-4 mb-2">
        <span
          className="uppercase shrink-0"
          style={{
            fontSize: 'var(--text-2xs)',
            letterSpacing: 'var(--tracking-title)',
            color: 'var(--color-text-dim)',
          }}
        >
          Historical Timeline
        </span>
        <div className="flex-1 opacity-60">
          <Sparkline data={sparklineData} color="#00e5ff" width={120} height={20} animated={false} />
        </div>
        <AnimCounter
          end={totalWrecks}
          duration={2500}
          className="font-bold"
          style={{ fontSize: 'var(--text-lg)', color: 'var(--color-text-bright)' }}
        />
        <span
          className="uppercase"
          style={{
            fontSize: 'var(--text-2xs)',
            letterSpacing: 'var(--tracking-label)',
            color: 'var(--color-text-dim)',
          }}
        >
          Total Wrecks
        </span>
      </div>

      {/* Era bars */}
      <div className="flex items-end justify-between gap-1" style={{ height: 40 }}>
        {ERAS.map((era, i) => {
          const isActive = selectedEra === era.id;
          const count = eraCounts[i];
          const barHeight = Math.max(4, (count / maxCount) * 36);

          return (
            <button
              key={era.id}
              onClick={() => {
                playClick();
                setEra(isActive ? null : era.id);
              }}
              onMouseEnter={playHover}
              className="flex-1 flex flex-col items-center gap-0.5 cursor-pointer group"
            >
              {isActive && (
                <span style={{ fontSize: 'var(--text-2xs)', color: 'var(--color-cyan)' }}>
                  {formatCount(count)}
                </span>
              )}

              <div
                className="w-full rounded-t-sm transition-all duration-300"
                style={{
                  height: barHeight,
                  background: isActive
                    ? 'linear-gradient(to top, #00e5ff44, var(--color-cyan))'
                    : 'linear-gradient(to top, #00e5ff15, #00e5ff44)',
                  boxShadow: isActive ? 'var(--glow-lg) #00e5ff44' : 'none',
                }}
              />

              <span
                className="uppercase"
                style={{
                  fontSize: 'var(--text-2xs)',
                  letterSpacing: 'var(--tracking-base)',
                  color: isActive ? 'var(--color-cyan)' : 'var(--color-text-dim)',
                }}
              >
                {era.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Scrubber bar */}
      <div className="relative h-2 rounded-full mt-2" style={{ background: 'var(--color-cyan-ghost)' }}>
        <div
          className="absolute top-0 left-0 h-full rounded-full transition-all duration-300"
          style={{
            width: `${scrubberPosition}%`,
            background: 'linear-gradient(to right, #00e5ff22, #00e5ff66)',
          }}
        />

        {selectedIndex >= 0 && (
          <div
            className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full border-2 transition-all duration-300"
            style={{
              left: `${scrubberPosition}%`,
              transform: `translate(-50%, -50%)`,
              borderColor: 'var(--color-cyan)',
              background: 'var(--color-void)',
              boxShadow: 'var(--glow-lg) var(--color-cyan)',
            }}
          />
        )}
      </div>

      {/* Selected era detail row */}
      {selectedEraData && (
        <div
          className="flex items-center gap-4 mt-2 pt-2"
          style={{ borderTop: '1px solid var(--color-border-glow)' }}
        >
          <span
            className="uppercase"
            style={{
              fontSize: 'var(--text-2xs)',
              letterSpacing: 'var(--tracking-label)',
              color: 'var(--color-cyan)',
            }}
          >
            {selectedEraData.era.start} &mdash; {selectedEraData.era.end}
          </span>
          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-bright)' }}>
            {selectedEraData.count.toLocaleString()} wrecks
          </span>
          <span style={{ fontSize: 'var(--text-2xs)', color: 'var(--color-text-dim)' }}>
            ({selectedEraData.percent}% of total)
          </span>
        </div>
      )}
    </motion.div>
  );
}
