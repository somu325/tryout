import { z } from "zod";
import { apiError, apiSuccess, parseJsonBody } from "@/lib/api/response";
import { logger } from "@/lib/logger";
import {
  advanceOrderStatus,
  FoodOrderServiceError,
} from "@/lib/services/food-orders.service";

export const dynamic = "force-dynamic";

const advanceStatusSchema = z.object({
  nextStatus: z
    .enum([
      "confirmed",
      "preparing",
      "packing",
      "out_for_delivery",
      "delivered",
    ])
    .optional(),
  note: z.string().trim().max(200).optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ orderId: string }> }
) {
  try {
    const { orderId } = await context.params;
    const trimmedId = orderId.trim();
    if (!trimmedId) {
      return apiError("INVALID_ORDER_ID", "Order ID is required.", {
        status: 400,
      });
    }

    // Allow an empty body to auto-advance to the next stage, or a JSON body with nextStatus/note.
    const contentLength = request.headers.get("content-length");
    let nextStatus: z.infer<typeof advanceStatusSchema>["nextStatus"];
    let note: string | undefined;

    if (contentLength !== "0") {
      const cloned = request.clone();
      const rawText = await cloned.text();
      if (rawText.trim().length > 0) {
        const parsed = await parseJsonBody(request, advanceStatusSchema);
        if (parsed.error) {
          return parsed.error;
        }
        nextStatus = parsed.data.nextStatus;
        note = parsed.data.note;
      }
    }

    const order = await advanceOrderStatus(trimmedId, nextStatus, note);
    return apiSuccess({ order });
  } catch (error) {
    if (error instanceof FoodOrderServiceError) {
      return apiError(error.code, error.message, { status: error.status });
    }
    logger.error("Failed to advance food order status", error, {
      method: request.method,
      url: request.url,
    });
    return apiError(
      "INTERNAL_ERROR",
      "An unexpected server error occurred.",
      { status: 500 }
    );
  }
}
