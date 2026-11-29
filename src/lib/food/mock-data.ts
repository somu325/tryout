import type {
  BlogPost,
  Branch,
  Brand,
  Catalog,
  Category,
  Offer,
  Order,
  Product,
  ProductOptionGroup,
  Store,
  StoreMenu,
} from "./types";

// -----------------------------------------------------------------------------
// Reusable Option Groups (shared across QSR brands cleanly)
// -----------------------------------------------------------------------------

function mealUpgradeGroup(
  mediumDelta = 3.2,
  largeDelta = 4.6,
): ProductOptionGroup {
  return {
    id: "meal-size",
    name: "Make It a Meal",
    required: true,
    multiSelect: false,
    choices: [
      {
        id: "solo",
        label: "A La Carte (Item Only)",
        priceDelta: 0,
        caloriesDelta: 0,
        isDefault: true,
      },
      {
        id: "medium-meal",
        label: "Medium Combo (+ Fries & Drink)",
        priceDelta: mediumDelta,
        caloriesDelta: 420,
      },
      {
        id: "large-meal",
        label: "Large Combo (+ Large Fries & Drink)",
        priceDelta: largeDelta,
        caloriesDelta: 610,
      },
    ],
  };
}

function chickenDipGroup(): ProductOptionGroup {
  return {
    id: "dipping-sauces",
    name: "Signature Dipping Sauces",
    required: false,
    multiSelect: true,
    choices: [
      {
        id: "kfc-comeback",
        label: "Signature Comeback Sauce",
        priceDelta: 0.45,
        caloriesDelta: 90,
      },
      {
        id: "honey-bbq",
        label: "Smoky Honey BBQ",
        priceDelta: 0.45,
        caloriesDelta: 75,
      },
      {
        id: "nashville-hot",
        label: "Nashville Hot Drizzle",
        priceDelta: 0.65,
        caloriesDelta: 60,
      },
      {
        id: "garlic-parmesan",
        label: "Roasted Garlic Ranch",
        priceDelta: 0.45,
        caloriesDelta: 110,
      },
    ],
  };
}

function burgerAddonGroup(): ProductOptionGroup {
  return {
    id: "burger-addons",
    name: "Customize Toppings",
    required: false,
    multiSelect: true,
    choices: [
      {
        id: "extra-cheese",
        label: "Double Aged Cheddar",
        priceDelta: 0.9,
        caloriesDelta: 110,
      },
      {
        id: "crispy-bacon",
        label: "Applewood Smoked Bacon",
        priceDelta: 1.5,
        caloriesDelta: 140,
      },
      {
        id: "jalapeno",
        label: "Fire-Roasted Jalapenos",
        priceDelta: 0.6,
        caloriesDelta: 15,
      },
      {
        id: "crispy-onions",
        label: "Crispy Onion Straws",
        priceDelta: 0.85,
        caloriesDelta: 95,
      },
    ],
  };
}

function pizzaSizeCrustGroup(): ProductOptionGroup[] {
  return [
    {
      id: "pizza-size",
      name: "Pizza Size",
      required: true,
      multiSelect: false,
      choices: [
        {
          id: "medium-12",
          label: 'Medium 12" (8 Slices)',
          priceDelta: 0,
          caloriesDelta: 0,
          isDefault: true,
        },
        {
          id: "large-14",
          label: 'Large 14" (8 Slices)',
          priceDelta: 3.5,
          caloriesDelta: 480,
        },
        {
          id: "xl-16",
          label: 'Brooklyn XL 16" (10 Slices)',
          priceDelta: 6.5,
          caloriesDelta: 920,
        },
      ],
    },
    {
      id: "pizza-crust",
      name: "Crust Style",
      required: true,
      multiSelect: false,
      choices: [
        {
          id: "hand-tossed",
          label: "Classic Hand-Tossed",
          priceDelta: 0,
          caloriesDelta: 0,
          isDefault: true,
        },
        {
          id: "handmade-pan",
          label: "Buttery Handmade Pan",
          priceDelta: 1.75,
          caloriesDelta: 240,
        },
        {
          id: "crunchy-thin",
          label: "Crunchy Thin Crust",
          priceDelta: 0,
          caloriesDelta: -140,
        },
        {
          id: "cheese-burst",
          label: "Molten Cheese-Stuffed Crust",
          priceDelta: 2.95,
          caloriesDelta: 360,
        },
      ],
    },
  ];
}

function tacoHeatGroup(): ProductOptionGroup {
  return {
    id: "taco-style",
    name: "Style & Heat",
    required: false,
    multiSelect: true,
    choices: [
      {
        id: "fresco",
        label: "Make It Fresco (Tomatoes)",
        priceDelta: 0,
        caloriesDelta: -50,
      },
      {
        id: "nacho-cheese",
        label: "Extra Warm Nacho Cheese",
        priceDelta: 0.85,
        caloriesDelta: 110,
      },
      {
        id: "diablo-pack",
        label: "Diablo & Fire Sauce Trio",
        priceDelta: 0,
        caloriesDelta: 15,
      },
    ],
  };
}

function coffeeSizeMilkGroup(): ProductOptionGroup[] {
  return [
    {
      id: "drink-size",
      name: "Cup Size",
      required: true,
      multiSelect: false,
      choices: [
        {
          id: "grande",
          label: "Grande (16 fl oz)",
          priceDelta: 0,
          caloriesDelta: 0,
          isDefault: true,
        },
        {
          id: "venti",
          label: "Venti (20 / 24 fl oz)",
          priceDelta: 0.85,
          caloriesDelta: 70,
        },
      ],
    },
    {
      id: "milk-choice",
      name: "Milk & Espresso Boost",
      required: false,
      multiSelect: true,
      choices: [
        {
          id: "oat-milk",
          label: "Creamy Oatmilk",
          priceDelta: 0.75,
          caloriesDelta: 15,
        },
        {
          id: "extra-shot",
          label: "Extra Blonde Espresso Shot",
          priceDelta: 1.1,
          caloriesDelta: 5,
        },
        {
          id: "cold-foam",
          label: "Vanilla Sweet Cream Cold Foam",
          priceDelta: 1.25,
          caloriesDelta: 110,
        },
      ],
    },
  ];
}

function subLengthGroup(): ProductOptionGroup[] {
  return [
    {
      id: "sub-size",
      name: "Sub Size",
      required: true,
      multiSelect: false,
      choices: [
        {
          id: "six-inch",
          label: '6" Fresh Sub',
          priceDelta: 0,
          caloriesDelta: 0,
          isDefault: true,
        },
        {
          id: "footlong",
          label: 'Footlong 12" Pro',
          priceDelta: 3.9,
          caloriesDelta: 420,
        },
      ],
    },
    {
      id: "sub-bread",
      name: "Artisan Bread",
      required: true,
      multiSelect: false,
      choices: [
        {
          id: "italian-herbs",
          label: "Italian Herbs & Cheese",
          priceDelta: 0,
          caloriesDelta: 40,
          isDefault: true,
        },
        {
          id: "multigrain",
          label: "Hearty Multigrain",
          priceDelta: 0,
          caloriesDelta: 0,
        },
        {
          id: "wrap",
          label: "Spinach Artisan Wrap",
          priceDelta: 0,
          caloriesDelta: -30,
        },
      ],
    },
  ];
}

// -----------------------------------------------------------------------------
// 1. Branches (Hubs / Cities)
// -----------------------------------------------------------------------------

export const BRANCHES: Branch[] = [
  {
    id: "branch-nyc",
    name: "Downtown Metro Hub",
    city: "New York",
    district: "Midtown & SoHo",
    address: "420 7th Ave, Herald Kitchen District, NY 10001",
    operatingHours: "Open 24 Hours",
    deliveryRadiusKm: 8.5,
    badge: "Flagship 24/7 Hub",
    activeCouriers: 34,
    avgDispatchMins: 14,
    summary:
      "Highest-volume urban kitchen cluster featuring McDonald's, KFC, Domino's, Starbucks Reserve, and Taco Bell.",
  },
  {
    id: "branch-sf",
    name: "Westside Tech Park",
    city: "San Francisco",
    district: "SOMA & Embarcadero",
    address: "680 Howard St, Bayfront Food Hall, CA 94105",
    operatingHours: "6:30 AM – 1:30 AM",
    deliveryRadiusKm: 7.0,
    badge: "Express Tech Corridor",
    activeCouriers: 22,
    avgDispatchMins: 16,
    summary:
      "Fast-lane office & campus fulfillment with dedicated Drive-Thru lanes and zero-wait pickup lockers.",
  },
  {
    id: "branch-chi",
    name: "Riverside Galleria",
    city: "Chicago",
    district: "River North",
    address: "215 W Ontario St, Galleria Plaza, IL 60654",
    operatingHours: "7:00 AM – 12:30 AM",
    deliveryRadiusKm: 9.0,
    badge: "Family Dine-In Plaza",
    activeCouriers: 19,
    avgDispatchMins: 18,
    summary:
      "Family-friendly multi-brand food court with late-night pizza ovens, flame-grilled burgers, and crispy chicken buckets.",
  },
  {
    id: "branch-atx",
    name: "Airport Terminal Express",
    city: "Austin",
    district: "Concourse B & South Congress",
    address: "3600 Presidential Blvd, Gate Hub B, TX 78719",
    operatingHours: "5:00 AM – 11:30 PM",
    deliveryRadiusKm: 6.0,
    badge: "10-Min Gate Pickup",
    activeCouriers: 15,
    avgDispatchMins: 11,
    summary:
      "Rapid-prep kitchen hub built for travelers and locals craving hot breakfast, espresso craft, and craveable tacos.",
  },
];

// -----------------------------------------------------------------------------
// 2. Brands (McDonald's, KFC, Domino's, Burger King, Taco Bell, Starbucks, Subway)
// -----------------------------------------------------------------------------

