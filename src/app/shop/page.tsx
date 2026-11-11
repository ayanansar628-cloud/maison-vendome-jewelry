"use client";

import React, { useState, useMemo, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  Sparkles,
  SlidersHorizontal,
  ChevronDown,
  X,
  Search,
  Gem,
} from "lucide-react";
import { Header } from "@/components/navigation/Header";
import { Footer } from "@/components/navigation/Footer";
import { ProductCard } from "@/components/product/ProductCard";
import { PRODUCTS } from "@/data/products";
import { CATEGORIES } from "@/data/categories";
import { CategorySlug, GemstoneType, MetalType } from "@/types";

function ShopContent() {
  const searchParams = useSearchParams();
  const initialCategory = (searchParams.get("category") as CategorySlug) || "all";

  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [selectedMetal, setSelectedMetal] = useState<string>("all");
  const [selectedGemstone, setSelectedGemstone] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("featured");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);

  // Active category details
  const activeCategoryObj = CATEGORIES.find((c) => c.slug === selectedCategory);

  const filteredProducts = useMemo(() => {
    return PRODUCTS.filter((p) => {
      // Category filter
      if (selectedCategory !== "all") {
        if (selectedCategory === "diamonds") {
          if (!p.gemstone.includes("Diamond")) return false;
        } else if (selectedCategory === "gold") {
          if (!p.metal.includes("Gold")) return false;
        } else if (selectedCategory === "new-arrivals") {
          if (!p.isNew) return false;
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
      return 0; // featured
    });
  }, [selectedCategory, selectedMetal, selectedGemstone, sortBy, searchQuery]);

  const metals: MetalType[] = [
    "Platinum 950",
    "18K White Gold",
    "18K Yellow Gold",
    "18K Rose Gold",
  ];

  const gemstones: GemstoneType[] = [
    "D-Flawless Diamond",
    "Colombian Emerald",
    "Ceylon Royal Sapphire",
    "Burmese Pigeon Blood Ruby",
    "South Sea Golden Pearl",
  ];

  return (
    <div className="pt-28 pb-20 max-w-7xl mx-auto px-3 sm:px-6 md:px-12">
      {/* Category Editorial Hero Banner */}
      <div className="relative rounded-3xl overflow-hidden bg-[#0a0a0d] border border-white/10 p-8 md:p-14 mb-12 flex flex-col justify-end min-h-[260px]">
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
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.3em] text-[#BFC3C8] mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>
              {activeCategoryObj ? activeCategoryObj.frenchName : "Haute Joaillerie Archive"}
            </span>
          </div>

          <h1 className="font-serif text-3xl sm:text-5xl md:text-6xl text-white">
            {activeCategoryObj ? activeCategoryObj.name : "The High Jewellery Catalogue"}
          </h1>

          <p className="text-xs sm:text-sm text-white/70 mt-3 font-sans leading-relaxed">
            {activeCategoryObj
              ? activeCategoryObj.description
              : "Discover master creations set with certified D-Flawless diamonds, rare Colombian emeralds, and unheated Ceylon sapphires sculpted at 12 Place Vendôme, Paris."}
          </p>
        </div>
      </div>

      {/* Filter and Sorting Controls Bar */}
      <div className="sticky top-20 z-30 bg-[#000000]/90 backdrop-blur-xl border-y border-white/10 py-4 mb-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Category Quick Pills */}
          <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-1 md:pb-0 scrollbar-none">
            <button
              onClick={() => setSelectedCategory("all")}
              className={`px-3.5 py-1.5 rounded-full text-xs font-sans whitespace-nowrap transition-all ${
                selectedCategory === "all"
                  ? "bg-[#BFC3C8] text-black font-semibold"
                  : "bg-white/5 hover:bg-white/10 text-white/70 border border-white/10"
              }`}
            >
              All Creations ({PRODUCTS.length})
            </button>
            {CATEGORIES.map((cat) => (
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
          <div className="flex items-center justify-between w-full md:w-auto gap-4">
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
                <option value="featured">Featured Masterpieces</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="newest">Latest Atelier Releases</option>
              </select>
            </div>
          </div>
        </div>

        {/* Extended Filter Tray */}
        {isFilterDrawerOpen && (
          <div className="mt-4 pt-4 border-t border-white/10 grid grid-cols-1 sm:grid-cols-3 gap-6 bg-[#0a0a0d] p-4 rounded-xl">
            {/* Metal Filter */}
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-[#BFC3C8] mb-2 font-medium">
                Precious Metal
              </label>
              <select
                value={selectedMetal}
                onChange={(e) => setSelectedMetal(e.target.value)}
                className="w-full bg-[#121217] border border-white/15 rounded px-3 py-1.5 text-xs text-white focus:border-[#BFC3C8] focus:outline-none"
              >
                <option value="all">All Metals</option>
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
                Rare Gemstone
              </label>
              <select
                value={selectedGemstone}
                onChange={(e) => setSelectedGemstone(e.target.value)}
                className="w-full bg-[#121217] border border-white/15 rounded px-3 py-1.5 text-xs text-white focus:border-[#BFC3C8] focus:outline-none"
              >
                <option value="all">All Gemstones</option>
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
                  placeholder="Filter by name, carat, cut..."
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
        <div className="py-24 text-center space-y-4">
          <Gem className="w-12 h-12 text-[#BFC3C8]/50 mx-auto" />
          <h3 className="font-serif text-2xl text-white">No creations match these criteria</h3>
          <p className="text-xs text-white/50 max-w-sm mx-auto">
            Try adjusting your filters or request a bespoke commission through our Place Vendôme concierge.
          </p>
          <button
            onClick={() => {
              setSelectedCategory("all");
              setSelectedMetal("all");
              setSelectedGemstone("all");
              setSearchQuery("");
            }}
            className="px-6 py-2.5 rounded-full bg-[#BFC3C8] text-black text-xs font-semibold uppercase tracking-wider hover:bg-white transition-colors"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} aspectRatio="tall" />
          ))}
        </div>
      )}
    </div>
  );
}

export default function ShopPage() {
  return (
    <main className="min-h-screen bg-[#000000] text-white">
      <Header />
      <Suspense fallback={<div className="min-h-screen pt-32 text-center text-white/50 font-serif">Loading Haute Joaillerie Catalogue...</div>}>
        <ShopContent />
      </Suspense>
      <Footer />
    </main>
  );
}

