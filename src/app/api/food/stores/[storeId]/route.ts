import { apiError, apiSuccess } from "@/lib/api/response";
import { logger } from "@/lib/logger";
import { getStoreBundle } from "@/lib/services/food-catalog.service";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  context: { params: Promise<{ storeId: string }> }
) {
  try {
    const { storeId } = await context.params;
    const trimmedId = storeId.trim();
    if (!trimmedId) {
      return apiError("INVALID_STORE_ID", "Store ID is required.", {
        status: 400,
      });
    }

    const { bundle, cacheHit } = await getStoreBundle(trimmedId);
    if (!bundle) {
      return apiError(
        "STORE_NOT_FOUND",
        `Store "${trimmedId}" was not found.`,
        { status: 404 }
      );
    }

    return apiSuccess(bundle, { meta: { cacheHit } });
  } catch (error) {
    logger.error("Failed to fetch food store bundle", error, {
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
