"use client";

import React, { useRef, useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { Sparkles, Eye, ArrowRight, ShieldCheck, Gem } from "lucide-react";
import { useQuickView } from "@/context/QuickViewContext";
import { PRODUCTS } from "@/data/products";

export function ScrollStorytelling() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const { openQuickView } = useQuickView();

  const heroProduct = PRODUCTS[0]; // The Vendôme Royal Rivière Necklace

  useEffect(() => {
    const handleScroll = () => {
      const section = sectionRef.current;
      if (!section) return;

      const rect = section.getBoundingClientRect();
      const windowHeight = window.innerHeight;

      // Calculate progress between 0 and 1 while section is passing through viewport
      const totalScrollable = rect.height - windowHeight;
      const currentScroll = -rect.top;
      const progress = Math.max(0, Math.min(1, currentScroll / totalScrollable));
      setScrollProgress(progress);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Compute camera transformations based on scroll progress
  // Phase 1 (0 -> 0.35): Emerge from darkness (opacity 0 -> 1, scale 0.85 -> 1.0)
  // Phase 2 (0.35 -> 0.70): Macro zoom closer (scale 1.0 -> 1.35, translate and rotate)
  // Phase 3 (0.70 -> 1.0): Perspective tilt & editorial stats lock
  const emergenceOpacity = Math.min(1, scrollProgress * 3.5);
  const zoomScale = 0.9 + scrollProgress * 0.45;
  const rotationAngle = (scrollProgress - 0.5) * 8; // subtle -4 to +4 deg
  const spotlightIntensity = 0.3 + scrollProgress * 0.7;

  return (
    <section
      id="scroll-story"
      ref={sectionRef}
      className="relative w-full h-[280vh] bg-[#000000] text-white"
    >
      {/* Sticky Cinematic Viewport Container */}
      <div className="sticky top-0 h-screen w-full overflow-hidden flex items-center justify-center">
        {/* Dynamic Spotlight Canvas / Glow */}
        <div
          className="absolute inset-0 pointer-events-none transition-opacity duration-300"
          style={{
            background: `radial-gradient(circle at 50% 50%, rgba(191,195,200,${
              spotlightIntensity * 0.22
            }) 0%, rgba(10,10,14,0.85) 60%, #050505 100%)`,
          }}
        />

        {/* Ambient Grid Lines (Haute Joaillerie Atelier Architectural Blueprint) */}
        <div className="absolute inset-0 opacity-10 pointer-events-none bg-[radial-gradient(#BFC3C8_1px,transparent_1px)] [background-size:48px_48px]" />

        {/* Central Kinetic Jewellery Stage */}
        <div className="relative z-10 w-full max-w-6xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 items-center gap-8">
          {/* Left: Editorial Narrative (Animates into view during Phase 1 & 2) */}
          <div
            className="lg:col-span-5 space-y-6 transition-all duration-700 pointer-events-auto"
            style={{
              opacity: scrollProgress > 0.15 ? 1 : scrollProgress * 6,
              transform: `translateY(${Math.max(0, (0.3 - scrollProgress) * 60)}px)`,
            }}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] uppercase tracking-[0.25em] text-[#BFC3C8]">
              <Sparkles className="w-3 h-3" />
              <span>Genesis of Brilliance • Act I</span>
            </div>

            <h2 className="font-serif text-3xl sm:text-5xl lg:text-6xl text-white leading-tight">
              A Symphony
              <br />
              <span className="italic font-light silver-gradient-text">
                of D-Flawless Light.
              </span>
            </h2>

            <p className="text-sm md:text-base text-white/70 font-sans leading-relaxed">
              Before a necklace is completed at Place Vendôme, 38 carats of exceptional
              diamonds must be calibrated over a thousand hours to ensure uninterrupted
              refraction. As light grazes each pavilion, shadows dissolve entirely.
            </p>

            {/* Spec Cards that slide in with parallax */}
            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/10 text-xs">
              <div
                className="p-3 rounded-lg bg-white/5 border border-white/10"
                style={{
                  transform: `translateY(${(0.5 - scrollProgress) * 30}px)`,
                }}
              >
                <div className="flex items-center gap-1.5 text-[#BFC3C8] font-semibold mb-1">
                  <Gem className="w-3.5 h-3.5" />
                  <span>38.50 Carats</span>
                </div>
                <p className="text-white/50 text-[11px]">
                  Flawless Graduated Rivière
                </p>
              </div>

              <div
                className="p-3 rounded-lg bg-white/5 border border-white/10"
                style={{
                  transform: `translateY(${(0.6 - scrollProgress) * 45}px)`,
                }}
              >
                <div className="flex items-center gap-1.5 text-[#BFC3C8] font-semibold mb-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Platinum 950</span>
                </div>
                <p className="text-white/50 text-[11px]">
                  Concealed Articulated Hinges
                </p>
              </div>
            </div>

            {/* CTAs */}
            <div className="pt-2 flex items-center gap-4">
              <button
                onClick={() => openQuickView(heroProduct)}
                className="px-6 py-3 rounded-full bg-[#BFC3C8] hover:bg-white text-black font-semibold text-xs uppercase tracking-[0.18em] transition-all flex items-center gap-2 cursor-pointer shadow-lg"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Examine Creation</span>
              </button>

              <Link
                href={`/product/${heroProduct.slug}`}
                className="text-xs uppercase tracking-[0.15em] text-white/80 hover:text-[#E8E8E8] flex items-center gap-1.5 transition-colors"
              >
                <span>Full Dossier</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </div>

          {/* Right: The Monumental 3D Floating Jewellery Visual */}
          <div className="lg:col-span-7 relative flex items-center justify-center preserve-3d">
            {/* Pulsing Light Aura */}
            <div
              className="absolute w-[420px] h-[420px] rounded-full pointer-events-none transition-all duration-500"
              style={{
                background:
                  "radial-gradient(circle, rgba(191,195,200,0.3) 0%, rgba(191,195,200,0.08) 50%, transparent 70%)",
                transform: `scale(${0.9 + scrollProgress * 0.4})`,
                filter: "blur(40px)",
              }}
            />

            {/* The Jewellery Image with dynamic zoom, perspective, and lighting */}
            <div
              className="relative w-[320px] sm:w-[420px] md:w-[480px] aspect-square rounded-2xl overflow-hidden shadow-[0_20px_70px_rgba(0,0,0,0.95)] border border-white/10 transition-transform duration-200 will-change-transform"
              style={{
                opacity: emergenceOpacity,
                transform: `scale(${zoomScale}) rotate(${rotationAngle}deg)`,
              }}
            >
              <Image
                src={heroProduct.primaryImage}
                alt={heroProduct.name}
                fill
                priority
                className="object-cover object-center filter brightness-105 contrast-105"
                sizes="(max-width: 768px) 100vw, 550px"
              />

              {/* Shimmer light bar across product */}
              <div
                className="absolute inset-0 pointer-events-none opacity-40 mix-blend-screen"
                style={{
                  background: `linear-gradient(${
                    45 + scrollProgress * 90
                  }deg, transparent 40%, rgba(255,255,255,0.4) 50%, transparent 60%)`,
                }}
              />
            </div>
          </div>
        </div>

        {/* Scroll Progress Timeline Bar at bottom of sticky viewport */}
        <div className="absolute bottom-6 inset-x-8 max-w-4xl mx-auto flex items-center justify-between text-[10px] uppercase tracking-[0.25em] text-white/40">
          <span>01. The Emergence</span>
          <div className="flex-1 mx-6 h-[1px] bg-white/10 relative overflow-hidden">
            <div
              className="absolute top-0 left-0 h-full bg-[#BFC3C8] transition-all duration-100"
              style={{ width: `${scrollProgress * 100}%` }}
            />
          </div>
          <span>02. The Haute Joaillerie Dossier</span>
        </div>
      </div>
    </section>
  );
}

