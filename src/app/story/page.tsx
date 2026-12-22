"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ShieldCheck, Gem, Award, History, Clock } from "lucide-react";
import { Header } from "@/components/navigation/Header";
import { Footer } from "@/components/navigation/Footer";
import { LuxuryVideo } from "@/components/ui/LuxuryVideo";
import { CRAFT_STAGES } from "@/data/brandStory";

const TIMELINE = [
  {
    year: "Step 01",
    title: "Built for Everyday Style",
    description:
      "BRUIN started with a simple goal: deliver bold streetwear rings, layered chains, and statement pendants in anti-tarnish finishes anyone can wear every day.",
  },
  {
    year: "Step 02",
    title: "316L Steel & Anti-Tarnish Alloy",
    description:
      "We choose durable stainless steel, oxidized gunmetal alloys, and warm champagne finishes paired with crisp cubic zirconia and sculpted glass crystals.",
  },
  {
    year: "Step 03",
    title: "Designed for Men & Women",
    description:
      "From heavy dragon & cross signets to dainty butterfly, tulip, and layered heart chains, every BRUIN release covers both masculine edge and minimal elegance.",
  },
  {
    year: "2026",
    title: "Pan-India Direct Studio",
    description:
      "Every piece is inspected by hand in India and shipped nationwide in a protective BRUIN box & drawstring pouch with online payment and Partial COD options.",
  },
];