export const BRANDS: Brand[] = [
  {
    id: "mcdonalds",
    name: "McDonald's",
    shortName: "McDonald's",
    tagline: "Golden Arches Classics, Crispy McCrispy & McCafé",
    cuisine: "Burgers · Fries · Breakfast",
    accentColor: "#DA291C",
    secondaryColor: "#FFC72C",
    textOnAccent: "#FFFFFF",
    badgeText: "Golden Classics",
    rating: 4.8,
    avgPrepMins: 12,
  },
  {
    id: "kfc",
    name: "KFC",
    shortName: "KFC",
    tagline: "11 Herbs & Spices, Zinger Fillets & Family Buckets",
    cuisine: "Fried Chicken · Buckets · Tenders",
    accentColor: "#E4002B",
    secondaryColor: "#1F1A17",
    textOnAccent: "#FFFFFF",
    badgeText: "Finger Lickin' Hot",
    rating: 4.7,
    avgPrepMins: 15,
  },
  {
    id: "dominos",
    name: "Domino's Pizza",
    shortName: "Domino's",
    tagline: "Oven-Baked Hand-Tossed Pizzas & Garlic Bread Twists",
    cuisine: "Artisan Pizza · Pasta · Wings",
    accentColor: "#006491",
    secondaryColor: "#E31837",
    textOnAccent: "#FFFFFF",
    badgeText: "30-Min Oven Hot",
    rating: 4.8,
    avgPrepMins: 18,
  },
  {
    id: "burger-king",
    name: "Burger King",
    shortName: "Burger King",
    tagline: "Flame-Grilled Whoppers & Royal Crispy Sandwiches",
    cuisine: "Flame-Grilled Burgers · Onion Rings",
    accentColor: "#D62300",
    secondaryColor: "#FF8732",
    textOnAccent: "#FFFFFF",
    badgeText: "Flame-Grilled",
    rating: 4.6,
    avgPrepMins: 14,
  },
  {
    id: "taco-bell",
    name: "Taco Bell",
    shortName: "Taco Bell",
    tagline: "Crunchwrap Supremes, Tacos & Baja Blast Freeze",
    cuisine: "Tex-Mex · Tacos · Burritos",
    accentColor: "#702082",
    secondaryColor: "#B67CE8",
    textOnAccent: "#FFFFFF",
    badgeText: "Crave Mode",
    rating: 4.7,
    avgPrepMins: 11,
  },
  {
    id: "starbucks",
    name: "Starbucks",
    shortName: "Starbucks",
    tagline: "Small-Batch Espresso, Cold Brews & Warm Bakery",
    cuisine: "Specialty Coffee · Tea · Bakery",
    accentColor: "#00704A",
    secondaryColor: "#CBE8DD",
    textOnAccent: "#FFFFFF",
    badgeText: "Craft Roastery",
    rating: 4.9,
    avgPrepMins: 8,
  },
  {
    id: "subway",
    name: "Subway",
    shortName: "Subway",
    tagline: "Freshly Baked Footlongs, Protein Bowls & Cookies",
    cuisine: "Subs · Wraps · Fresh Salads",
    accentColor: "#008C15",
    secondaryColor: "#FFC600",
    textOnAccent: "#FFFFFF",
    badgeText: "Freshly Sliced",
    rating: 4.6,
    avgPrepMins: 10,
  },
];

// -----------------------------------------------------------------------------
// 3. Categories
// -----------------------------------------------------------------------------

export const CATEGORIES: Category[] = [
  {
    id: "burgers",
    name: "Burgers",
    description: "Flame-grilled & double-seared classics",
    sortOrder: 1,
  },
  {
    id: "chicken",
    name: "Fried Chicken",
    description: "Buckets, tenders & crispy fillets",
    sortOrder: 2,
  },
  {
    id: "pizza",
    name: "Pizza & Breads",
    description: "Hand-tossed crusts & molten cheese",
    sortOrder: 3,
  },
  {
    id: "tacos",
    name: "Tacos & Burritos",
    description: "Crunchy shells, grilled wraps & nachos",
    sortOrder: 4,
  },
  {
    id: "subs-wraps",
    name: "Subs & Wraps",
    description: "Oven-fresh footlongs & deli melts",
    sortOrder: 5,
  },
  {
    id: "sides",
    name: "Fries & Sides",
    description: "Golden fries, onion rings & biscuits",
    sortOrder: 6,
  },
  {
    id: "beverages",
    name: "Coffee & Drinks",
    description: "Espresso craft, shakes & chillers",
    sortOrder: 7,
  },
  {
    id: "desserts",
    name: "Desserts",
    description: "McFlurry, warm pies & bakery treats",
    sortOrder: 8,
  },
];

// -----------------------------------------------------------------------------
// 4. Stores (Multiple stores under each Branch)
// -----------------------------------------------------------------------------

export const STORES: Store[] = [
  // Branch 1: Downtown Metro Hub (5 stores)
  {
    id: "store-nyc-mcd",
    branchId: "branch-nyc",
    brandId: "mcdonalds",
    name: "McDonald's Herald Square Flagship",
    storeCode: "NYC-MCD-01",
    address: "420 7th Ave, Ground Atrium, NY",
    distanceKm: 0.4,
    deliveryFee: 1.49,
    minOrder: 8.0,
    etaMins: "12–18 min",
    isOpen: true,
    openHours: "Open 24 Hours",
    supportsDriveThru: false,
    supportsDineIn: true,
    rating: 4.8,
    reviewCount: 2480,
    featuredPromoCode: "MCNUGGET20",
    kitchenNote: "Dual-grill express line · Fresh batch fries every 4 minutes.",
  },
  {
    id: "store-nyc-kfc",
    branchId: "branch-nyc",
    brandId: "kfc",
    name: "KFC 8th Ave Crispy Kitchen",
    storeCode: "NYC-KFC-04",
    address: "442 8th Ave, Midtown West, NY",
    distanceKm: 0.7,
    deliveryFee: 1.99,
    minOrder: 10.0,
    etaMins: "15–22 min",
    isOpen: true,
    openHours: "10:00 AM – 2:00 AM",
    supportsDriveThru: false,
    supportsDineIn: true,
    rating: 4.7,
    reviewCount: 1640,
    featuredPromoCode: "KFCBUCKET15",
    kitchenNote: "Pressure-fried Original Recipe & Extra Crispy batches hourly.",
  },
  {
    id: "store-nyc-dom",
    branchId: "branch-nyc",
    brandId: "dominos",
    name: "Domino's Midtown Oven Express",
    storeCode: "NYC-DOM-09",
    address: "310 W 34th St, Suite B, NY",
    distanceKm: 0.9,
    deliveryFee: 0.99,
    minOrder: 12.0,
    etaMins: "20–28 min",
    isOpen: true,
    openHours: "10:30 AM – 3:00 AM",
    supportsDriveThru: false,
    supportsDineIn: false,
    rating: 4.8,
    reviewCount: 1920,
    featuredPromoCode: "DOMINO2FOR1",
    kitchenNote: "475°F belt ovens · GPS-tracked pizza heat bags.",
  },
  {
    id: "store-nyc-sbux",
    branchId: "branch-nyc",
    brandId: "starbucks",
    name: "Starbucks Reserve Penn Plaza",
    storeCode: "NYC-SBX-12",
    address: "418 7th Ave, Corner Pavilion, NY",
    distanceKm: 0.3,
    deliveryFee: 1.29,
    minOrder: 6.0,
    etaMins: "8–14 min",
    isOpen: true,
    openHours: "5:30 AM – 10:30 PM",
    supportsDriveThru: false,
    supportsDineIn: true,
    rating: 4.9,
    reviewCount: 3110,
    featuredPromoCode: "BREW20",
    kitchenNote: "Nitro cold brew taps & warm artisan croissant oven.",
  },
  {
    id: "store-nyc-tb",
    branchId: "branch-nyc",
    brandId: "taco-bell",
    name: "Taco Bell Cantina 34th",
    storeCode: "NYC-TBL-03",
    address: "502 8th Ave, Cantina Level, NY",
    distanceKm: 1.1,
    deliveryFee: 1.49,
    minOrder: 8.0,
    etaMins: "12–19 min",
    isOpen: true,
    openHours: "9:00 AM – 4:00 AM",
    supportsDriveThru: false,
    supportsDineIn: true,
    rating: 4.7,
    reviewCount: 1410,
    featuredPromoCode: "BAJACRAVE",
    kitchenNote: "Cantina grille open late · Fresh Crunchwrap press.",
  },

  // Branch 2: Westside Tech Park (4 stores)
  {
    id: "store-sf-mcd",
    branchId: "branch-sf",
    brandId: "mcdonalds",
    name: "McDonald's SOMA Drive-Thru",
    storeCode: "SF-MCD-02",
    address: "680 Howard St, Drive Lane A, SF",
    distanceKm: 0.5,
    deliveryFee: 1.49,
    minOrder: 8.0,
    etaMins: "12–17 min",
    isOpen: true,
    openHours: "6:00 AM – 1:30 AM",
    supportsDriveThru: true,
    supportsDineIn: true,
    rating: 4.8,
    reviewCount: 1290,
    featuredPromoCode: "MCNUGGET20",
    kitchenNote: "Dual-lane smart Drive-Thru + heated pickup cubbies.",
  },
  {
    id: "store-sf-bk",
    branchId: "branch-sf",
    brandId: "burger-king",
    name: "Burger King Bayfront Flame",
    storeCode: "SF-BKG-07",
    address: "712 Market St, SOMA Plaza, SF",
    distanceKm: 0.8,
    deliveryFee: 1.79,
    minOrder: 9.0,
    etaMins: "14–21 min",
    isOpen: true,
    openHours: "7:00 AM – 1:00 AM",
    supportsDriveThru: true,
    supportsDineIn: true,
    rating: 4.6,
    reviewCount: 980,
    featuredPromoCode: "WHOPPER25",
    kitchenNote: "Open-flame broiler · Crispy onion rings cooked to order.",
  },
  {
    id: "store-sf-sub",
    branchId: "branch-sf",
    brandId: "subway",
    name: "Subway Embarcadero Fresh",
    storeCode: "SF-SUB-11",
    address: "101 Spear St, Concourse Level, SF",
    distanceKm: 0.6,
    deliveryFee: 1.29,
    minOrder: 7.5,
    etaMins: "10–15 min",
    isOpen: true,
    openHours: "7:00 AM – 10:00 PM",
    supportsDriveThru: false,
    supportsDineIn: true,
    rating: 4.7,
    reviewCount: 870,
    featuredPromoCode: "FOOTLONG20",
    kitchenNote: "Fresh-sliced deli meats & hearth-baked bread every 2 hours.",
  },
  {
    id: "store-sf-kfc",
    branchId: "branch-sf",
    brandId: "kfc",
    name: "KFC Mission Crunch Lab",
    storeCode: "SF-KFC-05",
    address: "645 Mission St, West Hall, SF",
    distanceKm: 1.0,
    deliveryFee: 1.99,
    minOrder: 10.0,
    etaMins: "16–24 min",
    isOpen: true,
    openHours: "10:30 AM – 12:30 AM",
    supportsDriveThru: false,
    supportsDineIn: true,
    rating: 4.7,
    reviewCount: 1120,
    featuredPromoCode: "KFCBUCKET15",
    kitchenNote: "Signature Nashville Hot & Zinger crunch station.",
  },

  // Branch 3: Riverside Galleria (3 stores)
  {
    id: "store-chi-dom",
    branchId: "branch-chi",
    brandId: "dominos",
    name: "Domino's River North Kitchen",
    storeCode: "CHI-DOM-06",
    address: "215 W Ontario St, Unit 104, Chicago",
    distanceKm: 0.6,
    deliveryFee: 0.99,
    minOrder: 12.0,
    etaMins: "18–26 min",
    isOpen: true,
    openHours: "10:30 AM – 1:30 AM",
    supportsDriveThru: true,
    supportsDineIn: true,
    rating: 4.9,
    reviewCount: 1580,
    featuredPromoCode: "DOMINO2FOR1",
    kitchenNote: "Deep-pan & hand-tossed specialties · Car-side delivery.",
  },
  {
    id: "store-chi-kfc",
    branchId: "branch-chi",
    brandId: "kfc",
    name: "KFC Galleria Bucket House",
    storeCode: "CHI-KFC-08",
    address: "240 W Ohio St, Plaza Level, Chicago",
    distanceKm: 0.9,
    deliveryFee: 1.79,
    minOrder: 10.0,
    etaMins: "15–22 min",
    isOpen: true,
    openHours: "10:00 AM – 12:00 AM",
    supportsDriveThru: true,
    supportsDineIn: true,
    rating: 4.7,
    reviewCount: 1340,
    featuredPromoCode: "KFCBUCKET15",
    kitchenNote: "Family bucket specialists · Warm buttermilk biscuits.",
  },
  {
    id: "store-chi-bk",
    branchId: "branch-chi",
    brandId: "burger-king",
    name: "Burger King Ontario Crown",
    storeCode: "CHI-BKG-10",
    address: "288 N LaSalle Dr, Chicago",
    distanceKm: 1.2,
    deliveryFee: 1.49,
    minOrder: 8.5,
    etaMins: "13–20 min",
    isOpen: true,
    openHours: "6:30 AM – 12:30 AM",
    supportsDriveThru: true,
    supportsDineIn: true,
    rating: 4.6,
    reviewCount: 790,
    featuredPromoCode: "WHOPPER25",
    kitchenNote: "Flame-broiled Whoppers & Royal Chicken sandwiches.",
  },

  // Branch 4: Airport Terminal Express (3 stores)
  {
    id: "store-atx-mcd",
    branchId: "branch-atx",
    brandId: "mcdonalds",
    name: "McDonald's Concourse B Express",
    storeCode: "ATX-MCD-14",
    address: "3600 Presidential Blvd, Gate B12, Austin",
    distanceKm: 0.2,
    deliveryFee: 0.99,
    minOrder: 6.0,
    etaMins: "8–12 min",
    isOpen: true,
    openHours: "5:00 AM – 11:30 PM",
    supportsDriveThru: false,
    supportsDineIn: true,
    rating: 4.8,
    reviewCount: 2150,
    featuredPromoCode: "MCNUGGET20",
    kitchenNote: "Rapid 8-minute gate pickup & mobile kiosk express.",
  },
  {
    id: "store-atx-sbux",
    branchId: "branch-atx",
    brandId: "starbucks",
    name: "Starbucks Gate B Roastery",
    storeCode: "ATX-SBX-15",
    address: "3600 Presidential Blvd, Gate B8, Austin",
    distanceKm: 0.1,
    deliveryFee: 0.99,
    minOrder: 5.0,
    etaMins: "6–10 min",
    isOpen: true,
    openHours: "4:30 AM – 11:00 PM",
    supportsDriveThru: false,
    supportsDineIn: true,
    rating: 4.9,
    reviewCount: 2630,
    featuredPromoCode: "BREW20",
    kitchenNote: "Triple-barista espresso line for fast boarding pickups.",
  },
  {
    id: "store-atx-tb",
    branchId: "branch-atx",
    brandId: "taco-bell",
    name: "Taco Bell South Congress Express",
    storeCode: "ATX-TBL-16",
    address: "3615 Presidential Blvd, Arrivals Hall, Austin",
    distanceKm: 0.4,
    deliveryFee: 1.29,
    minOrder: 7.0,
    etaMins: "10–15 min",
    isOpen: true,
    openHours: "6:00 AM – 11:30 PM",
    supportsDriveThru: true,
    supportsDineIn: true,
    rating: 4.7,
    reviewCount: 1090,
    featuredPromoCode: "BAJACRAVE",
    kitchenNote: "Hot breakfast Crunchwraps & Baja Blast freeze bar.",
  },
];

