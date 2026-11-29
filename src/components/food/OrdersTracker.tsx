"use client";

import { formatMoney, ORDER_STAGE_ORDER } from "@/lib/food/pricing";
import type { Order, OrderStatus } from "@/lib/food/types";
import { BrandMark, FoodArtwork } from "./FoodVisuals";

interface OrdersTrackerProps {
  orders: Order[];
  highlightedOrderId: string | null;
  onAdvanceOrderStatus: (orderId: string) => void;
  onReorder: (order: Order) => void;
  onBrowseStores: () => void;
}

const STAGE_META: Record<
  OrderStatus,
  { title: string; shortLabel: string; icon: string }
> = {
  confirmed: { title: "Order Confirmed", shortLabel: "Confirmed", icon: "✓" },
  preparing: {
    title: "Preparing in Kitchen",
    shortLabel: "Cooking",
    icon: "🔥",
  },
  packing: {
    title: "Quality Check & Packed",
    shortLabel: "Packed",
    icon: "📦",
  },
  out_for_delivery: {
    title: "Out for Delivery / Ready",
    shortLabel: "En Route",
    icon: "🛵",
  },
  delivered: { title: "Completed & Delivered", shortLabel: "Delivered", icon: "🎉" },
};

export function OrdersTracker({
  orders,
  highlightedOrderId,
  onAdvanceOrderStatus,
  onReorder,
  onBrowseStores,
}: OrdersTrackerProps) {
  const activeOrders = orders.filter((o) => o.status !== "delivered");
  const pastOrders = orders.filter((o) => o.status === "delivered");

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            My Orders &amp; Live Tracking
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Track real-time kitchen prep, courier GPS dispatch, pickup PINs,
            and receipts across all branches.
          </p>
        </div>

        <button
          type="button"
          onClick={onBrowseStores}
          className="rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-orange-600 cursor-pointer"
        >
          + Start Another Order
        </button>
      </div>

      {/* Active Orders */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <span className="inline-block h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" />
          <h2 className="text-base font-bold text-slate-900">
            Active Orders ({activeOrders.length})
          </h2>
        </div>

        {activeOrders.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
            <p className="text-sm font-semibold text-slate-800">
              No orders in progress right now.
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Place an order from any brand store or reorder a favorite below.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {activeOrders.map((order) => {
              const stageIndex = ORDER_STAGE_ORDER.indexOf(order.status);
              const isHighlighted = highlightedOrderId === order.id;
              return (
                <article
                  key={order.id}
                  className={`overflow-hidden rounded-2xl border bg-white shadow-sm transition-all ${
                    isHighlighted
                      ? "border-orange-500 ring-2 ring-orange-500/20"
                      : "border-[#EAE4DC]"
                  }`}
                >
                  {/* Top Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 bg-[#FAF8F5] px-5 py-4">
                    <div className="flex items-center gap-3.5">
                      <BrandMark brandId={order.brandId} size={46} />
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-base font-extrabold text-slate-900">
                            {order.storeName}
                          </span>
                          <span className="rounded-full bg-slate-900 px-2.5 py-0.5 text-[11px] font-bold text-white">
                            {order.id}
                          </span>
                          <span className="rounded-full bg-orange-100 px-2.5 py-0.5 text-[11px] font-bold text-orange-800">
                            Ticket {order.ticketNumber}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {order.branchName} · Placed {order.createdAt} ·{" "}
                          {order.fulfillmentMode.replace("_", " ").toUpperCase()}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="rounded-xl bg-emerald-50 px-3.5 py-2 text-right ring-1 ring-emerald-200">
                        <div className="text-[10px] font-bold uppercase tracking-wide text-emerald-700">
                          Est. Remaining
                        </div>
                        <div className="text-base font-extrabold text-emerald-900">
                          {order.etaMinutesRemaining} mins
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onAdvanceOrderStatus(order.id)}
                        className="rounded-xl bg-orange-600 px-3.5 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-orange-700 cursor-pointer"
                      >
                        Simulate Next Stage →
                      </button>
                    </div>
                  </div>

                  {/* 5-Stage Progress Stepper */}
                  <div className="px-5 py-5">
                    <div className="grid grid-cols-5 gap-2">
                      {ORDER_STAGE_ORDER.map((stage, idx) => {
                        const completed = idx <= stageIndex;
                        const current = idx === stageIndex;
                        const meta = STAGE_META[stage];
                        return (
                          <div key={stage} className="relative">
                            <div
                              className={`h-2 rounded-full transition-colors ${
                                completed ? "bg-emerald-500" : "bg-slate-200"
                              }`}
                            />
                            <div className="mt-2 flex items-center gap-1.5">
                              <span
                                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                                  current
                                    ? "bg-orange-600 text-white ring-4 ring-orange-100"
                                    : completed
                                      ? "bg-emerald-600 text-white"
                                      : "bg-slate-200 text-slate-500"
                                }`}
                              >
                                {meta.icon}
                              </span>
                              <span
                                className={`text-[11px] font-bold ${
                                  current
                                    ? "text-orange-700"
                                    : completed
                                      ? "text-slate-900"
                                      : "text-slate-400"
                                }`}
                              >
                                {meta.shortLabel}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Courier / Pickup & Timeline Grid */}
                    <div className="mt-5 grid gap-5 lg:grid-cols-[1.2fr_1fr]">
                      <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
                            Live Kitchen &amp; Dispatch Feed
                          </span>
                          <span className="rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-slate-900 ring-1 ring-slate-200">
                            Handoff PIN: {order.pickupPin}
                          </span>
                        </div>

                        <div className="space-y-2.5">
                          {order.timeline.map((evt, idx) => (
                            <div
                              key={`${evt.status}-${idx}`}
                              className="flex items-start justify-between gap-3 text-xs"
                            >
                              <div className="flex items-start gap-2">
                                <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
                                <div>
                                  <div className="font-bold text-slate-900">
                                    {evt.label}
                                  </div>
                                  <div className="text-slate-600">
                                    {evt.detail}
                                  </div>
                                </div>
                              </div>
                              <span className="shrink-0 font-mono text-[11px] text-slate-400">
                                {evt.timestamp}
                              </span>
                            </div>
                          ))}
                        </div>

                        {order.courierName && (
                          <div className="flex items-center justify-between rounded-xl bg-white p-3 ring-1 ring-slate-200">
                            <div>
                              <div className="text-xs font-bold text-slate-900">
                                Courier: {order.courierName}
                              </div>
                              <div className="text-[11px] text-slate-500">
                                {order.courierVehicle} · Dropoff:{" "}
                                {order.deliveryAddress}
                              </div>
                            </div>
                            <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-800">
                              Live GPS
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Itemized Receipt */}
                      <div className="flex flex-col justify-between rounded-xl border border-slate-200 p-4">
                        <div className="space-y-2.5">
                          <div className="text-xs font-bold uppercase tracking-wide text-slate-500">
                            Order Items ({order.items.length})
                          </div>
                          {order.items.map((item) => (
                            <div
                              key={item.cartItemId}
                              className="flex items-center justify-between gap-2 text-xs"
                            >
                              <div className="flex items-center gap-2">
                                <FoodArtwork
                                  kind={item.visualKind}
                                  accentHex={item.accentHex}
                                  compact
                                />
                                <div>
                                  <div className="font-bold text-slate-900">
                                    {item.quantity}× {item.name}
                                  </div>
                                  {item.selectedOptions.length > 0 && (
                                    <div className="text-[11px] text-slate-500">
                                      {item.selectedOptions
                                        .map((o) => o.choiceLabel)
                                        .join(", ")}
                                    </div>
                                  )}
                                </div>
                              </div>
                              <span className="font-semibold text-slate-900">
                                {formatMoney(item.unitPrice * item.quantity)}
                              </span>
                            </div>
                          ))}
                        </div>

                        <div className="mt-4 space-y-1 border-t border-slate-100 pt-3 text-xs text-slate-600">
                          <div className="flex justify-between">
                            <span>Subtotal</span>
                            <span>{formatMoney(order.subtotal)}</span>
                          </div>
                          {order.discount > 0 && (
                            <div className="flex justify-between font-semibold text-emerald-700">
                              <span>Promo ({order.promoCode})</span>
                              <span>−{formatMoney(order.discount)}</span>
                            </div>
                          )}
                          <div className="flex justify-between text-sm font-extrabold text-slate-900 pt-1">
                            <span>Total Paid</span>
                            <span>{formatMoney(order.total)}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Past / Completed Orders */}
      {pastOrders.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-base font-bold text-slate-900">
            Past Orders ({pastOrders.length})
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {pastOrders.map((order) => (
              <article
                key={order.id}
                className="flex flex-col justify-between rounded-2xl border border-[#EAE4DC] bg-white p-5 shadow-2xs"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <BrandMark brandId={order.brandId} size={42} />
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">
                          {order.storeName}
                        </h3>
                        <p className="text-xs text-slate-500">
                          {order.id} · {order.createdAt}
                        </p>
                      </div>
                    </div>
                    <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
                      Delivered ✓
                    </span>
                  </div>

                  <div className="mt-3 space-y-1 text-xs text-slate-600">
                    {order.items.map((i) => (
                      <div key={i.cartItemId} className="flex justify-between">
                        <span>
                          {i.quantity}× {i.name}
                        </span>
                        <span>{formatMoney(i.unitPrice * i.quantity)}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                  <div className="text-sm font-extrabold text-slate-900">
                    Total {formatMoney(order.total)}
                  </div>
                  <button
                    type="button"
                    onClick={() => onReorder(order)}
                    className="rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-orange-600 cursor-pointer"
                  >
                    Reorder to Cart
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
