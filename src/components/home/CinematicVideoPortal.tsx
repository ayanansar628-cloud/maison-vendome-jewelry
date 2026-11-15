"use client";

import React, { useRef, useState, useEffect } from "react";
import Link from "next/link";
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Eye,
  ArrowRight,
  Film,
} from "lucide-react";
import { PRODUCTS } from "@/data/products";
import { useQuickView } from "@/context/QuickViewContext";

interface CampaignConcept {
  id: string;
  number: string;
  title: string;
  subTitle: string;
  description: string;
  poster: string;
  videoSrc: string;
  associatedProduct: (typeof PRODUCTS)[0];
  telemetry: string;
}

export function CinematicVideoPortal({ id = "cinematic-portal" }: { id?: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const { openQuickView } = useQuickView();

  const [activeConceptIndex, setActiveConceptIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [scrollProgress, setScrollProgress] = useState(0.5);
  const [isMobile, setIsMobile] = useState(false);
  const [isVisibleInstance, setIsVisibleInstance] = useState(true);

  const concepts: CampaignConcept[] = [
    {
      id: "diamond-emergence",
      number: "01",
      title: "Diamond Emergence",
      subTitle: "Chiaroscuro Optical Solitaire",
      description:
        "A monumental 5.20-carat D-Flawless diamond emerges from pitch-black shadows. Razor-sharp facet reflections glisten on a platinum 950 band with pure white spectral fire.",
      poster: "/videos/posters/diamond-poster.jpg",
      videoSrc: "/videos/diamond-light.mp4",
      associatedProduct: PRODUCTS[2], // L'Étoile Solitaire
      telemetry: "5.20ct D-Flawless • 58 Facets • Platinum 950",
    },
    {
      id: "necklace-campaign",
      number: "02",
      title: "Royal Rivière Campaign",
      subTitle: "Graduating Brilliant Parure",
      description:
        "Handcrafted at 12 Place Vendôme, 38.50 carats of graduating diamonds cascade over dark slate marble, catching ambient ballroom light in fluid choreography.",
      poster: "/videos/posters/hero-poster.jpg",
      videoSrc: "/videos/hero-campaign.mp4",
      associatedProduct: PRODUCTS[0], // Royal Rivière Necklace
      telemetry: "38.50ct Total • Chiaroscuro Rim Lighting • Place Vendôme",
    },
    {
      id: "floating-jewel",
      number: "03",
      title: "The Zero-Gravity Salon",
      subTitle: "Weightless Spatial Levitation",
      description:
        "A vivid Colombian emerald cocktail ring levitates weightlessly in an obsidian spatial void, surrounded by floating micro-diamond dust and metallic silver reflections.",
      poster: "/videos/posters/collection-showcase-poster.jpg",
      videoSrc: "/videos/collection-showcase.mp4",
      associatedProduct: PRODUCTS[1], // Emerald Marquise Cascade
      telemetry: "14.80ct Muzo Emerald • Zero-Gravity Atelier",
    },
    {
      id: "macro-gemstone",
      number: "04",
      title: "Macro Gemstone Experience",
      subTitle: "Deep Pavilion Optical Fire",
      description:
        "Microscopic camera traversal deep inside an unheated royal blue Ceylon sapphire pavilion, framed by tapered baguette diamonds with crystalline rainbow dispersion.",
      poster: "/videos/posters/diamond-macro-poster.jpg",
      videoSrc: "/videos/diamond-macro.mp4",
      associatedProduct: PRODUCTS[3], // Ceylon Sapphire Halo
      telemetry: "8.45ct Royal Blue • 40x Optical Magnification",
    },
    {
      id: "bracelet-lifestyle",
      number: "05",
      title: "Art Deco Tennis Bracelet",
      subTitle: "Architectural Platinum Flexion",
      description:
        "A 15-carat geometric Art Deco diamond tennis bracelet resting on brushed titanium and matte black volcanic stone, reflecting cold silver specular light.",
      poster: "/videos/posters/craftsmanship-poster.jpg",
      videoSrc: "/videos/craftsmanship-atelier.mp4",
      associatedProduct: PRODUCTS[8] || PRODUCTS[3],
      telemetry: "15.00ct Geometric Baguettes • Pure Articulated Flexion",
    },
  ];

  const current = concepts[activeConceptIndex];

  // Detect viewport size and whether this instance is visibly rendered
  useEffect(() => {
    const updateVisibility = () => {
      setIsMobile(window.innerWidth < 768);
      setIsVisibleInstance(Boolean(containerRef.current && containerRef.current.offsetParent !== null));
    };
    updateVisibility();
    window.addEventListener("resize", updateVisibility);
    const mql = window.matchMedia("(min-width: 768px)");
    mql.addEventListener("change", updateVisibility);
    return () => {
      window.removeEventListener("resize", updateVisibility);
      mql.removeEventListener("change", updateVisibility);
    };
  }, []);

  // Handle seamless video switching without any poster/frame flashes
  useEffect(() => {
    videoRefs.current.forEach((vid, idx) => {
      if (!vid) return;
      if (!isVisibleInstance) {
        vid.pause();
        return;
      }
      if (idx === activeConceptIndex) {
        vid.currentTime = 0;
        if (isPlaying) {
          vid.play().catch(() => {});
        }
      } else {
        vid.pause();
      }
    });
  }, [activeConceptIndex, isPlaying, isVisibleInstance]);

  useEffect(() => {
    const handleScroll = () => {
      const el = containerRef.current;
      if (!el || el.offsetParent === null) return;
      const rect = el.getBoundingClientRect();
      const windowHeight = window.innerHeight;
      const total = rect.height + windowHeight;
      const currentPos = windowHeight - rect.top;
      const progress = Math.max(0, Math.min(1, currentPos / total));
      setScrollProgress(progress);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isVisibleInstance]);

  const expansionFactor = Math.min(1, Math.max(0, (scrollProgress - 0.2) * 1.8));
  const videoScale = isMobile ? 0.96 + expansionFactor * 0.04 : 0.92 + expansionFactor * 0.08;
  const videoTranslateX = (1 - expansionFactor) * (isMobile ? -16 : -40);
  const headlineTranslateX = (1 - expansionFactor) * (isMobile ? 16 : 40);

  const togglePlay = () => {
    const activeVid = videoRefs.current[activeConceptIndex];
    if (!activeVid) return;
    if (isPlaying) {
      activeVid.pause();
      setIsPlaying(false);
    } else {
      activeVid.play().catch(() => {});
      setIsPlaying(true);
    }
  };

  const toggleMute = () => {
    videoRefs.current.forEach((vid) => {
      if (vid) vid.muted = !isMuted;
    });
    setIsMuted(!isMuted);
  };

  return (
    <section
      ref={containerRef}
      id={id}
      className="relative w-full py-12 sm:py-20 md:py-32 bg-[#000000] text-white overflow-hidden border-t border-white/10 [perspective:1400px]"
    >
      {/* Dynamic Ambient Background Illumination */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 right-10 w-96 h-96 bg-[radial-gradient(circle,rgba(255,255,255,0.08)_0%,transparent_70%)] blur-[50px]" />
        <div className="absolute bottom-1/4 left-10 w-96 h-96 bg-[radial-gradient(circle,rgba(191,195,200,0.06)_0%,transparent_70%)] blur-[50px]" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 relative z-10">
        {/* Header HUD with Concept Selectors */}
        <div className="flex flex-col lg:flex-row items-start lg:items-end justify-between mb-6 sm:mb-10 md:mb-14 gap-4 md:gap-6">
          <div
            className="will-change-transform transition-transform duration-300 ease-out"
            style={{
              transform: `translateX(${headlineTranslateX}px)`,
            }}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 md:px-3.5 md:py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-[9px] sm:text-[11px] uppercase tracking-[0.22em] sm:tracking-[0.28em] text-[#BFC3C8] mb-3 md:mb-4 shadow-[0_0_20px_rgba(255,255,255,0.15)]">
              <Film className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-white shrink-0" />
              <span>Cinematic Film Suite • 5 Masterwork Film Chapters</span>
            </div>

            <h2 className="font-serif text-3xl sm:text-5xl md:text-6xl text-white font-light tracking-tight leading-[1.08]">
              The Cinematic
              <br />
              <span className="italic font-light silver-gradient-text">
                Visionary Archive.
              </span>
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] md:text-xs font-mono uppercase tracking-widest text-white/50">
              Chapter {current.number} of 05
            </span>
          </div>
        </div>

        {/* 5 Concept Pill Tabs (Instant Seamless Switch) */}
        <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-5 md:pb-4 md:mb-8 scrollbar-none">
          {concepts.map((concept, index) => (
            <button
              key={concept.id}
              onClick={() => setActiveConceptIndex(index)}
              className={`px-3 py-1.5 md:px-4 md:py-2 rounded-full text-[10px] md:text-xs font-mono uppercase tracking-wider transition-all duration-300 cursor-pointer whitespace-nowrap border flex items-center gap-1.5 md:gap-2 active:scale-95 ${
                activeConceptIndex === index
                  ? "bg-white text-black border-white font-bold shadow-[0_0_20px_rgba(255,255,255,0.4)] scale-102"
                  : "bg-white/5 text-white/70 hover:text-white border-white/15 hover:bg-white/10"
              }`}
            >
              <span className="text-[9px] md:text-[10px] opacity-60">{concept.number}.</span>
              <span>{concept.title}</span>
            </button>
          ))}
        </div>

        {/* ===================================================================
            CINEMATIC EXPANDING SCREEN WITH PRELOADED SEAMLESS VIDEO STACK
        =================================================================== */}
        <div
          className="relative w-full md:aspect-16/9 rounded-2xl md:rounded-3xl overflow-hidden border border-white/20 bg-[#08080c] shadow-[0_40px_120px_rgba(0,0,0,0.95)] will-change-transform transition-all duration-500 ease-out preserve-3d group"
          style={{
            transform: `translateX(${videoTranslateX}px) scale(${videoScale}) perspective(1200px)`,
          }}
        >
          {/* Video Stage Layer (16:10 dedicated stage on mobile, full backdrop on md: desktop) */}
          <div className="relative w-full aspect-16/10 md:aspect-auto md:absolute md:inset-0 overflow-hidden bg-black">
            {/* STACKED PRELOADED VIDEOS: Zero Buffer Delay, Zero Flash */}
            {concepts.map((concept, index) => {
              const isActive = activeConceptIndex === index;
              return (
                <video
                  key={concept.id}
                  ref={(el) => {
                    videoRefs.current[index] = el;
                  }}
                  src={concept.videoSrc}
                  poster={concept.poster}
                  preload={isVisibleInstance ? "auto" : "metadata"}
                  autoPlay={index === 0 && isVisibleInstance}
                  loop
                  muted={isMuted}
                  playsInline
                  className={`absolute inset-0 w-full h-full object-cover filter brightness-105 transition-opacity duration-500 ease-in-out ${
                    isActive ? "opacity-100 z-10" : "opacity-0 pointer-events-none z-0"
                  }`}
                />
              );
            })}

            {/* Cinematic Vignette Overlays */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-black/40 pointer-events-none z-15" />
            <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-transparent to-black/60 pointer-events-none z-15" />

            {/* Top Telemetry Overlay */}
            <div className="absolute top-3 inset-x-3 sm:top-6 sm:inset-x-8 flex items-center justify-between gap-2 text-xs z-20">
              <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-white animate-ping shrink-0" />
                <span className="px-2.5 py-1 sm:px-3 rounded-full bg-black/80 backdrop-blur-md border border-white/20 text-[9px] sm:text-[10px] font-mono uppercase tracking-wider sm:tracking-widest text-white shadow-md truncate max-w-[205px] sm:max-w-none">
                  Scene {current.number} • {current.telemetry}
                </span>
              </div>

              {/* Video Controls (Play/Pause, Sound) */}
              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                <button
                  onClick={toggleMute}
                  aria-label={isMuted ? "Unmute Audio" : "Mute Audio"}
                  className="p-1.5 sm:p-2 rounded-full bg-black/80 hover:bg-white text-white hover:text-black border border-white/20 transition-all cursor-pointer shadow-lg active:scale-95"
                >
                  {isMuted ? <VolumeX className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> : <Volume2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
                </button>
                <button
                  onClick={togglePlay}
                  aria-label={isPlaying ? "Pause Video" : "Play Video"}
                  className="p-1.5 sm:p-2 rounded-full bg-black/80 hover:bg-white text-white hover:text-black border border-white/20 transition-all cursor-pointer shadow-lg active:scale-95"
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> : <Play className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
                </button>
              </div>
            </div>
          </div>

          {/* Bottom Story & Product Action Bar (clean below-video card on mobile, floating overlay on md: desktop) */}
          <div className="relative md:absolute md:bottom-8 md:inset-x-8 z-20 flex flex-col md:flex-row items-start md:items-end justify-between gap-4 md:gap-6 bg-[#0a0a0f] md:bg-black/75 md:backdrop-blur-2xl p-4 sm:p-5 md:p-7 border-t border-white/15 md:border md:rounded-2xl md:border-white/20 md:shadow-2xl">
            <div className="max-w-2xl">
              <span className="text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.22em] sm:tracking-[0.28em] text-[#BFC3C8] block mb-1">
                {current.subTitle}
              </span>
              <h3 className="font-serif text-xl sm:text-4xl text-white font-light mb-1.5 md:mb-2">
                {current.title}
              </h3>
              <p className="hidden md:block text-xs sm:text-sm text-[#E8E8E8]/85 font-sans leading-relaxed line-clamp-2 sm:line-clamp-none">
                {current.description}
              </p>
            </div>

            <div className="flex items-center gap-2.5 sm:gap-3 shrink-0 w-full md:w-auto">
              <button
                onClick={() => openQuickView(current.associatedProduct)}
                className="flex-1 md:flex-none md:w-auto px-3.5 py-2.5 md:px-5 md:py-3 rounded-full bg-white text-black hover:bg-[#BFC3C8] text-[10px] md:text-xs uppercase tracking-widest font-semibold transition-all flex items-center justify-center gap-1.5 md:gap-2 shadow-[0_0_25px_rgba(255,255,255,0.4)] cursor-pointer active:scale-95"
              >
                <Eye className="w-3.5 h-3.5 md:w-4 md:h-4" />
                <span>Inspect Piece</span>
              </button>

              <Link
                href={`/product/${current.associatedProduct.slug}`}
                prefetch={true}
                className="flex-1 md:flex-none md:w-auto px-3.5 py-2.5 md:px-5 md:py-3 rounded-full bg-white/10 hover:bg-white text-white hover:text-black border border-white/25 text-[10px] md:text-xs uppercase tracking-widest font-semibold transition-all flex items-center justify-center gap-1.5 md:gap-2 cursor-pointer shadow-lg active:scale-95"
              >
                <span>View Detail</span>
                <ArrowRight className="w-3.5 h-3.5 md:w-4 md:h-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
