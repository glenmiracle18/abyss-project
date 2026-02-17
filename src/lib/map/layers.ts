import type { LayerVisibility } from '@/types/map';

export interface MapLayerConfig {
  id: string;
  visibilityKey: keyof LayerVisibility;
  minZoom: number;
  maxZoom: number;
}

export const MAP_LAYERS: MapLayerConfig[] = [
  { id: 'bathymetry', visibilityKey: 'bathymetry', minZoom: 0, maxZoom: 22 },
  { id: 'eez-fill', visibilityKey: 'eez', minZoom: 0, maxZoom: 22 },
  { id: 'eez-line', visibilityKey: 'eez', minZoom: 0, maxZoom: 22 },
  { id: 'mpa-fill', visibilityKey: 'mpa', minZoom: 4, maxZoom: 22 },
  { id: 'hazard-heat', visibilityKey: 'hazards', minZoom: 4, maxZoom: 11 },
  { id: 'hazard-points', visibilityKey: 'hazards', minZoom: 8, maxZoom: 22 },
  { id: 'ais-vessels', visibilityKey: 'ais', minZoom: 4, maxZoom: 22 },
];
