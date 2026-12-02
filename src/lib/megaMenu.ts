export interface MegaMenuLink {
  label: string;
  href: string;
  badge?: string;
}

export interface MegaMenuColumn {
  heading: string;
  links: MegaMenuLink[];
}

export interface MegaMenuTab {
  id: string;
  label: string;
  href: string;
  highlight?: boolean;
  columns: MegaMenuColumn[];
  spotlight: {
    title: string;
    subtitle: string;
    image: string;
    href: string;
    cta: string;
  };
}

export const MEGA_MENUS: MegaMenuTab[] = [
  {
    id: "birthday",
    label: "Birthday",
    href: "/?occasion=birthday#catalog",
    columns: [
      {
        heading: "Must Have",
        links: [
          { label: "All Birthday Gifts", href: "/?occasion=birthday#catalog" },
          { label: "Birthday Bestsellers", href: "/?occasion=birthday&sort=rating#catalog", badge: "Popular" },
          { label: "2-Hour Express Blooms", href: "/?occasion=birthday&delivery=express-2hr#catalog" },
          { label: "Midnight Cake & Flowers", href: "/?occasion=birthday&delivery=midnight#catalog", badge: "12 AM" },
          { label: "Same-Day Delivery", href: "/?occasion=birthday&delivery=same-day#catalog" },
        ],
      },
      {
        heading: "For Him & Her",
        links: [
          { label: "Gifts for Her", href: "/?search=roses#catalog" },
          { label: "Gifts for Him", href: "/?search=truffle#catalog" },
          { label: "For Wife & Girlfriend", href: "/?category=combos&occasion=birthday#catalog" },
          { label: "For Husband & Boyfriend", href: "/?category=hampers#catalog" },
          { label: "For Parents & Family", href: "/?category=plants#catalog" },
        ],
      },
      {
        heading: "By Gift Type",
        links: [
          { label: "Birthday Flowers", href: "/?category=flowers&occasion=birthday#catalog" },
          { label: "Eggless Birthday Cakes", href: "/?category=cakes&occasion=birthday#catalog" },
          { label: "Flower + Cake Combos", href: "/?category=combos&occasion=birthday#catalog" },
          { label: "Chocolates & Hampers", href: "/?category=hampers&occasion=birthday#catalog" },
        ],
      },
    ],
    spotlight: {
      title: "Midnight Roses & Cake Trio",
      subtitle: "12 roses + 500g cake + Belgian truffles",
      image: "/images/combo-roses-cake.jpg",
      href: "/products/celebration-roses-cake-truffles-combo",
      cta: "Shop Birthday Hit",
    },
  },
  {
    id: "occasions",
    label: "Occasions",
    href: "/#occasions",
    columns: [
      {
        heading: "Celebrations",
        links: [
          { label: "Birthday Surprises", href: "/?occasion=birthday#catalog" },
          { label: "Anniversary Milestones", href: "/?occasion=anniversary#catalog" },
          { label: "Love & Romance", href: "/?occasion=romance#catalog", badge: "Heart" },
          { label: "Congratulations", href: "/?occasion=congratulations#catalog" },
        ],
      },
      {
        heading: "Warm Wishes",
        links: [
          { label: "Housewarming Plants & Boxes", href: "/?occasion=housewarming#catalog" },
          { label: "Get Well & Peace Orchids", href: "/?occasion=sympathy#catalog" },
          { label: "Luxury Keepsake Hampers", href: "/?category=hampers#catalog" },
        ],
      },
      {
        heading: "By Delivery Speed",
        links: [
          { label: "2-Hour Express Dispatch", href: "/?delivery=express-2hr#catalog" },
          { label: "Same-Day Delivery", href: "/?delivery=same-day#catalog" },
          { label: "Midnight Surprise (11:30 PM)", href: "/?delivery=midnight#catalog" },
        ],
      },
    ],
    spotlight: {
      title: "Atelier White & Tangerine",
      subtitle: "Couture garden roses & ranunculus",
      image: "/images/hero-bouquet.jpg",
      href: "/products/atelier-white-tangerine-bouquet",
      cta: "Explore Luxe Edit",
    },
  },
  {
    id: "anniversary",
    label: "Anniversary",
    href: "/?occasion=anniversary#catalog",
    columns: [
      {
        heading: "Must Have",
        links: [
          { label: "All Anniversary Gifts", href: "/?occasion=anniversary#catalog" },
          { label: "Velvet Rose Bouquets", href: "/?search=roses&occasion=anniversary#catalog", badge: "Bestseller" },
          { label: "Roses + Cake Combos", href: "/?category=combos&occasion=anniversary#catalog" },
          { label: "Midnight Anniversary Surprise", href: "/?occasion=anniversary&delivery=midnight#catalog" },
        ],
      },
      {
        heading: "By Recipient",
        links: [
          { label: "For Wife", href: "/?category=luxury&occasion=anniversary#catalog" },
          { label: "For Husband", href: "/?category=hampers&occasion=anniversary#catalog" },
          { label: "For Couples", href: "/?category=combos#catalog" },
        ],
      },
      {
        heading: "Signature Luxe",
        links: [
          { label: "Exotic Phalaenopsis Orchids", href: "/?search=orchid#catalog" },
          { label: "Grand Celebration Hampers", href: "/?category=hampers#catalog" },
        ],
      },
    ],
    spotlight: {
      title: "Royal Crimson & Ivory Roses",
      subtitle: "24 hand-tied long-stem roses",
      image: "/images/roses-bouquet.jpg",
      href: "/products/royal-emerald-crimson-roses",
      cta: "Send Romance",
    },
  },
  {
    id: "flowers",
    label: "Flowers",
    href: "/?category=flowers#catalog",
    columns: [
      {
        heading: "By Bloom Type",
        links: [
          { label: "Roses & Garden Bouquets", href: "/?search=rose#catalog" },
          { label: "Exotic Orchids", href: "/?search=orchid#catalog" },
          { label: "Fragrant Lilies & Gerberas", href: "/?search=lilies#catalog" },
          { label: "Tangerine Ranunculus", href: "/?search=ranunculus#catalog", badge: "New" },
        ],
      },
      {
        heading: "By Arrangement",
        links: [
          { label: "Hand-Tied Bouquets", href: "/?category=flowers#catalog" },
          { label: "Ceramic Vase Centerpieces", href: "/?category=luxury#catalog" },
          { label: "Floral Hatboxes", href: "/?search=hatbox#catalog" },
        ],
      },
      {
        heading: "Pairings",
        links: [
          { label: "Flowers & Cakes", href: "/?category=combos#catalog" },
          { label: "Flowers & Chocolates", href: "/?search=truffle#catalog" },
        ],
      },
    ],
    spotlight: {
      title: "White Lilies & Citrus Hatbox",
      subtitle: "Built-in hydration floral box",
      image: "/images/sunshine-lilies.jpg",
      href: "/products/sunshine-lilies-tangerine-hatbox",
      cta: "View Hatbox",
    },
  },
  {
    id: "cakes",
    label: "Cakes & Chocolates",
    href: "/?category=cakes#catalog",
    columns: [
      {
        heading: "Artisan Cakes",
        links: [
          { label: "100% Eggless Truffle Cakes", href: "/?category=cakes#catalog", badge: "Eggless" },
          { label: "Belgian Dark Chocolate", href: "/?search=belgian#catalog" },
          { label: "Berry Chocolate Cakes", href: "/?category=combos#catalog" },
          { label: "Midnight Cake Delivery", href: "/?delivery=midnight#catalog" },
        ],
      },
      {
        heading: "Chocolates & Treats",
        links: [
          { label: "Belgian Praline Boxes", href: "/?search=truffle#catalog" },
          { label: "Gourmet Chocolate Hampers", href: "/?category=hampers#catalog" },
          { label: "Cake + Flowers + Truffles", href: "/?category=combos#catalog" },
        ],
      },
    ],
    spotlight: {
      title: "Belgian Dark Truffle Cake",
      subtitle: "54% couverture ganache • 100% Eggless",
      image: "/images/truffle-cake.jpg",
      href: "/products/belgian-dark-truffle-cake",
      cta: "Order Fresh Cake",
    },
  },
  {
    id: "combos",
    label: "Combos & Hampers",
    href: "/?category=combos#catalog",
    columns: [
      {
        heading: "Curated Combos",
        links: [
          { label: "Flowers & Cake Duos", href: "/?category=combos#catalog" },
          { label: "Roses, Cake & Chocolates", href: "/?search=truffle#catalog" },
          { label: "Midnight Celebration Combos", href: "/?category=combos&delivery=midnight#catalog" },
        ],
      },
      {
        heading: "Luxury Hampers",
        links: [
          { label: "Botanical Keepsake Boxes", href: "/?category=hampers#catalog" },
          { label: "Wellness & Candle Hampers", href: "/?search=candle#catalog" },
          { label: "Corporate & Housewarming", href: "/?occasion=housewarming#catalog" },
        ],
      },
    ],
    spotlight: {
      title: "Botanical Keepsake Hamper",
      subtitle: "Soy candle, dark chocolate & mug",
      image: "/images/luxury-hamper.jpg",
      href: "/products/emerald-botanical-luxury-hamper",
      cta: "View Hamper",
    },
  },
  {
    id: "plants",
    label: "Plants",
    href: "/?category=plants#catalog",
    columns: [
      {
        heading: "Indoor Botanicals",
        links: [
          { label: "Prosperity Jade Bonsai", href: "/?search=jade#catalog" },
          { label: "White Orchid Planters", href: "/?search=orchid#catalog" },
          { label: "Air-Purifying Desk Pots", href: "/?category=plants#catalog" },
        ],
      },
      {
        heading: "Gifting Occasions",
        links: [
          { label: "Housewarming Plants", href: "/?category=plants&occasion=housewarming#catalog" },
          { label: "Congratulations & Office", href: "/?category=plants&occasion=congratulations#catalog" },
        ],
      },
    ],
    spotlight: {
      title: "Prosperity Jade Bonsai",
      subtitle: "Matte ceramic planter with pebbles",
      image: "/images/jade-plant.jpg",
      href: "/products/emerald-ceramic-jade-bonsai",
      cta: "Shop Plant",
    },
  },
];
