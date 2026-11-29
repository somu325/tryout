import { z } from "zod";
import {
  apiError,
  apiSuccess,
  parseJsonBody,
  withApiErrorHandling,
} from "@/lib/api/response";
import {
  createFoodOrder,
  FoodOrderServiceError,
  listFoodOrders,
} from "@/lib/services/food-orders.service";
import type { FoodOrderStatus } from "@/lib/services/food.types";

export const dynamic = "force-dynamic";

const ORDER_STATUSES = [
  "confirmed",
  "preparing",
  "packing",
  "out_for_delivery",
  "delivered",
] as const satisfies readonly FoodOrderStatus[];

const orderStatusFilterSchema = z.enum(ORDER_STATUSES);

const createOrderSchema = z.object({
  storeId: z.string().trim().min(1),
  fulfillmentMode: z.enum(["delivery", "pickup", "dine_in", "drive_thru"]),
  paymentMethod: z.enum(["card", "cash", "apple_pay", "wallet"]),
  customerName: z.string().trim().min(1).max(80),
  deliveryAddress: z.string().trim().max(240).optional(),
  promoCode: z.string().trim().max(40).nullable().optional(),
  tip: z.number().min(0).max(500).optional(),
  items: z
    .array(
      z.object({
        productId: z.string().trim().min(1),
        quantity: z.number().int().min(1).max(50),
        selectedOptions: z
          .array(
            z.object({
              groupId: z.string().trim().optional(),
              group: z.string().trim().optional(),
              optionId: z.string().trim().optional(),
              choice: z.string().trim().optional(),
            })
          )
          .optional(),
        specialInstructions: z.string().trim().max(200).optional(),
      })
    )
    .min(1)
    .max(50),
});

export const GET = withApiErrorHandling(async (request: Request) => {
  const { searchParams } = new URL(request.url);
  const storeId = searchParams.get("storeId") ?? undefined;
  const rawStatus = searchParams.get("status");
  const rawLimit = searchParams.get("limit");

  let status: FoodOrderStatus | undefined;
  if (rawStatus) {
    const parsedStatus = orderStatusFilterSchema.safeParse(rawStatus);
    if (!parsedStatus.success) {
      return apiError(
        "INVALID_STATUS",
        `Invalid order status "${rawStatus}".`,
        { status: 400 }
      );
    }
    status = parsedStatus.data;
  }

  const limit = rawLimit ? Number.parseInt(rawLimit, 10) : undefined;
  const orders = await listFoodOrders({
    storeId,
    status,
    limit: Number.isFinite(limit) ? limit : undefined,
  });

  return apiSuccess({ orders }, { meta: { count: orders.length } });
});

export const POST = withApiErrorHandling(async (request: Request) => {
  const parsed = await parseJsonBody(request, createOrderSchema);
  if (parsed.error) {
    return parsed.error;
  }

  try {
    const order = await createFoodOrder(parsed.data);
    return apiSuccess({ order }, { status: 201 });
  } catch (error) {
    if (error instanceof FoodOrderServiceError) {
      return apiError(error.code, error.message, { status: error.status });
    }
    throw error;
  }
});
