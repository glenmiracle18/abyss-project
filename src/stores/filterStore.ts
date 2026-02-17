import { create } from 'zustand';
import type { VesselType } from '@/types/wreck';

interface FilterState {
  selectedEra: string | null;
  selectedType: VesselType | null;
  yearMin: number | null;
  yearMax: number | null;
  depthMin: number | null;
  depthMax: number | null;
  nationality: string | null;
  hoveredType: string | null;
  setEra: (era: string | null) => void;
  setType: (type: VesselType | null) => void;
  setYearRange: (min: number | null, max: number | null) => void;
  setDepthRange: (min: number | null, max: number | null) => void;
  setNationality: (nationality: string | null) => void;
  setHoveredType: (type: string | null) => void;
  resetFilters: () => void;
}

export const useFilterStore = create<FilterState>((set) => ({
  selectedEra: null,
  selectedType: null,
  yearMin: null,
  yearMax: null,
  depthMin: null,
  depthMax: null,
  nationality: null,
  hoveredType: null,
  setEra: (selectedEra) => set({ selectedEra }),
  setType: (selectedType) => set({ selectedType }),
  setYearRange: (yearMin, yearMax) => set({ yearMin, yearMax }),
  setDepthRange: (depthMin, depthMax) => set({ depthMin, depthMax }),
  setNationality: (nationality) => set({ nationality }),
  setHoveredType: (hoveredType) => set({ hoveredType }),
  resetFilters: () =>
    set({
      selectedEra: null,
      selectedType: null,
      yearMin: null,
      yearMax: null,
      depthMin: null,
      depthMax: null,
      nationality: null,
    }),
}));
