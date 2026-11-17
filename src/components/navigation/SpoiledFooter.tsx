"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Plus, Minus } from "lucide-react";

interface FooterSection {
  title: string;
  links: { label: string; href: string }[];
}

const SECTIONS: FooterSection[] = [
  {
    title: "Connect with us",
    links: [
      { label: "Instagram", href: "https://instagram.com" },
      { label: "WhatsApp Concierge", href: "https://wa.me" },
      { label: "Book a Salon Viewing", href: "/contact" },
      { label: "12 Place Vendôme, Paris", href: "/contact" },
    ],
  },
  {
    title: "Order support",
    links: [
      { label: "Track Armored Delivery", href: "/track-order" },
      { label: "Client Account", href: "/account" },
      { label: "Complimentary Resizing", href: "/contact" },
      { label: "Insured Shipping & Returns", href: "/contact" },
    ],
  },
  {
    title: "About us",
    links: [
      { label: "Maison Heritage 1894", href: "/story" },
      { label: "Atelier Savoir-Faire", href: "/story#craftsmanship" },
      { label: "Ethical Gemstone Sourcing", href: "/story#ethical" },
    ],
  },
  {
    title: "Policies",
    links: [
      { label: "Terms of Service", href: "/contact" },
      { label: "Privacy Policy", href: "/contact" },
      { label: "Lifetime Guarantee", href: "/story" },
      { label: "Armored Courier Insurance", href: "/contact" },
    ],
  },
];

export function SpoiledFooter() {
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({});

  const toggleSection = (title: string) => {
    setOpenSections((prev) => ({
      ...prev,
      [title]: !prev[title],
    }));
  };

  return (
    <footer className="w-full bg-[#000000] px-3 sm:px-6 md:px-8 pb-6 sm:pb-8 pt-8 select-none">
      <div className="max-w-7xl mx-auto rounded-3xl sm:rounded-[36px] bg-[#0e0e12] border border-white/10 p-6 sm:p-12">
        {/* Centered Brand Emblem Logo (Spoiled Duckie Footer Emblem) */}
        <div className="flex flex-col items-center justify-center pb-8 border-b border-white/10 text-center">
          <Link href="/" className="flex flex-col items-center group">
            <div className="w-12 h-12 rounded-full bg-white/5 border border-white/15 flex items-center justify-center mb-2 shadow-[0_0_20px_rgba(255,255,255,0.15)] group-hover:scale-105 transition-transform">
              <span className="font-display text-sm tracking-widest font-bold text-white">M·V</span>
            </div>
            <span className="font-display tracking-[0.3em] text-base sm:text-lg font-medium text-white">
              MAISON VENDÔME
            </span>
            <span className="text-[9px] uppercase tracking-[0.3em] text-[#BFC3C8] mt-0.5">
              Place Vendôme Paris • Haute Joaillerie
            </span>
          </Link>
        </div>

        {/* Mobile Accordion View (< md) */}
        <div className="block md:hidden divide-y divide-white/10 py-4">
          {SECTIONS.map((sec) => {
            const isOpen = Boolean(openSections[sec.title]);
            return (
              <div key={sec.title} className="py-3.5">
                <button
                  onClick={() => toggleSection(sec.title)}
                  className="w-full flex items-center justify-between text-left text-xs uppercase tracking-wider font-semibold text-white cursor-pointer"
                >
                  <span>{sec.title}</span>
                  {isOpen ? <Minus className="w-3.5 h-3.5 text-white/60" /> : <Plus className="w-3.5 h-3.5 text-white/60" />}
                </button>
                {isOpen && (
                  <ul className="mt-3 space-y-2 pl-1">
                    {sec.links.map((link) => (
                      <li key={link.label}>
                        <Link
                          href={link.href}
                          className="text-xs text-white/60 hover:text-white transition-colors"
                        >
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>

        {/* Desktop 4-Column View (>= md) */}
        <div className="hidden md:grid grid-cols-4 gap-8 py-10">
          {SECTIONS.map((sec) => (
            <div key={sec.title} className="space-y-4">
              <h4 className="text-xs uppercase tracking-[0.2em] font-semibold text-white">
                {sec.title}
              </h4>
              <ul className="space-y-2.5">
                {sec.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-xs text-white/60 hover:text-white transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Copyright & Certified Note */}
        <div className="pt-6 sm:pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between text-[11px] text-white/40 gap-3 text-center sm:text-left">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 sm:gap-3">
            <span>© 2026 Maison Vendôme Paris. All Rights Reserved.</span>
            <span className="text-white/20">•</span>
            <span>
              Created by{" "}
              <a
                href="https://codeorbit.cloud"
                target="_blank"
                rel="noopener noreferrer"
                className="text-white/80 hover:text-white underline underline-offset-2 transition-colors font-medium"
              >
                codeorbit.cloud
              </a>
            </span>
          </div>
          <span className="font-mono text-[10px] text-white/30">
            Certified Haute Joaillerie • Platinum 950 • D-Flawless Natural Diamonds
          </span>
        </div>
      </div>
    </footer>
  );
}

