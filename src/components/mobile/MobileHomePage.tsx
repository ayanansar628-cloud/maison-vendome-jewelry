"use client";

import React, { useRef, useState, useEffect } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PRODUCTS } from "@/data/products";
import { useCurrency } from "@/context/CurrencyContext";

// 5 Dedicated Haute Joaillerie Hero Designs highlighting fine jewellery worn by models
const HERO_DESIGNS = [
  {
    id: "riviere",
    title: "The Vendôme Royal Rivière",
    tagline: "Graduated D-Flawless diamond cascade contouring collarbone",
    gemstoneTag: "38.50 Carats • Platinum 950",
    product: PRODUCTS[0],
    videoSrc: "/videos/model-necklace-riviere.mp4",
    posterSrc: "/images/campaign/model-necklace-riviere.jpg",
    chipLabel: "01. Diamond Rivière",
  },
  {
    id: "emerald",
    title: "The Empress Emerald Cascade",
    tagline: "Untreated royal Colombian emeralds & marquise diamonds",
    gemstoneTag: "24.60ct Emerald • Marquise Fire",
    product: PRODUCTS[1],
    videoSrc: "/videos/model-emerald-cascade.mp4",
    posterSrc: "/images/campaign/model-emerald-cascade.jpg",
    chipLabel: "02. Empress Emerald",
  },
  {
    id: "earrings",
    title: "Imperial Chandelier Drops",
    tagline: "Articulated light catchers framing the jawline",
    gemstoneTag: "12.80 Carats • Platinum 950",
    product: PRODUCTS[5],
    videoSrc: "/videos/model-earrings-chandelier.mp4",
    posterSrc: "/images/campaign/model-earrings-chandelier.jpg",
    chipLabel: "03. Chandelier Drops",
  },
  {
    id: "solitaire",
    title: "L'Étoile Solitaire 5.20ct Ring",
    tagline: "Type IIa Nitrogen-free pure optical carbon brilliance",
    gemstoneTag: "5.20ct D-FL • Cathedral Talon",
    product: PRODUCTS[2],
    videoSrc: "/videos/model-solitaire-ring.mp4",
    posterSrc: "/images/campaign/model-solitaire-ring.jpg",
    chipLabel: "04. Solitaire Ring",
  },
  {
    id: "bridal",
    title: "The Royal Bridal Parure",
    tagline: "Heirloom wedding tiara & graduated rivière necklace",
    gemstoneTag: "45.00 Carats • Place Vendôme Seal",
    product: PRODUCTS[10],
    videoSrc: "/videos/model-bridal-parure.mp4",
    posterSrc: "/images/campaign/model-bridal-parure.jpg",
    chipLabel: "05. Royal Bridal",
  },
];

