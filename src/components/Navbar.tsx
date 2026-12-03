"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ChevronDown,
  ChevronRight,
  Heart,
  MapPin,
  Menu,
  PackageSearch,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { useShop } from "@/context/ShopContext";
import { MEGA_MENUS, type MegaMenuTab } from "@/lib/megaMenu";
import type { Product } from "@/types/shop";

export function Navbar() {
  const router = useRouter();
  const {
    cartCount,
    wishlist,
    currency,
    setCurrency,
    deliveryLocation,
    setCartOpen,
    setPincodeModalOpen,
    formatPrice,
  } = useShop();

  const [query, setQuery] = useState("");
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [results, setResults] = useState<Product[]>([]);
  const [searchFocused, setSearchFocused] = useState(false);

  const TRENDING_SEARCHES = [
    "Midnight Roses",
    "Truffle Cake",
    "Orchids",
    "Jade Bonsai",
    "Luxury Hamper",
  ];

  useEffect(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem("tdb_recent_searches_v1") || "[]"
      ) as string[];
      if (Array.isArray(saved)) setRecentSearches(saved.slice(0, 4));
    } catch {
      // ignore
    }
  }, []);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [expandedMobileTab, setExpandedMobileTab] = useState<string | null>("birthday");
  const [activeMegaId, setActiveMegaId] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/products?search=${encodeURIComponent(trimmed)}`
        );
        if (res.ok) {
          const data = (await res.json()) as { products: Product[] };
          setResults(data.products.slice(0, 5));
        }
      } catch {
        // ignore transient search errors
      }
    }, 180);
    return () => clearTimeout(timer);
  }, [query]);

  const saveAndRunSearch = (term: string) => {
    const clean = term.trim();
    if (!clean) return;
    setSearchFocused(false);
    setQuery(clean);
    const updated = [
      clean,
      ...recentSearches.filter((s) => s.toLowerCase() !== clean.toLowerCase()),
    ].slice(0, 4);
    setRecentSearches(updated);
    try {
      localStorage.setItem("tdb_recent_searches_v1", JSON.stringify(updated));
    } catch {
      // ignore
    }
    router.push(`/?search=${encodeURIComponent(clean)}#catalog`);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveAndRunSearch(query);
  };

  const openMega = (id: string) => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    setActiveMegaId(id);
  };

  const scheduleCloseMega = () => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    closeTimerRef.current = setTimeout(() => {
      setActiveMegaId(null);
    }, 130);
  };

  const activeMegaTab: MegaMenuTab | undefined = MEGA_MENUS.find(
    (t) => t.id === activeMegaId
  );

  return (
    <>
    <header
      className={`sticky top-0 z-40 w-full bg-[#FAF7F2]/95 backdrop-blur-md transition-shadow duration-300 ${
        scrolled ? "shadow-md" : "border-b border-[#E5DDD0]"
      }`}
    >
      {/* Top Charcoal Editorial Announcement Bar */}
      <div className="bg-[#1C2320] text-[#FAF7F2] text-xs sm:text-[13px]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-9 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 min-w-0">
            <span className="inline-block h-2 w-2 rounded-full bg-[#C86446] shrink-0 animate-pulse" />
            <span className="truncate font-medium">
              2-Hr Express • Code{" "}
              <span className="text-[#F5E4DC] font-semibold">EMERALD10</span>{" "}
              for 10% off
            </span>
          </div>
          <div className="hidden md:flex items-center gap-5 shrink-0 text-[#FAF7F2]/85">
            <Link
              href="/track"
              className="hover:text-[#F5E4DC] transition-colors flex items-center gap-1.5"
            >
              <PackageSearch className="w-3.5 h-3.5 text-[#C86446]" />
              Track Order
            </Link>
            <Link
              href="/admin"
              className="hover:text-[#F5E4DC] transition-colors flex items-center gap-1.5"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#C86446]" />
              Studio Admin
            </Link>
            <button
              type="button"
              onClick={() => setCurrency(currency === "INR" ? "USD" : "INR")}
              className="bg-white/10 hover:bg-white/20 px-2.5 py-0.5 rounded-full text-xs font-semibold transition-colors"
            >
              {currency === "INR" ? "INR ₹" : "USD $"}
            </button>
          </div>
        </div>
      </div>

      {/* Main Warm Ivory Header Row */}
      <div className="bg-[#FAF7F2]/95">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-3 flex items-center justify-between gap-2 sm:gap-3 lg:gap-5">
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-1.5 sm:p-2 rounded-xl text-[#1C2320] hover:bg-[#F3EDE4] transition-colors shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>

            <Link href="/" className="shrink-0">
              <BrandLogo variant="dark" size="md" showTagline />
            </Link>

            <button
              type="button"
              onClick={() => setPincodeModalOpen(true)}
              className="hidden xl:flex items-center gap-2 ml-2 px-3.5 py-1.5 rounded-full border border-[#E5DDD0] bg-white hover:border-[#C86446] text-left transition-all shadow-sm whitespace-nowrap shrink-0"
            >
              <MapPin className="w-4 h-4 text-[#C86446] shrink-0" />
              <div className="leading-tight">
                <span className="text-[10px] uppercase tracking-wider text-[#6D7E6E] block font-semibold">
                  Deliver To
                </span>
                <span className="text-xs font-semibold text-[#1C2320] flex items-center gap-1">
                  {deliveryLocation?.pincode} • {deliveryLocation?.city}
                  <ChevronDown className="w-3 h-3" />
                </span>
              </div>
            </button>
          </div>

          {/* Center: Live Search */}
          <div ref={searchRef} className="relative flex-1 min-w-[200px] max-w-xl hidden sm:block">
            <form onSubmit={handleSearchSubmit} className="relative">
              <Search className="w-4 h-4 text-[#707B75] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search flowers, chocolates, eggless cakes, combos..."
                className="w-full pl-10 pr-20 py-2.5 rounded-full border border-[#E5DDD0] bg-white text-sm text-[#1C2320] placeholder:text-[#707B75] focus:outline-none focus:border-[#C86446] transition-all"
              />
              <button
                type="submit"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 bg-[#1C2320] hover:bg-[#C86446] text-white text-xs font-semibold px-4 py-1.5 rounded-full transition-colors"
              >
                Search
              </button>
            </form>

            {searchFocused && query.trim() === "" && (
              <div className="absolute left-0 right-0 mt-2 bg-white rounded-2xl shadow-xl border border-[#E5DDD0] overflow-hidden z-50 p-4 space-y-3">
                {recentSearches.length > 0 && (
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#6D7E6E] mb-2">
                      Recent Searches
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {recentSearches.map((term) => (
                        <button
                          key={term}
                          type="button"
                          onClick={() => saveAndRunSearch(term)}
                          className="px-3 py-1 rounded-full bg-[#FAF7F2] border border-[#E5DDD0] hover:border-[#C86446] text-xs font-medium text-[#1C2320]"
                        >
                          {term}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#C86446] mb-2">
                    Trending Blooms &amp; Gifts
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {TRENDING_SEARCHES.map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => saveAndRunSearch(term)}
                        className="px-3 py-1 rounded-full bg-[#F5E4DC]/70 hover:bg-[#F5E4DC] text-xs font-semibold text-[#1C2320] transition-colors"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {searchFocused && results.length > 0 && (
              <div className="absolute left-0 right-0 mt-2 bg-white rounded-2xl shadow-xl border border-[#E5DDD0] overflow-hidden z-50">
                <div className="px-4 py-2 bg-[#FAF7F2] text-[11px] font-semibold uppercase tracking-wider text-[#6D7E6E]">
                  Instant Matches
                </div>
                {results.map((item) => (
                  <Link
                    key={item.id}
                    href={`/products/${item.slug}`}
                    onClick={() => setSearchFocused(false)}
                    className="flex items-center gap-3 px-4 py-2.5 hover:bg-[#FAF7F2] transition-colors border-b last:border-b-0 border-[#E5DDD0]/60"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-11 h-11 rounded-lg object-cover border border-[#E5DDD0]"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-[#1C2320] truncate">
                        {item.name}
                      </p>
                      <p className="text-xs text-[#49534E] truncate">
                        {item.subtitle}
                      </p>
                    </div>
                    <span className="text-sm font-bold text-[#C86446]">
                      {formatPrice(item.price)}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setPincodeModalOpen(true)}
              aria-label="Select delivery pincode"
              className="xl:hidden p-2 rounded-full border border-[#E5DDD0] bg-white text-[#1C2320] shrink-0"
            >
              <MapPin className="w-4 h-4 text-[#C86446]" />
            </button>

            <Link
              href="/?wishlist=1#catalog"
              title="Saved Favorites"
              className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-full border border-[#E5DDD0] bg-white text-xs font-semibold text-[#1C2320] hover:border-[#C86446] transition-colors shrink-0"
            >
              <Heart className={`w-4 h-4 text-[#C86446] ${wishlist.length > 0 ? "fill-[#C86446]" : ""}`} />
              <span>{wishlist.length}</span>
            </Link>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="relative flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 rounded-full bg-[#1C2320] hover:bg-[#C86446] text-white text-sm font-semibold shadow-sm transition-all active:scale-95 shrink-0"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden sm:inline">Bag</span>
              <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-[#C86446] text-white text-[11px] font-bold">
                {cartCount}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Search Bar */}
        <div className="sm:hidden px-4 pb-3">
          <form onSubmit={handleSearchSubmit} className="relative">
            <Search className="w-4 h-4 text-[#707B75] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search flowers, cakes, chocolates..."
              className="w-full pl-10 pr-4 py-2 rounded-full border border-[#E5DDD0] bg-white text-sm focus:outline-none focus:border-[#C86446]"
            />
          </form>
        </div>

        {/* FNP-STYLE INTERACTIVE HOVER MEGA-MENU BAR */}
        <div
          className="hidden lg:block border-t border-[#E5DDD0]/80 bg-white relative"
          onMouseLeave={scheduleCloseMega}
        >
          <div className="max-w-7xl mx-auto px-6 h-12 flex items-center justify-between text-[13px] font-semibold text-[#1C2320]">
            <div className="flex items-center gap-1">
              {MEGA_MENUS.map((tab) => {
                const isActive = activeMegaId === tab.id;
                return (
                  <div
                    key={tab.id}
                    onMouseEnter={() => openMega(tab.id)}
                    className="relative"
                  >
                    <Link
                      href={tab.href}
                      onClick={() => setActiveMegaId(null)}
                      className={`inline-flex items-center gap-1 px-3.5 py-2 rounded-full transition-all ${
                        isActive
                          ? "bg-[#F5E4DC] text-[#C86446]"
                          : "hover:text-[#C86446] hover:bg-[#FAF7F2]"
                      }`}
                    >
                      <span>{tab.label}</span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform duration-200 ${
                          isActive ? "rotate-180 text-[#C86446]" : "opacity-60"
                        }`}
                      />
                    </Link>
                  </div>
                );
              })}

              <Link
                href="/?delivery=midnight#catalog"
                onMouseEnter={() => setActiveMegaId(null)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-[#C86446] hover:bg-[#F5E4DC]/60 transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Midnight Delivery
              </Link>
            </div>

            <Link
              href="/track"
              className="text-xs font-semibold text-[#6D7E6E] hover:text-[#1C2320] transition-colors"
            >
              Same-Day Cutoff: 7:00 PM →
            </Link>
          </div>

          {/* Hover Mega-Menu Dropdown Panel */}
          {activeMegaTab && (
            <div
              onMouseEnter={() => openMega(activeMegaTab.id)}
              className="absolute left-0 right-0 top-full bg-white border-t border-b border-[#E5DDD0] shadow-2xl z-50 animate-hero-enter"
              style={{ animationDuration: "0.18s" }}
            >
              <div className="max-w-7xl mx-auto px-6 py-7 grid grid-cols-12 gap-8 items-start">
                {/* Multi-Column Links (Must Have, For Him & Her, By Gift Type...) */}
                <div className="col-span-8 grid grid-cols-3 gap-6">
                  {activeMegaTab.columns.map((col) => (
                    <div key={col.heading} className="space-y-3">
                      <h4 className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#C86446] pb-1.5 border-b border-[#E5DDD0]">
                        {col.heading}
                      </h4>
                      <ul className="space-y-2">
                        {col.links.map((link) => (
                          <li key={link.label}>
                            <Link
                              href={link.href}
                              onClick={() => setActiveMegaId(null)}
                              className="group flex items-center justify-between text-sm text-[#49534E] hover:text-[#1C2320] font-medium py-0.5 transition-colors"
                            >
                              <span className="group-hover:translate-x-1 transition-transform">
                                {link.label}
                              </span>
                              {link.badge && (
                                <span className="px-2 py-0.5 rounded-full bg-[#F5E4DC] text-[#C86446] text-[10px] font-bold">
                                  {link.badge}
                                </span>
                              )}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>

                {/* Right Editorial Spotlight Card inside Dropdown */}
                <div className="col-span-4 rounded-2xl bg-[#FAF7F2] border border-[#E5DDD0] p-4 flex items-center gap-4">
                  <img
                    src={activeMegaTab.spotlight.image}
                    alt={activeMegaTab.spotlight.title}
                    className="w-24 h-24 rounded-xl object-cover border border-[#E5DDD0] shrink-0"
                  />
                  <div className="min-w-0 space-y-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-[#C86446]">
                      Curated Pick
                    </span>
                    <p className="font-serif text-lg font-semibold text-[#1C2320] leading-snug">
                      {activeMegaTab.spotlight.title}
                    </p>
                    <p className="text-xs text-[#49534E]">
                      {activeMegaTab.spotlight.subtitle}
                    </p>
                    <Link
                      href={activeMegaTab.spotlight.href}
                      onClick={() => setActiveMegaId(null)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#1C2320] hover:text-[#C86446] pt-1"
                    >
                      {activeMegaTab.spotlight.cta}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>

      {/* Mobile Navigation Drawer rendered outside header to avoid backdrop-blur fixed clipping */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/45 backdrop-blur-[1px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-80 max-w-[85vw] bg-[#FAF7F2] h-full shadow-2xl flex flex-col z-10">
            <div className="bg-[#1C2320] text-[#FAF7F2] px-5 py-4 flex items-center justify-between">
              <BrandLogo variant="light" size="sm" showTagline={false} />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1 rounded-lg hover:bg-white/15"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 space-y-2 overflow-y-auto flex-1">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setPincodeModalOpen(true);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-white border border-[#E5DDD0] text-[#1C2320] text-sm font-semibold mb-2"
              >
                <MapPin className="w-4 h-4 text-[#C86446]" />
                Deliver to {deliveryLocation?.pincode} ({deliveryLocation?.city})
              </button>

              {MEGA_MENUS.map((tab) => {
                const isOpen = expandedMobileTab === tab.id;
                return (
                  <div
                    key={tab.id}
                    className="rounded-xl border border-[#E5DDD0] bg-white overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedMobileTab(isOpen ? null : tab.id)
                      }
                      className="w-full px-3.5 py-2.5 flex items-center justify-between text-sm font-semibold text-[#1C2320]"
                    >
                      <span>{tab.label}</span>
                      <ChevronRight
                        className={`w-4 h-4 text-[#C86446] transition-transform ${
                          isOpen ? "rotate-90" : ""
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-3.5 pb-3 pt-1 space-y-2.5 border-t border-[#E5DDD0]/60 bg-[#FAF7F2]">
                        {tab.columns.map((col) => (
                          <div key={col.heading}>
                            <p className="text-[10px] font-bold uppercase tracking-wider text-[#C86446] mb-1">
                              {col.heading}
                            </p>
                            <div className="space-y-1">
                              {col.links.map((link) => (
                                <Link
                                  key={link.label}
                                  href={link.href}
                                  onClick={() => setMobileMenuOpen(false)}
                                  className="block text-xs font-medium text-[#49534E] hover:text-[#1C2320] py-0.5"
                                >
                                  {link.label}
                                </Link>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}

              <hr className="my-3 border-[#E5DDD0]" />
              <Link
                href="/?wishlist=1#catalog"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-semibold text-[#1C2320] hover:bg-[#F3EDE4]"
              >
                <span>Saved Favorites</span>
                <span className="px-2 py-0.5 rounded-full bg-[#F5E4DC] text-[#C86446] text-xs font-bold">
                  {wishlist.length}
                </span>
              </Link>
              <Link
                href="/track"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2.5 rounded-lg text-sm font-semibold text-[#C86446] hover:bg-[#F3EDE4]"
              >
                Track Your Order
              </Link>
              <Link
                href="/checkout"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2.5 rounded-lg text-sm font-semibold text-[#1C2320] hover:bg-[#F3EDE4]"
              >
                Checkout
              </Link>
              <Link
                href="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2.5 rounded-lg text-sm font-semibold text-[#1C2320] hover:bg-[#F3EDE4]"
              >
                Florist Studio Admin
              </Link>
              <button
                type="button"
                onClick={() => setCurrency(currency === "INR" ? "USD" : "INR")}
                className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold text-[#1C2320] hover:bg-[#F3EDE4]"
              >
                Currency: {currency === "INR" ? "INR (₹)" : "USD ($)"} — Tap to Switch
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
