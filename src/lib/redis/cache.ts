/**
 * Redis Cache Helpers
 * JSON serialization, TTL management, and cache-aside utilities.
 */
import "server-only";
import { ensureRedisConnected } from "./client";

// Default 10-minute TTL for food catalog and store menu cache entries
export const DEFAULT_CACHE_TTL_SECONDS = 600;

/**
 * Reads and deserializes a JSON value from Redis.
 */
export async function cacheGet<T>(key: string): Promise<T | null> {
  const redis = await ensureRedisConnected();
  const raw = await redis.get(key);
  if (raw === null) {
    return null;
  }

  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

/**
 * Serializes and stores a JSON value in Redis with an optional TTL (in seconds).
 */
export async function cacheSet<T>(
  key: string,
  value: T,
  ttlSeconds?: number
): Promise<void> {
  const redis = await ensureRedisConnected();
  const serialized = JSON.stringify(value);

  if (ttlSeconds && ttlSeconds > 0) {
    await redis.set(key, serialized, "EX", ttlSeconds);
    return;
  }

  await redis.set(key, serialized);
}

/**
 * Removes one or more keys from Redis.
 */
export async function cacheDelete(...keys: string[]): Promise<number> {
  if (keys.length === 0) return 0;
  const redis = await ensureRedisConnected();
  return redis.del(...keys);
}

/**
 * Cache-aside helper: returns cached value or computes, stores, and returns it.
 */
export async function cacheRemember<T>(
  key: string,
  ttlSeconds: number,
  loader: () => Promise<T>
): Promise<{ value: T; hit: boolean }> {
  const existing = await cacheGet<T>(key);
  if (existing !== null) {
    return { value: existing, hit: true };
  }

  const fresh = await loader();
  await cacheSet(key, fresh, ttlSeconds);
  return { value: fresh, hit: false };
}

/**
 * Checks whether a key currently exists in Redis (fails safe to false).
 */
export async function cacheExists(key: string): Promise<boolean> {
  try {
    const redis = await ensureRedisConnected();
    const count = await redis.exists(key);
    return count > 0;
  } catch {
    return false;
  }
}
