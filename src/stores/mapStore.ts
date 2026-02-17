import { create } from 'zustand';
import type { MapViewport, ViewMode } from '@/types/map';

interface FlyToTarget {
  lng: number;
  lat: number;
  zoom?: number;
  cinematic?: boolean;
}

interface MapState {
  viewport: MapViewport;
  viewMode: ViewMode;
  selectedWreckId: string | null;
  pinnedWreckId: string | null;
  isTransitioning: boolean;
  flyToTarget: FlyToTarget | null;
  setViewport: (viewport: Partial<MapViewport>) => void;
  setViewMode: (mode: ViewMode) => void;
  selectWreck: (id: string | null) => void;
  setPinnedWreck: (id: string | null) => void;
  setTransitioning: (t: boolean) => void;
  setFlyToTarget: (target: FlyToTarget | null) => void;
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
  pinnedWreckId: null,
  isTransitioning: false,
  flyToTarget: null,
  setViewport: (viewport) =>
    set((state) => ({ viewport: { ...state.viewport, ...viewport } })),
  setViewMode: (viewMode) => set({ viewMode }),
  selectWreck: (selectedWreckId) => set({ selectedWreckId }),
  setPinnedWreck: (pinnedWreckId) => set({ pinnedWreckId }),
  setTransitioning: (isTransitioning) => set({ isTransitioning }),
  setFlyToTarget: (flyToTarget) => set({ flyToTarget }),
}));
