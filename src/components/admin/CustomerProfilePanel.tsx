"use client";

import React, { useState } from "react";
import { X, Save, ShieldAlert, CheckCircle2 } from "lucide-react";
import { CustomerFullProfile, ORDER_STATUS_BADGES, PAYMENT_STATUS_BADGES } from "./adminTypes";
import { ConfirmDialog } from "./ConfirmDialog";

interface CustomerProfilePanelProps {
  profile: CustomerFullProfile | null;
  loading: boolean;
  formatPrice: (usd: number) => string;
  onClose: () => void;
  onUpdated: (msg: string) => void;
  onError: (msg: string) => void;
  onOpenOrderById?: (orderId: string) => void;
}

export function CustomerProfilePanel({
  profile,
  loading,
  formatPrice,
  onClose,
  onUpdated,
  onError,
  onOpenOrderById,
}: CustomerProfilePanelProps) {
  const [notes, setNotes] = useState(profile?.notes || "");
  const [optIn, setOptIn] = useState(profile?.marketingOptIn ?? true);
  const [saving, setSaving] = useState(false);
  const [confirmSuspend, setConfirmSuspend] = useState(false);

  if (!profile && !loading) return null;

  const handleSaveMeta = async () => {
    if (!profile) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/customers", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerId: profile.id,
          marketingOptIn: optIn,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        onError(data.error || "Failed to save customer settings.");
        return;
      }
      onUpdated(`Saved updates for ${profile.fullName}.`);
    } catch {
      onError("Network error saving customer.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleAccountStatus = async () => {
    if (!profile) return;
    const nextStatus = profile.status === "active" ? "suspended" : "active";
    setSaving(true);
    try {
      const res = await fetch("/api/admin/customers", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerId: profile.id,
          status: nextStatus,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        onError(data.error || "Unable to change account status.");
        return;
      }
      setConfirmSuspend(false);
      onUpdated(`${profile.fullName} is now ${nextStatus}.`);
    } catch {
      onError("Network error updating status.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/80 backdrop-blur-sm">
      <div className="w-full max-w-2xl h-full overflow-y-auto bg-[#0a0a0f] border-l border-white/15 p-6 space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-white/10 pb-4">
          <div>
            <p className="text-[10px] font-mono uppercase tracking-widest text-[#BFC3C8]">
              Customer Profile
            </p>
            <h3 className="font-serif text-2xl text-white mt-0.5">
              {loading ? "Loading customer profile..." : profile?.fullName}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full bg-white/5 hover:bg-white/15 text-white/70 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {loading || !profile ? (
          <div className="py-12 text-center text-xs text-white/50">
            Retrieving complete customer profile and order history...
          </div>
        ) : (
          /* STRICT VERTICAL SINGLE-COLUMN LAYOUT (Row-by-row readable lists, NO square boxes) */
          <div className="flex flex-col gap-6 text-xs">
            {/* Section 1: Account & Personal Details Row List */}
            <div className="rounded-xl border border-white/12 bg-white/[0.02] divide-y divide-white/8">
              <div className="px-4 py-2.5 text-[10px] uppercase tracking-wider font-mono text-[#BFC3C8] bg-white/[0.02]">
                Personal & Account Details
              </div>
              <div className="px-4 py-2.5 flex justify-between gap-4">
                <span className="text-white/50">Full Name</span>
                <span className="text-white font-medium text-right">{profile.fullName}</span>
              </div>
              <div className="px-4 py-2.5 flex justify-between gap-4">
                <span className="text-white/50">Email Address</span>
                <span className="text-white font-mono text-right">{profile.email}</span>
              </div>
              <div className="px-4 py-2.5 flex justify-between gap-4">
                <span className="text-white/50">Mobile Number</span>
                <span className="text-white font-mono text-right">+91 {profile.mobile}</span>
              </div>
              <div className="px-4 py-2.5 flex justify-between gap-4">
                <span className="text-white/50">Registration Date</span>
                <span className="text-white/80 font-mono text-right">
                  {new Date(profile.createdAt).toLocaleString()}
                </span>
              </div>
              <div className="px-4 py-2.5 flex justify-between gap-4">
                <span className="text-white/50">Account Status</span>
                <span
                  className={`font-mono uppercase text-right ${
                    profile.status === "active" ? "text-emerald-300" : "text-rose-300"
                  }`}
                >
                  {profile.status}
                </span>
              </div>
              <div className="px-4 py-2.5 flex justify-between gap-4">
                <span className="text-white/50">Promotional Opt-In</span>
                <span className="text-white text-right">
                  {profile.marketingOptIn ? "Opted In (Email & WhatsApp)" : "Opted Out"}
                </span>
              </div>
            </div>

            {/* Section 2: Order Metrics Summary Row List */}
            <div className="rounded-xl border border-white/12 bg-white/[0.02] divide-y divide-white/8">
              <div className="px-4 py-2.5 text-[10px] uppercase tracking-wider font-mono text-[#BFC3C8] bg-white/[0.02]">
                Purchasing Summary
              </div>
              <div className="px-4 py-2.5 flex justify-between gap-4">
                <span className="text-white/50">Total Lifetime Spent</span>
                <span className="text-white font-mono font-semibold text-sm">
                  {formatPrice(profile.summary.totalSpent)}
                </span>
              </div>
              <div className="px-4 py-2.5 flex justify-between gap-4">
                <span className="text-white/50">Total Orders Placed</span>
                <span className="text-white font-mono">{profile.summary.totalOrders}</span>
              </div>
              <div className="px-4 py-2.5 flex justify-between gap-4">
                <span className="text-white/50">Completed / Delivered Orders</span>
                <span className="text-emerald-300 font-mono">{profile.summary.deliveredOrders}</span>
              </div>
              <div className="px-4 py-2.5 flex justify-between gap-4">
                <span className="text-white/50">Pending / Active Orders</span>
                <span className="text-amber-300 font-mono">{profile.summary.pendingOrders}</span>
              </div>
              <div className="px-4 py-2.5 flex justify-between gap-4">
                <span className="text-white/50">Cancelled Orders</span>
                <span className="text-rose-300 font-mono">{profile.summary.cancelledOrders}</span>
              </div>
              <div className="px-4 py-2.5 flex justify-between gap-4">
                <span className="text-white/50">Most Recent Order</span>
                <span className="text-white/80 font-mono">
                  {profile.summary.lastOrderAt
                    ? new Date(profile.summary.lastOrderAt).toLocaleString()
                    : "No orders yet"}
                </span>
              </div>
            </div>

            {/* Section 3: Saved Delivery Addresses Vertical List */}
            <div className="rounded-xl border border-white/12 bg-white/[0.02] divide-y divide-white/8">
              <div className="px-4 py-2.5 text-[10px] uppercase tracking-wider font-mono text-[#BFC3C8] bg-white/[0.02]">
                Saved Delivery Addresses ({profile.addresses.length})
              </div>
              {profile.addresses.length === 0 ? (
                <div className="px-4 py-3 text-white/45">No saved delivery addresses yet.</div>
              ) : (
                profile.addresses.map((addr, idx) => (
                  <div key={addr.id} className="px-4 py-3 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-white font-medium">
                        Address {idx + 1} · {addr.fullName}
                      </span>
                      {addr.isDefault && (
                        <span className="text-[10px] font-mono text-emerald-300">Default</span>
                      )}
                    </div>
                    <p className="text-white/75">{addr.fullAddress}</p>
                    <p className="text-white/60 font-mono">
                      {addr.district}, {addr.state} - {addr.pinCode} · +91 {addr.mobile}
                    </p>
                  </div>
                ))
              )}
            </div>

            {/* Section 4: Admin Controls, Marketing Opt-In & Notes */}
            <div className="rounded-xl border border-white/12 bg-white/[0.02] p-4 space-y-3">
              <div className="text-[10px] uppercase tracking-wider font-mono text-[#BFC3C8]">
                Customer Preferences & Admin Notes
              </div>

              <label className="flex items-center gap-2 cursor-pointer text-white">
                <input
                  type="checkbox"
                  checked={optIn}
                  onChange={(e) => setOptIn(e.target.checked)}
                />
                <span>Opted in for Promotional Email & WhatsApp Offers</span>
              </label>

              <div>
                <label className="block text-white/50 mb-1">Concierge / CRM Notes</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Preferences, VIP collector tier, bespoke ring sizing notes..."
                  className="w-full bg-black border border-white/15 rounded-lg px-3 py-2 text-white"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleSaveMeta}
                  disabled={saving}
                  className="px-4 py-2 rounded-xl bg-white text-black font-semibold flex items-center gap-1.5 hover:bg-[#BFC3C8] cursor-pointer disabled:opacity-50"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{saving ? "Saving..." : "Save Customer Notes & Opt-In"}</span>
                </button>

                {profile.role !== "admin" && (
                  <button
                    type="button"
                    onClick={() => setConfirmSuspend(true)}
                    className={`px-3.5 py-2 rounded-xl border text-xs flex items-center gap-1.5 cursor-pointer ${
                      profile.status === "active"
                        ? "border-rose-500/35 text-rose-300 bg-rose-500/10 hover:bg-rose-500/20"
                        : "border-emerald-500/35 text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/20"
                    }`}
                  >
                    {profile.status === "active" ? (
                      <>
                        <ShieldAlert className="w-3.5 h-3.5" />
                        <span>Suspend Customer</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Activate Customer</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>

            {/* Section 5: Complete Order History Vertical Stack */}
            <div className="rounded-xl border border-white/12 bg-white/[0.02] divide-y divide-white/8">
              <div className="px-4 py-2.5 text-[10px] uppercase tracking-wider font-mono text-[#BFC3C8] bg-white/[0.02]">
                All Customer Orders ({profile.orders.length})
              </div>
              {profile.orders.length === 0 ? (
                <div className="px-4 py-4 text-white/45">This customer has not placed any orders yet.</div>
              ) : (
                profile.orders.map((ord) => (
                  <div key={ord.id} className="p-4 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-mono text-white font-semibold">{ord.id}</span>
                        <span className="text-white/45 font-mono ml-2">
                          {new Date(ord.createdAt).toLocaleString()}
                        </span>
                      </div>
                      <span className="font-mono text-white font-semibold">
                        {formatPrice(ord.total)}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <span
                        className={`px-2 py-0.5 rounded border text-[10px] font-mono ${ORDER_STATUS_BADGES[ord.orderStatus]}`}
                      >
                        {ord.orderStatus}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded border text-[10px] font-mono ${PAYMENT_STATUS_BADGES[ord.paymentStatus]}`}
                      >
                        Payment: {ord.paymentStatus}
                      </span>
                      {ord.promoCode && (
                        <span className="px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 font-mono text-[10px]">
                          Code: {ord.promoCode} (-{formatPrice(ord.discount || 0)})
                        </span>
                      )}
                    </div>

                    <div className="text-white/75 space-y-0.5">
                      {ord.items.map((item, idx) => (
                        <div key={idx} className="flex justify-between text-[11px]">
                          <span>
                            {item.name} × {item.quantity}
                          </span>
                          <span className="font-mono">{formatPrice(item.subtotal)}</span>
                        </div>
                      ))}
                    </div>

                    {onOpenOrderById && (
                      <div className="pt-1">
                        <button
                          type="button"
                          onClick={() => onOpenOrderById(ord.id)}
                          className="text-[11px] text-[#BFC3C8] hover:text-white underline cursor-pointer"
                        >
                          Open &amp; Update Full Order →
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        <ConfirmDialog
          open={confirmSuspend}
          title={profile?.status === "active" ? "Suspend Customer Account" : "Activate Customer Account"}
          message={
            profile?.status === "active"
              ? `Suspend access for ${profile.fullName} (${profile.email})? They will be prevented from signing in until reactivated.`
              : `Restore active account access for ${profile?.fullName}?`
          }
          confirmLabel={profile?.status === "active" ? "Suspend" : "Activate"}
          danger={profile?.status === "active"}
          busy={saving}
          onCancel={() => setConfirmSuspend(false)}
          onConfirm={handleToggleAccountStatus}
        />
      </div>
    </div>
  );
}

