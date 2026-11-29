import "server-only";
import { randomInt, randomUUID } from "node:crypto";
import { query, withTransaction } from "@/lib/db";
import { cacheDelete } from "@/lib/redis";
import { validateStoreOffer } from "./food-catalog.service";
import { ensureFoodSchemaSeeded } from "./food-db.service";
import type {
  FoodFulfillmentMode,
  FoodOrder,
  FoodOrderItem,
  FoodOrderStatus,
  FoodOrderTimelineEvent,
  FoodPaymentMethod,
  FoodProductOptionGroup,
  FoodSelectedOption,
} from "./food.types";

const ORDER_STATUS_FLOW: readonly FoodOrderStatus[] = [
  "confirmed",
  "preparing",
  "packing",
  "out_for_delivery",
  "delivered",
] as const;

const STATUS_META: Record<
  FoodOrderStatus,
  { label: string; defaultNote: string }
> = {
  confirmed: {
    label: "Order Confirmed",
    defaultNote: "Order received by kitchen",
  },
  preparing: {
    label: "Kitchen Preparing",
    defaultNote: "Chefs are freshly preparing your order",
  },
  packing: {
    label: "Packing & Quality Check",
    defaultNote: "Items sealed and verified at the counter",
  },
  out_for_delivery: {
    label: "Out for Delivery / Ready",
    defaultNote: "Courier en route or ready at pickup shelf",
  },
  delivered: {
    label: "Delivered / Completed",
    defaultNote: "Order handed over. Enjoy your meal!",
  },
};

export class FoodOrderServiceError extends Error {
  readonly code: string;
  readonly status: number;

  constructor(code: string, message: string, status = 400) {
    super(message);
    this.name = "FoodOrderServiceError";
    this.code = code;
    this.status = status;
  }
}

export interface CreateFoodOrderItemInput {
  productId: string;
  quantity: number;
  selectedOptions?: Array<{
    groupId?: string;
    group?: string;
    optionId?: string;
    choice?: string;
  }>;
  specialInstructions?: string;
}

export interface CreateFoodOrderInput {
  storeId: string;
  fulfillmentMode: FoodFulfillmentMode;
  paymentMethod: FoodPaymentMethod;
  customerName: string;
  deliveryAddress?: string;
  promoCode?: string | null;
  tip?: number;
  items: CreateFoodOrderItemInput[];
}

interface StoreOrderLookupRow {
  id: string;
  branch_id: string;
  name: string;
  delivery_fee: string | number;
  is_open: boolean;
  supports_drive_thru: boolean;
  supports_dine_in: boolean;
}

interface ProductOrderLookupRow {
  id: string;
  name: string;
  base_price: string | number;
  option_groups_json: FoodProductOptionGroup[] | null;
}

interface OrderRow {
  id: string;
  ticket_number: string;
  branch_id: string;
  store_id: string;
  store_name?: string;
  fulfillment_mode: FoodFulfillmentMode;
  payment_method: FoodPaymentMethod;
  customer_name: string;
  delivery_address: string;
  promo_code: string | null;
  subtotal: string | number;
  discount: string | number;
  delivery_fee: string | number;
  tax: string | number;
  tip: string | number;
  total: string | number;
  status: FoodOrderStatus;
  pickup_pin: string;
  timeline_json: FoodOrderTimelineEvent[] | null;
  created_at: Date | string;
}

interface OrderItemRow {
  id: string;
  order_id: string;
  product_id: string;
  product_name: string;
  quantity: number;
  unit_price: string | number;
  line_total: string | number;
  selected_options_json: FoodSelectedOption[] | null;
  special_instructions: string;
}

function roundCurrency(value: number): number {
  return Math.round(value * 100) / 100;
}

function mapOrderItemRow(row: OrderItemRow): FoodOrderItem {
  return {
    id: row.id,
    orderId: row.order_id,
    productId: row.product_id,
    productName: row.product_name,
    quantity: Number(row.quantity),
    unitPrice: Number(row.unit_price),
    lineTotal: Number(row.line_total),
    selectedOptions: Array.isArray(row.selected_options_json)
      ? row.selected_options_json
      : [],
    specialInstructions: row.special_instructions,
  };
}

function mapOrderRow(row: OrderRow, items: FoodOrderItem[]): FoodOrder {
  return {
    id: row.id,
    ticketNumber: row.ticket_number,
    branchId: row.branch_id,
    storeId: row.store_id,
    ...(row.store_name ? { storeName: row.store_name } : {}),
    fulfillmentMode: row.fulfillment_mode,
    paymentMethod: row.payment_method,
    customerName: row.customer_name,
    deliveryAddress: row.delivery_address,
    promoCode: row.promo_code,
    subtotal: Number(row.subtotal),
    discount: Number(row.discount),
    deliveryFee: Number(row.delivery_fee),
    tax: Number(row.tax),
    tip: Number(row.tip),
    total: Number(row.total),
    status: row.status,
    pickupPin: row.pickup_pin,
    timeline: Array.isArray(row.timeline_json) ? row.timeline_json : [],
    createdAt:
      row.created_at instanceof Date
        ? row.created_at.toISOString()
        : String(row.created_at),
    items,
  };
}

