"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart, Eye, ShoppingBag, Check } from "lucide-react";
import { Product } from "@/types";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { useQuickView } from "@/context/QuickViewContext";
import { useCurrency } from "@/context/CurrencyContext";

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
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);

  const { addToCart, resolveLiveProduct, getProductPromos } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { openQuickView } = useQuickView();
  const { formatPrice } = useCurrency();

  const liveProduct = resolveLiveProduct(product);
  const eligiblePromos = getProductPromos(liveProduct);
  const isAvailable =
    liveProduct.inStock !== false && liveProduct.availabilityStatus !== "sold";
  const hasDiscount =
    Boolean(liveProduct.discountPercent && liveProduct.discountPercent > 0) ||
    Boolean(liveProduct.originalPrice && liveProduct.originalPrice > liveProduct.price);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAvailable) return;
    addToCart(liveProduct, 1);
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 1200);
  };

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(liveProduct);
  };

  const handleOpenQuickView = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    openQuickView(liveProduct);
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
    // Instant prefetch for product images into browser cache for instantaneous detail page transitions
    if (typeof window !== "undefined") {
      if (liveProduct.primaryImage) {
        const pImg = new window.Image();
        pImg.src = liveProduct.primaryImage;
      }
      if (liveProduct.secondaryImage) {
        const sImg = new window.Image();
        sImg.src = liveProduct.secondaryImage;
      }
      if (liveProduct.galleryImages && liveProduct.galleryImages.length > 0) {
        liveProduct.galleryImages.forEach((src) => {
          const gImg = new window.Image();
          gImg.src = src;
        });
      }
    }
  };

  const aspectClass =
    aspectRatio === "tall"
      ? "aspect-3/4"
      : aspectRatio === "wide"
      ? "aspect-16/10"
      : "aspect-square";

  return (
    <div
      className="group relative flex flex-col bg-[#080808] border border-white/8 hover:border-[#BFC3C8]/40 rounded-xl overflow-hidden transition-all duration-500 hover:shadow-[0_15px_40px_rgba(0,0,0,0.8)]"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Product Image Area */}
      <Link
        href={`/product/${liveProduct.slug}`}
        prefetch={true}
        className={`relative w-full ${aspectClass} overflow-hidden bg-[#000000] block active:scale-[0.985] transition-transform duration-150 cursor-pointer`}
      >
        {/* Primary Image */}
        <Image
          src={liveProduct.primaryImage}
          alt={liveProduct.name}
          fill
          priority={priority}
          className={`object-cover object-center transition-all duration-700 ease-out ${
            (activePhotoIndex === 1 || (isHovered && liveProduct.secondaryImage))
              ? "opacity-0 scale-105"
              : "opacity-100 scale-100 group-hover:scale-105"
          }`}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        />

        {/* Secondary Angle / Lifestyle Image */}
        {liveProduct.secondaryImage && (
          <Image
            src={liveProduct.secondaryImage}
            alt={`${liveProduct.name} alternate angle`}
            fill
            className={`object-cover object-center transition-all duration-700 ease-out ${
              (activePhotoIndex === 1 || (isHovered && liveProduct.secondaryImage))
                ? "opacity-100 scale-105"
                : "opacity-0 scale-100"
            }`}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
        )}

        {/* Micro Photo Dots (Photo 1 / Photo 2 Switcher) */}
        {liveProduct.secondaryImage && (
          <div className="absolute bottom-2 left-2 z-20 flex items-center gap-1 pointer-events-auto">
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setActivePhotoIndex(0);
              }}
              className={`h-1 rounded-full transition-all cursor-pointer ${
                activePhotoIndex === 0 ? "w-3 bg-white" : "w-1 bg-white/40"
              }`}
              aria-label="View Studio Cutout"
            />
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setActivePhotoIndex(1);
              }}
              className={`h-1 rounded-full transition-all cursor-pointer ${
                activePhotoIndex === 1 ? "w-3 bg-white" : "w-1 bg-white/40"
              }`}
              aria-label="View Lifestyle Angle"
            />
          </div>
        )}

        {/* Mobile Quick Add Pill Button (Bottom Right) */}
        <button
          onClick={handleAddToCart}
          disabled={!isAvailable}
          aria-label="Add to bag"
          className={`md:hidden absolute bottom-2 right-2 z-20 px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider transition-all shadow-md active:scale-90 flex items-center gap-1 ${
            isAdded
              ? "bg-emerald-400 text-black font-bold"
              : "bg-white text-black hover:bg-[#BFC3C8]"
          }`}
        >
          {isAdded ? (
            <>
              <Check className="w-3 h-3" />
              <span>Added</span>
            </>
          ) : (
            <>
              <ShoppingBag className="w-3 h-3" />
              <span>+ Add</span>
            </>
          )}
        </button>

        {/* Cinematic Vignette */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b0b0e] via-transparent to-transparent opacity-60 group-hover:opacity-30 transition-opacity duration-300" />

        {/* Top Badges */}
        <div className="absolute top-2 left-2 right-2 sm:top-3 sm:left-3 sm:right-3 flex items-start justify-between z-10 pointer-events-none">
          <div className="flex flex-col gap-1 items-start">
            {!isAvailable && (
              <span className="px-2 py-0.5 rounded bg-red-600/90 text-white text-[8px] sm:text-[9px] uppercase tracking-widest font-bold shadow-md">
                {liveProduct.availabilityStatus === "sold" ? "Sold" : "Out of Stock"}
              </span>
            )}
            {isAvailable && hasDiscount && (
              <span className="px-2 py-0.5 rounded bg-amber-300 text-black text-[8px] sm:text-[9px] uppercase tracking-widest font-bold shadow-md">
                {liveProduct.discountPercent
                  ? `Special Discount · -${liveProduct.discountPercent}%`
                  : "Special Discount"}
              </span>
            )}
            {isAvailable && !hasDiscount && eligiblePromos.length > 0 && (
              <span className="px-2 py-0.5 rounded bg-white/15 backdrop-blur-md text-white text-[8px] sm:text-[9px] uppercase tracking-widest font-semibold border border-white/25">
                Offer · {eligiblePromos[0].code}
              </span>
            )}
            {liveProduct.isHauteJoaillerie && (
              <span className="px-2 py-0.5 rounded bg-[#BFC3C8] text-black text-[8px] sm:text-[9px] uppercase tracking-widest font-bold shadow-md">
                Haute Joaillerie
              </span>
            )}
            {liveProduct.isExclusive && !liveProduct.isHauteJoaillerie && (
              <span className="px-2 py-0.5 rounded bg-white/15 backdrop-blur-md text-white text-[8px] sm:text-[9px] uppercase tracking-widest font-medium border border-white/20">
                Piece Unique
              </span>
            )}
            {liveProduct.isNew && (
              <span className="px-2 py-0.5 rounded bg-white/10 backdrop-blur-md text-[#E8E8E8] text-[8px] sm:text-[9px] uppercase tracking-widest font-medium border border-[#BFC3C8]/30">
                Nouveauté
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 pointer-events-auto">
            {/* Wishlist Button (Interactive) */}
            <button
              onClick={handleToggleWishlist}
              aria-label="Save to Wishlist"
              className={`p-1.5 sm:p-2 rounded-full backdrop-blur-md border transition-all duration-300 cursor-pointer ${
                isInWishlist(liveProduct.id)
                  ? "bg-rose-500/20 border-rose-400 text-rose-400 scale-105"
                  : "bg-black/50 hover:bg-black/80 border-white/15 hover:border-white/40 text-white/80 hover:text-white"
              }`}
            >
              <Heart
                className={`w-3 h-3 sm:w-3.5 sm:h-3.5 ${
                  isInWishlist(liveProduct.id) ? "fill-rose-400" : ""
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
            <Eye className="w-3.5 h-3.5 text-[#BFC3C8]" />
            <span className="truncate">Quick View</span>
          </button>
          <button
            onClick={handleAddToCart}
            disabled={isAdded}
            className="p-1.5 sm:p-2 rounded-lg bg-[#BFC3C8] hover:bg-white text-black transition-colors flex items-center justify-center shadow-lg cursor-pointer"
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
            <span className="text-[9px] sm:text-[10px] uppercase tracking-[0.16em] sm:tracking-[0.2em] text-[#BFC3C8] font-medium truncate max-w-[65%]">
              {liveProduct.collection}
            </span>
            <span className="text-[9px] sm:text-[10px] text-white/40 uppercase tracking-wider font-mono">
              {liveProduct.caratWeight.split(" ")[0]}
            </span>
          </div>

          <Link href={`/product/${liveProduct.slug}`} className="block group/title mt-1">
            <h3 className="font-serif text-sm sm:text-lg md:text-xl text-white group-hover/title:text-[#E8E8E8] transition-colors leading-snug line-clamp-1">
              {liveProduct.name}
            </h3>
          </Link>

          <p className="text-[10px] sm:text-xs text-white/50 line-clamp-1 mt-0.5 font-sans">
            {liveProduct.gemstone} • {liveProduct.metal}
          </p>
        </div>

        {/* Price & Action Row */}
        <div className="mt-2.5 sm:mt-4 pt-2 sm:pt-3 border-t border-white/5 flex items-center justify-between">
          <div className="flex flex-col">
            <div className="flex items-baseline gap-1.5">
              <span className="text-xs sm:text-base font-sans font-medium text-white">
                {formatPrice(liveProduct.price)}
              </span>
              {liveProduct.discountPercent && liveProduct.discountPercent > 0 ? (
                <span className="text-[9px] sm:text-[10px] font-mono text-emerald-300 font-semibold">
                  -{liveProduct.discountPercent}%
                </span>
              ) : null}
            </div>
            {liveProduct.originalPrice && liveProduct.originalPrice > liveProduct.price && (
              <span className="text-[9px] sm:text-[11px] font-sans line-through text-white/40">
                {formatPrice(liveProduct.originalPrice)}
              </span>
            )}
          </div>

          <button
            onClick={handleAddToCart}
            disabled={!isAvailable}
            className={`text-[9px] sm:text-[11px] uppercase tracking-[0.12em] sm:tracking-[0.15em] font-sans font-semibold flex items-center transition-colors ${
              isAvailable
                ? "text-[#BFC3C8] group-hover:text-white cursor-pointer"
                : "text-red-400/70 cursor-not-allowed"
            }`}
          >
            <span>
              {!isAvailable
                ? liveProduct.availabilityStatus === "sold"
                  ? "Sold"
                  : "Out of Stock"
                : "Acquire"}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

