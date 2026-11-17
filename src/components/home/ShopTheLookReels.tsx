"use client";

import React, { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Eye } from "lucide-react";
import { PRODUCTS } from "@/data/products";
import { useCurrency } from "@/context/CurrencyContext";
import { useQuickView } from "@/context/QuickViewContext";

interface ReelItem {
  id: string;
  videoSrc: string;
  posterSrc: string;
  product: (typeof PRODUCTS)[0];
}

const REELS: ReelItem[] = [
  {
    id: "solitaire-reel",
    videoSrc: "/videos/diamond-light.mp4",
    posterSrc: "/videos/posters/diamond-poster.jpg",
    product: PRODUCTS[2], // L'Étoile Solitaire 5.20ct Ring
  },
  {
    id: "riviere-reel",
    videoSrc: "/videos/hero-campaign.mp4",
    posterSrc: "/videos/posters/hero-poster.jpg",
    product: PRODUCTS[0], // Royal Rivière Necklace
  },
  {
    id: "emerald-reel",
    videoSrc: "/videos/collection-showcase.mp4",
    posterSrc: "/videos/posters/collection-showcase-poster.jpg",
    product: PRODUCTS[1], // Empress Emerald Cascade
  },
  {
    id: "sapphire-reel",
    videoSrc: "/videos/diamond-macro.mp4",
    posterSrc: "/videos/posters/diamond-macro-poster.jpg",
    product: PRODUCTS[3], // Ceylon Sapphire Halo
  },
];

export function ShopTheLookReels() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const { formatPrice } = useCurrency();
  const { openQuickView } = useQuickView();

  const scrollLeft = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: -320, behavior: "smooth" });
    }
  };

  const scrollRight = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: 320, behavior: "smooth" });
    }
  };

  return (
    <section className="relative w-full py-12 sm:py-16 bg-[#000000] text-white border-t border-white/10 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        {/* Header */}
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="font-serif text-3xl sm:text-5xl md:text-6xl text-white tracking-tight">
              Shop the look
            </h2>
          </div>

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

        {/* Horizontal Reel Cards */}
        <div
          ref={scrollRef}
          className="flex items-center gap-4 sm:gap-6 overflow-x-auto scrollbar-none pb-4"
        >
          {REELS.map((reel) => (
            <div
              key={reel.id}
              className="relative w-[240px] sm:w-[280px] md:w-[320px] aspect-9/16 shrink-0 rounded-3xl overflow-hidden bg-[#0c0c10] border border-white/10 group shadow-2xl"
            >
              {/* Autoplaying Loop Video */}
              <video
                src={reel.videoSrc}
                poster={reel.posterSrc}
                autoPlay
                loop
                muted
                playsInline
                className="w-full h-full object-cover object-center filter brightness-95 group-hover:scale-105 transition-transform duration-700"
              />

              {/* Bottom Tag Overlay (Spoiled Duckie Shoppable Reel Tag) */}
              <div className="absolute bottom-3 inset-x-3 p-3 rounded-2xl bg-black/80 backdrop-blur-xl border border-white/15 flex items-center justify-between gap-3 shadow-xl">
                <div className="relative w-10 h-10 shrink-0 rounded-lg overflow-hidden bg-black border border-white/15">
                  <Image
                    src={reel.product.primaryImage}
                    alt={reel.product.name}
                    fill
                    className="object-cover"
                    sizes="40px"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-serif text-xs text-white truncate leading-snug">
                    {reel.product.name}
                  </h4>
                  <span className="text-[11px] font-sans text-[#E8E8E8] font-medium block">
                    {formatPrice(reel.product.price)}
                  </span>
                </div>
                <button
                  onClick={() => openQuickView(reel.product)}
                  aria-label="Inspect piece"
                  className="p-2 rounded-full bg-white text-black hover:bg-[#BFC3C8] transition-colors cursor-pointer shadow-md"
                >
                  <Eye className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

