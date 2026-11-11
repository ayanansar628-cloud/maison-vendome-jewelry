"use client";

import React, { useRef, useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Phone, ChevronRight } from "lucide-react";
import { PRODUCTS } from "@/data/products";
import { useCurrency } from "@/context/CurrencyContext";
import { MobileProductCard } from "./MobileProductCard";
import { AnnouncementBar } from "@/components/navigation/AnnouncementBar";
import { Layered3DShowcase } from "@/components/home/Layered3DShowcase";
import { CinematicVideoPortal } from "@/components/home/CinematicVideoPortal";
import { CategoriesSection } from "@/components/home/CategoriesSection";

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

  // Hero Scrolling Design Carousel State
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isHeroInView, setIsHeroInView] = useState(true);
  const [isVisibleOnMobile, setIsVisibleOnMobile] = useState(true);

  const heroSectionRef = useRef<HTMLElement>(null);
  const heroVideoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);
  const chipsScrollRef = useRef<HTMLDivElement>(null);

  // Track whether this mobile homepage container is visible (< md)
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

  // Pause hero auto-advance whenever the user scrolls past the hero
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

  // Center the active chip inside the horizontal container ONLY (never scroll window vertically)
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

  // Curated product slices for mobile shopping sections (2 per row)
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
          - Rock-steady vertical portraits of models wearing fine jewellery
          - Horizontal touch swipe + bottom scrolling design chips
      =================================================================== */}
      <section
        ref={heroSectionRef}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className="relative w-full h-[90vh] min-h-[600px] max-h-[780px] flex flex-col justify-between p-4 pb-5 overflow-hidden select-none touch-pan-y"
      >
        {/* Multi-Slide Rock-Steady Video Backgrounds with Cross-Fade */}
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
                  className="w-full h-full object-cover object-top filter brightness-[0.88]"
                >
                  <source src={design.videoSrc} type="video/mp4" />
                </video>
              </div>
            );
          })}

          {/* Deep Chiaroscuro Atmospheric Vignette */}
          <div className="absolute inset-0 z-10 bg-gradient-to-t from-black via-black/55 via-45% to-black/20 pointer-events-none" />
          <div className="absolute top-0 inset-x-0 h-32 bg-gradient-to-b from-black/85 to-transparent z-10 pointer-events-none" />
        </div>

        {/* TOP: Segmented Story Progress Bars positioned cleanly below floating Header pill */}
        <div className="relative z-20 pt-20 px-1">
          <div className="flex items-center gap-1.5 w-full">
            {HERO_DESIGNS.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setActiveSlide(idx)}
                className="flex-1 h-1 rounded-full bg-white/25 overflow-hidden cursor-pointer"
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

          {/* Telemetry row */}
          <div className="flex items-center justify-between mt-2 text-[9px] font-mono uppercase tracking-[0.22em] text-[#BFC3C8]">
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
              <span>Design 0{activeSlide + 1} of 0{HERO_DESIGNS.length}</span>
            </span>
            <span className="text-white/60">Place Vendôme • Paris</span>
          </div>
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

      {/* ===================================================================
          2. FLOATING GLASSMORPHIC PILL ANNOUNCEMENT MARQUEE (Matches Laptop)
      =================================================================== */}
      <AnnouncementBar id="mobile-announcement-strip" />

      {/* ===================================================================
          3. HORIZONTAL CATEGORY SWIPE NAVIGATION
      =================================================================== */}
      <section className="py-4 border-y border-white/10 bg-[#060608]">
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
          4. RECOMMENDED PRODUCTS (2 PER ROW)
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
          5. 3D LAYERED COLLECTION SHOWCASE (Scaled for Mobile + Touch Swipe)
      =================================================================== */}
      <Layered3DShowcase />

      {/* ===================================================================
          6. BESTSELLING JEWELLERY (2 PER ROW)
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
          7. CINEMATIC VISIONARY ARCHIVE (5 Film Chapters + Animations)
      =================================================================== */}
      <CinematicVideoPortal id="mobile-cinematic-portal" />

      {/* ===================================================================
          8. NEW ATELIER ARRIVALS (2 PER ROW)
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
          9. THE FINE JEWELLERY CATEGORIES & SALONS (GSAP Scrub + Salons)
      =================================================================== */}
      <CategoriesSection />

      {/* ===================================================================
          10. BRAND STORY & PLACE VENDÔME HERITAGE CARD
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
          11. VIP CONCIERGE & APPOINTMENT TOUCH ACTION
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
