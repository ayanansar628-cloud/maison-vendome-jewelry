"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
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
} from "lucide-react";
import { Header } from "@/components/navigation/Header";
import { Footer } from "@/components/navigation/Footer";
import { ProductCard } from "@/components/product/ProductCard";
import { Jewellery3DCanvas } from "@/components/3d/Jewellery3DCanvas";
import { ProductReviewsAmazonStyle } from "@/components/product/ProductReviewsAmazonStyle";
import { Product } from "@/types";
import { PRODUCTS } from "@/data/products";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { useCurrency } from "@/context/CurrencyContext";

interface ProductDetailClientProps {
  product: Product;
}

type ViewMode = "visuals" | "motion";

const MOTION_STAGES = [
  { id: 1, name: "1. Front View", description: "Front-facing high jewellery silhouette" },
  { id: 2, name: "2. Drift Left", description: "Smooth transition toward left perspective" },
  { id: 3, name: "3. Side Profile", description: "Precision profile angle and claw architecture" },
  { id: 4, name: "4. Sweep Right", description: "Smooth lateral glide toward right perspective" },
  { id: 5, name: "5. Back View", description: "Under-gallery setting and hallmark inspection" },
  { id: 6, name: "6. Close-Up", description: "Macro detailing into pavilion facets" },
  { id: 7, name: "7. Rotational Orbit", description: "Continuous rotational orbit with prismatic flare" },
  { id: 8, name: "8. Front Finish", description: "Flawless resolution to original front presentation" },
];

