"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Volume2, VolumeX, ArrowRight } from "lucide-react";

interface HeroSlide {
  id: string;
  badge: string;
  headlineMain: string;
  headlineSub: string;
  tagline: string;
  code: string;
  desktopImage: string;
  mobileImage: string;
  desktopVideoSrc: string;
  mobileVideoSrc: string;
  href: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: "bruin-signature-drop",
    badge: "BRUIN / AFFORDABLE FASHION JEWELLERY",
    headlineMain: "BRUIN",
    headlineSub: "stylish everyday artificial jewellery",
    tagline: "Anti-tarnish rings, layered pendant chains & everyday fashion hardware from ₹99 to ₹499 — styled for daily wear.",
    code: "BRUINVIP",
    desktopImage: "/images/campaign/grave-altar-drop-desktop-poster.jpg",
    mobileImage: "/images/campaign/grave-altar-drop-poster.jpg",
    desktopVideoSrc: "/videos/grave-altar-drop-desktop.mp4",
    mobileVideoSrc: "/videos/grave-altar-drop.mp4",
    href: "/shop",
  },
  {
    id: "bruin-crystal-edit",
    badge: "ANTI-TARNISH STEEL & CUBIC ZIRCONIA",
    headlineMain: "BRUIN EDGE",
    headlineSub: "budget-friendly bold style",
    tagline: "Sharp curb links, faceted cubic zirconia pendants and lightweight ear cuffs for effortless daily stacking.",
    code: "BRUIN15",
    desktopImage: "/images/campaign/grave-altar-grillz-poster.jpg",
    mobileImage: "/images/campaign/grave-altar-grillz-mobile-poster.jpg",
    desktopVideoSrc: "/videos/grave-altar-grillz.mp4",
    mobileVideoSrc: "/videos/grave-altar-grillz-mobile.mp4",
    href: "/shop",
  },
  {
    id: "bruin-cross-series",
    badge: "BRUIN CHROME & GUNMETAL",
    headlineMain: "BRUIN ICONS",
    headlineSub: "the signature cross series",
    tagline: "Oxidized chrome-finish cross pendants and box chains designed for all-day wear. Packed in a protective BRUIN box & pouch.",
    code: "BRUINVIP",
    desktopImage: "/images/campaign/grave-altar-cross-desktop-poster.jpg",
    mobileImage: "/images/campaign/grave-altar-cross-poster.jpg",
    desktopVideoSrc: "/videos/grave-altar-cross-desktop.mp4",
    mobileVideoSrc: "/videos/grave-altar-cross.mp4",
    href: "/shop",
  },
];

