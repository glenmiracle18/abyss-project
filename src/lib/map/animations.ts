import type mapboxgl from 'mapbox-gl';

/**
 * "Deep Dive" camera animation — zooms to a wreck with cinematic pitch/bearing.
 */
export function deepDive(
  map: mapboxgl.Map,
  lat: number,
  lon: number,
  depth: number = 100
) {
  map.flyTo({
    center: [lon, lat],
    zoom: 14,
    pitch: 60,
    bearing: Math.random() * 60 - 30,
    duration: 3000,
    essential: true,
  });
}

/**
 * Fly to a location with smooth animation.
 */
export function flyToLocation(
  map: mapboxgl.Map,
  lat: number,
  lon: number,
  zoom: number = 8
) {
  map.flyTo({
    center: [lon, lat],
    zoom,
    pitch: 0,
    bearing: 0,
    duration: 2000,
    essential: true,
  });
}

/**
 * Reset to globe view.
 */
export function resetView(map: mapboxgl.Map) {
  map.flyTo({
    center: [0, 20],
    zoom: 2,
    pitch: 0,
    bearing: 0,
    duration: 2000,
    essential: true,
  });
}
