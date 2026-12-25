"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";

interface AnnouncementMessage {
  id: string;
  text: string;
  link?: string;
  highlight?: string;
}

const MESSAGES: AnnouncementMessage[] = [
  {
    id: "free-delivery",
    text: "FREE DELIVERY ON ELIGIBLE ORDERS",
    link: "/shop",
    highlight: "FREE DELIVERY",
  },
  {
    id: "exclusive-collection",
    text: "EXPLORE OUR EXCLUSIVE COLLECTION",
    link: "/shop",
    highlight: "EXCLUSIVE COLLECTION",
  },
  {
    id: "new-arrivals",
    text: "NEW JEWELLERY ARRIVALS",
    link: "/shop?category=new-arrivals",
    highlight: "NEW ARRIVALS",
  },
  {
    id: "timeless-craftsmanship",
    text: "TIMELESS CRAFTSMANSHIP",
    link: "/story",
    highlight: "TIMELESS CRAFTSMANSHIP",
  },
  {
    id: "signature-style",
    text: "DISCOVER YOUR SIGNATURE STYLE",
    link: "/shop?category=rings",
    highlight: "SIGNATURE STYLE",
  },
  {
    id: "secure-checkout",
    text: "SECURE CHECKOUT",
    link: "/checkout",
    highlight: "SECURE CHECKOUT",
  },
];

export function GlossyMetallicOrb({ size = 6 }: { size?: number }) {
  return (
    <span
      className="inline-block shrink-0 rounded-full relative mx-6 select-none align-middle"
      style={{
        width: `${size}px`,
        height: `${size}px`,
        background:
          "radial-gradient(circle at 30% 30%, #ffffff 0%, #E8E8E8 25%, #BFC3C8 55%, #858585 80%, #000000 100%)",
        boxShadow:
          "0 0 6px rgba(191,195,200,0.85), inset -1px -1px 2px rgba(0,0,0,0.9), inset 1px 1px 2px rgba(255,255,255,0.9)",
      }}
      aria-hidden="true"
    />
  );
}

