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
  image: string;
  videoSrc?: string;
  href: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: "diamonds-20-off",
    badge: "HAUTE JOAILLERIE CAMPAIGN",
    headlineMain: "20% OFF",
    headlineSub: "sitewide, for the season",
    tagline: "D-Flawless center stones & graduated rivières chiseled at 12 Place Vendôme.",
    code: "VENDOME20",
    image: "/images/campaign/model-necklace-riviere.jpg",
    videoSrc: "/videos/model-necklace-riviere.mp4",
    href: "/shop?category=necklaces",
  },
  {
    id: "solitaires-edit",
    badge: "RARE TYPE IIA SOLITAIRES",
    headlineMain: "THE SOLITAIRE EDIT",
    headlineSub: "pure infinite refraction",
    tagline: "5.20-carat round brilliant solitaire diamonds set in handcrafted Platinum 950.",
    code: "SOLITAIRE",
    image: "/images/campaign/model-solitaire-ring.jpg",
    videoSrc: "/videos/model-solitaire-ring.mp4",
    href: "/shop?category=rings",
  },
  {
    id: "empress-emerald",
    badge: "COLOMBIAN MUZO EMERALDS",
    headlineMain: "VERT IMPÉRIAL",
    headlineSub: "unheated royal gemstones",
    tagline: "Monumental 14.80ct untreated Colombian emerald framed by marquise diamonds.",
    code: "EMERALD",
    image: "/images/campaign/model-emerald-cascade.jpg",
    videoSrc: "/videos/model-emerald-cascade.mp4",
    href: "/shop?category=rings",
  },
];

export function SpoiledHeroBanner() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isMuted, setIsMuted] = useState(true);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  };

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const slide = HERO_SLIDES[currentSlide];

  return (
    <section className="relative w-full h-[540px] sm:h-[680px] md:h-[780px] bg-black overflow-hidden pt-14 sm:pt-16 select-none">
      {/* Background Slides */}
      {HERO_SLIDES.map((item, idx) => (
        <div
          key={item.id}
          className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
            idx === currentSlide ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
          }`}
        >
          {item.videoSrc ? (
            <video
              ref={(el) => {
                videoRefs.current[idx] = el;
              }}
              src={item.videoSrc}
              poster={item.image}
              autoPlay
              loop
              muted={isMuted}
              playsInline
              className="w-full h-full object-cover object-center filter brightness-95"
            />
          ) : (
            <Image
              src={item.image}
              alt={item.headlineMain}
              fill
              priority={idx === 0}
              className="w-full h-full object-cover object-center filter brightness-95"
            />
          )}

          {/* Gritty Film Grain & Chiaroscuro Vignette */}
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-black/40" />
        </div>
      ))}

      {/* Hero Typography & Content Overlay (Spoiled Duckie Liquid Chrome Style) */}
      <div className="relative z-20 h-full max-w-7xl mx-auto px-4 sm:px-8 flex flex-col justify-end pb-12 sm:pb-16 text-center items-center">
        <span className="px-3.5 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-[9px] sm:text-[10px] font-mono tracking-[0.25em] text-[#BFC3C8] uppercase font-semibold mb-3">
          {slide.badge}
        </span>

        {/* 3D Liquid Chrome Big Headline */}
        <h1 className="font-display text-4xl sm:text-7xl md:text-8xl tracking-tight text-white font-bold leading-none drop-shadow-[0_10px_30px_rgba(0,0,0,0.9)]">
          <span className="silver-gradient-text block">{slide.headlineMain}</span>
          <span className="font-serif italic font-light text-2xl sm:text-4xl md:text-5xl block text-white/90 mt-1 sm:mt-2">
            {slide.headlineSub}
          </span>
        </h1>

        <p className="text-xs sm:text-sm text-white/70 max-w-lg mt-3 sm:mt-4 font-sans leading-relaxed">
          {slide.tagline}
        </p>

        {/* Direct CTA Pill */}
        <div className="mt-5 sm:mt-6 flex items-center gap-3">
          <Link
            href={slide.href}
            className="px-6 sm:px-8 py-3 rounded-full bg-white text-black font-semibold text-xs uppercase tracking-[0.2em] hover:bg-[#BFC3C8] transition-all shadow-[0_0_25px_rgba(255,255,255,0.4)] flex items-center gap-2 active:scale-95 cursor-pointer"
          >
            <span>Shop Now</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Lateral Arrow Controls (Spoiled Duckie Left/Right Controls) */}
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

      {/* Bottom Pagination Dashes & Mute Control (Spoiled Duckie Bottom Bar) */}
      <div className="absolute bottom-4 inset-x-0 z-30 px-6 flex items-center justify-between pointer-events-none">
        <div className="w-8" />

        {/* Center Dashes */}
        <div className="flex items-center gap-2 pointer-events-auto">
          {HERO_SLIDES.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentSlide(i)}
              aria-label={`Go to slide ${i + 1}`}
              className={`h-1 rounded-full transition-all cursor-pointer ${
                i === currentSlide ? "w-8 bg-white" : "w-2 bg-white/40"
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
          {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
        </button>
      </div>
    </section>
  );
}

