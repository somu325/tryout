import { z } from "zod";
import {
  apiSuccess,
  parseJsonBody,
  withApiErrorHandling,
} from "@/lib/api/response";
import { validateStoreOffer } from "@/lib/services/food-catalog.service";

export const dynamic = "force-dynamic";

const validateOfferSchema = z.object({
  storeId: z.string().trim().min(1),
  code: z.string().trim().min(1).max(40),
  subtotal: z.number().nonnegative(),
});

export const POST = withApiErrorHandling(async (request: Request) => {
  const parsed = await parseJsonBody(request, validateOfferSchema);
  if (parsed.error) {
    return parsed.error;
  }

  const result = await validateStoreOffer(parsed.data);
  return apiSuccess(result);
});
