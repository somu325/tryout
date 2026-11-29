import "server-only";
import { getDbPool } from "@/lib/db";
import { logger } from "@/lib/logger";

declare global {
  var __foodSchemaSeedPromise: Promise<void> | undefined;
}

const FOOD_DDL_SQL = `
CREATE TABLE IF NOT EXISTS food_branches (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  city TEXT NOT NULL,
  district TEXT NOT NULL,
  address TEXT NOT NULL,
  operating_hours TEXT NOT NULL,
  delivery_radius_km NUMERIC(5, 2) NOT NULL DEFAULT 5.00,
  badge TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS food_brands (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  tagline TEXT NOT NULL,
  cuisine TEXT NOT NULL,
  accent_color TEXT NOT NULL,
  secondary_color TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS food_stores (
  id TEXT PRIMARY KEY,
  branch_id TEXT NOT NULL REFERENCES food_branches(id) ON DELETE CASCADE,
  brand_id TEXT NOT NULL REFERENCES food_brands(id) ON DELETE CASCADE,
  store_code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  address TEXT NOT NULL,
  delivery_fee NUMERIC(8, 2) NOT NULL DEFAULT 2.99,
  min_order NUMERIC(8, 2) NOT NULL DEFAULT 10.00,
  eta_mins INTEGER NOT NULL DEFAULT 25,
  is_open BOOLEAN NOT NULL DEFAULT TRUE,
  supports_drive_thru BOOLEAN NOT NULL DEFAULT FALSE,
  supports_dine_in BOOLEAN NOT NULL DEFAULT TRUE,
  rating NUMERIC(3, 2) NOT NULL DEFAULT 4.50
);

CREATE INDEX IF NOT EXISTS idx_food_stores_branch_id ON food_stores (branch_id);
CREATE INDEX IF NOT EXISTS idx_food_stores_brand_id ON food_stores (brand_id);

CREATE TABLE IF NOT EXISTS food_menus (
  id TEXT PRIMARY KEY,
  store_id TEXT NOT NULL REFERENCES food_stores(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  schedule_label TEXT NOT NULL,
  time_window TEXT NOT NULL,
  is_default BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE INDEX IF NOT EXISTS idx_food_menus_store_id ON food_menus (store_id);

CREATE TABLE IF NOT EXISTS food_products (
  id TEXT PRIMARY KEY,
  store_id TEXT NOT NULL REFERENCES food_stores(id) ON DELETE CASCADE,
  menu_id TEXT NOT NULL REFERENCES food_menus(id) ON DELETE CASCADE,
  category_id TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  base_price NUMERIC(8, 2) NOT NULL,
  calories INTEGER NOT NULL DEFAULT 0,
  prep_mins INTEGER NOT NULL DEFAULT 10,
  is_bestseller BOOLEAN NOT NULL DEFAULT FALSE,
  is_spicy BOOLEAN NOT NULL DEFAULT FALSE,
  is_veg BOOLEAN NOT NULL DEFAULT FALSE,
  option_groups_json JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE INDEX IF NOT EXISTS idx_food_products_store_id ON food_products (store_id);
CREATE INDEX IF NOT EXISTS idx_food_products_menu_id ON food_products (menu_id);

CREATE TABLE IF NOT EXISTS food_catalogs (
  id TEXT PRIMARY KEY,
  store_id TEXT NOT NULL REFERENCES food_stores(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  subtitle TEXT NOT NULL,
  season_tag TEXT NOT NULL,
  featured_product_ids_json JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE INDEX IF NOT EXISTS idx_food_catalogs_store_id ON food_catalogs (store_id);

CREATE TABLE IF NOT EXISTS food_offers (
  id TEXT PRIMARY KEY,
  store_id TEXT NOT NULL REFERENCES food_stores(id) ON DELETE CASCADE,
  code TEXT NOT NULL,
  title TEXT NOT NULL,
  discount_type TEXT NOT NULL CHECK (discount_type IN ('percent', 'flat', 'free_delivery', 'bogo')),
  discount_value NUMERIC(8, 2) NOT NULL DEFAULT 0.00,
  min_order NUMERIC(8, 2) NOT NULL DEFAULT 0.00,
  max_discount NUMERIC(8, 2),
  valid_until TIMESTAMPTZ NOT NULL,
  UNIQUE (store_id, code)
);

CREATE INDEX IF NOT EXISTS idx_food_offers_store_id ON food_offers (store_id);

CREATE TABLE IF NOT EXISTS food_blogs (
  id TEXT PRIMARY KEY,
  store_id TEXT NOT NULL REFERENCES food_stores(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  excerpt TEXT NOT NULL,
  content_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  author TEXT NOT NULL,
  published_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  related_product_ids_json JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE INDEX IF NOT EXISTS idx_food_blogs_store_id ON food_blogs (store_id);

CREATE TABLE IF NOT EXISTS food_orders (
  id TEXT PRIMARY KEY,
  ticket_number TEXT NOT NULL UNIQUE,
  branch_id TEXT NOT NULL REFERENCES food_branches(id),
  store_id TEXT NOT NULL REFERENCES food_stores(id),
  fulfillment_mode TEXT NOT NULL CHECK (fulfillment_mode IN ('delivery', 'pickup', 'dine_in', 'drive_thru')),
  payment_method TEXT NOT NULL CHECK (payment_method IN ('card', 'cash', 'apple_pay', 'wallet')),
  customer_name TEXT NOT NULL,
  delivery_address TEXT NOT NULL DEFAULT '',
  promo_code TEXT,
  subtotal NUMERIC(10, 2) NOT NULL,
  discount NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
  delivery_fee NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
  tax NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
  tip NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
  total NUMERIC(10, 2) NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('confirmed', 'preparing', 'packing', 'out_for_delivery', 'delivered')),
  pickup_pin TEXT NOT NULL,
  timeline_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_food_orders_store_created ON food_orders (store_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_food_orders_status ON food_orders (status);

CREATE TABLE IF NOT EXISTS food_order_items (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES food_orders(id) ON DELETE CASCADE,
  product_id TEXT NOT NULL REFERENCES food_products(id),
  product_name TEXT NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_price NUMERIC(10, 2) NOT NULL,
  line_total NUMERIC(10, 2) NOT NULL,
  selected_options_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  special_instructions TEXT NOT NULL DEFAULT ''
);

CREATE INDEX IF NOT EXISTS idx_food_order_items_order_id ON food_order_items (order_id);
`;

