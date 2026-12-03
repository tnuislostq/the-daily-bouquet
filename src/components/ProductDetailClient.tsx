"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  Clock,
  Heart,
  MapPin,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
} from "lucide-react";
import { useShop } from "@/context/ShopContext";
import { ADD_ONS } from "@/lib/catalog";
import type { AddOnItem, Product } from "@/types/shop";

export function ProductDetailClient({
  initialProduct,
}: {
  initialProduct: Product;
}) {
  const router = useRouter();
  const {
    addToCart,
    toggleWishlist,
    wishlist,
    deliveryLocation,
    setPincodeModalOpen,
    formatPrice,
  } = useShop();

  const [product, setProduct] = useState<Product>(initialProduct);
  const defaultVariant =
    initialProduct.variants.find((v) => v.priceDelta === 0) ??
    initialProduct.variants[0];
  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    defaultVariant?.id ?? ""
  );
  const [selectedAddOnIds, setSelectedAddOnIds] = useState<string[]>([]);
  const [giftMessage, setGiftMessage] = useState("");
  const [cardTheme, setCardTheme] = useState<"linen" | "blush" | "charcoal">(
    "linen"
  );
  const [activeImage, setActiveImage] = useState(initialProduct.image);

  // Review form state
  const [revAuthor, setRevAuthor] = useState("");
  const [revCity, setRevCity] = useState("");
  const [revRating, setRevRating] = useState(5);
  const [revComment, setRevComment] = useState("");
  const [revSubmitting, setRevSubmitting] = useState(false);
  const [revSuccess, setRevSuccess] = useState("");

  const isSaved = wishlist.includes(product.slug);
  const variant =
    product.variants.find((v) => v.id === selectedVariantId) ??
    product.variants[0];
  const unitPrice = Math.max(99, product.price + (variant?.priceDelta ?? 0));
  const selectedAddOns: AddOnItem[] = ADD_ONS.filter((a) =>
    selectedAddOnIds.includes(a.id)
  );
  const totalPrice =
    unitPrice + selectedAddOns.reduce((sum, a) => sum + a.price, 0);

  const toggleAddOn = (id: string) => {
    setSelectedAddOnIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleAdd = (goToCheckout: boolean) => {
    addToCart(product, {
      variantId: selectedVariantId,
      quantity: 1,
      addOns: selectedAddOns,
      giftMessage: giftMessage.trim() || undefined,
      cardTheme,
      openDrawer: !goToCheckout,
    });
    if (goToCheckout) {
      router.push("/checkout");
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!revAuthor.trim() || !revComment.trim()) return;
    setRevSubmitting(true);
    setRevSuccess("");
    try {
      const res = await fetch(`/api/products/${product.slug}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          author: revAuthor,
          city: revCity,
          rating: revRating,
          comment: revComment,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { product: Product };
        setProduct(data.product);
        setRevAuthor("");
        setRevCity("");
        setRevComment("");
        setRevSuccess("Thank you! Your review has been published.");
      }
    } finally {
      setRevSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1C2320] hover:text-[#C86446] mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to The Daily Bouquet Store
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        {/* Left: Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div className="relative rounded-3xl overflow-hidden border border-[#1C2320]/15 bg-white shadow-sm aspect-square">
            <img
              src={activeImage}
              alt={product.name}
              className="w-full h-full object-cover"
            />
            {product.badge && (
              <span className="absolute top-4 left-4 px-3.5 py-1.5 rounded-full bg-[#C86446] text-white text-xs font-bold shadow">
                {product.badge}
              </span>
            )}
            <button
              type="button"
              onClick={() => toggleWishlist(product.slug)}
              className={`absolute top-4 right-4 w-10 h-10 rounded-full flex items-center justify-center shadow ${
                isSaved ? "bg-[#1C2320] text-white" : "bg-white text-[#1C2320]"
              }`}
              aria-label="Toggle wishlist"
            >
              <Heart className={`w-5 h-5 ${isSaved ? "fill-current" : ""}`} />
            </button>
          </div>

          {product.gallery.length > 1 && (
            <div className="flex gap-3">
              {product.gallery.map((img) => (
                <button
                  key={img}
                  type="button"
                  onClick={() => setActiveImage(img)}
                  className={`w-20 h-20 rounded-xl overflow-hidden border-2 transition-all ${
                    activeImage === img
                      ? "border-[#1C2320]"
                      : "border-transparent opacity-70 hover:opacity-100"
                  }`}
                >
                  <img
                    src={img}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Configuration & FNP-style Add-Ons */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold mb-2">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#F5E4DC] text-[#1C2320]">
                {product.rating.toFixed(1)}
                <Star className="w-3.5 h-3.5 fill-[#C86446] text-[#C86446]" />
              </span>
              <span className="text-[#1C2320]/70">
                {product.reviewCount} Verified Reviews
              </span>
              <span className="text-[#1C2320]/35">•</span>
              <span className="text-[#1C2320]">
                {product.stock > 0 ? `${product.stock} ready today` : "Sold Out"}
              </span>
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C2320]">
              {product.name}
            </h1>
            <p className="text-sm text-[#49534E] mt-1.5">{product.subtitle}</p>
          </div>

          <div className="flex items-baseline gap-3 pb-5 border-b border-[#E5DDD0]">
            <span className="text-3xl font-bold text-[#1C2320]">
              {formatPrice(totalPrice)}
            </span>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="text-base text-[#707B75] line-through">
                {formatPrice(product.originalPrice + (variant?.priceDelta ?? 0))}
              </span>
            )}
            <span className="text-xs font-semibold text-[#C86446] ml-auto">
              Inclusive of signature gift wrap
            </span>
          </div>

          {/* Delivery Location Box */}
          <div className="rounded-2xl bg-[#FAF7F2] border border-[#1C2320]/15 p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <MapPin className="w-5 h-5 text-[#C86446] shrink-0" />
              <div>
                <p className="text-xs font-bold text-[#1C2320]">
                  Delivering to {deliveryLocation?.pincode} •{" "}
                  {deliveryLocation?.city}
                </p>
                <p className="text-xs text-[#1C2320]/75">
                  Same-Day Cutoff: {product.sameDayCutoff} • 2-Hour Express &amp;
                  Midnight Ready
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setPincodeModalOpen(true)}
              className="px-3.5 py-1.5 rounded-full bg-white border border-[#1C2320]/20 text-xs font-semibold text-[#1C2320] hover:border-[#1C2320]"
            >
              Change
            </button>
          </div>

          {/* Variant Picker */}
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#1C2320]/75 mb-2.5">
              Choose Arrangement Size
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {product.variants.map((v) => {
                const active = v.id === selectedVariantId;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setSelectedVariantId(v.id)}
                    className={`p-3 rounded-2xl border text-left transition-all ${
                      active
                        ? "border-[#1C2320] bg-[#F5E4DC] ring-1 ring-[#1C2320]"
                        : "border-[#1C2320]/15 bg-white hover:border-[#1C2320]/45"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-[#1C2320]">
                        {v.label}
                      </span>
                      {active && <Check className="w-4 h-4 text-[#C86446]" />}
                    </div>
                    <span className="block text-xs text-[#1C2320]/70 mt-0.5">
                      {v.spec}
                    </span>
                    <span className="block text-xs font-bold text-[#1C2320] mt-1">
                      {formatPrice(Math.max(99, product.price + v.priceDelta))}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* FNP-Style Gift Add-ons */}
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#1C2320]/75 mb-2.5">
              Make It Extra Special (Optional Add-Ons)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {ADD_ONS.map((addon) => {
                const checked = selectedAddOnIds.includes(addon.id);
                return (
                  <button
                    key={addon.id}
                    type="button"
                    onClick={() => toggleAddOn(addon.id)}
                    className={`p-3 rounded-2xl border text-left flex items-start justify-between gap-2 transition-all ${
                      checked
                        ? "border-[#C86446] bg-[#F5E4DC]"
                        : "border-[#1C2320]/15 bg-white hover:border-[#1C2320]/40"
                    }`}
                  >
                    <div>
                      <p className="text-xs font-bold text-[#1C2320]">
                        {addon.name}
                      </p>
                      <p className="text-[11px] text-[#1C2320]/70 mt-0.5">
                        {addon.description}
                      </p>
                    </div>
                    <span className="text-xs font-bold text-[#1C2320] shrink-0">
                      +{formatPrice(addon.price)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live Botanical Gift Card Designer */}
          <div className="rounded-2xl border border-[#E5DDD0] bg-[#FAF7F2] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#1C2320]">
                Free Printed Greeting Card Studio
              </label>
              <div className="flex items-center gap-1.5">
                {(
                  [
                    { id: "linen", label: "Linen" },
                    { id: "blush", label: "Blush" },
                    { id: "charcoal", label: "Velvet" },
                  ] as const
                ).map((theme) => (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => setCardTheme(theme.id)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors ${
                      cardTheme === theme.id
                        ? "bg-[#1C2320] text-[#FAF7F2] border-[#1C2320]"
                        : "bg-white text-[#49534E] border-[#E5DDD0]"
                    }`}
                  >
                    {theme.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {[
                {
                  tag: "Birthday",
                  text: "Wishing you a year filled with fresh blooms, warm laughter, and unforgettable moments!",
                },
                {
                  tag: "Anniversary",
                  text: "Here is to every chapter we have bloomed through together. Happy Anniversary!",
                },
                {
                  tag: "Thank You",
                  text: "A small botanical token to say thank you for always brightening our days.",
                },
              ].map((tpl) => (
                <button
                  key={tpl.tag}
                  type="button"
                  onClick={() => setGiftMessage(tpl.text)}
                  className="px-2.5 py-1 rounded-full bg-white border border-[#E5DDD0] hover:border-[#C86446] text-[11px] font-medium text-[#1C2320]"
                >
                  + {tpl.tag} Note
                </button>
              ))}
            </div>

            <textarea
              rows={2}
              value={giftMessage}
              onChange={(e) => setGiftMessage(e.target.value)}
              placeholder="Write a personal note to be printed on our signature botanical card..."
              className="w-full px-4 py-2.5 rounded-xl border border-[#E5DDD0] bg-white text-sm focus:outline-none focus:border-[#C86446]"
            />

            {/* Live Card Preview */}
            <div
              className={`rounded-xl p-4 border transition-colors ${
                cardTheme === "charcoal"
                  ? "bg-[#1C2320] text-[#FAF7F2] border-[#1C2320]"
                  : cardTheme === "blush"
                  ? "bg-[#F5E4DC] text-[#1C2320] border-[#C86446]/30"
                  : "bg-white text-[#1C2320] border-[#E5DDD0]"
              }`}
            >
              <p className="text-[10px] uppercase tracking-[0.22em] text-[#C86446] font-bold">
                The Daily Bouquet • Printed Preview
              </p>
              <p className="font-serif italic text-base mt-1.5 leading-snug">
                “
                {giftMessage.trim() ||
                  "Thinking of you today — may these fresh blooms bring a quiet smile to your morning."}
                ”
              </p>
            </div>
          </div>

          {/* Primary Actions */}
          <div className="flex flex-col sm:flex-row gap-3 pt-1">
            <button
              type="button"
              disabled={product.stock <= 0}
              onClick={() => handleAdd(false)}
              className="flex-1 py-3.5 px-6 rounded-full border-2 border-[#1C2320] text-[#1C2320] hover:bg-[#F3EDE4] disabled:opacity-50 disabled:cursor-not-allowed font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
            >
              <ShoppingBag className="w-4 h-4" />
              {product.stock <= 0 ? "Sold Out" : "Add to Gift Bag"}
            </button>
            <button
              type="button"
              disabled={product.stock <= 0}
              onClick={() => handleAdd(true)}
              className="flex-1 py-3.5 px-6 rounded-full bg-[#C86446] hover:bg-[#AE5034] disabled:bg-[#707B75] disabled:cursor-not-allowed text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-lg transition-colors"
            >
              <Sparkles className="w-4 h-4" />
              {product.stock <= 0
                ? "Currently Unavailable"
                : `Buy Now • ${formatPrice(totalPrice)}`}
            </button>
          </div>

          {/* Description & Care Tips */}
          <div className="pt-5 border-t border-[#1C2320]/10 space-y-4">
            <div>
              <h3 className="font-serif text-base font-bold text-[#1C2320]">
                About This Arrangement
              </h3>
              <p className="text-sm text-[#49534E] leading-relaxed mt-1.5">
                {product.description}
              </p>
            </div>
            <div className="rounded-2xl bg-[#FAF7F2] border border-[#1C2320]/10 p-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#1C2320] flex items-center gap-1.5 mb-2">
                <ShieldCheck className="w-4 h-4 text-[#C86446]" />
                Freshness &amp; Care Guide
              </h4>
              <ul className="space-y-1.5 text-xs text-[#49534E] list-disc pl-4">
                {product.careTips.map((tip) => (
                  <li key={tip}>{tip}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Verified Customer Reviews & Live Submission */}
      <section className="mt-16 pt-12 border-t border-[#1C2320]/10 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-4">
          <h2 className="font-serif text-2xl font-bold text-[#1C2320]">
            Customer Reviews ({product.reviewCount})
          </h2>
          {product.reviews.length === 0 ? (
            <p className="text-sm text-[#1C2320]/75 bg-[#FAF7F2] p-6 rounded-2xl border border-[#1C2320]/10">
              Be the first to share your experience with this arrangement!
            </p>
          ) : (
            <div className="space-y-4">
              {product.reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="p-5 rounded-2xl border border-[#1C2320]/12 bg-white shadow-sm"
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-1">
                      {Array.from({ length: rev.rating }).map((_, idx) => (
                        <Star
                          key={idx}
                          className="w-3.5 h-3.5 fill-[#C86446] text-[#C86446]"
                        />
                      ))}
                    </div>
                    <span className="text-[11px] text-[#1C2320]/60 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(rev.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-sm text-[#49534E]">{rev.comment}</p>
                  <p className="text-xs font-bold text-[#1C2320] mt-2">
                    {rev.author} • {rev.city}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5">
          <form
            onSubmit={handleReviewSubmit}
            className="rounded-3xl border border-[#1C2320]/15 bg-[#FAF7F2] p-6 space-y-4"
          >
            <h3 className="font-serif text-lg font-bold text-[#1C2320]">
              Write a Verified Review
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={revAuthor}
                onChange={(e) => setRevAuthor(e.target.value)}
                placeholder="Your Name"
                className="px-3.5 py-2.5 rounded-xl border border-[#1C2320]/20 bg-white text-sm focus:outline-none focus:border-[#1C2320]"
              />
              <input
                type="text"
                value={revCity}
                onChange={(e) => setRevCity(e.target.value)}
                placeholder="City (e.g. Pune)"
                className="px-3.5 py-2.5 rounded-xl border border-[#1C2320]/20 bg-white text-sm focus:outline-none focus:border-[#1C2320]"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#1C2320] block mb-1">
                Rating
              </label>
              <select
                value={revRating}
                onChange={(e) => setRevRating(Number(e.target.value))}
                className="w-full px-3.5 py-2 rounded-xl border border-[#1C2320]/20 bg-white text-sm focus:outline-none focus:border-[#1C2320]"
              >
                <option value={5}>5 Stars — Extraordinary</option>
                <option value={4}>4 Stars — Very Fresh</option>
                <option value={3}>3 Stars — Good</option>
              </select>
            </div>
            <textarea
              required
              rows={3}
              value={revComment}
              onChange={(e) => setRevComment(e.target.value)}
              placeholder="How was the freshness and delivery timing?"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#1C2320]/20 bg-white text-sm focus:outline-none focus:border-[#1C2320]"
            />
            {revSuccess && (
              <p className="text-xs font-semibold text-[#1C2320] bg-[#F5E4DC] px-3 py-2 rounded-lg">
                {revSuccess}
              </p>
            )}
            <button
              type="submit"
              disabled={revSubmitting}
              className="w-full py-3 rounded-full bg-[#1C2320] hover:bg-[#AE5034] text-white text-sm font-semibold disabled:opacity-60 transition-colors"
            >
              {revSubmitting ? "Submitting..." : "Publish Review"}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
