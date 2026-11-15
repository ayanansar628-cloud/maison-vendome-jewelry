"use client";

import React, { useRef, useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Eye, Gem, ShieldCheck } from "lucide-react";
import { PRODUCTS } from "@/data/products";
import { useQuickView } from "@/context/QuickViewContext";

export function KineticEditorialScroll() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { openQuickView } = useQuickView();
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isMobile, setIsMobile] = useState(false);

  // Featured Masterpiece for 3D Camera Zoom Illusion
  const featuredRing = PRODUCTS[2]; // L'Étoile Solitaire 5.20ct

  useEffect(() => {
    const updateViewport = () => setIsMobile(window.innerWidth < 768);
    updateViewport();
    window.addEventListener("resize", updateViewport);

    const handleScroll = () => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const windowHeight = window.innerHeight;
      const total = rect.height + windowHeight;
      const current = windowHeight - rect.top;
      const progress = Math.max(0, Math.min(1, current / total));
      setScrollProgress(progress);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => {
      window.removeEventListener("resize", updateViewport);
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // 3D Depth & Camera Forward Zoom Transformations
  // As user scrolls: background recedes into depth, foreground jewel rushes toward camera
  const cameraZ = (scrollProgress - 0.5) * 80;
  const headingShift = isMobile ? 42 : 120;
  const leftHeadingX = Math.max(0, (1 - scrollProgress * 2.2) * -headingShift);
  const rightHeadingX = Math.max(0, (1 - scrollProgress * 2.2) * headingShift);
  const centerTextOpacity = Math.min(1, Math.max(0, (scrollProgress - 0.25) * 3));
  const jewelScale = 0.92 + scrollProgress * 0.22; // zooms from 0.92 to 1.14
  const jewelZ = scrollProgress * 90; // floats forward into viewport

  // Floating bubble keywords at different depths
  const bubbleWords = [
    { text: "ATTITUDE", left: "10%", mobileLeft: "4%", delay: "0.2s", z: "40px", size: "text-xs" },
    { text: "NOT JUST AN ORNAMENT", left: "68%", mobileLeft: "44%", delay: "1.0s", z: "70px", size: "text-[11px]" },
    { text: "TIMELESS SPARKLE", left: "22%", mobileLeft: "8%", delay: "0.6s", z: "30px", size: "text-[10px]" },
    { text: "HAUTE JOAILLERIE", left: "75%", mobileLeft: "48%", delay: "1.4s", z: "60px", size: "text-xs" },
    { text: "DEFINES YOU", left: "38%", mobileLeft: "22%", delay: "0.9s", z: "85px", size: "text-xs" },
    { text: "PARIS 1894", left: "82%", mobileLeft: "52%", delay: "1.8s", z: "25px", size: "text-[10px]" },
  ];

  return (
    <section
      ref={containerRef}
      className="relative w-full min-h-[640px] md:min-h-[900px] lg:min-h-[1050px] py-14 sm:py-32 bg-[#000000] text-white overflow-hidden border-t border-white/10 [perspective:1400px]"
    >
      {/* Dynamic Background Spatial Depth Grid */}
      <div className="absolute inset-0 pointer-events-none">
        <div
          className="absolute inset-0 opacity-15 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:40px_40px] transition-transform duration-300 ease-out"
          style={{
            transform: `translateZ(${cameraZ * -1}px) scale(${1 - scrollProgress * 0.1})`,
          }}
        />

        {/* Ambient Silver Volumetric Core */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.08)_0%,rgba(191,195,200,0.03)_50%,transparent_75%)] blur-[60px]" />
      </div>

      {/* 
        A. FLOATING BUBBLE TEXT (Gen-Z Spatial Keywords Ascending like Bubbles)
      */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-15">
        {bubbleWords.map((b, i) => {
          const bubbleY = (1 - (scrollProgress * 1.8 + i * 0.12) % 1) * 110 - 10;
          const bubbleOpacity = Math.sin(((bubbleY + 10) / 120) * Math.PI);

          return (
            <div
              key={i}
              className="absolute will-change-transform transition-transform ease-out duration-300"
              style={{
                left: isMobile ? b.mobileLeft : b.left,
                top: `${bubbleY}%`,
                transform: `translateZ(${b.z}) scale(${0.85 + (i % 3) * 0.1})`,
                opacity: Math.max(0, Math.min(0.85, bubbleOpacity)),
              }}
            >
              <div className="px-3.5 py-1.5 rounded-full bg-[#08080c]/80 backdrop-blur-xl border border-white/20 shadow-[0_10px_30px_rgba(0,0,0,0.8),_inset_0_1px_1px_rgba(255,255,255,0.3)] flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                <span
                  className={`${b.size} font-mono uppercase tracking-[0.26em] text-white/90 font-medium whitespace-nowrap`}
                >
                  {b.text}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 relative z-20">
        {/* Sub-header Brand HUD */}
        <div className="flex items-center justify-center mb-8">
          <div className="inline-flex items-center px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-[10px] sm:text-[11px] uppercase tracking-[0.3em] text-[#BFC3C8] shadow-[0_0_20px_rgba(255,255,255,0.15)]">
            <span>Gen-Z Haute Joaillerie • Spatial Manifesto</span>
          </div>
        </div>

        {/* 
          B & C. SIDE-TO-SIDE MERGING KINETIC EDITORIAL HEADLINE
        */}
        <div className="text-center max-w-5xl mx-auto mb-12 sm:mb-16">
          <div className="overflow-hidden py-2">
            <h2
              className="font-serif text-3xl sm:text-5xl md:text-7xl lg:text-8xl text-white font-light tracking-tight leading-[1.05] will-change-transform transition-transform duration-300 ease-out"
              style={{
                transform: `translateX(${leftHeadingX}px)`,
              }}
            >
              JEWELLERY THAT
            </h2>
          </div>

          <div className="overflow-hidden py-2">
            <h2
              className="font-serif text-3xl sm:text-5xl md:text-7xl lg:text-8xl tracking-tight leading-[1.05] italic font-light silver-gradient-text will-change-transform transition-transform duration-300 ease-out"
              style={{
                transform: `translateX(${rightHeadingX}px)`,
              }}
            >
              DEFINES YOU.
            </h2>
          </div>

          {/* D. KINETIC EDITORIAL SUBTITLE & MANIFESTO */}
          <div
            className="mt-6 sm:mt-8 max-w-2xl mx-auto transition-opacity duration-500 ease-out will-change-transform"
            style={{
              opacity: centerTextOpacity,
              transform: `translateY(${(1 - centerTextOpacity) * 20}px)`,
            }}
          >
            <p className="font-serif text-lg sm:text-2xl text-white/90 italic font-light tracking-wide mb-3">
              &ldquo;Not just an ornament. An attitude.&rdquo;
            </p>
            <p className="hidden md:block text-xs sm:text-sm text-[#E8E8E8]/75 font-sans leading-relaxed tracking-wider uppercase">
              Your style. Your story. Your sparkle. Designed to be unforgettable in every dimension.
            </p>
          </div>
        </div>

        {/* 
          3D CAMERA ZOOM FORWARD: FLOATING MASTERPIECE WITH CAUSTIC SPECULAR DEPTH
        */}
        <div className="relative max-w-4xl mx-auto md:aspect-16/10 rounded-2xl md:rounded-3xl overflow-hidden border border-white/20 bg-[#07070a]/90 backdrop-blur-2xl shadow-[0_40px_120px_rgba(0,0,0,0.95)] preserve-3d group">
          {/* Background Ambient Void */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.12)_0%,rgba(10,10,14,0.95)_75%)]" />

          {/* Masterpiece Jewel Levitating in 3D Space */}
          <div
            className="relative h-[240px] sm:h-[320px] md:h-auto md:absolute md:inset-0 flex items-center justify-center will-change-transform transition-transform duration-500 ease-out"
            style={{
              transform: `perspective(1000px) translateZ(${jewelZ}px) scale(${jewelScale})`,
            }}
          >
            <div className="relative w-44 sm:w-80 md:w-[440px] aspect-square">
              <Image
                src={featuredRing.primaryImage}
                alt={featuredRing.name}
                fill
                priority
                className="object-contain filter brightness-110 drop-shadow-[0_25px_60px_rgba(0,0,0,0.95)] group-hover:scale-105 transition-transform duration-700"
                sizes="(max-width: 1024px) 100vw, 500px"
              />

              {/* Animated Prismatic Ray Sweep */}
              <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-full">
                <div className="w-1/2 h-[220%] -top-1/2 bg-gradient-to-r from-transparent via-white/35 to-transparent transform rotate-35 animate-shimmer-sheen" />
              </div>
            </div>
          </div>

          {/* Floating HUD Telemetry Overlay */}
          <div className="absolute top-3.5 sm:top-6 left-3.5 sm:left-6 z-20 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-white animate-ping" />
            <span className="px-2.5 py-1 md:px-3 rounded-full bg-black/80 backdrop-blur-md border border-white/20 text-[8px] sm:text-[9px] font-mono uppercase tracking-widest text-white shadow-lg">
              Spatial Depth • 3D Zoom Level {jewelScale.toFixed(2)}x
            </span>
          </div>

          <div className="relative md:absolute md:bottom-6 md:inset-x-6 z-20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4 bg-black/85 md:bg-black/75 backdrop-blur-xl p-4 sm:p-5 rounded-none md:rounded-2xl border-t md:border border-white/15">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-[0.25em] text-[#BFC3C8] block">
                Type IIa Certified Scintillation
              </span>
              <span className="font-serif text-lg sm:text-xl text-white font-medium">
                {featuredRing.name}
              </span>
            </div>

            <div className="flex items-center gap-2.5 sm:gap-3 w-full sm:w-auto">
              <button
                onClick={() => openQuickView(featuredRing)}
                className="flex-1 sm:flex-initial sm:w-auto px-4 sm:px-5 py-2.5 rounded-full bg-white text-black hover:bg-[#BFC3C8] text-xs uppercase tracking-widest font-semibold transition-all flex items-center justify-center gap-1.5 shadow-lg cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Quick View</span>
              </button>

              <Link
                href={`/product/${featuredRing.slug}`}
                className="flex-1 sm:flex-initial sm:w-auto px-4 sm:px-5 py-2.5 rounded-full bg-white/10 hover:bg-white text-white hover:text-black border border-white/25 text-xs uppercase tracking-widest font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>Acquire</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