// -----------------------------------------------------------------------------
// 5. Menus per Brand/Store (built dynamically for every store cleanly)
// -----------------------------------------------------------------------------

interface BrandMenuBlueprint {
  key: string;
  name: string;
  scheduleLabel: string;
  timeWindow: string;
  description: string;
  isDefault?: boolean;
}

const BRAND_MENUS: Record<Brand["id"], BrandMenuBlueprint[]> = {
  mcdonalds: [
    {
      key: "all-day",
      name: "All-Day Classics",
      scheduleLabel: "Served 10:30 AM – Late",
      timeWindow: "10:30 AM – 4:00 AM",
      description:
        "Iconic Big Mac, Quarter Pounder, McCrispy, World Famous Fries & McFlurry.",
      isDefault: true,
    },
    {
      key: "combos",
      name: "Value Meals & Share Boxes",
      scheduleLabel: "Best Value Bundles",
      timeWindow: "All Day",
      description:
        "Curated meal boxes, 20-pc McNuggets packs, and duo share bundles.",
    },
    {
      key: "mccafe",
      name: "Breakfast & McCafé",
      scheduleLabel: "Morning + Espresso Bar",
      timeWindow: "5:00 AM – 11:00 AM",
      description:
        "Egg McMuffin, crispy Hash Browns, Iced Caramel Macchiato & baked pies.",
    },
  ],
  kfc: [
    {
      key: "all-day",
      name: "Signature Chicken & Sandwiches",
      scheduleLabel: "Fresh Pressure-Fried",
      timeWindow: "10:00 AM – Close",
      description:
        "11 Herbs & Spices fillets, Zinger Crunch burgers, Popcorn Nuggets & Gravy.",
      isDefault: true,
    },
    {
      key: "buckets",
      name: "Family Buckets & Feast Boxes",
      scheduleLabel: "Group & Party Packs",
      timeWindow: "All Day",
      description:
        "8-pc & 12-pc crispy buckets with mashed potatoes, slaw, and warm biscuits.",
    },
    {
      key: "hot-deals",
      name: "Nashville Hot & Value Bowls",
      scheduleLabel: "Spicy Limited Drops",
      timeWindow: "All Day",
      description:
        "Famous Bowls, Nashville Hot tenders, and late-night snack boxes.",
    },
  ],
  dominos: [
    {
      key: "all-day",
      name: "Specialty & Classic Pizzas",
      scheduleLabel: "475°F Stone-Baked",
      timeWindow: "10:30 AM – 3:00 AM",
      description:
        "Hand-tossed, handmade pan, and crunchy thin crust pizzas baked to order.",
      isDefault: true,
    },
    {
      key: "sides-breads",
      name: "Loaded Breads, Wings & Desserts",
      scheduleLabel: "Sides & Shareables",
      timeWindow: "All Day",
      description:
        "Stuffed Cheesy Bread, Garlic Twists, Boneless Wings & Chocolate Lava Cakes.",
    },
    {
      key: "mix-match",
      name: "Mix & Match Feast Combos",
      scheduleLabel: "2-for-1 & Party Deals",
      timeWindow: "All Day",
      description:
        "Multi-pizza bundles paired with cheesy dips and chilled sodas.",
    },
  ],
  "burger-king": [
    {
      key: "all-day",
      name: "Flame-Grilled Whoppers",
      scheduleLabel: "Broiled Over Open Flame",
      timeWindow: "10:30 AM – Close",
      description:
        "Signature Whopper, Bacon King, Royal Crispy Chicken & golden Onion Rings.",
      isDefault: true,
    },
    {
      key: "king-boxes",
      name: "King Boxes & Duo Meals",
      scheduleLabel: "Full Meal Combos",
      timeWindow: "All Day",
      description:
        "Complete burger + fries + nuggets + drink boxes with royal savings.",
    },
  ],
  "taco-bell": [
    {
      key: "all-day",
      name: "Cravings & Classics",
      scheduleLabel: "Grilled to Order",
      timeWindow: "9:00 AM – 4:00 AM",
      description:
        "Crunchwrap Supreme, Doritos Locos Tacos, Cheesy Gordita Crunch & Nacho Fries.",
      isDefault: true,
    },
    {
      key: "boxes",
      name: "Cravings Boxes & Freeze Bar",
      scheduleLabel: "Value Boxes + Baja",
      timeWindow: "All Day",
      description:
        "Loaded build-your-own Cravings Boxes paired with Mountain Dew Baja Blast.",
    },
  ],
  starbucks: [
    {
      key: "all-day",
      name: "Espresso & Cold Brew Bar",
      scheduleLabel: "Handcrafted Beverages",
      timeWindow: "5:00 AM – Close",
      description:
        "Brown Sugar Oatmilk Shaken Espresso, Caramel Ribbon Crunch & Matcha.",
      isDefault: true,
    },
    {
      key: "bakery",
      name: "Warm Bakery & Breakfast",
      scheduleLabel: "Oven-Warm Pairings",
      timeWindow: "All Day",
      description:
        "Butter Croissants, Double-Smoked Bacon Sandwiches & Cake Pops.",
    },
  ],
  subway: [
    {
      key: "all-day",
      name: "Subway Series & Artisan Subs",
      scheduleLabel: "Fresh-Sliced Daily",
      timeWindow: "7:00 AM – Close",
      description:
        "Chef-crafted Philly Cheesesteak, Italian B.M.T., and Rotisserie Chicken subs.",
      isDefault: true,
    },
    {
      key: "wraps-cookies",
      name: "Fresh Wraps, Bowls & Cookies",
      scheduleLabel: "Light & Sweet Add-Ons",
      timeWindow: "All Day",
      description:
        "Protein-packed wraps, footlong cookies, and fresh-brewed iced teas.",
    },
  ],
};

export const STORE_MENUS: StoreMenu[] = STORES.flatMap((store) =>
  BRAND_MENUS[store.brandId].map((bp) => ({
    id: `${store.id}--menu--${bp.key}`,
    storeId: store.id,
    name: bp.name,
    scheduleLabel: bp.scheduleLabel,
    timeWindow: bp.timeWindow,
    description: bp.description,
    isDefault: bp.isDefault,
  })),
);

// -----------------------------------------------------------------------------
// 6. Product Blueprints per Brand (instantiated per store so every store has
//    authentic, rich, store-scoped products across all menus & categories)
// -----------------------------------------------------------------------------

type ProductBlueprint = Omit<Product, "id" | "storeId" | "menuId"> & {
  menuKey: string;
  key: string;
};