export default function StoryPage() {
  return (
    <main className="min-h-screen bg-[#000000] text-white">
      <Header />

      {/* Cinematic Hero */}
      <section className="relative w-full h-[70vh] min-h-[500px] pt-16 flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <LuxuryVideo
            desktopSrc="/videos/craftsmanship-atelier.mp4"
            poster="/videos/posters/craftsmanship-poster.jpg"
            alt="BRUIN Design & Craftsmanship"
            showControls={false}
            overlayOpacity={0.6}
          />
        </div>

        <div className="relative z-10 text-center max-w-4xl mx-auto px-6">
          <div className="inline-flex items-center px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-[10px] uppercase tracking-[0.3em] text-[#BFC3C8] mb-4">
            <span>BRUIN India • Anti-Tarnish Everyday Hardware</span>
          </div>
          <h1 className="font-serif text-4xl sm:text-6xl md:text-7xl text-white">
            Sculpted Steel.
            <br />
            <span className="italic font-light silver-gradient-text">
              Everyday Edge.
            </span>
          </h1>
          <p className="mt-4 text-sm sm:text-base text-white/70 max-w-xl mx-auto font-sans">
            Heavy rings, layered chains, and statement pendants finished for all-day comfort.
          </p>
        </div>
      </section>

      {/* Brand Narrative */}
      <section className="py-24 max-w-5xl mx-auto px-6 md:px-12 text-center space-y-6">
        <span className="text-[10px] uppercase tracking-[0.3em] text-[#BFC3C8]">
          Design Philosophy
        </span>
        <h2 className="font-serif text-3xl sm:text-5xl text-white">
          &ldquo;Standout hardware shouldn&apos;t wait for special occasions—it should hold up every day.&rdquo;
        </h2>
        <p className="text-sm sm:text-base text-white/70 font-sans leading-relaxed max-w-2xl mx-auto">
          From oxidized signet rings and chrome-finish pendants to delicate cubic zirconia necklaces, BRUIN brings expressive, anti-tarnish fashion jewellery straight to your wardrobe.
        </p>
      </section>

      {/* Brand Timeline */}
      <section className="py-20 bg-[#08080a] border-y border-white/10">
        <div className="max-w-6xl mx-auto px-6 md:px-12">
          <div className="text-center mb-16">
            <span className="text-[10px] uppercase tracking-[0.3em] text-[#BFC3C8]">
              How We Build
            </span>
            <h3 className="font-serif text-3xl sm:text-4xl text-white mt-1">
              The BRUIN Standard
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {TIMELINE.map((item, idx) => (
              <div
                key={idx}
                className="p-6 rounded-2xl bg-[#0d0d12] border border-white/10 space-y-3 relative flex flex-col justify-between"
              >
                <div>
                  <span className="font-mono text-3xl font-light text-[#BFC3C8] block">
                    {item.year}
                  </span>
                  <h4 className="font-serif text-lg text-white mt-2 leading-snug">
                    {item.title}
                  </h4>
                  <p className="text-xs text-white/60 font-sans leading-relaxed mt-2">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* The 5 Acts of Craftsmanship */}
      <section id="craftsmanship" className="py-28 max-w-6xl mx-auto px-6 md:px-12">
        <div className="text-center max-w-xl mx-auto mb-16">
          <span className="text-[10px] uppercase tracking-[0.3em] text-[#BFC3C8]">
            Atelier Savoir-Faire
          </span>
          <h3 className="font-serif text-3xl sm:text-5xl text-white mt-1">
            The Five Acts of High Craft
          </h3>
        </div>

        <div className="space-y-16">
          {CRAFT_STAGES.map((stage, idx) => (
            <div
              key={stage.number}
              className={`grid grid-cols-1 lg:grid-cols-12 gap-8 items-center ${
                idx % 2 === 1 ? "lg:flex-row-reverse" : ""
              }`}
            >
              <div
                className={`lg:col-span-6 relative aspect-16/10 rounded-2xl overflow-hidden bg-black border border-white/10 ${
                  idx % 2 === 1 ? "lg:order-2" : ""
                }`}
              >
                <Image src={stage.image} alt={stage.title} fill className="object-cover" sizes="600px" />
                <div className="absolute top-4 left-4 px-3 py-1 rounded bg-black/60 backdrop-blur-md text-[#E8E8E8] text-[10px] uppercase tracking-widest font-mono">
                  {stage.duration}
                </div>
              </div>

              <div className={`lg:col-span-6 space-y-4 ${idx % 2 === 1 ? "lg:order-1" : ""}`}>
                <span className="font-mono text-4xl font-light text-[#BFC3C8]">
                  {stage.number}
                </span>
                <h4 className="font-serif text-2xl sm:text-3xl text-white">
                  {stage.title}
                </h4>
                <p className="font-serif italic text-xs text-white/50 -mt-2">
                  {stage.frenchTitle}
                </p>
                <p className="text-sm text-white/70 font-sans leading-relaxed">
                  {stage.description}
                </p>
                <blockquote className="border-l-2 border-[#BFC3C8] pl-4 italic font-serif text-sm text-[#E8E8E8]">
                  &ldquo;{stage.quote}&rdquo;
                </blockquote>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Gemological Standards */}
      <section id="gemology" className="py-24 bg-[#0a0a0d] border-t border-white/10">
        <div className="max-w-6xl mx-auto px-6 md:px-12 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-8 rounded-2xl bg-white/5 border border-white/10 space-y-3">
            <Gem className="w-8 h-8 text-[#BFC3C8]" />
            <h4 className="font-serif text-xl text-white">Type IIa Diamond Purity</h4>
            <p className="text-xs text-white/60 leading-relaxed">
              We exclusively select Type IIa diamonds—the purest chemical classification
              containing virtually no measurable nitrogen, resulting in unmatched transparency.
            </p>
          </div>

          <div className="p-8 rounded-2xl bg-white/5 border border-white/10 space-y-3">
            <ShieldCheck className="w-8 h-8 text-[#BFC3C8]" />
            <h4 className="font-serif text-xl text-white">Anti-Tarnish Durability</h4>
            <p className="text-xs text-white/60 leading-relaxed">
              Every BRUIN ring, pendant, and chain uses 316L stainless steel or coated alloy engineered for daily Indian wear without quick fading.
            </p>
          </div>

          <div className="p-8 rounded-2xl bg-white/5 border border-white/10 space-y-3">
            <Award className="w-8 h-8 text-[#BFC3C8]" />
            <h4 className="font-serif text-xl text-white">Standard Box &amp; Pouch</h4>
            <p className="text-xs text-white/60 leading-relaxed">
              Checked before dispatch and neatly packed in a protective BRUIN box with a drawstring storage pouch for safe keeping.
            </p>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="py-20 text-center">
        <h3 className="font-serif text-3xl text-white mb-4">
          Explore Our Latest Drops
        </h3>
        <Link
          href="/shop"
          className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-[#BFC3C8] hover:bg-white text-black font-semibold text-xs uppercase tracking-wider transition-colors"
        >
          <span>Shop BRUIN Catalogue</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </section>

      <Footer />
    </main>
  );
}

