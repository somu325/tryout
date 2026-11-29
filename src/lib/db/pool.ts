import "server-only";
import {
  Pool,
  type PoolClient,
  type PoolConfig,
  type QueryResult,
  type QueryResultRow,
} from "pg";
import { getEnv, getEnvConfigStatus } from "@/lib/env";
import { logger } from "@/lib/logger";
import type { ServiceHealth } from "@/lib/types/common";

declare global {
  var __appPgPool: Pool | undefined;
}

function buildPoolConfig(): PoolConfig {
  const env = getEnv();
  const ssl = env.PGSSL ? { rejectUnauthorized: false } : undefined;

  const baseConfig: PoolConfig = {
    max: env.PG_POOL_MAX,
    min: env.PG_POOL_MIN,
    idleTimeoutMillis: env.PG_IDLE_TIMEOUT_MS,
    connectionTimeoutMillis: env.PG_CONNECTION_TIMEOUT_MS,
    ssl,
  };

  if (env.DATABASE_URL) {
    return {
      ...baseConfig,
      connectionString: env.DATABASE_URL,
    };
  }

  return {
    ...baseConfig,
    host: env.PGHOST,
    port: env.PGPORT,
    database: env.PGDATABASE,
    user: env.PGUSER,
    password: env.PGPASSWORD,
  };
}

function createPgPool(): Pool {
  const pool = new Pool(buildPoolConfig());

  pool.on("error", (err) => {
    logger.error("Unexpected PostgreSQL idle client error", err);
  });

  return pool;
}

/**
 * Returns a reusable singleton PostgreSQL connection pool.
 * Cached on `globalThis` during development to avoid connection leaks across Next.js HMR reloads.
 */
export function getDbPool(): Pool {
  if (!globalThis.__appPgPool) {
    globalThis.__appPgPool = createPgPool();
  }
  return globalThis.__appPgPool;
}

/**
 * Executes a parameterized SQL query using the shared connection pool.
 */
export async function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params?: readonly unknown[]
): Promise<QueryResult<T>> {
  const pool = getDbPool();
  const start = performance.now();

  try {
    const result = await pool.query<T>(text, params ? [...params] : undefined);
    const durationMs = Math.round(performance.now() - start);
    logger.debug("PostgreSQL query executed", {
      durationMs,
      rowCount: result.rowCount ?? 0,
    });
    return result;
  } catch (error) {
    logger.error("PostgreSQL query failed", error);
    throw error;
  }
}

/**
 * Executes a parameterized query and returns the first row or `null`.
 */
export async function queryOne<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params?: readonly unknown[]
): Promise<T | null> {
  const result = await query<T>(text, params);
  return result.rows[0] ?? null;
}

/**
 * Runs a callback inside an explicit PostgreSQL transaction (`BEGIN` / `COMMIT` / `ROLLBACK`).
 */
export async function withTransaction<T>(
  callback: (client: PoolClient) => Promise<T>
): Promise<T> {
  const client = await getDbPool().connect();
  try {
    await client.query("BEGIN");
    const result = await callback(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK").catch((rollbackError) => {
      logger.error("PostgreSQL transaction rollback failed", rollbackError);
    });
    throw error;
  } finally {
    client.release();
  }
}

/**
 * Performs a lightweight PostgreSQL health check without throwing.
 */
export async function checkPostgresHealth(): Promise<ServiceHealth> {
  const { postgresConfigured } = getEnvConfigStatus();
  const start = performance.now();

  try {
    await getDbPool().query("SELECT 1 AS ok");
    return {
      status: "up",
      latencyMs: Math.round(performance.now() - start),
      configured: postgresConfigured,
    };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "PostgreSQL connection failed";
    return {
      status: postgresConfigured ? "down" : "unconfigured",
      latencyMs: null,
      configured: postgresConfigured,
      message,
    };
  }
}
