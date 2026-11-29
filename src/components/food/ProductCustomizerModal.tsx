"use client";

import { useState } from "react";
import {
  computeConfiguredProduct,
  formatMoney,
  getDefaultSelections,
} from "@/lib/food/pricing";
import type { Product, ProductOptionGroup, SelectedOption } from "@/lib/food/types";
import { FoodArtwork } from "./FoodVisuals";

interface ProductCustomizerModalProps {
  product: Product;
  storeName: string;
  onClose: () => void;
  onAddToCart: (payload: {
    product: Product;
    selectedOptions: SelectedOption[];
    quantity: number;
    specialInstructions: string;
  }) => void;
}

export function ProductCustomizerModal({
  product,
  storeName,
  onClose,
  onAddToCart,
}: ProductCustomizerModalProps) {
  const [selectedOptions, setSelectedOptions] = useState<SelectedOption[]>(() =>
    getDefaultSelections(product),
  );
  const [quantity, setQuantity] = useState(1);
  const [specialInstructions, setSpecialInstructions] = useState("");

  const { unitPrice, totalCalories } = computeConfiguredProduct(
    product,
    selectedOptions,
  );
  const lineTotal = Number((unitPrice * quantity).toFixed(2));

  function toggleChoice(
    group: ProductOptionGroup,
    choice: ProductOptionGroup["choices"][number],
  ) {
    setSelectedOptions((prev) => {
      const nextOption: SelectedOption = {
        groupId: group.id,
        groupName: group.name,
        choiceId: choice.id,
        choiceLabel: choice.label,
        priceDelta: choice.priceDelta,
        caloriesDelta: choice.caloriesDelta,
      };

      if (!group.multiSelect) {
        const filtered = prev.filter((o) => o.groupId !== group.id);
        return [...filtered, nextOption];
      }

      const exists = prev.some(
        (o) => o.groupId === group.id && o.choiceId === choice.id,
      );
      if (exists) {
        return prev.filter(
          (o) => !(o.groupId === group.id && o.choiceId === choice.id),
        );
      }
      return [...prev, nextOption];
    });
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={`Customize ${product.name}`}
    >
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-slate-900/10">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-6 py-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-orange-600">
              {storeName}
            </p>
            <h2 className="mt-0.5 text-xl font-bold text-slate-900">
              {product.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
            aria-label="Close customization modal"
          >
            ✕
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
          <div className="grid gap-4 sm:grid-cols-[200px_1fr]">
            <FoodArtwork kind={product.visualKind} accentHex={product.accentHex} />
            <div className="space-y-2.5">
              <p className="text-sm leading-relaxed text-slate-600">
                {product.description}
              </p>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded-full bg-amber-50 px-2.5 py-1 font-semibold text-amber-800">
                  ★ {product.rating.toFixed(1)}
                </span>
                <span className="rounded-full bg-slate-100 px-2.5 py-1 font-medium text-slate-700">
                  {totalCalories} kcal
                </span>
                <span className="rounded-full bg-slate-100 px-2.5 py-1 font-medium text-slate-700">
                  ~{product.prepMins} min prep
                </span>
                {product.isSpicy && (
                  <span className="rounded-full bg-rose-50 px-2.5 py-1 font-semibold text-rose-700">
                    Spicy
                  </span>
                )}
                {product.isVeg && (
                  <span className="rounded-full bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-700">
                    Vegetarian
                  </span>
                )}
              </div>
              {product.allergens.length > 0 && (
                <p className="text-xs text-slate-500">
                  Allergens: {product.allergens.join(", ")}
                </p>
              )}
            </div>
          </div>

          {product.optionGroups.map((group) => (
            <div
              key={group.id}
              className="rounded-xl border border-slate-200 bg-slate-50/70 p-4"
            >
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-900">
                  {group.name}
                </h3>
                <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-medium text-slate-600 ring-1 ring-slate-200">
                  {group.required ? "Required" : "Optional"} ·{" "}
                  {group.multiSelect ? "Select multiple" : "Choose 1"}
                </span>
              </div>

              <div className="grid gap-2 sm:grid-cols-2">
                {group.choices.map((choice) => {
                  const isSelected = selectedOptions.some(
                    (o) => o.groupId === group.id && o.choiceId === choice.id,
                  );
                  return (
                    <button
                      key={choice.id}
                      type="button"
                      onClick={() => toggleChoice(group, choice)}
                      className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-sm transition-all cursor-pointer ${
                        isSelected
                          ? "border-orange-500 bg-orange-50/90 text-slate-900 shadow-xs"
                          : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                      }`}
                    >
                      <div className="pr-2">
                        <div className="font-medium">{choice.label}</div>
                        {choice.caloriesDelta !== 0 && (
                          <div className="text-[11px] text-slate-500">
                            {choice.caloriesDelta > 0 ? "+" : ""}
                            {choice.caloriesDelta} kcal
                          </div>
                        )}
                      </div>
                      <span className="shrink-0 text-xs font-semibold text-slate-700">
                        {choice.priceDelta > 0
                          ? `+${formatMoney(choice.priceDelta)}`
                          : "Included"}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          <div>
            <label
              htmlFor="kitchen-note"
              className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              Kitchen Instructions (Optional)
            </label>
            <input
              id="kitchen-note"
              type="text"
              value={specialInstructions}
              onChange={(e) => setSpecialInstructions(e.target.value)}
              placeholder="e.g., No pickles, extra crispy fries, sauce on side..."
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-orange-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4">
          <div className="inline-flex items-center rounded-xl border border-slate-300 bg-white">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="px-3.5 py-2 text-base font-bold text-slate-700 hover:bg-slate-100 rounded-l-xl cursor-pointer"
              aria-label="Decrease quantity"
            >
              −
            </button>
            <span className="min-w-[2.5rem] text-center text-sm font-bold text-slate-900">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.min(20, q + 1))}
              className="px-3.5 py-2 text-base font-bold text-slate-700 hover:bg-slate-100 rounded-r-xl cursor-pointer"
              aria-label="Increase quantity"
            >
              +
            </button>
          </div>

          <button
            type="button"
            onClick={() =>
              onAddToCart({
                product,
                selectedOptions,
                quantity,
                specialInstructions: specialInstructions.trim(),
              })
            }
            className="flex-1 sm:flex-none rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-orange-600 cursor-pointer"
          >
            Add to Cart · {formatMoney(lineTotal)}
          </button>
        </div>
      </div>
    </div>
  );
}
