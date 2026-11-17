"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart, Check } from "lucide-react";
import { Product } from "@/types";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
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

  const { addToCart, resolveLiveProduct } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { formatPrice } = useCurrency();

  const liveProduct = resolveLiveProduct(product);
  const isAvailable =
    liveProduct.inStock !== false && liveProduct.availabilityStatus !== "sold";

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

  const aspectClass =
    aspectRatio === "tall"
      ? "aspect-4/5"
      : aspectRatio === "wide"
      ? "aspect-16/10"
      : "aspect-square";

  return (
    <div
      className="group relative flex flex-col bg-[#000000] rounded-2xl overflow-hidden transition-all duration-300 select-none"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Product Image Area */}
      <Link
        href={`/product/${liveProduct.slug}`}
        prefetch={true}
        className={`relative w-full ${aspectClass} overflow-hidden bg-[#07070a] rounded-2xl block active:scale-[0.985] transition-transform duration-150 cursor-pointer border border-white/5 hover:border-white/15`}
      >
        {/* Photo Switcher Micro Dashes (Spoiled Duckie Style) */}
        {liveProduct.secondaryImage && (
          <div className="absolute top-3 inset-x-0 z-20 flex justify-center items-center gap-1.5 pointer-events-auto">
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setActivePhotoIndex(0);
              }}
              className={`h-0.5 rounded-full transition-all cursor-pointer ${
                activePhotoIndex === 0 ? "w-5 bg-white" : "w-2 bg-white/40"
              }`}
              aria-label="Photo 1"
            />
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setActivePhotoIndex(1);
              }}
              className={`h-0.5 rounded-full transition-all cursor-pointer ${
                activePhotoIndex === 1 ? "w-5 bg-white" : "w-2 bg-white/40"
              }`}
              aria-label="Photo 2"
            />
          </div>
        )}

        {/* Primary Image */}
        <Image
          src={liveProduct.primaryImage}
          alt={liveProduct.name}
          fill
          priority={priority}
          className={`object-cover object-center transition-all duration-700 ease-out ${
            activePhotoIndex === 1 || (isHovered && liveProduct.secondaryImage)
              ? "opacity-0 scale-105"
              : "opacity-100 scale-100 group-hover:scale-105"
          }`}
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
        />

        {/* Secondary Angle / Lifestyle Image */}
        {liveProduct.secondaryImage && (
          <Image
            src={liveProduct.secondaryImage}
            alt={`${liveProduct.name} alternate angle`}
            fill
            className={`object-cover object-center transition-all duration-700 ease-out ${
              activePhotoIndex === 1 || (isHovered && liveProduct.secondaryImage)
                ? "opacity-100 scale-105"
                : "opacity-0 scale-100"
            }`}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          />
        )}
      </Link>

      {/* Product Information (Spoiled Duckie Exact Typography & Actions) */}
      <div className="pt-3 pb-1 flex flex-col justify-between flex-1">
        {/* Category Label */}
        <span className="text-[10px] uppercase tracking-[0.2em] text-[#9E9E9E] font-mono block truncate">
          {liveProduct.category || "FINE JEWELLERY"}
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

            {/* Direct + Add Dark Pill Button (Spoiled Duckie Signature) */}
            <button
              onClick={handleAddToCart}
              disabled={!isAvailable}
              aria-label="Add to bag"
              className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-medium tracking-wider transition-all cursor-pointer flex items-center gap-1 active:scale-95 ${
                isAdded
                  ? "bg-emerald-400 text-black font-bold"
                  : "bg-[#18181c] hover:bg-white text-white hover:text-black border border-white/15"
              }`}
            >
              {isAdded ? (
                <>
                  <Check className="w-2.5 h-2.5" />
                  <span>Added</span>
                </>
              ) : (
                <>
                  <span>+ Add</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Pricing */}
        <div className="mt-1 flex items-baseline gap-2">
          <span className="text-xs sm:text-sm font-sans font-medium text-white">
            {formatPrice(liveProduct.price)}
          </span>
          {liveProduct.originalPrice && liveProduct.originalPrice > liveProduct.price && (
            <span className="text-[10px] font-sans line-through text-white/40">
              {formatPrice(liveProduct.originalPrice)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
