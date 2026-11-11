"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import {
  Star,
  CheckCircle2,
  ThumbsUp,
  X,
  Plus,
  Filter,
  Clock,
  ChevronDown,
  Camera,
  ShieldCheck,
} from "lucide-react";
import { Review, getReviewsStats, INITIAL_REVIEWS } from "@/data/reviews";
import { Product } from "@/types";

interface ProductReviewsAmazonStyleProps {
  product: Product;
}

export function ProductReviewsAmazonStyle({ product }: ProductReviewsAmazonStyleProps) {
  // Filter reviews matching this product slug, or fallback to general reviews if none
  const [allReviews, setAllReviews] = useState<Review[]>(INITIAL_REVIEWS);
  const [visibleCount, setVisibleCount] = useState<number>(5); // Exactly 5 initially as requested
  const [selectedRating, setSelectedRating] = useState<number | "all">("all");
  const [sortBy, setSortBy] = useState<"helpful" | "recent" | "highest">("helpful");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submissionNotice, setSubmissionNotice] = useState<string | null>(null);

  // Form state
  const [formName, setFormName] = useState("");
  const [formCity, setFormCity] = useState("");
  const [formRating, setFormRating] = useState(5);
  const [formTitle, setFormTitle] = useState("");
  const [formFeedback, setFormFeedback] = useState("");
  const [formImage, setFormImage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Helpful votes map
  const [helpfulMap, setHelpfulMap] = useState<Record<string, boolean>>({});

  // Filter reviews for this product (or matching category as secondary)
  const productReviews = allReviews.filter(
    (r) => r.productSlug === product.slug || r.productName === product.name
  );
  // If product has fewer than 5, pull from same category so customer always sees full 5+ reviews
  const activeReviews =
    productReviews.length >= 3
      ? productReviews
      : [
          ...productReviews,
          ...allReviews.filter((r) => r.productSlug !== product.slug),
        ];

  // Stats calculation
  const stats = getReviewsStats(activeReviews);

  // Star filter
  const filteredReviews = activeReviews.filter((r) => {
    if (selectedRating === "all") return true;
    return r.rating === selectedRating;
  });

  // Sort
  const sortedReviews = [...filteredReviews].sort((a, b) => {
    if (sortBy === "recent") {
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    }
    if (sortBy === "highest") {
      return b.rating - a.rating;
    }
    return (b.helpfulCount || 0) - (a.helpfulCount || 0);
  });

  // Paginated slice: Initially show 5
  const displayedReviews = sortedReviews.slice(0, visibleCount);
  const hasMore = visibleCount < sortedReviews.length;

  const handleVoteHelpful = (id: string) => {
    if (helpfulMap[id]) return;
    setHelpfulMap((prev) => ({ ...prev, [id]: true }));
    setAllReviews((prev) =>
      prev.map((r) => (r.id === id ? { ...r, helpfulCount: (r.helpfulCount || 0) + 1 } : r))
    );
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!formName.trim()) {
      setFormError("Please enter your name.");
      return;
    }
    if (!formTitle.trim()) {
      setFormError("Please enter a review headline.");
      return;
    }
    if (formFeedback.trim().length < 10) {
      setFormError("Please write at least 10 characters for your review.");
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          author: formName.trim(),
          location: formCity.trim() || "Verified Buyer",
          rating: formRating,
          title: formTitle.trim(),
          comment: formFeedback.trim(),
          productName: product.name,
          productSlug: product.slug,
          image: formImage.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Submission failed.");

      if (data.review) {
        setAllReviews((prev) => [data.review, ...prev]);
      }

      setSubmissionNotice(
        "Thank you! Your review has been submitted and is currently pending moderation before public display."
      );
      setIsModalOpen(false);
      setFormName("");
      setFormCity("");
      setFormTitle("");
      setFormFeedback("");
      setFormImage("");
    } catch (err: any) {
      setFormError(err.message || "Failed to submit review.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      id="customer-reviews-section"
      className="w-full pt-16 sm:pt-24 pb-20 border-t border-white/10 bg-[#000000] text-white"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12">
        {/* Amazon / Flipkart Style Section Header */}
        <div className="mb-10">
          <span className="text-[10px] font-mono uppercase tracking-[0.25em] text-[#BFC3C8] block mb-1">
            Customer Feedback & Ratings
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl text-white font-light">
            Customer Reviews
          </h2>
        </div>

        {/* Submission Confirmation Notice */}
        {submissionNotice && (
          <div className="mb-8 p-4 rounded-xl bg-[#0a140d] border border-emerald-500/40 text-emerald-300 text-xs sm:text-sm flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              <span>{submissionNotice}</span>
            </div>
            <button
              onClick={() => setSubmissionNotice(null)}
              className="text-xs text-emerald-400 hover:text-white underline cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Top Summary: Two-Column Rating & Review Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-10 border-b border-white/10 mb-10">
          {/* Left Column: Overall Rating & Star Distribution Bars (7 cols) */}
          <div className="lg:col-span-7 flex flex-col sm:flex-row gap-8 items-start sm:items-center">
            {/* Big Score Box */}
            <div className="flex flex-col items-start shrink-0">
              <div className="flex items-baseline gap-2">
                <span className="font-serif text-5xl sm:text-6xl font-light text-white">
                  {stats.average}
                </span>
                <span className="text-xs font-mono text-white/50">out of 5</span>
              </div>

              <div className="flex items-center gap-1 my-2">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 ${
                      i < Math.round(stats.average)
                        ? "fill-[#FFFFFF] text-[#FFFFFF]"
                        : "text-white/20"
                    }`}
                  />
                ))}
              </div>

              <span className="text-xs font-mono text-[#BFC3C8]">
                {stats.totalCount} global ratings
              </span>
            </div>

            {/* Star Distribution Progress Bars (Clickable) */}
            <div className="flex-1 w-full space-y-2">
              {[5, 4, 3, 2, 1].map((num) => {
                const pct = stats.percentages[num] || 0;
                const count = stats.breakdown[num] || 0;
                const isSelected = selectedRating === num;

                return (
                  <button
                    key={num}
                    onClick={() =>
                      setSelectedRating(isSelected ? "all" : num)
                    }
                    className={`w-full flex items-center gap-3 text-xs font-mono group cursor-pointer text-left py-0.5 rounded px-1 transition-colors ${
                      isSelected ? "bg-white/10 text-white" : "text-white/70 hover:text-white"
                    }`}
                    title={`Filter by ${num} star reviews (${count})`}
                  >
                    <span className="w-12 text-right shrink-0">{num} star</span>
                    <div className="flex-1 h-3 bg-white/10 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-white to-[#BFC3C8] transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="w-10 text-right text-white/40 shrink-0">{pct}%</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column: Review this product CTA (5 cols) */}
          <div className="lg:col-span-5 flex flex-col justify-center items-start lg:border-l border-white/10 lg:pl-8">
            <h4 className="font-serif text-lg text-white mb-1">
              Review this creation
            </h4>
            <p className="text-xs text-[#E8E8E8]/70 font-sans leading-relaxed mb-4">
              Share your thoughts and inspection experience with fellow high jewellery collectors worldwide.
            </p>
            <button
              onClick={() => setIsModalOpen(true)}
              className="w-full sm:w-auto px-6 py-2.5 rounded-full bg-white text-black hover:bg-[#BFC3C8] transition-colors text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Write a customer review</span>
            </button>
          </div>
        </div>

        {/* Filter and Sort Toolbar */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-white/50 uppercase tracking-wider">
              Showing:
            </span>
            <span className="text-xs font-mono text-white font-semibold">
              {filteredReviews.length} reviews
              {selectedRating !== "all" && ` (${selectedRating} Stars only)`}
            </span>
            {selectedRating !== "all" && (
              <button
                onClick={() => setSelectedRating("all")}
                className="text-[11px] text-[#BFC3C8] underline ml-2 cursor-pointer"
              >
                Clear filter
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            <span className="text-xs font-mono text-white/50">Sort by:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-[#111111] border border-white/20 rounded-full px-3 py-1.5 text-xs font-mono text-white focus:outline-none focus:border-[#BFC3C8]"
            >
              <option value="helpful">Most Helpful</option>
              <option value="recent">Most Recent</option>
              <option value="highest">Highest Rating</option>
            </select>
          </div>
        </div>

        {/* CUSTOMER REVIEW CARDS LIST */}
        <div className="space-y-6">
          {displayedReviews.map((rev) => (
            <div
              key={rev.id}
              className="p-5 sm:p-7 rounded-2xl bg-[#080808] border border-white/10 hover:border-white/20 transition-all shadow-md flex flex-col justify-between"
            >
              <div>
                {/* Author Profile Row */}
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-8 h-8 rounded-full bg-white/10 border border-white/20 flex items-center justify-center font-mono text-xs font-bold text-white shrink-0">
                    {rev.author.charAt(0)}
                  </div>
                  <div>
                    <span className="text-xs sm:text-sm font-semibold text-white font-sans block">
                      {rev.author}
                    </span>
                    <span className="text-[10px] font-mono text-white/40 block">
                      {rev.location}
                    </span>
                  </div>
                </div>

                {/* Rating Stars & Title Row */}
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <div className="flex items-center gap-0.5">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3.5 h-3.5 ${
                          i < rev.rating
                            ? "fill-[#FFFFFF] text-[#FFFFFF]"
                            : "text-white/20"
                        }`}
                      />
                    ))}
                  </div>

                  <h3 className="font-serif text-base sm:text-lg text-white font-medium">
                    {rev.title}
                  </h3>
                </div>

                {/* Date & Verified Purchase Tag */}
                <div className="flex items-center gap-3 text-[11px] font-mono text-white/50 mb-3">
                  <span>Reviewed on {rev.date}</span>
                  {rev.status === "pending" ? (
                    <span className="flex items-center gap-1 text-amber-300">
                      <Clock className="w-3 h-3" />
                      Pending Moderation
                    </span>
                  ) : rev.verified ? (
                    <span className="flex items-center gap-1 text-[#BFC3C8] font-medium">
                      <ShieldCheck className="w-3 h-3 text-white" />
                      Verified Purchase
                    </span>
                  ) : null}
                </div>

                {/* Review Written Feedback */}
                <p className="text-xs sm:text-sm text-[#E8E8E8] font-sans leading-relaxed mb-4">
                  {rev.comment}
                </p>

                {/* Optional Customer Review Photograph */}
                {rev.image && (
                  <div className="mb-4">
                    <div className="relative w-20 h-20 rounded-xl overflow-hidden border border-white/15 bg-black">
                      <Image
                        src={rev.image}
                        alt="Customer review photo"
                        fill
                        className="object-cover"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Helpful Votes Footer */}
              <div className="pt-3 border-t border-white/5 flex items-center justify-between text-xs font-mono text-white/50">
                <span>
                  {rev.helpfulCount > 0
                    ? `${rev.helpfulCount} people found this helpful`
                    : "Was this review helpful?"}
                </span>

                <button
                  onClick={() => handleVoteHelpful(rev.id)}
                  disabled={helpfulMap[rev.id]}
                  className={`px-3 py-1 rounded-full border transition-all text-xs flex items-center gap-1.5 cursor-pointer ${
                    helpfulMap[rev.id]
                      ? "border-white/40 text-white bg-white/10"
                      : "border-white/15 hover:border-white text-white/70 hover:text-white"
                  }`}
                >
                  <ThumbsUp className="w-3 h-3" />
                  <span>{helpfulMap[rev.id] ? "Helpful ✓" : "Helpful"}</span>
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* PAGINATION / LOAD MORE BUTTON */}
        {hasMore && (
          <div className="mt-8 flex justify-center">
            <button
              onClick={() => setVisibleCount((prev) => prev + 5)}
              className="px-8 py-3 rounded-full bg-[#111111] hover:bg-white text-white hover:text-black border border-white/20 transition-all text-xs uppercase tracking-widest font-semibold flex items-center gap-2 cursor-pointer shadow-lg"
            >
              <span>Load More Reviews ({sortedReviews.length - visibleCount} remaining)</span>
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* ===================================================================
          WRITE A CUSTOMER REVIEW MODAL DIALOG
      =================================================================== */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="relative w-full max-w-lg rounded-3xl bg-[#080808] border border-white/20 p-6 sm:p-8 shadow-2xl max-h-[90vh] overflow-y-auto">
            {/* Close Button */}
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-5 right-5 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="mb-6">
              <span className="text-[10px] uppercase tracking-[0.25em] text-[#BFC3C8] font-mono">
                Verified Customer Feedback
              </span>
              <h3 className="font-serif text-2xl sm:text-3xl text-white mt-1">
                Review this Product
              </h3>
              <p className="text-xs text-white/60 font-sans mt-1">
                {product.name}
              </p>
            </div>

            {formError && (
              <div className="mb-4 p-3 rounded-xl bg-red-950/60 border border-red-500/40 text-red-200 text-xs">
                {formError}
              </div>
            )}

            <form onSubmit={handleReviewSubmit} className="space-y-4">
              {/* Star Rating Picker */}
              <div>
                <label className="text-xs font-mono uppercase tracking-widest text-white/70 block mb-2">
                  Overall Rating *
                </label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((num) => (
                    <button
                      type="button"
                      key={num}
                      onClick={() => setFormRating(num)}
                      className="p-1 cursor-pointer transition-transform hover:scale-110"
                    >
                      <Star
                        className={`w-6 h-6 ${
                          num <= formRating
                            ? "fill-[#FFFFFF] text-[#FFFFFF]"
                            : "text-white/20"
                        }`}
                      />
                    </button>
                  ))}
                  <span className="text-xs font-mono text-white ml-2">
                    {formRating} out of 5 Stars
                  </span>
                </div>
              </div>

              {/* Name & Location */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-mono uppercase tracking-widest text-white/70 block mb-1">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Charlotte H."
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-white text-xs placeholder:text-white/30 focus:outline-none focus:border-white"
                  />
                </div>
                <div>
                  <label className="text-xs font-mono uppercase tracking-widest text-white/70 block mb-1">
                    City, Country
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. London, UK"
                    value={formCity}
                    onChange={(e) => setFormCity(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-white text-xs placeholder:text-white/30 focus:outline-none focus:border-white"
                  />
                </div>
              </div>

              {/* Review Headline */}
              <div>
                <label className="text-xs font-mono uppercase tracking-widest text-white/70 block mb-1">
                  Headline / Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="What's most important to know?"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-white text-xs placeholder:text-white/30 focus:outline-none focus:border-white"
                />
              </div>

              {/* Review Feedback */}
              <div>
                <label className="text-xs font-mono uppercase tracking-widest text-white/70 block mb-1">
                  Written Feedback *
                </label>
                <textarea
                  rows={4}
                  required
                  placeholder="What did you like or dislike? How does the light refraction, weight, and setting feel?"
                  value={formFeedback}
                  onChange={(e) => setFormFeedback(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-white text-xs placeholder:text-white/30 focus:outline-none focus:border-white resize-none"
                />
              </div>

              {/* Optional Review Image */}
              <div>
                <label className="text-xs font-mono uppercase tracking-widest text-white/70 block mb-1">
                  Optional Photograph URL
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="url"
                    placeholder="https://... (image link)"
                    value={formImage}
                    onChange={(e) => setFormImage(e.target.value)}
                    className="flex-1 px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-white text-xs placeholder:text-white/30 focus:outline-none focus:border-white"
                  />
                </div>
              </div>

              {/* Moderation Note */}
              <p className="text-[10px] text-white/40 font-mono leading-relaxed">
                Notice: New customer reviews are saved with pending moderation status and reviewed by store administrators before public display.
              </p>

              {/* Submit CTA */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3.5 rounded-full bg-white text-black hover:bg-[#BFC3C8] transition-all text-xs uppercase tracking-[0.2em] font-semibold cursor-pointer shadow-lg disabled:opacity-50"
                >
                  {isSubmitting ? "Submitting Review..." : "Submit Review"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}

