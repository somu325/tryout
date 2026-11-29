/**
 * Redis Session Store
 * HMAC-signed HTTP-only cookie sessions backed by Redis TTL storage.
 */
import "server-only";
import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { getEnv } from "@/lib/env";
import type { SessionData } from "@/lib/types/common";
import { cacheDelete, cacheGet, cacheSet } from "./cache";

const SESSION_KEY_NAMESPACE = "cravehub:session:";
const SESSION_DEFAULT_ROLE = "customer";

function sessionRedisKey(sessionId: string): string {
  return `${SESSION_KEY_NAMESPACE}${sessionId}`;
}

function signSessionId(sessionId: string): string {
  const secret = getEnv().SESSION_SECRET;
  const signature = createHmac("sha256", secret)
    .update(sessionId)
    .digest("base64url");
  return `${sessionId}.${signature}`;
}

function verifySignedToken(token: string): string | null {
  const dotIndex = token.lastIndexOf(".");
  if (dotIndex <= 0) return null;

  const sessionId = token.slice(0, dotIndex);
  const providedSig = token.slice(dotIndex + 1);
  if (!sessionId || !providedSig) return null;

  const expectedToken = signSessionId(sessionId);
  const expectedSig = expectedToken.slice(sessionId.length + 1);

  const a = Buffer.from(providedSig, "utf8");
  const b = Buffer.from(expectedSig, "utf8");
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    return null;
  }

  return sessionId;
}

/**
 * Creates a new Redis-backed session and sets an HTTP-only signed cookie.
 */
export async function createSession(input: {
  userLabel: string;
  role?: string;
  metadata?: Record<string, string>;
}): Promise<SessionData> {
  const env = getEnv();
  const now = new Date().toISOString();
  const id = randomUUID();

  const session: SessionData = {
    id,
    userLabel: input.userLabel,
    role: input.role ?? SESSION_DEFAULT_ROLE,
    createdAt: now,
    lastSeenAt: now,
    metadata: input.metadata,
  };

  await cacheSet(sessionRedisKey(id), session, env.SESSION_TTL_SECONDS);

  const cookieStore = await cookies();
  cookieStore.set(env.SESSION_COOKIE_NAME, signSessionId(id), {
    httpOnly: true,
    sameSite: "lax",
    secure: env.NODE_ENV === "production",
    path: "/",
    maxAge: env.SESSION_TTL_SECONDS,
  });

  return session;
}

/**
 * Reads the current session from the signed cookie and Redis store.
 * Returns `null` if missing, invalid, or if Redis is unavailable.
 */
export async function getCurrentSession(): Promise<SessionData | null> {
  const env = getEnv();
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(env.SESSION_COOKIE_NAME)?.value;
  if (!rawToken) {
    return null;
  }

  const sessionId = verifySignedToken(rawToken);
  if (!sessionId) {
    return null;
  }

  try {
    return await cacheGet<SessionData>(sessionRedisKey(sessionId));
  } catch {
    return null;
  }
}

/**
 * Destroys the active session in Redis and clears the session cookie.
 */
export async function destroyCurrentSession(): Promise<void> {
  const env = getEnv();
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(env.SESSION_COOKIE_NAME)?.value;

  if (rawToken) {
    const sessionId = verifySignedToken(rawToken);
    if (sessionId) {
      await cacheDelete(sessionRedisKey(sessionId)).catch(() => 0);
    }
  }

  cookieStore.delete(env.SESSION_COOKIE_NAME);
}

/**
 * Returns `true` when the current request has a valid, active session in Redis.
 */
export async function hasActiveSession(): Promise<boolean> {
  try {
    const session = await getCurrentSession();
    return Boolean(session);
  } catch {
    return false;
  }
}
