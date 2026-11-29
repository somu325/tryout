import "server-only";
import { query, queryOne } from "@/lib/db";
import { cacheDelete, cacheRemember } from "@/lib/redis";
import { ensureFoodSchemaSeeded } from "./food-db.service";
import type {
  FoodBlog,
  FoodBranch,
  FoodBrand,
  FoodCatalog,
  FoodDiscountType,
  FoodMenu,
  FoodOffer,
  FoodProduct,
  FoodProductOptionGroup,
  FoodStore,
  FoodStoreBundle,
  OfferValidationResult,
} from "./food.types";

interface BranchRow {
  id: string;
  slug: string;
  name: string;
  city: string;
  district: string;
  address: string;
  operating_hours: string;
  delivery_radius_km: string | number;
  badge: string;
  store_count?: string | number;
}

interface StoreJoinedRow {
  id: string;
  branch_id: string;
  brand_id: string;
  store_code: string;
  name: string;
  address: string;
  delivery_fee: string | number;
  min_order: string | number;
  eta_mins: number;
  is_open: boolean;
  supports_drive_thru: boolean;
  supports_dine_in: boolean;
  rating: string | number;
  branch_name: string;
  branch_slug: string;
  brand_slug: string;
  brand_name: string;
  brand_tagline: string;
  brand_cuisine: string;
  brand_accent_color: string;
  brand_secondary_color: string;
}

interface MenuRow {
  id: string;
  store_id: string;
  name: string;
  schedule_label: string;
  time_window: string;
  is_default: boolean;
}

interface ProductRow {
  id: string;
  store_id: string;
  menu_id: string;
  category_id: string;
  name: string;
  description: string;
  base_price: string | number;
  calories: number;
  prep_mins: number;
  is_bestseller: boolean;
  is_spicy: boolean;
  is_veg: boolean;
  option_groups_json: FoodProductOptionGroup[] | null;
}

interface CatalogRow {
  id: string;
  store_id: string;
  title: string;
  subtitle: string;
  season_tag: string;
  featured_product_ids_json: string[] | null;
}

interface OfferRow {
  id: string;
  store_id: string;
  code: string;
  title: string;
  discount_type: FoodDiscountType;
  discount_value: string | number;
  min_order: string | number;
  max_discount: string | number | null;
  valid_until: Date | string;
}

interface BlogRow {
  id: string;
  store_id: string;
  title: string;
  excerpt: string;
  content_json: string[] | null;
  author: string;
  published_at: Date | string;
  related_product_ids_json: string[] | null;
}

function roundCurrency(value: number): number {
  return Math.round(value * 100) / 100;
}

function mapStoreRow(row: StoreJoinedRow): FoodStore {
  const brand: FoodBrand = {
    id: row.brand_id,
    slug: row.brand_slug,
    name: row.brand_name,
    tagline: row.brand_tagline,
    cuisine: row.brand_cuisine,
    accentColor: row.brand_accent_color,
    secondaryColor: row.brand_secondary_color,
  };

  return {
    id: row.id,
    branchId: row.branch_id,
    brandId: row.brand_id,
    storeCode: row.store_code,
    name: row.name,
    address: row.address,
    deliveryFee: Number(row.delivery_fee),
    minOrder: Number(row.min_order),
    etaMins: Number(row.eta_mins),
    isOpen: Boolean(row.is_open),
    supportsDriveThru: Boolean(row.supports_drive_thru),
    supportsDineIn: Boolean(row.supports_dine_in),
    rating: Number(row.rating),
    branchName: row.branch_name,
    branchSlug: row.branch_slug,
    brand,
  };
}

function mapOfferRow(row: OfferRow): FoodOffer {
  return {
    id: row.id,
    storeId: row.store_id,
    code: row.code,
    title: row.title,
    discountType: row.discount_type,
    discountValue: Number(row.discount_value),
    minOrder: Number(row.min_order),
    maxDiscount: row.max_discount !== null ? Number(row.max_discount) : null,
    validUntil:
      row.valid_until instanceof Date
        ? row.valid_until.toISOString()
        : String(row.valid_until),
  };
}

/**
 * Lists all food branches with their active store counts (Redis cached).
 */
export async function listBranchesWithStoreCounts(): Promise<{
  branches: FoodBranch[];
  cacheHit: boolean;
}> {
  await ensureFoodSchemaSeeded();

  const { value, hit } = await cacheRemember<FoodBranch[]>(
    "food:branches",
    120,
    async () => {
      const result = await query<BranchRow>(
        `SELECT
           b.id,
           b.slug,
           b.name,
           b.city,
           b.district,
           b.address,
           b.operating_hours,
           b.delivery_radius_km,
           b.badge,
           COUNT(s.id)::int AS store_count
         FROM food_branches b
         LEFT JOIN food_stores s ON s.branch_id = b.id
         GROUP BY b.id
         ORDER BY b.name ASC`
      );

      return result.rows.map((row) => ({
        id: row.id,
        slug: row.slug,
        name: row.name,
        city: row.city,
        district: row.district,
        address: row.address,
        operatingHours: row.operating_hours,
        deliveryRadiusKm: Number(row.delivery_radius_km),
        badge: row.badge,
        storeCount: Number(row.store_count ?? 0),
      }));
    }
  );

  return { branches: value, cacheHit: hit };
}

