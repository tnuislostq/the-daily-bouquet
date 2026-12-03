"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Clock, MapPin, X } from "lucide-react";
import { useShop } from "@/context/ShopContext";
import type { PincodeCheckResult } from "@/types/shop";

const QUICK_CITIES = [
  { pincode: "110001", label: "New Delhi" },
  { pincode: "400001", label: "Mumbai" },
  { pincode: "560001", label: "Bengaluru" },
  { pincode: "500001", label: "Hyderabad" },
  { pincode: "411001", label: "Pune" },
  { pincode: "600001", label: "Chennai" },
];

export function PincodeModal() {
  const {
    pincodeModalOpen,
    setPincodeModalOpen,
    deliveryLocation,
    setDeliveryLocation,
  } = useShop();
  const [pin, setPin] = useState(deliveryLocation?.pincode ?? "110001");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState<PincodeCheckResult | null>(null);

  useEffect(() => {
    if (pincodeModalOpen) {
      if (deliveryLocation?.pincode) setPin(deliveryLocation.pincode);
      setError("");
    }
  }, [pincodeModalOpen, deliveryLocation?.pincode]);

  if (!pincodeModalOpen) return null;

  const checkPin = async (targetPin: string) => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(
        `/api/delivery/check?pincode=${encodeURIComponent(targetPin)}`
      );
      const data = (await res.json()) as PincodeCheckResult & { message?: string };
      if (!res.ok || !data.serviceable) {
        setError(data.message || "Enter a valid 5 or 6 digit pincode.");
        setPreview(null);
      } else {
        setPreview(data);
        setDeliveryLocation(data);
      }
    } catch {
      setError("Could not check delivery availability right now.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await checkPin(pin);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm"
        onClick={() => setPincodeModalOpen(false)}
      />
      <div className="relative bg-[#FAF7F2] rounded-3xl max-w-md w-full shadow-2xl border border-[#E5DDD0] overflow-hidden">
        <div className="bg-[#1C2320] text-[#FAF7F2] px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <MapPin className="w-5 h-5 text-[#C86446]" />
            <div>
              <h3 className="font-serif text-xl font-semibold">
                Select Delivery Location
              </h3>
              <p className="text-xs text-[#FAF7F2]/75">
                Check live 2-hour &amp; midnight slots
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setPincodeModalOpen(false)}
            className="p-1.5 rounded-full hover:bg-white/15"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <form onSubmit={handleSubmit} className="flex gap-2">
            <input
              type="text"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder="Enter 6-digit pincode (e.g. 400001)"
              className="flex-1 px-4 py-2.5 rounded-xl border border-[#E5DDD0] bg-white text-sm focus:outline-none focus:border-[#C86446]"
            />
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 rounded-xl bg-[#C86446] hover:bg-[#AE5034] text-white text-sm font-semibold disabled:opacity-60 transition-colors"
            >
              {loading ? "Checking..." : "Check"}
            </button>
          </form>

          {error && (
            <p className="text-xs font-medium text-red-600 bg-red-50 px-3 py-2 rounded-lg">
              {error}
            </p>
          )}

          {preview && (
            <div className="rounded-2xl bg-white border border-[#E5DDD0] p-4 space-y-2">
              <div className="flex items-center gap-2 text-[#1C2320] font-semibold text-sm">
                <CheckCircle2 className="w-4 h-4 text-[#C86446]" />
                Delivering to {preview.city}, {preview.state} ({preview.pincode})
              </div>
              <div className="flex items-center gap-2 text-xs text-[#49534E]">
                <Clock className="w-3.5 h-3.5 text-[#6D7E6E]" />
                Earliest Express Arrival: ~{preview.estimatedMinutes} mins • Midnight
                Slot Open
              </div>
              <button
                type="button"
                onClick={() => setPincodeModalOpen(false)}
                className="w-full mt-2 py-2.5 rounded-xl bg-[#1C2320] text-white text-xs font-semibold hover:bg-[#C86446] transition-colors"
              >
                Confirm &amp; Continue Shopping
              </button>
            </div>
          )}

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#6D7E6E] mb-2.5">
              Popular Express Cities
            </p>
            <div className="grid grid-cols-3 gap-2">
              {QUICK_CITIES.map((city) => (
                <button
                  key={city.pincode}
                  type="button"
                  onClick={() => {
                    setPin(city.pincode);
                    void checkPin(city.pincode);
                  }}
                  className="px-3 py-2 rounded-xl border border-[#E5DDD0] bg-white hover:border-[#C86446] text-left transition-colors"
                >
                  <span className="block text-xs font-semibold text-[#1C2320]">
                    {city.label}
                  </span>
                  <span className="block text-[11px] text-[#707B75]">
                    {city.pincode}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