const BRAND_PRODUCTS: Record<Brand["id"], ProductBlueprint[]> = {
  mcdonalds: [
    {
      key: "big-mac",
      menuKey: "all-day",
      categoryId: "burgers",
      name: "Big Mac Signature Double",
      description:
        "Two 100% pure beef patties, signature Big Mac special sauce, crisp shredded lettuce, American cheese, pickles, and onions on a toasted sesame bun.",
      basePrice: 6.49,
      originalPrice: 7.29,
      calories: 590,
      prepMins: 6,
      rating: 4.9,
      visualKind: "double-burger",
      accentHex: "#DA291C",
      isBestseller: true,
      tags: ["Iconic", "Double Beef", "Sesame Bun"],
      allergens: ["Wheat", "Dairy", "Egg", "Soy", "Sesame"],
      optionGroups: [mealUpgradeGroup(3.4, 4.8), burgerAddonGroup()],
    },
    {
      key: "mccrispy-deluxe",
      menuKey: "all-day",
      categoryId: "chicken",
      name: "Spicy McCrispy Deluxe",
      description:
        "Southern-style crispy chicken breast fillet topped with spicy pepper sauce, crisp lettuce, juicy Roma tomatoes, and a toasted potato roll.",
      basePrice: 6.29,
      calories: 530,
      prepMins: 7,
      rating: 4.8,
      visualKind: "crispy-chicken",
      accentHex: "#D97706",
      isSpicy: true,
      isNew: true,
      tags: ["Crispy Fillet", "Potato Roll"],
      allergens: ["Wheat", "Milk", "Egg"],
      optionGroups: [mealUpgradeGroup(3.2, 4.6), chickenDipGroup()],
    },
    {
      key: "nuggets-20",
      menuKey: "combos",
      categoryId: "chicken",
      name: "20-Pc Chicken McNuggets Share Box",
      description:
        "Twenty tender white-meat Chicken McNuggets fried to golden crunch, served with your choice of four signature dipping sauces.",
      basePrice: 11.49,
      originalPrice: 13.99,
      calories: 830,
      prepMins: 8,
      rating: 4.9,
      visualKind: "bucket",
      accentHex: "#FFC72C",
      isBestseller: true,
      tags: ["Shareable", "100% White Meat"],
      allergens: ["Wheat"],
      optionGroups: [chickenDipGroup()],
    },
    {
      key: "world-famous-fries",
      menuKey: "all-day",
      categoryId: "sides",
      name: "World Famous Golden Fries",
      description:
        "Crisp golden shoestring fries lightly dusted with sea salt, served piping hot straight from the fryer.",
      basePrice: 3.49,
      calories: 320,
      prepMins: 3,
      rating: 4.9,
      visualKind: "fries",
      accentHex: "#F59E0B",
      isVeg: true,
      isBestseller: true,
      tags: ["Crispy", "Vegetarian"],
      allergens: [],
      optionGroups: [
        {
          id: "fry-size",
          name: "Fry Size",
          required: true,
          multiSelect: false,
          choices: [
            {
              id: "med",
              label: "Medium Basket",
              priceDelta: 0,
              caloriesDelta: 0,
              isDefault: true,
            },
            {
              id: "lrg",
              label: "Large Basket",
              priceDelta: 1.1,
              caloriesDelta: 160,
            },
          ],
        },
      ],
    },
    {
      key: "egg-mcmuffin-combo",
      menuKey: "mccafe",
      categoryId: "burgers",
      name: "Sausage Egg McMuffin + Hash Brown",
      description:
        "Freshly cracked Grade A egg, savory hot sausage, and melted American cheese on a toasted English muffin with crispy Hash Brown.",
      basePrice: 5.79,
      calories: 620,
      prepMins: 5,
      rating: 4.8,
      visualKind: "burger",
      accentHex: "#EA580C",
      tags: ["Breakfast", "Hot & Fresh"],
      allergens: ["Wheat", "Egg", "Dairy"],
      optionGroups: coffeeSizeMilkGroup().slice(0, 1),
    },
    {
      key: "oreo-mcflurry",
      menuKey: "all-day",
      categoryId: "desserts",
      name: "OREO Crumb McFlurry",
      description:
        "Creamy vanilla soft serve blended with crunchy OREO chocolate wafer pieces in every spoonful.",
      basePrice: 4.19,
      calories: 510,
      prepMins: 3,
      rating: 4.8,
      visualKind: "dessert",
      accentHex: "#1E293B",
      isVeg: true,
      tags: ["Sweet Treat", "Soft Serve"],
      allergens: ["Dairy", "Wheat", "Soy"],
      optionGroups: [],
    },
    {
      key: "iced-caramel-macchiato",
      menuKey: "mccafe",
      categoryId: "beverages",
      name: "McCafé Iced Caramel Macchiato",
      description:
        "100% Rainforest Alliance espresso poured over cold milk, sweet caramel syrup, and buttery caramel drizzle.",
      basePrice: 4.29,
      calories: 260,
      prepMins: 4,
      rating: 4.7,
      visualKind: "coffee",
      accentHex: "#92400E",
      isVeg: true,
      tags: ["McCafé", "Iced Espresso"],
      allergens: ["Dairy"],
      optionGroups: coffeeSizeMilkGroup(),
    },
  ],

  kfc: [
    {
      key: "zinger-crunch",
      menuKey: "all-day",
      categoryId: "chicken",
      name: "Double Zinger Crunch Burger",
      description:
        "Spicy buttermilk-marinated double chicken fillets, crisp iceberg lettuce, smoky Colonel mayo, and melted cheddar on a brioche bun.",
      basePrice: 7.49,
      originalPrice: 8.49,
      calories: 710,
      prepMins: 8,
      rating: 4.9,
      visualKind: "crispy-chicken",
      accentHex: "#E4002B",
      isBestseller: true,
      isSpicy: true,
      tags: ["Spicy Crunch", "Brioche"],
      allergens: ["Wheat", "Dairy", "Egg"],
      optionGroups: [mealUpgradeGroup(3.5, 4.9), chickenDipGroup()],
    },
    {
      key: "family-bucket-8",
      menuKey: "buckets",
      categoryId: "chicken",
      name: "8-Pc Original Recipe Family Bucket",
      description:
        "Eight pieces of signature 11 Herbs & Spices bone-in chicken, two large sides (Mashed Potatoes & Gravy + Coleslaw), and four warm biscuits.",
      basePrice: 23.99,
      originalPrice: 28.5,
      calories: 2640,
      prepMins: 12,
      rating: 4.9,
      visualKind: "bucket",
      accentHex: "#B91C1C",
      isBestseller: true,
      tags: ["Family Feast", "11 Herbs & Spices"],
      allergens: ["Wheat", "Dairy"],
      optionGroups: [chickenDipGroup()],
    },
    {
      key: "nashville-tenders",
      menuKey: "hot-deals",
      categoryId: "chicken",
      name: "5-Pc Nashville Hot Crispy Tenders",
      description:
        "All-white-meat Extra Crispy tenders glazed in smoky Nashville cayenne butter oil with crinkle pickles and brioche toast.",
      basePrice: 8.99,
      calories: 640,
      prepMins: 7,
      rating: 4.8,
      visualKind: "crispy-chicken",
      accentHex: "#DC2626",
      isSpicy: true,
      isNew: true,
      tags: ["Nashville Hot", "All White Meat"],
      allergens: ["Wheat", "Soy"],
      optionGroups: [mealUpgradeGroup(3.2, 4.5), chickenDipGroup()],
    },
    {
      key: "famous-bowl",
      menuKey: "hot-deals",
      categoryId: "sides",
      name: "KFC Famous Chicken Bowl",
      description:
        "Creamy mashed potatoes layered with sweet corn, crispy Popcorn Nuggets, homestyle brown gravy, and shredded three-cheese blend.",
      basePrice: 6.49,
      calories: 720,
      prepMins: 5,
      rating: 4.8,
      visualKind: "combo",
      accentHex: "#991B1B",
      tags: ["Comfort Bowl", "Loaded Gravy"],
      allergens: ["Dairy", "Wheat"],
      optionGroups: [chickenDipGroup()],
    },
    {
      key: "biscuits-gravy",
      menuKey: "buckets",
      categoryId: "sides",
      name: "4 Warm Buttermilk Biscuits & Honey",
      description:
        "Flaky golden-baked buttermilk biscuits brushed with butter and served with wildflower honey packets.",
      basePrice: 3.99,
      calories: 720,
      prepMins: 3,
      rating: 4.7,
      visualKind: "fries",
      accentHex: "#D97706",
      isVeg: true,
      tags: ["Oven Warm", "Shareable"],
      allergens: ["Wheat", "Dairy"],
      optionGroups: [],
    },
    {
      key: "peach-berry-lemonade",
      menuKey: "all-day",
      categoryId: "beverages",
      name: "Kentucky Peach Freeze Lemonade",
      description:
        "Bright sparkling lemonade swirled with sweet Southern peach puree over crushed ice.",
      basePrice: 3.29,
      calories: 210,
      prepMins: 2,
      rating: 4.6,
      visualKind: "frappe",
      accentHex: "#EA580C",
      isVeg: true,
      tags: ["Refreshing", "Chilled"],
      allergens: [],
      optionGroups: [],
    },
  ],

  dominos: [
    {
      key: "extravaganzza",
      menuKey: "all-day",
      categoryId: "pizza",
      name: "ExtravaganZZa Pepperoni & Roasted Veg",
      description:
        "Crisp pepperoni, Italian sausage, roasted bell peppers, caramelized onions, mushrooms, black olives, and double mozzarella on garlic-seasoned crust.",
      basePrice: 14.99,
      originalPrice: 17.99,
      calories: 1680,
      prepMins: 14,
      rating: 4.9,
      visualKind: "pizza",
      accentHex: "#006491",
      isBestseller: true,
      tags: ["Loaded Toppings", "Garlic Crust"],
      allergens: ["Wheat", "Dairy", "Soy"],
      optionGroups: pizzaSizeCrustGroup(),
    },
    {
      key: "truffle-margherita",
      menuKey: "all-day",
      categoryId: "pizza",
      name: "Artisan Six-Cheese Margherita",
      description:
        "Vine-ripened tomato sauce topped with mozzarella, provolone, cheddar, parmesan, asiago, feta, and sweet basil oregano oil.",
      basePrice: 13.49,
      calories: 1490,
      prepMins: 13,
      rating: 4.8,
      visualKind: "pizza",
      accentHex: "#E31837",
      isVeg: true,
      isNew: true,
      tags: ["Vegetarian", "6-Cheese Blend"],
      allergens: ["Wheat", "Dairy"],
      optionGroups: pizzaSizeCrustGroup(),
    },
    {
      key: "stuffed-cheesy-bread",
      menuKey: "sides-breads",
      categoryId: "pizza",
      name: "Stuffed Cheesy Bacon Jalapeno Bread",
      description:
        "Oven-baked breadsticks stuffed with molten mozzarella & cheddar, topped with crispy bacon and jalapeno slices, served with marinara.",
      basePrice: 7.99,
      calories: 920,
      prepMins: 9,
      rating: 4.9,
      visualKind: "cheesy-bread",
      accentHex: "#0284C7",
      isSpicy: true,
      isBestseller: true,
      tags: ["Stuffed Crust", "Dipping Marinara"],
      allergens: ["Wheat", "Dairy"],
      optionGroups: [chickenDipGroup()],
    },
    {
      key: "pizza-party-duo",
      menuKey: "mix-match",
      categoryId: "pizza",
      name: "Double Feast Duo (2 Medium Pizzas + Twists)",
      description:
        "Two hand-tossed medium pizzas (1 Classic Pepperoni + 1 Veggie Fiesta) paired with 8 Garlic Bread Twists and 2 marinara cups.",
      basePrice: 24.99,
      originalPrice: 31.99,
      calories: 3200,
      prepMins: 16,
      rating: 4.9,
      visualKind: "combo",
      accentHex: "#006491",
      isBestseller: true,
      tags: ["Group Value", "Save $7"],
      allergens: ["Wheat", "Dairy"],
      optionGroups: pizzaSizeCrustGroup().slice(1, 2),
    },
    {
      key: "lava-cakes",
      menuKey: "sides-breads",
      categoryId: "desserts",
      name: "Chocolate Crunch Lava Cakes (2-Pc)",
      description:
        "Oven-baked chocolate cakes with rich molten dark fudge centers dusted in powdered sugar.",
      basePrice: 5.99,
      calories: 680,
      prepMins: 7,
      rating: 4.9,
      visualKind: "dessert",
      accentHex: "#451A03",
      isVeg: true,
      tags: ["Warm Molten Center"],
      allergens: ["Wheat", "Dairy", "Egg", "Soy"],
      optionGroups: [],
    },
  ],

  "burger-king": [
    {
      key: "double-whopper",
      menuKey: "all-day",
      categoryId: "burgers",
      name: "Double Flame-Grilled Whopper",
      description:
        "Two quarter-pound flame-grilled beef patties layered with juicy tomatoes, crisp lettuce, creamy mayo, pickles, and sliced white onions.",
      basePrice: 7.99,
      originalPrice: 8.99,
      calories: 900,
      prepMins: 7,
      rating: 4.8,
      visualKind: "double-burger",
      accentHex: "#D62300",
      isBestseller: true,
      tags: ["Open Flame", "1/2 lb Beef"],
      allergens: ["Wheat", "Egg", "Sesame"],
      optionGroups: [mealUpgradeGroup(3.4, 4.7), burgerAddonGroup()],
    },
    {
      key: "royal-crispy",
      menuKey: "all-day",
      categoryId: "chicken",
      name: "Bacon & Swiss Royal Crispy Chicken",
      description:
        "Savory crispy white-meat chicken breast fillet with thick-cut bacon, Swiss cheese, and royal savory sauce on a toasted potato bun.",
      basePrice: 6.99,
      calories: 690,
      prepMins: 7,
      rating: 4.7,
      visualKind: "crispy-chicken",
      accentHex: "#FF8732",
      isNew: true,
      tags: ["Crispy Fillet", "Swiss & Bacon"],
      allergens: ["Wheat", "Dairy", "Egg"],
      optionGroups: [mealUpgradeGroup(3.2, 4.5), chickenDipGroup()],
    },
    {
      key: "king-box-feast",
      menuKey: "king-boxes",
      categoryId: "burgers",
      name: "The Royal King Box (Whopper + Rings + 4 Nuggets)",
      description:
        "Our signature Whopper, 4 crispy chicken nuggets, medium crispy onion rings, and a chilled soft drink.",
      basePrice: 10.99,
      originalPrice: 13.49,
      calories: 1210,
      prepMins: 9,
      rating: 4.8,
      visualKind: "combo",
      accentHex: "#D62300",
      isBestseller: true,
      tags: ["Complete Box", "Value Deal"],
      allergens: ["Wheat", "Egg", "Sesame"],
      optionGroups: [burgerAddonGroup()],
    },
    {
      key: "crispy-onion-rings",
      menuKey: "all-day",
      categoryId: "sides",
      name: "Golden Crispy Onion Rings + Zesty Sauce",
      description:
        "Thick-cut golden battered onion rings fried crisp and paired with our signature horseradish Zesty dipping sauce.",
      basePrice: 3.79,
      calories: 410,
      prepMins: 4,
      rating: 4.7,
      visualKind: "fries",
      accentHex: "#D97706",
      isVeg: true,
      tags: ["Vegetarian", "Zesty Dip"],
      allergens: ["Wheat", "Soy"],
      optionGroups: [],
    },
    {
      key: "hershey-pie",
      menuKey: "king-boxes",
      categoryId: "desserts",
      name: "HERSHEY'S Sundae Crème Pie",
      description:
        "Crunchy chocolate crust filled with chocolate crème, whipped topping, and real HERSHEY'S chocolate chips.",
      basePrice: 3.49,
      calories: 310,
      prepMins: 2,
      rating: 4.8,
      visualKind: "dessert",
      accentHex: "#3E2723",
      isVeg: true,
      tags: ["Chilled Pie"],
      allergens: ["Dairy", "Wheat", "Soy"],
      optionGroups: [],
    },
  ],

  "taco-bell": [
    {
      key: "crunchwrap-supreme",
      menuKey: "all-day",
      categoryId: "tacos",
      name: "Crunchwrap Supreme",
      description:
        "Seasoned beef, warm nacho cheese sauce, crispy tostada shell, cool sour cream, crisp lettuce, and ripe tomatoes grilled inside a flour tortilla.",
      basePrice: 5.49,
      calories: 540,
      prepMins: 5,
      rating: 4.9,
      visualKind: "burrito",
      accentHex: "#702082",
      isBestseller: true,
      tags: ["Grilled Hex", "Crunchy Center"],
      allergens: ["Wheat", "Dairy"],
      optionGroups: [mealUpgradeGroup(3.0, 4.2), tacoHeatGroup()],
    },
    {
      key: "doritos-taco-trio",
      menuKey: "all-day",
      categoryId: "tacos",
      name: "Nacho Cheese Doritos Locos Trio",
      description:
        "Three iconic Nacho Cheese Doritos shells packed with seasoned beef, lettuce, sour cream, tomatoes, and real cheddar cheese.",
      basePrice: 7.99,
      originalPrice: 9.29,
      calories: 610,
      prepMins: 5,
      rating: 4.9,
      visualKind: "taco",
      accentHex: "#9333EA",
      isBestseller: true,
      tags: ["3-Pack", "Crunchy Shell"],
      allergens: ["Dairy"],
      optionGroups: [tacoHeatGroup()],
    },
    {
      key: "cravings-deluxe-box",
      menuKey: "boxes",
      categoryId: "tacos",
      name: "Build-Your-Own Cravings Deluxe Box",
      description:
        "Includes 1 Crunchwrap Supreme, 1 Beefy 5-Layer Burrito, Cheesy Fiesta Potatoes, and a Large Baja Blast.",
      basePrice: 9.99,
      originalPrice: 12.99,
      calories: 1320,
      prepMins: 7,
      rating: 4.9,
      visualKind: "combo",
      accentHex: "#6B21A8",
      isBestseller: true,
      tags: ["Best Value", "Includes Baja Blast"],
      allergens: ["Wheat", "Dairy"],
      optionGroups: [tacoHeatGroup()],
    },
    {
      key: "nacho-fries",
      menuKey: "all-day",
      categoryId: "sides",
      name: "Bold Mexican Spiced Nacho Fries",
      description:
        "Crisp fries dusted in bold Mexican spices with warm nacho cheese dipping cup.",
      basePrice: 3.19,
      calories: 330,
      prepMins: 4,
      rating: 4.8,
      visualKind: "fries",
      accentHex: "#EA580C",
      isVeg: true,
      isSpicy: true,
      tags: ["Vegetarian", "Nacho Dip"],
      allergens: ["Dairy"],
      optionGroups: [],
    },
    {
      key: "baja-blast-freeze",
      menuKey: "boxes",
      categoryId: "beverages",
      name: "MTN DEW Baja Blast Freeze",
      description:
        "Tropical lime frozen slush blended smooth and electric-teal bright for the ultimate taco pairing.",
      basePrice: 3.49,
      calories: 190,
      prepMins: 2,
      rating: 4.9,
      visualKind: "frappe",
      accentHex: "#0D9488",
      isVeg: true,
      tags: ["Iconic Slush", "Tropical Lime"],
      allergens: [],
      optionGroups: [],
    },
  ],

  starbucks: [
    {
      key: "brown-sugar-shaken",
      menuKey: "all-day",
      categoryId: "beverages",
      name: "Iced Brown Sugar Oatmilk Shaken Espresso",
      description:
        "Blonde espresso hand-shaken with brown sugar and cinnamon over ice, topped with velvety oatmilk.",
      basePrice: 5.95,
      calories: 120,
      prepMins: 4,
      rating: 4.9,
      visualKind: "coffee",
      accentHex: "#00704A",
      isBestseller: true,
      isVeg: true,
      tags: ["Oatmilk", "Blonde Roast"],
      allergens: ["Oat"],
      optionGroups: coffeeSizeMilkGroup(),
    },
    {
      key: "caramel-ribbon-frapp",
      menuKey: "all-day",
      categoryId: "beverages",
      name: "Caramel Ribbon Crunch Frappuccino",
      description:
        "Buttery dark caramel blended with coffee, milk, and ice, layered over whipped cream and topped with crunchy caramel sugar.",
      basePrice: 6.45,
      calories: 470,
      prepMins: 5,
      rating: 4.8,
      visualKind: "frappe",
      accentHex: "#047857",
      isVeg: true,
      tags: ["Blended", "Whipped Topping"],
      allergens: ["Dairy"],
      optionGroups: coffeeSizeMilkGroup(),
    },
    {
      key: "bacon-gouda-panini",
      menuKey: "bakery",
      categoryId: "burgers",
      name: "Double-Smoked Bacon, Cheddar & Egg Sandwich",
      description:
        "Thick-cut applewood smoked bacon, cage-free fried egg, and sharp cheddar toasted on a flaky butter croissant bun.",
      basePrice: 5.75,
      calories: 500,
      prepMins: 4,
      rating: 4.8,
      visualKind: "burger",
      accentHex: "#B45309",
      isBestseller: true,
      tags: ["Oven-Warm", "Croissant Bun"],
      allergens: ["Wheat", "Dairy", "Egg"],
      optionGroups: [],
    },
    {
      key: "butter-croissant",
      menuKey: "bakery",
      categoryId: "desserts",
      name: "French Butter Flaky Croissant",
      description:
        "100% real butter pastry baked golden with delicate honeycomb layers, warmed on request.",
      basePrice: 3.95,
      calories: 250,
      prepMins: 2,
      rating: 4.8,
      visualKind: "dessert",
      accentHex: "#D97706",
      isVeg: true,
      tags: ["Warm Bakery", "Vegetarian"],
      allergens: ["Wheat", "Dairy"],
      optionGroups: [],
    },
  ],

  subway: [
    {
      key: "philly-cheesesteak",
      menuKey: "all-day",
      categoryId: "subs-wraps",
      name: "The Outlaw Philly Cheesesteak",
      description:
        "Juicy shaved steak, double provolone cheese, fire-roasted green peppers, red onions, and smoky Baja chipotle sauce toasted hot.",
      basePrice: 8.49,
      calories: 480,
      prepMins: 6,
      rating: 4.8,
      visualKind: "sub",
      accentHex: "#008C15",
      isBestseller: true,
      tags: ["Toasted Hot", "Double Cheese"],
      allergens: ["Wheat", "Dairy"],
      optionGroups: subLengthGroup(),
    },
    {
      key: "italian-bmt",
      menuKey: "all-day",
      categoryId: "subs-wraps",
      name: "Ultimate Italian B.M.T.",
      description:
        "Genoa salami, spicy pepperoni, and Black Forest ham topped with provolone, crisp lettuce, tomatoes, olives, and Parmesan vinaigrette.",
      basePrice: 7.99,
      calories: 450,
      prepMins: 5,
      rating: 4.7,
      visualKind: "sub",
      accentHex: "#15803D",
      tags: ["Classic Deli", "Fresh Baked"],
      allergens: ["Wheat", "Dairy"],
      optionGroups: subLengthGroup(),
    },
    {
      key: "rotisserie-wrap",
      menuKey: "wraps-cookies",
      categoryId: "subs-wraps",
      name: "Rotisserie Chicken & Avocado Wrap",
      description:
        "Tender hand-pulled rotisserie-style chicken, smashed Hass avocado, baby spinach, cucumber, and peppercorn ranch in a spinach wrap.",
      basePrice: 8.79,
      calories: 460,
      prepMins: 5,
      rating: 4.8,
      visualKind: "burrito",
      accentHex: "#16A34A",
      isNew: true,
      tags: ["High Protein", "Fresh Avocado"],
      allergens: ["Wheat", "Dairy"],
      optionGroups: [],
    },
    {
      key: "footlong-cookie",
      menuKey: "wraps-cookies",
      categoryId: "desserts",
      name: "Warm Footlong Chocolate Chip Cookie",
      description:
        "An iconic 12-inch warm, gooey chocolate chunk cookie baked fresh in-store for sharing.",
      basePrice: 5.0,
      calories: 1440,
      prepMins: 4,
      rating: 4.9,
      visualKind: "dessert",
      accentHex: "#78350F",
      isVeg: true,
      isBestseller: true,
      tags: ["12-Inch Cookie", "Served Warm"],
      allergens: ["Wheat", "Dairy", "Egg", "Soy"],
      optionGroups: [],
    },
  ],
};