export function MobileHomePage() {
  const { formatPrice } = useCurrency();

  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isHeroInView, setIsHeroInView] = useState(true);
  const [isVisibleOnMobile, setIsVisibleOnMobile] = useState(true);

  const heroSectionRef = useRef<HTMLElement>(null);
  const heroVideoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);
  const chipsScrollRef = useRef<HTMLDivElement>(null);

  // Track whether this mobile hero container is visible (< md)
  useEffect(() => {
    const updateVisibility = () => {
      setIsVisibleOnMobile(
        Boolean(heroSectionRef.current && heroSectionRef.current.offsetParent !== null)
      );
    };
    updateVisibility();
    const mql = window.matchMedia("(min-width: 768px)");
    mql.addEventListener("change", updateVisibility);
    window.addEventListener("resize", updateVisibility);
    return () => {
      mql.removeEventListener("change", updateVisibility);
      window.removeEventListener("resize", updateVisibility);
    };
  }, []);

  // Pause auto-advance whenever the user scrolls past the hero
  useEffect(() => {
    const heroEl = heroSectionRef.current;
    if (!heroEl) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsHeroInView(entry.isIntersecting);
      },
      { threshold: 0.15 }
    );
    observer.observe(heroEl);
    return () => observer.disconnect();
  }, []);

  // Auto-scroll through model designs only while hero is visible and unpaused
  useEffect(() => {
    if (isPaused || !isHeroInView || !isVisibleOnMobile) return;
    const interval = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_DESIGNS.length);
    }, 5200);
    return () => clearInterval(interval);
  }, [isPaused, isHeroInView, isVisibleOnMobile]);

  // Play only the active slide video when hero is visible on mobile
  useEffect(() => {
    heroVideoRefs.current.forEach((vid, idx) => {
      if (!vid) return;
      if (isVisibleOnMobile && isHeroInView && idx === activeSlide) {
        vid.play().catch(() => {});
      } else {
        vid.pause();
      }
    });
  }, [activeSlide, isVisibleOnMobile, isHeroInView]);

  // Center active design chip inside horizontal container only (never scrolls window vertically)
  useEffect(() => {
    const container = chipsScrollRef.current;
    if (!container) return;
    const activeEl = container.children[activeSlide] as HTMLElement | undefined;
    if (!activeEl) return;
    const targetLeft =
      activeEl.offsetLeft - container.clientWidth / 2 + activeEl.offsetWidth / 2;
    container.scrollTo({ left: Math.max(0, targetLeft), behavior: "smooth" });
  }, [activeSlide]);

  const handleTouchStart = (e: React.TouchEvent) => {
    setIsPaused(true);
    touchStartX.current = e.targetTouches[0].clientX;
    touchEndX.current = null;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.targetTouches[0].clientX;
  };

  const handleTouchEnd = () => {
    setIsPaused(false);
    if (touchStartX.current === null || touchEndX.current === null) return;
    const distance = touchStartX.current - touchEndX.current;
    if (distance > 40) {
      setActiveSlide((prev) => (prev + 1) % HERO_DESIGNS.length);
    } else if (distance < -40) {
      setActiveSlide((prev) => (prev - 1 + HERO_DESIGNS.length) % HERO_DESIGNS.length);
    }
    touchStartX.current = null;
    touchEndX.current = null;
  };

  const currentDesign = HERO_DESIGNS[activeSlide];

  return (
    <section
      ref={heroSectionRef}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      className="relative w-full h-[90vh] min-h-[580px] max-h-[780px] flex flex-col justify-end p-4 pb-5 overflow-hidden select-none touch-pan-y bg-[#000000] text-white"
    >
      {/* Multi-Slide Rock-Steady Jewellery-Focused Videos */}
      <div className="absolute inset-0 z-0">
        {HERO_DESIGNS.map((design, idx) => {
          const isNext = idx === (activeSlide + 1) % HERO_DESIGNS.length;
          return (
            <div
              key={design.id}
              className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
                idx === activeSlide ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
              }`}
            >
              <video
                ref={(el) => {
                  heroVideoRefs.current[idx] = el;
                }}
                autoPlay={idx === 0 && isVisibleOnMobile}
                loop
                muted
                playsInline
                preload={
                  isVisibleOnMobile && (idx === 0 || idx === activeSlide || isNext)
                    ? "auto"
                    : "metadata"
                }
                poster={design.posterSrc}
                className="w-full h-full object-cover object-center filter brightness-[0.96]"
              >
                <source src={design.videoSrc} type="video/mp4" />
              </video>
            </div>
          );
        })}

        {/* Subtle Top Vignette for Header Contrasts & Lower Velvet Gradient (Keeps Middle Jewellery Unobstructed) */}
        <div className="absolute top-0 inset-x-0 h-24 bg-gradient-to-b from-black/75 via-black/25 to-transparent z-10 pointer-events-none" />
        <div className="absolute bottom-0 inset-x-0 h-[52%] bg-gradient-to-t from-black via-black/80 via-50% to-transparent z-10 pointer-events-none" />
      </div>

      {/* BOTTOM: Horizontal Scrolling Design Chips + Creation Editorial + CTAs */}
      <div className="relative z-20 space-y-3 pt-4">
        {/* Horizontal Scrolling Design Selector Chips */}
        <div
          ref={chipsScrollRef}
          className="relative flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none px-0.5"
        >
          {HERO_DESIGNS.map((design, idx) => (
            <button
              key={design.id}
              onClick={() => setActiveSlide(idx)}
              className={`px-3 py-1.5 rounded-full text-[10px] font-mono uppercase tracking-wider whitespace-nowrap transition-all duration-300 cursor-pointer border ${
                idx === activeSlide
                  ? "bg-white text-black font-bold border-white shadow-[0_0_15px_rgba(255,255,255,0.4)] scale-105"
                  : "bg-black/60 backdrop-blur-md border-white/20 text-white/75 hover:text-white hover:border-white/40"
              }`}
            >
              {design.chipLabel}
            </button>
          ))}
        </div>

        {/* Active Creation Editorial Details */}
        <div className="space-y-1 animate-in fade-in duration-300">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-[9px] uppercase tracking-[0.2em] text-[#BFC3C8] font-mono">
            <span className="w-1.5 h-1.5 rounded-full bg-white inline-block" />
            <span>{currentDesign.gemstoneTag}</span>
          </div>

          <h1 className="font-serif text-2xl sm:text-3xl text-white font-light tracking-tight leading-tight">
            {currentDesign.title}
          </h1>

          <p className="hidden sm:block text-[11px] text-white/70 font-sans line-clamp-1 leading-snug">
            {currentDesign.tagline}
          </p>

          <div className="flex items-baseline gap-2 pt-0.5">
            <span className="font-sans font-bold text-base text-white">
              {formatPrice(currentDesign.product.price)}
            </span>
            <span className="text-[10px] text-emerald-400 font-mono">
              Armored Delivery Included
            </span>
          </div>
        </div>

        {/* Primary & Secondary Touch Action Buttons */}
        <div className="flex items-center gap-2.5 pt-1">
          <Link
            href={`/product/${currentDesign.product.slug}`}
            className="flex-1 py-3 px-4 rounded-full bg-white text-black font-semibold text-xs uppercase tracking-[0.16em] text-center shadow-[0_0_20px_rgba(255,255,255,0.35)] active:scale-95 transition-transform flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Acquire Creation</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>

          <Link
            href="/shop"
            className="py-3 px-4 rounded-full bg-black/60 backdrop-blur-md border border-white/25 hover:border-white text-white font-medium text-xs uppercase tracking-[0.16em] text-center active:scale-95 transition-transform cursor-pointer"
          >
            All ({PRODUCTS.length})
          </Link>
        </div>
      </div>
    </section>
  );
}
