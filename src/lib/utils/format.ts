/**
 * Format a large number with locale separators
 */
export function formatNumber(n: number): string {
  return n.toLocaleString('en-US');
}

/**
 * Format a number as compact (e.g., 1.2K, 3.4M, 580B)
 */
export function formatCompact(n: number): string {
  if (n >= 1e12) return `${(n / 1e12).toFixed(1)}T`;
  if (n >= 1e9) return `${(n / 1e9).toFixed(0)}B`;
  if (n >= 1e6) return `${(n / 1e6).toFixed(1)}M`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(1)}K`;
  return n.toString();
}

/**
 * Format depth in meters
 */
export function formatDepth(meters: number | null): string {
  if (meters === null) return 'Unknown';
  return `${formatNumber(Math.round(meters))}m`;
}

/**
 * Format currency (USD)
 */
export function formatCurrency(usd: number): string {
  if (usd >= 1e9) return `$${(usd / 1e9).toFixed(0)}B`;
  if (usd >= 1e6) return `$${(usd / 1e6).toFixed(0)}M`;
  if (usd >= 1e3) return `$${(usd / 1e3).toFixed(0)}K`;
  return `$${usd.toFixed(0)}`;
}

/**
 * Format a year with handling for unknown/approximate dates
 */
export function formatYear(year: number | null, precision?: string | null): string {
  if (year === null) return 'Unknown';
  if (precision === 'decade') return `${year}s`;
  if (precision === 'century') return `~${year}`;
  return year.toString();
}

/**
 * Format UTC time for the header clock
 */
export function formatUTCTime(date: Date): string {
  return date.toISOString().slice(11, 19);
}
