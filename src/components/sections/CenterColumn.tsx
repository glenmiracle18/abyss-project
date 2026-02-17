'use client';

import { motion } from 'framer-motion';
import { AnimCounter } from '@/components/widgets/AnimCounter';
import { useAudio } from '@/hooks/useAudio';
import { useStaggeredEntrance } from '@/hooks/useStaggeredEntrance';
import { useStats } from '@/hooks/useStats';
import { WIDGET_DELAYS } from '@/lib/constants';

export function CenterColumn() {
  const statsVisible = useStaggeredEntrance(WIDGET_DELAYS.centerStats);
  const { playClick, playHover } = useAudio();
  const { data: stats } = useStats();

  const STATS = [
    { value: stats?.totalWrecks ?? 87432, label: 'WRECKS', color: '#00e5ff' },
    { value: stats?.uniqueNationalities ?? 142, label: 'NATIONS', color: '#ffaa00' },
    { value: 3891, label: 'LIVE VESSELS', color: '#44ff88' },
  ];

  return (
    <div className="flex flex-col items-center justify-end h-full pb-4">
      {/* Stats Row — positioned at the bottom of center column */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={statsVisible ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="flex gap-3 pointer-events-auto"
      >
        {STATS.map((stat) => (
          <button
            key={stat.label}
            onClick={playClick}
            onMouseEnter={playHover}
            className="widget-panel scan-lines flex flex-col items-center px-4 py-2 cursor-pointer transition-all duration-200 hover:border-[#00e5ff33]"
          >
            <AnimCounter
              end={stat.value}
              duration={2500}
              className="font-bold"
              style={{ fontSize: '15px', color: '#e0f0f0' }}
            />
            <span
              className="uppercase tracking-[2px]"
              style={{
                fontSize: '7px',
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
