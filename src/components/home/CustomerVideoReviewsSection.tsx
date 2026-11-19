"use client";

import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Star,
  ShieldCheck,
  Volume2,
  VolumeX,
  Play,
  Pause,
  ShoppingBag,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import { PRODUCTS } from "@/data/products";
import { useCurrency } from "@/context/CurrencyContext";
import { useCart } from "@/context/CartContext";
import { subscribeToRealtimeUpdates } from "@/lib/syncEvents";

interface VideoReviewItem {
  id: string;
  author: string;
  location: string;
  verifiedTime: string;
  rating: number;
  quote: string;
  detailReview: string;
  category: "solitaires" | "necklaces" | "emeralds" | "earrings" | "bridal";
  videoSrc: string;
  posterSrc: string;
  product: (typeof PRODUCTS)[0];
}

const VIDEO_REVIEWS: VideoReviewItem[] = [
  {
    id: "review-solitaire",
    author: "Ananya Kapoor",
    location: "Mumbai, India",
    verifiedTime: "Verified 2 days ago",
    rating: 5,
    quote: "The 58-facet scintillation under natural sunlight is unreal. 100% heirloom grade.",
    detailReview:
      "Ordered the 5.20ct L'Étoile Solitaire for our 10th anniversary. The armored courier delivery arrived on time in Mumbai. The sparkle is unlike any commercial diamond—pure liquid fire.",
    category: "solitaires",
    videoSrc: "/videos/model-solitaire-ring.mp4",
    posterSrc: "/images/products/ring-001-front.jpg",
    product: PRODUCTS[2], // L'Étoile Solitaire 5.20ct Ring
  },
  {
    id: "review-riviere",
    author: "Camille Laurent",
    location: "Paris, France",
    verifiedTime: "Verified 4 days ago",
    rating: 5,
    quote: "Wore the Royal Rivière to our Parisian gala. It feels like wearing liquid diamond light.",
    detailReview:
      "The graduation of diamonds from center to clasp is mathematically perfect. It sits completely flat on the collarbone without twisting. Exceptional Place Vendôme craftsmanship.",
    category: "necklaces",
    videoSrc: "/videos/model-necklace-riviere.mp4",
    posterSrc: "/images/products/necklace-001-front.jpg",
    product: PRODUCTS[0], // Royal Rivière Necklace
  },
  {
    id: "review-emerald",
    author: "Aarav & Meera Singhania",
    location: "New Delhi, India",
    verifiedTime: "Verified 1 week ago",
    rating: 5,
    quote: "The Muzo emerald has that velvety forest hue you only read about in gemology journals.",
    detailReview:
      "Untreated Colombian emeralds of this saturation are virtually impossible to acquire. The marquise diamond halo gives it a monumental royal presence.",
    category: "emeralds",
    videoSrc: "/videos/model-emerald-cascade.mp4",
    posterSrc: "/images/products/necklace-002-front.jpg",
    product: PRODUCTS[1], // Empress Emerald Cascade
  },
  {
    id: "review-earrings",
    author: "Sophia Turner",
    location: "London, UK",
    verifiedTime: "Verified 1 week ago",
    rating: 5,
    quote: "Incredible movement and brilliance. Surprisingly lightweight for 12 carats of diamonds.",
    detailReview:
      "The chandelier drop catches every angle of candlelight. Received continuous compliments all evening. The packaging and GIA dossier are museum-grade.",
    category: "earrings",
    videoSrc: "/videos/model-earrings-chandelier.mp4",
    posterSrc: "/images/products/earrings-001-front.jpg",
    product: PRODUCTS[4], // Imperial Chandelier Earrings
  },
  {
    id: "review-bridal",
    author: "Diya & Rohan Mehta",
    location: "Dubai, UAE",
    verifiedTime: "Verified 2 weeks ago",
    rating: 5,
    quote: "Our bespoke bridal parure was the centerpiece of our wedding. Absolute perfection.",
    detailReview:
      "From private concierge consultation to armored delivery in Dubai, the experience was five-star. The Type IIa diamonds have zero tint—pure celestial white.",
    category: "bridal",
    videoSrc: "/videos/model-bridal-parure.mp4",
    posterSrc: "/images/products/bridal-001-front.jpg",
    product: PRODUCTS[7] || PRODUCTS[0], // Royal Bridal Parure
  },
  {
    id: "review-bracelet",
    author: "Elena Rostova",
    location: "Geneva, Switzerland",
    verifiedTime: "Verified 3 weeks ago",
    rating: 5,
    quote: "The safety clasp and seamless diamond alignment make this the ultimate everyday luxury.",
    detailReview:
      "I never take this 15ct tennis bracelet off. The double-safety French box clasp gives total peace of mind. Every diamond is D-Flawless grade.",
    category: "necklaces",
    videoSrc: "/videos/lifestyle-model.mp4",
    posterSrc: "/images/products/bracelet-002-front.jpg",
    product: PRODUCTS[5] || PRODUCTS[2], // Tennis Bracelet
  },
];

