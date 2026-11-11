"use client";

import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Sparkles,
  Heart,
  ShoppingBag,
  ShieldCheck,
  Truck,
  Video,
  ChevronRight,
  ChevronLeft,
  ArrowRight,
  Check,
  Camera,
  RotateCw,
  Maximize2,
  X,
} from "lucide-react";
import { Header } from "@/components/navigation/Header";
import { Footer } from "@/components/navigation/Footer";
import { ProductCard } from "@/components/product/ProductCard";
import { Product } from "@/types";
import { PRODUCTS } from "@/data/products";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { useCurrency } from "@/context/CurrencyContext";
import { useVirtualTryOn } from "@/context/VirtualTryOnContext";

interface ProductDetailClientProps {
  product: Product;
}

export function ProductDetailClient({ product }: ProductDetailClientProps) {
  const router = useRouter();
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { formatPrice } = useCurrency();
  const { openTryOn } = useVirtualTryOn();

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState(
    product.availableSizes ? product.availableSizes[0] : ""
  );
  const [quantity, setQuantity] = useState(1);
  const [showVideo, setShowVideo] = useState(false);
  const [is360Mode, setIs360Mode] = useState(false);
  const [rotationAngle, setRotationAngle] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [isAdded, setIsAdded] = useState(false);
  const [activeTab, setActiveTab] = useState<"specifications" | "heritage" | "packaging">("specifications");

  const dragStartX = useRef(0);
  const startAngle = useRef(0);

  const images =
    product.galleryImages && product.galleryImages.length > 0
      ? product.galleryImages
      : [product.primaryImage, product.secondaryImage];

  // 360-Degree Drag Scrubbing Handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    if (!is360Mode) return;
    setIsDragging(true);
    dragStartX.current = e.clientX;
    startAngle.current = rotationAngle;
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !is360Mode) return;
    const deltaX = e.clientX - dragStartX.current;
    let newAngle = Math.round((startAngle.current + deltaX * 0.75) % 360);
    if (newAngle < 0) newAngle += 360;
    setRotationAngle(newAngle);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (!is360Mode) return;
    setIsDragging(true);
    dragStartX.current = e.touches[0].clientX;
    startAngle.current = rotationAngle;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging || !is360Mode) return;
    const deltaX = e.touches[0].clientX - dragStartX.current;
    let newAngle = Math.round((startAngle.current + deltaX * 0.75) % 360);
    if (newAngle < 0) newAngle += 360;
    setRotationAngle(newAngle);
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
  };

  const handleAddToCart = () => {
    addToCart(product, quantity, selectedSize, product.metal);
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 1500);
  };

  const handleBuyNow = () => {
    addToCart(product, quantity, selectedSize, product.metal);
    router.push("/checkout");
  };

  const relatedProducts = PRODUCTS.filter(
    (p) => p.id !== product.id && (p.category === product.category || p.gemstone === product.gemstone)
  ).slice(0, 4);

  // Compute which gallery image to highlight in 360 mode depending on quadrant
  const active360ImageIndex = images.length > 1
    ? Math.floor((rotationAngle / 360) * images.length) % images.length
    : 0;

  return (
    <main className="min-h-screen bg-[#050505] text-white">
      <Header />

      <div className="pt-24 sm:pt-28 pb-28 lg:pb-20 max-w-7xl mx-auto px-3 sm:px-6 md:px-12">
        {/* Breadcrumb Navigation */}
        <div className="flex items-center gap-2 text-xs text-white/50 mb-6 sm:mb-8 overflow-x-auto whitespace-nowrap scrollbar-none">
          <Link href="/" className="hover:text-white transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3 h-3 text-white/30 shrink-0" />
          <Link href="/shop" className="hover:text-white transition-colors">
            Jewellery
          </Link>
          <ChevronRight className="w-3 h-3 text-white/30 shrink-0" />
          <Link
            href={`/shop?category=${product.category}`}
            className="hover:text-white transition-colors capitalize"
          >
            {product.category}
          </Link>
          <ChevronRight className="w-3 h-3 text-white/30 shrink-0" />
          <span className="text-[#BFA77A] truncate max-w-[200px]">{product.name}</span>
        </div>

        {/* Main Product Showcase Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Column: Multi-Angle Visual Gallery, 360 Scrubber & Video (7 cols) */}
          <div className="lg:col-span-7 space-y-4">
            {/* Primary Viewport */}
            <div
              className={`relative aspect-square w-full rounded-2xl overflow-hidden bg-black border border-white/10 shadow-[0_20px_60px_rgba(0,0,0,0.9)] select-none ${
                is360Mode ? "cursor-grab active:cursor-grabbing" : ""
              }`}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
            >
              {showVideo && product.videoUrl ? (
                <video
                  src={product.videoUrl}
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="w-full h-full object-cover"
                />
              ) : is360Mode ? (
                /* 360-Degree Interactive Stage */
                <div className="relative w-full h-full flex items-center justify-center p-6 bg-[radial-gradient(circle_at_center,rgba(25,25,30,1)_0%,#000000_100%)]">
                  <div
                    className="relative w-4/5 h-4/5 transition-transform ease-out duration-75 will-change-transform"
                    style={{
                      transform: `perspective(900px) rotateY(${(rotationAngle % 360) - 180}deg) scale(1.05)`,
                    }}
                  >
                    <Image
                      src={images[active360ImageIndex] || product.primaryImage}
                      alt={`${product.name} 360 angle`}
                      fill
                      priority
                      className="object-contain filter brightness-110 drop-shadow-[0_15px_30px_rgba(0,0,0,0.8)]"
                      sizes="(max-width: 1024px) 100vw, 700px"
                    />

                    {/* Specular Light Bar Sweep */}
                    <div
                      className="absolute inset-0 pointer-events-none mix-blend-screen opacity-60"
                      style={{
                        background: `linear-gradient(${
                          (rotationAngle * 1.5) % 360
                        }deg, transparent 35%, rgba(255,255,255,0.7) 50%, transparent 65%)`,
                      }}
                    />
                  </div>

                  {/* 360 Drag & Angle HUD Overlay */}
                  <div className="absolute top-4 right-4 z-10 px-3 py-1.5 rounded-full bg-black/75 backdrop-blur-md border border-[#BFA77A]/40 text-[11px] text-[#DFCCA4] font-mono flex items-center gap-1.5 shadow-lg">
                    <RotateCw className="w-3.5 h-3.5 text-[#BFA77A] animate-spin" style={{ animationDuration: "8s" }} />
                    <span>{rotationAngle}° Perspective</span>
                  </div>

                  <div className="absolute bottom-4 inset-x-4 z-10 pointer-events-none flex justify-center">
                    <span className="px-3 py-1 rounded-full bg-black/80 backdrop-blur-md border border-white/15 text-[10px] text-white/70 uppercase tracking-widest">
                      Drag left / right to scrub 360°
                    </span>
                  </div>
                </div>
              ) : (
                /* High-Res Static Image Viewport */
                <div
                  className="relative w-full h-full cursor-zoom-in"
                  onClick={() => setIsLightboxOpen(true)}
                  title="Tap to view full-screen"
                >
                  <Image
                    src={images[activeImageIndex] || product.primaryImage}
                    alt={product.name}
                    fill
                    priority
                    className="object-cover object-center filter brightness-105"
                    sizes="(max-width: 1024px) 100vw, 700px"
                  />
                  <div className="absolute bottom-3 right-3 p-2 rounded-full bg-black/60 hover:bg-black text-white/80 border border-white/15 backdrop-blur-md transition-colors">
                    <Maximize2 className="w-4 h-4 text-[#BFA77A]" />
                  </div>
                </div>
              )}

              {/* Haute Joaillerie Hallmark */}
              {product.isHauteJoaillerie && (
                <div className="absolute top-3 left-3 sm:top-4 sm:left-4 z-10 px-2.5 sm:px-3 py-1 rounded bg-[#BFA77A] text-black text-[9px] sm:text-[10px] uppercase tracking-widest font-bold shadow-md">
                  Place Vendôme Masterwork
                </div>
              )}
            </div>

            {/* Interactive Mode Control Buttons (Still / 360° / Video) */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex items-center gap-2">
                {/* 360 Rotatable Mode Toggle */}
                <button
                  onClick={() => {
                    setIs360Mode(!is360Mode);
                    setShowVideo(false);
                  }}
                  className={`px-3.5 py-2 rounded-full text-xs font-sans uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer ${
                    is360Mode
                      ? "bg-[#BFA77A] text-black font-semibold shadow-md"
                      : "bg-white/5 hover:bg-white/10 text-white/80 border border-white/15"
                  }`}
                >
                  <RotateCw className="w-3.5 h-3.5" />
                  <span>360° Rotation Studio</span>
                </button>

                {/* Video Toggle if available */}
                {product.videoUrl && (
                  <button
                    onClick={() => {
                      setShowVideo(!showVideo);
                      setIs360Mode(false);
                    }}
                    className={`px-3.5 py-2 rounded-full text-xs font-sans uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer ${
                      showVideo
                        ? "bg-[#BFA77A] text-black font-semibold shadow-md"
                        : "bg-white/5 hover:bg-white/10 text-white/80 border border-white/15"
                    }`}
                  >
                    <Video className="w-3.5 h-3.5" />
                    <span>In Motion</span>
                  </button>
                )}
              </div>

              {/* Fullscreen Modal Trigger */}
              <button
                onClick={() => setIsLightboxOpen(true)}
                className="px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 text-white/70 hover:text-white border border-white/10 text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Maximize2 className="w-3.5 h-3.5 text-[#BFA77A]" />
                <span className="hidden sm:inline">Inspect High-Res</span>
              </button>
            </div>

            {/* 360 Angle Preset Pills when 360 mode active */}
            {is360Mode && (
              <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-3">
                <div className="flex items-center justify-between text-xs text-white/70">
                  <span className="font-medium text-[#DFCCA4]">Scrub Angle Slider</span>
                  <span className="font-mono text-white">{rotationAngle}° / 360°</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="360"
                  value={rotationAngle}
                  onChange={(e) => setRotationAngle(Number(e.target.value))}
                  className="w-full accent-[#BFA77A] cursor-ew-resize h-1.5 bg-white/15 rounded-lg appearance-none"
                />
                <div className="flex justify-between gap-1 pt-1">
                  {[
                    { label: "Front (0°)", val: 0 },
                    { label: "Quarter (90°)", val: 90 },
                    { label: "Pavilion (180°)", val: 180 },
                    { label: "Crown (270°)", val: 270 },
                  ].map((p) => (
                    <button
                      key={p.val}
                      onClick={() => setRotationAngle(p.val)}
                      className="px-2 py-1 rounded bg-black/50 hover:bg-white/10 text-[10px] text-white/70 hover:text-white border border-white/10 transition-colors"
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Thumbnail Row */}
            <div className="flex gap-2 sm:gap-3 overflow-x-auto pb-2 scrollbar-none">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setActiveImageIndex(idx);
                    setShowVideo(false);
                    setIs360Mode(false);
                  }}
                  className={`relative w-16 h-16 sm:w-20 sm:h-20 shrink-0 rounded-xl overflow-hidden border transition-all cursor-pointer ${
                    activeImageIndex === idx && !showVideo && !is360Mode
                      ? "border-[#BFA77A] scale-105 shadow-md"
                      : "border-white/15 opacity-60 hover:opacity-100"
                  }`}
                >
                  <Image src={img} alt={`Angle ${idx + 1}`} fill className="object-cover" sizes="80px" />
                </button>
              ))}
            </div>
          </div>

          {/* Right Column: Pricing, Specs, Customization, & Actions (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.25em] text-[#BFA77A] font-medium">
                <Sparkles className="w-3 h-3" />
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
            <div className="flex items-baseline gap-4 py-3 border-y border-white/10">
              <span className="text-2xl sm:text-3xl font-sans font-medium text-[#DFCCA4]">
                {formatPrice(product.price)}
              </span>
              {product.originalPrice && (
                <span className="text-sm sm:text-base font-sans line-through text-white/40">
                  {formatPrice(product.originalPrice)}
                </span>
              )}
              <span className="text-[10px] sm:text-[11px] text-white/50 uppercase ml-auto">
                Duties & Insured Courier Included
              </span>
            </div>

            <p className="text-xs sm:text-sm text-white/70 font-sans leading-relaxed">
              {product.description}
            </p>

            {/* Size / Length Selector */}
            {product.availableSizes && product.availableSizes.length > 0 && (
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-white font-medium">Select Specification:</span>
                  <Link
                    href="/contact"
                    className="text-[#BFA77A] text-[11px] hover:underline"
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
                          ? "border border-[#BFA77A] bg-[#BFA77A]/15 text-white font-medium"
                          : "border border-white/15 bg-white/5 text-white/70 hover:border-white/30"
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* AR Virtual Try-On Studio (Prominent Direct Trigger) */}
            <button
              onClick={() => openTryOn(product)}
              className="w-full py-3.5 px-5 rounded-2xl bg-gradient-to-r from-[#17171d] via-[#242119] to-[#17171d] hover:border-[#BFA77A] border border-[#BFA77A]/50 text-white font-sans text-xs uppercase tracking-[0.2em] font-semibold flex items-center justify-between gap-3 transition-all duration-300 shadow-[0_8px_30px_rgba(191,167,122,0.2)] group cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-full bg-[#BFA77A] text-black shadow-md group-hover:scale-110 transition-transform">
                  <Camera className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <div className="text-white group-hover:text-[#DFCCA4] font-bold text-xs">
                    Virtual Try-On Studio (Live AR)
                  </div>
                  <div className="text-[10px] text-white/50 tracking-normal capitalize font-normal">
                    Real-time camera fitting & Place Vendôme sizing
                  </div>
                </div>
              </div>
              <Sparkles className="w-4 h-4 text-[#BFA77A] group-hover:rotate-12 transition-transform" />
            </button>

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

                {/* Add to Bag (Acquire) */}
                <button
                  onClick={handleAddToCart}
                  disabled={isAdded}
                  className="flex-1 py-3.5 px-4 sm:px-6 rounded-full bg-[#BFA77A] hover:bg-white text-black font-semibold text-xs uppercase tracking-[0.18em] sm:tracking-[0.2em] flex items-center justify-center gap-2 transition-all duration-300 shadow-[0_4px_25px_rgba(191,167,122,0.35)] cursor-pointer"
                >
                  {isAdded ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-800" />
                      <span>Secured in Bag</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-4 h-4" />
                      <span>Acquire Creation</span>
                    </>
                  )}
                </button>

                {/* Wishlist */}
                <button
                  onClick={() => toggleWishlist(product)}
                  aria-label="Wishlist"
                  className={`p-3.5 rounded-full border transition-all cursor-pointer ${
                    isInWishlist(product.id)
                      ? "border-rose-400 bg-rose-500/20 text-rose-400"
                      : "border-white/20 hover:border-white/40 text-white"
                  }`}
                >
                  <Heart
                    className={`w-4 h-4 ${
                      isInWishlist(product.id) ? "fill-rose-400" : ""
                    }`}
                  />
                </button>
              </div>

              {/* Direct Buy Now */}
              <button
                onClick={handleBuyNow}
                className="w-full py-3 px-6 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white font-medium text-xs uppercase tracking-[0.2em] transition-colors cursor-pointer"
              >
                Instant Private Checkout
              </button>
            </div>

            {/* Trust and White Glove Delivery Badges */}
            <div className="grid grid-cols-2 gap-3 pt-4 border-t border-white/10 text-xs text-white/70">
              <div className="flex items-center gap-2 p-3 rounded-lg bg-white/5 border border-white/5">
                <Truck className="w-4 h-4 text-[#BFA77A] shrink-0" />
                <span className="text-[11px] leading-tight">Armored Courier & Insured Delivery</span>
              </div>
              <div className="flex items-center gap-2 p-3 rounded-lg bg-white/5 border border-white/5">
                <ShieldCheck className="w-4 h-4 text-[#BFA77A] shrink-0" />
                <span className="text-[11px] leading-tight">GIA Certified & Place Vendôme Seal</span>
              </div>
            </div>

            {/* Informational Tabs (Specs / Heritage / Packaging) */}
            <div className="pt-4 border-t border-white/10">
              <div className="flex border-b border-white/10 gap-6 text-xs font-sans pb-2">
                <button
                  onClick={() => setActiveTab("specifications")}
                  className={`cursor-pointer transition-colors ${
                    activeTab === "specifications"
                      ? "text-[#BFA77A] font-semibold border-b-2 border-[#BFA77A] -mb-[9px] pb-2"
                      : "text-white/60 hover:text-white"
                  }`}
                >
                  Gemological Specs
                </button>
                <button
                  onClick={() => setActiveTab("heritage")}
                  className={`cursor-pointer transition-colors ${
                    activeTab === "heritage"
                      ? "text-[#BFA77A] font-semibold border-b-2 border-[#BFA77A] -mb-[9px] pb-2"
                      : "text-white/60 hover:text-white"
                  }`}
                >
                  Maison Story
                </button>
                <button
                  onClick={() => setActiveTab("packaging")}
                  className={`cursor-pointer transition-colors ${
                    activeTab === "packaging"
                      ? "text-[#BFA77A] font-semibold border-b-2 border-[#BFA77A] -mb-[9px] pb-2"
                      : "text-white/60 hover:text-white"
                  }`}
                >
                  Packaging & Care
                </button>
              </div>

              <div className="pt-4 text-xs leading-relaxed text-white/70">
                {activeTab === "specifications" && (
                  <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                    <div>
                      <span className="text-white/40 block text-[11px]">Primary Gemstone:</span>
                      <span className="text-white font-medium">{product.gemstone}</span>
                    </div>
                    <div>
                      <span className="text-white/40 block text-[11px]">Carat Weight:</span>
                      <span className="text-white font-medium">{product.caratWeight}</span>
                    </div>
                    <div>
                      <span className="text-white/40 block text-[11px]">Color & Clarity:</span>
                      <span className="text-white font-medium">
                        {product.colorGrade} • {product.clarity}
                      </span>
                    </div>
                    <div>
                      <span className="text-white/40 block text-[11px]">Cut & Symmetry:</span>
                      <span className="text-white font-medium">{product.cut}</span>
                    </div>
                    <div>
                      <span className="text-white/40 block text-[11px]">Precious Metal:</span>
                      <span className="text-white font-medium">{product.metal}</span>
                    </div>
                    <div>
                      <span className="text-white/40 block text-[11px]">Total Net Weight:</span>
                      <span className="text-white font-medium">{product.weight}</span>
                    </div>
                    <div className="col-span-2 pt-2 border-t border-white/5">
                      <span className="text-white/40 block text-[11px]">Certificate of Origin:</span>
                      <span className="text-[#DFCCA4] font-medium">{product.certificate}</span>
                    </div>
                  </div>
                )}

                {activeTab === "heritage" && (
                  <div className="space-y-3">
                    <p>{product.story}</p>
                    <p className="italic font-serif text-[#DFCCA4]">
                      Every gemstone is hand-inspected by our Master Gemologist at Place Vendôme before being cast in noble metal.
                    </p>
                  </div>
                )}

                {activeTab === "packaging" && (
                  <div className="space-y-2">
                    <p>
                      Each creation arrives enclosed within a bespoke handmade green morocco leather coffret lined with French silk velvet.
                    </p>
                    <p>
                      Includes the Maison Vendôme Certificate of Authenticity, GIA Master Dossier, and an archival travel pouch.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Related Masterpieces Section: 2 Columns on Mobile */}
        {relatedProducts.length > 0 && (
          <div className="mt-20 sm:mt-28 pt-12 sm:pt-16 border-t border-white/10">
            <div className="flex items-center justify-between mb-8">
              <div>
                <span className="text-[10px] uppercase tracking-[0.25em] text-[#BFA77A]">
                  Harmonious Pairings
                </span>
                <h3 className="font-serif text-2xl sm:text-3xl text-white mt-1">
                  Complete the Haute Parure
                </h3>
              </div>
              <Link
                href="/shop"
                className="text-xs uppercase tracking-[0.15em] text-[#BFA77A] hover:text-white flex items-center gap-1.5 transition-colors"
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

      {/* Mobile Sticky Bottom Action Bar (Price, Try On, Acquire) */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#0a0a0d]/95 backdrop-blur-xl border-t border-white/10 p-3 px-4 flex items-center justify-between gap-3 shadow-[0_-10px_35px_rgba(0,0,0,0.85)]">
        <div className="flex flex-col min-w-0">
          <span className="text-[9px] uppercase tracking-wider text-[#BFA77A] font-medium truncate">
            {product.caratWeight.split(" ")[0]} • {product.metal.split(" ")[0]}
          </span>
          <span className="text-base sm:text-lg font-sans font-bold text-[#DFCCA4]">
            {formatPrice(product.price)}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => openTryOn(product)}
            title="Virtual Try-On"
            className="p-2.5 rounded-full bg-white/10 hover:bg-[#BFA77A] text-white hover:text-black border border-[#BFA77A]/40 transition-colors cursor-pointer shadow-md"
          >
            <Camera className="w-4 h-4 text-[#BFA77A] hover:text-black" />
          </button>

          <button
            onClick={handleAddToCart}
            disabled={isAdded}
            className="py-2.5 px-4 sm:px-5 rounded-full bg-[#BFA77A] hover:bg-white text-black font-semibold text-xs uppercase tracking-wider flex items-center gap-1.5 transition-colors shadow-lg cursor-pointer"
          >
            {isAdded ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-800" />
                <span>Added</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>Acquire</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Full-Screen High-Resolution Lightbox Modal */}
      {isLightboxOpen && (
        <div className="fixed inset-0 z-50 bg-black/95 backdrop-blur-2xl flex flex-col justify-between p-4 sm:p-8 animate-in fade-in duration-200">
          <div className="flex items-center justify-between z-10">
            <div className="text-xs font-mono text-white/60">
              Angle {activeImageIndex + 1} of {images.length} • {product.name}
            </div>
            <button
              onClick={() => setIsLightboxOpen(false)}
              className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="relative flex-1 w-full max-w-4xl mx-auto flex items-center justify-center my-4">
            <Image
              src={images[activeImageIndex] || product.primaryImage}
              alt={product.name}
              fill
              className="object-contain filter brightness-105"
              sizes="100vw"
            />

            {/* Prev / Next Controls */}
            {images.length > 1 && (
              <>
                <button
                  onClick={() =>
                    setActiveImageIndex((prev) => (prev > 0 ? prev - 1 : images.length - 1))
                  }
                  className="absolute left-2 sm:left-4 p-3 rounded-full bg-black/60 hover:bg-black text-white border border-white/20 backdrop-blur-md"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  onClick={() =>
                    setActiveImageIndex((prev) => (prev < images.length - 1 ? prev + 1 : 0))
                  }
                  className="absolute right-2 sm:right-4 p-3 rounded-full bg-black/60 hover:bg-black text-white border border-white/20 backdrop-blur-md"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}
          </div>

          <div className="flex justify-center gap-2 z-10 pb-2">
            {images.map((_, i) => (
              <button
                key={i}
                onClick={() => setActiveImageIndex(i)}
                className={`h-1.5 rounded-full transition-all ${
                  activeImageIndex === i ? "w-8 bg-[#BFA77A]" : "w-2 bg-white/30"
                }`}
              />
            ))}
          </div>
        </div>
      )}

      <Footer />
    </main>
  );
}
