"use client";

import React, { useState, useRef, useEffect } from "react";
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
} from "lucide-react";
import { PRODUCTS } from "@/data/products";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { useQuickView } from "@/context/QuickViewContext";
import { useCurrency } from "@/context/CurrencyContext";

interface TrioCollection {
  id: string;
  title: string;
  frenchSubtitle: string;
  description: string;
  items: [number, number, number]; // index references into PRODUCTS
}

const TRIOS: TrioCollection[] = [
  {
    id: "diamonds-solitaires",
    title: "The Solitaire & High Diamonds Trilogy",
    frenchSubtitle: "Trilogie Diamants Solitaires Place Vendôme",
    description:
      "A three-dimensional exploration of pure crystalline fire: from the monumental 38-carat Rivière to the emerald-cut 5.20ct Solitaire and Chandelier Drops.",
    items: [0, 2, 5], // Rivière Necklace, Etoile Ring, Chandelier Earrings
  },
  {
    id: "royal-gemstones",
    title: "Imperial Emeralds & Royal Sapphires",
    frenchSubtitle: "Pierres Rares & Émeraudes Royales",
    description:
      "Sourced from the historic mines of Muzo and Ratnapura: deep unheated royal blues and vibrant velvet greens embraced by baguette diamonds.",
    items: [1, 3, 4], // Emerald Cascade, Sapphire Ring, Ruby Couronne
  },
  {
    id: "gold-bangles",
    title: "Sculptural Gold & Art Déco Bangles",
    frenchSubtitle: "L'Or Sculpté & Joncs Précieux",
    description:
      "Fluid 18K yellow gold coils, serpent motifs with diamond scales, and geometric platinum masterworks inspired by 1928 Paris archives.",
    items: [7, 8, 9], // Serpent Bangle, Tennis Bracelet, Art Deco Bangle
  },
];

