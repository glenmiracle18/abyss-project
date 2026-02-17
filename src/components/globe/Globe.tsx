'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { useUIStore } from '@/stores/uiStore';

type MapError = { status?: number; message?: string };

// Sample wreck positions for the globe view
const WRECK_POINTS: GeoJSON.FeatureCollection = {
  type: 'FeatureCollection',
  features: [
    // Atlantic wrecks
    { type: 'Feature', geometry: { type: 'Point', coordinates: [-49.9467, 41.7261] }, properties: { name: 'RMS Titanic', year: 1912 } },
    { type: 'Feature', geometry: { type: 'Point', coordinates: [-5.7773, 50.0652] }, properties: { name: 'RMS Lusitania', year: 1915 } },
    { type: 'Feature', geometry: { type: 'Point', coordinates: [34.5718, 27.9467] }, properties: { name: 'SS Thistlegorm', year: 1941 } },
    // Pacific wrecks
    { type: 'Feature', geometry: { type: 'Point', coordinates: [134.5500, 7.3167] }, properties: { name: 'Japanese Fleet (Palau)', year: 1944 } },
    { type: 'Feature', geometry: { type: 'Point', coordinates: [172.1117, 0.3750] }, properties: { name: 'USS Saratoga', year: 1946 } },
    { type: 'Feature', geometry: { type: 'Point', coordinates: [-157.9500, 21.3617] }, properties: { name: 'USS Arizona', year: 1941 } },
    // Mediterranean
    { type: 'Feature', geometry: { type: 'Point', coordinates: [15.4167, 37.9833] }, properties: { name: 'HMHS Britannic', year: 1916 } },
    { type: 'Feature', geometry: { type: 'Point', coordinates: [10.0667, 37.1667] }, properties: { name: 'Carthage Wrecks', year: -200 } },
    // Indian Ocean
    { type: 'Feature', geometry: { type: 'Point', coordinates: [72.3833, -4.6833] }, properties: { name: 'Indian Ocean Cluster', year: 1942 } },
    // North Sea
    { type: 'Feature', geometry: { type: 'Point', coordinates: [6.1333, 58.0500] }, properties: { name: 'Scapa Flow Fleet', year: 1919 } },
    { type: 'Feature', geometry: { type: 'Point', coordinates: [-3.0000, 58.8833] }, properties: { name: 'HMS Royal Oak', year: 1939 } },
    // South China Sea
    { type: 'Feature', geometry: { type: 'Point', coordinates: [114.0000, 8.0000] }, properties: { name: 'South China Sea Wrecks', year: 1600 } },
    // Caribbean
    { type: 'Feature', geometry: { type: 'Point', coordinates: [-79.5500, 20.9333] }, properties: { name: 'Spanish Galleon Fleet', year: 1715 } },
    { type: 'Feature', geometry: { type: 'Point', coordinates: [-64.9667, 18.3167] }, properties: { name: 'RMS Rhone', year: 1867 } },
    // Southeast Asia
    { type: 'Feature', geometry: { type: 'Point', coordinates: [105.7000, -5.8000] }, properties: { name: 'Sunda Strait Wrecks', year: 1942 } },
    // Southern Ocean
    { type: 'Feature', geometry: { type: 'Point', coordinates: [-52.3833, -60.8500] }, properties: { name: 'Endurance', year: 1915 } },
    // Extra scatter for visual density
    { type: 'Feature', geometry: { type: 'Point', coordinates: [-30.0, 35.0] }, properties: { name: 'Mid-Atlantic', year: 1943 } },
    { type: 'Feature', geometry: { type: 'Point', coordinates: [25.0, 35.0] }, properties: { name: 'Eastern Med', year: 1940 } },
    { type: 'Feature', geometry: { type: 'Point', coordinates: [140.0, 30.0] }, properties: { name: 'Pacific Theater', year: 1944 } },
    { type: 'Feature', geometry: { type: 'Point', coordinates: [-80.0, 30.0] }, properties: { name: 'Gulf Stream', year: 1942 } },
    { type: 'Feature', geometry: { type: 'Point', coordinates: [3.0, 52.0] }, properties: { name: 'English Channel', year: 1944 } },
    { type: 'Feature', geometry: { type: 'Point', coordinates: [120.0, -8.0] }, properties: { name: 'Java Sea', year: 1942 } },
    { type: 'Feature', geometry: { type: 'Point', coordinates: [-15.0, 55.0] }, properties: { name: 'North Atlantic', year: 1941 } },
    { type: 'Feature', geometry: { type: 'Point', coordinates: [50.0, 13.0] }, properties: { name: 'Gulf of Aden', year: 1940 } },
  ],
};

