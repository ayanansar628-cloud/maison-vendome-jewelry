"use client";

import React, { useRef, useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Eye,
  ShieldCheck,
  ArrowRight,
  ArrowDown,
  ArrowUpRight,
  Gem,
} from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PRODUCTS } from "@/data/products";
import { useQuickView } from "@/context/QuickViewContext";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface ShowroomCategoryConfig {
  id: string;
  slug: string;
  number: string;
  label: string;
  frenchTitle: string;
  badge: string;
  subtitle: string;
  description: string;
  centerpiece: (typeof PRODUCTS)[0];
  pedestalLeft: (typeof PRODUCTS)[0];
  pedestalRight: (typeof PRODUCTS)[0];
  countText: string;
}

const SHOWROOM_CATEGORIES: ShowroomCategoryConfig[] = [
  {
    id: "rings",
    slug: "rings",
    number: "01",
    label: "Rings",
    frenchTitle: "Bagues & Solitaires",
    badge: "Solitaire Vault",
    subtitle: "Monumental Center Stones & Micro-Pavé",
    description:
      "Type IIa Nitrogen-free pure carbon and unheated royal sapphires sculpted into royal hand crowns.",
    centerpiece: PRODUCTS[2], // L'Étoile Solitaire 5.20ct Diamond Ring
    pedestalLeft: PRODUCTS[3], // The Ceylon Royal Sapphire Halo Ring
    pedestalRight: PRODUCTS[4], // The Burmese Pigeon Blood Ruby Ring
    countText: "22 Creations",
  },
  {
    id: "necklaces",
    slug: "necklaces",
    number: "02",
    label: "Necklaces",
    frenchTitle: "Colliers & Rivières",
    badge: "Haute Joaillerie",
    subtitle: "Cascading Radiance & Rivière Masterworks",
    description:
      "Sculpted to trace the collarbone with fluid grace, set with certified D-Flawless diamonds and rare emeralds.",
    centerpiece: PRODUCTS[0], // The Vendôme Royal Rivière Necklace
    pedestalLeft: PRODUCTS[1], // The Empress Emerald & Diamond Cascade
    pedestalRight: PRODUCTS[11], // The Celestial Crescent Diamond Talisman
    countText: "14 Creations",
  },
  {
    id: "earrings",
    slug: "earrings",
    number: "03",
    label: "Earrings",
    frenchTitle: "Boucles d'Oreilles",
    badge: "Bespoke Cut",
    subtitle: "Chandelier Cascades & Golden South Sea Pearls",
    description:
      "Architectural light catchers, suspended pear-cut diamonds, and luminous South Sea golden pearls.",
    centerpiece: PRODUCTS[5], // Imperial Chandelier Diamond Drop Earrings
    pedestalLeft: PRODUCTS[6], // South Sea Golden Pearl & Diamond Drops
    pedestalRight: PRODUCTS[1], // The Empress Emerald & Diamond Cascade
    countText: "18 Creations",
  },
  {
    id: "bracelets",
    slug: "bracelets",
    number: "04",
    label: "Bracelets",
    frenchTitle: "Bracelets & Manchettes",
    badge: "Articulated Flexion",
    subtitle: "Articulated Diamond Rivières & Platinum Flexion",
    description:
      "Engineered with hidden platinum clasps and 15 carats of continuous diamond fire flexing with every gesture.",
    centerpiece: PRODUCTS[8], // Haute Rivière 15ct Diamond Tennis Bracelet
    pedestalLeft: PRODUCTS[9], // The 1928 Art Déco Geometric Bangle
    pedestalRight: PRODUCTS[7], // The Vendôme Serpent d'Or Diamond Bangle
    countText: "12 Creations",
  },
  {
    id: "bangles",
    slug: "bangles",
    number: "05",
    label: "Bangles",
    frenchTitle: "Joncs Précieux",
    badge: "Heritage 18K",
    subtitle: "Solid 18K Gold & Pavé Diamond Encirclements",
    description:
      "Timeless silhouettes in hand-polished yellow gold, rose gold, and platinum with pavé diamond edging.",
    centerpiece: PRODUCTS[7], // The Vendôme Serpent d'Or Diamond Bangle
    pedestalLeft: PRODUCTS[9], // The 1928 Art Déco Geometric Bangle
    pedestalRight: PRODUCTS[8], // Haute Rivière 15ct Diamond Tennis Bracelet
    countText: "9 Creations",
  },
  {
    id: "bridal",
    slug: "bridal",
    number: "06",
    label: "Bridal",
    frenchTitle: "Haute Mariage",
    badge: "Royal Bridal",
    subtitle: "Eternal Vows & Royal Parures",
    description:
      "Tiaras, wedding parures, and heirloom engagement masterpieces designed for a lifetime of devotion.",
    centerpiece: PRODUCTS[10], // The Royal Bridal Tiara & Rivière Parure
    pedestalLeft: PRODUCTS[2], // L'Étoile Solitaire 5.20ct Diamond Ring
    pedestalRight: PRODUCTS[0], // The Vendôme Royal Rivière Necklace
    countText: "16 Creations",
  },
  {
    id: "diamonds",
    slug: "diamonds",
    number: "07",
    label: "Rare Gems",
    frenchTitle: "Pierres Rares & Diamants",
    badge: "Type IIa Rare",
    subtitle: "Type IIa Pure Carbon & Unheated Royal Velvets",
    description:
      "Rare natural gems selected for supreme brilliance, unheated saturation, and GIA & Gübelin certification.",
    centerpiece: PRODUCTS[3], // The Ceylon Royal Sapphire Halo Ring
    pedestalLeft: PRODUCTS[4], // The Burmese Pigeon Blood Ruby Ring
    pedestalRight: PRODUCTS[1], // The Empress Emerald & Diamond Cascade
    countText: "26 Creations",
  },
];

