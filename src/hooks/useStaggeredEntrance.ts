'use client';

import { useEffect, useState } from 'react';

/**
 * Returns true after `delay` ms, used to trigger staggered widget entrance animations.
 */
export function useStaggeredEntrance(delay: number = 0): boolean {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), delay);
    return () => clearTimeout(timer);
  }, [delay]);

  return visible;
}
