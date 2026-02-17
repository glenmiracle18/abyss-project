export interface AISVessel {
  mmsi: string;
  name: string;
  latitude: number;
  longitude: number;
  speed: number;
  course: number;
  heading: number;
  vesselType: string;
  destination: string;
  navigationStatus: string;
  timestamp: string;
}

export interface AISStreamMessage {
  type: 'position' | 'static';
  vessel: AISVessel;
}
