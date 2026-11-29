"use client";

import { useState } from "react";
import { calculateCartTotals, formatMoney } from "@/lib/food/pricing";
import type {
  Branch,
  Brand,
  CartItem,
  FulfillmentMode,
  Offer,
  PaymentMethod,
  Store,
} from "@/lib/food/types";
import { BrandMark, FoodArtwork } from "./FoodVisuals";

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  store: Store | null;
  branch: Branch | null;
  brand: Brand | null;
  storeOffers: Offer[];
  appliedOffer: Offer | null;
  onClose: () => void;
  onUpdateQuantity: (cartItemId: string, delta: number) => void;
  onRemoveItem: (cartItemId: string) => void;
  onClearCart: () => void;
  onSelectOffer: (offer: Offer | null) => void;
  onPlaceOrder: (payload: {
    fulfillmentMode: FulfillmentMode;
    paymentMethod: PaymentMethod;
    customerName: string;
    deliveryAddress: string;
    tipPercent: number;
  }) => void;
}

const FULFILLMENT_OPTIONS: {
  id: FulfillmentMode;
  label: string;
  sub: string;
}[] = [
  { id: "delivery", label: "Delivery", sub: "To door" },
  { id: "pickup", label: "Pickup", sub: "Counter" },
  { id: "drive_thru", label: "Drive-Thru", sub: "Lane express" },
  { id: "dine_in", label: "Dine-In", sub: "Table tray" },
];

const PAYMENT_OPTIONS: { id: PaymentMethod; label: string; detail: string }[] =
  [
    { id: "apple_pay", label: "Apple Pay", detail: "Instant 1-tap" },
    { id: "card", label: "Visa •••• 4242", detail: "Saved card" },
    { id: "wallet", label: "CraveWallet", detail: "$84.50 bal" },
    { id: "cod", label: "Cash", detail: "Pay at handoff" },
  ];

