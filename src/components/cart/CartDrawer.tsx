"use client";

import React, { useState } from "react";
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
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useCurrency } from "@/context/CurrencyContext";

export function CartDrawer() {
  const {
    items,
    itemCount,
    isCartOpen,
    closeCart,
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
  } = useCart();

  const { formatPrice } = useCurrency();
  const [promoInput, setPromoInput] = useState("");
  const [promoFeedback, setPromoFeedback] = useState<{ success: boolean; message: string } | null>(
    null
  );
  const [isMessageOpen, setIsMessageOpen] = useState(false);
  const [isApplyingPromo, setIsApplyingPromo] = useState(false);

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
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/80 backdrop-blur-md transition-opacity duration-300"
        onClick={closeCart}
      />

      {/* Drawer Panel */}
      <div className="absolute inset-y-0 right-0 max-w-full flex pl-0 sm:pl-10">
        <div className="w-screen max-w-full sm:max-w-md bg-[#0a0a0d] border-l border-white/10 text-white flex flex-col shadow-2xl">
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

          {/* Luxury Insurance Guarantee Bar */}
          <div className="bg-[#121216] px-6 py-2.5 border-b border-white/5 flex items-center gap-2 text-[11px] text-[#E8E8E8]">
            <ShieldCheck className="w-3.5 h-3.5 shrink-0 text-[#BFC3C8]" />
            <span>Complimentary Armored Courier & Fully Insured Shipping</span>
          </div>

          {/* Cart Content */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {items.length === 0 ? (
              <div className="py-20 text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mx-auto text-white/40">
                  <Gift className="w-6 h-6" />
                </div>
                <h3 className="font-serif text-2xl text-white">Your bag is currently empty</h3>
                <p className="text-xs text-white/50 max-w-xs mx-auto">
                  Discover rare gems and timeless creations curated by our master joailliers.
                </p>
                <button
                  onClick={closeCart}
                  className="mt-4 px-6 py-2.5 rounded-full bg-[#BFC3C8] text-black text-xs font-semibold uppercase tracking-wider hover:bg-white transition-colors inline-block"
                >
                  Explore Creations
                </button>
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

                {/* Gift Wrapping Toggle */}
                <div className="p-4 rounded-lg bg-white/5 border border-white/10 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <Gift className="w-4 h-4 text-[#BFC3C8]" />
                      <div>
                        <p className="text-xs font-medium text-white">Maison Gift Packaging</p>
                        <p className="text-[10px] text-white/50">
                          Handmade velvet box, seal & calligraphy card
                        </p>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isGiftWrapped}
                        onChange={(e) => setIsGiftWrapped(e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-9 h-5 bg-white/20 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#BFC3C8]"></div>
                    </label>
                  </div>

                  {isGiftWrapped && (
                    <div className="pt-2 border-t border-white/10">
                      <button
                        type="button"
                        onClick={() => setIsMessageOpen(!isMessageOpen)}
                        className="text-[11px] text-[#BFC3C8] hover:underline block"
                      >
                        {isMessageOpen ? "Hide Gift Inscription" : "+ Add Complimentary Hand-Written Note"}
                      </button>
                      {isMessageOpen && (
                        <textarea
                          value={giftMessage}
                          onChange={(e) => setGiftMessage(e.target.value)}
                          placeholder="Write your personal message to be inscribed in gold calligraphy..."
                          rows={2}
                          className="mt-2 w-full p-2 bg-black/60 border border-white/15 rounded text-xs text-white placeholder-white/30 focus:border-[#BFC3C8] focus:outline-none"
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
                        placeholder="VIP Privilege Code (e.g. VENDOMEVIP)"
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
                    <span>VIP Privilege</span>
                    <span>-{formatPrice(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-white/60">
                  <span className="flex items-center gap-1">
                    <Truck className="w-3 h-3 text-[#BFC3C8]" /> White Glove Courier
                  </span>
                  <span className="text-[#BFC3C8] uppercase text-[10px] tracking-wider font-semibold">
                    Complimentary
                  </span>
                </div>
                <div className="flex justify-between text-base font-serif text-white pt-2 border-t border-white/10">
                  <span>Total</span>
                  <span className="text-[#E8E8E8] font-medium">{formatPrice(total)}</span>
                </div>
              </div>

              <Link
                href="/checkout"
                onClick={closeCart}
                className="w-full py-3.5 px-6 rounded-full bg-[#BFC3C8] hover:bg-white text-black font-sans font-semibold text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-2 transition-all duration-300 shadow-[0_4px_20px_rgba(191,195,200,0.3)] group cursor-pointer"
              >
                <span>Proceed to Private Checkout</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Link>

              <p className="text-[10px] text-center text-white/40">
                Encrypted 256-Bit SSL Checkout • Place Vendôme Vault Guarantee
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

