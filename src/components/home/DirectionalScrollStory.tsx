"use client";

import React, { useRef, useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { Sparkles, Eye, ArrowRight, Camera, Gem, ShieldCheck } from "lucide-react";
import { PRODUCTS } from "@/data/products";
import { useVirtualTryOn } from "@/context/VirtualTryOnContext";
import { useQuickView } from "@/context/QuickViewContext";

export function DirectionalScrollStory() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const { openTryOn } = useVirtualTryOn();
  const { openQuickView } = useQuickView();

  const ringProduct = PRODUCTS[2]; // Solitaire Ring
  const emeraldProduct = PRODUCTS[1]; // Emerald Necklace
  const braceletProduct = PRODUCTS[3]; // Tennis Bracelet
  const royalNecklace = PRODUCTS[0]; // Rivière Necklace

  useEffect(() => {
    const handleScroll = () => {
      const container = containerRef.current;
      if (!container) return;

      const rect = container.getBoundingClientRect();
      const windowHeight = window.innerHeight;
      const totalScrollable = rect.height - windowHeight;
      const currentScroll = -rect.top;
      const progress = Math.max(0, Math.min(1, currentScroll / totalScrollable));
      setScrollProgress(progress);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Determine active scene based on progress:
  // Scene A: 0.00 - 0.20 (Diamond Ring from Right)
  // Scene B: 0.20 - 0.40 (Emerald Necklace from Left)
  // Scene C: 0.40 - 0.60 (Model Lifestyle Video with Depth)
  // Scene D: 0.60 - 0.80 (Bracelet Foreground / Receding Background)
  // Scene E: 0.80 - 1.00 (Masterpiece Zoom Forward)

  const activeIndex =
    scrollProgress < 0.2
      ? 0
      : scrollProgress < 0.4
      ? 1
      : scrollProgress < 0.6
      ? 2
      : scrollProgress < 0.8
      ? 3
      : 4;

  const scrollToScene = (index: number) => {
    const container = containerRef.current;
    if (!container) return;
    const windowHeight = window.innerHeight;
    const totalScrollable = container.clientHeight - windowHeight;
    const targetScroll = container.offsetTop + (index / 4) * totalScrollable;
    window.scrollTo({ top: targetScroll, behavior: "smooth" });
  };

  // Interpolation helper
  const getSceneProgress = (start: number, end: number) => {
    if (scrollProgress <= start) return 0;
    if (scrollProgress >= end) return 1;
    return (scrollProgress - start) / (end - start);
  };

  const pA = getSceneProgress(0, 0.2);
  const pB = getSceneProgress(0.2, 0.4);
  const pC = getSceneProgress(0.4, 0.6);
  const pD = getSceneProgress(0.6, 0.8);
  const pE = getSceneProgress(0.8, 1.0);

  return (
    <section
      ref={containerRef}
      className="relative w-full h-[500vh] bg-[#030304] text-white border-t border-white/10"
      style={{ perspective: "1400px" }}
    >
      {/* Sticky Cinematic Viewport */}
      <div className="sticky top-0 h-screen w-full overflow-hidden flex items-center justify-center">
        {/* Dynamic Vignette & Place Vendôme Ambient Light */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(20,20,26,0.9)_0%,#030304_80%)] pointer-events-none" />

        {/* Ambient Subtle Geometric Blueprint Lines */}
        <div className="absolute inset-0 opacity-15 pointer-events-none bg-[radial-gradient(#BFA77A_1px,transparent_1px)] [background-size:48px_48px]" />

        {/* ===================================================================
            SCENE A: Diamond Ring from Right (0.00 -> 0.20)
        =================================================================== */}
        <div
          className="absolute inset-0 flex items-center justify-center p-4 sm:p-12 transition-all duration-300 pointer-events-none"
          style={{
            opacity: pA > 0 && pA < 1 ? 1 : pA === 0 ? (scrollProgress < 0.05 ? 1 : 0) : Math.max(0, 1 - (pB * 2)),
            visibility: scrollProgress < 0.25 ? "visible" : "hidden",
          }}
        >
          <div className="w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 items-center gap-8 pointer-events-auto">
            {/* Left Narrative */}
            <div
              className="lg:col-span-6 space-y-4 transition-transform duration-500"
              style={{
                transform: `translateX(${(1 - Math.min(1, pA * 1.5)) * -80}px)`,
                opacity: Math.min(1, pA * 2),
              }}
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] uppercase tracking-[0.25em] text-[#BFA77A]">
                <Sparkles className="w-3 h-3" />
                <span>Directional Scene 01 • Entrée Droite</span>
              </div>
              <h3 className="font-serif text-3xl sm:text-5xl lg:text-6xl text-white leading-tight">
                L&apos;Étoile Solitaire.
                <br />
                <span className="italic font-light text-gradient-gold">
                  Born from Pure Carbon.
                </span>
              </h3>
              <p className="text-xs sm:text-sm text-white/70 font-sans leading-relaxed max-w-md">
                Sliding into view with crystalline geometry, this 5.20-carat D-Flawless round brilliant
                diamond harnesses the exact optical refraction perfected by three generations of Place Vendôme lapidaries.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  onClick={() => openTryOn(ringProduct)}
                  className="px-5 py-2.5 rounded-full bg-[#BFA77A] hover:bg-white text-black font-semibold text-xs uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer shadow-lg"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>Try Ring in Live AR</span>
                </button>
                <button
                  onClick={() => openQuickView(ringProduct)}
                  className="px-5 py-2.5 rounded-full bg-white/5 hover:bg-white/10 text-white/80 border border-white/20 text-xs uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5 text-[#BFA77A]" />
                  <span>Examine Specimen</span>
                </button>
              </div>
            </div>

            {/* Right: Ring Sliding from the Right */}
            <div
              className="lg:col-span-6 flex justify-center will-change-transform"
              style={{
                transform: `translateX(${(1 - Math.min(1, pA * 1.3)) * 140}%) perspective(1000px) rotateY(${
                  (1 - Math.min(1, pA * 1.3)) * -30
                }deg)`,
                opacity: Math.min(1, pA * 2),
              }}
            >
              <div className="relative w-64 sm:w-80 md:w-96 aspect-square rounded-3xl overflow-hidden bg-black/60 border border-white/15 p-4 shadow-[0_30px_80px_rgba(0,0,0,0.9)]">
                <Image
                  src={ringProduct.primaryImage}
                  alt={ringProduct.name}
                  fill
                  className="object-cover rounded-2xl"
                  sizes="400px"
                />
                <div className="absolute top-3 right-3 px-2.5 py-1 rounded bg-[#BFA77A] text-black text-[9px] uppercase tracking-wider font-bold">
                  5.20 Carats • D / IF
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ===================================================================
            SCENE B: Emerald Necklace from Left (0.20 -> 0.40)
        =================================================================== */}
        <div
          className="absolute inset-0 flex items-center justify-center p-4 sm:p-12 transition-all duration-300 pointer-events-none"
          style={{
            opacity: pB > 0 && pB < 1 ? 1 : Math.max(0, 1 - (pC * 2)),
            visibility: scrollProgress >= 0.18 && scrollProgress < 0.45 ? "visible" : "hidden",
          }}
        >
          <div className="w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 items-center gap-8 pointer-events-auto">
            {/* Left: Emerald Necklace Sliding from Left */}
            <div
              className="lg:col-span-6 flex justify-center order-2 lg:order-1 will-change-transform"
              style={{
                transform: `translateX(${(1 - Math.min(1, pB * 1.3)) * -140}%) perspective(1000px) rotateY(${
                  (1 - Math.min(1, pB * 1.3)) * 30
                }deg)`,
                opacity: Math.min(1, pB * 2),
              }}
            >
              <div className="relative w-64 sm:w-80 md:w-96 aspect-square rounded-3xl overflow-hidden bg-black/60 border border-emerald-500/30 p-4 shadow-[0_30px_80px_rgba(0,40,20,0.4)]">
                <Image
                  src={emeraldProduct.primaryImage}
                  alt={emeraldProduct.name}
                  fill
                  className="object-cover rounded-2xl"
                  sizes="400px"
                />
                <div className="absolute top-3 left-3 px-2.5 py-1 rounded bg-emerald-500/90 text-white text-[9px] uppercase tracking-wider font-bold">
                  18.40ct Muzo Emerald
                </div>
              </div>
            </div>

            {/* Right Narrative */}
            <div
              className="lg:col-span-6 space-y-4 order-1 lg:order-2 transition-transform duration-500"
              style={{
                transform: `translateX(${(1 - Math.min(1, pB * 1.5)) * 80}px)`,
                opacity: Math.min(1, pB * 2),
              }}
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-[10px] uppercase tracking-[0.25em] text-emerald-400">
                <Sparkles className="w-3 h-3" />
                <span>Directional Scene 02 • Entrée Gauche</span>
              </div>
              <h3 className="font-serif text-3xl sm:text-5xl lg:text-6xl text-white leading-tight">
                Vert Impérial.
                <br />
                <span className="italic font-light text-gradient-gold">
                  Muzo Emerald Heritage.
                </span>
              </h3>
              <p className="text-xs sm:text-sm text-white/70 font-sans leading-relaxed max-w-md">
                Entering gracefully from the left edge, the Imperial Emerald necklace reveals its velvety green jardin.
                Unheated and certified by the Swiss Gemmological Institute (SSEF).
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  onClick={() => openTryOn(emeraldProduct)}
                  className="px-5 py-2.5 rounded-full bg-[#BFA77A] hover:bg-white text-black font-semibold text-xs uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer shadow-lg"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>Try Necklace in Live AR</span>
                </button>
                <button
                  onClick={() => openQuickView(emeraldProduct)}
                  className="px-5 py-2.5 rounded-full bg-white/5 hover:bg-white/10 text-white/80 border border-white/20 text-xs uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5 text-[#BFA77A]" />
                  <span>Examine Specimen</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* ===================================================================
            SCENE C: Lifestyle Video with Depth & Perspective (0.40 -> 0.60)
        =================================================================== */}
        <div
          className="absolute inset-0 flex items-center justify-center p-4 sm:p-12 transition-all duration-300 pointer-events-none"
          style={{
            opacity: pC > 0 && pC < 1 ? 1 : Math.max(0, 1 - (pD * 2)),
            visibility: scrollProgress >= 0.38 && scrollProgress < 0.65 ? "visible" : "hidden",
          }}
        >
          <div className="w-full max-w-5xl mx-auto flex flex-col items-center text-center space-y-6 pointer-events-auto">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] uppercase tracking-[0.25em] text-[#BFA77A]">
              <Sparkles className="w-3 h-3" />
              <span>Directional Scene 03 • 3D Cinematic Depth</span>
            </div>

            <h3 className="font-serif text-3xl sm:text-5xl lg:text-6xl text-white">
              Portée en Mouvement.
              <br />
              <span className="italic font-light text-gradient-gold">
                The Living Geometry of Gold.
              </span>
            </h3>

            {/* Video Frame with Dynamic 3D Tilt and Depth */}
            <div
              className="relative w-full max-w-3xl aspect-16/9 rounded-3xl overflow-hidden border border-white/15 bg-black shadow-[0_25px_80px_rgba(0,0,0,0.95)] will-change-transform"
              style={{
                transform: `perspective(1000px) translateZ(${(1 - pC) * -160}px) scale(${0.85 + pC * 0.2})`,
              }}
            >
              <video
                src="/videos/lifestyle-model.mp4"
                poster="/images/lifestyle-model-poster.jpg"
                autoPlay
                loop
                muted
                playsInline
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30 pointer-events-none" />

              <div className="absolute bottom-4 inset-x-6 flex items-center justify-between text-xs text-white/80">
                <span className="uppercase tracking-widest font-mono text-[10px]">
                  Place Vendôme Private Salons
                </span>
                <span className="text-[#DFCCA4] text-[10px] uppercase tracking-wider">
                  Live Model Movement
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* ===================================================================
            SCENE D: Bracelet Foreground / Receding Background (0.60 -> 0.80)
        =================================================================== */}
        <div
          className="absolute inset-0 flex items-center justify-center p-4 sm:p-12 transition-all duration-300 pointer-events-none"
          style={{
            opacity: pD > 0 && pD < 1 ? 1 : Math.max(0, 1 - (pE * 2)),
            visibility: scrollProgress >= 0.58 && scrollProgress < 0.85 ? "visible" : "hidden",
          }}
        >
          <div className="w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 items-center gap-8 pointer-events-auto">
            {/* Left Narrative */}
            <div className="lg:col-span-6 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] uppercase tracking-[0.25em] text-[#BFA77A]">
                <Sparkles className="w-3 h-3" />
                <span>Directional Scene 04 • Séparation Premier Plan</span>
              </div>
              <h3 className="font-serif text-3xl sm:text-5xl lg:text-6xl text-white leading-tight">
                L&apos;Articulation Parfaite.
                <br />
                <span className="italic font-light text-gradient-gold">
                  15.00 Carats in Pure Flexion.
                </span>
              </h3>
              <p className="text-xs sm:text-sm text-white/70 font-sans leading-relaxed max-w-md">
                Notice the separation between foreground diamond rivets and the receding atelier background.
                Every platinum link articulates at 45 degrees without resistance.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  onClick={() => openTryOn(braceletProduct)}
                  className="px-5 py-2.5 rounded-full bg-[#BFA77A] hover:bg-white text-black font-semibold text-xs uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer shadow-lg"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>Try Bracelet in Live AR</span>
                </button>
                <button
                  onClick={() => openQuickView(braceletProduct)}
                  className="px-5 py-2.5 rounded-full bg-white/5 hover:bg-white/10 text-white/80 border border-white/20 text-xs uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5 text-[#BFA77A]" />
                  <span>Examine Specimen</span>
                </button>
              </div>
            </div>

            {/* Right: Multi-Layered 3D Separation */}
            <div className="lg:col-span-6 relative flex items-center justify-center h-80 sm:h-96">
              {/* Receding Background Layer */}
              <div
                className="absolute w-72 sm:w-80 h-72 sm:h-80 rounded-2xl bg-white/5 border border-white/10 shadow-inner flex flex-col justify-end p-4 transition-transform duration-300 will-change-transform"
                style={{
                  transform: `perspective(1000px) translateZ(${-80 - pD * 60}px) scale(0.9)`,
                  opacity: 0.45,
                }}
              >
                <span className="text-[10px] font-mono uppercase text-white/40 tracking-widest">
                  Atelier Technical Blueprint #4402
                </span>
              </div>

              {/* Foreground Diamond Bracelet Pop-Out */}
              <div
                className="relative w-64 sm:w-80 aspect-square rounded-2xl overflow-hidden bg-black/85 border-2 border-[#BFA77A]/60 shadow-[0_30px_90px_rgba(0,0,0,0.95)] p-3 will-change-transform z-10"
                style={{
                  transform: `perspective(1000px) translateZ(${40 + pD * 80}px) scale(${1.0 + pD * 0.15})`,
                }}
              >
                <Image
                  src={braceletProduct.primaryImage}
                  alt={braceletProduct.name}
                  fill
                  className="object-cover rounded-xl"
                  sizes="350px"
                />
                <div className="absolute top-3 left-3 px-2 py-0.5 rounded bg-[#BFA77A] text-black text-[9px] uppercase tracking-wider font-bold">
                  Foreground Pop-Out Layer
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ===================================================================
            SCENE E: Monumental Product Zoom Forward (0.80 -> 1.00)
        =================================================================== */}
        <div
          className="absolute inset-0 flex items-center justify-center p-4 sm:p-12 transition-all duration-300 pointer-events-none"
          style={{
            opacity: pE > 0 ? Math.min(1, pE * 2) : 0,
            visibility: scrollProgress >= 0.78 ? "visible" : "hidden",
          }}
        >
          <div className="w-full max-w-4xl mx-auto flex flex-col items-center text-center space-y-6 pointer-events-auto">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#BFA77A]/20 border border-[#BFA77A]/40 text-[10px] uppercase tracking-[0.25em] text-[#DFCCA4]">
              <Sparkles className="w-3 h-3" />
              <span>Directional Scene 05 • Zoom Avant Ultime</span>
            </div>

            <h3 className="font-serif text-3xl sm:text-5xl lg:text-6xl text-white leading-tight">
              The Place Vendôme
              <br />
              <span className="italic font-light text-gradient-gold">
                Royal Rivière • 38.50 Carats.
              </span>
            </h3>

            {/* Zooming Jewel Stage */}
            <div
              className="relative w-64 sm:w-80 md:w-96 aspect-square rounded-3xl overflow-hidden bg-black/90 border-2 border-[#BFA77A]/60 shadow-[0_40px_100px_rgba(191,167,122,0.3)] p-4 will-change-transform"
              style={{
                transform: `scale(${0.85 + pE * 0.45})`,
              }}
            >
              <Image
                src={royalNecklace.primaryImage}
                alt={royalNecklace.name}
                fill
                className="object-cover rounded-2xl"
                sizes="450px"
              />

              {/* Shimmer Light Sweeping Across Diamond Facets */}
              <div
                className="absolute inset-0 pointer-events-none mix-blend-screen opacity-70"
                style={{
                  background: `linear-gradient(${
                    45 + pE * 180
                  }deg, transparent 40%, rgba(255,255,255,0.7) 50%, transparent 60%)`,
                }}
              />

              <div className="absolute top-3 left-3 px-2.5 py-1 rounded bg-[#BFA77A] text-black text-[9px] uppercase tracking-wider font-bold">
                Maison Vendôme Magnum Opus
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
              <button
                onClick={() => openTryOn(royalNecklace)}
                className="px-6 py-3 rounded-full bg-[#BFA77A] hover:bg-white text-black font-semibold text-xs uppercase tracking-[0.2em] flex items-center gap-2 transition-all cursor-pointer shadow-xl"
              >
                <Camera className="w-4 h-4" />
                <span>Try Rivière in Live AR</span>
              </button>
              <Link
                href={`/product/${royalNecklace.slug}`}
                className="px-6 py-3 rounded-full bg-white/10 hover:bg-white/20 text-white font-medium text-xs uppercase tracking-[0.2em] border border-white/20 transition-all flex items-center gap-2"
              >
                <span>Complete Archival Dossier</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* ===================================================================
            BOTTOM TIMELINE SCRUBBER & SCENE JUMP NAVIGATOR
        =================================================================== */}
        <div className="absolute bottom-4 sm:bottom-6 inset-x-4 sm:inset-x-8 max-w-4xl mx-auto flex items-center justify-between gap-3 text-[10px] uppercase tracking-[0.2em] text-white/60 bg-black/60 backdrop-blur-md px-4 py-2.5 rounded-full border border-white/10">
          {[
            { label: "01. Ring Right", index: 0 },
            { label: "02. Emerald Left", index: 1 },
            { label: "03. 3D Motion", index: 2 },
            { label: "04. Bracelet Z", index: 3 },
            { label: "05. Zoom Master", index: 4 },
          ].map((scene) => (
            <button
              key={scene.index}
              onClick={() => scrollToScene(scene.index)}
              className={`transition-all whitespace-nowrap cursor-pointer ${
                activeIndex === scene.index
                  ? "text-[#DFCCA4] font-bold scale-105"
                  : "hover:text-white text-white/40"
              }`}
            >
              <span className="hidden sm:inline">{scene.label}</span>
              <span className="sm:hidden">0{scene.index + 1}</span>
            </button>
          ))}

          {/* Progress Bar Line */}
          <div className="hidden md:block flex-1 mx-4 h-[1px] bg-white/15 relative overflow-hidden">
            <div
              className="absolute top-0 left-0 h-full bg-[#BFA77A] transition-all duration-75"
              style={{ width: `${scrollProgress * 100}%` }}
            />
          </div>

          <span className="font-mono text-[#DFCCA4] text-[10px]">
            {Math.round(scrollProgress * 100)}%
          </span>
        </div>
      </div>
    </section>
  );
}