function resolveProductOptions(
  optionGroups: FoodProductOptionGroup[],
  requested: CreateFoodOrderItemInput["selectedOptions"]
): { resolved: FoodSelectedOption[]; deltaTotal: number } {
  if (!requested || requested.length === 0) {
    return { resolved: [], deltaTotal: 0 };
  }

  const resolved: FoodSelectedOption[] = [];
  let deltaTotal = 0;

  for (const selection of requested) {
    const matchedGroup = optionGroups.find(
      (group) =>
        (selection.groupId && group.id === selection.groupId) ||
        (selection.group &&
          group.name.toLowerCase() === selection.group.toLowerCase())
    );

    if (!matchedGroup) continue;

    const matchedChoice = matchedGroup.options.find(
      (opt) =>
        (selection.optionId && opt.id === selection.optionId) ||
        (selection.choice &&
          opt.label.toLowerCase() === selection.choice.toLowerCase())
    );

    if (!matchedChoice) continue;

    resolved.push({
      group: matchedGroup.name,
      choice: matchedChoice.label,
      priceDelta: Number(matchedChoice.priceDelta),
    });
    deltaTotal += Number(matchedChoice.priceDelta);
  }

  return { resolved, deltaTotal };
}

/**
 * Places a new food order inside a PostgreSQL transaction, calculating all totals server-side.
 */
