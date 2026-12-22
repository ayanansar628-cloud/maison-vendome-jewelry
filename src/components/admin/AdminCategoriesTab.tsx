"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Plus, Edit3, Trash2, Eye, EyeOff, Check, X } from "lucide-react";
import { CategoryRecord } from "./adminTypes";
import { ConfirmDialog } from "./ConfirmDialog";
import { notifyRealtimeUpdate } from "@/lib/syncEvents";

interface AdminCategoriesTabProps {
  categories: CategoryRecord[];
  onRefresh: () => void;
  onToast: (msg: string, isError?: boolean) => void;
}

export function AdminCategoriesTab({
  categories,
  onRefresh,
  onToast,
}: AdminCategoriesTabProps) {
  const [editing, setEditing] = useState<CategoryRecord | null>(null);
  const [showForm, setShowForm] = useState(false);

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [frenchName, setFrenchName] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("/images/collections/cat-rings.jpg");
  const [published, setPublished] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<CategoryRecord | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  const openNew = () => {
    setEditing(null);
    setName("");
    setSlug("");
    setFrenchName("");
    setSubtitle("");
    setDescription("");
    setImage("/images/collections/cat-rings.jpg");
    setPublished(true);
    setShowForm(true);
  };

  const openEdit = (cat: CategoryRecord) => {
    setEditing(cat);
    setName(cat.name);
    setSlug(cat.slug);
    setFrenchName(cat.frenchName);
    setSubtitle(cat.subtitle);
    setDescription(cat.description);
    setImage(cat.image);
    setPublished(cat.published !== false);
    setShowForm(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      onToast("Category name is required.", true);
      return;
    }
    setIsSaving(true);
    try {
      const res = await fetch("/api/admin/categories", {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(editing ? { id: editing.id } : { slug: slug || undefined }),
          name,
          frenchName,
          subtitle,
          description,
          image,
          published,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        onToast(data.error || "Failed to save category.", true);
        return;
      }
      onToast(editing ? `Updated category "${name}".` : `Created category "${name}".`);
      setShowForm(false);
      onRefresh();
      notifyRealtimeUpdate("CATALOG_UPDATED");
    } catch {
      onToast("Network error saving category.", true);
    } finally {
      setIsSaving(false);
    }
  };

  const togglePublish = async (cat: CategoryRecord) => {
    try {
      const res = await fetch("/api/admin/categories", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: cat.id, published: cat.published === false }),
      });
      if (!res.ok) {
        onToast("Failed to update category visibility.", true);
        return;
      }
      onToast(`Category "${cat.name}" is now ${cat.published === false ? "Published" : "Hidden"}.`);
      onRefresh();
      notifyRealtimeUpdate("CATALOG_UPDATED");
    } catch {
      onToast("Network error.", true);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleteBusy(true);
    try {
      const res = await fetch(
        `/api/admin/categories?id=${encodeURIComponent(deleteTarget.id)}`,
        { method: "DELETE" }
      );
      if (!res.ok) {
        onToast("Failed to delete category.", true);
        return;
      }
      onToast(`Deleted category "${deleteTarget.name}".`);
      setDeleteTarget(null);
      onRefresh();
      notifyRealtimeUpdate("CATALOG_UPDATED");
    } catch {
      onToast("Network error.", true);
    } finally {
      setDeleteBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="p-4 rounded-2xl bg-[#0a0a0e] border border-white/12 flex items-center justify-between gap-3">
        <div>
          <h3 className="font-serif text-lg text-white">Storefront Categories</h3>
          <p className="text-[11px] text-white/50">
            Organize jewelry collections and sync visible salon tabs across `/shop` and home.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="px-4 py-2 rounded-xl bg-white text-black hover:bg-[#BFC3C8] text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Category</span>
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSave}
          className="p-5 rounded-2xl bg-[#0a0a0e] border border-white/15 space-y-4 text-xs"
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
            <h4 className="font-serif text-base text-white">
              {editing ? `Edit Category · ${editing.name}` : "Create New Category"}
            </h4>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="p-1 text-white/60 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div>
              <label className="block text-white/60 mb-1">Category Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-black border border-white/15 rounded-lg px-3 py-2 text-white"
              />
            </div>
            {!editing && (
              <div>
                <label className="block text-white/60 mb-1">URL Slug (optional)</label>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="auto-generated-from-name"
                  className="w-full bg-black border border-white/15 rounded-lg px-3 py-2 text-white font-mono"
                />
              </div>
            )}
            <div>
              <label className="block text-white/60 mb-1">Brand / Collection Subtitle</label>
              <input
                type="text"
                value={frenchName}
                onChange={(e) => setFrenchName(e.target.value)}
                className="w-full bg-black border border-white/15 rounded-lg px-3 py-2 text-white"
              />
            </div>
            <div>
              <label className="block text-white/60 mb-1">Tagline</label>
              <input
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                className="w-full bg-black border border-white/15 rounded-lg px-3 py-2 text-white"
              />
            </div>
            <div>
              <label className="block text-white/60 mb-1">Cover Image URL</label>
              <input
                type="text"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                className="w-full bg-black border border-white/15 rounded-lg px-3 py-2 text-white"
              />
            </div>
            <div className="flex items-end pb-2">
              <label className="flex items-center gap-2 cursor-pointer text-white">
                <input
                  type="checkbox"
                  checked={published}
                  onChange={(e) => setPublished(e.target.checked)}
                />
                <span>Published on Storefront</span>
              </label>
            </div>
          </div>

          <div>
            <label className="block text-white/60 mb-1">Description</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-black border border-white/15 rounded-lg px-3 py-2 text-white"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2 rounded-xl border border-white/15 text-white/70 hover:text-white cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-4 py-2 rounded-xl bg-white text-black font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Check className="w-3.5 h-3.5" />
              <span>{isSaving ? "Saving..." : "Save Category"}</span>
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((cat) => (
          <div
            key={cat.id}
            className="p-4 rounded-2xl bg-[#0a0a0e] border border-white/12 flex flex-col justify-between gap-4"
          >
            <div className="flex items-start gap-3">
              <div className="relative w-14 h-14 rounded-xl overflow-hidden border border-white/12 bg-black shrink-0">
                <Image src={cat.image} alt={cat.name} fill className="object-cover" sizes="56px" />
              </div>
              <div className="min-w-0 flex-1">
                <h4 className="text-sm font-serif text-white truncate">{cat.name}</h4>
                <p className="text-[10px] font-mono text-white/50">
                  /{cat.slug} · {cat.itemCount} products
                </p>
                <p className="text-[11px] text-white/60 line-clamp-2 mt-1">{cat.description}</p>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-white/8 text-xs">
              <button
                type="button"
                onClick={() => togglePublish(cat)}
                className={`px-2.5 py-1 rounded-lg border text-[10px] font-mono flex items-center gap-1 cursor-pointer ${
                  cat.published !== false
                    ? "bg-emerald-500/10 text-emerald-300 border-emerald-500/30"
                    : "bg-white/5 text-white/50 border-white/15"
                }`}
              >
                {cat.published !== false ? (
                  <Eye className="w-3 h-3" />
                ) : (
                  <EyeOff className="w-3 h-3" />
                )}
                <span>{cat.published !== false ? "Published" : "Hidden"}</span>
              </button>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => openEdit(cat)}
                  className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-white/80 cursor-pointer"
                  title="Edit Category"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(cat)}
                  className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-300 cursor-pointer"
                  title="Delete Category"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Category"
        message={`Remove category "${deleteTarget?.name}"? Existing products using its slug can be reassigned anytime.`}
        confirmLabel="Delete Category"
        busy={deleteBusy}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}

