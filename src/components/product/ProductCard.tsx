"use client";

import React, { useState, useRef } from "react";
import Link from "next/link";
import { Heart, Check, RotateCcw } from "lucide-react";
import { Product } from "@/types";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { useCurrency } from "@/context/CurrencyContext";
import { usePinchZoom } from "@/hooks/usePinchZoom";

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
  const touchStartX = useRef<number | null>(null);
  const {
    containerRef,
    scale,
    pan,
    isZoomed,
    didGestureMove,
    resetZoom,
    handleTouchStart: handlePinchStart,
    handleTouchMove: handlePinchMove,
    handleTouchEnd: handlePinchEnd,
  } = usePinchZoom(3.0);

  const { addToCart, resolveLiveProduct } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { formatPrice, formatUSD } = useCurrency();

  const liveProduct = resolveLiveProduct(product);
  const isAvailable =
    liveProduct.inStock !== false && liveProduct.availabilityStatus !== "sold";

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAvailable || isAdded) return;
    addToCart(liveProduct, 1);
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 1200);
  };

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(liveProduct);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1 && !isZoomed) {
      touchStartX.current = e.touches[0].clientX;
    } else {
      touchStartX.current = null;
    }
    handlePinchStart(e);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    handlePinchMove(e);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current !== null && !isZoomed && !didGestureMove.current && e.changedTouches.length === 1) {
      const diff = e.changedTouches[0].clientX - touchStartX.current;
      if (Math.abs(diff) > 30 && liveProduct.secondaryImage) {
        if (diff < 0) {
          setActivePhotoIndex(1);
        } else {
          setActivePhotoIndex(0);
        }
      }
    }
    touchStartX.current = null;
    handlePinchEnd(e);
  };

  const aspectClass =
    aspectRatio === "tall"
      ? "aspect-4/5"
      : aspectRatio === "wide"
      ? "aspect-16/10"
      : "aspect-square";

  return (
    <div
      className="lazy-section group relative flex flex-col bg-[#000000] rounded-2xl overflow-hidden select-none"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Product Image Area with Bounded In-Box Pinch Zoom & Swipe Support */}
      <div
        ref={containerRef}
        data-zoom-box="true"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        style={{ touchAction: isZoomed ? "none" : "pan-y" }}
        className={`relative w-full ${aspectClass} overflow-hidden bg-[#07070a] rounded-2xl border border-white/10 hover:border-white/20`}
      >
        <Link
          href={`/product/${liveProduct.slug}`}
          prefetch={true}
          onClick={(e) => {
            if (isZoomed || didGestureMove.current) {
              e.preventDefault();
            }
          }}
          className="relative w-full h-full block active:scale-[0.985] transition-transform duration-150 cursor-pointer"
        >
        {/* Luxury Badge Top Left */}
        <div className="absolute top-2.5 left-2.5 right-14 z-20 pointer-events-none flex items-center">
          {liveProduct.isBestseller ? (
            <span className="px-2 py-0.5 rounded-full bg-black/80 border border-white/15 text-[9px] font-mono uppercase tracking-wider text-white truncate">
              Bestseller
            </span>
          ) : liveProduct.caratWeight ? (
            <span className="px-2 py-0.5 rounded-full bg-black/80 border border-white/15 text-[9px] font-mono uppercase tracking-wider text-[#BFC3C8] truncate">
              {liveProduct.caratWeight}
            </span>
          ) : null}
        </div>

        {/* Photo Switcher Micro Dashes (only when distinct second photo exists) */}
        {liveProduct.secondaryImage && liveProduct.secondaryImage !== liveProduct.primaryImage && (
          <div className="absolute top-2.5 right-2.5 z-20 flex items-center pointer-events-auto">
            <div className="px-2 py-1 rounded-full bg-black/80 flex items-center gap-1.5 border border-white/15 shadow-sm">
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setActivePhotoIndex(0);
                }}
                className={`h-1 rounded-full transition-all cursor-pointer ${
                  activePhotoIndex === 0 ? "w-4 bg-white" : "w-1.5 bg-white/40"
                }`}
                aria-label="Photo 1"
              />
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setActivePhotoIndex(1);
                }}
                className={`h-1 rounded-full transition-all cursor-pointer ${
                  activePhotoIndex === 1 ? "w-4 bg-white" : "w-1.5 bg-white/40"
                }`}
                aria-label="Photo 2"
              />
            </div>
          </div>
        )}

        {/* Bounded In-Box Zoom Transform Layer */}
        <div
          style={{
            transform: isZoomed || pan.x !== 0 || pan.y !== 0 ? `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${scale})` : undefined,
            transformOrigin: "center center",
            transition: didGestureMove.current ? "none" : "transform 160ms ease-out",
          }}
          className={`relative w-full h-full ${isZoomed ? "will-change-transform" : ""}`}
        >
          {/* Primary Image — native lazy/async decode eliminates multi-card wrapper lag */}
          <img
            src={liveProduct.primaryImage}
            alt={liveProduct.name}
            loading={priority ? "eager" : "lazy"}
            decoding="async"
            className={`w-full h-full object-cover object-center transition-opacity duration-300 ${
              activePhotoIndex === 1 || (isHovered && liveProduct.secondaryImage && liveProduct.secondaryImage !== liveProduct.primaryImage)
                ? "opacity-0"
                : "opacity-100"
            }`}
          />

          {/* Secondary Angle Image (only rendered if distinct from primary) */}
          {liveProduct.secondaryImage && liveProduct.secondaryImage !== liveProduct.primaryImage && (
            <img
              src={liveProduct.secondaryImage}
              alt={`${liveProduct.name} alternate angle`}
              loading="lazy"
              decoding="async"
              className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-300 ${
                activePhotoIndex === 1 || isHovered
                  ? "opacity-100"
                  : "opacity-0"
              }`}
            />
          )}
        </div>
        </Link>

        {/* Active In-Box Zoom Reset Badge */}
        {isZoomed && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              resetZoom();
            }}
            className="absolute bottom-2.5 right-2.5 z-30 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/80 border border-white/25 text-[10px] font-mono text-amber-300 shadow-lg cursor-pointer"
          >
            <span>{scale.toFixed(1)}x</span>
            <RotateCcw className="w-3 h-3" />
          </button>
        )}
      </div>

      {/* Product Information (Spoiled Duckie Exact Typography & Actions) */}
      <div className="pt-3 pb-1 flex flex-col justify-between flex-1">
        {/* Category Label */}
        <span className="text-[10px] uppercase tracking-[0.2em] text-[#9E9E9E] font-mono block truncate">
          {liveProduct.category || "BRUIN"}
        </span>

        {/* Title + Action Buttons Row */}
        <div className="flex items-center justify-between gap-2 mt-1">
          <Link
            href={`/product/${liveProduct.slug}`}
            className="font-sans text-xs sm:text-sm font-medium text-white hover:text-[#BFC3C8] transition-colors truncate flex-1"
          >
            {liveProduct.name}
          </Link>

          <div className="flex items-center gap-1.5 shrink-0">
            {/* Wishlist Bookmark Button */}
            <button
              onClick={handleToggleWishlist}
              aria-label="Save to Wishlist"
              className={`p-1 text-white/70 hover:text-white transition-colors cursor-pointer ${
                isInWishlist(liveProduct.id) ? "text-rose-400" : ""
              }`}
            >
              <Heart
                className={`w-3.5 h-3.5 ${
                  isInWishlist(liveProduct.id) ? "fill-rose-400 text-rose-400" : ""
                }`}
              />
            </button>

            {/* Direct + Add Ivory Pill Button (Matches Image 2 Style) */}
            <button
              onClick={handleAddToCart}
              disabled={!isAvailable}
              aria-label="Add to bag"
              className={`px-3 py-1 rounded-full text-xs font-semibold tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1 ${
                isAdded
                  ? "bg-emerald-400 text-black font-bold"
                  : isAvailable
                  ? "bg-[#f4f4f0] hover:bg-white text-black active:scale-95 shadow-sm"
                  : "bg-white/5 text-white/40 border border-white/5 cursor-not-allowed"
              }`}
            >
              {isAdded ? (
                <>
                  <Check className="w-3 h-3 text-black" />
                  <span>Added</span>
                </>
              ) : isAvailable ? (
                <span>+ Add</span>
              ) : (
                <span>Sold</span>
              )}
            </button>
          </div>
        </div>

        {/* Pricing Row: Primary INR + Secondary USD */}
        <div className="flex flex-wrap items-baseline gap-1.5 mt-1">
          <span className="font-sans text-xs sm:text-sm text-white font-semibold">
            {formatPrice(liveProduct.price)}
          </span>
          <span className="font-sans text-[10px] sm:text-[11px] text-white/50">
            ({formatUSD(liveProduct.price)})
          </span>
          {liveProduct.originalPrice && liveProduct.originalPrice > liveProduct.price && (
            <span className="font-sans text-[10px] sm:text-[11px] text-white/40 line-through ml-0.5">
              {formatPrice(liveProduct.originalPrice)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
