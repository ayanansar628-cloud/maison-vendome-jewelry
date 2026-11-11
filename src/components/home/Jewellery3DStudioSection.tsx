"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { Sparkles, Eye, ShieldCheck, ArrowRight, Award, Compass, Layers } from "lucide-react";
import { Jewellery3DCanvas } from "@/components/3d/Jewellery3DCanvas";

export function Jewellery3DStudioSection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0.5);

  useEffect(() => {
    const handleScroll = () => {
      if (!sectionRef.current) return;
      const rect = sectionRef.current.getBoundingClientRect();
      const windowHeight = window.innerHeight;
      const total = rect.height + windowHeight;
      const current = windowHeight - rect.top;
      const p = Math.max(0, Math.min(1, current / total));
      setScrollProgress(p);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Cinematic Entrance Calculation:
  // p < 0.35: Entering from opposite sides
  // p around 0.5: Merged in center into one complete luxury composition
  // p > 0.75: Smooth gentle exit
  const enterFactor = Math.min(1, scrollProgress * 2.2);

  // Left 3D Canvas transform: starts from left (-70px), rotates into center
  const leftTranslateX = (-70 * (1 - enterFactor)).toFixed(1);
  const leftScale = (0.94 + 0.06 * enterFactor).toFixed(3);
  const leftRotateY = (10 * (1 - enterFactor)).toFixed(1);

  // Right text transform: starts from right (+70px), rotates into center
  const rightTranslateX = (70 * (1 - enterFactor)).toFixed(1);
  const rightRotateY = (-10 * (1 - enterFactor)).toFixed(1);
  const contentOpacity = Math.max(0.85, Math.min(1, 0.7 + enterFactor * 0.3));

  return (
    <section
      ref={sectionRef}
      id="3d-masterwork-lab"
      className="relative w-full py-20 md:py-32 bg-[#000000] text-white border-t border-white/10 overflow-hidden [perspective:1400px]"
    >
      {/* Background Radial Light Accent */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.04)_0%,transparent_70%)] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between mb-12 gap-6">
          <div>
            <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.28em] text-[#BFC3C8] mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Interactive 3D Virtual Atelier</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-5xl md:text-6xl text-white font-light">
              The 3D Solitaire
              <br />
              <span className="italic font-light silver-gradient-text">
                Masterwork Lab.
              </span>
            </h2>
          </div>
          <div className="max-w-md">
            <p className="text-sm text-[#E8E8E8] font-sans leading-relaxed mb-4">
              Explore every angle, facet, and light refraction in full 360° WebGL real-time depth.
              Rotate freely, test rare gemstones, and examine the cathedral prong setting sculpted in noble metals.
            </p>
            <div className="flex items-center gap-4 text-xs font-mono text-[#BFC3C8]">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#FFFFFF]" />
                GIA & Vendôme Certified
              </span>
              <span>•</span>
              <span className="flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-[#FFFFFF]" />
                128 Micro-Facets
              </span>
            </div>
          </div>
        </div>

        {/* 3D Showcase Grid: Left and Right Converging Composition */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* LEFT: 3D Visual Stage (Enters from left, scales forward to center) */}
          <div
            className="lg:col-span-8 will-change-transform transition-transform duration-200 ease-out"
            style={{
              transform: `translateX(${leftTranslateX}px) scale(${leftScale}) rotateY(${leftRotateY}deg)`,
              opacity: contentOpacity,
            }}
          >
            <Jewellery3DCanvas
              initialGemstone="diamond"
              initialMetal="white-gold"
              height="h-[480px] sm:h-[580px] md:h-[640px]"
              productName="Vendôme Imperial Solitaire"
            />
          </div>

          {/* RIGHT: Typography & Specs (Enters from right with staggered depth) */}
          <div
            className="lg:col-span-4 flex flex-col gap-5 will-change-transform transition-transform duration-200 ease-out"
            style={{
              transform: `translateX(${rightTranslateX}px) rotateY(${rightRotateY}deg)`,
              opacity: contentOpacity,
            }}
          >
            {/* Spec Card 1: Optical Purity */}
            <div className="p-6 rounded-2xl bg-[#080808] border border-white/10 hover:border-[#BFC3C8]/50 transition-all duration-300 shadow-xl group">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] uppercase tracking-[0.25em] text-[#BFC3C8] font-medium font-mono">
                  Optical Scintillation
                </span>
                <span className="text-xs font-mono text-white/50">IOR 2.417</span>
              </div>
              <h4 className="font-serif text-xl text-white group-hover:text-[#FFFFFF] transition-colors mb-2">
                Type IIa Diamond Core
              </h4>
              <p className="text-xs text-[#E8E8E8]/70 leading-relaxed font-sans">
                Devoid of measurable nitrogen impurities, delivering supreme spectral fire and razor-sharp scintillation under every lighting angle.
              </p>
            </div>

            {/* Spec Card 2: Micro-Engineering */}
            <div className="p-6 rounded-2xl bg-[#080808] border border-white/10 hover:border-[#BFC3C8]/50 transition-all duration-300 shadow-xl group">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] uppercase tracking-[0.25em] text-[#BFC3C8] font-medium font-mono">
                  Atelier Mounting
                </span>
                <span className="text-xs font-mono text-white/50">Pt 950 / 18K</span>
              </div>
              <h4 className="font-serif text-xl text-white group-hover:text-[#FFFFFF] transition-colors mb-2">
                Cathedral Talon Setting
              </h4>
              <p className="text-xs text-[#E8E8E8]/70 leading-relaxed font-sans">
                Six hand-filed prongs elevate the gemstone above the band, allowing 360° light ingestion through the pavilion for maximum brilliance.
              </p>
            </div>

            {/* Spec Card 3: Bespoke Service Link */}
            <div className="p-6 rounded-2xl bg-gradient-to-br from-[#111111] to-[#080808] border border-white/20 hover:border-white/40 transition-colors shadow-2xl">
              <span className="text-[10px] uppercase tracking-[0.25em] text-[#BFC3C8] font-semibold font-mono block mb-1">
                Bespoke Commission
              </span>
              <h4 className="font-serif text-lg text-white mb-2">
                Sculpt Your Own Solitaire
              </h4>
              <p className="text-xs text-[#E8E8E8]/80 leading-relaxed mb-4 font-sans">
                Collaborate directly with our master diamond setters to select center stones up to 25 carats with custom cut geometries.
              </p>
              <Link
                href="/shop?category=rings"
                className="inline-flex items-center gap-2 text-xs uppercase tracking-widest font-semibold text-white hover:text-[#BFC3C8] transition-colors group"
              >
                <span>Explore Solitaire Vault</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1 text-[#BFC3C8]" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
