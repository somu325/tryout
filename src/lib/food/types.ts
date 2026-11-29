export type BrandId =
  | "mcdonalds"
  | "kfc"
  | "dominos"
  | "burger-king"
  | "taco-bell"
  | "starbucks"
  | "subway";

export type CategoryId =
  | "burgers"
  | "chicken"
  | "pizza"
  | "tacos"
  | "subs-wraps"
  | "sides"
  | "beverages"
  | "desserts";

export type VisualArtKind =
  | "burger"
  | "double-burger"
  | "crispy-chicken"
  | "bucket"
  | "pizza"
  | "cheesy-bread"
  | "taco"
  | "burrito"
  | "sub"
  | "fries"
  | "coffee"
  | "frappe"
  | "dessert"
  | "combo";

export interface Branch {
  id: string;
  name: string;
  city: string;
  district: string;
  address: string;
  operatingHours: string;
  deliveryRadiusKm: number;
  badge: string;
  activeCouriers: number;
  avgDispatchMins: number;
  summary: string;
}

export interface Brand {
  id: BrandId;
  name: string;
  shortName: string;
  tagline: string;
  cuisine: string;
  accentColor: string;
  secondaryColor: string;
  textOnAccent: string;
  badgeText: string;
  rating: number;
  avgPrepMins: number;
}

export interface Store {
  id: string;
  branchId: string;
  brandId: BrandId;
  name: string;
  storeCode: string;
  address: string;
  distanceKm: number;
  deliveryFee: number;
  minOrder: number;
  etaMins: string;
  isOpen: boolean;
  openHours: string;
  supportsDriveThru: boolean;
  supportsDineIn: boolean;
  rating: number;
  reviewCount: number;
  featuredPromoCode?: string;
  kitchenNote: string;
}

export interface StoreMenu {
  id: string;
  storeId: string;
  name: string;
  scheduleLabel: string;
  timeWindow: string;
  description: string;
  isDefault?: boolean;
}

export interface Category {
  id: CategoryId;
  name: string;
  description: string;
  sortOrder: number;
}

export interface ProductOptionChoice {
  id: string;
  label: string;
  priceDelta: number;
  caloriesDelta: number;
  isDefault?: boolean;
}

export interface ProductOptionGroup {
  id: string;
  name: string;
  required: boolean;
  multiSelect: boolean;
  choices: ProductOptionChoice[];
}

export interface Product {
  id: string;
  storeId: string;
  menuId: string;
  categoryId: CategoryId;
  name: string;
  description: string;
  basePrice: number;
  originalPrice?: number;
  calories: number;
  prepMins: number;
  rating: number;
  visualKind: VisualArtKind;
  accentHex: string;
  isBestseller?: boolean;
  isNew?: boolean;
  isSpicy?: boolean;
  isVeg?: boolean;
  tags: string[];
  allergens: string[];
  optionGroups: ProductOptionGroup[];
}

export interface Catalog {
  id: string;
  storeId: string;
  brandId: BrandId;
  title: string;
  subtitle: string;
  seasonTag: string;
  highlightColor: string;
  summary: string;
  highlights: string[];
  featuredProductIds: string[];
  bundleDiscountLabel: string;
}

export type DiscountType = "percent" | "flat" | "free_delivery" | "bogo";

export interface Offer {
  id: string;
  storeId: string;
  brandId: BrandId;
  code: string;
  title: string;
  description: string;
  discountType: DiscountType;
  discountValue: number;
  minOrder: number;
  maxDiscount?: number;
  validUntil: string;
  badgeText: string;
  highlightColor: string;
}

export interface BlogPost {
  id: string;
  storeId: string;
  brandId: BrandId;
  title: string;
  excerpt: string;
  contentParagraphs: string[];
  author: string;
  authorRole: string;
  readTimeMins: number;
  publishedAt: string;
  categoryTag: string;
  gradientFrom: string;
  gradientTo: string;
  relatedProductIds: string[];
}

export interface SelectedOption {
  groupId: string;
  groupName: string;
  choiceId: string;
  choiceLabel: string;
  priceDelta: number;
  caloriesDelta: number;
}

export interface CartItem {
  cartItemId: string;
  productId: string;
  storeId: string;
  branchId: string;
  name: string;
  visualKind: VisualArtKind;
  accentHex: string;
  basePrice: number;
  unitPrice: number;
  calories: number;
  quantity: number;
  selectedOptions: SelectedOption[];
  specialInstructions?: string;
}

export type FulfillmentMode = "delivery" | "pickup" | "drive_thru" | "dine_in";

export type PaymentMethod = "apple_pay" | "card" | "wallet" | "cod";

export type OrderStatus =
  | "confirmed"
  | "preparing"
  | "packing"
  | "out_for_delivery"
  | "delivered";

export interface OrderTimelineEvent {
  status: OrderStatus;
  label: string;
  detail: string;
  timestamp: string;
}

export interface Order {
  id: string;
  ticketNumber: string;
  branchId: string;
  branchName: string;
  storeId: string;
  storeName: string;
  brandId: BrandId;
  brandName: string;
  items: CartItem[];
  fulfillmentMode: FulfillmentMode;
  paymentMethod: PaymentMethod;
  deliveryAddress: string;
  customerName: string;
  promoCode?: string;
  subtotal: number;
  discount: number;
  deliveryFee: number;
  tax: number;
  tip: number;
  total: number;
  status: OrderStatus;
  etaMinutesRemaining: number;
  courierName?: string;
  courierVehicle?: string;
  pickupPin: string;
  createdAt: string;
  timeline: OrderTimelineEvent[];
}
