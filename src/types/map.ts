export interface BoundingBox {
  west: number;
  south: number;
  east: number;
  north: number;
}

export interface MapViewport {
  latitude: number;
  longitude: number;
  zoom: number;
  pitch: number;
  bearing: number;
}

export type ViewMode = 'globe' | 'map';

export interface LayerVisibility {
  wrecks: boolean;
  eez: boolean;
  mpa: boolean;
  hazards: boolean;
  ais: boolean;
  bathymetry: boolean;
  density: boolean;
}
