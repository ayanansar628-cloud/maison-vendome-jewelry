"use client";

import React, { useState } from "react";
import Image from "next/image";
import { X, Upload, Plus, Trash2, Check, Loader2 } from "lucide-react";
import {
  AdminProductRow,
  CategoryRecord,
  ProductAvailabilityStatus,
} from "./adminTypes";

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
    editingProduct?.collection || "Haute Joaillerie Collection"
  );
  const [price, setPrice] = useState(String(editingProduct?.basePrice || ""));
  const [originalPrice, setOriginalPrice] = useState(
    editingProduct?.originalPrice ? String(editingProduct.originalPrice) : ""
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
  const [isFeatured, setIsFeatured] = useState(editingProduct?.isFeatured ?? false);
  const [isNew, setIsNew] = useState(editingProduct?.isNew ?? true);

  const [metal, setMetal] = useState(editingProduct?.metal || "18K White Gold");
  const [gemstone, setGemstone] = useState(editingProduct?.gemstone || "D-Flawless Diamond");
  const [caratWeight, setCaratWeight] = useState(editingProduct?.caratWeight || "");
  const [clarity, setClarity] = useState(editingProduct?.clarity || "VVS1 - IF");
  const [colorGrade, setColorGrade] = useState(editingProduct?.colorGrade || "D Color");
  const [cut, setCut] = useState(editingProduct?.cut || "Signature Atelier Cut");
  const [weight, setWeight] = useState(editingProduct?.weight || "");
  const [dimensions, setDimensions] = useState(editingProduct?.dimensions || "");
  const [certificate, setCertificate] = useState(
    editingProduct?.certificate || "GIA / Maison Vendôme Certified"
  );
  const [description, setDescription] = useState(editingProduct?.description || "");
  const [story, setStory] = useState(editingProduct?.story || "");

  const [galleryImages, setGalleryImages] = useState<string[]>(
    editingProduct?.galleryImages?.length
      ? editingProduct.galleryImages
      : editingProduct?.primaryImage
      ? [editingProduct.primaryImage]
      : []
  );
  const [manualImageUrl, setManualImageUrl] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  if (!open) return null;

  const handleFilesUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setIsUploading(true);
    try {
      const formData = new FormData();
      Array.from(files).forEach((f) => formData.append("files", f));
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        onError(data.error || "Image upload failed.");
        return;
      }
      if (Array.isArray(data.urls)) {
        setGalleryImages((prev) => [...prev, ...data.urls]);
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
    setGalleryImages((prev) => [...prev, clean]);
    setManualImageUrl("");
  };

  const handleRemoveImage = (idx: number) => {
    setGalleryImages((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = Number(price);
    if (!name.trim() || !Number.isFinite(numericPrice) || numericPrice <= 0) {
      onError("Please provide a valid product name and selling price (> 0).");
      return;
    }

    setIsSaving(true);
    try {
      if (editingProduct) {
        const res = await fetch("/api/admin/products", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            productId: editingProduct.id,
            name,
            frenchTitle,
            sku,
            category,
            collection,
            customPrice: numericPrice,
            originalPriceOverride: originalPrice ? Number(originalPrice) : null,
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
            description,
            shortDescription: description.slice(0, 140),
            story,
            galleryImages: galleryImages.length > 0 ? galleryImages : undefined,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          onError(data.error || "Failed to update product.");
          return;
        }
        onSaved(`Updated "${name}" live across catalog.`);
      } else {
        const res = await fetch("/api/admin/products", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name,
            frenchTitle,
            sku,
            category,
            collection,
            price: numericPrice,
            originalPrice: originalPrice ? Number(originalPrice) : undefined,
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
            description: description || `${name} sculpted by Maison Vendôme Paris.`,
            shortDescription: (description || name).slice(0, 140),
            story,
            images: galleryImages,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          onError(data.error || "Failed to create product.");
          return;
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
              Published updates immediately sync to storefront pages, search, and checkout.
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

        {/* Images Multi-Upload & Gallery Preview */}
        <div className="space-y-3 p-4 rounded-xl bg-white/[0.02] border border-white/10">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <span className="text-xs font-medium text-white">Product Images (Multi-Upload & Gallery)</span>
            <label className="px-3 py-1.5 rounded-lg bg-white text-black text-xs font-semibold flex items-center gap-1.5 cursor-pointer hover:bg-[#BFC3C8]">
              {isUploading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Upload className="w-3.5 h-3.5" />
              )}
              <span>{isUploading ? "Uploading..." : "Upload Image(s)"}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
                multiple
                onChange={(e) => handleFilesUpload(e.target.files)}
                className="hidden"
              />
            </label>
          </div>

          <div className="flex gap-2">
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
            <div className="flex flex-wrap gap-2.5 pt-1">
              {galleryImages.map((imgUrl, idx) => (
                <div
                  key={`${imgUrl}-${idx}`}
                  className="relative w-20 h-20 rounded-lg overflow-hidden border border-white/15 bg-black group"
                >
                  <Image src={imgUrl} alt={`Image ${idx + 1}`} fill className="object-cover" sizes="80px" />
                  {idx === 0 && (
                    <span className="absolute bottom-0 inset-x-0 bg-black/75 text-[9px] text-center text-[#BFC3C8] py-0.5 font-mono">
                      Primary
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
            <label className="block text-white/60 mb-1">Product Name *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="L'Étoile Solitaire Diamond Ring"
              className="w-full bg-black border border-white/15 rounded-lg px-3 py-2 text-white"
            />
          </div>
          <div>
            <label className="block text-white/60 mb-1">French / Subtitle</label>
            <input
              type="text"
              value={frenchTitle}
              onChange={(e) => setFrenchTitle(e.target.value)}
              placeholder="Bague Solitaire Haute Joaillerie"
              className="w-full bg-black border border-white/15 rounded-lg px-3 py-2 text-white"
            />
          </div>
          <div>
            <label className="block text-white/60 mb-1">Category *</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-black border border-white/15 rounded-lg px-3 py-2 text-white"
            >
              {categories.map((cat) => (
                <option key={cat.slug} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-white/60 mb-1">SKU</label>
            <input
              type="text"
              value={sku}
              onChange={(e) => setSku(e.target.value.toUpperCase())}
              placeholder="MV-RNG-001"
              className="w-full bg-black border border-white/15 rounded-lg px-3 py-2 text-white font-mono"
            />
          </div>
          <div>
            <label className="block text-white/60 mb-1">Selling Price (USD Base) *</label>
            <input
              type="number"
              required
              min={1}
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="w-full bg-black border border-white/15 rounded-lg px-3 py-2 text-white font-mono"
            />
          </div>
          <div>
            <label className="block text-white/60 mb-1">Original / Compare-At Price (USD Base)</label>
            <input
              type="number"
              min={0}
              value={originalPrice}
              onChange={(e) => setOriginalPrice(e.target.value)}
              placeholder="Optional strike-through price"
              className="w-full bg-black border border-white/15 rounded-lg px-3 py-2 text-white font-mono"
            />
          </div>
          <div>
            <label className="block text-white/60 mb-1">Product Discount (%)</label>
            <input
              type="number"
              min={0}
              max={90}
              value={discountPercent}
              onChange={(e) => setDiscountPercent(e.target.value)}
              className="w-full bg-black border border-white/15 rounded-lg px-3 py-2 text-white font-mono"
            />
          </div>
          <div>
            <label className="block text-white/60 mb-1">Stock Quantity</label>
            <input
              type="number"
              min={0}
              value={stockCount}
              onChange={(e) => setStockCount(e.target.value)}
              className="w-full bg-black border border-white/15 rounded-lg px-3 py-2 text-white font-mono"
            />
          </div>
          <div>
            <label className="block text-white/60 mb-1">Availability Status</label>
            <select
              value={availabilityStatus}
              onChange={(e) => setAvailabilityStatus(e.target.value as ProductAvailabilityStatus)}
              className="w-full bg-black border border-white/15 rounded-lg px-3 py-2 text-white"
            >
              <option value="available">Available (In Stock)</option>
              <option value="unsold">Unsold (Ready for Acquisition)</option>
              <option value="out_of_stock">Out of Stock</option>
              <option value="sold">Sold (Piece Acquired)</option>
            </select>
          </div>
          <div>
            <label className="block text-white/60 mb-1">Collection</label>
            <input
              type="text"
              value={collection}
              onChange={(e) => setCollection(e.target.value)}
              className="w-full bg-black border border-white/15 rounded-lg px-3 py-2 text-white"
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
              className="w-full bg-black border border-white/15 rounded-lg px-2.5 py-2 text-white"
            />
          </div>
          <div>
            <label className="block text-white/60 mb-1">Gemstone</label>
            <input
              type="text"
              value={gemstone}
              onChange={(e) => setGemstone(e.target.value)}
              className="w-full bg-black border border-white/15 rounded-lg px-2.5 py-2 text-white"
            />
          </div>
          <div>
            <label className="block text-white/60 mb-1">Carat Weight</label>
            <input
              type="text"
              value={caratWeight}
              onChange={(e) => setCaratWeight(e.target.value)}
              placeholder="5.20ct"
              className="w-full bg-black border border-white/15 rounded-lg px-2.5 py-2 text-white"
            />
          </div>
          <div>
            <label className="block text-white/60 mb-1">Clarity</label>
            <input
              type="text"
              value={clarity}
              onChange={(e) => setClarity(e.target.value)}
              className="w-full bg-black border border-white/15 rounded-lg px-2.5 py-2 text-white"
            />
          </div>
          <div>
            <label className="block text-white/60 mb-1">Color Grade</label>
            <input
              type="text"
              value={colorGrade}
              onChange={(e) => setColorGrade(e.target.value)}
              className="w-full bg-black border border-white/15 rounded-lg px-2.5 py-2 text-white"
            />
          </div>
          <div>
            <label className="block text-white/60 mb-1">Cut</label>
            <input
              type="text"
              value={cut}
              onChange={(e) => setCut(e.target.value)}
              className="w-full bg-black border border-white/15 rounded-lg px-2.5 py-2 text-white"
            />
          </div>
          <div>
            <label className="block text-white/60 mb-1">Gross Weight</label>
            <input
              type="text"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              placeholder="12.4g"
              className="w-full bg-black border border-white/15 rounded-lg px-2.5 py-2 text-white"
            />
          </div>
          <div>
            <label className="block text-white/60 mb-1">Certificate</label>
            <input
              type="text"
              value={certificate}
              onChange={(e) => setCertificate(e.target.value)}
              className="w-full bg-black border border-white/15 rounded-lg px-2.5 py-2 text-white"
            />
          </div>
        </div>

        {/* Descriptions & Flags */}
        <div className="space-y-3 text-xs">
          <div>
            <label className="block text-white/60 mb-1">Product Description *</label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detailed description of craftsmanship, stone provenance, and design..."
              className="w-full bg-black border border-white/15 rounded-lg px-3 py-2 text-white"
            />
          </div>
          <div>
            <label className="block text-white/60 mb-1">Atelier Heritage Story (Optional)</label>
            <textarea
              rows={2}
              value={story}
              onChange={(e) => setStory(e.target.value)}
              className="w-full bg-black border border-white/15 rounded-lg px-3 py-2 text-white"
            />
          </div>
          <div className="flex flex-wrap gap-5 pt-1">
            <label className="flex items-center gap-2 cursor-pointer text-white">
              <input
                type="checkbox"
                checked={published}
                onChange={(e) => setPublished(e.target.checked)}
              />
              <span>Published on Storefront</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer text-white">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
              />
              <span>Haute Joaillerie / Featured</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer text-white">
              <input
                type="checkbox"
                checked={isNew}
                onChange={(e) => setIsNew(e.target.checked)}
              />
              <span>Mark as New Arrival</span>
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
            disabled={isSaving}
            className="px-5 py-2 rounded-xl bg-white text-black hover:bg-[#BFC3C8] text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Check className="w-3.5 h-3.5" />
            <span>{isSaving ? "Saving..." : editingProduct ? "Save Product Changes" : "Create & Publish"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}

