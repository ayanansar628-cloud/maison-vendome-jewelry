"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Sparkles,
  ArrowRight,
  Eye,
  ShoppingBag,
  Heart,
  ChevronLeft,
  ChevronRight,
  Gem,
  Check,
} from "lucide-react";
import { PRODUCTS } from "@/data/products";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { useQuickView } from "@/context/QuickViewContext";
import { useCurrency } from "@/context/CurrencyContext";
import { Product } from "@/types";

interface CollectionTier {
  id: string;
  categorySlug: string;
  categoryTitle: string;
  frenchSubtitle: string;
  headline: string;
  description: string;
  productIndex: number;
}

const COLLECTION_TIERS: CollectionTier[] = [
  {
    id: "solitaire-riviere",
    categorySlug: "necklaces",
    categoryTitle: "High Necklaces & Sautoirs",
    frenchSubtitle: "Rivière Royale de la Place Vendôme",
    headline: "The 38.50ct Flawless Rivière",
    description:
      "Graduated pear and round brilliant D-Flawless diamonds articulated with concealed platinum hinges that drape liquid light upon the collarbone.",
    productIndex: 0, // Vendôme Royal Rivière Necklace
  },
  {
    id: "emerald-cascade",
    categorySlug: "necklaces",
    categoryTitle: "Imperial Emerald Masterworks",
    frenchSubtitle: "Cascade Impériale d'Émeraudes de Colombie",
    headline: "Untreated Colombian Emerald",
    description:
      "A monumental 14.80-carat octagonal Muzo emerald embraced by tiered marquise and baguette diamonds in noble 18K white gold.",
    productIndex: 1, // Empress Emerald Cascade
  },
  {
    id: "solitaire-ring",
    categorySlug: "rings",
    categoryTitle: "Monumental Solitaires",
    frenchSubtitle: "Solitaire L'Étoile 5.20 Carats",
    headline: "5.20ct D-Flawless Solitaire",
    description:
      "Clean geometric step facets that reflect deep hall-of-mirrors scintillation, mounted on an internally engineered micro-pavé band.",
    productIndex: 2, // L'Étoile Solitaire 5.20ct Ring
  },
];

