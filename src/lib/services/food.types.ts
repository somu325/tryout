export type FoodDiscountType = "percent" | "flat" | "free_delivery" | "bogo";

export type FoodFulfillmentMode = "delivery" | "pickup" | "dine_in" | "drive_thru";

export type FoodPaymentMethod = "card" | "cash" | "apple_pay" | "wallet";

export type FoodOrderStatus =
  | "confirmed"
  | "preparing"
  | "packing"
  | "out_for_delivery"
  | "delivered";

export interface FoodBranch {
  id: string;
  slug: string;
  name: string;
  city: string;
  district: string;
  address: string;
  operatingHours: string;
  deliveryRadiusKm: number;
  badge: string;
  storeCount?: number;
}

export interface FoodBrand {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  cuisine: string;
  accentColor: string;
  secondaryColor: string;
}

export interface FoodStore {
  id: string;
  branchId: string;
  brandId: string;
  storeCode: string;
  name: string;
  address: string;
  deliveryFee: number;
  minOrder: number;
  etaMins: number;
  isOpen: boolean;
  supportsDriveThru: boolean;
  supportsDineIn: boolean;
  rating: number;
  branchName?: string;
  branchSlug?: string;
  brand?: FoodBrand;
}

export interface FoodMenu {
  id: string;
  storeId: string;
  name: string;
  scheduleLabel: string;
  timeWindow: string;
  isDefault: boolean;
}

export interface FoodProductOptionChoice {
  id: string;
  label: string;
  priceDelta: number;
}

export interface FoodProductOptionGroup {
  id: string;
  name: string;
  required: boolean;
  options: FoodProductOptionChoice[];
}

export interface FoodProduct {
  id: string;
  storeId: string;
  menuId: string;
  categoryId: string;
  name: string;
  description: string;
  basePrice: number;
  calories: number;
  prepMins: number;
  isBestseller: boolean;
  isSpicy: boolean;
  isVeg: boolean;
  optionGroups: FoodProductOptionGroup[];
}

export interface FoodCatalog {
  id: string;
  storeId: string;
  title: string;
  subtitle: string;
  seasonTag: string;
  featuredProductIds: string[];
}

export interface FoodOffer {
  id: string;
  storeId: string;
  code: string;
  title: string;
  discountType: FoodDiscountType;
  discountValue: number;
  minOrder: number;
  maxDiscount: number | null;
  validUntil: string;
}

export interface FoodBlog {
  id: string;
  storeId: string;
  title: string;
  excerpt: string;
  content: string[];
  author: string;
  publishedAt: string;
  relatedProductIds: string[];
}

export interface FoodStoreBundle {
  store: FoodStore;
  menus: FoodMenu[];
  products: FoodProduct[];
  catalogs: FoodCatalog[];
  offers: FoodOffer[];
  blogs: FoodBlog[];
}

export interface OfferValidationResult {
  valid: boolean;
  code: string;
  reason?: string;
  offer: FoodOffer | null;
  discountAmount: number;
  freeDelivery: boolean;
}

export interface FoodOrderTimelineEvent {
  status: FoodOrderStatus;
  label: string;
  timestamp: string;
  note: string;
}

export interface FoodSelectedOption {
  group: string;
  choice: string;
  priceDelta: number;
}

export interface FoodOrderItem {
  id: string;
  orderId: string;
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  selectedOptions: FoodSelectedOption[];
  specialInstructions: string;
}

export interface FoodOrder {
  id: string;
  ticketNumber: string;
  branchId: string;
  storeId: string;
  storeName?: string;
  fulfillmentMode: FoodFulfillmentMode;
  paymentMethod: FoodPaymentMethod;
  customerName: string;
  deliveryAddress: string;
  promoCode: string | null;
  subtotal: number;
  discount: number;
  deliveryFee: number;
  tax: number;
  tip: number;
  total: number;
  status: FoodOrderStatus;
  pickupPin: string;
  timeline: FoodOrderTimelineEvent[];
  createdAt: string;
  items: FoodOrderItem[];
}
