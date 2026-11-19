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
  ArrowRight,
  ShieldCheck,
  Compass,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { useCurrency } from "@/context/CurrencyContext";
import { SearchModal } from "./SearchModal";

export function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const { itemCount, openCart } = useCart();
  const { wishlist } = useWishlist();
  const { currency, setCurrency } = useCurrency();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      {/* 
        SPOILED DUCKIE INSPIRED FULL-WIDTH STICKY TOP BAR
        - Phone view: Menu (left), BS Logo (center), Shopping Bag (right) - zero clutter!
        - Desktop view: Menu + Search + Shop (left), Logo with Paris (center), Currency + Account + Wishlist + Bag (right)
      */}
      <header
        className={`fixed top-0 inset-x-0 z-50 h-14 sm:h-16 transition-all duration-300 flex items-center justify-between px-3 sm:px-6 md:px-8 border-b ${
          isScrolled
            ? "bg-[#000000]/95 backdrop-blur-2xl border-white/15 shadow-[0_10px_30px_rgba(0,0,0,0.9)]"
            : "bg-[#000000]/85 backdrop-blur-xl border-white/10"
        }`}
      >
        {/* LEFT: Glassy Circular Buttons: Menu + Search (+ Shop on desktop) */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Menu Button - Glassy Circle */}
          <button
            onClick={() => setIsMobileMenuOpen(true)}
            aria-label="Open Navigation Menu"
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 hover:border-white/40 backdrop-blur-xl flex items-center justify-center text-white transition-all shadow-[0_4px_16px_rgba(0,0,0,0.4)] cursor-pointer active:scale-95"
          >
            <Menu className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
          </button>

          {/* Search Button - Glassy Circle */}
          <button
            onClick={() => setIsSearchOpen(true)}
            aria-label="Search Collection"
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 hover:border-white/40 backdrop-blur-xl flex items-center justify-center text-white transition-all shadow-[0_4px_16px_rgba(0,0,0,0.4)] cursor-pointer active:scale-95"
          >
            <Search className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>

          {/* Quick Shop Button (Desktop only) */}
          <Link
            href="/shop"
            className="hidden md:inline-flex items-center px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white hover:text-black border border-white/20 backdrop-blur-xl text-xs font-medium tracking-widest uppercase text-white transition-all duration-200 cursor-pointer ml-1 active:scale-95 shadow-[0_4px_16px_rgba(0,0,0,0.4)]"
          >
            Shop
          </Link>
        </div>

        {/* CENTER: In Phone view, BS LOGO ("MAISON VENDÔME" with emblem only) */}
        <Link href="/" className="flex flex-col items-center group cursor-pointer text-center px-1">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <span className="font-display tracking-[0.20em] sm:tracking-[0.30em] text-xs sm:text-base md:text-lg font-semibold text-white group-hover:text-[#BFC3C8] transition-colors whitespace-nowrap">
              MAISON VENDÔME
            </span>
            <span
              className="w-1.5 h-1.5 rounded-full inline-block"
              style={{
                background:
                  "radial-gradient(circle at 30% 30%, #ffffff 0%, #D8DCE2 35%, #BFC3C8 65%, #1a1a1e 100%)",
                boxShadow: "0 0 6px rgba(191,195,200,0.85)",
              }}
            />
          </div>
          {/* Subtitle hidden on phone view so only the clean logo is visible */}
          <span className="hidden sm:block text-[7px] sm:text-[8px] uppercase tracking-[0.35em] text-[#BFC3C8] font-sans">
            Haute Joaillerie Paris
          </span>
        </Link>

        {/* RIGHT: Glassy Circular Action Buttons: Account + Saved + Bag (+ Currency on desktop) */}
        <div className="flex items-center gap-1 sm:gap-2">
          {/* Quick Currency Toggle Pill (Desktop only) */}
          <button
            onClick={() => setCurrency(currency === "USD" ? "INR" : "USD")}
            aria-label="Toggle Currency"
            className="hidden md:inline-flex px-2.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-[10px] sm:text-xs font-mono text-white border border-white/20 backdrop-blur-xl transition-all cursor-pointer mr-0.5 active:scale-95 shadow-[0_4px_16px_rgba(0,0,0,0.4)]"
          >
            {currency === "INR" ? "₹ INR" : "$ USD"}
          </button>

          {/* User Account / Sign In - Glassy Circle (Visible on Mobile & Desktop) */}
          <Link
            href="/account"
            aria-label="Client Account"
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 hover:border-white/40 backdrop-blur-xl flex items-center justify-center text-white transition-all shadow-[0_4px_16px_rgba(0,0,0,0.4)] active:scale-95"
          >
            <User className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </Link>

          {/* Saved / Wishlist - Glassy Circle with Badge (Visible on Mobile & Desktop) */}
          <Link
            href="/account"
            aria-label="Saved Creations"
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 hover:border-white/40 backdrop-blur-xl flex items-center justify-center text-white transition-all shadow-[0_4px_16px_rgba(0,0,0,0.4)] relative active:scale-95"
          >
            <Heart className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            {wishlist.length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-gradient-to-tr from-rose-600 to-rose-400 text-white text-[8px] font-bold rounded-full flex items-center justify-center shadow-md">
                {wishlist.length}
              </span>
            )}
          </Link>

          {/* Shopping Bag - Glassy Circle with Radiant Badge (Visible on Mobile & Desktop) */}
          <button
            onClick={openCart}
            aria-label="Shopping Bag"
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 hover:border-white/40 backdrop-blur-xl flex items-center justify-center text-white transition-all shadow-[0_4px_16px_rgba(0,0,0,0.4)] relative cursor-pointer active:scale-95"
          >
            <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            {itemCount > 0 && (
              <span
                className="absolute -top-1 -right-1 w-4 h-4 rounded-full text-black text-[8px] font-bold flex items-center justify-center animate-pulse shadow-md"
                style={{
                  background:
                    "radial-gradient(circle at 30% 30%, #ffffff 0%, #E8E8E8 40%, #BFC3C8 70%, #666666 100%)",
                  boxShadow: "0 0 8px rgba(255,255,255,0.9)",
                }}
              >
                {itemCount}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Full-Screen Numbered Navigation Drawer (Spoiled Duckie Spine Style) */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 bg-[#000000]/98 backdrop-blur-2xl flex flex-col justify-between p-6 sm:p-10 animate-in fade-in duration-200 overflow-y-auto">
          {/* Drawer Top */}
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
              className="p-2 text-white/70 hover:text-white cursor-pointer"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Quick Mobile Shortcuts (Currency + Account + Wishlist) */}
          <div className="py-4 border-b border-white/10 flex items-center justify-between gap-2">
            <button
              onClick={() => setCurrency(currency === "USD" ? "INR" : "USD")}
              className="px-3 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs font-mono text-white flex items-center gap-1.5"
            >
              <span>Currency:</span>
              <span className="font-bold text-emerald-400">{currency === "INR" ? "₹ INR" : "$ USD"}</span>
            </button>

            <div className="flex items-center gap-2">
              <Link
                href="/account"
                onClick={() => setIsMobileMenuOpen(false)}
                className="px-3 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs text-white flex items-center gap-1"
              >
                <User className="w-3.5 h-3.5" />
                <span>Account</span>
              </Link>
              <Link
                href="/account"
                onClick={() => setIsMobileMenuOpen(false)}
                className="px-3 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs text-white flex items-center gap-1"
              >
                <Heart className="w-3.5 h-3.5 text-rose-400" />
                <span>Saved ({wishlist.length})</span>
              </Link>
            </div>
          </div>

          {/* Numbered Category Navigation */}
          <nav className="flex flex-col space-y-3.5 my-auto py-6">
            {[
              { num: "01", label: "Rings", href: "/shop?category=rings" },
              { num: "02", label: "Pendents & Chains", href: "/shop?category=pendents-chains" },
              { num: "03", label: "Earphones", href: "/shop?category=earphones" },
              { num: "04", label: "Bracelet", href: "/shop?category=bracelet" },
              { num: "05", label: "Ear accessories", href: "/shop?category=ear-accessories" },
              { num: "06", label: "Caps", href: "/shop?category=caps" },
              { num: "07", label: "Belts", href: "/shop?category=belts" },
              { num: "08", label: "Keychains", href: "/shop?category=keychains" },
              { num: "09", label: "Exclusive", href: "/shop?category=exclusive" },
              { num: "10", label: "All Collections", href: "/shop" },
            ].map((item) => (
              <Link
                key={item.num}
                href={item.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className="group flex items-center gap-4 py-1.5 text-white hover:text-[#BFC3C8] transition-colors"
              >
                <span className="text-xs font-mono text-[#BFC3C8] tracking-widest">{item.num}</span>
                <span className="font-serif text-2xl sm:text-3xl group-hover:translate-x-2 transition-transform">
                  {item.label}
                </span>
                <ArrowRight className="w-4 h-4 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
              </Link>
            ))}
          </nav>

          {/* Drawer Bottom Links */}
          <div className="pt-6 border-t border-white/10 flex items-center justify-between text-xs text-white/50 font-sans">
            <Link href="/track-order" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-white">
              Track Order
            </Link>
            <Link href="/story" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-white">
              Heritage 1894
            </Link>
            <Link href="/contact" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-white">
              Salons Privés
            </Link>
          </div>
        </div>
      )}

      {/* Global Search Modal */}
      <SearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
    </>
  );
}
