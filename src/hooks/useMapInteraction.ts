'use client';

import { useCallback } from 'react';
import { useMapStore } from '@/stores/mapStore';
import type { MapViewport } from '@/types/map';

export function useMapInteraction() {
  const setViewport = useMapStore((s) => s.setViewport);
  const selectWreck = useMapStore((s) => s.selectWreck);
  const setTransitioning = useMapStore((s) => s.setTransitioning);

  const flyTo = useCallback(
    (target: Partial<MapViewport>, duration: number = 2000) => {
      setTransitioning(true);
      setViewport(target);
      setTimeout(() => setTransitioning(false), duration);
    },
    [setViewport, setTransitioning]
  );

  const onWreckClick = useCallback(
    (wreckId: string, lat: number, lon: number) => {
      selectWreck(wreckId);
      flyTo({ latitude: lat, longitude: lon, zoom: 12, pitch: 45 });
    },
    [selectWreck, flyTo]
  );

  const onMapClick = useCallback(() => {
    selectWreck(null);
  }, [selectWreck]);

  return { flyTo, onWreckClick, onMapClick };
}
