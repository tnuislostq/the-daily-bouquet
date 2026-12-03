"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ChevronDown,
  Clock,
  Flower2,
  Gift,
  Heart,
  HeartHandshake,
  MapPin,
  Search,
  Share2,
  Sparkles,
  Star,
  Truck,
} from "lucide-react";
import { BundleBuilderSection } from "@/components/BundleBuilderSection";
import { ExpressCountdown } from "@/components/ExpressCountdown";
import { GiftConciergeModal } from "@/components/GiftConciergeModal";
import { ProductCard } from "@/components/ProductCard";
import { Reveal } from "@/components/Reveal";
import { useShop } from "@/context/ShopContext";
import { CATEGORIES, OCCASIONS } from "@/lib/catalog";
import type { Product } from "@/types/shop";

interface HomeClientProps {
  initialProducts: Product[];
  catalogProducts?: Product[];
  initialCategory?: string;
  initialOccasion?: string;
  initialDelivery?: string;
  initialSort?: string;
  initialSearch?: string;
  initialWishlistOnly?: boolean;
  initialSharedSlugs?: string[];
}

const MARQUEE_ITEMS = [
  "Farm-Direct Morning Harvest",
  "2-Hour Express Doorstep Delivery",
  "100% Eggless Belgian Truffle Cakes",
  "Midnight 12:00 AM Surprise Slots",
  "Warm Linen & Ribbon Gift Wrap",
  "Complimentary Handwritten Card",
];

const HERO_SPOTLIGHTS = [
  {
    slug: "atelier-white-tangerine-bouquet",
    tag: "Atelier Spotlight",
    title: "White Roses & Tangerine Ranunculus",
    priceLabel: "₹1,899",
    image: "/images/hero-bouquet.jpg",
  },
  {
    slug: "royal-emerald-crimson-roses",
    tag: "Most Gifted",
    title: "Royal Velvet & Ivory Rose Bouquet",
    priceLabel: "₹1,299",
    image: "/images/roses-bouquet.jpg",
  },
  {
    slug: "celebration-roses-cake-truffles-combo",
    tag: "Birthday Hit",
    title: "Roses, Berry Cake & Truffles Trio",
    priceLabel: "₹2,399",
    image: "/images/combo-roses-cake.jpg",
  },
];

const FAQS = [
  {
    q: "How fast can you deliver fresh flowers today?",
    a: "Orders placed before 7:00 PM qualify for Same-Day delivery across 400+ pin codes, including a 2-Hour Express slot and an 11:30 PM – 12:15 AM Midnight Surprise window.",
  },
  {
    q: "Are your cakes 100% eggless and baked fresh?",
    a: "Yes. All Belgian dark chocolate truffle and celebration cakes are 100% eggless, baked fresh each morning, and delivered chilled alongside your blooms.",
  },
  {
    q: "How long will my bouquet stay fresh?",
    a: "Every stem is farm-cut at dawn and hydrated with flower food. With basic water refreshes every 48 hours, our roses and lilies stay vibrant for 5–7 days, and orchids bloom for 14+ days.",
  },
];

