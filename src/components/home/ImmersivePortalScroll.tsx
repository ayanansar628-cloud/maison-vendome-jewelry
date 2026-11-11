"use client";

import React, { useRef, useState, useEffect } from "react";
import Image from "next/image";
import { Sparkles, Eye, Compass, ShieldCheck, ArrowDown } from "lucide-react";

export function ImmersivePortalScroll() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const windowHeight = window.innerHeight;
      const totalDist = rect.height - windowHeight;
      if (totalDist <= 0) return;

      // Calculate progress 0 to 1 through this section
      const progress = Math.max(0, Math.min(1, -rect.top / totalDist));
      setScrollProgress(progress);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Compute 3D scene values from scrollProgress (0 to 1)
  // Scene 1 to 2: 0.00 - 0.25 (Threshold & Camera Forward Motion)
  // Scene 3 to 4: 0.25 - 0.55 (Layered Architecture & Flanking Jewels)
  // Scene 5 to 6: 0.55 - 0.85 (Deep Sanctum & Foreground Solitaire)
  // Scene 7: 0.85 - 1.00 (Smooth transition into 3D Masterwork Lab)

  const cameraZ = scrollProgress * 1200; // Moving camera forward in Z space
  const bgScale = 1.0 + scrollProgress * 0.45;
  const tunnelOpacity = Math.max(0.15, Math.min(1, 1 - Math.abs(scrollProgress - 0.5) * 1.5));

  // Flanking jewels 3D positions
  const leftJewelTranslateX = -60 + scrollProgress * 45; // Enters from left
  const rightJewelTranslateX = 60 - scrollProgress * 45; // Enters from right
  const flankingOpacity =
    scrollProgress > 0.15 && scrollProgress < 0.85
      ? Math.min(1, (scrollProgress - 0.15) * 4) * Math.min(1, (0.85 - scrollProgress) * 4)
      : 0.05;

  // Foreground diamond emergence
  const diamondScale = scrollProgress > 0.4 ? Math.min(1.25, 0.4 + (scrollProgress - 0.4) * 1.8) : 0.4;
  const diamondOpacity = scrollProgress > 0.4 ? Math.min(1, (scrollProgress - 0.4) * 3.5) : 0;
  const diamondZ = (scrollProgress - 0.5) * 600;

  return (
    <section
      ref={containerRef}
      className="relative w-full h-[240vh] bg-[#000000] text-white select-none"
    >
      {/* Sticky Fullscreen 3D Viewport */}
      <div className="sticky top-0 h-screen w-full overflow-hidden flex items-center justify-center [perspective:1400px]">
        {/* Layer 0: Deep Spatial Background & Architectural Light Rings */}
        <div
          className="absolute inset-0 pointer-events-none will-change-transform flex items-center justify-center"
          style={{
            transform: `scale(${bgScale})`,
            transition: "transform 0.1s ease-out",
          }}
        >
          {/* Subtle Silver Blueprint Grid */}
          <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#BFC3C8_1px,transparent_1px)] [background-size:40px_40px]" />

          {/* Concentric Silver Portal Arches */}
          <div
            className="w-[85vw] max-w-[1200px] aspect-square rounded-full border border-white/10 opacity-30 transition-transform duration-200"
            style={{
              transform: `scale(${1 + scrollProgress * 0.8})`,
            }}
          />
          <div
            className="absolute w-[65vw] max-w-[900px] aspect-square rounded-full border border-[#BFC3C8]/15 opacity-40 transition-transform duration-200"
            style={{
              transform: `scale(${1 + scrollProgress * 1.2})`,
            }}
          />
          <div
            className="absolute w-[45vw] max-w-[600px] aspect-square rounded-full border border-white/20 opacity-50 transition-transform duration-200"
            style={{
              transform: `scale(${1 + scrollProgress * 1.8})`,
            }}
          />

          {/* Soft Center Silver Ambient Halo */}
          <div className="absolute w-[400px] h-[400px] rounded-full bg-white/5 blur-[90px] pointer-events-none" />
        </div>

        {/* Layer 1: Left Flanking High Jewellery Portal (Rivière Diamond Masterwork) */}
        <div
          className="absolute left-4 sm:left-12 md:left-24 top-1/2 -translate-y-1/2 w-48 sm:w-64 md:w-80 aspect-4/5 rounded-2xl overflow-hidden bg-[#080808]/90 border border-white/15 p-4 flex flex-col justify-between shadow-[0_20px_60px_rgba(0,0,0,0.9)] will-change-transform"
          style={{
            transform: `translateX(${leftJewelTranslateX}px) translateZ(${cameraZ * 0.3}px) rotateY(18deg)`,
            opacity: flankingOpacity,
            transition: "opacity 0.2s ease-out",
          }}
        >
          <div className="relative w-full h-3/4 rounded-xl overflow-hidden bg-black mb-3">
            <Image
              src="/images/products/necklace-001-front.jpg"
              alt="Rivière Diamond Masterwork"
              fill
              className="object-cover filter brightness-105"
              sizes="320px"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
          </div>
          <div>
            <span className="text-[9px] uppercase tracking-[0.25em] text-[#BFC3C8] font-mono block">
              Haute Joaillerie
            </span>
            <h4 className="font-serif text-sm sm:text-base text-white truncate">
              The Royal Diamond Rivière
            </h4>
            <span className="text-[10px] font-mono text-white/50">38.50 Carats • D-Flawless</span>
          </div>
        </div>

        {/* Layer 2: Right Flanking High Jewellery Portal (Ceylon Sapphire Crown Ring) */}
        <div
          className="absolute right-4 sm:right-12 md:right-24 top-1/2 -translate-y-1/2 w-48 sm:w-64 md:w-80 aspect-4/5 rounded-2xl overflow-hidden bg-[#080808]/90 border border-white/15 p-4 flex flex-col justify-between shadow-[0_20px_60px_rgba(0,0,0,0.9)] will-change-transform"
          style={{
            transform: `translateX(${rightJewelTranslateX}px) translateZ(${cameraZ * 0.3}px) rotateY(-18deg)`,
            opacity: flankingOpacity,
            transition: "opacity 0.2s ease-out",
          }}
        >
          <div className="relative w-full h-3/4 rounded-xl overflow-hidden bg-black mb-3">
            <Image
              src="/images/products/ring-002-front.jpg"
              alt="Ceylon Sapphire Ring"
              fill
              className="object-cover filter brightness-105"
              sizes="320px"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
          </div>
          <div>
            <span className="text-[9px] uppercase tracking-[0.25em] text-[#BFC3C8] font-mono block">
              Atelier Vendôme
            </span>
            <h4 className="font-serif text-sm sm:text-base text-white truncate">
              Ceylon Sapphire Halo
            </h4>
            <span className="text-[10px] font-mono text-white/50">Unheated Royal Velvet</span>
          </div>
        </div>

        {/* Layer 3: Center Foreground Diamond Solitaire (Scene 6 Hero Emergence) */}
        <div
          className="relative z-20 flex flex-col items-center justify-center text-center pointer-events-none will-change-transform"
          style={{
            transform: `scale(${diamondScale}) translateZ(${diamondZ}px)`,
            opacity: diamondOpacity,
            transition: "opacity 0.15s ease-out",
          }}
        >
          {/* Floating Solitaire Halo Graphic */}
          <div className="relative w-64 h-64 sm:w-80 sm:h-80 md:w-96 md:h-96 mb-6">
            <Image
              src="/images/products/ring-001-front.jpg"
              alt="L'Étoile Solitaire Diamond"
              fill
              className="object-contain filter drop-shadow-[0_25px_60px_rgba(255,255,255,0.25)] brightness-110"
              sizes="(max-width: 768px) 280px, 400px"
            />
            {/* Specular Ray Shimmer */}
            <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/20 to-transparent mix-blend-screen animate-pulse" />
          </div>

          <div className="max-w-md px-6">
            <span className="text-[10px] uppercase tracking-[0.3em] text-[#BFC3C8] font-mono block mb-2">
              Scene 06 • Sanctum of Solitaires
            </span>
            <h3 className="font-serif text-2xl sm:text-4xl md:text-5xl text-white font-light leading-tight mb-2">
              Entering The Virtual Atelier
            </h3>
            <p className="text-xs sm:text-sm text-white/70 font-sans leading-relaxed">
              Step across the threshold into the 3D Solitaire Masterwork Lab.
            </p>
          </div>
        </div>

        {/* Layer 4: Initial Scene 1 & 2 Intro HUD (Fades out smoothly as user scrolls deeper) */}
        <div
          className="absolute inset-x-0 bottom-16 sm:bottom-20 z-10 flex flex-col items-center justify-center text-center pointer-events-none transition-opacity duration-300"
          style={{
            opacity: Math.max(0, 1 - scrollProgress * 3),
          }}
        >
          <div className="flex items-center gap-2 mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-white inline-block animate-ping" />
            <span className="text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.28em] text-[#BFC3C8]">
              Place Vendôme 3D Experience
            </span>
          </div>

          <h2 className="font-serif text-3xl sm:text-5xl md:text-6xl text-white font-light tracking-wide mb-3">
            The Haute Joaillerie
            <br />
            <span className="italic font-light silver-gradient-text">
              Portal & Sanctuary.
            </span>
          </h2>

          <p className="text-xs sm:text-sm text-white/60 max-w-md font-sans px-6 mb-6">
            Scroll down to advance through the private showroom arches into the 3D Masterwork Lab.
          </p>

          <div className="flex items-center gap-2 text-[10px] font-mono text-white/40 border border-white/10 px-3.5 py-1.5 rounded-full bg-black/60 backdrop-blur-md">
            <ArrowDown className="w-3.5 h-3.5 animate-bounce text-[#BFC3C8]" />
            <span>SCROLL TO ENTER PORTAL</span>
          </div>
        </div>

        {/* Scene Progress Telemetry Bar */}
        <div className="absolute bottom-6 inset-x-8 z-30 flex items-center justify-between text-[10px] font-mono text-white/40 pointer-events-none">
          <span>PORTAL DEPTH: {Math.round(scrollProgress * 100)}%</span>
          <div className="w-32 sm:w-48 h-[2px] bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-white via-[#BFC3C8] to-[#858585] transition-all duration-150"
              style={{ width: `${scrollProgress * 100}%` }}
            />
          </div>
          <span>SCENE 0{Math.min(7, Math.max(1, Math.floor(scrollProgress * 7) + 1))} / 07</span>
        </div>
      </div>
    </section>
  );
}

