import "server-only";
import { getEnv } from "@/lib/env";

export type LogLevel = "debug" | "info" | "warn" | "error";

const LEVEL_WEIGHT: Record<LogLevel, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

function shouldLog(level: LogLevel): boolean {
  const configuredLevel = getEnv().LOG_LEVEL;
  return LEVEL_WEIGHT[level] >= LEVEL_WEIGHT[configuredLevel];
}

function serializeError(error: unknown): Record<string, unknown> | undefined {
  if (!error) return undefined;
  if (error instanceof Error) {
    return {
      name: error.name,
      message: error.message,
      stack: getEnv().NODE_ENV === "development" ? error.stack : undefined,
    };
  }
  return { raw: String(error) };
}

function writeLog(
  level: LogLevel,
  message: string,
  context?: Record<string, unknown>
): void {
  if (!shouldLog(level)) {
    return;
  }

  const payload = {
    ...(context ?? {}),
    timestamp: new Date().toISOString(),
    level,
    message,
  };

  const line = JSON.stringify(payload);
  if (level === "error") {
    console.error(line);
  } else if (level === "warn") {
    console.warn(line);
  } else {
    console.info(line);
  }
}

/**
 * Reusable structured server logger.
 */
export const logger = {
  debug: (message: string, context?: Record<string, unknown>) =>
    writeLog("debug", message, context),
  info: (message: string, context?: Record<string, unknown>) =>
    writeLog("info", message, context),
  warn: (message: string, context?: Record<string, unknown>) =>
    writeLog("warn", message, context),
  error: (
    message: string,
    error?: unknown,
    context?: Record<string, unknown>
  ) =>
    writeLog("error", message, {
      ...(context ?? {}),
      error: serializeError(error),
    }),
};
