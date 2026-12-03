import type {
  AddOnItem,
  CategorySlug,
  DeliverySlot,
  OccasionSlug,
  Order,
  PincodeCheckResult,
  Product,
} from "@/types/shop";

export const CATEGORIES: {
  slug: CategorySlug;
  label: string;
  tagline: string;
  image: string;
}[] = [
  {
    slug: "flowers",
    label: "Fresh Flowers",
    tagline: "Hand-tied farm-fresh stems",
    image: "/images/roses-bouquet.jpg",
  },
  {
    slug: "combos",
    label: "Flower + Cake",
    tagline: "Signature celebration duos",
    image: "/images/combo-roses-cake.jpg",
  },
  {
    slug: "cakes",
    label: "Artisan Cakes",
    tagline: "Eggless & Belgian truffle",
    image: "/images/truffle-cake.jpg",
  },
  {
    slug: "luxury",
    label: "Luxe Blooms",
    tagline: "Exotic orchids & hatboxes",
    image: "/images/orchids-vase.jpg",
  },
  {
    slug: "plants",
    label: "Indoor Plants",
    tagline: "Air-purifying ceramic pots",
    image: "/images/jade-plant.jpg",
  },
  {
    slug: "hampers",
    label: "Gift Hampers",
    tagline: "Curated keepsake boxes",
    image: "/images/luxury-hamper.jpg",
  },
];

export const OCCASIONS: {
  slug: OccasionSlug;
  label: string;
  subtitle: string;
  badge: string;
}[] = [
  {
    slug: "birthday",
    label: "Birthday",
    subtitle: "Midnight surprises & blooms",
    badge: "Most Gifted",
  },
  {
    slug: "anniversary",
    label: "Anniversary",
    subtitle: "Timeless roses & keepsakes",
    badge: "Romantic",
  },
  {
    slug: "romance",
    label: "Love & Romance",
    subtitle: "Expressive velvet stems",
    badge: "2-Hr Express",
  },
  {
    slug: "congratulations",
    label: "Congratulations",
    subtitle: "Milestones & bright lilies",
    badge: "Celebration",
  },
  {
    slug: "housewarming",
    label: "Housewarming",
    subtitle: "Lucky jade & ceramic pots",
    badge: "Eco Gift",
  },
  {
    slug: "sympathy",
    label: "Get Well & Peace",
    subtitle: "Serene white orchids",
    badge: "Thoughtful",
  },
];

export const ADD_ONS: AddOnItem[] = [
  {
    id: "addon-chocolates",
    name: "Belgian Praline Truffles (16 pcs)",
    price: 499,
    category: "Chocolates",
    description: "Hand-tempered hazelnut & dark ganache box",
  },
  {
    id: "addon-teddy",
    name: "Plush Cream Cuddle Bear (10 in)",
    price: 399,
    category: "Soft Toy",
    description: "Super-soft keepsake bear with emerald ribbon",
  },
  {
    id: "addon-vase",
    name: "Fluted Emerald Glass Vase",
    price: 549,
    category: "Vase",
    description: "Reusable artisan tinted glass vase",
  },
  {
    id: "addon-card",
    name: "Gold-Foil Calligraphy Greeting Card",
    price: 129,
    category: "Card",
    description: "Heavy cotton card printed with your note",
  },
];

export const COUPONS: Record<
  string,
  { type: "percent" | "flat"; value: number; minOrder: number; label: string }
> = {
  EMERALD10: {
    type: "percent",
    value: 10,
    minOrder: 799,
    label: "10% off on orders above ₹799",
  },
  BLOOM15: {
    type: "percent",
    value: 15,
    minOrder: 1999,
    label: "15% off on luxury orders above ₹1,999",
  },
  FIRST150: {
    type: "flat",
    value: 150,
    minOrder: 999,
    label: "Flat ₹150 off on orders above ₹999",
  },
};

export const DELIVERY_SLOTS: DeliverySlot[] = [
  {
    id: "standard",
    label: "Standard Delivery",
    window: "10:00 AM – 8:00 PM",
    fee: 0,
    tag: "Free",
  },
  {
    id: "morning",
    label: "Morning Fresh Slot",
    window: "8:00 AM – 11:00 AM",
    fee: 99,
  },
  {
    id: "fixed",
    label: "Fixed-Time 2-Hour Express",
    window: "Within 2 Hours of Order",
    fee: 149,
    tag: "Fastest",
  },
  {
    id: "midnight",
    label: "Midnight Surprise Delivery",
    window: "11:30 PM – 12:15 AM",
    fee: 249,
    tag: "Popular",
  },
];

