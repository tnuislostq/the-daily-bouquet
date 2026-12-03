"use client";

import React from "react";
import Link from "next/link";
import { Clock, Heart, Plus, ShoppingBag, Star } from "lucide-react";
import { useShop } from "@/context/ShopContext";
import type { Product } from "@/types/shop";

export function ProductCard({ product }: { product: Product }) {
  const { addToCart, toggleWishlist, wishlist, formatPrice } = useShop();
  const isSaved = wishlist.includes(product.slug);

  const discountPct =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round(
          ((product.originalPrice - product.price) / product.originalPrice) * 100
        )
      : 0;

  const isSoldOut = product.stock <= 0;

  return (
    <article
      className="interactive-card group bg-white rounded-3xl border border-[#E5DDD0] hover:border-[#C86446]/50 hover:-translate-y-1.5 hover:shadow-2xl transition-all duration-300 flex flex-col overflow-hidden"
    >
      {/* Image Box */}
      <div className="relative aspect-[4/4.2] bg-[#FAF7F2] overflow-hidden">
        <Link
          href={`/products/${product.slug}`}
          data-cursor="View"
          className="block w-full h-full"
        >
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
          />
        </Link>

        {/* Top Left Editorial Badge */}
        {product.badge && (
          <span
            className={`absolute top-3 left-3 px-3 py-1 rounded-full text-[11px] font-semibold tracking-wide shadow-sm transition-transform duration-300 group-hover:scale-105 ${
              product.badge.includes("Best") ||
              product.badge.includes("Midnight") ||
              product.badge.includes("Same")
                ? "bg-[#C86446] text-white"
                : "bg-[#1C2320] text-[#FAF7F2]"
            }`}
          >
            {product.badge}
          </span>
        )}

        {/* Wishlist Toggle */}
        <button
          type="button"
          onClick={() => toggleWishlist(product.slug)}
          aria-label="Save to favorites"
          className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center shadow-sm transition-all duration-200 active:scale-90 ${
            isSaved
              ? "bg-[#C86446] text-white scale-105"
              : "bg-white/90 text-[#1C2320] hover:bg-white hover:scale-110"
          }`}
        >
          <Heart className={`w-4 h-4 ${isSaved ? "fill-current" : ""}`} />
        </button>

        {/* UrbanStems-Style Hover Quick-Add Overlay */}
        <div className="hidden sm:flex absolute inset-x-3 bottom-3 translate-y-3 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
          <button
            type="button"
            disabled={isSoldOut}
            onClick={() => addToCart(product)}
            className="w-full py-2.5 px-4 rounded-full bg-[#1C2320]/95 hover:bg-[#C86446] disabled:bg-[#707B75] disabled:cursor-not-allowed backdrop-blur text-white text-xs font-semibold flex items-center justify-center gap-2 shadow-lg transition-colors"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            {isSoldOut
              ? "Currently Sold Out"
              : `Quick Add to Bag • ${formatPrice(product.price)}`}
          </button>
        </div>

        {/* Mobile / Idle Delivery & Stock Urgency Tags */}
        <div className="sm:group-hover:opacity-0 transition-opacity duration-200 absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between gap-1 pointer-events-none">
          <div className="flex items-center gap-1.5">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur text-[11px] font-semibold text-[#1C2320] shadow-sm">
              <Clock className="w-3 h-3 text-[#C86446]" />
              {product.deliveryTags.includes("express-2hr")
                ? "2-Hr Express"
                : "Same Day"}
            </span>
            {!isSoldOut && product.stock <= 20 && (
              <span className="px-2 py-0.5 rounded-full bg-[#1C2320]/90 text-[#FAF7F2] text-[10px] font-semibold shadow-sm">
                Only {product.stock} left
              </span>
            )}
          </div>
          {discountPct > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-[#F5E4DC] text-[#C86446] text-[11px] font-bold">
              {discountPct}% OFF
            </span>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col group-hover:bg-[#FAF7F2]/60 transition-colors">
        <div className="flex items-center gap-1.5 text-xs mb-1.5">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#F5E4DC] text-[#1C2320] font-bold">
            {product.rating.toFixed(1)}
            <Star className="w-3 h-3 fill-[#C86446] text-[#C86446]" />
          </span>
          <span className="text-[#707B75]">({product.reviewCount})</span>
        </div>

        <Link
          href={`/products/${product.slug}`}
          className="font-serif text-lg font-semibold text-[#1C2320] group-hover:text-[#C86446] transition-colors line-clamp-1"
        >
          {product.name}
        </Link>
        <p className="text-xs text-[#49534E] line-clamp-2 mt-1 flex-1">
          {product.subtitle}
        </p>

        <div className="mt-4 pt-3 border-t border-[#E5DDD0] flex items-center justify-between gap-2">
          <div>
            <span className="text-lg font-bold text-[#1C2320]">
              {formatPrice(product.price)}
            </span>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="ml-2 text-xs text-[#707B75] line-through">
                {formatPrice(product.originalPrice)}
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={isSoldOut}
            onClick={() => addToCart(product)}
            className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full bg-[#1C2320] hover:bg-[#C86446] disabled:bg-[#707B75] disabled:cursor-not-allowed active:scale-95 text-white text-xs font-semibold transition-all shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            {isSoldOut ? "Sold Out" : "Add"}
          </button>
        </div>
      </div>
    </article>
  );
}
