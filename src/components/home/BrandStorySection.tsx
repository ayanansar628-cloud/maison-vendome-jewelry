"use client";

import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Award, Gem, ShieldCheck, Clock } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { LuxuryVideo } from "@/components/ui/LuxuryVideo";
import { VIDEO_CONFIG } from "@/config/videos";
import { CRAFT_STAGES, BRAND_STATS } from "@/data/brandStory";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export function BrandStorySection() {
  const [activeStage, setActiveStage] = useState(0);

  const sectionRef = useRef<HTMLElement>(null);
  const headlineRef = useRef<HTMLDivElement>(null);
  const videoCardRef = useRef<HTMLDivElement>(null);
  const stagesRef = useRef<HTMLDivElement>(null);

  const stage = CRAFT_STAGES[activeStage];

  useEffect(() => {
    if (typeof window === "undefined") return;

    const isMobile = window.innerWidth < 768;
    const offset = isMobile ? 50 : 130;

    const ctx = gsap.context(() => {
      // 1. Headline scrubs from left
      if (headlineRef.current) {
        gsap.fromTo(
          headlineRef.current,
          { x: -offset, opacity: 0.15 },
          {
            x: 0,
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: headlineRef.current,
              start: "top 85%",
              end: "top 55%",
              scrub: 0.8,
            },
          }
        );
      }

      // 2. Video card expands with scrub
      if (videoCardRef.current) {
        gsap.fromTo(
          videoCardRef.current,
          { scale: 0.9, y: 50, opacity: 0.2 },
          {
            scale: 1,
            y: 0,
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: videoCardRef.current,
              start: "top 85%",
              end: "center 55%",
              scrub: 0.8,
            },
          }
        );
      }

      // 3. Craft stages scrub
      if (stagesRef.current) {
        gsap.fromTo(
          stagesRef.current,
          { y: 50, opacity: 0.2 },
          {
            y: 0,
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: stagesRef.current,
              start: "top 85%",
              end: "top 55%",
              scrub: 0.8,
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="relative w-full py-12 md:py-24 bg-[#080808] text-white overflow-hidden border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 relative z-10">
        {/* Brand Headline (Scrubbed from Left) */}
        <div ref={headlineRef} className="max-w-3xl mb-12 will-change-transform">
          <div className="flex items-center text-[11px] uppercase tracking-[0.3em] text-[#BFC3C8] mb-3">
            <span>Savoir-Faire • Place Vendôme</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-5xl md:text-6xl lg:text-7xl text-white leading-[1.08]">
            MORE THAN JEWELLERY.
            <br />
            <span className="italic font-light silver-gradient-text">
              A LEGACY OF ELEGANCE.
            </span>
          </h2>
          <p className="hidden md:block mt-4 text-sm sm:text-base text-white/70 font-sans leading-relaxed">
            Since 1894, Maison Vendôme has preserved the sacred heritage of French
            Haute Joaillerie. Each jewel is an alchemy of patience, sculptural
            precision, and centuries of handcrafting where gemstones are given
            eternal life.
          </p>
        </div>

        {/* Cinematic Craftsmanship Video Feature (Expands with Scrub) */}
        <div ref={videoCardRef} className="relative w-full aspect-16/9 rounded-3xl overflow-hidden border border-white/10 shadow-[0_25px_60px_rgba(0,0,0,0.95)] mb-14 will-change-transform">
          <LuxuryVideo
            desktopSrc={VIDEO_CONFIG.collection.src}
            poster={VIDEO_CONFIG.collection.poster}
            alt="Atelier Craftsmanship Film"
            showControls={true}
            overlayOpacity={0.4}
          />
          <div className="absolute bottom-8 left-8 z-20 max-w-md hidden sm:block pointer-events-none">
            <span className="text-[10px] uppercase tracking-[0.25em] text-[#BFC3C8] font-semibold">
              Live from Atelier Vendôme
            </span>
            <p className="font-serif text-xl text-white mt-1">
              Micron-precision setting under binocular magnification
            </p>
          </div>
        </div>

        {/* 5-Stage Craftsmanship Interactive Journey */}
        <div ref={stagesRef} className="pt-8 border-t border-white/10 will-change-transform">
          <div className="flex flex-col md:flex-row items-start md:items-end justify-between mb-10 gap-4">
            <div>
              <span className="text-[10px] uppercase tracking-[0.25em] text-[#BFC3C8]">
                The Five Acts of Creation
              </span>
              <h3 className="font-serif text-2xl md:text-4xl text-white mt-1">
                The Anatomy of Savoir-Faire
              </h3>
            </div>

            {/* Stage Selector Pills */}
            <div className="flex flex-wrap gap-2">
              {CRAFT_STAGES.map((s, idx) => (
                <button
                  key={s.number}
                  onClick={() => setActiveStage(idx)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-mono transition-all cursor-pointer active:scale-95 ${
                    activeStage === idx
                      ? "bg-[#BFC3C8] text-black font-semibold shadow-md"
                      : "bg-white/5 hover:bg-white/10 text-white/60 border border-white/10"
                  }`}
                >
                  Stage {s.number}
                </button>
              ))}
            </div>
          </div>

          {/* Active Stage Display */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8 items-center bg-[#0d0d12] border border-white/10 rounded-2xl p-4 sm:p-6 md:p-10">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center gap-3">
                <span className="text-3xl font-serif text-[#BFC3C8] font-light">
                  {stage.number}
                </span>
                <span className="text-xs uppercase tracking-widest text-white/50">
                  {stage.frenchTitle}
                </span>
              </div>
              <h4 className="font-serif text-2xl md:text-3xl text-white">
                {stage.title}
              </h4>
              <p className="hidden md:block text-sm text-white/70 leading-relaxed font-sans">
                {stage.description}
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-4 md:gap-6 text-xs text-[#E8E8E8]">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#BFC3C8]" />
                  <span>{stage.duration}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Award className="w-4 h-4 text-[#BFC3C8]" />
                  <span className="italic">&ldquo;{stage.quote}&rdquo;</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative aspect-4/3 rounded-xl overflow-hidden border border-white/10 shadow-lg">
                <Image
                  key={stage.number}
                  src={stage.image}
                  alt={stage.title}
                  fill
                  className="object-cover animate-fadeIn"
                  sizes="(max-width: 1024px) 100vw, 400px"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Brand Legacy Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-10 mt-10 md:pt-16 md:mt-16 border-t border-white/10">
          {BRAND_STATS.map((stat, idx) => (
            <div key={idx} className="flex flex-col">
              <span className="font-serif text-3xl sm:text-4xl md:text-5xl text-white font-light">
                {stat.value}
              </span>
              <span className="text-xs uppercase tracking-wider text-[#BFC3C8] mt-1 font-semibold">
                {stat.label}
              </span>
              <span className="text-[11px] text-white/50 mt-0.5">
                {stat.subtext}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
