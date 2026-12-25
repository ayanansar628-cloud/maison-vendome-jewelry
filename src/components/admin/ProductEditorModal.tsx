"use client";

import React, { useState } from "react";
import Image from "next/image";
import { upload } from "@vercel/blob/client";
import { X, Upload, Plus, Trash2, Check, Loader2, Sparkles } from "lucide-react";
import { notifyRealtimeUpdate } from "@/lib/syncEvents";
import {
  AdminProductRow,
  CategoryRecord,
  ProductAvailabilityStatus,
} from "./adminTypes";

const PRESET_JEWELLERY_PHOTOS = [
  { label: "Solitaire Ring", url: "/images/products/ring-001-front.jpg" },
  { label: "Rivière Necklace", url: "/images/products/necklace-001-front.jpg" },
  { label: "Emerald Cascade", url: "/images/products/necklace-002-front.jpg" },
  { label: "Chandelier Drops", url: "/images/products/earrings-001-front.jpg" },
  { label: "Tennis Bracelet", url: "/images/products/bracelet-002-front.jpg" },
  { label: "Golden Pearls", url: "/images/products/earrings-002-front.jpg" },
];

interface ProductEditorModalProps {
  open: boolean;
  editingProduct: AdminProductRow | null;
  categories: CategoryRecord[];
  onClose: () => void;
  onSaved: (message: string) => void;
  onError: (message: string) => void;
}

