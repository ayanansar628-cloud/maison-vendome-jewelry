"use client";

import React, { useRef, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Sparkles, ArrowRight, Eye, Gem, ShieldCheck } from "lucide-react";
import { LuxuryVideo } from "@/components/ui/LuxuryVideo";
import { VIDEO_CONFIG } from "@/config/videos";
import { PRODUCTS } from "@/data/products";
import { useQuickView } from "@/context/QuickViewContext";

export function JewelleryMacroSection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const { openQuickView } = useQuickView();

  const featuredPiece = PRODUCTS[2]; // L'Étoile Solitaire 5.20ct

  useEffect(() => {
    const handleScroll = () => {
      const section = sectionRef.current;
      if (!section) return;

      const rect = section.getBoundingClientRect();
      const windowHeight = window.innerHeight;

      // Smooth progress calculation while section is in viewport
      const totalDist = rect.height + windowHeight;
      const currentPos = windowHeight - rect.top;
      const progress = Math.max(0, Math.min(1, currentPos / totalDist));
      setScrollProgress(progress);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Camera zoom and depth calculations based on real scroll
  const videoScale = 1.0 + scrollProgress * 0.12;
  const contentTranslateY = (0.5 - scrollProgress) * 40;

  return (
    <section
      ref={sectionRef}
      className="relative w-full py-20 md:py-28 bg-[#050505] text-white overflow-hidden border-t border-white/10"
    >
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        {/* Section Label */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.3em] text-[#BFA77A]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Cinematic Sequence 02 • Macro Gemology</span>
          </div>
          <span className="text-[11px] font-mono text-white/40 uppercase tracking-widest hidden sm:inline-block">
            58 Facet Optical Analysis
          </span>
        </div>

        {/* Cinematic Macro Video Container */}
        <div className="relative w-full aspect-16/9 rounded-3xl overflow-hidden border border-white/10 shadow-[0_25px_70px_rgba(0,0,0,0.95)] bg-[#070709] group">
          {/* Macro Video with Scroll Zoom */}
          <div
            className="absolute inset-0 transition-transform duration-300 ease-out will-change-transform"
            style={{ transform: `scale(${videoScale})` }}
          >
            <LuxuryVideo
              desktopSrc={VIDEO_CONFIG.macro.src}
              poster={VIDEO_CONFIG.macro.poster}
              alt="Macro Diamond Light Reflection"
              showControls={true}
              overlayOpacity={0.35}
            />
          </div>

          {/* Floating Editorial Overlays */}
          <div
            className="absolute inset-0 p-8 md:p-14 flex flex-col justify-between pointer-events-none z-10 transition-transform duration-300"
            style={{ transform: `translateY(${contentTranslateY}px)` }}
          >
            {/* Top Badge */}
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-black/60 backdrop-blur-md border border-[#BFA77A]/40 text-[#DFCCA4] text-[10px] uppercase tracking-widest font-mono">
                Type IIa Chemical Purity • 40x Magnification
              </span>
            </div>

            {/* Bottom Editorial Narrative */}
            <div className="max-w-xl bg-black/75 backdrop-blur-xl border border-white/15 rounded-2xl p-6 md:p-8 pointer-events-auto">
              <span className="text-[10px] uppercase tracking-[0.25em] text-[#BFA77A] font-semibold block">
                The Geometry of Fire
              </span>
              <h2 className="font-serif text-2xl sm:text-4xl text-white mt-1 leading-tight">
                58 Facets.
                <br />
                <span className="italic font-light text-gradient-gold">
                  Infinite Refraction.
                </span>
              </h2>
              <p className="text-xs sm:text-sm text-white/70 font-sans mt-2 line-clamp-3 leading-relaxed">
                Under microscopic examination, every pavilion facet of a Maison Vendôme
                diamond is angled to bounce ambient light back through the table, creating
                the coveted hall-of-mirrors scintillation unique to French high jewellery.
              </p>

              <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-4 text-xs font-mono text-white/60">
                  <span>Polish: Triple Ex</span>
                  <span>•</span>
                  <span>Symmetry: Ideal</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => openQuickView(featuredPiece)}
                    className="px-4 py-2 rounded-full bg-[#BFA77A] hover:bg-white text-black font-semibold text-xs uppercase tracking-wider transition-colors flex items-center gap-1.5 cursor-pointer shadow-md"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Examine Piece</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