export async function createFoodOrder(
  input: CreateFoodOrderInput
): Promise<FoodOrder> {
  await ensureFoodSchemaSeeded();

  if (
    input.fulfillmentMode === "delivery" &&
    !input.deliveryAddress?.trim()
  ) {
    throw new FoodOrderServiceError(
      "DELIVERY_ADDRESS_REQUIRED",
      "A delivery address is required for delivery orders.",
      422
    );
  }

  const createdOrder = await withTransaction(async (client) => {
    const storeRes = await client.query<StoreOrderLookupRow>(
      `SELECT id, branch_id, name, delivery_fee, is_open, supports_drive_thru, supports_dine_in
       FROM food_stores
       WHERE id = $1`,
      [input.storeId]
    );
    const store = storeRes.rows[0];
    if (!store) {
      throw new FoodOrderServiceError(
        "STORE_NOT_FOUND",
        `Store "${input.storeId}" was not found.`,
        404
      );
    }

    if (!store.is_open) {
      throw new FoodOrderServiceError(
        "STORE_CLOSED",
        `${store.name} is currently closed.`,
        422
      );
    }

    if (input.fulfillmentMode === "drive_thru" && !store.supports_drive_thru) {
      throw new FoodOrderServiceError(
        "FULFILLMENT_UNSUPPORTED",
        `${store.name} does not support drive-thru orders.`,
        422
      );
    }

    if (input.fulfillmentMode === "dine_in" && !store.supports_dine_in) {
      throw new FoodOrderServiceError(
        "FULFILLMENT_UNSUPPORTED",
        `${store.name} does not support dine-in orders.`,
        422
      );
    }

    const productIds = Array.from(
      new Set(input.items.map((item) => item.productId))
    );
    const productsRes = await client.query<ProductOrderLookupRow>(
      `SELECT id, name, base_price, option_groups_json
       FROM food_products
       WHERE store_id = $1 AND id = ANY($2::text[])`,
      [input.storeId, productIds]
    );

    const productMap = new Map(
      productsRes.rows.map((row) => [row.id, row])
    );

    const orderId = `ord-${randomUUID().slice(0, 12)}`;
    const ticketNumber = `ORD-${randomInt(10000, 99999)}`;
    const pickupPin = String(randomInt(1000, 9999));

    const preparedItems: FoodOrderItem[] = [];
    let subtotal = 0;

    for (const item of input.items) {
      const product = productMap.get(item.productId);
      if (!product) {
        throw new FoodOrderServiceError(
          "INVALID_PRODUCT",
          `Product "${item.productId}" does not belong to store "${input.storeId}".`,
          422
        );
      }

      const optionGroups = Array.isArray(product.option_groups_json)
        ? product.option_groups_json
        : [];
      const { resolved, deltaTotal } = resolveProductOptions(
        optionGroups,
        item.selectedOptions
      );

      const unitPrice = roundCurrency(
        Math.max(0, Number(product.base_price) + deltaTotal)
      );
      const lineTotal = roundCurrency(unitPrice * item.quantity);
      subtotal = roundCurrency(subtotal + lineTotal);

      preparedItems.push({
        id: `oi-${randomUUID().slice(0, 12)}`,
        orderId,
        productId: product.id,
        productName: product.name,
        quantity: item.quantity,
        unitPrice,
        lineTotal,
        selectedOptions: resolved,
        specialInstructions: item.specialInstructions?.trim() ?? "",
      });
    }

    let discount = 0;
    let appliedPromoCode: string | null = null;
    let freeDelivery = false;

    if (input.promoCode?.trim()) {
      const validation = await validateStoreOffer({
        storeId: input.storeId,
        code: input.promoCode,
        subtotal,
      });

      if (!validation.valid) {
        throw new FoodOrderServiceError(
          "INVALID_PROMO_CODE",
          validation.reason ?? "Invalid promo code.",
          422
        );
      }

      appliedPromoCode = validation.code;
      discount = validation.discountAmount;
      freeDelivery = validation.freeDelivery;
    }

    const deliveryFee =
      input.fulfillmentMode === "delivery" && !freeDelivery
        ? roundCurrency(Number(store.delivery_fee))
        : 0;
    const taxableAmount = Math.max(0, subtotal - discount);
    const tax = roundCurrency(taxableAmount * 0.0825);
    const tip = roundCurrency(Math.max(0, input.tip ?? 0));
    const total = roundCurrency(taxableAmount + deliveryFee + tax + tip);

    const nowIso = new Date().toISOString();
    const initialTimeline: FoodOrderTimelineEvent[] = [
      {
        status: "confirmed",
        label: STATUS_META.confirmed.label,
        timestamp: nowIso,
        note: `Sent to ${store.name} kitchen`,
      },
    ];

    const insertedOrderRes = await client.query<OrderRow>(
      `INSERT INTO food_orders (
         id, ticket_number, branch_id, store_id, fulfillment_mode, payment_method,
         customer_name, delivery_address, promo_code, subtotal, discount,
         delivery_fee, tax, tip, total, status, pickup_pin, timeline_json, created_at
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18::jsonb, $19)
       RETURNING id, ticket_number, branch_id, store_id, fulfillment_mode, payment_method,
                 customer_name, delivery_address, promo_code, subtotal, discount,
                 delivery_fee, tax, tip, total, status, pickup_pin, timeline_json, created_at`,
      [
        orderId,
        ticketNumber,
        store.branch_id,
        store.id,
        input.fulfillmentMode,
        input.paymentMethod,
        input.customerName.trim(),
        input.deliveryAddress?.trim() ?? "",
        appliedPromoCode,
        subtotal,
        discount,
        deliveryFee,
        tax,
        tip,
        total,
        "confirmed",
        pickupPin,
        JSON.stringify(initialTimeline),
        nowIso,
      ]
    );

    for (const item of preparedItems) {
      await client.query(
        `INSERT INTO food_order_items (
           id, order_id, product_id, product_name, quantity,
           unit_price, line_total, selected_options_json, special_instructions
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9)`,
        [
          item.id,
          item.orderId,
          item.productId,
          item.productName,
          item.quantity,
          item.unitPrice,
          item.lineTotal,
          JSON.stringify(item.selectedOptions),
          item.specialInstructions,
        ]
      );
    }

    const row = insertedOrderRes.rows[0];
    if (!row) {
      throw new Error("Order insertion returned no row.");
    }

    return mapOrderRow({ ...row, store_name: store.name }, preparedItems);
  });

  await cacheDelete("food:orders:all", `food:order:${createdOrder.id}`).catch(
    () => undefined
  );

  return createdOrder;
}

/**
 * Lists recent orders ordered by created_at DESC, optionally filtered by storeId or status.
 */
export async function listFoodOrders(filter?: {
  storeId?: string;
  status?: FoodOrderStatus;
  limit?: number;
}): Promise<FoodOrder[]> {
  await ensureFoodSchemaSeeded();

  const conditions: string[] = [];
  const params: unknown[] = [];

  if (filter?.storeId?.trim()) {
    params.push(filter.storeId.trim());
    conditions.push(`o.store_id = $${params.length}`);
  }

  if (filter?.status) {
    params.push(filter.status);
    conditions.push(`o.status = $${params.length}`);
  }

  const limit = Math.min(Math.max(filter?.limit ?? 25, 1), 100);
  params.push(limit);

  const whereClause =
    conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  const ordersRes = await query<OrderRow>(
    `SELECT
       o.id, o.ticket_number, o.branch_id, o.store_id, s.name AS store_name,
       o.fulfillment_mode, o.payment_method, o.customer_name, o.delivery_address,
       o.promo_code, o.subtotal, o.discount, o.delivery_fee, o.tax, o.tip,
       o.total, o.status, o.pickup_pin, o.timeline_json, o.created_at
     FROM food_orders o
     INNER JOIN food_stores s ON s.id = o.store_id
     ${whereClause}
     ORDER BY o.created_at DESC
     LIMIT $${params.length}`,
    params
  );

  if (ordersRes.rows.length === 0) {
    return [];
  }

  const orderIds = ordersRes.rows.map((row) => row.id);
  const itemsRes = await query<OrderItemRow>(
    `SELECT id, order_id, product_id, product_name, quantity,
            unit_price, line_total, selected_options_json, special_instructions
     FROM food_order_items
     WHERE order_id = ANY($1::text[])
     ORDER BY id ASC`,
    [orderIds]
  );

  const itemsByOrder = new Map<string, FoodOrderItem[]>();
  for (const itemRow of itemsRes.rows) {
    const list = itemsByOrder.get(itemRow.order_id) ?? [];
    list.push(mapOrderItemRow(itemRow));
    itemsByOrder.set(itemRow.order_id, list);
  }

  return ordersRes.rows.map((row) =>
    mapOrderRow(row, itemsByOrder.get(row.id) ?? [])
  );
}

