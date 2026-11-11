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
    id: "courier",
    text: "COMPLIMENTARY ARMORED COURIER & FULL VALUE INSURANCE ON ALL CREATIONS",
    link: "/contact",
    highlight: "COMPLIMENTARY",
  },
  {
    id: "vendome",
    text: "HAUTE JOAILLERIE ARCHIVE • HISTORIC SALON AT 12 PLACE VENDÔME, PARIS",
    link: "/story",
    highlight: "PLACE VENDÔME",
  },
  {
    id: "nouveautes",
    text: "DISCOVER NOUVEAUTÉS 2026 • RARE D-FLAWLESS DIAMONDS & MUZO EMERALDS",
    link: "/shop?category=new-arrivals",
    highlight: "NOUVEAUTÉS 2026",
  },
  {
    id: "atelier",
    text: "CENTURY-OLD ATELIER SAVOIR-FAIRE • 100% GIA CERTIFIED NATURAL GEMS",
    link: "/story",
    highlight: "GIA CERTIFIED",
  },
  {
    id: "packaging",
    text: "COMPLIMENTARY HANDMADE MOROCCO LEATHER GIFT COFFRET & ARCHIVAL POUCH",
    link: "/shop",
    highlight: "COMPLIMENTARY",
  },
  {
    id: "appointments",
    text: "PRIVATE SALON VIEWING BY CONFIDENTIAL APPOINTMENT • PARIS • LONDON • GENEVA",
    link: "/contact",
    highlight: "PRIVATE SALON",
  },
];

export function GlossyMetallicOrb({ size = 7 }: { size?: number }) {
  return (
    <span
      className="inline-block shrink-0 rounded-full relative mx-4 select-none align-middle"
      style={{
        width: `${size}px`,
        height: `${size}px`,
        background:
          "radial-gradient(circle at 30% 30%, #ffffff 0%, #f5e9d3 20%, #BFA77A 50%, #6d5b36 80%, #201b10 100%)",
        boxShadow:
          "0 0 8px rgba(191,167,122,0.6), inset -1px -1px 2px rgba(0,0,0,0.85), inset 1px 1px 2px rgba(255,255,255,0.9)",
      }}
      aria-hidden="true"
    />
  );
}

export function AnnouncementBar() {
  const [isPaused, setIsPaused] = useState(false);

  // Duplicate messages array for infinite seamless looping
  const marqueeItems = [...MESSAGES, ...MESSAGES];

  return (
    <div
      className="relative w-full bg-[#050507] border-b border-white/10 overflow-hidden select-none z-30 transition-colors"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      role="region"
      aria-label="Maison Vendôme Announcements"
    >
      {/* Subtle Metallic Top Glow Line */}
      <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-[#BFA77A]/40 to-transparent" />

      {/* Marquee Track Container */}
      <div className="relative py-2 sm:py-2.5 overflow-hidden flex items-center">
        {/* Left & Right Vignette Shadows for smooth entrance/exit */}
        <div className="absolute left-0 inset-y-0 w-12 bg-gradient-to-r from-[#050507] to-transparent z-10 pointer-events-none" />
        <div className="absolute right-0 inset-y-0 w-12 bg-gradient-to-l from-[#050507] to-transparent z-10 pointer-events-none" />

        <div
          className={`flex items-center whitespace-nowrap will-change-transform ${
            isPaused ? "animation-pause" : ""
          }`}
          style={{
            animation: "luxuryMarquee 42s linear infinite",
          }}
        >
          {marqueeItems.map((item, idx) => (
            <div key={`${item.id}-${idx}`} className="inline-flex items-center">
              {item.link ? (
                <Link
                  href={item.link}
                  className="inline-flex items-center text-[10px] sm:text-[11px] font-sans uppercase tracking-[0.22em] sm:tracking-[0.26em] text-white/80 hover:text-[#DFCCA4] transition-colors"
                >
                  <span>{item.text}</span>
                </Link>
              ) : (
                <span className="inline-flex items-center text-[10px] sm:text-[11px] font-sans uppercase tracking-[0.22em] sm:tracking-[0.26em] text-white/80">
                  {item.text}
                </span>
              )}
              <GlossyMetallicOrb size={7} />
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Hairline */}
      <div className="absolute bottom-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-white/10 to-transparent" />

      <style jsx>{`
        @keyframes luxuryMarquee {
          0% {
            transform: translate3d(0, 0, 0);
          }
          100% {
            transform: translate3d(-50%, 0, 0);
          }
        }
        .animation-pause {
          animation-play-state: paused !important;
        }
        @media (prefers-reduced-motion: reduce) {
          div {
            animation-duration: 90s !important;
          }
        }
      `}</style>
    </div>
  );
}
