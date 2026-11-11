"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Sparkles, ArrowRight, Play, Award, Gem, ShieldCheck, Clock } from "lucide-react";
import { LuxuryVideo } from "@/components/ui/LuxuryVideo";
import { VIDEO_CONFIG } from "@/config/videos";
import { CRAFT_STAGES, BRAND_STATS } from "@/data/brandStory";

export function BrandStorySection() {
  const [activeStage, setActiveStage] = useState(0);

  const stage = CRAFT_STAGES[activeStage];

  return (
    <section className="relative w-full py-16 md:py-24 bg-[#080808] text-white overflow-hidden border-t border-white/10">
      <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
        {/* Brand Headline */}
        <div className="max-w-3xl mb-12">
          <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.3em] text-[#BFC3C8] mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Savoir-Faire • Place Vendôme</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-5xl md:text-6xl lg:text-7xl text-white leading-[1.08]">
            MORE THAN JEWELLERY.
            <br />
            <span className="italic font-light silver-gradient-text">
              A LEGACY OF ELEGANCE.
            </span>
          </h2>
          <p className="mt-4 text-sm sm:text-base text-white/70 font-sans leading-relaxed">
            Since 1894, Maison Vendôme has preserved the sacred heritage of French
            Haute Joaillerie. Each jewel is an alchemy of patience, sculptural
            precision, and centuries of handcrafting where gemstones are given
            eternal life.
          </p>
        </div>

        {/* Cinematic Craftsmanship Video Feature */}
        <div className="relative w-full aspect-16/9 rounded-3xl overflow-hidden border border-white/10 shadow-[0_25px_60px_rgba(0,0,0,0.95)] mb-14">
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
        <div className="pt-8 border-t border-white/10">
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
                  className={`px-3.5 py-1.5 rounded-full text-xs font-mono transition-all cursor-pointer ${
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
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-[#0d0d12] border border-white/10 rounded-2xl p-6 md:p-10">
            <div className="lg:col-span-5 relative aspect-4/3 rounded-xl overflow-hidden bg-black border border-white/10">
              <Image
                src={stage.image}
                alt={stage.title}
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 450px"
              />
              <div className="absolute top-4 left-4 px-2.5 py-1 rounded bg-black/60 backdrop-blur-md text-[#E8E8E8] text-[10px] uppercase tracking-widest font-mono">
                {stage.duration}
              </div>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <span className="font-mono text-3xl font-light text-[#BFC3C8]">
                {stage.number}
              </span>
              <h4 className="font-serif text-2xl sm:text-3xl text-white">
                {stage.title}
              </h4>
              <p className="font-serif italic text-xs text-white/50 -mt-2">
                {stage.frenchTitle}
              </p>
              <p className="text-sm text-white/70 font-sans leading-relaxed pt-2">
                {stage.description}
              </p>
              <blockquote className="border-l-2 border-[#BFC3C8] pl-4 italic font-serif text-base text-[#E8E8E8]/90 pt-2">
                &ldquo;{stage.quote}&rdquo;
              </blockquote>
            </div>
          </div>
        </div>

        {/* Maison Heritage Stats */}
        <div className="mt-20 grid grid-cols-2 lg:grid-cols-4 gap-6 pt-12 border-t border-white/10">
          {BRAND_STATS.map((stat, idx) => (
            <div key={idx} className="space-y-1">
              <span className="font-serif text-3xl sm:text-4xl text-white font-medium">
                {stat.value}
              </span>
              <h5 className="text-xs uppercase tracking-wider text-[#BFC3C8] font-semibold">
                {stat.label}
              </h5>
              <p className="text-[11px] text-white/50">{stat.subtext}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

