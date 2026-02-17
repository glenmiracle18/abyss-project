import { create } from 'zustand';

interface UIState {
  isScanActive: boolean;
  isBooted: boolean;
  hoveredWidget: string | null;
  toggleScan: () => void;
  setBoot: (booted: boolean) => void;
  setHoveredWidget: (id: string | null) => void;
}

export const useUIStore = create<UIState>((set) => ({
  isScanActive: false,
  isBooted: false,
  hoveredWidget: null,
  toggleScan: () => set((s) => ({ isScanActive: !s.isScanActive })),
  setBoot: (isBooted) => set({ isBooted }),
  setHoveredWidget: (hoveredWidget) => set({ hoveredWidget }),
}));
