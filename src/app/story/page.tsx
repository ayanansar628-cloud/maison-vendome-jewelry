"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Sparkles, ArrowRight, ShieldCheck, Gem, Award, History, Clock } from "lucide-react";
import { Header } from "@/components/navigation/Header";
import { Footer } from "@/components/navigation/Footer";
import { LuxuryVideo } from "@/components/ui/LuxuryVideo";
import { CRAFT_STAGES } from "@/data/brandStory";

const TIMELINE = [
  {
    year: "1894",
    title: "The Founding at 12 Place Vendôme",
    description:
      "Master goldsmith Henri de Vendôme opens the atelier doors beneath the monumental columns of the Place Vendôme, introducing stone-first architecture to the French aristocracy.",
  },
  {
    year: "1928",
    title: "Exposition Internationale des Arts Décoratifs",
    description:
      "Awarded the Grand Prix for avant-garde platinum and baguette diamond geometry, revolutionizing high jewellery aesthetics with stepped architectural motifs.",
  },
  {
    year: "1965",
    title: "The Empress Emerald Commission",
    description:
      "Acquisition of historic Colombian Muzo emeralds for European royal parures, establishing Maison Vendôme as the guardian of unheated royal gems.",
  },
  {
    year: "2026",
    title: "The Next Century of Savoir-Faire",
    description:
      "Combining 130 years of handcrafting heritage with cutting-edge optical light calculations, maintaining our promise: zero compromise, infinite elegance.",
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
            alt="Maison Vendôme Atelier History"
            showControls={false}
            overlayOpacity={0.6}
          />
        </div>

        <div className="relative z-10 text-center max-w-4xl mx-auto px-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-[10px] uppercase tracking-[0.3em] text-[#BFC3C8] mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Fondée Place Vendôme Paris • 1894</span>
          </div>
          <h1 className="font-serif text-4xl sm:text-6xl md:text-7xl text-white">
            A Sanctuary of
            <br />
            <span className="italic font-light silver-gradient-text">
              French Haute Joaillerie.
            </span>
          </h1>
          <p className="mt-4 text-sm sm:text-base text-white/70 max-w-xl mx-auto font-sans">
            Where noble metals disappear to elevate the brilliance of the earth&apos;s rarest gems.
          </p>
        </div>
      </section>

      {/* Historical Narrative */}
      <section className="py-24 max-w-5xl mx-auto px-6 md:px-12 text-center space-y-6">
        <span className="text-[10px] uppercase tracking-[0.3em] text-[#BFC3C8]">
          Philosophy & Heritage
        </span>
        <h2 className="font-serif text-3xl sm:text-5xl text-white">
          &ldquo;We do not fit the stone to the jewel. We sculpt the metal to honor the stone&apos;s soul.&rdquo;
        </h2>
        <p className="text-sm sm:text-base text-white/70 font-sans leading-relaxed max-w-2xl mx-auto">
          For more than a century, our Place Vendôme atelier has operated on one unchanging tenet:
          true luxury is measured in patience. A single necklace may require three years of global
          stone searching and a thousand hours of microscopic hand-setting.
        </p>
      </section>

      {/* Historical Timeline */}
      <section className="py-20 bg-[#08080a] border-y border-white/10">
        <div className="max-w-6xl mx-auto px-6 md:px-12">
          <div className="text-center mb-16">
            <span className="text-[10px] uppercase tracking-[0.3em] text-[#BFC3C8]">
              Centuries of Elegance
            </span>
            <h3 className="font-serif text-3xl sm:text-4xl text-white mt-1">
              The Place Vendôme Timeline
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
            <h4 className="font-serif text-xl text-white">Responsible Jewellery Council</h4>
            <p className="text-xs text-white/60 leading-relaxed">
              100% of our metals and stones comply with the highest international human rights,
              environmental, and Kimberley Process conflict-free standards.
            </p>
          </div>

          <div className="p-8 rounded-2xl bg-white/5 border border-white/10 space-y-3">
            <Award className="w-8 h-8 text-[#BFC3C8]" />
            <h4 className="font-serif text-xl text-white">Dual Certification</h4>
            <p className="text-xs text-white/60 leading-relaxed">
              Every creation exceeding 1 carat is accompanied by independent GIA, Gübelin,
              or SSEF dossier certificates alongside the Maison Vendôme Hallmark seal.
            </p>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="py-20 text-center">
        <h3 className="font-serif text-3xl text-white mb-4">
          Experience the Creations in Person
        </h3>
        <Link
          href="/contact"
          className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-[#BFC3C8] hover:bg-white text-black font-semibold text-xs uppercase tracking-wider transition-colors"
        >
          <span>Book Private Salon Appointment</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </section>

      <Footer />
    </main>
  );
}

