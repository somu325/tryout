import "server-only";
import { NextResponse } from "next/server";
import type { ZodType } from "zod";
import { logger } from "@/lib/logger";
import type { ApiErrorResponse, ApiSuccessResponse } from "@/lib/types/common";

export function apiSuccess<T>(
  data: T,
  init?: { status?: number; meta?: Record<string, unknown> }
): NextResponse<ApiSuccessResponse<T>> {
  return NextResponse.json(
    {
      ok: true,
      data,
      ...(init?.meta ? { meta: init.meta } : {}),
    },
    { status: init?.status ?? 200 }
  );
}

export function apiError(
  code: string,
  message: string,
  init?: { status?: number; details?: unknown }
): NextResponse<ApiErrorResponse> {
  return NextResponse.json(
    {
      ok: false,
      error: {
        code,
        message,
        ...(init?.details !== undefined ? { details: init.details } : {}),
      },
    },
    { status: init?.status ?? 400 }
  );
}

export async function parseJsonBody<T>(
  request: Request,
  schema: ZodType<T>
): Promise<{ data: T; error: null } | { data: null; error: NextResponse<ApiErrorResponse> }> {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return {
      data: null,
      error: apiError("INVALID_JSON", "Request body must be valid JSON.", {
        status: 400,
      }),
    };
  }

  const parsed = schema.safeParse(rawBody);
  if (!parsed.success) {
    return {
      data: null,
      error: apiError("VALIDATION_ERROR", "Request validation failed.", {
        status: 422,
        details: parsed.error.issues.map((issue) => ({
          path: issue.path.join("."),
          message: issue.message,
        })),
      }),
    };
  }

  return { data: parsed.data, error: null };
}

export function withApiErrorHandling(
  handler: (request: Request) => Promise<NextResponse>
): (request: Request) => Promise<NextResponse> {
  return async (request: Request) => {
    try {
      return await handler(request);
    } catch (error) {
      logger.error("Unhandled API route error", error, {
        method: request.method,
        url: request.url,
      });
      return apiError(
        "INTERNAL_ERROR",
        "An unexpected server error occurred.",
        { status: 500 }
      );
    }
  };
}