export function Layered3DShowcase() {
  const [activeTrioIndex, setActiveTrioIndex] = useState(0);
  const [activeHoveredCard, setActiveHoveredCard] = useState<number | null>(null);
  const [mouseOffset, setMouseOffset] = useState({ x: 0, y: 0 });
  const [scrollYOffset, setScrollYOffset] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { openQuickView } = useQuickView();
  const { formatPrice } = useCurrency();

  const currentTrio = TRIOS[activeTrioIndex];
  const trioProducts = currentTrio.items.map((idx) => PRODUCTS[idx]);

  // Track mouse movements for gentle 3D tilt
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const { innerWidth, innerHeight } = window;
      const x = (e.clientX / innerWidth - 0.5) * 2;
      const y = (e.clientY / innerHeight - 0.5) * 2;
      setMouseOffset({ x, y });
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  // Track scroll position for dynamic depth parallax
  useEffect(() => {
    const handleScroll = () => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const offset = (rect.top / window.innerHeight) * 50;
      setScrollYOffset(offset);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const nextTrio = () => {
    setActiveTrioIndex((prev) => (prev + 1) % TRIOS.length);
  };

  const prevTrio = () => {
    setActiveTrioIndex((prev) => (prev - 1 + TRIOS.length) % TRIOS.length);
  };

  return (
    <section
      ref={containerRef}
      className="relative w-full py-28 md:py-40 bg-[#070709] overflow-hidden text-white"
    >
      {/* Background radial glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[radial-gradient(circle,rgba(191,167,122,0.08)_0%,transparent_70%)] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between mb-16 gap-6">
          <div>
            <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.28em] text-[#BFA77A] mb-3">
              <Gem className="w-3.5 h-3.5" />
              <span>Depth & Dimension • Layered Haute Joaillerie</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-5xl md:text-6xl text-white">
              The 3D Layered
              <br />
              <span className="italic font-light text-gradient-gold">
                Collection Showcase.
              </span>
            </h2>
            <p className="font-serif italic text-sm text-white/50 mt-2">
              {currentTrio.frenchSubtitle}
            </p>
          </div>

          {/* Collection Switcher Controls */}
          <div className="flex items-center gap-4">
            <span className="text-xs uppercase tracking-widest text-white/40 font-mono">
              0{activeTrioIndex + 1} / 0{TRIOS.length}
            </span>
            <div className="flex gap-2">
              <button
                onClick={prevTrio}
                aria-label="Previous collection"
                className="p-3 rounded-full border border-white/15 hover:border-[#BFA77A] bg-white/5 hover:bg-white/10 text-white transition-all cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={nextTrio}
                aria-label="Next collection"
                className="p-3 rounded-full border border-white/15 hover:border-[#BFA77A] bg-white/5 hover:bg-white/10 text-white transition-all cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* 3D Perspective Stage */}
        <div
          className="relative w-full h-[620px] md:h-[680px] flex items-center justify-center preserve-3d"
          style={{ perspective: "1400px" }}
        >
          {/* Card 1: Foreground Card (Center / Primary Focus) */}
          {(() => {
            const product = trioProducts[0];
            const isHovered = activeHoveredCard === 0;
            // Scroll parallax & mouse tilt
            const translateY = scrollYOffset * 0.8 + (isHovered ? -15 : 0);
            const rotateX = mouseOffset.y * -6;
            const rotateY = mouseOffset.x * 6;
            const translateZ = isHovered ? 130 : 70;

            return (
              <div
                key={`${currentTrio.id}-fg-${product.id}`}
                className="absolute z-30 w-[300px] sm:w-[360px] md:w-[400px] transition-all duration-500 ease-out preserve-3d cursor-pointer"
                style={{
                  transform: `translate3d(0px, ${translateY}px, ${translateZ}px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`,
                }}
                onMouseEnter={() => setActiveHoveredCard(0)}
                onMouseLeave={() => setActiveHoveredCard(null)}
              >
                <div className="relative rounded-2xl overflow-hidden bg-[#0d0d12] border-2 border-[#BFA77A]/50 shadow-[0_25px_60px_rgba(0,0,0,0.9),0_0_40px_rgba(191,167,122,0.15)] flex flex-col group">
                  {/* Image Area */}
                  <div className="relative w-full aspect-4/5 overflow-hidden bg-black">
                    <Image
                      src={product.primaryImage}
                      alt={product.name}
                      fill
                      priority
                      className="object-cover transform group-hover:scale-110 transition-transform duration-700"
                      sizes="400px"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0d0d12] via-transparent to-transparent opacity-80" />

                    {/* Badge */}
                    <div className="absolute top-4 left-4 z-10 flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#BFA77A] text-black text-[10px] font-bold uppercase tracking-wider">
                      <Sparkles className="w-3 h-3" />
                      <span>Foreground Edition</span>
                    </div>

                    {/* Wishlist Button */}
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

                  {/* Card Content */}
                  <div className="p-6 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="uppercase tracking-[0.2em] text-[#BFA77A] font-medium">
                          {product.collection}
                        </span>
                        <span className="text-white/40 font-mono text-[11px]">
                          {product.caratWeight}
                        </span>
                      </div>
                      <h3 className="font-serif text-2xl text-white mt-1 group-hover:text-[#DFCCA4] transition-colors leading-tight">
                        {product.name}
                      </h3>
                      <p className="text-xs text-white/60 mt-1 line-clamp-2">
                        {product.shortDescription}
                      </p>
                    </div>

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
                          className="p-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors border border-white/15"
                          aria-label="Quick view"
                        >
                          <Eye className="w-4 h-4 text-[#BFA77A]" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            addToCart(product, 1);
                          }}
                          className="px-4 py-2.5 rounded-lg bg-[#BFA77A] hover:bg-white text-black font-semibold text-xs uppercase tracking-wider flex items-center gap-1.5 transition-colors"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" />
                          <span>Acquire</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Card 2: Midground Card (Offset Left / Slight Perspective Rotation) */}
          {(() => {
            const product = trioProducts[1];
            const isHovered = activeHoveredCard === 1;
            // Parallax offset
            const translateY = scrollYOffset * 0.4 + (isHovered ? -20 : 15);
            const translateX = isHovered ? -160 : -220;
            const translateZ = isHovered ? 110 : 0;
            const rotateY = isHovered ? -2 : 12;

            return (
              <div
                key={`${currentTrio.id}-mid-${product.id}`}
                className="absolute z-20 w-[270px] sm:w-[320px] md:w-[350px] transition-all duration-600 ease-out preserve-3d cursor-pointer"
                style={{
                  transform: `translate3d(${translateX}px, ${translateY}px, ${translateZ}px) rotateY(${rotateY}deg) scale(${
                    isHovered ? 1.02 : 0.94
                  })`,
                }}
                onMouseEnter={() => setActiveHoveredCard(1)}
                onMouseLeave={() => setActiveHoveredCard(null)}
                onClick={() => openQuickView(product)}
              >
                <div className="relative rounded-2xl overflow-hidden bg-[#0c0c10] border border-white/15 shadow-[0_20px_50px_rgba(0,0,0,0.85)] flex flex-col group">
                  <div className="relative w-full aspect-4/5 overflow-hidden bg-black">
                    <Image
                      src={product.primaryImage}
                      alt={product.name}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-700"
                      sizes="350px"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0c0c10] via-black/30 to-transparent" />

                    <div className="absolute top-3 left-3 px-2.5 py-0.5 rounded bg-white/15 backdrop-blur-md text-white text-[9px] uppercase tracking-wider">
                      Mid-Ground Layer
                    </div>
                  </div>

                  <div className="p-5 flex flex-col justify-between">
                    <div>
                      <span className="text-[10px] uppercase tracking-widest text-[#BFA77A] block">
                        {product.collection}
                      </span>
                      <h4 className="font-serif text-lg text-white group-hover:text-[#DFCCA4] transition-colors truncate">
                        {product.name}
                      </h4>
                      <p className="text-xs text-white/50 truncate mt-0.5">
                        {product.gemstone}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between">
                      <span className="text-base font-sans font-medium text-white">
                        {formatPrice(product.price)}
                      </span>
                      <span className="text-xs text-[#BFA77A] flex items-center gap-1 group-hover:underline">
                        View <ArrowRight className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Card 3: Background Card (Offset Right / Deep Perspective Depth) */}
          {(() => {
            const product = trioProducts[2];
            const isHovered = activeHoveredCard === 2;
            const translateY = scrollYOffset * 0.2 + (isHovered ? -20 : -35);
            const translateX = isHovered ? 160 : 230;
            const translateZ = isHovered ? 110 : -90;
            const rotateY = isHovered ? 2 : -14;

            return (
              <div
                key={`${currentTrio.id}-bg-${product.id}`}
                className="absolute z-10 w-[260px] sm:w-[300px] md:w-[330px] transition-all duration-600 ease-out preserve-3d cursor-pointer"
                style={{
                  transform: `translate3d(${translateX}px, ${translateY}px, ${translateZ}px) rotateY(${rotateY}deg) scale(${
                    isHovered ? 1.02 : 0.88
                  })`,
                }}
                onMouseEnter={() => setActiveHoveredCard(2)}
                onMouseLeave={() => setActiveHoveredCard(null)}
                onClick={() => openQuickView(product)}
              >
                <div className="relative rounded-2xl overflow-hidden bg-[#0a0a0e] border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.95)] flex flex-col group">
                  <div className="relative w-full aspect-4/5 overflow-hidden bg-black">
                    <Image
                      src={product.primaryImage}
                      alt={product.name}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-700"
                      sizes="330px"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0e] via-black/40 to-transparent" />

                    <div className="absolute top-3 left-3 px-2.5 py-0.5 rounded bg-white/10 backdrop-blur-md text-white/70 text-[9px] uppercase tracking-wider">
                      Deep Axis Layer
                    </div>
                  </div>

                  <div className="p-5 flex flex-col justify-between">
                    <div>
                      <span className="text-[10px] uppercase tracking-widest text-[#BFA77A] block">
                        {product.collection}
                      </span>
                      <h4 className="font-serif text-lg text-white group-hover:text-[#DFCCA4] transition-colors truncate">
                        {product.name}
                      </h4>
                      <p className="text-xs text-white/50 truncate mt-0.5">
                        {product.metal}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between">
                      <span className="text-base font-sans font-medium text-white">
                        {formatPrice(product.price)}
                      </span>
                      <span className="text-xs text-[#BFA77A] flex items-center gap-1 group-hover:underline">
                        View <ArrowRight className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>

        {/* Narrative Description & Collection Tabs */}
        <div className="mt-12 pt-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-6">
          <p className="text-sm text-white/60 max-w-xl text-center md:text-left leading-relaxed">
            {currentTrio.description}
          </p>

          <div className="flex gap-2">
            {TRIOS.map((t, idx) => (
              <button
                key={t.id}
                onClick={() => setActiveTrioIndex(idx)}
                className={`px-4 py-2 rounded-full text-xs font-sans transition-all duration-300 ${
                  activeTrioIndex === idx
                    ? "bg-[#BFA77A] text-black font-semibold shadow-md"
                    : "bg-white/5 hover:bg-white/10 text-white/70 border border-white/10"
                }`}
              >
                {t.title.split(" Trilogy")[0]}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
