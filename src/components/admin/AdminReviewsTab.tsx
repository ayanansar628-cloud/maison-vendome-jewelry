"use client";

import React, { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import {
  Star,
  Video,
  Plus,
  Trash2,
  CheckCircle2,
  Eye,
  EyeOff,
  Filter,
  Search,
  MessageSquare,
  ShieldCheck,
  Play,
  X,
  Upload,
} from "lucide-react";
import { Review } from "@/data/reviews";
import { AdminProductRow } from "./adminTypes";
import { ConfirmDialog } from "./ConfirmDialog";

interface AdminReviewsTabProps {
  products: AdminProductRow[];
  onToast: (msg: string, isError?: boolean) => void;
}

export function AdminReviewsTab({ products, onToast }: AdminReviewsTabProps) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState<"all" | "video" | "text" | "pending">("all");

  // Modal State for Adding New Review / Video Review
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Form Fields
  const [isShortsVideo, setIsShortsVideo] = useState(true);
  const [author, setAuthor] = useState("");
  const [location, setLocation] = useState("Mumbai, India");
  const [rating, setRating] = useState(5);
  const [selectedProductSlug, setSelectedProductSlug] = useState(products[0]?.slug || "");
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [videoSrc, setVideoSrc] = useState("/videos/model-solitaire-ring.mp4");
  const [posterSrc, setPosterSrc] = useState("/images/products/ring-001-front.jpg");
  const [verified, setVerified] = useState(true);
  const [status, setStatus] = useState<"approved" | "pending">("approved");

  // Delete State
  const [deleteTarget, setDeleteTarget] = useState<Review | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  // Preview Video Player State
  const [previewVideoUrl, setPreviewVideoUrl] = useState<string | null>(null);

  const fetchReviews = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/admin/reviews");
      const data = await res.json();
      if (res.ok && Array.isArray(data.reviews)) {
        setReviews(data.reviews);
      }
    } catch {
      onToast("Unable to load reviews from atelier vault.", true);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const handleCreateReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!author.trim()) {
      onToast("Author name is required.", true);
      return;
    }
    if (!comment.trim()) {
      onToast("Review text commentary is required.", true);
      return;
    }

    const matchedProduct = products.find((p) => p.slug === selectedProductSlug) || products[0];

    setIsSaving(true);
    try {
      const res = await fetch("/api/admin/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          author: author.trim(),
          location: location.trim() || "Place Vendôme Client",
          rating,
          title: title.trim() || `${rating}-Star Haute Joaillerie Appraisal`,
          comment: comment.trim(),
          productName: matchedProduct ? matchedProduct.name : "Haute Joaillerie Creation",
          productSlug: matchedProduct ? matchedProduct.slug : "all",
          videoSrc: isShortsVideo && videoSrc.trim() ? videoSrc.trim() : undefined,
          posterSrc: isShortsVideo && posterSrc.trim() ? posterSrc.trim() : undefined,
          verified,
          status,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        onToast(data.error || "Failed to save appraisal.", true);
        return;
      }

      onToast(isShortsVideo ? "Video appraisal published live!" : "Client review published live!");
      setIsModalOpen(false);
      resetForm();
      fetchReviews();
    } catch {
      onToast("Network error publishing appraisal.", true);
    } finally {
      setIsSaving(false);
    }
  };

  const resetForm = () => {
    setAuthor("");
    setLocation("Mumbai, India");
    setRating(5);
    setTitle("");
    setComment("");
    setVideoSrc("/videos/model-solitaire-ring.mp4");
    setPosterSrc("/images/products/ring-001-front.jpg");
    setIsShortsVideo(true);
    setStatus("approved");
    setVerified(true);
  };

  const handleToggleStatus = async (review: Review) => {
    const newStatus = review.status === "approved" ? "pending" : "approved";
    try {
      const res = await fetch("/api/admin/reviews", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: review.id, status: newStatus }),
      });
      if (res.ok) {
        onToast(newStatus === "approved" ? "Appraisal approved and visible on store." : "Appraisal marked as pending / hidden.");
        setReviews((prev) =>
          prev.map((r) => (r.id === review.id ? { ...r, status: newStatus } : r))
        );
      } else {
        onToast("Failed to update appraisal status.", true);
      }
    } catch {
      onToast("Network error updating status.", true);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleteBusy(true);
    try {
      const res = await fetch(`/api/admin/reviews?id=${encodeURIComponent(deleteTarget.id)}`, {
        method: "DELETE",
      });
      if (res.ok) {
        onToast(`Deleted review from "${deleteTarget.author}".`);
        setReviews((prev) => prev.filter((r) => r.id !== deleteTarget.id));
        setDeleteTarget(null);
      } else {
        onToast("Failed to delete review.", true);
      }
    } catch {
      onToast("Network error deleting review.", true);
    } finally {
      setDeleteBusy(false);
    }
  };

  const filteredReviews = useMemo(() => {
    return reviews.filter((r) => {
      if (filterType === "video" && !r.videoSrc) return false;
      if (filterType === "text" && r.videoSrc) return false;
      if (filterType === "pending" && r.status !== "pending") return false;

      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          r.author.toLowerCase().includes(q) ||
          r.productName.toLowerCase().includes(q) ||
          r.comment.toLowerCase().includes(q) ||
          r.location.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [reviews, filterType, search]);

  const videoCount = reviews.filter((r) => Boolean(r.videoSrc)).length;
  const approvedCount = reviews.filter((r) => r.status === "approved").length;
  const avgRating = reviews.length
    ? (reviews.reduce((acc, r) => acc + (r.rating || 5), 0) / reviews.length).toFixed(1)
    : "5.0";

  return (
    <div className="space-y-6">
      {/* Top Header & Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-serif text-white font-medium">
            Customer Appraisals & Video Reviews
          </h2>
          <p className="text-xs text-white/50 mt-0.5">
            Manage customer feedback, testimonials, and 9:16 vertical video reviews visible across the boutique.
          </p>
        </div>

        <button
          onClick={() => {
            resetForm();
            setIsModalOpen(true);
          }}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-black hover:bg-[#BFC3C8] text-xs font-semibold cursor-pointer shadow-md transition-all active:scale-95 shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add Appraisal / Video Review</span>
        </button>
      </div>

      {/* Metrics Banner */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 rounded-2xl bg-[#0e0e12] border border-white/10">
          <span className="text-[10px] font-mono uppercase tracking-wider text-white/50 block">Total Reviews</span>
          <span className="text-xl font-mono font-bold text-white mt-1 block">{reviews.length}</span>
        </div>
        <div className="p-4 rounded-2xl bg-[#0e0e12] border border-white/10">
          <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-400 block">Video Reviews</span>
          <span className="text-xl font-mono font-bold text-emerald-400 mt-1 block">{videoCount}</span>
        </div>
        <div className="p-4 rounded-2xl bg-[#0e0e12] border border-white/10">
          <span className="text-[10px] font-mono uppercase tracking-wider text-white/50 block">Live & Published</span>
          <span className="text-xl font-mono font-bold text-white mt-1 block">{approvedCount}</span>
        </div>
        <div className="p-4 rounded-2xl bg-[#0e0e12] border border-white/10">
          <span className="text-[10px] font-mono uppercase tracking-wider text-[#BFC3C8] block">Average Rating</span>
          <span className="text-xl font-mono font-bold text-white mt-1 flex items-center gap-1.5">
            <span>{avgRating}</span>
            <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
          </span>
        </div>
      </div>

      {/* Search & Filter Controls */}
      <div className="p-4 rounded-2xl bg-[#0e0e12] border border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
          <input
            type="text"
            placeholder="Search author, product, city..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white placeholder-white/40 focus:outline-none focus:border-white/30"
          />
        </div>

        <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto scrollbar-none">
          {(
            [
              { id: "all", label: `All (${reviews.length})` },
              { id: "video", label: `Video Reviews (${videoCount})` },
              { id: "text", label: "Text Only" },
              { id: "pending", label: "Pending Moderation" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterType(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-sans whitespace-nowrap transition-all cursor-pointer ${
                filterType === tab.id
                  ? "bg-white text-black font-semibold"
                  : "bg-white/5 hover:bg-white/10 text-white/70 border border-white/10"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Reviews Table / Grid */}
      <div className="rounded-2xl bg-[#0e0e12] border border-white/10 overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center text-xs text-white/40 font-mono">Loading reviews from atelier vault...</div>
        ) : filteredReviews.length === 0 ? (
          <div className="p-12 text-center text-xs text-white/40 font-sans">
            No appraisals found matching this filter.
          </div>
        ) : (
          <div className="divide-y divide-white/10">
            {filteredReviews.map((rev) => (
              <div key={rev.id} className="p-4 sm:p-5 flex flex-col sm:flex-row items-start justify-between gap-4 hover:bg-white/[0.02] transition-colors">
                {/* Left: Avatar / Video Badge & Details */}
                <div className="flex items-start gap-3.5 flex-1 min-w-0">
                  {/* Media Icon or Video Preview Thumbnail */}
                  <div className="relative w-12 h-16 sm:w-14 sm:h-20 rounded-xl overflow-hidden bg-black border border-white/15 shrink-0 flex items-center justify-center">
                    {rev.videoSrc ? (
                      <>
                        {rev.posterSrc ? (
                          <Image
                            src={rev.posterSrc}
                            alt={rev.author}
                            fill
                            className="object-cover"
                            sizes="56px"
                          />
                        ) : null}
                        <button
                          onClick={() => setPreviewVideoUrl(rev.videoSrc || null)}
                          className="absolute inset-0 bg-black/50 hover:bg-black/30 flex items-center justify-center text-white transition-colors cursor-pointer"
                          aria-label="Play video"
                        >
                          <Play className="w-5 h-5 fill-white text-white drop-shadow-md" />
                        </button>
                        <span className="absolute bottom-1 right-1 px-1 rounded bg-black/80 text-[8px] font-mono text-emerald-300 font-bold">
                          VIDEO
                        </span>
                      </>
                    ) : rev.image ? (
                      <Image
                        src={rev.image}
                        alt={rev.author}
                        fill
                        className="object-cover"
                        sizes="56px"
                      />
                    ) : (
                      <MessageSquare className="w-5 h-5 text-white/30" />
                    )}
                  </div>

                  {/* Review Text Information */}
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="font-sans text-sm font-semibold text-white truncate">{rev.author}</h4>
                      <span className="text-[11px] text-white/45">• {rev.location}</span>
                      {rev.verified && (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[9px] font-mono">
                          <CheckCircle2 className="w-2.5 h-2.5" />
                          Verified Buyer
                        </span>
                      )}
                      <span className="text-[10px] text-white/30 font-mono ml-auto sm:ml-0">{rev.date}</span>
                    </div>

                    {/* Star Rating */}
                    <div className="flex items-center gap-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3 h-3 ${
                            i < rev.rating ? "fill-amber-400 text-amber-400" : "fill-white/10 text-white/15"
                          }`}
                        />
                      ))}
                    </div>

                    <h5 className="font-serif text-xs sm:text-sm text-white/90 font-medium pt-0.5">{rev.title}</h5>
                    <p className="text-xs text-white/60 font-sans leading-relaxed line-clamp-2">{rev.comment}</p>

                    <div className="pt-1 flex items-center gap-2 text-[10px] font-mono text-[#BFC3C8]">
                      <span>Product:</span>
                      <span className="text-white underline">{rev.productName}</span>
                    </div>
                  </div>
                </div>

                {/* Right: Actions (Status Toggle & Delete) */}
                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                  <button
                    onClick={() => handleToggleStatus(rev)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono transition-all cursor-pointer ${
                      rev.status === "approved"
                        ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 hover:bg-emerald-500/30"
                        : "bg-amber-500/20 text-amber-300 border border-amber-400/30 hover:bg-amber-500/30"
                    }`}
                  >
                    {rev.status === "approved" ? (
                      <>
                        <Eye className="w-3 h-3" />
                        <span>Live / Approved</span>
                      </>
                    ) : (
                      <>
                        <EyeOff className="w-3 h-3" />
                        <span>Pending</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={() => setDeleteTarget(rev)}
                    className="p-2 rounded-lg bg-white/5 hover:bg-red-500/20 text-white/50 hover:text-red-400 border border-white/10 transition-colors cursor-pointer"
                    aria-label="Delete appraisal"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Video Preview Modal */}
      {previewVideoUrl && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="relative w-full max-w-sm aspect-9/16 bg-black rounded-3xl overflow-hidden border border-white/20 shadow-2xl flex flex-col">
            <button
              onClick={() => setPreviewVideoUrl(null)}
              className="absolute top-4 right-4 z-20 w-8 h-8 rounded-full bg-black/70 border border-white/20 text-white flex items-center justify-center cursor-pointer hover:bg-black"
            >
              <X className="w-4 h-4" />
            </button>
            <video
              src={previewVideoUrl}
              autoPlay
              controls
              playsInline
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      )}

      {/* Add New Review / Video Review Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="relative w-full max-w-lg bg-[#0e0e12] border border-white/15 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-5 my-8">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h3 className="text-base font-serif text-white font-medium">Add Customer Appraisal / Video Review</h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-white/40 hover:text-white p-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Type Switcher */}
            <div className="flex rounded-xl bg-white/5 p-1 border border-white/10">
              <button
                type="button"
                onClick={() => setIsShortsVideo(true)}
                className={`flex-1 py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  isShortsVideo ? "bg-white text-black shadow-md" : "text-white/60 hover:text-white"
                }`}
              >
                <Video className="w-3.5 h-3.5" />
                <span>9:16 Video Shorts Review</span>
              </button>
              <button
                type="button"
                onClick={() => setIsShortsVideo(false)}
                className={`flex-1 py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  !isShortsVideo ? "bg-white text-black shadow-md" : "text-white/60 hover:text-white"
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Standard Text Review</span>
              </button>
            </div>

            <form onSubmit={handleCreateReview} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-white/60 mb-1">
                    Client Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Ananya Kapoor"
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white placeholder-white/30 focus:outline-none focus:border-white/40"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-white/60 mb-1">
                    City / Location
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Mumbai, India"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white placeholder-white/30 focus:outline-none focus:border-white/40"
                  />
                </div>
              </div>

              {/* Product Association */}
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-white/60 mb-1">
                  Associated Creation / Product
                </label>
                <select
                  value={selectedProductSlug}
                  onChange={(e) => setSelectedProductSlug(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#141419] border border-white/15 text-xs text-white focus:outline-none focus:border-white/40"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.slug}>
                      {p.name} ({p.category})
                    </option>
                  ))}
                </select>
              </div>

              {/* Star Rating */}
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-white/60 mb-1">
                  Star Rating (1 - 5)
                </label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="p-1 cursor-pointer"
                    >
                      <Star
                        className={`w-5 h-5 ${
                          star <= rating ? "fill-amber-400 text-amber-400" : "fill-white/10 text-white/20"
                        }`}
                      />
                    </button>
                  ))}
                  <span className="text-xs font-mono text-white/60 ml-2">{rating} Stars</span>
                </div>
              </div>

              {/* Headline */}
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-white/60 mb-1">
                  Review Headline / Quote
                </label>
                <input
                  type="text"
                  placeholder="e.g. The 58-facet scintillation under natural sunlight is unreal."
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white placeholder-white/30 focus:outline-none focus:border-white/40"
                />
              </div>

              {/* Full Comment */}
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-white/60 mb-1">
                  Full Customer Commentary *
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="Share detailed experience regarding packaging, armored delivery, fire, and craftsmanship..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white placeholder-white/30 focus:outline-none focus:border-white/40 resize-none"
                />
              </div>

              {/* Video Specific URLs */}
              {isShortsVideo && (
                <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-3">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                    <Video className="w-3.5 h-3.5" />
                    <span>Vertical Video Reel Configuration (9:16)</span>
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-wider text-white/50 mb-1">
                      Video MP4 File URL / Path *
                    </label>
                    <input
                      type="text"
                      placeholder="/videos/model-solitaire-ring.mp4"
                      value={videoSrc}
                      onChange={(e) => setVideoSrc(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg bg-black/60 border border-white/15 text-xs text-white placeholder-white/30 font-mono focus:outline-none focus:border-emerald-400"
                    />
                    <div className="flex flex-wrap gap-1.5 mt-1.5 text-[9px] font-mono text-white/40">
                      <span>Presets:</span>
                      <button
                        type="button"
                        onClick={() => setVideoSrc("/videos/model-solitaire-ring.mp4")}
                        className="underline hover:text-white"
                      >
                        Solitaire Ring
                      </button>
                      <span>•</span>
                      <button
                        type="button"
                        onClick={() => setVideoSrc("/videos/model-necklace-riviere.mp4")}
                        className="underline hover:text-white"
                      >
                        Rivière Necklace
                      </button>
                      <span>•</span>
                      <button
                        type="button"
                        onClick={() => setVideoSrc("/videos/model-emerald-cascade.mp4")}
                        className="underline hover:text-white"
                      >
                        Emerald Cascade
                      </button>
                      <span>•</span>
                      <button
                        type="button"
                        onClick={() => setVideoSrc("/videos/model-earrings-chandelier.mp4")}
                        className="underline hover:text-white"
                      >
                        Chandelier Drop
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-wider text-white/50 mb-1">
                      Video Poster / Cover Image URL
                    </label>
                    <input
                      type="text"
                      placeholder="/images/products/ring-001-front.jpg"
                      value={posterSrc}
                      onChange={(e) => setPosterSrc(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg bg-black/60 border border-white/15 text-xs text-white placeholder-white/30 font-mono focus:outline-none focus:border-white/40"
                    />
                  </div>
                </div>
              )}

              {/* Toggles */}
              <div className="flex items-center justify-between pt-1 text-xs">
                <label className="flex items-center gap-2 cursor-pointer text-white/80">
                  <input
                    type="checkbox"
                    checked={verified}
                    onChange={(e) => setVerified(e.target.checked)}
                    className="accent-white"
                  />
                  <span>Mark as Verified Buyer</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer text-white/80">
                  <input
                    type="checkbox"
                    checked={status === "approved"}
                    onChange={(e) => setStatus(e.target.checked ? "approved" : "pending")}
                    className="accent-white"
                  />
                  <span>Publish Live Instantly</span>
                </label>
              </div>

              {/* Submit Buttons */}
              <div className="flex justify-end gap-2.5 pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-white/15 text-xs text-white/70 hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2 rounded-xl bg-white text-black hover:bg-[#BFC3C8] text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shadow-md"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{isSaving ? "Publishing..." : "Publish Live Appraisal"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Customer Appraisal?"
        message={
          deleteTarget
            ? `Are you sure you want to permanently delete the appraisal submitted by "${deleteTarget.author}"? This action cannot be undone.`
            : ""
        }
        confirmLabel="Delete Appraisal"
        danger={true}
        busy={deleteBusy}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