const FOOD_SEED_SQL = `
INSERT INTO food_branches (id, slug, name, city, district, address, operating_hours, delivery_radius_km, badge)
VALUES
  ('branch-downtown', 'downtown-central', 'Downtown Central', 'Austin', 'Congress Ave', '400 Congress Ave, Austin, TX 78701', '06:00 - 02:00', 6.50, '24/7 Flagship'),
  ('branch-westside', 'westside-plaza', 'Westside Plaza', 'Austin', 'Zilker', '1820 Barton Springs Rd, Austin, TX 78704', '07:00 - 23:30', 8.00, 'Drive-Thru Hub'),
  ('branch-midtown', 'midtown-tech', 'Midtown Tech Hub', 'Austin', 'Domain North', '11600 Century Oaks Terrace, Austin, TX 78758', '06:30 - 00:00', 7.00, 'Express Kitchen')
ON CONFLICT (id) DO NOTHING;

INSERT INTO food_brands (id, slug, name, tagline, cuisine, accent_color, secondary_color)
VALUES
  ('brand-mcdonalds', 'mcdonalds', 'McDonald''s', 'I''m Lovin'' It', 'Burgers & Fries', '#DA291C', '#FFC72C'),
  ('brand-kfc', 'kfc', 'KFC', 'It''s Finger Lickin'' Good', 'Fried Chicken', '#E4002B', '#202124'),
  ('brand-dominos', 'dominos-pizza', 'Domino''s Pizza', 'Hot & Fresh Delivered', 'Pizza & Sides', '#006491', '#E31837'),
  ('brand-burger-king', 'burger-king', 'Burger King', 'Have It Your Way', 'Flame-Grilled Burgers', '#D62300', '#F5EBDC'),
  ('brand-taco-bell', 'taco-bell', 'Taco Bell', 'Live Más', 'Tex-Mex', '#702082', '#A77BCA'),
  ('brand-starbucks', 'starbucks', 'Starbucks', 'Crafted Coffee & Bakery', 'Coffee & Café', '#00704A', '#D4E9E2'),
  ('brand-subway', 'subway', 'Subway', 'Eat Fresh', 'Subs & Wraps', '#008C15', '#FFC600')
ON CONFLICT (id) DO NOTHING;

INSERT INTO food_stores (id, branch_id, brand_id, store_code, name, address, delivery_fee, min_order, eta_mins, is_open, supports_drive_thru, supports_dine_in, rating)
VALUES
  ('store-dt-mcd', 'branch-downtown', 'brand-mcdonalds', 'DT-MCD-01', 'McDonald''s — Congress Ave', '412 Congress Ave, Austin, TX 78701', 2.49, 10.00, 18, TRUE, FALSE, TRUE, 4.60),
  ('store-dt-kfc', 'branch-downtown', 'brand-kfc', 'DT-KFC-02', 'KFC — 6th Street Kitchen', '510 E 6th St, Austin, TX 78701', 2.99, 12.00, 22, TRUE, FALSE, TRUE, 4.50),
  ('store-dt-dominos', 'branch-downtown', 'brand-dominos', 'DT-DOM-03', 'Domino''s Pizza — Downtown', '308 W 4th St, Austin, TX 78701', 3.49, 15.00, 26, TRUE, FALSE, FALSE, 4.70),
  ('store-dt-starbucks', 'branch-downtown', 'brand-starbucks', 'DT-SBX-04', 'Starbucks — Capitol Plaza', '401 Congress Ave Suite 100, Austin, TX 78701', 1.99, 8.00, 14, TRUE, FALSE, TRUE, 4.80),
  ('store-ws-bk', 'branch-westside', 'brand-burger-king', 'WS-BK-01', 'Burger King — Zilker Drive-Thru', '1802 Barton Springs Rd, Austin, TX 78704', 2.49, 10.00, 20, TRUE, TRUE, TRUE, 4.40),
  ('store-ws-tacobell', 'branch-westside', 'brand-taco-bell', 'WS-TB-02', 'Taco Bell — Barton Springs', '1910 S Lamar Blvd, Austin, TX 78704', 1.99, 9.00, 17, TRUE, TRUE, TRUE, 4.50),
  ('store-ws-subway', 'branch-westside', 'brand-subway', 'WS-SUB-03', 'Subway — Westside Plaza', '1844 Barton Springs Rd, Austin, TX 78704', 1.99, 8.00, 15, TRUE, FALSE, TRUE, 4.60),
  ('store-ws-mcd', 'branch-westside', 'brand-mcdonalds', 'WS-MCD-04', 'McDonald''s — South Lamar', '2100 S Lamar Blvd, Austin, TX 78704', 2.49, 10.00, 19, TRUE, TRUE, TRUE, 4.55),
  ('store-mt-dominos', 'branch-midtown', 'brand-dominos', 'MT-DOM-01', 'Domino''s Pizza — Domain North', '11501 Rock Rose Ave, Austin, TX 78758', 2.99, 15.00, 24, TRUE, FALSE, TRUE, 4.75),
  ('store-mt-starbucks', 'branch-midtown', 'brand-starbucks', 'MT-SBX-02', 'Starbucks — Tech Campus', '11620 Century Oaks Terrace, Austin, TX 78758', 1.49, 7.00, 12, TRUE, TRUE, TRUE, 4.85),
  ('store-mt-kfc', 'branch-midtown', 'brand-kfc', 'MT-KFC-03', 'KFC — Midtown Express', '11410 Century Oaks Terrace, Austin, TX 78758', 2.99, 12.00, 21, TRUE, TRUE, TRUE, 4.45),
  ('store-mt-subway', 'branch-midtown', 'brand-subway', 'MT-SUB-04', 'Subway — Domain Hub', '11700 Domain Blvd, Austin, TX 78758', 1.99, 8.00, 16, TRUE, FALSE, TRUE, 4.65)
ON CONFLICT (id) DO NOTHING;

INSERT INTO food_menus (id, store_id, name, schedule_label, time_window, is_default)
VALUES
  ('menu-dt-mcd-allday', 'store-dt-mcd', 'All-Day Classics', 'Lunch & Dinner', '10:30 - 02:00', TRUE),
  ('menu-dt-mcd-breakfast', 'store-dt-mcd', 'McCafé Morning', 'Breakfast', '06:00 - 10:30', FALSE),
  ('menu-dt-kfc-allday', 'store-dt-kfc', 'Signature Buckets & Tenders', 'All Day', '10:00 - 00:00', TRUE),
  ('menu-dt-dominos-allday', 'store-dt-dominos', 'Hand-Tossed & Pan Pizzas', 'All Day', '10:30 - 02:00', TRUE),
  ('menu-dt-starbucks-allday', 'store-dt-starbucks', 'Espresso & Bakery', 'All Day', '06:00 - 21:00', TRUE),
  ('menu-ws-bk-allday', 'store-ws-bk', 'Flame-Grilled Favorites', 'Lunch & Dinner', '10:30 - 23:30', TRUE),
  ('menu-ws-tacobell-allday', 'store-ws-tacobell', 'Cravings & Cantina', 'All Day', '08:00 - 23:30', TRUE),
  ('menu-ws-subway-allday', 'store-ws-subway', 'Freshly Baked Subs', 'All Day', '07:30 - 22:00', TRUE),
  ('menu-ws-mcd-allday', 'store-ws-mcd', 'Drive-Thru Favorites', 'All Day', '07:00 - 23:30', TRUE),
  ('menu-mt-dominos-allday', 'store-mt-dominos', 'Artisan & Feast Pizzas', 'All Day', '10:30 - 00:00', TRUE),
  ('menu-mt-starbucks-allday', 'store-mt-starbucks', 'Cold Brew & Reserve', 'All Day', '06:30 - 21:30', TRUE),
  ('menu-mt-kfc-allday', 'store-mt-kfc', 'Crispy Boxes & Bowls', 'All Day', '10:30 - 23:00', TRUE),
  ('menu-mt-subway-allday', 'store-mt-subway', 'Signature Series & Bowls', 'All Day', '08:00 - 22:00', TRUE)
ON CONFLICT (id) DO NOTHING;

INSERT INTO food_products (id, store_id, menu_id, category_id, name, description, base_price, calories, prep_mins, is_bestseller, is_spicy, is_veg, option_groups_json)
VALUES
  ('prod-dt-mcd-bigmac', 'store-dt-mcd', 'menu-dt-mcd-allday', 'burgers', 'Big Mac Meal', 'Double beef patties, special sauce, lettuce, cheese, pickles, onions, medium fries and drink.', 11.49, 1080, 7, TRUE, FALSE, FALSE, '[{"id":"size","name":"Meal Size","required":true,"options":[{"id":"med","label":"Medium","priceDelta":0},{"id":"lrg","label":"Large","priceDelta":1.50}]}]'::jsonb),
  ('prod-dt-mcd-mcspicy', 'store-dt-mcd', 'menu-dt-mcd-allday', 'chicken', 'Spicy McCrispy Deluxe', 'Crispy southern-style chicken fillet with spicy pepper sauce, shredded lettuce, and Roma tomatoes.', 7.89, 530, 8, TRUE, TRUE, FALSE, '[{"id":"extras","name":"Add-ons","required":false,"options":[{"id":"cheese","label":"Extra Cheddar","priceDelta":0.80},{"id":"bacon","label":"Applewood Bacon","priceDelta":1.60}]}]'::jsonb),
  ('prod-dt-mcd-fries', 'store-dt-mcd', 'menu-dt-mcd-allday', 'sides', 'World Famous Fries', 'Golden, crispy french fries lightly salted and served piping hot.', 3.99, 320, 4, TRUE, FALSE, TRUE, '[{"id":"size","name":"Size","required":true,"options":[{"id":"sm","label":"Small","priceDelta":-0.70},{"id":"med","label":"Medium","priceDelta":0},{"id":"lrg","label":"Large","priceDelta":0.90}]}]'::jsonb),
  ('prod-dt-mcd-eggmcmuffin', 'store-dt-mcd', 'menu-dt-mcd-breakfast', 'breakfast', 'Egg McMuffin', 'Freshly cracked egg, Canadian bacon, and melted American cheese on a toasted English muffin.', 5.49, 310, 5, FALSE, FALSE, FALSE, '[]'::jsonb),
  ('prod-dt-kfc-bucket', 'store-dt-kfc', 'menu-dt-kfc-allday', 'chicken', '8-Piece Original Recipe Bucket', 'Eight pieces of Original Recipe chicken with two large mashed potatoes and four warm biscuits.', 24.99, 2640, 14, TRUE, FALSE, FALSE, '[{"id":"style","name":"Recipe","required":true,"options":[{"id":"orig","label":"Original Recipe","priceDelta":0},{"id":"crispy","label":"Extra Crispy","priceDelta":0},{"id":"spicy","label":"Nashville Hot","priceDelta":1.00}]}]'::jsonb),
  ('prod-dt-kfc-sandwich', 'store-dt-kfc', 'menu-dt-kfc-allday', 'burgers', 'Spicy Famous Chicken Sandwich', 'Extra-crispy chicken breast fillet, spicy mayo, and thick-cut pickles on a toasted brioche bun.', 6.99, 620, 7, TRUE, TRUE, FALSE, '[]'::jsonb),
  ('prod-dt-kfc-coleslaw', 'store-dt-kfc', 'menu-dt-kfc-allday', 'sides', 'Classic Creamy Coleslaw', 'Freshly shredded cabbage and carrots tossed in tangy signature dressing.', 3.29, 170, 2, FALSE, FALSE, TRUE, '[]'::jsonb),
  ('prod-dt-dom-pepperoni', 'store-dt-dominos', 'menu-dt-dominos-allday', 'pizza', 'ExtravaganZZa Pepperoni Pizza', 'Double pepperoni, mozzarella, provolone, and garlic-seasoned hand-tossed crust.', 16.99, 1920, 15, TRUE, FALSE, FALSE, '[{"id":"size","name":"Crust Size","required":true,"options":[{"id":"med","label":"Medium 12\"","priceDelta":0},{"id":"lrg","label":"Large 14\"","priceDelta":3.00},{"id":"xl","label":"Brooklyn 16\"","priceDelta":5.50}]}]'::jsonb),
  ('prod-dt-dom-margherita', 'store-dt-dominos', 'menu-dt-dominos-allday', 'pizza', 'Pacific Veggie Artisan Pizza', 'Roasted red peppers, spinach, mushrooms, feta, provolone, and diced tomatoes.', 15.49, 1540, 14, FALSE, FALSE, TRUE, '[{"id":"crust","name":"Crust Style","required":true,"options":[{"id":"hand","label":"Hand Tossed","priceDelta":0},{"id":"thin","label":"Crunchy Thin","priceDelta":0},{"id":"pan","label":"Handmade Pan","priceDelta":1.50}]}]'::jsonb),
  ('prod-dt-dom-lavacake', 'store-dt-dominos', 'menu-dt-dominos-allday', 'desserts', 'Chocolate Lava Crunch Cakes', 'Oven-baked chocolate cakes with a molten fudge center dusted with powdered sugar (2 pcs).', 6.49, 680, 8, TRUE, FALSE, TRUE, '[]'::jsonb),
  ('prod-dt-sbx-caramel', 'store-dt-starbucks', 'menu-dt-starbucks-allday', 'coffee', 'Iced Caramel Macchiato', 'Rich espresso poured over cold milk, vanilla syrup, ice, and caramel drizzle.', 5.95, 250, 4, TRUE, FALSE, TRUE, '[{"id":"size","name":"Cup Size","required":true,"options":[{"id":"tall","label":"Tall 12oz","priceDelta":-0.60},{"id":"grande","label":"Grande 16oz","priceDelta":0},{"id":"venti","label":"Venti 24oz","priceDelta":0.80}]},{"id":"milk","name":"Milk Choice","required":false,"options":[{"id":"oat","label":"Oatmilk","priceDelta":0.70},{"id":"almond","label":"Almondmilk","priceDelta":0.70}]}]'::jsonb),
  ('prod-dt-sbx-croissant', 'store-dt-starbucks', 'menu-dt-starbucks-allday', 'bakery', 'Spinach, Feta & Egg White Wrap', 'Cage-free egg whites, spinach, feta cheese, and sun-dried tomato cream cheese in a whole-wheat wrap.', 5.25, 290, 4, FALSE, FALSE, TRUE, '[]'::jsonb),
  ('prod-ws-bk-whopper', 'store-ws-bk', 'menu-ws-bk-allday', 'burgers', 'Flame-Grilled Whopper', 'Quarter-pound flame-grilled beef patty topped with tomatoes, lettuce, mayo, pickles, and onions.', 8.29, 670, 7, TRUE, FALSE, FALSE, '[{"id":"patty","name":"Patty Option","required":true,"options":[{"id":"single","label":"Single Beef","priceDelta":0},{"id":"double","label":"Double Beef","priceDelta":2.40}]}]'::jsonb),
  ('prod-ws-bk-rings', 'store-ws-bk', 'menu-ws-bk-allday', 'sides', 'Crispy Onion Rings', 'Golden-brown battered onion rings served with zesty dipping sauce.', 3.79, 410, 4, FALSE, FALSE, TRUE, '[]'::jsonb),
  ('prod-ws-tb-crunchwrap', 'store-ws-tacobell', 'menu-ws-tacobell-allday', 'tacos', 'Crunchwrap Supreme', 'Seasoned beef, warm nacho cheese sauce, crispy tostada shell, sour cream, lettuce, and tomatoes grilled in a tortilla.', 6.19, 540, 6, TRUE, FALSE, FALSE, '[{"id":"protein","name":"Protein Swap","required":false,"options":[{"id":"beans","label":"Black Beans (Veg)","priceDelta":0},{"id":"steak","label":"Grilled Steak","priceDelta":1.30}]}]'::jsonb),
  ('prod-ws-tb-baja', 'store-ws-tacobell', 'menu-ws-tacobell-allday', 'drinks', 'Baja Blast Freeze', 'Tropical lime slushie blended ice cold.', 3.49, 190, 2, TRUE, FALSE, TRUE, '[]'::jsonb),
  ('prod-ws-sub-turkey', 'store-ws-subway', 'menu-ws-subway-allday', 'sandwiches', 'Oven-Roasted Turkey Footlong', 'Sliced oven-roasted turkey breast on freshly baked Artisan Italian bread with crisp veggies.', 10.49, 560, 6, TRUE, FALSE, FALSE, '[{"id":"bread","name":"Bread","required":true,"options":[{"id":"italian","label":"Artisan Italian","priceDelta":0},{"id":"herbs","label":"Italian Herbs & Cheese","priceDelta":0.50},{"id":"wheat","label":"Multigrain","priceDelta":0}]}]'::jsonb),
  ('prod-ws-sub-veggie', 'store-ws-subway', 'menu-ws-subway-allday', 'sandwiches', 'Veggie Delite 6-Inch', 'Crisp lettuce, spinach, tomatoes, cucumbers, green peppers, and red onions with vinaigrette.', 6.29, 230, 5, FALSE, FALSE, TRUE, '[]'::jsonb),
  ('prod-ws-mcd-qpc', 'store-ws-mcd', 'menu-ws-mcd-allday', 'burgers', 'Quarter Pounder with Cheese', 'Fresh quarter-pound beef patty cooked when ordered with two slices of melted American cheese.', 7.99, 520, 7, TRUE, FALSE, FALSE, '[]'::jsonb),
  ('prod-ws-mcd-mcflurry', 'store-ws-mcd', 'menu-ws-mcd-allday', 'desserts', 'OREO McFlurry', 'Creamy vanilla soft serve swirled with crunchy OREO cookie pieces.', 4.49, 510, 3, TRUE, FALSE, TRUE, '[]'::jsonb),
  ('prod-mt-dom-meatzza', 'store-mt-dominos', 'menu-mt-dominos-allday', 'pizza', 'Philly Cheese Steak Pizza', 'Tender slices of steak, onions, green peppers, mushrooms, provolone, and American cheese.', 17.49, 1880, 15, TRUE, FALSE, FALSE, '[]'::jsonb),
  ('prod-mt-dom-wings', 'store-mt-dominos', 'menu-mt-dominos-allday', 'chicken', 'Hot Buffalo Chicken Wings', '8-piece bone-in wings tossed in tangy hot buffalo sauce with ranch dip.', 9.99, 720, 10, FALSE, TRUE, FALSE, '[]'::jsonb),
  ('prod-mt-sbx-coldbrew', 'store-mt-starbucks', 'menu-mt-starbucks-allday', 'coffee', 'Vanilla Sweet Cream Cold Brew', 'Slow-steeped cold brew topped with house-made vanilla sweet cream.', 5.45, 110, 3, TRUE, FALSE, TRUE, '[]'::jsonb),
  ('prod-mt-sbx-brownie', 'store-mt-starbucks', 'menu-mt-starbucks-allday', 'bakery', 'Double Chocolate Brownie', 'Rich dark chocolate brownie with chunks of semi-sweet chocolate.', 4.15, 480, 2, FALSE, FALSE, TRUE, '[]'::jsonb),
  ('prod-mt-kfc-tenders', 'store-mt-kfc', 'menu-mt-kfc-allday', 'chicken', '5pc Crispy Tenders Combo', 'Five all-white-meat crispy chicken tenders with fries, biscuit, and comeback sauce.', 11.99, 980, 8, TRUE, FALSE, FALSE, '[]'::jsonb),
  ('prod-mt-kfc-bowl', 'store-mt-kfc', 'menu-mt-kfc-allday', 'chicken', 'Famous Bowl', 'Creamy mashed potatoes, sweet corn, crispy popcorn chicken, home-style gravy, and three-cheese blend.', 7.49, 710, 6, TRUE, FALSE, FALSE, '[]'::jsonb),
  ('prod-mt-sub-steak', 'store-mt-subway', 'menu-mt-subway-allday', 'sandwiches', 'Philly Steak & Cheese Sub', 'Juicy shaved steak, melted provolone, green peppers, and red onions toasted to perfection.', 11.79, 720, 7, TRUE, FALSE, FALSE, '[]'::jsonb),
  ('prod-mt-sub-cookie', 'store-mt-subway', 'menu-mt-subway-allday', 'desserts', 'Chocolate Chip Cookie Trio', 'Three soft-baked chocolate chip cookies fresh from the oven.', 3.49, 630, 2, FALSE, FALSE, TRUE, '[]'::jsonb)
ON CONFLICT (id) DO NOTHING;

INSERT INTO food_catalogs (id, store_id, title, subtitle, season_tag, featured_product_ids_json)
VALUES
  ('cat-dt-mcd', 'store-dt-mcd', 'Late-Night Congress Cravings', 'Fast-fired burgers and golden fries ready until 2 AM.', 'Downtown Spotlight', '["prod-dt-mcd-bigmac","prod-dt-mcd-mcspicy","prod-dt-mcd-fries"]'::jsonb),
  ('cat-dt-kfc', 'store-dt-kfc', 'Game-Day Chicken Buckets', 'Shareable buckets and spicy sandwiches built for groups.', 'Crowd Pleasers', '["prod-dt-kfc-bucket","prod-dt-kfc-sandwich"]'::jsonb),
  ('cat-dt-dom', 'store-dt-dominos', 'Fresh Out of the Brick Oven', 'Hand-tossed classics and molten chocolate desserts.', 'Oven Hot', '["prod-dt-dom-pepperoni","prod-dt-dom-lavacake"]'::jsonb),
  ('cat-dt-sbx', 'store-dt-starbucks', 'Morning Power Pairings', 'Barista-crafted espresso and warm breakfast wraps.', 'Morning Fuel', '["prod-dt-sbx-caramel","prod-dt-sbx-croissant"]'::jsonb),
  ('cat-ws-bk', 'store-ws-bk', 'Zilker Drive-Thru Hits', 'Flame-grilled classics and crispy sides on the move.', 'Drive-Thru Picks', '["prod-ws-bk-whopper","prod-ws-bk-rings"]'::jsonb),
  ('cat-ws-tb', 'store-ws-tacobell', 'Baja & Crunch Favorites', 'Bold Tex-Mex flavors paired with icy Baja Blast.', 'Fan Favorites', '["prod-ws-tb-crunchwrap","prod-ws-tb-baja"]'::jsonb),
  ('cat-ws-sub', 'store-ws-subway', 'Fresh Baked Sub Lineup', 'Made-to-order footlongs with crisp market greens.', 'Eat Fresh', '["prod-ws-sub-turkey","prod-ws-sub-veggie"]'::jsonb),
  ('cat-ws-mcd', 'store-ws-mcd', 'South Lamar Quick Picks', 'Freshly seared beef and chilled soft serve treats.', 'Quick Bites', '["prod-ws-mcd-qpc","prod-ws-mcd-mcflurry"]'::jsonb),
  ('cat-mt-dom', 'store-mt-dominos', 'Tech Campus Team Feasts', 'Savory specialty pies and spicy buffalo wings.', 'Team Orders', '["prod-mt-dom-meatzza","prod-mt-dom-wings"]'::jsonb),
  ('cat-mt-sbx', 'store-mt-starbucks', 'Cold Brew & Focus', 'Slow-steeped cold brew and bakery indulgences.', 'Desk Fuel', '["prod-mt-sbx-coldbrew","prod-mt-sbx-brownie"]'::jsonb),
  ('cat-mt-kfc', 'store-mt-kfc', 'Midtown Express Combos', 'Crispy tenders and hearty Famous Bowls in minutes.', 'Express Lunch', '["prod-mt-kfc-tenders","prod-mt-kfc-bowl"]'::jsonb),
  ('cat-mt-sub', 'store-mt-subway', 'Toasted Protein Subs', 'Hot toasted steak subs and warm baked cookies.', 'Chef Series', '["prod-mt-sub-steak","prod-mt-sub-cookie"]'::jsonb)
ON CONFLICT (id) DO NOTHING;

INSERT INTO food_offers (id, store_id, code, title, discount_type, discount_value, min_order, max_discount, valid_until)
VALUES
  ('off-dt-mcd-20', 'store-dt-mcd', 'CRAVE20', '20% Off Orders Over $15', 'percent', 20.00, 15.00, 8.00, '2027-12-31T23:59:59Z'),
  ('off-dt-mcd-free', 'store-dt-mcd', 'FREEDEL', 'Free Delivery on Orders $12+', 'free_delivery', 0.00, 12.00, NULL, '2027-12-31T23:59:59Z'),
  ('off-dt-kfc-5', 'store-dt-kfc', 'BUCKET5', '$5 Off Any Bucket Order', 'flat', 5.00, 20.00, 5.00, '2027-12-31T23:59:59Z'),
  ('off-dt-dom-bogo', 'store-dt-dominos', 'PIZZABOGO', 'BOGO Half-Cart Pizza Deal', 'bogo', 50.00, 15.00, 17.00, '2027-12-31T23:59:59Z'),
  ('off-dt-sbx-15', 'store-dt-starbucks', 'MORNING15', '15% Off Morning Coffee Runs', 'percent', 15.00, 10.00, 5.00, '2027-12-31T23:59:59Z'),
  ('off-ws-bk-3', 'store-ws-bk', 'KING3', '$3 Off Flame-Grilled Orders', 'flat', 3.00, 12.00, 3.00, '2027-12-31T23:59:59Z'),
  ('off-ws-tb-free', 'store-ws-tacobell', 'BAJAFREE', 'Free Delivery Over $10', 'free_delivery', 0.00, 10.00, NULL, '2027-12-31T23:59:59Z'),
  ('off-ws-sub-bogo', 'store-ws-subway', 'SUBBOGO', 'Buy One Get One Sub Credit', 'bogo', 50.00, 12.00, 10.50, '2027-12-31T23:59:59Z'),
  ('off-ws-mcd-15', 'store-ws-mcd', 'LAMAR15', '15% Off South Lamar Orders', 'percent', 15.00, 12.00, 6.00, '2027-12-31T23:59:59Z'),
  ('off-mt-dom-5', 'store-mt-dominos', 'TECH5', '$5 Off Tech Hub Pizza Night', 'flat', 5.00, 18.00, 5.00, '2027-12-31T23:59:59Z'),
  ('off-mt-sbx-free', 'store-mt-starbucks', 'BREWSHIP', 'Free Delivery on Cold Brew', 'free_delivery', 0.00, 9.00, NULL, '2027-12-31T23:59:59Z'),
  ('off-mt-kfc-20', 'store-mt-kfc', 'CRISPY20', '20% Off Tenders & Bowls', 'percent', 20.00, 14.00, 7.00, '2027-12-31T23:59:59Z'),
  ('off-mt-sub-4', 'store-mt-subway', 'FRESH4', '$4 Off Footlong Combos', 'flat', 4.00, 14.00, 4.00, '2027-12-31T23:59:59Z')
ON CONFLICT (id) DO NOTHING;

INSERT INTO food_blogs (id, store_id, title, excerpt, content_json, author, published_at, related_product_ids_json)
VALUES
  ('blog-dt-mcd', 'store-dt-mcd', 'Inside Our Congress Ave Express Grill Line', 'How the Downtown Central kitchen keeps fries crisp and burgers hot during peak midnight rushes.', '["Our Congress Ave kitchen uses dual-zone holding stations so fries stay crisp for every courier pickup.","Pairing the Spicy McCrispy Deluxe with a large World Famous Fries remains our #1 late-night combo."]'::jsonb, 'Maya Lin, Kitchen Ops', '2026-10-15T14:00:00Z', '["prod-dt-mcd-bigmac","prod-dt-mcd-mcspicy"]'::jsonb),
  ('blog-dt-kfc', 'store-dt-kfc', '11 Herbs & Spices: Pressure-Fried to Order', 'Why our 6th Street team batches Original Recipe buckets every 18 minutes.', '["Consistent pressure-frying locks in moisture while delivering a shatteringly crisp golden crust.","Try upgrading your bucket to Nashville Hot for an extra kick."]'::jsonb, 'Marcus Vance', '2026-10-18T11:30:00Z', '["prod-dt-kfc-bucket","prod-dt-kfc-sandwich"]'::jsonb),
  ('blog-dt-dom', 'store-dt-dominos', 'Garlic-Seasoned Crusts & 450°F Deck Ovens', 'A peek behind the Domino''s Downtown make-line from hand-stretched dough to doorstep box.', '["Every hand-tossed crust is brushed with roasted garlic oil the moment it leaves our conveyor oven.","Finish the meal with molten Chocolate Lava Crunch Cakes."]'::jsonb, 'Elena Rostova', '2026-10-20T16:15:00Z', '["prod-dt-dom-pepperoni","prod-dt-dom-lavacake"]'::jsonb),
  ('blog-dt-sbx', 'store-dt-starbucks', 'Balancing Blonde Espresso with Oatmilk', 'Barista tips for customizing your Iced Caramel Macchiato.', '["Swapping to steamed or cold-poured oatmilk highlights the toasted caramel notes without extra heaviness."]'::jsonb, 'Devon Brooks', '2026-10-22T09:00:00Z', '["prod-dt-sbx-caramel","prod-dt-sbx-croissant"]'::jsonb),
  ('blog-ws-bk', 'store-ws-bk', 'Why Flame-Grilling Still Rules Zilker', 'Open-flame searing gives every Whopper its signature smoky char.', '["Our Westside drive-thru flame broiler runs at 630 degrees to sear patties in under three minutes."]'::jsonb, 'Carlos Mendez', '2026-10-25T13:00:00Z', '["prod-ws-bk-whopper","prod-ws-bk-rings"]'::jsonb),
  ('blog-ws-tb', 'store-ws-tacobell', 'The Crunchwrap Texture Equation', 'Hot, cold, soft, and crunchy layered inside one hexagonal grill.', '["A freshly pressed tostada shell inside a warm flour tortilla creates that unmistakable Crunchwrap snap."]'::jsonb, 'Priya Nair', '2026-10-27T18:00:00Z', '["prod-ws-tb-crunchwrap","prod-ws-tb-baja"]'::jsonb),
  ('blog-ws-sub', 'store-ws-subway', 'Freshly Baked Bread Every Four Hours', 'How Westside Plaza times Artisan Italian and Herbs & Cheese loaves.', '["Crusty on the outside, pillowy inside—our bread timers ensure every footlong tastes bakery-fresh."]'::jsonb, 'Hannah Cole', '2026-10-28T10:45:00Z', '["prod-ws-sub-turkey","prod-ws-sub-veggie"]'::jsonb),
  ('blog-mt-dom', 'store-mt-dominos', 'Feeding Late-Night Engineering Sprints', 'Large specialty pies and buffalo wings ready for Domain teams.', '["Group orders over $18 unlock $5 off with TECH5—ideal for release nights."]'::jsonb, 'Samir Patel', '2026-11-01T19:00:00Z', '["prod-mt-dom-meatzza","prod-mt-dom-wings"]'::jsonb)
ON CONFLICT (id) DO NOTHING;

INSERT INTO food_orders (
  id, ticket_number, branch_id, store_id, fulfillment_mode, payment_method,
  customer_name, delivery_address, promo_code, subtotal, discount,
  delivery_fee, tax, tip, total, status, pickup_pin, timeline_json, created_at
)
VALUES (
  'ord-seed-1001',
  'ORD-10001',
  'branch-downtown',
  'store-dt-mcd',
  'delivery',
  'card',
  'Alex Rivera',
  '708 Lavaca St, Apt 4B, Austin, TX 78701',
  'CRAVE20',
  15.48,
  3.10,
  2.49,
  1.02,
  3.00,
  18.89,
  'preparing',
  '4829',
  '[{"status":"confirmed","label":"Order Confirmed","timestamp":"2026-11-29T11:10:00Z","note":"Sent to McDonald''s — Congress Ave kitchen"},{"status":"preparing","label":"Kitchen Preparing","timestamp":"2026-11-29T11:13:00Z","note":"Crew is grilling and packing your items"}]'::jsonb,
  '2026-11-29T11:10:00Z'
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO food_order_items (
  id, order_id, product_id, product_name, quantity, unit_price, line_total, selected_options_json, special_instructions
)
VALUES
  ('oi-seed-1001-1', 'ord-seed-1001', 'prod-dt-mcd-bigmac', 'Big Mac Meal', 1, 11.49, 11.49, '[{"group":"Meal Size","choice":"Medium","priceDelta":0}]'::jsonb, 'Extra pickles please'),
  ('oi-seed-1001-2', 'ord-seed-1001', 'prod-dt-mcd-fries', 'World Famous Fries', 1, 3.99, 3.99, '[{"group":"Size","choice":"Medium","priceDelta":0}]'::jsonb, '')
ON CONFLICT (id) DO NOTHING;
`;

async function runSchemaAndSeed(): Promise<void> {
  const client = await getDbPool().connect();
  try {
    await client.query("BEGIN");
    await client.query("SELECT pg_advisory_xact_lock(948271)");
    await client.query(FOOD_DDL_SQL);

    const existing = await client.query<{ count: string }>(
      "SELECT COUNT(*)::text AS count FROM food_branches"
    );
    const branchCount = Number(existing.rows[0]?.count ?? 0);
    if (branchCount === 0) {
      await client.query(FOOD_SEED_SQL);
      logger.info("Food schema initialized and seeded");
    }

    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw error;
  } finally {
    client.release();
  }
}

/**
 * Ensures the CraveHub food tables exist and starter seed rows are present.
 * Safe to call repeatedly across HMR reloads and existing Postgres volumes.
 */
export async function ensureFoodSchemaSeeded(): Promise<void> {
  if (!globalThis.__foodSchemaSeedPromise) {
    globalThis.__foodSchemaSeedPromise = runSchemaAndSeed().catch((error) => {
      globalThis.__foodSchemaSeedPromise = undefined;
      throw error;
    });
  }

  return globalThis.__foodSchemaSeedPromise;
}
