"use client";

import React, { useRef, useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Sparkles,
  Eye,
  ShieldCheck,
  ArrowRight,
  ArrowDown,
  RotateCw,
  Gem,
} from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PRODUCTS } from "@/data/products";
import { useQuickView } from "@/context/QuickViewContext";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export function ImmersivePortalScroll() {
  const containerRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const p1Ref = useRef<HTMLDivElement>(null);
  const p2Ref = useRef<HTMLDivElement>(null);
  const p3Ref = useRef<HTMLDivElement>(null);
  const { openQuickView } = useQuickView();

  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [activePedestal, setActivePedestal] = useState<number>(1);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const isMobile = window.innerWidth < 768;
    const offset = isMobile ? 40 : 100;

    const ctx = gsap.context(() => {
      if (headerRef.current) {
        gsap.fromTo(
          headerRef.current,
          { y: -30, opacity: 0.2 },
          {
            y: 0,
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: headerRef.current,
              start: "top 85%",
              end: "top 55%",
              scrub: 0.8,
            },
          }
        );
      }

      if (p1Ref.current && p2Ref.current && p3Ref.current) {
        const pedTrigger = {
          trigger: p2Ref.current,
          start: "top 85%",
          end: "center 50%",
          scrub: 0.8,
        };

        gsap.fromTo(
          p1Ref.current,
          { x: -offset, opacity: 0.2, scale: 0.95 },
          { x: 0, opacity: 1, scale: 1, ease: "none", scrollTrigger: pedTrigger }
        );

        gsap.fromTo(
          p3Ref.current,
          { x: offset, opacity: 0.2, scale: 0.95 },
          { x: 0, opacity: 1, scale: 1, ease: "none", scrollTrigger: pedTrigger }
        );

        gsap.fromTo(
          p2Ref.current,
          { y: 60, opacity: 0.2, scale: 0.93 },
          { y: 0, opacity: 1, scale: 1, ease: "none", scrollTrigger: pedTrigger }
        );
      }
    }, containerRef);

    return () => ctx.revert();
  }, []);

  // Products featured in the 3D Showroom World
  const centerRing = PRODUCTS[2]; // L'Étoile Solitaire 5.20ct
  const leftNecklace = PRODUCTS[0]; // Vendôme Royal Rivière
  const rightSapphire = PRODUCTS[3]; // Ceylon Sapphire Halo

  // Mouse Parallax for 3D Camera Tilt
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5; // -0.5 to 0.5
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setMousePos({ x: x * 16, y: y * 16 });
  };

  const resetMouseMove = () => {
    setMousePos({ x: 0, y: 0 });
  };

  return (
    <section
      ref={containerRef}
      id="immersive-showroom"
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        resetMouseMove();
      }}
      className="relative w-full min-h-[920px] lg:min-h-[1000px] py-16 sm:py-24 md:py-32 bg-[#000000] text-white overflow-hidden border-t border-white/10 [perspective:1400px]"
    >
      {/* Dynamic Background Showroom Illumination */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Overhead Spotlights illuminating the 3 Showroom Pedestals */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[90vw] max-w-[1200px] h-[600px] bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,0.15)_0%,rgba(191,195,200,0.06)_40%,transparent_75%)]" />
        <div className="absolute bottom-0 inset-x-0 h-64 bg-gradient-to-t from-[#000000] via-[#000000]/80 to-transparent z-10" />

        {/* Ambient Silver Floor Light Grid */}
        <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#BFC3C8_1.2px,transparent_1.2px)] [background-size:48px_48px]" />

        {/* Floating Diamond Dust Particles */}
        <div className="absolute top-1/4 left-1/6 w-2 h-2 rounded-full bg-white blur-[1px] animate-pulse" />
        <div className="absolute top-1/3 right-1/5 w-1.5 h-1.5 rounded-full bg-[#BFC3C8] blur-[0.5px] animate-ping" />
        <div className="absolute top-2/3 left-1/4 w-2 h-2 rounded-full bg-white/80 blur-[1px] animate-pulse" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 relative z-10">
        {/* Header HUD: World Indicator & Navigation */}
        <div ref={headerRef} className="flex flex-col md:flex-row items-start md:items-end justify-between mb-10 sm:mb-16 gap-6 will-change-transform">
          <div>
            <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-[10px] sm:text-[11px] uppercase tracking-[0.28em] text-[#FFFFFF] mb-4 shadow-[0_0_20px_rgba(255,255,255,0.15)]">
              <span className="w-2 h-2 rounded-full bg-white animate-ping" />
              <span>3D Haute Joaillerie Sanctuary</span>
              <span className="text-white/40">•</span>
              <span className="text-[#BFC3C8]">Place Vendôme Paris</span>
            </div>

            <h2 className="font-serif text-3xl sm:text-5xl md:text-6xl text-white font-light tracking-tight leading-[1.08]">
              The Virtual Showroom
              <br />
              <span className="italic font-light silver-gradient-text">
                World & Masterpiece Portals.
              </span>
            </h2>
          </div>

          <div className="max-w-md">
            <p className="text-xs sm:text-sm text-[#E8E8E8]/80 font-sans leading-relaxed mb-4">
              Step inside our illuminated 3D digital salon. Move your cursor to explore spatial depth,
              inspect the floating masterworks, and seamlessly enter the Cinematic Macro Gemology Experience.
            </p>

            {/* Showroom Selector Pills with Active Glowing Animation */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
              <button
                onClick={() => setActivePedestal(0)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-mono uppercase tracking-wider transition-all duration-300 cursor-pointer border ${
                  activePedestal === 0
                    ? "bg-white text-black border-white font-bold shadow-[0_0_15px_rgba(255,255,255,0.5)] scale-105"
                    : "bg-white/5 text-white/70 hover:text-white border-white/15 hover:bg-white/10"
                }`}
              >
                1. Royal Rivière
              </button>
              <button
                onClick={() => setActivePedestal(1)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-mono uppercase tracking-wider transition-all duration-300 cursor-pointer border ${
                  activePedestal === 1
                    ? "bg-white text-black border-white font-bold shadow-[0_0_15px_rgba(255,255,255,0.5)] scale-105"
                    : "bg-white/5 text-white/70 hover:text-white border-white/15 hover:bg-white/10"
                }`}
              >
                2. Imperial Solitaire
              </button>
              <button
                onClick={() => setActivePedestal(2)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-mono uppercase tracking-wider transition-all duration-300 cursor-pointer border ${
                  activePedestal === 2
                    ? "bg-white text-black border-white font-bold shadow-[0_0_15px_rgba(255,255,255,0.5)] scale-105"
                    : "bg-white/5 text-white/70 hover:text-white border-white/15 hover:bg-white/10"
                }`}
              >
                3. Sapphire Halo
              </button>
            </div>
          </div>
        </div>

        {/* ===================================================================
            3D SHOWROOM RUNWAY: 3 MONUMENTAL PEDESTALS WITH SPATIAL DEPTH & ANIMATIONS
        =================================================================== */}
        <div
          className="relative w-full py-6 sm:py-10 flex items-center justify-center transition-transform duration-500 ease-out preserve-3d"
          style={{
            transform: `rotateY(${mousePos.x}deg) rotateX(${-mousePos.y * 0.6}deg)`,
          }}
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 lg:gap-10 w-full items-stretch preserve-3d">
            {/* =========================================================
                PEDESTAL 1 (LEFT): The Royal Diamond Rivière Necklace
            ========================================================= */}
            <div
              ref={p1Ref}
              className={`relative rounded-3xl p-6 sm:p-7 bg-gradient-to-b from-[#111111] via-[#090909] to-[#040404] border transition-all duration-700 flex flex-col justify-between group shadow-[0_30px_80px_rgba(0,0,0,0.9)] preserve-3d cursor-pointer pedestal-float-1 will-change-transform ${
                activePedestal === 0
                  ? "border-white ring-2 ring-white/50 scale-103 sm:-translate-y-4 shadow-[0_35px_90px_rgba(255,255,255,0.18)] z-20"
                  : "border-white/15 hover:border-white/40 sm:translate-y-2 opacity-85 hover:opacity-100 z-10"
              }`}
              onClick={() => setActivePedestal(0)}
            >
              <div>
                {/* Floating Badge */}
                <div className="flex items-center justify-between mb-4">
                  <span className="px-3 py-1 rounded-full bg-black/80 backdrop-blur-md border border-white/20 text-[9px] sm:text-[10px] font-mono uppercase tracking-widest text-white shadow-sm">
                    Pedestal 01 • Masterpiece
                  </span>
                  <span className="text-xs font-mono text-[#BFC3C8]">38.50 Carats</span>
                </div>

                {/* Masterpiece Floating Stage with Animated Shimmer Sweep */}
                <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-[#050505] mb-5 border border-white/10 group-hover:border-white/40 transition-colors shadow-inner">
                  <Image
                    src={leftNecklace.primaryImage}
                    alt={leftNecklace.name}
                    fill
                    priority
                    className="object-cover object-center filter brightness-105 group-hover:scale-110 transition-transform duration-700 ease-out"
                    sizes="(max-width: 768px) 100vw, 380px"
                  />

                  {/* Silky Specular Light Ray Sweep Animation */}
                  <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-2xl">
                    <div className="w-1/2 h-[220%] -top-1/2 bg-gradient-to-r from-transparent via-white/25 to-transparent transform rotate-35 animate-shimmer-sheen" />
                  </div>

                  {/* Corner Quick View CTA */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      openQuickView(leftNecklace);
                    }}
                    className="absolute bottom-3 right-3 p-2.5 rounded-full bg-black/80 hover:bg-white text-white hover:text-black border border-white/20 transition-all shadow-xl cursor-pointer hover:scale-110"
                    title="Inspect Masterwork"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                </div>

                {/* Information */}
                <div>
                  <span className="text-[10px] uppercase tracking-[0.25em] text-[#BFC3C8] font-mono block">
                    {leftNecklace.metal} • D-Flawless
                  </span>
                  <h3 className="font-serif text-lg sm:text-xl text-white group-hover:text-[#FFFFFF] transition-colors mt-0.5 truncate">
                    {leftNecklace.name}
                  </h3>
                  <p className="text-xs text-white/60 font-sans line-clamp-2 mt-2 leading-relaxed">
                    {leftNecklace.shortDescription}
                  </p>
                </div>
              </div>

              {/* Clean Action Footer */}
              <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between">
                <Link
                  href={`/product/${leftNecklace.slug}`}
                  className="px-4 py-2 rounded-full bg-white/10 hover:bg-white text-white hover:text-black border border-white/20 transition-all text-xs uppercase tracking-widest font-semibold flex items-center gap-1.5 group/link cursor-pointer"
                >
                  <span>Inspect Creation</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover/link:translate-x-1" />
                </Link>
                <span className="text-[10px] font-mono text-white/40">GIA Certified</span>
              </div>
            </div>

            {/* =========================================================
                PEDESTAL 2 (CENTER HERO): The 5.20ct Imperial Solitaire Ring
            ========================================================= */}
            <div
              ref={p2Ref}
              className={`relative rounded-3xl p-6 sm:p-7 md:p-8 bg-gradient-to-b from-[#181818] via-[#0d0d0d] to-[#040404] border transition-all duration-700 flex flex-col justify-between group shadow-[0_40px_100px_rgba(0,0,0,0.95)] preserve-3d cursor-pointer pedestal-float-2 will-change-transform ${
                activePedestal === 1
                  ? "border-white ring-2 ring-white/60 scale-105 sm:-translate-y-5 shadow-[0_40px_110px_rgba(255,255,255,0.25)] z-30"
                  : "border-white/20 hover:border-white sm:translate-y-0 opacity-90 hover:opacity-100 z-15"
              }`}
              onClick={() => setActivePedestal(1)}
            >
              {/* Center Spotlight Beacon Halo */}
              <div className="absolute -top-12 left-1/2 -translate-x-1/2 w-48 h-48 bg-white/15 rounded-full blur-[50px] pointer-events-none animate-pulse" />

              <div>
                {/* Top Center Badge */}
                <div className="flex items-center justify-between mb-4 relative z-10">
                  <span className="px-3.5 py-1 rounded-full bg-white text-black text-[9px] sm:text-[10px] font-mono uppercase tracking-widest font-bold shadow-[0_0_15px_rgba(255,255,255,0.5)]">
                    Crown Centrepiece
                  </span>
                  <span className="text-xs font-mono text-white font-semibold">5.20 Carats FL</span>
                </div>

                {/* Monumental Center Gemstone Showcase with Specular Sweep */}
                <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-black mb-5 border border-white/20 group-hover:border-white transition-colors shadow-2xl">
                  <Image
                    src={centerRing.primaryImage}
                    alt={centerRing.name}
                    fill
                    priority
                    className="object-cover object-center filter brightness-110 group-hover:scale-110 transition-transform duration-700 ease-out"
                    sizes="(max-width: 768px) 100vw, 420px"
                  />

                  {/* Silky Specular Light Ray Sweep Animation */}
                  <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-2xl">
                    <div className="w-1/2 h-[220%] -top-1/2 bg-gradient-to-r from-transparent via-white/30 to-transparent transform rotate-35 animate-shimmer-sheen" />
                  </div>

                  {/* Direct 3D Atelier Jump Pill */}
                  <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-black/85 backdrop-blur-md border border-white/20 text-[9px] font-mono text-[#BFC3C8] flex items-center gap-1 shadow-md">
                    <RotateCw className="w-3 h-3 text-white animate-spin-slow" />
                    <span>3D Ready</span>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      openQuickView(centerRing);
                    }}
                    className="absolute bottom-3 right-3 p-3 rounded-full bg-white text-black hover:bg-[#BFC3C8] transition-all shadow-xl cursor-pointer hover:scale-110"
                    title="Inspect Solitaire Masterpiece"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                </div>

                {/* Information */}
                <div className="relative z-10">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] uppercase tracking-[0.25em] text-[#BFC3C8] font-mono">
                      Type IIa Nitrogen-Free
                    </span>
                    <span className="text-white/40">•</span>
                    <span className="text-[10px] font-mono text-white/60">Platinum 950</span>
                  </div>

                  <h3 className="font-serif text-xl sm:text-2xl text-white group-hover:text-white transition-colors">
                    {centerRing.name}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#E8E8E8]/80 font-sans line-clamp-2 mt-2 leading-relaxed">
                    Sculpted with six hand-filed cathedral talon prongs allowing 360° light ingestion through the pavilion.
                  </p>
                </div>
              </div>

              {/* 
                PERFECTLY ALIGNED ACTION AREA (CSS Clash Fixed - Zero Collision)
                Full-width primary CTA button + Clean sub-bar underneath
              */}
              <div className="mt-5 pt-4 border-t border-white/15 flex flex-col gap-2.5">
                <Link
                  href={`/product/${centerRing.slug}`}
                  className="w-full py-3 rounded-full bg-white text-black hover:bg-[#BFC3C8] transition-all text-xs uppercase tracking-widest font-semibold flex items-center justify-center gap-2 shadow-[0_0_25px_rgba(255,255,255,0.35)] group/btn cursor-pointer"
                >
                  <span>Experience Creation</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover/btn:translate-x-1" />
                </Link>

                {/* Sub-bar with Certified Badge & Macro Gemology Gateway */}
                <div className="flex items-center justify-between text-[10px] font-mono text-white/50 px-1 pt-0.5">
                  <span className="flex items-center gap-1 text-white/70">
                    <ShieldCheck className="w-3 h-3 text-[#BFC3C8]" />
                    <span>GIA D-Flawless</span>
                  </span>

                  <a
                    href="#macro-experience"
                    className="text-[#BFC3C8] hover:text-white flex items-center gap-1 transition-colors group/macro cursor-pointer"
                  >
                    <span>Macro Analysis</span>
                    <ArrowDown className="w-3 h-3 transition-transform group-hover/macro:translate-y-0.5" />
                  </a>
                </div>
              </div>
            </div>

            {/* =========================================================
                PEDESTAL 3 (RIGHT): The Ceylon Sapphire Halo Ring
            ========================================================= */}
            <div
              ref={p3Ref}
              className={`relative rounded-3xl p-6 sm:p-7 bg-gradient-to-b from-[#111111] via-[#090909] to-[#040404] border transition-all duration-700 flex flex-col justify-between group shadow-[0_30px_80px_rgba(0,0,0,0.9)] preserve-3d cursor-pointer pedestal-float-3 will-change-transform ${
                activePedestal === 2
                  ? "border-white ring-2 ring-white/50 scale-103 sm:-translate-y-4 shadow-[0_35px_90px_rgba(255,255,255,0.18)] z-20"
                  : "border-white/15 hover:border-white/40 sm:translate-y-2 opacity-85 hover:opacity-100 z-10"
              }`}
              onClick={() => setActivePedestal(2)}
            >
              <div>
                {/* Floating Badge */}
                <div className="flex items-center justify-between mb-4">
                  <span className="px-3 py-1 rounded-full bg-black/80 backdrop-blur-md border border-white/20 text-[9px] sm:text-[10px] font-mono uppercase tracking-widest text-white shadow-sm">
                    Pedestal 03 • Rare Gemstone
                  </span>
                  <span className="text-xs font-mono text-[#BFC3C8]">Unheated Royal Velvet</span>
                </div>

                {/* Masterpiece Floating Stage with Animated Shimmer */}
                <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-[#050505] mb-5 border border-white/10 group-hover:border-white/40 transition-colors shadow-inner">
                  <Image
                    src={rightSapphire.primaryImage}
                    alt={rightSapphire.name}
                    fill
                    priority
                    className="object-cover object-center filter brightness-105 group-hover:scale-110 transition-transform duration-700 ease-out"
                    sizes="(max-width: 768px) 100vw, 380px"
                  />

                  {/* Silky Specular Light Ray Sweep Animation */}
                  <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-2xl">
                    <div className="w-1/2 h-[220%] -top-1/2 bg-gradient-to-r from-transparent via-white/25 to-transparent transform rotate-35 animate-shimmer-sheen" />
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      openQuickView(rightSapphire);
                    }}
                    className="absolute bottom-3 right-3 p-2.5 rounded-full bg-black/80 hover:bg-white text-white hover:text-black border border-white/20 transition-all shadow-xl cursor-pointer hover:scale-110"
                    title="Inspect Masterwork"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                </div>

                {/* Information */}
                <div>
                  <span className="text-[10px] uppercase tracking-[0.25em] text-[#BFC3C8] font-mono block">
                    {rightSapphire.metal} • Sri Lankan Mine
                  </span>
                  <h3 className="font-serif text-lg sm:text-xl text-white group-hover:text-[#FFFFFF] transition-colors mt-0.5 truncate">
                    {rightSapphire.name}
                  </h3>
                  <p className="text-xs text-white/60 font-sans line-clamp-2 mt-2 leading-relaxed">
                    {rightSapphire.shortDescription}
                  </p>
                </div>
              </div>

              {/* Clean Action Footer */}
              <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between">
                <Link
                  href={`/product/${rightSapphire.slug}`}
                  className="px-4 py-2 rounded-full bg-white/10 hover:bg-white text-white hover:text-black border border-white/20 transition-all text-xs uppercase tracking-widest font-semibold flex items-center gap-1.5 group/link cursor-pointer"
                >
                  <span>Inspect Creation</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover/link:translate-x-1" />
                </Link>
                <span className="text-[10px] font-mono text-white/40">Gübelin Dossier</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Gateway Transition Bar to Macro Gemology */}
        <div className="mt-12 sm:mt-16 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="flex items-center gap-3">
            <span className="w-2.5 h-2.5 rounded-full bg-white animate-pulse" />
            <span className="text-xs font-mono uppercase tracking-[0.25em] text-white">
              Gateway to Cinematic Macro Gemology & Optical Fire
            </span>
          </div>

          <a
            href="#macro-experience"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] font-semibold text-white hover:text-[#BFC3C8] transition-colors group cursor-pointer"
          >
            <span>Proceed to Macro Gemology</span>
            <ArrowDown className="w-4 h-4 transition-transform group-hover:translate-y-1 text-white" />
          </a>
        </div>
      </div>

      <style jsx>{`
        @keyframes pedestalLevitate1 {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-8px);
          }
        }
        @keyframes pedestalLevitate2 {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-12px);
          }
        }
        @keyframes pedestalLevitate3 {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-7px);
          }
        }
        @keyframes sheenSweep {
          0% {
            transform: translateX(-150%) rotate(35deg);
            opacity: 0;
          }
          30% {
            opacity: 0.8;
          }
          70% {
            opacity: 0.8;
          }
          100% {
            transform: translateX(250%) rotate(35deg);
            opacity: 0;
          }
        }
        .pedestal-float-1 {
          animation: pedestalLevitate1 6s ease-in-out infinite;
        }
        .pedestal-float-2 {
          animation: pedestalLevitate2 5s ease-in-out infinite;
        }
        .pedestal-float-3 {
          animation: pedestalLevitate3 7s ease-in-out infinite;
        }
        .animate-shimmer-sheen {
          animation: sheenSweep 5.5s cubic-bezier(0.4, 0, 0.2, 1) infinite;
        }
        .animate-spin-slow {
          animation: spin 8s linear infinite;
        }
        @keyframes spin {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }
      `}</style>
    </section>
  );
}
