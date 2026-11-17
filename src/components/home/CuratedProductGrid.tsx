"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useCart } from "@/context/CartContext";
import { ProductCard } from "@/components/product/ProductCard";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

type FilterTab =
  | "all"
  | "rings"
  | "necklaces"
  | "earrings"
  | "bracelets"
  | "bestsellers"
  | "haute";

export function CuratedProductGrid() {
  const [activeTab, setActiveTab] = useState<FilterTab>("all");
  const { liveProducts } = useCart();

  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  const filteredProducts = liveProducts.filter((p) => {
    if (activeTab === "rings") return p.category === "rings";
    if (activeTab === "necklaces") return p.category === "necklaces";
    if (activeTab === "earrings") return p.category === "earrings";
    if (activeTab === "bracelets") return p.category === "bracelets";
    if (activeTab === "haute") return p.isHauteJoaillerie;
    if (activeTab === "bestsellers") return p.isBestseller;
    return true;
  });

  useEffect(() => {
    if (typeof window === "undefined") return;

    const isMobile = window.innerWidth < 768;
    const offset = isMobile ? 50 : 120;

    const ctx = gsap.context(() => {
      // 1. Header scrub from left
      if (headerRef.current) {
        gsap.fromTo(
          headerRef.current,
          { x: -offset, opacity: 0.15 },
          {
            x: 0,
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: headerRef.current,
              start: "top 85%",
              end: "top 55%",
              scrub: 0.8,
            },
          }
        );
      }

      // 2. Product cards staggered scrub elevation
      if (gridRef.current) {
        const cards = gridRef.current.children;
        gsap.fromTo(
          cards,
          { y: 60, opacity: 0.25 },
          {
            y: 0,
            opacity: 1,
            stagger: 0.05,
            ease: "none",
            scrollTrigger: {
              trigger: gridRef.current,
              start: "top 85%",
              end: "top 45%",
              scrub: 0.8,
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [activeTab]);

  return (
    <section ref={sectionRef} id="curated-catalog" className="relative w-full py-12 sm:py-20 md:py-24 bg-[#000000] text-white border-t border-white/10 overflow-hidden">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 md:px-12">
        {/* Header & Tabs (Scrubbed from Left) */}
        <div ref={headerRef} className="flex flex-col md:flex-row items-start md:items-end justify-between mb-8 sm:mb-10 gap-6 sm:gap-8 will-change-transform">
          <div>
            <div className="flex items-center text-[10px] sm:text-[11px] uppercase tracking-[0.24em] sm:tracking-[0.28em] text-[#BFC3C8] mb-2 sm:mb-3">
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

          {/* Interactive Filter Pills (Spoiled Duckie High-Contrast Style) */}
          <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto w-full md:w-auto pb-1 md:pb-0 scrollbar-none">
            {[
              { id: "all", label: "All Pieces" },
              { id: "rings", label: "Rings" },
              { id: "necklaces", label: "Necklaces" },
              { id: "earrings", label: "Earrings" },
              { id: "bracelets", label: "Bracelets" },
              { id: "bestsellers", label: "Bestsellers" },
              { id: "haute", label: "Haute Joaillerie" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as FilterTab)}
                className={`px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-full text-[11px] sm:text-xs font-sans uppercase tracking-wider whitespace-nowrap transition-all duration-300 cursor-pointer active:scale-95 ${
                  activeTab === tab.id
                    ? "bg-white text-black font-semibold shadow-[0_0_20px_rgba(255,255,255,0.4)]"
                    : "bg-white/5 hover:bg-white/10 text-white/70 border border-white/10 hover:border-white/20"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Product Grid: 2 Columns on Mobile, 4 Columns on Desktop */}
        <div ref={gridRef} className="grid grid-cols-2 gap-3 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 will-change-transform">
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
        <div className="mt-10 sm:mt-16 text-center">
          <Link
            href="/shop"
            prefetch={true}
            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 sm:px-8 sm:py-4 rounded-full bg-white hover:bg-[#BFC3C8] text-black font-semibold text-[11px] sm:text-xs uppercase tracking-[0.18em] sm:tracking-[0.22em] transition-all shadow-[0_10px_30px_rgba(255,255,255,0.2)] active:scale-95"
          >
            <span>Explore Entire 240+ Creation Vault</span>
            <ArrowRight className="w-4 h-4 text-black" />
          </Link>
        </div>
      </div>
    </section>
  );
}
