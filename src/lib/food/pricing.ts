import type {
  CartItem,
  FulfillmentMode,
  Offer,
  OrderStatus,
  Product,
  SelectedOption,
} from "./types";

export function formatMoney(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

export function getDefaultSelections(product: Product): SelectedOption[] {
  const selections: SelectedOption[] = [];
  for (const group of product.optionGroups) {
    if (group.required) {
      const def =
        group.choices.find((choice) => choice.isDefault) ?? group.choices[0];
      if (def) {
        selections.push({
          groupId: group.id,
          groupName: group.name,
          choiceId: def.id,
          choiceLabel: def.label,
          priceDelta: def.priceDelta,
          caloriesDelta: def.caloriesDelta,
        });
      }
    }
  }
  return selections;
}

export function computeConfiguredProduct(
  product: Product,
  selectedOptions: SelectedOption[],
): { unitPrice: number; totalCalories: number } {
  const priceDelta = selectedOptions.reduce(
    (sum, opt) => sum + opt.priceDelta,
    0,
  );
  const caloriesDelta = selectedOptions.reduce(
    (sum, opt) => sum + opt.caloriesDelta,
    0,
  );

  return {
    unitPrice: Math.max(0, Number((product.basePrice + priceDelta).toFixed(2))),
    totalCalories: Math.max(0, product.calories + caloriesDelta),
  };
}

export interface CartTotals {
  subtotal: number;
  discount: number;
  deliveryFee: number;
  tax: number;
  tip: number;
  total: number;
  promoApplied: boolean;
  promoError: string | null;
}

export function calculateCartTotals(params: {
  items: CartItem[];
  baseDeliveryFee: number;
  fulfillmentMode: FulfillmentMode;
  offer: Offer | null;
  tipPercent: number;
}): CartTotals {
  const subtotal = Number(
    params.items
      .reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)
      .toFixed(2),
  );

  let deliveryFee =
    params.fulfillmentMode === "delivery" && params.items.length > 0
      ? params.baseDeliveryFee
      : 0;

  let discount = 0;
  let promoApplied = false;
  let promoError: string | null = null;

  if (params.offer && params.items.length > 0) {
    const offer = params.offer;
    if (subtotal < offer.minOrder) {
      promoError = `Add ${formatMoney(offer.minOrder - subtotal)} more to unlock ${offer.code}`;
    } else {
      promoApplied = true;
      if (offer.discountType === "percent") {
        const raw = (subtotal * offer.discountValue) / 100;
        discount = offer.maxDiscount ? Math.min(raw, offer.maxDiscount) : raw;
      } else if (offer.discountType === "flat") {
        discount = Math.min(offer.discountValue, subtotal);
      } else if (offer.discountType === "free_delivery") {
        if (params.fulfillmentMode === "delivery") {
          discount = deliveryFee;
          deliveryFee = 0;
        } else {
          discount = Math.min(2.5, subtotal);
        }
      } else if (offer.discountType === "bogo") {
        const firstItem = params.items[0];
        if (firstItem) {
          const cheapestItem = params.items.reduce(
            (min, item) => Math.min(min, item.unitPrice),
            firstItem.unitPrice,
          );
          const totalUnits = params.items.reduce(
            (sum, item) => sum + item.quantity,
            0,
          );
          discount =
            totalUnits >= 2
              ? cheapestItem
              : Number((cheapestItem * 0.5).toFixed(2));
        }
      }
      discount = Number(discount.toFixed(2));
    }
  }

  const effectiveDiscountForTax =
    params.offer?.discountType === "free_delivery" ? 0 : discount;
  const taxable = Math.max(0, subtotal - effectiveDiscountForTax);
  const tax = Number((taxable * 0.0825).toFixed(2));
  const tip =
    params.items.length > 0
      ? Number(((subtotal * params.tipPercent) / 100).toFixed(2))
      : 0;

  const total = Number(
    Math.max(0, taxable + deliveryFee + tax + tip).toFixed(2),
  );

  return {
    subtotal,
    discount,
    deliveryFee,
    tax,
    tip,
    total,
    promoApplied,
    promoError,
  };
}

export const ORDER_STAGE_ORDER: OrderStatus[] = [
  "confirmed",
  "preparing",
  "packing",
  "out_for_delivery",
  "delivered",
];

export function getNextOrderStatus(status: OrderStatus): OrderStatus | null {
  const index = ORDER_STAGE_ORDER.indexOf(status);
  if (index === -1 || index >= ORDER_STAGE_ORDER.length - 1) return null;
  return ORDER_STAGE_ORDER[index + 1] ?? null;
}
