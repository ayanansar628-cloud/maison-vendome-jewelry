"use client";

import React, { useState } from "react";
import Image from "next/image";
import { X, Truck, MapPin, Gift, Tag, Sparkles, AlertCircle } from "lucide-react";
import { useCurrency } from "@/context/CurrencyContext";
import {
  AdminOrderRow,
  AdminDiscountRow,
  AdminProductRow,
  ORDER_STATUS_OPTIONS,
  PAYMENT_STATUS_OPTIONS,
  ORDER_STATUS_BADGES,
  PAYMENT_STATUS_BADGES,
  CATALOG_CATEGORIES,
} from "./adminTypes";
import type { OrderStatus, PaymentStatus, DiscountType } from "@/lib/db";

interface OrderDossierModalProps {
  order: AdminOrderRow;
  onClose: () => void;
  onUpdated: (order: AdminOrderRow) => void;
  onToast: (msg: string) => void;
}

export function OrderDossierModal({
  order,
  onClose,
  onUpdated,
  onToast,
}: OrderDossierModalProps) {
  const { formatPrice } = useCurrency();
  const [orderStatus, setOrderStatus] = useState<OrderStatus>(order.orderStatus);
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>(order.paymentStatus);
  const [courierPartner, setCourierPartner] = useState(
    order.courierPartner || "Malca-Amit Armored Transit"
  );
  const [trackingNumber, setTrackingNumber] = useState(order.trackingNumber || "");
  const [adminNotes, setAdminNotes] = useState(order.adminNotes || "");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;
    setError("");
    setIsSaving(true);

    try {
      const res = await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: order.id,
          orderStatus,
          paymentStatus,
          courierPartner,
          trackingNumber,
          adminNotes,
          note: note.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.order) {
        setError(data.error || "Failed to update order dossier.");
        setIsSaving(false);
        return;
      }

      onUpdated(data.order);
      onToast(`Dossier ${order.id} updated (${data.order.orderStatus})`);
      onClose();
    } catch {
      setError("Network error while saving order update.");
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="w-full max-w-4xl bg-[#0a0a0e] border border-white/15 rounded-3xl shadow-[0_30px_90px_rgba(0,0,0,0.95)] my-auto max-h-[92vh] flex flex-col overflow-hidden">
        <div className="px-5 sm:px-7 py-4 border-b border-white/10 flex items-center justify-between gap-4 bg-[#07070a]">
          <div>
            <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#BFC3C8]">
              Acquisition Dossier
            </p>
            <div className="flex flex-wrap items-center gap-2 mt-0.5">
              <h3 className="font-mono text-base sm:text-lg font-bold text-white">
                {order.id}
              </h3>
              <span
                className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded-full border ${
                  ORDER_STATUS_BADGES[order.orderStatus]
                }`}
              >
                {order.orderStatus}
              </span>
              <span
                className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded-full border ${
                  PAYMENT_STATUS_BADGES[order.paymentStatus]
                }`}
              >
                COD: {order.paymentStatus}
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close dossier"
            className="p-2 rounded-full bg-white/5 hover:bg-white/15 text-white/70 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-y-auto p-5 sm:p-7 space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Details */}
            <div className="lg:col-span-7 space-y-5">
              {/* Client & Shipping */}
              <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-4 space-y-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#BFC3C8] flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5" /> Client & Delivery Address
                  </span>
                  <span className="text-[10px] font-mono text-white/40">
                    {new Date(order.createdAt).toLocaleString()}
                  </span>
                </div>
                <p className="text-sm font-semibold text-white">{order.customerName}</p>
                <p className="text-white/65">
                  {order.customerEmail} • <span className="font-mono">+91 {order.customerMobile}</span>
                </p>
                <div className="pt-2 border-t border-white/10 text-white/75 leading-relaxed">
                  <p>{order.deliveryAddress.fullAddress}</p>
                  <p className="font-mono text-[11px] text-[#BFC3C8] mt-0.5">
                    {order.deliveryAddress.district}, {order.deliveryAddress.state} — PIN{" "}
                    {order.deliveryAddress.pinCode}
                  </p>
                </div>
              </div>

              {/* Items */}
              <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-4 space-y-3">
                <p className="font-mono text-[10px] uppercase tracking-wider text-[#BFC3C8]">
                  Creations Acquired ({order.items.length})
                </p>
                <div className="divide-y divide-white/10">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="py-2.5 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-black border border-white/10 shrink-0">
                          <Image
                            src={item.image}
                            alt={item.name}
                            fill
                            sizes="48px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-white truncate">{item.name}</p>
                          <p className="text-[10px] font-mono text-white/50">
                            Qty {item.quantity}
                            {item.selectedMetal ? ` • ${item.selectedMetal}` : ""}
                            {item.selectedSize ? ` • Size ${item.selectedSize}` : ""}
                          </p>
                        </div>
                      </div>
                      <span className="text-xs font-mono text-white shrink-0">
                        {formatPrice(item.subtotal)}
                      </span>
                    </div>
                  ))}
                </div>

                {order.giftWrap && (
                  <div className="p-3 rounded-xl bg-white/[0.04] border border-white/10 text-[11px] text-white/70 flex items-start gap-2">
                    <Gift className="w-3.5 h-3.5 text-[#BFC3C8] shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold text-white">Velvet Gift Presentation: </span>
                      {order.giftMessage ? `"${order.giftMessage}"` : "Included without card inscription"}
                    </div>
                  </div>
                )}

                <div className="pt-3 border-t border-white/10 space-y-1.5 text-xs">
                  <div className="flex justify-between text-white/60">
                    <span>Subtotal</span>
                    <span className="font-mono text-white">{formatPrice(order.subtotal)}</span>
                  </div>
                  {order.discount && order.discount > 0 ? (
                    <div className="flex justify-between text-emerald-400">
                      <span>Privilege Code ({order.promoCode || "VIP"})</span>
                      <span className="font-mono">-{formatPrice(order.discount)}</span>
                    </div>
                  ) : null}
                  <div className="flex justify-between text-white/60">
                    <span>Armored Insured Delivery</span>
                    <span className="font-mono text-emerald-400">Complimentary</span>
                  </div>
                  <div className="flex justify-between text-sm font-bold text-white pt-1.5 border-t border-white/10">
                    <span>Total COD Collectible</span>
                    <span className="font-mono">{formatPrice(order.total)}</span>
                  </div>
                </div>
              </div>

              {/* Status Timeline */}
              <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-4 space-y-3">
                <p className="font-mono text-[10px] uppercase tracking-wider text-[#BFC3C8]">
                  Chronological Audit Trail
                </p>
                <div className="space-y-2.5 max-h-44 overflow-y-auto pr-1">
                  {order.statusTimeline.map((entry, idx) => (
                    <div key={idx} className="text-[11px] flex items-start justify-between gap-3 border-l border-white/15 pl-3">
                      <div>
                        <span className="font-mono font-bold text-white">{entry.status}</span>
                        <p className="text-white/65 mt-0.5">{entry.note}</p>
                        {entry.updatedBy && (
                          <p className="text-[10px] text-white/40 mt-0.5">By {entry.updatedBy}</p>
                        )}
                      </div>
                      <span className="text-[10px] font-mono text-white/40 shrink-0">
                        {new Date(entry.timestamp).toLocaleDateString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Control Panel */}
            <form
              onSubmit={handleSave}
              className="lg:col-span-5 rounded-2xl bg-white/[0.04] border border-white/15 p-5 space-y-4 h-fit"
            >
              <div className="flex items-center gap-2 text-[#BFC3C8]">
                <Truck className="w-4 h-4" />
                <h4 className="text-xs font-mono uppercase tracking-[0.15em]">
                  Fulfillment & Vault Controls
                </h4>
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-200 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label className="block text-[10px] font-mono uppercase text-white/55 mb-1.5">
                  Order Stage
                </label>
                <select
                  value={orderStatus}
                  onChange={(e) => setOrderStatus(e.target.value as OrderStatus)}
                  className="w-full bg-black border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white focus:border-[#BFC3C8] focus:outline-none"
                >
                  {ORDER_STATUS_OPTIONS.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase text-white/55 mb-1.5">
                  COD Payment Collection Status
                </label>
                <select
                  value={paymentStatus}
                  onChange={(e) => setPaymentStatus(e.target.value as PaymentStatus)}
                  className="w-full bg-black border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white focus:border-[#BFC3C8] focus:outline-none"
                >
                  {PAYMENT_STATUS_OPTIONS.map((pst) => (
                    <option key={pst} value={pst}>
                      {pst}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase text-white/55 mb-1.5">
                  Armored Courier Partner
                </label>
                <input
                  type="text"
                  value={courierPartner}
                  onChange={(e) => setCourierPartner(e.target.value)}
                  placeholder="Malca-Amit Armored Transit"
                  className="w-full bg-black border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white focus:border-[#BFC3C8] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase text-white/55 mb-1.5">
                  Tracking Reference / Airway Bill
                </label>
                <input
                  type="text"
                  value={trackingNumber}
                  onChange={(e) => setTrackingNumber(e.target.value)}
                  placeholder="e.g. MA-IND-884102"
                  className="w-full bg-black border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white font-mono focus:border-[#BFC3C8] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase text-white/55 mb-1.5">
                  Client-Visible Timeline Note
                </label>
                <textarea
                  rows={2}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Optional message shown in client tracking dossier..."
                  className="w-full bg-black border border-white/15 rounded-xl px-3.5 py-2 text-xs text-white focus:border-[#BFC3C8] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase text-white/55 mb-1.5">
                  Internal Admin Note
                </label>
                <textarea
                  rows={2}
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  placeholder="Private atelier memo (never shown to customer)..."
                  className="w-full bg-black border border-white/15 rounded-xl px-3.5 py-2 text-xs text-white focus:border-[#BFC3C8] focus:outline-none"
                />
              </div>

              <div className="pt-2 flex gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-2.5 rounded-full border border-white/15 text-xs text-white/70 hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="flex-1 py-2.5 rounded-full bg-white hover:bg-[#BFC3C8] disabled:opacity-60 text-black text-xs font-semibold uppercase tracking-wider cursor-pointer"
                >
                  {isSaving ? "Saving..." : "Save Update"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

interface DiscountFormModalProps {
  initialCoupon: AdminDiscountRow | null;
  onClose: () => void;
  onSaved: (coupon: AdminDiscountRow, isEdit: boolean) => void;
  onToast: (msg: string) => void;
}

export function DiscountFormModal({
  initialCoupon,
  onClose,
  onSaved,
  onToast,
}: DiscountFormModalProps) {
  const { formatPrice } = useCurrency();
  const isEdit = Boolean(initialCoupon);

  const [code, setCode] = useState(initialCoupon?.code || "");
  const [title, setTitle] = useState(initialCoupon?.title || "");
  const [description, setDescription] = useState(initialCoupon?.description || "");
  const [type, setType] = useState<DiscountType>(initialCoupon?.type || "percentage");
  const [value, setValue] = useState(String(initialCoupon?.value ?? 10));
  const [minOrderValue, setMinOrderValue] = useState(
    String(initialCoupon?.minOrderValue ?? 0)
  );
  const [maxDiscountCap, setMaxDiscountCap] = useState(
    initialCoupon?.maxDiscountCap ? String(initialCoupon.maxDiscountCap) : ""
  );
  const [appliesTo, setAppliesTo] = useState(initialCoupon?.appliesTo || "all");
  const [usageLimit, setUsageLimit] = useState(
    initialCoupon?.usageLimit ? String(initialCoupon.usageLimit) : ""
  );
  const [expiresAt, setExpiresAt] = useState(
    initialCoupon?.expiresAt ? initialCoupon.expiresAt.slice(0, 10) : ""
  );
  const [isActive, setIsActive] = useState(
    initialCoupon ? initialCoupon.isActive : true
  );
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;
    setError("");
    setIsSaving(true);

    try {
      const payload = {
        ...(isEdit ? { id: initialCoupon!.id } : {}),
        code: code.trim().toUpperCase(),
        title: title.trim(),
        description: description.trim(),
        type,
        value: Number(value),
        minOrderValue: Number(minOrderValue) || 0,
        maxDiscountCap:
          type === "percentage" && Number(maxDiscountCap) > 0
            ? Number(maxDiscountCap)
            : null,
        appliesTo,
        usageLimit: Number(usageLimit) > 0 ? Math.floor(Number(usageLimit)) : null,
        expiresAt: expiresAt ? `${expiresAt}T23:59:59.000Z` : null,
        isActive,
      };

      const res = await fetch("/api/admin/discounts", {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.discount) {
        setError(data.error || "Unable to save privilege code.");
        setIsSaving(false);
        return;
      }

      onSaved(data.discount, isEdit);
      onToast(
        isEdit
          ? `Privilege code ${data.discount.code} updated`
          : `Privilege code ${data.discount.code} created`
      );
      onClose();
    } catch {
      setError("Network error while saving coupon.");
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-xl bg-[#0a0a0e] border border-white/15 rounded-3xl p-6 sm:p-7 space-y-5 my-auto shadow-[0_30px_90px_rgba(0,0,0,0.95)]">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-2.5">
            <Tag className="w-4 h-4 text-[#BFC3C8]" />
            <h3 className="font-serif text-xl text-white">
              {isEdit ? `Edit Privilege Code: ${initialCoupon?.code}` : "Create Privilege Code"}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full bg-white/5 hover:bg-white/15 text-white/70 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-200 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-mono uppercase text-white/55 mb-1.5">
                Coupon Code *
              </label>
              <input
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, ""))}
                placeholder="VENDOME20"
                className="w-full bg-black border border-white/15 rounded-xl px-3.5 py-2.5 text-xs font-mono uppercase text-white focus:border-[#BFC3C8] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono uppercase text-white/55 mb-1.5">
                Display Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Winter Salon Privilege"
                className="w-full bg-black border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white focus:border-[#BFC3C8] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-mono uppercase text-white/55 mb-1.5">
              Description (Optional)
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Exclusive atelier honorarium for high jewellery clients"
              className="w-full bg-black border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white focus:border-[#BFC3C8] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-mono uppercase text-white/55 mb-1.5">
                Discount Type
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as DiscountType)}
                className="w-full bg-black border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white focus:border-[#BFC3C8] focus:outline-none"
              >
                <option value="percentage">Percentage Off (%)</option>
                <option value="fixed">Flat Amount Off (USD Base)</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-mono uppercase text-white/55 mb-1.5">
                {type === "percentage" ? "Discount Percentage (%)" : "Flat Discount (USD Base)"}
              </label>
              <input
                type="number"
                required
                min={1}
                max={type === "percentage" ? 90 : undefined}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                className="w-full bg-black border border-white/15 rounded-xl px-3.5 py-2.5 text-xs font-mono text-white focus:border-[#BFC3C8] focus:outline-none"
              />
              {type === "fixed" && Number(value) > 0 && (
                <p className="text-[10px] text-[#BFC3C8] mt-1 font-mono">
                  Storefront equiv: {formatPrice(Number(value))}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-mono uppercase text-white/55 mb-1.5">
                Minimum Order (USD Base, 0 = None)
              </label>
              <input
                type="number"
                min={0}
                value={minOrderValue}
                onChange={(e) => setMinOrderValue(e.target.value)}
                className="w-full bg-black border border-white/15 rounded-xl px-3.5 py-2.5 text-xs font-mono text-white focus:border-[#BFC3C8] focus:outline-none"
              />
              {Number(minOrderValue) > 0 && (
                <p className="text-[10px] text-white/45 mt-1 font-mono">
                  Equiv: {formatPrice(Number(minOrderValue))}
                </p>
              )}
            </div>

            <div>
              <label className="block text-[10px] font-mono uppercase text-white/55 mb-1.5">
                Applies To Collection
              </label>
              <select
                value={appliesTo}
                onChange={(e) => setAppliesTo(e.target.value)}
                className="w-full bg-black border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white focus:border-[#BFC3C8] focus:outline-none"
              >
                {CATALOG_CATEGORIES.map((cat) => (
                  <option key={cat.value} value={cat.value}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {type === "percentage" && (
              <div>
                <label className="block text-[10px] font-mono uppercase text-white/55 mb-1.5">
                  Max Cap (USD, Opt)
                </label>
                <input
                  type="number"
                  min={0}
                  value={maxDiscountCap}
                  onChange={(e) => setMaxDiscountCap(e.target.value)}
                  placeholder="Unlimited"
                  className="w-full bg-black border border-white/15 rounded-xl px-3 py-2.5 text-xs font-mono text-white focus:border-[#BFC3C8] focus:outline-none"
                />
              </div>
            )}

            <div>
              <label className="block text-[10px] font-mono uppercase text-white/55 mb-1.5">
                Usage Limit (Opt)
              </label>
              <input
                type="number"
                min={1}
                value={usageLimit}
                onChange={(e) => setUsageLimit(e.target.value)}
                placeholder="Unlimited"
                className="w-full bg-black border border-white/15 rounded-xl px-3 py-2.5 text-xs font-mono text-white focus:border-[#BFC3C8] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono uppercase text-white/55 mb-1.5">
                Expiry Date (Opt)
              </label>
              <input
                type="date"
                value={expiresAt}
                onChange={(e) => setExpiresAt(e.target.value)}
                className="w-full bg-black border border-white/15 rounded-xl px-3 py-2.5 text-xs font-mono text-white focus:border-[#BFC3C8] focus:outline-none"
              />
            </div>
          </div>

          <label className="flex items-center gap-2.5 text-xs text-white/80 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="rounded border-white/25 bg-black"
            />
            <span>Active immediately for storefront & checkout</span>
          </label>

          <div className="pt-3 border-t border-white/10 flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-full border border-white/15 text-xs text-white/70 hover:text-white cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="flex-1 py-2.5 rounded-full bg-white hover:bg-[#BFC3C8] disabled:opacity-60 text-black text-xs font-semibold uppercase tracking-wider cursor-pointer"
            >
              {isSaving ? "Saving..." : isEdit ? "Update Coupon" : "Create Coupon"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface ProductOfferModalProps {
  product: AdminProductRow;
  onClose: () => void;
  onUpdated: (product: AdminProductRow) => void;
  onToast: (msg: string) => void;
}

export function ProductOfferModal({
  product,
  onClose,
  onUpdated,
  onToast,
}: ProductOfferModalProps) {
  const { formatPrice } = useCurrency();
  const [discountPercent, setDiscountPercent] = useState(product.discountPercent);
  const [customPrice, setCustomPrice] = useState(
    product.basePrice !== product.catalogDefaultPrice ? String(product.basePrice) : ""
  );
  const [inStock, setInStock] = useState(product.inStock);
  const [stockCount, setStockCount] = useState(
    product.stockCount !== null ? String(product.stockCount) : ""
  );
  const [isFeatured, setIsFeatured] = useState(product.isFeatured);
  const [isNew, setIsNew] = useState(product.isNew);
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const previewBase =
    customPrice && Number(customPrice) > 0 ? Number(customPrice) : product.catalogDefaultPrice;
  const previewEffective =
    discountPercent > 0 ? Math.round(previewBase * (1 - discountPercent / 100)) : previewBase;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;
    setError("");
    setIsSaving(true);

    try {
      const res = await fetch("/api/admin/products", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product.id,
          discountPercent,
          customPrice: customPrice.trim() ? Number(customPrice) : null,
          inStock,
          stockCount: stockCount.trim() !== "" ? Number(stockCount) : null,
          isFeatured,
          isNew,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.product) {
        setError(data.error || "Failed to update creation configuration.");
        setIsSaving(false);
        return;
      }

      onUpdated({
        ...product,
        ...data.product,
      });
      onToast(`${product.name} vault controls updated`);
      onClose();
    } catch {
      setError("Network error while saving creation settings.");
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-lg bg-[#0a0a0e] border border-white/15 rounded-3xl p-6 space-y-5 my-auto shadow-[0_30px_90px_rgba(0,0,0,0.95)]">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="relative w-11 h-11 rounded-xl overflow-hidden bg-black border border-white/15 shrink-0">
              <Image
                src={product.primaryImage}
                alt={product.name}
                fill
                sizes="44px"
                className="object-cover"
              />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-mono uppercase text-[#BFC3C8]">
                {product.category}
              </p>
              <h3 className="font-serif text-lg text-white truncate">{product.name}</h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full bg-white/5 hover:bg-white/15 text-white/70 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-200 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Live Price Preview */}
          <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 flex items-center justify-between">
            <div>
              <p className="text-[10px] font-mono uppercase text-white/50">
                Live Storefront Price
              </p>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span className="text-lg font-mono font-bold text-white">
                  {formatPrice(previewEffective)}
                </span>
                {discountPercent > 0 && (
                  <span className="text-xs font-mono text-white/40 line-through">
                    {formatPrice(previewBase)}
                  </span>
                )}
              </div>
            </div>
            {discountPercent > 0 && (
              <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-mono text-xs font-semibold">
                {discountPercent}% OFF
              </span>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between text-[10px] font-mono uppercase text-white/60 mb-1.5">
              <span>Direct Product Discount (%)</span>
              <span className="text-[#BFC3C8]">{discountPercent}%</span>
            </div>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min={0}
                max={80}
                value={discountPercent}
                onChange={(e) => setDiscountPercent(Number(e.target.value))}
                className="flex-1 accent-white cursor-pointer"
              />
              <input
                type="number"
                min={0}
                max={80}
                value={discountPercent}
                onChange={(e) =>
                  setDiscountPercent(Math.max(0, Math.min(80, Number(e.target.value) || 0)))
                }
                className="w-16 bg-black border border-white/15 rounded-xl px-2.5 py-2 text-xs font-mono text-white text-center"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-mono uppercase text-white/55 mb-1.5">
                Custom Base Price (USD, Opt)
              </label>
              <input
                type="number"
                min={1}
                value={customPrice}
                onChange={(e) => setCustomPrice(e.target.value)}
                placeholder={`Default: $${product.catalogDefaultPrice.toLocaleString()}`}
                className="w-full bg-black border border-white/15 rounded-xl px-3.5 py-2.5 text-xs font-mono text-white focus:border-[#BFC3C8] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono uppercase text-white/55 mb-1.5">
                Vault Quantity (Blank = Unlimited)
              </label>
              <input
                type="number"
                min={0}
                value={stockCount}
                onChange={(e) => setStockCount(e.target.value)}
                placeholder="Made to order"
                className="w-full bg-black border border-white/15 rounded-xl px-3.5 py-2.5 text-xs font-mono text-white focus:border-[#BFC3C8] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-1">
            <label className="flex items-center gap-2 p-2.5 rounded-xl bg-white/[0.03] border border-white/10 text-xs text-white/80 cursor-pointer">
              <input
                type="checkbox"
                checked={inStock}
                onChange={(e) => setInStock(e.target.checked)}
              />
              <span>In Stock</span>
            </label>
            <label className="flex items-center gap-2 p-2.5 rounded-xl bg-white/[0.03] border border-white/10 text-xs text-white/80 cursor-pointer">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
              />
              <span>Featured</span>
            </label>
            <label className="flex items-center gap-2 p-2.5 rounded-xl bg-white/[0.03] border border-white/10 text-xs text-white/80 cursor-pointer">
              <input
                type="checkbox"
                checked={isNew}
                onChange={(e) => setIsNew(e.target.checked)}
              />
              <span>New Badge</span>
            </label>
          </div>

          <div className="pt-3 border-t border-white/10 flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-full border border-white/15 text-xs text-white/70 hover:text-white cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="flex-1 py-2.5 rounded-full bg-white hover:bg-[#BFC3C8] disabled:opacity-60 text-black text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{isSaving ? "Applying..." : "Save Creation Controls"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

