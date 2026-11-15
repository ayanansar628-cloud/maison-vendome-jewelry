"use client";

import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ArrowRight, ChevronRight, Eye } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useCurrency } from "@/context/CurrencyContext";
import { useQuickView } from "@/context/QuickViewContext";
import { useCart } from "@/context/CartContext";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export function CategoriesSection() {
  const { formatPrice } = useCurrency();
  const { openQuickView } = useQuickView();
  const { liveCategories, liveProducts } = useCart();

  const [activeCategorySlug, setActiveCategorySlug] = useState<string>("rings");

  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const salonLeftRef = useRef<HTMLDivElement>(null);
  const salonRightRef = useRef<HTMLDivElement>(null);
  const gridContainerRef = useRef<HTMLDivElement>(null);

  const activeCategory =
    liveCategories.find((c) => c.slug === activeCategorySlug) || liveCategories[2] || liveCategories[0];

  // Filter matching products for active category preview
  const matchingProducts = liveProducts.filter((p) => {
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

    let ctx: gsap.Context | null = null;

    const initGsap = () => {
      if (ctx) {
        ctx.revert();
        ctx = null;
      }
      if (!sectionRef.current || sectionRef.current.offsetParent === null) return;

      const isMobile = window.innerWidth < 768;
      const offset = isMobile ? 50 : 130;

      ctx = gsap.context(() => {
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
    };

    initGsap();
    const mql = window.matchMedia("(min-width: 768px)");
    mql.addEventListener("change", initGsap);

    return () => {
      mql.removeEventListener("change", initGsap);
      if (ctx) ctx.revert();
    };
  }, []);

  return (
    <section ref={sectionRef} className="relative w-full py-12 md:py-28 bg-[#000000] text-white border-t border-white/10 overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-1/3 left-0 w-96 h-96 bg-[#BFC3C8]/5 blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 relative z-10">
        {/* Section Header (Scrubbed from Left) */}
        <div ref={headerRef} className="flex flex-col md:flex-row items-start md:items-end justify-between mb-6 md:mb-10 gap-4 md:gap-6 will-change-transform">
          <div>
            <div className="flex items-center text-[10px] sm:text-[11px] uppercase tracking-[0.24em] sm:tracking-[0.28em] text-[#BFC3C8] mb-2 sm:mb-3">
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
          <p className="hidden md:block text-xs sm:text-sm text-white/60 max-w-md font-sans leading-relaxed">
            Step inside our dedicated jewellery salons. Select any discipline to preview its private
            creations, signature centerpieces, and French goldsmithing legacy.
          </p>
        </div>

        {/* 1. INTERACTIVE CATEGORY SELECTOR TABS */}
        <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-6 md:pb-4 md:mb-8 scrollbar-none border-b border-white/10">
          {liveCategories.slice(0, 10).map((cat) => {
            const isActive = activeCategorySlug === cat.slug;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveCategorySlug(cat.slug)}
                onMouseEnter={() => setActiveCategorySlug(cat.slug)}
                className={`px-3.5 py-2 sm:px-5 sm:py-2.5 rounded-full text-[11px] sm:text-xs uppercase tracking-[0.16em] sm:tracking-[0.2em] font-medium transition-all duration-300 cursor-pointer shrink-0 flex items-center gap-2 border active:scale-95 ${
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
        <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden bg-gradient-to-br from-[#0e0e14] via-[#09090d] to-[#050508] border border-white/15 p-4 sm:p-8 md:p-10 mb-10 md:mb-16 shadow-[0_20px_60px_rgba(0,0,0,0.85)]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
            {/* Left Column: Category Showcase Visual & Editorial Story (Moves from Left) */}
            <div ref={salonLeftRef} className="lg:col-span-5 flex flex-col justify-between h-full will-change-transform">
              <div>
                <div className="flex items-center gap-2 mb-2.5 sm:mb-3 flex-wrap">
                  <span className="px-2.5 py-1 sm:px-3 rounded-full bg-[#BFC3C8]/15 border border-[#BFC3C8]/40 text-[#E8E8E8] text-[9px] sm:text-[10px] uppercase tracking-widest font-mono">
                    Salon {activeCategory.frenchName}
                  </span>
                  <span className="text-[11px] sm:text-xs font-mono text-white/50">
                    {activeCategory.itemCount} Masterworks
                  </span>
                </div>

                <h3 className="font-serif text-2xl sm:text-4xl text-white mb-1.5 sm:mb-2 transition-all">
                  {activeCategory.name}
                </h3>
                <h4 className="text-[11px] sm:text-xs uppercase tracking-[0.2em] sm:tracking-[0.22em] text-[#BFC3C8] font-sans font-medium mb-3 sm:mb-4">
                  {activeCategory.subtitle}
                </h4>
                <p className="hidden md:block text-xs sm:text-sm text-white/70 font-sans leading-relaxed mb-4 sm:mb-6">
                  {activeCategory.description}
                </p>
              </div>

              {/* Category Showcase Visual */}
              <div className="relative aspect-16/10 rounded-xl sm:rounded-2xl overflow-hidden border border-white/10 group mb-4 sm:mb-6">
                <Image
                  key={activeCategory.slug}
                  src={activeCategory.image}
                  alt={activeCategory.name}
                  fill
                  className="object-cover object-center filter brightness-95 group-hover:scale-105 transition-transform duration-700 animate-fadeIn"
                  sizes="(max-width: 1024px) 100vw, 450px"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-[10px] sm:text-[11px] font-mono text-white/80">
                  <span>Atelier Vendôme</span>
                  <span className="text-[#E8E8E8]">Certified Natural</span>
                </div>
              </div>

              <Link
                href={`/shop?category=${activeCategory.slug}`}
                prefetch={true}
                className="inline-flex items-center justify-center gap-3 w-full sm:w-auto px-6 py-3 sm:py-3.5 rounded-full bg-white text-black hover:bg-[#E8E8E8] transition-all text-[11px] sm:text-xs uppercase tracking-[0.2em] font-semibold group shadow-lg active:scale-95"
              >
                <span>Enter {activeCategory.name} Salon</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>

            {/* Right Column: Live Curated Product Cards belonging to Category (Moves from Right) */}
            <div ref={salonRightRef} className="lg:col-span-7 will-change-transform">
              <div className="flex items-center justify-between mb-3 sm:mb-4 pb-2 border-b border-white/10">
                <span className="text-[11px] sm:text-xs uppercase tracking-[0.18em] sm:tracking-[0.2em] font-medium text-white/80">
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

              {/* Product Cards Grid (2 per row on mobile & desktop) */}
              <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
                {matchingProducts.map((prod) => (
                  <div
                    key={prod.id}
                    className="group/card relative rounded-xl sm:rounded-2xl bg-black/60 border border-white/10 hover:border-[#BFC3C8]/40 p-2.5 sm:p-4 transition-all duration-300 flex flex-col justify-between"
                  >
                    <div className="relative aspect-square w-full rounded-lg sm:rounded-xl overflow-hidden bg-black/90 mb-2 sm:mb-3 border border-white/10">
                      <Image
                        key={prod.id}
                        src={prod.primaryImage}
                        alt={prod.name}
                        fill
                        className="object-cover group-hover/card:scale-105 transition-transform duration-500"
                        sizes="(max-width: 640px) 180px, 300px"
                      />
                      <div className="absolute top-1.5 left-1.5 sm:top-2 sm:left-2 px-1.5 sm:px-2 py-0.5 rounded bg-black/70 backdrop-blur-md border border-white/15 text-[8px] sm:text-[9px] uppercase tracking-wider text-[#BFC3C8] truncate max-w-[88%]">
                        {prod.gemstone || "Haute Joaillerie"}
                      </div>
                    </div>

                    <div>
                      <h4 className="font-serif text-xs sm:text-sm text-white line-clamp-1 group-hover/card:text-[#BFC3C8] transition-colors">
                        {prod.name}
                      </h4>
                      <p className="text-[10px] sm:text-[11px] font-mono text-white/60 mt-0.5 truncate">
                        {prod.frenchTitle}
                      </p>

                      <div className="flex items-center justify-between mt-2 pt-2 sm:mt-3 sm:pt-3 border-t border-white/10 gap-1">
                        <span className="font-sans text-[11px] sm:text-xs font-medium text-white truncate">
                          {formatPrice(prod.price)}
                        </span>
                        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
                          <button
                            onClick={() => openQuickView(prod)}
                            className="p-1 sm:p-1.5 rounded-full bg-white/10 hover:bg-white text-white hover:text-black transition-colors"
                            title="Quick View"
                          >
                            <Eye className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                          </button>
                          <Link
                            href={`/product/${prod.slug}`}
                            prefetch={true}
                            className="p-1 sm:p-1.5 rounded-full bg-white/10 hover:bg-[#BFC3C8] text-white hover:text-black transition-colors"
                            title="Inspect Details"
                          >
                            <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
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
        <div className="mb-4 sm:mb-8">
          <div className="flex items-center justify-between mb-4 sm:mb-6">
            <span className="text-[11px] sm:text-xs uppercase tracking-[0.2em] sm:tracking-[0.25em] text-[#BFC3C8] font-semibold">
              The Comprehensive Salon Directory
            </span>
            <span className="text-[11px] sm:text-xs font-mono text-white/40">
              {liveCategories.length} Disciplines
            </span>
          </div>

          <div ref={gridContainerRef} className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-4 md:gap-6">
            {liveCategories.map((category, index) => {
              const isFeatured = index === 0 || index === 5;
              const isMobileLastFull = index === liveCategories.length - 1 && !isFeatured;

              return (
                <Link
                  key={category.id}
                  href={`/shop?category=${category.slug}`}
                  prefetch={true}
                  className={`group relative overflow-hidden rounded-xl sm:rounded-2xl bg-[#080808] border border-white/10 hover:border-[#BFC3C8]/50 transition-all duration-700 flex flex-col justify-end p-3.5 sm:p-6 md:p-8 active:scale-[0.99] ${
                    isFeatured
                      ? "col-span-2 lg:col-span-2 aspect-16/10"
                      : isMobileLastFull
                      ? "col-span-2 lg:col-span-1 aspect-16/10 lg:aspect-4/5"
                      : "aspect-4/5"
                  }`}
                >
                  {/* Background Image with Slow Smooth Zoom */}
                  <Image
                    src={category.image}
                    alt={category.name}
                    fill
                    className="object-cover object-center group-hover:scale-108 transition-transform duration-1000 ease-out filter brightness-90 group-hover:brightness-100"
                    sizes="(max-width: 768px) 50vw, (max-width: 1200px) 50vw, 33vw"
                  />

                  {/* Dark Luxury Gradient Overlays */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent opacity-90 group-hover:opacity-75 transition-opacity duration-500" />

                  {/* Top Badge */}
                  <div className="absolute top-3 left-3 right-3 sm:top-6 sm:left-6 sm:right-6 flex items-center justify-between z-10 gap-1">
                    {category.featuredBadge && (
                      <span className="px-2 py-0.5 sm:px-3 sm:py-1 rounded-full bg-black/60 backdrop-blur-md border border-[#BFC3C8]/40 text-[#E8E8E8] text-[8px] sm:text-[10px] uppercase tracking-wider sm:tracking-widest font-medium truncate">
                        {category.featuredBadge}
                      </span>
                    )}
                    <span className={`${isFeatured ? "" : "hidden sm:inline "}ml-auto text-[10px] sm:text-xs font-mono uppercase tracking-wider sm:tracking-widest text-white/50 shrink-0`}>
                      {category.itemCount} Creations
                    </span>
                  </div>

                  {/* Editorial Typography & Hover Details */}
                  <div className="relative z-10 transition-transform duration-500 group-hover:-translate-y-1">
                    <span className="text-[9px] sm:text-[10px] uppercase tracking-[0.2em] sm:tracking-[0.25em] text-[#BFC3C8] font-medium block truncate">
                      {category.frenchName}
                    </span>

                    <h3 className={`font-serif text-white group-hover:text-[#E8E8E8] transition-colors mt-0.5 sm:mt-1 leading-tight ${
                      isFeatured ? "text-xl sm:text-3xl md:text-4xl" : "text-base sm:text-3xl md:text-4xl"
                    }`}>
                      {category.name}
                    </h3>

                    <p className={`hidden md:block text-xs text-white/70 mt-1.5 sm:mt-2 font-sans max-w-md ${
                      isFeatured ? "line-clamp-2" : "hidden sm:line-clamp-2"
                    }`}>
                      {category.description}
                    </p>

                    {/* Explore Collection Action */}
                    <div className="mt-2.5 pt-2.5 sm:mt-4 sm:pt-4 border-t border-white/10 flex items-center justify-between">
                      <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.16em] sm:tracking-[0.2em] font-sans font-semibold text-white group-hover:text-[#BFC3C8] flex items-center gap-1.5 sm:gap-2 transition-colors">
                        <span>Explore Salon</span>
                        <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
                      </span>
                      <span className="hidden sm:inline text-[10px] uppercase tracking-widest text-white/40">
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
