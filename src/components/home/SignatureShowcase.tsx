"use client";

import React, { useRef, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Eye, ShoppingBag } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PRODUCTS } from "@/data/products";
import { useQuickView } from "@/context/QuickViewContext";
import { useCart } from "@/context/CartContext";
import { useCurrency } from "@/context/CurrencyContext";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export function SignatureShowcase() {
  const { openQuickView } = useQuickView();
  const { addToCart } = useCart();
  const { formatPrice } = useCurrency();

  const emeraldPiece = PRODUCTS[1]; // The Empress Emerald Cascade
  const ringPiece = PRODUCTS[2];    // L'Étoile Solitaire 5.20ct
  const earringsPiece = PRODUCTS[5];// Imperial Chandelier Earrings

  const sectionRef = useRef<HTMLElement>(null);
  const topBarRef = useRef<HTMLDivElement>(null);
  const leftFeatureRef = useRef<HTMLDivElement>(null);
  const rightStackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const isMobile = window.innerWidth < 768;
    const offset = isMobile ? 50 : 130;

    const ctx = gsap.context(() => {
      // 1. Top bar scrub from left
      if (topBarRef.current) {
        gsap.fromTo(
          topBarRef.current,
          { x: -offset, opacity: 0.15 },
          {
            x: 0,
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: topBarRef.current,
              start: "top 85%",
              end: "top 55%",
              scrub: 0.8,
            },
          }
        );
      }

      // 2. Left tall feature scrubs from left
      if (leftFeatureRef.current && rightStackRef.current) {
        const spreadTrigger = {
          trigger: leftFeatureRef.current,
          start: "top 85%",
          end: "center 50%",
          scrub: 0.8,
        };

        gsap.fromTo(
          leftFeatureRef.current,
          { x: -offset, opacity: 0.15, scale: 0.95 },
          { x: 0, opacity: 1, scale: 1, ease: "none", scrollTrigger: spreadTrigger }
        );

        // Right stack cards scrub from right with staggered elevation
        gsap.fromTo(
          rightStackRef.current,
          { x: offset, opacity: 0.15, scale: 0.95 },
          { x: 0, opacity: 1, scale: 1, ease: "none", scrollTrigger: spreadTrigger }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="relative w-full py-12 md:py-24 bg-[#09090c] text-white overflow-hidden border-t border-white/10">
      {/* Background Subtle Watermark */}
      <div className="absolute top-12 right-0 font-display text-[72px] sm:text-[140px] md:text-[220px] text-white/[0.02] tracking-[0.2em] pointer-events-none select-none">
        VENDÔME
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 relative z-10">
        {/* Editorial Top Bar (Scrubbed from Left) */}
        <div ref={topBarRef} className="flex flex-col md:flex-row items-start md:items-end justify-between border-b border-white/10 pb-6 mb-10 gap-6 will-change-transform">
          <div>
            <div className="flex items-center text-[11px] uppercase tracking-[0.3em] text-[#BFC3C8] mb-2">
              <span>Editorial Portfolio • Paris Edition</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-5xl md:text-6xl text-white">
              The Signature
              <br />
              <span className="italic font-light silver-gradient-text">
                Haute Joaillerie Edit.
              </span>
            </h2>
          </div>

          <div className="flex flex-col items-start md:items-end text-xs text-white/50">
            <span className="font-mono text-white/80">VOL. XXVI • N° 04</span>
            <span className="uppercase tracking-widest mt-0.5">Place Vendôme Atelier Archive</span>
          </div>
        </div>

        {/* Magazine Asymmetrical Spread (Left meets Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Column (Monumental Tall Feature - 7 cols) */}
          <div ref={leftFeatureRef} className="lg:col-span-7 flex flex-col group will-change-transform">
            <div className="relative w-full md:aspect-4/5 rounded-2xl overflow-hidden bg-black border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.85)]">
              <div className="relative w-full aspect-4/5 md:aspect-auto md:h-full">
                <Image
                  key={emeraldPiece.id}
                  src={emeraldPiece.primaryImage}
                  alt={emeraldPiece.name}
                  fill
                  priority
                  className="object-cover group-hover:scale-105 transition-transform duration-1000 animate-fadeIn"
                  sizes="(max-width: 1024px) 100vw, 650px"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent opacity-80" />
              </div>

              {/* Floating Quote Card on Overlap */}
              <div className="relative md:absolute md:bottom-6 md:left-6 md:right-12 p-4 sm:p-6 rounded-b-2xl md:rounded-xl bg-[#0b0b10] md:bg-black/85 md:backdrop-blur-xl border-t md:border border-white/15">
                <span className="text-[10px] uppercase tracking-[0.25em] text-[#BFC3C8] font-semibold block">
                  One of One Commission
                </span>
                <h3 className="font-serif text-2xl md:text-3xl text-white mt-1">
                  {emeraldPiece.name}
                </h3>
                <p className="font-serif italic text-xs text-white/60 mt-0.5">
                  {emeraldPiece.frenchTitle}
                </p>
                <p className="hidden md:block text-xs text-white/80 mt-2 font-sans line-clamp-2">
                  {emeraldPiece.description}
                </p>

                <div className="mt-4 pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-col">
                    <span className="text-lg font-sans font-medium text-white">
                      {formatPrice(emeraldPiece.price)}
                    </span>
                    <span className="text-[10px] text-white/50">
                      Certified {emeraldPiece.certificate}
                    </span>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => openQuickView(emeraldPiece)}
                      className="px-4 py-2 rounded-full border border-white/20 hover:border-[#BFC3C8] text-xs text-white hover:text-[#E8E8E8] transition-colors flex items-center gap-1.5 cursor-pointer active:scale-95"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Quick View</span>
                    </button>
                    <button
                      onClick={() => addToCart(emeraldPiece, 1)}
                      className="px-4 py-2 rounded-full bg-[#BFC3C8] hover:bg-white text-black text-xs font-semibold uppercase tracking-wider transition-colors flex items-center gap-1.5 cursor-pointer active:scale-95"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      <span>Acquire</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column (Stacked Overlapping Editorial Jewels - 5 cols) */}
          <div ref={rightStackRef} className="lg:col-span-5 space-y-6 md:space-y-8 will-change-transform">
            {/* Jewel 1: Solitaire Diamond Ring */}
            <div className="group relative rounded-2xl overflow-hidden bg-[#0e0e13] border border-white/10 hover:border-[#BFC3C8]/40 transition-all duration-500 p-4 md:p-6 flex flex-col justify-between">
              <div className="relative w-full aspect-16/10 rounded-xl overflow-hidden bg-black mb-5">
                <Image
                  key={ringPiece.id}
                  src={ringPiece.primaryImage}
                  alt={ringPiece.name}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-700 animate-fadeIn"
                  sizes="(max-width: 1024px) 100vw, 450px"
                />
                <div className="absolute top-3 left-3 px-2.5 py-0.5 rounded bg-black/60 backdrop-blur-md text-[9px] uppercase tracking-wider text-[#E8E8E8] border border-white/10">
                  Bestseller • 5.20 Carats
                </div>
              </div>

              <div>
                <span className="text-[10px] uppercase tracking-[0.2em] text-[#BFC3C8]">
                  Solitaire Iconique
                </span>
                <h4 className="font-serif text-xl sm:text-2xl text-white mt-0.5">
                  {ringPiece.name}
                </h4>
                <p className="font-serif italic text-xs text-white/50">
                  {ringPiece.frenchTitle}
                </p>
                <p className="hidden md:block text-xs text-white/70 mt-2 font-sans line-clamp-2">
                  {ringPiece.description}
                </p>

                <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between">
                  <span className="text-base font-sans font-medium text-white">
                    {formatPrice(ringPiece.price)}
                  </span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => openQuickView(ringPiece)}
                      className="p-2 rounded-full border border-white/15 hover:border-white text-white/80 hover:text-white transition-colors cursor-pointer active:scale-95"
                      title="Quick View"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                    <Link
                      href={`/product/${ringPiece.slug}`}
                      prefetch={true}
                      className="px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white text-white hover:text-black text-xs uppercase tracking-wider font-semibold transition-all flex items-center gap-1 active:scale-95"
                    >
                      <span>Inspect</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            {/* Jewel 2: Imperial Chandelier Earrings */}
            <div className="group relative rounded-2xl overflow-hidden bg-[#0e0e13] border border-white/10 hover:border-[#BFC3C8]/40 transition-all duration-500 p-4 md:p-6 flex flex-col justify-between">
              <div className="relative w-full aspect-16/10 rounded-xl overflow-hidden bg-black mb-5">
                <Image
                  key={earringsPiece.id}
                  src={earringsPiece.primaryImage}
                  alt={earringsPiece.name}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-700 animate-fadeIn"
                  sizes="(max-width: 1024px) 100vw, 450px"
                />
                <div className="absolute top-3 left-3 px-2.5 py-0.5 rounded bg-black/60 backdrop-blur-md text-[9px] uppercase tracking-wider text-[#E8E8E8] border border-white/10">
                  Haute Joaillerie • 12.40 Carats
                </div>
              </div>

              <div>
                <span className="text-[10px] uppercase tracking-[0.2em] text-[#BFC3C8]">
                  Parure Royale
                </span>
                <h4 className="font-serif text-xl sm:text-2xl text-white mt-0.5">
                  {earringsPiece.name}
                </h4>
                <p className="font-serif italic text-xs text-white/50">
                  {earringsPiece.frenchTitle}
                </p>
                <p className="hidden md:block text-xs text-white/70 mt-2 font-sans line-clamp-2">
                  {earringsPiece.description}
                </p>

                <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between">
                  <span className="text-base font-sans font-medium text-white">
                    {formatPrice(earringsPiece.price)}
                  </span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => openQuickView(earringsPiece)}
                      className="p-2 rounded-full border border-white/15 hover:border-white text-white/80 hover:text-white transition-colors cursor-pointer active:scale-95"
                      title="Quick View"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                    <Link
                      href={`/product/${earringsPiece.slug}`}
                      prefetch={true}
                      className="px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white text-white hover:text-black text-xs uppercase tracking-wider font-semibold transition-all flex items-center gap-1 active:scale-95"
                    >
                      <span>Inspect</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
