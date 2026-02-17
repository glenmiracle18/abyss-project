'use client';

import { useMemo, useState, useEffect, useRef, useCallback } from 'react';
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

const EVENT_TEMPLATES: { status: StatusType; template: string }[] = [
  { status: 'new', template: 'New wreck discovered — sonar contact at {lat}\u00b0N, {lng}\u00b0E, depth {depth}m' },
  { status: 'warn', template: 'AIS anomaly detected — vessel MMSI {mmsi} deviated from shipping lane' },
  { status: 'alert', template: 'Environmental alert — oil sheen reported at {lat}\u00b0N, {lng}\u00b0E' },
  { status: 'ok', template: 'Depth scan complete — {count} wrecks mapped in {sector} sector' },
  { status: 'warn', template: 'Munitions proximity warning — vessel within {dist}m of dump zone' },
  { status: 'ok', template: 'Survey update — bathymetric data refreshed for {sector} quadrant' },
  { status: 'new', template: 'Heritage classification — wreck site {site} designated protected area' },
  { status: 'alert', template: 'Storm warning — Category {cat} system approaching {sector} wreck sites' },
  // Wreck-specific event templates
  { status: 'warn', template: 'Corrosion update — RMS Titanic bow section degradation rate increased 12%' },
  { status: 'alert', template: 'Oil leak alert — USS Arizona (BB-39) daily seepage at 9.2 quarts, above threshold' },
  { status: 'ok', template: 'Dive survey — SS Thistlegorm holds 3\u20134 survey complete, Bedford trucks intact' },
  { status: 'new', template: 'Artifact find — 1715 Treasure Fleet gold escudo recovered off Vero Beach' },
  { status: 'alert', template: 'Protected zone breach — unauthorized vessel detected near HMS Royal Oak war grave' },
  { status: 'ok', template: 'Hull integrity — Endurance structural assessment stable at 3,008m depth' },
];

const SECTORS = ['Adriatic', 'North Sea', 'Caribbean', 'Baltic', 'Mediterranean', 'Pacific', 'Atlantic', 'Coral Sea'];
const SITES = ['KS-4412', 'NR-7803', 'AT-2291', 'BP-5567', 'CS-1138', 'MK-9021'];

function randomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateEvent(index: number): FeedEntry {
  const tpl = EVENT_TEMPLATES[index % EVENT_TEMPLATES.length];
  const now = new Date();
  const hh = now.getUTCHours().toString().padStart(2, '0');
  const mm = now.getUTCMinutes().toString().padStart(2, '0');

  const message = tpl.template
    .replace('{lat}', (randomInt(-60, 70) + Math.random()).toFixed(1))
    .replace('{lng}', (randomInt(-170, 170) + Math.random()).toFixed(1))
    .replace('{depth}', String(randomInt(15, 4500)))
    .replace('{mmsi}', String(randomInt(200000000, 799999999)))
    .replace('{count}', String(randomInt(12, 340)))
    .replace('{sector}', SECTORS[randomInt(0, SECTORS.length - 1)])
    .replace('{dist}', String(randomInt(100, 2000)))
    .replace('{site}', SITES[randomInt(0, SITES.length - 1)])
    .replace('{cat}', String(randomInt(1, 4)));

  return {
    id: `gen-${Date.now()}-${index}`,
    time: `${hh}:${mm}`,
    status: tpl.status,
    message,
  };
}

export function LiveFeed() {
  const { vessels } = useAIS(true);
  const [generatedEvents, setGeneratedEvents] = useState<FeedEntry[]>([]);
  const counterRef = useRef(0);

  const addEvent = useCallback(() => {
    setGeneratedEvents((prev) => {
      const next = [generateEvent(counterRef.current), ...prev].slice(0, 10);
      counterRef.current += 1;
      return next;
    });
  }, []);

  useEffect(() => {
    // Seed with 2 initial events
    addEvent();
    addEvent();

    const interval = setInterval(addEvent, 15_000);
    return () => clearInterval(interval);
  }, [addEvent]);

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

    return [...aisFeed, ...generatedEvents].slice(0, 6);
  }, [vessels, generatedEvents]);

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
