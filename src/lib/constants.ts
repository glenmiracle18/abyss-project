// Zoom thresholds for layer visibility
export const ZOOM = {
  CLUSTERS_ONLY: 3,
  CLUSTERS_AND_MAJOR: 7,
  INDIVIDUAL_ICONS: 11,
  DETAILED: 12,
  MAX_WRECK_RENDER: 5000,
} as const;

// API limits
export const API = {
  MAX_WRECKS_PER_REQUEST: 500,
  CACHE_TTL_SPATIAL: 300, // 5 minutes
  CACHE_TTL_STATIC: 3600, // 1 hour
  CACHE_TTL_STATS: 3600, // 1 hour
  AIS_UPDATE_INTERVAL: 5000, // 5 seconds
  FEED_REFRESH_INTERVAL: 30000, // 30 seconds
} as const;

// Historical eras for timeline
export const ERAS = [
  { id: '1500s', label: '1500', start: 1500, end: 1599 },
  { id: '1600s', label: '1600', start: 1600, end: 1699 },
  { id: '1700s', label: '1700', start: 1700, end: 1799 },
  { id: '1800s', label: '1800', start: 1800, end: 1899 },
  { id: '1900s', label: '1900', start: 1900, end: 1939 },
  { id: '1940s', label: '1940', start: 1940, end: 1999 },
  { id: '2000s', label: '2000', start: 2000, end: 2024 },
  { id: 'now', label: 'NOW', start: 2025, end: 2030 },
] as const;

// Wreck type configuration
export const WRECK_TYPES = [
  { type: 'cargo', label: 'Merchant', icon: '\u{1F6A2}', color: '#00e5ff' },
  { type: 'warship', label: 'Warship', icon: '\u2693', color: '#00e5ff' },
  { type: 'submarine', label: 'Submarine', icon: '\u{1F531}', color: '#00e5ff' },
  { type: 'passenger', label: 'Passenger', icon: '\u{1F6F3}', color: '#00e5ff' },
] as const;

// Depth zones
export const DEPTH_ZONES = [
  { id: 'shelf', label: 'Continental Shelf', maxDepth: 200, color: 'var(--color-depth-shelf)' },
  { id: 'bathyal', label: 'Bathyal Zone', maxDepth: 2000, color: 'var(--color-depth-bathyal)' },
  { id: 'abyssal', label: 'Abyssal Plain', maxDepth: 6000, color: 'var(--color-depth-abyssal)' },
  { id: 'hadal', label: 'Hadal Zone', maxDepth: 11000, color: 'var(--color-depth-hadal)' },
] as const;

// Widget entrance delays (staggered boot sequence)
export const WIDGET_DELAYS = {
  header: 0,
  leftChronology: 100,
  leftThreat: 200,
  leftSalvage: 300,
  leftDepth: 400,
  centerGlobe: 500,
  centerStats: 600,
  rightSonar: 100,
  rightClassification: 200,
  rightFeed: 300,
  timeline: 700,
  footer: 800,
} as const;
