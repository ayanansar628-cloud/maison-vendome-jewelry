"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Search,
  ShoppingBag,
  User,
  Heart,
  Menu,
  X,
  ChevronDown,
  Globe,
  ArrowRight,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { useCurrency } from "@/context/CurrencyContext";
import { SearchModal } from "./SearchModal";
import { Currency } from "@/types";
import { PRODUCTS } from "@/data/products";

export function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isCurrencyDropdownOpen, setIsCurrencyDropdownOpen] = useState(false);

  const { itemCount, openCart } = useCart();
  const { wishlist } = useWishlist();
  const { currency, setCurrency } = useCurrency();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const currencies: { code: Currency; label: string; symbol: string }[] = [
    { code: "USD", label: "USD ($)", symbol: "$" },
    { code: "INR", label: "INR (₹ / Rs.)", symbol: "₹" },
  ];

  return (
    <>
      {/* 
        FLOATING GLASSMORPHIC PILL HEADER (Circular & Glassy Look)
        - Floating capsule geometry (rounded-full)
        - Optical frosted glass refraction (backdrop-blur-2xl)
        - Hairline specular silver-white border & inner reflection
      */}
      <div className="fixed top-3 sm:top-5 inset-x-0 z-50 flex justify-center px-3 sm:px-6 pointer-events-none transition-all duration-300">
        <header
          className={`pointer-events-auto w-full max-w-7xl h-14 sm:h-16 rounded-full transition-all duration-500 ease-out flex items-center justify-between px-4 sm:px-8 border ${
            isScrolled
              ? "bg-[#07070a]/85 backdrop-blur-2xl border-white/20 shadow-[0_20px_50px_rgba(0,0,0,0.9),_inset_0_1px_1px_rgba(255,255,255,0.3)]"
              : "bg-[#050508]/65 backdrop-blur-xl border-white/15 shadow-[0_12px_40px_rgba(0,0,0,0.6),_inset_0_1px_1px_rgba(255,255,255,0.2)]"
          }`}
          style={{
            backdropFilter: "blur(24px) saturate(180%)",
            WebkitBackdropFilter: "blur(24px) saturate(180%)",
          }}
        >
          {/* DESKTOP BRAND LOGO (>= md) - STRICTLY UNCHANGED */}
          <Link href="/" className="hidden md:flex group flex-col items-start shrink-0">
            <div className="flex items-center gap-2">
              <span className="font-display tracking-[0.28em] text-sm sm:text-base md:text-lg font-medium text-white group-hover:text-[#BFC3C8] transition-colors">
                MAISON VENDÔME
              </span>
              <span
                className="w-2 h-2 rounded-full inline-block"
                style={{
                  background:
                    "radial-gradient(circle at 30% 30%, #ffffff 0%, #D8DCE2 35%, #BFC3C8 65%, #1a1a1e 100%)",
                  boxShadow: "0 0 6px rgba(191,195,200,0.85)",
                }}
              />
            </div>
            <span className="text-[8px] sm:text-[9px] uppercase tracking-[0.35em] text-[#BFC3C8] font-sans -mt-0.5">
              Haute Joaillerie Paris
            </span>
          </Link>

          {/* MOBILE BRAND LOGO (< md) - COMPACT SHORT LOGO / BRAND INITIALS */}
          <Link href="/" className="flex md:hidden items-center gap-1.5 shrink-0 group py-1" aria-label="Maison Vendôme Home">
            <span className="font-display tracking-[0.24em] text-base font-semibold text-white group-hover:text-[#BFC3C8] transition-colors">
              M·V
            </span>
            <span
              className="w-1.5 h-1.5 rounded-full inline-block"
              style={{
                background:
                  "radial-gradient(circle at 30% 30%, #ffffff 0%, #D8DCE2 35%, #BFC3C8 65%, #1a1a1e 100%)",
                boxShadow: "0 0 6px rgba(191,195,200,0.85)",
              }}
            />
          </Link>

          {/* CENTER: Clean SHOP Navigation Only */}
          <nav className="hidden md:flex items-center">
            <Link
              href="/shop"
              className="px-5 py-2 rounded-full hover:bg-white/15 text-white font-semibold transition-all duration-300 flex items-center border border-white/20 hover:border-white/40 bg-white/5 cursor-pointer shadow-sm text-xs uppercase tracking-[0.24em]"
            >
              <span>Shop</span>
            </Link>
          </nav>

          {/* RIGHT: DESKTOP NAVIGATION (>= md) - STRICTLY UNCHANGED */}
          <div className="hidden md:flex items-center gap-4 md:gap-5">
            {/* Currency Selector (USD First, Dropdown to INR / Rs.) */}
            <div className="relative">
              <button
                onClick={() => setIsCurrencyDropdownOpen(!isCurrencyDropdownOpen)}
                className="flex items-center gap-1.5 text-xs font-sans text-white hover:text-[#BFC3C8] transition-colors px-3 py-1.5 rounded-full border border-white/20 hover:border-[#BFC3C8] bg-white/5 hover:bg-white/10 cursor-pointer shadow-sm backdrop-blur-md"
                aria-label="Select currency"
              >
                <Globe className="w-3.5 h-3.5 text-[#BFC3C8]" />
                <span className="font-mono font-medium tracking-wider text-xs text-white">
                  {currency === "INR" ? "₹ INR" : "$ USD"}
                </span>
                <ChevronDown className="w-3 h-3 text-white/50" />
              </button>

              {isCurrencyDropdownOpen && (
                <div className="absolute right-0 top-full mt-3 w-40 bg-[#0c0c10]/95 backdrop-blur-2xl border border-white/20 rounded-2xl shadow-2xl p-1.5 z-50">
                  {currencies.map((c) => (
                    <button
                      key={c.code}
                      onClick={() => {
                        setCurrency(c.code);
                        setIsCurrencyDropdownOpen(false);
                      }}
                      className={`w-full text-left px-3 py-2 rounded-xl text-xs hover:bg-white/10 transition-colors flex items-center justify-between cursor-pointer ${
                        currency === c.code ? "text-white font-semibold bg-white/10" : "text-white/70"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-medium text-white">{c.code}</span>
                        <span className="text-[10px] text-white/50">{c.code === "INR" ? "Rs. (₹)" : "($)"}</span>
                      </div>
                      {currency === c.code && (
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

            {/* Search Button */}
            <button
              onClick={() => setIsSearchOpen(true)}
              aria-label="Search Collection"
              className="p-2 rounded-full text-white/80 hover:text-white hover:bg-white/10 transition-all cursor-pointer"
            >
              <Search className="w-4.5 h-4.5" />
            </button>

            {/* Private Client Salon / Account */}
            <Link
              href="/account"
              aria-label="Client Account"
              className="p-2 rounded-full text-white/80 hover:text-white hover:bg-white/10 transition-all cursor-pointer"
            >
              <User className="w-4.5 h-4.5" />
            </Link>

            {/* Cart with Glossy Metallic Badge */}
            <button
              onClick={openCart}
              aria-label="Shopping Bag"
              className="p-2 rounded-full text-white/80 hover:text-white hover:bg-white/10 transition-all relative cursor-pointer"
            >
              <ShoppingBag className="w-4.5 h-4.5" />
              {itemCount > 0 && (
                <span
                  className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full text-black text-[9px] font-bold flex items-center justify-center animate-pulse"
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
          </div>

          {/* RIGHT: DEDICATED MOBILE CONTROLS (< md) - COMPACT, PREMIUM ICON-BASED */}
          <div className="flex md:hidden items-center gap-0.5">
            {/* Quick Currency Toggle Pill */}
            <button
              onClick={() => setCurrency(currency === "USD" ? "INR" : "USD")}
              aria-label="Toggle Currency"
              className="px-2 py-1 rounded-full bg-white/10 text-[10px] font-mono text-[#E8E8E8] border border-white/15 active:scale-95 transition-all mr-0.5"
            >
              {currency === "INR" ? "₹ INR" : "$ USD"}
            </button>

            {/* Search Icon */}
            <button
              onClick={() => setIsSearchOpen(true)}
              aria-label="Search"
              className="p-1.5 rounded-full text-white/90 active:bg-white/15 transition-colors"
            >
              <Search className="w-4 h-4" />
            </button>

            {/* Wishlist Icon with Count Badge */}
            <Link
              href="/account"
              aria-label="Saved Creations"
              className="p-1.5 rounded-full text-white/90 active:bg-white/15 transition-colors relative"
            >
              <Heart className="w-4 h-4" />
              {wishlist.length > 0 && (
                <span className="absolute top-0.5 right-0.5 w-3.5 h-3.5 bg-rose-500 text-white text-[8px] font-bold rounded-full flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </Link>

            {/* Account Icon */}
            <Link
              href="/account"
              aria-label="Client Account"
              className="p-1.5 rounded-full text-white/90 active:bg-white/15 transition-colors"
            >
              <User className="w-4 h-4" />
            </Link>

            {/* Cart Icon with Glossy Badge */}
            <button
              onClick={openCart}
              aria-label="Shopping Bag"
              className="p-1.5 rounded-full text-white/90 active:bg-white/15 transition-colors relative"
            >
              <ShoppingBag className="w-4 h-4" />
              {itemCount > 0 && (
                <span
                  className="absolute top-0.5 right-0.5 w-3.5 h-3.5 rounded-full text-black text-[8px] font-bold flex items-center justify-center"
                  style={{
                    background:
                      "radial-gradient(circle at 30% 30%, #ffffff 0%, #E8E8E8 40%, #BFC3C8 70%, #666666 100%)",
                    boxShadow: "0 0 6px rgba(255,255,255,0.8)",
                  }}
                >
                  {itemCount}
                </span>
              )}
            </button>

            {/* Mobile Menu Drawer Trigger */}
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Open Navigation Menu"
              className="p-1.5 rounded-full text-white/90 active:bg-white/15 transition-colors"
            >
              <Menu className="w-4 h-4" />
            </button>
          </div>
        </header>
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
              aria-label="Close mobile menu"
              className="p-2 text-white/70 hover:text-white"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <nav className="flex flex-col space-y-6 my-auto text-center">
            <Link
              href="/shop"
              onClick={() => setIsMobileMenuOpen(false)}
              className="font-serif text-3xl text-white hover:text-[#BFC3C8] transition-colors flex items-center justify-center"
            >
              <span>Shop All Creations ({PRODUCTS.length})</span>
            </Link>
            <Link
              href="/story"
              onClick={() => setIsMobileMenuOpen(false)}
              className="font-serif text-xl text-white/80 hover:text-white transition-colors"
            >
              Maison Heritage & Craft
            </Link>
            <Link
              href="/account"
              onClick={() => setIsMobileMenuOpen(false)}
              className="font-serif text-xl text-white/80 hover:text-white transition-colors"
            >
              Private Client Salon
            </Link>
          </nav>

          <div className="pt-6 border-t border-white/10 flex items-center justify-between text-xs text-white/50">
            <span>Place Vendôme • Paris</span>
            <span>Bespoke Fine Jewellery</span>
          </div>
        </div>
      )}

      {/* Global Search Modal */}
      <SearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
    </>
  );
}