/**
 * Lists stores filtered by optional branchId/slug, brandId/slug, and text query.
 */
export async function listStoresByFilter(filter?: {
  branchId?: string;
  brandId?: string;
  q?: string;
}): Promise<FoodStore[]> {
  await ensureFoodSchemaSeeded();

  const conditions: string[] = [];
  const params: unknown[] = [];

  if (filter?.branchId?.trim()) {
    params.push(filter.branchId.trim());
    conditions.push(`(s.branch_id = $${params.length} OR br.slug = $${params.length})`);
  }

  if (filter?.brandId?.trim()) {
    params.push(filter.brandId.trim());
    conditions.push(`(s.brand_id = $${params.length} OR bd.slug = $${params.length})`);
  }

  if (filter?.q?.trim()) {
    params.push(`%${filter.q.trim()}%`);
    conditions.push(
      `(s.name ILIKE $${params.length} OR s.address ILIKE $${params.length} OR bd.name ILIKE $${params.length} OR bd.cuisine ILIKE $${params.length})`
    );
  }

  const whereClause =
    conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  const result = await query<StoreJoinedRow>(
    `SELECT
       s.id,
       s.branch_id,
       s.brand_id,
       s.store_code,
       s.name,
       s.address,
       s.delivery_fee,
       s.min_order,
       s.eta_mins,
       s.is_open,
       s.supports_drive_thru,
       s.supports_dine_in,
       s.rating,
       br.name AS branch_name,
       br.slug AS branch_slug,
       bd.slug AS brand_slug,
       bd.name AS brand_name,
       bd.tagline AS brand_tagline,
       bd.cuisine AS brand_cuisine,
       bd.accent_color AS brand_accent_color,
       bd.secondary_color AS brand_secondary_color
     FROM food_stores s
     INNER JOIN food_branches br ON br.id = s.branch_id
     INNER JOIN food_brands bd ON bd.id = s.brand_id
     ${whereClause}
     ORDER BY s.rating DESC, s.name ASC`,
    params
  );

  return result.rows.map(mapStoreRow);
}

/**
 * Fetches a full store bundle (store, menus, products, catalogs, offers, blogs), cached in Redis.
 */
