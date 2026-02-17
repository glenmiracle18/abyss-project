import { create } from 'zustand';

export type ScanPhase = 'idle' | 'sweeping' | 'discovering' | 'complete';

interface UIState {
  // Scan state machine
  scanPhase: ScanPhase;
  scanProgress: number;
  discoveredWrecks: string[];
  // Legacy derived
  isScanActive: boolean;
  // Other UI
  isBooted: boolean;
  isPaused: boolean;
  hoveredWidget: string | null;
  // Actions
  startScan: () => void;
  advanceScan: (wreckId: string) => void;
  completeScan: () => void;
  resetScan: () => void;
  toggleScan: () => void;
  setBoot: (booted: boolean) => void;
  togglePause: () => void;
  setHoveredWidget: (id: string | null) => void;
}

export const useUIStore = create<UIState>((set, get) => ({
  scanPhase: 'idle',
  scanProgress: 0,
  discoveredWrecks: [],
  isScanActive: false,
  isBooted: false,
  isPaused: false,
  hoveredWidget: null,

  startScan: () =>
    set({
      scanPhase: 'sweeping',
      scanProgress: 0,
      discoveredWrecks: [],
      isScanActive: true,
    }),

  advanceScan: (wreckId: string) =>
    set((s) => ({
      scanPhase: 'discovering',
      scanProgress: s.scanProgress + 1,
      discoveredWrecks: [...s.discoveredWrecks, wreckId],
    })),

  completeScan: () =>
    set({
      scanPhase: 'complete',
      isScanActive: true,
    }),

  resetScan: () =>
    set({
      scanPhase: 'idle',
      scanProgress: 0,
      discoveredWrecks: [],
      isScanActive: false,
    }),

  toggleScan: () => {
    const { scanPhase } = get();
    if (scanPhase === 'idle') {
      get().startScan();
    } else {
      get().resetScan();
    }
  },

  setBoot: (isBooted) => set({ isBooted }),
  togglePause: () => set((s) => ({ isPaused: !s.isPaused })),
  setHoveredWidget: (hoveredWidget) => set({ hoveredWidget }),
}));