export function AnnouncementBar({ id = "announcement-strip" }: { id?: string }) {
  const [isPaused, setIsPaused] = useState(false);
  const { storeBanner, publicPromos } = useCart();

  const dynamicMessages = useMemo<AnnouncementMessage[]>(() => {
    const custom: AnnouncementMessage[] = [];
    if (storeBanner && storeBanner.trim()) {
      custom.push({
        id: "store-banner",
        text: storeBanner.trim().toUpperCase(),
        link: "/shop",
      });
    }
    if (publicPromos.length > 0) {
      const topPromo = publicPromos[0];
      const minInr = topPromo.minOrderValue > 0 ? Math.round(topPromo.minOrderValue * 86.5) : 0;
      const offerText =
        topPromo.type === "percentage"
          ? `SPECIAL DISCOUNT AVAILABLE · USE CODE ${topPromo.code} FOR ${topPromo.value}% OFF${minInr > 0 ? ` ON ORDERS OVER ₹${minInr}` : ""}`
          : `SPECIAL OFFER · USE CODE ${topPromo.code} FOR ₹${Math.round(topPromo.value * 86.5)} OFF${minInr > 0 ? ` ON ORDERS OVER ₹${minInr}` : ""}`;
      custom.push({
        id: `promo-${topPromo.code}`,
        text: offerText,
        link: "/shop",
      });
    }
    return [...custom, ...MESSAGES];
  }, [storeBanner, publicPromos]);

  // Each track contains 2 full sets of messages (~4000px) so even on 4K screens there is never an empty gap
  const trackItems = [...dynamicMessages, ...dynamicMessages];

  return (
    <div className="w-full max-w-6xl mx-auto px-3 sm:px-6 py-4 sm:py-6 relative z-20">
      {/* 
        FLOATING GLASSMORPHIC PILL ANNOUNCEMENT BAR (Circular & Glassy Look)
        - Circular pill geometry (rounded-full)
        - Optical frosted glass refraction (backdrop-blur-xl)
        - Hairline specular silver-white border & inner reflection
      */}
      <section
        id={id}
        className="relative w-full h-11 sm:h-12 rounded-full bg-[#08080c]/65 backdrop-blur-xl border border-white/15 overflow-hidden select-none shadow-[0_15px_40px_rgba(0,0,0,0.7),_inset_0_1px_1px_rgba(255,255,255,0.2)] group transition-all duration-300 hover:border-white/25"
        style={{
          backdropFilter: "blur(20px) saturate(160%)",
          WebkitBackdropFilter: "blur(20px) saturate(160%)",
        }}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        role="region"
        aria-label="Store Announcements"
      >
        {/* Subtle Silver Top & Bottom Reflection Lines */}
        <div className="absolute top-0 inset-x-8 h-[1px] bg-gradient-to-r from-transparent via-[#BFC3C8]/40 to-transparent pointer-events-none" />
        <div className="absolute bottom-0 inset-x-8 h-[1px] bg-gradient-to-r from-transparent via-[#BFC3C8]/20 to-transparent pointer-events-none" />

        {/* Marquee Track Container with Left & Right Vignettes curved to pill ends */}
        <div className="relative h-full flex items-center overflow-hidden rounded-full">
          {/* Left & Right Vignettes for smooth, cinematic entrance and exit */}
          <div className="absolute left-0 inset-y-0 w-16 sm:w-24 bg-gradient-to-r from-[#000000]/90 via-[#000000]/50 to-transparent rounded-l-full z-10 pointer-events-none" />
          <div className="absolute right-0 inset-y-0 w-16 sm:w-24 bg-gradient-to-l from-[#000000]/90 via-[#000000]/50 to-transparent rounded-r-full z-10 pointer-events-none" />

          {/* Dual-Track Infinite Marquee (100% Mathematically Seamless, Zero Jitter) */}
          <div className="flex w-max will-change-transform">
            {/* TRACK 1 */}
            <div
              className={`flex shrink-0 items-center whitespace-nowrap marquee-track ${
                isPaused ? "marquee-paused" : ""
              }`}
            >
              {trackItems.map((item, idx) => (
                <div key={`t1-${item.id}-${idx}`} className="inline-flex items-center">
                  {item.link ? (
                    <Link
                      href={item.link}
                      className="text-[10px] sm:text-[11px] uppercase tracking-[0.28em] font-sans font-medium text-[#E8E8E8] hover:text-white transition-colors duration-200"
                    >
                      {item.text}
                    </Link>
                  ) : (
                    <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.28em] font-sans font-medium text-[#E8E8E8]">
                      {item.text}
                    </span>
                  )}
                  <GlossyMetallicOrb size={6} />
                </div>
              ))}
            </div>

            {/* TRACK 2 (Exact Duplicate for Infinite Loop) */}
            <div
              className={`flex shrink-0 items-center whitespace-nowrap marquee-track ${
                isPaused ? "marquee-paused" : ""
              }`}
              aria-hidden="true"
            >
              {trackItems.map((item, idx) => (
                <div key={`t2-${item.id}-${idx}`} className="inline-flex items-center">
                  {item.link ? (
                    <Link
                      href={item.link}
                      tabIndex={-1}
                      className="text-[10px] sm:text-[11px] uppercase tracking-[0.28em] font-sans font-medium text-[#E8E8E8] hover:text-white transition-colors duration-200"
                    >
                      {item.text}
                    </Link>
                  ) : (
                    <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.28em] font-sans font-medium text-[#E8E8E8]">
                      {item.text}
                    </span>
                  )}
                  <GlossyMetallicOrb size={6} />
                </div>
              ))}
            </div>
          </div>
        </div>

        <style jsx>{`
          @keyframes luxuryMarqueeLoop {
            0% {
              transform: translateX(0%);
            }
            100% {
              transform: translateX(-100%);
            }
          }
          .marquee-track {
            animation: luxuryMarqueeLoop 42s linear infinite;
          }
          .marquee-paused {
            animation-play-state: paused !important;
          }
        `}</style>
      </section>
    </div>
  );
}
