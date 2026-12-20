"use client";

import React, { useState } from "react";
import Image from "next/image";
import { X, Check, Clock, Truck, ExternalLink } from "lucide-react";
import {
  AdminOrderRow,
  ORDER_STATUS_OPTIONS,
  PAYMENT_STATUS_OPTIONS,
  ORDER_STATUS_BADGES,
  PAYMENT_STATUS_BADGES,
} from "./adminTypes";
import type { OrderStatus, PaymentStatus } from "@/lib/db";
import { notifyRealtimeUpdate } from "@/lib/syncEvents";

interface OrderDetailDrawerProps {
  order: AdminOrderRow | null;
  formatPrice: (usd: number) => string;
  onClose: () => void;
  onUpdated: (message: string) => void;
  onError: (message: string) => void;
}

export function OrderDetailDrawer({
  order,
  formatPrice,
  onClose,
  onUpdated,
  onError,
}: OrderDetailDrawerProps) {
  const [orderStatus, setOrderStatus] = useState<OrderStatus>(
    order?.orderStatus || "ORDER PLACED"
  );
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>(
    order?.paymentStatus || "PENDING"
  );
  const [courierPartner, setCourierPartner] = useState(order?.courierPartner || "");
  const [trackingNumber, setTrackingNumber] = useState(order?.trackingNumber || "");
  const [trackingUrl, setTrackingUrl] = useState(order?.trackingUrl || "");
  const [adminNotes, setAdminNotes] = useState(order?.adminNotes || "");
  const [note, setNote] = useState("");

  const [addrFullName, setAddrFullName] = useState(order?.deliveryAddress.fullName || "");
  const [addrMobile, setAddrMobile] = useState(order?.deliveryAddress.mobile || "");
  const [addrLine, setAddrLine] = useState(order?.deliveryAddress.fullAddress || "");
  const [addrDistrict, setAddrDistrict] = useState(order?.deliveryAddress.district || "");
  const [addrState, setAddrState] = useState(order?.deliveryAddress.state || "");
  const [addrPin, setAddrPin] = useState(order?.deliveryAddress.pinCode || "");

  const [isSaving, setIsSaving] = useState(false);

  if (!order) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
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
          trackingUrl,
          adminNotes,
          note: note.trim() || undefined,
          deliveryAddress: {
            fullName: addrFullName,
            mobile: addrMobile,
            fullAddress: addrLine,
            district: addrDistrict,
            state: addrState,
            pinCode: addrPin,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        onError(data.error || "Failed to update order.");
        return;
      }
      onUpdated(`Order ${order.id} updated.`);
      notifyRealtimeUpdate("ORDERS_UPDATED");
      onClose();
    } catch {
      onError("Network error updating order.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/80 backdrop-blur-sm">
      <div className="w-full max-w-2xl h-full overflow-y-auto bg-[#0a0a0f] border-l border-white/15 p-6 space-y-6">
        <div className="flex items-start justify-between border-b border-white/10 pb-4">
          <div>
            <p className="text-[10px] font-mono uppercase tracking-widest text-[#BFC3C8]">
              Order Dossier · {new Date(order.createdAt).toLocaleString()}
            </p>
            <h3 className="font-serif text-2xl text-white mt-0.5">{order.id}</h3>
            <div className="flex flex-wrap gap-2 mt-2">
              <span
                className={`px-2 py-0.5 rounded border text-[10px] font-mono ${ORDER_STATUS_BADGES[order.orderStatus]}`}
              >
                {order.orderStatus}
              </span>
              <span
                className={`px-2 py-0.5 rounded border text-[10px] font-mono ${PAYMENT_STATUS_BADGES[order.paymentStatus]}`}
              >
                Payment: {order.paymentStatus} ({order.paymentMethod})
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full bg-white/5 hover:bg-white/15 text-white/70 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Ordered Items */}
        <div className="space-y-2.5">
          <h4 className="text-xs uppercase font-mono tracking-wider text-white/50">
            Ordered Creations ({order.items.length})
          </h4>
          {order.items.map((item, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/10 text-xs"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="relative w-11 h-11 rounded-lg overflow-hidden border border-white/12 shrink-0">
                  <Image src={item.image} alt={item.name} fill className="object-cover" sizes="44px" />
                </div>
                <div className="min-w-0">
                  <p className="text-white font-medium truncate">{item.name}</p>
                  <p className="text-[10px] text-white/50 font-mono">
                    Qty {item.quantity} × {formatPrice(item.price)}
                    {item.selectedSize ? ` · Size ${item.selectedSize}` : ""}
                  </p>
                </div>
              </div>
              <span className="font-mono text-white font-semibold shrink-0">
                {formatPrice(item.subtotal)}
              </span>
            </div>
          ))}

          {/* Price Breakdown Rows */}
          <div className="p-3.5 rounded-xl bg-white/[0.025] border border-white/10 text-xs space-y-1.5">
            <div className="flex justify-between text-white/65">
              <span>Subtotal</span>
              <span className="font-mono">{formatPrice(order.subtotal)}</span>
            </div>
            {order.discount && order.discount > 0 ? (
              <div className="flex justify-between text-emerald-300">
                <span>Discount {order.promoCode ? `(${order.promoCode})` : ""}</span>
                <span className="font-mono">-{formatPrice(order.discount)}</span>
              </div>
            ) : null}
            <div className="flex justify-between text-white/65">
              <span>Delivery Charge</span>
              <span className="font-mono">{formatPrice(order.shipping || 0)}</span>
            </div>
            <div className="flex justify-between text-white font-semibold pt-1.5 border-t border-white/10 text-sm">
              <span>Total Order Value ({order.paymentMethod})</span>
              <span className="font-mono">{formatPrice(order.total)}</span>
            </div>
            {order.razorpayPaymentId && (
              <div className="pt-1.5 border-t border-white/5 space-y-1 text-[11px] font-mono">
                <div className="flex justify-between text-emerald-300">
                  <span>Razorpay Payment ID</span>
                  <span className="truncate ml-2">{order.razorpayPaymentId}</span>
                </div>
                {typeof order.amountPaidINR === "number" && (
                  <div className="flex justify-between text-white/75">
                    <span>Paid Online</span>
                    <span>₹{order.amountPaidINR.toLocaleString("en-IN")}</span>
                  </div>
                )}
                {typeof order.balanceDueINR === "number" && order.balanceDueINR > 0 && (
                  <div className="flex justify-between text-amber-300">
                    <span>Balance Due (COD)</span>
                    <span>₹{order.balanceDueINR.toLocaleString("en-IN")}</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Editable Fulfillment, Address & Logistics Form */}
        <form onSubmit={handleSave} className="space-y-4 text-xs border-t border-white/10 pt-5">
          <h4 className="text-xs uppercase font-mono tracking-wider text-[#BFC3C8]">
            Update Order Status, Payment & Tracking
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-white/60 mb-1">Order Status</label>
              <select
                value={orderStatus}
                onChange={(e) => setOrderStatus(e.target.value as OrderStatus)}
                className="w-full bg-black border border-white/15 rounded-lg px-3 py-2 text-white"
              >
                {ORDER_STATUS_OPTIONS.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-white/60 mb-1">Payment Status</label>
              <select
                value={paymentStatus}
                onChange={(e) => setPaymentStatus(e.target.value as PaymentStatus)}
                className="w-full bg-black border border-white/15 rounded-lg px-3 py-2 text-white"
              >
                {PAYMENT_STATUS_OPTIONS.map((ps) => (
                  <option key={ps} value={ps}>
                    {ps}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-white/60 mb-1">Courier / Delivery Partner</label>
              <input
                type="text"
                list="maison-courier-options"
                value={courierPartner}
                onChange={(e) => setCourierPartner(e.target.value)}
                placeholder="Select or type courier (e.g. BlueDart Armored)"
                className="w-full bg-black border border-white/15 rounded-lg px-3 py-2 text-white"
              />
              <datalist id="maison-courier-options">
                <option value="BlueDart Armored" />
                <option value="Sequel Logistics" />
                <option value="Brinks Global Services" />
                <option value="Delhivery" />
                <option value="DTDC Express" />
                <option value="FedEx Priority" />
                <option value="DHL Express" />
              </datalist>
            </div>
            <div>
              <label className="block text-white/60 mb-1">AWB / Tracking Number</label>
              <input
                type="text"
                value={trackingNumber}
                onChange={(e) => setTrackingNumber(e.target.value)}
                placeholder="e.g. AWB884920174"
                className="w-full bg-black border border-white/15 rounded-lg px-3 py-2 text-white font-mono"
              />
            </div>
            <div className="sm:col-span-2">
              <div className="flex items-center justify-between mb-1">
                <label className="block text-white/60">Courier Tracking URL (Optional)</label>
                {trackingUrl.trim().match(/^https?:\/\//i) && (
                  <a
                    href={trackingUrl.trim()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] text-sky-300 hover:text-sky-200 inline-flex items-center gap-1"
                  >
                    <span>Test Link</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
              <input
                type="url"
                value={trackingUrl}
                onChange={(e) => setTrackingUrl(e.target.value)}
                placeholder="https://www.bluedart.com/tracking?awb=..."
                className="w-full bg-black border border-white/15 rounded-lg px-3 py-2 text-white font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-white/60 mb-1">Customer-Visible Timeline Note</label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Dispatched via insured armored courier."
              className="w-full bg-black border border-white/15 rounded-lg px-3 py-2 text-white"
            />
          </div>

          <div>
            <label className="block text-white/60 mb-1">Internal Admin Notes</label>
            <textarea
              rows={2}
              value={adminNotes}
              onChange={(e) => setAdminNotes(e.target.value)}
              placeholder="Private operational notes..."
              className="w-full bg-black border border-white/15 rounded-lg px-3 py-2 text-white"
            />
          </div>

          {/* Delivery Address Correction */}
          <div className="space-y-2.5 pt-2 border-t border-white/10">
            <h5 className="text-[11px] uppercase font-mono tracking-wider text-white/50 flex items-center gap-1.5">
              <Truck className="w-3.5 h-3.5" />
              <span>Delivery Address ({order.customerEmail})</span>
            </h5>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                value={addrFullName}
                onChange={(e) => setAddrFullName(e.target.value)}
                placeholder="Recipient Name"
                className="bg-black border border-white/15 rounded-lg px-3 py-2 text-white"
              />
              <input
                type="tel"
                maxLength={10}
                value={addrMobile}
                onChange={(e) => setAddrMobile(e.target.value.replace(/\D/g, ""))}
                placeholder="10-digit Mobile"
                className="bg-black border border-white/15 rounded-lg px-3 py-2 text-white font-mono"
              />
            </div>
            <input
              type="text"
              value={addrLine}
              onChange={(e) => setAddrLine(e.target.value)}
              placeholder="Full Street Address"
              className="w-full bg-black border border-white/15 rounded-lg px-3 py-2 text-white"
            />
            <div className="grid grid-cols-3 gap-2.5">
              <input
                type="text"
                value={addrDistrict}
                onChange={(e) => setAddrDistrict(e.target.value)}
                placeholder="District"
                className="bg-black border border-white/15 rounded-lg px-3 py-2 text-white"
              />
              <input
                type="text"
                value={addrState}
                onChange={(e) => setAddrState(e.target.value)}
                placeholder="State"
                className="bg-black border border-white/15 rounded-lg px-3 py-2 text-white"
              />
              <input
                type="text"
                maxLength={6}
                value={addrPin}
                onChange={(e) => setAddrPin(e.target.value.replace(/\D/g, ""))}
                placeholder="PIN Code"
                className="bg-black border border-white/15 rounded-lg px-3 py-2 text-white font-mono"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-white/15 text-white/70 hover:text-white cursor-pointer"
            >
              Close
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-5 py-2 rounded-xl bg-white text-black font-semibold flex items-center gap-1.5 hover:bg-[#BFC3C8] cursor-pointer disabled:opacity-50"
            >
              <Check className="w-3.5 h-3.5" />
              <span>{isSaving ? "Saving..." : "Save Order Updates"}</span>
            </button>
          </div>
        </form>

        {/* Order History Timeline */}
        <div className="space-y-3 border-t border-white/10 pt-4">
          <h4 className="text-xs uppercase font-mono tracking-wider text-white/50 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" />
            <span>Chronological Activity Timeline</span>
          </h4>
          <div className="space-y-2">
            {order.statusTimeline.map((ev, idx) => (
              <div
                key={idx}
                className="p-2.5 rounded-xl bg-white/[0.02] border border-white/8 text-xs space-y-0.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-white font-medium">{ev.status}</span>
                  <span className="text-[10px] font-mono text-white/45">
                    {new Date(ev.timestamp).toLocaleString()}
                  </span>
                </div>
                <p className="text-white/70">{ev.note}</p>
                {ev.updatedBy && (
                  <p className="text-[10px] text-white/40 font-mono">By {ev.updatedBy}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

