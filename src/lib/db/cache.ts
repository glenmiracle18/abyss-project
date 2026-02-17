import { Redis } from '@upstash/redis';

let redis: Redis | null = null;

function getRedis(): Redis | null {
  if (!process.env.UPSTASH_REDIS_REST_URL || !process.env.UPSTASH_REDIS_REST_TOKEN) {
    return null;
  }
  if (!redis) {
    redis = new Redis({
      url: process.env.UPSTASH_REDIS_REST_URL,
      token: process.env.UPSTASH_REDIS_REST_TOKEN,
    });
  }
  return redis;
}

/**
 * Get a cached value, or compute and cache it.
 */
export async function cached<T>(
  key: string,
  ttlSeconds: number,
  compute: () => Promise<T>
): Promise<T> {
  const r = getRedis();
  if (!r) return compute();

  try {
    const existing = await r.get<T>(key);
    if (existing !== null) return existing;
  } catch {
    // Redis unavailable — fall through to compute
  }

  const result = await compute();

  try {
    await r.set(key, JSON.stringify(result), { ex: ttlSeconds });
  } catch {
    // Cache write failed — non-critical
  }

  return result;
}

/**
 * Invalidate a cache key.
 */
export async function invalidateCache(key: string): Promise<void> {
  const r = getRedis();
  if (!r) return;
  try {
    await r.del(key);
  } catch {
    // Ignore
  }
}
