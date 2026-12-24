"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Heart,
  ShoppingBag,
  ShieldCheck,
  Truck,
  Video,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  ArrowRight,
  Check,
  RotateCw,
  Maximize2,
  X,
  Play,
  Pause,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Layers,
  Film,
  Gift,
} from "lucide-react";
import { Header } from "@/components/navigation/Header";
import { Footer } from "@/components/navigation/Footer";
import { ProductCard } from "@/components/product/ProductCard";
import { ZoomableImageBox } from "@/components/product/ZoomableImageBox";
import { Jewellery3DCanvas } from "@/components/3d/Jewellery3DCanvas";
import { Product } from "@/types";
import { PRODUCTS } from "@/data/products";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { useCurrency } from "@/context/CurrencyContext";

interface ProductDetailClientProps {
  product: Product;
}

export function ProductDetailClient({ product }: ProductDetailClientProps) {
  const router = useRouter();
  const {
    addToCart,
    resolveLiveProduct,
    getProductPromos,
    liveProducts,
    isGiftWrapped,
    setIsGiftWrapped,
    giftMessage,
    setGiftMessage,
  } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { formatPrice, formatUSD } = useCurrency();

  const liveProduct = resolveLiveProduct(product);
  const eligiblePromos = getProductPromos(liveProduct);
  const isAvailable =
    liveProduct.inStock !== false && liveProduct.availabilityStatus !== "sold";
  const effectivePrice = liveProduct.price;
  const effectiveOriginalPrice =
    liveProduct.originalPrice && liveProduct.originalPrice > liveProduct.price
      ? liveProduct.originalPrice
      : undefined;

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState(
    product.availableSizes ? product.availableSizes[0] : ""
  );
  const [quantity, setQuantity] = useState(1);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [isAdded, setIsAdded] = useState(false);
  const [activeTab, setActiveTab] = useState<"specifications" | "heritage" | "packaging">("specifications");

  // Pincode Delivery Estimator State (Spoiled Duckie pattern)
  const [pincodeInput, setPincodeInput] = useState("");
  const [pincodeLoading, setPincodeLoading] = useState(false);
  const [pincodeResult, setPincodeResult] = useState<{ success: boolean; message: string } | null>(null);

  const handleCheckPincode = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = pincodeInput.trim().replace(/\D/g, "");
    if (!clean || clean.length !== 6) {
      setPincodeResult({ success: false, message: "Please enter a valid 6-digit Indian PIN code." });
      return;
    }
    setPincodeLoading(true);
    try {
      const res = await fetch(`/api/pincode/${clean}`);
      const data = await res.json();
      if (res.ok && data.success) {
        setPincodeResult({
          success: true,
          message: `Pan-India tracked delivery available to ${data.district}, ${data.state} in 3-5 business days. Partial COD & online checkout available.`,
        });
      } else {
        setPincodeResult({
          success: false,
          message: data.error || "Delivery verification failed. Please try again.",
        });
      }
    } catch {
      setPincodeResult({
        success: false,
        message: "Network error checking PIN code.",
      });
    } finally {
      setPincodeLoading(false);
    }
  };

  // Mobile Accordion States
  const [isDescExpanded, setIsDescExpanded] = useState(false);
  const [isSpecsExpanded, setIsSpecsExpanded] = useState(false);
  const [isDeliveryExpanded, setIsDeliveryExpanded] = useState(false);

  const images =
    liveProduct.galleryImages && liveProduct.galleryImages.length > 0
      ? liveProduct.galleryImages
      : [liveProduct.primaryImage, liveProduct.secondaryImage].filter(Boolean);

  // Lock background scroll cleanly when full-screen lightbox is open
  useEffect(() => {
    if (!isLightboxOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isLightboxOpen]);

  // Synchronize state and preload all product images immediately on product change
  useEffect(() => {
    setActiveImageIndex(0);
    setSelectedSize(product.availableSizes ? product.availableSizes[0] : "");
    setQuantity(1);

    // Preload gallery images to eliminate any flash between product selections
    if (typeof window !== "undefined") {
      images.forEach((src) => {
        if (src) {
          const img = new window.Image();
          img.src = src;
        }
      });
    }
  }, [product.id]);

  const handleAddToCart = () => {
    if (!isAvailable || isAdded) return;
    addToCart(liveProduct, quantity, selectedSize, liveProduct.metal as never, undefined, true);
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 1500);
  };

  const handleBuyNow = () => {
    if (!isAvailable) return;
    addToCart(liveProduct, quantity, selectedSize, liveProduct.metal as never, undefined, true);
    router.push("/checkout");
  };

  const relatedProducts = (liveProducts.length > 0 ? liveProducts : PRODUCTS).filter(
    (p) => p.id !== liveProduct.id && (p.category === liveProduct.category || p.gemstone === liveProduct.gemstone)
  ).slice(0, 4);

  return (
    <main className="min-h-screen bg-[#000000] text-white animate-page-enter">
      <Header />

      <div className="pt-24 sm:pt-28 pb-28 lg:pb-20 max-w-7xl mx-auto px-4 sm:px-6 md:px-12">
        {/* Breadcrumb Navigation */}
        <div className="flex items-center gap-2 text-xs text-white/50 mb-6 sm:mb-8 overflow-x-auto whitespace-nowrap scrollbar-none">
          <Link href="/" className="hover:text-white transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3 h-3 text-white/30 shrink-0" />
          <Link href="/shop" className="hover:text-white transition-colors">
            Shop
          </Link>
          <ChevronRight className="w-3 h-3 text-white/30 shrink-0" />
          <Link
            href={`/shop?category=${product.category}`}
            className="hover:text-white transition-colors capitalize"
          >
            {product.category}
          </Link>
          <ChevronRight className="w-3 h-3 text-white/30 shrink-0" />
          <span className="text-[#BFC3C8] truncate max-w-[200px]">{product.name}</span>
        </div>

        {/* Main Product Showcase Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Column: Media Stage & Gallery (7 cols) */}
          <div className="lg:col-span-7 space-y-4">
            {/* Central Media Stage — Bounded In-Box Pinch/Button Zoom + Lightbox Expand */}
            <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-black border border-white/10 shadow-[0_25px_70px_rgba(0,0,0,0.95)] select-none">
              <ZoomableImageBox
                src={images[activeImageIndex] || liveProduct.primaryImage}
                fallbackSrc={liveProduct.primaryImage}
                alt={liveProduct.name}
                resetKey={`${liveProduct.id}-${activeImageIndex}`}
                className="w-full h-full cursor-zoom-in"
                imgClassName="object-cover object-center filter brightness-105"
                onExpandClick={() => setIsLightboxOpen(true)}
                onTouchSwipeLeft={() => setActiveImageIndex((prev) => (prev + 1) % images.length)}
                onTouchSwipeRight={() =>
                  setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length)
                }
              />

              {/* BRUIN Hallmark */}
              {liveProduct.isHauteJoaillerie && (
                <div className="absolute bottom-3.5 left-3.5 z-10 pointer-events-none px-2.5 sm:px-3 py-1 rounded bg-[#BFC3C8] text-black text-[9px] sm:text-[10px] uppercase tracking-widest font-bold shadow-md">
                  BRUIN Signature Pick
                </div>
              )}
            </div>

            {/* Mobile Swipe Dots & Position Counter (< lg) */}
            <div className="flex lg:hidden items-center justify-between px-2 pt-0.5 text-[11px] font-mono text-white/50">
              <div className="flex items-center gap-1.5">
                {images.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      setActiveImageIndex(i);
                    }}
                    className={`h-1.5 rounded-full transition-all ${
                      activeImageIndex === i
                        ? "bg-white w-5"
                        : "bg-white/20 w-1.5"
                    }`}
                  />
                ))}
              </div>
              <span>
                {activeImageIndex + 1} / {images.length}
              </span>
            </div>

            {/* Visuals Thumbnail Row */}
            <div className="flex gap-2 sm:gap-3 overflow-x-auto pb-2 scrollbar-none">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setActiveImageIndex(idx);
                  }}
                  className={`relative w-16 h-16 sm:w-20 sm:h-20 shrink-0 rounded-xl overflow-hidden border transition-all cursor-pointer ${
                    activeImageIndex === idx
                      ? "border-[#BFC3C8] scale-105 shadow-md"
                      : "border-white/15 opacity-60 hover:opacity-100"
                  }`}
                >
                  <Image src={img} alt={`Angle ${idx + 1}`} fill className="object-cover" sizes="80px" />
                </button>
              ))}
            </div>
          </div>

          {/* Right Column: Pricing, Specs, Customization & Actions (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <div className="flex items-center text-[10px] uppercase tracking-[0.25em] text-[#BFC3C8] font-medium">
                <span>{product.collection}</span>
              </div>
              <h1 className="font-serif text-2xl sm:text-4xl text-white mt-1 leading-tight">
                {product.name}
              </h1>
              <p className="font-serif italic text-xs sm:text-sm text-white/50 mt-1">
                {product.frenchTitle}
              </p>
            </div>

            {/* Price Display */}
            <div className="space-y-2.5 py-3 border-y border-white/10">
              <div className="flex items-baseline gap-3 flex-wrap">
                <span className="text-2xl sm:text-3xl font-sans font-medium text-[#E8E8E8]">
                  {formatPrice(effectivePrice)}
                </span>
                <span className="text-sm sm:text-base font-sans text-white/50">
                  ({formatUSD(effectivePrice)} USD)
                </span>
                {effectiveOriginalPrice && (
                  <span className="text-sm sm:text-base font-sans line-through text-white/40">
                    {formatPrice(effectiveOriginalPrice)}
                  </span>
                )}
                {liveProduct.discountPercent && liveProduct.discountPercent > 0 ? (
                  <span className="px-2.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-mono font-bold">
                    {liveProduct.discountPercent}% OFF
                  </span>
                ) : null}
                {!isAvailable && (
                  <span className="px-2.5 py-0.5 rounded bg-red-600/20 border border-red-400/40 text-red-300 text-xs font-semibold uppercase tracking-wider">
                    {liveProduct.availabilityStatus === "sold" ? "Sold" : "Out of Stock"}
                  </span>
                )}
                <span className="text-[10px] sm:text-[11px] text-white/50 uppercase ml-auto">
                  Duties & Insured Courier Included
                </span>
              </div>

              {((liveProduct.discountPercent && liveProduct.discountPercent > 0) ||
                eligiblePromos.length > 0) &&
                isAvailable && (
                  <div className="p-3 rounded-xl bg-amber-300/10 border border-amber-300/25 text-xs">
                    <span className="text-amber-300 font-semibold uppercase tracking-widest text-[10px] block mb-0.5">
                      Special Discount Available
                    </span>
                    {eligiblePromos.length > 0 ? (
                      <p className="text-white/85">
                        Apply privilege code{" "}
                        <strong className="font-mono text-white">{eligiblePromos[0].code}</strong>{" "}
                        at checkout ({eligiblePromos[0].type === "percentage" ? `${eligiblePromos[0].value}% off` : `${formatPrice(eligiblePromos[0].value)} off`}
                        {eligiblePromos[0].minOrderValue > 0
                          ? ` on min order ${formatPrice(eligiblePromos[0].minOrderValue)}`
                          : ""}
                        ).
                      </p>
                    ) : (
                      <p className="text-white/85">
                        Exclusive {liveProduct.discountPercent}% vault price privilege is active on this piece.
                      </p>
                    )}
                  </div>
                )}
            </div>

            {/* Desktop Description */}
            <p className="hidden lg:block text-xs sm:text-sm text-white/70 font-sans leading-relaxed">
              {product.description}
            </p>

            {/* Mobile Expandable Description (< lg) */}
            <div className="block lg:hidden">
              <p className={`text-xs text-white/70 font-sans leading-relaxed ${!isDescExpanded ? "line-clamp-2" : ""}`}>
                {product.description}
              </p>
              <button
                onClick={() => setIsDescExpanded(!isDescExpanded)}
                className="text-[11px] font-mono text-[#BFC3C8] hover:text-white mt-1 underline cursor-pointer"
              >
                {isDescExpanded ? "Show less" : "Read full description"}
              </button>
            </div>

            {/* Size / Length Selector */}
            {product.availableSizes && product.availableSizes.length > 0 && (
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-white font-medium">Select Specification:</span>
                  <Link
                    href="/contact"
                    className="text-[#BFC3C8] text-[11px] hover:underline"
                  >
                    Bespoke Size Guidance
                  </Link>
                </div>
                <div className="flex flex-wrap gap-2">
                  {product.availableSizes.map((size) => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`px-3.5 py-2 rounded-lg text-xs font-sans transition-all cursor-pointer ${
                        selectedSize === size
                          ? "border border-[#BFC3C8] bg-[#BFC3C8]/15 text-white font-medium"
                          : "border border-white/15 bg-white/5 text-white/70 hover:border-white/30"
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Highlighted Optional Gifting Add-On near Add to Bag */}
            <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-300/35 space-y-2.5">
              <div
                onClick={() => setIsGiftWrapped(!isGiftWrapped)}
                className="flex items-center justify-between gap-3 cursor-pointer select-none"
              >
                <div className="flex items-center gap-2.5">
                  <Gift className="w-4 h-4 text-amber-300 shrink-0" />
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-xs font-semibold text-white">Optional Gift Packaging</p>
                      <span className="px-1.5 py-0.5 rounded bg-amber-300 text-black font-mono text-[10px] font-bold">
                        ₹99
                      </span>
                    </div>
                    <p className="text-[10px] text-white/65 mt-0.5">
                      Signature gift wrap &amp; personal note card (+₹99 extra) • Standard box &amp; pouch included
                    </p>
                  </div>
                </div>
                <label
                  onClick={(e) => e.stopPropagation()}
                  className="relative inline-flex items-center cursor-pointer shrink-0"
                >
                  <input
                    type="checkbox"
                    checked={isGiftWrapped}
                    onChange={(e) => setIsGiftWrapped(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-9 h-5 bg-white/20 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-amber-300"></div>
                </label>
              </div>
              {isGiftWrapped && (
                <input
                  type="text"
                  value={giftMessage}
                  onChange={(e) => setGiftMessage(e.target.value)}
                  placeholder="Write an optional gift message for the card..."
                  className="w-full px-3 py-2 rounded-lg bg-black/60 border border-amber-300/25 text-xs text-white placeholder-white/40 focus:border-amber-200 focus:outline-none"
                />
              )}
            </div>

            {/* Quantity Selector & Action Buttons */}
            <div className="space-y-3 pt-1">
              <div className="flex gap-2 sm:gap-3">
                {/* Quantity */}
                <div className="flex items-center border border-white/20 rounded-full px-3 py-1 bg-white/5">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="p-1 text-white/60 hover:text-white"
                  >
                    -
                  </button>
                  <span className="px-2.5 text-xs font-mono">{quantity}</span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="p-1 text-white/60 hover:text-white"
                  >
                    +
                  </button>
                </div>

                {/* Add to Bag Button (Spoiled Duckie Ivory Pill Style - Matches Image 2) */}
                <button
                  onClick={handleAddToCart}
                  disabled={isAdded || !isAvailable}
                  className={`flex-1 py-3.5 px-6 rounded-full font-semibold text-xs tracking-wider flex items-center justify-center gap-2 transition-all duration-300 ${
                    !isAvailable
                      ? "bg-white/10 text-red-300 border border-red-400/30 cursor-not-allowed"
                      : isAdded
                      ? "bg-emerald-400 text-black font-bold shadow-lg"
                      : "bg-[#f4f4f0] hover:bg-white text-black shadow-[0_4px_25px_rgba(255,255,255,0.25)] cursor-pointer active:scale-95"
                  }`}
                >
                  {!isAvailable ? (
                    <span>
                      {liveProduct.availabilityStatus === "sold" ? "Creation Sold" : "Out of Stock"}
                    </span>
                  ) : isAdded ? (
                    <>
                      <Check className="w-4 h-4 text-black" />
                      <span>Added to bag</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-4 h-4" />
                      <span>Add to bag</span>
                    </>
                  )}
                </button>

                {/* Wishlist */}
                <button
                  onClick={() => toggleWishlist(liveProduct)}
                  aria-label="Wishlist"
                  className={`p-3.5 rounded-full border transition-all cursor-pointer ${
                    isInWishlist(liveProduct.id)
                      ? "border-rose-400 bg-rose-500/20 text-rose-400"
                      : "border-white/20 hover:border-white/40 text-white"
                  }`}
                >
                  <Heart
                    className={`w-4 h-4 ${
                      isInWishlist(liveProduct.id) ? "fill-rose-400" : ""
                    }`}
                  />
                </button>
              </div>

              {/* Direct Buy Now */}
              <button
                onClick={handleBuyNow}
                disabled={!isAvailable}
                className={`w-full py-3 px-6 rounded-full border font-medium text-xs uppercase tracking-[0.2em] transition-colors ${
                  isAvailable
                    ? "bg-white/10 hover:bg-white/20 border-white/20 text-white cursor-pointer"
                    : "bg-white/5 border-white/10 text-white/30 cursor-not-allowed"
                }`}
              >
                {isAvailable ? "Instant Checkout" : "Currently Unavailable"}
              </button>
            </div>

            {/* Honest Everyday Packaging & Delivery Badges */}
            <div className="grid grid-cols-2 gap-3 pt-4 border-t border-white/10 text-xs text-white/70">
              <div className="flex items-center gap-2 p-3 rounded-lg bg-white/5 border border-white/5">
                <Truck className="w-4 h-4 text-[#BFC3C8] shrink-0" />
                <span className="text-[11px] leading-tight">Pan-India Tracked Shipping • Standard Box &amp; Pouch</span>
              </div>
              <div className="flex items-center gap-2 p-3 rounded-lg bg-white/5 border border-white/5">
                <ShieldCheck className="w-4 h-4 text-[#BFC3C8] shrink-0" />
                <span className="text-[11px] leading-tight">Anti-Tarnish Finish &amp; BRUIN Quality Check</span>
              </div>
            </div>

            {/* Delivery Pincode Estimator (Spoiled Duckie "When's it getting here?" Pattern) */}
            <div className="p-4 rounded-2xl bg-[#0d0d12] border border-white/10 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Truck className="w-4 h-4 text-[#BFC3C8]" />
                  <span className="text-xs uppercase tracking-wider font-semibold text-white">
                    When&apos;s it getting here?
                  </span>
                </div>
                <span className="text-[10px] font-mono text-emerald-400 font-medium">Pan-India Express</span>
              </div>
              <form onSubmit={handleCheckPincode} className="flex gap-2">
                <input
                  type="text"
                  maxLength={6}
                  value={pincodeInput}
                  onChange={(e) => setPincodeInput(e.target.value.replace(/\D/g, ""))}
                  placeholder="Enter 6-digit Pincode (e.g. 110001)"
                  className="flex-1 bg-black/60 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-white placeholder-white/30 font-mono focus:outline-none focus:border-white transition-colors"
                />
                <button
                  type="submit"
                  disabled={pincodeLoading || pincodeInput.length !== 6}
                  className="px-4 py-2 rounded-xl bg-white text-black hover:bg-[#BFC3C8] text-xs font-semibold uppercase tracking-wider transition-colors disabled:opacity-40 cursor-pointer"
                >
                  {pincodeLoading ? "..." : "Check"}
                </button>
              </form>
              {pincodeResult && (
                <div
                  className={`p-2.5 rounded-xl text-xs font-sans leading-relaxed ${
                    pincodeResult.success
                      ? "bg-emerald-950/40 border border-emerald-500/30 text-emerald-200"
                      : "bg-red-950/40 border border-red-500/30 text-red-200"
                  }`}
                >
                  {pincodeResult.message}
                </div>
              )}
            </div>

            {/* Desktop Informational Tabs (Specs / Design / Packaging) */}
            <div className="hidden lg:block pt-4 border-t border-white/10">
              <div className="flex border-b border-white/10 gap-6 text-xs font-sans pb-2">
                <button
                  onClick={() => setActiveTab("specifications")}
                  className={`cursor-pointer transition-colors ${
                    activeTab === "specifications"
                      ? "text-[#BFC3C8] font-semibold border-b-2 border-[#BFC3C8] -mb-[9px] pb-2"
                      : "text-white/60 hover:text-white"
                  }`}
                >
                  Material &amp; Specs
                </button>
                <button
                  onClick={() => setActiveTab("heritage")}
                  className={`cursor-pointer transition-colors ${
                    activeTab === "heritage"
                      ? "text-[#BFC3C8] font-semibold border-b-2 border-[#BFC3C8] -mb-[9px] pb-2"
                      : "text-white/60 hover:text-white"
                  }`}
                >
                  Design Story
                </button>
                <button
                  onClick={() => setActiveTab("packaging")}
                  className={`cursor-pointer transition-colors ${
                    activeTab === "packaging"
                      ? "text-[#BFC3C8] font-semibold border-b-2 border-[#BFC3C8] -mb-[9px] pb-2"
                      : "text-white/60 hover:text-white"
                  }`}
                >
                  Box &amp; Care
                </button>
              </div>

              <div className="pt-4 text-xs leading-relaxed text-white/70">
                {activeTab === "specifications" && (
                  <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                    <div>
                      <span className="text-white/40 block text-[11px]">Stone / Accent:</span>
                      <span className="text-white font-medium">{liveProduct.gemstone}</span>
                    </div>
                    <div>
                      <span className="text-white/40 block text-[11px]">Profile / Gauge:</span>
                      <span className="text-white font-medium">{liveProduct.caratWeight}</span>
                    </div>
                    <div>
                      <span className="text-white/40 block text-[11px]">Tone &amp; Finish:</span>
                      <span className="text-white font-medium">
                        {liveProduct.colorGrade} • {liveProduct.clarity}
                      </span>
                    </div>
                    <div>
                      <span className="text-white/40 block text-[11px]">Craft &amp; Cut:</span>
                      <span className="text-white font-medium">{liveProduct.cut}</span>
                    </div>
                    <div>
                      <span className="text-white/40 block text-[11px]">Base Material:</span>
                      <span className="text-white font-medium">{liveProduct.metal}</span>
                    </div>
                    <div>
                      <span className="text-white/40 block text-[11px]">Weight:</span>
                      <span className="text-white font-medium">{liveProduct.weight}</span>
                    </div>
                    <div className="col-span-2 pt-2 border-t border-white/5">
                      <span className="text-white/40 block text-[11px]">Quality Standard:</span>
                      <span className="text-[#E8E8E8] font-medium">{liveProduct.certificate}</span>
                    </div>
                  </div>
                )}

                {activeTab === "heritage" && (
                  <div className="space-y-3">
                    <p>{liveProduct.story}</p>
                    <p className="italic font-serif text-[#E8E8E8]">
                      Checked by BRUIN India for clean finish, clasp strength, and comfortable daily wear.
                    </p>
                  </div>
                )}

                {activeTab === "packaging" && (
                  <div className="space-y-2">
                    <p>
                      Every BRUIN order comes neatly packed in our standard protective box with a drawstring storage pouch for your chain, ring, or pendant.
                    </p>
                    <p>
                      To keep the anti-tarnish shine fresh, wipe gently with a dry cloth after wear and store inside the pouch when not in use.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Mobile Expandable Accordions (< lg) */}
            <div className="block lg:hidden pt-4 border-t border-white/10 space-y-2">
              {/* Accordion 1: Material & Specifications */}
              <div className="border border-white/10 rounded-xl overflow-hidden bg-white/5">
                <button
                  onClick={() => setIsSpecsExpanded(!isSpecsExpanded)}
                  className="w-full px-4 py-3 flex items-center justify-between text-xs font-medium text-white text-left"
                >
                  <span className="uppercase tracking-wider font-mono text-[11px]">Material &amp; Specs</span>
                  <ChevronDown className={`w-4 h-4 text-[#BFC3C8] transition-transform duration-200 ${isSpecsExpanded ? "rotate-180" : ""}`} />
                </button>
                {isSpecsExpanded && (
                  <div className="px-4 pb-4 pt-1 border-t border-white/5 grid grid-cols-2 gap-x-3 gap-y-2 text-xs text-white/80">
                    <div>
                      <span className="text-white/40 block text-[10px]">Accent</span>
                      <span className="text-white font-medium text-[11px]">{liveProduct.gemstone}</span>
                    </div>
                    <div>
                      <span className="text-white/40 block text-[10px]">Profile</span>
                      <span className="text-white font-medium text-[11px]">{liveProduct.caratWeight}</span>
                    </div>
                    <div>
                      <span className="text-white/40 block text-[10px]">Finish</span>
                      <span className="text-white font-medium text-[11px]">{liveProduct.colorGrade}</span>
                    </div>
                    <div>
                      <span className="text-white/40 block text-[10px]">Base Metal</span>
                      <span className="text-white font-medium text-[11px]">{liveProduct.metal}</span>
                    </div>
                    <div className="col-span-2 pt-1 border-t border-white/5">
                      <span className="text-white/40 block text-[10px]">Quality Check</span>
                      <span className="text-[#E8E8E8] font-medium text-[11px]">{liveProduct.certificate}</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Accordion 2: Packaging & Shipping */}
              <div className="border border-white/10 rounded-xl overflow-hidden bg-white/5">
                <button
                  onClick={() => setIsDeliveryExpanded(!isDeliveryExpanded)}
                  className="w-full px-4 py-3 flex items-center justify-between text-xs font-medium text-white text-left"
                >
                  <span className="uppercase tracking-wider font-mono text-[11px]">Box &amp; Delivery</span>
                  <ChevronDown className={`w-4 h-4 text-[#BFC3C8] transition-transform duration-200 ${isDeliveryExpanded ? "rotate-180" : ""}`} />
                </button>
                {isDeliveryExpanded && (
                  <div className="px-4 pb-4 pt-1 border-t border-white/5 space-y-2 text-xs text-white/80">
                    <p className="text-[11px] leading-relaxed">
                      Pan-India tracked delivery (flat ₹99 shipping; Partial COD &amp; online Razorpay checkout available).
                    </p>
                    <p className="text-[11px] leading-relaxed text-[#BFC3C8]">
                      Packed securely in a standard BRUIN protective box &amp; drawstring pouch.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Related Creations Section: 2 Columns on Mobile */}
        {relatedProducts.length > 0 && (
          <div className="mt-20 sm:mt-28 pt-12 sm:pt-16 border-t border-white/10">
            <div className="flex items-center justify-between mb-8">
              <div>
                <span className="text-[10px] uppercase tracking-[0.25em] text-[#BFC3C8]">
                  Style Pairings
                </span>
                <h3 className="font-serif text-2xl sm:text-3xl text-white mt-1">
                  You May Also Like
                </h3>
              </div>
              <Link
                href="/shop"
                className="text-xs uppercase tracking-[0.15em] text-[#BFC3C8] hover:text-white flex items-center gap-1.5 transition-colors"
              >
                <span>View All</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {relatedProducts.map((rel) => (
                <ProductCard key={rel.id} product={rel} aspectRatio="tall" />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Full-Screen High-Resolution Lightbox Modal (Portaled to document.body for exact viewport framing) */}
      {isLightboxOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            onClick={() => setIsLightboxOpen(false)}
            style={{ height: "100dvh" }}
            className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-2xl flex flex-col justify-between p-3 sm:p-8 overscroll-none"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex items-center justify-between gap-3 z-20 shrink-0"
            >
              <div className="text-xs font-mono text-white/75 truncate">
                Angle {activeImageIndex + 1} of {images.length} • {liveProduct.name}
              </div>
              <button
                type="button"
                onClick={() => setIsLightboxOpen(false)}
                aria-label="Close full-screen preview"
                className="p-2.5 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div
              onClick={(e) => e.stopPropagation()}
              style={{ height: "72dvh" }}
              className="relative w-full max-w-4xl mx-auto my-2 rounded-2xl overflow-hidden bg-[#060608] border border-white/15 flex items-center justify-center shrink-0"
            >
              <ZoomableImageBox
                src={images[activeImageIndex] || liveProduct.primaryImage}
                fallbackSrc={liveProduct.primaryImage}
                alt={liveProduct.name}
                resetKey={`lb-${liveProduct.id}-${activeImageIndex}`}
                className="w-full h-full"
                imgClassName="object-contain filter brightness-105"
                onTouchSwipeLeft={() => setActiveImageIndex((prev) => (prev + 1) % images.length)}
                onTouchSwipeRight={() =>
                  setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length)
                }
              />

              {/* Prev / Next Controls */}
              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveImageIndex((prev) => (prev > 0 ? prev - 1 : images.length - 1))
                    }
                    aria-label="Previous image"
                    className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 z-30 p-3 rounded-full bg-black/70 hover:bg-black text-white border border-white/20 backdrop-blur-md cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveImageIndex((prev) => (prev < images.length - 1 ? prev + 1 : 0))
                    }
                    aria-label="Next image"
                    className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 z-30 p-3 rounded-full bg-black/70 hover:bg-black text-white border border-white/20 backdrop-blur-md cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>

            <div
              onClick={(e) => e.stopPropagation()}
              className="flex justify-center gap-2 z-20 pb-2 shrink-0"
            >
              {images.map((_, i) => (
                <button
                  type="button"
                  key={i}
                  onClick={() => setActiveImageIndex(i)}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    activeImageIndex === i ? "w-8 bg-[#BFC3C8]" : "w-2 bg-white/30"
                  }`}
                />
              ))}
            </div>
          </div>,
          document.body
        )}

      <Footer />
    </main>
  );
}
