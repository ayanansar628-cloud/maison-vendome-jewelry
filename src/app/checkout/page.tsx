"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Sparkles,
  ShieldCheck,
  Truck,
  CreditCard,
  Gift,
  CheckCircle2,
  Lock,
  ArrowRight,
  ChevronLeft,
  Building2,
} from "lucide-react";
import { Header } from "@/components/navigation/Header";
import { Footer } from "@/components/navigation/Footer";
import { useCart } from "@/context/CartContext";
import { useCurrency } from "@/context/CurrencyContext";
import { ClientAddress } from "@/types";

export default function CheckoutPage() {
  const {
    items,
    subtotal,
    discount,
    shipping,
    total,
    clearCart,
    isGiftWrapped,
    giftMessage,
  } = useCart();
  const { formatPrice } = useCurrency();

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [deliveryMethod, setDeliveryMethod] = useState<"armored" | "express" | "salon">("armored");
  const [paymentMethod, setPaymentMethod] = useState<"card" | "applepay" | "wire">("card");

  const [address, setAddress] = useState<ClientAddress>({
    fullName: "Lady Aurelia Montgomery",
    email: "aurelia.montgomery@vendome-privilege.com",
    phone: "+33 6 42 00 18 94",
    addressLine1: "12 Avenue Montaigne",
    addressLine2: "Appartement Privé",
    city: "Paris",
    postalCode: "75008",
    country: "France",
  });

  const [cardInfo, setCardInfo] = useState({
    number: "•••• •••• •••• 8842",
    holder: "LADY AURELIA MONTGOMERY",
    expiry: "09/29",
    cvv: "•••",
  });

  const [orderNumber, setOrderNumber] = useState<string>("");

  const handleCompleteOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const randomOrder = `MV-${Math.floor(100000 + Math.random() * 900000)}`;
    setOrderNumber(randomOrder);
    setStep(4);
    clearCart();
  };

  return (
    <main className="min-h-screen bg-[#050505] text-white">
      <Header />

      <div className="pt-28 pb-24 max-w-7xl mx-auto px-6 md:px-12">
        {/* Checkout Header */}
        <div className="text-center max-w-xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.3em] text-[#BFA77A] mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Place Vendôme Private Desk</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-5xl text-white">
            Private Order Acquisition
          </h1>
          <p className="text-xs text-white/50 mt-2 font-sans">
            Encrypted 256-bit bank-grade transmission direct to the Maison Vendôme Vault.
          </p>
        </div>

        {step === 4 ? (
          /* Order Confirmation Grand Screen */
          <div className="max-w-3xl mx-auto bg-[#0a0a0e] border border-[#BFA77A]/40 rounded-3xl p-8 md:p-16 text-center space-y-6 shadow-[0_25px_60px_rgba(0,0,0,0.95)]">
            <div className="w-16 h-16 rounded-full bg-[#BFA77A]/20 border border-[#BFA77A] flex items-center justify-center mx-auto text-[#DFCCA4]">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <span className="text-[11px] uppercase tracking-[0.25em] text-[#BFA77A] font-semibold block">
              Acquisition Confirmed & Vault Allocated
            </span>

            <h2 className="font-serif text-3xl sm:text-4xl text-white">
              Thank You, {address.fullName}.
            </h2>

            <p className="text-sm text-white/70 max-w-lg mx-auto font-sans leading-relaxed">
              Your high jewellery creation has been secured in the Place Vendôme vault.
              Our Master Joaillier will conduct final gemological verification before armored dispatch.
            </p>

            <div className="p-6 rounded-2xl bg-black/60 border border-white/10 text-left space-y-3 text-xs max-w-md mx-auto">
              <div className="flex justify-between border-b border-white/10 pb-2">
                <span className="text-white/50">Acquisition Dossier:</span>
                <span className="font-mono text-white font-semibold">{orderNumber}</span>
              </div>
              <div className="flex justify-between border-b border-white/10 pb-2">
                <span className="text-white/50">Delivery Protocol:</span>
                <span className="text-white">
                  {deliveryMethod === "armored"
                    ? "White Glove Armored Courier"
                    : deliveryMethod === "salon"
                    ? "Place Vendôme Private Salon Pickup"
                    : "Insured Air Courier"}
                </span>
              </div>
              <div className="flex justify-between border-b border-white/10 pb-2">
                <span className="text-white/50">Estimated Dispatch:</span>
                <span className="text-[#DFCCA4]">Within 24 Hours with Armed Escort</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/50">Total Acquisition:</span>
                <span className="font-semibold text-white">{formatPrice(total)}</span>
              </div>
            </div>

            <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/account"
                className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-[#BFA77A] hover:bg-white text-black font-semibold text-xs uppercase tracking-wider transition-colors"
              >
                View in VIP Client Portal
              </Link>
              <Link
                href="/shop"
                className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-white/10 hover:bg-white/20 text-white font-medium text-xs uppercase tracking-wider transition-colors border border-white/15"
              >
                Return to Collections
              </Link>
            </div>
          </div>
        ) : (
          /* Multi-Step Checkout */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            {/* Left Steps Form (7 cols) */}
            <div className="lg:col-span-7 bg-[#0a0a0d] border border-white/10 rounded-2xl p-6 md:p-10 space-y-8">
              {/* Step Indicators */}
              <div className="flex items-center justify-between border-b border-white/10 pb-4 text-xs">
                <button
                  onClick={() => setStep(1)}
                  className={`flex items-center gap-2 cursor-pointer ${
                    step >= 1 ? "text-[#BFA77A] font-semibold" : "text-white/40"
                  }`}
                >
                  <span className="w-5 h-5 rounded-full border border-current flex items-center justify-center text-[10px]">
                    1
                  </span>
                  <span>Client Information</span>
                </button>
                <div className="w-8 h-[1px] bg-white/15" />
                <button
                  onClick={() => setStep(2)}
                  className={`flex items-center gap-2 cursor-pointer ${
                    step >= 2 ? "text-[#BFA77A] font-semibold" : "text-white/40"
                  }`}
                >
                  <span className="w-5 h-5 rounded-full border border-current flex items-center justify-center text-[10px]">
                    2
                  </span>
                  <span>Delivery Protocol</span>
                </button>
                <div className="w-8 h-[1px] bg-white/15" />
                <button
                  onClick={() => setStep(3)}
                  className={`flex items-center gap-2 cursor-pointer ${
                    step >= 3 ? "text-[#BFA77A] font-semibold" : "text-white/40"
                  }`}
                >
                  <span className="w-5 h-5 rounded-full border border-current flex items-center justify-center text-[10px]">
                    3
                  </span>
                  <span>Privilege Payment</span>
                </button>
              </div>

              {/* Step 1: Client Address */}
              {step === 1 && (
                <div className="space-y-4 text-xs">
                  <h3 className="font-serif text-xl text-white">Client & Residence Address</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-white/60 mb-1 text-[11px] uppercase tracking-wider">
                        Full Name & Title
                      </label>
                      <input
                        type="text"
                        value={address.fullName}
                        onChange={(e) => setAddress({ ...address, fullName: e.target.value })}
                        className="w-full bg-[#121217] border border-white/15 rounded-lg px-3.5 py-2.5 text-white focus:border-[#BFA77A] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-white/60 mb-1 text-[11px] uppercase tracking-wider">
                        Confidential Email
                      </label>
                      <input
                        type="email"
                        value={address.email}
                        onChange={(e) => setAddress({ ...address, email: e.target.value })}
                        className="w-full bg-[#121217] border border-white/15 rounded-lg px-3.5 py-2.5 text-white focus:border-[#BFA77A] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-white/60 mb-1 text-[11px] uppercase tracking-wider">
                        Private Telephone
                      </label>
                      <input
                        type="tel"
                        value={address.phone}
                        onChange={(e) => setAddress({ ...address, phone: e.target.value })}
                        className="w-full bg-[#121217] border border-white/15 rounded-lg px-3.5 py-2.5 text-white focus:border-[#BFA77A] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-white/60 mb-1 text-[11px] uppercase tracking-wider">
                        Country
                      </label>
                      <input
                        type="text"
                        value={address.country}
                        onChange={(e) => setAddress({ ...address, country: e.target.value })}
                        className="w-full bg-[#121217] border border-white/15 rounded-lg px-3.5 py-2.5 text-white focus:border-[#BFA77A] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-white/60 mb-1 text-[11px] uppercase tracking-wider">
                      Address
                    </label>
                    <input
                      type="text"
                      value={address.addressLine1}
                      onChange={(e) => setAddress({ ...address, addressLine1: e.target.value })}
                      className="w-full bg-[#121217] border border-white/15 rounded-lg px-3.5 py-2.5 text-white focus:border-[#BFA77A] focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-white/60 mb-1 text-[11px] uppercase tracking-wider">
                        City
                      </label>
                      <input
                        type="text"
                        value={address.city}
                        onChange={(e) => setAddress({ ...address, city: e.target.value })}
                        className="w-full bg-[#121217] border border-white/15 rounded-lg px-3.5 py-2.5 text-white focus:border-[#BFA77A] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-white/60 mb-1 text-[11px] uppercase tracking-wider">
                        Postal Code
                      </label>
                      <input
                        type="text"
                        value={address.postalCode}
                        onChange={(e) => setAddress({ ...address, postalCode: e.target.value })}
                        className="w-full bg-[#121217] border border-white/15 rounded-lg px-3.5 py-2.5 text-white focus:border-[#BFA77A] focus:outline-none"
                      />
                    </div>
                  </div>

                  <button
                    onClick={() => setStep(2)}
                    className="w-full mt-6 py-3.5 px-6 rounded-full bg-[#BFA77A] hover:bg-white text-black font-semibold text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-2 transition-all cursor-pointer"
                  >
                    <span>Proceed to Delivery Protocol</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* Step 2: Delivery Method */}
              {step === 2 && (
                <div className="space-y-4 text-xs">
                  <h3 className="font-serif text-xl text-white">Select Delivery Protocol</h3>

                  <div className="space-y-3">
                    <label
                      onClick={() => setDeliveryMethod("armored")}
                      className={`flex items-start gap-4 p-4 rounded-xl border cursor-pointer transition-all ${
                        deliveryMethod === "armored"
                          ? "border-[#BFA77A] bg-[#BFA77A]/10"
                          : "border-white/10 hover:border-white/20 bg-white/5"
                      }`}
                    >
                      <Truck className="w-5 h-5 text-[#BFA77A] shrink-0 mt-0.5" />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-white">
                            White Glove Armored Courier
                          </span>
                          <span className="text-[10px] text-[#BFA77A] uppercase font-mono">
                            Complimentary
                          </span>
                        </div>
                        <p className="text-white/60 text-[11px] mt-1">
                          Direct hand-delivery by licensed, insured armored carrier personnel with ID verification.
                        </p>
                      </div>
                    </label>

                    <label
                      onClick={() => setDeliveryMethod("salon")}
                      className={`flex items-start gap-4 p-4 rounded-xl border cursor-pointer transition-all ${
                        deliveryMethod === "salon"
                          ? "border-[#BFA77A] bg-[#BFA77A]/10"
                          : "border-white/10 hover:border-white/20 bg-white/5"
                      }`}
                    >
                      <Building2 className="w-5 h-5 text-[#BFA77A] shrink-0 mt-0.5" />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-white">
                            Place Vendôme Flagship Private Salon
                          </span>
                          <span className="text-[10px] text-[#BFA77A] uppercase font-mono">
                            VIP Reception
                          </span>
                        </div>
                        <p className="text-white/60 text-[11px] mt-1">
                          Personal champagne presentation at 12 Place Vendôme, Paris, hosted by our Master Joaillier.
                        </p>
                      </div>
                    </label>
                  </div>

                  <div className="flex gap-4 pt-4">
                    <button
                      onClick={() => setStep(1)}
                      className="px-6 py-3 rounded-full border border-white/20 text-white/70 hover:text-white transition-colors"
                    >
                      Back
                    </button>
                    <button
                      onClick={() => setStep(3)}
                      className="flex-1 py-3.5 px-6 rounded-full bg-[#BFA77A] hover:bg-white text-black font-semibold text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-2 transition-all cursor-pointer"
                    >
                      <span>Proceed to Payment</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* Step 3: Payment Method */}
              {step === 3 && (
                <form onSubmit={handleCompleteOrder} className="space-y-4 text-xs">
                  <h3 className="font-serif text-xl text-white">Encrypted Payment Privileges</h3>

                  <div className="grid grid-cols-3 gap-3">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("card")}
                      className={`p-3 rounded-xl border text-center transition-all ${
                        paymentMethod === "card"
                          ? "border-[#BFA77A] bg-[#BFA77A]/15 text-white"
                          : "border-white/10 text-white/60"
                      }`}
                    >
                      <CreditCard className="w-5 h-5 mx-auto mb-1 text-[#BFA77A]" />
                      <span>Card Privilege</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPaymentMethod("applepay")}
                      className={`p-3 rounded-xl border text-center transition-all ${
                        paymentMethod === "applepay"
                          ? "border-[#BFA77A] bg-[#BFA77A]/15 text-white"
                          : "border-white/10 text-white/60"
                      }`}
                    >
                      <Lock className="w-5 h-5 mx-auto mb-1 text-[#BFA77A]" />
                      <span>Apple Pay</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPaymentMethod("wire")}
                      className={`p-3 rounded-xl border text-center transition-all ${
                        paymentMethod === "wire"
                          ? "border-[#BFA77A] bg-[#BFA77A]/15 text-white"
                          : "border-white/10 text-white/60"
                      }`}
                    >
                      <Building2 className="w-5 h-5 mx-auto mb-1 text-[#BFA77A]" />
                      <span>Vault Wire</span>
                    </button>
                  </div>

                  {paymentMethod === "card" && (
                    <div className="space-y-3 pt-2">
                      <div>
                        <label className="block text-white/60 mb-1 text-[11px] uppercase tracking-wider">
                          Cardholder Name
                        </label>
                        <input
                          type="text"
                          value={cardInfo.holder}
                          onChange={(e) => setCardInfo({ ...cardInfo, holder: e.target.value })}
                          className="w-full bg-[#121217] border border-white/15 rounded-lg px-3.5 py-2.5 text-white font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-white/60 mb-1 text-[11px] uppercase tracking-wider">
                          Card Number
                        </label>
                        <input
                          type="text"
                          value={cardInfo.number}
                          onChange={(e) => setCardInfo({ ...cardInfo, number: e.target.value })}
                          className="w-full bg-[#121217] border border-white/15 rounded-lg px-3.5 py-2.5 text-white font-mono"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-white/60 mb-1 text-[11px] uppercase tracking-wider">
                            Expires
                          </label>
                          <input
                            type="text"
                            value={cardInfo.expiry}
                            onChange={(e) => setCardInfo({ ...cardInfo, expiry: e.target.value })}
                            className="w-full bg-[#121217] border border-white/15 rounded-lg px-3.5 py-2.5 text-white font-mono"
                          />
                        </div>
                        <div>
                          <label className="block text-white/60 mb-1 text-[11px] uppercase tracking-wider">
                            Security CVV
                          </label>
                          <input
                            type="password"
                            value={cardInfo.cvv}
                            onChange={(e) => setCardInfo({ ...cardInfo, cvv: e.target.value })}
                            className="w-full bg-[#121217] border border-white/15 rounded-lg px-3.5 py-2.5 text-white font-mono"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {paymentMethod === "wire" && (
                    <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-2 text-xs">
                      <p className="text-[#DFCCA4] font-medium">Place Vendôme Banque Privée</p>
                      <p className="text-white/60">
                        IBAN: FR76 3000 4000 1200 0018 9400 12
                      </p>
                      <p className="text-white/60">SWIFT / BIC: VENDOMEFRPP</p>
                      <p className="text-[11px] text-white/40">
                        Creation will be released from the vault upon receipt of funds confirmation.
                      </p>
                    </div>
                  )}

                  <div className="flex gap-4 pt-4">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="px-6 py-3 rounded-full border border-white/20 text-white/70 hover:text-white transition-colors"
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      className="flex-1 py-4 px-6 rounded-full bg-[#BFA77A] hover:bg-white text-black font-semibold text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-2 transition-all cursor-pointer shadow-[0_4px_25px_rgba(191,167,122,0.4)]"
                    >
                      <Lock className="w-4 h-4" />
                      <span>Authorize Acquisition ({formatPrice(total)})</span>
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* Right Summary Panel (5 cols) */}
            <div className="lg:col-span-5 bg-[#0a0a0d] border border-white/10 rounded-2xl p-6 md:p-8 space-y-6">
              <h3 className="font-serif text-xl text-white border-b border-white/10 pb-4">
                Acquisition Summary
              </h3>

              {/* Items List */}
              <div className="space-y-4 max-h-80 overflow-y-auto pr-2 scrollbar-none">
                {items.map((item) => (
                  <div
                    key={`${item.product.id}-${item.selectedSize}`}
                    className="flex gap-3 text-xs"
                  >
                    <div className="relative w-16 h-16 shrink-0 rounded-lg overflow-hidden bg-black border border-white/10">
                      <Image
                        src={item.product.primaryImage}
                        alt={item.product.name}
                        fill
                        className="object-cover"
                        sizes="64px"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-serif text-sm text-white truncate">
                        {item.product.name}
                      </h4>
                      <p className="text-white/50 text-[11px]">
                        Qty: {item.quantity} • {item.selectedSize || item.product.metal}
                      </p>
                      <p className="text-[#DFCCA4] font-medium mt-1">
                        {formatPrice(item.product.price * item.quantity)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Gift Inscription Note if present */}
              {isGiftWrapped && giftMessage && (
                <div className="p-3 rounded-lg bg-white/5 border border-white/10 text-xs">
                  <div className="flex items-center gap-1.5 text-[#BFA77A] font-semibold mb-1">
                    <Gift className="w-3.5 h-3.5" />
                    <span>Inscribed Calligraphy Note:</span>
                  </div>
                  <p className="italic text-white/70">&ldquo;{giftMessage}&rdquo;</p>
                </div>
              )}

              {/* Price Breakdown */}
              <div className="space-y-2 pt-4 border-t border-white/10 text-xs">
                <div className="flex justify-between text-white/60">
                  <span>Subtotal</span>
                  <span className="text-white font-medium">{formatPrice(subtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-400">
                    <span>VIP Privilege</span>
                    <span>-{formatPrice(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-white/60">
                  <span>Armored Courier & Insurance</span>
                  <span className="text-[#BFA77A] uppercase text-[10px] tracking-wider font-semibold">
                    Complimentary
                  </span>
                </div>
                <div className="flex justify-between text-lg font-serif text-white pt-2 border-t border-white/10">
                  <span>Total</span>
                  <span className="text-[#DFCCA4] font-medium">{formatPrice(total)}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <Footer />
    </main>
  );
}

