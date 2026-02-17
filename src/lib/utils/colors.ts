/**
 * Map an era ID to its display color
 */
export function eraColor(eraId: string, active: boolean): string {
  if (active) return '#00e5ff';
  return '#00e5ff44';
}

/**
 * Status color mapping
 */
export const STATUS_COLORS = {
  ok: '#44ff88',
  warn: '#ffaa00',
  alert: '#ff4444',
  new: '#44ff88',
} as const;

export type StatusType = keyof typeof STATUS_COLORS;
