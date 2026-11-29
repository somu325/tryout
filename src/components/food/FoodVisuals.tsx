"use client";

import type { BrandId, VisualArtKind } from "@/lib/food/types";

export function BrandMark({
  brandId,
  size = 44,
}: {
  brandId: BrandId;
  size?: number;
}) {
  const s = size;
  switch (brandId) {
    case "mcdonalds":
      return (
        <div
          style={{ width: s, height: s }}
          className="flex shrink-0 items-center justify-center rounded-xl bg-[#DA291C] shadow-sm"
        >
          <svg viewBox="0 0 40 40" className="h-7 w-7" aria-hidden="true">
            <path
              d="M7 30 C7 14, 15 10, 19.5 24 C24 10, 32 14, 32 30"
              fill="none"
              stroke="#FFC72C"
              strokeWidth="4.4"
              strokeLinecap="round"
            />
          </svg>
        </div>
      );
    case "kfc":
      return (
        <div
          style={{ width: s, height: s }}
          className="flex shrink-0 items-center justify-center rounded-xl bg-[#E4002B] shadow-sm"
        >
          <svg viewBox="0 0 40 40" className="h-7 w-7" aria-hidden="true">
            <rect x="8" y="8" width="5" height="24" rx="1.5" fill="#FFFFFF" />
            <rect x="17.5" y="8" width="5" height="24" rx="1.5" fill="#1F1A17" />
            <rect x="27" y="8" width="5" height="24" rx="1.5" fill="#FFFFFF" />
            <rect x="6" y="27" width="28" height="6" rx="2" fill="#FFFFFF" />
            <text
              x="20"
              y="22.5"
              textAnchor="middle"
              fontSize="9"
              fontWeight="900"
              fill="#FFFFFF"
              stroke="#E4002B"
              strokeWidth="2.5"
              paintOrder="stroke"
            >
              KFC
            </text>
          </svg>
        </div>
      );
    case "dominos":
      return (
        <div
          style={{ width: s, height: s }}
          className="flex shrink-0 items-center justify-center rounded-xl bg-[#006491] shadow-sm"
        >
          <svg viewBox="0 0 40 40" className="h-7 w-7" aria-hidden="true">
            <g transform="rotate(-35 20 20)">
              <rect x="12" y="5" width="16" height="14" rx="3" fill="#E31837" />
              <rect x="12" y="21" width="16" height="14" rx="3" fill="#FFFFFF" />
              <circle cx="20" cy="12" r="2.4" fill="#FFFFFF" />
              <circle cx="16.5" cy="25.5" r="2.1" fill="#006491" />
              <circle cx="23.5" cy="30.5" r="2.1" fill="#006491" />
            </g>
          </svg>
        </div>
      );
    case "burger-king":
      return (
        <div
          style={{ width: s, height: s }}
          className="flex shrink-0 items-center justify-center rounded-xl bg-[#F5EBDC] ring-1 ring-[#D62300]/20 shadow-sm"
        >
          <svg viewBox="0 0 40 40" className="h-7 w-7" aria-hidden="true">
            <path d="M8 17 C8 10, 32 10, 32 17 Z" fill="#FF8732" />
            <rect x="7" y="18.5" width="26" height="4" rx="2" fill="#D62300" />
            <rect x="8" y="24" width="24" height="3" rx="1.5" fill="#1F7A1F" />
            <path d="M8 28.5 L32 28.5 C32 33, 8 33, 8 28.5 Z" fill="#FF8732" />
          </svg>
        </div>
      );
    case "taco-bell":
      return (
        <div
          style={{ width: s, height: s }}
          className="flex shrink-0 items-center justify-center rounded-xl bg-[#702082] shadow-sm"
        >
          <svg viewBox="0 0 40 40" className="h-7 w-7" aria-hidden="true">
            <path
              d="M20 8 C13 8, 11 16, 9 25 L31 25 C29 16, 27 8, 20 8 Z"
              fill="#F3E8FF"
            />
            <circle cx="20" cy="28" r="3.4" fill="#FACC15" />
          </svg>
        </div>
      );
    case "starbucks":
      return (
        <div
          style={{ width: s, height: s }}
          className="flex shrink-0 items-center justify-center rounded-xl bg-[#00704A] shadow-sm"
        >
          <svg viewBox="0 0 40 40" className="h-7 w-7" aria-hidden="true">
            <circle
              cx="20"
              cy="20"
              r="13"
              fill="none"
              stroke="#D4E9E2"
              strokeWidth="2.5"
            />
            <path
              d="M20 10 L22.5 16.5 L29.5 16.5 L23.8 20.5 L26 27.5 L20 23.3 L14 27.5 L16.2 20.5 L10.5 16.5 L17.5 16.5 Z"
              fill="#FFFFFF"
            />
          </svg>
        </div>
      );
    case "subway":
      return (
        <div
          style={{ width: s, height: s }}
          className="flex shrink-0 items-center justify-center rounded-xl bg-[#008C15] shadow-sm"
        >
          <svg viewBox="0 0 40 40" className="h-7 w-7" aria-hidden="true">
            <path
              d="M8 14 H28 L24 9 M28 14 L24 19"
              fill="none"
              stroke="#FFC600"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M32 26 H12 L16 21 M12 26 L16 31"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      );
  }
}

export function FoodArtwork({
  kind,
  accentHex,
  compact = false,
}: {
  kind: VisualArtKind;
  accentHex: string;
  compact?: boolean;
}) {
  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden rounded-xl ${
        compact ? "h-14 w-14" : "h-32 w-full"
      }`}
      style={{
        background: `radial-gradient(circle at 30% 25%, ${accentHex}28, ${accentHex}0D 70%, #FFF8F0 100%)`,
      }}
    >
      <svg
        viewBox="0 0 120 90"
        className={compact ? "h-11 w-11" : "h-24 w-32 drop-shadow-sm"}
        aria-hidden="true"
      >
        {(kind === "burger" || kind === "double-burger") && (
          <g>
            {/* Top bun */}
            <path d="M24 38 C24 16, 96 16, 96 38 Z" fill="#F59E0B" />
            <ellipse cx="45" cy="26" rx="2.5" ry="1.3" fill="#FEF3C7" />
            <ellipse cx="60" cy="23" rx="2.5" ry="1.3" fill="#FEF3C7" />
            <ellipse cx="75" cy="27" rx="2.5" ry="1.3" fill="#FEF3C7" />
            {/* Lettuce */}
            <path
              d="M22 41 Q30 37 38 41 T54 41 T70 41 T86 41 T98 41"
              fill="none"
              stroke="#22C55E"
              strokeWidth="5"
              strokeLinecap="round"
            />
            {/* Cheese & Patty */}
            <polygon points="26,44 94,44 86,52 60,48 34,52" fill="#FACC15" />
            <rect x="23" y="47" width="74" height="10" rx="5" fill="#78350F" />
            {kind === "double-burger" && (
              <>
                <rect x="26" y="57" width="68" height="4" rx="2" fill="#FACC15" />
                <rect x="23" y="60" width="74" height="9" rx="4.5" fill="#5C280B" />
              </>
            )}
            {/* Bottom bun */}
            <path
              d={
                kind === "double-burger"
                  ? "M25 70 L95 70 C95 79, 25 79, 25 70 Z"
                  : "M25 59 L95 59 C95 70, 25 70, 25 59 Z"
              }
              fill="#D97706"
            />
          </g>
        )}

        {kind === "crispy-chicken" && (
          <g>
            <path d="M25 36 C25 18, 95 18, 95 36 Z" fill="#FBBF24" />
            <path
              d="M20 42 C24 35, 96 35, 100 42 C102 52, 92 58, 60 58 C28 58, 18 52, 20 42 Z"
              fill="#D97706"
            />
            <circle cx="38" cy="46" r="3" fill="#F59E0B" />
            <circle cx="58" cy="49" r="3.5" fill="#B45309" />
            <circle cx="78" cy="45" r="3" fill="#F59E0B" />
            <rect x="24" y="56" width="72" height="5" rx="2.5" fill="#4ADE80" />
            <path d="M26 62 L94 62 C94 73, 26 73, 26 62 Z" fill="#D97706" />
          </g>
        )}

        {kind === "bucket" && (
          <g>
            {/* Chicken pieces sticking out */}
            <circle cx="44" cy="29" r="11" fill="#D97706" />
            <circle cx="61" cy="24" r="12" fill="#B45309" />
            <circle cx="77" cy="30" r="11" fill="#EA580C" />
            {/* Bucket */}
            <polygon points="31,34 89,34 81,78 39,78" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="1.5" />
            <polygon points="41,34 51,34 48,78 42,78" fill="#E4002B" />
            <polygon points="69,34 79,34 78,78 72,78" fill="#E4002B" />
            <rect x="29" y="32" width="62" height="6" rx="3" fill="#E4002B" />
          </g>
        )}

        {kind === "pizza" && (
          <g>
            <circle cx="60" cy="45" r="34" fill="#D97706" />
            <circle cx="60" cy="45" r="29" fill="#EF4444" />
            <circle cx="60" cy="45" r="26" fill="#FDE047" />
            <circle cx="49" cy="36" r="4.5" fill="#B91C1C" />
            <circle cx="71" cy="37" r="4.5" fill="#B91C1C" />
            <circle cx="60" cy="52" r="4.5" fill="#B91C1C" />
            <circle cx="46" cy="54" r="4" fill="#B91C1C" />
            <circle cx="74" cy="54" r="4" fill="#B91C1C" />
            <ellipse cx="60" cy="34" rx="4" ry="2.2" fill="#16A34A" transform="rotate(-20 60 34)" />
            <ellipse cx="53" cy="47" rx="3.5" ry="2" fill="#16A34A" transform="rotate(25 53 47)" />
            <line x1="60" y1="13" x2="60" y2="77" stroke="#F59E0B" strokeWidth="1.5" opacity="0.6" />
            <line x1="28" y1="45" x2="92" y2="45" stroke="#F59E0B" strokeWidth="1.5" opacity="0.6" />
          </g>
        )}

        {kind === "cheesy-bread" && (
          <g>
            <rect x="22" y="28" width="76" height="38" rx="9" fill="#D97706" />
            <rect x="26" y="32" width="68" height="30" rx="6" fill="#FDE047" />
            <line x1="43" y1="30" x2="43" y2="64" stroke="#B45309" strokeWidth="2.5" />
            <line x1="60" y1="30" x2="60" y2="64" stroke="#B45309" strokeWidth="2.5" />
            <line x1="77" y1="30" x2="77" y2="64" stroke="#B45309" strokeWidth="2.5" />
            <circle cx="35" cy="44" r="2.8" fill="#16A34A" />
            <circle cx="52" cy="50" r="2.8" fill="#DC2626" />
            <circle cx="69" cy="41" r="2.8" fill="#16A34A" />
            <circle cx="85" cy="51" r="2.8" fill="#DC2626" />
          </g>
        )}

        {kind === "taco" && (
          <g>
            <path d="M22 60 C22 25, 98 25, 98 60 Z" fill="#FBBF24" />
            <path d="M28 57 C34 45, 86 45, 92 57" fill="none" stroke="#22C55E" strokeWidth="6" strokeLinecap="round" />
            <circle cx="45" cy="52" r="4" fill="#EF4444" />
            <circle cx="62" cy="49" r="4" fill="#EF4444" />
            <circle cx="77" cy="53" r="4" fill="#EF4444" />
            <path d="M20 60 Q60 66 100 60 L96 71 Q60 76 24 71 Z" fill="#F59E0B" />
          </g>
        )}

        {kind === "burrito" && (
          <g transform="rotate(-12 60 45)">
            <rect x="22" y="29" width="76" height="32" rx="16" fill="#FDE68A" stroke="#D97706" strokeWidth="2" />
            <line x1="40" y1="33" x2="46" y2="57" stroke="#B45309" strokeWidth="3" strokeLinecap="round" opacity="0.55" />
            <line x1="56" y1="33" x2="62" y2="57" stroke="#B45309" strokeWidth="3" strokeLinecap="round" opacity="0.55" />
            <line x1="72" y1="33" x2="78" y2="57" stroke="#B45309" strokeWidth="3" strokeLinecap="round" opacity="0.55" />
          </g>
        )}

        {kind === "sub" && (
          <g>
            <rect x="14" y="30" width="92" height="16" rx="8" fill="#F59E0B" />
            <path d="M18 47 Q30 43 42 47 T66 47 T90 47 T102 47" fill="none" stroke="#22C55E" strokeWidth="5" strokeLinecap="round" />
            <circle cx="34" cy="49" r="4" fill="#EF4444" />
            <circle cx="58" cy="49" r="4" fill="#EF4444" />
            <circle cx="82" cy="49" r="4" fill="#EF4444" />
            <rect x="16" y="52" width="88" height="14" rx="7" fill="#D97706" />
          </g>
        )}

        {kind === "fries" && (
          <g>
            <rect x="38" y="16" width="8" height="34" rx="3" fill="#FACC15" />
            <rect x="49" y="11" width="8" height="39" rx="3" fill="#FDE047" />
            <rect x="60" y="14" width="8" height="36" rx="3" fill="#FACC15" />
            <rect x="71" y="18" width="8" height="32" rx="3" fill="#FBBF24" />
            <polygon points="32,40 88,40 81,78 39,78" fill="#DA291C" />
            <path d="M46 58 C46 49, 58 49, 60 58 C62 49, 74 49, 74 58" fill="none" stroke="#FFC72C" strokeWidth="3.5" strokeLinecap="round" />
          </g>
        )}

        {(kind === "coffee" || kind === "frappe") && (
          <g>
            {kind === "frappe" && (
              <path d="M41 26 C41 13, 79 13, 79 26 Z" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="1.5" />
            )}
            <rect x="66" y="8" width="4" height="22" rx="2" fill="#00704A" transform="rotate(14 66 8)" />
            <rect x="38" y="24" width="44" height="6" rx="3" fill="#E5E7EB" />
            <polygon points="41,30 79,30 73,78 47,78" fill={kind === "frappe" ? "#0D9488" : "#78350F"} />
            <rect x="44" y="44" width="32" height="16" rx="2" fill="#FDE68A" opacity="0.9" />
            <circle cx="60" cy="52" r="5" fill="#00704A" />
          </g>
        )}

        {kind === "dessert" && (
          <g>
            <ellipse cx="60" cy="64" rx="34" ry="8" fill="#E2E8F0" />
            <path d="M36 62 C36 32, 84 32, 84 62 Z" fill="#451A03" />
            <path d="M45 36 C55 24, 65 24, 75 36" fill="none" stroke="#92400E" strokeWidth="6" strokeLinecap="round" />
            <circle cx="52" cy="46" r="3" fill="#FDE68A" />
            <circle cx="67" cy="49" r="3" fill="#FDE68A" />
            <circle cx="60" cy="23" r="4.5" fill="#EF4444" />
          </g>
        )}

        {kind === "combo" && (
          <g>
            {/* Drink */}
            <polygon points="72,22 94,22 90,64 76,64" fill="#0EA5E9" />
            <rect x="81" y="10" width="3.5" height="14" rx="1.5" fill="#F43F5E" />
            {/* Fries */}
            <rect x="26" y="28" width="6" height="22" rx="2" fill="#FACC15" />
            <rect x="34" y="25" width="6" height="25" rx="2" fill="#FDE047" />
            <polygon points="22,42 46,42 43,66 25,66" fill="#DA291C" />
            {/* Burger */}
            <path d="M36 52 C36 38, 82 38, 82 52 Z" fill="#F59E0B" />
            <rect x="35" y="54" width="48" height="7" rx="3.5" fill="#78350F" />
            <path d="M36 63 L82 63 C82 72, 36 72, 36 63 Z" fill="#D97706" />
          </g>
        )}
      </svg>
    </div>
  );
}