export function Layered3DShowcase() {
  const [activeCardIndex, setActiveCardIndex] = useState(0);
  const [mouseOffset, setMouseOffset] = useState({ x: 0, y: 0 });
  const [isMobile, setIsMobile] = useState(false);
  const [addedItemNotice, setAddedItemNotice] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { openQuickView } = useQuickView();
  const { formatPrice } = useCurrency();

  // Check mobile device
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Track mouse coordinates for subtle perspective tilt
  useEffect(() => {
    if (isMobile) return;
    const handleMouseMove = (e: MouseEvent) => {
      const { innerWidth, innerHeight } = window;
      const x = (e.clientX / innerWidth - 0.5) * 2;
      const y = (e.clientY / innerHeight - 0.5) * 2;
      setMouseOffset({ x, y });
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [isMobile]);

  // Scroll synchronization: update active card as the user scrolls naturally through the section
  useEffect(() => {
    const handleScroll = () => {
      const container = containerRef.current;
      if (!container) return;

      const rect = container.getBoundingClientRect();
      const windowHeight = window.innerHeight;

      // Calculate progress while section travels through viewport
      const totalTravel = rect.height + windowHeight;
      const currentProgress = (windowHeight - rect.top) / totalTravel;

      // Map progress smoothly into card indices
      if (currentProgress < 0.38) {
        setActiveCardIndex(0);
      } else if (currentProgress < 0.72) {
        setActiveCardIndex(1);
      } else {
        setActiveCardIndex(2);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Handle explicit card selection (Clicking foreground or background card)
  const handleSelectCard = useCallback((index: number) => {
    setActiveCardIndex(index);
  }, []);

  const handleNext = () => {
    setActiveCardIndex((prev) => (prev + 1) % COLLECTION_TIERS.length);
  };

  const handlePrev = () => {
    setActiveCardIndex((prev) => (prev - 1 + COLLECTION_TIERS.length) % COLLECTION_TIERS.length);
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") handleNext();
      if (e.key === "ArrowLeft") handlePrev();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const currentTier = COLLECTION_TIERS[activeCardIndex];
  const activeProduct = PRODUCTS[currentTier.productIndex];

  return (
    <section
      ref={containerRef}
      className="relative w-full py-16 md:py-24 bg-[#080808] overflow-hidden text-white border-t border-white/10"
    >
      {/* Background Radial Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-[radial-gradient(circle,rgba(191,195,200,0.1)_0%,transparent_70%)] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between mb-12 gap-6">
          <div>
            <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.3em] text-[#BFC3C8] mb-2">
              <Gem className="w-3.5 h-3.5" />
              <span>Interactive 3D Depth Gallery • Click Any Card</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-5xl md:text-6xl text-white">
              The 3D Layered
              <br />
              <span className="italic font-light silver-gradient-text">
                Collection Showcase.
              </span>
            </h2>
            <p className="font-serif italic text-xs sm:text-sm text-white/50 mt-1">
              {currentTier.frenchSubtitle}
            </p>
          </div>

          {/* Navigation Controls & Tabs */}
          <div className="flex items-center gap-4">
            <div className="flex gap-2">
              {COLLECTION_TIERS.map((tier, idx) => (
                <button
                  key={tier.id}
                  onClick={() => handleSelectCard(idx)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-sans transition-all duration-300 cursor-pointer ${
                    activeCardIndex === idx
                      ? "bg-[#BFC3C8] text-black font-semibold shadow-md scale-105"
                      : "bg-white/5 hover:bg-white/10 text-white/70 border border-white/10"
                  }`}
                >
                  {tier.categoryTitle.split(" ")[0]}
                </button>
              ))}
            </div>

            <div className="flex gap-1.5 ml-2">
              <button
                onClick={handlePrev}
                aria-label="Previous card"
                className="p-2.5 rounded-full border border-white/15 hover:border-[#BFC3C8] bg-white/5 hover:bg-white/10 text-white transition-all cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={handleNext}
                aria-label="Next card"
                className="p-2.5 rounded-full border border-white/15 hover:border-[#BFC3C8] bg-white/5 hover:bg-white/10 text-white transition-all cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* 3D Perspective Arena */}
        <div
          className="relative w-full h-[580px] md:h-[640px] flex items-center justify-center preserve-3d select-none"
          style={{ perspective: "1400px" }}
        >
          {COLLECTION_TIERS.map((tier, cardIdx) => {
            const product = PRODUCTS[tier.productIndex];
            const diff = (cardIdx - activeCardIndex + 3) % 3;

            // Calculate precise 3D transforms for each relative position
            // diff === 0: Active Foreground Center
            // diff === 1: Right Background
            // diff === 2: Left Background
            const isForeground = diff === 0;
            const isRight = diff === 1;
            const isLeft = diff === 2;

            let translateX = 0;
            let translateY = 0;
            let translateZ = 0;
            let rotateY = 0;
            let scale = 1;
            let zIndex = 30;
            let opacity = 1;

            if (isForeground) {
              translateX = 0;
              translateY = 0;
              translateZ = 130;
              rotateY = mouseOffset.x * 6;
              scale = 1.05;
              zIndex = 30;
              opacity = 1;
            } else if (isRight) {
              translateX = isMobile ? 120 : 260;
              translateY = -15;
              translateZ = -70;
              rotateY = isMobile ? -8 : -16;
              scale = isMobile ? 0.85 : 0.9;
              zIndex = 15;
              opacity = 0.75;
            } else if (isLeft) {
              translateX = isMobile ? -120 : -260;
              translateY = 15;
              translateZ = -40;
              rotateY = isMobile ? 8 : 16;
              scale = isMobile ? 0.88 : 0.93;
              zIndex = 20;
              opacity = 0.82;
            }

            const tiltX = isForeground ? mouseOffset.y * -6 : 0;

            return (
              <div
                key={tier.id}
                onClick={() => handleSelectCard(cardIdx)}
                className={`absolute w-[290px] sm:w-[340px] md:w-[380px] transition-all duration-700 ease-out preserve-3d cursor-pointer will-change-transform ${
                  isForeground
                    ? "pointer-events-auto"
                    : "hover:opacity-95 hover:scale-95"
                }`}
                style={{
                  transform: `translate3d(${translateX}px, ${translateY}px, ${translateZ}px) rotateX(${tiltX}deg) rotateY(${rotateY}deg) scale(${scale})`,
                  zIndex,
                  opacity,
                }}
              >
                <div
                  className={`relative rounded-2xl overflow-hidden bg-[#0d0d12] flex flex-col transition-all duration-500 ${
                    isForeground
                      ? "border-2 border-[#BFC3C8] shadow-[0_30px_70px_rgba(0,0,0,0.95),0_0_40px_rgba(191,195,200,0.22)]"
                      : "border border-white/15 shadow-[0_20px_50px_rgba(0,0,0,0.85)] hover:border-[#BFC3C8]/50"
                  }`}
                >
                  {/* Card Visual with Shimmer & Angle Swap */}
                  <div className="relative w-full aspect-4/5 overflow-hidden bg-black">
                    <Image
                      src={product.primaryImage}
                      alt={product.name}
                      fill
                      priority={isForeground}
                      className="object-cover object-center filter brightness-105 transition-transform duration-700 ease-out hover:scale-105"
                      sizes="400px"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0d0d12] via-transparent to-transparent opacity-85" />

                    {/* Badge */}
                    <div className="absolute top-4 left-4 z-10 flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/70 backdrop-blur-md border border-white/20 text-[10px] font-mono uppercase tracking-wider text-[#E8E8E8]">
                      <Sparkles className="w-3 h-3 text-[#BFC3C8]" />
                      <span>{isForeground ? "Active Focus" : "Click to Inspect"}</span>
                    </div>

                    {/* Wishlist Heart */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleWishlist(product);
                      }}
                      className="absolute top-4 right-4 z-10 p-2.5 rounded-full bg-black/60 hover:bg-black border border-white/20 text-white transition-colors"
                      aria-label="Wishlist"
                    >
                      <Heart
                        className={`w-4 h-4 ${
                          isInWishlist(product.id) ? "fill-rose-400 text-rose-400" : ""
                        }`}
                      />
                    </button>
                  </div>

                  {/* Card Editorial Information */}
                  <div className="p-6 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="uppercase tracking-[0.2em] text-[#BFC3C8] font-medium">
                          {tier.categoryTitle}
                        </span>
                        <span className="text-white/40 font-mono text-[11px]">
                          {product.caratWeight.split(" ")[0]}
                        </span>
                      </div>
                      <h3 className="font-serif text-2xl text-white mt-1 leading-snug line-clamp-1">
                        {product.name}
                      </h3>
                      <p className="text-xs text-white/60 mt-1 line-clamp-2 font-sans">
                        {tier.description}
                      </p>
                    </div>

                    {/* Price & Actions Row */}
                    <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between">
                      <div className="flex flex-col">
                        <span className="text-xl font-sans font-medium text-white">
                          {formatPrice(product.price)}
                        </span>
                        <span className="text-[10px] text-white/40 uppercase">
                          {product.metal}
                        </span>
                      </div>

                      <div className="flex gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            openQuickView(product);
                          }}
                          className="p-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors border border-white/15 cursor-pointer"
                          aria-label="Quick view"
                        >
                          <Eye className="w-4 h-4 text-[#BFC3C8]" />
                        </button>

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            addToCart(product, 1);
                            setAddedItemNotice(product.id);
                            setTimeout(() => setAddedItemNotice(null), 1200);
                          }}
                          className="px-4 py-2.5 rounded-lg bg-[#BFC3C8] hover:bg-white text-black font-semibold text-xs uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer shadow-md"
                        >
                          {addedItemNotice === product.id ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-800" />
                              <span>Added</span>
                            </>
                          ) : (
                            <>
                              <ShoppingBag className="w-3.5 h-3.5" />
                              <span>Acquire</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Narrative Description & Category Link */}
        <div className="mt-8 pt-6 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs sm:text-sm text-white/60 max-w-xl text-center md:text-left leading-relaxed">
            {currentTier.description}
          </p>

          <Link
            href={`/shop?category=${currentTier.categorySlug}`}
            className="text-xs uppercase tracking-[0.2em] font-semibold text-[#BFC3C8] hover:text-white flex items-center gap-2 transition-colors cursor-pointer"
          >
            <span>Explore {currentTier.categoryTitle}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
