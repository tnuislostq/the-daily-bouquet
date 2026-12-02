"use client";

import React from "react";
import Link from "next/link";
import { Award, Clock, ShieldCheck, Truck } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";

export function Footer() {
  return (
    <footer className="bg-[#1C2320] text-[#FAF7F2] mt-20">
      {/* Top Value Strip */}
      <div className="border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-white/10 text-[#C86446]">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-semibold text-sm">2-Hour Express</h4>
              <p className="text-xs text-[#FAF7F2]/70 mt-0.5">
                Hand-delivered fresh from our nearest local studio.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-white/10 text-[#C86446]">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-semibold text-sm">7-Day Bloom Guarantee</h4>
              <p className="text-xs text-[#FAF7F2]/70 mt-0.5">
                Farm-cut Grade-A stems conditioned for lasting freshness.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-white/10 text-[#C86446]">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-semibold text-sm">Midnight Surprises</h4>
              <p className="text-xs text-[#FAF7F2]/70 mt-0.5">
                Dedicated 11:30 PM – 12:15 AM doorstep celebrations.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-white/10 text-[#C86446]">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-semibold text-sm">100% Secure Checkout</h4>
              <p className="text-xs text-[#FAF7F2]/70 mt-0.5">
                Verified delivery photo &amp; live studio tracking.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        <div>
          <div className="mb-4">
            <BrandLogo variant="light" size="md" showTagline={false} />
          </div>
          <p className="text-sm text-[#FAF7F2]/75 leading-relaxed">
            Modern floral couture, eggless patisserie cakes, indoor botanicals,
            and curated hampers crafted fresh every morning on a calm ivory
            atelier palette.
          </p>
        </div>

        <div>
          <h5 className="font-semibold text-xs uppercase tracking-[0.18em] text-[#F5E4DC] mb-4">
            Shop Collections
          </h5>
          <ul className="space-y-2.5 text-sm text-[#FAF7F2]/75">
            <li>
              <Link href="/?category=flowers#catalog" className="hover:text-[#C86446] transition-colors">
                Fresh Flowers &amp; Roses
              </Link>
            </li>
            <li>
              <Link href="/?category=combos#catalog" className="hover:text-[#C86446] transition-colors">
                Flowers &amp; Cake Combos
              </Link>
            </li>
            <li>
              <Link href="/?category=cakes#catalog" className="hover:text-[#C86446] transition-colors">
                Eggless Gourmet Cakes
              </Link>
            </li>
            <li>
              <Link href="/?category=plants#catalog" className="hover:text-[#C86446] transition-colors">
                Indoor Ceramic Plants
              </Link>
            </li>
            <li>
              <Link href="/?category=hampers#catalog" className="hover:text-[#C86446] transition-colors">
                Luxury Gift Hampers
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h5 className="font-semibold text-xs uppercase tracking-[0.18em] text-[#F5E4DC] mb-4">
            Client Concierge
          </h5>
          <ul className="space-y-2.5 text-sm text-[#FAF7F2]/75">
            <li>
              <Link href="/track" className="hover:text-[#C86446] transition-colors">
                Track Live Order
              </Link>
            </li>
            <li>
              <Link href="/checkout" className="hover:text-[#C86446] transition-colors">
                Express Checkout
              </Link>
            </li>
            <li>
              <Link href="/admin" className="hover:text-[#C86446] transition-colors">
                Florist Studio Admin
              </Link>
            </li>
            <li>
              <span className="text-[#FAF7F2]/65">Promo Codes: EMERALD10 • BLOOM15</span>
            </li>
          </ul>
        </div>

        <div>
          <h5 className="font-semibold text-xs uppercase tracking-[0.18em] text-[#F5E4DC] mb-4">
            Same-Day Delivery Cities
          </h5>
          <p className="text-sm text-[#FAF7F2]/75 leading-relaxed mb-4">
            New Delhi • Mumbai • Bengaluru • Hyderabad • Pune • Chennai •
            Kolkata • Gurugram • Noida • Chandigarh • Jaipur
          </p>
          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white/10 text-xs font-medium">
            <span className="w-2 h-2 rounded-full bg-[#C86446] animate-pulse" />
            Florist Studios Open Daily 7 AM – 11 PM
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 py-5 text-center text-xs text-[#FAF7F2]/60">
        © {new Date().getFullYear()} The Daily Bouquet. Modern Floral Atelier.
      </div>
    </footer>
  );
}
