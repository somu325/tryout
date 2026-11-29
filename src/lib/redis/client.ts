/**
 * Redis Client Module
 * Manages the HMR-safe singleton ioredis connection and health checks.
 */
import "server-only";
import Redis, { type RedisOptions } from "ioredis";
import { getEnv, getEnvConfigStatus } from "@/lib/env";
import { logger } from "@/lib/logger";
import type { ServiceHealth } from "@/lib/types/common";

// Allow up to 5 reconnect attempts before backing off
const REDIS_MAX_RETRY_ATTEMPTS = 5;

declare global {
  var __appRedisClient: Redis | undefined;
}

function buildRedisOptions(): RedisOptions {
  const env = getEnv();

  return {
    keyPrefix: env.REDIS_KEY_PREFIX,
    connectTimeout: env.REDIS_CONNECT_TIMEOUT_MS,
    lazyConnect: true,
    maxRetriesPerRequest: 2,
    enableReadyCheck: true,
    retryStrategy(times) {
      if (times > REDIS_MAX_RETRY_ATTEMPTS) {
        return null;
      }
      return Math.min(times * 200, 1000);
    },
    ...(env.REDIS_TLS ? { tls: {} } : {}),
  };
}

function createRedisClient(): Redis {
  const env = getEnv();
  const options = buildRedisOptions();

  const client = env.REDIS_URL
    ? new Redis(env.REDIS_URL, options)
    : new Redis({
        ...options,
        host: env.REDIS_HOST,
        port: env.REDIS_PORT,
        password: env.REDIS_PASSWORD,
        db: env.REDIS_DB,
      });

  client.on("error", (err) => {
    const errorMessage =
      err instanceof Error && err.message
        ? err.message
        : err instanceof Error
          ? err.name
          : String(err);
    logger.warn("Redis client error", { errorMessage });
  });

  return client;
}

/**
 * Returns a reusable singleton Redis client.
 * Uses `lazyConnect: true` so importing modules never blocks startup or build steps.
 */
export function getRedisClient(): Redis {
  if (!globalThis.__appRedisClient) {
    globalThis.__appRedisClient = createRedisClient();
  }
  return globalThis.__appRedisClient;
}

/**
 * Ensures the Redis connection is open before issuing commands.
 */
export async function ensureRedisConnected(): Promise<Redis> {
  const client = getRedisClient();
  if (client.status === "wait" || client.status === "end") {
    await client.connect();
  }
  return client;
}

/**
 * Performs a lightweight Redis `PING` check without throwing.
 */
export async function checkRedisHealth(): Promise<ServiceHealth> {
  const { redisConfigured } = getEnvConfigStatus();
  const start = performance.now();

  try {
    const client = await ensureRedisConnected();
    const pong = await client.ping();
    return {
      status: pong === "PONG" ? "up" : "down",
      latencyMs: Math.round(performance.now() - start),
      configured: redisConfigured,
    };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Redis connection failed";
    return {
      status: redisConfigured ? "down" : "unconfigured",
      latencyMs: null,
      configured: redisConfigured,
      message,
    };
  }
}

/**
 * Returns a labeled Redis connection status string without triggering a connect.
 */
export function getRedisConnectionStatus(): string {
  return `redis:${getRedisClient().status}`;
}
