"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  Truck,
  CheckCircle2,
  Lock,
  ArrowRight,
  ChevronLeft,
  Banknote,
  CreditCard,
  MapPin,
  Phone,
  Mail,
  User,
  ShoppingBag,
  Eye,
  EyeOff,
  AlertCircle,
  Zap,
} from "lucide-react";
import { Header } from "@/components/navigation/Header";
import { Footer } from "@/components/navigation/Footer";
import { useCart } from "@/context/CartContext";
import { useCurrency } from "@/context/CurrencyContext";
import { Customer, CustomerAddress } from "@/lib/db";
import { loadRazorpayScript } from "@/lib/razorpay-client";

export default function CheckoutPage() {
  const router = useRouter();
  const {
    items,
    subtotal,
    discount,
    total,
    promoCode,
    applyPromoCode,
    removePromoCode,
    clearCart,
    isGiftWrapped,
    giftMessage,
    publicPromos,
  } = useCart();
  const [checkoutPromoInput, setCheckoutPromoInput] = useState("");
  const [checkoutPromoFeedback, setCheckoutPromoFeedback] = useState<{
    success: boolean;
    message: string;
  } | null>(null);
  const [isApplyingPromo, setIsApplyingPromo] = useState(false);

  const handleApplyCheckoutPromo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkoutPromoInput.trim() || isApplyingPromo) return;
    setIsApplyingPromo(true);
    const res = await applyPromoCode(checkoutPromoInput);
    setCheckoutPromoFeedback(res);
    setIsApplyingPromo(false);
  };
  const { formatPrice } = useCurrency();

  // Authentication & Profile auto-population
  const [currentUser, setCurrentUser] = useState<Customer | null>(null);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);

  // Form Fields
  const [formData, setFormData] = useState({
    fullName: "",
    mobile: "",
    email: "",
    password: "",
    confirmPassword: "",
    pinCode: "",
    fullAddress: "",
    district: "",
    state: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [paymentStepLabel, setPaymentStepLabel] = useState("");
  const [paymentOption, setPaymentOption] = useState<"RAZORPAY" | "PARTIAL_COD" | "COD">("RAZORPAY");

  // Exact INR calculations (matches server /api/razorpay/create-order & /api/orders)
  const DELIVERY_FEE_INR = 99;
  const DELIVERY_FEE_USD = Number((DELIVERY_FEE_INR / 86.5).toFixed(4));
  const subtotalINR = Math.round(subtotal * 86.5);
  const discountINR = Math.round(discount * 86.5);
  const afterDiscountINR = Math.max(0, subtotalINR - discountINR);
  const totalINR = afterDiscountINR + DELIVERY_FEE_INR;
  const partialBalanceINR = Math.max(0, totalINR - 99);

  // Preload Razorpay Checkout SDK instantly on mount for zero-delay opening
  useEffect(() => {
    void loadRazorpayScript();
  }, []);

  // Automatic PIN code detection state (India)
  const [isFetchingPin, setIsFetchingPin] = useState(false);
  const [pinStatusMessage, setPinStatusMessage] = useState<{
    type: "success" | "error" | "info";
    text: string;
  } | null>(null);

  const handlePinCodeChange = async (value: string) => {
    const cleanPin = value.replace(/\D/g, "").slice(0, 6);
    setFormData((prev) => ({ ...prev, pinCode: cleanPin }));

    // Reset status when modifying
    setPinStatusMessage(null);
    setFieldErrors((prev) => {
      const copy = { ...prev };
      delete copy.pinCode;
      return copy;
    });

    // Only fetch when all 6 digits are entered
    if (cleanPin.length === 6) {
      if (!/^[1-9]\d{5}$/.test(cleanPin)) {
        setFieldErrors((prev) => ({
          ...prev,
          pinCode: "Invalid Indian PIN code (cannot start with 0).",
        }));
        setPinStatusMessage({
          type: "error",
          text: "Invalid Indian PIN code (cannot start with 0).",
        });
        return;
      }

      setIsFetchingPin(true);
      try {
        const res = await fetch(`/api/pincode/${cleanPin}`);
        const data = await res.json();
        setIsFetchingPin(false);

        if (res.ok && data.district && data.state) {
          setFormData((prev) => ({
            ...prev,
            district: data.district,
            state: data.state,
          }));
          setPinStatusMessage({
            type: "success",
            text: `Auto-detected: ${data.district}, ${data.state}`,
          });
          setFieldErrors((prev) => {
            const copy = { ...prev };
            delete copy.district;
            delete copy.state;
            return copy;
          });
        } else {
          setPinStatusMessage({
            type: "error",
            text: data.error || "PIN code not found. You can enter District and State manually.",
          });
        }
      } catch {
        setIsFetchingPin(false);
        setPinStatusMessage({
          type: "error",
          text: "Could not auto-fetch PIN details. Please enter District and State manually.",
        });
      }
    }
  };

  // Existing account password prompt modal state
  const [isExistingAccountModalOpen, setIsExistingAccountModalOpen] = useState(false);
  const [existingAccountPassword, setExistingAccountPassword] = useState("");
  const [existingAccountError, setExistingAccountError] = useState("");
  const [isAuthenticatingExisting, setIsAuthenticatingExisting] = useState(false);

  // Fetch Session to auto-populate if customer is already logged in
  useEffect(() => {
    const checkSession = async () => {
      try {
        const res = await fetch("/api/auth/me");
        const data = await res.json();
        if (res.ok && data.authenticated && data.customer) {
          setCurrentUser(data.customer);

          const savedAddr: CustomerAddress | undefined = (data.addresses || [])[0];
          setFormData((prev) => ({
            ...prev,
            fullName: data.customer.fullName || prev.fullName,
            email: data.customer.email || prev.email,
            mobile: data.customer.mobile || prev.mobile,
            pinCode: savedAddr?.pinCode || prev.pinCode,
            fullAddress: savedAddr?.fullAddress || prev.fullAddress,
            district: savedAddr?.district || prev.district,
            state: savedAddr?.state || prev.state,
          }));
        }
      } catch {
        // Guest user
      } finally {
        setIsLoadingAuth(false);
      }
    };

    checkSession();
  }, []);

  // Validation according to strict requirements
  const validateForm = () => {
    const errors: Record<string, string> = {};

    // 1. Full Name
    if (!formData.fullName.trim() || formData.fullName.trim().length < 2) {
      errors.fullName = "Full name cannot be empty (minimum 2 characters).";
    }

    // 2. Mobile (10-digit Indian mobile starting with 6,7,8,9)
    const cleanMobile = formData.mobile.replace(/\D/g, "");
    if (!cleanMobile || cleanMobile.length !== 10 || !/^[6-9]\d{9}$/.test(cleanMobile)) {
      errors.mobile = "Please enter a valid 10-digit Indian mobile number (e.g. 9876543210).";
    }

    // 3. Email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim() || !emailRegex.test(formData.email.trim())) {
      errors.email = "Please enter a valid email address.";
    }

    // 4 & 5. Password & Confirm Password (only mandatory if customer not logged in)
    if (!currentUser) {
      if (!formData.password || formData.password.length < 6) {
        errors.password = "Password must be at least 6 characters in length.";
      }
      if (formData.password !== formData.confirmPassword) {
        errors.confirmPassword = "Passwords do not match. Please verify your passphrase.";
      }
    }

    // 6. PIN Code (6-digit Indian PIN)
    const cleanPin = formData.pinCode.replace(/\D/g, "");
    if (!cleanPin || cleanPin.length !== 6 || !/^[1-9]\d{5}$/.test(cleanPin)) {
      errors.pinCode = "Please enter a valid 6-digit Indian PIN code.";
    }

    // 7. Full Address
    if (!formData.fullAddress.trim() || formData.fullAddress.trim().length < 5) {
      errors.fullAddress = "Full delivery address is required (building, street, landmark).";
    }

    // 8. District
    if (!formData.district.trim() || formData.district.trim().length < 2) {
      errors.district = "District is required.";
    }

    // 9. State
    if (!formData.state.trim() || formData.state.trim().length < 2) {
      errors.state = "State is required.";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Handle Order Placement (Instant Razorpay / Partial COD / Full COD)
  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError("");

    if (items.length === 0) {
      setServerError("Your shopping bag is empty. Please add a creation before checkout.");
      return;
    }

    if (!validateForm()) {
      return;
    }

    // Double-click protection lock
    if (isSubmitting) return;
    setIsSubmitting(true);

    const basePayload = {
      items: items.map((it) => ({
        productId: it.product.id,
        slug: it.product.slug,
        name: it.product.name,
        quantity: it.quantity,
        selectedSize: it.selectedSize,
        selectedMetal: it.selectedMetal,
      })),
      fullName: formData.fullName.trim(),
      email: formData.email.trim().toLowerCase(),
      mobile: formData.mobile.replace(/\D/g, ""),
      password: formData.password,
      confirmPassword: formData.confirmPassword,
      fullAddress: formData.fullAddress.trim(),
      district: formData.district.trim(),
      state: formData.state.trim(),
      pinCode: formData.pinCode.replace(/\D/g, ""),
      giftWrap: isGiftWrapped,
      giftMessage: giftMessage,
      promoCode: promoCode || undefined,
    };

    try {
      // FULL COD FLOW
      if (paymentOption === "COD") {
        setPaymentStepLabel("Confirming Order...");
        const res = await fetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...basePayload, paymentMethod: "COD" }),
        });

        const data = await res.json();

        if (!res.ok) {
          setIsSubmitting(false);
          setPaymentStepLabel("");
          if (data.code === "EXISTING_ACCOUNT_REQUIRES_LOGIN" || data.code === "INVALID_PASSWORD") {
            setIsExistingAccountModalOpen(true);
            setExistingAccountError(data.error);
          } else {
            setServerError(data.error || "Failed to place order. Please review your information.");
          }
          return;
        }

        clearCart();
        router.push(`/order-success/${encodeURIComponent(data.order.id)}`);
        return;
      }

      // RAZORPAY / PARTIAL COD FLOW (Run SDK check + Create Order IN PARALLEL for instant speed!)
      setPaymentStepLabel("Opening Razorpay...");
      const [sdkReady, orderRes] = await Promise.all([
        loadRazorpayScript(),
        fetch("/api/razorpay/create-order", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...basePayload, paymentOption }),
        }),
      ]);

      const orderData = await orderRes.json();

      if (!orderRes.ok) {
        setIsSubmitting(false);
        setPaymentStepLabel("");
        if (
          orderData.code === "EXISTING_ACCOUNT_REQUIRES_LOGIN" ||
          orderData.code === "INVALID_PASSWORD"
        ) {
          setIsExistingAccountModalOpen(true);
          setExistingAccountError(orderData.error);
        } else {
          setServerError(
            orderData.error || "Unable to open Razorpay right now. Please try again or use COD."
          );
        }
        return;
      }

      if (!sdkReady || !window.Razorpay) {
        setIsSubmitting(false);
        setPaymentStepLabel("");
        setServerError(
          "Could not load Razorpay checkout. Please check your internet connection or select Cash on Delivery."
        );
        return;
      }

      const rzp = new window.Razorpay({
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency || "INR",
        name: "BRUIN",
        description: orderData.description || "BRUIN Jewellery Order",
        image: "https://bruin.co.in/images/bruin-logo.png",
        order_id: orderData.razorpayOrderId,
        prefill: {
          name: orderData.prefill?.name || basePayload.fullName,
          email: orderData.prefill?.email || basePayload.email,
          contact: orderData.prefill?.contact || basePayload.mobile,
        },
        notes: {
          brand: "BRUIN",
          payment_option: paymentOption,
          total_inr: String(orderData.totalINR),
        },
        theme: {
          color: "#0A0A0D",
          backdrop_color: "rgba(0,0,0,0.8)",
        },
        retry: {
          enabled: true,
          max_count: 3,
        },
        modal: {
          escape: true,
          confirm_close: true,
          ondismiss: () => {
            setIsSubmitting(false);
            setPaymentStepLabel("");
          },
        },
        handler: async (response) => {
          setPaymentStepLabel("Verifying Payment...");
          try {
            const verifyRes = await fetch("/api/orders", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                ...basePayload,
                paymentMethod: paymentOption,
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              }),
            });

            const verifyData = await verifyRes.json();
            if (!verifyRes.ok) {
              setIsSubmitting(false);
              setPaymentStepLabel("");
              setServerError(
                `${verifyData.error || "Payment verification failed."} Payment ID: ${response.razorpay_payment_id}. Contact +91 8829015069 if amount was deducted.`
              );
              return;
            }

            clearCart();
            router.push(`/order-success/${encodeURIComponent(verifyData.order.id)}`);
          } catch {
            setIsSubmitting(false);
            setPaymentStepLabel("");
            setServerError(
              `Network issue confirming your order. Your Payment ID is ${response.razorpay_payment_id}. Please contact +91 8829015069.`
            );
          }
        },
      });

      rzp.on("payment.failed", (resp: any) => {
        setIsSubmitting(false);
        setPaymentStepLabel("");
        setServerError(
          resp?.error?.description ||
            "Payment failed or was declined. Please try again with UPI, Card, or COD."
        );
      });

      rzp.open();
    } catch {
      setIsSubmitting(false);
      setPaymentStepLabel("");
      setServerError("Network error processing your order. Please try again.");
    }
  };

  // Handle Existing Account Quick Sign-in during checkout
  const handleExistingAccountLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsAuthenticatingExisting(true);
    setExistingAccountError("");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: formData.email.trim(),
          password: existingAccountPassword,
        }),
      });

      const data = await res.json();
      setIsAuthenticatingExisting(false);

      if (!res.ok) {
        setExistingAccountError(data.error || "Password incorrect.");
        return;
      }

      // Customer authenticated: close modal and update state
      setCurrentUser(data.customer);
      setIsExistingAccountModalOpen(false);
      setFormData((prev) => ({
        ...prev,
        fullName: data.customer.fullName || prev.fullName,
        mobile: data.customer.mobile || prev.mobile,
      }));

      // Re-trigger place order now that customer is authenticated
      setTimeout(() => {
        const fakeEvent = { preventDefault: () => {} } as React.FormEvent;
        handlePlaceOrder(fakeEvent);
      }, 100);
    } catch {
      setIsAuthenticatingExisting(false);
      setExistingAccountError("Network error during login.");
    }
  };

  return (
    <main className="min-h-screen bg-[#000000] text-white">
      <Header />

      <div className="pt-28 pb-24 max-w-7xl mx-auto px-4 sm:px-6 md:px-12">
        {/* Checkout Header */}
        <div className="text-center max-w-xl mx-auto mb-10">
          <div className="inline-flex items-center text-[10px] uppercase tracking-[0.3em] text-[#BFC3C8] mb-2">
            <span>BRUIN Secure Checkout</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-5xl text-white font-light">
            Complete Your Order
          </h1>
          <p className="text-xs text-white/50 mt-2 font-sans">
            Fast tracked delivery across India • Delivery charge ₹99.
          </p>
        </div>

        {serverError && (
          <div className="max-w-4xl mx-auto mb-6 p-4 rounded-2xl bg-red-950/40 border border-red-500/40 text-red-200 text-xs flex items-center gap-3">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
            <span>{serverError}</span>
          </div>
        )}

        {items.length === 0 ? (
          <div className="max-w-md mx-auto text-center py-20 p-8 rounded-3xl bg-[#0a0a0d] border border-white/10 space-y-4">
            <ShoppingBag className="w-12 h-12 text-white/30 mx-auto" />
            <h2 className="font-serif text-2xl text-white">Your Shopping Bag is Empty</h2>
            <p className="text-xs text-white/50">
              Please add at least one high jewellery piece to proceed to checkout.
            </p>
            <Link
              href="/shop"
              className="inline-block px-8 py-3 rounded-full bg-white text-black font-semibold text-xs uppercase tracking-wider"
            >
              Explore Collection
            </Link>
          </div>
        ) : (
          <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* LEFT COLUMN: Customer Information & Delivery Address (8 Cols) */}
            <div className="lg:col-span-7 space-y-8">
              {/* Authenticated Banner or Registration Notice */}
              {currentUser ? (
                <div className="p-4 sm:p-5 rounded-2xl bg-white/5 border border-white/15 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-white text-black flex items-center justify-center font-bold text-sm">
                      {currentUser.fullName.charAt(0)}
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-white">
                        Logged in as {currentUser.fullName}
                      </p>
                      <p className="text-[11px] text-white/50 font-mono">{currentUser.email}</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-400 border border-emerald-500/30 px-2.5 py-1 rounded-full">
                    Verified Account
                  </span>
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-[#0e0e14] border border-white/10 flex items-center justify-between text-xs text-white/70">
                  <span>Already have a BRUIN account?</span>
                  <Link
                    href="/login?redirect=/checkout"
                    className="text-white hover:text-[#BFC3C8] font-semibold underline"
                  >
                    Sign In
                  </Link>
                </div>
              )}

              {/* 1. PERSONAL DETAILS */}
              <div className="p-6 sm:p-8 rounded-3xl bg-[#0a0a0e] border border-white/15 shadow-xl space-y-5">
                <h2 className="font-serif text-xl sm:text-2xl text-white flex items-center gap-2">
                  <User className="w-4 h-4 text-[#BFC3C8]" />
                  <span>1. Personal & Contact Details</span>
                </h2>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#BFC3C8] mb-1.5 font-mono">
                    Full Legal Name *
                  </label>
                  <input
                    type="text"
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    placeholder="e.g. Lady Aurelia Montgomery"
                    className={`w-full bg-[#121217] border rounded-xl px-4 py-2.5 text-sm text-white placeholder-white/25 focus:outline-none transition-colors ${
                      fieldErrors.fullName ? "border-red-500" : "border-white/15 focus:border-white"
                    }`}
                  />
                  {fieldErrors.fullName && (
                    <p className="text-[11px] text-red-400 mt-1">{fieldErrors.fullName}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-[#BFC3C8] mb-1.5 font-mono">
                      Mobile Number (India) *
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40 text-xs font-mono">
                        +91
                      </span>
                      <input
                        type="tel"
                        inputMode="tel"
                        maxLength={10}
                        value={formData.mobile}
                        onChange={(e) =>
                          setFormData({ ...formData, mobile: e.target.value.replace(/\D/g, "") })
                        }
                        placeholder="9876543210"
                        className={`w-full bg-[#121217] border rounded-xl pl-12 pr-4 py-2.5 text-sm text-white placeholder-white/25 focus:outline-none font-mono ${
                          fieldErrors.mobile ? "border-red-500" : "border-white/15 focus:border-white"
                        }`}
                      />
                    </div>
                    {fieldErrors.mobile && (
                      <p className="text-[11px] text-red-400 mt-1">{fieldErrors.mobile}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-[#BFC3C8] mb-1.5 font-mono">
                      Email Address (Permanent ID) *
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      disabled={Boolean(currentUser)}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="client@vendome.com"
                      className={`w-full bg-[#121217] border rounded-xl px-4 py-2.5 text-sm text-white placeholder-white/25 focus:outline-none ${
                        currentUser ? "opacity-60 cursor-not-allowed" : ""
                      } ${fieldErrors.email ? "border-red-500" : "border-white/15 focus:border-white"}`}
                    />
                    {fieldErrors.email && (
                      <p className="text-[11px] text-red-400 mt-1">{fieldErrors.email}</p>
                    )}
                  </div>
                </div>

                {/* Password Fields for New Customer Account Creation */}
                {!currentUser && (
                  <div className="pt-2 border-t border-white/10 space-y-4">
                    <p className="text-xs text-white/60 font-sans">
                      Establish a passphrase to register your client account and track your order:
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[11px] uppercase tracking-wider text-[#BFC3C8] mb-1.5 font-mono">
                          Password *
                        </label>
                        <div className="relative">
                          <input
                            type={showPassword ? "text" : "password"}
                            value={formData.password}
                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            placeholder="Minimum 6 characters"
                            className={`w-full bg-[#121217] border rounded-xl pl-4 pr-10 py-2.5 text-sm text-white placeholder-white/25 focus:outline-none ${
                              fieldErrors.password
                                ? "border-red-500"
                                : "border-white/15 focus:border-white"
                            }`}
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white"
                          >
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                        {fieldErrors.password && (
                          <p className="text-[11px] text-red-400 mt-1">{fieldErrors.password}</p>
                        )}
                      </div>

                      <div>
                        <label className="block text-[11px] uppercase tracking-wider text-[#BFC3C8] mb-1.5 font-mono">
                          Confirm Password *
                        </label>
                        <input
                          type={showPassword ? "text" : "password"}
                          value={formData.confirmPassword}
                          onChange={(e) =>
                            setFormData({ ...formData, confirmPassword: e.target.value })
                          }
                          placeholder="Repeat password"
                          className={`w-full bg-[#121217] border rounded-xl px-4 py-2.5 text-sm text-white placeholder-white/25 focus:outline-none ${
                            fieldErrors.confirmPassword
                              ? "border-red-500"
                              : "border-white/15 focus:border-white"
                          }`}
                        />
                        {fieldErrors.confirmPassword && (
                          <p className="text-[11px] text-red-400 mt-1">{fieldErrors.confirmPassword}</p>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* 2. DELIVERY ADDRESS */}
              <div className="p-6 sm:p-8 rounded-3xl bg-[#0a0a0e] border border-white/15 shadow-xl space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <h2 className="font-serif text-xl sm:text-2xl text-white flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-[#BFC3C8]" />
                    <span>2. Delivery Address</span>
                  </h2>
                  <span className="text-[10px] font-mono text-[#BFC3C8] uppercase tracking-wider flex items-center">
                    <span>Auto PIN Code Detection</span>
                  </span>
                </div>

                {/* PIN Code Field with Automatic Detection & Indicator */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-[11px] uppercase tracking-wider text-[#BFC3C8] font-mono flex items-center gap-1.5">
                      <span>PIN Code (6 Digits) *</span>
                    </label>
                    {isFetchingPin && (
                      <span className="text-[10px] font-mono text-white/70 flex items-center gap-1.5 animate-pulse">
                        <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>Detecting District & State...</span>
                      </span>
                    )}
                  </div>
                  <div className="relative">
                    <input
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      maxLength={6}
                      value={formData.pinCode}
                      onChange={(e) => handlePinCodeChange(e.target.value)}
                      placeholder="e.g. 110001 or 400053"
                      className={`w-full bg-[#121217] border rounded-xl pl-4 pr-12 py-2.5 text-sm text-white font-mono placeholder-white/25 focus:outline-none transition-colors ${
                        fieldErrors.pinCode
                          ? "border-red-500"
                          : pinStatusMessage?.type === "success"
                          ? "border-emerald-500/80 bg-[#121614]"
                          : "border-white/15 focus:border-white"
                      }`}
                    />
                    <div className="absolute right-3.5 top-1/2 -translate-y-1/2">
                      {isFetchingPin ? (
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      ) : pinStatusMessage?.type === "success" ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <span className="text-[10px] font-mono text-white/30">IN</span>
                      )}
                    </div>
                  </div>
                  {fieldErrors.pinCode && (
                    <p className="text-[11px] text-red-400 mt-1">{fieldErrors.pinCode}</p>
                  )}
                  {pinStatusMessage && !fieldErrors.pinCode && (
                    <p
                      className={`text-[11px] mt-1 font-mono flex items-center gap-1 ${
                        pinStatusMessage.type === "success" ? "text-emerald-400" : "text-amber-400"
                      }`}
                    >
                      {pinStatusMessage.type === "success" && (
                        <CheckCircle2 className="w-3 h-3 inline" />
                      )}
                      <span>{pinStatusMessage.text}</span>
                    </p>
                  )}
                </div>

                {/* Full Address / House No. / Street / Area */}
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#BFC3C8] mb-1.5 font-mono">
                    Full Address / House No. / Street / Area *
                  </label>
                  <textarea
                    rows={3}
                    value={formData.fullAddress}
                    onChange={(e) => setFormData({ ...formData, fullAddress: e.target.value })}
                    placeholder="e.g. Flat 802, Oberoi Sky Heights, Lokhandwala Complex, Andheri West"
                    className={`w-full bg-[#121217] border rounded-xl p-3 text-sm text-white placeholder-white/25 focus:outline-none transition-colors ${
                      fieldErrors.fullAddress ? "border-red-500" : "border-white/15 focus:border-white"
                    }`}
                  />
                  {fieldErrors.fullAddress && (
                    <p className="text-[11px] text-red-400 mt-1">{fieldErrors.fullAddress}</p>
                  )}
                </div>

                {/* District and State (Auto-populated from PIN code, user editable) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-[#BFC3C8] mb-1.5 font-mono">
                      District *
                    </label>
                    <input
                      type="text"
                      value={formData.district}
                      onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                      placeholder="e.g. Mumbai Suburban"
                      className={`w-full bg-[#121217] border rounded-xl px-4 py-2.5 text-sm text-white placeholder-white/25 focus:outline-none transition-colors ${
                        fieldErrors.district ? "border-red-500" : "border-white/15 focus:border-white"
                      }`}
                    />
                    {fieldErrors.district && (
                      <p className="text-[11px] text-red-400 mt-1">{fieldErrors.district}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-[#BFC3C8] mb-1.5 font-mono">
                      State *
                    </label>
                    <input
                      type="text"
                      value={formData.state}
                      onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                      placeholder="e.g. Maharashtra"
                      className={`w-full bg-[#121217] border rounded-xl px-4 py-2.5 text-sm text-white placeholder-white/25 focus:outline-none transition-colors ${
                        fieldErrors.state ? "border-red-500" : "border-white/15 focus:border-white"
                      }`}
                    />
                    {fieldErrors.state && (
                      <p className="text-[11px] text-red-400 mt-1">{fieldErrors.state}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* 3. PAYMENT METHOD: RAZORPAY / PARTIAL COD / FULL COD */}
              <div className="p-6 sm:p-8 rounded-3xl bg-[#0a0a0e] border border-white/15 shadow-xl space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-serif text-xl sm:text-2xl text-white flex items-center gap-2">
                    <CreditCard className="w-5 h-5 text-white" />
                    <span>3. Payment Method</span>
                  </h2>
                  <span className="px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-[10px] font-mono uppercase tracking-wider flex items-center gap-1">
                    <Zap className="w-3 h-3" />
                    <span>Secured by Razorpay</span>
                  </span>
                </div>

                <div className="space-y-3">
                  {/* Option 1: Pay Online via Razorpay (Default / Fastest) */}
                  <button
                    type="button"
                    onClick={() => setPaymentOption("RAZORPAY")}
                    className={`w-full text-left p-4 sm:p-5 rounded-2xl border-2 transition-all flex items-start gap-3.5 cursor-pointer ${
                      paymentOption === "RAZORPAY"
                        ? "bg-white/10 border-white shadow-[0_0_25px_rgba(255,255,255,0.12)]"
                        : "bg-white/[0.03] border-white/15 hover:border-white/35"
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5 ${
                        paymentOption === "RAZORPAY" ? "border-white" : "border-white/40"
                      }`}
                    >
                      {paymentOption === "RAZORPAY" && (
                        <div className="w-2.5 h-2.5 rounded-full bg-white" />
                      )}
                    </div>
                    <div className="flex-1 space-y-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-serif text-base text-white font-medium">
                          Pay Online (UPI, Card, Netbanking, Wallet)
                        </p>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[9px] font-mono uppercase tracking-wider">
                          Instant • Razorpay
                        </span>
                      </div>
                      <p className="text-xs text-white/70 leading-relaxed font-sans">
                        Pay <strong className="text-white font-mono">₹{totalINR.toLocaleString("en-IN")}</strong> securely right now via GPay, PhonePe, Paytm, Credit/Debit Card, or Netbanking. Priority dispatch.
                      </p>
                    </div>
                  </button>

                  {/* Option 2: Partially COD (₹99 Advance via Razorpay) */}
                  <button
                    type="button"
                    onClick={() => setPaymentOption("PARTIAL_COD")}
                    className={`w-full text-left p-4 sm:p-5 rounded-2xl border-2 transition-all flex items-start gap-3.5 cursor-pointer ${
                      paymentOption === "PARTIAL_COD"
                        ? "bg-white/10 border-white shadow-[0_0_25px_rgba(255,255,255,0.12)]"
                        : "bg-white/[0.03] border-white/15 hover:border-white/35"
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5 ${
                        paymentOption === "PARTIAL_COD" ? "border-white" : "border-white/40"
                      }`}
                    >
                      {paymentOption === "PARTIAL_COD" && (
                        <div className="w-2.5 h-2.5 rounded-full bg-white" />
                      )}
                    </div>
                    <div className="flex-1 space-y-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-serif text-base text-white font-medium">
                          Partially COD (Pay ₹99 Now via Razorpay)
                        </p>
                        <span className="px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-300 text-[9px] font-mono uppercase tracking-wider">
                          Popular
                        </span>
                      </div>
                      <p className="text-xs text-white/70 leading-relaxed font-sans">
                        Pay <strong className="text-white font-mono">₹99</strong> delivery advance now via Razorpay to confirm dispatch. Remaining{" "}
                        <strong className="text-white font-mono">₹{partialBalanceINR.toLocaleString("en-IN")}</strong> payable at delivery (Cash / UPI).
                      </p>
                    </div>
                  </button>

                  {/* Option 3: Full Cash on Delivery */}
                  <button
                    type="button"
                    onClick={() => setPaymentOption("COD")}
                    className={`w-full text-left p-4 sm:p-5 rounded-2xl border-2 transition-all flex items-start gap-3.5 cursor-pointer ${
                      paymentOption === "COD"
                        ? "bg-white/10 border-white shadow-[0_0_25px_rgba(255,255,255,0.12)]"
                        : "bg-white/[0.03] border-white/15 hover:border-white/35"
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5 ${
                        paymentOption === "COD" ? "border-white" : "border-white/40"
                      }`}
                    >
                      {paymentOption === "COD" && (
                        <div className="w-2.5 h-2.5 rounded-full bg-white" />
                      )}
                    </div>
                    <div className="flex-1 space-y-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-serif text-base text-white font-medium flex items-center gap-2">
                          <Banknote className="w-4 h-4 text-white/80" />
                          <span>Cash on Delivery (Full COD)</span>
                        </p>
                      </div>
                      <p className="text-xs text-white/70 leading-relaxed font-sans">
                        Pay full <strong className="text-white font-mono">₹{totalINR.toLocaleString("en-IN")}</strong> in cash or UPI at your doorstep upon delivery.
                      </p>
                    </div>
                  </button>
                </div>

                <div className="flex items-center gap-2 text-[11px] text-[#BFC3C8] font-mono pt-1">
                  <ShieldCheck className="w-4 h-4 text-white shrink-0" />
                  <span>Min. Order ₹199 • 100% Secure Razorpay Checkout • Pan-India Express Delivery</span>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: Order Review & PLACE ORDER Action (5 Cols) */}
            <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
              <div className="p-6 sm:p-8 rounded-3xl bg-[#0a0a0e] border border-white/15 shadow-2xl space-y-6">
                <div className="flex items-center justify-between pb-4 border-b border-white/10">
                  <h3 className="font-serif text-xl text-white">Acquisition Summary</h3>
                  <span className="text-xs font-mono text-white/50">{items.length} Piece(s)</span>
                </div>

                {/* Items Mini List */}
                <div className="space-y-4 max-h-72 overflow-y-auto pr-1 divide-y divide-white/5">
                  {items.map((it, idx) => (
                    <div key={idx} className="pt-3 first:pt-0 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="relative w-12 h-12 rounded-lg bg-black border border-white/15 overflow-hidden shrink-0">
                          <Image
                            src={it.product.primaryImage}
                            alt={it.product.name}
                            fill
                            className="object-cover"
                          />
                        </div>
                        <div>
                          <p className="font-serif text-xs sm:text-sm text-white line-clamp-1">
                            {it.product.name}
                          </p>
                          <p className="text-[10px] text-white/40 font-mono">
                            Qty: {it.quantity} {it.selectedMetal ? `• ${it.selectedMetal}` : ""}
                          </p>
                        </div>
                      </div>
                      <span className="font-mono text-xs font-bold text-white shrink-0">
                        {formatPrice(it.product.price * it.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Privilege / Promo Code on Checkout */}
                <div className="pt-4 border-t border-white/10 space-y-2">
                  {promoCode ? (
                    <div className="flex items-center justify-between p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-xs">
                      <span className="text-emerald-300 font-mono">
                        Privilege <strong className="uppercase">{promoCode}</strong> active
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          removePromoCode();
                          setCheckoutPromoFeedback(null);
                        }}
                        className="text-[11px] text-white/60 hover:text-white underline cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {publicPromos.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[10px] text-amber-300/90 uppercase tracking-wider font-medium">
                            Special Discount Available:
                          </span>
                          {publicPromos.slice(0, 3).map((offer) => (
                            <button
                              key={offer.code}
                              type="button"
                              onClick={async () => {
                                setCheckoutPromoInput(offer.code);
                                setIsApplyingPromo(true);
                                const res = await applyPromoCode(offer.code);
                                setCheckoutPromoFeedback(res);
                                setIsApplyingPromo(false);
                              }}
                              className="px-2 py-0.5 rounded-md bg-amber-400/10 hover:bg-amber-400/20 border border-amber-400/30 text-[10px] font-mono text-amber-200 cursor-pointer transition-colors"
                            >
                              {offer.code} (
                              {offer.type === "percentage"
                                ? `${offer.value}% off`
                                : `${formatPrice(offer.value)} off`}
                              )
                            </button>
                          ))}
                        </div>
                      )}
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={checkoutPromoInput}
                          onChange={(e) => setCheckoutPromoInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              void handleApplyCheckoutPromo(e);
                            }
                          }}
                          placeholder="Promo Code (Optional)"
                          className="flex-1 bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs text-white placeholder-white/40 focus:border-[#BFC3C8] focus:outline-none uppercase font-mono"
                        />
                        <button
                          type="button"
                          onClick={(e) => void handleApplyCheckoutPromo(e)}
                          disabled={isApplyingPromo}
                          className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-50 border border-white/15 text-[11px] text-white uppercase tracking-wider font-semibold transition-colors cursor-pointer"
                        >
                          {isApplyingPromo ? "..." : "Apply"}
                        </button>
                      </div>
                    </div>
                  )}
                  {checkoutPromoFeedback && (
                    <p
                      className={`text-[10px] ${
                        checkoutPromoFeedback.success ? "text-emerald-400" : "text-rose-400"
                      }`}
                    >
                      {checkoutPromoFeedback.message}
                    </p>
                  )}
                </div>

                {/* Pricing Breakdown */}
                <div className="space-y-2 pt-4 border-t border-white/10 text-xs">
                  <div className="flex justify-between text-white/60">
                    <span>Subtotal</span>
                    <span className="font-mono text-white">{formatPrice(subtotal)}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-emerald-400">
                      <span>Privilege Discount ({promoCode})</span>
                      <span className="font-mono">-{formatPrice(discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-white/60">
                    <span>Delivery Charge</span>
                    <span className="font-mono text-white">{formatPrice(DELIVERY_FEE_USD)}</span>
                  </div>
                  <div className="flex justify-between text-white/60">
                    <span>Transit Insurance</span>
                    <span className="font-mono text-emerald-400">Included</span>
                  </div>

                  <div className="pt-3 border-t border-white/10 flex items-baseline justify-between text-base font-bold text-white">
                    <span>Total Order Value</span>
                    <span className="font-mono text-lg text-white">₹{totalINR.toLocaleString("en-IN")}</span>
                  </div>
                  {paymentOption === "PARTIAL_COD" ? (
                    <div className="space-y-1 pt-1 text-[11px] font-mono">
                      <div className="flex justify-between text-sky-300">
                        <span>Pay Now (Razorpay)</span>
                        <span>₹99</span>
                      </div>
                      <div className="flex justify-between text-white/60">
                        <span>Pay on Delivery (COD)</span>
                        <span>₹{partialBalanceINR.toLocaleString("en-IN")}</span>
                      </div>
                    </div>
                  ) : paymentOption === "RAZORPAY" ? (
                    <p className="text-[10px] text-emerald-400 font-mono text-right">
                      Instant online payment via Razorpay (UPI / Card / Netbanking)
                    </p>
                  ) : (
                    <p className="text-[10px] text-white/40 font-mono text-right">
                      Payable in cash or UPI upon delivery
                    </p>
                  )}
                </div>

                {/* PLACE ORDER BUTTON (Min Order ₹199 Guard) */}
                {afterDiscountINR < 199 ? (
                  <div className="space-y-3">
                    <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-400/30 text-amber-200 text-xs text-center">
                      Minimum order value is <strong>₹199</strong> (Current: ₹{afterDiscountINR}). Please add items worth ₹{199 - afterDiscountINR} more.
                    </div>
                    <Link
                      href="/shop"
                      className="w-full py-3.5 rounded-full bg-white text-black hover:bg-[#BFC3C8] font-bold text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-2"
                    >
                      <span>Add More Items</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                ) : (
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-4 rounded-full bg-white text-black hover:bg-[#BFC3C8] font-bold text-xs uppercase tracking-[0.18em] transition-all flex items-center justify-center gap-2 shadow-[0_0_30px_rgba(255,255,255,0.4)] cursor-pointer disabled:opacity-50 hover:scale-[1.01] active:scale-[0.99]"
                  >
                    {isSubmitting ? (
                      <div className="flex items-center gap-2">
                        <div className="w-3.5 h-3.5 border-2 border-black border-t-transparent rounded-full animate-spin" />
                        <span>{paymentStepLabel || "Processing..."}</span>
                      </div>
                    ) : paymentOption === "RAZORPAY" ? (
                      <>
                        <span>Pay ₹{totalINR.toLocaleString("en-IN")} via Razorpay</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    ) : paymentOption === "PARTIAL_COD" ? (
                      <>
                        <span>Pay ₹99 Advance via Razorpay</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    ) : (
                      <>
                        <span>Place Order (₹{totalINR.toLocaleString("en-IN")} COD)</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                )}

                <div className="pt-2 flex items-center justify-center gap-2 text-[10px] font-mono text-white/40">
                  <Lock className="w-3.5 h-3.5 text-[#BFC3C8]" />
                  <span>Bank-Grade 256-Bit Encrypted Transmission</span>
                </div>
              </div>
            </div>
          </form>
        )}
      </div>

      {/* Existing Account Password Prompt Modal */}
      {isExistingAccountModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="w-full max-w-md bg-[#0c0c10] border border-white/20 rounded-3xl p-6 sm:p-8 shadow-[0_30px_90px_rgba(0,0,0,0.95)] space-y-5 animate-in fade-in duration-200">
            <div className="text-center">
              <div className="w-12 h-12 rounded-full bg-white/10 border border-white/20 flex items-center justify-center mx-auto text-white mb-3">
                <Lock className="w-6 h-6 text-[#BFC3C8]" />
              </div>
              <h3 className="font-serif text-xl text-white">Client Account Detected</h3>
              <p className="text-xs text-white/60 mt-1 font-sans">
                An account already exists for <span className="text-white font-mono">{formData.email}</span>.
                Please enter your passphrase to confirm your identity and link this order.
              </p>
            </div>

            {existingAccountError && (
              <div className="p-3 rounded-xl bg-red-950/40 border border-red-500/40 text-red-200 text-xs">
                {existingAccountError}
              </div>
            )}

            <form onSubmit={handleExistingAccountLogin} className="space-y-4">
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-[#BFC3C8] mb-1 font-mono">
                  Your Account Password *
                </label>
                <input
                  type="password"
                  value={existingAccountPassword}
                  onChange={(e) => setExistingAccountPassword(e.target.value)}
                  placeholder="••••••••••••"
                  required
                  className="w-full bg-[#121217] border border-white/15 rounded-xl px-4 py-2.5 text-sm text-white focus:border-white focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={isAuthenticatingExisting}
                className="w-full py-3 rounded-full bg-white text-black hover:bg-[#BFC3C8] font-bold text-xs uppercase tracking-wider transition-all shadow-[0_0_15px_rgba(255,255,255,0.3)] disabled:opacity-50"
              >
                {isAuthenticatingExisting ? "Verifying..." : "Sign In & Complete Order"}
              </button>

              <div className="flex justify-between items-center text-[11px] text-white/50 pt-2">
                <button
                  type="button"
                  onClick={() => setIsExistingAccountModalOpen(false)}
                  className="hover:text-white"
                >
                  Cancel
                </button>
                <Link href="/forgot-password" className="hover:text-white underline">
                  Forgot Password?
                </Link>
              </div>
            </form>
          </div>
        </div>
      )}

      <Footer />
    </main>
  );
}
