"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowRight, ChevronDown } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { LuxuryVideo } from "@/components/ui/LuxuryVideo";
import { VIDEO_CONFIG } from "@/config/videos";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export function HeroSection() {
  const heroRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const videoWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const ctx = gsap.context(() => {
      if (heroRef.current && contentRef.current) {
        // Scrub-based parallax on scroll down
        gsap.to(contentRef.current, {
          y: -100,
          opacity: 0.15,
          scale: 0.94,
          ease: "none",
          scrollTrigger: {
            trigger: heroRef.current,
            start: "top top",
            end: "bottom top",
            scrub: 0.8,
            invalidateOnRefresh: true,
          },
        });

        if (videoWrapRef.current) {
          gsap.to(videoWrapRef.current, {
            scale: 1.1,
            ease: "none",
            scrollTrigger: {
              trigger: heroRef.current,
              start: "top top",
              end: "bottom top",
              scrub: 0.8,
            },
          });
        }
      }
    }, heroRef);

    return () => ctx.revert();
  }, []);

  const scrollToContent = () => {
    const target =
      document.getElementById("announcement-strip") ||
      document.getElementById("immersive-showroom") ||
      document.getElementById("macro-experience");
    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section
      ref={heroRef}
      className="relative w-full h-screen min-h-[640px] flex items-center justify-center overflow-hidden bg-[#000000] pt-16 sm:pt-20"
    >
      {/* Full-Screen Video Background with Parallax Scrub */}
      <div ref={videoWrapRef} className="absolute inset-0 z-0 will-change-transform">
        <LuxuryVideo
          desktopSrc={VIDEO_CONFIG.hero.src}
          webmSrc={VIDEO_CONFIG.hero.webmSrc}
          mobileSrc={VIDEO_CONFIG.hero.mobileSrc}
          poster={VIDEO_CONFIG.hero.poster}
          mobilePoster={VIDEO_CONFIG.hero.mobilePoster}
          alt="Maison Vendôme Haute Joaillerie Campaign"
          showControls={true}
          priority={true}
          overlayOpacity={0.35}
        />
      </div>

      {/* Hero Typography & Content Overlay (Scrubbed on Scroll) */}
      <div
        ref={contentRef}
        className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 text-center flex flex-col items-center will-change-transform"
      >
        {/* Sub-header Brand Crest */}
        <div className="flex items-center px-4 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-[11px] uppercase tracking-[0.3em] text-white mb-6 shadow-lg">
          <span>Haute Joaillerie • Place Vendôme</span>
        </div>

        {/* Monumental Editorial Headline */}
        <h1 className="font-serif text-3xl sm:text-5xl md:text-7xl lg:text-8xl tracking-tight text-white leading-[1.08] drop-shadow-md">
          TIMELESS BEAUTY.
          <br />
          <span className="italic font-light silver-gradient-text">
            ETERNAL SCINTILLATION.
          </span>
        </h1>

        {/* Supporting Narrative */}
        <p className="hidden md:block mt-5 sm:mt-6 max-w-xl text-xs sm:text-base md:text-lg text-white/90 font-sans font-light leading-relaxed tracking-wide drop-shadow">
          Discover jewellery crafted to make every moment unforgettable.
          Exceptional certified diamonds, rare untreated emeralds, and heirloom masterworks sculpted
          at the pinnacle of French Haute Joaillerie.
        </p>

        {/* Action CTAs */}
        <div className="mt-6 sm:mt-10 flex flex-row items-center justify-center gap-3 sm:gap-6 w-full sm:w-auto px-2 sm:px-0">
          <Link
            href="/shop"
            prefetch={true}
            className="flex-1 sm:flex-none px-5 sm:px-8 py-3 sm:py-4 rounded-full bg-white hover:bg-[#BFC3C8] text-black font-semibold text-[11px] sm:text-xs uppercase tracking-[0.16em] sm:tracking-[0.22em] transition-all duration-300 shadow-[0_10px_30px_rgba(255,255,255,0.25)] flex items-center justify-center gap-1.5 sm:gap-2 group cursor-pointer active:scale-95 whitespace-nowrap"
          >
            <span>Explore Collection</span>
            <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform group-hover:translate-x-1 text-black" />
          </Link>

          <Link
            href="/story"
            prefetch={true}
            className="flex-1 sm:flex-none px-5 sm:px-8 py-3 sm:py-4 rounded-full bg-black/60 hover:bg-white/10 text-white font-medium text-[11px] sm:text-xs uppercase tracking-[0.16em] sm:tracking-[0.22em] border border-white/20 hover:border-white/50 backdrop-blur-md transition-all duration-300 flex items-center justify-center gap-1.5 sm:gap-2 cursor-pointer shadow-lg active:scale-95 whitespace-nowrap"
          >
            <span>Our Story</span>
          </Link>
        </div>
      </div>

      {/* Animated Scroll Indicator */}
      <button
        onClick={scrollToContent}
        aria-label="Scroll to discover"
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2 group cursor-pointer text-white/50 hover:text-white transition-colors"
      >
        <span className="text-[9px] uppercase tracking-[0.3em] font-sans text-[#BFC3C8]">
          Scroll to Discover
        </span>
        <div className="w-5 h-9 rounded-full border border-white/30 flex items-start justify-center p-1 group-hover:border-white transition-colors">
          <div className="w-1 h-2 rounded-full bg-[#BFC3C8] animate-bounce" />
        </div>
      </button>
    </section>
  );
}
