"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  Star,
  X,
} from "lucide-react";
import { useShop } from "@/context/ShopContext";
import type { OccasionSlug, Product } from "@/types/shop";

interface GiftConciergeModalProps {
  open: boolean;
  onClose: () => void;
  products: Product[];
}

const OCCASION_CHOICES: { value: OccasionSlug; label: string; hint: string }[] = [
  { value: "birthday", label: "Birthday", hint: "Bold blooms & cake trios" },
  { value: "anniversary", label: "Anniversary", hint: "Timeless roses & keepsakes" },
  { value: "romance", label: "Romantic Gesture", hint: "Velvet crimson & candlelight" },
  { value: "housewarming", label: "Housewarming", hint: "Living orchids & ceramics" },
  { value: "congratulations", label: "Celebration", hint: "Vibrant lilies & gourmet boxes" },
];

const VIBE_CHOICES = [
  { value: "roses", label: "Classic Roses & Bouquets" },
  { value: "luxe", label: "Orchids & Atelier Luxury" },
  { value: "sweet", label: "Cakes, Truffles & Combos" },
  { value: "plants", label: "Calm Living Plants & Hampers" },
];

const BUDGET_CHOICES = [
  { value: "under1500", label: "Under ₹1,500", max: 1500 },
  { value: "mid", label: "₹1,500 – ₹2,500", max: 2500 },
  { value: "all", label: "Statement Couture (All)", max: 99999 },
];

