"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, Sparkles } from "lucide-react";
import { useGender, GenderFilter } from "@/context/GenderContext";
import { useCart } from "@/context/CartContext";

const GENDER_OPTIONS: {
  id: GenderFilter;
  label: string;
  tagline: string;
  highlightCats: { label: string; slug: string }[];
}[] = [
  {
    id: "all",
    label: "All Collections",
    tagline: "Every BRUIN ring, chain, pendant & everyday drop",
    highlightCats: [
      { label: "Rings", slug: "rings" },
      { label: "Pendents & Chains", slug: "pendents-chains" },
      { label: "Bracelet", slug: "bracelet" },
      { label: "Ear accessories", slug: "ear-accessories" },
    ],
  },
  {
    id: "male",
    label: "Male",
    tagline: "Heavy signets, gothic chains, cuffs, caps & streetwear belts",
    highlightCats: [
      { label: "Men's Rings", slug: "rings" },
      { label: "Chains & Pendants", slug: "pendents-chains" },
      { label: "Bracelets", slug: "bracelet" },
      { label: "Ear Accessories", slug: "ear-accessories" },
      { label: "Keychains", slug: "keychains" },
      { label: "Exclusive Drops", slug: "exclusive" },
    ],
  },
  {
    id: "female",
    label: "Female",
    tagline: "Dainty crystal pendants, layered chains, wrap rings & earwear",
    highlightCats: [
      { label: "Women's Chains", slug: "pendents-chains" },
      { label: "Statement & Wrap Rings", slug: "rings" },
      { label: "Ear accessories", slug: "ear-accessories" },
      { label: "Bracelets", slug: "bracelet" },
      { label: "Exclusive Drops", slug: "exclusive" },
    ],
  },
];

export function GenderShowcaseBar() {
  const { gender, setGender, matchesGender } = useGender();
  const { liveProducts } = useCart();

  const matchingCount = React.useMemo(
    () => liveProducts.filter((p) => matchesGender(p.gender)).length,
    [liveProducts, matchesGender]
  );

  const activeOption =
    GENDER_OPTIONS.find((opt) => opt.id === gender) || GENDER_OPTIONS[0];

  return (
    <section className="w-full bg-[#060608] border-b border-white/10 py-5 sm:py-7 px-4 sm:px-8 select-none">
      <div className="max-w-7xl mx-auto flex flex-col gap-4">
        {/* Top Row: Segmented Male / Female Switcher + Count */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-[0.26em] text-[#BFC3C8]">
              <Sparkles className="w-3 h-3 text-white/80" />
              <span>Select Your Edit</span>
            </div>
            <p className="text-xs sm:text-sm text-white/75">{activeOption.tagline}</p>
          </div>

          <div
            role="tablist"
            aria-label="Shop by gender"
            className="inline-flex items-center p-1 rounded-full bg-[#121216] border border-white/15 self-start md:self-auto"
          >
            {GENDER_OPTIONS.map((opt) => {
              const active = gender === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setGender(opt.id)}
                  className={`px-5 sm:px-7 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-semibold tracking-wider uppercase transition-all duration-200 cursor-pointer ${
                    active
                      ? "bg-white text-black shadow-[0_0_24px_rgba(255,255,255,0.28)]"
                      : "text-white/70 hover:text-white"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Bottom Row: Curated Quick Categories for the Active Gender */}
        <div className="flex items-center justify-between gap-3 pt-1 overflow-x-auto scrollbar-none">
          <div className="flex items-center gap-2">
            {activeOption.highlightCats.map((cat) => (
              <Link
                key={`${gender}-${cat.slug}`}
                href={`/shop?category=${cat.slug}${gender !== "all" ? `&gender=${gender}` : ""}`}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#111115] hover:bg-white hover:text-black border border-white/10 text-[11px] font-medium text-white/85 whitespace-nowrap transition-colors"
              >
                <span>{cat.label}</span>
                <ArrowUpRight className="w-3 h-3 opacity-60" />
              </Link>
            ))}
          </div>

          <Link
            href={gender !== "all" ? `/shop?gender=${gender}` : "/shop"}
            className="text-[11px] font-mono uppercase tracking-[0.18em] text-white/60 hover:text-white whitespace-nowrap shrink-0"
          >
            {matchingCount} Styles Live ↗
          </Link>
        </div>
      </div>
    </section>
  );
}
