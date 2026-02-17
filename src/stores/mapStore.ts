import { create } from 'zustand';
import type { MapViewport, ViewMode } from '@/types/map';

interface MapState {
  viewport: MapViewport;
  viewMode: ViewMode;
  selectedWreckId: string | null;
  isTransitioning: boolean;
  setViewport: (viewport: Partial<MapViewport>) => void;
  setViewMode: (mode: ViewMode) => void;
  selectWreck: (id: string | null) => void;
  setTransitioning: (t: boolean) => void;
}

export const useMapStore = create<MapState>((set) => ({
  viewport: {
    latitude: 20,
    longitude: 0,
    zoom: 2,
    pitch: 0,
    bearing: 0,
  },
  viewMode: 'globe',
  selectedWreckId: null,
  isTransitioning: false,
  setViewport: (viewport) =>
    set((state) => ({ viewport: { ...state.viewport, ...viewport } })),
  setViewMode: (viewMode) => set({ viewMode }),
  selectWreck: (selectedWreckId) => set({ selectedWreckId }),
  setTransitioning: (isTransitioning) => set({ isTransitioning }),
}));
