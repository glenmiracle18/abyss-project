'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { useUIStore, type ScanPhase } from '@/stores/uiStore';
import { useMapStore } from '@/stores/mapStore';
import { useFilterStore } from '@/stores/filterStore';
import { useAIS } from '@/hooks/useAIS';
import { useFilters } from '@/hooks/useFilters';
import { useAudio } from '@/hooks/useAudio';
import { FAMOUS_WRECKS, FAMOUS_WRECKS_GEOJSON, ROUTE_GEOJSON } from '@/lib/data/famous-wrecks';
import { greatCircleDistance } from '@/lib/map/greatCircle';

type MapError = { status?: number; message?: string };

interface WreckProps {
  id: string;
  name: string;
  year: number;
  type: string;
  depth: number;
  cause: string;
  casualties: number | null;
  survivors: number | null;
  nationality: string;
  image: string;
  description: string;
}

// Wrecks sorted chronologically for scan reveal order
const SCAN_ORDER = [...FAMOUS_WRECKS].sort((a, b) => a.year - b.year);
const TOTAL_WRECKS = SCAN_ORDER.length;

export function Globe() {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const popupRef = useRef<mapboxgl.Popup | null>(null);
  const animFrameRef = useRef<number>(0);
  const dashIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const scanTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const preZoomViewportRef = useRef<{ center: [number, number]; zoom: number; pitch: number } | null>(null);
  const coordsRef = useRef<HTMLDivElement>(null);

  const scanPhase = useUIStore((s) => s.scanPhase);
  const scanProgress = useUIStore((s) => s.scanProgress);
  const discoveredWrecks = useUIStore((s) => s.discoveredWrecks);
  const advanceScan = useUIStore((s) => s.advanceScan);
  const completeScan = useUIStore((s) => s.completeScan);
  const resetScan = useUIStore((s) => s.resetScan);
  const selectWreck = useMapStore((s) => s.selectWreck);
  const flyToTarget = useMapStore((s) => s.flyToTarget);
  const setFlyToTarget = useMapStore((s) => s.setFlyToTarget);
  const pinnedWreckId = useMapStore((s) => s.pinnedWreckId);
  const setPinnedWreck = useMapStore((s) => s.setPinnedWreck);
  const hoveredType = useFilterStore((s) => s.hoveredType);
  const { yearMin, yearMax, selectedType } = useFilters();
  const { vessels } = useAIS(true);
  const { playSonarPing, playDiscovery, playScanComplete, playRouteTrace } = useAudio();
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [scanOverlay, setScanOverlay] = useState<'none' | 'sweeping' | 'discovering' | 'complete'>('none');
  const [completeFading, setCompleteFading] = useState(false);
  const [routeDistance, setRouteDistance] = useState<{ km: number; nm: number } | null>(null);

  // Save current viewport before zooming in
  const saveViewport = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;
    const c = map.getCenter();
    preZoomViewportRef.current = {
      center: [c.lng, c.lat],
      zoom: map.getZoom(),
      pitch: map.getPitch(),
    };
  }, []);

  // Restore viewport (zoom back out)
  const restoreViewport = useCallback(() => {
    const map = mapRef.current;
    const saved = preZoomViewportRef.current;
    if (!map) return;
    map.flyTo({
      center: saved ? saved.center : [20, 20],
      zoom: saved ? saved.zoom : 1.5,
      pitch: saved ? saved.pitch : 0,
      duration: 1400,
      essential: true,
    });
    preZoomViewportRef.current = null;
    selectWreck(null);
  }, [selectWreck]);

  // Clear all scan timers
  const clearScanTimers = useCallback(() => {
    scanTimersRef.current.forEach(clearTimeout);
    scanTimersRef.current = [];
  }, []);

  // Start dash animation for route lines
  const startDashAnimation = useCallback(() => {
    const map = mapRef.current;
    if (!map || dashIntervalRef.current) return;

    let step = 0;
    const dashArrays = [
      [0, 4, 3],
      [0.5, 4, 2.5],
      [1, 4, 2],
      [1.5, 4, 1.5],
      [2, 4, 1],
      [2.5, 4, 0.5],
      [3, 4, 0],
      [0, 0.5, 3, 3.5],
    ];

    dashIntervalRef.current = setInterval(() => {
      step = (step + 1) % dashArrays.length;
      try {
        if (map.getLayer('route-line')) {
          map.setPaintProperty('route-line', 'line-dasharray', dashArrays[step]);
        }
      } catch { /* layer not ready */ }
    }, 150);
  }, []);

  const stopDashAnimation = useCallback(() => {
    if (dashIntervalRef.current) {
      clearInterval(dashIntervalRef.current);
      dashIntervalRef.current = null;
    }
  }, []);

  // Show/hide a specific wreck's route
  const showRouteForWreck = useCallback((wreckId: string) => {
    const map = mapRef.current;
    if (!map) return;
    try {
      if (map.getLayer('route-glow')) {
        map.setFilter('route-glow', ['==', ['get', 'wreckId'], wreckId]);
        map.setLayoutProperty('route-glow', 'visibility', 'visible');
      }
      if (map.getLayer('route-line')) {
        map.setFilter('route-line', ['==', ['get', 'wreckId'], wreckId]);
        map.setLayoutProperty('route-line', 'visibility', 'visible');
      }
    } catch { /* not ready */ }
  }, []);

  const showAllRoutes = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;
    try {
      if (map.getLayer('route-glow')) {
        map.setFilter('route-glow', null);
        map.setLayoutProperty('route-glow', 'visibility', 'visible');
      }
      if (map.getLayer('route-line')) {
        map.setFilter('route-line', null);
        map.setLayoutProperty('route-line', 'visibility', 'visible');
      }
    } catch { /* not ready */ }
  }, []);

  const hideRoutes = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;
    try {
      if (map.getLayer('route-glow')) {
        map.setLayoutProperty('route-glow', 'visibility', 'none');
      }
      if (map.getLayer('route-line')) {
        map.setLayoutProperty('route-line', 'visibility', 'none');
      }
    } catch { /* not ready */ }
  }, []);

  // ──────── Map initialization ────────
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

    // Cursor coordinates — update DOM directly for performance
    map.on('mousemove', (e) => {
      if (coordsRef.current) {
        const { lng, lat } = e.lngLat;
        const latDir = lat >= 0 ? 'N' : 'S';
        const lngDir = lng >= 0 ? 'E' : 'W';
        coordsRef.current.textContent = `${Math.abs(lat).toFixed(4)}\u00b0${latDir}, ${Math.abs(lng).toFixed(4)}\u00b0${lngDir}`;
      }
    });

    map.on('style.load', () => {
      map.setFog({
        color: '#0a1628',
        'high-color': '#020a0e',
        'horizon-blend': 0.08,
        'space-color': '#020a0e',
        'star-intensity': 0.15,
      });

      // Darken the base style
      const layers = map.getStyle().layers;
      if (layers) {
        for (const layer of layers) {
          if (layer.id === 'background') map.setPaintProperty('background', 'background-color', '#050d14');
          if (layer.id === 'water') map.setPaintProperty('water', 'fill-color', '#06101a');
          if (layer.id.includes('land') && !layer.id.includes('label') && layer.type === 'fill') {
            map.setPaintProperty(layer.id, 'fill-color', '#0c1a28');
          }
          if (layer.type === 'symbol' && layer.id.includes('label')) {
            try {
              map.setPaintProperty(layer.id, 'text-color', '#1a3a44');
              map.setPaintProperty(layer.id, 'text-halo-color', '#020a0e');
            } catch { /* skip */ }
          }
          if (layer.type === 'line' && (layer.id.includes('boundary') || layer.id.includes('border'))) {
            try { map.setPaintProperty(layer.id, 'line-color', '#00e5ff12'); } catch { /* skip */ }
          }
          if (layer.type === 'line' && layer.id.includes('road')) {
            map.setLayoutProperty(layer.id, 'visibility', 'none');
          }
        }
      }

      // ── Wreck data source ──
      map.addSource('wrecks', { type: 'geojson', data: FAMOUS_WRECKS_GEOJSON });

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

      map.addLayer({
        id: 'wreck-dots',
        type: 'circle',
        source: 'wrecks',
        paint: {
          'circle-radius': 5,
          'circle-color': '#00e5ff',
          'circle-opacity': 0.9,
          'circle-stroke-width': 1.5,
          'circle-stroke-color': '#00e5ff',
          'circle-stroke-opacity': 0.4,
        },
      });

      // ── Route layers ──
      map.addSource('voyage-routes', { type: 'geojson', data: ROUTE_GEOJSON });

      map.addLayer({
        id: 'route-glow',
        type: 'line',
        source: 'voyage-routes',
        layout: { visibility: 'none', 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': ['get', 'color'],
          'line-width': 6,
          'line-opacity': 0.15,
          'line-blur': 4,
        },
      });

      map.addLayer({
        id: 'route-line',
        type: 'line',
        source: 'voyage-routes',
        layout: { visibility: 'none', 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': ['get', 'color'],
          'line-width': 1.5,
          'line-opacity': 0.6,
          'line-dasharray': [0, 4, 3],
        },
      });

      // ── AIS vessel layers ──
      map.addSource('ais-vessels', {
        type: 'geojson',
        data: { type: 'FeatureCollection', features: [] },
      });

      map.addLayer({
        id: 'ais-glow',
        type: 'circle',
        source: 'ais-vessels',
        paint: {
          'circle-radius': 8,
          'circle-color': '#44ff88',
          'circle-opacity': 0.15,
          'circle-blur': 1,
        },
      });

      map.addLayer({
        id: 'ais-dots',
        type: 'circle',
        source: 'ais-vessels',
        paint: {
          'circle-radius': 3,
          'circle-color': '#44ff88',
          'circle-opacity': 0.85,
          'circle-stroke-width': 1,
          'circle-stroke-color': '#44ff88',
          'circle-stroke-opacity': 0.3,
        },
      });

      // ── Wreck hover: pulse glow + show route ──
      let hoveredWreckId: string | null = null;
      let clickedWreckId: string | null = null;

      map.on('mouseenter', 'wreck-dots', () => {
        map.getCanvas().style.cursor = 'pointer';
      });

      map.on('mousemove', 'wreck-dots', (e) => {
        const feature = e.features?.[0];
        if (!feature) return;
        const id = (feature.properties as WreckProps).id;

        if (id !== hoveredWreckId) {
          hoveredWreckId = id;
          // Expand glow for hovered wreck
          try {
            map.setPaintProperty('wreck-glow', 'circle-radius', [
              'case', ['==', ['get', 'id'], id], 22, 12,
            ]);
          } catch { /* not ready */ }

          // Show this wreck's route (unless scan is fully complete showing all)
          const phase = useUIStore.getState().scanPhase;
          if (phase !== 'complete') {
            showRouteForWreck(id);
          }
        }
      });

      map.on('mouseleave', 'wreck-dots', () => {
        map.getCanvas().style.cursor = '';
        hoveredWreckId = null;
        try {
          map.setPaintProperty('wreck-glow', 'circle-radius', 12);
        } catch { /* not ready */ }

        // Hide routes unless scan is complete or a wreck is clicked (selected)
        const phase = useUIStore.getState().scanPhase;
        const pinned = useMapStore.getState().pinnedWreckId;
        if (phase !== 'complete' && !clickedWreckId && !pinned) {
          hideRoutes();
        }
      });

      // ── Click wreck dot ──
      map.on('click', 'wreck-dots', (e) => {
        const feature = e.features?.[0];
        if (!feature || feature.geometry.type !== 'Point') return;

        const coords = feature.geometry.coordinates as [number, number];
        const p = feature.properties as WreckProps;

        // Save viewport before zooming
        const c = map.getCenter();
        preZoomViewportRef.current = {
          center: [c.lng, c.lat],
          zoom: map.getZoom(),
          pitch: map.getPitch(),
        };

        selectWreck(p.id);
        clickedWreckId = p.id;

        map.flyTo({
          center: coords,
          zoom: 5,
          pitch: 30,
          duration: 1800,
          essential: true,
        });

        // Show this wreck's route on click
        showRouteForWreck(p.id);

        popupRef.current?.remove();

        const casualtyHtml = p.casualties != null
          ? `<div style="display:flex;gap:12px;margin-top:6px;">
               ${p.casualties > 0 ? `<span style="color:#ff4444;font-size:var(--text-xs);">${p.casualties.toLocaleString()} casualties</span>` : ''}
               ${p.survivors != null && p.survivors > 0 ? `<span style="color:#44ff88;font-size:var(--text-xs);">${p.survivors.toLocaleString()} survivors</span>` : ''}
             </div>`
          : '';

        const popup = new mapboxgl.Popup({
          closeButton: true,
          closeOnClick: true,
          maxWidth: '320px',
          className: 'abyss-popup',
        })
          .setLngLat(coords)
          .setHTML(`
            <div style="font-family:'Courier New',monospace;">
              ${p.image ? `<img src="${p.image}" alt="${p.name}" style="width:100%;height:120px;object-fit:cover;border-radius:6px 6px 0 0;opacity:0.85;" onerror="this.style.display='none'" />` : ''}
              <div style="padding:12px;">
                <div style="font-size:var(--text-lg);font-weight:bold;color:#e0f0f0;text-transform:uppercase;letter-spacing:1px;">${p.name}</div>
                <div style="display:flex;gap:8px;margin-top:4px;flex-wrap:wrap;">
                  <span style="font-size:var(--text-xs);color:#00e5ff;">${p.year}</span>
                  <span style="font-size:var(--text-xs);color:#7a9a9a;">${p.nationality}</span>
                  <span style="font-size:var(--text-xs);color:#7a9a9a;text-transform:uppercase;">${p.type}</span>
                </div>
                <div style="margin-top:8px;font-size:var(--text-xs);color:#7a9a9a;line-height:1.5;">${p.description}</div>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px;padding-top:8px;border-top:1px solid #00e5ff18;">
                  <div>
                    <div style="font-size:var(--text-2xs);color:#4a6670;text-transform:uppercase;letter-spacing:1px;">Depth</div>
                    <div style="font-size:var(--text-sm);color:#e0f0f0;">${p.depth.toLocaleString()}m</div>
                  </div>
                  <div>
                    <div style="font-size:var(--text-2xs);color:#4a6670;text-transform:uppercase;letter-spacing:1px;">Cause</div>
                    <div style="font-size:var(--text-sm);color:#e0f0f0;">${p.cause}</div>
                  </div>
                </div>
                ${casualtyHtml}
              </div>
            </div>
          `)
          .addTo(map);

        popup.on('close', () => {
          popupRef.current = null;
          clickedWreckId = null;
          // Clear pinned wreck on popup close
          useMapStore.getState().setPinnedWreck(null);
          setRouteDistance(null);
          const saved = preZoomViewportRef.current;
          if (saved) {
            map.flyTo({
              center: saved.center,
              zoom: saved.zoom,
              pitch: saved.pitch,
              duration: 1400,
              essential: true,
            });
            preZoomViewportRef.current = null;
          }
          selectWreck(null);
          // Hide routes on popup close unless scan complete
          const phase = useUIStore.getState().scanPhase;
          if (phase !== 'complete') {
            hideRoutes();
            stopDashAnimation();
          }
        });

        popupRef.current = popup;
      });

      // Click empty area → close popup
      map.on('click', (e) => {
        const features = map.queryRenderedFeatures(e.point, { layers: ['wreck-dots'] });
        if (features.length === 0 && popupRef.current) {
          popupRef.current.remove();
          popupRef.current = null;
          clickedWreckId = null;
        }
      });

      setLoaded(true);

      // ── Auto-rotate with breathing glow ──
      let userInteracting = false;
      map.on('mousedown', () => { userInteracting = true; });
      map.on('mouseup', () => { userInteracting = false; });
      map.on('dragstart', () => { userInteracting = true; });
      map.on('dragend', () => { userInteracting = false; });
      map.on('touchstart', () => { userInteracting = true; });
      map.on('touchend', () => { userInteracting = false; });

      function rotate() {
        const paused = useUIStore.getState().isPaused;
        if (!paused && !userInteracting && mapRef.current && !popupRef.current) {
          const center = mapRef.current.getCenter();
          center.lng += 0.015;
          mapRef.current.setCenter(center);
        }

        // Breathing glow: oscillate wreck-glow opacity when idle
        const phase = useUIStore.getState().scanPhase;
        if (mapRef.current && phase === 'idle') {
          const breathe = 0.12 + 0.05 * Math.sin(Date.now() / 1500);
          try {
            mapRef.current.setPaintProperty('wreck-glow', 'circle-opacity', breathe);
          } catch { /* not ready */ }
        }

        animFrameRef.current = requestAnimationFrame(rotate);
      }
      rotate();
    });

    return () => {
      cancelAnimationFrame(animFrameRef.current);
      popupRef.current?.remove();
      map.remove();
      mapRef.current = null;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ──────── Scan state machine orchestration ────────
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !loaded) return;

    if (scanPhase === 'sweeping') {
      // Phase 1: 2s sweep — hide all wreck dots, show expanding ring
      setScanOverlay('sweeping');
      playSonarPing();

      try {
        // Hide wrecks during sweep
        map.setPaintProperty('wreck-dots', 'circle-opacity', 0);
        map.setPaintProperty('wreck-glow', 'circle-opacity', 0);

        map.setFog({
          color: '#0a1e38',
          'high-color': '#020a0e',
          'horizon-blend': 0.12,
          'space-color': '#020a0e',
          'star-intensity': 0.3,
        });
      } catch { /* not ready */ }

      // After 2s, transition to discovering
      const timer = setTimeout(() => {
        // Start revealing wrecks one by one
        const { advanceScan: advance } = useUIStore.getState();

        SCAN_ORDER.forEach((wreck, i) => {
          const t = setTimeout(() => {
            advance(wreck.id);
          }, i * 800);
          scanTimersRef.current.push(t);
        });
      }, 2000);
      scanTimersRef.current.push(timer);

    } else if (scanPhase === 'discovering') {
      setScanOverlay('discovering');

    } else if (scanPhase === 'complete') {
      setScanOverlay('complete');
      playScanComplete();
      showAllRoutes();
      startDashAnimation();

      try {
        // Full brightness
        map.setPaintProperty('wreck-dots', 'circle-opacity', 1);
        map.setPaintProperty('wreck-glow', 'circle-opacity', 0.35);
        map.setPaintProperty('wreck-glow', 'circle-radius', 18);
        map.setPaintProperty('wreck-dots', 'circle-radius', 7);
      } catch { /* not ready */ }

      // Fade out "SCAN COMPLETE" after 3s
      const fadeTimer = setTimeout(() => {
        setCompleteFading(true);
        const hideTimer = setTimeout(() => {
          setScanOverlay('none');
          setCompleteFading(false);
        }, 1000);
        scanTimersRef.current.push(hideTimer);
      }, 3000);
      scanTimersRef.current.push(fadeTimer);

    } else if (scanPhase === 'idle') {
      // Reset everything
      clearScanTimers();
      stopDashAnimation();
      hideRoutes();
      setScanOverlay('none');
      setCompleteFading(false);

      try {
        map.setPaintProperty('wreck-dots', 'circle-opacity', 0.9);
        map.setPaintProperty('wreck-glow', 'circle-opacity', 0.15);
        map.setPaintProperty('wreck-glow', 'circle-radius', 12);
        map.setPaintProperty('wreck-dots', 'circle-radius', 5);

        map.setFog({
          color: '#0a1628',
          'high-color': '#020a0e',
          'horizon-blend': 0.08,
          'space-color': '#020a0e',
          'star-intensity': 0.15,
        });
      } catch { /* not ready */ }
    }

    return () => {
      // Only clear timers on phase change, not on full unmount
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scanPhase, loaded]);

  // ── Reveal individual wrecks during discovering ──
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !loaded || scanPhase !== 'discovering') return;
    if (discoveredWrecks.length === 0) return;

    const lastId = discoveredWrecks[discoveredWrecks.length - 1];
    const wreck = SCAN_ORDER.find((w) => w.id === lastId);
    if (!wreck) return;

    // Play discovery sound
    playDiscovery();

    // Build incremental GeoJSON with only discovered wrecks
    const discovered = SCAN_ORDER.filter((w) => discoveredWrecks.includes(w.id));
    const partialGeojson: GeoJSON.FeatureCollection = {
      type: 'FeatureCollection',
      features: discovered.map((w) => ({
        type: 'Feature' as const,
        geometry: { type: 'Point' as const, coordinates: [w.longitude, w.latitude] },
        properties: {
          id: w.id, name: w.name, year: w.year, type: w.type,
          depth: w.depth, cause: w.cause, casualties: w.casualties,
          survivors: w.survivors, nationality: w.nationality,
          image: w.image, description: w.description,
        },
      })),
    };

    try {
      const src = map.getSource('wrecks') as mapboxgl.GeoJSONSource | undefined;
      if (src) src.setData(partialGeojson);

      // Flash glow for newly discovered wreck
      map.setPaintProperty('wreck-glow', 'circle-radius', [
        'case', ['==', ['get', 'id'], lastId], 30, 12,
      ]);
      map.setPaintProperty('wreck-dots', 'circle-opacity', 1);
      map.setPaintProperty('wreck-glow', 'circle-opacity', 0.35);

      // Ease toward the discovered wreck
      map.easeTo({
        center: [wreck.longitude, wreck.latitude],
        zoom: Math.max(map.getZoom(), 1.5),
        duration: 600,
        essential: true,
      });

      // Show this wreck's route if it has one
      if (wreck.routeOriginCoords) {
        showRouteForWreck(wreck.id);
        // Show all discovered routes so far
        const discoveredIds = discoveredWrecks;
        map.setFilter('route-glow', ['in', ['get', 'wreckId'], ['literal', discoveredIds]]);
        map.setFilter('route-line', ['in', ['get', 'wreckId'], ['literal', discoveredIds]]);
        map.setLayoutProperty('route-glow', 'visibility', 'visible');
        map.setLayoutProperty('route-line', 'visibility', 'visible');
        startDashAnimation();
      }

      // Reset flash after 400ms
      const resetTimer = setTimeout(() => {
        try {
          map.setPaintProperty('wreck-glow', 'circle-radius', 12);
        } catch { /* not ready */ }
      }, 400);
      scanTimersRef.current.push(resetTimer);
    } catch { /* map not ready */ }

    // Check if scan is complete
    if (discoveredWrecks.length >= TOTAL_WRECKS) {
      // Restore full dataset, complete scan
      try {
        const src = map.getSource('wrecks') as mapboxgl.GeoJSONSource | undefined;
        if (src) src.setData(FAMOUS_WRECKS_GEOJSON);
      } catch { /* not ready */ }
      completeScan();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [discoveredWrecks, loaded, scanPhase]);

  // ── pinnedWreckId watcher: show route + glow + distance ──
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !loaded) return;

    if (pinnedWreckId) {
      const wreck = FAMOUS_WRECKS.find((w) => w.id === pinnedWreckId);
      if (!wreck) return;

      // Show route
      showRouteForWreck(pinnedWreckId);
      startDashAnimation();
      playRouteTrace();

      // Expand glow to 25px for pinned wreck
      try {
        map.setPaintProperty('wreck-glow', 'circle-radius', [
          'case', ['==', ['get', 'id'], pinnedWreckId], 25, 12,
        ]);
      } catch { /* not ready */ }

      // Compute route distance
      if (wreck.routeOriginCoords) {
        const km = greatCircleDistance(
          wreck.routeOriginCoords,
          [wreck.longitude, wreck.latitude],
        );
        setRouteDistance({ km: Math.round(km), nm: Math.round(km / 1.852) });
      } else {
        setRouteDistance(null);
      }
    } else {
      setRouteDistance(null);
      // Reset glow
      try {
        map.setPaintProperty('wreck-glow', 'circle-radius', 12);
      } catch { /* not ready */ }

      const phase = useUIStore.getState().scanPhase;
      if (phase !== 'complete') {
        hideRoutes();
        stopDashAnimation();
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pinnedWreckId, loaded]);

  // ── FlyToTarget from search/other components (with cinematic support) ──
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !loaded || !flyToTarget) return;

    saveViewport();

    if (flyToTarget.cinematic) {
      // Stage 1: zoom out to globe view
      map.flyTo({
        center: [flyToTarget.lng, flyToTarget.lat],
        zoom: 3,
        pitch: 10,
        duration: 2000,
        essential: true,
      });

      // Stage 2: zoom in on moveend
      const onMoveEnd = () => {
        map.off('moveend', onMoveEnd);
        map.flyTo({
          center: [flyToTarget.lng, flyToTarget.lat],
          zoom: flyToTarget.zoom ?? 6,
          pitch: 35,
          duration: 2500,
          essential: true,
        });
      };
      map.once('moveend', onMoveEnd);
    } else {
      map.flyTo({
        center: [flyToTarget.lng, flyToTarget.lat],
        zoom: flyToTarget.zoom ?? 5,
        pitch: 30,
        duration: 1800,
        essential: true,
      });
    }

    setFlyToTarget(null);
  }, [flyToTarget, loaded, saveViewport, setFlyToTarget]);

  // Filter effects: era + type
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !loaded) return;

    try {
      const filters: mapboxgl.FilterSpecification[] = [];

      if (yearMin !== null && yearMax !== null) {
        filters.push(['>=', ['get', 'year'], yearMin]);
        filters.push(['<=', ['get', 'year'], yearMax]);
      }

      if (selectedType !== null) {
        const capitalized = selectedType.charAt(0).toUpperCase() + selectedType.slice(1);
        filters.push(['==', ['get', 'type'], capitalized]);
      }

      const filter: mapboxgl.FilterSpecification | null =
        filters.length > 0 ? ['all', ...filters] : null;

      map.setFilter('wreck-dots', filter);
      map.setFilter('wreck-glow', filter);
    } catch { /* map not ready */ }
  }, [yearMin, yearMax, selectedType, loaded]);

  // Hover highlight: dim non-matching types
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !loaded) return;

    try {
      if (hoveredType) {
        const capitalized = hoveredType.charAt(0).toUpperCase() + hoveredType.slice(1);
        map.setPaintProperty('wreck-dots', 'circle-opacity', [
          'case',
          ['==', ['get', 'type'], capitalized],
          1,
          0.15,
        ]);
        map.setPaintProperty('wreck-glow', 'circle-opacity', [
          'case',
          ['==', ['get', 'type'], capitalized],
          0.3,
          0.05,
        ]);
      } else {
        const phase = useUIStore.getState().scanPhase;
        const isActive = phase !== 'idle';
        map.setPaintProperty('wreck-dots', 'circle-opacity', isActive ? 1 : 0.9);
        map.setPaintProperty('wreck-glow', 'circle-opacity', isActive ? 0.35 : 0.15);
      }
    } catch { /* map not ready */ }
  }, [hoveredType, loaded]);

  // Update AIS vessel positions on the globe
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !loaded) return;

    const source = map.getSource('ais-vessels') as mapboxgl.GeoJSONSource | undefined;
    if (!source) return;

    const geojson: GeoJSON.FeatureCollection = {
      type: 'FeatureCollection',
      features: vessels.map((v) => ({
        type: 'Feature' as const,
        geometry: { type: 'Point' as const, coordinates: [v.longitude, v.latitude] },
        properties: { name: v.name, mmsi: v.mmsi, speed: v.speed },
      })),
    };

    source.setData(geojson);
  }, [vessels, loaded]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      clearScanTimers();
      stopDashAnimation();
    };
  }, [clearScanTimers, stopDashAnimation]);

  return (
    <div className="absolute inset-0">
      {error && (
        <div className="absolute inset-0 flex items-center justify-center z-10">
          <div className="widget-panel scan-lines max-w-md p-6 text-center">
            <div style={{ fontSize: 'var(--text-sm)', color: 'var(--color-status-alert)', marginBottom: 8 }}>MAPBOX TOKEN ERROR</div>
            <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', lineHeight: 1.6 }}>{error}</div>
            <div style={{ fontSize: 'var(--text-2xs)', color: 'var(--color-text-dim)', marginTop: 12 }}>Get a public token at mapbox.com/account/access-tokens</div>
          </div>
        </div>
      )}

      <div ref={containerRef} className="w-full h-full" style={{ touchAction: 'none' }} />

      {/* Vignette */}
      <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse at center, transparent 30%, #020a0e88 70%, #020a0ecc 100%)' }} />
      <div className="absolute top-0 left-0 right-0 pointer-events-none" style={{ height: 80, background: 'linear-gradient(to bottom, #020a0e, transparent)' }} />
      <div className="absolute bottom-0 left-0 right-0 pointer-events-none" style={{ height: 80, background: 'linear-gradient(to top, #020a0e, transparent)' }} />

      {/* Cursor coordinates readout */}
      <div
        ref={coordsRef}
        className="absolute pointer-events-none z-10 uppercase"
        style={{
          bottom: 24,
          left: 16,
          fontSize: 'var(--text-2xs)',
          letterSpacing: 'var(--tracking-label)',
          color: 'var(--color-text-ghost)',
          fontFamily: 'var(--font-mono)',
        }}
      />

      {/* Route distance readout */}
      {routeDistance && (
        <div
          className="absolute pointer-events-none z-10 uppercase"
          style={{
            bottom: 24,
            right: 16,
            fontSize: 'var(--text-2xs)',
            letterSpacing: 'var(--tracking-label)',
            color: 'var(--color-cyan-dim)',
            fontFamily: 'var(--font-mono)',
          }}
        >
          ROUTE: {routeDistance.km.toLocaleString()} km / {routeDistance.nm.toLocaleString()} nm
        </div>
      )}

      {/* ── Scan Overlays ── */}

      {/* Sweeping: expanding rings + center text */}
      {scanOverlay === 'sweeping' && (
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center z-20">
          <div
            className="absolute rounded-full border-2"
            style={{
              width: 120,
              height: 120,
              borderColor: '#00e5ff',
              animation: 'scan-ring-expand 2s ease-out forwards',
            }}
          />
          <div
            className="absolute rounded-full border"
            style={{
              width: 120,
              height: 120,
              borderColor: '#00e5ff88',
              animation: 'scan-ring-expand 2s ease-out 0.3s forwards',
            }}
          />
          <div
            className="uppercase font-bold tracking-widest"
            style={{
              fontSize: 'var(--text-sm)',
              color: '#00e5ff',
              textShadow: '0 0 20px #00e5ff, 0 0 40px #00e5ff44',
              letterSpacing: '4px',
              animation: 'pulse-glow 1s ease-in-out infinite',
            }}
          >
            INITIALIZING SCAN...
          </div>
        </div>
      )}

      {/* Discovering: progress + contact count */}
      {scanOverlay === 'discovering' && (
        <div className="absolute bottom-24 left-1/2 -translate-x-1/2 pointer-events-none z-20">
          <div
            className="flex flex-col items-center gap-2 px-6 py-3 rounded-lg"
            style={{
              background: '#05111aee',
              border: '1px solid #00e5ff33',
              backdropFilter: 'blur(10px)',
            }}
          >
            <div
              className="uppercase tracking-widest"
              style={{
                fontSize: 'var(--text-xs)',
                color: '#00e5ff',
                letterSpacing: '3px',
              }}
            >
              SCANNING... {scanProgress}/{TOTAL_WRECKS} CONTACTS
            </div>
            <div className="w-48 h-1 rounded-full overflow-hidden" style={{ background: '#00e5ff15' }}>
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${(scanProgress / TOTAL_WRECKS) * 100}%`,
                  background: 'linear-gradient(90deg, #00e5ff, #00e5ff88)',
                  boxShadow: '0 0 8px #00e5ff',
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Complete: fading message */}
      {scanOverlay === 'complete' && (
        <div
          className="absolute bottom-24 left-1/2 -translate-x-1/2 pointer-events-none z-20 transition-opacity duration-1000"
          style={{ opacity: completeFading ? 0 : 1 }}
        >
          <div
            className="flex items-center gap-3 px-6 py-3 rounded-lg"
            style={{
              background: '#05111aee',
              border: '1px solid #00e5ff55',
              backdropFilter: 'blur(10px)',
            }}
          >
            <div
              className="w-2 h-2 rounded-full"
              style={{
                background: '#44ff88',
                boxShadow: '0 0 6px #44ff88',
              }}
            />
            <span
              className="uppercase tracking-widest font-bold"
              style={{
                fontSize: 'var(--text-sm)',
                color: '#00e5ff',
                letterSpacing: '3px',
                textShadow: '0 0 10px #00e5ff',
              }}
            >
              SCAN COMPLETE &mdash; {TOTAL_WRECKS} CONTACTS
            </span>
          </div>
        </div>
      )}

      {/* Ambient scan glow during active scan */}
      {scanPhase !== 'idle' && scanPhase !== 'complete' && (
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
