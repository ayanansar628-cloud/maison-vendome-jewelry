"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { ArrowRight, Check, ChevronDown } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export function Footer() {
  const [email, setEmail] = useState("");
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [openMobileAccordion, setOpenMobileAccordion] = useState<string | null>(null);

  const toggleMobileAccordion = (id: string) => {
    setOpenMobileAccordion((prev) => (prev === id ? null : id));
  };

  const footerRef = useRef<HTMLElement>(null);
  const newsletterRef = useRef<HTMLDivElement>(null);
  const columnsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const ctx = gsap.context(() => {
      // 1. Newsletter scrub entrance
      if (newsletterRef.current) {
        gsap.fromTo(
          newsletterRef.current,
          { y: 40, opacity: 0.2 },
          {
            y: 0,
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: newsletterRef.current,
              start: "top 90%",
              end: "top 60%",
              scrub: 0.8,
            },
          }
        );
      }

      // 2. Columns scrub entrance
      if (columnsRef.current) {
        const cols = columnsRef.current.children;
        gsap.fromTo(
          cols,
          { y: 35, opacity: 0.2 },
          {
            y: 0,
            opacity: 1,
            stagger: 0.06,
            ease: "none",
            scrollTrigger: {
              trigger: columnsRef.current,
              start: "top 90%",
              end: "top 65%",
              scrub: 0.8,
            },
          }
        );
      }
    }, footerRef);

    return () => ctx.revert();
  }, []);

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
    <footer ref={footerRef} className="relative bg-[#030304] border-t border-white/10 text-white font-sans overflow-hidden">
      {/* Top Newsletter / VIP Gazette Banner (Scrubbed on Scroll) */}
      <div ref={newsletterRef} className="border-b border-white/10 py-16 px-6 md:px-12 bg-[#060608] will-change-transform">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="max-w-xl text-center lg:text-left">
            <div className="inline-flex items-center text-[10px] uppercase tracking-[0.3em] text-[#BFC3C8] mb-2">
              <span>Gazette de la Maison Vendôme</span>
            </div>
            <h3 className="font-serif text-2xl sm:text-3xl text-white">
              Receive Private Atelier Previews.
            </h3>
            <p className="text-xs text-white/60 mt-1 font-sans">
              Be the first to view one-of-one high jewellery creations, rare stone acquisitions, and private salon invitations.
            </p>
          </div>

          <div className="w-full lg:w-auto sm:min-w-[420px]">
            {isSubscribed ? (
              <div className="flex items-center justify-center gap-2 py-3 px-6 rounded-full bg-[#BFC3C8]/15 border border-[#BFC3C8] text-xs text-[#E8E8E8]">
                <Check className="w-4 h-4 text-[#BFC3C8]" />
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
                  className="flex-1 bg-white/5 border border-white/15 rounded-full px-5 py-3 text-xs text-white placeholder-white/40 focus:border-[#BFC3C8] focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-6 py-3 rounded-full bg-[#BFC3C8] hover:bg-white text-black font-semibold text-xs uppercase tracking-wider transition-colors flex items-center gap-1.5 shrink-0 active:scale-95 cursor-pointer"
                >
                  <span>Subscribe</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Main Multi-Column Footer (Scrubbed on Scroll) */}
      <div className="max-w-7xl mx-auto px-6 md:px-12 py-20">
        <div ref={columnsRef} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 mb-16 will-change-transform">
          {/* Brand Col */}
          <div className="lg:col-span-2 space-y-4">
            <Link href="/" className="inline-block group">
              <span className="font-display tracking-[0.25em] text-xl text-white group-hover:text-[#E8E8E8] transition-colors block">
                MAISON VENDÔME
              </span>
              <span className="text-[9px] uppercase tracking-[0.35em] text-[#BFC3C8] block -mt-0.5">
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
                className="hover:text-[#BFC3C8] transition-colors"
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
                className="hover:text-[#BFC3C8] transition-colors"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M9 8H6v4h3v12h5V12h3.642L18 8h-4V6.333C14 5.374 14.5 5 15.667 5H18V0h-3.808C10.597 0 9 1.583 9 4.615V8z"/>
                </svg>
              </a>
            </div>
          </div>

          {/* Mobile Collapsible Accordions (< md) */}
          <div className="block md:hidden space-y-2 -mt-4">
            {/* Accordion 1: High Jewellery */}
            <div className="border-b border-white/10 pb-3">
              <button
                onClick={() => toggleMobileAccordion("jewellery")}
                className="w-full py-2.5 flex items-center justify-between text-left text-xs uppercase tracking-[0.22em] text-[#BFC3C8] font-semibold cursor-pointer"
              >
                <span>High Jewellery</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-200 ${
                    openMobileAccordion === "jewellery" ? "rotate-180 text-white" : "text-white/40"
                  }`}
                />
              </button>
              {openMobileAccordion === "jewellery" && (
                <ul className="pt-2 pb-1 space-y-2.5 text-xs text-white/70 pl-2 animate-in fade-in duration-200">
                  <li>
                    <Link href="/shop?category=rings" prefetch={true} className="hover:text-white block py-1">
                      Rings
                    </Link>
                  </li>
                  <li>
                    <Link href="/shop?category=pendents-chains" prefetch={true} className="hover:text-white block py-1">
                      Pendents & Chains
                    </Link>
                  </li>
                  <li>
                    <Link href="/shop?category=earphones" prefetch={true} className="hover:text-white block py-1">
                      Earphones
                    </Link>
                  </li>
                  <li>
                    <Link href="/shop?category=bracelet" prefetch={true} className="hover:text-white block py-1">
                      Bracelet
                    </Link>
                  </li>
                  <li>
                    <Link href="/shop?category=ear-accessories" prefetch={true} className="hover:text-white block py-1">
                      Ear accessories
                    </Link>
                  </li>
                  <li>
                    <Link href="/shop?category=caps" prefetch={true} className="hover:text-white block py-1">
                      Caps
                    </Link>
                  </li>
                  <li>
                    <Link href="/shop?category=belts" prefetch={true} className="hover:text-white block py-1">
                      Belts
                    </Link>
                  </li>
                  <li>
                    <Link href="/shop?category=keychains" prefetch={true} className="hover:text-white block py-1">
                      Keychains
                    </Link>
                  </li>
                  <li>
                    <Link href="/shop?category=exclusive" prefetch={true} className="hover:text-white block py-1">
                      Exclusive
                    </Link>
                  </li>
                  <li>
                    <Link href="/shop" prefetch={true} className="hover:text-white block py-1">
                      All Collections
                    </Link>
                  </li>
                </ul>
              )}
            </div>

            {/* Accordion 2: The Maison */}
            <div className="border-b border-white/10 pb-3">
              <button
                onClick={() => toggleMobileAccordion("maison")}
                className="w-full py-2.5 flex items-center justify-between text-left text-xs uppercase tracking-[0.22em] text-[#BFC3C8] font-semibold cursor-pointer"
              >
                <span>The Maison</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-200 ${
                    openMobileAccordion === "maison" ? "rotate-180 text-white" : "text-white/40"
                  }`}
                />
              </button>
              {openMobileAccordion === "maison" && (
                <ul className="pt-2 pb-1 space-y-2.5 text-xs text-white/70 pl-2 animate-in fade-in duration-200">
                  <li>
                    <Link href="/story" prefetch={true} className="hover:text-white block py-1">
                      Atelier Heritage 1894
                    </Link>
                  </li>
                  <li>
                    <Link href="/story#craftsmanship" prefetch={true} className="hover:text-white block py-1">
                      The Art of Savoir-Faire
                    </Link>
                  </li>
                  <li>
                    <Link href="/story#ethical" prefetch={true} className="hover:text-white block py-1">
                      Ethical Gemstone Sourcing
                    </Link>
                  </li>
                  <li>
                    <Link href="/contact" prefetch={true} className="hover:text-white block py-1">
                      Place Vendôme Flagship
                    </Link>
                  </li>
                  <li>
                    <Link href="/account" prefetch={true} className="hover:text-white block py-1">
                      Client Account / Sign In
                    </Link>
                  </li>
                </ul>
              )}
            </div>

            {/* Accordion 3: Client Service */}
            <div className="border-b border-white/10 pb-3">
              <button
                onClick={() => toggleMobileAccordion("service")}
                className="w-full py-2.5 flex items-center justify-between text-left text-xs uppercase tracking-[0.22em] text-[#BFC3C8] font-semibold cursor-pointer"
              >
                <span>Client Service</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-200 ${
                    openMobileAccordion === "service" ? "rotate-180 text-white" : "text-white/40"
                  }`}
                />
              </button>
              {openMobileAccordion === "service" && (
                <ul className="pt-2 pb-1 space-y-2.5 text-xs text-white/70 pl-2 animate-in fade-in duration-200">
                  <li>
                    <Link href="/contact" prefetch={true} className="hover:text-white block py-1">
                      Book Salon Appointment
                    </Link>
                  </li>
                  <li>
                    <Link href="/contact" prefetch={true} className="hover:text-white block py-1">
                      Bespoke Commissions
                    </Link>
                  </li>
                  <li>
                    <Link href="/contact" prefetch={true} className="hover:text-white block py-1">
                      Shipping and Returns
                    </Link>
                  </li>
                  <li>
                    <Link href="/contact" prefetch={true} className="hover:text-white block py-1">
                      Privacy Policy
                    </Link>
                  </li>
                  <li>
                    <Link href="/contact" prefetch={true} className="hover:text-white block py-1">
                      Terms and Conditions
                    </Link>
                  </li>
                </ul>
              )}
            </div>
          </div>

          {/* Shop Categories (Desktop >= md) */}
          <div className="hidden md:block">
            <h4 className="text-[11px] uppercase tracking-[0.22em] text-[#BFC3C8] font-semibold mb-4">
              Categories
            </h4>
            <ul className="space-y-2.5 text-xs text-white/60">
              <li>
                <Link href="/shop?category=rings" prefetch={true} className="hover:text-white transition-colors">
                  Rings
                </Link>
              </li>
              <li>
                <Link href="/shop?category=pendents-chains" prefetch={true} className="hover:text-white transition-colors">
                  Pendents & Chains
                </Link>
              </li>
              <li>
                <Link href="/shop?category=earphones" prefetch={true} className="hover:text-white transition-colors">
                  Earphones
                </Link>
              </li>
              <li>
                <Link href="/shop?category=bracelet" prefetch={true} className="hover:text-white transition-colors">
                  Bracelet
                </Link>
              </li>
              <li>
                <Link href="/shop?category=ear-accessories" prefetch={true} className="hover:text-white transition-colors">
                  Ear accessories
                </Link>
              </li>
              <li>
                <Link href="/shop?category=caps" prefetch={true} className="hover:text-white transition-colors">
                  Caps
                </Link>
              </li>
              <li>
                <Link href="/shop?category=belts" prefetch={true} className="hover:text-white transition-colors">
                  Belts
                </Link>
              </li>
              <li>
                <Link href="/shop?category=keychains" prefetch={true} className="hover:text-white transition-colors">
                  Keychains
                </Link>
              </li>
              <li>
                <Link href="/shop?category=exclusive" prefetch={true} className="hover:text-white transition-colors">
                  Exclusive
                </Link>
              </li>
              <li>
                <Link href="/shop" prefetch={true} className="hover:text-white transition-colors">
                  All Collections
                </Link>
              </li>
            </ul>
          </div>

          {/* The Maison (Desktop >= md) */}
          <div className="hidden md:block">
            <h4 className="text-[11px] uppercase tracking-[0.22em] text-[#BFC3C8] font-semibold mb-4">
              The Maison
            </h4>
            <ul className="space-y-2.5 text-xs text-white/60">
              <li>
                <Link href="/story" prefetch={true} className="hover:text-white transition-colors">
                  Atelier Heritage 1894
                </Link>
              </li>
              <li>
                <Link href="/story#craftsmanship" prefetch={true} className="hover:text-white transition-colors">
                  The Art of Savoir-Faire
                </Link>
              </li>
              <li>
                <Link href="/story#ethical" prefetch={true} className="hover:text-white transition-colors">
                  Ethical Gemstone Sourcing
                </Link>
              </li>
              <li>
                <Link href="/contact" prefetch={true} className="hover:text-white transition-colors">
                  Place Vendôme Flagship
                </Link>
              </li>
              <li>
                <Link href="/account" prefetch={true} className="hover:text-white transition-colors">
                  Client Account / Sign In
                </Link>
              </li>
            </ul>
          </div>

          {/* Concierge & Client Service (Desktop >= md) */}
          <div className="hidden md:block">
            <h4 className="text-[11px] uppercase tracking-[0.22em] text-[#BFC3C8] font-semibold mb-4">
              Client Service
            </h4>
            <ul className="space-y-2.5 text-xs text-white/60">
              <li>
                <Link href="/contact" prefetch={true} className="hover:text-white transition-colors">
                  Book Salon Appointment
                </Link>
              </li>
              <li>
                <Link href="/contact" prefetch={true} className="hover:text-white transition-colors">
                  Bespoke Commissions
                </Link>
              </li>
              <li>
                <Link href="/contact" prefetch={true} className="hover:text-white transition-colors">
                  Shipping and Returns
                </Link>
              </li>
              <li>
                <Link href="/contact" prefetch={true} className="hover:text-white transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/contact" prefetch={true} className="hover:text-white transition-colors">
                  Terms and Conditions
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar: Copyright & Payment Security */}
        <div className="pt-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-white/40">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
            <p>© 1894–2026 Maison Vendôme Haute Joaillerie Paris. All Rights Reserved.</p>
            <span className="hidden md:inline text-white/20">•</span>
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

          <div className="flex items-center gap-6">
            <span className="text-[11px] uppercase tracking-wider text-white/60">
              Accepted Privileges:
            </span>
            <div className="flex items-center gap-3 font-mono text-[11px] text-[#E8E8E8]">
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