export const PRODUCTS: Product[] = STORES.flatMap((store) =>
  BRAND_PRODUCTS[store.brandId].map((bp) => ({
    id: `${store.id}--prod--${bp.key}`,
    storeId: store.id,
    menuId: `${store.id}--menu--${bp.menuKey}`,
    categoryId: bp.categoryId,
    name: bp.name,
    description: bp.description,
    basePrice: bp.basePrice,
    originalPrice: bp.originalPrice,
    calories: bp.calories,
    prepMins: bp.prepMins,
    rating: bp.rating,
    visualKind: bp.visualKind,
    accentHex: bp.accentHex,
    isBestseller: bp.isBestseller,
    isNew: bp.isNew,
    isSpicy: bp.isSpicy,
    isVeg: bp.isVeg,
    tags: bp.tags,
    allergens: bp.allergens,
    optionGroups: bp.optionGroups,
  })),
);

// -----------------------------------------------------------------------------
// 7. Catalogs per Store
// -----------------------------------------------------------------------------

interface CatalogBlueprint {
  key: string;
  title: string;
  subtitle: string;
  seasonTag: string;
  highlightColor: string;
  summary: string;
  highlights: string[];
  featuredKeys: string[];
  bundleDiscountLabel: string;
}

const BRAND_CATALOGS: Record<Brand["id"], CatalogBlueprint[]> = {
  mcdonalds: [
    {
      key: "golden-favorites",
      title: "Golden Arches Heritage Lookbook",
      subtitle: "All-time icons, double-seared burgers & crispy McNuggets",
      seasonTag: "2026 Flagship Catalog",
      highlightColor: "#DA291C",
      summary:
        "Curated signature classics featuring 100% pure beef patties, golden shoestring fries, and shareable 20-pc boxes.",
      highlights: [
        "Freshly grilled quarter-pound & Big Mac beef patties",
        "4 dipping sauces included with every 20-pc share pack",
        "Pair any sandwich with Medium or Large fries & drink",
      ],
      featuredKeys: ["big-mac", "nuggets-20", "world-famous-fries"],
      bundleDiscountLabel: "Save up to 18% with Combo Upgrade",
    },
    {
      key: "mccafe-morning",
      title: "McCafé & Morning Sunrise Catalog",
      subtitle: "Barista-crafted espresso, pastries & hot breakfast",
      seasonTag: "Morning & All-Day",
      highlightColor: "#92400E",
      summary:
        "Start fast with freshly cracked Egg McMuffins paired with Rainforest Alliance iced caramel espresso and OREO soft serve.",
      highlights: [
        "Fresh Grade A eggs cooked on seasoned griddles",
        "Espresso pulled fresh for every iced macchiato",
        "Warm apple & OREO treats ready in 3 minutes",
      ],
      featuredKeys: [
        "egg-mcmuffin-combo",
        "iced-caramel-macchiato",
        "oreo-mcflurry",
      ],
      bundleDiscountLabel: "20% Off McCafé Drinks with Code",
    },
  ],
  kfc: [
    {
      key: "crispy-bucket-collection",
      title: "11 Herbs & Spices Bucket Collection",
      subtitle: "Pressure-fried feasts, warm biscuits & signature gravy",
      seasonTag: "Family & Party Catalog",
      highlightColor: "#E4002B",
      summary:
        "Everything needed for game night or family dinner — golden bone-in buckets, creamy mashed potatoes, and honey buttermilk biscuits.",
      highlights: [
        "Hand-breaded in-store every hour",
        "Includes signature homestyle brown gravy",
        "Custom dipping sauce flights available",
      ],
      featuredKeys: ["family-bucket-8", "famous-bowl", "biscuits-gravy"],
      bundleDiscountLabel: "15% Off Buckets Over $18",
    },
    {
      key: "spicy-zinger-drop",
      title: "Zinger & Nashville Hot Heat Guide",
      subtitle: "Double crunch fillets & smoky cayenne glaze",
      seasonTag: "Spicy Collection",
      highlightColor: "#DC2626",
      summary:
        "Built for crunch lovers: buttermilk-marinated double Zinger fillets and Nashville Hot tenders cooled down by peach lemonade.",
      highlights: [
        "Double-dredged crunchy coating",
        "Real cayenne butter drizzle on Nashville tenders",
        "Pairs cleanly with Kentucky Peach Freeze",
      ],
      featuredKeys: [
        "zinger-crunch",
        "nashville-tenders",
        "peach-berry-lemonade",
      ],
      bundleDiscountLabel: "Free Dip Flight on Spicy Combos",
    },
  ],
  dominos: [
    {
      key: "artisan-oven-catalog",
      title: "475°F Artisan Oven & Crust Guide",
      subtitle: "Hand-tossed, buttery pan & cheese-stuffed creations",
      seasonTag: "Chef Pizza Catalog",
      highlightColor: "#006491",
      summary:
        "Compare crust styles, six-cheese blends, and group pizza bundles baked fresh on conveyor stone decks.",
      highlights: [
        "Fresh dough proofed for 24 hours",
        "Garlic-herb seasoned crust rim standard",
        "Molten cheese-stuffed crust upgrade available",
      ],
      featuredKeys: ["extravaganzza", "truffle-margherita", "pizza-party-duo"],
      bundleDiscountLabel: "BOGO 50% / 2-for-1 Feast Promo",
    },
    {
      key: "breads-desserts-lookbook",
      title: "Cheesy Sides & Molten Desserts",
      subtitle: "Stuffed cheesy breads & chocolate crunch lava cakes",
      seasonTag: "Shareables Catalog",
      highlightColor: "#E31837",
      summary:
        "Complete your pizza night with bacon jalapeno cheesy bread and warm molten chocolate fudge cakes.",
      highlights: [
        "Real mozzarella & cheddar stuffed center",
        "Warm marinara dipping cups included",
        "Freshly baked chocolate lava cakes in 7 minutes",
      ],
      featuredKeys: ["stuffed-cheesy-bread", "lava-cakes"],
      bundleDiscountLabel: "Bundle With Any Large Pizza",
    },
  ],
  "burger-king": [
    {
      key: "flame-grilled-royalty",
      title: "Flame-Grilled Royalty Catalog",
      subtitle: "Open-flame Whoppers, King Boxes & crispy onion rings",
      seasonTag: "Grillmaster Edition",
      highlightColor: "#D62300",
      summary:
        "Signature smoky sear from open-flame broilers paired with golden onion rings and HERSHEY'S crème pie.",
      highlights: [
        "100% beef with zero artificial preservatives",
        "Customizable double cheddar, bacon & jalapenos",
        "All-in-one Royal King Box value meals",
      ],
      featuredKeys: [
        "double-whopper",
        "king-box-feast",
        "crispy-onion-rings",
      ],
      bundleDiscountLabel: "25% Off Flame Orders $15+",
    },
  ],
  "taco-bell": [
    {
      key: "cravings-vault",
      title: "Late-Night Cravings & Baja Vault",
      subtitle: "Crunchwrap Supremes, Doritos Locos & tropical freezes",
      seasonTag: "Cantina Catalog",
      highlightColor: "#702082",
      summary:
        "Crunchy, cheesy, grilled Tex-Mex favorites engineered for maximum texture and late-night value.",
      highlights: [
        "Grilled hexagonal Crunchwrap seal",
        "Iconic Nacho Cheese Doritos taco shells",
        "Electric-teal Baja Blast frozen slush",
      ],
      featuredKeys: [
        "crunchwrap-supreme",
        "doritos-taco-trio",
        "cravings-deluxe-box",
      ],
      bundleDiscountLabel: "$3 Off Cravings Boxes",
    },
  ],
  starbucks: [
    {
      key: "roastery-seasonal",
      title: "Reserve Espresso & Warm Bakery Catalog",
      subtitle: "Oatmilk shaken espresso, caramel frappes & croissants",
      seasonTag: "Barista Craft 2026",
      highlightColor: "#00704A",
      summary:
        "Small-batch blonde roast espresso shaken over ice, layered Frappuccinos, and oven-warm French butter pastries.",
      highlights: [
        "Complimentary espresso calibration per cup",
        "Creamy oatmilk & cold foam upgrades",
        "Warm breakfast pairings ready in 4 minutes",
      ],
      featuredKeys: [
        "brown-sugar-shaken",
        "caramel-ribbon-frapp",
        "bacon-gouda-panini",
      ],
      bundleDiscountLabel: "20% Off Morning Brew Orders",
    },
  ],
  subway: [
    {
      key: "fresh-sliced-series",
      title: "Subway Series & Footlong Cookie Catalog",
      subtitle: "Chef-crafted hot melts, avocado wraps & 12-inch cookies",
      seasonTag: "Fresh Kitchen Catalog",
      highlightColor: "#008C15",
      summary:
        "Freshly baked Italian Herbs & Cheese bread stacked with hot cheesesteak, Italian deli cuts, and warm footlong cookies.",
      highlights: [
        "6-inch or 12-inch Footlong Pro portions",
        "Smashed Hass avocado & crisp garden veggies",
        "Viral 12-inch warm chocolate chip cookie",
      ],
      featuredKeys: [
        "philly-cheesesteak",
        "rotisserie-wrap",
        "footlong-cookie",
      ],
      bundleDiscountLabel: "20% Off Footlong Combos",
    },
  ],
};

