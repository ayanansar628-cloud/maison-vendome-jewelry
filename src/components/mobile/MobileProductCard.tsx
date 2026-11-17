"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart, ShoppingBag, Check } from "lucide-react";
import { Product } from "@/types";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { useCurrency } from "@/context/CurrencyContext";

interface MobileProductCardProps {
  product: Product;
  badge?: string;
}

export function MobileProductCard({ product, badge }: MobileProductCardProps) {
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { formatPrice, formatUSD } = useCurrency();
  const [isAdded, setIsAdded] = useState(false);

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isAdded) return;
    addToCart(product, 1);
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 1600);
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product);
  };

  const inWish = isInWishlist(product.id);

  return (
    <Link
      href={`/product/${product.slug}`}
      className="group block relative rounded-2xl bg-[#0b0b0f] border border-white/10 overflow-hidden shadow-lg transition-all active:scale-[0.98]"
    >
      {/* Product Image Frame */}
      <div className="relative aspect-square w-full overflow-hidden bg-black/60">
        <Image
          src={product.primaryImage}
          alt={product.name}
          fill
          sizes="(max-width: 768px) 50vw, 250px"
          className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
        />

        {/* Top Badges */}
        <div className="absolute top-2 left-2 z-10 flex flex-col gap-1">
          {badge ? (
            <span className="px-2 py-0.5 rounded-full bg-black/80 backdrop-blur-md text-[8px] font-mono tracking-wider text-white border border-white/20 uppercase font-semibold">
              {badge}
            </span>
          ) : product.isNew ? (
            <span className="px-2 py-0.5 rounded-full bg-white text-black text-[8px] font-mono tracking-wider uppercase font-bold">
              New
            </span>
          ) : null}
        </div>

        {/* Wishlist Heart Top-Right */}
        <button
          onClick={handleWishlist}
          aria-label="Wishlist"
          className={`absolute top-2 right-2 z-10 p-2 rounded-full backdrop-blur-md transition-colors ${
            inWish
              ? "bg-rose-500/20 text-rose-400 border border-rose-500/40"
              : "bg-black/60 text-white/80 hover:text-white border border-white/15"
          }`}
        >
          <Heart className={`w-3.5 h-3.5 ${inWish ? "fill-rose-400" : ""}`} />
        </button>

        {/* Quick Add To Bag Button Bottom-Right */}
        <button
          onClick={handleQuickAdd}
          aria-label="Quick Add to Bag"
          className={`absolute bottom-2 right-2 z-10 p-2.5 rounded-full backdrop-blur-md transition-all shadow-md active:scale-90 ${
            isAdded
              ? "bg-emerald-400 text-black font-bold"
              : "bg-white text-black hover:bg-[#BFC3C8]"
          }`}
        >
          {isAdded ? (
            <Check className="w-3.5 h-3.5" />
          ) : (
            <ShoppingBag className="w-3.5 h-3.5" />
          )}
        </button>
      </div>

      {/* Product Information */}
      <div className="p-3 space-y-1">
        <span className="text-[9px] font-mono uppercase tracking-wider text-[#BFC3C8] block truncate">
          {product.category} • {product.metal.split(" ")[0]}
        </span>

        <h3 className="font-serif text-xs sm:text-sm text-white line-clamp-1 font-light">
          {product.name}
        </h3>

        <div className="flex flex-wrap items-baseline gap-1.5 pt-0.5">
          <span className="font-mono text-xs sm:text-sm text-white font-medium">
            {formatPrice(product.price)}
          </span>
          <span className="font-mono text-[10px] text-white/50">
            ({formatUSD(product.price)})
          </span>
          {product.originalPrice && (
            <span className="font-mono text-[10px] text-white/40 line-through">
              {formatPrice(product.originalPrice)}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

