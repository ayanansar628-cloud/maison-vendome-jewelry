"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useGender } from "@/context/GenderContext";
import { sortProductsForGender } from "@/lib/genderSort";
import { ProductCard } from "@/components/product/ProductCard";

export function BestSellersSection() {
  const { liveProducts } = useCart();
  const { gender, matchesGender } = useGender();
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const genderScoped = sortProductsForGender(
    liveProducts.filter((p) => matchesGender(p.gender)),
    gender
  );
  const bestSellers = genderScoped.filter((p) => p.isBestseller || p.isHauteJoaillerie).slice(0, 12);
  const displayProducts = bestSellers.length > 0 ? bestSellers : genderScoped.slice(0, 12);

  const scrollLeft = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({ left: -340, behavior: "smooth" });
    }
  };

  const scrollRight = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({ left: 340, behavior: "smooth" });
    }
  };

  return (
    <section className="relative w-full py-12 sm:py-16 bg-[#000000] text-white overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        {/* Section Header (Spoiled Duckie Best Sellers Header) */}
        <div className="flex items-end justify-between mb-8 sm:mb-10">
          <div>
            <h2 className="font-serif text-3xl sm:text-5xl md:text-6xl text-white tracking-tight">
              Best sellers
            </h2>
          </div>

          <div className="flex items-center gap-4">
            <Link
              href={gender !== "all" ? `/shop?sort=bestsellers&gender=${gender}` : "/shop?sort=bestsellers"}
              className="text-xs uppercase tracking-[0.16em] text-white/70 hover:text-white underline underline-offset-4 transition-colors font-medium hidden sm:inline-block"
            >
              Shop the favourites ↗
            </Link>

            {/* Circular Carousel Controls */}
            <div className="flex items-center gap-2">
              <button
                onClick={scrollLeft}
                aria-label="Scroll left"
                className="w-9 h-9 rounded-full bg-[#161616] hover:bg-[#252525] border border-white/10 text-white/80 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={scrollRight}
                aria-label="Scroll right"
                className="w-9 h-9 rounded-full bg-[#161616] hover:bg-[#252525] border border-white/10 text-white/80 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Responsive Horizontal Carousel with Snap Scrolling */}
        <div
          ref={scrollContainerRef}
          className="flex items-stretch gap-3.5 sm:gap-6 overflow-x-auto scrollbar-none pb-4 snap-x snap-mandatory scroll-smooth"
        >
          {displayProducts.map((product, idx) => (
            <div
              key={product.id}
              className="w-[200px] sm:w-[250px] md:w-[280px] shrink-0 snap-start flex flex-col"
            >
              <ProductCard
                product={product}
                aspectRatio="tall"
                priority={idx < 4}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

