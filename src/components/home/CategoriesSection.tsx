"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Sparkles } from "lucide-react";
import { CATEGORIES } from "@/data/categories";

export function CategoriesSection() {
  return (
    <section className="relative w-full py-16 md:py-24 bg-[#050505] text-white border-t border-white/10">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between mb-10 gap-6">
          <div>
            <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.28em] text-[#BFA77A] mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Haute Joaillerie Disciplines</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-5xl md:text-6xl text-white">
              The Fine Jewellery
              <br />
              <span className="italic font-light text-gradient-gold">
                Categories & Collections.
              </span>
            </h2>
          </div>
          <p className="text-sm text-white/60 max-w-md font-sans leading-relaxed">
            From articulated diamond cascades to imperial solitaires, explore our
            nine iconic disciplines shaped by centuries of French goldsmithing.
          </p>
        </div>

        {/* Asymmetrical High-Fashion Category Layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {CATEGORIES.map((category, index) => {
            // Apply varied grid spans for magazine editorial feel
            const isFeatured = index === 0 || index === 5; // Necklaces & Bridal get monumental presence

            return (
              <Link
                key={category.id}
                href={`/shop?category=${category.slug}`}
                className={`group relative overflow-hidden rounded-2xl bg-[#0c0c10] border border-white/10 hover:border-[#BFA77A]/50 transition-all duration-700 flex flex-col justify-end p-6 md:p-8 ${
                  isFeatured ? "md:col-span-2 lg:col-span-2 aspect-16/10" : "aspect-4/5"
                }`}
              >
                {/* Background Image with Slow Smooth Zoom */}
                <Image
                  src={category.image}
                  alt={category.name}
                  fill
                  className="object-cover object-center group-hover:scale-108 transition-transform duration-1000 ease-out filter brightness-90 group-hover:brightness-100"
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                />

                {/* Dark Luxury Gradient Overlays */}
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent opacity-90 group-hover:opacity-75 transition-opacity duration-500" />
                <div className="absolute inset-0 bg-radial-gradient from-transparent to-black/80 pointer-events-none" />

                {/* Top Badge */}
                <div className="absolute top-6 left-6 right-6 flex items-center justify-between z-10">
                  {category.featuredBadge && (
                    <span className="px-3 py-1 rounded-full bg-black/60 backdrop-blur-md border border-[#BFA77A]/40 text-[#DFCCA4] text-[10px] uppercase tracking-widest font-medium">
                      {category.featuredBadge}
                    </span>
                  )}
                  <span className="ml-auto text-xs font-mono uppercase tracking-widest text-white/50">
                    {category.itemCount} Creations
                  </span>
                </div>

                {/* Editorial Typography & Hover Details */}
                <div className="relative z-10 transition-transform duration-500 group-hover:-translate-y-1">
                  <span className="text-[10px] uppercase tracking-[0.25em] text-[#BFA77A] font-medium block">
                    {category.frenchName}
                  </span>

                  <h3 className="font-serif text-2xl sm:text-3xl md:text-4xl text-white group-hover:text-[#DFCCA4] transition-colors mt-1">
                    {category.name}
                  </h3>

                  <p className="text-xs text-white/70 line-clamp-2 mt-2 font-sans max-w-md">
                    {category.description}
                  </p>

                  {/* Explore Collection Action */}
                  <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-between">
                    <span className="text-[11px] uppercase tracking-[0.2em] font-sans font-semibold text-white group-hover:text-[#BFA77A] flex items-center gap-2 transition-colors">
                      <span>Explore Collection</span>
                      <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
                    </span>
                    <span className="text-[10px] uppercase tracking-widest text-white/40">
                      Archive 2026
                    </span>
                  </div>
                </div>

                {/* Hover Shimmer Line */}
                <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#BFA77A] to-transparent scale-x-0 group-hover:scale-x-100 transition-transform duration-700" />
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

