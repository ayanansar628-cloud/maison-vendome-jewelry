"use client";

import React, { useState } from "react";
import Link from "next/link";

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
      className="inline-block shrink-0 rounded-full relative mx-5 select-none align-middle"
      style={{
        width: `${size}px`,
        height: `${size}px`,
        background:
          "radial-gradient(circle at 30% 30%, #ffffff 0%, #E8E8E8 25%, #BFC3C8 55%, #858585 80%, #000000 100%)",
        boxShadow:
          "0 0 6px rgba(191,195,200,0.8), inset -1px -1px 2px rgba(0,0,0,0.9), inset 1px 1px 2px rgba(255,255,255,0.9)",
      }}
      aria-hidden="true"
    />
  );
}

export function AnnouncementBar() {
  const [isPaused, setIsPaused] = useState(false);

  // Duplicate messages for seamless infinite looping
  const marqueeItems = [...MESSAGES, ...MESSAGES, ...MESSAGES];

  return (
    <div
      className="relative w-full h-9 bg-[#000000] border-b border-white/10 overflow-hidden select-none z-30 transition-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      role="region"
      aria-label="Store Announcements"
    >
      {/* Subtle Silver Top Reflection Line */}
      <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-[#BFC3C8]/40 to-transparent pointer-events-none" />

      {/* Marquee Track Container */}
      <div className="relative h-full flex items-center overflow-hidden">
        {/* Left & Right Vignettes for smooth entrance/exit */}
        <div className="absolute left-0 inset-y-0 w-12 bg-gradient-to-r from-[#000000] to-transparent z-10 pointer-events-none" />
        <div className="absolute right-0 inset-y-0 w-12 bg-gradient-to-l from-[#000000] to-transparent z-10 pointer-events-none" />

        <div
          className={`flex items-center whitespace-nowrap will-change-transform ${
            isPaused ? "animation-pause" : ""
          }`}
          style={{
            animation: "luxuryMarquee 38s linear infinite",
          }}
        >
          {marqueeItems.map((item, idx) => (
            <div key={`${item.id}-${idx}`} className="inline-flex items-center">
              {item.link ? (
                <Link
                  href={item.link}
                  className="text-[10px] sm:text-[11px] uppercase tracking-[0.26em] font-sans font-medium text-[#E8E8E8] hover:text-white transition-colors"
                >
                  {item.text}
                </Link>
              ) : (
                <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.26em] font-sans font-medium text-[#E8E8E8]">
                  {item.text}
                </span>
              )}
              <GlossyMetallicOrb size={6} />
            </div>
          ))}
        </div>
      </div>

      <style jsx>{`
        @keyframes luxuryMarquee {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-33.333333%);
          }
        }
        .animation-pause {
          animation-play-state: paused !important;
        }
      `}</style>
    </div>
  );
}
