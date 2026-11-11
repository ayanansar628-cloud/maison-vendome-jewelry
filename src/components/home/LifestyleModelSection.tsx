"use client";

import React, { useRef, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Sparkles, ArrowRight, Eye, ShoppingBag, ShieldCheck } from "lucide-react";
import { LuxuryVideo } from "@/components/ui/LuxuryVideo";
import { VIDEO_CONFIG } from "@/config/videos";
import { PRODUCTS } from "@/data/products";
import { useQuickView } from "@/context/QuickViewContext";
import { useCart } from "@/context/CartContext";
import { useCurrency } from "@/context/CurrencyContext";

export function LifestyleModelSection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  const { openQuickView } = useQuickView();
  const { addToCart } = useCart();
  const { formatPrice } = useCurrency();

  const featuredRing = PRODUCTS[2]; // L'Étoile Solitaire 5.20ct Diamond Ring

  useEffect(() => {
    const handleScroll = () => {
      const section = sectionRef.current;
      if (!section) return;

      const rect = section.getBoundingClientRect();
      const windowHeight = window.innerHeight;
      const totalDist = rect.height + windowHeight;
      const currentPos = windowHeight - rect.top;
      const progress = Math.max(0, Math.min(1, currentPos / totalDist));
      setScrollProgress(progress);
    };

    const handleMouseMove = (e: MouseEvent) => {
      const { innerWidth, innerHeight } = window;
      const x = (e.clientX / innerWidth - 0.5) * 2;
      const y = (e.clientY / innerHeight - 0.5) * 2;
      setMousePos({ x, y });
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, []);

  // 3D Depth & Camera Zoom Transformations
  // As user scrolls: foreground jewel pops forward toward screen (translateZ), scale increases
  const foregroundZ = 40 + scrollProgress * 90; // +40px -> +130px coming out of the screen
  const foregroundScale = 0.95 + scrollProgress * 0.18; // 0.95 -> 1.13
  const backgroundZ = -20 - scrollProgress * 40; // -20px -> -60px receding into depth
  const tiltX = mousePos.y * -8;
  const tiltY = mousePos.x * 8;

  return (
    <section
      ref={sectionRef}
      className="relative w-full py-20 md:py-28 bg-[#07070a] text-white overflow-hidden border-t border-white/10"
      style={{ perspective: "1300px" }}
    >
      <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between mb-12 gap-6">
          <div>
            <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.3em] text-[#BFC3C8] mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Cinematic Sequence 03 • Portée en Mouvement</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-5xl text-white">
              Haute Joaillerie
              <br />
              <span className="italic font-light silver-gradient-text">
                In Living Motion.
              </span>
            </h2>
          </div>

          <p className="text-xs sm:text-sm text-white/60 max-w-md font-sans leading-relaxed">
            Jewellery is never static; it is sculpted for the choreography of life.
            Witness rare stones catching ambient twilight as they respond to every human gesture.
          </p>
        </div>

        {/* 3D Multi-Layered Stage (Video Background + Foreground Diamond Pop-out) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center preserve-3d">
          {/* Left: Atmospheric Model Lifestyle Video (Receding Background Layer) */}
          <div
            className="lg:col-span-7 relative aspect-16/10 rounded-3xl overflow-hidden border border-white/10 shadow-[0_20px_60px_rgba(0,0,0,0.85)] bg-black transition-transform duration-300 ease-out will-change-transform"
            style={{
              transform: `translate3d(0px, 0px, ${backgroundZ}px) rotateX(${tiltX * 0.4}deg) rotateY(${tiltY * 0.4}deg)`,
            }}
          >
            <LuxuryVideo
              desktopSrc={VIDEO_CONFIG.lifestyle.src}
              poster={VIDEO_CONFIG.lifestyle.poster}
              alt="Model wearing Maison Vendôme Jewellery"
              showControls={true}
              overlayOpacity={0.4}
            />

            <div className="absolute top-4 left-4 z-10 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md text-[9px] uppercase tracking-widest text-[#E8E8E8] border border-white/10 font-mono">
              Campaign Model Edit • Paris Gala
            </div>
          </div>

          {/* Right: The 3D Pop-Out Jewellery Hologram Experience (Foreground Layer) */}
          <div
            className="lg:col-span-5 relative transition-all duration-300 ease-out will-change-transform preserve-3d"
            style={{
              transform: `translate3d(0px, 0px, ${foregroundZ}px) scale(${foregroundScale}) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`,
            }}
          >
            {/* Ambient Diamond Halo Rim Glow */}
            <div
              className="absolute -inset-4 rounded-3xl bg-[radial-gradient(circle,rgba(191,195,200,0.25)_0%,transparent_70%)] pointer-events-none filter blur-2xl"
              style={{ transform: `scale(${1 + scrollProgress * 0.2})` }}
            />

            <div className="relative rounded-2xl overflow-hidden bg-[#0c0c11] border-2 border-[#BFC3C8]/60 p-6 md:p-8 shadow-[0_30px_70px_rgba(0,0,0,0.95),0_0_35px_rgba(191,195,200,0.2)] flex flex-col justify-between group">
              {/* Image Preview with Shimmer */}
              <div className="relative w-full aspect-square rounded-xl overflow-hidden bg-black mb-6 border border-white/10">
                <Image
                  src={featuredRing.primaryImage}
                  alt={featuredRing.name}
                  fill
                  priority
                  className="object-cover group-hover:scale-108 transition-transform duration-700"
                  sizes="(max-width: 1024px) 100vw, 450px"
                />

                {/* Dynamic Light Reflection Across Stone */}
                <div
                  className="absolute inset-0 pointer-events-none mix-blend-screen opacity-50"
                  style={{
                    background: `linear-gradient(${
                      45 + scrollProgress * 120
                    }deg, transparent 40%, rgba(255,255,255,0.6) 50%, transparent 60%)`,
                  }}
                />

                <div className="absolute top-3 left-3 px-2.5 py-0.5 rounded bg-[#BFC3C8] text-black text-[9px] font-bold uppercase tracking-wider shadow-md">
                  3D Depth Masterwork
                </div>
              </div>

              {/* Editorial Spec & Actions */}
              <div>
                <span className="text-[10px] uppercase tracking-[0.22em] text-[#BFC3C8] font-medium block">
                  {featuredRing.collection}
                </span>
                <h3 className="font-serif text-2xl md:text-3xl text-white mt-1 group-hover:text-[#E8E8E8] transition-colors leading-snug">
                  {featuredRing.name}
                </h3>
                <p className="text-xs text-white/60 line-clamp-2 mt-2 font-sans">
                  {featuredRing.description}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between">
                <div>
                  <span className="text-xl font-sans font-medium text-white block">
                    {formatPrice(featuredRing.price)}
                  </span>
                  <span className="text-[10px] text-white/40 uppercase">
                    {featuredRing.caratWeight} • {featuredRing.metal}
                  </span>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => openQuickView(featuredRing)}
                    className="p-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors border border-white/15"
                    aria-label="Quick view"
                  >
                    <Eye className="w-4 h-4 text-[#BFC3C8]" />
                  </button>
                  <button
                    onClick={() => addToCart(featuredRing, 1)}
                    className="px-4 py-2.5 rounded-lg bg-[#BFC3C8] hover:bg-white text-black font-semibold text-xs uppercase tracking-wider flex items-center gap-1.5 transition-colors shadow-md"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>Acquire</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

