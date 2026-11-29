"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { usePersistentState } from "@/lib/food/usePersistentState";
import {
  BLOG_POSTS,
  BRANCHES,
  BRANDS,
  CATALOGS,
  CATEGORIES,
  INITIAL_ORDERS,
  OFFERS,
  PRODUCTS,
  STORES,
  STORE_MENUS,
} from "@/lib/food/mock-data";
import {
  calculateCartTotals,
  computeConfiguredProduct,
  formatMoney,
  getDefaultSelections,
  getNextOrderStatus,
} from "@/lib/food/pricing";
import type {
  Brand,
  BrandId,
  CartItem,
  FulfillmentMode,
  Offer,
  Order,
  OrderStatus,
  PaymentMethod,
  Product,
  SelectedOption,
} from "@/lib/food/types";
import { CartDrawer } from "./CartDrawer";
import { BrandMark, FoodArtwork } from "./FoodVisuals";
import { OrdersTracker } from "./OrdersTracker";
import { ProductCustomizerModal } from "./ProductCustomizerModal";
import { StoreWorkspace } from "./StoreWorkspace";

type AppView = "branches" | "store" | "deals" | "orders";

const STORAGE_CART_KEY = "cravehub_cart_v1";
const STORAGE_ORDERS_KEY = "cravehub_orders_v1";

function nowClockLabel(): string {
  return new Date().toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
  });
}

const NEXT_STAGE_LABELS: Record<
  OrderStatus,
  { label: string; detail: string; eta: number }
> = {
  confirmed: {
    label: "Order Confirmed",
    detail: "Order ticket printed at store kitchen",
    eta: 16,
  },
  preparing: {
    label: "Preparing in Kitchen",
    detail: "Grill & fryer stations actively preparing your order",
    eta: 11,
  },
  packing: {
    label: "Quality Check & Packed",
    detail: "Double-checked items and sealed thermal bag",
    eta: 7,
  },
  out_for_delivery: {
    label: "Out for Delivery / Ready",
    detail: "Courier picked up order and is heading your way",
    eta: 4,
  },
  delivered: {
    label: "Delivered",
    detail: "Order handed off successfully. Enjoy your meal!",
    eta: 0,
  },
};

const DEFAULT_BRANCH = BRANCHES[0]!;
const DEFAULT_STORE = STORES[0]!;
const DEFAULT_BRAND = BRANDS[0]!;

const EMPTY_CART: CartItem[] = [];

