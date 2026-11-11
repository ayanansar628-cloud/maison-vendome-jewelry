"use client";

import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ArrowRight, Sparkles, ChevronRight, Eye } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CATEGORIES } from "@/data/categories";
import { PRODUCTS } from "@/data/products";
import { useCurrency } from "@/context/CurrencyContext";
import { useQuickView } from "@/context/QuickViewContext";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export function CategoriesSection() {
  const { formatPrice } = useCurrency();
  const { openQuickView } = useQuickView();

  const [activeCategorySlug, setActiveCategorySlug] = useState<string>("rings");

  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const salonLeftRef = useRef<HTMLDivElement>(null);
  const salonRightRef = useRef<HTMLDivElement>(null);
  const gridContainerRef = useRef<HTMLDivElement>(null);

  const activeCategory =
    CATEGORIES.find((c) => c.slug === activeCategorySlug) || CATEGORIES[2];

  // Filter matching products for active category preview
  const matchingProducts = PRODUCTS.filter((p) => {
    if (activeCategorySlug === "diamonds") {
      return (
        p.gemstone?.toLowerCase().includes("diamond") ||
        p.name.toLowerCase().includes("diamond")
      );
    }
    if (activeCategorySlug === "gold") {
      return (
        p.metal?.toLowerCase().includes("gold") ||
        p.name.toLowerCase().includes("gold")
      );
    }
    return p.category === activeCategorySlug;
  }).slice(0, 4);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const isMobile = window.innerWidth < 768;
    const offset = isMobile ? 50 : 130;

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

      // 2. Salon micro-world: left enters from left, right enters from right
      if (salonLeftRef.current && salonRightRef.current) {
        const salonTrigger = {
          trigger: salonLeftRef.current,
          start: "top 85%",
          end: "center 50%",
          scrub: 0.8,
        };

        gsap.fromTo(
          salonLeftRef.current,
          { x: -offset, opacity: 0.15, scale: 0.95 },
          { x: 0, opacity: 1, scale: 1, ease: "none", scrollTrigger: salonTrigger }
        );

        gsap.fromTo(
          salonRightRef.current,
          { x: offset, opacity: 0.15, scale: 0.95 },
          { x: 0, opacity: 1, scale: 1, ease: "none", scrollTrigger: salonTrigger }
        );
      }

      // 3. Grid tiles staggered scrub
      if (gridContainerRef.current) {
        const cards = gridContainerRef.current.children;
        gsap.fromTo(
          cards,
          { y: 60, opacity: 0.2 },
          {
            y: 0,
            opacity: 1,
            stagger: 0.08,
            ease: "none",
            scrollTrigger: {
              trigger: gridContainerRef.current,
              start: "top 85%",
              end: "top 45%",
              scrub: 0.8,
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="relative w-full py-16 md:py-28 bg-[#000000] text-white border-t border-white/10 overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-1/3 left-0 w-96 h-96 bg-[#BFC3C8]/5 blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
        {/* Section Header (Scrubbed from Left) */}
        <div ref={headerRef} className="flex flex-col md:flex-row items-start md:items-end justify-between mb-10 gap-6 will-change-transform">
          <div>
            <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.28em] text-[#BFC3C8] mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Interactive Haute Joaillerie Salons</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-5xl md:text-6xl text-white">
              The Fine Jewellery
              <br />
              <span className="italic font-light silver-gradient-text">
                Categories & Salons.
              </span>
            </h2>
          </div>
          <p className="text-sm text-white/60 max-w-md font-sans leading-relaxed">
            Step inside our dedicated jewellery salons. Select any discipline to preview its private
            creations, signature centerpieces, and French goldsmithing legacy.
          </p>
        </div>

        {/* 1. INTERACTIVE CATEGORY SELECTOR TABS */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 scrollbar-none border-b border-white/10">
          {CATEGORIES.slice(0, 8).map((cat) => {
            const isActive = activeCategorySlug === cat.slug;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveCategorySlug(cat.slug)}
                onMouseEnter={() => setActiveCategorySlug(cat.slug)}
                className={`px-4 sm:px-5 py-2.5 rounded-full text-xs uppercase tracking-[0.2em] font-medium transition-all duration-300 cursor-pointer shrink-0 flex items-center gap-2 border active:scale-95 ${
                  isActive
                    ? "bg-[#E8E8E8] text-black border-[#E8E8E8] shadow-[0_0_20px_rgba(223,204,164,0.35)] font-semibold"
                    : "bg-white/5 hover:bg-white/10 text-white/70 hover:text-white border-white/10 hover:border-white/20"
                }`}
              >
                <span>{cat.name.split("&")[0].trim()}</span>
                {isActive && (
                  <span className="w-1.5 h-1.5 rounded-full bg-black inline-block animate-ping" />
                )}
              </button>
            );
          })}
        </div>

        {/* 2. ACTIVE SALON MICRO-WORLD (Left meets Right Scroll-Linked Composition) */}
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#0e0e14] via-[#09090d] to-[#050508] border border-white/15 p-6 sm:p-8 md:p-10 mb-16 shadow-[0_20px_60px_rgba(0,0,0,0.85)]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Column: Category Showcase Visual & Editorial Story (Moves from Left) */}
            <div ref={salonLeftRef} className="lg:col-span-5 flex flex-col justify-between h-full will-change-transform">
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <span className="px-3 py-1 rounded-full bg-[#BFC3C8]/15 border border-[#BFC3C8]/40 text-[#E8E8E8] text-[10px] uppercase tracking-widest font-mono">
                    Salon {activeCategory.frenchName}
                  </span>
                  <span className="text-xs font-mono text-white/50">
                    {activeCategory.itemCount} Masterworks
                  </span>
                </div>

                <h3 className="font-serif text-2xl sm:text-4xl text-white mb-2 transition-all">
                  {activeCategory.name}
                </h3>
                <h4 className="text-xs uppercase tracking-[0.22em] text-[#BFC3C8] font-sans font-medium mb-4">
                  {activeCategory.subtitle}
                </h4>
                <p className="text-xs sm:text-sm text-white/70 font-sans leading-relaxed mb-6">
                  {activeCategory.description}
                </p>
              </div>

              {/* Category Showcase Visual */}
              <div className="relative aspect-16/10 rounded-2xl overflow-hidden border border-white/10 group mb-6">
                <Image
                  key={activeCategory.slug}
                  src={activeCategory.image}
                  alt={activeCategory.name}
                  fill
                  className="object-cover object-center filter brightness-95 group-hover:scale-105 transition-transform duration-700 animate-fadeIn"
                  sizes="(max-width: 1024px) 100vw, 450px"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-[11px] font-mono text-white/80">
                  <span>Atelier Vendôme</span>
                  <span className="text-[#E8E8E8]">Certified Natural</span>
                </div>
              </div>

              <Link
                href={`/shop?category=${activeCategory.slug}`}
                prefetch={true}
                className="inline-flex items-center justify-center gap-3 w-full sm:w-auto px-6 py-3.5 rounded-full bg-white text-black hover:bg-[#E8E8E8] transition-all text-xs uppercase tracking-[0.2em] font-semibold group shadow-lg active:scale-95"
              >
                <span>Enter {activeCategory.name} Salon</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>

            {/* Right Column: Live Curated Product Cards belonging to Category (Moves from Right) */}
            <div ref={salonRightRef} className="lg:col-span-7 will-change-transform">
              <div className="flex items-center justify-between mb-4 pb-2 border-b border-white/10">
                <span className="text-xs uppercase tracking-[0.2em] font-medium text-white/80">
                  Featured Salon Masterpieces
                </span>
                <Link
                  href={`/shop?category=${activeCategory.slug}`}
                  prefetch={true}
                  className="text-xs font-mono text-[#BFC3C8] hover:text-white flex items-center gap-1 transition-colors"
                >
                  <span>View All</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {/* Product Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {matchingProducts.map((prod) => (
                  <div
                    key={prod.id}
                    className="group/card relative rounded-2xl bg-black/60 border border-white/10 hover:border-[#BFC3C8]/40 p-4 transition-all duration-300 flex flex-col justify-between"
                  >
                    <div className="relative aspect-square w-full rounded-xl overflow-hidden bg-black/90 mb-3 border border-white/10">
                      <Image
                        key={prod.id}
                        src={prod.primaryImage}
                        alt={prod.name}
                        fill
                        className="object-cover group-hover/card:scale-105 transition-transform duration-500"
                        sizes="(max-width: 640px) 100vw, 300px"
                      />
                      <div className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/70 backdrop-blur-md border border-white/15 text-[9px] uppercase tracking-wider text-[#BFC3C8]">
                        {prod.gemstone || "Haute Joaillerie"}
                      </div>
                    </div>

                    <div>
                      <h4 className="font-serif text-sm text-white line-clamp-1 group-hover/card:text-[#BFC3C8] transition-colors">
                        {prod.name}
                      </h4>
                      <p className="text-[11px] font-mono text-white/60 mt-0.5">
                        {prod.frenchTitle}
                      </p>

                      <div className="flex items-center justify-between mt-3 pt-3 border-t border-white/10">
                        <span className="font-sans text-xs font-medium text-white">
                          {formatPrice(prod.price)}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => openQuickView(prod)}
                            className="p-1.5 rounded-full bg-white/10 hover:bg-white text-white hover:text-black transition-colors"
                            title="Quick View"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <Link
                            href={`/product/${prod.slug}`}
                            prefetch={true}
                            className="p-1.5 rounded-full bg-white/10 hover:bg-[#BFC3C8] text-white hover:text-black transition-colors"
                            title="Inspect Details"
                          >
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* 3. MAGAZINE EDITORIAL CATEGORY TILES (Full Catalog Gallery) */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <span className="text-xs uppercase tracking-[0.25em] text-[#BFC3C8] font-semibold">
              The Comprehensive Salon Directory
            </span>
            <span className="text-xs font-mono text-white/40">
              {CATEGORIES.length} Disciplines
            </span>
          </div>

          <div ref={gridContainerRef} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {CATEGORIES.map((category, index) => {
              const isFeatured = index === 0 || index === 5;

              return (
                <Link
                  key={category.id}
                  href={`/shop?category=${category.slug}`}
                  prefetch={true}
                  className={`group relative overflow-hidden rounded-2xl bg-[#080808] border border-white/10 hover:border-[#BFC3C8]/50 transition-all duration-700 flex flex-col justify-end p-6 md:p-8 active:scale-[0.99] ${
                    isFeatured ? "md:col-span-2 lg:col-span-2 aspect-16/10" : "aspect-4/5"
                  }`}
                >
                  {/* Background Image with Slow Smooth Zoom */}
                  <Image
                    src={category.image}
                    alt={category.name}
                    fill
                    className="object-cover object-center group-hover:scale-108 transition-transform duration-1000 ease-out filter brightness-90 group-hover:brightness-100"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  />

                  {/* Dark Luxury Gradient Overlays */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent opacity-90 group-hover:opacity-75 transition-opacity duration-500" />

                  {/* Top Badge */}
                  <div className="absolute top-6 left-6 right-6 flex items-center justify-between z-10">
                    {category.featuredBadge && (
                      <span className="px-3 py-1 rounded-full bg-black/60 backdrop-blur-md border border-[#BFC3C8]/40 text-[#E8E8E8] text-[10px] uppercase tracking-widest font-medium">
                        {category.featuredBadge}
                      </span>
                    )}
                    <span className="ml-auto text-xs font-mono uppercase tracking-widest text-white/50">
                      {category.itemCount} Creations
                    </span>
                  </div>

                  {/* Editorial Typography & Hover Details */}
                  <div className="relative z-10 transition-transform duration-500 group-hover:-translate-y-1">
                    <span className="text-[10px] uppercase tracking-[0.25em] text-[#BFC3C8] font-medium block">
                      {category.frenchName}
                    </span>

                    <h3 className="font-serif text-2xl sm:text-3xl md:text-4xl text-white group-hover:text-[#E8E8E8] transition-colors mt-1">
                      {category.name}
                    </h3>

                    <p className="text-xs text-white/70 line-clamp-2 mt-2 font-sans max-w-md">
                      {category.description}
                    </p>

                    {/* Explore Collection Action */}
                    <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-between">
                      <span className="text-[11px] uppercase tracking-[0.2em] font-sans font-semibold text-white group-hover:text-[#BFC3C8] flex items-center gap-2 transition-colors">
                        <span>Explore Salon</span>
                        <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
                      </span>
                      <span className="text-[10px] uppercase tracking-widest text-white/40">
                        Atelier Vendôme
                      </span>
                    </div>
                  </div>

                  {/* Hover Shimmer Line */}
                  <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#BFC3C8] to-transparent scale-x-0 group-hover:scale-x-100 transition-transform duration-700" />
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
