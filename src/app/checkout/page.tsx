"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  CreditCard,
  Gift,
  Lock,
  MapPin,
  Printer,
  QrCode,
  Sparkles,
  Tag,
} from "lucide-react";
import { useShop } from "@/context/ShopContext";
import { checkPincodeServiceability, DELIVERY_SLOTS } from "@/lib/catalog";
import type { Order } from "@/types/shop";

interface SavedAddress {
  label: string;
  recipientName: string;
  recipientPhone: string;
  address: string;
  pincode: string;
}

export default function CheckoutPage() {
  const {
    cart,
    cartCount,
    cartSubtotal,
    clearCart,
    deliveryLocation,
    formatPrice,
  } = useShop();

  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [recipientName, setRecipientName] = useState("");
  const [recipientPhone, setRecipientPhone] = useState("");
  const [address, setAddress] = useState("");
  const [pincode, setPincode] = useState(deliveryLocation?.pincode || "110001");
  const [pincodeTouched, setPincodeTouched] = useState(false);

  const nowLocal = new Date();
  const formatLocalDate = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
      d.getDate()
    ).padStart(2, "0")}`;
  const todayStr = formatLocalDate(nowLocal);
  const tomorrowStr = formatLocalDate(
    new Date(nowLocal.getFullYear(), nowLocal.getMonth(), nowLocal.getDate() + 1)
  );

  const [deliveryDate, setDeliveryDate] = useState(todayStr);
  const [deliverySlotId, setDeliverySlotId] = useState("fixed");
  const [giftMessage, setGiftMessage] = useState(
    cart.find((c) => c.giftMessage)?.giftMessage || ""
  );
  const [anonymousSurprise, setAnonymousSurprise] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"upi" | "card" | "cod">(
    "upi"
  );
  const [upiId, setUpiId] = useState("bloom@okaxis");
  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>([]);

  useEffect(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem("tdb_saved_addresses_v1") || "[]"
      ) as SavedAddress[];
      if (Array.isArray(saved)) setSavedAddresses(saved.slice(0, 3));
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    if (!pincodeTouched && deliveryLocation?.pincode) {
      setPincode(deliveryLocation.pincode);
    }
  }, [deliveryLocation?.pincode, pincodeTouched]);

  useEffect(() => {
    if (!giftMessage) {
      const cartMsg = cart.find((c) => c.giftMessage)?.giftMessage;
      if (cartMsg) setGiftMessage(cartMsg);
    }
  }, [cart, giftMessage]);

  const pinPreview = pincode.trim()
    ? checkPincodeServiceability(pincode)
    : null;

  useEffect(() => {
    if (
      pinPreview?.serviceable &&
      ((deliverySlotId === "fixed" && !pinPreview.expressAvailable) ||
        (deliverySlotId === "midnight" && !pinPreview.midnightAvailable))
    ) {
      setDeliverySlotId("standard");
    }
  }, [
    deliverySlotId,
    pinPreview?.serviceable,
    pinPreview?.expressAvailable,
    pinPreview?.midnightAvailable,
  ]);

  // Coupon state
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discount: number;
    label: string;
  } | null>(null);
  const [couponError, setCouponError] = useState("");

  // Submission state
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (placedOrder) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [placedOrder]);

  const selectedSlot =
    DELIVERY_SLOTS.find((s) => s.id === deliverySlotId) ?? DELIVERY_SLOTS[0];
  const discount = appliedCoupon?.discount ?? 0;
  const finalTotal = Math.max(0, cartSubtotal - discount + selectedSlot.fee);

  const handleApplyCoupon = async () => {
    setCouponError("");
    if (!couponInput.trim()) return;
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: couponInput.trim(),
          subtotal: cartSubtotal,
        }),
      });
      const data = (await res.json()) as {
        valid?: boolean;
        code?: string;
        discount?: number;
        label?: string;
        error?: string;
      };
      if (!res.ok || !data.valid) {
        setAppliedCoupon(null);
        setCouponError(data.error || "Invalid coupon code");
      } else {
        setAppliedCoupon({
          code: data.code!,
          discount: data.discount!,
          label: data.label!,
        });
      }
    } catch {
      setCouponError("Could not validate coupon right now.");
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerPhone,
          recipientName,
          recipientPhone,
          address,
          pincode,
          deliveryDate,
          deliverySlotId,
          giftMessage,
          cardTheme: cart.find((c) => c.cardTheme)?.cardTheme || "linen",
          anonymousSurprise,
          paymentMethod,
          couponCode: appliedCoupon?.code,
          items: cart.map((item) => ({
            slug: item.slug,
            variantId: item.variantId,
            quantity: item.quantity,
            addOnIds: item.addOns.map((a) => a.id),
          })),
        }),
      });

      const data = (await res.json()) as { order?: Order; error?: string };
      if (!res.ok || !data.order) {
        setError(data.error || "Unable to complete checkout.");
      } else {
        setPlacedOrder(data.order);
        try {
          const prev = JSON.parse(
            localStorage.getItem("ep_recent_orders_v1") || "[]"
          ) as Order[];
          localStorage.setItem(
            "ep_recent_orders_v1",
            JSON.stringify([data.order, ...prev].slice(0, 10))
          );

          const nextAddr: SavedAddress = {
            label: `${data.order.recipientName} • ${data.order.city}`,
            recipientName: data.order.recipientName,
            recipientPhone: data.order.recipientPhone,
            address: data.order.address,
            pincode: data.order.pincode,
          };
          const prevAddrs = JSON.parse(
            localStorage.getItem("tdb_saved_addresses_v1") || "[]"
          ) as SavedAddress[];
          const mergedAddrs = [
            nextAddr,
            ...prevAddrs.filter(
              (a) =>
                a.address.toLowerCase() !== nextAddr.address.toLowerCase() ||
                a.pincode !== nextAddr.pincode
            ),
          ].slice(0, 3);
          localStorage.setItem(
            "tdb_saved_addresses_v1",
            JSON.stringify(mergedAddrs)
          );
          setSavedAddresses(mergedAddrs);
        } catch {
          // ignore
        }
        clearCart();
      }
    } catch {
      setError("Network error while placing order. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (placedOrder) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14">
        <div className="rounded-3xl border border-[#1C2320]/15 bg-white shadow-xl overflow-hidden">
          <div className="bg-[#1C2320] text-white p-8 text-center">
            <div className="w-16 h-16 rounded-full bg-white/15 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-9 h-9 text-[#C86446]" />
            </div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#C86446]">
              Order Confirmed
            </span>
            <h1 className="font-serif text-3xl font-bold mt-1">
              Thank You, {placedOrder.customerName}!
            </h1>
            <p className="text-sm text-white/85 mt-2">
              Order ID:{" "}
              <strong className="text-white">{placedOrder.orderNumber}</strong> •
              Routed to our {placedOrder.city} florist studio
            </p>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-2xl bg-[#FAF7F2] border border-[#1C2320]/10 p-5 text-sm">
              <div>
                <p className="text-xs font-bold uppercase text-[#1C2320]/60">
                  Recipient &amp; Address
                </p>
                <p className="font-semibold text-[#1C2320] mt-1">
                  {placedOrder.recipientName} ({placedOrder.recipientPhone})
                </p>
                <p className="text-xs text-[#1C2320]/80 mt-0.5">
                  {placedOrder.address}, {placedOrder.city} – {placedOrder.pincode}
                </p>
              </div>
              <div>
                <p className="text-xs font-bold uppercase text-[#1C2320]/60">
                  Scheduled Delivery
                </p>
                <p className="font-semibold text-[#1C2320] mt-1">
                  {placedOrder.deliveryDate}
                </p>
                <p className="text-xs text-[#1C2320]/80 mt-0.5">
                  {placedOrder.deliverySlot}
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {placedOrder.items.map((item, idx) => {
                const addOnSum = (item.addOns || []).reduce(
                  (s, a) => s + a.price,
                  0
                );
                return (
                <div
                  key={`${item.slug}-${idx}`}
                  className="flex items-center justify-between gap-3 py-2 border-b border-[#1C2320]/10"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-12 h-12 rounded-xl object-cover"
                    />
                    <div>
                      <p className="text-sm font-semibold text-[#1C2320]">
                        {item.name} × {item.quantity}
                      </p>
                      <p className="text-xs text-[#1C2320]/70">
                        {item.variantLabel}
                      </p>
                      {item.addOns && item.addOns.length > 0 && (
                        <p className="text-xs text-[#C86446] font-medium">
                          + {item.addOns.map((a) => a.name).join(", ")}
                        </p>
                      )}
                    </div>
                  </div>
                  <span className="text-sm font-bold text-[#1C2320]">
                    {formatPrice((item.unitPrice + addOnSum) * item.quantity)}
                  </span>
                </div>
                );
              })}
              <div className="flex items-center justify-between pt-2 text-base font-bold text-[#1C2320]">
                <span>Total Paid ({placedOrder.paymentMethod.toUpperCase()})</span>
                <span>{formatPrice(placedOrder.total)}</span>
              </div>
              {placedOrder.anonymousSurprise && (
                <p className="text-xs font-semibold text-[#C86446] bg-[#F5E4DC] px-3 py-1.5 rounded-lg">
                  Anonymous Surprise Enabled — your sender name will stay hidden on the recipient card.
                </p>
              )}
            </div>

            <div className="no-print flex flex-col sm:flex-row gap-3 pt-2">
              <Link
                href={`/track?order=${encodeURIComponent(placedOrder.orderNumber)}`}
                className="flex-1 py-3.5 px-6 rounded-full bg-[#1C2320] hover:bg-[#AE5034] text-white text-sm font-semibold text-center transition-colors"
              >
                Track Live Order Status
              </Link>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-full border border-[#1C2320]/25 text-[#1C2320] hover:bg-[#FAF7F2] text-sm font-semibold transition-colors"
              >
                <Printer className="w-4 h-4" />
                Print Receipt
              </button>
              <Link
                href="/"
                className="flex-1 py-3.5 px-6 rounded-full border border-[#1C2320]/25 text-[#1C2320] hover:bg-[#F5E4DC] text-sm font-semibold text-center transition-colors"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-20 text-center">
        <div className="w-16 h-16 rounded-full bg-[#F5E4DC] text-[#1C2320] flex items-center justify-center mx-auto mb-4">
          <Gift className="w-8 h-8" />
        </div>
        <h1 className="font-serif text-3xl font-bold text-[#1C2320]">
          Your Gift Bag is Empty
        </h1>
        <p className="text-sm text-[#1C2320]/75 mt-2">
          Add fresh bouquets, cakes, or curated hampers before checking out.
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 mt-6 px-6 py-3 rounded-full bg-[#1C2320] text-white text-sm font-semibold hover:bg-[#AE5034]"
        >
          <ArrowLeft className="w-4 h-4" />
          Browse Fresh Arrivals
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1C2320] hover:text-[#C86446] mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Continue Shopping
      </Link>

      <h1 className="font-serif text-3xl font-bold text-[#1C2320] mb-8">
        Express Gift Checkout
      </h1>

      <form
        onSubmit={handlePlaceOrder}
        className="grid grid-cols-1 lg:grid-cols-12 gap-8"
      >
        {/* Left Form Sections */}
        <div className="lg:col-span-7 space-y-6">
          {/* Sender Details */}
          <section className="rounded-3xl border border-[#1C2320]/15 bg-white p-6 space-y-4 shadow-sm">
            <h2 className="font-serif text-lg font-bold text-[#1C2320]">
              1. Your Details (Sender)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Your Full Name *"
                className="px-4 py-2.5 rounded-xl border border-[#1C2320]/20 text-sm focus:outline-none focus:border-[#1C2320]"
              />
              <input
                type="tel"
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="Your Mobile Number *"
                className="px-4 py-2.5 rounded-xl border border-[#1C2320]/20 text-sm focus:outline-none focus:border-[#1C2320]"
              />
            </div>
            <input
              type="email"
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              placeholder="Email for Order Receipt & Updates"
              className="w-full px-4 py-2.5 rounded-xl border border-[#1C2320]/20 text-sm focus:outline-none focus:border-[#1C2320]"
            />
          </section>

          {/* Recipient & Delivery */}
          <section className="rounded-3xl border border-[#1C2320]/15 bg-white p-6 space-y-4 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-lg font-bold text-[#1C2320]">
                2. Recipient &amp; Delivery Slot
              </h2>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#C86446]">
                <MapPin className="w-3.5 h-3.5" />
                Live Pincode Check
              </span>
            </div>

            {savedAddresses.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#6D7E6E]">
                  One-Tap Saved Addresses
                </p>
                <div className="flex flex-wrap gap-2">
                  {savedAddresses.map((addr, idx) => (
                    <button
                      key={`${addr.pincode}-${idx}`}
                      type="button"
                      onClick={() => {
                        setRecipientName(addr.recipientName);
                        setRecipientPhone(addr.recipientPhone);
                        setAddress(addr.address);
                        setPincodeTouched(true);
                        setPincode(addr.pincode);
                      }}
                      className="px-3 py-1.5 rounded-full bg-[#FAF7F2] border border-[#E5DDD0] hover:border-[#C86446] text-xs font-semibold text-[#1C2320] transition-colors"
                    >
                      {addr.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                type="text"
                required
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                placeholder="Recipient Full Name *"
                className="px-4 py-2.5 rounded-xl border border-[#1C2320]/20 text-sm focus:outline-none focus:border-[#1C2320]"
              />
              <input
                type="tel"
                value={recipientPhone}
                onChange={(e) => setRecipientPhone(e.target.value)}
                placeholder="Recipient Phone (for delivery call)"
                className="px-4 py-2.5 rounded-xl border border-[#1C2320]/20 text-sm focus:outline-none focus:border-[#1C2320]"
              />
            </div>

            <textarea
              rows={2}
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="House / Flat No., Building, Street, Landmark *"
              className="w-full px-4 py-2.5 rounded-xl border border-[#1C2320]/20 text-sm focus:outline-none focus:border-[#1C2320]"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#1C2320]/75 mb-1">
                  Delivery Pincode *
                </label>
                <input
                  type="text"
                  required
                  value={pincode}
                  onChange={(e) => {
                    setPincodeTouched(true);
                    setPincode(e.target.value);
                  }}
                  placeholder="e.g. 110001"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#1C2320]/20 text-sm focus:outline-none focus:border-[#1C2320]"
                />
                {pinPreview && (
                  <p
                    className={`text-[11px] font-medium mt-1 ${
                      pinPreview.serviceable ? "text-[#6D7E6E]" : "text-red-600"
                    }`}
                  >
                    {pinPreview.serviceable
                      ? `✓ Deliverable to ${pinPreview.city} (est. ${pinPreview.estimatedMinutes} mins)`
                      : "Enter a valid 5 or 6 digit delivery pincode"}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#1C2320]/75 mb-1">
                  Delivery Date *
                </label>
                <div className="flex gap-1.5 mb-2">
                  <button
                    type="button"
                    onClick={() => setDeliveryDate(todayStr)}
                    className={`flex-1 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                      deliveryDate === todayStr
                        ? "bg-[#1C2320] text-white border-[#1C2320]"
                        : "bg-[#FAF7F2] text-[#1C2320] border-[#E5DDD0]"
                    }`}
                  >
                    Today
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeliveryDate(tomorrowStr)}
                    className={`flex-1 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                      deliveryDate === tomorrowStr
                        ? "bg-[#1C2320] text-white border-[#1C2320]"
                        : "bg-[#FAF7F2] text-[#1C2320] border-[#E5DDD0]"
                    }`}
                  >
                    Tomorrow
                  </button>
                </div>
                <input
                  type="date"
                  required
                  min={todayStr}
                  value={deliveryDate}
                  onChange={(e) => setDeliveryDate(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#1C2320]/20 text-sm focus:outline-none focus:border-[#1C2320]"
                />
              </div>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#1C2320]/75 mb-2.5">
                Choose Delivery Slot
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {DELIVERY_SLOTS.map((slot) => {
                  const unavailableForPin =
                    Boolean(pinPreview?.serviceable) &&
                    ((slot.id === "fixed" && !pinPreview?.expressAvailable) ||
                      (slot.id === "midnight" && !pinPreview?.midnightAvailable));
                  const active = slot.id === deliverySlotId && !unavailableForPin;
                  return (
                    <button
                      key={slot.id}
                      type="button"
                      disabled={unavailableForPin}
                      onClick={() => setDeliverySlotId(slot.id)}
                      className={`p-3 rounded-2xl border text-left transition-all disabled:opacity-45 disabled:cursor-not-allowed ${
                        active
                          ? "border-[#1C2320] bg-[#F5E4DC] ring-1 ring-[#1C2320]"
                          : "border-[#1C2320]/15 bg-white hover:border-[#1C2320]/45"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#1C2320]">
                          {slot.label}
                        </span>
                        {unavailableForPin ? (
                          <span className="px-2 py-0.5 rounded-full bg-gray-200 text-[#49534E] text-[10px] font-bold">
                            Metro Only
                          </span>
                        ) : (
                          slot.tag && (
                            <span className="px-2 py-0.5 rounded-full bg-[#C86446] text-white text-[10px] font-bold">
                              {slot.tag}
                            </span>
                          )
                        )}
                      </div>
                      <div className="flex items-center justify-between mt-1 text-xs text-[#1C2320]/75">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {slot.window}
                        </span>
                        <span className="font-bold text-[#1C2320]">
                          {slot.fee === 0 ? "Free" : formatPrice(slot.fee)}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1C2320]/75 mb-1">
                Free Printed Message Card
              </label>
              <textarea
                rows={2}
                value={giftMessage}
                onChange={(e) => setGiftMessage(e.target.value)}
                placeholder="Happy Birthday! May your day bloom with joy..."
                className="w-full px-4 py-2.5 rounded-xl border border-[#1C2320]/20 text-sm focus:outline-none focus:border-[#1C2320]"
              />
              <label className="flex items-center gap-2.5 mt-3 text-xs font-semibold text-[#1C2320] cursor-pointer">
                <input
                  type="checkbox"
                  checked={anonymousSurprise}
                  onChange={(e) => setAnonymousSurprise(e.target.checked)}
                  className="w-4 h-4 accent-[#C86446]"
                />
                Send Anonymously (keep my name secret on the recipient enclosure card)
              </label>
            </div>
          </section>

          {/* Payment Method */}
          <section className="rounded-3xl border border-[#1C2320]/15 bg-white p-6 space-y-4 shadow-sm">
            <h2 className="font-serif text-lg font-bold text-[#1C2320] flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-[#C86446]" />
              3. Payment Method
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { id: "upi", label: "UPI / QR Instant" },
                { id: "card", label: "Credit / Debit Card" },
                { id: "cod", label: "Pay on Delivery" },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() =>
                    setPaymentMethod(m.id as "upi" | "card" | "cod")
                  }
                  className={`py-3 px-4 rounded-2xl border text-xs font-bold transition-all ${
                    paymentMethod === m.id
                      ? "border-[#1C2320] bg-[#1C2320] text-white"
                      : "border-[#1C2320]/20 bg-white text-[#1C2320] hover:border-[#1C2320]"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {paymentMethod === "upi" && (
              <div className="rounded-2xl bg-[#FAF7F2] border border-[#E5DDD0] p-4 flex flex-col sm:flex-row items-center gap-4">
                <div className="w-20 h-20 rounded-xl bg-white border border-[#E5DDD0] flex items-center justify-center shrink-0">
                  <QrCode className="w-12 h-12 text-[#1C2320]" />
                </div>
                <div className="flex-1 w-full space-y-2">
                  <p className="text-xs font-bold text-[#1C2320]">
                    Instant UPI Collect (GPay • PhonePe • Paytm)
                  </p>
                  <input
                    type="text"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="Enter your UPI ID (e.g. name@okaxis)"
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E5DDD0] bg-white text-xs focus:outline-none focus:border-[#C86446]"
                  />
                  <p className="text-[11px] text-[#6D7E6E]">
                    Interactive portfolio checkout preview — no real charge is processed.
                  </p>
                </div>
              </div>
            )}

            {paymentMethod === "card" && (
              <div className="rounded-2xl bg-[#FAF7F2] border border-[#E5DDD0] p-4 space-y-2">
                <p className="text-xs font-bold text-[#1C2320]">
                  Visa • Mastercard • RuPay • Amex Accepted
                </p>
                <p className="text-[11px] text-[#49534E]">
                  Simulated tokenized card checkout for portfolio demonstration. No card details are stored or charged.
                </p>
              </div>
            )}
          </section>
        </div>

        {/* Right Order Summary */}
        <div className="lg:col-span-5">
          <div className="sticky top-28 rounded-3xl border border-[#1C2320]/15 bg-[#FAF7F2] p-6 space-y-5 shadow-sm">
            <h2 className="font-serif text-xl font-bold text-[#1C2320]">
              Order Summary ({cart.length}{" "}
              {cart.length === 1 ? "gift" : "gifts"} • {cartCount}{" "}
              {cartCount === 1 ? "unit" : "units"})
            </h2>

            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {cart.map((item) => {
                const addOnSum = item.addOns.reduce((s, a) => s + a.price, 0);
                return (
                  <div
                    key={item.key}
                    className="flex items-start justify-between gap-3 bg-white p-3 rounded-2xl border border-[#1C2320]/10"
                  >
                    <div className="flex items-start gap-3">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-14 h-14 rounded-xl object-cover shrink-0"
                      />
                      <div>
                        <p className="text-xs font-bold text-[#1C2320]">
                          {item.name} × {item.quantity}
                        </p>
                        <p className="text-[11px] text-[#1C2320]/70">
                          {item.variantLabel}
                        </p>
                        {item.addOns.length > 0 && (
                          <p className="text-[11px] text-[#C86446] font-medium">
                            + {item.addOns.map((a) => a.name).join(", ")}
                          </p>
                        )}
                      </div>
                    </div>
                    <span className="text-xs font-bold text-[#1C2320] shrink-0">
                      {formatPrice((item.unitPrice + addOnSum) * item.quantity)}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Coupon Box */}
            <div className="pt-2 border-t border-[#1C2320]/10 space-y-2">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="w-3.5 h-3.5 text-[#1C2320]/50 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="Try EMERALD10 or BLOOM15"
                    className="w-full pl-8 pr-3 py-2 rounded-xl border border-[#1C2320]/20 bg-white text-xs focus:outline-none focus:border-[#1C2320]"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  className="px-4 py-2 rounded-xl bg-[#1C2320] text-white text-xs font-semibold hover:bg-[#AE5034]"
                >
                  Apply
                </button>
              </div>
              {couponError && (
                <p className="text-xs text-red-600">{couponError}</p>
              )}
              {appliedCoupon && (
                <p className="text-xs font-semibold text-[#1C2320] bg-[#F5E4DC] px-3 py-1.5 rounded-lg">
                  Applied {appliedCoupon.code}: {appliedCoupon.label}
                </p>
              )}
            </div>

            {/* Totals */}
            <div className="space-y-2 pt-3 border-t border-[#1C2320]/10 text-sm">
              <div className="flex justify-between text-[#1C2320]/80">
                <span>Subtotal</span>
                <span>{formatPrice(cartSubtotal)}</span>
              </div>
              <div className="flex justify-between text-[#1C2320]/80">
                <span>Delivery ({selectedSlot.label})</span>
                <span>
                  {selectedSlot.fee === 0 ? "Free" : formatPrice(selectedSlot.fee)}
                </span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-[#C86446] font-semibold">
                  <span>Promo Discount</span>
                  <span>-{formatPrice(discount)}</span>
                </div>
              )}
              <div className="flex justify-between pt-2 border-t border-[#1C2320]/15 text-lg font-bold text-[#1C2320]">
                <span>Total</span>
                <span>{formatPrice(finalTotal)}</span>
              </div>
            </div>

            {error && (
              <p className="text-xs text-red-600 bg-red-50 px-3 py-2 rounded-xl">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-4 px-6 rounded-full bg-[#1C2320] hover:bg-[#AE5034] text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-lg disabled:opacity-60 transition-colors"
            >
              <Sparkles className="w-4 h-4 text-[#C86446]" />
              {submitting
                ? "Confirming Order..."
                : `Confirm & Place Order • ${formatPrice(finalTotal)}`}
            </button>

            <p className="text-[11px] text-center text-[#1C2320]/65 flex items-center justify-center gap-1">
              <Lock className="w-3 h-3" />
              256-bit Encrypted Checkout • Instant Florist Dispatch
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}