export function Globe() {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const animFrameRef = useRef<number>(0);
  const isScanActive = useUIStore((s) => s.isScanActive);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Initialize Mapbox
  useEffect(() => {
    if (!containerRef.current) return;

    const token = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN;
    if (!token) {
      setError('NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN not set');
      return;
    }
    if (token.startsWith('sk.')) {
      setError('Mapbox token is a secret key (sk.). Browser requires a public token (pk.). Update NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN in .env.local');
      return;
    }

    mapboxgl.accessToken = token;

    const map = new mapboxgl.Map({
      container: containerRef.current,
      style: 'mapbox://styles/mapbox/dark-v11',
      projection: 'globe',
      center: [20, 20],
      zoom: 1.5,
      pitch: 0,
      bearing: 0,
      interactive: true,
      attributionControl: false,
      logoPosition: 'bottom-left',
      fadeDuration: 0,
    });

    mapRef.current = map;

    map.on('error', (e: { error?: MapError }) => {
      if (e.error?.status === 401 || e.error?.status === 403) {
        setError('Mapbox token is invalid or unauthorized. Check NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN in .env.local');
      }
    });

    map.on('style.load', () => {
      // Dark atmosphere / fog for the globe
      map.setFog({
        color: '#0a1628',
        'high-color': '#020a0e',
        'horizon-blend': 0.08,
        'space-color': '#020a0e',
        'star-intensity': 0.15,
      });

      // Darken the ocean and land colors
      const layers = map.getStyle().layers;
      if (layers) {
        for (const layer of layers) {
          if (layer.id === 'background') {
            map.setPaintProperty('background', 'background-color', '#050d14');
          }
          if (layer.id === 'water') {
            map.setPaintProperty('water', 'fill-color', '#06101a');
          }
          if (layer.id.includes('land') && !layer.id.includes('label') && layer.type === 'fill') {
            map.setPaintProperty(layer.id, 'fill-color', '#0c1a28');
          }
          // Dim all label layers
          if (layer.type === 'symbol' && layer.id.includes('label')) {
            try {
              map.setPaintProperty(layer.id, 'text-color', '#1a3a44');
              map.setPaintProperty(layer.id, 'text-halo-color', '#020a0e');
            } catch {
              // Some layers don't support these properties
            }
          }
          // Dim boundaries
          if (layer.type === 'line' && (layer.id.includes('boundary') || layer.id.includes('border'))) {
            try {
              map.setPaintProperty(layer.id, 'line-color', '#00e5ff12');
            } catch {
              // Skip
            }
          }
          // Dim roads
          if (layer.type === 'line' && layer.id.includes('road')) {
            map.setLayoutProperty(layer.id, 'visibility', 'none');
          }
        }
      }

      // Add wreck points source
      map.addSource('wrecks', {
        type: 'geojson',
        data: WRECK_POINTS,
      });

      // Outer glow layer
      map.addLayer({
        id: 'wreck-glow',
        type: 'circle',
        source: 'wrecks',
        paint: {
          'circle-radius': 12,
          'circle-color': '#00e5ff',
          'circle-opacity': 0.15,
          'circle-blur': 1,
        },
      });

      // Core dot layer
      map.addLayer({
        id: 'wreck-dots',
        type: 'circle',
        source: 'wrecks',
        paint: {
          'circle-radius': 4,
          'circle-color': '#00e5ff',
          'circle-opacity': 0.85,
          'circle-stroke-width': 1,
          'circle-stroke-color': '#00e5ff',
          'circle-stroke-opacity': 0.4,
        },
      });

      setLoaded(true);

      // Auto-rotate the globe
      let userInteracting = false;

      map.on('mousedown', () => { userInteracting = true; });
      map.on('mouseup', () => { userInteracting = false; });
      map.on('dragstart', () => { userInteracting = true; });
      map.on('dragend', () => { userInteracting = false; });
      map.on('touchstart', () => { userInteracting = true; });
      map.on('touchend', () => { userInteracting = false; });

      function rotate() {
        if (!userInteracting && mapRef.current) {
          const center = mapRef.current.getCenter();
          center.lng += 0.015;
          mapRef.current.setCenter(center);
        }
        animFrameRef.current = requestAnimationFrame(rotate);
      }

      rotate();
    });

    return () => {
      cancelAnimationFrame(animFrameRef.current);
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // React to scan mode changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !loaded) return;

    try {
      // Intensify wreck glow during scan
      map.setPaintProperty('wreck-glow', 'circle-opacity', isScanActive ? 0.35 : 0.15);
      map.setPaintProperty('wreck-glow', 'circle-radius', isScanActive ? 18 : 12);
      map.setPaintProperty('wreck-dots', 'circle-opacity', isScanActive ? 1 : 0.85);
      map.setPaintProperty('wreck-dots', 'circle-radius', isScanActive ? 5 : 4);

      // Brighter atmosphere during scan
      map.setFog({
        color: isScanActive ? '#0a1e38' : '#0a1628',
        'high-color': '#020a0e',
        'horizon-blend': isScanActive ? 0.12 : 0.08,
        'space-color': '#020a0e',
        'star-intensity': isScanActive ? 0.3 : 0.15,
      });
    } catch {
      // Map not ready yet
    }
  }, [isScanActive, loaded]);

  return (
    <div className="absolute inset-0">
      {/* Error fallback */}
      {error && (
        <div className="absolute inset-0 flex items-center justify-center z-10">
          <div
            className="widget-panel scan-lines max-w-md p-6 text-center"
          >
            <div style={{ fontSize: '11px', color: '#ff4444', marginBottom: 8 }}>
              MAPBOX TOKEN ERROR
            </div>
            <div style={{ fontSize: '9px', color: '#7a9a9a', lineHeight: 1.6 }}>
              {error}
            </div>
            <div style={{ fontSize: '8px', color: '#4a6670', marginTop: 12 }}>
              Get a public token at mapbox.com/account/access-tokens
            </div>
          </div>
        </div>
      )}

      {/* Map container */}
      <div ref={containerRef} className="w-full h-full" />

      {/* Vignette overlay for HUD integration */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `
            radial-gradient(ellipse at center, transparent 30%, #020a0e88 70%, #020a0ecc 100%)
          `,
        }}
      />

      {/* Top/bottom gradient fade for header/footer blending */}
      <div
        className="absolute top-0 left-0 right-0 pointer-events-none"
        style={{
          height: 80,
          background: 'linear-gradient(to bottom, #020a0e, transparent)',
        }}
      />
      <div
        className="absolute bottom-0 left-0 right-0 pointer-events-none"
        style={{
          height: 80,
          background: 'linear-gradient(to top, #020a0e, transparent)',
        }}
      />

      {/* Scan pulse overlay */}
      {isScanActive && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: 'radial-gradient(circle at center, #00e5ff08 0%, transparent 60%)',
            animation: 'pulse-glow 2s ease-in-out infinite',
          }}
        />
      )}
    </div>
  );
}
