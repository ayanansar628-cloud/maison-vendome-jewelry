"use client";

import React, { useRef, useMemo } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useGender } from "@/context/GenderContext";
import { getFemalePriorityScore } from "@/lib/genderSort";
import { ProductCard } from "@/components/product/ProductCard";

export function NewArrivalsSection() {
  const { liveProducts } = useCart();
  const { gender, matchesGender } = useGender();
  const scrollRef = useRef<HTMLDivElement>(null);

  const newProducts = useMemo(() => {
    const scoped = liveProducts.filter((p) => matchesGender(p.gender));
    const sorted = [...scoped].sort((a, b) => {
      if (gender === "female") {
        const gDiff = getFemalePriorityScore(b) - getFemalePriorityScore(a);
        if (gDiff !== 0) return gDiff;
      }
      const aDec23 = a.id.startsWith("mv-custom-bruin-") && Number(a.id.split("-").pop() || 0) >= 65 ? 1 : 0;
      const bDec23 = b.id.startsWith("mv-custom-bruin-") && Number(b.id.split("-").pop() || 0) >= 65 ? 1 : 0;
      if (aDec23 !== bDec23) return bDec23 - aDec23;
      return (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0);
    });
    return sorted.slice(0, 10);
  }, [liveProducts, gender, matchesGender]);

  const scrollLeft = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: -340, behavior: "smooth" });
    }
  };

  const scrollRight = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: 340, behavior: "smooth" });
    }
  };

  return (
    <section className="lazy-section relative w-full py-12 sm:py-16 bg-[#000000] text-white border-t border-white/10 overflow-hidden select-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        {/* Header */}
        <div className="flex items-end justify-between mb-8 sm:mb-10">
          <div>
            <h2 className="font-serif text-3xl sm:text-5xl md:text-6xl text-white tracking-tight">
              New arrivals
            </h2>
          </div>

          <div className="flex items-center gap-4">
            <Link
              href="/shop?sort=newest"
              className="text-xs uppercase tracking-[0.16em] text-white/70 hover:text-white underline underline-offset-4 transition-colors font-medium hidden sm:inline-block"
            >
              See what&apos;s new ↗
            </Link>

            <div className="flex items-center gap-2">
              <button
                onClick={scrollLeft}
                aria-label="Scroll left"
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#161616] hover:bg-[#252525] border border-white/10 text-white/80 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={scrollRight}
                aria-label="Scroll right"
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#161616] hover:bg-[#252525] border border-white/10 text-white/80 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Responsive Horizontal Carousel with Snap Scrolling */}
        <div
          ref={scrollRef}
          className="flex items-stretch gap-3.5 sm:gap-6 overflow-x-auto scrollbar-none pb-4 snap-x snap-mandatory scroll-smooth"
        >
          {newProducts.map((product) => (
            <div
              key={product.id}
              className="w-[200px] sm:w-[250px] md:w-[280px] shrink-0 snap-start flex flex-col"
            >
              <ProductCard
                product={product}
                aspectRatio="tall"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
