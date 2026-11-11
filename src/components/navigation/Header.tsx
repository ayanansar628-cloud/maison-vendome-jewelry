"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Search,
  ShoppingBag,
  Heart,
  User,
  Menu,
  X,
  ChevronDown,
  ArrowRight,
  Globe,
  Phone,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { useCurrency } from "@/context/CurrencyContext";
import { SearchModal } from "./SearchModal";
import { CATEGORIES } from "@/data/categories";
import { Currency } from "@/types";

export function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMegaMenuOpen, setIsMegaMenuOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isCurrencyDropdownOpen, setIsCurrencyDropdownOpen] = useState(false);

  const { itemCount, openCart } = useCart();
  const { wishlistCount } = useWishlist();
  const { currency, setCurrency } = useCurrency();

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 40) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const currencies: Currency[] = ["USD", "EUR", "GBP", "JPY"];

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-500 ${
          isScrolled
            ? "bg-[#050505]/95 backdrop-blur-xl border-b border-white/10 py-4 shadow-[0_10px_30px_rgba(0,0,0,0.8)]"
            : "bg-gradient-to-b from-black/80 via-black/30 to-transparent py-6"
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 md:px-12 flex items-center justify-between">
          {/* Left: Brand Identity */}
          <div className="flex items-center gap-8">
            <Link href="/" className="group flex flex-col items-start">
              <div className="flex items-center gap-2">
                <span className="font-display tracking-[0.28em] text-lg md:text-xl font-medium text-white group-hover:text-[#DFCCA4] transition-colors">
                  MAISON VENDÔME
                </span>
              </div>
              <span className="text-[9px] uppercase tracking-[0.35em] text-[#BFA77A] font-sans -mt-0.5">
                Haute Joaillerie Paris
              </span>
            </Link>
          </div>

          {/* Center: Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-8 text-[12px] uppercase tracking-[0.22em] font-sans font-medium text-white/80">
            <Link
              href="/"
              className="hover:text-[#DFCCA4] transition-colors py-2 relative group"
            >
              Home
              <span className="absolute bottom-0 left-0 w-0 h-[1px] bg-[#BFA77A] transition-all duration-300 group-hover:w-full" />
            </Link>

            {/* Collections Mega Menu Trigger */}
            <div
              className="relative"
              onMouseEnter={() => setIsMegaMenuOpen(true)}
              onMouseLeave={() => setIsMegaMenuOpen(false)}
            >
              <button
                className="flex items-center gap-1.5 hover:text-[#DFCCA4] transition-colors py-2 group cursor-pointer"
                aria-expanded={isMegaMenuOpen}
              >
                <span>Collections</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-300 ${
                    isMegaMenuOpen ? "rotate-180 text-[#BFA77A]" : "text-white/50"
                  }`}
                />
                <span className="absolute bottom-0 left-0 w-0 h-[1px] bg-[#BFA77A] transition-all duration-300 group-hover:w-full" />
              </button>

              {/* Mega Menu Dropdown */}
              <div
                className={`absolute top-full left-1/2 -translate-x-1/2 w-[90vw] max-w-5xl bg-[#09090b]/98 border border-white/10 backdrop-blur-2xl p-8 rounded-xl shadow-[0_25px_50px_rgba(0,0,0,0.95)] transition-all duration-300 origin-top ${
                  isMegaMenuOpen
                    ? "opacity-100 scale-100 pointer-events-auto"
                    : "opacity-0 scale-95 pointer-events-none"
                }`}
              >
                <div className="grid grid-cols-4 gap-8">
                  {/* Column 1: Featured Categories */}
                  <div>
                    <h4 className="text-[10px] uppercase tracking-[0.25em] text-[#BFA77A] font-medium border-b border-white/10 pb-2 mb-4">
                      High Jewellery
                    </h4>
                    <ul className="space-y-3 font-normal normal-case text-sm text-white/70">
                      <li>
                        <Link
                          href="/shop?category=necklaces"
                          className="hover:text-white hover:translate-x-1 inline-block transition-transform duration-200"
                        >
                          Necklaces & Sautoirs
                        </Link>
                      </li>
                      <li>
                        <Link
                          href="/shop?category=rings"
                          className="hover:text-white hover:translate-x-1 inline-block transition-transform duration-200"
                        >
                          Solitaire & Diamond Rings
                        </Link>
                      </li>
                      <li>
                        <Link
                          href="/shop?category=earrings"
                          className="hover:text-white hover:translate-x-1 inline-block transition-transform duration-200"
                        >
                          Fine Earrings & Drops
                        </Link>
                      </li>
                      <li>
                        <Link
                          href="/shop?category=bracelets"
                          className="hover:text-white hover:translate-x-1 inline-block transition-transform duration-200"
                        >
                          Bracelets & Rivières
                        </Link>
                      </li>
                      <li>
                        <Link
                          href="/shop?category=bangles"
                          className="hover:text-white hover:translate-x-1 inline-block transition-transform duration-200"
                        >
                          Heritage Bangles
                        </Link>
                      </li>
                    </ul>
                  </div>

                  {/* Column 2: Exclusive Collections */}
                  <div>
                    <h4 className="text-[10px] uppercase tracking-[0.25em] text-[#BFA77A] font-medium border-b border-white/10 pb-2 mb-4">
                      Thematic Edits
                    </h4>
                    <ul className="space-y-3 font-normal normal-case text-sm text-white/70">
                      <li>
                        <Link
                          href="/shop?category=bridal"
                          className="hover:text-white hover:translate-x-1 inline-block transition-transform duration-200 text-[#DFCCA4]"
                        >
                          Royal Bridal & Tiaras
                        </Link>
                      </li>
                      <li>
                        <Link
                          href="/shop?category=diamonds"
                          className="hover:text-white hover:translate-x-1 inline-block transition-transform duration-200"
                        >
                          D-Flawless Diamond Edit
                        </Link>
                      </li>
                      <li>
                        <Link
                          href="/shop?category=gold"
                          className="hover:text-white hover:translate-x-1 inline-block transition-transform duration-200"
                        >
                          18K Sculptural Gold
                        </Link>
                      </li>
                      <li>
                        <Link
                          href="/shop?category=new-arrivals"
                          className="hover:text-white hover:translate-x-1 inline-block transition-transform duration-200"
                        >
                          Atelier New Arrivals 2026
                        </Link>
                      </li>
                    </ul>
                  </div>

                  {/* Column 3 & 4: Visual Highlights */}
                  <div className="col-span-2 grid grid-cols-2 gap-4">
                    <Link
                      href="/shop?category=diamonds"
                      className="group/card relative rounded-lg overflow-hidden border border-white/10 aspect-4/3 flex flex-col justify-end p-4"
                    >
                      <Image
                        src="/images/collections/cat-diamonds.jpg"
                        alt="Diamond Collection"
                        fill
                        className="object-cover group-hover/card:scale-105 transition-transform duration-700"
                        sizes="250px"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
                      <div className="relative z-1">
                        <span className="text-[9px] uppercase tracking-widest text-[#BFA77A]">
                          Signature Edit
                        </span>
                        <p className="font-serif text-base text-white">
                          Pure Flawless Diamonds
                        </p>
                      </div>
                    </Link>

                    <Link
                      href="/story"
                      className="group/card relative rounded-lg overflow-hidden border border-white/10 aspect-4/3 flex flex-col justify-end p-4"
                    >
                      <Image
                        src="/images/atelier/stage-setting.jpg"
                        alt="Atelier Savoir-Faire"
                        fill
                        className="object-cover group-hover/card:scale-105 transition-transform duration-700"
                        sizes="250px"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
                      <div className="relative z-1">
                        <span className="text-[9px] uppercase tracking-widest text-[#BFA77A]">
                          Place Vendôme
                        </span>
                        <p className="font-serif text-base text-white">
                          Atelier Craftsmanship
                        </p>
                      </div>
                    </Link>
                  </div>
                </div>

                {/* Bottom Bar */}
                <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between text-xs">
                  <span className="text-white/50 font-normal normal-case">
                    Complimentary White Glove Courier & Private Viewing Appointment
                  </span>
                  <Link
                    href="/shop"
                    className="text-[#BFA77A] hover:text-white flex items-center gap-1.5 transition-colors uppercase tracking-wider text-[11px] font-medium"
                  >
                    Explore Complete Archive <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>

            <Link
              href="/shop"
              className="hover:text-[#DFCCA4] transition-colors py-2 relative group"
            >
              Jewellery
              <span className="absolute bottom-0 left-0 w-0 h-[1px] bg-[#BFA77A] transition-all duration-300 group-hover:w-full" />
            </Link>

            <Link
              href="/story"
              className="hover:text-[#DFCCA4] transition-colors py-2 relative group"
            >
              Our Story
              <span className="absolute bottom-0 left-0 w-0 h-[1px] bg-[#BFA77A] transition-all duration-300 group-hover:w-full" />
            </Link>

            <Link
              href="/contact"
              className="hover:text-[#DFCCA4] transition-colors py-2 relative group"
            >
              Contact
              <span className="absolute bottom-0 left-0 w-0 h-[1px] bg-[#BFA77A] transition-all duration-300 group-hover:w-full" />
            </Link>
          </nav>

          {/* Right: Actions */}
          <div className="flex items-center gap-3 sm:gap-4 md:gap-6">
            {/* Desktop Direct Phone Contact */}
            <a
              href="tel:8810381949"
              className="hidden xl:flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[#BFA77A]/40 bg-[#BFA77A]/10 hover:bg-[#BFA77A]/20 hover:border-[#BFA77A] text-white transition-all text-xs font-mono tracking-wider"
              aria-label="Direct Concierge Telephone"
            >
              <Phone className="w-3.5 h-3.5 text-[#BFA77A]" />
              <span className="font-semibold text-[#DFCCA4]">8810381949</span>
            </a>

            {/* Mobile Contact Action */}
            <a
              href="tel:8810381949"
              className="flex lg:hidden items-center gap-1 px-2.5 py-1 rounded-full border border-[#BFA77A]/40 bg-[#BFA77A]/10 text-white text-[11px] font-mono tracking-wide"
              aria-label="Call Concierge"
            >
              <Phone className="w-3 h-3 text-[#BFA77A]" />
              <span className="text-[#DFCCA4] font-medium">8810381949</span>
            </a>
            {/* Currency Selector */}
            <div className="relative hidden md:block">
              <button
                onClick={() => setIsCurrencyDropdownOpen(!isCurrencyDropdownOpen)}
                className="flex items-center gap-1.5 text-xs font-sans text-white/70 hover:text-white transition-colors"
                aria-label="Select currency"
              >
                <Globe className="w-3.5 h-3.5 text-[#BFA77A]" />
                <span className="font-medium tracking-wider">{currency}</span>
                <ChevronDown className="w-3 h-3 text-white/40" />
              </button>

              {isCurrencyDropdownOpen && (
                <div className="absolute right-0 top-full mt-2 w-28 bg-[#0e0e12] border border-white/10 rounded-lg shadow-2xl py-1 z-50">
                  {currencies.map((c) => (
                    <button
                      key={c}
                      onClick={() => {
                        setCurrency(c);
                        setIsCurrencyDropdownOpen(false);
                      }}
                      className={`w-full text-left px-3 py-1.5 text-xs hover:bg-white/10 transition-colors flex items-center justify-between ${
                        currency === c ? "text-[#BFA77A] font-semibold" : "text-white/70"
                      }`}
                    >
                      <span>{c}</span>
                      {currency === c && <span className="w-1.5 h-1.5 rounded-full bg-[#BFA77A]" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Search Toggle */}
            <button
              onClick={() => setIsSearchOpen(true)}
              aria-label="Search high jewellery"
              className="p-1.5 text-white/80 hover:text-[#DFCCA4] transition-colors cursor-pointer"
            >
              <Search className="w-4 h-4 md:w-5 md:h-5" />
            </button>

            {/* Customer Account */}
            <Link
              href="/account"
              aria-label="Client Account"
              className="p-1.5 text-white/80 hover:text-[#DFCCA4] transition-colors hidden sm:block"
            >
              <User className="w-4 h-4 md:w-5 md:h-5" />
            </Link>

            {/* Wishlist */}
            <Link
              href="/account#wishlist"
              aria-label="Wishlist"
              className="relative p-1.5 text-white/80 hover:text-[#DFCCA4] transition-colors"
            >
              <Heart className="w-4 h-4 md:w-5 md:h-5" />
              {wishlistCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#BFA77A] text-black text-[10px] font-bold flex items-center justify-center">
                  {wishlistCount}
                </span>
              )}
            </Link>

            {/* Shopping Bag */}
            <button
              onClick={openCart}
              aria-label="Shopping Bag"
              className="relative p-1.5 text-white/80 hover:text-[#DFCCA4] transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4 md:w-5 md:h-5" />
              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#BFA77A] text-black text-[10px] font-bold flex items-center justify-center animate-pulse">
                  {itemCount}
                </span>
              )}
            </button>

            {/* Mobile Menu Hamburger */}
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-1.5 text-white/80 hover:text-white"
            >
              <Menu className="w-6 h-6" />
            </button>
          </div>
        </div>
      </header>

      {/* Full-Screen Mobile Drawer */}
      <div
        className={`fixed inset-0 z-50 bg-[#050505] transition-transform duration-500 lg:hidden flex flex-col ${
          isMobileMenuOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-6 py-6 border-b border-white/10">
          <div>
            <span className="font-display tracking-[0.25em] text-base text-white block">
              MAISON VENDÔME
            </span>
            <span className="text-[8px] uppercase tracking-[0.3em] text-[#BFA77A]">
              Haute Joaillerie Paris
            </span>
          </div>
          <button
            onClick={() => setIsMobileMenuOpen(false)}
            aria-label="Close menu"
            className="p-2 text-white/70 hover:text-white"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-8 space-y-6">
          <div className="space-y-4">
            <Link
              href="/"
              onClick={() => setIsMobileMenuOpen(false)}
              className="block font-serif text-2xl text-white hover:text-[#DFCCA4]"
            >
              Home
            </Link>
            <Link
              href="/shop"
              onClick={() => setIsMobileMenuOpen(false)}
              className="block font-serif text-2xl text-white hover:text-[#DFCCA4]"
            >
              High Jewellery Collections
            </Link>
            <Link
              href="/story"
              onClick={() => setIsMobileMenuOpen(false)}
              className="block font-serif text-2xl text-white hover:text-[#DFCCA4]"
            >
              Our Story & Atelier
            </Link>
            <Link
              href="/account"
              onClick={() => setIsMobileMenuOpen(false)}
              className="block font-serif text-2xl text-white hover:text-[#DFCCA4]"
            >
              VIP Client Privée
            </Link>
            <Link
              href="/contact"
              onClick={() => setIsMobileMenuOpen(false)}
              className="block font-serif text-2xl text-white hover:text-[#DFCCA4]"
            >
              Concierge & Salon
            </Link>
          </div>

          <div className="pt-6 border-t border-white/10">
            <p className="text-[10px] uppercase tracking-[0.25em] text-[#BFA77A] mb-3">
              Browse Categories
            </p>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {CATEGORIES.slice(0, 6).map((c) => (
                <Link
                  key={c.id}
                  href={`/shop?category=${c.slug}`}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="py-2 text-white/70 hover:text-white"
                >
                  {c.name}
                </Link>
              ))}
            </div>
          </div>

          <div className="pt-6 border-t border-white/10 flex items-center justify-between">
            <span className="text-xs text-white/50">Select Currency:</span>
            <div className="flex gap-2">
              {currencies.map((c) => (
                <button
                  key={c}
                  onClick={() => setCurrency(c)}
                  className={`px-2 py-1 text-xs rounded border ${
                    currency === c
                      ? "border-[#BFA77A] text-[#BFA77A] bg-[#BFA77A]/10"
                      : "border-white/10 text-white/60"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="p-6 border-t border-white/10 bg-[#0a0a0c] text-center space-y-2">
          <p className="text-xs text-white/50">
            12 Place Vendôme, 75001 Paris, France
          </p>
          <a
            href="tel:8810381949"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#BFA77A]/40 bg-[#BFA77A]/10 text-[#DFCCA4] text-xs font-mono tracking-wider font-semibold"
          >
            <Phone className="w-3.5 h-3.5 text-[#BFA77A]" />
            <span>Call Concierge: 8810381949</span>
          </a>
        </div>
      </div>

      {/* Search Modal */}
      <SearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
    </>
  );
}

