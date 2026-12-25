"use client";

import React, { useEffect, useState, Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  CheckCircle2,
  ArrowRight,
  Package,
  MapPin,
  Banknote,
} from "lucide-react";
import { Header } from "@/components/navigation/Header";
import { Footer } from "@/components/navigation/Footer";
import { useCurrency } from "@/context/CurrencyContext";
import { Order } from "@/lib/db";
import { subscribeToRealtimeUpdates } from "@/lib/syncEvents";

function OrderSuccessContent() {
  const params = useParams();
  const orderId = params?.orderId as string;
  const { formatPrice } = useCurrency();

  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!orderId) return;

    const fetchOrder = async (isInitial = false) => {
      try {
        const res = await fetch(`/api/orders?orderId=${encodeURIComponent(orderId)}`, {
          cache: "no-store",
        });
        const data = await res.json();
        if (res.ok && data.order) {
          setOrder(data.order);
        } else if (isInitial) {
          setError(data.error || "Order details could not be retrieved.");
        }
      } catch {
        if (isInitial) setError("Network connection issue.");
      } finally {
        if (isInitial) setIsLoading(false);
      }
    };

    fetchOrder(true);

    const unsubscribe = subscribeToRealtimeUpdates((evt) => {
      if (evt === "ORDERS_UPDATED" || evt === "ALL") {
        fetchOrder(false);
      }
    });

    const interval = setInterval(() => {
      if (typeof document !== "undefined" && !document.hidden) {
        fetchOrder(false);
      }
    }, 6000);

    return () => {
      unsubscribe();
      clearInterval(interval);
    };
  }, [orderId]);

  return (
    <div className="pt-28 pb-24 max-w-4xl mx-auto px-6 md:px-12">
      {isLoading ? (
        <div className="py-32 text-center font-serif text-white/50 text-lg">
          Loading BRUIN Order Record...
        </div>
      ) : error || !order ? (
        <div className="py-24 text-center space-y-4">
          <h2 className="font-serif text-3xl text-white">Acquisition Registered</h2>
          <p className="text-xs text-white/60">
            Your order <span className="font-mono text-white">{orderId}</span> has been confirmed.
          </p>
          <div className="flex justify-center gap-4 pt-4">
            <Link
              href="/account"
              className="px-6 py-2.5 rounded-full bg-white text-black font-semibold text-xs uppercase tracking-wider"
            >
              View My Account
            </Link>
            <Link
              href="/shop"
              className="px-6 py-2.5 rounded-full border border-white/20 text-white font-semibold text-xs uppercase tracking-wider"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-8 animate-in fade-in duration-500">
          {/* Grand Success Banner */}
          <div className="relative rounded-3xl bg-gradient-to-b from-[#121217] via-[#0a0a0d] to-[#040404] border border-white/20 p-8 sm:p-12 text-center shadow-[0_30px_90px_rgba(0,0,0,0.95)] overflow-hidden">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-white/10 rounded-full blur-[90px] pointer-events-none" />

            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-white/10 border border-white/30 flex items-center justify-center mx-auto text-white mb-6 shadow-[0_0_30px_rgba(255,255,255,0.3)]">
              <CheckCircle2 className="w-9 h-9 sm:w-11 sm:h-11" />
            </div>

            <div className="inline-flex items-center px-4 py-1.5 rounded-full bg-white/10 border border-white/20 text-[10px] uppercase tracking-[0.28em] text-[#BFC3C8] mb-3">
              <span>Order Confirmed</span>
            </div>

            <h1 className="font-serif text-3xl sm:text-5xl text-white">
              Thank You, {order.customerName}.
            </h1>
            <p className="text-xs sm:text-sm text-white/70 max-w-lg mx-auto mt-3 font-sans leading-relaxed">
              Your BRUIN order has been confirmed. Our dispatch team is inspecting and packing your pieces in a protective BRUIN box &amp; pouch.
            </p>

            {/* Order ID & Status Ribbon */}
            <div className="mt-8 pt-6 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-4 text-left">
              <div>
                <span className="text-[10px] uppercase font-mono text-white/40 block">Order ID</span>
                <span className="text-xs sm:text-sm font-mono font-bold text-white tracking-wider">
                  {order.id}
                </span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-mono text-white/40 block">Order Date</span>
                <span className="text-xs sm:text-sm font-sans text-white/80">
                  {new Date(order.createdAt).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-mono text-white/40 block">Payment Method</span>
                <span className="text-xs sm:text-sm font-sans font-semibold text-[#BFC3C8] flex items-center gap-1.5">
                  <Banknote className="w-3.5 h-3.5" />
                  {order.paymentMethod === "RAZORPAY"
                    ? "Razorpay Online (Paid)"
                    : order.paymentMethod === "PARTIAL_COD"
                    ? "Partial COD (₹99 Paid)"
                    : "Cash on Delivery"}
                </span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-mono text-white/40 block">Current Status</span>
                <span className="text-xs sm:text-sm font-sans font-bold text-white flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  {order.orderStatus}
                </span>
              </div>
            </div>
          </div>

          {/* Two Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href={`/track-order?orderId=${encodeURIComponent(order.id)}&email=${encodeURIComponent(order.customerEmail)}`}
              className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-white text-black hover:bg-[#BFC3C8] font-semibold text-xs uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-2 shadow-[0_0_25px_rgba(255,255,255,0.35)] cursor-pointer"
            >
              <Package className="w-4 h-4" />
              <span>Track My Order</span>
            </Link>

            <Link
              href="/shop"
              className="w-full sm:w-auto px-8 py-3.5 rounded-full border border-white/20 hover:border-white text-white font-semibold text-xs uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 cursor-pointer"
            >
              <span>Continue Shopping</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Order Items Breakdown */}
          <div className="rounded-3xl bg-[#0a0a0d] border border-white/10 p-6 sm:p-8 space-y-6">
            <h3 className="font-serif text-xl text-white flex items-center justify-between">
              <span>Order Items ({order.items.length})</span>
              <span className="text-xs font-mono text-[#BFC3C8]">BRUIN Quality Checked</span>
            </h3>

            <div className="divide-y divide-white/10">
              {order.items.map((item, idx) => (
                <div key={idx} className="py-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden bg-black border border-white/15 shrink-0">
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        className="object-cover object-center"
                      />
                    </div>
                    <div>
                      <h4 className="font-serif text-sm sm:text-base text-white">{item.name}</h4>
                      <p className="text-[11px] text-white/50 font-mono mt-0.5">
                        Qty: {item.quantity} {item.selectedMetal ? `• ${item.selectedMetal}` : ""} {item.selectedSize ? `• Size: ${item.selectedSize}` : ""}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-xs sm:text-sm font-sans font-bold text-white">
                      {formatPrice(item.subtotal)}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Order Total Breakdown */}
            <div className="pt-4 border-t border-white/10 space-y-2 text-xs">
              <div className="flex justify-between text-white/60">
                <span>Subtotal</span>
                <span className="font-mono text-white">{formatPrice(order.subtotal)}</span>
              </div>
              {order.discount && order.discount > 0 ? (
                <div className="flex justify-between text-emerald-400">
                  <span>Discount Applied {order.promoCode ? `(${order.promoCode})` : ""}</span>
                  <span className="font-mono">-{formatPrice(order.discount)}</span>
                </div>
              ) : null}
              {order.giftWrap && (
                <div className="flex justify-between text-amber-200">
                  <span>Optional Gift Packaging</span>
                  <span className="font-mono">₹99</span>
                </div>
              )}
              <div className="flex justify-between text-white/60">
                <span>Delivery Charge</span>
                <span className="font-mono text-white">{formatPrice(order.shipping || 0)}</span>
              </div>
              {order.razorpayPaymentId && (
                <div className="flex justify-between text-emerald-300 font-mono">
                  <span>Razorpay Payment ID</span>
                  <span>{order.razorpayPaymentId}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-bold pt-2 border-t border-white/10 text-white">
                <span>
                  Total Amount (
                  {order.paymentMethod === "RAZORPAY"
                    ? "Paid Online"
                    : order.paymentMethod === "PARTIAL_COD"
                    ? "Partial COD"
                    : "Cash on Delivery"}
                  )
                </span>
                <span className="font-mono">{formatPrice(order.total)}</span>
              </div>
              {typeof order.amountPaidINR === "number" && order.amountPaidINR > 0 && (
                <div className="flex justify-between text-emerald-400 font-mono">
                  <span>Amount Paid Online</span>
                  <span>₹{order.amountPaidINR.toLocaleString("en-IN")}</span>
                </div>
              )}
              {typeof order.balanceDueINR === "number" && order.balanceDueINR > 0 && (
                <div className="flex justify-between text-amber-300 font-mono">
                  <span>Balance Due on Delivery</span>
                  <span>₹{order.balanceDueINR.toLocaleString("en-IN")}</span>
                </div>
              )}
            </div>
          </div>

          {/* Delivery Address Snapshot */}
          <div className="rounded-3xl bg-[#0a0a0d] border border-white/10 p-6 sm:p-8 space-y-4">
            <h3 className="font-serif text-xl text-white flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#BFC3C8]" />
              <span>Delivery Address Snapshot</span>
            </h3>
            <div className="text-xs font-sans text-white/70 space-y-1 leading-relaxed">
              <p className="font-semibold text-white text-sm">{order.deliveryAddress.fullName}</p>
              <p>{order.deliveryAddress.fullAddress}</p>
              <p>
                {order.deliveryAddress.district}, {order.deliveryAddress.state} - {order.deliveryAddress.pinCode}
              </p>
              <p className="text-white/50 pt-1 font-mono">Mobile Contact: +91 {order.deliveryAddress.mobile}</p>
            </div>
          </div>

          <div className="text-center">
            <Link
              href="/account"
              className="text-xs text-white/60 hover:text-white underline font-sans"
            >
              Access this order anytime inside your Private Client Account →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

export default function OrderSuccessPage() {
  return (
    <main className="min-h-screen bg-[#000000] text-white">
      <Header />
      <Suspense fallback={<div className="pt-36 text-center text-white/50 font-serif">Loading Acquisition Dossier...</div>}>
        <OrderSuccessContent />
      </Suspense>
      <Footer />
    </main>
  );
}
