"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Sparkles } from "lucide-react";

export function AtelierCollectionBanner() {
  return (
    <section className="relative w-full py-10 sm:py-16 bg-[#000000] text-white border-t border-white/10 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12">
        <Link
          href="/shop"
          prefetch={true}
          className="group relative block w-full rounded-3xl sm:rounded-[36px] overflow-hidden bg-[#0c0c10] border border-white/15 hover:border-white/35 transition-all duration-500 shadow-[0_20px_60px_rgba(0,0,0,0.85)] cursor-pointer select-none"
        >
          {/* Background Image with Ambient Zoom on Hover */}
          <div className="relative w-full h-[320px] sm:h-[420px] md:h-[480px] overflow-hidden">
            <Image
              src="/images/collections/cat-rings.jpg"
              alt="BRUIN Complete Jewellery Collection"
              fill
              priority
              sizes="(max-width: 768px) 100vw, 1200px"
              className="object-cover object-center filter brightness-60 group-hover:scale-105 transition-transform duration-1000 ease-out"
            />
            {/* Atmospheric Vignette Gradients */}
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent" />
            <div className="absolute inset-0 bg-radial from-transparent via-black/30 to-black/80" />

            {/* Content Container */}
            <div className="absolute inset-0 p-6 sm:p-12 md:p-16 flex flex-col justify-end">
              <div className="max-w-2xl space-y-3 sm:space-y-4">
                {/* Micro Badge */}
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/20 w-fit">
                  <Sparkles className="w-3 h-3 text-[#BFC3C8]" />
                  <span className="text-[10px] sm:text-xs font-mono uppercase tracking-[0.25em] text-[#BFC3C8]">
                    BRUIN Full Catalogue
                  </span>
                </div>

                {/* Headline */}
                <h2 className="font-serif text-3xl sm:text-5xl md:text-6xl text-white tracking-tight leading-[1.1] group-hover:text-white transition-colors">
                  Explore the Complete BRUIN Edit.
                </h2>

                {/* Subtext */}
                <p className="text-xs sm:text-sm text-white/75 font-sans leading-relaxed max-w-xl line-clamp-2 sm:line-clamp-none">
                  Stylish, budget-friendly anti-tarnish artificial jewellery for men and women—rings, layered chains, bracelets &amp; ear accessories from ₹99 to ₹499, delivered nationwide in a BRUIN box &amp; pouch.
                </p>

                {/* Prominent White Ivory Pill Button */}
                <div className="pt-2 sm:pt-4">
                  <div className="inline-flex items-center gap-2 px-6 sm:px-8 py-3.5 sm:py-4 rounded-full bg-white text-black font-semibold text-xs sm:text-sm tracking-wider uppercase group-hover:bg-[#E8E8E8] group-hover:shadow-[0_0_30px_rgba(255,255,255,0.4)] transition-all active:scale-95">
                    <span>Shop All BRUIN Pieces</span>
                    <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Link>
      </div>
    </section>
  );
}
