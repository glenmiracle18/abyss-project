'use client';

import type { CSSProperties } from 'react';
import { useAnimatedValue } from '@/hooks/useAnimatedValue';

interface AnimCounterProps {
  end: number;
  duration?: number;
  delay?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
  style?: CSSProperties;
}

export function AnimCounter({
  end,
  duration = 2000,
  delay = 0,
  prefix = '',
  suffix = '',
  className = '',
  style,
}: AnimCounterProps) {
  const value = useAnimatedValue({ end, duration, delay });

  return (
    <span
      className={className}
      style={{ fontFamily: 'var(--font-mono)', ...style }}
    >
      {prefix}
      {value.toLocaleString('en-US')}
      {suffix}
    </span>
  );
}
