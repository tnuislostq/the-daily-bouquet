"use client";

import React, { useMemo, useState } from "react";
import { Check, Gift, Plus, ShoppingBag, Sparkles } from "lucide-react";
import { useShop } from "@/context/ShopContext";
import { ADD_ONS } from "@/lib/catalog";
import type { AddOnItem, Product } from "@/types/shop";

export function BundleBuilderSection({ products }: { products: Product[] }) {
  const { addToCart, formatPrice } = useShop();

  const bouquetChoices = useMemo(
    () =>
      products
        .filter((p) => (p.category === "flowers" || p.category === "luxury") && p.stock > 0)
        .slice(0, 4),
    [products]
  );

  const [selectedSlug, setSelectedSlug] = useState<string>(
    bouquetChoices[0]?.slug ?? products[0]?.slug ?? ""
  );
  const [selectedAddOnIds, setSelectedAddOnIds] = useState<string[]>([
    "addon-truffles",
    "addon-card",
  ]);
  const [bundleNote, setBundleNote] = useState("");
  const [addedBanner, setAddedBanner] = useState(false);

  const baseBouquet =
    bouquetChoices.find((b) => b.slug === selectedSlug) ??
    bouquetChoices[0] ??
    products[0];

  if (!baseBouquet) return null;

  const selectedAddOns: AddOnItem[] = ADD_ONS.filter((a) =>
    selectedAddOnIds.includes(a.id)
  );
  const totalBundlePrice =
    baseBouquet.price + selectedAddOns.reduce((sum, a) => sum + a.price, 0);

  const toggleAddOn = (id: string) => {
    setSelectedAddOnIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleAddBundle = () => {
    const defaultVariant =
      baseBouquet.variants.find((v) => v.priceDelta === 0) ??
      baseBouquet.variants[0];
    addToCart(baseBouquet, {
      variantId: defaultVariant?.id,
      quantity: 1,
      addOns: selectedAddOns,
      giftMessage: bundleNote.trim() || undefined,
      openDrawer: true,
    });
    setAddedBanner(true);
    setTimeout(() => setAddedBanner(false), 3000);
  };

  return (
    <section id="bundle-builder" className="scroll-mt-36 max-w-7xl mx-auto px-4 sm:px-6 pb-14">
      <div className="rounded-[2rem] border border-[#E5DDD0] bg-white shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left Studio Selector */}
        <div className="lg:col-span-8 p-6 sm:p-8 lg:p-10 space-y-6">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[#C86446]">
              <Gift className="w-3.5 h-3.5" />
              Interactive Trio Studio
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C2320] mt-1">
              Build Your Signature Bouquet &amp; Treat Trio
            </h2>
            <p className="text-sm text-[#49534E] mt-1">
              Pair fresh stems with Belgian chocolates, soy candles, or a linen greeting card in two taps.
            </p>
          </div>

          {/* Step 1: Select Bouquet */}
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#6D7E6E] mb-2.5">
              1. Choose Your Focal Blooms
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {bouquetChoices.map((item) => {
                const active = item.slug === baseBouquet.slug;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedSlug(item.slug)}
                    className={`flex items-center gap-3 p-3 rounded-2xl border text-left transition-all ${
                      active
                        ? "border-[#C86446] bg-[#F5E4DC]/70 ring-1 ring-[#C86446]"
                        : "border-[#E5DDD0] bg-[#FAF7F2] hover:border-[#C86446]/50"
                    }`}
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-14 h-14 rounded-xl object-cover shrink-0 border border-[#E5DDD0]"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-[#1C2320] line-clamp-1">
                        {item.name}
                      </p>
                      <p className="text-xs font-semibold text-[#C86446] mt-0.5">
                        {formatPrice(item.price)}
                      </p>
                    </div>
                    {active && <Check className="w-4 h-4 text-[#C86446] shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 2: Select Add-On Pairings */}
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#6D7E6E] mb-2.5">
              2. Pair Chocolates, Candles &amp; Stationery
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {ADD_ONS.map((addon) => {
                const checked = selectedAddOnIds.includes(addon.id);
                return (
                  <button
                    key={addon.id}
                    type="button"
                    onClick={() => toggleAddOn(addon.id)}
                    className={`flex items-center justify-between gap-2 p-3 rounded-2xl border text-left transition-all ${
                      checked
                        ? "border-[#1C2320] bg-[#1C2320] text-[#FAF7F2]"
                        : "border-[#E5DDD0] bg-white text-[#1C2320] hover:border-[#C86446]"
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold truncate">{addon.name}</p>
                      <p
                        className={`text-[11px] truncate ${
                          checked ? "text-[#FAF7F2]/75" : "text-[#49534E]"
                        }`}
                      >
                        {addon.description}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-bold shrink-0">
                      {checked ? (
                        <Check className="w-3.5 h-3.5 text-[#C86446]" />
                      ) : (
                        <Plus className="w-3.5 h-3.5 text-[#C86446]" />
                      )}
                      {formatPrice(addon.price)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 3: Card Line */}
          <div>
            <label
              htmlFor="bundle-card-note"
              className="block text-xs font-bold uppercase tracking-wider text-[#6D7E6E] mb-2"
            >
              3. Handwritten Enclosure Note (Optional)
            </label>
            <input
              id="bundle-card-note"
              type="text"
              value={bundleNote}
              onChange={(e) => setBundleNote(e.target.value)}
              placeholder="e.g. Happy Birthday! May your year bloom with joy..."
              className="w-full px-4 py-2.5 rounded-xl border border-[#E5DDD0] bg-[#FAF7F2] text-sm focus:outline-none focus:border-[#C86446]"
            />
          </div>
        </div>

        {/* Right Live Bundle Summary Card */}
        <div className="lg:col-span-4 bg-[#FAF7F2] border-t lg:border-t-0 lg:border-l border-[#E5DDD0] p-6 sm:p-8 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="relative rounded-2xl overflow-hidden border border-[#E5DDD0] bg-white aspect-[4/3]">
              <img
                src={baseBouquet.image}
                alt={baseBouquet.name}
                className="w-full h-full object-cover"
              />
              <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#1C2320]/90 text-[#FAF7F2] text-[11px] font-semibold">
                {1 + selectedAddOns.length}-Piece Custom Gift
              </span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between font-semibold text-[#1C2320]">
                <span className="truncate pr-2">{baseBouquet.name}</span>
                <span className="shrink-0">{formatPrice(baseBouquet.price)}</span>
              </div>
              {selectedAddOns.map((a) => (
                <div
                  key={a.id}
                  className="flex justify-between text-[#49534E]"
                >
                  <span className="truncate pr-2">+ {a.name}</span>
                  <span className="shrink-0">{formatPrice(a.price)}</span>
                </div>
              ))}
              <div className="flex justify-between pt-2.5 border-t border-[#E5DDD0] text-base font-bold text-[#1C2320]">
                <span>Bundle Total</span>
                <span className="text-[#C86446]">{formatPrice(totalBundlePrice)}</span>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <button
              type="button"
              onClick={handleAddBundle}
              className="w-full py-3.5 px-6 rounded-full bg-[#C86446] hover:bg-[#AE5034] text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-lg transition-all active:scale-95"
            >
              <ShoppingBag className="w-4 h-4" />
              Add Custom Bundle • {formatPrice(totalBundlePrice)}
            </button>
            <p className="text-[11px] text-center text-[#6D7E6E] flex items-center justify-center gap-1">
              <Sparkles className="w-3 h-3 text-[#C86446]" />
              Apply <strong className="text-[#1C2320]">BLOOM15</strong> at checkout on orders ₹1,999+
            </p>
            {addedBanner && (
              <p className="text-xs text-center font-semibold text-[#1C2320] bg-[#F5E4DC] py-1.5 rounded-xl">
                Custom Trio added to your bag!
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