export async function getStoreBundle(storeId: string): Promise<{
  bundle: FoodStoreBundle | null;
  cacheHit: boolean;
}> {
  await ensureFoodSchemaSeeded();

  const cacheKey = `food:store:${storeId}`;
  const { value, hit } = await cacheRemember<FoodStoreBundle | null>(
    cacheKey,
    120,
    async () => {
      const storeRow = await queryOne<StoreJoinedRow>(
        `SELECT
           s.id,
           s.branch_id,
           s.brand_id,
           s.store_code,
           s.name,
           s.address,
           s.delivery_fee,
           s.min_order,
           s.eta_mins,
           s.is_open,
           s.supports_drive_thru,
           s.supports_dine_in,
           s.rating,
           br.name AS branch_name,
           br.slug AS branch_slug,
           bd.slug AS brand_slug,
           bd.name AS brand_name,
           bd.tagline AS brand_tagline,
           bd.cuisine AS brand_cuisine,
           bd.accent_color AS brand_accent_color,
           bd.secondary_color AS brand_secondary_color
         FROM food_stores s
         INNER JOIN food_branches br ON br.id = s.branch_id
         INNER JOIN food_brands bd ON bd.id = s.brand_id
         WHERE s.id = $1`,
        [storeId]
      );

      if (!storeRow) {
        return null;
      }

      const [menusRes, productsRes, catalogsRes, offersRes, blogsRes] =
        await Promise.all([
          query<MenuRow>(
            `SELECT id, store_id, name, schedule_label, time_window, is_default
             FROM food_menus
             WHERE store_id = $1
             ORDER BY is_default DESC, name ASC`,
            [storeId]
          ),
          query<ProductRow>(
            `SELECT id, store_id, menu_id, category_id, name, description,
                    base_price, calories, prep_mins, is_bestseller, is_spicy,
                    is_veg, option_groups_json
             FROM food_products
             WHERE store_id = $1
             ORDER BY is_bestseller DESC, name ASC`,
            [storeId]
          ),
          query<CatalogRow>(
            `SELECT id, store_id, title, subtitle, season_tag, featured_product_ids_json
             FROM food_catalogs
             WHERE store_id = $1
             ORDER BY title ASC`,
            [storeId]
          ),
          query<OfferRow>(
            `SELECT id, store_id, code, title, discount_type, discount_value,
                    min_order, max_discount, valid_until
             FROM food_offers
             WHERE store_id = $1
             ORDER BY min_order ASC`,
            [storeId]
          ),
          query<BlogRow>(
            `SELECT id, store_id, title, excerpt, content_json, author,
                    published_at, related_product_ids_json
             FROM food_blogs
             WHERE store_id = $1
             ORDER BY published_at DESC`,
            [storeId]
          ),
        ]);

      const menus: FoodMenu[] = menusRes.rows.map((row) => ({
        id: row.id,
        storeId: row.store_id,
        name: row.name,
        scheduleLabel: row.schedule_label,
        timeWindow: row.time_window,
        isDefault: Boolean(row.is_default),
      }));

      const products: FoodProduct[] = productsRes.rows.map((row) => ({
        id: row.id,
        storeId: row.store_id,
        menuId: row.menu_id,
        categoryId: row.category_id,
        name: row.name,
        description: row.description,
        basePrice: Number(row.base_price),
        calories: Number(row.calories),
        prepMins: Number(row.prep_mins),
        isBestseller: Boolean(row.is_bestseller),
        isSpicy: Boolean(row.is_spicy),
        isVeg: Boolean(row.is_veg),
        optionGroups: Array.isArray(row.option_groups_json)
          ? row.option_groups_json
          : [],
      }));

      const catalogs: FoodCatalog[] = catalogsRes.rows.map((row) => ({
        id: row.id,
        storeId: row.store_id,
        title: row.title,
        subtitle: row.subtitle,
        seasonTag: row.season_tag,
        featuredProductIds: Array.isArray(row.featured_product_ids_json)
          ? row.featured_product_ids_json
          : [],
      }));

      const offers: FoodOffer[] = offersRes.rows.map(mapOfferRow);

      const blogs: FoodBlog[] = blogsRes.rows.map((row) => ({
        id: row.id,
        storeId: row.store_id,
        title: row.title,
        excerpt: row.excerpt,
        content: Array.isArray(row.content_json) ? row.content_json : [],
        author: row.author,
        publishedAt:
          row.published_at instanceof Date
            ? row.published_at.toISOString()
            : String(row.published_at),
        relatedProductIds: Array.isArray(row.related_product_ids_json)
          ? row.related_product_ids_json
          : [],
      }));

      return {
        store: mapStoreRow(storeRow),
        menus,
        products,
        catalogs,
        offers,
        blogs,
      };
    }
  );

  // Do not retain missing store IDs in Redis cache.
  if (value === null) {
    await cacheDelete(cacheKey).catch(() => undefined);
  }

  return { bundle: value, cacheHit: hit };
}

/**
 * Validates a promo code for a store and computes the exact discount amount.
 */
export async function validateStoreOffer(params: {
  storeId: string;
  code: string;
  subtotal: number;
}): Promise<OfferValidationResult> {
  await ensureFoodSchemaSeeded();

  const normalizedCode = params.code.trim().toUpperCase();
  const offerRow = await queryOne<OfferRow>(
    `SELECT id, store_id, code, title, discount_type, discount_value,
            min_order, max_discount, valid_until
     FROM food_offers
     WHERE store_id = $1 AND UPPER(code) = $2`,
    [params.storeId, normalizedCode]
  );

  if (!offerRow) {
    return {
      valid: false,
      code: normalizedCode,
      reason: "Promo code is not valid for this store.",
      offer: null,
      discountAmount: 0,
      freeDelivery: false,
    };
  }

  const offer = mapOfferRow(offerRow);

  if (new Date(offer.validUntil).getTime() < Date.now()) {
    return {
      valid: false,
      code: offer.code,
      reason: "This promo code has expired.",
      offer,
      discountAmount: 0,
      freeDelivery: false,
    };
  }

  if (params.subtotal < offer.minOrder) {
    return {
      valid: false,
      code: offer.code,
      reason: `Minimum order of $${offer.minOrder.toFixed(2)} is required for ${offer.code}.`,
      offer,
      discountAmount: 0,
      freeDelivery: false,
    };
  }

  let rawDiscount = 0;
  let freeDelivery = false;

  switch (offer.discountType) {
    case "percent":
      rawDiscount = params.subtotal * (offer.discountValue / 100);
      break;
    case "flat":
      rawDiscount = offer.discountValue;
      break;
    case "free_delivery":
      rawDiscount = 0;
      freeDelivery = true;
      break;
    case "bogo": {
      const pct = offer.discountValue > 0 ? offer.discountValue : 50;
      rawDiscount = params.subtotal * (pct / 100);
      break;
    }
  }

  if (offer.maxDiscount !== null && offer.discountType !== "free_delivery") {
    rawDiscount = Math.min(rawDiscount, offer.maxDiscount);
  }

  const discountAmount = roundCurrency(
    Math.max(0, Math.min(rawDiscount, params.subtotal))
  );

  return {
    valid: true,
    code: offer.code,
    offer,
    discountAmount,
    freeDelivery,
  };
}