const PINCODE_DIRECTORY: Record<string, { city: string; state: string; minutes: number }> = {
  "110001": { city: "New Delhi", state: "Delhi NCR", minutes: 90 },
  "122001": { city: "Gurugram", state: "Haryana", minutes: 95 },
  "201301": { city: "Noida", state: "Uttar Pradesh", minutes: 105 },
  "400001": { city: "Mumbai", state: "Maharashtra", minutes: 85 },
  "411001": { city: "Pune", state: "Maharashtra", minutes: 110 },
  "560001": { city: "Bengaluru", state: "Karnataka", minutes: 90 },
  "500001": { city: "Hyderabad", state: "Telangana", minutes: 100 },
  "600001": { city: "Chennai", state: "Tamil Nadu", minutes: 110 },
  "700001": { city: "Kolkata", state: "West Bengal", minutes: 115 },
  "380001": { city: "Ahmedabad", state: "Gujarat", minutes: 120 },
  "302001": { city: "Jaipur", state: "Rajasthan", minutes: 120 },
  "160001": { city: "Chandigarh", state: "Chandigarh", minutes: 110 },
};

export function checkPincodeServiceability(rawPincode: string): PincodeCheckResult {
  const cleaned = rawPincode.replace(/\s+/g, "").trim();
  const known = PINCODE_DIRECTORY[cleaned];

  if (known) {
    return {
      serviceable: true,
      pincode: cleaned,
      city: known.city,
      state: known.state,
      expressAvailable: true,
      midnightAvailable: true,
      estimatedMinutes: known.minutes,
      slots: DELIVERY_SLOTS,
    };
  }

  // Support any valid 5-6 digit postal code so visitors globally or across India can test checkout
  if (/^\d{5,6}$/.test(cleaned)) {
    const prefix = cleaned[0];
    const regionMap: Record<string, { city: string; state: string }> = {
      "1": { city: "Delhi NCR & North", state: "North Zone" },
      "2": { city: "Lucknow & Noida", state: "Uttar Pradesh" },
      "3": { city: "Jaipur & Ahmedabad", state: "West Zone" },
      "4": { city: "Mumbai & Pune", state: "Maharashtra" },
      "5": { city: "Bengaluru & Hyderabad", state: "South Zone" },
      "6": { city: "Chennai & Kochi", state: "South Zone" },
      "7": { city: "Kolkata & East", state: "East Zone" },
      "8": { city: "Patna & Ranchi", state: "East Zone" },
      "9": { city: "Express Hub", state: "National Network" },
      "0": { city: "Metro Hub", state: "Express Network" },
    };
    const region = regionMap[prefix] || { city: "Metro Hub", state: "Express Network" };
    return {
      serviceable: true,
      pincode: cleaned,
      city: region.city,
      state: region.state,
      expressAvailable: true,
      midnightAvailable: true,
      estimatedMinutes: 120,
      slots: DELIVERY_SLOTS,
    };
  }

  return {
    serviceable: false,
    pincode: cleaned,
    city: "",
    state: "",
    expressAvailable: false,
    midnightAvailable: false,
    estimatedMinutes: 0,
    slots: [],
  };
}

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: "prod-1",
    slug: "royal-emerald-crimson-roses",
    name: "Royal Emerald & Crimson Rose Bouquet",
    subtitle: "24 hand-picked velvet roses in signature emerald linen wrap",
    description:
      "Handcrafted by master florists with 24 farm-fresh long-stemmed crimson and ivory garden roses, accented with seeded eucalyptus and finished in our signature #0F5C45 emerald linen wrap with a slim tangerine silk ribbon.",
    category: "flowers",
    occasions: ["romance", "anniversary", "birthday"],
    price: 1299,
    originalPrice: 1599,
    image: "/images/roses-bouquet.jpg",
    gallery: ["/images/roses-bouquet.jpg"],
    rating: 4.9,
    reviewCount: 428,
    badge: "Best Seller",
    deliveryTags: ["same-day", "midnight", "express-2hr"],
    sameDayCutoff: "7:00 PM",
    stock: 42,
    variants: [
      { id: "v-12", label: "Classic", spec: "12 Fresh Roses", priceDelta: -300 },
      { id: "v-24", label: "Signature", spec: "24 Fresh Roses", priceDelta: 0 },
      { id: "v-50", label: "Grand", spec: "50 Luxury Roses", priceDelta: 1100 },
    ],
    careTips: [
      "Trim stems diagonally by 1 inch before placing in clean water.",
      "Use the included flower food sachet and refresh water every 48 hours.",
      "Keep away from direct afternoon sunlight and warm appliances.",
    ],
    featured: true,
    reviews: [
      {
        id: "rev-1",
        author: "Ananya Verma",
        city: "Mumbai",
        rating: 5,
        comment: "Delivered right at midnight in Mumbai! The emerald wrap looks so premium and the roses lasted 7 days.",
        createdAt: "2026-11-22T18:30:00.000Z",
        verified: true,
      },
      {
        id: "rev-2",
        author: "Rohan Malhotra",
        city: "New Delhi",
        rating: 5,
        comment: "Fresh buds, exact tangerine ribbon detail, and zero wilting. Way better than generic florists.",
        createdAt: "2026-11-18T11:15:00.000Z",
        verified: true,
      },
    ],
  },
  {
    id: "prod-2",
    slug: "atelier-white-tangerine-bouquet",
    name: "Atelier White Roses & Tangerine Ranunculus",
    subtitle: "Couture emerald-wrapped editorial bouquet with citrus warmth",
    description:
      "Our flagship seasonal centerpiece combining velvety ivory garden roses, rare tangerine ranunculus blooms, and silver-dollar eucalyptus. Designed for milestone celebrations and unforgettable first impressions.",
    category: "luxury",
    occasions: ["anniversary", "congratulations", "romance"],
    price: 1899,
    originalPrice: 2299,
    image: "/images/hero-bouquet.jpg",
    gallery: ["/images/hero-bouquet.jpg", "/images/roses-bouquet.jpg"],
    rating: 4.9,
    reviewCount: 214,
    badge: "Signature Luxe",
    deliveryTags: ["same-day", "express-2hr", "midnight"],
    sameDayCutoff: "6:30 PM",
    stock: 25,
    variants: [
      { id: "v-std", label: "Atelier", spec: "18 Mixed Couture Stems", priceDelta: 0 },
      { id: "v-dlx", label: "Couture Grand", spec: "32 Mixed Couture Stems", priceDelta: 850 },
    ],
    careTips: [
      "Mist ranunculus petals lightly once a day.",
      "Keep in a cool spot below 24°C for maximum vase life.",
    ],
    featured: true,
    reviews: [
      {
        id: "rev-3",
        author: "Meera Nair",
        city: "Bengaluru",
        rating: 5,
        comment: "The pop of tangerine ranunculus against white roses and emerald paper is stunning.",
        createdAt: "2026-11-25T14:20:00.000Z",
        verified: true,
      },
    ],
  },
  {
    id: "prod-3",
    slug: "imperial-orchid-emerald-vase",
    name: "Imperial Phalaenopsis Orchids in Emerald Vase",
    subtitle: "Exotic twin-stem white & violet orchids in matte ceramic",
    description:
      "Long-lasting exotic Phalaenopsis orchids arranged with glossy tropical foliage inside a bespoke matte emerald ceramic cylinder. A sophisticated centerpiece for homes, executive desks, and peaceful wishes.",
    category: "luxury",
    occasions: ["congratulations", "housewarming", "sympathy", "anniversary"],
    price: 2199,
    originalPrice: 2599,
    image: "/images/orchids-vase.jpg",
    gallery: ["/images/orchids-vase.jpg"],
    rating: 4.8,
    reviewCount: 186,
    badge: "Lasts 14+ Days",
    deliveryTags: ["same-day", "standard"],
    sameDayCutoff: "6:00 PM",
    stock: 19,
    variants: [
      { id: "v-6", label: "Classic", spec: "6 Orchid Stems + Vase", priceDelta: 0 },
      { id: "v-10", label: "Imperial", spec: "10 Orchid Stems + Tall Vase", priceDelta: 900 },
    ],
    careTips: [
      "Top up water to 1/3rd vase height every 3 days.",
      "Orchids thrive in bright indirect indoor light.",
    ],
    featured: true,
    reviews: [],
  },
  {
    id: "prod-4",
    slug: "sunshine-lilies-tangerine-hatbox",
    name: "White Lilies & Tangerine Blooms Hatbox",
    subtitle: "Fragrant Asiatic lilies & citrus gerberas in keepsake hatbox",
    description:
      "Brighten any room instantly with fragrant white Asiatic lilies paired with cheerful tangerine gerberas and misty gypsophila inside a crisp emerald-and-white floral hatbox with built-in hydration foam.",
    category: "flowers",
    occasions: ["birthday", "congratulations", "housewarming"],
    price: 1449,
    originalPrice: 1749,
    image: "/images/sunshine-lilies.jpg",
    gallery: ["/images/sunshine-lilies.jpg"],
    rating: 4.8,
    reviewCount: 271,
    badge: "Same Day",
    deliveryTags: ["same-day", "express-2hr"],
    sameDayCutoff: "7:00 PM",
    stock: 34,
    variants: [
      { id: "v-reg", label: "Standard Box", spec: "14 Stems in Hatbox", priceDelta: 0 },
      { id: "v-big", label: "Deluxe Box", spec: "22 Stems in Hatbox", priceDelta: 550 },
    ],
    careTips: [
      "Add 50ml cool water directly to the floral foam center every 2 days.",
      "Remove lily pollen anthers gently as buds open to extend petal life.",
    ],
    featured: true,
    reviews: [],
  },
  {
    id: "prod-5",
    slug: "belgian-dark-truffle-cake",
    name: "Belgian Dark Chocolate Truffle Cake",
    subtitle: "100% eggless velvety 54% couverture ganache with gold leaf",
    description:
      "Baked fresh every morning by our patisserie kitchen using rich 54% Belgian dark couverture chocolate, layered with silky truffle ganache and crowned with chocolate curls and edible gold flakes.",
    category: "cakes",
    occasions: ["birthday", "anniversary", "congratulations"],
    price: 899,
    originalPrice: 1099,
    image: "/images/truffle-cake.jpg",
    gallery: ["/images/truffle-cake.jpg"],
    rating: 4.9,
    reviewCount: 612,
    badge: "100% Eggless",
    deliveryTags: ["same-day", "midnight", "express-2hr"],
    sameDayCutoff: "8:30 PM",
    stock: 60,
    variants: [
      { id: "v-500g", label: "500 g", spec: "Serves 4–6", priceDelta: 0 },
      { id: "v-1kg", label: "1 kg", spec: "Serves 10–12", priceDelta: 650 },
      { id: "v-2kg", label: "2 kg Tier", spec: "Serves 20–24", priceDelta: 1750 },
    ],
    careTips: [
      "Refrigerate immediately upon delivery if serving later.",
      "Let rest at room temperature for 15 minutes before slicing for a molten-smooth texture.",
    ],
    featured: true,
    reviews: [
      {
        id: "rev-4",
        author: "Kabir Sethi",
        city: "Gurugram",
        rating: 5,
        comment: "Rich, not overly sweet, and truly eggless. Arrived chilled and intact.",
        createdAt: "2026-11-28T20:10:00.000Z",
        verified: true,
      },
    ],
  },
  {
    id: "prod-6",
    slug: "celebration-roses-cake-truffles-combo",
    name: "Grand Celebration Roses, Cake & Truffles Combo",
    subtitle: "Emerald rose bouquet + artisan berry chocolate cake + pralines",
    description:
      "The all-in-one FNP-style surprise: a hand-tied bouquet of ivory & peach roses wrapped in emerald linen, paired with a freshly baked chocolate berry cake and a keepsake box of handmade chocolate truffles.",
    category: "combos",
    occasions: ["birthday", "anniversary", "romance"],
    price: 2399,
    originalPrice: 2899,
    image: "/images/combo-roses-cake.jpg",
    gallery: ["/images/combo-roses-cake.jpg", "/images/truffle-cake.jpg"],
    rating: 5.0,
    reviewCount: 389,
    badge: "Value Combo",
    deliveryTags: ["same-day", "midnight", "express-2hr"],
    sameDayCutoff: "7:30 PM",
    stock: 28,
    variants: [
      { id: "v-std", label: "Classic Trio", spec: "12 Roses + 500g Cake + Truffles", priceDelta: 0 },
      { id: "v-grand", label: "Grand Trio", spec: "24 Roses + 1kg Cake + Truffles", priceDelta: 900 },
    ],
    careTips: [
      "Place cake in refrigerator while keeping the bouquet in cool water.",
    ],
    featured: true,
    reviews: [],
  },
  {
    id: "prod-7",
    slug: "emerald-ceramic-jade-bonsai",
    name: "Prosperity Jade Bonsai in Emerald Ceramic",
    subtitle: "Air-purifying indoor succulent with natural river pebbles",
    description:
      "Symbolizing good fortune and calm growth, this thriving Crassula Jade bonsai comes potted in a handcrafted matte emerald ceramic planter finished with polished white river pebbles.",
    category: "plants",
    occasions: ["housewarming", "congratulations", "birthday"],
    price: 949,
    originalPrice: 1199,
    image: "/images/jade-plant.jpg",
    gallery: ["/images/jade-plant.jpg"],
    rating: 4.8,
    reviewCount: 194,
    badge: "Air Purifying",
    deliveryTags: ["same-day", "standard"],
    sameDayCutoff: "5:30 PM",
    stock: 46,
    variants: [
      { id: "v-sm", label: "Desk Pot", spec: "5-inch Ceramic Planter", priceDelta: 0 },
      { id: "v-lg", label: "Statement Pot", spec: "8-inch Ceramic Planter", priceDelta: 450 },
    ],
    careTips: [
      "Water sparingly once every 5–7 days when topsoil feels dry.",
      "Place near a sunlit window for vibrant green foliage.",
    ],
    featured: true,
    reviews: [],
  },
  {
    id: "prod-8",
    slug: "emerald-botanical-luxury-hamper",
    name: "Emerald Botanical Keepsake Gift Hamper",
    subtitle: "Soy candle, dark artisan chocolate, stoneware mug & dried florals",
    description:
      "Presented in a custom emerald-and-white magnetic keepsake box tied with a tangerine ribbon, this luxury hamper includes a cedar-citrus soy candle, single-origin dark chocolate, matte ceramic mug, and preserved white botanicals.",
    category: "hampers",
    occasions: ["birthday", "anniversary", "congratulations", "housewarming"],
    price: 2499,
    originalPrice: 2999,
    image: "/images/luxury-hamper.jpg",
    gallery: ["/images/luxury-hamper.jpg"],
    rating: 4.9,
    reviewCount: 162,
    badge: "Curated Box",
    deliveryTags: ["same-day", "standard"],
    sameDayCutoff: "6:00 PM",
    stock: 22,
    variants: [
      { id: "v-std", label: "Signature Hamper", spec: "4 Artisan Items + Box", priceDelta: 0 },
      { id: "v-vip", label: "Executive Hamper", spec: "6 Items + Bouquet Sleeve", priceDelta: 999 },
    ],
    careTips: [
      "Trim candle wick to 5mm before each burn for a clean aroma throw.",
    ],
    featured: true,
    reviews: [],
  },
  {
    id: "prod-9",
    slug: "midnight-velvet-roses-truffle-duo",
    name: "Midnight Velvet Roses & Belgian Cake Duo",
    subtitle: "18 emerald-wrapped roses paired with 500g dark truffle cake",
    description:
      "Designed specifically for 12:00 AM birthday and anniversary doorsteps. Combines our best-selling crimson & ivory rose bouquet with a chilled 500g eggless Belgian dark chocolate cake.",
    category: "combos",
    occasions: ["birthday", "anniversary", "romance"],
    price: 1999,
    originalPrice: 2399,
    image: "/images/midnight-roses-cake.jpg",
    gallery: ["/images/midnight-roses-cake.jpg", "/images/roses-bouquet.jpg"],
    rating: 4.9,
    reviewCount: 310,
    badge: "Midnight Hit",
    deliveryTags: ["midnight", "same-day"],
    sameDayCutoff: "9:00 PM",
    stock: 30,
    variants: [
      { id: "v-500", label: "500g Duo", spec: "18 Roses + 500g Cake", priceDelta: 0 },
      { id: "v-1k", label: "1kg Duo", spec: "24 Roses + 1kg Cake", priceDelta: 750 },
    ],
    careTips: ["Keep cake chilled; place roses in fresh water right away."],
    featured: false,
    reviews: [],
  },
  {
    id: "prod-10",
    slug: "pastel-citrus-lily-bouquet",
    name: "Citrus Tangerine & Ivory Lily Bouquet",
    subtitle: "Bright uplifting blooms crafted for instant smiles",
    description:
      "A joyful arrangement of luminous white lilies and vibrant tangerine gerbera blooms wrapped cleanly to energize birthdays, promotions, and thoughtful get-well wishes.",
    category: "flowers",
    occasions: ["congratulations", "birthday", "sympathy"],
    price: 1149,
    originalPrice: 1399,
    image: "/images/citrus-lily-bouquet.jpg",
    gallery: ["/images/citrus-lily-bouquet.jpg"],
    rating: 4.7,
    reviewCount: 148,
    badge: "2-Hr Express",
    deliveryTags: ["same-day", "express-2hr"],
    sameDayCutoff: "7:30 PM",
    stock: 37,
    variants: [
      { id: "v-10", label: "Classic", spec: "10 Fresh Stems", priceDelta: 0 },
      { id: "v-20", label: "Abundant", spec: "20 Fresh Stems", priceDelta: 650 },
    ],
    careTips: ["Refresh cool water every two days."],
    featured: false,
    reviews: [],
  },
  {
    id: "prod-11",
    slug: "serene-white-orchid-planter",
    name: "Serene White Orchid & Botanical Planter",
    subtitle: "Minimalist living orchid centerpiece for calm interiors",
    description:
      "A timeless gift of tranquility: arching white Phalaenopsis blooms paired with glossy foliage in an emerald vessel. Suitable for housewarmings, sympathy, and studio gifting.",
    category: "plants",
    occasions: ["sympathy", "housewarming", "congratulations"],
    price: 1799,
    originalPrice: 2099,
    image: "/images/white-orchid-planter.jpg",
    gallery: ["/images/white-orchid-planter.jpg"],
    rating: 4.8,
    reviewCount: 112,
    deliveryTags: ["same-day", "standard"],
    sameDayCutoff: "5:00 PM",
    stock: 16,
    variants: [
      { id: "v-single", label: "Double Spike", spec: "7–9 Blooms", priceDelta: 0 },
      { id: "v-triple", label: "Triple Spike", spec: "12+ Blooms", priceDelta: 700 },
    ],
    careTips: ["Mist aerial roots lightly twice a week."],
    featured: false,
    reviews: [],
  },
  {
    id: "prod-12",
    slug: "grand-emerald-gourmet-hamper",
    name: "Grand Emerald Wellness & Floral Hamper",
    subtitle: "Artisan tea, soy candle, truffles & preserved floral keepsake",
    description:
      "A refined corporate and family gifting box styled in our signature emerald, crisp white, and tangerine ribbon finish. Curated with gourmet treats and calming home accents.",
    category: "hampers",
    occasions: ["housewarming", "congratulations", "anniversary"],
    price: 2899,
    originalPrice: 3399,
    image: "/images/luxury-hamper.jpg",
    gallery: ["/images/luxury-hamper.jpg"],
    rating: 4.9,
    reviewCount: 95,
    badge: "Corporate Favorite",
    deliveryTags: ["same-day", "standard"],
    sameDayCutoff: "5:30 PM",
    stock: 20,
    variants: [
      { id: "v-std", label: "Standard Box", spec: "5 Curated Treats", priceDelta: 0 },
      { id: "v-dlx", label: "Deluxe + Roses", spec: "5 Treats + 12 Roses", priceDelta: 899 },
    ],
    careTips: ["Store artisanal chocolates in a cool dry place."],
    featured: false,
    reviews: [],
  },
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: "ord-seed-1",
    orderNumber: "EP-2026-1042",
    customerName: "Aarav Sharma",
    customerEmail: "aarav@example.com",
    customerPhone: "+91 98765 43210",
    recipientName: "Diya Kapoor",
    recipientPhone: "+91 98111 22334",
    address: "42 Emerald Court, Connaught Place",
    city: "New Delhi",
    pincode: "110001",
    deliveryDate: "2026-12-01",
    deliverySlot: "Fixed-Time 2-Hour Express (Within 2 Hours of Order)",
    giftMessage: "Wishing you the brightest birthday ever!",
    paymentMethod: "upi",
    couponCode: "EMERALD10",
    subtotal: 2399,
    discount: 240,
    deliveryFee: 149,
    total: 2308,
    status: "crafting",
    statusHistory: [
      {
        status: "confirmed",
        note: "Order received and assigned to Connaught Place Florist Studio.",
        timestamp: "2026-12-01T07:15:00.000Z",
      },
      {
        status: "crafting",
        note: "Master florist is hand-tying your bouquet and packing truffles.",
        timestamp: "2026-12-01T07:45:00.000Z",
      },
    ],
    items: [
      {
        productId: "prod-6",
        slug: "celebration-roses-cake-truffles-combo",
        name: "Grand Celebration Roses, Cake & Truffles Combo",
        image: "/images/combo-roses-cake.jpg",
        variantLabel: "Classic Trio (12 Roses + 500g Cake + Truffles)",
        unitPrice: 2399,
        quantity: 1,
        addOns: [],
      },
    ],
    createdAt: "2026-12-01T07:15:00.000Z",
  },
];