export function ImmersivePortalScroll() {
  const containerRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const p1Ref = useRef<HTMLDivElement>(null);
  const p2Ref = useRef<HTMLDivElement>(null);
  const p3Ref = useRef<HTMLDivElement>(null);
  const { openQuickView } = useQuickView();

  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [activeCategoryIndex, setActiveCategoryIndex] = useState<number>(0);
  const [activePedestal, setActivePedestal] = useState<number>(1);
  const [isTransitioning, setIsTransitioning] = useState<boolean>(false);

  const currentCategory = SHOWROOM_CATEGORIES[activeCategoryIndex];
  const centerRing = currentCategory.centerpiece;
  const leftProduct = currentCategory.pedestalLeft;
  const rightProduct = currentCategory.pedestalRight;

  useEffect(() => {
    if (typeof window === "undefined") return;

    const isMobile = window.innerWidth < 768;
    const offset = isMobile ? 30 : 100;

    const ctx = gsap.context(() => {
      if (headerRef.current) {
        gsap.fromTo(
          headerRef.current,
          { y: -30, opacity: 0.2 },
          {
            y: 0,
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

      if (p1Ref.current && p2Ref.current && p3Ref.current) {
        const pedTrigger = {
          trigger: p2Ref.current,
          start: isMobile ? "top 88%" : "top 85%",
          end: isMobile ? "center 55%" : "center 50%",
          scrub: 0.8,
        };
        const sideTrigger = isMobile
          ? {
              trigger: p1Ref.current,
              start: "top 92%",
              end: "top 58%",
              scrub: 0.8,
            }
          : pedTrigger;

        gsap.fromTo(
          p1Ref.current,
          { x: -offset, opacity: 0.2, scale: 0.95 },
          { x: 0, opacity: 1, scale: 1, ease: "none", scrollTrigger: sideTrigger }
        );

        gsap.fromTo(
          p3Ref.current,
          { x: offset, opacity: 0.2, scale: 0.95 },
          { x: 0, opacity: 1, scale: 1, ease: "none", scrollTrigger: sideTrigger }
        );

        gsap.fromTo(
          p2Ref.current,
          { y: isMobile ? 35 : 60, opacity: 0.2, scale: 0.93 },
          { y: 0, opacity: 1, scale: 1, ease: "none", scrollTrigger: pedTrigger }
        );
      }
    }, containerRef);

    return () => ctx.revert();
  }, []);

  // Smooth Category Switch with Cross-fade
  const handleCategoryChange = (index: number) => {
    if (index === activeCategoryIndex) return;
    setIsTransitioning(true);
    setActiveCategoryIndex(index);
    setActivePedestal(1); // focus on center hero
    setTimeout(() => {
      setIsTransitioning(false);
    }, 280);
  };

  // Mouse Parallax for 3D Camera Tilt
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5; // -0.5 to 0.5
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setMousePos({ x: x * 14, y: y * 14 });
  };

  const resetMouseMove = () => {
    setMousePos({ x: 0, y: 0 });
  };

  return (
    <section
      ref={containerRef}
      id="immersive-showroom"
      onMouseMove={handleMouseMove}
      onMouseLeave={resetMouseMove}
      className="relative w-full min-h-0 md:min-h-[920px] lg:min-h-[1020px] py-12 sm:py-24 md:py-32 bg-[#000000] text-white overflow-hidden border-t border-white/10 [perspective:1400px]"
    >
      {/* Dynamic Background Showroom Illumination */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Overhead Spotlights illuminating the Showroom Pedestals */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[90vw] max-w-[1200px] h-[600px] bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,0.15)_0%,rgba(191,195,200,0.06)_40%,transparent_75%)]" />
        <div className="absolute bottom-0 inset-x-0 h-64 bg-gradient-to-t from-[#000000] via-[#000000]/80 to-transparent z-10" />

        {/* Ambient Silver Floor Light Grid */}
        <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#BFC3C8_1.2px,transparent_1.2px)] [background-size:48px_48px]" />

        {/* Floating Diamond Dust Particles */}
        <div className="absolute top-1/4 left-1/6 w-2 h-2 rounded-full bg-white blur-[1px] animate-pulse" />
        <div className="absolute top-1/3 right-1/5 w-1.5 h-1.5 rounded-full bg-[#BFC3C8] blur-[0.5px] animate-ping" />
        <div className="absolute top-2/3 left-1/4 w-2 h-2 rounded-full bg-white/80 blur-[1px] animate-pulse" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 relative z-10">
        {/* Header HUD: World Indicator & 7 Category Selector */}
        <div
          ref={headerRef}
          className="flex flex-col lg:flex-row items-start lg:items-end justify-between mb-8 sm:mb-12 gap-6 will-change-transform"
        >
          <div>
            <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-[10px] sm:text-[11px] uppercase tracking-[0.28em] text-[#FFFFFF] mb-4 shadow-[0_0_20px_rgba(255,255,255,0.15)]">
              <span className="w-2 h-2 rounded-full bg-white animate-ping" />
              <span>3D Haute Joaillerie Sanctuary</span>
              <span className="text-white/40">•</span>
              <span className="text-[#BFC3C8]">Place Vendôme Paris</span>
            </div>

            <h2 className="font-serif text-3xl sm:text-5xl md:text-6xl text-white font-light tracking-tight leading-[1.08]">
              The Virtual Showroom
              <br />
              <span className="italic font-light silver-gradient-text">
                World & Masterpiece Portals.
              </span>
            </h2>
          </div>

          <div className="max-w-xl w-full">
            <p className="hidden md:block text-xs sm:text-sm text-[#E8E8E8]/80 font-sans leading-relaxed mb-4">
              Select any of the 7 Haute Joaillerie categories below. Explore spatial depth, inspect
              pedestal masterworks in real time, and click directly to open any creation.
            </p>

            {/* 
              7 TEXT CATEGORY SELECTOR PILLS
              - Editorial typography with numbers
              - Frosted glass and glowing metallic white active pill
            */}
            <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto pb-2 scrollbar-none">
              {SHOWROOM_CATEGORIES.map((cat, idx) => {
                const isActive = activeCategoryIndex === idx;
                return (
                  <button
                    key={cat.id}
                    onClick={() => handleCategoryChange(idx)}
                    className={`group/tab relative px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-full text-[11px] sm:text-xs font-mono uppercase tracking-[0.16em] transition-all duration-300 cursor-pointer whitespace-nowrap border flex items-center gap-1.5 active:scale-95 ${
                      isActive
                        ? "bg-white text-black border-white font-bold shadow-[0_0_20px_rgba(255,255,255,0.4)] scale-102"
                        : "bg-white/5 text-white/70 hover:text-white border-white/15 hover:border-white/40 hover:bg-white/10"
                    }`}
                  >
                    <span
                      className={`text-[9px] font-mono ${
                        isActive ? "text-black/60 font-semibold" : "text-[#BFC3C8]/60"
                      }`}
                    >
                      {cat.number}.
                    </span>
                    <span className="font-semibold">{cat.label}</span>
                    {isActive && (
                      <span className="w-1.5 h-1.5 rounded-full bg-black inline-block animate-pulse" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Active Category Meta Bar with Direct Open & Shop Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 mt-3 pt-3 border-t border-white/10 text-xs">
              <div className="flex items-center gap-2">
                <span className="font-serif italic text-white text-sm">
                  {currentCategory.frenchTitle}
                </span>
                <span className="text-white/30">•</span>
                <span className="font-mono text-[10px] text-[#BFC3C8] uppercase tracking-wider">
                  {currentCategory.subtitle}
                </span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <Link
                  href={`/product/${centerRing.slug}`}
                  className="px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white text-white hover:text-black border border-white/20 transition-all text-[11px] uppercase tracking-wider font-semibold flex items-center gap-1.5 group/btn cursor-pointer shadow-sm"
                  title={`Open ${centerRing.name}`}
                >
                  <span>Open Flagship</span>
                  <ArrowRight className="w-3 h-3 transition-transform group-hover/btn:translate-x-1" />
                </Link>

                <Link
                  href={`/shop?category=${currentCategory.slug}`}
                  className="px-3.5 py-1.5 rounded-full bg-white/5 hover:bg-white/15 text-[#BFC3C8] hover:text-white border border-white/10 transition-all text-[11px] uppercase tracking-wider font-medium flex items-center gap-1.5 cursor-pointer"
                  title={`View all ${currentCategory.label} in Shop`}
                >
                  <span>Explore in Shop</span>
                  <ArrowUpRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* ===================================================================
            3D SHOWROOM RUNWAY: 3 MONUMENTAL PEDESTALS (DYNAMIC PER CATEGORY)
        =================================================================== */}
        <div
          className={`relative w-full py-6 sm:py-10 flex items-center justify-center transition-all duration-500 ease-out preserve-3d ${
            isTransitioning ? "opacity-40 scale-[0.98]" : "opacity-100 scale-100"
          }`}
          style={{
            transform: `rotateY(${mousePos.x}deg) rotateX(${-mousePos.y * 0.6}deg)`,
          }}
        >
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-8 lg:gap-10 w-full items-stretch preserve-3d">
            {/* =========================================================
                PEDESTAL 1 (LEFT): Pedestal Left Masterwork
            ========================================================= */}
            <div
              ref={p1Ref}
              className={`order-2 md:order-none relative rounded-2xl md:rounded-3xl p-3 sm:p-7 bg-gradient-to-b from-[#111111] via-[#090909] to-[#040404] border transition-all duration-700 flex flex-col justify-between group shadow-[0_30px_80px_rgba(0,0,0,0.9)] preserve-3d cursor-pointer pedestal-float-1 will-change-transform ${
                activePedestal === 0
                  ? "border-white ring-2 ring-white/50 md:scale-103 sm:-translate-y-4 shadow-[0_35px_90px_rgba(255,255,255,0.18)] z-20"
                  : "border-white/15 hover:border-white/40 sm:translate-y-2 opacity-85 hover:opacity-100 z-10"
              }`}
              onClick={() => setActivePedestal(0)}
            >
              <div>
                {/* Floating Badge */}
                <div className="flex items-center justify-between gap-1 mb-2.5 md:mb-4">
                  <span className="px-2 py-0.5 md:px-3 md:py-1 rounded-full bg-black/80 backdrop-blur-md border border-white/20 text-[8px] sm:text-[10px] font-mono uppercase tracking-wider md:tracking-widest text-white shadow-sm truncate">
                    Pedestal 01<span className="hidden sm:inline"> • Masterpiece</span>
                  </span>
                  <span className="text-[10px] sm:text-xs font-mono text-[#BFC3C8] shrink-0">
                    {leftProduct.caratWeight.split(" ")[0]}<span className="hidden sm:inline"> Carats</span><span className="sm:hidden">ct</span>
                  </span>
                </div>

                {/* Masterpiece Floating Stage with Animated Shimmer Sweep */}
                <Link
                  href={`/product/${leftProduct.slug}`}
                  className="block relative aspect-square w-full rounded-xl md:rounded-2xl overflow-hidden bg-[#050505] mb-3 md:mb-5 border border-white/10 group-hover:border-white/40 transition-colors shadow-inner"
                >
                  <Image
                    src={leftProduct.primaryImage}
                    alt={leftProduct.name}
                    fill
                    priority
                    className="object-cover object-center filter brightness-105 group-hover:scale-110 transition-transform duration-700 ease-out"
                    sizes="(max-width: 768px) 50vw, 380px"
                  />

                  {/* Silky Specular Light Ray Sweep Animation */}
                  <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-xl md:rounded-2xl">
                    <div className="w-1/2 h-[220%] -top-1/2 bg-gradient-to-r from-transparent via-white/25 to-transparent transform rotate-35 animate-shimmer-sheen" />
                  </div>

                  {/* Corner Quick View CTA */}
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      openQuickView(leftProduct);
                    }}
                    className="absolute bottom-2 right-2 md:bottom-3 md:right-3 p-1.5 md:p-2.5 rounded-full bg-black/80 hover:bg-white text-white hover:text-black border border-white/20 transition-all shadow-xl cursor-pointer hover:scale-110 z-20"
                    title="Quick Inspect"
                  >
                    <Eye className="w-3.5 h-3.5 md:w-4 md:h-4" />
                  </button>
                </Link>

                {/* Information */}
                <div>
                  <span className="text-[9px] md:text-[10px] uppercase tracking-[0.15em] md:tracking-[0.25em] text-[#BFC3C8] font-mono block truncate">
                    {leftProduct.metal} • {leftProduct.gemstone.split(" ")[0]}
                  </span>
                  <Link href={`/product/${leftProduct.slug}`}>
                    <h3 className="font-serif text-sm sm:text-xl text-white group-hover:text-[#FFFFFF] transition-colors mt-0.5 truncate hover:underline">
                      {leftProduct.name}
                    </h3>
                  </Link>
                  <p className="hidden md:block text-[11px] md:text-xs text-white/60 font-sans line-clamp-2 mt-1 md:mt-2 leading-relaxed">
                    {leftProduct.shortDescription}
                  </p>
                </div>
              </div>

              {/* Clean Action Footer */}
              <div className="mt-3 pt-3 md:mt-5 md:pt-4 border-t border-white/10 flex items-center justify-between">
                <Link
                  href={`/product/${leftProduct.slug}`}
                  className="px-3 py-1.5 md:px-4 md:py-2 rounded-full bg-white/10 hover:bg-white text-white hover:text-black border border-white/20 transition-all text-[10px] md:text-xs uppercase tracking-wider md:tracking-widest font-semibold flex items-center gap-1 md:gap-1.5 group/link cursor-pointer"
                >
                  <span className="sm:hidden">Inspect</span>
                  <span className="hidden sm:inline">Inspect Creation</span>
                  <ArrowRight className="w-3 h-3 md:w-3.5 md:h-3.5 transition-transform group-hover/link:translate-x-1" />
                </Link>
                <span className="hidden sm:inline text-[10px] font-mono text-white/40">GIA Certified</span>
              </div>
            </div>

            {/* =========================================================
                PEDESTAL 2 (CENTER HERO): Flagship Centerpiece
            ========================================================= */}
            <div
              ref={p2Ref}
              className={`order-1 md:order-none col-span-2 md:col-span-1 relative rounded-2xl md:rounded-3xl p-4 sm:p-7 md:p-8 bg-gradient-to-b from-[#181818] via-[#0d0d0d] to-[#040404] border transition-all duration-700 flex flex-col justify-between group shadow-[0_40px_100px_rgba(0,0,0,0.95)] preserve-3d cursor-pointer pedestal-float-2 will-change-transform ${
                activePedestal === 1
                  ? "border-white ring-2 ring-white/60 md:scale-105 sm:-translate-y-5 shadow-[0_40px_110px_rgba(255,255,255,0.25)] z-30"
                  : "border-white/20 hover:border-white sm:translate-y-0 opacity-90 hover:opacity-100 z-15"
              }`}
              onClick={() => setActivePedestal(1)}
            >
              {/* Center Spotlight Beacon Halo */}
              <div className="absolute -top-12 left-1/2 -translate-x-1/2 w-48 h-48 bg-white/15 rounded-full blur-[50px] pointer-events-none animate-pulse" />

              <div>
                {/* Top Center Badge */}
                <div className="flex items-center justify-between mb-4 relative z-10">
                  <span className="px-3.5 py-1 rounded-full bg-white text-black text-[9px] sm:text-[10px] font-mono uppercase tracking-widest font-bold shadow-[0_0_15px_rgba(255,255,255,0.5)]">
                    Crown Centrepiece • {currentCategory.label}
                  </span>
                  <span className="text-xs font-mono text-white font-semibold">
                    {centerRing.caratWeight.split(" ")[0]} FL
                  </span>
                </div>

                {/* Monumental Center Gemstone Showcase with Specular Sweep */}
                <Link
                  href={`/product/${centerRing.slug}`}
                  className="block relative aspect-square w-full rounded-2xl overflow-hidden bg-black mb-5 border border-white/20 group-hover:border-white transition-colors shadow-2xl"
                >
                  <Image
                    src={centerRing.primaryImage}
                    alt={centerRing.name}
                    fill
                    priority
                    className="object-cover object-center filter brightness-110 group-hover:scale-110 transition-transform duration-700 ease-out"
                    sizes="(max-width: 768px) 100vw, 420px"
                  />

                  {/* Silky Specular Light Ray Sweep Animation */}
                  <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-2xl">
                    <div className="w-1/2 h-[220%] -top-1/2 bg-gradient-to-r from-transparent via-white/30 to-transparent transform rotate-35 animate-shimmer-sheen" />
                  </div>

                  {/* Masterwork Solitaire Pill */}
                  <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-black/85 backdrop-blur-md border border-white/20 text-[9px] font-mono text-[#BFC3C8] flex items-center shadow-md">
                    <span>{currentCategory.badge}</span>
                  </div>

                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      openQuickView(centerRing);
                    }}
                    className="absolute bottom-3 right-3 p-3 rounded-full bg-white text-black hover:bg-[#BFC3C8] transition-all shadow-xl cursor-pointer hover:scale-110 z-20"
                    title="Quick Inspect"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                </Link>

                {/* Information */}
                <div className="relative z-10">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] uppercase tracking-[0.25em] text-[#BFC3C8] font-mono">
                      {centerRing.metal}
                    </span>
                    <span className="text-white/40">•</span>
                    <span className="text-[10px] font-mono text-white/60">
                      {centerRing.gemstone}
                    </span>
                  </div>

                  <Link href={`/product/${centerRing.slug}`}>
                    <h3 className="font-serif text-xl sm:text-2xl text-white group-hover:text-white transition-colors hover:underline">
                      {centerRing.name}
                    </h3>
                  </Link>
                  <p className="hidden md:block text-xs sm:text-sm text-[#E8E8E8]/80 font-sans line-clamp-2 mt-2 leading-relaxed">
                    {centerRing.shortDescription}
                  </p>
                </div>
              </div>

              {/* Action Area */}
              <div className="mt-5 pt-4 border-t border-white/15 flex flex-col gap-2.5">
                <Link
                  href={`/product/${centerRing.slug}`}
                  className="w-full py-3 rounded-full bg-white text-black hover:bg-[#BFC3C8] transition-all text-xs uppercase tracking-widest font-semibold flex items-center justify-center gap-2 shadow-[0_0_25px_rgba(255,255,255,0.35)] group/btn cursor-pointer"
                >
                  <span>Experience Creation</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover/btn:translate-x-1" />
                </Link>

                {/* Sub-bar with Certified Badge & Macro Gateway */}
                <div className="flex items-center justify-between text-[10px] font-mono text-white/50 px-1 pt-0.5">
                  <span className="flex items-center gap-1 text-white/70">
                    <ShieldCheck className="w-3 h-3 text-[#BFC3C8]" />
                    <span>GIA Certified Masterpiece</span>
                  </span>

                  <a
                    href="#macro-experience"
                    className="text-[#BFC3C8] hover:text-white flex items-center gap-1 transition-colors group/macro cursor-pointer"
                  >
                    <span>Macro Analysis</span>
                    <ArrowDown className="w-3 h-3 transition-transform group-hover/macro:translate-y-0.5" />
                  </a>
                </div>
              </div>
            </div>

            {/* =========================================================
                PEDESTAL 3 (RIGHT): Pedestal Right Masterwork
            ========================================================= */}
            <div
              ref={p3Ref}
              className={`order-3 md:order-none relative rounded-2xl md:rounded-3xl p-3 sm:p-7 bg-gradient-to-b from-[#111111] via-[#090909] to-[#040404] border transition-all duration-700 flex flex-col justify-between group shadow-[0_30px_80px_rgba(0,0,0,0.9)] preserve-3d cursor-pointer pedestal-float-3 will-change-transform ${
                activePedestal === 2
                  ? "border-white ring-2 ring-white/50 md:scale-103 sm:-translate-y-4 shadow-[0_35px_90px_rgba(255,255,255,0.18)] z-20"
                  : "border-white/15 hover:border-white/40 sm:translate-y-2 opacity-85 hover:opacity-100 z-10"
              }`}
              onClick={() => setActivePedestal(2)}
            >
              <div>
                {/* Floating Badge */}
                <div className="flex items-center justify-between gap-1 mb-2.5 md:mb-4">
                  <span className="px-2 py-0.5 md:px-3 md:py-1 rounded-full bg-black/80 backdrop-blur-md border border-white/20 text-[8px] sm:text-[10px] font-mono uppercase tracking-wider md:tracking-widest text-white shadow-sm truncate">
                    Pedestal 03<span className="hidden sm:inline"> • Rare Masterwork</span>
                  </span>
                  <span className="text-[10px] sm:text-xs font-mono text-[#BFC3C8] shrink-0">
                    {rightProduct.caratWeight.split(" ")[0]}<span className="hidden sm:inline"> Carats</span><span className="sm:hidden">ct</span>
                  </span>
                </div>

                {/* Masterpiece Floating Stage with Animated Shimmer */}
                <Link
                  href={`/product/${rightProduct.slug}`}
                  className="block relative aspect-square w-full rounded-xl md:rounded-2xl overflow-hidden bg-[#050505] mb-3 md:mb-5 border border-white/10 group-hover:border-white/40 transition-colors shadow-inner"
                >
                  <Image
                    src={rightProduct.primaryImage}
                    alt={rightProduct.name}
                    fill
                    priority
                    className="object-cover object-center filter brightness-105 group-hover:scale-110 transition-transform duration-700 ease-out"
                    sizes="(max-width: 768px) 50vw, 380px"
                  />

                  {/* Silky Specular Light Ray Sweep Animation */}
                  <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-xl md:rounded-2xl">
                    <div className="w-1/2 h-[220%] -top-1/2 bg-gradient-to-r from-transparent via-white/25 to-transparent transform rotate-35 animate-shimmer-sheen" />
                  </div>

                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      openQuickView(rightProduct);
                    }}
                    className="absolute bottom-2 right-2 md:bottom-3 md:right-3 p-1.5 md:p-2.5 rounded-full bg-black/80 hover:bg-white text-white hover:text-black border border-white/20 transition-all shadow-xl cursor-pointer hover:scale-110 z-20"
                    title="Quick Inspect"
                  >
                    <Eye className="w-3.5 h-3.5 md:w-4 md:h-4" />
                  </button>
                </Link>

                {/* Information */}
                <div>
                  <span className="text-[9px] md:text-[10px] uppercase tracking-[0.15em] md:tracking-[0.25em] text-[#BFC3C8] font-mono block truncate">
                    {rightProduct.metal} • {rightProduct.gemstone.split(" ")[0]}
                  </span>
                  <Link href={`/product/${rightProduct.slug}`}>
                    <h3 className="font-serif text-sm sm:text-xl text-white group-hover:text-[#FFFFFF] transition-colors mt-0.5 truncate hover:underline">
                      {rightProduct.name}
                    </h3>
                  </Link>
                  <p className="hidden md:block text-[11px] md:text-xs text-white/60 font-sans line-clamp-2 mt-1 md:mt-2 leading-relaxed">
                    {rightProduct.shortDescription}
                  </p>
                </div>
              </div>

              {/* Clean Action Footer */}
              <div className="mt-3 pt-3 md:mt-5 md:pt-4 border-t border-white/10 flex items-center justify-between">
                <Link
                  href={`/product/${rightProduct.slug}`}
                  className="px-3 py-1.5 md:px-4 md:py-2 rounded-full bg-white/10 hover:bg-white text-white hover:text-black border border-white/20 transition-all text-[10px] md:text-xs uppercase tracking-wider md:tracking-widest font-semibold flex items-center gap-1 md:gap-1.5 group/link cursor-pointer"
                >
                  <span className="sm:hidden">Inspect</span>
                  <span className="hidden sm:inline">Inspect Creation</span>
                  <ArrowRight className="w-3 h-3 md:w-3.5 md:h-3.5 transition-transform group-hover/link:translate-x-1" />
                </Link>
                <span className="hidden sm:inline text-[10px] font-mono text-white/40">Gübelin Certified</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Gateway Transition Bar to Macro Gemology */}
        <div className="mt-12 sm:mt-16 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="flex items-center gap-3">
            <span className="w-2.5 h-2.5 rounded-full bg-white animate-pulse" />
            <span className="text-xs font-mono uppercase tracking-[0.25em] text-white">
              Gateway to Cinematic Macro Gemology & Optical Fire
            </span>
          </div>

          <a
            href="#macro-experience"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] font-semibold text-white hover:text-[#BFC3C8] transition-colors group cursor-pointer"
          >
            <span>Proceed to Macro Gemology</span>
            <ArrowDown className="w-4 h-4 transition-transform group-hover:translate-y-1 text-white" />
          </a>
        </div>
      </div>

      <style jsx>{`
        @keyframes pedestalLevitate1 {
          0%,
          100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-8px);
          }
        }
        @keyframes pedestalLevitate2 {
          0%,
          100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-12px);
          }
        }
        @keyframes pedestalLevitate3 {
          0%,
          100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-7px);
          }
        }
        @keyframes sheenSweep {
          0% {
            transform: translateX(-150%) rotate(35deg);
            opacity: 0;
          }
          30% {
            opacity: 0.8;
          }
          60% {
            transform: translateX(180%) rotate(35deg);
            opacity: 0;
          }
          100% {
            transform: translateX(180%) rotate(35deg);
            opacity: 0;
          }
        }
        .pedestal-float-1 {
          animation: pedestalLevitate1 7s ease-in-out infinite;
        }
        .pedestal-float-2 {
          animation: pedestalLevitate2 6s ease-in-out infinite 0.5s;
        }
        .pedestal-float-3 {
          animation: pedestalLevitate3 8s ease-in-out infinite 1s;
        }
        .animate-shimmer-sheen {
          animation: sheenSweep 4.5s cubic-bezier(0.4, 0, 0.2, 1) infinite;
        }
      `}</style>
    </section>
  );
}
