"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

interface EditorialEdit {
  number: string;
  tag: string;
  title: string;
  headline: string;
  description: string;
  image: string;
  href: string;
  buttonLabel: string;
}

const EDITS: EditorialEdit[] = [
  {
    number: "01",
    tag: "THE SOLITAIRE EDIT",
    title: "Tea, Solitaires & Rare Light.",
    headline: "5.20ct D-Flawless Diamond Ring",
    description:
      "A monumental Type IIa center stone capturing ambient reflections at 58 mathematically calibrated angles. Set in chiseled Platinum 950.",
    image: "/images/products/ring-etoile-1.jpg",
    href: "/shop?category=rings",
    buttonLabel: "Shop Rings ↗",
  },
  {
    number: "02",
    tag: "THE EMERALD EDIT",
    title: "The Velvet Green of Muzo.",
    headline: "14.80ct Untreated Colombian Emerald",
    description:
      "Displaying the legendary forest hue known to gemologists as 'Le Jardin'. Flanked by 22 carats of graduated marquise diamonds.",
    image: "/images/products/necklace-emerald-1.jpg",
    href: "/shop?category=pendents-chains",
    buttonLabel: "Shop Pendents & Chains ↗",
  },
  {
    number: "03",
    tag: "THE BRACELET EDIT",
    title: "I'm All Ears & Rivières.",
    headline: "38.50ct Graduating Diamond Rivière",
    description:
      "Cascading effortlessly over the collarbone with fluid platinum articulation. Handcrafted at 12 Place Vendôme.",
    image: "/images/products/necklace-002-front.jpg",
    href: "/shop?category=bracelet",
    buttonLabel: "Shop Bracelets ↗",
  },
];

export function EditorialEditsSection() {
  return (
    <section className="relative w-full py-16 sm:py-24 bg-[#000000] text-white border-t border-white/10 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 sm:mb-14 gap-4">
          <div>
            <span className="text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.28em] text-[#BFC3C8] block mb-2">
              Curated Lookbook Stories
            </span>
            <h2 className="font-serif text-3xl sm:text-5xl md:text-6xl text-white">
              Explore the Edits.
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-white/60 max-w-md font-sans">
            Narrative-driven edits combining high-fashion editorial aesthetics with our rarest masterworks.
          </p>
        </div>

        {/* 3 Editorial Cards Grid (Spoiled Duckie "Explore the Edits" Layout) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          {EDITS.map((edit) => (
            <Link
              key={edit.number}
              href={edit.href}
              className="group flex flex-col rounded-3xl bg-[#0b0b0f] border border-white/10 hover:border-white/25 overflow-hidden transition-all duration-500 hover:shadow-[0_20px_50px_rgba(0,0,0,0.8)]"
            >
              {/* Image Frame */}
              <div className="relative aspect-4/5 w-full overflow-hidden bg-black">
                <Image
                  src={edit.image}
                  alt={edit.headline}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0b0b0f] via-transparent to-transparent opacity-80" />

                {/* Number Badge Top-Left */}
                <div className="absolute top-4 left-4 z-10 px-3 py-1 rounded-full bg-black/70 backdrop-blur-md border border-white/15">
                  <span className="text-[10px] font-mono text-[#BFC3C8] font-bold">
                    {edit.number} / {edit.tag}
                  </span>
                </div>
              </div>

              {/* Text Editorial Card Content */}
              <div className="p-6 sm:p-7 flex flex-col justify-between flex-1 space-y-4">
                <div>
                  <h3 className="font-serif text-xl sm:text-2xl text-white group-hover:text-[#E8E8E8] transition-colors leading-snug">
                    {edit.title}
                  </h3>
                  <span className="text-xs font-mono uppercase tracking-wider text-[#BFC3C8] block mt-1">
                    {edit.headline}
                  </span>
                  <p className="hidden md:block text-xs text-white/60 mt-3 font-sans leading-relaxed line-clamp-2">
                    {edit.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-white/10 flex items-center justify-between">
                  <span className="text-xs uppercase tracking-[0.16em] font-semibold text-white group-hover:text-[#BFC3C8] flex items-center gap-1.5 transition-colors">
                    <span>{edit.buttonLabel}</span>
                  </span>
                  <div className="w-8 h-8 rounded-full bg-white/10 group-hover:bg-white text-white group-hover:text-black flex items-center justify-center transition-all">
                    <ArrowUpRight className="w-4 h-4" />
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

