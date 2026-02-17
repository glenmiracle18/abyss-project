'use client';

import { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { StatusType } from '@/lib/utils/colors';
import { STATUS_COLORS } from '@/lib/utils/colors';
import { useAIS } from '@/hooks/useAIS';

interface FeedEntry {
  id: string;
  time: string;
  status: StatusType;
  message: string;
}

const MOCK_FEED: FeedEntry[] = [
  { id: 'm1', time: '09:42', status: 'warn', message: 'AIS anomaly detected — vessel MMSI 244660842 near SS Thistlegorm' },
  { id: 'm2', time: '09:41', status: 'alert', message: 'Environmental alert — oil sheen reported near USS Saratoga wreck site' },
  { id: 'm3', time: '09:40', status: 'ok', message: 'Depth scan complete — 142 wrecks mapped in Adriatic sector' },
  { id: 'm4', time: '09:38', status: 'new', message: 'New wreck discovered — sonar contact at 41.2\u00b0N, 29.1\u00b0E, depth 87m' },
  { id: 'm5', time: '09:35', status: 'warn', message: 'Munitions proximity warning — fishing vessel within 500m of dump zone' },
];

export function LiveFeed() {
  const { vessels } = useAIS(true);

  const feed = useMemo(() => {
    const aisFeed: FeedEntry[] = vessels.slice(-3).reverse().map((v, i) => {
      const t = new Date(v.timestamp);
      const hh = t.getUTCHours().toString().padStart(2, '0');
      const mm = t.getUTCMinutes().toString().padStart(2, '0');
      return {
        id: `ais-${v.mmsi}-${i}`,
        time: `${hh}:${mm}`,
        status: 'ok' as StatusType,
        message: `AIS track — ${v.name} (${v.vesselType}) at ${v.latitude.toFixed(1)}\u00b0, ${v.longitude.toFixed(1)}\u00b0 \u2014 ${v.speed}kn`,
      };
    });

    return [...aisFeed, ...MOCK_FEED].slice(0, 6);
  }, [vessels]);

  return (
    <div className="flex flex-col gap-2">
      <AnimatePresence mode="popLayout">
        {feed.map((entry, i) => (
          <motion.div
            key={entry.id}
            layout
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            transition={{ duration: 0.4, delay: i * 0.05 }}
            className="flex items-start gap-2"
          >
            <span className="shrink-0" style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-ghost)', width: 30 }}>
              {entry.time}
            </span>

            <div
              className="w-1.5 h-1.5 rounded-full mt-[3px] shrink-0"
              style={{
                background: STATUS_COLORS[entry.status],
                boxShadow: `var(--glow-sm) ${STATUS_COLORS[entry.status]}`,
              }}
            />

            <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', lineHeight: '1.4' }}>
              {entry.message}
            </span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