export function CartDrawer({
  isOpen,
  items,
  store,
  branch,
  brand,
  storeOffers,
  appliedOffer,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onSelectOffer,
  onPlaceOrder,
}: CartDrawerProps) {
  const [fulfillmentMode, setFulfillmentMode] =
    useState<FulfillmentMode>("delivery");
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>("apple_pay");
  const [tipPercent, setTipPercent] = useState<number>(15);
  const [customerName, setCustomerName] = useState("Alex Rivera");
  const [deliveryAddress, setDeliveryAddress] = useState(
    "350 5th Ave, Suite 21B, Midtown",
  );
  const [promoInput, setPromoInput] = useState("");
  const [promoFeedback, setPromoFeedback] = useState<string | null>(null);

  if (!isOpen) return null;

  const totals = calculateCartTotals({
    items,
    baseDeliveryFee: store?.deliveryFee ?? 1.99,
    fulfillmentMode,
    offer: appliedOffer,
    tipPercent,
  });

  function handleApplyManualPromo() {
    const cleaned = promoInput.trim().toUpperCase();
    if (!cleaned) {
      setPromoFeedback("Enter a promo code from this store's Offers tab.");
      return;
    }
    const found = storeOffers.find((o) => o.code.toUpperCase() === cleaned);
    if (!found) {
      setPromoFeedback(
        `Code "${cleaned}" is not active for ${store?.name ?? "this store"}.`,
      );
      return;
    }
    onSelectOffer(found);
    setPromoFeedback(`Applied ${found.code}!`);
    setPromoInput("");
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Cart and Checkout"
    >
      <div className="flex h-full w-full max-w-lg flex-col bg-white shadow-2xl">
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">
              Your Cart &amp; Checkout
            </h2>
            <p className="text-xs text-slate-500">
              {items.length > 0 && store && branch
                ? `${store.name} · ${branch.city}`
                : "Add items from any store menu to begin"}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {items.length > 0 && (
              <button
                type="button"
                onClick={onClearCart}
                className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer"
              >
                Clear
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
              aria-label="Close cart drawer"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
            <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-50 text-3xl">
              🛍️
            </div>
            <h3 className="text-base font-bold text-slate-900">
              Your cart is empty
            </h3>
            <p className="mt-1 max-w-xs text-xs leading-relaxed text-slate-500">
              Pick a Branch &amp; Store, customize burgers, crispy chicken,
              pizzas, or coffee, and check out with live order tracking.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-5 rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white hover:bg-orange-600 cursor-pointer"
            >
              Explore Menus
            </button>
          </div>
        ) : (
          <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
            {/* Active Store Badge */}
            {store && brand && branch && (
              <div className="flex items-center gap-3 rounded-xl border border-[#EAE4DC] bg-[#FAF8F5] p-3">
                <BrandMark brandId={brand.id} size={40} />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-bold text-slate-900">
                    {store.name}
                  </div>
                  <div className="text-xs text-slate-500">
                    {branch.name} · ETA {store.etaMins}
                  </div>
                </div>
              </div>
            )}

            {/* Fulfillment Mode */}
            <div>
              <div className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">
                Order Fulfillment
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {FULFILLMENT_OPTIONS.map((opt) => {
                  const disabled =
                    opt.id === "drive_thru" && store && !store.supportsDriveThru;
                  const active = fulfillmentMode === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={Boolean(disabled)}
                      onClick={() => setFulfillmentMode(opt.id)}
                      className={`rounded-xl border px-2 py-2 text-center transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                        active
                          ? "border-orange-500 bg-orange-50 text-orange-950"
                          : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                      }`}
                    >
                      <div className="text-xs font-bold">{opt.label}</div>
                      <div className="text-[10px] text-slate-500">{opt.sub}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Items List */}
            <div className="space-y-2.5">
              <div className="text-xs font-bold uppercase tracking-wide text-slate-500">
                Items ({items.reduce((s, i) => s + i.quantity, 0)})
              </div>
              {items.map((item) => (
                <div
                  key={item.cartItemId}
                  className="flex gap-3 rounded-xl border border-slate-200 bg-white p-3"
                >
                  <FoodArtwork
                    kind={item.visualKind}
                    accentHex={item.accentHex}
                    compact
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-sm font-bold text-slate-900">
                        {item.name}
                      </h4>
                      <span className="shrink-0 text-sm font-bold text-slate-900">
                        {formatMoney(item.unitPrice * item.quantity)}
                      </span>
                    </div>

                    {item.selectedOptions.length > 0 && (
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        {item.selectedOptions
                          .map((o) => o.choiceLabel)
                          .join(" · ")}
                      </p>
                    )}

                    {item.specialInstructions && (
                      <p className="mt-0.5 text-[11px] italic text-orange-700">
                        Note: {item.specialInstructions}
                      </p>
                    )}

                    <div className="mt-2.5 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.cartItemId, -1)}
                          className="px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-slate-200 rounded-l-lg cursor-pointer"
                        >
                          −
                        </button>
                        <span className="px-2.5 text-xs font-bold text-slate-900">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.cartItemId, 1)}
                          className="px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-slate-200 rounded-r-lg cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.cartItemId)}
                        className="text-[11px] font-medium text-slate-400 hover:text-rose-600 cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Promo / Offers Section */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wide text-slate-600">
                  Promo &amp; Store Offers
                </span>
                {appliedOffer && (
                  <button
                    type="button"
                    onClick={() => onSelectOffer(null)}
                    className="text-[11px] font-semibold text-rose-600 hover:underline cursor-pointer"
                  >
                    Remove {appliedOffer.code}
                  </button>
                )}
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder="Enter promo code..."
                  className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold uppercase text-slate-900 placeholder:normal-case focus:border-orange-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleApplyManualPromo}
                  className="rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-orange-600 cursor-pointer"
                >
                  Apply
                </button>
              </div>

              {storeOffers.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {storeOffers.map((offer) => {
                    const selected = appliedOffer?.id === offer.id;
                    return (
                      <button
                        key={offer.id}
                        type="button"
                        onClick={() => onSelectOffer(selected ? null : offer)}
                        className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                          selected
                            ? "bg-emerald-600 text-white"
                            : "bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-amber-50"
                        }`}
                      >
                        {offer.code} · {offer.badgeText}
                      </button>
                    );
                  })}
                </div>
              )}

              {totals.promoError && (
                <p className="text-xs font-medium text-amber-700">
                  {totals.promoError}
                </p>
              )}
              {promoFeedback && !totals.promoError && (
                <p className="text-xs font-medium text-emerald-700">
                  {promoFeedback}
                </p>
              )}
            </div>

            {/* Customer & Address */}
            <div className="space-y-2.5">
              <div className="text-xs font-bold uppercase tracking-wide text-slate-500">
                Handoff &amp; Payment
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Your name"
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-orange-500 focus:outline-none"
                />
                <input
                  type="text"
                  value={
                    fulfillmentMode === "delivery"
                      ? deliveryAddress
                      : `${fulfillmentMode.replace("_", "-").toUpperCase()} · ${store?.address ?? ""}`
                  }
                  disabled={fulfillmentMode !== "delivery"}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="Delivery address"
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 disabled:bg-slate-50 disabled:text-slate-500 focus:border-orange-500 focus:outline-none"
                />
              </div>

              {/* Tip */}
              <div className="flex items-center justify-between gap-2 pt-1">
                <span className="text-xs font-medium text-slate-600">
                  Courier / Kitchen Tip
                </span>
                <div className="flex gap-1.5">
                  {[0, 10, 15, 20].map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => setTipPercent(pct)}
                      className={`rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                        tipPercent === pct
                          ? "bg-slate-900 text-white"
                          : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                      }`}
                    >
                      {pct === 0 ? "No tip" : `${pct}%`}
                    </button>
                  ))}
                </div>
              </div>

              {/* Payment Method */}
              <div className="grid grid-cols-2 gap-2 pt-1">
                {PAYMENT_OPTIONS.map((pm) => (
                  <button
                    key={pm.id}
                    type="button"
                    onClick={() => setPaymentMethod(pm.id)}
                    className={`rounded-xl border px-3 py-2 text-left transition-all cursor-pointer ${
                      paymentMethod === pm.id
                        ? "border-orange-500 bg-orange-50"
                        : "border-slate-200 bg-white hover:border-slate-300"
                    }`}
                  >
                    <div className="text-xs font-bold text-slate-900">
                      {pm.label}
                    </div>
                    <div className="text-[10px] text-slate-500">{pm.detail}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Summary & Place Order Footer */}
        {items.length > 0 && (
          <div className="border-t border-slate-200 bg-[#FAF8F5] px-5 py-4 space-y-3">
            <div className="space-y-1 text-xs text-slate-600">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-semibold text-slate-900">
                  {formatMoney(totals.subtotal)}
                </span>
              </div>
              {totals.discount > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Promo ({appliedOffer?.code})</span>
                  <span>−{formatMoney(totals.discount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>
                  {fulfillmentMode === "delivery"
                    ? "Delivery Fee"
                    : "Pickup / Counter Fee"}
                </span>
                <span className="font-semibold text-slate-900">
                  {totals.deliveryFee === 0
                    ? "FREE"
                    : formatMoney(totals.deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Estimated Tax (8.25%)</span>
                <span>{formatMoney(totals.tax)}</span>
              </div>
              {totals.tip > 0 && (
                <div className="flex justify-between">
                  <span>Tip ({tipPercent}%)</span>
                  <span>{formatMoney(totals.tip)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-extrabold text-slate-900">
                <span>Total</span>
                <span>{formatMoney(totals.total)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                onPlaceOrder({
                  fulfillmentMode,
                  paymentMethod,
                  customerName: customerName.trim() || "Guest Diner",
                  deliveryAddress:
                    fulfillmentMode === "delivery"
                      ? deliveryAddress.trim() || "Midtown Express Dropoff"
                      : `${fulfillmentMode.replace("_", " ").toUpperCase()} · ${store?.address ?? ""}`,
                  tipPercent,
                })
              }
              className="w-full rounded-xl bg-orange-600 py-3.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-orange-700 cursor-pointer"
            >
              Place Order &amp; Track Live · {formatMoney(totals.total)}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
