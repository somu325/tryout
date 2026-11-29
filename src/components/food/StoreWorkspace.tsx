"use client";

import { useMemo, useState } from "react";
import { formatMoney } from "@/lib/food/pricing";
import type {
  BlogPost,
  Branch,
  Brand,
  Catalog,
  Category,
  CategoryId,
  Offer,
  Product,
  Store,
  StoreMenu,
} from "@/lib/food/types";
import { BrandMark, FoodArtwork } from "./FoodVisuals";

export type StoreTab = "menus" | "catalogs" | "offers" | "blogs" | "info";

interface StoreWorkspaceProps {
  branch: Branch;
  store: Store;
  brand: Brand;
  siblingStores: Store[];
  allBrands: Brand[];
  menus: StoreMenu[];
  categories: Category[];
  products: Product[];
  catalogs: Catalog[];
  offers: Offer[];
  blogs: BlogPost[];
  activePromoCode: string | null;
  onBackToBranch: () => void;
  onSwitchStore: (storeId: string) => void;
  onQuickAddProduct: (product: Product) => void;
  onCustomizeProduct: (product: Product) => void;
  onApplyOfferCode: (offer: Offer) => void;
}

export function StoreWorkspace({
  branch,
  store,
  brand,
  siblingStores,
  allBrands,
  menus,
  categories,
  products,
  catalogs,
  offers,
  blogs,
  activePromoCode,
  onBackToBranch,
  onSwitchStore,
  onQuickAddProduct,
  onCustomizeProduct,
  onApplyOfferCode,
}: StoreWorkspaceProps) {
  const defaultMenu = menus.find((m) => m.isDefault) ?? menus[0];
  const [activeTab, setActiveTab] = useState<StoreTab>("menus");
  const [selectedMenuId, setSelectedMenuId] = useState<string>("all");
  const [selectedCategoryId, setSelectedCategoryId] = useState<
    CategoryId | "all"
  >("all");
  const [productQuery, setProductQuery] = useState("");
  const [onlyBestsellers, setOnlyBestsellers] = useState(false);
  const [onlyVeg, setOnlyVeg] = useState(false);
  const [onlySpicy, setOnlySpicy] = useState(false);
  const [selectedBlog, setSelectedBlog] = useState<BlogPost | null>(null);
  const [selectedCatalog, setSelectedCatalog] = useState<Catalog | null>(null);
  const [copiedOfferId, setCopiedOfferId] = useState<string | null>(null);

  const brandMap = useMemo(() => {
    const map = new Map<string, Brand>();
    for (const b of allBrands) map.set(b.id, b);
    return map;
  }, [allBrands]);

  const productMap = useMemo(() => {
    const map = new Map<string, Product>();
    for (const p of products) map.set(p.id, p);
    return map;
  }, [products]);

  const availableCategories = useMemo(() => {
    const usedIds = new Set(products.map((p) => p.categoryId));
    return categories.filter((c) => usedIds.has(c.id));
  }, [categories, products]);

  const filteredProducts = useMemo(() => {
    const q = productQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (selectedMenuId !== "all" && p.menuId !== selectedMenuId) return false;
      if (selectedCategoryId !== "all" && p.categoryId !== selectedCategoryId) {
        return false;
      }
      if (onlyBestsellers && !p.isBestseller) return false;
      if (onlyVeg && !p.isVeg) return false;
      if (onlySpicy && !p.isSpicy) return false;
      if (q) {
        const hay = `${p.name} ${p.description} ${p.tags.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    products,
    selectedMenuId,
    selectedCategoryId,
    onlyBestsellers,
    onlyVeg,
    onlySpicy,
    productQuery,
  ]);

  function handleCopyOffer(offer: Offer) {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(offer.code).catch(() => {});
    }
    setCopiedOfferId(offer.id);
    setTimeout(() => setCopiedOfferId(null), 2000);
  }

  return (
    <div className="space-y-6">
      {/* Breadcrumb & quick sibling store switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <button
            type="button"
            onClick={onBackToBranch}
            className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 font-medium text-slate-700 ring-1 ring-slate-200 transition-colors hover:bg-slate-50 cursor-pointer"
          >
            ← All Stores in {branch.city}
          </button>
          <span className="text-slate-400">/</span>
          <span className="font-medium text-slate-600">{branch.name}</span>
          <span className="text-slate-400">/</span>
          <span className="font-semibold text-slate-900">{brand.name}</span>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <span className="text-xs font-medium text-slate-500 whitespace-nowrap">
            Switch store in branch:
          </span>
          {siblingStores.map((sib) => {
            const sibBrand = brandMap.get(sib.brandId);
            const active = sib.id === store.id;
            return (
              <button
                key={sib.id}
                type="button"
                onClick={() => onSwitchStore(sib.id)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                  active
                    ? "bg-slate-900 text-white shadow-xs"
                    : "bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-100"
                }`}
              >
                {sibBrand?.shortName ?? sib.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Store Hero Banner */}
      <section
        className="relative overflow-hidden rounded-2xl p-6 text-white shadow-md"
        style={{
          background: `linear-gradient(125deg, ${brand.accentColor} 0%, #1E1B18 100%)`,
        }}
      >
        <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <BrandMark brandId={brand.id} size={60} />
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide backdrop-blur-xs">
                  {store.storeCode}
                </span>
                <span className="rounded-full bg-emerald-400/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-100">
                  ● Open · {store.openHours}
                </span>
                {store.supportsDriveThru && (
                  <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-medium">
                    Drive-Thru
                  </span>
                )}
                {store.supportsDineIn && (
                  <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-medium">
                    Dine-In
                  </span>
                )}
              </div>
              <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                {store.name}
              </h1>
              <p className="text-sm text-white/85">
                {brand.tagline} · {store.address}
              </p>
              <p className="text-xs text-white/75">{store.kitchenNote}</p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 rounded-xl bg-black/25 p-3.5 text-center backdrop-blur-xs sm:min-w-[300px]">
            <div>
              <div className="text-lg font-bold">
                ★ {store.rating.toFixed(1)}
              </div>
              <div className="text-[11px] text-white/75">
                {store.reviewCount.toLocaleString()} reviews
              </div>
            </div>
            <div className="border-x border-white/15 px-2">
              <div className="text-lg font-bold">{store.etaMins}</div>
              <div className="text-[11px] text-white/75">Est. Arrival</div>
            </div>
            <div>
              <div className="text-lg font-bold">
                {formatMoney(store.deliveryFee)}
              </div>
              <div className="text-[11px] text-white/75">
                Min {formatMoney(store.minOrder)}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Store Sub-Navigation Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EAE4DC] bg-white p-2 shadow-2xs">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              {
                id: "menus",
                label: `Menus & Products (${products.length})`,
              },
              {
                id: "catalogs",
                label: `Catalogs (${catalogs.length})`,
              },
              {
                id: "offers",
                label: `Offers & Discounts (${offers.length})`,
              },
              {
                id: "blogs",
                label: `Blogs & Stories (${blogs.length})`,
              },
              {
                id: "info",
                label: "Store & Branch Details",
              },
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-xl px-4 py-2 text-sm font-semibold transition-all cursor-pointer ${
                  active
                    ? "bg-slate-900 text-white shadow-xs"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {offers[0] && (
          <button
            type="button"
            onClick={() => {
              const firstOffer = offers[0];
              if (firstOffer) onApplyOfferCode(firstOffer);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-amber-50 px-3.5 py-2 text-xs font-bold text-amber-900 ring-1 ring-amber-300/70 transition-colors hover:bg-amber-100 cursor-pointer"
          >
            <span>🏷️ Promo {offers[0].code}</span>
            <span className="rounded bg-amber-200/80 px-1.5 py-0.5 text-[10px]">
              {activePromoCode === offers[0].code ? "Applied ✓" : "Apply"}
            </span>
          </button>
        )}
      </div>

      {/* TAB 1: MENUS & PRODUCTS */}
      {activeTab === "menus" && (
        <div className="space-y-5">
          {/* Menu Selector Cards */}
          <div className="grid gap-3 md:grid-cols-3">
            <button
              type="button"
              onClick={() => setSelectedMenuId("all")}
              className={`rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                selectedMenuId === "all"
                  ? "border-orange-500 bg-orange-50/70 shadow-xs"
                  : "border-[#EAE4DC] bg-white hover:border-slate-300"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-slate-900">
                  All Store Menus
                </span>
                <span className="rounded-full bg-slate-900 px-2 py-0.5 text-[11px] font-semibold text-white">
                  {products.length} items
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-600">
                Browse every menu available at {store.name}
                {defaultMenu ? ` · Default: ${defaultMenu.name}` : ""}.
              </p>
            </button>

            {menus.map((menu) => {
              const count = products.filter((p) => p.menuId === menu.id).length;
              const active = selectedMenuId === menu.id;
              return (
                <button
                  key={menu.id}
                  type="button"
                  onClick={() => setSelectedMenuId(menu.id)}
                  className={`rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                    active
                      ? "border-orange-500 bg-orange-50/70 shadow-xs"
                      : "border-[#EAE4DC] bg-white hover:border-slate-300"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-slate-900">
                      {menu.name}
                    </span>
                    <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                      {count} items
                    </span>
                  </div>
                  <div className="mt-0.5 text-[11px] font-semibold text-orange-700">
                    {menu.scheduleLabel} · {menu.timeWindow}
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-600">
                    {menu.description}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Categories + Search + Quick Filters */}
          <div className="flex flex-col gap-3 rounded-2xl border border-[#EAE4DC] bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedCategoryId("all")}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    selectedCategoryId === "all"
                      ? "bg-slate-900 text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  All Categories
                </button>
                {availableCategories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategoryId(cat.id)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      selectedCategoryId === cat.id
                        ? "bg-slate-900 text-white"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>

              <input
                type="search"
                value={productQuery}
                onChange={(e) => setProductQuery(e.target.value)}
                placeholder="Search menu items..."
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-orange-500 focus:outline-none sm:w-64"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 text-xs">
              <span className="font-medium text-slate-500">Quick filters:</span>
              <button
                type="button"
                onClick={() => setOnlyBestsellers((v) => !v)}
                className={`rounded-full px-3 py-1 font-semibold transition-colors cursor-pointer ${
                  onlyBestsellers
                    ? "bg-amber-500 text-white"
                    : "bg-amber-50 text-amber-800 hover:bg-amber-100"
                }`}
              >
                ★ Bestsellers
              </button>
              <button
                type="button"
                onClick={() => setOnlyVeg((v) => !v)}
                className={`rounded-full px-3 py-1 font-semibold transition-colors cursor-pointer ${
                  onlyVeg
                    ? "bg-emerald-600 text-white"
                    : "bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                }`}
              >
                🌿 Vegetarian
              </button>
              <button
                type="button"
                onClick={() => setOnlySpicy((v) => !v)}
                className={`rounded-full px-3 py-1 font-semibold transition-colors cursor-pointer ${
                  onlySpicy
                    ? "bg-rose-600 text-white"
                    : "bg-rose-50 text-rose-800 hover:bg-rose-100"
                }`}
              >
                🌶️ Spicy
              </button>
            </div>
          </div>

          {/* Product Grid */}
          {filteredProducts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
              <p className="text-sm font-semibold text-slate-800">
                No menu items match those filters.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedMenuId("all");
                  setSelectedCategoryId("all");
                  setOnlyBestsellers(false);
                  setOnlyVeg(false);
                  setOnlySpicy(false);
                  setProductQuery("");
                }}
                className="mt-3 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                Reset Menu Filters
              </button>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredProducts.map((product) => {
                const menuObj = menus.find((m) => m.id === product.menuId);
                return (
                  <article
                    key={product.id}
                    className="group flex flex-col justify-between rounded-2xl border border-[#EAE4DC] bg-white p-4 shadow-2xs transition-all hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <div>
                      <div className="relative">
                        <FoodArtwork
                          kind={product.visualKind}
                          accentHex={product.accentHex}
                        />
                        <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
                          {product.isBestseller && (
                            <span className="rounded-full bg-slate-900/90 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                              Bestseller
                            </span>
                          )}
                          {product.isNew && (
                            <span className="rounded-full bg-orange-600 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                              New
                            </span>
                          )}
                          {product.isSpicy && (
                            <span className="rounded-full bg-rose-600 px-2 py-0.5 text-[10px] font-bold text-white">
                              🌶️ Spicy
                            </span>
                          )}
                          {product.isVeg && (
                            <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white">
                              Veg
                            </span>
                          )}
                        </div>
                        <span className="absolute right-2.5 bottom-2.5 rounded-full bg-white/95 px-2 py-0.5 text-[11px] font-bold text-slate-800 shadow-xs">
                          ★ {product.rating.toFixed(1)}
                        </span>
                      </div>

                      <div className="mt-3 flex items-center justify-between gap-2 text-[11px] font-medium text-slate-500">
                        <span>{menuObj?.name ?? "Store Menu"}</span>
                        <span>
                          {product.calories} kcal · {product.prepMins}m
                        </span>
                      </div>

                      <h3 className="mt-1 text-base font-bold text-slate-900">
                        {product.name}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600">
                        {product.description}
                      </p>

                      <div className="mt-2.5 flex flex-wrap gap-1">
                        {product.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                      <div>
                        <span className="text-lg font-extrabold text-slate-900">
                          {formatMoney(product.basePrice)}
                        </span>
                        {product.originalPrice && (
                          <span className="ml-1.5 text-xs text-slate-400 line-through">
                            {formatMoney(product.originalPrice)}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5">
                        {product.optionGroups.length > 0 && (
                          <button
                            type="button"
                            onClick={() => onCustomizeProduct(product)}
                            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 cursor-pointer"
                          >
                            Customize
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onQuickAddProduct(product)}
                          className="rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-orange-600 cursor-pointer"
                        >
                          + Add
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: CATALOGS */}
      {activeTab === "catalogs" && (
        <div className="space-y-5">
          <div className="grid gap-5 md:grid-cols-2">
            {catalogs.map((catalog) => {
              const featured = catalog.featuredProductIds
                .map((id) => productMap.get(id))
                .filter((p): p is Product => Boolean(p));

              return (
                <div
                  key={catalog.id}
                  className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#EAE4DC] bg-white shadow-2xs"
                >
                  <div>
                    <div
                      className="p-5 text-white"
                      style={{
                        background: `linear-gradient(135deg, ${catalog.highlightColor}, #1E293B)`,
                      }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full bg-white/20 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wide">
                          {catalog.seasonTag}
                        </span>
                        <span className="rounded-full bg-amber-300 px-2.5 py-0.5 text-[11px] font-bold text-slate-950">
                          {catalog.bundleDiscountLabel}
                        </span>
                      </div>
                      <h3 className="mt-3 text-xl font-extrabold">
                        {catalog.title}
                      </h3>
                      <p className="mt-1 text-sm text-white/85">
                        {catalog.subtitle}
                      </p>
                    </div>

                    <div className="space-y-4 p-5">
                      <p className="text-sm text-slate-600">{catalog.summary}</p>
                      <ul className="space-y-1.5 text-xs text-slate-700">
                        {catalog.highlights.map((h) => (
                          <li key={h} className="flex items-start gap-2">
                            <span className="font-bold text-emerald-600">✓</span>
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="border-t border-slate-100 pt-3">
                        <div className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">
                          Featured in this Catalog ({featured.length})
                        </div>
                        <div className="space-y-2">
                          {featured.map((item) => (
                            <div
                              key={item.id}
                              className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 p-2.5"
                            >
                              <div className="flex items-center gap-3">
                                <FoodArtwork
                                  kind={item.visualKind}
                                  accentHex={item.accentHex}
                                  compact
                                />
                                <div>
                                  <div className="text-xs font-bold text-slate-900">
                                    {item.name}
                                  </div>
                                  <div className="text-[11px] text-slate-500">
                                    {formatMoney(item.basePrice)} · {item.calories}{" "}
                                    kcal
                                  </div>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => onQuickAddProduct(item)}
                                className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-orange-600 cursor-pointer"
                              >
                                + Add
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-5 py-3">
                    <button
                      type="button"
                      onClick={() => setSelectedCatalog(catalog)}
                      className="text-xs font-bold text-slate-700 hover:text-slate-900 cursor-pointer"
                    >
                      Open Catalog Sheet →
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        featured.forEach((p) => onQuickAddProduct(p));
                      }}
                      className="rounded-xl bg-orange-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-orange-700 cursor-pointer"
                    >
                      Add All {featured.length} Featured
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: OFFERS & DISCOUNTS */}
      {activeTab === "offers" && (
        <div className="grid gap-4 md:grid-cols-2">
          {offers.map((offer) => {
            const isApplied = activePromoCode === offer.code;
            const isCopied = copiedOfferId === offer.id;
            return (
              <div
                key={offer.id}
                className="flex flex-col justify-between rounded-2xl border border-[#EAE4DC] bg-white p-5 shadow-2xs"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="rounded-full px-3 py-1 text-xs font-extrabold text-white"
                      style={{ backgroundColor: offer.highlightColor }}
                    >
                      {offer.badgeText}
                    </span>
                    <span className="text-xs font-medium text-slate-500">
                      {offer.validUntil}
                    </span>
                  </div>

                  <h3 className="mt-3 text-lg font-bold text-slate-900">
                    {offer.title}
                  </h3>
                  <p className="mt-1 text-sm text-slate-600">
                    {offer.description}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-slate-600">
                    <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-medium">
                      Min order: {formatMoney(offer.minOrder)}
                    </span>
                    {offer.maxDiscount && (
                      <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-medium">
                        Max savings: {formatMoney(offer.maxDiscount)}
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-slate-200 pt-4">
                  <button
                    type="button"
                    onClick={() => handleCopyOffer(offer)}
                    className="inline-flex items-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3.5 py-2 font-mono text-xs font-bold text-slate-900 hover:bg-slate-100 cursor-pointer"
                  >
                    <span>{offer.code}</span>
                    <span className="font-sans text-[11px] font-medium text-slate-500">
                      {isCopied ? "Copied!" : "Copy"}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onApplyOfferCode(offer)}
                    className={`rounded-xl px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                      isApplied
                        ? "bg-emerald-600 text-white"
                        : "bg-slate-900 text-white hover:bg-orange-600"
                    }`}
                  >
                    {isApplied ? "Applied to Cart ✓" : "Apply to Cart"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 4: BLOGS & STORIES */}
      {activeTab === "blogs" && (
        <div className="grid gap-5 md:grid-cols-2">
          {blogs.map((post) => {
            const related = post.relatedProductIds
              .map((id) => productMap.get(id))
              .filter((p): p is Product => Boolean(p));

            return (
              <article
                key={post.id}
                className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#EAE4DC] bg-white shadow-2xs"
              >
                <div>
                  <div
                    className="p-5 text-white"
                    style={{
                      background: `linear-gradient(120deg, ${post.gradientFrom}, ${post.gradientTo})`,
                    }}
                  >
                    <div className="flex items-center justify-between text-xs font-semibold text-white/90">
                      <span className="rounded-full bg-white/20 px-2.5 py-0.5">
                        {post.categoryTag}
                      </span>
                      <span>
                        {post.publishedAt} · {post.readTimeMins} min read
                      </span>
                    </div>
                    <h3 className="mt-3 text-lg font-extrabold leading-snug">
                      {post.title}
                    </h3>
                  </div>

                  <div className="space-y-3 p-5">
                    <p className="text-sm leading-relaxed text-slate-600">
                      {post.excerpt}
                    </p>
                    <div className="text-xs font-medium text-slate-500">
                      By <strong className="text-slate-800">{post.author}</strong>{" "}
                      · {post.authorRole}
                    </div>

                    {related.length > 0 && (
                      <div className="border-t border-slate-100 pt-3">
                        <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                          Featured Dishes in Story
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {related.map((prod) => (
                            <button
                              key={prod.id}
                              type="button"
                              onClick={() => onCustomizeProduct(prod)}
                              className="inline-flex items-center gap-1.5 rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-900 ring-1 ring-orange-200 hover:bg-orange-100 cursor-pointer"
                            >
                              <span>{prod.name}</span>
                              <span className="font-bold">
                                {formatMoney(prod.basePrice)}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="border-t border-slate-100 bg-slate-50 px-5 py-3">
                  <button
                    type="button"
                    onClick={() => setSelectedBlog(post)}
                    className="text-xs font-bold text-slate-900 hover:text-orange-600 cursor-pointer"
                  >
                    Read Full Culinary Story →
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* TAB 5: STORE & BRANCH DETAILS */}
      {activeTab === "info" && (
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="rounded-2xl border border-[#EAE4DC] bg-white p-5 space-y-3">
            <h3 className="text-base font-bold text-slate-900">
              Store Operations · {store.storeCode}
            </h3>
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-xl bg-slate-50 p-3">
                <dt className="text-xs text-slate-500">Branch Hub</dt>
                <dd className="font-semibold text-slate-900">{branch.name}</dd>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <dt className="text-xs text-slate-500">Cuisine & Brand</dt>
                <dd className="font-semibold text-slate-900">{brand.name}</dd>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <dt className="text-xs text-slate-500">Kitchen Hours</dt>
                <dd className="font-semibold text-slate-900">
                  {store.openHours}
                </dd>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <dt className="text-xs text-slate-500">Service Channels</dt>
                <dd className="font-semibold text-slate-900">
                  Delivery · Pickup
                  {store.supportsDriveThru ? " · Drive-Thru" : ""}
                  {store.supportsDineIn ? " · Dine-In" : ""}
                </dd>
              </div>
            </dl>
            <p className="text-xs leading-relaxed text-slate-600">
              Address: {store.address}. {store.kitchenNote}
            </p>
          </div>

          <div className="rounded-2xl border border-[#EAE4DC] bg-white p-5 space-y-3">
            <h3 className="text-base font-bold text-slate-900">
              Parent Branch Hub · {branch.city}
            </h3>
            <p className="text-sm text-slate-600">{branch.summary}</p>
            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="rounded-xl bg-orange-50 p-3">
                <div className="text-lg font-extrabold text-orange-700">
                  {siblingStores.length}
                </div>
                <div className="text-[11px] font-medium text-orange-900">
                  Active Stores
                </div>
              </div>
              <div className="rounded-xl bg-emerald-50 p-3">
                <div className="text-lg font-extrabold text-emerald-700">
                  {branch.activeCouriers}
                </div>
                <div className="text-[11px] font-medium text-emerald-900">
                  Live Couriers
                </div>
              </div>
              <div className="rounded-xl bg-slate-100 p-3">
                <div className="text-lg font-extrabold text-slate-900">
                  {branch.deliveryRadiusKm} km
                </div>
                <div className="text-[11px] font-medium text-slate-600">
                  Delivery Radius
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Blog Reader Modal */}
      {selectedBlog && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[88vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div
              className="p-6 text-white"
              style={{
                background: `linear-gradient(120deg, ${selectedBlog.gradientFrom}, ${selectedBlog.gradientTo})`,
              }}
            >
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-white/20 px-3 py-0.5 text-xs font-semibold">
                  {selectedBlog.categoryTag}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedBlog(null)}
                  className="rounded-lg bg-black/20 px-2.5 py-1 text-sm font-bold text-white hover:bg-black/40 cursor-pointer"
                >
                  ✕
                </button>
              </div>
              <h2 className="mt-3 text-xl font-extrabold">
                {selectedBlog.title}
              </h2>
              <p className="mt-1 text-xs text-white/85">
                {selectedBlog.author} · {selectedBlog.authorRole} ·{" "}
                {selectedBlog.publishedAt}
              </p>
            </div>
            <div className="space-y-4 p-6">
              {selectedBlog.contentParagraphs.map((para, idx) => (
                <p
                  key={idx}
                  className="text-sm leading-relaxed text-slate-700"
                >
                  {para}
                </p>
              ))}
              <div className="border-t border-slate-100 pt-4">
                <div className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">
                  Order Featured Dishes
                </div>
                <div className="flex flex-wrap gap-2">
                  {selectedBlog.relatedProductIds
                    .map((id) => productMap.get(id))
                    .filter((p): p is Product => Boolean(p))
                    .map((prod) => (
                      <button
                        key={prod.id}
                        type="button"
                        onClick={() => {
                          setSelectedBlog(null);
                          onCustomizeProduct(prod);
                        }}
                        className="rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-orange-600 cursor-pointer"
                      >
                        + {prod.name} ({formatMoney(prod.basePrice)})
                      </button>
                    ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Catalog Sheet Modal */}
      {selectedCatalog && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[88vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div
              className="p-6 text-white"
              style={{
                background: `linear-gradient(135deg, ${selectedCatalog.highlightColor}, #0F172A)`,
              }}
            >
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-white/20 px-3 py-0.5 text-xs font-semibold">
                  {selectedCatalog.seasonTag}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedCatalog(null)}
                  className="rounded-lg bg-black/20 px-2.5 py-1 text-sm font-bold text-white hover:bg-black/40 cursor-pointer"
                >
                  ✕
                </button>
              </div>
              <h2 className="mt-3 text-2xl font-extrabold">
                {selectedCatalog.title}
              </h2>
              <p className="mt-1 text-sm text-white/85">
                {selectedCatalog.subtitle}
              </p>
            </div>
            <div className="space-y-4 p-6">
              <p className="text-sm text-slate-700">{selectedCatalog.summary}</p>
              <div className="rounded-xl bg-amber-50 p-3 text-xs font-semibold text-amber-900">
                {selectedCatalog.bundleDiscountLabel}
              </div>
              <div className="space-y-2.5">
                {selectedCatalog.featuredProductIds
                  .map((id) => productMap.get(id))
                  .filter((p): p is Product => Boolean(p))
                  .map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between rounded-xl border border-slate-200 p-3"
                    >
                      <div className="flex items-center gap-3">
                        <FoodArtwork
                          kind={item.visualKind}
                          accentHex={item.accentHex}
                          compact
                        />
                        <div>
                          <div className="text-sm font-bold text-slate-900">
                            {item.name}
                          </div>
                          <div className="text-xs text-slate-500">
                            {formatMoney(item.basePrice)} · {item.calories} kcal
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onQuickAddProduct(item)}
                        className="rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-orange-600 cursor-pointer"
                      >
                        + Add
                      </button>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
