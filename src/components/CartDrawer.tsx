"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, MessageSquareText, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useShop } from "@/context/ShopContext";

export function CartDrawer() {
  const {
    cart,
    cartCount,
    cartOpen,
    setCartOpen,
    updateQuantity,
    updateCartItemNote,
    removeFromCart,
    cartSubtotal,
    formatPrice,
  } = useShop();

  const [editingNoteKey, setEditingNoteKey] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState("");

  if (!cartOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
        onClick={() => setCartOpen(false)}
      />
      <aside className="relative w-full max-w-md bg-[#FAF7F2] h-full shadow-2xl flex flex-col">
        {/* Header */}
        <div className="bg-[#1C2320] text-[#FAF7F2] px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#C86446]" />
            <h2 className="font-serif text-xl font-semibold">
              Your Gift Bag ({cartCount})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            className="p-1.5 rounded-full hover:bg-white/15"
            aria-label="Close cart"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-16">
              <div className="w-16 h-16 rounded-full bg-[#F5E4DC] text-[#C86446] flex items-center justify-center mb-4">
                <ShoppingBag className="w-8 h-8" />
              </div>
              <h3 className="font-serif text-2xl font-semibold text-[#1C2320]">
                Your bag is empty
              </h3>
              <p className="text-sm text-[#49534E] mt-1 max-w-xs">
                Explore fresh roses, eggless truffle cakes, and same-day floral
                combos.
              </p>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                className="mt-6 px-6 py-2.5 rounded-full bg-[#1C2320] text-white text-sm font-semibold hover:bg-[#C86446] transition-colors"
              >
                Browse Blooms
              </button>
            </div>
          ) : (
            cart.map((item) => {
              const addOnTotal = item.addOns.reduce((s, a) => s + a.price, 0);
              const lineTotal = (item.unitPrice + addOnTotal) * item.quantity;
              return (
                <div
                  key={item.key}
                  className="flex gap-3.5 p-3.5 rounded-2xl border border-[#E5DDD0] bg-white shadow-sm"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-20 h-20 rounded-xl object-cover border border-[#E5DDD0] shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/products/${item.slug}`}
                        onClick={() => setCartOpen(false)}
                        className="text-sm font-semibold text-[#1C2320] hover:text-[#C86446] line-clamp-1"
                      >
                        {item.name}
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.key)}
                        className="text-[#707B75] hover:text-red-600 p-0.5"
                        aria-label="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-xs text-[#49534E] mt-0.5">
                      {item.variantLabel}
                    </p>
                    {item.addOns.length > 0 && (
                      <p className="text-[11px] text-[#C86446] font-medium mt-1">
                        + {item.addOns.map((a) => a.name).join(", ")}
                      </p>
                    )}

                    {/* Gift Note Preview / Inline Edit */}
                    <div className="mt-1.5">
                      {editingNoteKey === item.key ? (
                        <div className="flex gap-1.5 mt-1">
                          <input
                            type="text"
                            value={noteDraft}
                            onChange={(e) => setNoteDraft(e.target.value)}
                            placeholder="Write card note..."
                            className="flex-1 px-2.5 py-1 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-xs focus:outline-none focus:border-[#C86446]"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              updateCartItemNote(item.key, noteDraft.trim());
                              setEditingNoteKey(null);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-[#1C2320] text-white text-[11px] font-semibold"
                          >
                            Save
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingNoteKey(item.key);
                            setNoteDraft(item.giftMessage || "");
                          }}
                          className="inline-flex items-center gap-1 text-[11px] text-[#6D7E6E] hover:text-[#C86446] text-left"
                        >
                          <MessageSquareText className="w-3 h-3 shrink-0" />
                          <span className="line-clamp-1">
                            {item.giftMessage
                              ? `Note: “${item.giftMessage}” (Edit)`
                              : "Add free gift card note"}
                          </span>
                        </button>
                      )}
                    </div>

                    <div className="flex items-center justify-between mt-3">
                      <div className="inline-flex items-center rounded-full border border-[#E5DDD0] bg-[#FAF7F2]">
                        <button
                          type="button"
                          aria-label={`Decrease quantity of ${item.name}`}
                          onClick={() => updateQuantity(item.key, item.quantity - 1)}
                          className="p-1.5 text-[#1C2320] hover:bg-[#F3EDE4] rounded-l-full"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-2.5 text-xs font-bold text-[#1C2320]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label={`Increase quantity of ${item.name}`}
                          onClick={() => updateQuantity(item.key, item.quantity + 1)}
                          className="p-1.5 text-[#1C2320] hover:bg-[#F3EDE4] rounded-r-full"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <span className="text-sm font-bold text-[#1C2320]">
                        {formatPrice(lineTotal)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="border-t border-[#E5DDD0] p-5 bg-white space-y-3">
            <div className="flex items-center justify-between text-xs text-[#49534E]">
              <span>Promo available at checkout</span>
              <span className="font-semibold text-[#C86446]">EMERALD10 (10% OFF)</span>
            </div>
            <div className="flex items-center justify-between text-base font-bold text-[#1C2320]">
              <span>Subtotal</span>
              <span className="text-[#C86446]">{formatPrice(cartSubtotal)}</span>
            </div>
            <Link
              href="/checkout"
              onClick={() => setCartOpen(false)}
              className="w-full py-3.5 px-5 rounded-full bg-[#1C2320] hover:bg-[#C86446] text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-md transition-colors"
            >
              Proceed to Checkout
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
