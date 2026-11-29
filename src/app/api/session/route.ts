import { z } from "zod";
import {
  apiError,
  apiSuccess,
  parseJsonBody,
  withApiErrorHandling,
} from "@/lib/api/response";
import {
  createSession,
  destroyCurrentSession,
  getCurrentSession,
} from "@/lib/redis";

export const dynamic = "force-dynamic";

const createSessionSchema = z.object({
  userLabel: z.string().trim().min(1).max(64),
  role: z.string().trim().min(1).max(32).optional(),
});

export const GET = withApiErrorHandling(async () => {
  const session = await getCurrentSession();
  return apiSuccess({ session });
});

export const POST = withApiErrorHandling(async (request: Request) => {
  const parsed = await parseJsonBody(request, createSessionSchema);
  if (parsed.error) {
    return parsed.error;
  }

  try {
    const session = await createSession({
      userLabel: parsed.data.userLabel,
      role: parsed.data.role,
    });
    return apiSuccess({ session }, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Redis must be running to create a session.";
    return apiError("REDIS_UNAVAILABLE", message, { status: 503 });
  }
});

export const DELETE = withApiErrorHandling(async () => {
  await destroyCurrentSession();
  return apiSuccess({ cleared: true });
});
