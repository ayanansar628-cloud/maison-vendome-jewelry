"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Star,
  ShieldCheck,
  Sparkles,
  ThumbsUp,
  X,
  Plus,
  Filter,
  CheckCircle2,
  Clock,
  ArrowRight,
} from "lucide-react";
import { INITIAL_REVIEWS, Review, getReviewsStats } from "@/data/reviews";
import { PRODUCTS } from "@/data/products";

interface CustomerReviewsSectionProps {
  productSlug?: string;
  productName?: string;
  className?: string;
}

export function CustomerReviewsSection({
  productSlug,
  productName,
  className = "",
}: CustomerReviewsSectionProps) {
  const [reviews, setReviews] = useState<Review[]>(INITIAL_REVIEWS);
  const [selectedRatingFilter, setSelectedRatingFilter] = useState<number | "all">("all");
  const [sortBy, setSortBy] = useState<"recent" | "rating">("recent");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submissionNotice, setSubmissionNotice] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    author: "",
    location: "",
    rating: 5,
    title: "",
    comment: "",
    productName: productName || "Vendôme Rivière Diamond Necklace",
    productSlug: productSlug || "vendome-riviere-diamond-necklace",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Helpful counts state
  const [helpfulVotes, setHelpfulVotes] = useState<Record<string, boolean>>({});

  // Compute live stats
  const stats = getReviewsStats(reviews);

  // Filter reviews
  const filteredReviews = reviews.filter((r) => {
    // If on a specific product page, optionally bias towards that product or show all high-jewellery appraisals
    if (selectedRatingFilter === "all") return true;
    return r.rating === selectedRatingFilter;
  });

  // Sort reviews
  const sortedReviews = [...filteredReviews].sort((a, b) => {
    if (sortBy === "rating") return b.rating - a.rating;
    return new Date(b.date).getTime() - new Date(a.date).getTime();
  });

  const handleVoteHelpful = (id: string) => {
    if (helpfulVotes[id]) return;
    setHelpfulVotes((prev) => ({ ...prev, [id]: true }));
    setReviews((prev) =>
      prev.map((r) => (r.id === id ? { ...r, helpfulCount: r.helpfulCount + 1 } : r))
    );
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!formData.author.trim()) {
      setFormError("Please enter your name.");
      return;
    }
    if (!formData.title.trim()) {
      setFormError("Please provide an appraisal headline.");
      return;
    }
    if (formData.comment.trim().length < 10) {
      setFormError("Please write at least 10 characters for your appraisal.");
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Submission failed.");
      }

      // Add to local state (pending moderation)
      if (data.review) {
        setReviews((prev) => [data.review, ...prev]);
      }

      setSubmissionNotice(
        "Your appraisal has been received with gratitude and submitted for Maison Vendôme curator review."
      );
      setIsModalOpen(false);
      setFormData({
        author: "",
        location: "",
        rating: 5,
        title: "",
        comment: "",
        productName: productName || "Vendôme Rivière Diamond Necklace",
        productSlug: productSlug || "vendome-riviere-diamond-necklace",
      });
    } catch (err: any) {
      setFormError(err.message || "Failed to submit review.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      id="patron-appraisals"
      className={`relative w-full py-20 md:py-32 bg-[#000000] text-white border-t border-white/10 ${className}`}
    >
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between mb-12 gap-6 pb-8 border-b border-white/10">
          <div>
            <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.28em] text-[#BFC3C8] mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Patron Testimonials & Certified Appraisals</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-5xl md:text-6xl text-white">
              Client Appraisals &
              <br />
              <span className="italic font-light silver-gradient-text">
                Collector Chronicles.
              </span>
            </h2>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsModalOpen(true)}
              className="px-6 py-3 rounded-full bg-white text-black hover:bg-[#E8E8E8] transition-all text-xs uppercase tracking-[0.2em] font-semibold flex items-center gap-2 shadow-lg cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Write an Appraisal</span>
            </button>
          </div>
        </div>

        {/* Submission Confirmation Banner */}
        {submissionNotice && (
          <div className="mb-10 p-5 rounded-2xl bg-[#0e1711] border border-emerald-500/30 text-emerald-300 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              <p className="text-xs sm:text-sm font-sans">{submissionNotice}</p>
            </div>
            <button
              onClick={() => setSubmissionNotice(null)}
              className="text-emerald-400 hover:text-white text-xs font-mono"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* OVERALL RATING & STAR BREAKDOWN BAR */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 p-6 sm:p-8 rounded-3xl bg-[#09090d] border border-white/10 mb-12">
          {/* Col 1: Big Score (4 cols) */}
          <div className="lg:col-span-4 flex flex-col justify-center items-start lg:border-r border-white/10 lg:pr-8">
            <div className="flex items-baseline gap-3 mb-2">
              <span className="font-serif text-5xl sm:text-6xl font-light text-white">
                {stats.average}
              </span>
              <span className="text-sm font-mono text-white/40">/ 5.0</span>
            </div>

            <div className="flex items-center gap-1 mb-3">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className="w-5 h-5 fill-[#BFC3C8] text-[#BFC3C8] filter drop-shadow-[0_0_6px_rgba(191,195,200,0.6)]"
                />
              ))}
            </div>

            <p className="text-xs font-mono uppercase tracking-widest text-[#E8E8E8] mb-1">
              Place Vendôme Registry
            </p>
            <p className="text-xs text-white/50 font-sans">
              Based on {stats.totalCount} certified private acquisitions across 18 countries.
            </p>
          </div>

          {/* Col 2: Star Distribution Bars (5 cols) */}
          <div className="lg:col-span-5 flex flex-col justify-center gap-2.5">
            {[5, 4, 3, 2, 1].map((star) => {
              const pct = stats.percentages[star] || 0;
              const count = stats.breakdown[star] || 0;
              return (
                <div key={star} className="flex items-center gap-3 text-xs font-mono text-white/70">
                  <span className="w-12 text-right shrink-0">{star} Stars</span>
                  <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#E8E8E8] to-[#BFC3C8] transition-all duration-700"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="w-10 text-right text-white/40 shrink-0">{pct}%</span>
                </div>
              );
            })}
          </div>

          {/* Col 3: Hallmark Guarantee (3 cols) */}
          <div className="lg:col-span-3 flex flex-col justify-center items-start lg:pl-4 bg-white/2 p-4 rounded-2xl border border-white/5">
            <div className="flex items-center gap-2 text-xs font-mono text-[#E8E8E8] uppercase tracking-wider mb-2">
              <ShieldCheck className="w-4 h-4 text-[#BFC3C8]" />
              <span>Certified Integrity</span>
            </div>
            <p className="text-xs text-white/60 font-sans leading-relaxed">
              Every appraisal is authenticated against GIA certificate registers and confirmed courier deliveries.
            </p>
          </div>
        </div>

        {/* FILTERS & SORTING BAR */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          {/* Star Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            <span className="text-[10px] uppercase tracking-widest text-white/40 font-mono mr-1">
              Filter:
            </span>
            <button
              onClick={() => setSelectedRatingFilter("all")}
              className={`px-3 py-1.5 rounded-full text-xs font-mono transition-colors cursor-pointer border ${
                selectedRatingFilter === "all"
                  ? "bg-white text-black border-white font-semibold"
                  : "bg-white/5 text-white/70 hover:text-white border-white/10"
              }`}
            >
              All ({reviews.length})
            </button>
            <button
              onClick={() => setSelectedRatingFilter(5)}
              className={`px-3 py-1.5 rounded-full text-xs font-mono transition-colors cursor-pointer border ${
                selectedRatingFilter === 5
                  ? "bg-white text-black border-white font-semibold"
                  : "bg-white/5 text-white/70 hover:text-white border-white/10"
              }`}
            >
              5 Stars ({stats.breakdown[5] || 0})
            </button>
            <button
              onClick={() => setSelectedRatingFilter(4)}
              className={`px-3 py-1.5 rounded-full text-xs font-mono transition-colors cursor-pointer border ${
                selectedRatingFilter === 4
                  ? "bg-white text-black border-white font-semibold"
                  : "bg-white/5 text-white/70 hover:text-white border-white/10"
              }`}
            >
              4 Stars ({stats.breakdown[4] || 0})
            </button>
          </div>

          {/* Sort Selector */}
          <div className="flex items-center gap-2 self-end sm:self-auto">
            <span className="text-[10px] uppercase tracking-widest text-white/40 font-mono">
              Sort:
            </span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as "recent" | "rating")}
              className="bg-[#080808] border border-white/15 text-xs font-mono text-white rounded-full px-3 py-1.5 focus:outline-none focus:border-[#BFC3C8]"
            >
              <option value="recent">Most Recent</option>
              <option value="rating">Highest Rated</option>
            </select>
          </div>
        </div>

        {/* REVIEWS CARDS GRID */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sortedReviews.map((rev) => (
            <div
              key={rev.id}
              className="relative p-6 sm:p-7 rounded-2xl bg-[#09090d] border border-white/10 hover:border-[#BFC3C8]/50 transition-all flex flex-col justify-between group shadow-lg"
            >
              <div>
                {/* Top: Stars, Status & Date */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-1">
                    {[...Array(rev.rating)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-[#BFC3C8] text-[#BFC3C8]" />
                    ))}
                  </div>

                  <div className="flex items-center gap-2">
                    {rev.status === "pending" ? (
                      <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/40 text-amber-300 text-[9px] font-mono">
                        <Clock className="w-3 h-3" />
                        Pending Moderation
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-[10px] font-mono text-[#E8E8E8]">
                        <ShieldCheck className="w-3 h-3 text-[#BFC3C8]" />
                        Verified Patron
                      </span>
                    )}
                  </div>
                </div>

                {/* Review Headline */}
                <h3 className="font-serif text-lg sm:text-xl text-white group-hover:text-[#E8E8E8] transition-colors mb-3 leading-snug">
                  "{rev.title}"
                </h3>

                {/* Commentary */}
                <p className="text-xs sm:text-sm text-white/70 font-sans leading-relaxed mb-6">
                  {rev.comment}
                </p>
              </div>

              {/* Bottom: Client Profile & Product Reference */}
              <div className="pt-4 border-t border-white/10 space-y-3">
                {/* Client info */}
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="font-medium text-white">{rev.author}</span>
                  <span className="text-white/40">{rev.location}</span>
                </div>

                {/* Product Reference Link */}
                <Link
                  href={`/product/${rev.productSlug}`}
                  className="flex items-center gap-3 p-2 rounded-xl bg-white/5 hover:bg-white/10 transition-colors group/item"
                >
                  {rev.image && (
                    <div className="relative w-9 h-9 rounded-lg overflow-hidden shrink-0 border border-white/10">
                      <Image
                        src={rev.image}
                        alt={rev.productName}
                        fill
                        className="object-cover"
                      />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <span className="text-[9px] uppercase tracking-widest text-[#BFC3C8] font-mono block">
                      Acquired Piece
                    </span>
                    <span className="text-xs font-serif text-white group-hover/item:text-[#E8E8E8] truncate block">
                      {rev.productName}
                    </span>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-white/40 group-hover/item:translate-x-0.5 transition-transform shrink-0" />
                </Link>

                {/* Helpful counter button */}
                <div className="flex items-center justify-between pt-1 text-[11px] font-mono text-white/40">
                  <span>{rev.date}</span>
                  <button
                    onClick={() => handleVoteHelpful(rev.id)}
                    disabled={helpfulVotes[rev.id]}
                    className={`flex items-center gap-1.5 transition-colors cursor-pointer ${
                      helpfulVotes[rev.id]
                        ? "text-[#E8E8E8]"
                        : "hover:text-white"
                    }`}
                  >
                    <ThumbsUp className="w-3 h-3" />
                    <span>Helpful ({rev.helpfulCount})</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ===================================================================
          WRITE AN APPRAISAL MODAL DIALOG
      =================================================================== */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="relative w-full max-w-lg rounded-3xl bg-[#0e0e14] border border-white/20 p-6 sm:p-8 shadow-2xl max-h-[90vh] overflow-y-auto">
            {/* Close Button */}
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-5 right-5 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white/70 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="mb-6">
              <span className="text-[10px] uppercase tracking-[0.25em] text-[#BFC3C8] font-mono">
                Place Vendôme Register
              </span>
              <h3 className="font-serif text-2xl sm:text-3xl text-white mt-1">
                Submit Patron Appraisal
              </h3>
              <p className="text-xs text-white/60 font-sans mt-1">
                Share your acquisition experience with fellow international collectors.
              </p>
            </div>

            {formError && (
              <div className="mb-4 p-3 rounded-xl bg-red-950/60 border border-red-500/40 text-red-200 text-xs">
                {formError}
              </div>
            )}

            <form onSubmit={handleFormSubmit} className="space-y-4">
              {/* Star Rating Picker */}
              <div>
                <label className="text-xs font-mono uppercase tracking-widest text-white/70 block mb-2">
                  Overall Rating
                </label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((num) => (
                    <button
                      type="button"
                      key={num}
                      onClick={() => setFormData({ ...formData, rating: num })}
                      className="p-1 cursor-pointer transition-transform hover:scale-110"
                    >
                      <Star
                        className={`w-6 h-6 ${
                          num <= formData.rating
                            ? "fill-[#BFC3C8] text-[#BFC3C8]"
                            : "text-white/20"
                        }`}
                      />
                    </button>
                  ))}
                  <span className="text-xs font-mono text-[#E8E8E8] ml-2">
                    {formData.rating} of 5 Stars
                  </span>
                </div>
              </div>

              {/* Full Name & Location */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-mono uppercase tracking-widest text-white/70 block mb-1">
                    Client Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Baroness de Rothschild"
                    value={formData.author}
                    onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-white text-xs placeholder:text-white/30 focus:outline-none focus:border-[#BFC3C8]"
                  />
                </div>
                <div>
                  <label className="text-xs font-mono uppercase tracking-widest text-white/70 block mb-1">
                    City, Country
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Zurich, Switzerland"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-white text-xs placeholder:text-white/30 focus:outline-none focus:border-[#BFC3C8]"
                  />
                </div>
              </div>

              {/* Piece Acquired */}
              <div>
                <label className="text-xs font-mono uppercase tracking-widest text-white/70 block mb-1">
                  Creation Acquired
                </label>
                <select
                  value={formData.productSlug}
                  onChange={(e) => {
                    const found = PRODUCTS.find((p) => p.slug === e.target.value);
                    setFormData({
                      ...formData,
                      productSlug: e.target.value,
                      productName: found ? found.name : formData.productName,
                    });
                  }}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#080808] border border-white/15 text-white text-xs focus:outline-none focus:border-[#BFC3C8]"
                >
                  {PRODUCTS.map((p) => (
                    <option key={p.id} value={p.slug}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Review Title */}
              <div>
                <label className="text-xs font-mono uppercase tracking-widest text-white/70 block mb-1">
                  Appraisal Headline *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Pure Scintillation and Majestic Weight"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-white text-xs placeholder:text-white/30 focus:outline-none focus:border-[#BFC3C8]"
                />
              </div>

              {/* Review Text */}
              <div>
                <label className="text-xs font-mono uppercase tracking-widest text-white/70 block mb-1">
                  Appraisal Commentary *
                </label>
                <textarea
                  rows={4}
                  required
                  placeholder="Describe the fire, setting quality, comfort, and delivery experience..."
                  value={formData.comment}
                  onChange={(e) => setFormData({ ...formData, comment: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-white text-xs placeholder:text-white/30 focus:outline-none focus:border-[#BFC3C8] resize-none"
                />
              </div>

              {/* Moderation Note */}
              <p className="text-[10px] text-white/40 font-mono leading-relaxed">
                Notice: All submitted appraisals undergo verification by Maison Vendôme curatorial staff before public inclusion in the permanent registry.
              </p>

              {/* Submit CTA */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3.5 rounded-full bg-[#E8E8E8] text-black hover:bg-white transition-all text-xs uppercase tracking-[0.2em] font-semibold cursor-pointer shadow-lg disabled:opacity-50"
                >
                  {isSubmitting ? "Submitting to Registry..." : "Submit Certified Appraisal"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}