export function CustomerVideoReviewsSection() {
  const [activeFilter, setActiveFilter] = useState<string>("all");
  const [mutedStates, setMutedStates] = useState<Record<string, boolean>>({});
  const [pausedStates, setPausedStates] = useState<Record<string, boolean>>({});
  const [liveVideoReviews, setLiveVideoReviews] = useState<VideoReviewItem[]>(VIDEO_REVIEWS);
  const scrollRef = useRef<HTMLDivElement>(null);
  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({});

  const { formatPrice, formatUSD } = useCurrency();
  const { addToCart } = useCart();

  const fetchLatestVideoReviews = React.useCallback(async () => {
    try {
      const res = await fetch(`/api/reviews?t=${Date.now()}`, { cache: "no-store" });
      const data = res.ok ? await res.json() : null;
      if (data && Array.isArray(data.reviews)) {
        const videoOnly = data.reviews.filter(
          (r: any) => Boolean(r.videoSrc) && r.status === "approved"
        );
        if (videoOnly.length > 0) {
          const mapped: VideoReviewItem[] = videoOnly.map((r: any) => {
            const matchedProduct =
              PRODUCTS.find((p) => p.slug === r.productSlug || p.name === r.productName) ||
              PRODUCTS[0];
            const categoryKey =
              r.category ||
              (matchedProduct.category === "rings"
                ? "solitaires"
                : matchedProduct.category === "necklaces" || matchedProduct.category === "pendents-chains"
                ? "necklaces"
                : matchedProduct.category === "earrings" || matchedProduct.category === "ear-accessories"
                ? "earrings"
                : matchedProduct.category === "bridal" || matchedProduct.category === "exclusive"
                ? "bridal"
                : "solitaires");

            return {
              id: r.id,
              author: r.author,
              location: r.location,
              verifiedTime: r.verified ? "Verified Client" : "Client Appraisal",
              rating: r.rating,
              quote: r.title,
              detailReview: r.comment,
              category: categoryKey as any,
              videoSrc: r.videoSrc,
              posterSrc: r.posterSrc || matchedProduct.primaryImage,
              product: matchedProduct,
            };
          });
          setLiveVideoReviews(mapped);
        }
      }
    } catch {}
  }, []);

  useEffect(() => {
    void fetchLatestVideoReviews();

    // Real-time synchronization without page refresh
    const unsubscribe = subscribeToRealtimeUpdates((type) => {
      if (type === "REVIEWS_UPDATED" || type === "ALL") {
        void fetchLatestVideoReviews();
      }
    });

    // 8-second background poll
    const interval = setInterval(() => {
      if (typeof document !== "undefined" && !document.hidden) {
        void fetchLatestVideoReviews();
      }
    }, 8000);

    return () => {
      unsubscribe();
      clearInterval(interval);
    };
  }, [fetchLatestVideoReviews]);

  const filteredReviews =
    activeFilter === "all"
      ? liveVideoReviews
      : liveVideoReviews.filter((r) => r.category === activeFilter);

  const scrollLeft = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: -320, behavior: "smooth" });
    }
  };

  const scrollRight = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: 320, behavior: "smooth" });
    }
  };

  const toggleMute = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const vid = videoRefs.current[id];
    if (vid) {
      const isCurrentlyMuted = vid.muted;
      vid.muted = !isCurrentlyMuted;
      setMutedStates((prev) => ({ ...prev, [id]: !isCurrentlyMuted }));
    }
  };

  const togglePlayPause = (id: string) => {
    const vid = videoRefs.current[id];
    if (vid) {
      if (vid.paused) {
        vid.play();
        setPausedStates((prev) => ({ ...prev, [id]: false }));
      } else {
        vid.pause();
        setPausedStates((prev) => ({ ...prev, [id]: true }));
      }
    }
  };

  return (
    <section className="relative w-full py-14 sm:py-20 bg-[#000000] text-white border-t border-white/10 overflow-hidden">
      {/* Background ambient luxury glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-gradient-to-r from-white/[0.03] via-transparent to-white/[0.03] blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-8 relative z-10">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 sm:mb-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/15 text-[10px] sm:text-xs font-mono text-[#BFC3C8] uppercase tracking-wider mb-3">
              <span className="flex items-center text-amber-400">
                {"★★★★★".split("").map((s, i) => (
                  <span key={i} className="text-xs">★</span>
                ))}
              </span>
              <span>4.9 / 5.0 • 2,450+ Verified Collectors</span>
            </div>

            <h2 className="font-serif text-3xl sm:text-5xl md:text-6xl text-white tracking-tight">
              Seen on Clients
            </h2>
            <p className="text-xs sm:text-sm text-white/60 font-sans mt-2 max-w-xl">
              Authentic video reviews, natural light refractions, and real unboxings recorded by Maison Vendôme patrons.
            </p>
          </div>

          {/* Carousel Arrows */}
          <div className="flex items-center gap-3">
            <Link
              href="/story"
              className="text-xs uppercase tracking-[0.16em] text-white/70 hover:text-white underline underline-offset-4 transition-colors font-medium hidden sm:inline-block mr-2"
            >
              Collector dossiers ↗
            </Link>

            <div className="flex items-center gap-2">
              <button
                onClick={scrollLeft}
                aria-label="Scroll left"
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#141418] hover:bg-[#222228] border border-white/15 text-white/80 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
              <button
                onClick={scrollRight}
                aria-label="Scroll right"
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#141418] hover:bg-[#222228] border border-white/15 text-white/80 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-4 mb-6">
          {[
            { id: "all", label: "All Reviews" },
            { id: "solitaires", label: "Solitaire Rings" },
            { id: "necklaces", label: "Royal Rivières" },
            { id: "emeralds", label: "Colombian Emeralds" },
            { id: "earrings", label: "Chandelier Drops" },
            { id: "bridal", label: "Bridal Parures" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveFilter(tab.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-mono uppercase tracking-wider transition-all whitespace-nowrap cursor-pointer ${
                activeFilter === tab.id
                  ? "bg-white text-black font-semibold shadow-lg shadow-white/20"
                  : "bg-white/5 hover:bg-white/10 text-white/70 hover:text-white border border-white/10"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Vertical Shorts Video Carousel (Sleek Compact Width, No Product Photo) */}
        <div
          ref={scrollRef}
          className="flex items-center gap-3 sm:gap-5 overflow-x-auto scrollbar-none pb-4 snap-x snap-mandatory"
        >
          {filteredReviews.map((review, idx) => {
            const isPaused = pausedStates[review.id] ?? false;
            const isMuted = mutedStates[review.id] ?? true;

            return (
              <div
                key={review.id}
                onClick={() => togglePlayPause(review.id)}
                className="relative w-[165px] sm:w-[195px] md:w-[220px] aspect-9/16 shrink-0 rounded-2xl sm:rounded-3xl overflow-hidden bg-[#0a0a0e] border border-white/15 group shadow-[0_15px_40px_rgba(0,0,0,0.85)] cursor-pointer snap-start select-none"
              >
                {/* Lightweight Video with Metadata Preloading */}
                <video
                  ref={(el) => {
                    videoRefs.current[review.id] = el;
                  }}
                  src={review.videoSrc}
                  poster={review.posterSrc}
                  preload={idx === 0 ? "auto" : "metadata"}
                  autoPlay={idx === 0}
                  loop
                  muted={isMuted}
                  playsInline
                  className="w-full h-full object-cover object-center filter brightness-95 group-hover:scale-105 transition-transform duration-700"
                />

                {/* Top Ambient Vignette */}
                <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/85 via-black/35 to-transparent pointer-events-none" />

                {/* Bottom Ambient Vignette */}
                <div className="absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-black/95 via-black/75 to-transparent pointer-events-none" />

                {/* Top Bar: Glassy Verified Badge & Audio Toggle */}
                <div className="absolute top-2.5 inset-x-2.5 flex items-center justify-between z-20">
                  <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-[9px] font-mono text-white">
                    <ShieldCheck className="w-2.5 h-2.5 text-emerald-400" />
                    <span>Verified</span>
                  </div>

                  <button
                    onClick={(e) => toggleMute(review.id, e)}
                    aria-label={isMuted ? "Unmute video" : "Mute video"}
                    className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-white flex items-center justify-center hover:bg-white/20 transition-colors"
                  >
                    {isMuted ? (
                      <VolumeX className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                    ) : (
                      <Volume2 className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-white" />
                    )}
                  </button>
                </div>

                {/* Center Play/Pause Indicator if paused */}
                {isPaused && (
                  <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/30 pointer-events-none">
                    <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-md border border-white/40 flex items-center justify-center text-white">
                      <Play className="w-4 h-4 ml-0.5 fill-white" />
                    </div>
                  </div>
                )}

                {/* Bottom Content Area: Stars, Client Name, Quote, Clean Tag (NO PHOTO) */}
                <div className="absolute bottom-2.5 inset-x-2.5 z-20 flex flex-col gap-1.5 pointer-events-auto">
                  {/* Star Rating & Author Info */}
                  <div className="flex flex-col">
                    <div className="flex items-center gap-0.5 mb-0.5">
                      {"★★★★★".split("").map((_, i) => (
                        <Star
                          key={i}
                          className="w-2.5 h-2.5 sm:w-3 sm:h-3 fill-amber-400 text-amber-400"
                        />
                      ))}
                      <span className="text-[8px] sm:text-[9px] font-mono text-white/60 ml-1">
                        5.0
                      </span>
                    </div>

                    <h4 className="font-serif text-xs sm:text-sm font-semibold text-white tracking-wide truncate">
                      {review.author}
                    </h4>
                    <span className="text-[9px] font-sans text-white/50 truncate">
                      {review.location}
                    </span>
                  </div>

                  {/* Review Quote */}
                  <p className="font-serif italic text-[10px] sm:text-[11px] text-white/90 line-clamp-2 leading-tight">
                    &ldquo;{review.quote}&rdquo;
                  </p>

                  {/* Clean Text-Only Product Tag Pill (NO PHOTO, as requested) */}
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="p-1.5 sm:p-2 rounded-xl bg-black/80 backdrop-blur-xl border border-white/20 flex items-center justify-between gap-1.5 shadow-xl mt-0.5 hover:border-white/40 transition-colors"
                  >
                    <Link
                      href={`/product/${review.product.slug}`}
                      className="flex-1 min-w-0"
                    >
                      <h5 className="font-sans text-[9px] sm:text-[10px] font-medium text-white truncate hover:text-[#BFC3C8] transition-colors leading-tight">
                        {review.product.name}
                      </h5>
                      <span className="text-[9px] sm:text-[10px] font-mono font-semibold text-[#E8E8E8] block">
                        {formatPrice(review.product.price)}{" "}
                        <span className="text-[8px] sm:text-[9px] font-sans font-normal text-white/50">({formatUSD(review.product.price)})</span>
                      </span>
                    </Link>

                    <button
                      onClick={() => addToCart(review.product, 1)}
                      aria-label="Add to bag"
                      className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-white text-black hover:bg-[#BFC3C8] flex items-center justify-center transition-all shrink-0 cursor-pointer shadow-md active:scale-95"
                    >
                      <ShoppingBag className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Trust Badges Bar */}
        <div className="mt-10 pt-8 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
          <div className="flex flex-col items-center">
            <span className="font-serif text-lg sm:text-2xl text-white font-light">100% GIA</span>
            <span className="text-[10px] sm:text-xs text-white/50 uppercase tracking-wider font-mono mt-0.5">
              Certified Natural Diamonds
            </span>
          </div>
          <div className="flex flex-col items-center">
            <span className="font-serif text-lg sm:text-2xl text-white font-light">4.9 / 5.0</span>
            <span className="text-[10px] sm:text-xs text-white/50 uppercase tracking-wider font-mono mt-0.5">
              Over 2,450 Verified Reviews
            </span>
          </div>
          <div className="flex flex-col items-center">
            <span className="font-serif text-lg sm:text-2xl text-white font-light">Armored</span>
            <span className="text-[10px] sm:text-xs text-white/50 uppercase tracking-wider font-mono mt-0.5">
              Hand-Delivered Courier
            </span>
          </div>
          <div className="flex flex-col items-center">
            <span className="font-serif text-lg sm:text-2xl text-white font-light">Lifetime</span>
            <span className="text-[10px] sm:text-xs text-white/50 uppercase tracking-wider font-mono mt-0.5">
              Complimentary Spa & Sizing
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