export function HomeClient({
  initialProducts,
  catalogProducts,
  initialCategory = "all",
  initialOccasion = "all",
  initialDelivery = "all",
  initialSort = "featured",
  initialSearch = "",
  initialWishlistOnly = false,
  initialSharedSlugs = [],
}: HomeClientProps) {
  const { deliveryLocation, setPincodeModalOpen, wishlist } = useShop();
  const fullCatalog = catalogProducts ?? initialProducts;

  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [category, setCategory] = useState(initialCategory);
  const [occasion, setOccasion] = useState(initialOccasion);
  const [delivery, setDelivery] = useState(initialDelivery);
  const [sort, setSort] = useState(initialSort);
  const [search, setSearch] = useState(initialSearch);
  const [wishlistOnly, setWishlistOnly] = useState(initialWishlistOnly);
  const [sharedSlugs, setSharedSlugs] = useState<string[]>(initialSharedSlugs);
  const [hintCopied, setHintCopied] = useState(false);
  const [conciergeOpen, setConciergeOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const [spotlightIdx, setSpotlightIdx] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const isFirstFetchRef = useRef(true);

  useEffect(() => {
    const id = setInterval(() => {
      setSpotlightIdx((prev) => (prev + 1) % HERO_SPOTLIGHTS.length);
    }, 5200);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    setCategory(initialCategory);
    setOccasion(initialOccasion);
    setDelivery(initialDelivery);
    setSort(initialSort);
    setSearch(initialSearch);
    setWishlistOnly(initialWishlistOnly);
    setSharedSlugs(initialSharedSlugs);
  }, [
    initialCategory,
    initialOccasion,
    initialDelivery,
    initialSort,
    initialSearch,
    initialWishlistOnly,
    initialSharedSlugs,
  ]);

  useEffect(() => {
    if (isFirstFetchRef.current) {
      isFirstFetchRef.current = false;
      return;
    }
    let active = true;
    const fetchFiltered = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (category !== "all") params.set("category", category);
        if (occasion !== "all") params.set("occasion", occasion);
        if (delivery !== "all") params.set("delivery", delivery);
        if (sort !== "featured") params.set("sort", sort);
        if (search.trim()) params.set("search", search.trim());

        const res = await fetch(`/api/products?${params.toString()}`);
        if (res.ok && active) {
          const data = (await res.json()) as { products: Product[] };
          setProducts(data.products);
        }
      } catch {
        // retain current products if transient network error
      } finally {
        if (active) setLoading(false);
      }
    };
    void fetchFiltered();
    return () => {
      active = false;
    };
  }, [category, occasion, delivery, sort, search]);

  const resetFilters = () => {
    setCategory("all");
    setOccasion("all");
    setDelivery("all");
    setSort("featured");
    setSearch("");
    setWishlistOnly(false);
    setSharedSlugs([]);
  };

  const displayedProducts =
    sharedSlugs.length > 0
      ? fullCatalog.filter((p) => sharedSlugs.includes(p.slug))
      : wishlistOnly
      ? products.filter((p) => wishlist.includes(p.slug))
      : products;

  const handleCopyHintLink = async () => {
    if (typeof window === "undefined" || wishlist.length === 0) return;
    const url = `${window.location.origin}/?wishlist=1&shared=${encodeURIComponent(
      wishlist.join(",")
    )}#catalog`;
    try {
      await navigator.clipboard.writeText(url);
      setHintCopied(true);
      setTimeout(() => setHintCopied(false), 2600);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleHeroMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: nx * 16, y: ny * 16 });
  };

  const activeSpotlight = HERO_SPOTLIGHTS[spotlightIdx];

  return (
    <div className="bg-[#FAF7F2]">
      {/* EDITORIAL MODERN HERO — Warm Ivory + Charcoal + Soft Blush + Terracotta Rose */}
      <section
        onMouseMove={handleHeroMove}
        onMouseLeave={() => setTilt({ x: 0, y: 0 })}
        className="relative overflow-hidden bg-[#FAF7F2] border-b border-[#E5DDD0]"
      >
        {/* Organic animated blush & sage blobs */}
        <div
          aria-hidden="true"
          style={{
            transform: `translate3d(${tilt.x * 1.4}px, ${tilt.y * 1.4}px, 0)`,
          }}
          className="animate-blob absolute -top-24 right-[-6%] w-[30rem] h-[30rem] bg-[#F5E4DC] opacity-80 blur-3xl pointer-events-none transition-transform duration-500 ease-out"
        />
        <div
          aria-hidden="true"
          style={{
            transform: `translate3d(${-tilt.x}px, ${-tilt.y}px, 0)`,
          }}
          className="animate-blob absolute -bottom-28 left-[-8%] w-[26rem] h-[26rem] bg-[#EBF0EB] opacity-90 blur-3xl pointer-events-none transition-transform duration-500 ease-out"
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-10 pb-16 sm:py-14 lg:py-20 relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Editorial Copy */}
          <div className="lg:col-span-7 space-y-6">
            <div className="animate-hero-enter flex flex-wrap items-center gap-2.5">
              <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white border border-[#E5DDD0] shadow-sm text-xs sm:text-sm font-medium text-[#1C2320]">
                <span className="w-2 h-2 rounded-full bg-[#C86446] animate-ping" />
                <span>
                  Modern Floral Atelier • Same-Day in{" "}
                  <strong className="text-[#C86446]">
                    {deliveryLocation?.city || "400+ Cities"}
                  </strong>
                </span>
              </div>
              <div className="px-3.5 py-1.5 rounded-full bg-white border border-[#E5DDD0] shadow-sm">
                <ExpressCountdown />
              </div>
            </div>

            <h1 className="animate-hero-enter-delay-1 font-serif text-4xl sm:text-6xl lg:text-[64px] font-semibold leading-[1.03] tracking-tight text-[#1C2320]">
              Flowers Designed to{" "}
              <span className="italic text-[#C86446] font-medium">
                Feel Like Poetry.
              </span>
            </h1>

            <p className="animate-hero-enter-delay-2 text-[#49534E] text-base sm:text-lg max-w-xl leading-relaxed">
              Farm-direct garden roses, sculptural orchids, 100% eggless
              patisserie cakes, and keepsake hampers—styled effortlessly for
              birthdays, anniversaries, and everyday joy.
            </p>

            {/* Primary CTAs */}
            <div className="animate-hero-enter-delay-3 flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#catalog"
                className="animate-pulse-terracotta inline-flex items-center gap-2.5 px-7 py-4 rounded-full bg-[#C86446] hover:bg-[#AE5034] hover:scale-[1.02] active:scale-95 text-white font-semibold text-sm sm:text-base shadow-lg transition-all"
              >
                Explore Today&apos;s Bouquets
                <ArrowRight className="w-4 h-4" />
              </a>

              <button
                type="button"
                onClick={() => setConciergeOpen(true)}
                className="group inline-flex items-center gap-2 px-5 py-4 rounded-full bg-[#F5E4DC] border border-[#C86446]/40 hover:bg-[#C86446] hover:text-white text-[#1C2320] font-semibold text-sm sm:text-base shadow-sm transition-all"
              >
                <Sparkles className="w-4 h-4 text-[#C86446] group-hover:text-white transition-colors" />
                Find My Gift Quiz
              </button>

              <button
                type="button"
                onClick={() => setPincodeModalOpen(true)}
                className="inline-flex items-center gap-2 px-5 py-4 rounded-full bg-white border border-[#E5DDD0] hover:border-[#1C2320] text-[#1C2320] font-semibold text-sm sm:text-base shadow-sm transition-all"
              >
                <MapPin className="w-4 h-4 text-[#C86446]" />
                {deliveryLocation?.pincode} • {deliveryLocation?.city}
              </button>
            </div>

            {/* Quick Mood Shortcuts */}
            <div className="animate-hero-enter-delay-3 pt-2">
              <span className="text-[11px] uppercase tracking-[0.2em] text-[#6D7E6E] font-semibold block mb-2.5">
                Curated Paths
              </span>
              <div className="flex flex-wrap gap-2">
                {[
                  { label: "Birthday Must Haves", occ: "birthday" },
                  { label: "Anniversary Roses", occ: "anniversary" },
                  { label: "Cakes & Chocolates", cat: "cakes" },
                  { label: "2-Hr Express", del: "express-2hr" },
                  { label: "Midnight Surprises", del: "midnight" },
                ].map((chip) => (
                  <button
                    key={chip.label}
                    type="button"
                    onClick={() => {
                      if (chip.occ) {
                        setOccasion(chip.occ);
                        setCategory("all");
                        setDelivery("all");
                      } else if (chip.cat) {
                        setCategory(chip.cat);
                        setOccasion("all");
                        setDelivery("all");
                      } else if (chip.del) {
                        setDelivery(chip.del);
                        setOccasion("all");
                        setCategory("all");
                      }
                      document
                        .getElementById("catalog")
                        ?.scrollIntoView({ behavior: "smooth" });
                    }}
                    className="px-4 py-1.5 rounded-full bg-white hover:bg-[#F5E4DC] text-[#1C2320] text-xs font-semibold border border-[#E5DDD0] hover:border-[#C86446]/40 transition-all"
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Editorial Trust Row */}
            <div className="grid grid-cols-3 gap-4 pt-5 border-t border-[#E5DDD0] max-w-lg">
              <div>
                <p className="font-serif text-2xl sm:text-3xl font-bold text-[#1C2320]">
                  2 Hrs
                </p>
                <p className="text-xs text-[#49534E]">Express Dispatch</p>
              </div>
              <div>
                <p className="font-serif text-2xl sm:text-3xl font-bold text-[#1C2320] inline-flex items-center gap-1">
                  <span>4.9</span>
                  <Star className="w-4 h-4 sm:w-5 sm:h-5 fill-[#C86446] text-[#C86446] shrink-0" />
                </p>
                <p className="text-xs text-[#49534E]">18k+ Happy Gifters</p>
              </div>
              <div>
                <p className="font-serif text-2xl sm:text-3xl font-bold text-[#C86446]">
                  7 Days
                </p>
                <p className="text-xs text-[#49534E]">Freshness Guarantee</p>
              </div>
            </div>
          </div>

          {/* Right Lookbook Showcase with Rotating Stamp + Switcher */}
          <div className="lg:col-span-5 relative">
            {/* Rotating Circular Atelier Seal */}
            <div className="hidden sm:flex absolute -top-6 -right-4 z-20 w-24 h-24 items-center justify-center pointer-events-none">
              <svg
                viewBox="0 0 100 100"
                className="w-full h-full animate-spin-slow text-[#1C2320]"
              >
                <defs>
                  <path
                    id="circlePath"
                    d="M 50, 50 m -36, 0 a 36,36 0 1,1 72,0 a 36,36 0 1,1 -72,0"
                  />
                </defs>
                <text
                  fontSize="8.2"
                  fontWeight="700"
                  letterSpacing="2"
                  fill="currentColor"
                >
                  <textPath href="#circlePath">
                    THE DAILY BOUQUET • FRESH CUT •{" "}
                  </textPath>
                </text>
              </svg>
              <span className="absolute w-3 h-3 rounded-full bg-[#C86446]" />
            </div>

            {/* Floating Morning Harvest Badge */}
            <div className="hidden sm:flex animate-float-slow absolute -top-3 -left-5 z-20 items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-white/95 backdrop-blur text-[#1C2320] shadow-xl border border-[#E5DDD0]">
              <span className="w-8 h-8 rounded-full bg-[#F5E4DC] text-[#C86446] flex items-center justify-center">
                <Flower2 className="w-4 h-4" />
              </span>
              <div className="leading-tight">
                <p className="text-xs font-bold">Cut at Dawn</p>
                <p className="text-[10px] text-[#6D7E6E]">Farm-Direct Stems</p>
              </div>
            </div>

            {/* Main Sculptural Frame */}
            <div
              data-cursor="View"
              style={{
                transform: `perspective(1000px) rotateY(${tilt.x * 0.22}deg) rotateX(${
                  -tilt.y * 0.22
                }deg)`,
              }}
              className="relative rounded-[2rem] overflow-hidden border border-[#E5DDD0] shadow-2xl bg-white transition-transform duration-300 ease-out"
            >
              <img
                key={activeSpotlight.slug}
                src={activeSpotlight.image}
                alt={activeSpotlight.title}
                className="w-full aspect-[4/4.3] object-cover transition-opacity duration-500"
              />
              <div className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur-md rounded-2xl p-4 text-[#1C2320] shadow-lg border border-[#E5DDD0]/60 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#C86446]">
                    <Sparkles className="w-3 h-3" />
                    {activeSpotlight.tag} • {activeSpotlight.priceLabel}
                  </span>
                  <p className="font-serif text-base sm:text-lg font-semibold text-[#1C2320] leading-snug">
                    {activeSpotlight.title}
                  </p>
                </div>
                <Link
                  href={`/products/${activeSpotlight.slug}`}
                  className="shrink-0 px-4 py-2 rounded-full bg-[#1C2320] hover:bg-[#C86446] text-white text-xs font-semibold transition-colors"
                >
                  Shop
                </Link>
              </div>
            </div>

            {/* Hero Lookbook Thumbnail Switcher */}
            <div className="flex items-center justify-center gap-2.5 mt-4">
              {HERO_SPOTLIGHTS.map((item, idx) => (
                <button
                  key={item.slug}
                  type="button"
                  onClick={() => setSpotlightIdx(idx)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-semibold transition-all ${
                    idx === spotlightIdx
                      ? "bg-[#1C2320] text-[#FAF7F2] border-[#1C2320] shadow-sm"
                      : "bg-white text-[#49534E] border-[#E5DDD0] hover:border-[#C86446]"
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      idx === spotlightIdx ? "bg-[#C86446]" : "bg-[#D6CCC0]"
                    }`}
                  />
                  {item.tag}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SMOOTH BOTANICAL MARQUEE STRIP */}
      <div className="bg-[#1C2320] text-[#FAF7F2] py-3 overflow-hidden">
        <div className="animate-marquee text-xs font-semibold tracking-[0.16em] uppercase">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <span key={idx} className="inline-flex items-center gap-6 mx-6">
              <span>{item}</span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#C86446]" />
            </span>
          ))}
        </div>
      </div>

      {/* LOOKBOOK CATEGORY STRIP */}
      <Reveal className="max-w-7xl mx-auto px-4 sm:px-6 pt-10 pb-4">
        <div className="bg-white rounded-3xl shadow-sm border border-[#E5DDD0] p-4 sm:p-6">
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 sm:gap-5">
            {CATEGORIES.map((cat) => {
              const isSelected = category === cat.slug;
              return (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => {
                    setCategory(isSelected ? "all" : cat.slug);
                    document
                      .getElementById("catalog")
                      ?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className={`group flex flex-col items-center text-center p-2.5 rounded-2xl transition-all duration-300 ${
                    isSelected
                      ? "bg-[#F5E4DC] ring-2 ring-[#C86446] -translate-y-1"
                      : "hover:bg-[#FAF7F2] hover:-translate-y-1"
                  }`}
                >
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden border border-[#E5DDD0] bg-[#FAF7F2] shadow-sm mb-2.5 group-hover:scale-105 transition-transform duration-300">
                    <img
                      src={cat.image}
                      alt={cat.label}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <span className="text-xs sm:text-sm font-bold text-[#1C2320]">
                    {cat.label}
                  </span>
                  <span className="text-[11px] text-[#6D7E6E] hidden sm:block mt-0.5">
                    {cat.tagline}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </Reveal>

      {/* CATALOG & FILTER SECTION */}
      <section id="catalog" className="scroll-mt-36 max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-14">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[#C86446]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#C86446]" />
                Curated Studio Edit
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C2320] mt-1">
                Handcrafted Blooms, Cakes &amp; Gifts
              </h2>
            </div>

            {/* Search + Sort Controls */}
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative">
                <Search className="w-4 h-4 text-[#707B75] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Filter by bloom or gift..."
                  className="pl-9 pr-3 py-2 rounded-full border border-[#E5DDD0] text-xs sm:text-sm focus:outline-none focus:border-[#C86446] bg-white"
                />
              </div>

              <select
                value={delivery}
                onChange={(e) => setDelivery(e.target.value)}
                className="px-3.5 py-2 rounded-full border border-[#E5DDD0] text-xs sm:text-sm font-medium text-[#1C2320] bg-white focus:outline-none focus:border-[#C86446]"
              >
                <option value="all">All Delivery Speeds</option>
                <option value="express-2hr">2-Hour Express</option>
                <option value="same-day">Same-Day Delivery</option>
                <option value="midnight">Midnight Delivery</option>
              </select>

              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="px-3.5 py-2 rounded-full border border-[#E5DDD0] text-xs sm:text-sm font-medium text-[#1C2320] bg-white focus:outline-none focus:border-[#C86446]"
              >
                <option value="featured">Sort: Bestsellers</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Top Rated</option>
              </select>
            </div>
          </div>

          {/* Category & Occasion Pill Filters */}
          <div className="flex flex-wrap items-center gap-2 mb-8">
            <button
              type="button"
              onClick={() => setCategory("all")}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                category === "all"
                  ? "bg-[#1C2320] text-[#FAF7F2] shadow-sm"
                  : "bg-white border border-[#E5DDD0] text-[#1C2320] hover:border-[#C86446]"
              }`}
            >
              All Collections
            </button>
            {CATEGORIES.map((c) => (
              <button
                key={c.slug}
                type="button"
                onClick={() => setCategory(c.slug)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  category === c.slug
                    ? "bg-[#1C2320] text-[#FAF7F2] shadow-sm"
                    : "bg-white border border-[#E5DDD0] text-[#1C2320] hover:border-[#C86446]"
                }`}
              >
                {c.label}
              </button>
            ))}
            <span className="h-4 w-px bg-[#E5DDD0] mx-1 hidden sm:inline-block" />
            {OCCASIONS.map((occ) => (
              <button
                key={occ.slug}
                type="button"
                onClick={() =>
                  setOccasion(occasion === occ.slug ? "all" : occ.slug)
                }
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                  occasion === occ.slug
                    ? "border-[#C86446] bg-[#F5E4DC] text-[#C86446]"
                    : "border-[#E5DDD0] bg-white text-[#49534E] hover:border-[#1C2320]"
                }`}
              >
                {occ.label}
              </button>
            ))}

            {(wishlistOnly || wishlist.length > 0) && (
              <button
                type="button"
                onClick={() => setWishlistOnly((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                  wishlistOnly
                    ? "border-[#C86446] bg-[#C86446] text-white"
                    : "border-[#E5DDD0] bg-white text-[#1C2320] hover:border-[#C86446]"
                }`}
              >
                <Heart
                  className={`w-3.5 h-3.5 ${
                    wishlistOnly ? "fill-white text-white" : "text-[#C86446] fill-[#C86446]"
                  }`}
                />
                Saved ({wishlist.length})
              </button>
            )}

            {(category !== "all" ||
              occasion !== "all" ||
              delivery !== "all" ||
              wishlistOnly ||
              sharedSlugs.length > 0 ||
              search.trim() !== "") && (
              <button
                type="button"
                onClick={resetFilters}
                className="ml-auto text-xs font-semibold text-[#C86446] hover:underline"
              >
                Clear All Filters
              </button>
            )}
          </div>

        {/* Shareable Wishlist / Shared Hint Banner */}
        {(sharedSlugs.length > 0 || (wishlistOnly && wishlist.length > 0)) && (
          <div className="mb-6 rounded-2xl bg-[#F5E4DC]/80 border border-[#C86446]/30 px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#C86446]">
                {sharedSlugs.length > 0
                  ? "Dropped Floral Hint"
                  : "Shareable Wishlist"}
              </p>
              <p className="text-sm font-medium text-[#1C2320]">
                {sharedSlugs.length > 0
                  ? `Showing ${displayedProducts.length} arrangement(s) shared with you.`
                  : `Drop a hint to someone special with your ${wishlist.length} saved favorite(s).`}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {wishlistOnly && wishlist.length > 0 && sharedSlugs.length === 0 && (
                <>
                  <button
                    type="button"
                    onClick={() => void handleCopyHintLink()}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1C2320] hover:bg-[#C86446] text-white text-xs font-semibold transition-colors"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    {hintCopied ? "Hint Link Copied!" : "Copy Drop-a-Hint Link"}
                  </button>
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(
                      `Here is my floral wish list from The Daily Bouquet: ${
                        typeof window !== "undefined" ? window.location.origin : "https://the-daily-bouquet.vercel.app"
                      }/?wishlist=1&shared=${wishlist.join(",")}#catalog`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-[#E5DDD0] hover:border-[#C86446] text-[#1C2320] text-xs font-semibold"
                  >
                    WhatsApp Hint
                  </a>
                </>
              )}
              {sharedSlugs.length > 0 && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="px-4 py-2 rounded-full bg-[#1C2320] text-white text-xs font-semibold"
                >
                  Browse Full Collection
                </button>
              )}
            </div>
          </div>
        )}

        {/* Product Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-80 rounded-3xl bg-[#F3EDE4] animate-pulse border border-[#E5DDD0]"
              />
            ))}
          </div>
        ) : displayedProducts.length === 0 ? (
          <div className="text-center py-16 rounded-3xl border border-dashed border-[#E5DDD0] bg-white">
            <p className="font-serif text-2xl font-semibold text-[#1C2320]">
              {wishlistOnly
                ? "Your saved favorites list is empty"
                : "No matching arrangements found"}
            </p>
            <p className="text-sm text-[#49534E] mt-1">
              {wishlistOnly
                ? "Tap the heart icon on any arrangement to save it for later."
                : "Try clearing a filter or searching for roses, truffle cake, or orchids."}
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 px-6 py-2.5 rounded-full bg-[#1C2320] text-white text-sm font-semibold hover:bg-[#C86446]"
            >
              Show All Gifts
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {displayedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* INTERACTIVE TRIO BUNDLE COMPOSER */}
      <BundleBuilderSection products={fullCatalog} />

      {/* ANIMATED 3-STEP EDITORIAL CRAFT TIMELINE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-14">
        <Reveal>
          <div className="rounded-3xl border border-[#E5DDD0] bg-white p-6 sm:p-10 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                step: "01",
                icon: <Flower2 className="w-5 h-5" />,
                title: "Morning Farm Harvest",
                desc: "Every rose, lily, and orchid stem is cut fresh at dawn and hydrated in mineral-rich water.",
              },
              {
                step: "02",
                icon: <HeartHandshake className="w-5 h-5" />,
                title: "Wrapped in Linen & Silk",
                desc: "Styled by master florists in calm botanical paper with a signature terracotta ribbon.",
              },
              {
                step: "03",
                icon: <Truck className="w-5 h-5" />,
                title: "2-Hour & Midnight Delivery",
                desc: "Climate-protected doorstep dispatch with live tracking from studio bench to their hands.",
              },
            ].map((item) => (
              <div
                key={item.step}
                className="flex items-start gap-4 p-4 rounded-2xl hover:bg-[#FAF7F2] transition-colors"
              >
                <div className="w-11 h-11 rounded-2xl bg-[#1C2320] text-[#FAF7F2] flex items-center justify-center shrink-0 relative">
                  {item.icon}
                  <span className="absolute -top-1.5 -right-1.5 px-1.5 py-0.5 rounded-full bg-[#C86446] text-white text-[10px] font-bold">
                    {item.step}
                  </span>
                </div>
                <div>
                  <h3 className="font-serif text-xl font-semibold text-[#1C2320]">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#49534E] mt-1 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      {/* SHOP BY OCCASION — Warm Sage & Blush Editorial Grid */}
      <section id="occasions" className="bg-[#F3EDE4] border-y border-[#E5DDD0] py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <Reveal>
            <div className="text-center max-w-2xl mx-auto mb-10">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#C86446]">
                Celebrate Thoughtfully
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C2320] mt-1">
                Shop Gifts by Occasion
              </h2>
              <p className="text-sm text-[#49534E] mt-2">
                Whether it is a 12:00 AM birthday surprise or a heartfelt
                thank-you, pick an occasion to filter curated blooms and combos.
              </p>
            </div>
          </Reveal>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {OCCASIONS.map((occ, idx) => (
              <Reveal key={occ.slug} delay={idx * 60}>
                <button
                  type="button"
                  onClick={() => {
                    setOccasion(occ.slug);
                    setCategory("all");
                    document
                      .getElementById("catalog")
                      ?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="w-full h-full group bg-white rounded-2xl p-5 border border-[#E5DDD0] hover:border-[#C86446] hover:-translate-y-1.5 hover:shadow-xl text-left transition-all duration-300 flex flex-col justify-between"
                >
                  <div>
                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#F5E4DC] text-[#C86446] text-[10px] font-bold uppercase tracking-wide mb-3">
                      {occ.badge}
                    </span>
                    <h3 className="font-serif text-lg font-semibold text-[#1C2320]">
                      {occ.label}
                    </h3>
                    <p className="text-xs text-[#49534E] mt-1">
                      {occ.subtitle}
                    </p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#1C2320] group-hover:text-[#C86446] group-hover:translate-x-1 transition-all">
                    Explore <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </button>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* MID-PAGE BOUTIQUE MIDNIGHT DELIVERY BANNER */}
      <Reveal className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="rounded-[2rem] bg-[#1C2320] text-[#FAF7F2] p-7 sm:p-10 lg:p-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative overflow-hidden shadow-2xl">
          <div className="absolute -right-24 -top-24 w-72 h-72 rounded-full bg-[#C86446]/20 blur-3xl pointer-events-none" />
          <div className="lg:col-span-8 space-y-4 relative z-10">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 text-xs font-semibold text-[#F5E4DC]">
              <Gift className="w-3.5 h-3.5 text-[#C86446]" />
              Same-Day, Fixed-Time &amp; Midnight Network
            </span>
            <h2 className="font-serif text-3xl sm:text-5xl font-semibold leading-tight">
              Need It There Tonight?{" "}
              <span className="italic text-[#C86446]">Order Before 9 PM.</span>
            </h2>
            <p className="text-[#FAF7F2]/80 text-sm sm:text-base max-w-2xl">
              The Daily Bouquet studios hydrate stems at sunrise, bake 100%
              eggless Belgian truffle cakes in small batches, and hand-deliver
              your gift with live tracking updates.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <div className="flex items-center gap-2.5 text-sm">
                <CheckCircle2 className="w-4 h-4 text-[#C86446] shrink-0" />
                <span>2-Hour Express Dispatch</span>
              </div>
              <div className="flex items-center gap-2.5 text-sm">
                <Clock className="w-4 h-4 text-[#C86446] shrink-0" />
                <span>11:30 PM Midnight Slot</span>
              </div>
              <div className="flex items-center gap-2.5 text-sm">
                <Truck className="w-4 h-4 text-[#C86446] shrink-0" />
                <span>Live Florist Tracking</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3 lg:items-end relative z-10">
            <button
              type="button"
              onClick={() => {
                setDelivery("midnight");
                document
                  .getElementById("catalog")
                  ?.scrollIntoView({ behavior: "smooth" });
              }}
              className="px-7 py-3.5 rounded-full bg-[#C86446] hover:bg-[#AE5034] hover:scale-[1.02] active:scale-95 text-white font-semibold text-sm text-center shadow-lg transition-all"
            >
              Browse Midnight Gifts
            </button>
            <Link
              href="/track"
              className="px-7 py-3.5 rounded-full bg-[#FAF7F2] text-[#1C2320] hover:bg-white font-semibold text-sm text-center transition-colors"
            >
              Track Existing Order
            </Link>
          </div>
        </div>
      </Reveal>

      {/* CUSTOMER REVIEWS + INTERACTIVE FAQ ACCORDION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-8 space-y-14">
        <div>
          <Reveal>
            <div className="flex items-center justify-between mb-6">
              <div>
                <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#C86446]">
                  Verified Stories
                </span>
                <h2 className="font-serif text-3xl font-semibold text-[#1C2320] mt-1">
                  Loved by Thousands of Gifters
                </h2>
              </div>
              <div className="hidden sm:flex items-center gap-1.5 text-sm font-semibold text-[#1C2320]">
                <Award className="w-4 h-4 text-[#C86446]" />
                4.9 / 5 Average Rating
              </div>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                name: "Ananya Verma",
                city: "Mumbai",
                quote:
                  "The linen wrap with the slim silk ribbon feels so elevated compared to ordinary delivery bouquets. My mother loved the orchids!",
              },
              {
                name: "Siddharth Rao",
                city: "Bengaluru",
                quote:
                  "Ordered from The Daily Bouquet at 8 PM for midnight delivery. Arrived chilled at 11:45 PM with the exact handwritten note.",
              },
              {
                name: "Priya Kapoor",
                city: "New Delhi",
                quote:
                  "Smooth pincode check, instant checkout, and live tracking showed when the florist started crafting our anniversary arrangement.",
              },
            ].map((t, idx) => (
              <Reveal key={t.name} delay={idx * 90}>
                <div className="h-full bg-white rounded-3xl border border-[#E5DDD0] hover:border-[#C86446]/40 hover:shadow-md transition-all p-6 shadow-sm">
                  <div className="flex items-center gap-1 mb-3">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className="w-4 h-4 fill-[#C86446] text-[#C86446]"
                      />
                    ))}
                  </div>
                  <p className="text-sm text-[#49534E] leading-relaxed">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                  <p className="mt-4 text-xs font-bold text-[#1C2320]">
                    {t.name} •{" "}
                    <span className="font-medium text-[#6D7E6E]">{t.city}</span>
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        {/* Interactive Smooth FAQ Accordion */}
        <Reveal>
          <div className="rounded-3xl border border-[#E5DDD0] bg-white p-6 sm:p-10">
            <div className="max-w-2xl mb-6">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#C86446]">
                Helpful Details
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1C2320] mt-1">
                Frequently Asked Questions
              </h2>
            </div>
            <div className="divide-y divide-[#E5DDD0]">
              {FAQS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={item.q} className="py-4">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="w-full flex items-center justify-between gap-4 text-left font-semibold text-sm sm:text-base text-[#1C2320] hover:text-[#C86446] transition-colors"
                    >
                      <span>{item.q}</span>
                      <ChevronDown
                        className={`w-4 h-4 shrink-0 transition-transform duration-300 ${
                          isOpen ? "rotate-180 text-[#C86446]" : ""
                        }`}
                      />
                    </button>
                    <div
                      className={`overflow-hidden transition-all duration-300 ${
                        isOpen ? "max-h-40 pt-2.5 opacity-100" : "max-h-0 opacity-0"
                      }`}
                    >
                      <p className="text-sm text-[#49534E] leading-relaxed">
                        {item.a}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </Reveal>
      </section>
      <GiftConciergeModal
        open={conciergeOpen}
        onClose={() => setConciergeOpen(false)}
        products={fullCatalog}
      />
    </div>
  );
}
