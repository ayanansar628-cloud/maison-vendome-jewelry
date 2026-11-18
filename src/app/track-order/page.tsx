"use client";

import React, { useState, useEffect, Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Package,
  Search,
  CheckCircle2,
  Clock,
  Truck,
  MapPin,
  ShieldCheck,
  AlertCircle,
  ArrowRight,
  ExternalLink,
} from "lucide-react";
import { Header } from "@/components/navigation/Header";
import { Footer } from "@/components/navigation/Footer";
import { useCurrency } from "@/context/CurrencyContext";
import { Order, OrderStatus } from "@/lib/db";
import { subscribeToRealtimeUpdates } from "@/lib/syncEvents";

const TIMELINE_STEPS: { status: OrderStatus; label: string; desc: string }[] = [
  {
    status: "ORDER PLACED",
    label: "Order Placed",
    desc: "Bespoke acquisition logged in Place Vendôme registry.",
  },
  {
    status: "CONFIRMED",
    label: "Confirmed",
    desc: "Order confirmed by Maison Vendôme client desk.",
  },
  {
    status: "PROCESSING",
    label: "Processing",
    desc: "Gemologists inspecting stones and setting cathedral talons.",
  },
  {
    status: "SHIPPED",
    label: "Shipped",
    desc: "Dispatched via armored white-glove courier.",
  },
  {
    status: "OUT FOR DELIVERY",
    label: "Out for Delivery",
    desc: "Armored transport agent arriving at your residence.",
  },
  {
    status: "DELIVERED",
    label: "Delivered",
    desc: "Handed over safely upon verification and COD settlement.",
  },
];

