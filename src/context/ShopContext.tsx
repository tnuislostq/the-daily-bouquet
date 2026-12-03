"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import type { AddOnItem, PincodeCheckResult, Product } from "@/types/shop";

export interface CartItem {
  key: string;
  productId: string;
  slug: string;
  name: string;
  image: string;
  variantId: string;
  variantLabel: string;
  unitPrice: number;
  quantity: number;
  addOns: AddOnItem[];
  giftMessage?: string;
  cardTheme?: "linen" | "blush" | "charcoal";
}

export type CurrencyCode = "INR" | "USD";

interface ShopContextValue {
  cart: CartItem[];
  wishlist: string[];
  currency: CurrencyCode;
  deliveryLocation: PincodeCheckResult | null;
  cartOpen: boolean;
  pincodeModalOpen: boolean;
  setCartOpen: (open: boolean) => void;
  setPincodeModalOpen: (open: boolean) => void;
  setCurrency: (c: CurrencyCode) => void;
  setDeliveryLocation: (loc: PincodeCheckResult) => void;
  addToCart: (
    product: Product,
    options?: {
      variantId?: string;
      quantity?: number;
      addOns?: AddOnItem[];
      giftMessage?: string;
      cardTheme?: "linen" | "blush" | "charcoal";
      openDrawer?: boolean;
    }
  ) => void;
  updateQuantity: (key: string, quantity: number) => void;
  updateCartItemNote: (key: string, giftMessage: string) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  toggleWishlist: (slug: string) => void;
  formatPrice: (inrAmount: number) => string;
  cartCount: number;
  cartSubtotal: number;
}

const ShopContext = createContext<ShopContextValue | undefined>(undefined);

const DEFAULT_PINCODE: PincodeCheckResult = {
  serviceable: true,
  pincode: "110001",
  city: "New Delhi",
  state: "Delhi NCR",
  expressAvailable: true,
  midnightAvailable: true,
  estimatedMinutes: 90,
  slots: [],
};

export function ShopProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [currency, setCurrency] = useState<CurrencyCode>("INR");
  const [deliveryLocation, setDeliveryLocationState] =
    useState<PincodeCheckResult | null>(DEFAULT_PINCODE);
  const [cartOpen, setCartOpen] = useState(false);
  const [pincodeModalOpen, setPincodeModalOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem("ep_cart_v1");
      if (savedCart) setCart(JSON.parse(savedCart) as CartItem[]);
      const savedWish = localStorage.getItem("ep_wishlist_v1");
      if (savedWish) setWishlist(JSON.parse(savedWish) as string[]);
      const savedCurr = localStorage.getItem("ep_currency_v1");
      if (savedCurr === "INR" || savedCurr === "USD") setCurrency(savedCurr);
      const savedLoc = localStorage.getItem("ep_location_v1");
      if (savedLoc) {
        setDeliveryLocationState(JSON.parse(savedLoc) as PincodeCheckResult);
      }
    } catch {
      // ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem("ep_cart_v1", JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem("ep_wishlist_v1", JSON.stringify(wishlist));
    } catch {
      // ignore
    }
  }, [wishlist, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem("ep_currency_v1", currency);
    } catch {
      // ignore
    }
  }, [currency, hydrated]);

  const setDeliveryLocation = (loc: PincodeCheckResult) => {
    setDeliveryLocationState(loc);
    try {
      localStorage.setItem("ep_location_v1", JSON.stringify(loc));
    } catch {
      // ignore
    }
  };

  const addToCart: ShopContextValue["addToCart"] = (product, options) => {
    const variant =
      product.variants.find((v) => v.id === options?.variantId) ??
      product.variants.find((v) => v.priceDelta === 0) ??
      product.variants[0];
    const addOns = options?.addOns ?? [];
    const addOnSignature = addOns
      .map((a) => a.id)
      .sort()
      .join(",");
    const key = `${product.slug}::${variant?.id ?? "default"}::${addOnSignature}`;
    const unitPrice = Math.max(99, product.price + (variant?.priceDelta ?? 0));
    const qty = Math.max(1, options?.quantity ?? 1);

    setCart((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key
            ? {
                ...item,
                quantity: item.quantity + qty,
                giftMessage: options?.giftMessage ?? item.giftMessage,
                cardTheme: options?.cardTheme ?? item.cardTheme,
              }
            : item
        );
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          slug: product.slug,
          name: product.name,
          image: product.image,
          variantId: variant?.id ?? "default",
          variantLabel: variant
            ? `${variant.label} (${variant.spec})`
            : "Signature",
          unitPrice,
          quantity: qty,
          addOns,
          giftMessage: options?.giftMessage,
          cardTheme: options?.cardTheme ?? "linen",
        },
      ];
    });

    if (options?.openDrawer !== false) {
      setCartOpen(true);
    }
  };

  const updateQuantity = (key: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(key);
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.key === key ? { ...item, quantity } : item))
    );
  };

  const updateCartItemNote = (key: string, giftMessage: string) => {
    setCart((prev) =>
      prev.map((item) => (item.key === key ? { ...item, giftMessage } : item))
    );
  };

  const removeFromCart = (key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  };

  const clearCart = () => setCart([]);

  const toggleWishlist = (slug: string) => {
    setWishlist((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  };

  const formatPrice = (inrAmount: number) => {
    if (currency === "USD") {
      const usd = (inrAmount / 84).toFixed(2);
      return `$${usd}`;
    }
    return `₹${Math.round(inrAmount).toLocaleString("en-IN")}`;
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cart.reduce((sum, item) => {
    const addOnsSum = item.addOns.reduce((aSum, a) => aSum + a.price, 0);
    return sum + (item.unitPrice + addOnsSum) * item.quantity;
  }, 0);

  return (
    <ShopContext.Provider
      value={{
        cart,
        wishlist,
        currency,
        deliveryLocation,
        cartOpen,
        pincodeModalOpen,
        setCartOpen,
        setPincodeModalOpen,
        setCurrency,
        setDeliveryLocation,
        addToCart,
        updateQuantity,
        updateCartItemNote,
        removeFromCart,
        clearCart,
        toggleWishlist,
        formatPrice,
        cartCount,
        cartSubtotal,
      }}
    >
      {children}
    </ShopContext.Provider>
  );
}

export function useShop() {
  const ctx = useContext(ShopContext);
  if (!ctx) throw new Error("useShop must be used within ShopProvider");
  return ctx;
}