export function ProductEditorModal({
  open,
  editingProduct,
  categories,
  onClose,
  onSaved,
  onError,
}: ProductEditorModalProps) {
  const [name, setName] = useState(editingProduct?.name || "");
  const [frenchTitle, setFrenchTitle] = useState(editingProduct?.frenchTitle || "");
  const [sku, setSku] = useState(editingProduct?.sku || "");
  const [category, setCategory] = useState(
    editingProduct?.category || categories[0]?.slug || "necklaces"
  );
  const [collection, setCollection] = useState(
    editingProduct?.collection || "BRUIN Signature"
  );

  // Price & Currency Toggle
  const [priceCurrency, setPriceCurrency] = useState<"INR" | "USD">("INR");
  const initialPriceVal = editingProduct?.basePrice
    ? String(Math.round(editingProduct.basePrice * 86.5))
    : "";
  const [price, setPrice] = useState(initialPriceVal);
  const [originalPrice, setOriginalPrice] = useState(
    editingProduct?.originalPrice ? String(Math.round(editingProduct.originalPrice * 86.5)) : ""
  );
  const [discountPercent, setDiscountPercent] = useState(
    String(editingProduct?.discountPercent ?? 0)
  );
  const [stockCount, setStockCount] = useState(
    editingProduct?.stockCount !== null && editingProduct?.stockCount !== undefined
      ? String(editingProduct.stockCount)
      : "5"
  );
  const [availabilityStatus, setAvailabilityStatus] = useState<ProductAvailabilityStatus>(
    editingProduct?.availabilityStatus || "available"
  );
  const [published, setPublished] = useState(editingProduct?.published ?? true);
  const [isFeatured, setIsFeatured] = useState(editingProduct?.isFeatured ?? true);
  const [isNew, setIsNew] = useState(editingProduct?.isNew ?? true);

  const [metal, setMetal] = useState(editingProduct?.metal || "316L Stainless Steel");
  const [gemstone, setGemstone] = useState(editingProduct?.gemstone || "Faceted Cubic Zirconia");
  const [caratWeight, setCaratWeight] = useState(editingProduct?.caratWeight || "");
  const [clarity, setClarity] = useState(editingProduct?.clarity || "Mirror-Polished & Anti-Tarnish");
  const [colorGrade, setColorGrade] = useState(editingProduct?.colorGrade || "Oxidized Chrome Finish");
  const [cut, setCut] = useState(editingProduct?.cut || "Precision Molded");
  const [weight, setWeight] = useState(editingProduct?.weight || "");
  const [dimensions, setDimensions] = useState(editingProduct?.dimensions || "");
  const [certificate, setCertificate] = useState(
    editingProduct?.certificate || "BRUIN Quality & Tarnish-Resistant Promise"
  );
  const [description, setDescription] = useState(editingProduct?.description || "");
  const [story, setStory] = useState(editingProduct?.story || "");

  const [galleryImages, setGalleryImages] = useState<string[]>(
    editingProduct?.galleryImages?.length
      ? editingProduct.galleryImages
      : editingProduct?.primaryImage
      ? [editingProduct.primaryImage]
      : ["/images/products/ring-001-front.jpg"]
  );
  const [manualImageUrl, setManualImageUrl] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  if (!open) return null;

const compressImageToJpeg = (file: File): Promise<File> =>
  new Promise((resolve) => {
    if (!file.type.startsWith("image/")) {
      resolve(file);
      return;
    }
    const img = new window.Image();
    const objectUrl = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const maxDim = 1000;
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        if (width > height) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
      }
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(file);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (blob) {
            const cleanName = file.name.replace(/\.[^.]+$/, "") + ".jpg";
            resolve(new File([blob], cleanName, { type: "image/jpeg" }));
          } else {
            resolve(file);
          }
        },
        "image/jpeg",
        0.84
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };
    img.src = objectUrl;
  });

  const handleFilesUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setIsUploading(true);
    try {
      const uploadedUrls: string[] = [];

      for (const rawFile of Array.from(files)) {
        try {
          const file = await compressImageToJpeg(rawFile);
          const formData = new FormData();
          formData.append("files", file);
          const res = await fetch("/api/admin/upload", { method: "POST", body: formData });
          const data = await res.json();
          if (res.ok && data.urls?.[0]) {
            uploadedUrls.push(data.urls[0]);
          }
        } catch {
          // Continue with remaining files
        }
      }

      if (uploadedUrls.length > 0) {
        setGalleryImages((prev) => [
          ...uploadedUrls,
          ...prev.filter((p) => p !== "/images/products/ring-001-front.jpg" || uploadedUrls.length === 0),
        ]);
      } else {
        onError("Could not upload selected photos. Please check file sizes.");
      }
    } catch {
      onError("Network error during image upload.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleAddImageUrl = () => {
    const clean = manualImageUrl.trim();
    if (!clean) return;
    setGalleryImages((prev) => [clean, ...prev]);
    setManualImageUrl("");
  };

  const handleRemoveImage = (idx: number) => {
    setGalleryImages((prev) => {
      const next = prev.filter((_, i) => i !== idx);
      return next.length > 0 ? next : ["/images/products/ring-001-front.jpg"];
    });
  };

  const handleSelectPreset = (url: string) => {
    setGalleryImages((prev) => [url, ...prev.filter((u) => u !== url)]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const rawNum = Number(price);
    if (!name.trim() || !Number.isFinite(rawNum) || rawNum <= 0) {
      onError("Please provide a valid product name and selling price (> 0).");
      return;
    }

    // Convert to standard USD base price if entered in INR (preserving exact INR conversion)
    const basePriceUSD =
      priceCurrency === "INR" ? Number((rawNum / 86.5).toFixed(4)) : Math.round(rawNum);
    const originalPriceUSD = originalPrice
      ? priceCurrency === "INR"
        ? Number((Number(originalPrice) / 86.5).toFixed(4))
        : Math.round(Number(originalPrice))
      : undefined;

    const safeDesc =
      description.trim() ||
      `${name.trim()} — Crafted by BRUIN for bold everyday wear and lasting shine.`;
    const finalImages =
      galleryImages.length > 0 ? galleryImages : ["/images/products/ring-001-front.jpg"];

    setIsSaving(true);
    try {
      if (editingProduct) {
        const res = await fetch("/api/admin/products", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            productId: editingProduct.id,
            name: name.trim(),
            frenchTitle: frenchTitle.trim() || undefined,
            sku: sku.trim() || undefined,
            category,
            collection,
            customPrice: basePriceUSD,
            inrPrice: priceCurrency === "INR" ? rawNum : undefined,
            originalInrPrice: priceCurrency === "INR" && originalPrice ? Number(originalPrice) : undefined,
            priceCurrency,
            originalPriceOverride: originalPriceUSD || null,
            discountPercent: Number(discountPercent) || 0,
            stockCount: stockCount === "" ? null : Number(stockCount),
            availabilityStatus,
            published,
            isFeatured,
            isNew,
            metal,
            gemstone,
            caratWeight,
            clarity,
            colorGrade,
            cut,
            weight,
            dimensions,
            certificate,
            description: safeDesc,
            shortDescription: safeDesc.slice(0, 140),
            story,
            galleryImages: finalImages,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          onError(data.error || "Failed to update product.");
          return;
        }

        // Instant local sync
        if (data.product) {
          try {
            const raw = localStorage.getItem("maison_custom_products");
            const list = raw ? JSON.parse(raw) : [];
            const filtered = list.filter((p: any) => p.id !== data.product.id);
            localStorage.setItem("maison_custom_products", JSON.stringify([data.product, ...filtered]));
            notifyRealtimeUpdate("CATALOG_UPDATED");
          } catch {}
        }

        onSaved(`Updated "${name}" live across catalog.`);
      } else {
        const res = await fetch("/api/admin/products", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: name.trim(),
            frenchTitle: frenchTitle.trim() || undefined,
            sku: sku.trim() || undefined,
            category,
            collection,
            price: basePriceUSD,
            inrPrice: priceCurrency === "INR" ? rawNum : undefined,
            originalInrPrice: priceCurrency === "INR" && originalPrice ? Number(originalPrice) : undefined,
            priceCurrency,
            originalPrice: originalPriceUSD,
            discountPercent: Number(discountPercent) || 0,
            stockCount: stockCount === "" ? undefined : Number(stockCount),
            availabilityStatus,
            published,
            isFeatured,
            isNew,
            metal,
            gemstone,
            caratWeight,
            clarity,
            colorGrade,
            cut,
            weight,
            dimensions,
            certificate,
            description: safeDesc,
            shortDescription: safeDesc.slice(0, 140),
            story,
            images: finalImages,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          onError(data.error || "Failed to create product.");
          return;
        }

        // Instant local sync across tabs and storefront
        if (data.product) {
          try {
            const raw = localStorage.getItem("maison_custom_products");
            const list = raw ? JSON.parse(raw) : [];
            const filtered = list.filter((p: any) => p.id !== data.product.id);
            localStorage.setItem("maison_custom_products", JSON.stringify([data.product, ...filtered]));
            notifyRealtimeUpdate("CATALOG_UPDATED");
          } catch {}
        }

        onSaved(`Added "${name}" to live catalog.`);
      }
      onClose();
    } catch {
      onError("Network error while saving product.");
    } finally {
      setIsSaving(false);
    }
  };

  const calculatedUSD =
    priceCurrency === "INR" && Number(price) > 0 ? Number((Number(price) / 86.5).toFixed(2)) : Number(price);
  const calculatedINR =
    priceCurrency === "USD" && Number(price) > 0 ? Math.round(Number(price) * 86.5) : Number(price);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-2xl bg-[#0a0a0f] border border-white/15 p-6 shadow-2xl space-y-5"
      >
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div>
            <h3 className="font-serif text-xl text-white">
              {editingProduct ? `Edit Product · ${editingProduct.name}` : "Add New Jewellery Product"}
            </h3>
            <p className="text-[11px] text-white/50">
              Published products immediately sync to storefront homepage, shop collection, search, and checkout.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-white/60 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Preset Photos Selection & Multi-Upload */}
        <div className="space-y-3 p-4 rounded-xl bg-white/[0.02] border border-white/10">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <span className="text-xs font-medium text-white flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#BFC3C8]" />
              <span>Product Image(s) · Pick Preset or Upload Custom</span>
            </span>
            <label className="px-3 py-1.5 rounded-lg bg-white text-black text-xs font-semibold flex items-center gap-1.5 cursor-pointer hover:bg-[#BFC3C8] transition-all">
              {isUploading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Upload className="w-3.5 h-3.5" />
              )}
              <span>{isUploading ? "Uploading to Cloud..." : "Upload New Image"}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif,image/gif,image/*"
                multiple
                onChange={(e) => handleFilesUpload(e.target.files)}
                className="hidden"
              />
            </label>
          </div>

          {/* 1-Click Preset Gallery Shortcuts */}
          <div>
            <span className="text-[10px] text-white/40 block mb-1.5 uppercase tracking-wider font-mono">
              Quick Presets (Click to use photo):
            </span>
            <div className="flex flex-wrap gap-2">
              {PRESET_JEWELLERY_PHOTOS.map((pre) => (
                <button
                  type="button"
                  key={pre.url}
                  onClick={() => handleSelectPreset(pre.url)}
                  className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-[11px] transition-all cursor-pointer ${
                    galleryImages[0] === pre.url
                      ? "border-white bg-white/15 text-white font-semibold"
                      : "border-white/15 bg-black/40 text-white/70 hover:border-white/30 hover:text-white"
                  }`}
                >
                  <div className="relative w-4 h-4 rounded overflow-hidden">
                    <Image src={pre.url} alt={pre.label} fill className="object-cover" sizes="16px" />
                  </div>
                  <span>{pre.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-2 pt-1">
            <input
              type="text"
              value={manualImageUrl}
              onChange={(e) => setManualImageUrl(e.target.value)}
              placeholder="Or paste image URL (/images/products/... or https://...)"
              className="flex-1 bg-black border border-white/15 rounded-lg px-3 py-2 text-xs text-white"
            />
            <button
              type="button"
              onClick={handleAddImageUrl}
              className="px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-xs text-white flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add URL
            </button>
          </div>

          {galleryImages.length > 0 && (
            <div className="flex flex-wrap gap-2.5 pt-2">
              {galleryImages.map((imgUrl, idx) => (
                <div
                  key={`${imgUrl}-${idx}`}
                  className="relative w-20 h-20 rounded-lg overflow-hidden border border-white/20 bg-black group"
                >
                  <Image src={imgUrl} alt={`Image ${idx + 1}`} fill className="object-cover" sizes="80px" />
                  {idx === 0 && (
                    <span className="absolute bottom-0 inset-x-0 bg-black/85 text-[9px] text-center text-[#BFC3C8] py-0.5 font-mono font-semibold">
                      Primary (Live)
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(idx)}
                    className="absolute top-1 right-1 p-1 rounded-full bg-red-600/85 text-white opacity-90 hover:opacity-100 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Core Product Fields */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
          <div>
            <label className="block text-white/70 mb-1 font-medium">Product Name *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. The Holy Cross Filigree Ring"
              className="w-full bg-black border border-white/15 rounded-lg px-3 py-2 text-white placeholder-white/30 focus:border-white focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-white/70 mb-1 font-medium">Series / Subtitle</label>
            <input
              type="text"
              value={frenchTitle}
              onChange={(e) => setFrenchTitle(e.target.value)}
              placeholder="e.g. BRUIN Heavywear • Everyday"
              className="w-full bg-black border border-white/15 rounded-lg px-3 py-2 text-white placeholder-white/30 focus:border-white focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-white/70 mb-1 font-medium">Category *</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-black border border-white/15 rounded-lg px-3 py-2 text-white focus:border-white focus:outline-none"
            >
              {categories.length > 0 ? (
                categories.map((cat) => (
                  <option key={cat.slug} value={cat.slug}>
                    {cat.name}
                  </option>
                ))
              ) : (
                <>
                  <option value="rings">Rings</option>
                  <option value="pendents-chains">Pendents & Chains</option>
                  <option value="earphones">Earphones</option>
                  <option value="bracelet">Bracelet</option>
                  <option value="ear-accessories">Ear accessories</option>
                  <option value="caps">Caps</option>
                  <option value="belts">Belts</option>
                  <option value="keychains">Keychains</option>
                  <option value="exclusive">Exclusive</option>
                </>
              )}
            </select>
          </div>
          <div>
            <label className="block text-white/70 mb-1 font-medium">SKU (Stock Identifier)</label>
            <input
              type="text"
              value={sku}
              onChange={(e) => setSku(e.target.value.toUpperCase())}
              placeholder="e.g. MV-RNG-009"
              className="w-full bg-black border border-white/15 rounded-lg px-3 py-2 text-white font-mono placeholder-white/30 focus:border-white focus:outline-none"
            />
          </div>

          {/* Pricing Row with INR / USD Mode */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-white/70 font-medium">
                Selling Price ({priceCurrency === "INR" ? "₹ Indian Rupee" : "$ USD"}) *
              </label>
              <div className="flex items-center gap-1 bg-white/10 p-0.5 rounded">
                <button
                  type="button"
                  onClick={() => setPriceCurrency("INR")}
                  className={`px-2 py-0.5 rounded text-[10px] font-mono cursor-pointer transition-colors ${
                    priceCurrency === "INR" ? "bg-white text-black font-bold" : "text-white/60 hover:text-white"
                  }`}
                >
                  ₹ INR
                </button>
                <button
                  type="button"
                  onClick={() => setPriceCurrency("USD")}
                  className={`px-2 py-0.5 rounded text-[10px] font-mono cursor-pointer transition-colors ${
                    priceCurrency === "USD" ? "bg-white text-black font-bold" : "text-white/60 hover:text-white"
                  }`}
                >
                  $ USD
                </button>
              </div>
            </div>
            <input
              type="number"
              required
              min={1}
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder={priceCurrency === "INR" ? "e.g. 15000" : "e.g. 175"}
              className="w-full bg-black border border-white/15 rounded-lg px-3 py-2 text-white font-mono placeholder-white/30 focus:border-white focus:outline-none"
            />
            {Number(price) > 0 && (
              <span className="text-[10px] text-white/50 block mt-1 font-mono">
                Storefront displays: <strong className="text-white">₹{calculatedINR.toLocaleString("en-IN")}</strong>{" "}
                <span className="text-white/40">(${calculatedUSD.toLocaleString("en-US")} USD)</span>
              </span>
            )}
          </div>

          <div>
            <label className="block text-white/70 mb-1 font-medium">Original / Compare-At Price ({priceCurrency})</label>
            <input
              type="number"
              min={0}
              value={originalPrice}
              onChange={(e) => setOriginalPrice(e.target.value)}
              placeholder="Optional strike-through price"
              className="w-full bg-black border border-white/15 rounded-lg px-3 py-2 text-white font-mono placeholder-white/30 focus:border-white focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-white/70 mb-1 font-medium">Product Discount (%)</label>
            <input
              type="number"
              min={0}
              max={90}
              value={discountPercent}
              onChange={(e) => setDiscountPercent(e.target.value)}
              placeholder="0"
              className="w-full bg-black border border-white/15 rounded-lg px-3 py-2 text-white font-mono placeholder-white/30 focus:border-white focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-white/70 mb-1 font-medium">Stock Quantity</label>
            <input
              type="number"
              min={0}
              value={stockCount}
              onChange={(e) => setStockCount(e.target.value)}
              className="w-full bg-black border border-white/15 rounded-lg px-3 py-2 text-white font-mono focus:border-white focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-white/70 mb-1 font-medium">Availability Status</label>
            <select
              value={availabilityStatus}
              onChange={(e) => setAvailabilityStatus(e.target.value as ProductAvailabilityStatus)}
              className="w-full bg-black border border-white/15 rounded-lg px-3 py-2 text-white focus:border-white focus:outline-none"
            >
              <option value="available">Available (In Stock & Orderable)</option>
              <option value="unsold">Unsold (Ready for Acquisition)</option>
              <option value="out_of_stock">Out of Stock</option>
              <option value="sold">Sold (Piece Acquired)</option>
            </select>
          </div>
          <div>
            <label className="block text-white/70 mb-1 font-medium">Collection</label>
            <input
              type="text"
              value={collection}
              onChange={(e) => setCollection(e.target.value)}
              placeholder="e.g. BRUIN Signature"
              className="w-full bg-black border border-white/15 rounded-lg px-3 py-2 text-white focus:border-white focus:outline-none"
            />
          </div>
        </div>

        {/* Gemological Specifications */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div>
            <label className="block text-white/60 mb-1">Metal</label>
            <input
              type="text"
              value={metal}
              onChange={(e) => setMetal(e.target.value)}
              className="w-full bg-black border border-white/15 rounded-lg px-2.5 py-2 text-white focus:border-white focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-white/60 mb-1">Gemstone</label>
            <input
              type="text"
              value={gemstone}
              onChange={(e) => setGemstone(e.target.value)}
              className="w-full bg-black border border-white/15 rounded-lg px-2.5 py-2 text-white focus:border-white focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-white/60 mb-1">Carat Weight</label>
            <input
              type="text"
              value={caratWeight}
              onChange={(e) => setCaratWeight(e.target.value)}
              placeholder="e.g. 5.20ct"
              className="w-full bg-black border border-white/15 rounded-lg px-2.5 py-2 text-white focus:border-white focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-white/60 mb-1">Clarity</label>
            <input
              type="text"
              value={clarity}
              onChange={(e) => setClarity(e.target.value)}
              className="w-full bg-black border border-white/15 rounded-lg px-2.5 py-2 text-white focus:border-white focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-white/60 mb-1">Color Grade</label>
            <input
              type="text"
              value={colorGrade}
              onChange={(e) => setColorGrade(e.target.value)}
              className="w-full bg-black border border-white/15 rounded-lg px-2.5 py-2 text-white focus:border-white focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-white/60 mb-1">Cut</label>
            <input
              type="text"
              value={cut}
              onChange={(e) => setCut(e.target.value)}
              className="w-full bg-black border border-white/15 rounded-lg px-2.5 py-2 text-white focus:border-white focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-white/60 mb-1">Gross Weight</label>
            <input
              type="text"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              placeholder="12.4g"
              className="w-full bg-black border border-white/15 rounded-lg px-2.5 py-2 text-white focus:border-white focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-white/60 mb-1">Certificate</label>
            <input
              type="text"
              value={certificate}
              onChange={(e) => setCertificate(e.target.value)}
              className="w-full bg-black border border-white/15 rounded-lg px-2.5 py-2 text-white focus:border-white focus:outline-none"
            />
          </div>
        </div>

        {/* Descriptions & Flags */}
        <div className="space-y-3 text-xs">
          <div>
            <label className="block text-white/70 mb-1 font-medium">Product Description (Optional)</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detailed description of craftsmanship, stone provenance, and setting (auto-generated if left blank)..."
              className="w-full bg-black border border-white/15 rounded-lg px-3 py-2 text-white placeholder-white/30 focus:border-white focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-white/70 mb-1 font-medium">Atelier Heritage Story (Optional)</label>
            <textarea
              rows={2}
              value={story}
              onChange={(e) => setStory(e.target.value)}
              placeholder="Optional historic background or bespoke commissioning note..."
              className="w-full bg-black border border-white/15 rounded-lg px-3 py-2 text-white placeholder-white/30 focus:border-white focus:outline-none"
            />
          </div>
          <div className="flex flex-wrap gap-5 pt-1">
            <label className="flex items-center gap-2 cursor-pointer text-white">
              <input
                type="checkbox"
                checked={published}
                onChange={(e) => setPublished(e.target.checked)}
                className="w-4 h-4 rounded accent-white"
              />
              <span className="font-medium">Published on Storefront</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer text-white">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="w-4 h-4 rounded accent-white"
              />
              <span className="font-medium">Show in Best Sellers (Featured)</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer text-white">
              <input
                type="checkbox"
                checked={isNew}
                onChange={(e) => setIsNew(e.target.checked)}
                className="w-4 h-4 rounded accent-white"
              />
              <span className="font-medium">Show in New Arrivals</span>
            </label>
          </div>
        </div>

        <div className="flex justify-end gap-2.5 pt-3 border-t border-white/10">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-white/15 text-xs text-white/70 hover:text-white cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSaving || isUploading}
            className="px-6 py-2.5 rounded-xl bg-white text-black hover:bg-[#BFC3C8] text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-50 transition-all active:scale-95 shadow-lg"
          >
            {isSaving ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Publishing Live...</span>
              </>
            ) : (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>{editingProduct ? "Save Changes" : "Publish to Live Storefront"}</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
