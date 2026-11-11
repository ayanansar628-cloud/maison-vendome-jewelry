"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Sparkles, ArrowRight, ChevronDown } from "lucide-react";
import { LuxuryVideo } from "@/components/ui/LuxuryVideo";
import { VIDEO_CONFIG } from "@/config/videos";

export function HeroSection() {
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setIsLoaded(true);
  }, []);

  const scrollToContent = () => {
    const target = document.getElementById("macro-experience");
    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section className="relative w-full h-screen min-h-[640px] flex items-center justify-center overflow-hidden bg-[#050505]">
      {/* Full-Screen Video Background with Poster & Responsive Sources */}
      <div className="absolute inset-0 z-0">
        <LuxuryVideo
          desktopSrc={VIDEO_CONFIG.hero.src}
          webmSrc={VIDEO_CONFIG.hero.webmSrc}
          mobileSrc={VIDEO_CONFIG.hero.mobileSrc}
          poster={VIDEO_CONFIG.hero.poster}
          mobilePoster={VIDEO_CONFIG.hero.mobilePoster}
          alt="Maison Vendôme Haute Joaillerie Campaign"
          showControls={true}
          priority={true}
          overlayOpacity={0.45}
        />
      </div>

      {/* Hero Typography & Content Overlay */}
      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 text-center flex flex-col items-center">
        {/* Sub-header Brand Crest */}
        <div className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-[11px] uppercase tracking-[0.3em] text-[#DFCCA4] mb-6 shadow-lg">
          <Sparkles className="w-3.5 h-3.5 text-[#BFA77A]" />
          <span>Haute Joaillerie • Place Vendôme</span>
        </div>

        {/* Monumental Editorial Headline */}
        <h1 className="font-serif text-3xl sm:text-5xl md:text-7xl lg:text-8xl tracking-tight text-white leading-[1.08] drop-shadow-md">
          TIMELESS BEAUTY.
          <br />
          <span className="italic font-light text-gradient-gold">
            ETERNAL ELEGANCE.
          </span>
        </h1>

        {/* Supporting Narrative */}
        <p className="mt-5 sm:mt-6 max-w-xl text-xs sm:text-base md:text-lg text-white/90 font-sans font-light leading-relaxed tracking-wide drop-shadow">
          Discover jewellery crafted to make every moment unforgettable.
          Exceptional diamonds, rare emeralds, and heirloom masterworks sculpted
          at the pinnacle of French Haute Joaillerie.
        </p>

        {/* Action CTAs */}
        <div className="mt-8 sm:mt-10 flex flex-col sm:flex-row items-center gap-3 sm:gap-6 w-full sm:w-auto">
          <Link
            href="/shop"
            className="w-full sm:w-auto px-8 py-3.5 sm:py-4 rounded-full bg-[#BFA77A] hover:bg-white text-black font-semibold text-xs uppercase tracking-[0.22em] transition-all duration-300 shadow-[0_10px_30px_rgba(191,167,122,0.4)] flex items-center justify-center gap-2 group cursor-pointer"
          >
            <span>Explore Collection</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </Link>

          <Link
            href="/story"
            className="w-full sm:w-auto px-8 py-3.5 sm:py-4 rounded-full bg-black/50 hover:bg-white/10 text-white font-medium text-xs uppercase tracking-[0.22em] border border-white/20 hover:border-white/40 backdrop-blur-md transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Discover Our Story</span>
          </Link>
        </div>
      </div>

      {/* Animated Scroll Indicator with Glowing Pulse */}
      <button
        onClick={scrollToContent}
        aria-label="Scroll to discover"
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2 group cursor-pointer text-white/50 hover:text-[#DFCCA4] transition-colors"
      >
        <span className="text-[9px] uppercase tracking-[0.3em] font-sans">
          Scroll to Discover
        </span>
        <div className="w-5 h-9 rounded-full border border-white/30 flex items-start justify-center p-1 group-hover:border-[#BFA77A] transition-colors">
          <div className="w-1 h-2 rounded-full bg-[#BFA77A] animate-bounce" />
        </div>
      </button>
    </section>
  );
}
