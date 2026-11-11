"use client";

import React, { useState } from "react";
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
  ArrowRight,
  Check,
} from "lucide-react";
import { Header } from "@/components/navigation/Header";
import { Footer } from "@/components/navigation/Footer";
import { ProductCard } from "@/components/product/ProductCard";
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
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { formatPrice } = useCurrency();

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState(
    product.availableSizes ? product.availableSizes[0] : ""
  );
  const [quantity, setQuantity] = useState(1);
  const [showVideo, setShowVideo] = useState(false);
  const [isAdded, setIsAdded] = useState(false);
  const [activeTab, setActiveTab] = useState<"specifications" | "heritage" | "packaging">("specifications");

  const images =
    product.galleryImages && product.galleryImages.length > 0
      ? product.galleryImages
      : [product.primaryImage, product.secondaryImage];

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

  return (
    <main className="min-h-screen bg-[#050505] text-white">
      <Header />

      <div className="pt-28 pb-20 max-w-7xl mx-auto px-6 md:px-12">
        {/* Breadcrumb Navigation */}
        <div className="flex items-center gap-2 text-xs text-white/50 mb-8 overflow-x-auto whitespace-nowrap">
          <Link href="/" className="hover:text-white transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3 h-3 text-white/30" />
          <Link href="/shop" className="hover:text-white transition-colors">
            Jewellery
          </Link>
          <ChevronRight className="w-3 h-3 text-white/30" />
          <Link
            href={`/shop?category=${product.category}`}
            className="hover:text-white transition-colors capitalize"
          >
            {product.category}
          </Link>
          <ChevronRight className="w-3 h-3 text-white/30" />
          <span className="text-[#BFA77A] truncate">{product.name}</span>
        </div>

        {/* Main Product Showcase Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Column: Multi-Angle Visual Gallery & Video (7 cols) */}
          <div className="lg:col-span-7 space-y-4">
            {/* Primary Viewport */}
            <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-black border border-white/10 shadow-[0_20px_60px_rgba(0,0,0,0.9)]">
              {showVideo && product.videoUrl ? (
                <video
                  src={product.videoUrl}
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="w-full h-full object-cover"
                />
              ) : (
                <Image
                  src={images[activeImageIndex] || product.primaryImage}
                  alt={product.name}
                  fill
                  priority
                  className="object-cover object-center filter brightness-105"
                  sizes="(max-width: 1024px) 100vw, 700px"
                />
              )}

              {/* Video Toggle Button */}
              {product.videoUrl && (
                <button
                  onClick={() => setShowVideo(!showVideo)}
                  className="absolute bottom-4 left-4 z-10 px-4 py-2 rounded-full bg-black/70 hover:bg-black backdrop-blur-md border border-white/20 text-xs text-white flex items-center gap-2 transition-all cursor-pointer shadow-lg"
                >
                  <Video className="w-4 h-4 text-[#BFA77A]" />
                  <span>{showVideo ? "View Still Angles" : "Inspect in Motion"}</span>
                </button>
              )}

              {/* Haute Joaillerie Hallmark */}
              {product.isHauteJoaillerie && (
                <div className="absolute top-4 left-4 z-10 px-3 py-1 rounded bg-[#BFA77A] text-black text-[10px] uppercase tracking-widest font-bold">
                  Place Vendôme Masterwork
                </div>
              )}
            </div>

            {/* Thumbnail Row */}
            <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-none">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setActiveImageIndex(idx);
                    setShowVideo(false);
                  }}
                  className={`relative w-20 h-20 shrink-0 rounded-xl overflow-hidden border transition-all cursor-pointer ${
                    activeImageIndex === idx && !showVideo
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
              <h1 className="font-serif text-3xl sm:text-4xl text-white mt-1 leading-tight">
                {product.name}
              </h1>
              <p className="font-serif italic text-sm text-white/50 mt-1">
                {product.frenchTitle}
              </p>
            </div>

            {/* Price Display */}
            <div className="flex items-baseline gap-4 py-3 border-y border-white/10">
              <span className="text-3xl font-sans font-medium text-[#DFCCA4]">
                {formatPrice(product.price)}
              </span>
              {product.originalPrice && (
                <span className="text-base font-sans line-through text-white/40">
                  {formatPrice(product.originalPrice)}
                </span>
              )}
              <span className="text-[11px] text-white/50 uppercase ml-auto">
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

            {/* Quantity Selector & Action Buttons */}
            <div className="space-y-3 pt-2">
              <div className="flex gap-3">
                {/* Quantity */}
                <div className="flex items-center border border-white/20 rounded-full px-3 py-1 bg-white/5">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="p-1 text-white/60 hover:text-white"
                  >
                    -
                  </button>
                  <span className="px-3 text-xs font-mono">{quantity}</span>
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
                  className="flex-1 py-3.5 px-6 rounded-full bg-[#BFA77A] hover:bg-white text-black font-semibold text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-2 transition-all duration-300 shadow-[0_4px_25px_rgba(191,167,122,0.35)] cursor-pointer"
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
                <span>Armored Courier & Insured Delivery</span>
              </div>
              <div className="flex items-center gap-2 p-3 rounded-lg bg-white/5 border border-white/5">
                <ShieldCheck className="w-4 h-4 text-[#BFA77A] shrink-0" />
                <span>GIA Certified & Place Vendôme Seal</span>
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

        {/* Related Masterpieces Section */}
        {relatedProducts.length > 0 && (
          <div className="mt-28 pt-16 border-t border-white/10">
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

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.map((rel) => (
                <ProductCard key={rel.id} product={rel} aspectRatio="tall" />
              ))}
            </div>
          </div>
        )}
      </div>

      <Footer />
    </main>
  );
}

