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
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const currencies: Currency[] = ["USD", "EUR", "GBP", "JPY"];

  return (
    <>
      {/* 
        FIXED NAVIGATION CONTAINER:
        Header (h-16) + Announcement Bar (h-9) = 100px total rock-stable position.
        The banner itself stays stably positioned directly below the header without jumping.
      */}
      <div className="fixed top-0 left-0 right-0 z-40 bg-[#000000]">
        {/* Main Luxury Navigation Bar (Strict Black, White & Silver) */}
        <header
          className={`w-full h-16 transition-colors duration-300 ${
            isScrolled
              ? "bg-[#000000]/98 backdrop-blur-2xl border-b border-white/10 shadow-[0_8px_30px_rgba(0,0,0,0.9)]"
              : "bg-[#000000]/90 backdrop-blur-md border-b border-white/5"
          }`}
        >
          <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 md:px-12 flex items-center justify-between">
            {/* LEFT: Brand Logo with Glossy Metallic Silver Orb */}
            <Link href="/" className="group flex flex-col items-start shrink-0">
              <div className="flex items-center gap-2">
                <span className="font-display tracking-[0.28em] text-base sm:text-lg md:text-xl font-medium text-white group-hover:text-[#BFC3C8] transition-colors">
                  MAISON VENDÔME
                </span>
                <span
                  className="w-2 h-2 rounded-full inline-block"
                  style={{
                    background:
                      "radial-gradient(circle at 30% 30%, #ffffff 0%, #D8DCE2 35%, #BFC3C8 65%, #1a1a1e 100%)",
                    boxShadow: "0 0 6px rgba(191,195,200,0.8)",
                  }}
                />
              </div>
              <span className="text-[8px] sm:text-[9px] uppercase tracking-[0.35em] text-[#BFC3C8] font-sans -mt-0.5">
                Haute Joaillerie Paris
              </span>
            </Link>

            {/* CENTER: Clean Category Links with Silver Hover Accents */}
            <nav className="hidden md:flex items-center gap-10 text-[12px] uppercase tracking-[0.26em] font-sans font-medium text-white/80">
              <Link
                href="/shop"
                className="hover:text-white transition-colors py-1 relative group flex items-center gap-2"
              >
                <span>High Jewellery</span>
                <span className="w-1.5 h-1.5 rounded-full bg-[#BFC3C8] opacity-0 group-hover:opacity-100 transition-opacity" />
                <span className="absolute bottom-0 left-0 w-0 h-[1px] bg-[#BFC3C8] transition-all duration-300 group-hover:w-full" />
              </Link>
              <Link
                href="/shop?category=new-arrivals"
                className="hover:text-white transition-colors py-1 relative group flex items-center gap-2"
              >
                <span>Creations</span>
                <span className="w-1.5 h-1.5 rounded-full bg-[#BFC3C8] opacity-0 group-hover:opacity-100 transition-opacity" />
                <span className="absolute bottom-0 left-0 w-0 h-[1px] bg-[#BFC3C8] transition-all duration-300 group-hover:w-full" />
              </Link>
            </nav>

            {/* RIGHT: Currency Selector (USD), Search, Account, Cart */}
            <div className="flex items-center gap-3 sm:gap-5 md:gap-6">
              {/* Currency Selector (Defaults to USD) */}
              <div className="relative">
                <button
                  onClick={() => setIsCurrencyDropdownOpen(!isCurrencyDropdownOpen)}
                  className="flex items-center gap-1.5 text-xs font-sans text-white hover:text-[#BFC3C8] transition-colors px-2.5 py-1 rounded-full border border-white/20 hover:border-[#BFC3C8] bg-white/5 cursor-pointer shadow-sm"
                  aria-label="Select currency"
                >
                  <Globe className="w-3.5 h-3.5 text-[#BFC3C8]" />
                  <span className="font-mono font-medium tracking-wider text-[11px] sm:text-xs text-white">
                    {currency}
                  </span>
                  <ChevronDown className="w-3 h-3 text-white/50" />
                </button>

                {isCurrencyDropdownOpen && (
                  <div className="absolute right-0 top-full mt-2 w-28 bg-[#0e0e12] border border-white/20 rounded-xl shadow-2xl py-1.5 z-50">
                    {currencies.map((c) => (
                      <button
                        key={c}
                        onClick={() => {
                          setCurrency(c);
                          setIsCurrencyDropdownOpen(false);
                        }}
                        className={`w-full text-left px-3 py-1.5 text-xs hover:bg-white/10 transition-colors flex items-center justify-between cursor-pointer ${
                          currency === c ? "text-white font-semibold" : "text-white/70"
                        }`}
                      >
                        <span className="font-mono">{c}</span>
                        {currency === c && (
                          <span
                            className="w-1.5 h-1.5 rounded-full inline-block"
                            style={{
                              background:
                                "radial-gradient(circle at 30% 30%, #ffffff 0%, #BFC3C8 70%, #1a160e 100%)",
                              boxShadow: "0 0 5px rgba(191,195,200,0.8)",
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
                aria-label="Search Collection"
                className="text-white/80 hover:text-white transition-colors cursor-pointer"
              >
                <Search className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>

              {/* Private Client Salon / Account */}
              <Link
                href="/account"
                aria-label="Client Account"
                className="text-white/80 hover:text-white transition-colors cursor-pointer"
              >
                <User className="w-4 h-4 sm:w-5 sm:h-5" />
              </Link>

              {/* Cart with Glossy Metallic Badge */}
              <button
                onClick={openCart}
                aria-label="Shopping Bag"
                className="text-white/80 hover:text-white transition-colors relative cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5" />
                {itemCount > 0 && (
                  <span
                    className="absolute -top-1 -right-1 w-4 h-4 rounded-full text-black text-[9px] font-bold flex items-center justify-center animate-pulse"
                    style={{
                      background:
                        "radial-gradient(circle at 30% 30%, #ffffff 0%, #E8E8E8 40%, #BFC3C8 70%, #666666 100%)",
                      boxShadow: "0 0 8px rgba(255,255,255,0.8)",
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
                className="md:hidden text-white/80 hover:text-white transition-colors cursor-pointer"
              >
                <Menu className="w-5 h-5" />
              </button>
            </div>
          </div>
        </header>

        {/* Stable Announcement Banner Directly Below Header */}
        <AnnouncementBar />
      </div>

      {/* Simplified Luxury Mobile Drawer */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 bg-[#000000]/98 backdrop-blur-2xl flex flex-col justify-between p-6 sm:p-8 animate-in fade-in duration-200">
          <div className="flex items-center justify-between pb-6 border-b border-white/10">
            <Link
              href="/"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex flex-col"
            >
              <span className="font-display tracking-[0.25em] text-lg font-medium text-white">
                MAISON VENDÔME
              </span>
              <span className="text-[9px] uppercase tracking-[0.3em] text-[#BFC3C8]">
                Haute Joaillerie Paris
              </span>
            </Link>
            <button
              onClick={() => setIsMobileMenuOpen(false)}
              className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="flex flex-col gap-6 py-8 text-lg uppercase tracking-[0.2em] font-sans font-medium">
            <Link
              href="/shop"
              onClick={() => setIsMobileMenuOpen(false)}
              className="text-white/80 hover:text-white transition-colors flex items-center justify-between"
            >
              <span>High Jewellery Collection</span>
              <span className="text-xs font-mono text-white/40">12 Works</span>
            </Link>
            <Link
              href="/shop?category=new-arrivals"
              onClick={() => setIsMobileMenuOpen(false)}
              className="text-white/80 hover:text-white transition-colors flex items-center justify-between"
            >
              <span>Nouveautés 2026</span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/10 text-[#E8E8E8]">
                Exclusive
              </span>
            </Link>
            <Link
              href="/story"
              onClick={() => setIsMobileMenuOpen(false)}
              className="text-white/80 hover:text-white transition-colors"
            >
              Our Place Vendôme Story
            </Link>
            <Link
              href="/contact"
              onClick={() => setIsMobileMenuOpen(false)}
              className="text-white/80 hover:text-white transition-colors"
            >
              Private Salon Appointment
            </Link>
            <Link
              href="/account"
              onClick={() => setIsMobileMenuOpen(false)}
              className="text-white/80 hover:text-white transition-colors"
            >
              Client Concierge Account
            </Link>
          </nav>

          <div className="pt-6 border-t border-white/10 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono text-white/50 uppercase tracking-widest">
                Currency
              </span>
              <div className="flex gap-2">
                {currencies.map((c) => (
                  <button
                    key={c}
                    onClick={() => setCurrency(c)}
                    className={`px-3 py-1.5 text-xs font-mono rounded-full border ${
                      currency === c
                        ? "border-[#BFC3C8] text-white bg-white/15 font-bold"
                        : "border-white/10 text-white/60"
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
            <p className="text-[10px] text-white/40 font-mono tracking-widest text-center uppercase">
              12 Place Vendôme, 75001 Paris
            </p>
          </div>
        </div>
      )}

      {/* Search Modal */}
      <SearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
    </>
  );
}