export const CATALOGS: Catalog[] = STORES.flatMap((store) =>
  BRAND_CATALOGS[store.brandId].map((cb) => ({
    id: `${store.id}--cat--${cb.key}`,
    storeId: store.id,
    brandId: store.brandId,
    title: cb.title,
    subtitle: cb.subtitle,
    seasonTag: cb.seasonTag,
    highlightColor: cb.highlightColor,
    summary: cb.summary,
    highlights: cb.highlights,
    featuredProductIds: cb.featuredKeys.map(
      (prodKey) => `${store.id}--prod--${prodKey}`,
    ),
    bundleDiscountLabel: cb.bundleDiscountLabel,
  })),
);

// -----------------------------------------------------------------------------
// 8. Offers & Discounts per Store
// -----------------------------------------------------------------------------

interface OfferBlueprint {
  key: string;
  code: string;
  title: string;
  description: string;
  discountType: Offer["discountType"];
  discountValue: number;
  minOrder: number;
  maxDiscount?: number;
  validUntil: string;
  badgeText: string;
  highlightColor: string;
}

const BRAND_OFFERS: Record<Brand["id"], OfferBlueprint[]> = {
  mcdonalds: [
    {
      key: "mcnugget20",
      code: "MCNUGGET20",
      title: "20% Off Golden Classics",
      description:
        "Take 20% off your entire McDonald's cart on orders $12 or more (up to $8 savings).",
      discountType: "percent",
      discountValue: 20,
      minOrder: 12,
      maxDiscount: 8,
      validUntil: "Ends Tonight · 11:59 PM",
      badgeText: "20% OFF",
      highlightColor: "#DA291C",
    },
    {
      key: "freedelivery",
      code: "FREEMCD",
      title: "Free Express Delivery",
      description:
        "Zero delivery fee on any McDonald's order over $10 from this hub.",
      discountType: "free_delivery",
      discountValue: 100,
      minOrder: 10,
      validUntil: "Valid All Week",
      badgeText: "$0 DELIVERY",
      highlightColor: "#D97706",
    },
  ],
  kfc: [
    {
      key: "kfcbucket15",
      code: "KFCBUCKET15",
      title: "15% Off Buckets & Combos",
      description:
        "Save 15% on KFC family buckets, Zinger burgers, and Famous Bowls ($15 min).",
      discountType: "percent",
      discountValue: 15,
      minOrder: 15,
      maxDiscount: 10,
      validUntil: "Limited Time Drop",
      badgeText: "15% OFF",
      highlightColor: "#E4002B",
    },
    {
      key: "kfcflat4",
      code: "CRISPYSAVE4",
      title: "$4 Off Spicy Drop Orders",
      description:
        "Instant $4 discount when your KFC cart reaches $14 or more.",
      discountType: "flat",
      discountValue: 4,
      minOrder: 14,
      validUntil: "Ends Sunday",
      badgeText: "$4 OFF",
      highlightColor: "#1F1A17",
    },
  ],
  dominos: [
    {
      key: "domino2for1",
      code: "DOMINO2FOR1",
      title: "Buy 1 Get 1 Free (Cheapest Item)",
      description:
        "Add 2+ pizzas or sides ($16 min) and get the second item free in cart!",
      discountType: "bogo",
      discountValue: 100,
      minOrder: 16,
      validUntil: "Pizza Night Special",
      badgeText: "BOGO FREE",
      highlightColor: "#006491",
    },
    {
      key: "oven5",
      code: "OVENHOT5",
      title: "$5 Off Artisan Pizza Feast",
      description: "Flat $5 off any Domino's order of $20 or more.",
      discountType: "flat",
      discountValue: 5,
      minOrder: 20,
      validUntil: "Weekend Promo",
      badgeText: "$5 OFF",
      highlightColor: "#E31837",
    },
  ],
  "burger-king": [
    {
      key: "whopper25",
      code: "WHOPPER25",
      title: "25% Off Flame-Grilled Orders",
      description:
        "Enjoy 25% off Whoppers, King Boxes, and Onion Rings on orders $12+.",
      discountType: "percent",
      discountValue: 25,
      minOrder: 12,
      maxDiscount: 9,
      validUntil: "Flash Grill Deal",
      badgeText: "25% OFF",
      highlightColor: "#D62300",
    },
  ],
  "taco-bell": [
    {
      key: "bajacrave",
      code: "BAJACRAVE",
      title: "$3 Off Cravings Cart",
      description:
        "Get $3 off Crunchwraps, Doritos Tacos, and Baja Freeze orders $10+.",
      discountType: "flat",
      discountValue: 3,
      minOrder: 10,
      validUntil: "Late Night Pass",
      badgeText: "$3 OFF",
      highlightColor: "#702082",
    },
  ],
  starbucks: [
    {
      key: "brew20",
      code: "BREW20",
      title: "20% Off Coffee & Bakery",
      description:
        "20% off espresso drinks, Frappuccinos, and croissants on $9+ carts.",
      discountType: "percent",
      discountValue: 20,
      minOrder: 9,
      maxDiscount: 6,
      validUntil: "Morning & Afternoon",
      badgeText: "20% OFF",
      highlightColor: "#00704A",
    },
  ],
  subway: [
    {
      key: "footlong20",
      code: "FOOTLONG20",
      title: "20% Off Footlongs & Cookies",
      description:
        "Save 20% on toasted subs, avocado wraps, and footlong cookies ($10 min).",
      discountType: "percent",
      discountValue: 20,
      minOrder: 10,
      maxDiscount: 7,
      validUntil: "Fresh Deli Week",
      badgeText: "20% OFF",
      highlightColor: "#008C15",
    },
  ],
};

