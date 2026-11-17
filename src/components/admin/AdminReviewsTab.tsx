"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import Image from "next/image";
import { upload } from "@vercel/blob/client";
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
  Loader2,
  Film,
  Sparkles,
} from "lucide-react";
import { Review } from "@/data/reviews";
import { AdminProductRow } from "./adminTypes";
import { ConfirmDialog } from "./ConfirmDialog";
import { notifyRealtimeUpdate } from "@/lib/syncEvents";

interface AdminReviewsTabProps {
  products: AdminProductRow[];
  onToast: (msg: string, isError?: boolean) => void;
}

export function AdminReviewsTab({ products, onToast }: AdminReviewsTabProps) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState<"all" | "video" | "text" | "pending">("video");

  // Modal State for Adding New Review / Video Review
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Upload States
  const [isUploadingVideo, setIsUploadingVideo] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [isUploadingPoster, setIsUploadingPoster] = useState(false);
  const videoFileInputRef = useRef<HTMLInputElement>(null);
  const posterFileInputRef = useRef<HTMLInputElement>(null);

  // Form Fields
  const [isShortsVideo, setIsShortsVideo] = useState(true);
  const [author, setAuthor] = useState("");
  const [location, setLocation] = useState("Mumbai, India");
  const [rating, setRating] = useState(5);
  const [selectedProductSlug, setSelectedProductSlug] = useState(products[0]?.slug || "");
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [videoSrc, setVideoSrc] = useState("/videos/grave-altar-drop.mp4");
  const [posterSrc, setPosterSrc] = useState("/images/campaign/grave-altar-drop-poster.jpg");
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

  const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingVideo(true);
    setUploadProgress(1);
    try {
      // 1. Direct high-speed upload to Vercel Blob (bypasses 4.5 MB serverless limit, supports up to 500 MB)
      const cleanName = file.name.replace(/[^a-zA-Z0-9.-]/g, "_");
      const blob = await upload(`uploads/videos/review-vid-${Date.now()}-${cleanName}`, file, {
        access: "public",
        handleUploadUrl: "/api/admin/blob-upload",
        onUploadProgress: (progress) => {
          setUploadProgress(Math.round(progress.percentage));
        },
      });

      if (blob?.url) {
        setVideoSrc(blob.url);
        onToast(`Video uploaded successfully! (${(file.size / (1024 * 1024)).toFixed(1)} MB)`);
        return;
      }
    } catch (clientErr: any) {
      console.warn("Direct blob client upload failed, attempting fallback:", clientErr);
      // Fallback for smaller files under 4.5MB
      if (file.size <= 4.5 * 1024 * 1024) {
        try {
          const formData = new FormData();
          formData.append("file", file);
          const res = await fetch("/api/admin/upload", {
            method: "POST",
            body: formData,
          });
          const data = await res.json();
          if (data.urls?.[0]) {
            setVideoSrc(data.urls[0]);
            onToast("Video file uploaded successfully!");
            return;
          }
        } catch {}
      }
      onToast(clientErr?.message || "Failed to upload video. Check format and size.", true);
    } finally {
      setIsUploadingVideo(false);
      setUploadProgress(0);
      if (e.target) e.target.value = "";
    }
  };

  const handlePosterUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingPoster(true);
    try {
      const cleanName = file.name.replace(/[^a-zA-Z0-9.-]/g, "_");
      const blob = await upload(`uploads/posters/poster-${Date.now()}-${cleanName}`, file, {
        access: "public",
        handleUploadUrl: "/api/admin/blob-upload",
      });

      if (blob?.url) {
        setPosterSrc(blob.url);
        onToast("Cover poster uploaded successfully!");
        return;
      }
    } catch (clientErr: any) {
      console.warn("Direct poster upload failed, attempting fallback:", clientErr);
      if (file.size <= 4.5 * 1024 * 1024) {
        try {
          const formData = new FormData();
          formData.append("file", file);
          const res = await fetch("/api/admin/upload", {
            method: "POST",
            body: formData,
          });
          const data = await res.json();
          if (data.urls?.[0]) {
            setPosterSrc(data.urls[0]);
            onToast("Cover poster uploaded successfully!");
            return;
          }
        } catch {}
      }
      onToast(clientErr?.message || "Failed to upload poster.", true);
    } finally {
      setIsUploadingPoster(false);
      if (e.target) e.target.value = "";
    }
  };

  const handleCreateReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!author.trim()) {
      onToast("Author / Client name is required.", true);
      return;
    }
    if (!comment.trim()) {
      onToast("Review text commentary is required.", true);
      return;
    }
    if (isShortsVideo && !videoSrc.trim()) {
      onToast("Please upload or provide a video file URL for video reviews.", true);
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
          title: title.trim() || (isShortsVideo ? "Client Video Appraisal" : `${rating}-Star Haute Joaillerie Appraisal`),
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

      onToast(
        isShortsVideo
          ? "Video review saved & published live in 'Seen on Clients'!"
          : "Customer review published live!"
      );
      setIsModalOpen(false);
      resetForm();
      fetchReviews();
      notifyRealtimeUpdate("REVIEWS_UPDATED");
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
    setVideoSrc("/videos/grave-altar-drop.mp4");
    setPosterSrc("/images/campaign/grave-altar-drop-poster.jpg");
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
        onToast(
          newStatus === "approved"
            ? "Review approved and now live in 'Seen on Clients'!"
            : "Review marked as pending / hidden from store."
        );
        setReviews((prev) =>
          prev.map((r) => (r.id === review.id ? { ...r, status: newStatus } : r))
        );
        notifyRealtimeUpdate("REVIEWS_UPDATED");
      } else {
        onToast("Failed to update review status.", true);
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
        onToast(`Deleted review from "${deleteTarget.author}" and removed from store.`);
        setReviews((prev) => prev.filter((r) => r.id !== deleteTarget.id));
        setDeleteTarget(null);
        notifyRealtimeUpdate("REVIEWS_UPDATED");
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
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-serif text-white font-medium">
              Customer Appraisals & Video Reviews
            </h2>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-mono border border-emerald-500/30">
              Syncs with "Seen on Clients"
            </span>
          </div>
          <p className="text-xs text-white/50 mt-1">
            Upload new customer video reviews, manage ratings, and delete or publish appraisals visible in the "Seen on Clients" section.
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
          <span>Add / Upload Video Review</span>
        </button>
      </div>

      {/* Metrics Banner */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 rounded-2xl bg-[#0e0e12] border border-white/10">
          <span className="text-[10px] font-mono uppercase tracking-wider text-white/50 block">Total Reviews</span>
          <span className="text-xl font-mono font-bold text-white mt-1 block">{reviews.length}</span>
        </div>
        <div className="p-4 rounded-2xl bg-[#0e0e12] border border-emerald-500/30 bg-emerald-500/[0.03]">
          <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-400 block flex items-center gap-1">
            <Video className="w-3 h-3" />
            <span>Seen on Clients Videos</span>
          </span>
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
              { id: "video", label: `Seen on Clients Videos (${videoCount})` },
              { id: "all", label: `All Reviews (${reviews.length})` },
              { id: "text", label: "Text Only" },
              { id: "pending", label: "Pending" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterType(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-sans whitespace-nowrap transition-all cursor-pointer ${
                filterType === tab.id
                  ? "bg-white text-black font-semibold shadow-md"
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
          <div className="p-12 text-center text-xs text-white/40 font-mono flex items-center justify-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin text-white/60" />
            <span>Loading reviews from atelier vault...</span>
          </div>
        ) : filteredReviews.length === 0 ? (
          <div className="p-12 text-center text-xs text-white/40 font-sans">
            No appraisals found matching this filter.
          </div>
        ) : (
          <div className="divide-y divide-white/5">
            {filteredReviews.map((rev) => (
              <div
                key={rev.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:bg-white/[0.02] transition-colors"
              >
                {/* Left: Thumbnail & Author Info */}
                <div className="flex items-start gap-3.5 min-w-0">
                  {/* Thumbnail / Video Indicator */}
                  {rev.videoSrc ? (
                    <div
                      onClick={() => setPreviewVideoUrl(rev.videoSrc!)}
                      className="relative w-14 h-20 sm:w-16 sm:h-24 rounded-xl bg-black border border-white/15 overflow-hidden shrink-0 group cursor-pointer shadow-md"
                      title="Click to preview video"
                    >
                      <video
                        src={rev.videoSrc}
                        poster={rev.posterSrc || rev.image}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        muted
                        playsInline
                      />
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center group-hover:bg-black/20 transition-colors">
                        <div className="w-6 h-6 rounded-full bg-white/90 text-black flex items-center justify-center shadow-md">
                          <Play className="w-3 h-3 fill-black ml-0.5" />
                        </div>
                      </div>
                      <span className="absolute bottom-1 right-1 px-1 py-0.5 rounded bg-black/80 text-[8px] font-mono text-emerald-300">
                        9:16
                      </span>
                    </div>
                  ) : rev.image ? (
                    <div className="relative w-14 h-14 rounded-xl bg-black border border-white/10 overflow-hidden shrink-0">
                      <Image
                        src={rev.image}
                        alt={rev.author}
                        fill
                        className="object-cover"
                      />
                    </div>
                  ) : (
                    <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white/40 shrink-0">
                      <MessageSquare className="w-5 h-5" />
                    </div>
                  )}

                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="font-serif text-sm text-white font-medium">{rev.author}</h4>
                      <span className="text-[11px] text-white/40 font-sans">• {rev.location}</span>
                      {rev.videoSrc && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[9px] font-mono border border-emerald-500/30">
                          <Video className="w-2.5 h-2.5" />
                          Seen on Clients Video
                        </span>
                      )}
                      {rev.verified && (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-blue-500/20 text-blue-300 text-[9px] font-mono">
                          <CheckCircle2 className="w-2.5 h-2.5" />
                          Verified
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
                  {rev.videoSrc && (
                    <button
                      onClick={() => setPreviewVideoUrl(rev.videoSrc!)}
                      className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-white/80 hover:text-white border border-white/10 text-xs font-mono flex items-center gap-1.5 cursor-pointer transition-colors"
                      title="Preview video review"
                    >
                      <Play className="w-3 h-3" />
                      <span>Preview</span>
                    </button>
                  )}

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
                        <span>Live on Store</span>
                      </>
                    ) : (
                      <>
                        <EyeOff className="w-3 h-3" />
                        <span>Pending / Hidden</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={() => setDeleteTarget(rev)}
                    className="p-2 rounded-lg bg-white/5 hover:bg-red-500/20 text-white/50 hover:text-red-400 border border-white/10 transition-colors cursor-pointer"
                    aria-label="Delete appraisal"
                    title="Delete review"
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

      {/* Hidden File Inputs for Video and Poster Upload */}
      <input
        ref={videoFileInputRef}
        type="file"
        accept="video/mp4,video/webm,video/quicktime,video/*"
        onChange={handleVideoUpload}
        className="hidden"
      />
      <input
        ref={posterFileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/*"
        onChange={handlePosterUpload}
        className="hidden"
      />

      {/* Add New Review / Video Review Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="relative w-full max-w-lg bg-[#0e0e12] border border-white/15 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-5 my-8">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div>
                <h3 className="text-base font-serif text-white font-medium">Add Video Review / Client Appraisal</h3>
                <p className="text-[11px] text-white/50 font-sans mt-0.5">
                  Appears live in the "Seen on Clients" section on the homepage.
                </p>
              </div>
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
                <span>9:16 Video Shorts Review (Seen on Clients)</span>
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
                    placeholder="e.g. Aaryan & Team"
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
                  Associated Jewelry Creation *
                </label>
                <select
                  value={selectedProductSlug}
                  onChange={(e) => setSelectedProductSlug(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#141419] border border-white/15 text-xs text-white focus:outline-none focus:border-white/40 cursor-pointer"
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
                  placeholder="e.g. The fire of the center stone under chandelier light is breathtaking."
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white placeholder-white/30 focus:outline-none focus:border-white/40"
                />
              </div>

              {/* Full Comment */}
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-white/60 mb-1">
                  Customer Commentary *
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="Share details regarding packaging, craftsmanship, fit, diamond fire, and unboxing..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white placeholder-white/30 focus:outline-none focus:border-white/40 resize-none"
                />
              </div>

              {/* Video Specific File Upload & Path Configuration */}
              {isShortsVideo && (
                <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-3.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                      <Video className="w-3.5 h-3.5" />
                      <span>9:16 Vertical Video Configuration</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => videoFileInputRef.current?.click()}
                      disabled={isUploadingVideo}
                      className="px-3 py-1.5 rounded-full bg-emerald-500 hover:bg-emerald-400 text-black font-semibold text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50 transition-all active:scale-95 shadow-md shadow-emerald-500/20"
                    >
                      {isUploadingVideo ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>
                            {uploadProgress > 0 ? `Uploading ${uploadProgress}%...` : "Uploading to Cloud..."}
                          </span>
                        </>
                      ) : (
                        <>
                          <Upload className="w-3.5 h-3.5" />
                          <span>Upload Video File</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Video Path / URL Input */}
                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-wider text-white/50 mb-1">
                      Video File URL / Path *
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        required
                        placeholder="/videos/grave-altar-drop.mp4"
                        value={videoSrc}
                        onChange={(e) => setVideoSrc(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-black/60 border border-white/15 text-xs text-white placeholder-white/30 font-mono focus:outline-none focus:border-emerald-400"
                      />
                    </div>

                    {/* Presets */}
                    <div className="flex flex-wrap gap-1.5 mt-2 text-[10px] font-mono text-white/40">
                      <span>1-Click Presets:</span>
                      <button
                        type="button"
                        onClick={() => {
                          setVideoSrc("https://jp24dxshxuzwqzgd.public.blob.vercel-storage.com/videos/grave-altar-drop.mp4");
                          setPosterSrc("/images/campaign/grave-altar-drop-poster.jpg");
                        }}
                        className="px-2 py-0.5 rounded bg-white/10 hover:bg-emerald-500 hover:text-black transition-colors text-white/80"
                      >
                        Grave Altar Drop
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setVideoSrc("https://jp24dxshxuzwqzgd.public.blob.vercel-storage.com/videos/grave-altar-grillz.mp4");
                          setPosterSrc("/images/campaign/grave-altar-grillz-poster.jpg");
                        }}
                        className="px-2 py-0.5 rounded bg-white/10 hover:bg-emerald-500 hover:text-black transition-colors text-white/80"
                      >
                        Iced Grillz
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setVideoSrc("https://jp24dxshxuzwqzgd.public.blob.vercel-storage.com/videos/grave-altar-cross.mp4");
                          setPosterSrc("/images/campaign/grave-altar-cross-poster.jpg");
                        }}
                        className="px-2 py-0.5 rounded bg-white/10 hover:bg-emerald-500 hover:text-black transition-colors text-white/80"
                      >
                        Holy Cross
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setVideoSrc("/videos/model-solitaire-ring.mp4");
                          setPosterSrc("/images/products/ring-001-front.jpg");
                        }}
                        className="px-2 py-0.5 rounded bg-white/10 hover:bg-white hover:text-black transition-colors text-white/80"
                      >
                        Solitaire Ring
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setVideoSrc("/videos/model-necklace-riviere.mp4");
                          setPosterSrc("/images/products/necklace-001-front.jpg");
                        }}
                        className="px-2 py-0.5 rounded bg-white/10 hover:bg-white hover:text-black transition-colors text-white/80"
                      >
                        Rivière Necklace
                      </button>
                    </div>
                  </div>

                  {/* Poster / Cover Image URL */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-[10px] font-mono uppercase tracking-wider text-white/50">
                        Video Cover / Poster Image URL
                      </label>
                      <button
                        type="button"
                        onClick={() => posterFileInputRef.current?.click()}
                        disabled={isUploadingPoster}
                        className="text-[10px] font-mono text-white/60 hover:text-white underline cursor-pointer"
                      >
                        {isUploadingPoster ? "Uploading..." : "Upload Poster Image"}
                      </button>
                    </div>
                    <input
                      type="text"
                      placeholder="/images/campaign/grave-altar-drop-poster.jpg"
                      value={posterSrc}
                      onChange={(e) => setPosterSrc(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg bg-black/60 border border-white/15 text-xs text-white placeholder-white/30 font-mono focus:outline-none focus:border-white/40"
                    />
                  </div>

                  {/* Mini Preview */}
                  {videoSrc && (
                    <div className="p-2.5 rounded-xl bg-black/60 border border-white/10 flex items-center gap-3">
                      <div className="w-10 h-16 rounded-lg bg-black overflow-hidden border border-white/20 shrink-0 relative">
                        <video
                          src={videoSrc}
                          poster={posterSrc}
                          muted
                          playsInline
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="text-[11px] space-y-0.5">
                        <span className="text-emerald-400 font-mono font-medium block">Video Ready for Stream</span>
                        <span className="text-white/40 font-mono text-[10px] block truncate max-w-[280px]">
                          {videoSrc}
                        </span>
                      </div>
                    </div>
                  )}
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
                  <span>Mark as Verified Collector</span>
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
                  disabled={isSaving || isUploadingVideo}
                  className="px-5 py-2 rounded-xl bg-white text-black hover:bg-[#BFC3C8] text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shadow-md transition-all active:scale-95"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Saving to Vault...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Save & Publish Video Review</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Customer Review?"
        message={
          deleteTarget
            ? `Are you sure you want to permanently delete the ${
                deleteTarget.videoSrc ? "video review" : "review"
              } from "${deleteTarget.author}"? It will immediately be removed from the "Seen on Clients" section.`
            : ""
        }
        confirmLabel="Delete Review"
        danger={true}
        busy={deleteBusy}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
