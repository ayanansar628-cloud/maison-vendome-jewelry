"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Sparkles, ArrowRight, Eye, ShoppingBag, Gem, ShieldCheck } from "lucide-react";
import { PRODUCTS } from "@/data/products";
import { useQuickView } from "@/context/QuickViewContext";
import { useCart } from "@/context/CartContext";
import { useCurrency } from "@/context/CurrencyContext";

export function SignatureShowcase() {
  const { openQuickView } = useQuickView();
  const { addToCart } = useCart();
  const { formatPrice } = useCurrency();

  const emeraldPiece = PRODUCTS[1]; // The Empress Emerald Cascade
  const ringPiece = PRODUCTS[2];    // L'Étoile Solitaire 5.20ct
  const earringsPiece = PRODUCTS[5];// Imperial Chandelier Earrings

  return (
    <section className="relative w-full py-16 md:py-24 bg-[#09090c] text-white overflow-hidden border-t border-white/10">
      {/* Background Subtle Watermark */}
      <div className="absolute top-12 right-0 font-display text-[140px] md:text-[220px] text-white/[0.02] tracking-[0.2em] pointer-events-none select-none">
        VENDÔME
      </div>

      <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
        {/* Editorial Top Bar */}
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between border-b border-white/10 pb-6 mb-10 gap-6">
          <div>
            <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.3em] text-[#BFC3C8] mb-2">
              <Sparkles className="w-3.5 h-3.5" />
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

        {/* Magazine Asymmetrical Spread */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Column (Monumental Tall Feature - 7 cols) */}
          <div className="lg:col-span-7 flex flex-col group">
            <div className="relative w-full aspect-4/5 rounded-2xl overflow-hidden bg-black border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.85)]">
              <Image
                src={emeraldPiece.primaryImage}
                alt={emeraldPiece.name}
                fill
                priority
                className="object-cover group-hover:scale-105 transition-transform duration-1000"
                sizes="(max-width: 1024px) 100vw, 650px"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent opacity-80" />

              {/* Floating Quote Card on Overlap */}
              <div className="absolute bottom-6 left-6 right-6 md:right-12 p-6 rounded-xl bg-black/85 backdrop-blur-xl border border-white/15">
                <span className="text-[10px] uppercase tracking-[0.25em] text-[#BFC3C8] font-semibold block">
                  One of One Commission
                </span>
                <h3 className="font-serif text-2xl md:text-3xl text-white mt-1">
                  {emeraldPiece.name}
                </h3>
                <p className="font-serif italic text-xs text-white/60 mt-0.5">
                  {emeraldPiece.frenchTitle}
                </p>
                <p className="text-xs text-white/80 mt-2 font-sans line-clamp-2">
                  {emeraldPiece.description}
                </p>

                <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between">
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
                      className="px-4 py-2 rounded-full border border-white/20 hover:border-[#BFC3C8] text-xs text-white hover:text-[#E8E8E8] transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Quick View</span>
                    </button>
                    <button
                      onClick={() => addToCart(emeraldPiece, 1)}
                      className="px-4 py-2 rounded-full bg-[#BFC3C8] hover:bg-white text-black text-xs font-semibold uppercase tracking-wider transition-colors flex items-center gap-1.5 cursor-pointer"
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
          <div className="lg:col-span-5 space-y-8">
            {/* Jewel 1: Solitaire Diamond Ring */}
            <div className="group relative rounded-2xl overflow-hidden bg-[#0e0e13] border border-white/10 hover:border-[#BFC3C8]/40 transition-all duration-500 p-6 flex flex-col justify-between">
              <div className="relative w-full aspect-16/10 rounded-xl overflow-hidden bg-black mb-5">
                <Image
                  src={ringPiece.primaryImage}
                  alt={ringPiece.name}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-700"
                  sizes="(max-width: 1024px) 100vw, 450px"
                />
                <div className="absolute top-3 left-3 px-2.5 py-0.5 rounded bg-black/60 backdrop-blur-md text-[9px] uppercase tracking-wider text-[#E8E8E8] border border-white/10">
                  Bestseller • 5.20 Carats
                </div>
              </div>

              <div>
                <span className="text-[10px] uppercase tracking-[0.2em] text-[#BFC3C8]">
                  {ringPiece.collection}
                </span>
                <h4 className="font-serif text-xl md:text-2xl text-white group-hover:text-[#E8E8E8] transition-colors mt-0.5">
                  {ringPiece.name}
                </h4>
                <p className="text-xs text-white/60 line-clamp-2 mt-1">
                  {ringPiece.shortDescription}
                </p>
              </div>

              <div className="mt-5 pt-3 border-t border-white/10 flex items-center justify-between">
                <span className="text-lg font-sans font-medium text-white">
                  {formatPrice(ringPiece.price)}
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={() => openQuickView(ringPiece)}
                    className="p-2 rounded-full bg-white/5 hover:bg-white/15 text-white/80 hover:text-white transition-colors"
                    aria-label="View ring"
                  >
                    <Eye className="w-4 h-4 text-[#BFC3C8]" />
                  </button>
                  <button
                    onClick={() => addToCart(ringPiece, 1)}
                    className="px-3.5 py-1.5 rounded-full bg-[#BFC3C8] text-black text-xs font-semibold uppercase tracking-wider hover:bg-white transition-colors"
                  >
                    Acquire
                  </button>
                </div>
              </div>
            </div>

            {/* Jewel 2: Imperial Chandelier Drop Earrings */}
            <div className="group relative rounded-2xl overflow-hidden bg-[#0e0e13] border border-white/10 hover:border-[#BFC3C8]/40 transition-all duration-500 p-6 flex flex-col justify-between">
              <div className="relative w-full aspect-16/10 rounded-xl overflow-hidden bg-black mb-5">
                <Image
                  src={earringsPiece.primaryImage}
                  alt={earringsPiece.name}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-700"
                  sizes="(max-width: 1024px) 100vw, 450px"
                />
                <div className="absolute top-3 left-3 px-2.5 py-0.5 rounded bg-black/60 backdrop-blur-md text-[9px] uppercase tracking-wider text-[#E8E8E8] border border-white/10">
                  Pear Cut • 16.40 Carats
                </div>
              </div>

              <div>
                <span className="text-[10px] uppercase tracking-[0.2em] text-[#BFC3C8]">
                  {earringsPiece.collection}
                </span>
                <h4 className="font-serif text-xl md:text-2xl text-white group-hover:text-[#E8E8E8] transition-colors mt-0.5">
                  {earringsPiece.name}
                </h4>
                <p className="text-xs text-white/60 line-clamp-2 mt-1">
                  {earringsPiece.shortDescription}
                </p>
              </div>

              <div className="mt-5 pt-3 border-t border-white/10 flex items-center justify-between">
                <span className="text-lg font-sans font-medium text-white">
                  {formatPrice(earringsPiece.price)}
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={() => openQuickView(earringsPiece)}
                    className="p-2 rounded-full bg-white/5 hover:bg-white/15 text-white/80 hover:text-white transition-colors"
                    aria-label="View earrings"
                  >
                    <Eye className="w-4 h-4 text-[#BFC3C8]" />
                  </button>
                  <button
                    onClick={() => addToCart(earringsPiece, 1)}
                    className="px-3.5 py-1.5 rounded-full bg-[#BFC3C8] text-black text-xs font-semibold uppercase tracking-wider hover:bg-white transition-colors"
                  >
                    Acquire
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Editorial Callout */}
        <div className="mt-16 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-xs text-white/60">
            <Gem className="w-4 h-4 text-[#BFC3C8]" />
            <span>All creations accompanied by Maison Vendôme Certificate of Origin & GIA Dossier</span>
          </div>
          <Link
            href="/shop"
            className="text-xs uppercase tracking-[0.2em] font-semibold text-[#BFC3C8] hover:text-white flex items-center gap-2 transition-colors"
          >
            <span>View Full Haute Joaillerie Edit</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}