/**
 * Advances an order along the tracking lifecycle and appends a timestamped timeline event.
 */
export async function advanceOrderStatus(
  orderId: string,
  nextStatus?: FoodOrderStatus,
  note?: string
): Promise<FoodOrder> {
  await ensureFoodSchemaSeeded();

  const updated = await withTransaction(async (client) => {
    const orderRes = await client.query<OrderRow>(
      `SELECT
         o.id, o.ticket_number, o.branch_id, o.store_id, s.name AS store_name,
         o.fulfillment_mode, o.payment_method, o.customer_name, o.delivery_address,
         o.promo_code, o.subtotal, o.discount, o.delivery_fee, o.tax, o.tip,
         o.total, o.status, o.pickup_pin, o.timeline_json, o.created_at
       FROM food_orders o
       INNER JOIN food_stores s ON s.id = o.store_id
       WHERE o.id = $1 OR o.ticket_number = $1
       FOR UPDATE OF o`,
      [orderId]
    );

    const existing = orderRes.rows[0];
    if (!existing) {
      throw new FoodOrderServiceError(
        "ORDER_NOT_FOUND",
        `Order "${orderId}" was not found.`,
        404
      );
    }

    const currentIndex = ORDER_STATUS_FLOW.indexOf(existing.status);
    if (currentIndex === ORDER_STATUS_FLOW.length - 1) {
      throw new FoodOrderServiceError(
        "ORDER_ALREADY_DELIVERED",
        "Order has already been delivered and cannot advance further.",
        409
      );
    }

    const targetStatus =
      nextStatus ?? ORDER_STATUS_FLOW[currentIndex + 1];
    if (!targetStatus) {
      throw new FoodOrderServiceError(
        "INVALID_STATUS_TRANSITION",
        "No next status available.",
        422
      );
    }

    const targetIndex = ORDER_STATUS_FLOW.indexOf(targetStatus);
    if (targetIndex <= currentIndex) {
      throw new FoodOrderServiceError(
        "INVALID_STATUS_TRANSITION",
        `Cannot transition order from "${existing.status}" to "${targetStatus}".`,
        422
      );
    }

    const existingTimeline = Array.isArray(existing.timeline_json)
      ? existing.timeline_json
      : [];
    const meta = STATUS_META[targetStatus];
    const nextEvent: FoodOrderTimelineEvent = {
      status: targetStatus,
      label: meta.label,
      timestamp: new Date().toISOString(),
      note: note?.trim() || meta.defaultNote,
    };
    const updatedTimeline = [...existingTimeline, nextEvent];

    const updateRes = await client.query<OrderRow>(
      `UPDATE food_orders
       SET status = $1, timeline_json = $2::jsonb
       WHERE id = $3
       RETURNING id, ticket_number, branch_id, store_id, fulfillment_mode, payment_method,
                 customer_name, delivery_address, promo_code, subtotal, discount,
                 delivery_fee, tax, tip, total, status, pickup_pin, timeline_json, created_at`,
      [targetStatus, JSON.stringify(updatedTimeline), existing.id]
    );

    const itemsRes = await client.query<OrderItemRow>(
      `SELECT id, order_id, product_id, product_name, quantity,
              unit_price, line_total, selected_options_json, special_instructions
       FROM food_order_items
       WHERE order_id = $1
       ORDER BY id ASC`,
      [existing.id]
    );

    const updatedRow = updateRes.rows[0];
    if (!updatedRow) {
      throw new Error("Order status update returned no row.");
    }

    return mapOrderRow(
      { ...updatedRow, store_name: existing.store_name },
      itemsRes.rows.map(mapOrderItemRow)
    );
  });

  await cacheDelete("food:orders:all", `food:order:${updated.id}`).catch(
    () => undefined
  );

  return updated;
}
