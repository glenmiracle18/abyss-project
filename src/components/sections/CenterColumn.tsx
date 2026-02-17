'use client';

import { motion } from 'framer-motion';
import { AnimCounter } from '@/components/widgets/AnimCounter';
import { useAudio } from '@/hooks/useAudio';
import { useStaggeredEntrance } from '@/hooks/useStaggeredEntrance';
import { useStats } from '@/hooks/useStats';
import { useAIS } from '@/hooks/useAIS';
import { WIDGET_DELAYS } from '@/lib/constants';

export function CenterColumn() {
  const statsVisible = useStaggeredEntrance(WIDGET_DELAYS.centerStats);
  const { playClick, playHover } = useAudio();
  const { data: stats } = useStats();
  const { vessels } = useAIS(true);

  const STATS = [
    { value: stats?.totalWrecks ?? 87432, label: 'WRECKS', color: 'var(--color-cyan)', suffix: undefined },
    { value: stats?.uniqueNationalities ?? 142, label: 'NATIONS', color: 'var(--color-status-warn)', suffix: undefined },
    { value: vessels.length || 0, label: 'LIVE VESSELS', color: 'var(--color-status-ok)', suffix: undefined },
    { value: stats?.avgDepth ?? 487, label: 'AVG DEPTH', color: 'var(--color-cyan-dim)', suffix: 'm' },
    { value: stats?.earliestYear ?? 1492, label: 'EARLIEST', color: 'var(--color-text-muted)', suffix: undefined },
    { value: stats?.datedWrecks ?? 72100, label: 'DATED', color: 'var(--color-text-muted)', suffix: undefined },
  ];

  return (
    <div className="flex flex-col items-center justify-end h-full pb-4">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={statsVisible ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="flex flex-wrap justify-center gap-3 pointer-events-auto"
        style={{ maxWidth: 480 }}
      >
        {STATS.map((stat) => (
          <button
            key={stat.label}
            onClick={playClick}
            onMouseEnter={playHover}
            className="widget-panel scan-lines corner-accents flex flex-col items-center px-5 py-2.5 cursor-pointer transition-all duration-200 hover:border-[#00e5ff33]"
          >
            <AnimCounter
              end={stat.value}
              duration={2500}
              suffix={stat.suffix}
              className="font-bold"
              style={{ fontSize: 'var(--text-xl)', color: 'var(--color-text-bright)' }}
            />
            <span
              className="uppercase"
              style={{
                fontSize: 'var(--text-2xs)',
                letterSpacing: 'var(--tracking-title)',
                color: stat.color,
              }}
            >
              {stat.label}
            </span>
          </button>
        ))}
      </motion.div>
    </div>
  );
}
