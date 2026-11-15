"use client";

import React, { useRef, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Eye, ShieldCheck, Play, Volume2, VolumeX } from "lucide-react";
import { LuxuryVideo } from "@/components/ui/LuxuryVideo";
import { VIDEO_CONFIG } from "@/config/videos";
import { PRODUCTS } from "@/data/products";
import { useQuickView } from "@/context/QuickViewContext";

export function JewelleryMacroSection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0.5);
  const [isMobile, setIsMobile] = useState(false);
  const { openQuickView } = useQuickView();

  const featuredPiece = PRODUCTS[2]; // L'Étoile Solitaire 5.20ct

  useEffect(() => {
    const updateViewport = () => setIsMobile(window.innerWidth < 768);
    updateViewport();
    window.addEventListener("resize", updateViewport);

    const handleScroll = () => {
      const section = sectionRef.current;
      if (!section) return;

      const rect = section.getBoundingClientRect();
      const windowHeight = window.innerHeight;
      const totalDist = rect.height + windowHeight;
      const currentPos = windowHeight - rect.top;
      const progress = Math.max(0, Math.min(1, currentPos / totalDist));
      setScrollProgress(progress);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => {
      window.removeEventListener("resize", updateViewport);
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // Alternating Animation Dynamics:
  // Preceding Masterwork Lab entered with 3D on Left and text on Right.
  // This Second Cinematic Section enters with Video on the RIGHT, Text on the LEFT!
  const enterFactor = Math.min(1, scrollProgress * 2.2);
  const shift = isMobile ? 22 : 60;

  // Video enters from right (+shift to 0) and expands
  const videoTranslateX = (shift * (1 - enterFactor)).toFixed(1);
  const videoScale = (
    isMobile ? 0.96 + 0.04 * enterFactor : 0.94 + 0.08 * enterFactor
  ).toFixed(3);

  // Text enters from left (-shift to 0)
  const textTranslateX = (-shift * (1 - enterFactor)).toFixed(1);
  const opacity = Math.max(0.85, Math.min(1, 0.7 + enterFactor * 0.3));

  return (
    <section
      ref={sectionRef}
      id="macro-experience"
      className="relative w-full py-12 md:py-32 bg-[#000000] text-white overflow-hidden border-t border-white/10 [perspective:1400px]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12">
        {/* Section Label */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center text-[10px] uppercase tracking-[0.3em] text-[#BFC3C8]">
            <span>Cinematic Sequence 02 • Macro Gemology</span>
          </div>
          <span className="text-[11px] font-mono text-white/50 uppercase tracking-widest hidden sm:inline-block">
            58 Facet Optical Analysis
          </span>
        </div>

        {/* Alternating Layout: Editorial Text on LEFT, Expanding Video on RIGHT */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mb-10">
          {/* LEFT: Text narrative enters from left */}
          <div
            className="lg:col-span-5 flex flex-col justify-between will-change-transform transition-transform duration-200 ease-out"
            style={{
              transform: `translateX(${textTranslateX}px)`,
              opacity,
            }}
          >
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="px-3 py-1 rounded-full bg-white/10 border border-[#BFC3C8]/30 text-white text-[10px] uppercase tracking-widest font-mono">
                  Type IIa Chemical Purity • 40x Magnification
                </span>
              </div>

              <span className="text-[10px] uppercase tracking-[0.25em] text-[#BFC3C8] font-semibold block mb-1">
                The Geometry of Fire
              </span>
              <h2 className="font-serif text-3xl sm:text-5xl md:text-6xl text-white font-light leading-tight mb-4">
                58 Facets.
                <br />
                <span className="italic font-light silver-gradient-text">
                  Infinite Scintillation.
                </span>
              </h2>

              <p className="hidden md:block text-xs sm:text-sm text-[#E8E8E8]/80 font-sans leading-relaxed mb-6">
                Under high-aperture macro lenses, every facet of our D-Flawless center stones acts as a microscopic optical prism. Certified Type IIa atomic purity ensures zero nitrogen distortion, releasing pure spectral brilliance.
              </p>

              <div className="p-4 rounded-2xl bg-[#080808] border border-white/10 mb-6 flex items-center justify-between">
                <div>
                  <span className="text-[9px] uppercase tracking-widest text-[#BFC3C8] font-mono block">
                    Featured Masterpiece
                  </span>
                  <span className="font-serif text-sm sm:text-base text-white">
                    {featuredPiece.name}
                  </span>
                </div>
                <button
                  onClick={() => openQuickView(featuredPiece)}
                  className="px-4 py-2 rounded-full bg-white text-black hover:bg-[#BFC3C8] text-xs uppercase tracking-wider font-semibold transition-colors flex items-center gap-1.5 cursor-pointer shadow-md"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Inspect</span>
                </button>
              </div>
            </div>

            <Link
              href="/shop?category=diamonds"
              className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] font-semibold text-white hover:text-[#BFC3C8] transition-colors group"
            >
              <span>Explore The Diamond Archive</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1 text-[#BFC3C8]" />
            </Link>
          </div>

          {/* RIGHT: Cinematic Macro Video enters from right and expands */}
          <div
            className="lg:col-span-7 will-change-transform transition-transform duration-200 ease-out"
            style={{
              transform: `translateX(${videoTranslateX}px) scale(${videoScale})`,
              opacity,
            }}
          >
            <div className="relative w-full aspect-16/10 rounded-3xl overflow-hidden border border-white/15 shadow-[0_30px_90px_rgba(0,0,0,0.95)] bg-[#080808] group">
              <LuxuryVideo
                desktopSrc={VIDEO_CONFIG.macro.src}
                poster={VIDEO_CONFIG.macro.poster}
                alt="Macro Diamond Light Reflection"
                showControls={true}
                overlayOpacity={0.2}
              />

              {/* Bottom Hallmark Banner */}
              <div className="absolute bottom-4 left-4 right-4 z-10 flex items-center justify-between text-[10px] font-mono text-white/70 bg-black/60 backdrop-blur-md px-4 py-2 rounded-full border border-white/10 pointer-events-none">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#BFC3C8]" />
                  GIA Dossier Validated
                </span>
                <span>Place Vendôme Atelier</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
