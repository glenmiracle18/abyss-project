import type { StyleSpecification } from 'mapbox-gl';

/**
 * Custom dark oceanic Mapbox style for ABYSS.
 * Deep navy ocean, dark landmass, subtle coastlines.
 */
export const ABYSS_MAP_STYLE: StyleSpecification = {
  version: 8,
  name: 'ABYSS Dark Ocean',
  sources: {
    'mapbox-dem': {
      type: 'raster-dem',
      url: 'mapbox://mapbox.mapbox-terrain-dem-v1',
      tileSize: 512,
      maxzoom: 14,
    },
  },
  terrain: {
    source: 'mapbox-dem',
    exaggeration: 1.5,
  },
  layers: [],
  // In practice, we use a Mapbox Studio style URL instead.
  // This is the programmatic fallback.
};

/**
 * Base Mapbox style URL — use dark-v11 as foundation, customize via layers.
 */
export const MAPBOX_STYLE_URL = 'mapbox://styles/mapbox/dark-v11';

/**
 * Custom layer paint overrides for dark ocean aesthetic.
 */
export const OCEAN_PAINT = {
  'background-color': '#0a1628',
  'water-color': '#0a1628',
  'land-color': '#1a1a2e',
  'coastline-color': '#00e5ff15',
} as const;
