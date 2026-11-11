"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Search,
  ShoppingBag,
  User,
  Menu,
  X,
  ChevronDown,
  Globe,
  Sparkles,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useCurrency } from "@/context/CurrencyContext";
import { SearchModal } from "./SearchModal";
import { AnnouncementBar, GlossyMetallicOrb } from "./AnnouncementBar";
import { Currency } from "@/types";

export function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isCurrencyDropdownOpen, setIsCurrencyDropdownOpen] = useState(false);

  const { itemCount, openCart } = useCart();
  const { currency, setCurrency } = useCurrency();

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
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
            ? "bg-[#050507]/98 backdrop-blur-2xl border-b border-white/10 shadow-[0_12px_35px_rgba(0,0,0,0.85)]"
            : "bg-gradient-to-b from-[#050507] via-[#050507]/90 to-transparent"
        }`}
      >
        {/* Main Luxury Navigation Bar */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 py-4 flex items-center justify-between">
          {/* LEFT: Brand Logo with Glossy Metallic Accent */}
          <Link href="/" className="group flex flex-col items-start shrink-0">
            <div className="flex items-center gap-2">
              <span className="font-display tracking-[0.28em] text-base sm:text-lg md:text-xl font-medium text-white group-hover:text-[#DFCCA4] transition-colors">
                MAISON VENDÔME
              </span>
              <span
                className="w-2 h-2 rounded-full inline-block"
                style={{
                  background:
                    "radial-gradient(circle at 30% 30%, #ffffff 0%, #DFCCA4 30%, #BFA77A 60%, #4a3e25 100%)",
                  boxShadow: "0 0 6px rgba(191,167,122,0.7)",
                }}
              />
            </div>
            <span className="text-[8px] sm:text-[9px] uppercase tracking-[0.35em] text-[#BFA77A] font-sans -mt-0.5">
              Haute Joaillerie Paris
            </span>
          </Link>

          {/* CENTER: Clean Primary Category Links with Metallic Hover Accents */}
          <nav className="hidden md:flex items-center gap-10 text-[12px] uppercase tracking-[0.26em] font-sans font-medium text-white/80">
            <Link
              href="/shop"
              className="hover:text-[#DFCCA4] transition-colors py-1 relative group flex items-center gap-2"
            >
              <span>High Jewellery</span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#BFA77A] opacity-0 group-hover:opacity-100 transition-opacity" />
              <span className="absolute bottom-0 left-0 w-0 h-[1px] bg-[#BFA77A] transition-all duration-300 group-hover:w-full" />
            </Link>
            <Link
              href="/shop?category=new-arrivals"
              className="hover:text-[#DFCCA4] transition-colors py-1 relative group flex items-center gap-2"
            >
              <span>Creations</span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#BFA77A] opacity-0 group-hover:opacity-100 transition-opacity" />
              <span className="absolute bottom-0 left-0 w-0 h-[1px] bg-[#BFA77A] transition-all duration-300 group-hover:w-full" />
            </Link>
          </nav>

          {/* RIGHT: Currency Selector (USD), Search, Account, Cart */}
          <div className="flex items-center gap-3 sm:gap-5 md:gap-6">
            {/* Currency Selector (Defaults to USD) */}
            <div className="relative">
              <button
                onClick={() => setIsCurrencyDropdownOpen(!isCurrencyDropdownOpen)}
                className="flex items-center gap-1.5 text-xs font-sans text-white/85 hover:text-[#DFCCA4] transition-colors px-2.5 py-1 rounded-full border border-white/15 hover:border-[#BFA77A]/50 bg-white/5 cursor-pointer shadow-sm"
                aria-label="Select currency"
              >
                <Globe className="w-3.5 h-3.5 text-[#BFA77A]" />
                <span className="font-mono font-medium tracking-wider text-[11px] sm:text-xs text-[#DFCCA4]">
                  {currency}
                </span>
                <ChevronDown className="w-3 h-3 text-white/40" />
              </button>

              {isCurrencyDropdownOpen && (
                <div className="absolute right-0 top-full mt-2 w-28 bg-[#0c0c10] border border-white/20 rounded-xl shadow-2xl py-1.5 z-50">
                  {currencies.map((c) => (
                    <button
                      key={c}
                      onClick={() => {
                        setCurrency(c);
                        setIsCurrencyDropdownOpen(false);
                      }}
                      className={`w-full text-left px-3 py-1.5 text-xs hover:bg-white/10 transition-colors flex items-center justify-between cursor-pointer ${
                        currency === c ? "text-[#BFA77A] font-semibold" : "text-white/70"
                      }`}
                    >
                      <span className="font-mono">{c}</span>
                      {currency === c && (
                        <span
                          className="w-1.5 h-1.5 rounded-full inline-block"
                          style={{
                            background:
                              "radial-gradient(circle at 30% 30%, #ffffff 0%, #BFA77A 70%, #1a160e 100%)",
                            boxShadow: "0 0 5px rgba(191,167,122,0.8)",
                          }}
                        />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Search */}
            <button
              onClick={() => setIsSearchOpen(true)}
              aria-label="Search high jewellery"
              className="p-1.5 text-white/80 hover:text-[#DFCCA4] transition-colors cursor-pointer"
            >
              <Search className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>

            {/* Account */}
            <Link
              href="/account"
              aria-label="Client Account"
              className="p-1.5 text-white/80 hover:text-[#DFCCA4] transition-colors"
            >
              <User className="w-4 h-4 sm:w-5 sm:h-5" />
            </Link>

            {/* Cart with Glossy Metallic Badge */}
            <button
              onClick={openCart}
              aria-label="Shopping Bag"
              className="relative p-1.5 text-white/80 hover:text-[#DFCCA4] transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5" />
              {itemCount > 0 && (
                <span
                  className="absolute -top-1 -right-1 w-4 h-4 rounded-full text-black text-[9px] font-bold flex items-center justify-center animate-pulse"
                  style={{
                    background:
                      "radial-gradient(circle at 30% 30%, #ffffff 0%, #DFCCA4 35%, #BFA77A 70%, #5a4b2e 100%)",
                    boxShadow: "0 0 8px rgba(191,167,122,0.8)",
                  }}
                >
                  {itemCount}
                </span>
              )}
            </button>

            {/* Mobile Menu Hamburger */}
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Open mobile menu"
              className="md:hidden p-1.5 text-white/80 hover:text-white cursor-pointer ml-1"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Glossy Announcement Bar Embedded Immediately Below Header */}
        <AnnouncementBar />
      </header>

      {/* Simplified Luxury Mobile Drawer */}
      <div
        className={`fixed inset-0 z-50 bg-[#050505] transition-transform duration-500 md:hidden flex flex-col ${
          isMobileMenuOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-6 py-5 border-b border-white/10">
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
          <nav className="space-y-5">
            <Link
              href="/shop"
              onClick={() => setIsMobileMenuOpen(false)}
              className="block font-serif text-2xl text-white hover:text-[#DFCCA4] transition-colors"
            >
              High Jewellery
            </Link>
            <Link
              href="/shop?category=new-arrivals"
              onClick={() => setIsMobileMenuOpen(false)}
              className="block font-serif text-2xl text-white hover:text-[#DFCCA4] transition-colors"
            >
              Creations
            </Link>
            <Link
              href="/account"
              onClick={() => setIsMobileMenuOpen(false)}
              className="block font-serif text-2xl text-white hover:text-[#DFCCA4] transition-colors"
            >
              Client Account
            </Link>
          </nav>

          <div className="pt-8 border-t border-white/10 flex items-center justify-between">
            <span className="text-xs text-white/60">Currency:</span>
            <div className="flex gap-2">
              {currencies.map((c) => (
                <button
                  key={c}
                  onClick={() => setCurrency(c)}
                  className={`px-3 py-1.5 text-xs font-mono rounded-full border ${
                    currency === c
                      ? "border-[#BFA77A] text-[#BFA77A] bg-[#BFA77A]/15 font-bold"
                      : "border-white/10 text-white/60"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="p-6 border-t border-white/10 bg-[#0a0a0c] text-center">
          <p className="text-xs text-white/50">
            12 Place Vendôme, 75001 Paris, France
          </p>
        </div>
      </div>

      {/* Search Modal */}
      <SearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
    </>
  );
}