function TrackOrderContent() {
  const searchParams = useSearchParams();
  const initialOrderId = searchParams.get("orderId") || "";
  const initialEmail = searchParams.get("email") || "";

  const [orderIdInput, setOrderIdInput] = useState(initialOrderId);
  const [emailInput, setEmailInput] = useState(initialEmail);
  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(Boolean(initialOrderId));
  const [errorMessage, setErrorMessage] = useState("");
  const { formatPrice } = useCurrency();

  const buildTrackingUrl = (id: string, email: string) =>
    email.trim()
      ? `/api/orders?orderId=${encodeURIComponent(id.trim())}&email=${encodeURIComponent(email.trim())}`
      : `/api/orders?orderId=${encodeURIComponent(id.trim())}`;

  const applyTrackingPayload = (ok: boolean, data: { order?: Order; error?: string } | null) => {
    if (ok && data?.order) {
      setOrder(data.order);
      setErrorMessage("");
    } else {
      setOrder(null);
      setErrorMessage(data?.error || "No order found matching these credentials.");
    }
  };

  const fetchTracking = async (id: string, email: string) => {
    if (!id.trim()) return;
    setIsLoading(true);
    setErrorMessage("");

    try {
      const res = await fetch(buildTrackingUrl(id, email), { cache: "no-store" });
      const data = await res.json();
      applyTrackingPayload(res.ok, data);
    } catch {
      setErrorMessage("Network error. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const silentFetchTracking = async (id: string, email: string) => {
    if (!id.trim()) return;
    try {
      const res = await fetch(buildTrackingUrl(id, email), { cache: "no-store" });
      const data = await res.json();
      if (res.ok && data?.order) {
        setOrder(data.order);
      }
    } catch {}
  };

  useEffect(() => {
    if (!initialOrderId.trim()) return;
    let active = true;
    fetch(buildTrackingUrl(initialOrderId, initialEmail), { cache: "no-store" })
      .then(async (res) => ({ ok: res.ok, data: await res.json() }))
      .then(({ ok, data }) => {
        if (active) applyTrackingPayload(ok, data);
      })
      .catch(() => {
        if (active) setErrorMessage("Network error. Please try again.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [initialOrderId, initialEmail]);

  // Real-time synchronization: instant BroadcastChannel push + 6-second heartbeat polling
  useEffect(() => {
    const targetId = order?.id || orderIdInput || initialOrderId;
    const targetEmail = emailInput || initialEmail;
    if (!targetId.trim()) return;

    const unsubscribe = subscribeToRealtimeUpdates((evt) => {
      if (evt === "ORDERS_UPDATED" || evt === "ALL") {
        silentFetchTracking(targetId, targetEmail);
      }
    });

    const interval = setInterval(() => {
      if (typeof document !== "undefined" && !document.hidden) {
        silentFetchTracking(targetId, targetEmail);
      }
    }, 6000);

    return () => {
      unsubscribe();
      clearInterval(interval);
    };
  }, [order?.id, orderIdInput, emailInput, initialOrderId, initialEmail]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchTracking(orderIdInput, emailInput);
  };

  // Determine current active step index in standard timeline
  const getStepIndex = (status: OrderStatus) => {
    switch (status) {
      case "ORDER PLACED":
        return 0;
      case "CONFIRMED":
        return 1;
      case "PROCESSING":
        return 2;
      case "SHIPPED":
        return 3;
      case "OUT FOR DELIVERY":
        return 4;
      case "DELIVERED":
        return 5;
      default:
        return -1; // Cancelled, Delivery Failed, Returned
    }
  };

  const currentStepIndex = order ? getStepIndex(order.orderStatus) : -1;
  const isException =
    order &&
    ["CANCELLED", "DELIVERY FAILED", "RETURNED"].includes(order.orderStatus);

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Title */}
      <div className="text-center max-w-xl mx-auto">
        <div className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 text-[10px] uppercase tracking-[0.28em] text-[#BFC3C8] mb-3">
          <span>Real-time Vault Dispatch Telemetry</span>
        </div>
        <h1 className="font-serif text-3xl sm:text-5xl text-white">Track Your Acquisition</h1>
        <p className="text-xs text-white/50 mt-2 font-sans">
          Enter your Order ID and registered email address to view verified atelier progress.
        </p>
      </div>

      {/* Lookup Bar */}
      <div className="bg-[#0a0a0e] border border-white/15 rounded-3xl p-6 sm:p-8 shadow-2xl">
        <form onSubmit={handleSearch} className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
          <div className="sm:col-span-5">
            <label className="block text-[11px] uppercase tracking-wider text-[#BFC3C8] mb-1.5 font-mono">
              Order ID *
            </label>
            <div className="relative">
              <Package className="w-4 h-4 text-white/40 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={orderIdInput}
                onChange={(e) => setOrderIdInput(e.target.value)}
                placeholder="e.g. MV-20261111-8492"
                required
                className="w-full bg-[#121217] border border-white/15 rounded-xl pl-11 pr-4 py-2.5 text-xs sm:text-sm text-white placeholder-white/25 focus:border-white focus:outline-none font-mono"
              />
            </div>
          </div>

          <div className="sm:col-span-5">
            <label className="block text-[11px] uppercase tracking-wider text-[#BFC3C8] mb-1.5 font-mono">
              Registered Email (Optional if Logged In)
            </label>
            <input
              type="email"
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              placeholder="client@vendome.com"
              className="w-full bg-[#121217] border border-white/15 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-white placeholder-white/25 focus:border-white focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 rounded-xl bg-white text-black hover:bg-[#BFC3C8] font-semibold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 shadow-[0_0_15px_rgba(255,255,255,0.3)] cursor-pointer disabled:opacity-50"
            >
              {isLoading ? (
                <span>Searching...</span>
              ) : (
                <>
                  <Search className="w-3.5 h-3.5" />
                  <span>Track</span>
                </>
              )}
            </button>
          </div>
        </form>

        {errorMessage && (
          <div className="mt-4 p-3.5 rounded-xl bg-red-950/40 border border-red-500/40 text-red-200 text-xs">
            {errorMessage}
          </div>
        )}
      </div>

      {/* Tracking Results Card */}
      {order && (
        <div className="rounded-3xl bg-[#0a0a0d] border border-white/15 p-6 sm:p-10 shadow-[0_30px_90px_rgba(0,0,0,0.95)] space-y-8 animate-in fade-in duration-300">
          {/* Header */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
            <div>
              <span className="text-[10px] uppercase font-mono text-white/40 block">Order Reference</span>
              <h2 className="font-mono text-xl sm:text-2xl font-bold text-white tracking-wider">
                {order.id}
              </h2>
              <p className="text-xs text-white/50 mt-1">
                Client: <span className="text-white font-medium">{order.customerName}</span> • Placed on{" "}
                {new Date(order.createdAt).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </p>
            </div>

            <div className="text-left sm:text-right">
              <span className="text-[10px] uppercase font-mono text-white/40 block">Current Status</span>
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/20 mt-1">
                <span
                  className={`w-2 h-2 rounded-full ${
                    isException ? "bg-red-500" : "bg-emerald-400 animate-pulse"
                  }`}
                />
                <span className="text-xs font-bold uppercase tracking-wider text-white">
                  {order.orderStatus}
                </span>
              </div>
            </div>
          </div>

          {/* Exception Alert if Cancelled / Returned */}
          {isException && (
            <div className="p-4 rounded-2xl bg-red-950/30 border border-red-500/30 flex items-start gap-3 text-xs text-red-200">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-400 mt-0.5" />
              <div>
                <p className="font-semibold text-white">Order Status: {order.orderStatus}</p>
                <p className="text-red-300 mt-0.5">
                  {order.cancellationReason || "This order is marked with exception status in the atelier registry."}
                </p>
              </div>
            </div>
          )}

          {/* 6-Step Visual Timeline (Without Fake GPS) */}
          <div className="space-y-4">
            <h3 className="font-serif text-lg text-white">Official Atelier Timeline</h3>

            <div className="relative">
              <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
                {TIMELINE_STEPS.map((step, idx) => {
                  const isCompleted = currentStepIndex >= idx;
                  const isCurrent = currentStepIndex === idx;

                  return (
                    <div
                      key={step.status}
                      className={`relative p-3.5 rounded-2xl border transition-all ${
                        isCurrent
                          ? "bg-white/15 border-white shadow-[0_0_20px_rgba(255,255,255,0.25)] ring-1 ring-white/40"
                          : isCompleted
                          ? "bg-white/5 border-white/20 text-white"
                          : "bg-white/[0.02] border-white/5 text-white/30"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-mono opacity-50">0{idx + 1}</span>
                        {isCompleted ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                        ) : (
                          <div className="w-3.5 h-3.5 rounded-full border border-white/20" />
                        )}
                      </div>
                      <p className={`text-xs font-bold uppercase tracking-wider ${isCompleted ? "text-white" : "text-white/40"}`}>
                        {step.label}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Status Timeline History Events */}
          <div className="space-y-4">
            <h4 className="text-xs font-mono uppercase tracking-wider text-[#BFC3C8]">
              Atelier Log Entries ({order.statusTimeline.length})
            </h4>
            <div className="space-y-3">
              {order.statusTimeline.map((ev, i) => (
                <div
                  key={i}
                  className="p-3.5 rounded-xl bg-white/5 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <Clock className="w-3.5 h-3.5 text-[#BFC3C8] shrink-0" />
                    <div>
                      <span className="font-semibold text-white uppercase tracking-wider text-[11px]">
                        {ev.status}
                      </span>
                      <p className="text-white/60 text-[11px] mt-0.5">{ev.note}</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono text-white/40 shrink-0">
                    {new Date(ev.timestamp).toLocaleString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Products Summary & Delivery Address */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-white/10">
            {/* Products */}
            <div className="space-y-3">
              <span className="text-[10px] uppercase font-mono text-white/40 block">
                Acquired Items ({order.items.length})
              </span>
              {order.items.map((it, idx) => (
                <div key={idx} className="flex items-center gap-3">
                  <div className="relative w-12 h-12 rounded-lg bg-black border border-white/15 overflow-hidden shrink-0">
                    <Image src={it.image} alt={it.name} fill className="object-cover" />
                  </div>
                  <div>
                    <p className="text-xs text-white font-serif">{it.name}</p>
                    <p className="text-[10px] text-white/50 font-mono">
                      Qty: {it.quantity} • {formatPrice(it.subtotal)}
                    </p>
                  </div>
                </div>
              ))}
              <div className="pt-2 space-y-1 text-xs border-t border-white/10">
                <div className="text-white/60">Subtotal: {formatPrice(order.subtotal)}</div>
                {order.discount && order.discount > 0 ? (
                  <div className="text-emerald-300">
                    Privilege Discount {order.promoCode ? `(${order.promoCode})` : ""}: -{formatPrice(order.discount)}
                  </div>
                ) : null}
                <div className="font-semibold text-white">
                  Total (COD): {formatPrice(order.total)}
                </div>
                {(order.courierPartner || order.trackingNumber || order.trackingUrl) && (
                  <div className="mt-2 p-3 rounded-xl bg-white/[0.04] border border-white/10 space-y-1.5 text-[11px] font-mono">
                    {order.courierPartner && (
                      <div className="text-white/80">
                        Courier: <span className="text-white font-semibold">{order.courierPartner}</span>
                      </div>
                    )}
                    {order.trackingNumber && (
                      <div className="text-sky-200">
                        AWB Number: <span className="font-semibold">{order.trackingNumber}</span>
                      </div>
                    )}
                    {order.trackingUrl && (
                      <div className="pt-1 flex flex-wrap items-center gap-2">
                        <a
                          href={order.trackingUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3.5 py-1.5 rounded-full bg-white text-black font-sans font-semibold text-[11px] uppercase tracking-wider hover:bg-[#BFC3C8] inline-flex items-center gap-1"
                        >
                          <span>Track Order</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                        <a
                          href={order.trackingUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sky-300 hover:underline truncate max-w-[220px]"
                        >
                          {order.trackingUrl}
                        </a>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Address */}
            <div className="space-y-1.5 text-xs text-white/70">
              <span className="text-[10px] uppercase font-mono text-white/40 block">
                Insured Delivery Destination
              </span>
              <p className="text-white font-semibold">{order.deliveryAddress.fullName}</p>
              <p>{order.deliveryAddress.fullAddress}</p>
              <p>
                {order.deliveryAddress.district}, {order.deliveryAddress.state} - {order.deliveryAddress.pinCode}
              </p>
              <p className="text-white/50 pt-1 font-mono">Mobile: +91 {order.deliveryAddress.mobile}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <main className="min-h-screen bg-[#000000] text-white">
      <Header />
      <div className="pt-32 pb-24 px-6 md:px-12">
        <Suspense fallback={<div className="text-center font-serif text-white/50">Accessing Vault Registry...</div>}>
          <TrackOrderContent />
        </Suspense>
      </div>
      <Footer />
    </main>
  );
}