export function SpoiledHeroBanner() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isMuted, setIsMuted] = useState(true);
  const [isMobileViewport, setIsMobileViewport] = useState<boolean | null>(null);
  const desktopVideoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const mobileVideoRefs = useRef<(HTMLVideoElement | null)[]>([]);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const sync = () => setIsMobileViewport(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  };

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 7000);
    return () => clearInterval(timer);
  }, []);

  // Sync mute state across all video elements
  useEffect(() => {
    desktopVideoRefs.current.forEach((video) => {
      if (video) video.muted = isMuted;
    });
    mobileVideoRefs.current.forEach((video) => {
      if (video) video.muted = isMuted;
    });
  }, [isMuted]);

  // Play only active video, pause inactive to save CPU / battery
  useEffect(() => {
    desktopVideoRefs.current.forEach((video, idx) => {
      if (!video) return;
      if (idx === currentSlide) {
        video.currentTime = 0;
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    });

    mobileVideoRefs.current.forEach((video, idx) => {
      if (!video) return;
      if (idx === currentSlide) {
        video.currentTime = 0;
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    });
  }, [currentSlide]);

  const slide = HERO_SLIDES[currentSlide];

  return (
    <section className="relative w-full h-[560px] sm:h-[680px] md:h-[780px] bg-black overflow-hidden pt-14 sm:pt-16 select-none">
      {/* Background Slides — Render instant posters first and stream ONLY the active slide's single video */}
      {HERO_SLIDES.map((item, idx) => {
        const isActive = idx === currentSlide;
        return (
          <div
            key={item.id}
            className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
              isActive ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
            }`}
          >
            {/* Fast Poster Image Fallback / First-Paint Visual */}
            <img
              src={item.desktopImage}
              alt={item.headlineMain}
              loading={idx === 0 ? "eager" : "lazy"}
              decoding="async"
              className="hidden md:block w-full h-full object-cover object-center filter brightness-95"
            />
            <img
              src={item.mobileImage}
              alt={item.headlineMain}
              loading={idx === 0 ? "eager" : "lazy"}
              decoding="async"
              className="block md:hidden w-full h-full object-cover object-center filter brightness-95"
            />

            {/* Single Active Video Stream matching current viewport only (eliminates 5 competing video fetches) */}
            {isActive && isMobileViewport === false && (
              <video
                ref={(el) => {
                  desktopVideoRefs.current[idx] = el;
                }}
                src={item.desktopVideoSrc}
                poster={item.desktopImage}
                autoPlay
                loop
                muted={isMuted}
                playsInline
                preload="metadata"
                className="hidden md:block absolute inset-0 w-full h-full object-cover object-center filter brightness-95"
              />
            )}
            {isActive && isMobileViewport === true && (
              <video
                ref={(el) => {
                  mobileVideoRefs.current[idx] = el;
                }}
                src={item.mobileVideoSrc}
                poster={item.mobileImage}
                autoPlay
                loop
                muted={isMuted}
                playsInline
                preload="metadata"
                className="block md:hidden absolute inset-0 w-full h-full object-cover object-center filter brightness-95"
              />
            )}

            {/* Vignette for readability */}
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/35 to-black/45 pointer-events-none" />
          </div>
        );
      })}

      {/* Hero Typography & Content Overlay (Spoiled Duckie Liquid Chrome Style) */}
      <div className="relative z-20 h-full max-w-7xl mx-auto px-4 sm:px-8 flex flex-col justify-end pb-12 sm:pb-16 text-center items-center">
        <span className="px-3.5 py-1 rounded-full bg-black/70 backdrop-blur-md border border-white/20 text-[9px] sm:text-[10px] font-mono tracking-[0.25em] text-[#BFC3C8] uppercase font-semibold mb-3">
          {slide.badge}
        </span>

        {/* 3D Liquid Chrome Big Headline */}
        <h1 className="font-display text-4xl sm:text-7xl md:text-8xl tracking-tight text-white font-bold leading-none drop-shadow-[0_10px_30px_rgba(0,0,0,0.9)]">
          <span className="silver-gradient-text block">{slide.headlineMain}</span>
          <span className="font-serif italic font-light text-2xl sm:text-4xl md:text-5xl block text-white/90 mt-1 sm:mt-2">
            {slide.headlineSub}
          </span>
        </h1>

        <p className="text-xs sm:text-sm text-white/80 max-w-lg mt-3 sm:mt-4 font-sans leading-relaxed drop-shadow-md">
          {slide.tagline}
        </p>

        {/* Direct CTA Pill & Promo Code */}
        <div className="mt-5 sm:mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            href={slide.href}
            className="px-6 sm:px-8 py-3 rounded-full bg-white text-black font-semibold text-xs uppercase tracking-[0.2em] hover:bg-[#BFC3C8] transition-all shadow-[0_0_25px_rgba(255,255,255,0.4)] flex items-center gap-2 active:scale-95 cursor-pointer"
          >
            <span>Shop The Drop</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>

          <span className="px-4 py-2 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-[11px] font-mono tracking-wider text-white/80">
            USE CODE: <strong className="text-white tracking-widest">{slide.code}</strong>
          </span>
        </div>
      </div>

      {/* Lateral Arrow Controls */}
      <button
        onClick={prevSlide}
        aria-label="Previous Slide"
        className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-30 w-10 h-10 rounded-full bg-black/60 hover:bg-black text-white/80 hover:text-white border border-white/20 backdrop-blur-md flex items-center justify-center transition-all cursor-pointer"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      <button
        onClick={nextSlide}
        aria-label="Next Slide"
        className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-30 w-10 h-10 rounded-full bg-black/60 hover:bg-black text-white/80 hover:text-white border border-white/20 backdrop-blur-md flex items-center justify-center transition-all cursor-pointer"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      {/* Bottom Pagination Dashes & Mute Control */}
      <div className="absolute bottom-4 inset-x-0 z-30 px-6 flex items-center justify-between pointer-events-none">
        <div className="w-8" />

        {/* Center Dashes */}
        <div className="flex items-center gap-2 pointer-events-auto">
          {HERO_SLIDES.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentSlide(i)}
              aria-label={`Go to slide ${i + 1}`}
              className={`h-1.5 rounded-full transition-all cursor-pointer ${
                i === currentSlide ? "w-8 bg-white" : "w-2.5 bg-white/40 hover:bg-white/70"
              }`}
            />
          ))}
        </div>

        {/* Mute/Audio Button */}
        <button
          onClick={() => setIsMuted(!isMuted)}
          aria-label={isMuted ? "Unmute sound" : "Mute sound"}
          className="p-2 rounded-full bg-black/60 hover:bg-black text-white/80 hover:text-white border border-white/20 backdrop-blur-md pointer-events-auto cursor-pointer transition-colors"
        >
          {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>
      </div>
    </section>
  );
}
