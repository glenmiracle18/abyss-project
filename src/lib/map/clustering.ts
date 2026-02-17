import Supercluster from 'supercluster';

export type WreckPoint = {
  id: string;
  lat: number;
  lon: number;
  type: string | null;
};

export function createClusterIndex(points: WreckPoint[]) {
  const index = new Supercluster({
    radius: 50,
    maxZoom: 12,
    minZoom: 0,
  });

  const features: Supercluster.PointFeature<{ id: string; type: string | null }>[] =
    points.map((p) => ({
      type: 'Feature',
      geometry: {
        type: 'Point',
        coordinates: [p.lon, p.lat],
      },
      properties: {
        id: p.id,
        type: p.type,
      },
    }));

  index.load(features);
  return index;
}
