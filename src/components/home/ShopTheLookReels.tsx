"use client";

import React, { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Eye } from "lucide-react";
import { PRODUCTS } from "@/data/products";
import { useCurrency } from "@/context/CurrencyContext";
import { useQuickView } from "@/context/QuickViewContext";
import { useCart } from "@/context/CartContext";

interface ReelItem {
  id: string;
  image: string;
  videoSrc?: string;
  product: (typeof PRODUCTS)[0];
}

const REELS: ReelItem[] = [
  {
    id: "solitaire-look",
    image: "/images/products/ring-etoile-1.jpg",
    videoSrc: "/videos/diamond-light.mp4",
    product: PRODUCTS[2], // L'Étoile Solitaire 5.20ct Ring ($78,000)
  },
  {
    id: "riviere-look",
    image: "/images/products/necklace-001-front.jpg",
    videoSrc: "/videos/hero-campaign.mp4",
    product: PRODUCTS[0], // The Vendôme Royal Rivière Necklace ($94,000)
  },
  {
    id: "emerald-look",
    image: "/images/products/earrings-cascade-1.jpg",
    videoSrc: "/videos/collection-showcase.mp4",
    product: PRODUCTS[1], // The Empress Emerald & Diamond Cascade ($135,000)
  },
  {
    id: "sapphire-look",
    image: "/images/products/ring-etoile-2.jpg",
    videoSrc: "/videos/diamond-macro.mp4",
    product: PRODUCTS[3], // The Ceylon Royal Sapphire Halo ($62,000)
  },
];

export function ShopTheLookReels() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const { formatPrice, formatUSD } = useCurrency();
  const { openQuickView } = useQuickView();
  const { liveProducts } = useCart();

  // Dynamically resolve product data from live catalog if available
  const getLiveProduct = (fallback: (typeof PRODUCTS)[0]) => {
    return liveProducts.find((p) => p.slug === fallback.slug || p.id === fallback.id) || fallback;
  };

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
    <section className="relative w-full py-12 sm:py-16 bg-[#000000] text-white border-t border-white/10 overflow-hidden select-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        {/* Section Header */}
        <div className="flex items-center justify-between mb-6 sm:mb-8">
          <div>
            <h2 className="font-serif text-3xl sm:text-5xl md:text-6xl text-white tracking-tight">
              Shop the look
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={scrollLeft}
              aria-label="Scroll left"
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#161616] hover:bg-[#252525] border border-white/15 text-white/80 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={scrollRight}
              aria-label="Scroll right"
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#161616] hover:bg-[#252525] border border-white/15 text-white/80 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Horizontal Reel Cards Carousel */}
        <div
          ref={scrollRef}
          className="flex items-center gap-3.5 sm:gap-5 overflow-x-auto scrollbar-none pb-4 snap-x snap-mandatory"
        >
          {REELS.map((reel) => {
            const product = getLiveProduct(reel.product);
            return (
              <div
                key={reel.id}
                className="relative w-[210px] sm:w-[260px] md:w-[285px] aspect-9/14 sm:aspect-9/15 shrink-0 rounded-3xl overflow-hidden bg-[#0c0c10] border border-white/15 group shadow-[0_15px_45px_rgba(0,0,0,0.85)] snap-start"
              >
                {/* Product Visual */}
                <Link
                  href={`/product/${product.slug}`}
                  className="relative block w-full h-full overflow-hidden"
                >
                  <Image
                    src={reel.image}
                    alt={product.name}
                    fill
                    sizes="(max-width: 640px) 210px, (max-width: 768px) 260px, 285px"
                    className="object-cover object-center filter brightness-95 group-hover:scale-105 transition-transform duration-700 ease-out"
                  />
                  {/* Subtle vignette gradients */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-black/25 pointer-events-none" />
                </Link>

                {/* Bottom Shoppable Tag Pill (Matches Screenshot Design) */}
                <div className="absolute bottom-3 inset-x-3 p-2 sm:p-2.5 rounded-2xl bg-[#0e0e12]/90 backdrop-blur-xl border border-white/15 flex items-center justify-between gap-2.5 shadow-2xl z-20">
                  {/* Circular Thumbnail */}
                  <Link
                    href={`/product/${product.slug}`}
                    className="relative w-8 h-8 sm:w-9 sm:h-9 shrink-0 rounded-full overflow-hidden bg-black border border-white/20 block"
                  >
                    <Image
                      src={product.primaryImage}
                      alt={product.name}
                      fill
                      className="object-cover"
                      sizes="36px"
                    />
                  </Link>

                  {/* Details */}
                  <Link
                    href={`/product/${product.slug}`}
                    className="flex-1 min-w-0 block"
                  >
                    <h4 className="font-serif text-[11px] sm:text-xs text-white truncate leading-snug hover:text-[#BFC3C8] transition-colors">
                      {product.name}
                    </h4>
                    <span className="text-[10px] sm:text-[11px] font-sans font-semibold text-[#E8E8E8] block mt-0.5">
                      {formatPrice(product.price)}{" "}
                      <span className="text-[9px] font-normal text-white/50">({formatUSD(product.price)})</span>
                    </span>
                  </Link>

                  {/* White Circular Quick-View Eye Button */}
                  <button
                    onClick={() => openQuickView(product)}
                    aria-label={`Inspect ${product.name}`}
                    className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white text-black hover:bg-[#E8E8E8] flex items-center justify-center transition-all cursor-pointer shadow-md shrink-0 active:scale-90"
                  >
                    <Eye className="w-3.5 h-3.5 text-black" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
