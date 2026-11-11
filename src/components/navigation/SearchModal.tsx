"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { Search, X, ArrowUpRight, Sparkles } from "lucide-react";
import { PRODUCTS } from "@/data/products";
import { Product } from "@/types";
import { useCurrency } from "@/context/CurrencyContext";

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const TRENDING_SEARCHES = [
  "D-Flawless Diamond",
  "Colombian Emerald",
  "Solitaire Ring",
  "Place Vendôme",
  "Rivière Necklace",
  "Tennis Bracelet",
  "Royal Bridal Tiara",
];

export function SearchModal({ isOpen, onClose }: SearchModalProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Product[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const { formatPrice } = useCurrency();

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
      setQuery("");
      setResults([]);
    }
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) {
      setResults([]);
      return;
    }

    const matches = PRODUCTS.filter((p) => {
      return (
        p.name.toLowerCase().includes(trimmed) ||
        p.frenchTitle.toLowerCase().includes(trimmed) ||
        p.collection.toLowerCase().includes(trimmed) ||
        p.category.toLowerCase().includes(trimmed) ||
        p.gemstone.toLowerCase().includes(trimmed) ||
        p.metal.toLowerCase().includes(trimmed) ||
        p.description.toLowerCase().includes(trimmed)
      );
    });

    setResults(matches);
  }, [query]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-black/90 backdrop-blur-2xl transition-all duration-300">
      {/* Top Bar */}
      <div className="flex items-center justify-between px-6 md:px-16 py-6 border-b border-white/10">
        <div className="flex items-center gap-3">
          <Sparkles className="w-4 h-4 text-[#BFA77A]" />
          <span className="font-display tracking-[0.25em] text-xs uppercase text-[#BFA77A]">
            Maison Vendôme Search Archive
          </span>
        </div>
        <button
          onClick={onClose}
          aria-label="Close search"
          className="p-2 text-white/60 hover:text-white transition-colors duration-200"
        >
          <X className="w-6 h-6" />
        </button>
      </div>

      {/* Main Search Input Area */}
      <div className="max-w-4xl w-full mx-auto px-6 pt-10 pb-6">
        <div className="relative border-b-2 border-white/20 focus-within:border-[#BFA77A] transition-colors duration-300">
          <Search className="absolute left-0 top-1/2 -translate-y-1/2 w-6 h-6 text-[#BFA77A]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search creations, gems, categories, or collections..."
            className="w-full bg-transparent pl-12 pr-4 py-4 text-xl md:text-3xl font-serif text-white placeholder-white/30 focus:outline-none"
          />
          {query && (
            <button
              onClick={() => setQuery("")}
              className="absolute right-0 top-1/2 -translate-y-1/2 text-xs uppercase tracking-wider text-white/50 hover:text-white"
            >
              Clear
            </button>
          )}
        </div>

        {/* Trending Suggestions */}
        {!query && (
          <div className="mt-8">
            <p className="text-xs font-sans uppercase tracking-[0.2em] text-white/40 mb-3">
              Curated Inquiries
            </p>
            <div className="flex flex-wrap gap-2">
              {TRENDING_SEARCHES.map((tag) => (
                <button
                  key={tag}
                  onClick={() => setQuery(tag)}
                  className="px-3.5 py-1.5 rounded-full border border-white/10 hover:border-[#BFA77A]/50 bg-white/5 hover:bg-white/10 text-xs text-white/70 hover:text-white transition-all duration-200"
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Results Container */}
      <div className="flex-1 overflow-y-auto px-6 md:px-16 max-w-5xl w-full mx-auto pb-16">
        {query && results.length === 0 ? (
          <div className="py-16 text-center">
            <p className="font-serif text-2xl text-white/70">
              No creations found for &ldquo;{query}&rdquo;
            </p>
            <p className="text-sm text-white/40 mt-2">
              Our master jewellers accept bespoke commissions. Contact our concierge for private inquiries.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-6">
            {results.map((product) => (
              <Link
                key={product.id}
                href={`/product/${product.slug}`}
                onClick={onClose}
                className="group relative flex gap-4 p-4 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 hover:border-[#BFA77A]/40 transition-all duration-300"
              >
                <div className="relative w-24 h-24 shrink-0 rounded overflow-hidden bg-black">
                  <Image
                    src={product.primaryImage}
                    alt={product.name}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                    sizes="96px"
                  />
                </div>
                <div className="flex flex-col justify-between flex-1 min-w-0">
                  <div>
                    <span className="text-[10px] uppercase tracking-widest text-[#BFA77A] font-medium block truncate">
                      {product.collection}
                    </span>
                    <h4 className="font-serif text-base text-white group-hover:text-[#DFCCA4] transition-colors truncate">
                      {product.name}
                    </h4>
                    <p className="text-xs text-white/50 truncate mt-0.5">
                      {product.gemstone} • {product.metal}
                    </p>
                  </div>
                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-white/5">
                    <span className="text-sm font-sans font-medium text-white">
                      {formatPrice(product.price)}
                    </span>
                    <span className="text-xs text-[#BFA77A] flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      View Piece <ArrowUpRight className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

