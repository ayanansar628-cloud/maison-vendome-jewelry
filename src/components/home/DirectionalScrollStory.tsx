"use client";

import React, { useRef, useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { Sparkles, Eye, ArrowRight, Gem, ShieldCheck, Play } from "lucide-react";
import { PRODUCTS } from "@/data/products";
import { useQuickView } from "@/context/QuickViewContext";

export function DirectionalScrollStory() {
  const { openQuickView } = useQuickView();

  const ringProduct = PRODUCTS[2]; // Solitaire Ring
  const emeraldProduct = PRODUCTS[1]; // Emerald Necklace
  const braceletProduct = PRODUCTS[3]; // Tennis Bracelet
  const royalNecklace = PRODUCTS[0]; // Rivière Necklace

  // Refs for tracking individual section scroll reveals
  const sec1Ref = useRef<HTMLDivElement>(null);
  const sec2Ref = useRef<HTMLDivElement>(null);
  const sec3Ref = useRef<HTMLDivElement>(null);
  const sec4Ref = useRef<HTMLDivElement>(null);
  const sec5Ref = useRef<HTMLDivElement>(null);

  const [p1, setP1] = useState(0.5);
  const [p2, setP2] = useState(0.5);
  const [p3, setP3] = useState(0.5);
  const [p4, setP4] = useState(0.5);
  const [p5, setP5] = useState(0.5);

  useEffect(() => {
    const calcProgress = (el: HTMLElement | null) => {
      if (!el) return 0.5;
      const rect = el.getBoundingClientRect();
      const windowHeight = window.innerHeight;
      const total = rect.height + windowHeight;
      const current = windowHeight - rect.top;
      return Math.max(0, Math.min(1, current / total));
    };

    const handleScroll = () => {
      setP1(calcProgress(sec1Ref.current));
      setP2(calcProgress(sec2Ref.current));
      setP3(calcProgress(sec3Ref.current));
      setP4(calcProgress(sec4Ref.current));
      setP5(calcProgress(sec5Ref.current));
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="relative w-full bg-[#000000] text-white overflow-hidden">
      {/* Subtle Ambient Blueprint Grid */}
      <div className="absolute inset-0 opacity-10 pointer-events-none bg-[radial-gradient(#BFC3C8_1px,transparent_1px)] [background-size:48px_48px]" />

      {/* ===================================================================
          SCENE 1: Left-Side Reveal (Diamond Ring & Headline from Left)
      =================================================================== */}
      <section
        ref={sec1Ref}
        className="relative w-full py-20 md:py-32 px-4 sm:px-6 md:px-12 max-w-7xl mx-auto border-t border-white/10"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Visual: Slides in smoothly from Left */}
          <div
            className="lg:col-span-6 transition-transform duration-300 ease-out will-change-transform order-2 lg:order-1"
            style={{
              transform: `translateX(${(p1 - 0.5) * -40}px) perspective(1000px) rotateY(${
                (0.5 - p1) * 12
              }deg)`,
            }}
          >
            <div className="relative w-full max-w-md mx-auto aspect-square rounded-3xl overflow-hidden bg-[#080808] border border-[#BFC3C8]/40 p-4 shadow-[0_25px_70px_rgba(0,0,0,0.9),0_0_40px_rgba(191,195,200,0.15)] group">
              <Image
                src={ringProduct.primaryImage}
                alt={ringProduct.name}
                fill
                priority
                className="object-cover rounded-2xl group-hover:scale-105 transition-transform duration-700"
                sizes="(max-width: 1024px) 100vw, 500px"
              />

              {/* Dynamic Light Sweep */}
              <div
                className="absolute inset-0 pointer-events-none mix-blend-screen opacity-50"
                style={{
                  background: `linear-gradient(${
                    45 + p1 * 90
                  }deg, transparent 40%, rgba(255,255,255,0.7) 50%, transparent 60%)`,
                }}
              />

              <div className="absolute top-4 left-4 px-3 py-1 rounded bg-[#BFC3C8] text-black text-[10px] uppercase tracking-wider font-bold shadow-md">
                5.20 Carats • D / IF
              </div>
            </div>
          </div>

          {/* Right Narrative: Headline & Staggered Reveal */}
          <div
            className="lg:col-span-6 space-y-6 order-1 lg:order-2 transition-transform duration-300 ease-out will-change-transform"
            style={{
              transform: `translateY(${(0.5 - p1) * 30}px)`,
            }}
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 text-[10px] uppercase tracking-[0.25em] text-[#BFC3C8]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Visual Reveal 01 • Entrée Gauche</span>
            </div>

            <h2 className="font-serif text-3xl sm:text-5xl md:text-6xl text-white leading-tight">
              L&apos;Étoile Solitaire.
              <br />
              <span className="italic font-light silver-gradient-text">
                Infinite Light Refraction.
              </span>
            </h2>

            <p className="text-xs sm:text-sm md:text-base text-white/70 font-sans leading-relaxed max-w-lg">
              Precision engineered at 12 Place Vendôme, this 5.20-carat D-Flawless round brilliant
              diamond captures light at 58 mathematically calibrated angles, bouncing ambient reflections
              back through the crown with pure hall-of-mirrors brilliance.
            </p>

            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/10 text-xs">
              <div className="p-3.5 rounded-xl bg-white/5 border border-white/10">
                <span className="text-[10px] uppercase text-[#BFC3C8] font-semibold block">Cut & Symmetry</span>
                <span className="text-white font-medium">Triple Excellent GIA</span>
              </div>
              <div className="p-3.5 rounded-xl bg-white/5 border border-white/10">
                <span className="text-[10px] uppercase text-[#BFC3C8] font-semibold block">Noble Metal</span>
                <span className="text-white font-medium">Platinum 950 Hand-Chiseled</span>
              </div>
            </div>

            <div className="pt-2 flex items-center gap-4">
              <button
                onClick={() => openQuickView(ringProduct)}
                className="px-6 py-3 rounded-full bg-[#BFC3C8] hover:bg-white text-black font-semibold text-xs uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer shadow-lg"
              >
                <Eye className="w-4 h-4" />
                <span>Examine Specimen</span>
              </button>

              <Link
                href={`/product/${ringProduct.slug}`}
                className="text-xs uppercase tracking-wider text-[#E8E8E8] hover:text-white flex items-center gap-1.5 transition-colors"
              >
                <span>Full Dossier</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================
          SCENE 2: Right-Side Reveal (Emerald Necklace & Parallax Depth from Right)
      =================================================================== */}
      <section
        ref={sec2Ref}
        className="relative w-full py-20 md:py-32 px-4 sm:px-6 md:px-12 max-w-7xl mx-auto border-t border-white/10 bg-[#07070a]"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Narrative */}
          <div
            className="lg:col-span-6 space-y-6 transition-transform duration-300 ease-out will-change-transform"
            style={{
              transform: `translateY(${(0.5 - p2) * 30}px)`,
            }}
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-[10px] uppercase tracking-[0.25em] text-emerald-400">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Visual Reveal 02 • Entrée Droite</span>
            </div>

            <h2 className="font-serif text-3xl sm:text-5xl md:text-6xl text-white leading-tight">
              Vert Impérial.
              <br />
              <span className="italic font-light silver-gradient-text">
                The Muzo Heritage Emerald.
              </span>
            </h2>

            <p className="text-xs sm:text-sm md:text-base text-white/70 font-sans leading-relaxed max-w-lg">
              Gliding into focus with deep crystalline velocity, this monumental 14.80-carat untreated
              Colombian emerald displays the legendary velvety forest hue known to gemologists as &apos;Le Jardin&apos;.
              Flanked by 22 carats of graduated marquise diamonds.
            </p>

            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/10 text-xs">
              <div className="p-3.5 rounded-xl bg-white/5 border border-white/10">
                <span className="text-[10px] uppercase text-[#BFC3C8] font-semibold block">Origin & Treatment</span>
                <span className="text-white font-medium">Muzo Colombia • Unheated</span>
              </div>
              <div className="p-3.5 rounded-xl bg-white/5 border border-white/10">
                <span className="text-[10px] uppercase text-[#BFC3C8] font-semibold block">Certificates</span>
                <span className="text-white font-medium">SSEF & Gübelin Dossiers</span>
              </div>
            </div>

            <div className="pt-2 flex items-center gap-4">
              <button
                onClick={() => openQuickView(emeraldProduct)}
                className="px-6 py-3 rounded-full bg-[#BFC3C8] hover:bg-white text-black font-semibold text-xs uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer shadow-lg"
              >
                <Eye className="w-4 h-4" />
                <span>Examine Specimen</span>
              </button>

              <Link
                href={`/product/${emeraldProduct.slug}`}
                className="text-xs uppercase tracking-wider text-[#E8E8E8] hover:text-white flex items-center gap-1.5 transition-colors"
              >
                <span>Full Dossier</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Right Visual: Slides in smoothly from Right */}
          <div
            className="lg:col-span-6 transition-transform duration-300 ease-out will-change-transform"
            style={{
              transform: `translateX(${(p2 - 0.5) * 40}px) perspective(1000px) rotateY(${
                (p2 - 0.5) * 12
              }deg)`,
            }}
          >
            <div className="relative w-full max-w-md mx-auto aspect-square rounded-3xl overflow-hidden bg-[#0a0f0d] border border-emerald-500/40 p-4 shadow-[0_25px_70px_rgba(0,30,15,0.7),0_0_40px_rgba(16,185,129,0.15)] group">
              <Image
                src={emeraldProduct.primaryImage}
                alt={emeraldProduct.name}
                fill
                className="object-cover rounded-2xl group-hover:scale-105 transition-transform duration-700"
                sizes="(max-width: 1024px) 100vw, 500px"
              />

              <div className="absolute top-4 right-4 px-3 py-1 rounded bg-emerald-500 text-white text-[10px] uppercase tracking-wider font-bold shadow-md">
                14.80ct Muzo Emerald
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================
          SCENE 3: Center 3D Depth & Motion Film
      =================================================================== */}
      <section
        ref={sec3Ref}
        className="relative w-full py-20 md:py-32 px-4 sm:px-6 md:px-12 max-w-6xl mx-auto border-t border-white/10 text-center"
      >
        <div className="space-y-4 max-w-2xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 text-[10px] uppercase tracking-[0.25em] text-[#BFC3C8]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Visual Reveal 03 • 3D Cinematic Depth</span>
          </div>

          <h2 className="font-serif text-3xl sm:text-5xl md:text-6xl text-white">
            Portée en Mouvement.
            <br />
            <span className="italic font-light silver-gradient-text">
              Living Geometry of Gold.
            </span>
          </h2>
          <p className="text-xs sm:text-sm text-white/70 max-w-lg mx-auto">
            High jewellery sculpted to respond to every human gesture, catching twilight in fluid choreography.
          </p>
        </div>

        {/* Video Frame with 3D Depth Scaling */}
        <div
          className="relative w-full max-w-4xl mx-auto aspect-16/9 rounded-3xl overflow-hidden border border-white/20 bg-black shadow-[0_30px_90px_rgba(0,0,0,0.95)] transition-transform duration-300 ease-out will-change-transform"
          style={{
            transform: `perspective(1000px) scale(${0.96 + p3 * 0.08}) rotateX(${
              (0.5 - p3) * 6
            }deg)`,
          }}
        >
          <video
            src="/videos/lifestyle-model.mp4"
            poster="/videos/posters/lifestyle-model-poster.jpg"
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
            <span className="text-[#E8E8E8] text-[10px] uppercase tracking-wider font-semibold">
              Live Model Choreography
            </span>
          </div>
        </div>
      </section>

      {/* ===================================================================
          SCENE 4: Layered Foreground / Background Separation (Bracelet)
      =================================================================== */}
      <section
        ref={sec4Ref}
        className="relative w-full py-20 md:py-32 px-4 sm:px-6 md:px-12 max-w-7xl mx-auto border-t border-white/10 bg-[#07070a]"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Narrative */}
          <div
            className="lg:col-span-6 space-y-6 transition-transform duration-300 ease-out will-change-transform"
            style={{
              transform: `translateY(${(0.5 - p4) * 30}px)`,
            }}
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 text-[10px] uppercase tracking-[0.25em] text-[#BFC3C8]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Visual Reveal 04 • Premier Plan</span>
            </div>

            <h2 className="font-serif text-3xl sm:text-5xl md:text-6xl text-white leading-tight">
              L&apos;Articulation Parfaite.
              <br />
              <span className="italic font-light silver-gradient-text">
                15.00 Carats of Pure Flexion.
              </span>
            </h2>

            <p className="text-xs sm:text-sm md:text-base text-white/70 font-sans leading-relaxed max-w-lg">
              Layered depth separation reveals the architectural articulation of each platinum link.
              Designed with double-safety hidden clasps to flex naturally with wrist movement.
            </p>

            <div className="pt-2 flex items-center gap-4">
              <button
                onClick={() => openQuickView(braceletProduct)}
                className="px-6 py-3 rounded-full bg-[#BFC3C8] hover:bg-white text-black font-semibold text-xs uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer shadow-lg"
              >
                <Eye className="w-4 h-4" />
                <span>Examine Specimen</span>
              </button>

              <Link
                href={`/product/${braceletProduct.slug}`}
                className="text-xs uppercase tracking-wider text-[#E8E8E8] hover:text-white flex items-center gap-1.5 transition-colors"
              >
                <span>Full Dossier</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Right Visual: Multi-Layered Pop-out */}
          <div className="lg:col-span-6 relative flex items-center justify-center min-h-[340px] sm:min-h-[400px]">
            {/* Receding Blueprint Layer */}
            <div
              className="absolute w-72 sm:w-80 h-72 sm:h-80 rounded-3xl bg-white/5 border border-white/10 p-5 flex flex-col justify-end transition-transform duration-300 will-change-transform opacity-40"
              style={{
                transform: `perspective(1000px) translateZ(${-50 - p4 * 40}px)`,
              }}
            >
              <span className="text-[10px] font-mono uppercase text-white/50 tracking-widest">
                Technical Caliber Blueprint #4402
              </span>
            </div>

            {/* Foreground Jewelry Pop-out */}
            <div
              className="relative w-64 sm:w-80 aspect-square rounded-3xl overflow-hidden bg-black/90 border-2 border-[#BFC3C8]/60 shadow-[0_30px_90px_rgba(0,0,0,0.95),0_0_35px_rgba(191,195,200,0.2)] p-4 will-change-transform z-10"
              style={{
                transform: `perspective(1000px) translateZ(${30 + p4 * 60}px) scale(${
                  0.98 + p4 * 0.08
                })`,
              }}
            >
              <Image
                src={braceletProduct.primaryImage}
                alt={braceletProduct.name}
                fill
                className="object-cover rounded-2xl"
                sizes="(max-width: 1024px) 100vw, 400px"
              />
              <div className="absolute top-3 left-3 px-2.5 py-1 rounded bg-[#BFC3C8] text-black text-[9px] uppercase tracking-wider font-bold shadow-md">
                Foreground Layer
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================
          SCENE 5: Monumental Zoom Forward (The Royal Rivière Masterpiece)
      =================================================================== */}
      <section
        ref={sec5Ref}
        className="relative w-full py-20 md:py-36 px-4 sm:px-6 md:px-12 max-w-5xl mx-auto border-t border-white/10 text-center"
      >
        <div className="space-y-4 max-w-2xl mx-auto mb-8">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#BFC3C8]/20 border border-[#BFC3C8]/40 text-[10px] uppercase tracking-[0.25em] text-[#E8E8E8]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Visual Reveal 05 • Zoom Avant Ultime</span>
          </div>

          <h2 className="font-serif text-3xl sm:text-5xl md:text-6xl text-white">
            The Place Vendôme
            <br />
            <span className="italic font-light silver-gradient-text">
              Royal Rivière • 38.50 Carats.
            </span>
          </h2>
        </div>

        {/* Zooming Jewel Stage */}
        <div
          className="relative w-64 sm:w-80 md:w-96 mx-auto aspect-square rounded-3xl overflow-hidden bg-black/95 border-2 border-[#BFC3C8]/70 shadow-[0_40px_100px_rgba(191,195,200,0.35)] p-4 will-change-transform mb-8"
          style={{
            transform: `scale(${0.92 + p5 * 0.16})`,
          }}
        >
          <Image
            src={royalNecklace.primaryImage}
            alt={royalNecklace.name}
            fill
            className="object-cover rounded-2xl"
            sizes="450px"
          />

          {/* Shimmer Light Bar */}
          <div
            className="absolute inset-0 pointer-events-none mix-blend-screen opacity-70"
            style={{
              background: `linear-gradient(${
                45 + p5 * 180
              }deg, transparent 40%, rgba(255,255,255,0.7) 50%, transparent 60%)`,
            }}
          />

          <div className="absolute top-3 left-3 px-2.5 py-1 rounded bg-[#BFC3C8] text-black text-[9px] uppercase tracking-wider font-bold shadow-md">
            Magnum Opus
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4">
          <button
            onClick={() => openQuickView(royalNecklace)}
            className="px-8 py-3.5 rounded-full bg-[#BFC3C8] hover:bg-white text-black font-semibold text-xs uppercase tracking-[0.2em] flex items-center gap-2 transition-all cursor-pointer shadow-xl"
          >
            <Eye className="w-4 h-4" />
            <span>Examine Royal Rivière</span>
          </button>
          <Link
            href={`/product/${royalNecklace.slug}`}
            className="px-8 py-3.5 rounded-full bg-white/10 hover:bg-white/20 text-white font-medium text-xs uppercase tracking-[0.2em] border border-white/20 transition-all flex items-center gap-2"
          >
            <span>Complete Archival Dossier</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
