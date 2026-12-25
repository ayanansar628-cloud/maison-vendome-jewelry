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
      { label: "Help & Support: +91 8829015069", href: "tel:+918829015069" },
      { label: "WhatsApp Support (8829015069)", href: "https://wa.me/918829015069" },
      { label: "Instagram (@bruin.co.in)", href: "https://www.instagram.com/bruin.co.in?dmpr=amh4ZDlmb3VrdG91" },
      { label: "Public Contact Details", href: "/contact" },
      { label: "support@bruin.co.in", href: "/contact" },
    ],
  },
  {
    title: "Order support",
    links: [
      { label: "Track Order", href: "/track-order" },
      { label: "Client Account", href: "/account" },
      { label: "Shipping & Delivery Policy", href: "/shipping-and-delivery-policy" },
      { label: "Refund & Cancellation", href: "/refund-and-cancellation-policy" },
    ],
  },
  {
    title: "About us",
    links: [
      { label: "Our Story", href: "/story" },
      { label: "Shop All Drops", href: "/shop" },
      { label: "Contact Support", href: "/contact" },
    ],
  },
  {
    title: "Policies",
    links: [
      { label: "Terms and Conditions", href: "/terms-and-conditions" },
      { label: "Refund & Cancellation Policy", href: "/refund-and-cancellation-policy" },
      { label: "Shipping & Delivery Policy", href: "/shipping-and-delivery-policy" },
      { label: "Privacy Policy", href: "/privacy-policy" },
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
        {/* Centered Brand Emblem Logo */}
        <div className="flex flex-col items-center justify-center pb-8 border-b border-white/10 text-center">
          <Link href="/" className="flex flex-col items-center group">
            <img
              src="/images/bruin-logo.png"
              alt="BRUIN — Ice Out The Ordinary"
              className="h-16 sm:h-20 w-auto object-contain rounded-xl mix-blend-lighten mb-2 group-hover:scale-105 transition-transform"
            />
            <span className="text-[9px] uppercase tracking-[0.3em] text-[#BFC3C8] mt-0.5">
              Stylish &amp; Affordable Artificial Jewellery • bruin.co.in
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
                    {sec.links.map((link) => {
                      const isExternal = link.href.startsWith("http");
                      return (
                        <li key={link.label}>
                          {isExternal ? (
                            <a
                              href={link.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs text-white/60 hover:text-white transition-colors"
                            >
                              {link.label}
                            </a>
                          ) : (
                            <Link
                              href={link.href}
                              className="text-xs text-white/60 hover:text-white transition-colors"
                            >
                              {link.label}
                            </Link>
                          )}
                        </li>
                      );
                    })}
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
                {sec.links.map((link) => {
                  const isExternal = link.href.startsWith("http");
                  return (
                    <li key={link.label}>
                      {isExternal ? (
                        <a
                          href={link.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-white/60 hover:text-white transition-colors"
                        >
                          {link.label}
                        </a>
                      ) : (
                        <Link
                          href={link.href}
                          className="text-xs text-white/60 hover:text-white transition-colors"
                        >
                          {link.label}
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>

        {/* Copyright & Certified Note */}
        <div className="pt-6 sm:pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between text-[11px] text-white/40 gap-3 text-center sm:text-left">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 sm:gap-3">
            <span>© 2026 BRUIN. All Rights Reserved.</span>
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
            BRUIN • Budget-Friendly Fashion Jewellery (₹99–₹499) • Pan-India Delivery
          </span>
        </div>
      </div>
    </footer>
  );
}

