"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Lock, Mail, User, Phone, ArrowRight, ShieldCheck } from "lucide-react";
import { Header } from "@/components/navigation/Header";
import { Footer } from "@/components/navigation/Footer";
import { GoogleSignInButton } from "@/components/auth/GoogleSignInButton";

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get("redirect") || "/account";

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    mobile: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const errors: Record<string, string> = {};

    if (!formData.fullName.trim() || formData.fullName.trim().length < 2) {
      errors.fullName = "Full name is required (minimum 2 characters).";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim() || !emailRegex.test(formData.email.trim())) {
      errors.email = "Please enter a valid email address.";
    }

    const cleanMobile = formData.mobile.replace(/\D/g, "");
    if (!cleanMobile || cleanMobile.length !== 10 || !/^[6-9]\d{9}$/.test(cleanMobile)) {
      errors.mobile = "Enter a valid 10-digit Indian mobile number (e.g. 9876543210).";
    }

    if (!formData.password || formData.password.length < 6) {
      errors.password = "Password must be at least 6 characters long.";
    }

    if (formData.password !== formData.confirmPassword) {
      errors.confirmPassword = "Passwords do not match.";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    if (!validate()) return;

    setIsLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: formData.fullName.trim(),
          email: formData.email.trim().toLowerCase(),
          mobile: formData.mobile.replace(/\D/g, ""),
          password: formData.password,
          confirmPassword: formData.confirmPassword,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (data.code === "ACCOUNT_EXISTS") {
          setErrorMessage(data.error);
        } else {
          setErrorMessage(data.error || "Registration failed. Please check your information.");
        }
        setIsLoading(false);
        return;
      }

      // Successful registration
      router.push(redirectUrl);
      router.refresh();
    } catch {
      setErrorMessage("Network error. Please try again.");
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-lg mx-auto bg-[#0a0a0e] border border-white/15 rounded-3xl p-8 sm:p-10 shadow-[0_30px_90px_rgba(0,0,0,0.95)]">
      <div className="text-center mb-8">
        <div className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 text-[10px] uppercase tracking-[0.28em] text-[#BFC3C8] mb-3">
          <span>Client Account</span>
        </div>
        <h1 className="font-serif text-3xl sm:text-4xl text-white">Create Account / Sign Up</h1>
        <p className="text-xs text-white/50 mt-2 font-sans">
          Register to view your orders, save items to your wishlist, and track shipments.
        </p>
      </div>

      {errorMessage && (
        <div className="mb-6 p-4 rounded-xl bg-red-950/40 border border-red-500/40 text-red-200 text-xs font-sans leading-relaxed flex flex-col gap-2">
          <span>{errorMessage}</span>
          {errorMessage.includes("already exists") && (
            <Link
              href={`/login${redirectUrl ? `?redirect=${encodeURIComponent(redirectUrl)}` : ""}`}
              className="text-white underline font-semibold mt-1"
            >
              Click here to sign in with your existing account →
            </Link>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Full Name */}
        <div>
          <label className="block text-[11px] uppercase tracking-wider text-[#BFC3C8] mb-1.5 font-mono">
            Full Name *
          </label>
          <div className="relative">
            <User className="w-4 h-4 text-white/40 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={formData.fullName}
              onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
              placeholder="e.g. Lady Aurelia Montgomery"
              className={`w-full bg-[#121217] border rounded-xl pl-11 pr-4 py-2.5 text-sm text-white placeholder-white/25 focus:outline-none transition-colors ${
                fieldErrors.fullName ? "border-red-500" : "border-white/15 focus:border-white"
              }`}
            />
          </div>
          {fieldErrors.fullName && (
            <p className="text-[11px] text-red-400 mt-1">{fieldErrors.fullName}</p>
          )}
        </div>

        {/* Mobile Number & Email */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-[#BFC3C8] mb-1.5 font-mono">
              Mobile Number (India) *
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-white/40 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="tel"
                maxLength={10}
                value={formData.mobile}
                onChange={(e) =>
                  setFormData({ ...formData, mobile: e.target.value.replace(/\D/g, "") })
                }
                placeholder="9876543210"
                className={`w-full bg-[#121217] border rounded-xl pl-11 pr-4 py-2.5 text-sm text-white placeholder-white/25 focus:outline-none transition-colors ${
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
              Email Address *
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-white/40 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="client@vendome.com"
                className={`w-full bg-[#121217] border rounded-xl pl-11 pr-4 py-2.5 text-sm text-white placeholder-white/25 focus:outline-none transition-colors ${
                  fieldErrors.email ? "border-red-500" : "border-white/15 focus:border-white"
                }`}
              />
            </div>
            {fieldErrors.email && (
              <p className="text-[11px] text-red-400 mt-1">{fieldErrors.email}</p>
            )}
          </div>
        </div>

        {/* Password & Confirm Password */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-[#BFC3C8] mb-1.5 font-mono">
              Password *
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-white/40 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? "text" : "password"}
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder="Minimum 6 chars"
                className={`w-full bg-[#121217] border rounded-xl pl-11 pr-10 py-2.5 text-sm text-white placeholder-white/25 focus:outline-none transition-colors ${
                  fieldErrors.password ? "border-red-500" : "border-white/15 focus:border-white"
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
            <div className="relative">
              <Lock className="w-4 h-4 text-white/40 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? "text" : "password"}
                value={formData.confirmPassword}
                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                placeholder="Repeat password"
                className={`w-full bg-[#121217] border rounded-xl pl-11 pr-4 py-2.5 text-sm text-white placeholder-white/25 focus:outline-none transition-colors ${
                  fieldErrors.confirmPassword ? "border-red-500" : "border-white/15 focus:border-white"
                }`}
              />
            </div>
            {fieldErrors.confirmPassword && (
              <p className="text-[11px] text-red-400 mt-1">{fieldErrors.confirmPassword}</p>
            )}
          </div>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full mt-4 py-3.5 rounded-full bg-white text-black hover:bg-[#BFC3C8] font-semibold text-xs uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_20px_rgba(255,255,255,0.35)] disabled:opacity-50"
        >
          {isLoading ? (
            <span>Securing Client Account...</span>
          ) : (
            <>
              <span>Complete Registration</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </>
          )}
        </button>
      </form>

      <GoogleSignInButton redirectUrl={redirectUrl} label="Sign Up with Google" />

      <div className="mt-8 pt-6 border-t border-white/10 text-center">
        <p className="text-xs text-white/60">
          Already registered with Maison Vendôme?{" "}
          <Link
            href={`/login${redirectUrl ? `?redirect=${encodeURIComponent(redirectUrl)}` : ""}`}
            className="text-white hover:text-[#BFC3C8] font-semibold underline ml-1"
          >
            Sign In Here
          </Link>
        </p>
      </div>

      <div className="mt-6 flex items-center justify-center gap-2 text-[10px] font-mono text-white/40">
        <ShieldCheck className="w-3.5 h-3.5 text-[#BFC3C8]" />
        <span>GIA & Vendôme Private Confidentiality Guaranteed</span>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <main className="min-h-screen bg-[#000000] text-white flex flex-col justify-between">
      <Header />
      <div className="pt-32 pb-20 px-6 flex items-center justify-center">
        <Suspense fallback={<div className="text-center font-serif text-white/50">Loading Sign Up...</div>}>
          <RegisterForm />
        </Suspense>
      </div>
      <Footer />
    </main>
  );
}

