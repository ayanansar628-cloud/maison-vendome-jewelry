"use client";

import React, { useRef, useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Sparkles,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize2,
  Eye,
  ArrowRight,
  RotateCw,
  Film,
  Camera,
} from "lucide-react";
import { PRODUCTS } from "@/data/products";
import { useQuickView } from "@/context/QuickViewContext";

interface CampaignConcept {
  id: string;
  number: string;
  title: string;
  subTitle: string;
  description: string;
  imageSrc: string;
  videoSrc: string;
  associatedProduct: (typeof PRODUCTS)[0];
  telemetry: string;
}

export function CinematicVideoPortal() {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const { openQuickView } = useQuickView();

  const [activeConceptIndex, setActiveConceptIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [mediaMode, setMediaMode] = useState<"video" | "image">("video");
  const [scrollProgress, setScrollProgress] = useState(0.5);

  const concepts: CampaignConcept[] = [
    {
      id: "diamond-emergence",
      number: "01",
      title: "Diamond Emergence",
      subTitle: "Chiaroscuro Optical Solitaire",
      description:
        "A monumental 5-carat D-Flawless diamond emerges from pitch-black shadows. Razor-sharp facet reflections glisten on a platinum 950 band with pure white spectral fire.",
      imageSrc: "/images/campaign/ai-diamond-emergence.jpg",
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
      imageSrc: "/images/campaign/ai-necklace-campaign.jpg",
      videoSrc: "/videos/hero-campaign.mp4",
      associatedProduct: PRODUCTS[0], // Royal Rivière Necklace
      telemetry: "38.50ct Total • Chiaroscuro Rim Lighting • Place Vendôme",
    },
    {
      id: "floating-jewel",
      number: "03",
      title: "Floating Jewellery World",
      subTitle: "Weightless Spatial Levitation",
      description:
        "A vivid Colombian emerald cocktail ring levitates weightlessly in an obsidian spatial void, surrounded by floating micro-diamond dust and metallic silver spheres.",
      imageSrc: "/images/campaign/ai-floating-jewel.jpg",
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
      imageSrc: "/images/campaign/ai-macro-gemstone.jpg",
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
      imageSrc: "/images/campaign/ai-bracelet-lifestyle.jpg",
      videoSrc: "/videos/craftsmanship-atelier.mp4",
      associatedProduct: PRODUCTS[8], // Haute Rivière Bracelet
      telemetry: "15.00ct Geometric Baguettes • Pure Articulated Flexion",
    },
  ];

  const current = concepts[activeConceptIndex];

  useEffect(() => {
    const handleScroll = () => {
      const el = containerRef.current;
      if (!el) return;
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
  }, []);

  // Scroll Expansion Calculations:
  // Video enters from left (translateX), expands smoothly to full width (scale & borderRadius)
  const expansionFactor = Math.min(1, Math.max(0, (scrollProgress - 0.2) * 1.8));
  const videoScale = 0.92 + expansionFactor * 0.08;
  const videoTranslateX = (1 - expansionFactor) * -40;
  const headlineTranslateX = (1 - expansionFactor) * 40;

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play();
      setIsPlaying(true);
    }
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  return (
    <section
      ref={containerRef}
      id="cinematic-portal"
      className="relative w-full py-20 sm:py-32 bg-[#000000] text-white overflow-hidden border-t border-white/10 [perspective:1400px]"
    >
      {/* Dynamic Ambient Background Illumination */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 right-10 w-96 h-96 bg-[radial-gradient(circle,rgba(255,255,255,0.08)_0%,transparent_70%)] blur-[50px]" />
        <div className="absolute bottom-1/4 left-10 w-96 h-96 bg-[radial-gradient(circle,rgba(191,195,200,0.06)_0%,transparent_70%)] blur-[50px]" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 relative z-10">
        {/* Header HUD with Concept Selectors */}
        <div className="flex flex-col lg:flex-row items-start lg:items-end justify-between mb-10 sm:mb-14 gap-6">
          <div
            className="will-change-transform transition-transform duration-300 ease-out"
            style={{
              transform: `translateX(${headlineTranslateX}px)`,
            }}
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-[10px] sm:text-[11px] uppercase tracking-[0.28em] text-[#BFC3C8] mb-4 shadow-[0_0_20px_rgba(255,255,255,0.15)]">
              <Film className="w-3.5 h-3.5 text-white" />
              <span>Cinematic Film Suite • 5 AI Masterwork Visions</span>
            </div>

            <h2 className="font-serif text-3xl sm:text-5xl md:text-6xl text-white font-light tracking-tight leading-[1.08]">
              The Cinematic
              <br />
              <span className="italic font-light silver-gradient-text">
                Visionary Archive.
              </span>
            </h2>
          </div>

          {/* Mode Switcher & Navigation Pills */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 w-full lg:w-auto">
            {/* View Mode Toggle: Video Motion vs AI Still Photography */}
            <div className="flex items-center bg-black/80 backdrop-blur-xl rounded-full p-1 border border-white/20 shadow-xl">
              <button
                onClick={() => setMediaMode("video")}
                className={`px-3.5 py-1.5 rounded-full text-xs font-mono uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer ${
                  mediaMode === "video"
                    ? "bg-white text-black font-bold shadow-md"
                    : "text-white/70 hover:text-white"
                }`}
              >
                <Film className="w-3.5 h-3.5" />
                <span>Cinematic Video</span>
              </button>
              <button
                onClick={() => setMediaMode("image")}
                className={`px-3.5 py-1.5 rounded-full text-xs font-mono uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer ${
                  mediaMode === "image"
                    ? "bg-white text-black font-bold shadow-md"
                    : "text-white/70 hover:text-white"
                }`}
              >
                <Camera className="w-3.5 h-3.5" />
                <span>AI Masterpiece Still</span>
              </button>
            </div>
          </div>
        </div>

        {/* 5 Concept Pill Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 scrollbar-none">
          {concepts.map((concept, index) => (
            <button
              key={concept.id}
              onClick={() => setActiveConceptIndex(index)}
              className={`px-4 py-2 rounded-full text-xs font-mono uppercase tracking-wider transition-all duration-300 cursor-pointer whitespace-nowrap border flex items-center gap-2 ${
                activeConceptIndex === index
                  ? "bg-white text-black border-white font-bold shadow-[0_0_20px_rgba(255,255,255,0.4)] scale-102"
                  : "bg-white/5 text-white/70 hover:text-white border-white/15 hover:bg-white/10"
              }`}
            >
              <span className="text-[10px] opacity-60">{concept.number}.</span>
              <span>{concept.title}</span>
            </button>
          ))}
        </div>

        {/* ===================================================================
            CINEMATIC EXPANDING SCREEN WITH SCROLL DEPTH
        =================================================================== */}
        <div
          className="relative w-full aspect-16/9 rounded-3xl overflow-hidden border border-white/20 bg-[#08080c] shadow-[0_40px_120px_rgba(0,0,0,0.95)] will-change-transform transition-all duration-500 ease-out preserve-3d group"
          style={{
            transform: `translateX(${videoTranslateX}px) scale(${videoScale}) perspective(1200px)`,
          }}
        >
          {/* MEDIA LAYER: Cinematic Video vs AI High-Resolution Image */}
          {mediaMode === "video" ? (
            <video
              ref={videoRef}
              key={current.videoSrc}
              src={current.videoSrc}
              poster={current.imageSrc}
              autoPlay
              loop
              muted={isMuted}
              playsInline
              className="w-full h-full object-cover filter brightness-105"
            />
          ) : (
            <div className="relative w-full h-full">
              <Image
                src={current.imageSrc}
                alt={current.title}
                fill
                priority
                className="object-cover filter brightness-105 group-hover:scale-103 transition-transform duration-1000 ease-out"
                sizes="(max-width: 1280px) 100vw, 1400px"
              />
            </div>
          )}

          {/* Cinematic Vignette Overlays */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-black/40 pointer-events-none" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-transparent to-black/60 pointer-events-none" />

          {/* Top Telemetry Overlay */}
          <div className="absolute top-4 sm:top-6 inset-x-4 sm:inset-x-8 flex items-center justify-between text-xs z-20">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-white animate-ping" />
              <span className="px-3 py-1 rounded-full bg-black/80 backdrop-blur-md border border-white/20 text-[10px] font-mono uppercase tracking-widest text-white shadow-md">
                Scene {current.number} • {current.telemetry}
              </span>
            </div>

            {/* Video Controls (Play/Pause, Sound) */}
            {mediaMode === "video" && (
              <div className="flex items-center gap-2">
                <button
                  onClick={toggleMute}
                  aria-label={isMuted ? "Unmute Audio" : "Mute Audio"}
                  className="p-2 rounded-full bg-black/80 hover:bg-white text-white hover:text-black border border-white/20 transition-all cursor-pointer shadow-lg"
                >
                  {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>
                <button
                  onClick={togglePlay}
                  aria-label={isPlaying ? "Pause Video" : "Play Video"}
                  className="p-2 rounded-full bg-black/80 hover:bg-white text-white hover:text-black border border-white/20 transition-all cursor-pointer shadow-lg"
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                </button>
              </div>
            )}
          </div>

          {/* Bottom Floating Story & Product Action Bar */}
          <div className="absolute bottom-4 sm:bottom-8 inset-x-4 sm:inset-x-8 z-20 flex flex-col md:flex-row items-start md:items-end justify-between gap-6 bg-black/75 backdrop-blur-2xl p-5 sm:p-7 rounded-2xl border border-white/20 shadow-2xl">
            <div className="max-w-2xl">
              <span className="text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.28em] text-[#BFC3C8] block mb-1">
                {current.subTitle}
              </span>
              <h3 className="font-serif text-2xl sm:text-4xl text-white font-light mb-2">
                {current.title}
              </h3>
              <p className="text-xs sm:text-sm text-[#E8E8E8]/85 font-sans leading-relaxed line-clamp-2 sm:line-clamp-none">
                {current.description}
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0 w-full md:w-auto">
              <button
                onClick={() => openQuickView(current.associatedProduct)}
                className="w-full md:w-auto px-5 py-3 rounded-full bg-white text-black hover:bg-[#BFC3C8] text-xs uppercase tracking-widest font-semibold transition-all flex items-center justify-center gap-2 shadow-[0_0_25px_rgba(255,255,255,0.4)] cursor-pointer"
              >
                <Eye className="w-4 h-4" />
                <span>Inspect Piece</span>
              </button>

              <Link
                href={`/product/${current.associatedProduct.slug}`}
                className="w-full md:w-auto px-5 py-3 rounded-full bg-white/10 hover:bg-white text-white hover:text-black border border-white/25 text-xs uppercase tracking-widest font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg"
              >
                <span>View Detail</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