export function FoodOrderingApp() {
  const [activeView, setActiveView] = useState<AppView>("branches");
  const [selectedBranchId, setSelectedBranchId] = useState<string>(
    DEFAULT_BRANCH.id,
  );
  const [selectedStoreId, setSelectedStoreId] = useState<string>(
    DEFAULT_STORE.id,
  );
  const [brandFilter, setBrandFilter] = useState<BrandId | "all">("all");
  const [globalSearch, setGlobalSearch] = useState("");

  const [cart, setCart] = usePersistentState<CartItem[]>(
    STORAGE_CART_KEY,
    EMPTY_CART,
  );
  const [orders, setOrders] = usePersistentState<Order[]>(
    STORAGE_ORDERS_KEY,
    INITIAL_ORDERS,
  );
  const [appliedOffer, setAppliedOffer] = useState<Offer | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [customizingProduct, setCustomizingProduct] = useState<Product | null>(
    null,
  );
  const [highlightedOrderId, setHighlightedOrderId] = useState<string | null>(
    null,
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [pendingSwitchAdd, setPendingSwitchAdd] = useState<{
    product: Product;
    selectedOptions: SelectedOption[];
    quantity: number;
    specialInstructions: string;
  } | null>(null);

  function showToast(msg: string) {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 3200);
  }

  const brandMap = useMemo(() => {
    const map = new Map<BrandId, Brand>();
    for (const b of BRANDS) map.set(b.id, b);
    return map;
  }, []);

  const branchMap = useMemo(() => {
    const map = new Map(BRANCHES.map((b) => [b.id, b]));
    return map;
  }, []);

  const storeMap = useMemo(() => {
    const map = new Map(STORES.map((s) => [s.id, s]));
    return map;
  }, []);

  const selectedBranch =
    branchMap.get(selectedBranchId) ?? DEFAULT_BRANCH;

  const branchStores = useMemo(
    () => STORES.filter((s) => s.branchId === selectedBranch.id),
    [selectedBranch.id],
  );

  const filteredBranchStores = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    return branchStores.filter((store) => {
      if (brandFilter !== "all" && store.brandId !== brandFilter) return false;
      if (!q) return true;
      const brand = brandMap.get(store.brandId);
      const storeProds = PRODUCTS.filter((p) => p.storeId === store.id);
      const matchStore =
        store.name.toLowerCase().includes(q) ||
        (brand?.name.toLowerCase().includes(q) ?? false) ||
        (brand?.cuisine.toLowerCase().includes(q) ?? false);
      const matchProduct = storeProds.some((p) =>
        p.name.toLowerCase().includes(q),
      );
      return matchStore || matchProduct;
    });
  }, [branchStores, brandFilter, globalSearch, brandMap]);

  const activeStore =
    storeMap.get(selectedStoreId) ?? branchStores[0] ?? DEFAULT_STORE;
  const activeStoreBranch =
    branchMap.get(activeStore.branchId) ?? selectedBranch;
  const activeStoreBrand =
    brandMap.get(activeStore.brandId) ?? DEFAULT_BRAND;

  const activeStoreSiblingStores = useMemo(
    () => STORES.filter((s) => s.branchId === activeStore.branchId),
    [activeStore.branchId],
  );

  const activeStoreMenus = useMemo(
    () => STORE_MENUS.filter((m) => m.storeId === activeStore.id),
    [activeStore.id],
  );
  const activeStoreProducts = useMemo(
    () => PRODUCTS.filter((p) => p.storeId === activeStore.id),
    [activeStore.id],
  );
  const activeStoreCatalogs = useMemo(
    () => CATALOGS.filter((c) => c.storeId === activeStore.id),
    [activeStore.id],
  );
  const activeStoreOffers = useMemo(
    () => OFFERS.filter((o) => o.storeId === activeStore.id),
    [activeStore.id],
  );
  const activeStoreBlogs = useMemo(
    () => BLOG_POSTS.filter((b) => b.storeId === activeStore.id),
    [activeStore.id],
  );

  const branchFeaturedProducts = useMemo(() => {
    const storeIds = new Set(branchStores.map((s) => s.id));
    const q = globalSearch.trim().toLowerCase();
    return PRODUCTS.filter((p) => {
      if (!storeIds.has(p.storeId)) return false;
      const s = storeMap.get(p.storeId);
      if (brandFilter !== "all" && s?.brandId !== brandFilter) return false;
      if (q) {
        return (
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
        );
      }
      return Boolean(p.isBestseller);
    }).slice(0, 8);
  }, [branchStores, brandFilter, globalSearch, storeMap]);

  const cartStore = cart[0] ? storeMap.get(cart[0].storeId) ?? null : null;
  const cartBranch = cartStore
    ? branchMap.get(cartStore.branchId) ?? null
    : null;
  const cartBrand = cartStore ? brandMap.get(cartStore.brandId) ?? null : null;
  const cartStoreOffers = useMemo(
    () => (cartStore ? OFFERS.filter((o) => o.storeId === cartStore.id) : []),
    [cartStore],
  );

  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cart.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0,
  );
  const activeOrdersCount = orders.filter(
    (o) => o.status !== "delivered",
  ).length;

  function commitAddToCart(
    payload: {
      product: Product;
      selectedOptions: SelectedOption[];
      quantity: number;
      specialInstructions: string;
    },
    replaceExisting = false,
  ) {
    const prodStore = storeMap.get(payload.product.storeId);
    if (!prodStore) return;

    const { unitPrice, totalCalories } = computeConfiguredProduct(
      payload.product,
      payload.selectedOptions,
    );

    const optionSignature = payload.selectedOptions
      .map((o) => `${o.groupId}:${o.choiceId}`)
      .sort()
      .join("|");

    setCart((prev) => {
      const baseCart = replaceExisting ? [] : prev;
      const existingIdx = baseCart.findIndex(
        (item) =>
          item.productId === payload.product.id &&
          (item.specialInstructions ?? "") === payload.specialInstructions &&
          item.selectedOptions
            .map((o) => `${o.groupId}:${o.choiceId}`)
            .sort()
            .join("|") === optionSignature,
      );

      if (existingIdx !== -1) {
        return baseCart.map((item, idx) =>
          idx === existingIdx
            ? { ...item, quantity: item.quantity + payload.quantity }
            : item,
        );
      }

      const newItem: CartItem = {
        cartItemId: `ci-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        productId: payload.product.id,
        storeId: payload.product.storeId,
        branchId: prodStore.branchId,
        name: payload.product.name,
        visualKind: payload.product.visualKind,
        accentHex: payload.product.accentHex,
        basePrice: payload.product.basePrice,
        unitPrice,
        calories: totalCalories,
        quantity: payload.quantity,
        selectedOptions: payload.selectedOptions,
        specialInstructions: payload.specialInstructions || undefined,
      };
      return [...baseCart, newItem];
    });

    showToast(`Added ${payload.quantity}× ${payload.product.name} to cart`);
  }

  function handleAddToCartRequest(payload: {
    product: Product;
    selectedOptions: SelectedOption[];
    quantity: number;
    specialInstructions: string;
  }) {
    const firstCartItem = cart[0];
    if (firstCartItem && firstCartItem.storeId !== payload.product.storeId) {
      setPendingSwitchAdd(payload);
      return;
    }
    commitAddToCart(payload);
  }

  function handleQuickAdd(product: Product) {
    handleAddToCartRequest({
      product,
      selectedOptions: getDefaultSelections(product),
      quantity: 1,
      specialInstructions: "",
    });
  }

  function handleSelectBranch(branchId: string) {
    setSelectedBranchId(branchId);
    const firstInBranch = STORES.find((s) => s.branchId === branchId);
    if (firstInBranch) {
      setSelectedStoreId(firstInBranch.id);
    }
    setBrandFilter("all");
  }

  function handleEnterStore(storeId: string) {
    const st = storeMap.get(storeId);
    if (st) {
      setSelectedBranchId(st.branchId);
      setSelectedStoreId(st.id);
      setActiveView("store");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function handleApplyOffer(offer: Offer) {
    const firstCartItem = cart[0];
    if (firstCartItem && firstCartItem.storeId !== offer.storeId) {
      showToast(
        `Offer ${offer.code} applies to ${storeMap.get(offer.storeId)?.name ?? "that store"}. Clear or switch cart to use it.`,
      );
      return;
    }
    setAppliedOffer(offer);
    showToast(`Promo ${offer.code} (${offer.badgeText}) applied!`);
    if (cart.length > 0) {
      setIsCartOpen(true);
    }
  }

  function handleUpdateCartQuantity(cartItemId: string, delta: number) {
    setCart((prev) =>
      prev
        .map((item) =>
          item.cartItemId === cartItemId
            ? { ...item, quantity: item.quantity + delta }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  }

  function handlePlaceOrder(payload: {
    fulfillmentMode: FulfillmentMode;
    paymentMethod: PaymentMethod;
    customerName: string;
    deliveryAddress: string;
    tipPercent: number;
  }) {
    if (!cartStore || !cartBranch || !cartBrand || cart.length === 0) return;

    const totals = calculateCartTotals({
      items: cart,
      baseDeliveryFee: cartStore.deliveryFee,
      fulfillmentMode: payload.fulfillmentMode,
      offer: appliedOffer,
      tipPercent: payload.tipPercent,
    });

    const randomNum = Math.floor(10000 + Math.random() * 89999);
    const ticketSuffix = Math.floor(100 + Math.random() * 899);
    const pin = String(Math.floor(1000 + Math.random() * 8999));

    const newOrder: Order = {
      id: `ORD-${randomNum}`,
      ticketNumber: `#${cartBrand.shortName.slice(0, 3).toUpperCase()}-${ticketSuffix}`,
      branchId: cartBranch.id,
      branchName: cartBranch.name,
      storeId: cartStore.id,
      storeName: cartStore.name,
      brandId: cartBrand.id,
      brandName: cartBrand.name,
      items: cart,
      fulfillmentMode: payload.fulfillmentMode,
      paymentMethod: payload.paymentMethod,
      deliveryAddress: payload.deliveryAddress,
      customerName: payload.customerName,
      promoCode: totals.promoApplied ? appliedOffer?.code : undefined,
      subtotal: totals.subtotal,
      discount: totals.discount,
      deliveryFee: totals.deliveryFee,
      tax: totals.tax,
      tip: totals.tip,
      total: totals.total,
      status: "confirmed",
      etaMinutesRemaining: 16,
      courierName:
        payload.fulfillmentMode === "delivery" ? "Jordan M." : undefined,
      courierVehicle:
        payload.fulfillmentMode === "delivery"
          ? "Insulated E-Scooter #08"
          : undefined,
      pickupPin: pin,
      createdAt: "Just now",
      timeline: [
        {
          status: "confirmed",
          label: "Order Confirmed",
          detail: `Sent to ${cartStore.name} POS · ${payload.fulfillmentMode.replace("_", " ")}`,
          timestamp: nowClockLabel(),
        },
      ],
    };

    setOrders((prev) => [newOrder, ...prev]);
    setCart([]);
    setAppliedOffer(null);
    setIsCartOpen(false);
    setHighlightedOrderId(newOrder.id);
    setActiveView("orders");
    showToast(`Order ${newOrder.id} placed! Tracking live now.`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleAdvanceOrderStatus(orderId: string) {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order;
        const nextStatus = getNextOrderStatus(order.status);
        if (!nextStatus) return order;
        const meta = NEXT_STAGE_LABELS[nextStatus];
        return {
          ...order,
          status: nextStatus,
          etaMinutesRemaining: meta.eta,
          timeline: [
            ...order.timeline,
            {
              status: nextStatus,
              label: meta.label,
              detail: meta.detail,
              timestamp: nowClockLabel(),
            },
          ],
        };
      }),
    );
  }

  function handleReorder(order: Order) {
    const clonedItems = order.items.map((item, idx) => ({
      ...item,
      cartItemId: `reorder-${Date.now()}-${idx}`,
    }));
    setCart(clonedItems);
    setAppliedOffer(null);
    setSelectedBranchId(order.branchId);
    setSelectedStoreId(order.storeId);
    setIsCartOpen(true);
    showToast(`Loaded ${order.items.length} item(s) from ${order.id} into cart`);
  }

  const branchDeals = useMemo(() => {
    const ids = new Set(branchStores.map((s) => s.id));
    return {
      offers: OFFERS.filter((o) => ids.has(o.storeId)),
      catalogs: CATALOGS.filter((c) => ids.has(c.storeId)),
      blogs: BLOG_POSTS.filter((b) => ids.has(b.storeId)),
    };
  }, [branchStores]);

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-slate-900 flex flex-col">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-40 border-b border-[#EAE4DC] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          {/* Logo & Active Branch */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setActiveView("branches")}
              className="flex items-center gap-2.5 text-left cursor-pointer"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-red-600 text-lg font-black text-white shadow-sm">
                C
              </span>
              <div>
                <div className="text-base font-extrabold tracking-tight text-slate-900">
                  CraveHub
                </div>
                <div className="text-[11px] font-medium text-slate-500">
                  Multi-Branch Food &amp; QSR Network
                </div>
              </div>
            </button>

            <div className="hidden h-7 w-px bg-slate-200 md:block" />

            <div className="hidden items-center gap-1.5 rounded-xl bg-[#FAF8F5] px-2.5 py-1.5 ring-1 ring-[#EAE4DC] md:flex">
              <span className="text-xs">📍</span>
              <select
                aria-label="Select active branch"
                value={selectedBranch.id}
                onChange={(e) => handleSelectBranch(e.target.value)}
                className="bg-transparent text-xs font-bold text-slate-900 focus:outline-none cursor-pointer"
              >
                {BRANCHES.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.city} · {b.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Primary Navigation Tabs */}
          <nav className="flex items-center gap-1 rounded-xl bg-slate-100 p-1">
            {(
              [
                { id: "branches", label: "Branches & Stores" },
                { id: "store", label: activeStoreBrand.shortName + " Store" },
                { id: "deals", label: "Catalogs, Offers & Blogs" },
                {
                  id: "orders",
                  label: `My Orders${activeOrdersCount > 0 ? ` (${activeOrdersCount})` : ""}`,
                },
              ] as const
            ).map((nav) => {
              const active = activeView === nav.id;
              return (
                <button
                  key={nav.id}
                  type="button"
                  onClick={() => setActiveView(nav.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                    active
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {nav.label}
                </button>
              );
            })}
          </nav>

          {/* Cart Button */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="inline-flex items-center gap-2.5 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-orange-600 cursor-pointer"
            >
              <span>🛒 Cart</span>
              <span className="rounded-full bg-orange-500 px-2 py-0.5 text-[11px] font-extrabold text-white">
                {cartItemCount}
              </span>
              {cartSubtotal > 0 && (
                <span className="hidden text-white/90 sm:inline">
                  · {formatMoney(cartSubtotal)}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">
        {/* VIEW 1: BRANCHES -> STORES -> FEATURED MENUS */}
        {activeView === "branches" && (
          <div className="space-y-8">
            {/* Hero / Hierarchy Overview Banner */}
            <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#1A1614] via-[#2B1B14] to-[#7C2D12] p-6 text-white shadow-lg sm:p-8">
              <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                <div className="max-w-2xl space-y-2.5">
                  <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-amber-200">
                    <span>🔥 Unified Multi-Brand Ordering</span>
                    <span>·</span>
                    <span>{BRANCHES.length} Branches</span>
                    <span>·</span>
                    <span>{STORES.length} Stores</span>
                    <span>·</span>
                    <span>{PRODUCTS.length} Menu Items</span>
                  </div>
                  <h1 className="text-2xl font-black tracking-tight sm:text-4xl">
                    Branches, Flagship Brands &amp; Live Kitchen Ordering
                  </h1>
                  <p className="text-sm leading-relaxed text-white/80">
                    Choose a regional branch hub, explore McDonald&apos;s, KFC,
                    Domino&apos;s Pizza, Burger King, Taco Bell, Starbucks &amp;
                    Subway stores, browse menus, catalogs, offers &amp; food
                    blogs, customize combos, and track orders live.
                  </p>
                </div>

                <div className="w-full max-w-md space-y-2">
                  <label
                    htmlFor="global-food-search"
                    className="block text-xs font-semibold uppercase tracking-wider text-amber-200"
                  >
                    Search stores or cravings in {selectedBranch.city}
                  </label>
                  <input
                    id="global-food-search"
                    type="search"
                    value={globalSearch}
                    onChange={(e) => setGlobalSearch(e.target.value)}
                    placeholder="Search Big Mac, Zinger, Pizza, Baja Blast..."
                    className="w-full rounded-2xl border border-white/20 bg-white/95 px-4 py-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 shadow-sm focus:border-amber-400 focus:outline-none"
                  />
                </div>
              </div>
            </section>

            {/* Step 1: Select Branch Hub */}
            <section className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900">
                    1. Select Branch Hub
                  </h2>
                  <p className="text-xs text-slate-500">
                    Each branch hosts multiple restaurant brand stores, local
                    offers, and dedicated dispatch couriers.
                  </p>
                </div>
                <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-bold text-orange-800">
                  Active: {selectedBranch.name} ({selectedBranch.city})
                </span>
              </div>

              <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                {BRANCHES.map((branch) => {
                  const active = branch.id === selectedBranch.id;
                  const storeCount = STORES.filter(
                    (s) => s.branchId === branch.id,
                  ).length;
                  return (
                    <button
                      key={branch.id}
                      type="button"
                      onClick={() => handleSelectBranch(branch.id)}
                      className={`flex flex-col justify-between rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                        active
                          ? "border-orange-500 bg-white ring-2 ring-orange-500/20 shadow-md"
                          : "border-[#EAE4DC] bg-white hover:border-slate-300 hover:shadow-xs"
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-700">
                            {branch.city}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              active
                                ? "bg-orange-600 text-white"
                                : "bg-amber-50 text-amber-800"
                            }`}
                          >
                            {branch.badge}
                          </span>
                        </div>
                        <h3 className="mt-2.5 text-base font-extrabold text-slate-900">
                          {branch.name}
                        </h3>
                        <p className="mt-0.5 text-xs font-medium text-slate-500">
                          {branch.district} · {branch.operatingHours}
                        </p>
                        <p className="mt-2 line-clamp-2 text-xs text-slate-600">
                          {branch.summary}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-2.5 text-[11px] font-semibold text-slate-700">
                        <span>{storeCount} Stores</span>
                        <span>🛵 {branch.activeCouriers} couriers</span>
                        <span>~{branch.avgDispatchMins}m</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Step 2: Brand Filter + Stores Under Selected Branch */}
            <section className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900">
                    2. Stores Under {selectedBranch.name} (
                    {filteredBranchStores.length})
                  </h2>
                  <p className="text-xs text-slate-500">
                    Pick a store to open its menus, categories, catalogs,
                    offers, discounts, and blogs.
                  </p>
                </div>

                {/* Brand Filter Chips */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setBrandFilter("all")}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                      brandFilter === "all"
                        ? "bg-slate-900 text-white"
                        : "bg-white text-slate-700 ring-1 ring-[#EAE4DC] hover:bg-slate-100"
                    }`}
                  >
                    All Brands
                  </button>
                  {BRANDS.map((brand) => {
                    const hasStoreHere = branchStores.some(
                      (s) => s.brandId === brand.id,
                    );
                    if (!hasStoreHere) return null;
                    const active = brandFilter === brand.id;
                    return (
                      <button
                        key={brand.id}
                        type="button"
                        onClick={() => setBrandFilter(brand.id)}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                          active
                            ? "text-white shadow-xs"
                            : "bg-white text-slate-700 ring-1 ring-[#EAE4DC] hover:bg-slate-100"
                        }`}
                        style={
                          active
                            ? { backgroundColor: brand.accentColor }
                            : undefined
                        }
                      >
                        {brand.shortName}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {filteredBranchStores.map((store) => {
                  const brand = brandMap.get(store.brandId) ?? DEFAULT_BRAND;
                  const menuCount = STORE_MENUS.filter(
                    (m) => m.storeId === store.id,
                  ).length;
                  const productCount = PRODUCTS.filter(
                    (p) => p.storeId === store.id,
                  ).length;
                  const catalogCount = CATALOGS.filter(
                    (c) => c.storeId === store.id,
                  ).length;
                  const offerCount = OFFERS.filter(
                    (o) => o.storeId === store.id,
                  ).length;
                  const blogCount = BLOG_POSTS.filter(
                    (b) => b.storeId === store.id,
                  ).length;

                  return (
                    <article
                      key={store.id}
                      className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#EAE4DC] bg-white shadow-2xs transition-all hover:-translate-y-0.5 hover:shadow-md"
                    >
                      <div>
                        {/* Brand Strip */}
                        <div
                          className="flex items-center justify-between px-4 py-3 text-white"
                          style={{ backgroundColor: brand.accentColor }}
                        >
                          <span className="text-xs font-extrabold uppercase tracking-wider">
                            {brand.name} · {brand.badgeText}
                          </span>
                          <span className="rounded-full bg-black/25 px-2 py-0.5 text-[11px] font-bold">
                            ★ {store.rating.toFixed(1)} ({store.reviewCount})
                          </span>
                        </div>

                        <div className="p-4 space-y-3">
                          <div className="flex items-start gap-3">
                            <BrandMark brandId={brand.id} size={46} />
                            <div className="min-w-0 flex-1">
                              <h3 className="text-base font-extrabold text-slate-900 leading-snug">
                                {store.name}
                              </h3>
                              <p className="text-xs text-slate-500">
                                {brand.cuisine}
                              </p>
                            </div>
                          </div>

                          <p className="text-xs text-slate-600">
                            {store.kitchenNote}
                          </p>

                          <div className="flex flex-wrap gap-1.5 text-[11px] font-semibold">
                            <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-slate-700">
                              ⏱ {store.etaMins}
                            </span>
                            <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-slate-700">
                              {formatMoney(store.deliveryFee)} delivery
                            </span>
                            {store.featuredPromoCode && (
                              <span className="rounded-lg bg-amber-50 px-2.5 py-1 text-amber-800 ring-1 ring-amber-200">
                                🏷️ {store.featuredPromoCode}
                              </span>
                            )}
                          </div>

                          <div className="grid grid-cols-4 gap-1.5 border-t border-slate-100 pt-3 text-center text-[11px]">
                            <div className="rounded-lg bg-[#FAF8F5] py-1.5">
                              <div className="font-extrabold text-slate-900">
                                {menuCount}
                              </div>
                              <div className="text-slate-500">Menus</div>
                            </div>
                            <div className="rounded-lg bg-[#FAF8F5] py-1.5">
                              <div className="font-extrabold text-slate-900">
                                {productCount}
                              </div>
                              <div className="text-slate-500">Items</div>
                            </div>
                            <div className="rounded-lg bg-[#FAF8F5] py-1.5">
                              <div className="font-extrabold text-slate-900">
                                {catalogCount}
                              </div>
                              <div className="text-slate-500">Catalogs</div>
                            </div>
                            <div className="rounded-lg bg-[#FAF8F5] py-1.5">
                              <div className="font-extrabold text-slate-900">
                                {offerCount + blogCount}
                              </div>
                              <div className="text-slate-500">
                                Deals/Blogs
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="border-t border-slate-100 bg-[#FAF8F5] px-4 py-3">
                        <button
                          type="button"
                          onClick={() => handleEnterStore(store.id)}
                          className="w-full rounded-xl bg-slate-900 py-2.5 text-xs font-bold text-white transition-colors hover:bg-orange-600 cursor-pointer"
                        >
                          Enter Store · Menus, Catalogs &amp; Offers →
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>

            {/* Step 3: Trending / Searched Dishes Across Branch */}
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900">
                    {globalSearch.trim()
                      ? `Matching Dishes in ${selectedBranch.city}`
                      : `Trending Menu Picks in ${selectedBranch.city}`}
                  </h2>
                  <p className="text-xs text-slate-500">
                    Quick-add bestsellers straight from any store in{" "}
                    {selectedBranch.name}, or customize combos.
                  </p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {branchFeaturedProducts.map((product) => {
                  const st = storeMap.get(product.storeId);
                  const br = st ? brandMap.get(st.brandId) : undefined;
                  return (
                    <article
                      key={product.id}
                      className="flex flex-col justify-between rounded-2xl border border-[#EAE4DC] bg-white p-3.5 shadow-2xs"
                    >
                      <div>
                        <FoodArtwork
                          kind={product.visualKind}
                          accentHex={product.accentHex}
                        />
                        <div className="mt-2.5 flex items-center justify-between text-[11px] font-semibold text-slate-500">
                          <button
                            type="button"
                            onClick={() => handleEnterStore(product.storeId)}
                            className="truncate text-orange-700 hover:underline cursor-pointer"
                          >
                            {br?.shortName ?? "Store"} →
                          </button>
                          <span>★ {product.rating.toFixed(1)}</span>
                        </div>
                        <h3 className="mt-1 text-sm font-bold text-slate-900">
                          {product.name}
                        </h3>
                        <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                          {product.description}
                        </p>
                      </div>

                      <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5">
                        <span className="text-sm font-extrabold text-slate-900">
                          {formatMoney(product.basePrice)}
                        </span>
                        <div className="flex gap-1.5">
                          {product.optionGroups.length > 0 && (
                            <button
                              type="button"
                              onClick={() => setCustomizingProduct(product)}
                              className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                            >
                              Options
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleQuickAdd(product)}
                            className="rounded-lg bg-slate-900 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-orange-600 cursor-pointer"
                          >
                            + Add
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {/* VIEW 2: ACTIVE STORE WORKSPACE */}
        {activeView === "store" && (
          <StoreWorkspace
            key={activeStore.id}
            branch={activeStoreBranch}
            store={activeStore}
            brand={activeStoreBrand}
            siblingStores={activeStoreSiblingStores}
            allBrands={BRANDS}
            menus={activeStoreMenus}
            categories={CATEGORIES}
            products={activeStoreProducts}
            catalogs={activeStoreCatalogs}
            offers={activeStoreOffers}
            blogs={activeStoreBlogs}
            activePromoCode={appliedOffer?.code ?? null}
            onBackToBranch={() => setActiveView("branches")}
            onSwitchStore={(id) => setSelectedStoreId(id)}
            onQuickAddProduct={handleQuickAdd}
            onCustomizeProduct={(p) => setCustomizingProduct(p)}
            onApplyOfferCode={handleApplyOffer}
          />
        )}

        {/* VIEW 3: CROSS-BRANCH CATALOGS, OFFERS & BLOGS */}
        {activeView === "deals" && (
          <div className="space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
                  Catalogs, Offers &amp; Culinary Blogs · {selectedBranch.name}
                </h1>
                <p className="mt-1 text-sm text-slate-600">
                  Explore every store&apos;s promo codes, seasonal lookbooks,
                  and behind-the-kitchen stories in {selectedBranch.city}.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveView("branches")}
                className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-orange-600 cursor-pointer"
              >
                ← Back to Stores
              </button>
            </div>

            {/* Offers Grid */}
            <section className="space-y-3">
              <h2 className="text-lg font-extrabold text-slate-900">
                Active Store Offers &amp; Promo Codes (
                {branchDeals.offers.length})
              </h2>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {branchDeals.offers.map((offer) => {
                  const st = storeMap.get(offer.storeId);
                  return (
                    <div
                      key={offer.id}
                      className="flex flex-col justify-between rounded-2xl border border-[#EAE4DC] bg-white p-4 shadow-2xs"
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <span
                            className="rounded-full px-2.5 py-0.5 text-[11px] font-extrabold text-white"
                            style={{ backgroundColor: offer.highlightColor }}
                          >
                            {offer.badgeText}
                          </span>
                          <span className="text-[11px] font-medium text-slate-500">
                            {offer.validUntil}
                          </span>
                        </div>
                        <div className="mt-2 text-xs font-bold text-orange-700">
                          {st?.name}
                        </div>
                        <h3 className="mt-0.5 text-base font-bold text-slate-900">
                          {offer.title}
                        </h3>
                        <p className="mt-1 text-xs text-slate-600">
                          {offer.description}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                        <span className="font-mono text-xs font-bold text-slate-900">
                          {offer.code}
                        </span>
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleEnterStore(offer.storeId)}
                            className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                          >
                            Visit Store
                          </button>
                          <button
                            type="button"
                            onClick={() => handleApplyOffer(offer)}
                            className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-orange-600 cursor-pointer"
                          >
                            Apply
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Catalogs */}
            <section className="space-y-3">
              <h2 className="text-lg font-extrabold text-slate-900">
                Brand &amp; Store Catalogs ({branchDeals.catalogs.length})
              </h2>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {branchDeals.catalogs.map((cat) => {
                  const st = storeMap.get(cat.storeId);
                  return (
                    <div
                      key={cat.id}
                      className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#EAE4DC] bg-white shadow-2xs"
                    >
                      <div>
                        <div
                          className="p-4 text-white"
                          style={{ backgroundColor: cat.highlightColor }}
                        >
                          <div className="text-[11px] font-bold uppercase tracking-wide text-white/80">
                            {cat.seasonTag} · {st?.name}
                          </div>
                          <h3 className="mt-1 text-base font-extrabold">
                            {cat.title}
                          </h3>
                        </div>
                        <div className="p-4 space-y-2">
                          <p className="text-xs text-slate-600">{cat.summary}</p>
                          <div className="text-[11px] font-bold text-amber-800">
                            {cat.bundleDiscountLabel}
                          </div>
                        </div>
                      </div>
                      <div className="border-t border-slate-100 bg-slate-50 px-4 py-3">
                        <button
                          type="button"
                          onClick={() => handleEnterStore(cat.storeId)}
                          className="text-xs font-bold text-slate-900 hover:text-orange-600 cursor-pointer"
                        >
                          Open Catalog in Store →
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Blogs */}
            <section className="space-y-3">
              <h2 className="text-lg font-extrabold text-slate-900">
                Kitchen Blogs &amp; Brand Stories ({branchDeals.blogs.length})
              </h2>
              <div className="grid gap-4 md:grid-cols-2">
                {branchDeals.blogs.map((post) => {
                  const st = storeMap.get(post.storeId);
                  return (
                    <div
                      key={post.id}
                      className="flex flex-col justify-between rounded-2xl border border-[#EAE4DC] bg-white p-5 shadow-2xs"
                    >
                      <div>
                        <div className="flex items-center justify-between text-xs text-slate-500">
                          <span className="font-bold text-orange-700">
                            {st?.name}
                          </span>
                          <span>
                            {post.publishedAt} · {post.readTimeMins} min read
                          </span>
                        </div>
                        <h3 className="mt-1.5 text-base font-extrabold text-slate-900">
                          {post.title}
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                          {post.excerpt}
                        </p>
                      </div>
                      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                        <span className="text-xs text-slate-500">
                          {post.author}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleEnterStore(post.storeId)}
                          className="text-xs font-bold text-slate-900 hover:text-orange-600 cursor-pointer"
                        >
                          Read in Store →
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {/* VIEW 4: MY ORDERS TRACKING */}
        {activeView === "orders" && (
          <OrdersTracker
            orders={orders}
            highlightedOrderId={highlightedOrderId}
            onAdvanceOrderStatus={handleAdvanceOrderStatus}
            onReorder={handleReorder}
            onBrowseStores={() => setActiveView("branches")}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-[#EAE4DC] bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 text-xs text-slate-500 sm:px-6">
          <span>
            CraveHub · Multi-Branch Food Ordering Platform (Next.js SSR +
            Docker)
          </span>
          <div className="flex items-center gap-4">
            <Link href="/system" className="hover:text-slate-900">
              System Diagnostics
            </Link>
            <a
              href="/api/health"
              target="_blank"
              rel="noreferrer"
              className="hover:text-slate-900"
            >
              /api/health
            </a>
            <a
              href="/api/xml"
              target="_blank"
              rel="noreferrer"
              className="hover:text-slate-900"
            >
              /api/xml
            </a>
          </div>
        </div>
      </footer>

      {/* Product Customization Modal */}
      {customizingProduct && (
        <ProductCustomizerModal
          product={customizingProduct}
          storeName={
            storeMap.get(customizingProduct.storeId)?.name ?? "Store Kitchen"
          }
          onClose={() => setCustomizingProduct(null)}
          onAddToCart={(payload) => {
            setCustomizingProduct(null);
            handleAddToCartRequest(payload);
          }}
        />
      )}

      {/* Cart Switch Store Confirmation Modal */}
      {pendingSwitchAdd && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-extrabold text-slate-900">
              Start a new store cart?
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Your cart currently has items from{" "}
              <strong>{cartStore?.name ?? "another store"}</strong>. Adding{" "}
              <strong>{pendingSwitchAdd.product.name}</strong> from{" "}
              <strong>
                {storeMap.get(pendingSwitchAdd.product.storeId)?.name}
              </strong>{" "}
              will replace your current cart.
            </p>
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setPendingSwitchAdd(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                Keep Current Cart
              </button>
              <button
                type="button"
                onClick={() => {
                  const next = pendingSwitchAdd;
                  setAppliedOffer(null);
                  setPendingSwitchAdd(null);
                  commitAddToCart(next, true);
                }}
                className="rounded-xl bg-orange-600 px-4 py-2 text-xs font-bold text-white hover:bg-orange-700 cursor-pointer"
              >
                Replace Cart &amp; Add
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cart & Checkout Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        items={cart}
        store={cartStore}
        branch={cartBranch}
        brand={cartBrand}
        storeOffers={cartStoreOffers}
        appliedOffer={appliedOffer}
        onClose={() => setIsCartOpen(false)}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={(id) =>
          setCart((prev) => prev.filter((item) => item.cartItemId !== id))
        }
        onClearCart={() => {
          setCart([]);
          setAppliedOffer(null);
        }}
        onSelectOffer={setAppliedOffer}
        onPlaceOrder={handlePlaceOrder}
      />

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-2xl bg-slate-900 px-4 py-3 text-xs font-semibold text-white shadow-xl">
          <span className="text-emerald-400">✓</span>
          <span>{toastMessage}</span>
          {cartItemCount > 0 && !isCartOpen && (
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="rounded-lg bg-orange-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-orange-500 cursor-pointer"
            >
              View Cart
            </button>
          )}
        </div>
      )}
    </div>
  );
}
