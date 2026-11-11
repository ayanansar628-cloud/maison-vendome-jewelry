"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Sparkles, ArrowRight, Filter } from "lucide-react";
import { PRODUCTS } from "@/data/products";
import { ProductCard } from "@/components/product/ProductCard";

type FilterTab = "all" | "haute" | "bestsellers" | "new" | "bridal";

export function CuratedProductGrid() {
  const [activeTab, setActiveTab] = useState<FilterTab>("all");

  const filteredProducts = PRODUCTS.filter((p) => {
    if (activeTab === "haute") return p.isHauteJoaillerie;
    if (activeTab === "bestsellers") return p.isBestseller;
    if (activeTab === "new") return p.isNew;
    if (activeTab === "bridal") return p.category === "bridal";
    return true;
  });

  return (
    <section id="curated-catalog" className="relative w-full py-14 sm:py-20 md:py-24 bg-[#000000] text-white border-t border-white/10">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 md:px-12">
        {/* Header & Tabs */}
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between mb-8 sm:mb-10 gap-6 sm:gap-8">
          <div>
            <div className="flex items-center gap-2 text-[10px] sm:text-[11px] uppercase tracking-[0.24em] sm:tracking-[0.28em] text-[#BFC3C8] mb-2 sm:mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Curated Selection • Direct from Place Vendôme</span>
            </div>
            <h2 className="font-serif text-2xl sm:text-4xl md:text-5xl lg:text-6xl text-white">
              The Fine Jewellery
              <br />
              <span className="italic font-light silver-gradient-text">
                Masterpiece Catalogue.
              </span>
            </h2>
          </div>

          {/* Interactive Filter Tabs */}
          <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto w-full md:w-auto pb-1 md:pb-0 scrollbar-none">
            {[
              { id: "all", label: "All Creations" },
              { id: "haute", label: "Haute Joaillerie" },
              { id: "bestsellers", label: "Bestsellers" },
              { id: "new", label: "Nouveautés" },
              { id: "bridal", label: "Royal Bridal" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as FilterTab)}
                className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-[11px] sm:text-xs font-sans uppercase tracking-wider whitespace-nowrap transition-all duration-300 cursor-pointer ${
                  activeTab === tab.id
                    ? "bg-[#BFC3C8] text-black font-semibold shadow-md"
                    : "bg-white/5 hover:bg-white/10 text-white/70 border border-white/10"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Product Grid: 2 Columns on Mobile, 4 Columns on Desktop */}
        <div className="grid grid-cols-2 gap-3 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredProducts.slice(0, 8).map((product, idx) => (
            <ProductCard
              key={product.id}
              product={product}
              aspectRatio="tall"
              priority={idx < 4}
            />
          ))}
        </div>

        {/* Bottom Call to Action */}
        <div className="mt-16 text-center">
          <Link
            href="/shop"
            className="inline-flex items-center gap-3 px-8 py-4 rounded-full bg-white/10 hover:bg-[#BFC3C8] hover:text-black text-white font-sans text-xs uppercase tracking-[0.22em] font-semibold border border-white/20 transition-all duration-300 shadow-xl group"
          >
            <span>Explore Complete Archive ({PRODUCTS.length} Masterpieces)</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </section>
  );
}

