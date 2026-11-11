"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Sparkles, Eye, ShieldCheck, ArrowRight, Award, Compass, Layers } from "lucide-react";
import { Jewellery3DCanvas } from "@/components/3d/Jewellery3DCanvas";

export function Jewellery3DStudioSection() {
  const [selectedMetal, setSelectedMetal] = useState<"white-gold" | "yellow-gold" | "rose-gold">("white-gold");

  return (
    <section className="relative w-full py-20 md:py-32 bg-[#050507] text-white border-t border-white/10 overflow-hidden">
      {/* Background Radial Light Accent */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-[radial-gradient(circle_at_center,rgba(191,167,122,0.06)_0%,transparent_70%)] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between mb-12 gap-6">
          <div>
            <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.28em] text-[#BFA77A] mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Interactive 3D Virtual Atelier</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-5xl md:text-6xl text-white">
              The 3D Solitaire
              <br />
              <span className="italic font-light text-gradient-gold">
                Masterwork Lab.
              </span>
            </h2>
          </div>
          <div className="max-w-md">
            <p className="text-sm text-white/70 font-sans leading-relaxed mb-4">
              Explore every angle, facet, and light refraction in full 360° WebGL real-time depth.
              Rotate freely, test rare gemstones, and examine the cathedral prong setting crafted by our master jewelers.
            </p>
            <div className="flex items-center gap-4 text-xs font-mono text-[#DFCCA4]">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#BFA77A]" />
                GIA & Vendôme Certified
              </span>
              <span>•</span>
              <span className="flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-[#BFA77A]" />
                128 Micro-Facets
              </span>
            </div>
          </div>
        </div>

        {/* 3D Showcase Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Main 3D Canvas (Left/Center 8 cols) */}
          <div className="lg:col-span-8">
            <Jewellery3DCanvas
              initialGemstone="diamond"
              initialMetal={selectedMetal}
              height="h-[480px] sm:h-[580px] md:h-[640px]"
              productName="Vendôme Imperial Solitaire"
            />
          </div>

          {/* Technical Specifications & Haute Atelier Details (Right 4 cols) */}
          <div className="lg:col-span-4 flex flex-col gap-5">
            {/* Spec Card 1: Optical Purity */}
            <div className="p-6 rounded-2xl bg-[#0c0c12]/90 border border-white/10 hover:border-[#BFA77A]/40 transition-colors">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] uppercase tracking-[0.25em] text-[#BFA77A] font-medium">
                  Optical Dispersion
                </span>
                <span className="text-xs font-mono text-white/50">IOR 2.417</span>
              </div>
              <h4 className="font-serif text-xl text-white mb-2">Type IIa Diamond Core</h4>
              <p className="text-xs text-white/60 leading-relaxed font-sans">
                Devoid of measurable nitrogen impurities, delivering supreme prismatic fire and razor-sharp spectral scintillation under every lighting condition.
              </p>
            </div>

            {/* Spec Card 2: Micro-Engineering */}
            <div className="p-6 rounded-2xl bg-[#0c0c12]/90 border border-white/10 hover:border-[#BFA77A]/40 transition-colors">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] uppercase tracking-[0.25em] text-[#BFA77A] font-medium">
                  Atelier Mounting
                </span>
                <span className="text-xs font-mono text-white/50">Pt 950 / 18K</span>
              </div>
              <h4 className="font-serif text-xl text-white mb-2">Cathedral Talon Prongs</h4>
              <p className="text-xs text-white/60 leading-relaxed font-sans">
                Six hand-filed prongs sculpted to elevate the gemstone above the band, allowing 360° light ingestion through the pavilion for maximum brilliance.
              </p>
            </div>

            {/* Spec Card 3: Bespoke Service Link */}
            <div className="p-6 rounded-2xl bg-gradient-to-br from-[#121118] to-[#08080c] border border-[#BFA77A]/30">
              <span className="text-[10px] uppercase tracking-[0.25em] text-[#DFCCA4] font-semibold block mb-1">
                Bespoke Commission
              </span>
              <h4 className="font-serif text-lg text-white mb-2">
                Sculpt Your Own Solitaire
              </h4>
              <p className="text-xs text-white/70 leading-relaxed mb-4">
                Collaborate with our master diamond setters to select center stones up to 25 carats with custom cut geometries.
              </p>
              <Link
                href="/shop?category=rings"
                className="inline-flex items-center gap-2 text-xs uppercase tracking-widest font-semibold text-[#DFCCA4] hover:text-white transition-colors group"
              >
                <span>Explore Solitaire Vault</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