export function GiftConciergeModal({
  open,
  onClose,
  products,
}: GiftConciergeModalProps) {
  const { addToCart, formatPrice } = useShop();
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [occasion, setOccasion] = useState<OccasionSlug>("birthday");
  const [vibe, setVibe] = useState<string>("roses");
  const [budget, setBudget] = useState<string>("all");
  const [needTonight, setNeedTonight] = useState<boolean>(true);

  const recommendations = useMemo(() => {
    const budgetCap =
      BUDGET_CHOICES.find((b) => b.value === budget)?.max ?? 99999;

    const scored = products
      .filter((p) => p.stock > 0)
      .map((p) => {
        let score = 0;
        if (p.occasions.includes(occasion)) score += 35;
        if (vibe === "roses" && p.category === "flowers") score += 30;
        if (vibe === "luxe" && p.category === "luxury") score += 30;
        if (vibe === "sweet" && (p.category === "cakes" || p.category === "combos"))
          score += 30;
        if (vibe === "plants" && (p.category === "plants" || p.category === "hampers"))
          score += 30;
        if (p.price <= budgetCap) score += 20;
        if (
          needTonight &&
          (p.deliveryTags.includes("express-2hr") ||
            p.deliveryTags.includes("midnight"))
        ) {
          score += 15;
        }
        score += p.rating * 2;
        return { product: p, score };
      })
      .sort((a, b) => b.score - a.score);

    return scored.slice(0, 3).map((s) => s.product);
  }, [products, occasion, vibe, budget, needTonight]);

  if (!open) return null;

  const resetQuiz = () => {
    setStep(1);
    setOccasion("birthday");
    setVibe("roses");
    setBudget("all");
    setNeedTonight(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative bg-[#FAF7F2] rounded-3xl max-w-2xl w-full shadow-2xl border border-[#E5DDD0] overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="bg-[#1C2320] text-[#FAF7F2] px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-full bg-[#C86446] flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </span>
            <div>
              <h3 className="font-serif text-xl sm:text-2xl font-semibold">
                Floral Gift Concierge
              </h3>
              <p className="text-xs text-[#FAF7F2]/75">
                {step < 4
                  ? `Step ${step} of 3 • Personalized curation in seconds`
                  : "Top 3 studio picks tailored to your occasion"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close concierge"
            className="p-1.5 rounded-full hover:bg-white/15"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {step === 1 && (
            <div className="space-y-4">
              <p className="font-serif text-2xl font-semibold text-[#1C2320]">
                What are we celebrating today?
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {OCCASION_CHOICES.map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    onClick={() => {
                      setOccasion(c.value);
                      setStep(2);
                    }}
                    className={`p-4 rounded-2xl border text-left transition-all ${
                      occasion === c.value
                        ? "border-[#C86446] bg-[#F5E4DC]"
                        : "border-[#E5DDD0] bg-white hover:border-[#C86446]"
                    }`}
                  >
                    <p className="font-semibold text-sm text-[#1C2320]">
                      {c.label}
                    </p>
                    <p className="text-xs text-[#49534E] mt-0.5">{c.hint}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <p className="font-serif text-2xl font-semibold text-[#1C2320]">
                Which aesthetic fits them best?
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {VIBE_CHOICES.map((v) => (
                  <button
                    key={v.value}
                    type="button"
                    onClick={() => {
                      setVibe(v.value);
                      setStep(3);
                    }}
                    className={`p-4 rounded-2xl border text-left transition-all ${
                      vibe === v.value
                        ? "border-[#C86446] bg-[#F5E4DC]"
                        : "border-[#E5DDD0] bg-white hover:border-[#C86446]"
                    }`}
                  >
                    <p className="font-semibold text-sm text-[#1C2320]">
                      {v.label}
                    </p>
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setStep(1)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#49534E] hover:text-[#1C2320]"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back
              </button>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <p className="font-serif text-2xl font-semibold text-[#1C2320]">
                Budget &amp; delivery speed
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {BUDGET_CHOICES.map((b) => (
                  <button
                    key={b.value}
                    type="button"
                    onClick={() => setBudget(b.value)}
                    className={`p-3.5 rounded-2xl border text-center text-xs font-bold transition-all ${
                      budget === b.value
                        ? "border-[#C86446] bg-[#F5E4DC] text-[#1C2320]"
                        : "border-[#E5DDD0] bg-white text-[#49534E] hover:border-[#C86446]"
                    }`}
                  >
                    {b.label}
                  </button>
                ))}
              </div>

              <label className="flex items-center justify-between gap-3 p-4 rounded-2xl bg-white border border-[#E5DDD0] cursor-pointer">
                <div>
                  <p className="text-sm font-semibold text-[#1C2320]">
                    Prioritize 2-Hour / Midnight Same-Day Slots
                  </p>
                  <p className="text-xs text-[#49534E]">
                    Surface studio arrangements ready for tonight
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={needTonight}
                  onChange={(e) => setNeedTonight(e.target.checked)}
                  className="w-4 h-4 accent-[#C86446]"
                />
              </label>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#49534E] hover:text-[#1C2320]"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => setStep(4)}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#C86446] hover:bg-[#AE5034] text-white text-sm font-semibold shadow-md"
                >
                  Show My Matches
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[#C86446]">
                  Best Matches For You
                </span>
                <button
                  type="button"
                  onClick={resetQuiz}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#1C2320] hover:text-[#C86446]"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Retake Quiz
                </button>
              </div>

              <div className="space-y-3">
                {recommendations.map((item, idx) => (
                  <div
                    key={item.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-white border border-[#E5DDD0] shadow-sm"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-20 h-20 rounded-xl object-cover shrink-0 border border-[#E5DDD0]"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="px-2 py-0.5 rounded-full bg-[#F5E4DC] text-[#C86446] text-[10px] font-bold">
                            {idx === 0 ? "Top Studio Match" : `Match #${idx + 1}`}
                          </span>
                          <span className="inline-flex items-center gap-0.5 text-xs font-bold text-[#1C2320]">
                            {item.rating.toFixed(1)}
                            <Star className="w-3 h-3 fill-[#C86446] text-[#C86446]" />
                          </span>
                        </div>
                        <Link
                          href={`/products/${item.slug}`}
                          onClick={onClose}
                          className="font-serif text-base font-semibold text-[#1C2320] hover:text-[#C86446] line-clamp-1"
                        >
                          {item.name}
                        </Link>
                        <p className="text-xs text-[#49534E] line-clamp-1 mt-0.5">
                          {item.subtitle}
                        </p>
                      </div>
                    </div>
                    <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                      <span className="text-base font-bold text-[#1C2320]">
                        {formatPrice(item.price)}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          addToCart(item);
                          onClose();
                        }}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1C2320] hover:bg-[#C86446] text-white text-xs font-semibold transition-colors"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        Add to Bag
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