export const OFFERS: Offer[] = STORES.flatMap((store) =>
  BRAND_OFFERS[store.brandId].map((ob) => ({
    id: `${store.id}--offer--${ob.key}`,
    storeId: store.id,
    brandId: store.brandId,
    code: ob.code,
    title: ob.title,
    description: ob.description,
    discountType: ob.discountType,
    discountValue: ob.discountValue,
    minOrder: ob.minOrder,
    maxDiscount: ob.maxDiscount,
    validUntil: ob.validUntil,
    badgeText: ob.badgeText,
    highlightColor: ob.highlightColor,
  })),
);

// -----------------------------------------------------------------------------
// 9. Blogs & Culinary Stories per Brand / Store
// -----------------------------------------------------------------------------

interface BlogBlueprint {
  key: string;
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
  relatedKeys: string[];
}

const BRAND_BLOGS: Record<Brand["id"], BlogBlueprint[]> = {
  mcdonalds: [
    {
      key: "sear-secret",
      title: "Inside the Dual-Platen Grill: How We Sear Juicier Burgers in 42 Seconds",
      excerpt:
        "Why caramelized edges, freshly steamed sesame buns, and 4-minute fry cycles define our flagship kitchen standard.",
      contentParagraphs: [
        "Every flagship McDonald's branch kitchen calibrates its clamshell grills to sear both sides of 100% pure beef simultaneously, locking in natural juices while building a savory crust.",
        "Onions are added directly onto the hot patty on the grill so their sweetness caramelizes into the meat before melted cheddar drapes over the top.",
        "Pair any double burger with World Famous Fries pulled fresh on a four-minute timer, or finish with an OREO McFlurry spun to order.",
      ],
      author: "Chef Marcus Vance",
      authorRole: "Culinary Operations Lead",
      readTimeMins: 3,
      publishedAt: "Nov 26, 2026",
      categoryTag: "Kitchen Craft",
      gradientFrom: "#DA291C",
      gradientTo: "#F59E0B",
      relatedKeys: ["big-mac", "world-famous-fries"],
    },
    {
      key: "mccafe-roast",
      title: "From Arabica Highlands to Your Iced Caramel Macchiato",
      excerpt:
        "Meet the Rainforest Alliance espresso blend behind our morning Egg McMuffin & McCafé pairing.",
      contentParagraphs: [
        "Our McCafé espresso is roasted medium-dark for balanced chocolate and caramel notes that cut cleanly through cold milk and ice.",
        "Whether you are grabbing a 5 AM airport connection or fueling a downtown sprint, pairing an Egg McMuffin with an Iced Caramel Macchiato delivers hot-and-cold harmony in under 5 minutes.",
      ],
      author: "Elena Rostova",
      authorRole: "Beverage Innovation Specialist",
      readTimeMins: 2,
      publishedAt: "Nov 21, 2026",
      categoryTag: "McCafé Stories",
      gradientFrom: "#92400E",
      gradientTo: "#FBBF24",
      relatedKeys: ["iced-caramel-macchiato", "egg-mcmuffin-combo"],
    },
  ],
  kfc: [
    {
      key: "eleven-herbs",
      title: "Pressure-Frying 101: Why Our 11 Herbs & Spices Crunch Lasts 30+ Minutes",
      excerpt:
        "A behind-the-counter look at hand-breading, buttermilk marinades, and keeping buckets piping hot on delivery.",
      contentParagraphs: [
        "True KFC crunch begins at the breading table: fresh chicken is dipped, tossed seven times by hand in seasoned flour, and pressed gently to create flaky crags that crisp up under pressure.",
        "For Nashville Hot lovers, our tenders get brushed immediately out of the fryer with smoky cayenne-infused butter oil so heat penetrates the crust without making it soggy.",
      ],
      author: "Chef Harlan Reed",
      authorRole: "Head Frymaster Trainer",
      readTimeMins: 4,
      publishedAt: "Nov 25, 2026",
      categoryTag: "Crunch Science",
      gradientFrom: "#E4002B",
      gradientTo: "#1F1A17",
      relatedKeys: ["zinger-crunch", "family-bucket-8", "nashville-tenders"],
    },
  ],
  dominos: [
    {
      key: "24h-dough",
      title: "24-Hour Cold Fermentation & The 475°F Stone Belt Secret",
      excerpt:
        "How slow-proofed dough creates airy blisters, crisp undersides, and zero-flop slices right out of the heat bag.",
      contentParagraphs: [
        "Great pizza starts long before toppings hit the sauce: our dough balls rest for a full 24 hours in temperature-controlled proofing trays so natural yeast develops airy pockets and nutty aroma.",
        "Every crust rim is brushed with roasted garlic-herb butter the second it exits the 475°F oven belt — even better when paired with Stuffed Cheesy Bacon Jalapeno Bread.",
      ],
      author: "Marco Bellini",
      authorRole: "Master Dough Technologist",
      readTimeMins: 3,
      publishedAt: "Nov 24, 2026",
      categoryTag: "Oven & Dough",
      gradientFrom: "#006491",
      gradientTo: "#E31837",
      relatedKeys: ["extravaganzza", "stuffed-cheesy-bread", "lava-cakes"],
    },
  ],
  "burger-king": [
    {
      key: "open-flame",
      title: "Why Real Open Flame Changes Everything About a Whopper",
      excerpt:
        "Char-broiled smoke meets crisp lettuce, vine-ripened tomato, and crunchy onion rings.",
      contentParagraphs: [
        "Unlike flat-top griddles, an open-flame chain broiler lets excess fat drip away while kissing every beef patty with unmistakable backyard-barbecue char.",
        "Contrast that hot smoky patty with crisp cold lettuce, thick-cut tomatoes, and tangy pickles — and dip crispy onion rings in horseradish Zesty sauce on the side.",
      ],
      author: "Devon Brooks",
      authorRole: "Flame Broil Director",
      readTimeMins: 3,
      publishedAt: "Nov 22, 2026",
      categoryTag: "Flame Craft",
      gradientFrom: "#D62300",
      gradientTo: "#FF8732",
      relatedKeys: ["double-whopper", "king-box-feast"],
    },
  ],
  "taco-bell": [
    {
      key: "crunchwrap-architecture",
      title: "Engineering the Crunchwrap: 6 Layers in a Sealed Hexagon",
      excerpt:
        "How warm nacho cheese, a crisp tostada disc, and cool sour cream coexist in one hand-held grill fold.",
      contentParagraphs: [
        "The secret of the Crunchwrap Supreme is thermal layering: warm seasoned beef and molten nacho cheese sit beneath an intact corn tostada shell, insulated from crisp lettuce and sour cream above.",
        "Finished on a 425°F flat press for 17 seconds, the six-fold seam locks everything inside for effortless one-handed eating alongside a cold Baja Blast Freeze.",
      ],
      author: "Sofia Alvarez",
      authorRole: "Test Kitchen Architect",
      readTimeMins: 3,
      publishedAt: "Nov 27, 2026",
      categoryTag: "Menu Engineering",
      gradientFrom: "#702082",
      gradientTo: "#0D9488",
      relatedKeys: ["crunchwrap-supreme", "baja-blast-freeze"],
    },
  ],
  starbucks: [
    {
      key: "shaken-espresso",
      title: "Why Shaking Blonde Espresso Over Brown Sugar Unlocks Velvety Crema",
      excerpt:
        "Micro-aeration, cinnamon warmth, and oatmilk balance explained by our Reserve baristas.",
      contentParagraphs: [
        "Shaking piping-hot blonde espresso shots directly over ice with cinnamon and brown sugar flashes the coffee to chill temperature while building silky micro-foam.",
        "Finished with creamy oatmilk and paired with a warm Butter Croissant or Bacon Gouda sandwich, it is our top morning ritual across every hub.",
      ],
      author: "Nadia Chen",
      authorRole: "Coffee Master · Reserve",
      readTimeMins: 3,
      publishedAt: "Nov 28, 2026",
      categoryTag: "Barista Journal",
      gradientFrom: "#00704A",
      gradientTo: "#047857",
      relatedKeys: ["brown-sugar-shaken", "bacon-gouda-panini"],
    },
  ],
  subway: [
    {
      key: "hearth-bread-cookies",
      title: "Fresh-Sliced Deli Meets the 12-Inch Warm Footlong Cookie",
      excerpt:
        "How our bread ovens run every two hours for crisp Italian Herbs & Cheese loaves and gooey dessert cookies.",
      contentParagraphs: [
        "Every Subway branch scores, proofs, and bakes its Italian Herbs & Cheese loaves right behind the counter so the crust crackles when toasted with double provolone and shaved Philly steak.",
        "And yes — the viral 12-inch Chocolate Chip Footlong Cookie is baked in those exact ovens to order, arriving warm and shareable.",
      ],
      author: "Liam O'Connor",
      authorRole: "Bakery & Deli Specialist",
      readTimeMins: 2,
      publishedAt: "Nov 23, 2026",
      categoryTag: "Fresh Kitchen",
      gradientFrom: "#008C15",
      gradientTo: "#F59E0B",
      relatedKeys: ["philly-cheesesteak", "footlong-cookie"],
    },
  ],
};

