'use client';

import { useFilterStore } from '@/stores/filterStore';
import { ERAS } from '@/lib/constants';

export function useTimeline() {
  const selectedEra = useFilterStore((s) => s.selectedEra);
  const setEra = useFilterStore((s) => s.setEra);

  const currentEra = ERAS.find((e) => e.id === selectedEra) ?? null;
  const currentIndex = ERAS.findIndex((e) => e.id === selectedEra);

  const next = () => {
    const nextIdx = currentIndex < ERAS.length - 1 ? currentIndex + 1 : 0;
    setEra(ERAS[nextIdx].id);
  };

  const prev = () => {
    const prevIdx = currentIndex > 0 ? currentIndex - 1 : ERAS.length - 1;
    setEra(ERAS[prevIdx].id);
  };

  const clear = () => setEra(null);

  return { currentEra, currentIndex, selectedEra, setEra, next, prev, clear };
}
