"use client";

import React, { useRef, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { Sparkles, Eye, ArrowRight } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PRODUCTS } from "@/data/products";
import { useQuickView } from "@/context/QuickViewContext";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export function DirectionalScrollStory() {
  const { openQuickView } = useQuickView();

  const ringProduct = PRODUCTS[2]; // Solitaire Ring
  const emeraldProduct = PRODUCTS[1]; // Emerald Necklace
  const braceletProduct = PRODUCTS[3]; // Tennis Bracelet
  const royalNecklace = PRODUCTS[0]; // Rivière Necklace

  const containerRef = useRef<HTMLDivElement>(null);

  // Scene 1 refs: Left text meets right image
  const s1Container = useRef<HTMLDivElement>(null);
  const s1Text = useRef<HTMLDivElement>(null);
  const s1Image = useRef<HTMLDivElement>(null);

  // Scene 2 refs: Left emerald image meets right narrative (Inverted)
  const s2Container = useRef<HTMLDivElement>(null);
  const s2Image = useRef<HTMLDivElement>(null);
  const s2Text = useRef<HTMLDivElement>(null);

  // Scene 3 refs: Rising bracelet & horizontal kinetic text
  const s3Container = useRef<HTMLDivElement>(null);
  const s3Text = useRef<HTMLDivElement>(null);
  const s3Visual = useRef<HTMLDivElement>(null);

  // Scene 4 refs: Monumental Zoom Forward
  const s4Container = useRef<HTMLDivElement>(null);
  const s4Card = useRef<HTMLDivElement>(null);
  const s4Text = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    // Detect if screen is small mobile
    const isMobile = window.innerWidth < 768;
    const offsetDistance = isMobile ? 60 : 150;

    const ctx = gsap.context(() => {
      // -------------------------------------------------------------
      // SCENE 1: Left Text meets Right Ring Image (Scroll-Linked Scrub)
      // -------------------------------------------------------------
      if (s1Container.current && s1Text.current && s1Image.current) {
        const tl1 = gsap.timeline({
          scrollTrigger: {
            trigger: s1Container.current,
            start: "top 85%",
            end: "center 50%",
            scrub: 0.8,
            invalidateOnRefresh: true,
          },
        });

        // Left text glides from outside left to center
        tl1.fromTo(
          s1Text.current,
          {
            x: -offsetDistance,
            opacity: 0.15,
            scale: 0.94,
          },
          {
            x: 0,
            opacity: 1,
            scale: 1,
            ease: "none",
          },
          0
        );

        // Right image glides from outside right with progressive mask reveal
        tl1.fromTo(
          s1Image.current,
          {
            x: offsetDistance,
            opacity: 0.15,
            scale: 0.94,
            clipPath: "inset(0% 25% 0% 0% round 24px)",
          },
          {
            x: 0,
            opacity: 1,
            scale: 1,
            clipPath: "inset(0% 0% 0% 0% round 24px)",
            ease: "none",
          },
          0
        );
      }

      // -------------------------------------------------------------
      // SCENE 2: Left Emerald Image meets Right Narrative (Inverted Scrub)
      // -------------------------------------------------------------
      if (s2Container.current && s2Image.current && s2Text.current) {
        const tl2 = gsap.timeline({
          scrollTrigger: {
            trigger: s2Container.current,
            start: "top 85%",
            end: "center 50%",
            scrub: 0.8,
            invalidateOnRefresh: true,
          },
        });

        // Left emerald visual glides from outside left with mask reveal
        tl2.fromTo(
          s2Image.current,
          {
            x: -offsetDistance,
            opacity: 0.15,
            scale: 0.94,
            clipPath: "inset(0% 0% 0% 25% round 24px)",
          },
          {
            x: 0,
            opacity: 1,
            scale: 1,
            clipPath: "inset(0% 0% 0% 0% round 24px)",
            ease: "none",
          },
          0
        );

        // Right text glides from outside right to center
        tl2.fromTo(
          s2Text.current,
          {
            x: offsetDistance,
            opacity: 0.15,
            scale: 0.94,
          },
          {
            x: 0,
            opacity: 1,
            scale: 1,
            ease: "none",
          },
          0
        );
      }

      // -------------------------------------------------------------
      // SCENE 3: Kinetic Rising Bracelet & Horizontal Kinetic Reveal
      // -------------------------------------------------------------
      if (s3Container.current && s3Text.current && s3Visual.current) {
        const tl3 = gsap.timeline({
          scrollTrigger: {
            trigger: s3Container.current,
            start: "top 85%",
            end: "center 50%",
            scrub: 0.8,
            invalidateOnRefresh: true,
          },
        });

        tl3.fromTo(
          s3Text.current,
          {
            x: -offsetDistance * 0.9,
            opacity: 0.15,
          },
          {
            x: 0,
            opacity: 1,
            ease: "none",
          },
          0
        );

        tl3.fromTo(
          s3Visual.current,
          {
            y: 120,
            scale: 0.88,
            opacity: 0.2,
          },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            ease: "none",
          },
          0
        );
      }

      // -------------------------------------------------------------
      // SCENE 4: Monumental Zoom Forward (The Royal Rivière Masterpiece)
      // -------------------------------------------------------------
      if (s4Container.current && s4Card.current && s4Text.current) {
        const tl4 = gsap.timeline({
          scrollTrigger: {
            trigger: s4Container.current,
            start: "top 85%",
            end: "center 50%",
            scrub: 0.8,
            invalidateOnRefresh: true,
          },
        });

        tl4.fromTo(
          s4Text.current,
          {
            y: -50,
            opacity: 0.2,
            scale: 0.95,
          },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            ease: "none",
          },
          0
        );

        tl4.fromTo(
          s4Card.current,
          {
            scale: 0.82,
            y: 70,
            opacity: 0.3,
          },
          {
            scale: 1.05,
            y: 0,
            opacity: 1,
            ease: "none",
          },
          0
        );
      }
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={containerRef} className="relative w-full bg-[#000000] text-white overflow-hidden">
      {/* Subtle Ambient Blueprint Grid */}
      <div className="absolute inset-0 opacity-10 pointer-events-none bg-[radial-gradient(#BFC3C8_1px,transparent_1px)] [background-size:48px_48px]" />

      {/* ===================================================================
          SCENE 1: Left-to-Right Text meets Right-to-Left Ring Image
      =================================================================== */}
      <section
        ref={s1Container}
        className="relative w-full py-20 md:py-32 px-4 sm:px-6 md:px-12 max-w-7xl mx-auto border-t border-white/10 overflow-hidden"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Narrative: Headline & Staggered Reveal (Moves from Left) */}
          <div
            ref={s1Text}
            className="lg:col-span-6 space-y-6 will-change-transform order-1"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 text-[10px] uppercase tracking-[0.25em] text-[#BFC3C8]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Scroll Reveal 01 • Left-to-Right Composition</span>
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
                className="px-6 py-3 rounded-full bg-[#BFC3C8] hover:bg-white text-black font-semibold text-xs uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer shadow-lg active:scale-95"
              >
                <Eye className="w-4 h-4" />
                <span>Examine Specimen</span>
              </button>

              <Link
                href={`/product/${ringProduct.slug}`}
                prefetch={true}
                className="text-xs uppercase tracking-wider text-[#E8E8E8] hover:text-white flex items-center gap-1.5 transition-colors"
              >
                <span>Full Dossier</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Right Visual: Moves in smoothly from Right with Masking */}
          <div
            ref={s1Image}
            className="lg:col-span-6 will-change-transform order-2"
          >
            <div className="relative w-full max-w-md mx-auto aspect-square rounded-3xl overflow-hidden bg-[#080808] border border-[#BFC3C8]/40 p-4 shadow-[0_25px_70px_rgba(0,0,0,0.9),0_0_40px_rgba(191,195,200,0.15)] group">
              <Image
                key={ringProduct.id}
                src={ringProduct.primaryImage}
                alt={ringProduct.name}
                fill
                priority
                className="object-cover rounded-2xl group-hover:scale-105 transition-transform duration-700"
                sizes="(max-width: 1024px) 100vw, 500px"
              />

              {/* Specular Rim Light */}
              <div className="absolute inset-0 pointer-events-none rounded-2xl border border-white/20" />

              <div className="absolute top-4 left-4 px-3 py-1 rounded bg-[#BFC3C8] text-black text-[10px] uppercase tracking-wider font-bold shadow-md">
                5.20 Carats • D / IF
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================
          SCENE 2: Left Emerald Image meets Right Narrative (Inverted Merge)
      =================================================================== */}
      <section
        ref={s2Container}
        className="relative w-full py-20 md:py-32 px-4 sm:px-6 md:px-12 max-w-7xl mx-auto border-t border-white/10 bg-[#07070a] overflow-hidden"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Visual: Slides in from Left */}
          <div
            ref={s2Image}
            className="lg:col-span-6 will-change-transform order-2 lg:order-1"
          >
            <div className="relative w-full max-w-md mx-auto aspect-square rounded-3xl overflow-hidden bg-[#0a0f0d] border border-emerald-500/40 p-4 shadow-[0_25px_70px_rgba(0,30,15,0.7),0_0_40px_rgba(16,185,129,0.15)] group">
              <Image
                key={emeraldProduct.id}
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

          {/* Right Narrative: Moves in from Right */}
          <div
            ref={s2Text}
            className="lg:col-span-6 space-y-6 will-change-transform order-1 lg:order-2"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-[10px] uppercase tracking-[0.25em] text-emerald-400">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Scroll Reveal 02 • Right-to-Left Merge</span>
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
                className="px-6 py-3 rounded-full bg-[#BFC3C8] hover:bg-white text-black font-semibold text-xs uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer shadow-lg active:scale-95"
              >
                <Eye className="w-4 h-4" />
                <span>Examine Specimen</span>
              </button>

              <Link
                href={`/product/${emeraldProduct.slug}`}
                prefetch={true}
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
          SCENE 3: Kinetic Rising Bracelet & Horizontal Editorial Slide
      =================================================================== */}
      <section
        ref={s3Container}
        className="relative w-full py-20 md:py-32 px-4 sm:px-6 md:px-12 max-w-7xl mx-auto border-t border-white/10 bg-[#07070a] overflow-hidden"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Narrative: Slides Horizontally */}
          <div
            ref={s3Text}
            className="lg:col-span-6 space-y-6 will-change-transform"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 text-[10px] uppercase tracking-[0.25em] text-[#BFC3C8]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Scroll Reveal 03 • Kinetic Rising Composition</span>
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
                className="px-6 py-3 rounded-full bg-[#BFC3C8] hover:bg-white text-black font-semibold text-xs uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer shadow-lg active:scale-95"
              >
                <Eye className="w-4 h-4" />
                <span>Examine Specimen</span>
              </button>

              <Link
                href={`/product/${braceletProduct.slug}`}
                prefetch={true}
                className="text-xs uppercase tracking-wider text-[#E8E8E8] hover:text-white flex items-center gap-1.5 transition-colors"
              >
                <span>Full Dossier</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Right Visual: Multi-Layered Pop-out Rises from Bottom */}
          <div
            ref={s3Visual}
            className="lg:col-span-6 relative flex items-center justify-center min-h-[340px] sm:min-h-[400px] will-change-transform"
          >
            <div className="relative w-64 sm:w-80 aspect-square rounded-3xl overflow-hidden bg-black/90 border-2 border-[#BFC3C8]/60 shadow-[0_30px_90px_rgba(0,0,0,0.95),0_0_35px_rgba(191,195,200,0.2)] p-4 z-10">
              <Image
                key={braceletProduct.id}
                src={braceletProduct.primaryImage}
                alt={braceletProduct.name}
                fill
                className="object-cover rounded-2xl"
                sizes="(max-width: 1024px) 100vw, 400px"
              />
              <div className="absolute top-3 left-3 px-2.5 py-1 rounded bg-[#BFC3C8] text-black text-[9px] uppercase tracking-wider font-bold shadow-md">
                15 Carats Platinum Articulation
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================
          SCENE 4: Monumental Zoom Forward (The Royal Rivière Masterpiece)
      =================================================================== */}
      <section
        ref={s4Container}
        className="relative w-full py-20 md:py-36 px-4 sm:px-6 md:px-12 max-w-5xl mx-auto border-t border-white/10 text-center overflow-hidden"
      >
        <div ref={s4Text} className="space-y-4 max-w-2xl mx-auto mb-8 will-change-transform">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#BFC3C8]/20 border border-[#BFC3C8]/40 text-[10px] uppercase tracking-[0.25em] text-[#E8E8E8]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Scroll Reveal 04 • Zoom Ultime Avant</span>
          </div>

          <h2 className="font-serif text-3xl sm:text-5xl md:text-6xl text-white">
            The Place Vendôme
            <br />
            <span className="italic font-light silver-gradient-text">
              Royal Rivière • 38.50 Carats.
            </span>
          </h2>
        </div>

        {/* Zooming Jewel Stage with Scrub */}
        <div
          ref={s4Card}
          className="relative w-64 sm:w-80 md:w-96 mx-auto aspect-square rounded-3xl overflow-hidden bg-black/95 border-2 border-[#BFC3C8]/70 shadow-[0_40px_100px_rgba(191,195,200,0.35)] p-4 will-change-transform mb-8"
        >
          <Image
            key={royalNecklace.id}
            src={royalNecklace.primaryImage}
            alt={royalNecklace.name}
            fill
            className="object-cover rounded-2xl"
            sizes="450px"
          />

          <div className="absolute top-3 left-3 px-2.5 py-1 rounded bg-[#BFC3C8] text-black text-[9px] uppercase tracking-wider font-bold shadow-md">
            Magnum Opus Parure
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4">
          <button
            onClick={() => openQuickView(royalNecklace)}
            className="px-8 py-3.5 rounded-full bg-[#BFC3C8] hover:bg-white text-black font-semibold text-xs uppercase tracking-[0.2em] flex items-center gap-2 transition-all cursor-pointer shadow-xl active:scale-95"
          >
            <Eye className="w-4 h-4" />
            <span>Examine Royal Rivière</span>
          </button>
          <Link
            href={`/product/${royalNecklace.slug}`}
            prefetch={true}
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
