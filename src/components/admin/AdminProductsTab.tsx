"use client";

import React, { useState, useMemo } from "react";
import Image from "next/image";
import {
  Plus,
  Search,
  Edit3,
  Archive,
  RotateCcw,
  Trash2,
  Eye,
  EyeOff,
  X,
} from "lucide-react";
import {
  AdminProductRow,
  CategoryRecord,
  AVAILABILITY_BADGES,
  ProductAvailabilityStatus,
} from "./adminTypes";
import { ProductEditorModal } from "./ProductEditorModal";
import { ConfirmDialog } from "./ConfirmDialog";
import { notifyRealtimeUpdate } from "@/lib/syncEvents";

interface AdminProductsTabProps {
  products: AdminProductRow[];
  categories: CategoryRecord[];
  formatPrice: (usd: number) => string;
  onRefresh: () => void;
  onToast: (msg: string, isError?: boolean) => void;
}

const PAGE_SIZE = 10;

export function AdminProductsTab({
  products,
  categories,
  formatPrice,
  onRefresh,
  onToast,
}: AdminProductsTabProps) {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [availabilityFilter, setAvailabilityFilter] = useState("all");
  const [showArchived, setShowArchived] = useState(false);
  const [page, setPage] = useState(1);

  const [editorOpen, setEditorOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<AdminProductRow | null>(null);

  const [confirmState, setConfirmState] = useState<{
    product: AdminProductRow;
    mode: "archive" | "restore" | "delete";
  } | null>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (!showArchived && p.archived) return false;
      if (categoryFilter !== "all" && p.category !== categoryFilter) return false;
      if (availabilityFilter !== "all" && p.availabilityStatus !== availabilityFilter) return false;
      if (q) {
        return (
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [products, search, categoryFilter, availabilityFilter, showArchived]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const visible = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const quickPatch = async (productId: string, body: Record<string, unknown>, successMsg: string) => {
    try {
      const res = await fetch("/api/admin/products", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, ...body }),
      });
      const data = await res.json();
      if (!res.ok) {
        onToast(data.error || "Update failed.", true);
        return;
      }
      onToast(successMsg);
      onRefresh();
      notifyRealtimeUpdate("CATALOG_UPDATED");
    } catch {
      onToast("Network error while updating product.", true);
    }
  };

  const handleConfirmAction = async () => {
    if (!confirmState) return;
    setConfirmBusy(true);
    try {
      const res = await fetch(
        `/api/admin/products?id=${encodeURIComponent(confirmState.product.id)}&mode=${confirmState.mode}`,
        { method: "DELETE" }
      );
      const data = await res.json();
      if (!res.ok) {
        onToast(data.error || "Action failed.", true);
        return;
      }
      try {
        const raw = localStorage.getItem("maison_custom_products");
        if (raw) {
          const list = JSON.parse(raw);
          const filtered = list.filter((p: any) => p.id !== confirmState.product.id);
          localStorage.setItem("maison_custom_products", JSON.stringify(filtered));
          notifyRealtimeUpdate("CATALOG_UPDATED");
        }
      } catch {}

      onToast(
        confirmState.mode === "delete"
          ? `Deleted "${confirmState.product.name}".`
          : confirmState.mode === "archive"
          ? `Archived "${confirmState.product.name}".`
          : `Restored "${confirmState.product.name}".`
      );
      setConfirmState(null);
      onRefresh();
    } catch {
      onToast("Network error.", true);
    } finally {
      setConfirmBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Controls Bar */}
      <div className="p-4 rounded-2xl bg-[#0a0a0e] border border-white/12 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative flex-1 min-w-[200px] max-w-xs">
            <Search className="w-3.5 h-3.5 text-white/40 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search name, SKU, category..."
              className="w-full bg-black border border-white/15 rounded-xl pl-8 pr-3 py-2 text-xs text-white placeholder-white/35"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setPage(1);
            }}
            className="bg-black border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={availabilityFilter}
            onChange={(e) => {
              setAvailabilityFilter(e.target.value);
              setPage(1);
            }}
            className="bg-black border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
          >
            <option value="all">All Availability</option>
            <option value="available">Available</option>
            <option value="unsold">Unsold</option>
            <option value="out_of_stock">Out of Stock</option>
            <option value="sold">Sold</option>
          </select>

          <label className="flex items-center gap-1.5 text-xs text-white/70 cursor-pointer px-2">
            <input
              type="checkbox"
              checked={showArchived}
              onChange={(e) => setShowArchived(e.target.checked)}
            />
            <span>Show Archived</span>
          </label>

          {(search || categoryFilter !== "all" || availabilityFilter !== "all") && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setCategoryFilter("all");
                setAvailabilityFilter("all");
                setPage(1);
              }}
              className="px-2.5 py-1.5 rounded-lg border border-white/15 text-[11px] text-white/70 hover:text-white flex items-center gap-1 cursor-pointer"
            >
              <X className="w-3 h-3" /> Clear Filters
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingProduct(null);
            setEditorOpen(true);
          }}
          className="px-4 py-2 rounded-xl bg-white text-black hover:bg-[#BFC3C8] text-xs font-semibold flex items-center gap-1.5 shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Product</span>
        </button>
      </div>

      {/* Products List */}
      <div className="rounded-2xl bg-[#0a0a0e] border border-white/12 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-white/10 text-[10px] uppercase tracking-wider font-mono text-white/50 bg-white/[0.02]">
                <th className="p-3.5">Product</th>
                <th className="p-3.5">SKU & Category</th>
                <th className="p-3.5">Pricing & Discount</th>
                <th className="p-3.5">Stock & Status</th>
                <th className="p-3.5">Visibility</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8">
              {visible.map((prod) => {
                const availBadge =
                  AVAILABILITY_BADGES[prod.availabilityStatus] || AVAILABILITY_BADGES.available;
                return (
                  <tr key={prod.id} className="hover:bg-white/[0.02]">
                    <td className="p-3.5">
                      <div className="flex items-center gap-3 min-w-[200px]">
                        <div className="relative w-11 h-11 rounded-lg overflow-hidden border border-white/12 bg-black shrink-0">
                          <Image
                            src={prod.primaryImage || "/images/bruin-products/ring-01.jpg"}
                            alt={prod.name}
                            fill
                            className="object-cover"
                            sizes="44px"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="text-white font-medium truncate max-w-[220px]">{prod.name}</p>
                          <p className="text-[10px] text-white/45 font-mono">
                            {prod.unitsSold} sold · {formatPrice(prod.revenue)}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="p-3.5">
                      <p className="font-mono text-white/80">{prod.sku}</p>
                      <p className="text-[10px] text-white/45 capitalize">{prod.category}</p>
                    </td>

                    <td className="p-3.5">
                      <div className="space-y-0.5">
                        <p className="font-mono text-white font-semibold">
                          {formatPrice(prod.effectivePrice)}
                        </p>
                        {prod.originalPrice && prod.originalPrice > prod.effectivePrice && (
                          <p className="text-[10px] font-mono line-through text-white/40">
                            {formatPrice(prod.originalPrice)}
                          </p>
                        )}
                        {prod.discountPercent > 0 && (
                          <span className="inline-block px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 font-mono text-[9px]">
                            -{prod.discountPercent}% OFF
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="p-3.5">
                      <div className="flex flex-col gap-1.5 items-start">
                        <select
                          value={AVAILABILITY_BADGES[prod.availabilityStatus] ? prod.availabilityStatus : "available"}
                          onChange={(e) =>
                            quickPatch(
                              prod.id,
                              { availabilityStatus: e.target.value as ProductAvailabilityStatus },
                              `Updated availability for "${prod.name}".`
                            )
                          }
                          className={`px-2 py-1 rounded-lg border text-[10px] font-mono bg-black cursor-pointer ${availBadge.cls}`}
                        >
                          <option value="available">Available</option>
                          <option value="unsold">Unsold</option>
                          <option value="out_of_stock">Out of Stock</option>
                          <option value="sold">Sold</option>
                        </select>
                        <span className="text-[10px] text-white/45 font-mono">
                          Stock: {prod.stockCount !== null ? prod.stockCount : "Unbounded"}
                        </span>
                      </div>
                    </td>

                    <td className="p-3.5">
                      <div className="flex flex-col gap-1 items-start">
                        <button
                          type="button"
                          onClick={() =>
                            quickPatch(
                              prod.id,
                              { published: !prod.published },
                              `${prod.name} is now ${!prod.published ? "Published" : "Unpublished"}.`
                            )
                          }
                          className={`px-2.5 py-1 rounded-lg border text-[10px] font-mono flex items-center gap-1 cursor-pointer ${
                            prod.published
                              ? "bg-emerald-500/10 text-emerald-300 border-emerald-500/30"
                              : "bg-white/5 text-white/50 border-white/15"
                          }`}
                        >
                          {prod.published ? (
                            <Eye className="w-3 h-3" />
                          ) : (
                            <EyeOff className="w-3 h-3" />
                          )}
                          <span>{prod.published ? "Published" : "Hidden"}</span>
                        </button>
                        {prod.archived && (
                          <span className="text-[9px] text-amber-300 font-mono uppercase">
                            Archived
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="p-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingProduct(prod);
                            setEditorOpen(true);
                          }}
                          className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-white/80 hover:text-white cursor-pointer"
                          title="Edit Product"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>

                        {prod.archived ? (
                          <button
                            type="button"
                            onClick={() => setConfirmState({ product: prod, mode: "restore" })}
                            className="p-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 cursor-pointer"
                            title="Restore Product"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmState({ product: prod, mode: "archive" })}
                            className="p-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 cursor-pointer"
                            title="Archive Product"
                          >
                            <Archive className="w-3.5 h-3.5" />
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => setConfirmState({ product: prod, mode: "delete" })}
                          className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-300 cursor-pointer"
                          title="Delete Product"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {visible.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-white/45 text-xs">
                    No matching products found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="p-3.5 border-t border-white/10 flex items-center justify-between text-xs text-white/60">
            <span>
              Showing {(currentPage - 1) * PAGE_SIZE + 1}–{Math.min(currentPage * PAGE_SIZE, filtered.length)} of {filtered.length} products
            </span>
            <div className="flex gap-1.5">
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1 rounded-lg border border-white/15 disabled:opacity-35 cursor-pointer"
              >
                Prev
              </button>
              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="px-3 py-1 rounded-lg border border-white/15 disabled:opacity-35 cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {editorOpen && (
        <ProductEditorModal
          key={editingProduct?.id || "new"}
          open={editorOpen}
          editingProduct={editingProduct}
          categories={categories}
          onClose={() => setEditorOpen(false)}
          onSaved={(msg) => {
            onToast(msg);
            onRefresh();
          }}
          onError={(err) => onToast(err, true)}
        />
      )}

      <ConfirmDialog
        open={Boolean(confirmState)}
        title={
          confirmState?.mode === "delete"
            ? "Delete Product Permanently"
            : confirmState?.mode === "archive"
            ? "Archive Product"
            : "Restore Product"
        }
        message={
          confirmState?.mode === "delete"
            ? `Are you sure you want to remove "${confirmState?.product.name}" from the storefront and archive? This action cannot be undone.`
            : confirmState?.mode === "archive"
            ? `Archiving "${confirmState?.product.name}" hides it from customers while keeping past order history intact.`
            : `Restore "${confirmState?.product.name}" back to the published catalog?`
        }
        confirmLabel={
          confirmState?.mode === "delete"
            ? "Delete Product"
            : confirmState?.mode === "archive"
            ? "Archive"
            : "Restore"
        }
        danger={confirmState?.mode === "delete"}
        busy={confirmBusy}
        onCancel={() => setConfirmState(null)}
        onConfirm={handleConfirmAction}
      />
    </div>
  );
}

