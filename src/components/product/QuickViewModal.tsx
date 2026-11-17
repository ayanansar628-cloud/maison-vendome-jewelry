"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  X,
  Heart,
  ShoppingBag,
  ShieldCheck,
  ArrowRight,
  Check,
  Video,
} from "lucide-react";
import { useQuickView } from "@/context/QuickViewContext";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { useCurrency } from "@/context/CurrencyContext";

export function QuickViewModal() {
  const { selectedProduct, closeQuickView } = useQuickView();
  const { addToCart, resolveLiveProduct, getProductPromos } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { formatPrice, formatUSD } = useCurrency();

  const liveProduct = selectedProduct ? resolveLiveProduct(selectedProduct) : null;
  const eligiblePromos = liveProduct ? getProductPromos(liveProduct) : [];
  const isAvailable = liveProduct
    ? liveProduct.inStock !== false && liveProduct.availabilityStatus !== "sold"
    : false;

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [showVideo, setShowVideo] = useState(false);
  const [isAdded, setIsAdded] = useState(false);

  // Synchronize gallery state and preload images immediately when selected product changes
  React.useEffect(() => {
    setActiveImageIndex(0);
    setShowVideo(false);
    setSelectedSize("");
    if (liveProduct) {
      const imgs = liveProduct.galleryImages?.length > 0
        ? liveProduct.galleryImages
        : [liveProduct.primaryImage, liveProduct.secondaryImage].filter(Boolean);
      if (typeof window !== "undefined") {
        imgs.forEach((src) => {
          if (src) {
            const img = new window.Image();
            img.src = src;
          }
        });
      }
    }
  }, [liveProduct?.id]);

  if (!liveProduct || !selectedProduct) return null;

  const currentSize =
    selectedSize ||
    (liveProduct.availableSizes ? liveProduct.availableSizes[0] : "");

  const handleAddToCart = () => {
    if (!isAvailable || isAdded) return;
    addToCart(liveProduct, 1, currentSize, liveProduct.metal as never);
    setIsAdded(true);
    setTimeout(() => {
      setIsAdded(false);
      closeQuickView();
    }, 900);
  };

  const images = selectedProduct.galleryImages.length > 0
    ? selectedProduct.galleryImages
    : [selectedProduct.primaryImage, selectedProduct.secondaryImage];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-8">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/85 backdrop-blur-xl transition-opacity"
        onClick={closeQuickView}
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-4xl max-h-[90vh] bg-[#0c0c0f] border border-white/10 rounded-2xl overflow-hidden shadow-[0_25px_60px_rgba(0,0,0,0.95)] flex flex-col md:flex-row z-10 text-white">
        {/* Close Button */}
        <button
          onClick={closeQuickView}
          aria-label="Close modal"
          className="absolute top-4 right-4 z-20 p-2 rounded-full bg-black/50 hover:bg-black/90 text-white/70 hover:text-white transition-colors border border-white/10"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Left: Media Column */}
        <div className="w-full md:w-1/2 bg-black flex flex-col justify-between p-6 border-b md:border-b-0 md:border-r border-white/10">
          <div className="relative aspect-square w-full rounded-xl overflow-hidden bg-[#000000] border border-white/10">
            {showVideo && selectedProduct.videoUrl ? (
              <video
                src={selectedProduct.videoUrl}
                autoPlay
                loop
                muted
                playsInline
                className="w-full h-full object-cover"
              />
            ) : (
              <Image
                key={`${selectedProduct.id}-${activeImageIndex}`}
                src={images[activeImageIndex] || selectedProduct.primaryImage}
                alt={selectedProduct.name}
                fill
                priority
                className="object-cover animate-fadeIn"
                sizes="(max-width: 768px) 100vw, 500px"
              />
            )}

            {/* Video Toggle Badge if video exists */}
            {selectedProduct.videoUrl && (
              <button
                onClick={() => setShowVideo(!showVideo)}
                className="absolute bottom-3 left-3 px-3 py-1.5 rounded-full bg-black/70 hover:bg-black backdrop-blur-md border border-white/20 text-xs text-white flex items-center gap-1.5 transition-colors"
              >
                <Video className="w-3.5 h-3.5 text-[#BFC3C8]" />
                <span>{showVideo ? "View Still Image" : "Inspect Motion"}</span>
              </button>
            )}

            {/* Haute Joaillerie Badge */}
            {selectedProduct.isHauteJoaillerie && (
              <div className="absolute top-3 left-3 px-2.5 py-1 rounded bg-[#BFC3C8]/90 text-black text-[9px] uppercase tracking-widest font-bold">
                Haute Joaillerie
              </div>
            )}
          </div>

          {/* Thumbnails */}
          <div className="flex gap-2 mt-4 overflow-x-auto pb-1">
            {images.map((img, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setActiveImageIndex(idx);
                  setShowVideo(false);
                }}
                className={`relative w-14 h-14 shrink-0 rounded-lg overflow-hidden border transition-all ${
                  activeImageIndex === idx && !showVideo
                    ? "border-[#BFC3C8] scale-105"
                    : "border-white/10 opacity-60 hover:opacity-100"
                }`}
              >
                <Image src={img} alt={`Angle ${idx + 1}`} fill className="object-cover" sizes="56px" />
              </button>
            ))}
          </div>
        </div>

        {/* Right: Product Details & Purchase */}
        <div className="w-full md:w-1/2 p-6 md:p-8 flex flex-col justify-between overflow-y-auto max-h-[85vh]">
          <div className="space-y-4">
            <div>
              <span className="text-[10px] uppercase tracking-[0.25em] text-[#BFC3C8] font-medium block">
                {selectedProduct.collection}
              </span>
              <h3 className="font-serif text-2xl md:text-3xl text-white mt-1 leading-tight">
                {selectedProduct.name}
              </h3>
              <p className="font-serif italic text-xs text-white/50 mt-0.5">
                {selectedProduct.frenchTitle}
              </p>
            </div>

            <div className="flex items-baseline gap-2.5 flex-wrap pt-1 border-t border-white/10">
              <span className="text-2xl font-sans font-medium text-[#E8E8E8]">
                {formatPrice(liveProduct.price)}
              </span>
              <span className="text-xs font-sans text-white/50">
                ({formatUSD(liveProduct.price)} USD)
              </span>
              {liveProduct.originalPrice && liveProduct.originalPrice > liveProduct.price && (
                <span className="text-sm font-sans line-through text-white/40">
                  {formatPrice(liveProduct.originalPrice)}
                </span>
              )}
              {liveProduct.discountPercent && liveProduct.discountPercent > 0 ? (
                <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-mono font-bold">
                  {liveProduct.discountPercent}% OFF
                </span>
              ) : null}
            </div>

            {((liveProduct.discountPercent && liveProduct.discountPercent > 0) ||
              eligiblePromos.length > 0) && (
              <div className="p-2.5 rounded-lg bg-amber-300/10 border border-amber-300/25 text-[11px] text-amber-100">
                <span className="font-semibold uppercase tracking-wider text-amber-300 block">
                  Special Discount Available
                </span>
                {eligiblePromos[0] ? (
                  <span className="text-white/80">
                    Use code <strong className="font-mono text-white">{eligiblePromos[0].code}</strong> at checkout — {eligiblePromos[0].title}
                  </span>
                ) : (
                  <span className="text-white/80">Special vault price reduction already applied.</span>
                )}
              </div>
            )}

            <p className="text-xs text-white/70 leading-relaxed font-sans">
              {selectedProduct.shortDescription}
            </p>

            {/* Gemological Specs Summary */}
            <div className="grid grid-cols-2 gap-2 p-3 rounded-lg bg-white/5 border border-white/10 text-[11px]">
              <div>
                <span className="text-white/40 block">Center Gemstone:</span>
                <span className="text-white font-medium">{selectedProduct.gemstone}</span>
              </div>
              <div>
                <span className="text-white/40 block">Carat Weight:</span>
                <span className="text-white font-medium">{selectedProduct.caratWeight}</span>
              </div>
              <div>
                <span className="text-white/40 block">Clarity & Color:</span>
                <span className="text-white font-medium">
                  {selectedProduct.clarity} • {selectedProduct.colorGrade}
                </span>
              </div>
              <div>
                <span className="text-white/40 block">Precious Metal:</span>
                <span className="text-white font-medium">{selectedProduct.metal}</span>
              </div>
            </div>

            {/* Size Selector if available */}
            {selectedProduct.availableSizes && selectedProduct.availableSizes.length > 0 && (
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-white/70">Select Size:</span>
                  <span className="text-[#BFC3C8] text-[11px] cursor-pointer hover:underline">
                    Complimentary Sizing
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {selectedProduct.availableSizes.map((size) => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`px-3 py-1.5 rounded text-xs border transition-all ${
                        currentSize === size
                          ? "border-[#BFC3C8] bg-[#BFC3C8]/15 text-white"
                          : "border-white/10 text-white/70 hover:border-white/30"
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Action CTAs */}
          <div className="pt-6 mt-6 border-t border-white/10 space-y-3">
            <div className="flex gap-3">
              <button
                onClick={handleAddToCart}
                disabled={isAdded || !isAvailable}
                className={`flex-1 py-3 px-6 rounded-full font-semibold text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-2 transition-all duration-300 ${
                  !isAvailable
                    ? "bg-white/10 text-red-300 border border-red-400/30 cursor-not-allowed"
                    : "bg-[#BFC3C8] hover:bg-white text-black shadow-[0_4px_20px_rgba(191,195,200,0.3)] cursor-pointer"
                }`}
              >
                {!isAvailable ? (
                  <span>
                    {liveProduct.availabilityStatus === "sold" ? "Marked as Sold" : "Out of Stock"}
                  </span>
                ) : isAdded ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-800" />
                    <span>Added to Bag</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" />
                    <span>Acquire Creation</span>
                  </>
                )}
              </button>

              <button
                onClick={() => toggleWishlist(selectedProduct)}
                aria-label="Wishlist"
                className={`p-3 rounded-full border transition-all cursor-pointer ${
                  isInWishlist(selectedProduct.id)
                    ? "border-rose-400 bg-rose-500/20 text-rose-400"
                    : "border-white/20 hover:border-white/40 text-white"
                }`}
              >
                <Heart
                  className={`w-4 h-4 ${
                    isInWishlist(selectedProduct.id) ? "fill-rose-400" : ""
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between text-xs text-white/50 pt-1">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#BFC3C8]" />
                <span>Certified {selectedProduct.certificate}</span>
              </div>
              <Link
                href={`/product/${selectedProduct.slug}`}
                onClick={closeQuickView}
                className="text-[#E8E8E8] hover:underline flex items-center gap-1 text-[11px]"
              >
                Complete Dossier <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

