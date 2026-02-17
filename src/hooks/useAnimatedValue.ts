'use client';

import { useEffect, useRef, useState } from 'react';

interface UseAnimatedValueOptions {
  end: number;
  duration?: number;
  delay?: number;
  enabled?: boolean;
}

export function useAnimatedValue({
  end,
  duration = 2000,
  delay = 0,
  enabled = true,
}: UseAnimatedValueOptions): number {
  const [value, setValue] = useState(0);
  const rafRef = useRef<number>(0);
  const startTimeRef = useRef<number>(0);

  useEffect(() => {
    if (!enabled) return;

    const timeout = setTimeout(() => {
      startTimeRef.current = performance.now();

      const animate = (now: number) => {
        const elapsed = now - startTimeRef.current;
        const progress = Math.min(elapsed / duration, 1);
        // ease-out cubic
        const eased = 1 - Math.pow(1 - progress, 3);
        setValue(Math.round(eased * end));

        if (progress < 1) {
          rafRef.current = requestAnimationFrame(animate);
        }
      };

      rafRef.current = requestAnimationFrame(animate);
    }, delay);

    return () => {
      clearTimeout(timeout);
      cancelAnimationFrame(rafRef.current);
    };
  }, [end, duration, delay, enabled]);

  return value;
}
