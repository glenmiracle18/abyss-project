import { create } from 'zustand';
import type { LayerVisibility } from '@/types/map';

interface LayerState {
  layers: LayerVisibility;
  toggleLayer: (layer: keyof LayerVisibility) => void;
  setLayer: (layer: keyof LayerVisibility, visible: boolean) => void;
}

export const useLayerStore = create<LayerState>((set) => ({
  layers: {
    wrecks: true,
    eez: false,
    mpa: false,
    hazards: false,
    ais: false,
    bathymetry: true,
    density: false,
  },
  toggleLayer: (layer) =>
    set((s) => ({
      layers: { ...s.layers, [layer]: !s.layers[layer] },
    })),
  setLayer: (layer, visible) =>
    set((s) => ({
      layers: { ...s.layers, [layer]: visible },
    })),
}));
