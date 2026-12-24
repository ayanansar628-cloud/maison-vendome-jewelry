"use client";

import React, { useRef, useMemo } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useGender } from "@/context/GenderContext";
import { sortProductsForGender } from "@/lib/genderSort";
import { ProductCard } from "@/components/product/ProductCard";

function CategoryCarousel({
  title,
  subtitle,
  href,
  ctaLabel,
  categorySlug,
}: {
  title: string;
  subtitle: string;
  href: string;
  ctaLabel: string;
  categorySlug: string;
}) {
  const { liveProducts } = useCart();
  const { gender, matchesGender } = useGender();
  const scrollRef = useRef<HTMLDivElement>(null);

  const items = useMemo(() => {
    const filtered = liveProducts.filter((p) => p.category === categorySlug && matchesGender(p.gender));
    return sortProductsForGender(filtered, gender).slice(0, 10);
  }, [liveProducts, categorySlug, gender, matchesGender]);

  if (items.length === 0) return null;

  const targetHref =
    gender !== "all" ? `${href}${href.includes("?") ? "&" : "?"}gender=${gender}` : href;

  const scrollLeft = () => {
    scrollRef.current?.scrollBy({ left: -340, behavior: "smooth" });
  };

  const scrollRight = () => {
    scrollRef.current?.scrollBy({ left: 340, behavior: "smooth" });
  };

  return (
    <section className="lazy-section relative w-full py-12 sm:py-16 bg-[#000000] text-white border-t border-white/10 overflow-hidden select-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="flex items-end justify-between mb-8 sm:mb-10">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-[0.28em] text-[#BFC3C8] block mb-1.5">
              {subtitle}
            </span>
            <h2 className="font-serif text-3xl sm:text-5xl md:text-6xl text-white tracking-tight">
              {title}
            </h2>
          </div>

          <div className="flex items-center gap-4">
            <Link
              href={targetHref}
              className="text-xs uppercase tracking-[0.16em] text-white/70 hover:text-white underline underline-offset-4 transition-colors font-medium hidden sm:inline-block"
            >
              {ctaLabel} ↗
            </Link>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={scrollLeft}
                aria-label={`Scroll ${title} left`}
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#161616] hover:bg-[#252525] border border-white/10 text-white/80 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={scrollRight}
                aria-label={`Scroll ${title} right`}
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#161616] hover:bg-[#252525] border border-white/10 text-white/80 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <div
          ref={scrollRef}
          className="flex items-stretch gap-3.5 sm:gap-6 overflow-x-auto scrollbar-none pb-4 snap-x snap-mandatory scroll-smooth"
        >
          {items.map((product) => (
            <div
              key={product.id}
              className="w-[200px] sm:w-[250px] md:w-[280px] shrink-0 snap-start flex flex-col"
            >
              <ProductCard product={product} aspectRatio="tall" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function CuratedDropsSection() {
  return (
    <>
      <CategoryCarousel
        title="Ear Accessories"
        subtitle="CUFFS, HOOPS, BOWS & DROPS"
        href="/shop?category=ear-accessories"
        ctaLabel="View all earwear"
        categorySlug="ear-accessories"
      />
      <CategoryCarousel
        title="Bracelets & Stacks"
        subtitle="BRUIN WRISTWEAR • CORDS & LINKS"
        href="/shop?category=bracelet"
        ctaLabel="View all bracelets"
        categorySlug="bracelet"
      />
      <CategoryCarousel
        title="Pendents & Chains"
        subtitle="BRUIN SIGNATURE • CHAINS"
        href="/shop?category=pendents-chains"
        ctaLabel="View all chains"
        categorySlug="pendents-chains"
      />
      <CategoryCarousel
        title="Signature Rings"
        subtitle="BRUIN HEAVYWEAR & MINIMAL RINGS"
        href="/shop?category=rings"
        ctaLabel="View all rings"
        categorySlug="rings"
      />
      <CategoryCarousel
        title="Exclusive Drops"
        subtitle="EYEWEAR FRAMES & DENIM BELT CHAINS"
        href="/shop?category=exclusive"
        ctaLabel="View exclusive drops"
        categorySlug="exclusive"
      />
      <CategoryCarousel
        title="Keychains"
        subtitle="CARABINERS & EVERYDAY CARRY • ₹150"
        href="/shop?category=keychains"
        ctaLabel="View all keychains"
        categorySlug="keychains"
      />
      <CategoryCarousel
        title="Wired Earphones"
        subtitle="CHROME AUDIO CARRY"
        href="/shop?category=earphones"
        ctaLabel="View all earphones"
        categorySlug="earphones"
      />
    </>
  );
}