export const BLOG_POSTS: BlogPost[] = STORES.flatMap((store) =>
  BRAND_BLOGS[store.brandId].map((bb) => ({
    id: `${store.id}--blog--${bb.key}`,
    storeId: store.id,
    brandId: store.brandId,
    title: bb.title,
    excerpt: bb.excerpt,
    contentParagraphs: bb.contentParagraphs,
    author: bb.author,
    authorRole: bb.authorRole,
    readTimeMins: bb.readTimeMins,
    publishedAt: bb.publishedAt,
    categoryTag: bb.categoryTag,
    gradientFrom: bb.gradientFrom,
    gradientTo: bb.gradientTo,
    relatedProductIds: bb.relatedKeys.map(
      (prodKey) => `${store.id}--prod--${prodKey}`,
    ),
  })),
);

// -----------------------------------------------------------------------------
// 10. Pre-populated Mock Orders for "My Orders Tracking"
// -----------------------------------------------------------------------------

export const INITIAL_ORDERS: Order[] = [
  {
    id: "ORD-84920",
    ticketNumber: "#KFC-412",
    branchId: "branch-nyc",
    branchName: "Downtown Metro Hub",
    storeId: "store-nyc-kfc",
    storeName: "KFC 8th Ave Crispy Kitchen",
    brandId: "kfc",
    brandName: "KFC",
    items: [
      {
        cartItemId: "seed-1",
        productId: "store-nyc-kfc--prod--zinger-crunch",
        storeId: "store-nyc-kfc",
        branchId: "branch-nyc",
        name: "Double Zinger Crunch Burger",
        visualKind: "crispy-chicken",
        accentHex: "#E4002B",
        basePrice: 7.49,
        unitPrice: 10.99,
        calories: 1130,
        quantity: 1,
        selectedOptions: [
          {
            groupId: "meal-size",
            groupName: "Make It a Meal",
            choiceId: "medium-meal",
            choiceLabel: "Medium Combo (+ Fries & Drink)",
            priceDelta: 3.5,
            caloriesDelta: 420,
          },
        ],
      },
      {
        cartItemId: "seed-2",
        productId: "store-nyc-kfc--prod--nashville-tenders",
        storeId: "store-nyc-kfc",
        branchId: "branch-nyc",
        name: "5-Pc Nashville Hot Crispy Tenders",
        visualKind: "crispy-chicken",
        accentHex: "#DC2626",
        basePrice: 8.99,
        unitPrice: 9.44,
        calories: 730,
        quantity: 1,
        selectedOptions: [
          {
            groupId: "dipping-sauces",
            groupName: "Signature Dipping Sauces",
            choiceId: "kfc-comeback",
            choiceLabel: "Signature Comeback Sauce",
            priceDelta: 0.45,
            caloriesDelta: 90,
          },
        ],
      },
    ],
    fulfillmentMode: "delivery",
    paymentMethod: "apple_pay",
    deliveryAddress: "350 5th Ave, Suite 21B, Midtown NY",
    customerName: "Alex Rivera",
    promoCode: "KFCBUCKET15",
    subtotal: 20.43,
    discount: 3.06,
    deliveryFee: 1.99,
    tax: 1.43,
    tip: 3.06,
    total: 23.85,
    status: "out_for_delivery",
    etaMinutesRemaining: 6,
    courierName: "Mateo S.",
    courierVehicle: "E-Bike · Thermal Pack #19",
    pickupPin: "7429",
    createdAt: "14 mins ago",
    timeline: [
      {
        status: "confirmed",
        label: "Order Confirmed",
        detail: "Sent to KFC 8th Ave POS · Promo KFCBUCKET15 applied",
        timestamp: "4:26 PM",
      },
      {
        status: "preparing",
        label: "Preparing in Kitchen",
        detail: "Zinger fillet & Nashville tenders freshly fried",
        timestamp: "4:29 PM",
      },
      {
        status: "packing",
        label: "Quality Check & Sealed",
        detail: "Tamper-evident bag sealed at Station 2",
        timestamp: "4:35 PM",
      },
      {
        status: "out_for_delivery",
        label: "Out for Delivery",
        detail: "Mateo S. is 0.4 km away on 6th Ave",
        timestamp: "4:37 PM",
      },
    ],
  },
  {
    id: "ORD-84895",
    ticketNumber: "#MCD-209",
    branchId: "branch-nyc",
    branchName: "Downtown Metro Hub",
    storeId: "store-nyc-mcd",
    storeName: "McDonald's Herald Square Flagship",
    brandId: "mcdonalds",
    brandName: "McDonald's",
    items: [
      {
        cartItemId: "seed-3",
        productId: "store-nyc-mcd--prod--big-mac",
        storeId: "store-nyc-mcd",
        branchId: "branch-nyc",
        name: "Big Mac Signature Double",
        visualKind: "double-burger",
        accentHex: "#DA291C",
        basePrice: 6.49,
        unitPrice: 9.89,
        calories: 1010,
        quantity: 2,
        selectedOptions: [
          {
            groupId: "meal-size",
            groupName: "Make It a Meal",
            choiceId: "medium-meal",
            choiceLabel: "Medium Combo (+ Fries & Drink)",
            priceDelta: 3.4,
            caloriesDelta: 420,
          },
        ],
      },
    ],
    fulfillmentMode: "pickup",
    paymentMethod: "card",
    deliveryAddress: "Counter Pickup · Herald Square Atrium",
    customerName: "Alex Rivera",
    promoCode: "MCNUGGET20",
    subtotal: 19.78,
    discount: 3.96,
    deliveryFee: 0,
    tax: 1.31,
    tip: 0,
    total: 17.13,
    status: "preparing",
    etaMinutesRemaining: 5,
    pickupPin: "3814",
    createdAt: "4 mins ago",
    timeline: [
      {
        status: "confirmed",
        label: "Order Confirmed",
        detail: "Queued at Herald Square Express Grill",
        timestamp: "4:36 PM",
      },
      {
        status: "preparing",
        label: "Preparing in Kitchen",
        detail: "Searing beef patties & dropping golden fries",
        timestamp: "4:38 PM",
      },
    ],
  },
  {
    id: "ORD-84712",
    ticketNumber: "#DOM-881",
    branchId: "branch-chi",
    branchName: "Riverside Galleria",
    storeId: "store-chi-dom",
    storeName: "Domino's River North Kitchen",
    brandId: "dominos",
    brandName: "Domino's Pizza",
    items: [
      {
        cartItemId: "seed-4",
        productId: "store-chi-dom--prod--extravaganzza",
        storeId: "store-chi-dom",
        branchId: "branch-chi",
        name: "ExtravaganZZa Pepperoni & Roasted Veg",
        visualKind: "pizza",
        accentHex: "#006491",
        basePrice: 14.99,
        unitPrice: 14.99,
        calories: 1680,
        quantity: 1,
        selectedOptions: [],
      },
      {
        cartItemId: "seed-5",
        productId: "store-chi-dom--prod--lava-cakes",
        storeId: "store-chi-dom",
        branchId: "branch-chi",
        name: "Chocolate Crunch Lava Cakes (2-Pc)",
        visualKind: "dessert",
        accentHex: "#451A03",
        basePrice: 5.99,
        unitPrice: 5.99,
        calories: 680,
        quantity: 1,
        selectedOptions: [],
      },
    ],
    fulfillmentMode: "delivery",
    paymentMethod: "wallet",
    deliveryAddress: "245 N State St, Apt 9C, Chicago",
    customerName: "Alex Rivera",
    promoCode: "OVENHOT5",
    subtotal: 20.98,
    discount: 5.0,
    deliveryFee: 0.99,
    tax: 1.32,
    tip: 2.5,
    total: 20.79,
    status: "delivered",
    etaMinutesRemaining: 0,
    courierName: "Priya K.",
    courierVehicle: "Hybrid Compact",
    pickupPin: "9051",
    createdAt: "Yesterday · 8:15 PM",
    timeline: [
      {
        status: "confirmed",
        label: "Order Confirmed",
        detail: "Sent to Domino's River North oven line",
        timestamp: "7:52 PM",
      },
      {
        status: "preparing",
        label: "Preparing in Kitchen",
        detail: "Hand-tossed dough baked at 475°F",
        timestamp: "7:55 PM",
      },
      {
        status: "packing",
        label: "Quality Check & Boxed",
        detail: "Garlic crust finished & boxed hot",
        timestamp: "8:04 PM",
      },
      {
        status: "out_for_delivery",
        label: "Out for Delivery",
        detail: "Priya K. departed River North",
        timestamp: "8:07 PM",
      },
      {
        status: "delivered",
        label: "Delivered",
        detail: "Handed to recipient at lobby",
        timestamp: "8:15 PM",
      },
    ],
  },
];
