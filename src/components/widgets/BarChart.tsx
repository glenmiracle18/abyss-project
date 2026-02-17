'use client';

import { useEffect, useState } from 'react';

interface BarChartProps {
  data: number[];
  labels: string[];
  color?: string;
  height?: number;
}

export function BarChart({
  data,
  labels,
  color = '#00e5ff',
  height = 80,
}: BarChartProps) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const max = Math.max(...data, 1);

  return (
    <div className="flex items-end justify-between gap-1" style={{ height }}>
      {data.map((value, i) => {
        const barHeight = (value / max) * (height - 20);
        return (
          <div key={i} className="flex flex-col items-center gap-1 flex-1">
            {/* Value label */}
            <span
              className="text-center"
              style={{
                fontSize: 'var(--text-2xs)',
                color: 'var(--color-text-muted)',
                fontFamily: 'var(--font-mono)',
                opacity: mounted ? 1 : 0,
                transition: `opacity 0.5s ease ${i * 0.05 + 0.8}s`,
              }}
            >
              {value > 999 ? `${(value / 1000).toFixed(1)}k` : value}
            </span>

            {/* Bar */}
            <div
              className="w-full rounded-t-sm relative overflow-hidden"
              style={{
                height: mounted ? barHeight : 0,
                transition: `height 1s ease-out ${i * 0.05}s`,
                background: `linear-gradient(to top, ${color}33, ${color}88)`,
                boxShadow: `var(--glow-lg) ${color}33`,
              }}
            >
              <div
                className="absolute top-0 left-0 right-0 h-px"
                style={{ background: color }}
              />
            </div>

            {/* Era label */}
            <span
              className="text-center uppercase"
              style={{
                fontSize: 'var(--text-2xs)',
                color: 'var(--color-text-dim)',
                letterSpacing: 'var(--tracking-label)',
              }}
            >
              {labels[i]}
            </span>
          </div>
        );
      })}
    </div>
  );
}
