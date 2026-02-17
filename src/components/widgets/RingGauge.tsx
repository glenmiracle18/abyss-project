'use client';

import { useEffect, useState } from 'react';
import { AnimCounter } from './AnimCounter';

interface RingGaugeProps {
  value: number;
  max: number;
  label: string;
  color?: string;
  size?: number;
}

export function RingGauge({
  value,
  max,
  label,
  color = '#00e5ff',
  size = 64,
}: RingGaugeProps) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const strokeWidth = 4;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const percentage = Math.min(value / max, 1);
  const offset = circumference - percentage * circumference;

  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="var(--color-cyan-ghost)"
            strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={mounted ? offset : circumference}
            style={{
              transition: 'stroke-dashoffset 1s ease',
              filter: `drop-shadow(var(--glow-sm) ${color})`,
            }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span style={{ fontSize: 'var(--text-2xl)', color: 'var(--color-text-bright)' }}>
            <AnimCounter end={value} duration={2000} className="font-bold" />
          </span>
        </div>
      </div>
      <span
        className="uppercase"
        style={{
          fontSize: 'var(--text-2xs)',
          letterSpacing: 'var(--tracking-label)',
          color: 'var(--color-text-muted)',
        }}
      >
        {label}
      </span>
    </div>
  );
}
