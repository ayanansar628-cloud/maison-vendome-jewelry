"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ShieldCheck, Lock, Mail, Eye, EyeOff, AlertCircle, ArrowLeft, KeyRound, Sparkles } from "lucide-react";

export interface AdminProfile {
  id: string;
  fullName: string;
  email: string;
  mobile: string;
  role: "admin" | "customer";
  status: "active" | "suspended";
  createdAt?: string;
  lastLoginAt?: string;
}

interface AdminLoginCardProps {
  onSuccess: (admin: AdminProfile) => void;
}

export function AdminLoginCard({ onSuccess }: AdminLoginCardProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const fillDefaultCredentials = () => {
    setEmail("admin@maisonvendome.com");
    setPassword("AdminVendome@2026");
    setError("");
  };

  const fillQuickCredentials = () => {
    setEmail("admin");
    setPassword("admin123");
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;
    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your administrator email and vault password.");
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          password: password.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.admin) {
        setError(data.error || "Unable to authenticate administrator session.");
        setIsLoading(false);
        return;
      }

      onSuccess(data.admin);
    } catch {
      setError("Network connection interrupted. Please verify server connectivity.");
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#040406] text-white flex flex-col items-center justify-center px-4 py-12 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_50%_20%,rgba(191,195,200,0.09)_0%,transparent_55%)]" />

      <div className="w-full max-w-md relative z-10 space-y-6">
        <div className="text-center space-y-3">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-white/[0.04] border border-white/15 shadow-[0_0_30px_rgba(191,195,200,0.12)]">
            <ShieldCheck className="w-6 h-6 text-[#BFC3C8]" />
          </div>
          <div>
            <p className="text-[10px] font-mono uppercase tracking-[0.3em] text-[#BFC3C8]">
              12 Place Vendôme • Administration
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl text-white mt-1.5">
              Maison Vendôme <span className="italic font-light text-[#E8E8E8]">Vault</span>
            </h1>
          </div>
          <p className="text-xs text-white/55 max-w-sm mx-auto leading-relaxed">
            Executive command center for high jewellery acquisitions, video reviews, inventory control, and catalog management.
          </p>
        </div>

        {/* Quick Credentials Helper Card */}
        <div className="rounded-2xl bg-white/[0.04] border border-white/15 p-4 space-y-3 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#BFC3C8] flex items-center gap-1.5">
              <KeyRound className="w-3.5 h-3.5 text-[#BFC3C8]" />
              <span>Admin Credentials</span>
            </span>
            <button
              type="button"
              onClick={fillDefaultCredentials}
              className="px-3 py-1 rounded-full bg-white text-black hover:bg-[#BFC3C8] transition-all cursor-pointer text-[10px] font-mono font-semibold flex items-center gap-1 active:scale-95 shadow-[0_0_15px_rgba(255,255,255,0.3)]"
            >
              <Sparkles className="w-3 h-3" />
              <span>Auto-Fill</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] font-mono">
            <div className="bg-black/60 px-3 py-2 rounded-xl border border-white/10 flex flex-col gap-0.5">
              <span className="text-[9px] uppercase tracking-wider text-white/40">Email:</span>
              <span className="text-white select-all font-semibold">admin@maisonvendome.com</span>
            </div>
            <div className="bg-black/60 px-3 py-2 rounded-xl border border-white/10 flex flex-col gap-0.5">
              <span className="text-[9px] uppercase tracking-wider text-white/40">Password:</span>
              <span className="text-white select-all font-semibold">AdminVendome@2026</span>
            </div>
          </div>

          <div className="flex items-center justify-between text-[10px] text-white/50 pt-1 border-t border-white/5">
            <span>Or quick credentials: <code className="text-white">admin</code> / <code className="text-white">admin123</code></span>
            <button
              type="button"
              onClick={fillQuickCredentials}
              className="text-[#BFC3C8] hover:text-white underline cursor-pointer"
            >
              Fill Quick
            </button>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-3xl bg-[#0a0a0e]/95 border border-white/12 p-6 sm:p-8 shadow-[0_24px_70px_rgba(0,0,0,0.9)] space-y-5"
        >
          {error && (
            <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-200 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="block text-[10px] font-mono uppercase tracking-[0.2em] text-white/55">
              Administrator Email or Username
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-white/35 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                autoComplete="username"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@maisonvendome.com (or: admin)"
                className="w-full bg-white/[0.04] border border-white/15 rounded-xl pl-10 pr-4 py-3 text-xs text-white placeholder-white/30 focus:border-[#BFC3C8] focus:outline-none transition-colors"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-[10px] font-mono uppercase tracking-[0.2em] text-white/55">
              Vault Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-white/35 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="AdminVendome@2026 (or: admin123)"
                className="w-full bg-white/[0.04] border border-white/15 rounded-xl pl-10 pr-11 py-3 text-xs text-white placeholder-white/30 focus:border-[#BFC3C8] focus:outline-none transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-white/40 hover:text-white cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3.5 rounded-full bg-white hover:bg-[#BFC3C8] disabled:opacity-60 text-black font-sans font-semibold text-xs uppercase tracking-[0.22em] transition-all cursor-pointer shadow-[0_0_25px_rgba(255,255,255,0.2)] active:scale-95"
          >
            {isLoading ? "Verifying Vault Key..." : "Sign In to Admin Panel"}
          </button>

          <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[11px] text-white/45">
            <span className="font-mono">256-Bit HMAC Vault</span>
            <Link href="/" className="inline-flex items-center gap-1 hover:text-white transition-colors">
              <ArrowLeft className="w-3 h-3" />
              <span>Return to Storefront</span>
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
