"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Eye, Phone, ChevronRight, Play, Volume2, VolumeX } from "lucide-react";
import { PRODUCTS } from "@/data/products";
import { CATEGORIES } from "@/data/categories";
import { VIDEO_CONFIG } from "@/config/videos";
import { MobileProductCard } from "./MobileProductCard";

export function MobileHomePage() {
  const [isVideoMuted, setIsVideoMuted] = useState(true);
  const cinematicVideoRef = useRef<HTMLVideoElement>(null);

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

  const toggleVideoSound = () => {
    if (cinematicVideoRef.current) {
      cinematicVideoRef.current.muted = !isVideoMuted;
      setIsVideoMuted(!isVideoMuted);
    }
  };

  return (
    <div className="w-full bg-[#000000] text-white">
      {/* ===================================================================
          1. COMPACT MOBILE HERO SECTION
          - Real video background, minimal text, visible CTAs
      =================================================================== */}
      <section className="relative w-full h-[85vh] min-h-[560px] max-h-[720px] flex flex-col justify-end p-5 overflow-hidden">
        {/* Mobile Background Video */}
        <div className="absolute inset-0 z-0">
          <video
            autoPlay
            loop
            muted
            playsInline
            poster={VIDEO_CONFIG.hero.mobilePoster || VIDEO_CONFIG.hero.poster}
            className="w-full h-full object-cover object-center filter brightness-[0.85]"
          >
            <source
              src={VIDEO_CONFIG.hero.mobileSrc || VIDEO_CONFIG.hero.src}
              type="video/mp4"
            />
          </video>
          {/* Subtle contrast gradient */}
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent pointer-events-none" />
        </div>

        {/* Compact Hero Headline & Quick CTAs */}
        <div className="relative z-10 space-y-3 pb-3">
          <div className="inline-flex items-center px-3 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-[10px] uppercase tracking-[0.25em] text-[#BFC3C8]">
            <span>12 Place Vendôme • Paris</span>
          </div>

          <h1 className="font-serif text-3xl sm:text-4xl text-white font-light tracking-tight leading-tight">
            High Jewellery
            <br />
            <span className="italic silver-gradient-text">In Living Motion.</span>
          </h1>

          <p className="text-xs text-white/70 font-sans max-w-xs line-clamp-2">
            Rare diamonds and unheated Colombian emeralds sculpted at the pinnacle of French Haute Joaillerie.
          </p>

          <div className="flex items-center gap-3 pt-2">
            <Link
              href="/shop"
              className="flex-1 py-3 px-5 rounded-full bg-white text-black font-semibold text-xs uppercase tracking-[0.16em] text-center shadow-lg active:scale-95 transition-transform"
            >
              Shop All ({PRODUCTS.length})
            </Link>
            <Link
              href="/shop?category=rings"
              className="py-3 px-5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white font-medium text-xs uppercase tracking-[0.16em] text-center active:scale-95 transition-transform"
            >
              Solitaires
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

