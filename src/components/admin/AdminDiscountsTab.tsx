"use client";

import React, { useState } from "react";
import { Plus, Edit3, Trash2, Check, X, Tag } from "lucide-react";
import {
  AdminDiscountRow,
  AdminProductRow,
  CategoryRecord,
} from "./adminTypes";
import { ConfirmDialog } from "./ConfirmDialog";
import type { DiscountType } from "@/lib/db";

interface AdminDiscountsTabProps {
  discounts: AdminDiscountRow[];
  categories: CategoryRecord[];
  products: AdminProductRow[];
  formatPrice: (usd: number) => string;
  onRefresh: () => void;
  onToast: (msg: string, isError?: boolean) => void;
}

export function AdminDiscountsTab({
  discounts,
  categories,
  products,
  formatPrice,
  onRefresh,
  onToast,
}: AdminDiscountsTabProps) {
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<AdminDiscountRow | null>(null);

  const [code, setCode] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState<DiscountType>("percentage");
  const [value, setValue] = useState("10");
  const [minOrderValue, setMinOrderValue] = useState("0");
  const [maxDiscountCap, setMaxDiscountCap] = useState("");
  const [scopeMode, setScopeMode] = useState<"all" | "category" | "products">("all");
  const [appliesTo, setAppliesTo] = useState("all");
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);
  const [usageLimit, setUsageLimit] = useState("");
  const [startsAt, setStartsAt] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<AdminDiscountRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const openNew = () => {
    setEditing(null);
    setCode("");
    setTitle("");
    setDescription("");
    setType("percentage");
    setValue("10");
    setMinOrderValue("0");
    setMaxDiscountCap("");
    setScopeMode("all");
    setAppliesTo("all");
    setSelectedProductIds([]);
    setUsageLimit("");
    setStartsAt("");
    setExpiresAt("");
    setIsActive(true);
    setShowForm(true);
  };

  const openEdit = (d: AdminDiscountRow) => {
    setEditing(d);
    setCode(d.code);
    setTitle(d.title);
    setDescription(d.description || "");
    setType(d.type);
    setValue(d.type === "fixed" ? String(Math.round(d.value * 86.5)) : String(d.value));
    setMinOrderValue(d.minOrderValue > 0 ? String(Math.round(d.minOrderValue * 86.5)) : "0");
    setMaxDiscountCap(
      d.maxDiscountCap && d.maxDiscountCap > 0
        ? String(Math.round(d.maxDiscountCap * 86.5))
        : ""
    );
    if (d.productIds && d.productIds.length > 0) {
      setScopeMode("products");
      setAppliesTo("all");
      setSelectedProductIds(d.productIds);
    } else if (d.appliesTo !== "all") {
      setScopeMode("category");
      setAppliesTo(d.appliesTo);
      setSelectedProductIds([]);
    } else {
      setScopeMode("all");
      setAppliesTo("all");
      setSelectedProductIds([]);
    }
    setUsageLimit(d.usageLimit ? String(d.usageLimit) : "");
    setStartsAt(d.startsAt ? d.startsAt.slice(0, 10) : "");
    setExpiresAt(d.expiresAt ? d.expiresAt.slice(0, 10) : "");
    setIsActive(d.isActive);
    setShowForm(true);
  };

  const toggleProductInScope = (id: string) => {
    setSelectedProductIds((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (scopeMode === "products" && selectedProductIds.length === 0) {
      onToast("Select at least one product or switch discount scope.", true);
      return;
    }

    setSaving(true);
    try {
      const INR_PER_USD = 86.5;
      const numericValue = Number(value);
      const storedValue =
        type === "fixed"
          ? Number((numericValue / INR_PER_USD).toFixed(4))
          : numericValue;
      const numericMin = Number(minOrderValue) || 0;
      const storedMin = numericMin > 0 ? Number((numericMin / INR_PER_USD).toFixed(4)) : 0;
      const numericCap = maxDiscountCap ? Number(maxDiscountCap) : 0;
      const storedCap = numericCap > 0 ? Number((numericCap / INR_PER_USD).toFixed(4)) : null;

      const payload = {
        ...(editing ? { id: editing.id } : {}),
        code: code.trim().toUpperCase(),
        title: title.trim(),
        description: description.trim() || undefined,
        type,
        value: storedValue,
        minOrderValue: storedMin,
        maxDiscountCap: storedCap,
        appliesTo: scopeMode === "category" ? appliesTo : "all",
        productIds: scopeMode === "products" ? selectedProductIds : [],
        usageLimit: usageLimit ? Number(usageLimit) : null,
        startsAt: startsAt || null,
        expiresAt: expiresAt || null,
        isActive,
      };

      const res = await fetch("/api/admin/discounts", {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        onToast(data.error || "Failed to save discount.", true);
        return;
      }
      onToast(editing ? `Updated discount ${payload.code}.` : `Created discount ${payload.code}.`);
      setShowForm(false);
      onRefresh();
    } catch {
      onToast("Network error saving discount.", true);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (d: AdminDiscountRow) => {
    try {
      const res = await fetch("/api/admin/discounts", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: d.id, isActive: !d.isActive }),
      });
      if (!res.ok) {
        onToast("Failed to toggle discount.", true);
        return;
      }
      onToast(`${d.code} is now ${!d.isActive ? "Active" : "Paused"}.`);
      onRefresh();
    } catch {
      onToast("Network error.", true);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(
        `/api/admin/discounts?id=${encodeURIComponent(deleteTarget.id)}`,
        { method: "DELETE" }
      );
      if (!res.ok) {
        onToast("Failed to delete coupon.", true);
        return;
      }
      onToast(`Deleted discount ${deleteTarget.code}.`);
      setDeleteTarget(null);
      onRefresh();
    } catch {
      onToast("Network error.", true);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="p-4 rounded-2xl bg-[#0a0a0e] border border-white/12 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-serif text-lg text-white">Discounts & Privilege Codes</h3>
          <p className="text-[11px] text-white/50">
            Configure percentage/fixed discounts across all pieces, categories, or selected products.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="px-4 py-2 rounded-xl bg-white text-black hover:bg-[#BFC3C8] text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Create Discount</span>
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSave}
          className="p-5 rounded-2xl bg-[#0a0a0e] border border-white/15 space-y-4 text-xs"
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
            <h4 className="font-serif text-base text-white">
              {editing ? `Edit Discount · ${editing.code}` : "Create New Discount"}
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
              <label className="block text-white/60 mb-1">Promo Code *</label>
              <input
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="DIWALI15"
                className="w-full bg-black border border-white/15 rounded-lg px-3 py-2 text-white font-mono uppercase"
              />
            </div>
            <div>
              <label className="block text-white/60 mb-1">Offer Title *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="BRUIN Festive 15% Off"
                className="w-full bg-black border border-white/15 rounded-lg px-3 py-2 text-white"
              />
            </div>
            <div>
              <label className="block text-white/60 mb-1">Discount Type</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as DiscountType)}
                className="w-full bg-black border border-white/15 rounded-lg px-3 py-2 text-white"
              >
                <option value="percentage">Percentage (%)</option>
                <option value="fixed">Fixed INR Reduction (₹)</option>
              </select>
            </div>
            <div>
              <label className="block text-white/60 mb-1">
                Discount Value ({type === "percentage" ? "1–90%" : "₹ INR"}) *
              </label>
              <input
                type="number"
                required
                min={1}
                max={type === "percentage" ? 90 : undefined}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                className="w-full bg-black border border-white/15 rounded-lg px-3 py-2 text-white font-mono"
              />
            </div>
            <div>
              <label className="block text-white/60 mb-1">Min Order Amount (₹ INR)</label>
              <input
                type="number"
                min={0}
                value={minOrderValue}
                onChange={(e) => setMinOrderValue(e.target.value)}
                className="w-full bg-black border border-white/15 rounded-lg px-3 py-2 text-white font-mono"
              />
            </div>
            <div>
              <label className="block text-white/60 mb-1">Max Discount Cap (Optional ₹ INR)</label>
              <input
                type="number"
                min={0}
                value={maxDiscountCap}
                onChange={(e) => setMaxDiscountCap(e.target.value)}
                placeholder="No cap"
                className="w-full bg-black border border-white/15 rounded-lg px-3 py-2 text-white font-mono"
              />
            </div>
            <div>
              <label className="block text-white/60 mb-1">Start Date</label>
              <input
                type="date"
                value={startsAt}
                onChange={(e) => setStartsAt(e.target.value)}
                className="w-full bg-black border border-white/15 rounded-lg px-3 py-2 text-white"
              />
            </div>
            <div>
              <label className="block text-white/60 mb-1">Expiry Date</label>
              <input
                type="date"
                value={expiresAt}
                onChange={(e) => setExpiresAt(e.target.value)}
                className="w-full bg-black border border-white/15 rounded-lg px-3 py-2 text-white"
              />
            </div>
            <div>
              <label className="block text-white/60 mb-1">Total Redemption Limit</label>
              <input
                type="number"
                min={1}
                value={usageLimit}
                onChange={(e) => setUsageLimit(e.target.value)}
                placeholder="Unlimited"
                className="w-full bg-black border border-white/15 rounded-lg px-3 py-2 text-white font-mono"
              />
            </div>
          </div>

          {/* Target Scope: All, Specific Category, OR Selected Products */}
          <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/10 space-y-3">
            <div className="flex flex-wrap gap-3 items-center">
              <span className="text-white/60 font-medium">Applies To:</span>
              <label className="flex items-center gap-1.5 cursor-pointer text-white">
                <input
                  type="radio"
                  name="scopeMode"
                  checked={scopeMode === "all"}
                  onChange={() => setScopeMode("all")}
                />
                <span>All Storefront Products</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer text-white">
                <input
                  type="radio"
                  name="scopeMode"
                  checked={scopeMode === "category"}
                  onChange={() => setScopeMode("category")}
                />
                <span>Entire Category</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer text-white">
                <input
                  type="radio"
                  name="scopeMode"
                  checked={scopeMode === "products"}
                  onChange={() => setScopeMode("products")}
                />
                <span>Selected Products ({selectedProductIds.length})</span>
              </label>
            </div>

            {scopeMode === "category" && (
              <select
                value={appliesTo}
                onChange={(e) => setAppliesTo(e.target.value)}
                className="w-full sm:w-72 bg-black border border-white/15 rounded-lg px-3 py-2 text-white"
              >
                {categories.map((cat) => (
                  <option key={cat.slug} value={cat.slug}>
                    {cat.name}
                  </option>
                ))}
              </select>
            )}

            {scopeMode === "products" && (
              <div className="max-h-40 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-1.5 p-2 rounded-lg bg-black border border-white/10">
                {products.map((prod) => (
                  <label
                    key={prod.id}
                    className="flex items-center gap-2 text-[11px] text-white/80 cursor-pointer hover:text-white"
                  >
                    <input
                      type="checkbox"
                      checked={selectedProductIds.includes(prod.id)}
                      onChange={() => toggleProductInScope(prod.id)}
                    />
                    <span className="truncate">{prod.name}</span>
                  </label>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="flex items-center gap-2 cursor-pointer text-white">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
              />
              <span>Discount Active &amp; Redeemable at Checkout</span>
            </label>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-4 py-2 rounded-xl border border-white/15 text-white/70 hover:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 rounded-xl bg-white text-black font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                <span>{saving ? "Saving..." : "Save Discount"}</span>
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Discounts List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {discounts.map((d) => (
          <div
            key={d.id}
            className="p-4 rounded-2xl bg-[#0a0a0e] border border-white/12 flex flex-col justify-between gap-3 text-xs"
          >
            <div className="space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Tag className="w-4 h-4 text-[#BFC3C8]" />
                  <span className="font-mono text-sm font-bold text-white">{d.code}</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggleActive(d)}
                  className={`px-2.5 py-0.5 rounded-lg border text-[10px] font-mono cursor-pointer ${
                    d.isActive
                      ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                      : "bg-white/5 text-white/50 border-white/15"
                  }`}
                >
                  {d.isActive ? "Active" : "Disabled"}
                </button>
              </div>

              <p className="text-white font-medium">{d.title}</p>
              {d.description && <p className="text-white/55 text-[11px]">{d.description}</p>}

              <div className="flex flex-wrap gap-2 pt-1 text-[10px] font-mono text-white/70">
                <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10">
                  {d.type === "percentage" ? `${d.value}% OFF` : `${formatPrice(d.value)} OFF`}
                </span>
                <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10">
                  Min: {d.minOrderValue > 0 ? formatPrice(d.minOrderValue) : "None"}
                </span>
                <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10">
                  Scope:{" "}
                  {d.productIds && d.productIds.length > 0
                    ? `${d.productIds.length} product(s)`
                    : d.appliesTo}
                </span>
                <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10">
                  Used: {d.usedCount}
                  {d.usageLimit ? `/${d.usageLimit}` : ""}
                </span>
              </div>

              {(d.startsAt || d.expiresAt) && (
                <p className="text-[10px] font-mono text-amber-200/80">
                  Schedule: {d.startsAt ? `From ${d.startsAt.slice(0, 10)}` : "Immediate"} →{" "}
                  {d.expiresAt ? `Until ${d.expiresAt.slice(0, 10)}` : "No Expiry"}
                </p>
              )}
            </div>

            <div className="flex justify-end gap-1.5 pt-2 border-t border-white/8">
              <button
                type="button"
                onClick={() => openEdit(d)}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-white/80 cursor-pointer"
                title="Edit Discount"
              >
                <Edit3 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget(d)}
                className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-300 cursor-pointer"
                title="Delete Discount"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Discount Coupon"
        message={`Delete privilege code "${deleteTarget?.code}" permanently?`}
        confirmLabel="Delete Coupon"
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}

