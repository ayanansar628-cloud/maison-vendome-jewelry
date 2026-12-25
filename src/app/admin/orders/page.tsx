"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ShieldCheck,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  Truck,
  Package,
  AlertCircle,
  Eye,
  RefreshCw,
  X,
  Banknote,
  MapPin,
  Calendar,
} from "lucide-react";
import { Header } from "@/components/navigation/Header";
import { Footer } from "@/components/navigation/Footer";
import { useCurrency } from "@/context/CurrencyContext";
import { Order, OrderStatus, PaymentStatus } from "@/lib/db";
import { AdminLoginCard, AdminProfile } from "@/components/admin/AdminLoginCard";

const ALL_STATUSES: OrderStatus[] = [
  "ORDER PLACED",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "OUT FOR DELIVERY",
  "DELIVERED",
  "CANCELLED",
  "DELIVERY FAILED",
  "RETURNED",
];

export default function AdminOrdersPage() {
  const { formatPrice } = useCurrency();
  const [authChecking, setAuthChecking] = useState(true);
  const [admin, setAdmin] = useState<AdminProfile | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  // Status update modal state
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [targetStatus, setTargetStatus] = useState<OrderStatus>("CONFIRMED");
  const [targetPaymentStatus, setTargetPaymentStatus] = useState<PaymentStatus>("PENDING");
  const [targetCourierPartner, setTargetCourierPartner] = useState("");
  const [targetTrackingNumber, setTargetTrackingNumber] = useState("");
  const [targetTrackingUrl, setTargetTrackingUrl] = useState("");
  const [statusNote, setStatusNote] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState("");

  const fetchOrders = async (showSpinner = true) => {
    await Promise.resolve();
    if (showSpinner) setIsLoading(true);
    try {
      const queryParams = new URLSearchParams();
      if (searchQuery.trim()) queryParams.set("q", searchQuery.trim());
      if (statusFilter !== "ALL") queryParams.set("status", statusFilter);

      const res = await fetch(`/api/admin/orders?${queryParams.toString()}`);
      const data = await res.json();
      if (res.status === 403 || res.status === 401) {
        setAdmin(null);
        return;
      }
      if (res.ok && data.orders) {
        setOrders(data.orders);
      }
    } catch {
      console.error("Error fetching admin orders");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await fetch("/api/admin/auth/me");
        const data = await res.json();
        if (res.ok && data.authenticated && data.admin) {
          setAdmin(data.admin);
        } else {
          setAdmin(null);
        }
      } catch {
        setAdmin(null);
      } finally {
        setAuthChecking(false);
      }
    };
    void checkAuth();
  }, []);

  useEffect(() => {
    if (!admin) return;
    let cancelled = false;
    const run = async () => {
      await Promise.resolve();
      if (cancelled) return;
      try {
        const queryParams = new URLSearchParams();
        if (searchQuery.trim()) queryParams.set("q", searchQuery.trim());
        if (statusFilter !== "ALL") queryParams.set("status", statusFilter);

        const res = await fetch(`/api/admin/orders?${queryParams.toString()}`);
        const data = await res.json();
        if (cancelled) return;
        if (res.status === 403 || res.status === 401) {
          setAdmin(null);
          return;
        }
        if (res.ok && data.orders) {
          setOrders(data.orders);
        }
      } catch {
        console.error("Error fetching admin orders");
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };
    void run();
    return () => {
      cancelled = true;
    };
  }, [admin, statusFilter, searchQuery]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void fetchOrders(true);
  };

  const openUpdateModal = (order: Order) => {
    setSelectedOrder(order);
    setTargetStatus(order.orderStatus);
    setTargetPaymentStatus(order.paymentStatus);
    setTargetCourierPartner(order.courierPartner || "");
    setTargetTrackingNumber(order.trackingNumber || "");
    setTargetTrackingUrl(order.trackingUrl || "");
    setStatusNote("");
    setFeedbackMessage("");
    setIsUpdateModalOpen(true);
  };

  const handleUpdateStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;
    setIsUpdating(true);
    setFeedbackMessage("");

    try {
      const res = await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: selectedOrder.id,
          orderStatus: targetStatus,
          paymentStatus: targetPaymentStatus,
          courierPartner: targetCourierPartner,
          trackingNumber: targetTrackingNumber,
          trackingUrl: targetTrackingUrl,
          note: statusNote.trim() || undefined,
        }),
      });

      const data = await res.json();
      setIsUpdating(false);

      if (res.ok && data.order) {
        setFeedbackMessage(`Order ${selectedOrder.id} successfully updated to ${targetStatus}.`);
        // Update local list
        setOrders((prev) =>
          prev.map((o) => (o.id === data.order.id ? data.order : o))
        );
        setSelectedOrder(data.order);
        setTimeout(() => {
          setIsUpdateModalOpen(false);
        }, 1200);
      } else {
        setFeedbackMessage(data.error || "Failed to update status.");
      }
    } catch {
      setFeedbackMessage("Network error updating status.");
      setIsUpdating(false);
    }
  };

  if (authChecking) {
    return (
      <div className="min-h-screen bg-[#000000] text-white flex items-center justify-center font-mono text-xs uppercase tracking-widest text-white/60">
        Verifying Administrator Session...
      </div>
    );
  }

  if (!admin) {
    return <AdminLoginCard onSuccess={(profile) => setAdmin(profile)} />;
  }

  return (
    <main className="min-h-screen bg-[#000000] text-white">
      <Header />

      <div className="pt-28 pb-24 max-w-7xl mx-auto px-4 sm:px-6 md:px-12">
        {/* Admin Header */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 gap-4 pb-6 border-b border-white/10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-[10px] uppercase tracking-[0.25em] text-[#BFC3C8] mb-2 font-mono">
              <ShieldCheck className="w-3.5 h-3.5 text-white" />
              <span>BRUIN Store Administration</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl text-white">
              Order Fulfillment & Vault Registry
            </h1>
            <p className="text-xs text-white/50 mt-1 font-sans">
              Manage client acquisitions, Cash on Delivery verification, and live shipment tracking telemetry.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/admin"
              className="px-4 py-2 rounded-full bg-white text-black hover:bg-[#BFC3C8] text-xs font-semibold uppercase tracking-wider transition-colors"
            >
              ← Full Admin Panel
            </Link>
            <button
              onClick={() => void fetchOrders(true)}
              className="p-2.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/15 text-white transition-colors cursor-pointer"
              title="Refresh Orders"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
            </button>
            <Link
              href="/account"
              className="px-4 py-2 rounded-full border border-white/20 hover:border-white text-xs font-mono uppercase tracking-wider text-white hover:bg-white/10 transition-colors"
            >
              View Client Salon
            </Link>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="bg-[#0a0a0e] border border-white/15 rounded-2xl p-4 sm:p-6 mb-8 space-y-4">
          <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-white/40 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by Order ID, Client Name, Mobile (+91), or Email..."
                className="w-full bg-[#121217] border border-white/15 rounded-xl pl-11 pr-4 py-2.5 text-xs sm:text-sm text-white placeholder-white/25 focus:border-white focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-white text-black hover:bg-[#BFC3C8] font-semibold text-xs uppercase tracking-wider transition-all cursor-pointer shrink-0"
            >
              Search Registry
            </button>
          </form>

          {/* Status Filter Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none text-[11px] font-mono">
            {["ALL", ...ALL_STATUSES].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-full transition-all border whitespace-nowrap cursor-pointer ${
                  statusFilter === st
                    ? "bg-white text-black border-white font-bold"
                    : "bg-white/5 text-white/60 hover:text-white border-white/10 hover:bg-white/10"
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {/* Orders Table */}
        <div className="bg-[#0a0a0e] border border-white/15 rounded-2xl overflow-hidden shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#121217] border-b border-white/10 text-[#BFC3C8] font-mono uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-4 px-6">Order ID & Date</th>
                  <th className="py-4 px-6">Client Details</th>
                  <th className="py-4 px-6">Creations Acquired</th>
                  <th className="py-4 px-6">Amount & COD</th>
                  <th className="py-4 px-6">Order Status</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {isLoading ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-white/50 font-serif">
                      Accessing encrypted order registry...
                    </td>
                  </tr>
                ) : orders.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-white/40 font-sans">
                      No orders match the specified criteria.
                    </td>
                  </tr>
                ) : (
                  orders.map((o) => (
                    <tr key={o.id} className="hover:bg-white/[0.02] transition-colors">
                      {/* Order ID & Date */}
                      <td className="py-4 px-6">
                        <span className="font-mono font-bold text-white tracking-wider block">
                          {o.id}
                        </span>
                        <span className="text-[10px] text-white/40 font-mono">
                          {new Date(o.createdAt).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </span>
                      </td>

                      {/* Client */}
                      <td className="py-4 px-6">
                        <span className="font-semibold text-white block">{o.customerName}</span>
                        <span className="text-[10px] text-white/50 font-mono block">{o.customerEmail}</span>
                        <span className="text-[10px] text-white/50 font-mono">+91 {o.customerMobile}</span>
                      </td>

                      {/* Items */}
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-2">
                          <div className="relative w-8 h-8 rounded bg-black border border-white/15 overflow-hidden shrink-0">
                            <Image
                              src={o.items[0]?.image || "/images/collections/cat-rings.jpg"}
                              alt={o.items[0]?.name || "Item"}
                              fill
                              className="object-cover"
                            />
                          </div>
                          <div>
                            <span className="font-serif text-white truncate max-w-[160px] block">
                              {o.items[0]?.name}
                            </span>
                            {o.items.length > 1 && (
                              <span className="text-[10px] text-[#BFC3C8] font-mono block">
                                +{o.items.length - 1} additional piece(s)
                              </span>
                            )}
                            {(o.trackingNumber || o.courierPartner) && (
                              <span className="text-[10px] text-sky-300 font-mono block mt-0.5">
                                {o.trackingNumber ? `AWB: ${o.trackingNumber}` : "AWB pending"}
                                {o.courierPartner ? ` · ${o.courierPartner}` : ""}
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Total & Payment */}
                      <td className="py-4 px-6">
                        <span className="font-mono font-bold text-white block">
                          {formatPrice(o.total)}
                        </span>
                        <span
                          className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded-full inline-block mt-0.5 ${
                            o.paymentStatus === "PAID"
                              ? "bg-emerald-950 text-emerald-300 border border-emerald-600/40"
                              : "bg-amber-950/60 text-amber-300 border border-amber-600/40"
                          }`}
                        >
                          COD • {o.paymentStatus}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="py-4 px-6">
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-mono uppercase tracking-wider ${
                            o.orderStatus === "DELIVERED"
                              ? "bg-emerald-950/80 text-emerald-200 border border-emerald-500/40"
                              : o.orderStatus === "CANCELLED"
                              ? "bg-red-950/80 text-red-200 border border-red-500/40"
                              : "bg-white/10 text-white border border-white/20"
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              o.orderStatus === "DELIVERED"
                                ? "bg-emerald-400"
                                : o.orderStatus === "CANCELLED"
                                ? "bg-red-400"
                                : "bg-white animate-pulse"
                            }`}
                          />
                          {o.orderStatus}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-4 px-6 text-right">
                        <button
                          onClick={() => openUpdateModal(o)}
                          className="px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white text-white hover:text-black border border-white/20 transition-all font-mono text-[10px] uppercase tracking-wider font-semibold cursor-pointer"
                        >
                          Update Status
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Update Status Modal */}
      {isUpdateModalOpen && selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="w-full max-w-lg bg-[#0c0c10] border border-white/20 rounded-3xl p-6 sm:p-8 shadow-[0_30px_90px_rgba(0,0,0,0.95)] space-y-5 animate-in fade-in duration-200">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <div>
                <span className="text-[10px] uppercase font-mono text-white/40 block">Manage Order</span>
                <h3 className="font-mono font-bold text-lg text-white">{selectedOrder.id}</h3>
              </div>
              <button
                onClick={() => setIsUpdateModalOpen(false)}
                className="p-1.5 text-white/50 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {feedbackMessage && (
              <div
                className={`p-3 rounded-xl text-xs font-sans ${
                  feedbackMessage.includes("successfully")
                    ? "bg-emerald-950/60 border border-emerald-500 text-emerald-200"
                    : "bg-red-950/60 border border-red-500 text-red-200"
                }`}
              >
                {feedbackMessage}
              </div>
            )}

            <form onSubmit={handleUpdateStatus} className="space-y-4">
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-[#BFC3C8] mb-1.5 font-mono">
                  Order Status *
                </label>
                <select
                  value={targetStatus}
                  onChange={(e) => setTargetStatus(e.target.value as OrderStatus)}
                  className="w-full bg-[#121217] border border-white/15 rounded-xl px-4 py-2.5 text-xs text-white focus:border-white focus:outline-none font-mono"
                >
                  {ALL_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-wider text-[#BFC3C8] mb-1.5 font-mono">
                  COD Payment Status *
                </label>
                <select
                  value={targetPaymentStatus}
                  onChange={(e) => setTargetPaymentStatus(e.target.value as PaymentStatus)}
                  className="w-full bg-[#121217] border border-white/15 rounded-xl px-4 py-2.5 text-xs text-white focus:border-white focus:outline-none font-mono"
                >
                  <option value="PENDING">PENDING (Awaiting Cash on Delivery)</option>
                  <option value="PAID">PAID (Collected by Courier)</option>
                  <option value="REFUNDED">REFUNDED</option>
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#BFC3C8] mb-1.5 font-mono">
                    Courier Partner
                  </label>
                  <input
                    type="text"
                    value={targetCourierPartner}
                    onChange={(e) => setTargetCourierPartner(e.target.value)}
                    placeholder="e.g. Delhivery / BlueDart"
                    className="w-full bg-[#121217] border border-white/15 rounded-xl px-4 py-2.5 text-xs text-white focus:border-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#BFC3C8] mb-1.5 font-mono">
                    AWB / Tracking Number
                  </label>
                  <input
                    type="text"
                    value={targetTrackingNumber}
                    onChange={(e) => setTargetTrackingNumber(e.target.value)}
                    placeholder="e.g. AWB884920174"
                    className="w-full bg-[#121217] border border-white/15 rounded-xl px-4 py-2.5 text-xs text-white focus:border-white focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-wider text-[#BFC3C8] mb-1.5 font-mono">
                  Courier Tracking URL (Optional)
                </label>
                <input
                  type="url"
                  value={targetTrackingUrl}
                  onChange={(e) => setTargetTrackingUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full bg-[#121217] border border-white/15 rounded-xl px-4 py-2.5 text-xs text-white focus:border-white focus:outline-none font-mono"
                />
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-wider text-[#BFC3C8] mb-1.5 font-mono">
                  Timeline Log Note (Visible to Customer in Order Tracking)
                </label>
                <textarea
                  rows={3}
                  value={statusNote}
                  onChange={(e) => setStatusNote(e.target.value)}
                  placeholder="e.g. Dispatched via Delhivery with BRUIN protective box & pouch."
                  className="w-full bg-[#121217] border border-white/15 rounded-xl p-3 text-xs text-white placeholder-white/25 focus:border-white focus:outline-none"
                />
              </div>

              {/* Delivery Address & Customer Snapshot */}
              <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 text-xs space-y-1 text-white/70">
                <p className="font-semibold text-white">Client: {selectedOrder.customerName} (+91 {selectedOrder.customerMobile})</p>
                <p>Delivery: {selectedOrder.deliveryAddress.fullAddress}, {selectedOrder.deliveryAddress.district}, {selectedOrder.deliveryAddress.state} - {selectedOrder.deliveryAddress.pinCode}</p>
                <p className="font-mono text-white pt-1">Total: {formatPrice(selectedOrder.total)}</p>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsUpdateModalOpen(false)}
                  className="px-5 py-2.5 rounded-full border border-white/20 text-xs font-mono uppercase tracking-wider hover:bg-white/5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUpdating}
                  className="px-6 py-2.5 rounded-full bg-white text-black hover:bg-[#BFC3C8] text-xs font-mono uppercase tracking-wider font-bold transition-all shadow-[0_0_20px_rgba(255,255,255,0.3)] disabled:opacity-50"
                >
                  {isUpdating ? "Broadcasting..." : "Save & Notify Client"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <Footer />
    </main>
  );
}

