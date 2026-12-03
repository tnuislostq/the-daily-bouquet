"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  Flower2,
  MapPin,
  PackageCheck,
  Printer,
  Search,
  Truck,
} from "lucide-react";
import { useShop } from "@/context/ShopContext";
import type { Order, OrderStatus } from "@/types/shop";

const STEPS: { key: OrderStatus; label: string; icon: React.ReactNode }[] = [
  {
    key: "confirmed",
    label: "Order Confirmed",
    icon: <CheckCircle2 className="w-5 h-5" />,
  },
  {
    key: "crafting",
    label: "Handcrafted by Florist",
    icon: <Flower2 className="w-5 h-5" />,
  },
  {
    key: "out_for_delivery",
    label: "Out for Delivery",
    icon: <Truck className="w-5 h-5" />,
  },
  {
    key: "delivered",
    label: "Delivered",
    icon: <PackageCheck className="w-5 h-5" />,
  },
];

export function TrackClient({
  initialOrderNumber = "EP-2026-1042",
}: {
  initialOrderNumber?: string;
}) {
  const { formatPrice } = useShop();
  const [query, setQuery] = useState(initialOrderNumber);
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const lookupOrder = useCallback(async (orderNo: string) => {
    const target = orderNo.trim().toUpperCase();
    if (!target) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(target)}`);
      if (res.ok) {
        const data = (await res.json()) as { order: Order };
        setOrder(data.order);
        return;
      }
      // Fallback check recent orders in browser storage if serverless instance restarted without DB
      try {
        const localOrders = JSON.parse(
          localStorage.getItem("ep_recent_orders_v1") || "[]"
        ) as Order[];
        const found = localOrders.find(
          (o) => o.orderNumber.toUpperCase() === target
        );
        if (found) {
          setOrder(found);
          return;
        }
      } catch {
        // ignore
      }
      setOrder(null);
      setError(`Order "${target}" not found. Try EP-2026-1042.`);
    } catch {
      setError("Could not look up order right now.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialOrderNumber) {
      void lookupOrder(initialOrderNumber);
    }
  }, [initialOrderNumber, lookupOrder]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void lookupOrder(query);
  };

  const activeIdx = order
    ? STEPS.findIndex((s) => s.key === order.status)
    : -1;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <div className="text-center max-w-xl mx-auto mb-8">
        <span className="text-xs font-bold uppercase tracking-widest text-[#C86446]">
          Live Studio Updates
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#1C2320] mt-1">
          Track Your Flower Delivery
        </h1>
        <p className="text-sm text-[#1C2320]/75 mt-2">
          Enter your The Daily Bouquet Order ID (try sample{" "}
          <button
            type="button"
            onClick={() => {
              setQuery("EP-2026-1042");
              void lookupOrder("EP-2026-1042");
            }}
            className="font-bold text-[#1C2320] underline hover:text-[#C86446]"
          >
            EP-2026-1042
          </button>
          ).
        </p>
      </div>

      <form onSubmit={handleSubmit} className="max-w-lg mx-auto flex gap-2 mb-10">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#1C2320]/50 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Enter Order ID (e.g. EP-2026-1042)"
            className="w-full pl-10 pr-4 py-3 rounded-full border border-[#1C2320]/25 text-sm focus:outline-none focus:border-[#1C2320]"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-3 rounded-full bg-[#1C2320] hover:bg-[#AE5034] text-white text-sm font-semibold disabled:opacity-60 transition-colors"
        >
          {loading ? "Tracking..." : "Track"}
        </button>
      </form>

      {error && (
        <div className="max-w-lg mx-auto text-center text-sm text-red-600 bg-red-50 border border-red-100 rounded-2xl p-4 mb-8">
          {error}
        </div>
      )}

      {order && (
        <div className="rounded-3xl border border-[#1C2320]/15 bg-white shadow-lg overflow-hidden">
          <div className="bg-[#1C2320] text-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs uppercase tracking-wider text-[#C86446] font-bold">
                Order {order.orderNumber}
              </span>
              <h2 className="font-serif text-2xl font-bold mt-0.5">
                For {order.recipientName}
              </h2>
              <p className="text-xs text-white/80 flex items-center gap-1.5 mt-1">
                <MapPin className="w-3.5 h-3.5 text-[#C86446]" />
                {order.address}, {order.city} – {order.pincode}
              </p>
            </div>
            <div className="sm:text-right flex flex-col sm:items-end gap-1.5">
              <div>
                <p className="text-xs text-white/75">Scheduled Slot</p>
                <p className="text-sm font-semibold">{order.deliveryDate}</p>
                <p className="text-xs text-[#C86446] font-semibold">
                  {order.deliverySlot}
                </p>
              </div>
              <button
                type="button"
                onClick={() => window.print()}
                className="no-print inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 text-xs font-semibold text-white transition-colors"
              >
                <Printer className="w-3.5 h-3.5" />
                Print Receipt
              </button>
            </div>
          </div>

          {/* 4-Step Progress Bar */}
          <div className="p-6 sm:p-8 border-b border-[#1C2320]/10">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {STEPS.map((step, idx) => {
                const done = idx <= activeIdx;
                const current = idx === activeIdx;
                return (
                  <div
                    key={step.key}
                    className={`p-4 rounded-2xl border transition-all ${
                      current
                        ? "border-[#C86446] bg-[#F5E4DC]"
                        : done
                        ? "border-[#1C2320]/25 bg-[#F5E4DC]"
                        : "border-[#1C2320]/10 bg-white opacity-55"
                    }`}
                  >
                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center mb-2 ${
                        current
                          ? "bg-[#C86446] text-white"
                          : done
                          ? "bg-[#1C2320] text-white"
                          : "bg-gray-100 text-gray-400"
                      }`}
                    >
                      {step.icon}
                    </div>
                    <p className="text-xs font-bold text-[#1C2320]">
                      {step.label}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Timeline & Items */}
          <div className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h3 className="font-serif text-base font-bold text-[#1C2320] mb-3">
                Studio Activity Log
              </h3>
              <div className="space-y-3">
                {order.statusHistory.map((h, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-3 text-xs border-l-2 border-[#1C2320] pl-3 py-1"
                  >
                    <Clock className="w-3.5 h-3.5 text-[#C86446] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-[#1C2320]">{h.note}</p>
                      <p className="text-[#1C2320]/60 mt-0.5">
                        {new Date(h.timestamp).toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="font-serif text-base font-bold text-[#1C2320] mb-3">
                Items in This Gift
              </h3>
              <div className="space-y-2.5">
                {order.items.map((item, idx) => {
                  const addOnSum = (item.addOns || []).reduce(
                    (s, a) => s + a.price,
                    0
                  );
                  return (
                    <div
                      key={idx}
                      className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-[#FAF7F2] border border-[#1C2320]/10"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-12 h-12 rounded-xl object-cover"
                        />
                        <div>
                          <p className="text-xs font-bold text-[#1C2320]">
                            {item.name} × {item.quantity}
                          </p>
                          <p className="text-[11px] text-[#1C2320]/70">
                            {item.variantLabel}
                          </p>
                          {item.addOns && item.addOns.length > 0 && (
                            <p className="text-[11px] text-[#C86446] font-medium">
                              + {item.addOns.map((a) => a.name).join(", ")}
                            </p>
                          )}
                        </div>
                      </div>
                      <span className="text-xs font-bold text-[#1C2320]">
                        {formatPrice((item.unitPrice + addOnSum) * item.quantity)}
                      </span>
                    </div>
                  );
                })}
                <div className="flex justify-between pt-2 text-sm font-bold text-[#1C2320]">
                  <span>Order Total</span>
                  <span>{formatPrice(order.total)}</span>
                </div>
                {(order.giftMessage || order.anonymousSurprise) && (
                  <div className="mt-3 p-3 rounded-xl bg-[#F5E4DC]/65 border border-[#C86446]/25 text-xs text-[#1C2320]">
                    {order.anonymousSurprise && (
                      <span className="inline-block px-2 py-0.5 rounded-full bg-[#1C2320] text-[#FAF7F2] text-[10px] font-bold uppercase tracking-wider mb-1">
                        Anonymous Surprise
                      </span>
                    )}
                    {order.giftMessage && (
                      <p className="italic">Note: “{order.giftMessage}”</p>
                    )}
                  </div>
                )}
              </div>
              <Link
                href="/"
                className="no-print inline-block mt-4 text-xs font-semibold text-[#1C2320] hover:text-[#C86446]"
              >
                ← Send another gift
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
