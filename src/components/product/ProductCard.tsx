"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart, Eye, ShoppingBag, Sparkles, Check, Camera } from "lucide-react";
import { Product } from "@/types";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { useQuickView } from "@/context/QuickViewContext";
import { useCurrency } from "@/context/CurrencyContext";
import { useVirtualTryOn } from "@/context/VirtualTryOnContext";

interface ProductCardProps {
  product: Product;
  aspectRatio?: "square" | "tall" | "wide";
  priority?: boolean;
}

export function ProductCard({
  product,
  aspectRatio = "tall",
  priority = false,
}: ProductCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [isAdded, setIsAdded] = useState(false);

  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { openQuickView } = useQuickView();
  const { formatPrice } = useCurrency();
  const { openTryOn } = useVirtualTryOn();

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product, 1);
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 1200);
  };

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product);
  };

  const handleOpenQuickView = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    openQuickView(product);
  };

  const aspectClass =
    aspectRatio === "tall"
      ? "aspect-3/4"
      : aspectRatio === "wide"
      ? "aspect-16/10"
      : "aspect-square";

  return (
    <div
      className="group relative flex flex-col bg-[#0b0b0e] border border-white/8 hover:border-[#BFA77A]/40 rounded-xl overflow-hidden transition-all duration-500 hover:shadow-[0_15px_40px_rgba(0,0,0,0.8)]"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Product Image Area */}
      <Link
        href={`/product/${product.slug}`}
        className={`relative w-full ${aspectClass} overflow-hidden bg-[#050505] block`}
      >
        {/* Primary Image */}
        <Image
          src={product.primaryImage}
          alt={product.name}
          fill
          priority={priority}
          className={`object-cover object-center transition-all duration-700 ease-out ${
            isHovered && product.secondaryImage
              ? "opacity-0 scale-105"
              : "opacity-100 scale-100 group-hover:scale-105"
          }`}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        />

        {/* Secondary Angle Image (Reveals on Hover) */}
        {product.secondaryImage && (
          <Image
            src={product.secondaryImage}
            alt={`${product.name} alternate angle`}
            fill
            className={`object-cover object-center transition-all duration-700 ease-out ${
              isHovered ? "opacity-100 scale-105" : "opacity-0 scale-100"
            }`}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
        )}

        {/* Cinematic Vignette */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b0b0e] via-transparent to-transparent opacity-60 group-hover:opacity-30 transition-opacity duration-300" />

        {/* Top Badges */}
        <div className="absolute top-2 left-2 right-2 sm:top-3 sm:left-3 sm:right-3 flex items-start justify-between z-10 pointer-events-none">
          <div className="flex flex-col gap-1 items-start">
            {product.isHauteJoaillerie && (
              <span className="px-2 py-0.5 rounded bg-[#BFA77A] text-black text-[8px] sm:text-[9px] uppercase tracking-widest font-bold shadow-md">
                Haute Joaillerie
              </span>
            )}
            {product.isExclusive && !product.isHauteJoaillerie && (
              <span className="px-2 py-0.5 rounded bg-white/15 backdrop-blur-md text-white text-[8px] sm:text-[9px] uppercase tracking-widest font-medium border border-white/20">
                Piece Unique
              </span>
            )}
            {product.isNew && (
              <span className="px-2 py-0.5 rounded bg-white/10 backdrop-blur-md text-[#DFCCA4] text-[8px] sm:text-[9px] uppercase tracking-widest font-medium border border-[#BFA77A]/30">
                Nouveauté
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 pointer-events-auto">
            {/* Try On Button */}
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                openTryOn(product);
              }}
              title="Virtual Try-On (AR)"
              aria-label="Virtual Try-On"
              className="px-2 py-1 sm:px-2.5 sm:py-1 rounded-full bg-black/70 hover:bg-[#BFA77A] text-white hover:text-black border border-white/20 backdrop-blur-md text-[8px] sm:text-[9px] uppercase tracking-wider font-semibold flex items-center gap-1 transition-all cursor-pointer shadow-md"
            >
              <Camera className="w-3 h-3 text-[#BFA77A] group-hover:text-black" />
              <span className="hidden sm:inline font-sans">Try On</span>
            </button>

            {/* Wishlist Button (Interactive) */}
            <button
              onClick={handleToggleWishlist}
              aria-label="Save to Wishlist"
              className={`p-1.5 sm:p-2 rounded-full backdrop-blur-md border transition-all duration-300 cursor-pointer ${
                isInWishlist(product.id)
                  ? "bg-rose-500/20 border-rose-400 text-rose-400 scale-105"
                  : "bg-black/50 hover:bg-black/80 border-white/15 hover:border-white/40 text-white/80 hover:text-white"
              }`}
            >
              <Heart
                className={`w-3 h-3 sm:w-3.5 sm:h-3.5 ${
                  isInWishlist(product.id) ? "fill-rose-400" : ""
                }`}
              />
            </button>
          </div>
        </div>

        {/* Floating Quick Action Buttons on Hover */}
        <div className="absolute bottom-2.5 inset-x-2.5 sm:bottom-3 sm:inset-x-3 flex gap-1.5 sm:gap-2 z-10 opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300">
          <button
            onClick={handleOpenQuickView}
            className="flex-1 py-1.5 sm:py-2 px-2 sm:px-3 rounded-lg bg-black/85 hover:bg-black text-white text-[11px] sm:text-xs font-sans tracking-wider border border-white/20 hover:border-white/40 backdrop-blur-md flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5 text-[#BFA77A]" />
            <span className="truncate">Quick View</span>
          </button>
          <button
            onClick={handleAddToCart}
            disabled={isAdded}
            className="p-1.5 sm:p-2 rounded-lg bg-[#BFA77A] hover:bg-white text-black transition-colors flex items-center justify-center shadow-lg cursor-pointer"
            aria-label="Add to bag"
          >
            {isAdded ? <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-800" /> : <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
          </button>
        </div>
      </Link>

      {/* Product Information */}
      <div className="p-2.5 sm:p-4 md:p-5 flex flex-col justify-between flex-1">
        <div>
          <div className="flex items-center justify-between">
            <span className="text-[9px] sm:text-[10px] uppercase tracking-[0.16em] sm:tracking-[0.2em] text-[#BFA77A] font-medium truncate max-w-[65%]">
              {product.collection}
            </span>
            <span className="text-[9px] sm:text-[10px] text-white/40 uppercase tracking-wider font-mono">
              {product.caratWeight.split(" ")[0]}
            </span>
          </div>

          <Link href={`/product/${product.slug}`} className="block group/title mt-1">
            <h3 className="font-serif text-sm sm:text-lg md:text-xl text-white group-hover/title:text-[#DFCCA4] transition-colors leading-snug line-clamp-1">
              {product.name}
            </h3>
          </Link>

          <p className="text-[10px] sm:text-xs text-white/50 line-clamp-1 mt-0.5 font-sans">
            {product.gemstone} • {product.metal}
          </p>
        </div>

        {/* Price & Action Row */}
        <div className="mt-2.5 sm:mt-4 pt-2 sm:pt-3 border-t border-white/5 flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-xs sm:text-base font-sans font-medium text-white">
              {formatPrice(product.price)}
            </span>
            {product.originalPrice && (
              <span className="text-[9px] sm:text-[11px] font-sans line-through text-white/40">
                {formatPrice(product.originalPrice)}
              </span>
            )}
          </div>

          <button
            onClick={handleAddToCart}
            className="text-[9px] sm:text-[11px] uppercase tracking-[0.12em] sm:tracking-[0.15em] font-sans font-semibold text-[#BFA77A] group-hover:text-white flex items-center gap-1 transition-colors cursor-pointer"
          >
            <span className="hidden xs:inline">Acquire</span>
            <Sparkles className="w-3 h-3 text-[#BFA77A]" />
          </button>
        </div>
      </div>
    </div>
  );
}

