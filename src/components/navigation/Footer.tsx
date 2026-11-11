"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Sparkles, ArrowRight, ShieldCheck, Check } from "lucide-react";

export function Footer() {
  const [email, setEmail] = useState("");
  const [isSubscribed, setIsSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setIsSubscribed(true);
    setTimeout(() => {
      setIsSubscribed(false);
      setEmail("");
    }, 4000);
  };

  return (
    <footer className="relative bg-[#030304] border-t border-white/10 text-white font-sans overflow-hidden">
      {/* Top Newsletter / VIP Gazette Banner */}
      <div className="border-b border-white/10 py-16 px-6 md:px-12 bg-[#060608]">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="max-w-xl text-center lg:text-left">
            <div className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.3em] text-[#BFA77A] mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Gazette de la Maison Vendôme</span>
            </div>
            <h3 className="font-serif text-2xl sm:text-3xl text-white">
              Receive Private Atelier Previews.
            </h3>
            <p className="text-xs text-white/60 mt-1 font-sans">
              Be the first to view one-of-one high jewellery creations, rare stone acquisitions, and private salon invitations.
            </p>
          </div>

          <div className="w-full lg:w-auto min-w-[320px] sm:min-w-[420px]">
            {isSubscribed ? (
              <div className="flex items-center justify-center gap-2 py-3 px-6 rounded-full bg-[#BFA77A]/15 border border-[#BFA77A] text-xs text-[#DFCCA4]">
                <Check className="w-4 h-4 text-[#BFA77A]" />
                <span>You are cordially subscribed to the Maison Gazette.</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex gap-2">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address..."
                  className="flex-1 bg-white/5 border border-white/15 rounded-full px-5 py-3 text-xs text-white placeholder-white/40 focus:border-[#BFA77A] focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-6 py-3 rounded-full bg-[#BFA77A] hover:bg-white text-black font-semibold text-xs uppercase tracking-wider transition-colors flex items-center gap-1.5 shrink-0"
                >
                  <span>Subscribe</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Main Multi-Column Footer */}
      <div className="max-w-7xl mx-auto px-6 md:px-12 py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 mb-16">
          {/* Brand Col */}
          <div className="lg:col-span-2 space-y-4">
            <Link href="/" className="inline-block group">
              <span className="font-display tracking-[0.25em] text-xl text-white group-hover:text-[#DFCCA4] transition-colors block">
                MAISON VENDÔME
              </span>
              <span className="text-[9px] uppercase tracking-[0.35em] text-[#BFA77A] block -mt-0.5">
                Haute Joaillerie Paris • 1894
              </span>
            </Link>

            <p className="text-xs text-white/60 font-sans leading-relaxed max-w-sm">
              Place Vendôme master joailliers crafting singular high jewellery
              creations with certified D-Flawless diamonds, untreated Colombian
              emeralds, and royal sapphires for over a century.
            </p>

            <div className="pt-2 flex items-center gap-4 text-white/50">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="hover:text-[#BFA77A] transition-colors"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                </svg>
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
                className="hover:text-[#BFA77A] transition-colors"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M9 8H6v4h3v12h5V12h3.642L18 8h-4V6.333C14 5.374 14.5 5 15.667 5H18V0h-3.808C10.597 0 9 1.583 9 4.615V8z"/>
                </svg>
              </a>
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                aria-label="X (Twitter)"
                className="hover:text-[#BFA77A] transition-colors"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                </svg>
              </a>
            </div>
          </div>

          {/* Shop Categories */}
          <div>
            <h4 className="text-[11px] uppercase tracking-[0.22em] text-[#BFA77A] font-semibold mb-4">
              High Jewellery
            </h4>
            <ul className="space-y-2.5 text-xs text-white/60">
              <li>
                <Link href="/shop?category=necklaces" className="hover:text-white transition-colors">
                  Necklaces & Sautoirs
                </Link>
              </li>
              <li>
                <Link href="/shop?category=rings" className="hover:text-white transition-colors">
                  Solitaire Rings
                </Link>
              </li>
              <li>
                <Link href="/shop?category=earrings" className="hover:text-white transition-colors">
                  Fine Earrings
                </Link>
              </li>
              <li>
                <Link href="/shop?category=bracelets" className="hover:text-white transition-colors">
                  Bracelets & Rivières
                </Link>
              </li>
              <li>
                <Link href="/shop?category=bangles" className="hover:text-white transition-colors">
                  Heritage Bangles
                </Link>
              </li>
              <li>
                <Link href="/shop?category=bridal" className="hover:text-white transition-colors">
                  Royal Bridal Tiaras
                </Link>
              </li>
            </ul>
          </div>

          {/* Maison & Craft */}
          <div>
            <h4 className="text-[11px] uppercase tracking-[0.22em] text-[#BFA77A] font-semibold mb-4">
              The Maison
            </h4>
            <ul className="space-y-2.5 text-xs text-white/60">
              <li>
                <Link href="/story" className="hover:text-white transition-colors">
                  Our Story & Heritage
                </Link>
              </li>
              <li>
                <Link href="/story#craftsmanship" className="hover:text-white transition-colors">
                  Atelier Savoir-Faire
                </Link>
              </li>
              <li>
                <Link href="/story#gemology" className="hover:text-white transition-colors">
                  Gemological Standards
                </Link>
              </li>
              <li>
                <Link href="/account" className="hover:text-white transition-colors">
                  L&apos;Étoile Privée VIP
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  Book Salon Appointment
                </Link>
              </li>
            </ul>
          </div>

          {/* Client Concierge & Care */}
          <div>
            <h4 className="text-[11px] uppercase tracking-[0.22em] text-[#BFA77A] font-semibold mb-4">
              Client Concierge
            </h4>
            <ul className="space-y-2.5 text-xs text-white/60">
              <li>
                <span className="block text-white font-medium">Bespoke Concierge:</span>
                <a href="tel:8810381949" className="text-[#DFCCA4] hover:text-white font-mono tracking-wider font-semibold block transition-colors">
                  8810381949
                </a>
              </li>
              <li className="pt-1">
                <span className="block text-white font-medium">Salon Address:</span>
                <span>12 Place Vendôme, Paris</span>
              </li>
              <li className="pt-1">
                <Link href="/contact" className="hover:text-white transition-colors">
                  Complimentary Shipping & Returns
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  Jewellery Care & Cleaning
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  Certificate Authentication
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar: Copyright & Payment Security */}
        <div className="pt-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-white/40">
          <p>© 1894–2026 Maison Vendôme Haute Joaillerie Paris. All Rights Reserved.</p>

          <div className="flex items-center gap-6">
            <span className="text-[11px] uppercase tracking-wider text-white/60">
              Accepted Privileges:
            </span>
            <div className="flex items-center gap-3 font-mono text-[11px] text-[#DFCCA4]">
              <span className="px-2 py-0.5 rounded border border-white/15 bg-white/5">VISA</span>
              <span className="px-2 py-0.5 rounded border border-white/15 bg-white/5">MASTERCARD</span>
              <span className="px-2 py-0.5 rounded border border-white/15 bg-white/5">AMEX CENTURION</span>
              <span className="px-2 py-0.5 rounded border border-white/15 bg-white/5">APPLE PAY</span>
              <span className="px-2 py-0.5 rounded border border-white/15 bg-white/5">BANK WIRE</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
