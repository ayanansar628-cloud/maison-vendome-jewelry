"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  X,
  Plus,
  Minus,
  Trash2,
  Gift,
  ShieldCheck,
  Truck,
  ArrowRight,
  Check,
  Sparkles,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useCurrency } from "@/context/CurrencyContext";

export function CartDrawer() {
  const {
    items,
    itemCount,
    isCartOpen,
    closeCart,
    addToCart,
    removeFromCart,
    updateQuantity,
    subtotal,
    discount,
    total,
    promoCode,
    applyPromoCode,
    removePromoCode,
    isGiftWrapped,
    setIsGiftWrapped,
    giftMessage,
    setGiftMessage,
    liveProducts,
  } = useCart();

  const { formatPrice, currency } = useCurrency();
  const [promoInput, setPromoInput] = useState("");
  const [promoFeedback, setPromoFeedback] = useState<{ success: boolean; message: string } | null>(
    null
  );
  const [isMessageOpen, setIsMessageOpen] = useState(false);
  const [isApplyingPromo, setIsApplyingPromo] = useState(false);

  // Lock background page scroll cleanly while the shopping bag drawer is open
  useEffect(() => {
    if (!isCartOpen) return;
    const prevOverflow = document.body.style.overflow;
    const prevOverscroll = document.body.style.overscrollBehavior;
    document.body.style.overflow = "hidden";
    document.body.style.overscrollBehavior = "none";
    return () => {
      document.body.style.overflow = prevOverflow;
      document.body.style.overscrollBehavior = prevOverscroll;
    };
  }, [isCartOpen]);

  // Recommendations: products not in cart
  const cartProductIds = new Set(items.map((i) => i.product.id));
  const recommendedProducts = liveProducts.filter((p) => !cartProductIds.has(p.id)).slice(0, 3);

  const handleApplyPromo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoInput.trim() || isApplyingPromo) return;
    setIsApplyingPromo(true);
    const res = await applyPromoCode(promoInput);
    setPromoFeedback(res);
    setIsApplyingPromo(false);
  };

  if (!isCartOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden overscroll-none">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/80 backdrop-blur-md transition-opacity duration-300 touch-none"
        onClick={closeCart}
      />

      {/* Drawer Panel */}
      <div className="absolute inset-y-0 right-0 max-w-full flex pl-0 sm:pl-10">
        <div className="w-screen max-w-full sm:max-w-md bg-[#0a0a0d] border-l border-white/10 text-white flex flex-col shadow-2xl overscroll-contain">
          {/* Header */}
          <div className="p-6 border-b border-white/10 flex items-center justify-between">
            <div className="flex items-center">
              <h2 className="font-display tracking-[0.2em] text-sm uppercase text-white">
                Your Shopping Bag ({itemCount})
              </h2>
            </div>
            <button
              onClick={closeCart}
              aria-label="Close cart"
              className="p-1.5 text-white/50 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Delivery Charge & Minimum Order Banner */}
          {items.length > 0 && (
            <div className="bg-[#121217] px-5 sm:px-6 py-3 border-b border-white/10">
              <div className="flex items-center justify-between text-[11px] gap-2">
                <span className="text-white/80 font-sans flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5 text-[#BFC3C8] shrink-0" />
                  <span>
                    Delivery: <strong className="text-white font-mono">₹99</strong> • Min. Order{" "}
                    <strong className="text-white font-mono">₹199</strong>
                  </span>
                </span>
                <span className="font-mono text-[10px] text-emerald-400 shrink-0">Partially COD</span>
              </div>
            </div>
          )}

          {/* Cart Content */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {items.length === 0 ? (
              <div className="py-8 text-center space-y-5">
                <div className="w-14 h-14 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mx-auto text-white/40">
                  <Gift className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-serif text-2xl text-white">Your bag is empty</h3>
                  <p className="text-xs text-white/50 max-w-xs mx-auto mt-1 font-sans">
                    Discover rare gems and timeless creations curated by our master joailliers.
                  </p>
                </div>

                {/* Interactive Category Grid (Spoiled Duckie Empty Cart Exploration) */}
                <div className="pt-2 text-left">
                  <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#BFC3C8] block mb-3 text-center">
                    Quick Category Exploration
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { name: "Rings", href: "/shop?category=rings", tag: "Rings" },
                      { name: "Pendents & Chains", href: "/shop?category=pendents-chains", tag: "Chains" },
                      { name: "Bracelet", href: "/shop?category=bracelet", tag: "Bracelet" },
                      { name: "Ear accessories", href: "/shop?category=ear-accessories", tag: "Ears" },
                    ].map((cat) => (
                      <Link
                        key={cat.href}
                        href={cat.href}
                        onClick={closeCart}
                        className="p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 transition-all flex flex-col justify-between group"
                      >
                        <span className="text-[9px] uppercase font-mono text-[#BFC3C8]">{cat.tag}</span>
                        <span className="text-xs font-serif text-white mt-1 flex items-center justify-between">
                          {cat.name}
                          <ArrowRight className="w-3 h-3 text-white/40 group-hover:text-white group-hover:translate-x-0.5 transition-all" />
                        </span>
                      </Link>
                    ))}
                  </div>

                  <Link
                    href="/shop"
                    onClick={closeCart}
                    className="mt-4 w-full py-3 rounded-full bg-white text-black text-xs font-semibold uppercase tracking-wider hover:bg-[#BFC3C8] transition-colors flex items-center justify-center gap-2"
                  >
                    <span>Shop All Creations</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {items.map((item) => (
                  <div
                    key={`${item.product.id}-${item.selectedSize}`}
                    className="flex gap-4 p-3 rounded-lg bg-white/5 border border-white/5 hover:border-white/10 transition-colors"
                  >
                    <div className="relative w-20 h-20 shrink-0 rounded overflow-hidden bg-black border border-white/10">
                      <Image
                        src={item.product.primaryImage}
                        alt={item.product.name}
                        fill
                        className="object-cover"
                        sizes="80px"
                      />
                    </div>

                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="font-serif text-sm text-white truncate leading-snug">
                            {item.product.name}
                          </h4>
                          <button
                            onClick={() => removeFromCart(item.product.id, item.selectedSize)}
                            className="text-white/40 hover:text-red-400 transition-colors p-0.5"
                            aria-label="Remove item"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <p className="text-[11px] text-white/50 mt-0.5">
                          {item.selectedMetal || item.product.metal}
                          {item.selectedSize && ` • ${item.selectedSize}`}
                        </p>
                      </div>

                      <div className="flex items-center justify-between mt-2">
                        {/* Quantity controls */}
                        <div className="flex items-center border border-white/20 rounded-lg">
                          <button
                            onClick={() =>
                              updateQuantity(
                                item.product.id,
                                item.quantity - 1,
                                item.selectedSize
                              )
                            }
                            className="p-1.5 sm:p-1 text-white/70 hover:text-white active:bg-white/10 transition-colors"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-2 text-xs font-mono">{item.quantity}</span>
                          <button
                            onClick={() =>
                              updateQuantity(
                                item.product.id,
                                item.quantity + 1,
                                item.selectedSize
                              )
                            }
                            className="p-1.5 sm:p-1 text-white/70 hover:text-white active:bg-white/10 transition-colors"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <span className="text-sm font-sans font-medium text-[#E8E8E8]">
                          {formatPrice(item.product.price * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}

                {/* Highlighted Optional Gift Option */}
                <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-300/35 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <Gift className="w-4 h-4 text-amber-300 shrink-0" />
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="text-xs font-semibold text-white">Optional Gift Packaging</p>
                          <span className="px-1.5 py-0.5 rounded bg-amber-300 text-black font-mono text-[10px] font-bold">
                            ₹99
                          </span>
                        </div>
                        <p className="text-[10px] text-white/60 mt-0.5">
                          Gift wrap &amp; personal note card (+₹99 extra) • Standard box &amp; pouch included
                        </p>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer shrink-0">
                      <input
                        type="checkbox"
                        checked={isGiftWrapped}
                        onChange={(e) => setIsGiftWrapped(e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-9 h-5 bg-white/20 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-amber-300"></div>
                    </label>
                  </div>

                  {isGiftWrapped && (
                    <div className="pt-2 border-t border-white/10">
                      <button
                        type="button"
                        onClick={() => setIsMessageOpen(!isMessageOpen)}
                        className="text-[11px] text-amber-200 hover:underline block"
                      >
                        {isMessageOpen ? "Hide Gift Note" : "+ Add Gift Message Note"}
                      </button>
                      {isMessageOpen && (
                        <textarea
                          value={giftMessage}
                          onChange={(e) => setGiftMessage(e.target.value)}
                          placeholder="Write your short personal message for the gift card..."
                          rows={2}
                          className="mt-2 w-full p-2 bg-black/60 border border-amber-300/25 rounded text-xs text-white placeholder-white/30 focus:border-amber-200 focus:outline-none"
                        />
                      )}
                    </div>
                  )}
                </div>

                {/* Promo Code Accordion */}
                <div className="pt-2">
                  {promoCode ? (
                    <div className="flex items-center justify-between p-2.5 rounded bg-[#BFC3C8]/10 border border-[#BFC3C8]/30 text-xs">
                      <div className="flex items-center gap-2">
                        <Check className="w-3.5 h-3.5 text-[#BFC3C8]" />
                        <span className="text-[#E8E8E8]">
                          Code <strong className="uppercase">{promoCode}</strong> applied
                        </span>
                      </div>
                      <button
                        onClick={removePromoCode}
                        className="text-[11px] text-white/60 hover:text-white underline"
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleApplyPromo} className="flex gap-2">
                      <input
                        type="text"
                        value={promoInput}
                        onChange={(e) => setPromoInput(e.target.value)}
                        placeholder="Promo Code (e.g. BRUINVIP)"
                        className="flex-1 bg-white/5 border border-white/15 rounded px-3 py-2 text-xs text-white placeholder-white/40 focus:border-[#BFC3C8] focus:outline-none uppercase"
                      />
                      <button
                        type="submit"
                        disabled={isApplyingPromo}
                        className="px-4 py-2 rounded bg-white/10 hover:bg-white/20 disabled:opacity-50 border border-white/15 text-xs text-white uppercase tracking-wider font-medium transition-colors"
                      >
                        {isApplyingPromo ? "..." : "Apply"}
                      </button>
                    </form>
                  )}
                  {promoFeedback && (
                    <p
                      className={`text-[10px] mt-1.5 ${
                        promoFeedback.success ? "text-emerald-400" : "text-rose-400"
                      }`}
                    >
                      {promoFeedback.message}
                    </p>
                  )}
                </div>

                {/* In-Cart 1-Tap Recommendations (Spoiled Duckie "Pair It With" Pattern) */}
                {recommendedProducts.length > 0 && (
                  <div className="pt-4 border-t border-white/10">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#BFC3C8]">
                        Pair It With • Curated Pairings
                      </span>
                    </div>
                    <div className="space-y-2.5">
                      {recommendedProducts.map((rec) => (
                        <div
                          key={rec.id}
                          className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-white/5 border border-white/10 hover:border-white/20 transition-colors"
                        >
                          <div className="relative w-12 h-12 shrink-0 rounded-lg overflow-hidden bg-black border border-white/10">
                            <Image
                              src={rec.primaryImage}
                              alt={rec.name}
                              fill
                              className="object-cover"
                              sizes="48px"
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h5 className="font-serif text-xs text-white truncate leading-snug">
                              {rec.name}
                            </h5>
                            <span className="text-[11px] font-sans text-[#E8E8E8] block mt-0.5">
                              {formatPrice(rec.price)}
                            </span>
                          </div>
                          <button
                            onClick={() => addToCart(rec, 1)}
                            className="px-3 py-1.5 rounded-full bg-white text-black hover:bg-[#BFC3C8] text-[10px] uppercase font-semibold tracking-wider transition-all cursor-pointer whitespace-nowrap active:scale-95 shadow-sm"
                          >
                            + Add
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Footer & Checkout */}
          {items.length > 0 && (
            <div className="p-6 border-t border-white/10 bg-[#080808] space-y-4">
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between text-white/60">
                  <span>Subtotal</span>
                  <span className="font-medium text-white">{formatPrice(subtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-400">
                    <span>Promo Discount ({promoCode})</span>
                    <span className="font-mono">-{formatPrice(discount)}</span>
                  </div>
                )}
                {isGiftWrapped && (
                  <div className="flex justify-between text-amber-200">
                    <span>Optional Gift Packaging</span>
                    <span className="font-mono">₹99</span>
                  </div>
                )}
                <div className="flex justify-between text-white/60">
                  <span className="flex items-center gap-1">
                    <Truck className="w-3 h-3 text-[#BFC3C8]" /> Delivery Charge
                  </span>
                  <span className="text-white font-mono text-xs font-semibold">
                    {formatPrice(Number((99 / 86.5).toFixed(4)))}
                  </span>
                </div>
                <div className="flex justify-between text-base font-serif text-white pt-2 border-t border-white/10">
                  <span>Total</span>
                  <span className="text-[#E8E8E8] font-medium">
                    ₹
                    {(
                      Math.max(0, Math.round(subtotal * 86.5) - Math.round(discount * 86.5)) +
                      99 +
                      (isGiftWrapped ? 99 : 0)
                    ).toLocaleString("en-IN")}
                  </span>
                </div>
              </div>

              {Math.round(subtotal * 86.5) < 199 ? (
                <div className="space-y-2.5">
                  <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-400/30 text-amber-200 text-[11px] text-center font-sans">
                    Minimum order value is <strong className="font-mono">₹199</strong>. Add{" "}
                    <strong className="font-mono">₹{199 - Math.round(subtotal * 86.5)}</strong> more to checkout.
                  </div>
                  <button
                    type="button"
                    disabled
                    className="w-full py-3.5 px-6 rounded-full bg-white/10 text-white/40 font-sans font-semibold text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-2 cursor-not-allowed border border-white/10"
                  >
                    <span>Minimum Order ₹199 Required</span>
                  </button>
                </div>
              ) : (
                <Link
                  href="/checkout"
                  onClick={closeCart}
                  className="w-full py-3.5 px-6 rounded-full bg-[#BFC3C8] hover:bg-white text-black font-sans font-semibold text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-2 transition-all duration-300 shadow-[0_4px_20px_rgba(191,195,200,0.3)] group cursor-pointer"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </Link>
              )}

              <p className="text-[10px] text-center text-white/50">
                Razorpay Online • Partially COD • Min. Order ₹199
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

