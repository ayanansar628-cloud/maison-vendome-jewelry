"use client";

import React, { useRef, useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Eye,
  Phone,
  ChevronRight,
  ChevronLeft,
  Sparkles,
  Volume2,
  VolumeX,
} from "lucide-react";
import { PRODUCTS } from "@/data/products";
import { CATEGORIES } from "@/data/categories";
import { VIDEO_CONFIG } from "@/config/videos";
import { useCurrency } from "@/context/CurrencyContext";
import { MobileProductCard } from "./MobileProductCard";

// 5 Dedicated Haute Joaillerie Hero Designs worn by Luxury Models
const HERO_DESIGNS = [
  {
    id: "riviere",
    title: "The Vendôme Royal Rivière",
    frenchSubtitle: "Rivière Royale de la Place Vendôme",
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
    frenchSubtitle: "Cascade Impériale d'Émeraudes",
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
    frenchSubtitle: "Cascades Scintillantes Impériales",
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
    frenchSubtitle: "Solitaire L'Étoile 5.20 Carats",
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
    frenchSubtitle: "Haute Mariage Parure Royale",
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
  const [isVideoMuted, setIsVideoMuted] = useState(true);
  const cinematicVideoRef = useRef<HTMLVideoElement>(null);

  // Hero Scrolling Design Carousel State
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);
  const chipsScrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll through model designs every 5 seconds
  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_DESIGNS.length);
    }, 5200);
    return () => clearInterval(interval);
  }, [isPaused]);

  // Center the active chip in horizontal scroller
  useEffect(() => {
    if (chipsScrollRef.current) {
      const activeEl = chipsScrollRef.current.children[activeSlide] as HTMLElement;
      if (activeEl) {
        activeEl.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
      }
    }
  }, [activeSlide]);

  const handleTouchStart = (e: React.TouchEvent) => {
    setIsPaused(true);
    touchStartX.current = e.targetTouches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.targetTouches[0].clientX;
  };

  const handleTouchEnd = () => {
    setIsPaused(false);
    if (touchStartX.current === null || touchEndX.current === null) return;
    const distance = touchStartX.current - touchEndX.current;
    if (distance > 40) {
      // Swiped Left -> Next design
      setActiveSlide((prev) => (prev + 1) % HERO_DESIGNS.length);
    } else if (distance < -40) {
      // Swiped Right -> Prev design
      setActiveSlide((prev) => (prev - 1 + HERO_DESIGNS.length) % HERO_DESIGNS.length);
    }
    touchStartX.current = null;
    touchEndX.current = null;
  };

  const nextSlide = () => {
    setActiveSlide((prev) => (prev + 1) % HERO_DESIGNS.length);
  };

  const prevSlide = () => {
    setActiveSlide((prev) => (prev - 1 + HERO_DESIGNS.length) % HERO_DESIGNS.length);
  };

  const toggleVideoSound = () => {
    if (cinematicVideoRef.current) {
      cinematicVideoRef.current.muted = !isVideoMuted;
      setIsVideoMuted(!isVideoMuted);
    }
  };

  const currentDesign = HERO_DESIGNS[activeSlide];

  // Curated product slices for mobile shopping sections
  const recommendedProducts = [
    PRODUCTS[2], // L'Étoile Solitaire 5.20ct Diamond Ring
    PRODUCTS[0], // The Vendôme Royal Rivière Necklace
    PRODUCTS[1], // The Empress Emerald & Diamond Cascade
    PRODUCTS[3], // The Ceylon Royal Sapphire Halo Ring
  ];

  const bestsellingProducts = [
    PRODUCTS[8], // Haute Rivière 15ct Diamond Tennis Bracelet
    PRODUCTS[5], // Imperial Chandelier Diamond Drop Earrings
    PRODUCTS[7], // The Vendôme Serpent d'Or Diamond Bangle
    PRODUCTS[4], // The Burmese Pigeon Blood Ruby Ring
  ];

  const newArrivals = [
    PRODUCTS[10], // The Royal Bridal Tiara & Rivière Parure
    PRODUCTS[6],  // South Sea Golden Pearl & Diamond Drops
    PRODUCTS[9],  // The 1928 Art Déco Geometric Bangle
    PRODUCTS[11], // The Celestial Crescent Diamond Talisman
  ];

  // 6 Primary mobile categories
  const mobileCategories = [
    { name: "Rings", slug: "rings", image: "/images/collections/cat-rings.jpg" },
    { name: "Necklaces", slug: "necklaces", image: "/images/collections/cat-necklaces.jpg" },
    { name: "Earrings", slug: "earrings", image: "/images/collections/cat-earrings.jpg" },
    { name: "Bracelets", slug: "bracelets", image: "/images/collections/cat-bracelets.jpg" },
    { name: "Bridal", slug: "bridal", image: "/images/collections/cat-bridal.jpg" },
    { name: "New Arrivals", slug: "new-arrivals", image: "/images/collections/cat-new.jpg" },
  ];

  return (
    <div className="w-full bg-[#000000] text-white">
      {/* ===================================================================
          1. IMMERSIVE MOBILE HERO DESIGN REEL
          - High fashion models wearing luxury jewellery with razor-sharp focus
          - Continuously scrolling / sliding designs with interactive touch
      =================================================================== */}
      <section
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className="relative w-full h-[88vh] min-h-[580px] max-h-[740px] flex flex-col justify-between p-4 pb-5 overflow-hidden select-none"
      >
        {/* Multi-Slide Video Backgrounds with Cross-Fade */}
        <div className="absolute inset-0 z-0">
          {HERO_DESIGNS.map((design, idx) => (
            <div
              key={design.id}
              className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
                idx === activeSlide ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
              }`}
            >
              <video
                autoPlay
                loop
                muted
                playsInline
                poster={design.posterSrc}
                className="w-full h-full object-cover object-top filter brightness-[0.88]"
              >
                <source src={design.videoSrc} type="video/mp4" />
              </video>
            </div>
          ))}

          {/* Deep Chiaroscuro Atmospheric Vignette */}
          <div className="absolute inset-0 z-10 bg-gradient-to-t from-black via-black/55 via-45% to-black/20 pointer-events-none" />
          <div className="absolute top-0 inset-x-0 h-28 bg-gradient-to-b from-black/80 to-transparent z-10 pointer-events-none" />
        </div>

        {/* TOP: Segmented Story Progress Bars (5 Design Stages) */}
        <div className="relative z-20 pt-2 px-1">
          <div className="flex items-center gap-1.5 w-full">
            {HERO_DESIGNS.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setActiveSlide(idx)}
                className="flex-1 h-1 rounded-full bg-white/20 overflow-hidden cursor-pointer"
                aria-label={`Jump to design ${idx + 1}`}
              >
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    idx === activeSlide
                      ? "bg-white shadow-[0_0_10px_rgba(255,255,255,0.9)] w-full"
                      : idx < activeSlide
                      ? "bg-white/80 w-full"
                      : "w-0"
                  }`}
                />
              </button>
            ))}
          </div>

          {/* Telemetry pill */}
          <div className="flex items-center justify-between mt-2.5 text-[9px] font-mono uppercase tracking-[0.22em] text-[#BFC3C8]">
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
              <span>Design 0{activeSlide + 1} of 0{HERO_DESIGNS.length}</span>
            </span>
            <span className="text-white/60">Place Vendôme • Paris</span>
          </div>
        </div>

        {/* SIDE THUMB CHEVRONS FOR INSTANT ONE-HAND DESIGN SWITCHING */}
        <button
          onClick={prevSlide}
          aria-label="Previous Design"
          className="absolute left-2.5 top-[45%] -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-black/45 backdrop-blur-md border border-white/20 flex items-center justify-center text-white/80 active:scale-90 transition-transform shadow-lg cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <button
          onClick={nextSlide}
          aria-label="Next Design"
          className="absolute right-2.5 top-[45%] -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-black/45 backdrop-blur-md border border-white/20 text-white/80 active:scale-90 transition-transform shadow-lg cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>

        {/* BOTTOM: Horizontal Scrolling Design Chips + Creation Editorial + CTAs */}
        <div className="relative z-20 space-y-3 pt-4">
          {/* 1. Horizontal Scrolling Design Selector Chips ("dusra design scroll hota rah") */}
          <div
            ref={chipsScrollRef}
            className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none px-0.5"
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

          {/* 2. Active Creation Editorial Details */}
          <div className="space-y-1 animate-in fade-in duration-300">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-[9px] uppercase tracking-[0.2em] text-[#BFC3C8] font-mono">
              <Sparkles className="w-2.5 h-2.5 text-white" />
              <span>{currentDesign.gemstoneTag}</span>
            </div>

            <h1 className="font-serif text-2xl sm:text-3xl text-white font-light tracking-tight leading-tight">
              {currentDesign.title}
            </h1>

            <p className="text-[11px] text-white/70 font-sans line-clamp-1 leading-snug">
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

          {/* 3. Primary & Secondary Touch Action Buttons */}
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

      {/* ===================================================================
          2. HORIZONTAL CATEGORY SWIPE NAVIGATION
          - Compact visual circles for fast 1-hand thumb swiping
      =================================================================== */}
      <section className="py-4 border-y border-white/10 bg-[#060608] sticky top-16 z-20 backdrop-blur-xl bg-black/85">
        <div className="flex items-center gap-3 overflow-x-auto px-4 scrollbar-none">
          {mobileCategories.map((cat) => (
            <Link
              key={cat.slug}
              href={`/shop?category=${cat.slug}`}
              className="flex flex-col items-center gap-1.5 shrink-0 group active:scale-95 transition-transform"
            >
              <div className="relative w-14 h-14 rounded-full overflow-hidden border border-white/20 group-hover:border-white p-0.5 bg-black">
                <div className="relative w-full h-full rounded-full overflow-hidden">
                  <Image
                    src={cat.image}
                    alt={cat.name}
                    fill
                    sizes="56px"
                    className="object-cover"
                  />
                </div>
              </div>
              <span className="text-[11px] font-sans font-medium text-white/90 group-hover:text-white whitespace-nowrap">
                {cat.name}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* ===================================================================
          3. RECOMMENDED PRODUCTS (SHOW EARLY - 2 PER ROW)
      =================================================================== */}
      <section className="py-6 px-3.5 space-y-3.5">
        <div className="flex items-baseline justify-between px-1">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#BFC3C8]">
              Curated For You
            </span>
            <h2 className="font-serif text-xl sm:text-2xl text-white">
              Recommended Masterpieces
            </h2>
          </div>
          <Link
            href="/shop"
            className="text-xs uppercase tracking-wider text-[#BFC3C8] hover:text-white font-medium flex items-center gap-1"
          >
            <span>View All</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5">
          {recommendedProducts.map((prod) => (
            <MobileProductCard key={prod.id} product={prod} badge="Curated" />
          ))}
        </div>
      </section>

      {/* ===================================================================
          4. BESTSELLING JEWELLERY (2 PER ROW)
      =================================================================== */}
      <section className="py-6 px-3.5 space-y-3.5 border-t border-white/10 bg-[#040406]">
        <div className="flex items-baseline justify-between px-1">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#BFC3C8]">
              Most Coveted
            </span>
            <h2 className="font-serif text-xl sm:text-2xl text-white">
              Bestselling Creations
            </h2>
          </div>
          <Link
            href="/shop?category=bracelets"
            className="text-xs uppercase tracking-wider text-[#BFC3C8] hover:text-white font-medium flex items-center gap-1"
          >
            <span>Explore</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5">
          {bestsellingProducts.map((prod) => (
            <MobileProductCard key={prod.id} product={prod} badge="Bestseller" />
          ))}
        </div>
      </section>

      {/* ===================================================================
          5. CINEMATIC JEWELLERY VIDEO SPOTLIGHT
      =================================================================== */}
      <section className="py-8 px-4 border-t border-white/10 bg-black">
        <div className="relative rounded-2xl overflow-hidden border border-white/15 aspect-16/10 bg-black shadow-xl">
          <video
            ref={cinematicVideoRef}
            autoPlay
            loop
            muted={isVideoMuted}
            playsInline
            poster={VIDEO_CONFIG.collection.poster}
            className="w-full h-full object-cover"
          >
            <source src={VIDEO_CONFIG.collection.src} type="video/mp4" />
          </video>

          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />

          {/* Sound Toggle Button */}
          <button
            onClick={toggleVideoSound}
            aria-label="Toggle Sound"
            className="absolute top-3 right-3 p-2 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-white active:scale-95"
          >
            {isVideoMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          {/* Video Title Overlay */}
          <div className="absolute bottom-3.5 inset-x-4 flex items-end justify-between">
            <div>
              <span className="text-[9px] font-mono uppercase tracking-widest text-[#BFC3C8] block">
                Atelier Craftsmanship
              </span>
              <h3 className="font-serif text-base text-white">
                Hand-Sculpted Setting
              </h3>
            </div>
            <Link
              href="/story"
              className="px-3 py-1.5 rounded-full bg-white/15 backdrop-blur-md text-[10px] font-semibold text-white border border-white/20 uppercase tracking-wider"
            >
              Our Story
            </Link>
          </div>
        </div>
      </section>

      {/* ===================================================================
          6. NEW ATELIER ARRIVALS (2 PER ROW)
      =================================================================== */}
      <section className="py-6 px-3.5 space-y-3.5 border-t border-white/10">
        <div className="flex items-baseline justify-between px-1">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#BFC3C8]">
              Latest Releases
            </span>
            <h2 className="font-serif text-xl sm:text-2xl text-white">
              New High Jewellery
            </h2>
          </div>
          <Link
            href="/shop?category=new-arrivals"
            className="text-xs uppercase tracking-wider text-[#BFC3C8] hover:text-white font-medium flex items-center gap-1"
          >
            <span>View All</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5">
          {newArrivals.map((prod) => (
            <MobileProductCard key={prod.id} product={prod} badge="New" />
          ))}
        </div>
      </section>

      {/* ===================================================================
          7. 3D VIRTUAL SHOWROOM SPOTLIGHT CARD
      =================================================================== */}
      <section className="py-6 px-4 border-t border-white/10 bg-[#07070a]">
        <div className="relative rounded-2xl overflow-hidden border border-white/20 p-5 bg-gradient-to-b from-[#15151c] to-[#08080a] space-y-4">
          <div className="space-y-1">
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#BFC3C8]">
              Interactive 3D Sanctuary
            </span>
            <h3 className="font-serif text-xl sm:text-2xl text-white">
              The Virtual Showroom
            </h3>
            <p className="text-xs text-white/60 font-sans leading-relaxed">
              Explore 7 Haute Joaillerie categories, inspect floating masterpieces with 360° light refraction, and examine GIA dossiers.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {[PRODUCTS[2], PRODUCTS[0], PRODUCTS[3]].map((p) => (
              <div key={p.id} className="relative aspect-square rounded-xl overflow-hidden border border-white/15 bg-black">
                <Image src={p.primaryImage} alt={p.name} fill className="object-cover" sizes="120px" />
              </div>
            ))}
          </div>

          <Link
            href="/shop"
            className="block w-full py-3 rounded-full bg-white text-black font-semibold text-xs uppercase tracking-[0.18em] text-center shadow-lg active:scale-95"
          >
            Explore 3D Collection
          </Link>
        </div>
      </section>

      {/* ===================================================================
          8. BRAND STORY & PLACE VENDÔME HERITAGE CARD
      =================================================================== */}
      <section className="py-8 px-4 border-t border-white/10 bg-[#050508] space-y-4">
        <div className="text-center space-y-2">
          <span className="text-[10px] font-mono uppercase tracking-widest text-[#BFC3C8]">
            Heritage • Savoir-Faire
          </span>
          <h3 className="font-serif text-2xl text-white">
            Maison Vendôme Paris
          </h3>
          <p className="text-xs text-white/65 font-sans leading-relaxed max-w-sm mx-auto">
            Since 1894 at 12 Place Vendôme, we sculpt heirloom creations where noble metals disappear to elevate the brilliance of the earth&apos;s rarest gems.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 pt-2 text-center text-xs">
          <div className="p-3.5 rounded-xl bg-white/5 border border-white/10">
            <span className="font-serif text-xl text-white block">1894</span>
            <span className="text-[10px] font-mono text-white/50 uppercase">Place Vendôme</span>
          </div>
          <div className="p-3.5 rounded-xl bg-white/5 border border-white/10">
            <span className="font-serif text-xl text-white block">100%</span>
            <span className="text-[10px] font-mono text-white/50 uppercase">GIA Certified</span>
          </div>
        </div>

        <Link
          href="/story"
          className="block w-full py-3 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white font-medium text-xs uppercase tracking-widest text-center active:scale-95"
        >
          Discover Maison Story
        </Link>
      </section>

      {/* ===================================================================
          9. VIP CONCIERGE & APPOINTMENT TOUCH ACTION
      =================================================================== */}
      <section className="py-8 px-4 border-t border-white/10 bg-black text-center space-y-3">
        <span className="text-[10px] font-mono uppercase tracking-widest text-[#BFC3C8]">
          Confidential Client Desk
        </span>
        <h3 className="font-serif text-xl text-white">
          Private Joaillier Consultations
        </h3>
        <p className="text-xs text-white/60 font-sans max-w-xs mx-auto">
          Complimentary insured delivery across India & private salon appointments in Paris and Geneva.
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <a
            href="tel:+918810381949"
            className="flex-1 py-3 px-4 rounded-full bg-[#BFC3C8] text-black font-semibold text-xs uppercase tracking-wider flex items-center justify-center gap-2 active:scale-95"
          >
            <Phone className="w-3.5 h-3.5" />
            <span>Call Concierge</span>
          </a>
          <Link
            href="/contact"
            className="flex-1 py-3 px-4 rounded-full bg-white/10 border border-white/20 text-white font-medium text-xs uppercase tracking-wider text-center active:scale-95"
          >
            Book Salon
          </Link>
        </div>
      </section>
    </div>
  );
}

