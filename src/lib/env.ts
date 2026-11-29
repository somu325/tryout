import "server-only";
import { z } from "zod";

const optionalBooleanSchema = z
  .enum(["true", "false", "1", "0", ""])
  .optional()
  .transform((value) => value === "true" || value === "1");

const optionalNonEmptyString = z
  .string()
  .optional()
  .transform((value) => {
    const trimmed = value?.trim();
    return trimmed && trimmed.length > 0 ? trimmed : undefined;
  });

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  APP_NAME: z.string().trim().min(1).default("Next.js Postgres Redis Template"),
  APP_ROLE: z.enum(["fullstack", "frontend", "backend"]).default("fullstack"),
  APP_URL: z.string().trim().min(1).default("http://localhost:3000"),
  BACKEND_API_URL: optionalNonEmptyString,
  PORT: z.coerce.number().int().positive().default(3000),
  LOG_LEVEL: z.enum(["debug", "info", "warn", "error"]).default("info"),

  // PostgreSQL
  DATABASE_URL: optionalNonEmptyString,
  PGHOST: z.string().trim().min(1).default("localhost"),
  PGPORT: z.coerce.number().int().positive().default(5432),
  PGDATABASE: z.string().trim().min(1).default("app_db"),
  PGUSER: z.string().trim().min(1).default("postgres"),
  PGPASSWORD: z.string().default("postgres"),
  PGSSL: optionalBooleanSchema,
  PG_POOL_MAX: z.coerce.number().int().positive().default(10),
  PG_POOL_MIN: z.coerce.number().int().nonnegative().default(1),
  PG_IDLE_TIMEOUT_MS: z.coerce.number().int().positive().default(30_000),
  PG_CONNECTION_TIMEOUT_MS: z.coerce.number().int().positive().default(5_000),

  // Redis
  REDIS_URL: optionalNonEmptyString,
  REDIS_HOST: z.string().trim().min(1).default("localhost"),
  REDIS_PORT: z.coerce.number().int().positive().default(6379),
  REDIS_PASSWORD: optionalNonEmptyString,
  REDIS_DB: z.coerce.number().int().nonnegative().default(0),
  REDIS_TLS: optionalBooleanSchema,
  REDIS_KEY_PREFIX: z.string().default("app:"),
  REDIS_CONNECT_TIMEOUT_MS: z.coerce.number().int().positive().default(5_000),

  // Sessions
  SESSION_SECRET: z
    .string()
    .default("dev-only-insecure-session-secret-change-in-production"),
  SESSION_COOKIE_NAME: z.string().trim().min(1).default("app_session"),
  SESSION_TTL_SECONDS: z.coerce.number().int().positive().default(86_400),
});

export type ServerEnv = z.infer<typeof envSchema>;

let cachedEnv: ServerEnv | null = null;

/**
 * Lazily parses and caches validated server environment variables.
 * Safe to import during build/typecheck even before `.env.local` is configured.
 */
export function getEnv(): ServerEnv {
  if (cachedEnv) {
    return cachedEnv;
  }

  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `${issue.path.join(".") || "env"}: ${issue.message}`)
      .join("; ");
    throw new Error(`Invalid environment configuration: ${details}`);
  }

  cachedEnv = parsed.data;
  return cachedEnv;
}

/**
 * Reports whether explicit PostgreSQL / Redis environment variables were supplied.
 */
export function getEnvConfigStatus(): {
  postgresConfigured: boolean;
  redisConfigured: boolean;
  sessionSecretStrong: boolean;
} {
  const env = getEnv();
  const postgresConfigured = Boolean(
    process.env.DATABASE_URL ||
      (process.env.PGHOST && process.env.PGDATABASE && process.env.PGUSER)
  );
  const redisConfigured = Boolean(
    process.env.REDIS_URL || process.env.REDIS_HOST
  );
  const sessionSecretStrong =
    env.SESSION_SECRET.length >= 32 &&
    !env.SESSION_SECRET.startsWith("dev-only-insecure");

  return {
    postgresConfigured,
    redisConfigured,
    sessionSecretStrong,
  };
}