export function ProductDetailClient({ product }: ProductDetailClientProps) {
  const router = useRouter();
  const { addToCart, resolveLiveProduct, getProductPromos, liveProducts } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { formatPrice } = useCurrency();

  const liveProduct = resolveLiveProduct(product);
  const eligiblePromos = getProductPromos(liveProduct);
  const isAvailable =
    liveProduct.inStock !== false && liveProduct.availabilityStatus !== "sold";
  const effectivePrice = liveProduct.price;
  const effectiveOriginalPrice =
    liveProduct.originalPrice && liveProduct.originalPrice > liveProduct.price
      ? liveProduct.originalPrice
      : undefined;

  // Mode Selection: "visuals" | "3d" | "motion"
  const [activeMode, setActiveMode] = useState<ViewMode>("visuals");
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
          message: `Armored delivery available to ${data.district}, ${data.state} in 2-3 business days. Complimentary White-Glove Insurance included.`,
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

  // In Motion interactive state
  const [motionStage, setMotionStage] = useState(1);
  const [isMotionPlaying, setIsMotionPlaying] = useState(true);

  // Mobile Accordion States
  const [isDescExpanded, setIsDescExpanded] = useState(false);
  const [isSpecsExpanded, setIsSpecsExpanded] = useState(false);
  const [isDeliveryExpanded, setIsDeliveryExpanded] = useState(false);

  // Mobile Touch Swipe Refs
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);

  const images =
    product.galleryImages && product.galleryImages.length > 0
      ? product.galleryImages
      : [product.primaryImage, product.secondaryImage].filter(Boolean);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.targetTouches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.targetTouches[0].clientX;
  };

  const handleTouchEnd = () => {
    if (touchStartX.current === null || touchEndX.current === null) return;
    const distance = touchStartX.current - touchEndX.current;
    if (distance > 45) {
      // Swiped Left -> Next
      setActiveImageIndex((prev) => (prev + 1) % images.length);
      setActiveMode("visuals");
    } else if (distance < -45) {
      // Swiped Right -> Prev
      setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
      setActiveMode("visuals");
    }
    touchStartX.current = null;
    touchEndX.current = null;
  };

  // Synchronize state and preload all product images immediately on product change
  useEffect(() => {
    setActiveImageIndex(0);
    setActiveMode("visuals");
    setSelectedSize(product.availableSizes ? product.availableSizes[0] : "");
    setQuantity(1);
    setMotionStage(1);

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

  // Automated In-Motion sequence player
  useEffect(() => {
    if (activeMode !== "motion" || !isMotionPlaying) return;

    const interval = setInterval(() => {
      setMotionStage((prev) => (prev >= 8 ? 1 : prev + 1));
    }, 2800);

    return () => clearInterval(interval);
  }, [activeMode, isMotionPlaying]);

  // Compute In-Motion dynamic transform based on stage
  const getMotionTransform = () => {
    switch (motionStage) {
      case 1: // Front
        return {
          transform: "scale(1.0) translate3d(0px, 0px, 0px) rotateY(0deg)",
          img: product.primaryImage,
        };
      case 2: // Left drift
        return {
          transform: "scale(1.05) translate3d(-35px, 0px, 20px) rotateY(-18deg)",
          img: product.primaryImage,
        };
      case 3: // Side angle
        return {
          transform: "scale(1.15) translate3d(-15px, -10px, 40px) rotateY(45deg)",
          img: product.secondaryImage || product.primaryImage,
        };
      case 4: // Sweep right
        return {
          transform: "scale(1.12) translate3d(35px, 0px, 30px) rotateY(25deg)",
          img: product.secondaryImage || product.primaryImage,
        };
      case 5: // Back view
        return {
          transform: "scale(1.08) translate3d(0px, 0px, 20px) rotateY(180deg)",
          img: product.secondaryImage || product.primaryImage,
        };
      case 6: // Close-up detailing
        return {
          transform: "scale(1.48) translate3d(0px, -20px, 60px) rotateY(0deg)",
          img: product.primaryImage,
        };
      case 7: // Orbit
        return {
          transform: "scale(1.1) translate3d(0px, 0px, 40px) rotateY(360deg)",
          img: product.primaryImage,
        };
      case 8: // Front finish
      default:
        return {
          transform: "scale(1.05) translate3d(0px, 0px, 0px) rotateY(0deg)",
          img: product.primaryImage,
        };
    }
  };

  const handleAddToCart = () => {
    if (!isAvailable) return;
    addToCart(liveProduct, quantity, selectedSize, liveProduct.metal as never);
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 1500);
  };

  const handleBuyNow = () => {
    if (!isAvailable) return;
    addToCart(liveProduct, quantity, selectedSize, liveProduct.metal as never);
    router.push("/checkout");
  };

  const relatedProducts = (liveProducts.length > 0 ? liveProducts : PRODUCTS).filter(
    (p) => p.id !== liveProduct.id && (p.category === liveProduct.category || p.gemstone === liveProduct.gemstone)
  ).slice(0, 4);

  return (
    <main className="min-h-screen bg-[#000000] text-white">
      <Header />

      <div className="pt-24 sm:pt-28 pb-28 lg:pb-20 max-w-7xl mx-auto px-4 sm:px-6 md:px-12">
        {/* Breadcrumb Navigation */}
        <div className="flex items-center gap-2 text-xs text-white/50 mb-6 sm:mb-8 overflow-x-auto whitespace-nowrap scrollbar-none">
          <Link href="/" className="hover:text-white transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3 h-3 text-white/30 shrink-0" />
          <Link href="/shop" className="hover:text-white transition-colors">
            High Jewellery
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
          {/* Left Column: Media Stage & Mode Selectors (7 cols) */}
          <div className="lg:col-span-7 space-y-4">
            {/* Mode Switcher Tabs: 1. View Visuals | 2. In Motion */}
            <div className="flex items-center justify-between p-1.5 rounded-2xl bg-[#0f0f14] border border-white/10 text-xs">
              <button
                onClick={() => setActiveMode("visuals")}
                className={`flex-1 py-2.5 px-3 rounded-xl uppercase tracking-wider font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  activeMode === "visuals"
                    ? "bg-[#BFC3C8] text-black shadow-md"
                    : "text-white/70 hover:text-white"
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span className="text-[11px] sm:text-xs">View Visuals</span>
              </button>

              <button
                onClick={() => {
                  setActiveMode("motion");
                  setMotionStage(1);
                  setIsMotionPlaying(true);
                }}
                className={`flex-1 py-2.5 px-3 rounded-xl uppercase tracking-wider font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  activeMode === "motion"
                    ? "bg-[#BFC3C8] text-black shadow-md"
                    : "text-white/70 hover:text-white"
                }`}
              >
                <Film className="w-3.5 h-3.5" />
                <span className="text-[11px] sm:text-xs">In Motion</span>
              </button>
            </div>

            {/* Central Media Stage (Touch Swipe enabled for Mobile) */}
            <div
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
              className="relative aspect-square w-full rounded-2xl overflow-hidden bg-black border border-white/10 shadow-[0_25px_70px_rgba(0,0,0,0.95)] select-none"
            >
              {/* =========================================================
                  MODE 1: VIEW VISUALS (Still & Lifestyle Gallery)
              ========================================================= */}
              {activeMode === "visuals" && (
                <div
                  className="relative w-full h-full cursor-zoom-in group"
                  onClick={() => setIsLightboxOpen(true)}
                  title="Click to inspect full-screen high resolution"
                >
                  <Image
                    key={`${product.id}-${activeImageIndex}`}
                    src={images[activeImageIndex] || product.primaryImage}
                    alt={product.name}
                    fill
                    priority
                    className="object-cover object-center filter brightness-105 transition-transform duration-500 group-hover:scale-103 animate-fadeIn"
                    sizes="(max-width: 1024px) 100vw, 700px"
                  />
                  <div className="absolute bottom-4 right-4 p-2.5 rounded-full bg-black/60 hover:bg-black text-white/90 border border-white/20 backdrop-blur-md transition-colors shadow-lg">
                    <Maximize2 className="w-4 h-4 text-[#BFC3C8]" />
                  </div>
                </div>
              )}

              {/* =========================================================
                  MODE 2: IN MOTION (8-Stage Cinematic Sequence)
              ========================================================= */}
              {activeMode === "motion" && (
                <div className="relative w-full h-full flex items-center justify-center bg-[radial-gradient(circle_at_center,rgba(22,22,28,1)_0%,#030305_100%)] p-6 overflow-hidden">
                  {(() => {
                    const m = getMotionTransform();
                    return (
                      <div
                        className="relative w-4/5 h-4/5 transition-all duration-1000 ease-in-out will-change-transform"
                        style={{
                          transform: `perspective(1000px) ${m.transform}`,
                        }}
                      >
                        <Image
                          key={`${product.id}-motion-${motionStage}`}
                          src={m.img}
                          alt={`${product.name} in motion stage ${motionStage}`}
                          fill
                          priority
                          className="object-contain filter brightness-110 drop-shadow-[0_25px_50px_rgba(0,0,0,0.9)] animate-fadeIn"
                          sizes="(max-width: 1024px) 100vw, 700px"
                        />

                        {/* Light Shimmer Pulse */}
                        <div
                          className="absolute inset-0 pointer-events-none mix-blend-screen opacity-70"
                          style={{
                            background: `linear-gradient(${
                              motionStage * 45
                            }deg, transparent 35%, rgba(255,255,255,0.6) 50%, transparent 65%)`,
                          }}
                        />
                      </div>
                    );
                  })()}

                  {/* Active Motion Stage Badge */}
                  <div className="absolute top-4 left-4 z-10 px-3 py-1.5 rounded-full bg-black/80 backdrop-blur-md border border-[#BFC3C8]/50 text-[10px] text-[#E8E8E8] uppercase tracking-wider font-semibold shadow-lg">
                    {MOTION_STAGES[motionStage - 1].name}
                  </div>

                  {/* Motion Playback Controls */}
                  <div className="absolute top-4 right-4 z-10 flex items-center gap-2">
                    <button
                      onClick={() => setIsMotionPlaying(!isMotionPlaying)}
                      className="p-2 rounded-full bg-black/80 hover:bg-[#BFC3C8] text-white hover:text-black border border-white/20 transition-all cursor-pointer shadow-lg"
                      title={isMotionPlaying ? "Pause Motion" : "Play Motion"}
                    >
                      {isMotionPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                    </button>
                    <button
                      onClick={() => setMotionStage(1)}
                      className="p-2 rounded-full bg-black/80 hover:bg-white text-white hover:text-black border border-white/20 transition-all cursor-pointer shadow-lg"
                      title="Restart Animation"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Bottom Stage Progress Bar */}
                  <div className="absolute bottom-4 inset-x-6 z-10 flex flex-col gap-1.5">
                    <div className="flex justify-between text-[10px] text-white/70 font-mono">
                      <span>{MOTION_STAGES[motionStage - 1].description}</span>
                      <span>{motionStage} / 8</span>
                    </div>
                    <div className="w-full h-1 bg-white/15 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#BFC3C8] transition-all duration-300"
                        style={{ width: `${(motionStage / 8) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Haute Joaillerie Hallmark */}
              {product.isHauteJoaillerie && (
                <div className="absolute bottom-4 left-4 z-10 px-2.5 sm:px-3 py-1 rounded bg-[#BFC3C8] text-black text-[9px] sm:text-[10px] uppercase tracking-widest font-bold shadow-md">
                  Place Vendôme Masterwork
                </div>
              )}
            </div>

            {/* Contextual Mode Controls Underneath Viewport */}

            {/* In-Motion 8-Stage Direct Selector Pills */}
            {activeMode === "motion" && (
              <div className="p-3.5 rounded-xl bg-[#0d0d12] border border-white/10 space-y-2">
                <span className="text-[10px] uppercase tracking-wider text-[#BFC3C8] font-semibold block">
                  Motion Choreography Stages
                </span>
                <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5 text-[10px]">
                  {MOTION_STAGES.map((stg) => (
                    <button
                      key={stg.id}
                      onClick={() => {
                        setMotionStage(stg.id);
                        setIsMotionPlaying(false);
                      }}
                      className={`py-1.5 px-1 rounded border text-center transition-all truncate ${
                        motionStage === stg.id
                          ? "bg-[#BFC3C8] text-black font-bold border-[#BFC3C8]"
                          : "bg-black/50 hover:bg-white/10 text-white/70 border-white/10"
                      }`}
                      title={stg.description}
                    >
                      {stg.id}. {stg.name.split(" ")[1]}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Mobile Swipe Dots & Position Counter (< lg) */}
            <div className="flex lg:hidden items-center justify-between px-2 pt-0.5 text-[11px] font-mono text-white/50">
              <div className="flex items-center gap-1.5">
                {images.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      setActiveImageIndex(i);
                      setActiveMode("visuals");
                    }}
                    className={`h-1.5 rounded-full transition-all ${
                      activeImageIndex === i && activeMode === "visuals"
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
                    setActiveMode("visuals");
                  }}
                  className={`relative w-16 h-16 sm:w-20 sm:h-20 shrink-0 rounded-xl overflow-hidden border transition-all cursor-pointer ${
                    activeImageIndex === idx && activeMode === "visuals"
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
              <div className="flex items-baseline gap-4 flex-wrap">
                <span className="text-2xl sm:text-3xl font-sans font-medium text-[#E8E8E8]">
                  {formatPrice(effectivePrice)}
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

            {/* Quantity Selector & Action Buttons */}
            <div className="space-y-3 pt-2">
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
                  disabled={isAdded || !isAvailable}
                  className={`flex-1 py-3.5 px-4 sm:px-6 rounded-full font-semibold text-xs uppercase tracking-[0.18em] sm:tracking-[0.2em] flex items-center justify-center gap-2 transition-all duration-300 ${
                    !isAvailable
                      ? "bg-white/10 text-red-300 border border-red-400/30 cursor-not-allowed"
                      : "bg-[#BFC3C8] hover:bg-white text-black shadow-[0_4px_25px_rgba(191,195,200,0.35)] cursor-pointer"
                  }`}
                >
                  {!isAvailable ? (
                    <span>
                      {liveProduct.availabilityStatus === "sold" ? "Creation Sold" : "Out of Stock"}
                    </span>
                  ) : isAdded ? (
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
                {isAvailable ? "Instant Private Checkout" : "Currently Unavailable"}
              </button>
            </div>

            {/* Trust and White Glove Delivery Badges */}
            <div className="grid grid-cols-2 gap-3 pt-4 border-t border-white/10 text-xs text-white/70">
              <div className="flex items-center gap-2 p-3 rounded-lg bg-white/5 border border-white/5">
                <Truck className="w-4 h-4 text-[#BFC3C8] shrink-0" />
                <span className="text-[11px] leading-tight">Armored Courier & Insured Delivery</span>
              </div>
              <div className="flex items-center gap-2 p-3 rounded-lg bg-white/5 border border-white/5">
                <ShieldCheck className="w-4 h-4 text-[#BFC3C8] shrink-0" />
                <span className="text-[11px] leading-tight">GIA Certified & Place Vendôme Seal</span>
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

            {/* Desktop Informational Tabs (Specs / Heritage / Packaging) */}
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
                  Gemological Specs
                </button>
                <button
                  onClick={() => setActiveTab("heritage")}
                  className={`cursor-pointer transition-colors ${
                    activeTab === "heritage"
                      ? "text-[#BFC3C8] font-semibold border-b-2 border-[#BFC3C8] -mb-[9px] pb-2"
                      : "text-white/60 hover:text-white"
                  }`}
                >
                  Maison Story
                </button>
                <button
                  onClick={() => setActiveTab("packaging")}
                  className={`cursor-pointer transition-colors ${
                    activeTab === "packaging"
                      ? "text-[#BFC3C8] font-semibold border-b-2 border-[#BFC3C8] -mb-[9px] pb-2"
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
                      <span className="text-[#E8E8E8] font-medium">{product.certificate}</span>
                    </div>
                  </div>
                )}

                {activeTab === "heritage" && (
                  <div className="space-y-3">
                    <p>{product.story}</p>
                    <p className="italic font-serif text-[#E8E8E8]">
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

            {/* Mobile Expandable Accordions (< lg) */}
            <div className="block lg:hidden pt-4 border-t border-white/10 space-y-2">
              {/* Accordion 1: Gemological Specifications */}
              <div className="border border-white/10 rounded-xl overflow-hidden bg-white/5">
                <button
                  onClick={() => setIsSpecsExpanded(!isSpecsExpanded)}
                  className="w-full px-4 py-3 flex items-center justify-between text-xs font-medium text-white text-left"
                >
                  <span className="uppercase tracking-wider font-mono text-[11px]">Gemological Specs</span>
                  <ChevronDown className={`w-4 h-4 text-[#BFC3C8] transition-transform duration-200 ${isSpecsExpanded ? "rotate-180" : ""}`} />
                </button>
                {isSpecsExpanded && (
                  <div className="px-4 pb-4 pt-1 border-t border-white/5 grid grid-cols-2 gap-x-3 gap-y-2 text-xs text-white/80">
                    <div>
                      <span className="text-white/40 block text-[10px]">Gemstone</span>
                      <span className="text-white font-medium text-[11px]">{product.gemstone}</span>
                    </div>
                    <div>
                      <span className="text-white/40 block text-[10px]">Carat Weight</span>
                      <span className="text-white font-medium text-[11px]">{product.caratWeight}</span>
                    </div>
                    <div>
                      <span className="text-white/40 block text-[10px]">Color & Clarity</span>
                      <span className="text-white font-medium text-[11px]">{product.colorGrade} • {product.clarity}</span>
                    </div>
                    <div>
                      <span className="text-white/40 block text-[10px]">Metal</span>
                      <span className="text-white font-medium text-[11px]">{product.metal}</span>
                    </div>
                    <div className="col-span-2 pt-1 border-t border-white/5">
                      <span className="text-white/40 block text-[10px]">Certification</span>
                      <span className="text-[#E8E8E8] font-medium text-[11px]">{product.certificate}</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Accordion 2: Delivery & Place Vendôme Guarantee */}
              <div className="border border-white/10 rounded-xl overflow-hidden bg-white/5">
                <button
                  onClick={() => setIsDeliveryExpanded(!isDeliveryExpanded)}
                  className="w-full px-4 py-3 flex items-center justify-between text-xs font-medium text-white text-left"
                >
                  <span className="uppercase tracking-wider font-mono text-[11px]">Delivery & Guarantee</span>
                  <ChevronDown className={`w-4 h-4 text-[#BFC3C8] transition-transform duration-200 ${isDeliveryExpanded ? "rotate-180" : ""}`} />
                </button>
                {isDeliveryExpanded && (
                  <div className="px-4 pb-4 pt-1 border-t border-white/5 space-y-2 text-xs text-white/80">
                    <p className="text-[11px] leading-relaxed">
                      Complimentary armored courier delivery with 100% full-value insurance coverage.
                    </p>
                    <p className="text-[11px] leading-relaxed text-[#BFC3C8]">
                      Delivered in handcrafted green morocco leather box with official GIA dossier.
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
                <span className="text-[10px] uppercase tracking-[0.25em] text-[#BFC3C8]">
                  Harmonious Pairings
                </span>
                <h3 className="font-serif text-2xl sm:text-3xl text-white mt-1">
                  Complete the Haute Parure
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

      {/* Mobile Sticky Bottom Action Bar (Price, In-Motion / 3D Toggle, Acquire) */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#0a0a0d]/95 backdrop-blur-xl border-t border-white/10 p-3 px-4 flex items-center justify-between gap-3 shadow-[0_-10px_35px_rgba(0,0,0,0.85)]">
        <div className="flex flex-col min-w-0">
          <span className="text-[9px] uppercase tracking-wider text-[#BFC3C8] font-medium truncate">
            {liveProduct.caratWeight.split(" ")[0]} • {liveProduct.metal.split(" ")[0]}
          </span>
          <span className="text-base sm:text-lg font-sans font-bold text-[#E8E8E8]">
            {formatPrice(effectivePrice)}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => setActiveMode(activeMode === "motion" ? "visuals" : "motion")}
            className="p-2.5 rounded-full bg-white/10 hover:bg-[#BFC3C8] text-white hover:text-black border border-white/20 transition-colors cursor-pointer shadow-md text-xs flex items-center gap-1.5"
          >
            <Film className="w-3.5 h-3.5 text-[#BFC3C8]" />
            <span className="text-[10px] uppercase font-bold">{activeMode === "motion" ? "Photos" : "In Motion"}</span>
          </button>

          <button
            onClick={handleAddToCart}
            disabled={isAdded || !isAvailable}
            className={`py-2.5 px-4 sm:px-5 rounded-full font-semibold text-xs uppercase tracking-wider flex items-center gap-1.5 transition-colors shadow-lg ${
              !isAvailable
                ? "bg-white/10 text-red-300 border border-red-400/30 cursor-not-allowed"
                : "bg-[#BFC3C8] hover:bg-white text-black cursor-pointer"
            }`}
          >
            {!isAvailable ? (
              <span>{liveProduct.availabilityStatus === "sold" ? "Sold" : "Unavailable"}</span>
            ) : isAdded ? (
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
              className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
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
                  className="absolute left-2 sm:left-4 p-3 rounded-full bg-black/60 hover:bg-black text-white border border-white/20 backdrop-blur-md cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  onClick={() =>
                    setActiveImageIndex((prev) => (prev < images.length - 1 ? prev + 1 : 0))
                  }
                  className="absolute right-2 sm:right-4 p-3 rounded-full bg-black/60 hover:bg-black text-white border border-white/20 backdrop-blur-md cursor-pointer"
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
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  activeImageIndex === i ? "w-8 bg-[#BFC3C8]" : "w-2 bg-white/30"
                }`}
              />
            ))}
          </div>
        </div>
      )}

      {/* Verified Patron Appraisals for this Creation */}
      <ProductReviewsAmazonStyle product={product} />

      <Footer />
    </main>
  );
}
