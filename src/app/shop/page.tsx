"use client";

import React, { useState, useMemo, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  SlidersHorizontal,
  ChevronDown,
  X,
  Search,
  Gem,
} from "lucide-react";
import { Header } from "@/components/navigation/Header";
import { Footer } from "@/components/navigation/Footer";
import { ProductCard } from "@/components/product/ProductCard";
import { useCart } from "@/context/CartContext";
import { useGender, GenderFilter } from "@/context/GenderContext";
import { getFemalePriorityScore } from "@/lib/genderSort";
import { CategorySlug, GemstoneType, MetalType } from "@/types";

function ShopContent() {
  const searchParams = useSearchParams();
  const catParam = searchParams.get("category");
  const genderParam = searchParams.get("gender");
  const { liveProducts, liveCategories } = useCart();
  const { gender, setGender } = useGender();

  const [selectedCategory, setSelectedCategory] = useState<string>(catParam || "all");
  const [selectedMetal, setSelectedMetal] = useState<string>("all");
  const [selectedGemstone, setSelectedGemstone] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("featured");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);
  const [isMobileSortSheetOpen, setIsMobileSortSheetOpen] = useState(false);

  React.useEffect(() => {
    setSelectedCategory(catParam || "all");
  }, [catParam]);

  React.useEffect(() => {
    if (genderParam === "male" || genderParam === "female" || genderParam === "all") {
      setGender(genderParam);
    }
  }, [genderParam, setGender]);

  React.useEffect(() => {
    if (!isMobileSortSheetOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isMobileSortSheetOpen]);

  // Active category details
  const activeCategoryObj = liveCategories.find((c) => c.slug === selectedCategory);

  const filteredProducts = useMemo(() => {
    return liveProducts.filter((p) => {
      // Gender filter
      if (gender !== "all") {
        const g = (p.gender || "unisex").toLowerCase();
        if (g !== gender && g !== "unisex") return false;
      }

      // Category filter
      if (selectedCategory !== "all") {
        if (selectedCategory === "pendents-chains") {
          if (p.category !== "pendents-chains" && p.category !== "necklaces") return false;
        } else if (selectedCategory === "bracelet") {
          if (p.category !== "bracelet" && p.category !== "bracelets" && p.category !== "bangles") return false;
        } else if (selectedCategory === "ear-accessories") {
          if (p.category !== "ear-accessories" && p.category !== "earrings") return false;
        } else if (selectedCategory === "exclusive") {
          if (p.category !== "exclusive" && p.category !== "bridal") return false;
        } else if (p.category !== selectedCategory) {
          return false;
        }
      }

      // Metal filter
      if (selectedMetal !== "all" && p.metal !== selectedMetal) {
        return false;
      }

      // Gemstone filter
      if (selectedGemstone !== "all" && p.gemstone !== selectedGemstone) {
        return false;
      }

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matches =
          p.name.toLowerCase().includes(q) ||
          p.collection.toLowerCase().includes(q) ||
          p.gemstone.toLowerCase().includes(q) ||
          p.metal.toLowerCase().includes(q);
        if (!matches) return false;
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === "price-low") return a.price - b.price;
      if (sortBy === "price-high") return b.price - a.price;
      if (sortBy === "newest") return (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0);
      if (sortBy === "rating") return (b.rating || 5) - (a.rating || 5);
      if (gender === "female") {
        const diff = getFemalePriorityScore(b) - getFemalePriorityScore(a);
        if (diff !== 0) return diff;
      }
      return 0; // featured
    });
  }, [liveProducts, gender, selectedCategory, selectedMetal, selectedGemstone, sortBy, searchQuery]);

  const metals: MetalType[] = [
    "316L Stainless Steel",
    "Anti-Tarnish Alloy",
    "Mirror Chrome Finish",
    "Obsidian Gunmetal Alloy",
    "Champagne-Tone Plated Alloy",
  ];

  const gemstones: GemstoneType[] = [
    "Faceted Cubic Zirconia",
    "Crimson Crystal Stone",
    "Deep Forest Crystal",
    "Deep Cobalt Crystal",
    "Sculpted Metal (Unset)",
  ];

  return (
    <div className="pt-28 pb-20 max-w-7xl mx-auto px-3 sm:px-6 md:px-12">
      {/* Category Editorial Hero Banner */}
      <div className="relative rounded-3xl overflow-hidden bg-[#0a0a0d] border border-white/10 p-5 sm:p-8 md:p-14 mb-8 md:mb-12 flex flex-col justify-end min-h-[180px] md:min-h-[260px]">
        {activeCategoryObj?.image && (
          <Image
            src={activeCategoryObj.image}
            alt={activeCategoryObj.name}
            fill
            priority
            className="object-cover object-center filter brightness-50 opacity-40"
            sizes="100vw"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent" />

        <div className="relative z-10 max-w-2xl">
          <div className="flex items-center text-[10px] uppercase tracking-[0.3em] text-[#BFC3C8] mb-1.5 sm:mb-2">
            <span>
              {activeCategoryObj ? activeCategoryObj.frenchName : "BRUIN Full Catalogue"}
            </span>
          </div>

          <h1 className="font-serif text-2xl sm:text-4xl md:text-6xl text-white">
            {activeCategoryObj
              ? activeCategoryObj.name
              : gender === "male"
                ? "BRUIN Men's Edit"
                : gender === "female"
                  ? "BRUIN Women's Edit"
                  : "BRUIN Signature Catalogue"}
          </h1>

          <p className="text-xs sm:text-sm text-white/70 mt-2 sm:mt-3 font-sans leading-relaxed line-clamp-2 sm:line-clamp-none">
            {activeCategoryObj
              ? activeCategoryObj.description
              : "Explore anti-tarnish 316L stainless steel rings, layered pendant chains, cuffs, and everyday crystal accessories crafted by BRUIN."}
          </p>

          {/* Top Male / Female Toggle */}
          <div className="mt-4 inline-flex items-center p-1 rounded-full bg-black/70 border border-white/15 backdrop-blur-md">
            {(["all", "male", "female"] as GenderFilter[]).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGender(g)}
                className={`px-4 py-1.5 rounded-full text-[11px] font-semibold uppercase tracking-wider transition-all cursor-pointer ${
                  gender === g
                    ? "bg-white text-black shadow-md"
                    : "text-white/70 hover:text-white"
                }`}
              >
                {g === "all" ? "All" : g === "male" ? "Male" : "Female"}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Filter and Sorting Controls Bar (Non-sticky on mobile so scrolling never traps the bar) */}
      <div className="md:sticky md:top-20 z-30 bg-[#000000]/95 backdrop-blur-xl border-y border-white/10 py-3 sm:py-4 mb-6 sm:mb-8">
        {/* DESKTOP CONTROLS BAR (>= md) - STRICTLY UNCHANGED */}
        <div className="hidden md:flex flex-row items-center justify-between gap-4">
          {/* Category Quick Pills */}
          <div className="flex items-center gap-2 overflow-x-auto w-auto scrollbar-none">
            <button
              onClick={() => setSelectedCategory("all")}
              className={`px-3.5 py-1.5 rounded-full text-xs font-sans whitespace-nowrap transition-all ${
                selectedCategory === "all"
                  ? "bg-[#BFC3C8] text-black font-semibold"
                  : "bg-white/5 hover:bg-white/10 text-white/70 border border-white/10"
              }`}
            >
              All ({liveProducts.filter((p) => gender === "all" || (p.gender || "unisex") === gender || (p.gender || "unisex") === "unisex").length})
            </button>
            {liveCategories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.slug)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-sans whitespace-nowrap transition-all ${
                  selectedCategory === cat.slug
                    ? "bg-[#BFC3C8] text-black font-semibold"
                    : "bg-white/5 hover:bg-white/10 text-white/70 border border-white/10"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {/* Right Controls: Filters & Sort */}
          <div className="flex items-center justify-between w-auto gap-4">
            {/* Filter Toggle */}
            <button
              onClick={() => setIsFilterDrawerOpen(!isFilterDrawerOpen)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-xs text-white transition-colors"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#BFC3C8]" />
              <span>Filter Attributes</span>
            </button>

            {/* Sort Select */}
            <div className="flex items-center gap-2 text-xs text-white/60">
              <span>Sort:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-[#0e0e12] border border-white/15 rounded-lg px-3 py-1.5 text-xs text-white focus:border-[#BFC3C8] focus:outline-none"
              >
                <option value="featured">Featured Pieces</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="newest">Latest Drops</option>
                <option value="rating">Best Rated</option>
              </select>
            </div>
          </div>
        </div>

        {/* MOBILE CONTROLS BAR (< md) - SINGLE CLEAN CATEGORY ROW + SORT & FILTER */}
        <div className="block md:hidden space-y-2.5">
          {/* Swipeable Category Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none px-1">
            <button
              onClick={() => setSelectedCategory("all")}
              className={`px-3 py-1.5 rounded-full text-xs font-sans whitespace-nowrap transition-all ${
                selectedCategory === "all"
                  ? "bg-white text-black font-semibold shadow-md"
                  : "bg-white/5 text-white/70 border border-white/10"
              }`}
            >
              All ({liveProducts.filter((p) => gender === "all" || (p.gender || "unisex") === gender || (p.gender || "unisex") === "unisex").length})
            </button>
            {liveCategories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.slug)}
                className={`px-3 py-1.5 rounded-full text-xs font-sans whitespace-nowrap transition-all ${
                  selectedCategory === cat.slug
                    ? "bg-white text-black font-semibold shadow-md"
                    : "bg-white/5 text-white/70 border border-white/10"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {/* Utility Row: Item Count on Left, Sort & Filter Button on Top-Right */}
          <div className="flex items-center justify-between px-1 pt-1.5 border-t border-white/10">
            <span className="text-xs font-mono text-white/60">
              {filteredProducts.length} Creations Found
            </span>

            {/* Mobile SORT & FILTER Button (Positioned in Top-Right as requested!) */}
            <button
              onClick={() => setIsMobileSortSheetOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-mono text-white active:scale-95 transition-all shadow-sm"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#BFC3C8]" />
              <span className="font-medium">Sort & Filter</span>
              {(sortBy !== "featured" || selectedMetal !== "all" || selectedGemstone !== "all") && (
                <span className="w-1.5 h-1.5 rounded-full bg-[#BFC3C8]" />
              )}
            </button>
          </div>
        </div>

        {/* Extended Filter Tray (Desktop) */}
        {isFilterDrawerOpen && (
          <div className="mt-4 pt-4 border-t border-white/10 grid grid-cols-1 sm:grid-cols-3 gap-6 bg-[#0a0a0d] p-4 rounded-xl">
            {/* Metal Filter */}
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-[#BFC3C8] mb-2 font-medium">
                Material & Finish
              </label>
              <select
                value={selectedMetal}
                onChange={(e) => setSelectedMetal(e.target.value)}
                className="w-full bg-[#121217] border border-white/15 rounded px-3 py-1.5 text-xs text-white focus:border-[#BFC3C8] focus:outline-none"
              >
                <option value="all">All Finishes</option>
                {metals.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            {/* Gemstone Filter */}
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-[#BFC3C8] mb-2 font-medium">
                Stone & Accent
              </label>
              <select
                value={selectedGemstone}
                onChange={(e) => setSelectedGemstone(e.target.value)}
                className="w-full bg-[#121217] border border-white/15 rounded px-3 py-1.5 text-xs text-white focus:border-[#BFC3C8] focus:outline-none"
              >
                <option value="all">All Accents</option>
                {gemstones.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>

            {/* Keyword Search */}
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-[#BFC3C8] mb-2 font-medium">
                Keywords
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by name, finish, or style..."
                  className="w-full bg-[#121217] border border-white/15 rounded px-3 py-1.5 text-xs text-white placeholder-white/30 focus:border-[#BFC3C8] focus:outline-none"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-white/50 hover:text-white"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Product Results */}
      {filteredProducts.length === 0 ? (
        <div className="py-20 px-4 text-center space-y-4 rounded-3xl bg-[#0a0a0e] border border-white/10">
          <div className="w-12 h-12 rounded-full bg-white/5 border border-white/15 flex items-center justify-center mx-auto">
            <Gem className="w-5 h-5 text-[#BFC3C8]" />
          </div>
          <span className="inline-block px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[10px] font-mono uppercase tracking-[0.25em] text-[#BFC3C8]">
            Coming Soon
          </span>
          <h3 className="font-serif text-2xl sm:text-3xl text-white">
            {activeCategoryObj ? `${activeCategoryObj.name} — Coming Soon` : "New Drop Coming Soon"}
          </h3>
          <p className="text-xs sm:text-sm text-white/60 max-w-md mx-auto leading-relaxed">
            {selectedMetal !== "all" || selectedGemstone !== "all" || searchQuery.trim()
              ? "Try clearing your active filters or explore our live collections below."
              : "Fresh BRUIN styles in this category are launching very soon. Meanwhile, explore our live rings, chains, earwear, keychains & exclusive drops."}
          </p>
          <button
            onClick={() => {
              setGender("all");
              setSelectedCategory("all");
              setSelectedMetal("all");
              setSelectedGemstone("all");
              setSearchQuery("");
            }}
            className="px-6 py-2.5 rounded-full bg-white text-black text-xs font-semibold uppercase tracking-wider hover:bg-[#BFC3C8] transition-colors cursor-pointer"
          >
            Browse All Live Pieces
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} aspectRatio="tall" />
          ))}
        </div>
      )}

      {/* MOBILE SORT & FILTER TOP SHEET (< md) — Opens at the TOP so zero scrolling needed */}
      {isMobileSortSheetOpen && (
        <div
          onClick={() => setIsMobileSortSheetOpen(false)}
          className="fixed inset-0 z-50 flex items-start justify-center pt-16 px-3 md:hidden bg-black/80 backdrop-blur-md animate-in fade-in duration-200 overscroll-none"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-h-[82vh] overflow-y-auto overscroll-contain bg-[#0d0d12] border border-white/20 rounded-2xl p-4 sm:p-5 space-y-4 shadow-2xl animate-in slide-in-from-top duration-200"
          >
            {/* Top Header + Instant Apply / Reset */}
            <div className="sticky top-0 z-10 -mx-4 px-4 pb-3 pt-1 bg-[#0d0d12] border-b border-white/10 flex items-center justify-between gap-2">
              <h3 className="font-serif text-lg text-white">Sort &amp; Filter</h3>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    setSortBy("featured");
                    setSelectedMetal("all");
                    setSelectedGemstone("all");
                    setSelectedCategory("all");
                    setIsMobileSortSheetOpen(false);
                  }}
                  className="px-3 py-1.5 rounded-full bg-white/5 border border-white/15 text-[11px] text-white/80 font-medium"
                >
                  Reset
                </button>
                <button
                  onClick={() => setIsMobileSortSheetOpen(false)}
                  className="px-3.5 py-1.5 rounded-full bg-white text-black text-[11px] font-semibold"
                >
                  Apply
                </button>
                <button
                  onClick={() => setIsMobileSortSheetOpen(false)}
                  className="p-1.5 rounded-full bg-white/10 text-white/70 hover:text-white"
                  aria-label="Close Sort and Filter"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* 1. Sort Options */}
            <div className="space-y-2">
              <span className="text-[10px] font-mono uppercase tracking-widest text-[#BFC3C8]">
                Sort By
              </span>
              <div className="grid grid-cols-1 gap-1.5">
                {[
                  { value: "featured", label: "Recommended" },
                  { value: "newest", label: "Newest First" },
                  { value: "price-low", label: "Price: Low to High" },
                  { value: "price-high", label: "Price: High to Low" },
                  { value: "rating", label: "Best Rated" },
                ].map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => setSortBy(opt.value)}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs flex items-center justify-between transition-colors ${
                      sortBy === opt.value
                        ? "bg-white text-black font-semibold"
                        : "bg-white/5 text-white/80 hover:bg-white/10"
                    }`}
                  >
                    <span>{opt.label}</span>
                    {sortBy === opt.value && <span className="w-2 h-2 rounded-full bg-black" />}
                  </button>
                ))}
              </div>
            </div>

            {/* 2. Metal Filter */}
            <div className="space-y-2">
              <span className="text-[10px] font-mono uppercase tracking-widest text-[#BFC3C8]">
                Material & Finish
              </span>
              <div className="flex flex-wrap gap-1.5">
                <button
                  onClick={() => setSelectedMetal("all")}
                  className={`px-3 py-1.5 rounded-lg text-xs transition-colors ${
                    selectedMetal === "all"
                      ? "bg-white text-black font-semibold"
                      : "bg-white/5 text-white/70 border border-white/10"
                  }`}
                >
                  All Finishes
                </button>
                {metals.map((m) => (
                  <button
                    key={m}
                    onClick={() => setSelectedMetal(m)}
                    className={`px-3 py-1.5 rounded-lg text-xs transition-colors ${
                      selectedMetal === m
                        ? "bg-white text-black font-semibold"
                        : "bg-white/5 text-white/70 border border-white/10"
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            {/* 3. Gemstone Filter */}
            <div className="space-y-2">
              <span className="text-[10px] font-mono uppercase tracking-widest text-[#BFC3C8]">
                Stone & Accent
              </span>
              <div className="flex flex-wrap gap-1.5">
                <button
                  onClick={() => setSelectedGemstone("all")}
                  className={`px-3 py-1.5 rounded-lg text-xs transition-colors ${
                    selectedGemstone === "all"
                      ? "bg-white text-black font-semibold"
                      : "bg-white/5 text-white/70 border border-white/10"
                  }`}
                >
                  All Accents
                </button>
                {gemstones.map((g) => (
                  <button
                    key={g}
                    onClick={() => setSelectedGemstone(g)}
                    className={`px-3 py-1.5 rounded-lg text-xs transition-colors ${
                      selectedGemstone === g
                        ? "bg-white text-black font-semibold"
                        : "bg-white/5 text-white/70 border border-white/10"
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            {/* Actions: Reset & Apply */}
            <div className="flex items-center gap-3 pt-2 border-t border-white/10">
              <button
                onClick={() => {
                  setSortBy("featured");
                  setSelectedMetal("all");
                  setSelectedGemstone("all");
                  setSelectedCategory("all");
                  setIsMobileSortSheetOpen(false);
                }}
                className="flex-1 py-3 rounded-full bg-white/5 hover:bg-white/10 border border-white/20 text-white font-medium text-xs uppercase tracking-wider text-center"
              >
                Reset All
              </button>
              <button
                onClick={() => setIsMobileSortSheetOpen(false)}
                className="flex-1 py-3 rounded-full bg-white text-black font-semibold text-xs uppercase tracking-wider text-center shadow-lg active:scale-95"
              >
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ShopInstantSkeleton() {
  return (
    <div className="pt-28 pb-20 max-w-7xl mx-auto px-3 sm:px-6 md:px-12 space-y-8">
      <div className="rounded-3xl bg-[#0a0a0d] border border-white/10 min-h-[180px] md:min-h-[240px] animate-pulse" />
      <div className="grid grid-cols-2 gap-3 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="space-y-2.5">
            <div className="aspect-4/5 rounded-2xl bg-[#111116] animate-pulse border border-white/10" />
            <div className="h-3 w-2/3 rounded bg-white/10 animate-pulse" />
            <div className="h-3 w-1/3 rounded bg-white/10 animate-pulse" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ShopPage() {
  return (
    <main className="min-h-screen bg-[#000000] text-white">
      <Header />
      <Suspense fallback={<ShopInstantSkeleton />}>
        <ShopContent />
      </Suspense>
      <Footer />
    </main>
  );
}

