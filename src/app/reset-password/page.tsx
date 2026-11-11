"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Sparkles, Lock, ArrowRight, ShieldCheck, CheckCircle2, Eye, EyeOff } from "lucide-react";
import { Header } from "@/components/navigation/Header";
import { Footer } from "@/components/navigation/Footer";

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    if (!token) {
      setErrorMessage("Reset token is missing or invalid.");
      return;
    }

    if (newPassword.length < 6) {
      setErrorMessage("New password must be at least 6 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMessage("Passwords do not match.");
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, newPassword, confirmPassword }),
      });

      const data = await res.json();
      setIsLoading(false);

      if (!res.ok) {
        setErrorMessage(data.error || "Failed to reset password.");
        return;
      }

      setIsSuccess(true);
      setTimeout(() => {
        router.push("/login");
      }, 2500);
    } catch {
      setErrorMessage("Network error. Please try again.");
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto bg-[#0a0a0e] border border-white/15 rounded-3xl p-8 sm:p-10 shadow-[0_30px_90px_rgba(0,0,0,0.95)]">
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 text-[10px] uppercase tracking-[0.28em] text-[#BFC3C8] mb-3">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Security Vault</span>
        </div>
        <h1 className="font-serif text-3xl text-white">Create New Password</h1>
        <p className="text-xs text-white/50 mt-2 font-sans">
          Establish a new passphrase to secure your private client salon.
        </p>
      </div>

      {errorMessage && (
        <div className="mb-6 p-4 rounded-xl bg-red-950/40 border border-red-500/40 text-red-200 text-xs font-sans">
          {errorMessage}
        </div>
      )}

      {isSuccess ? (
        <div className="text-center space-y-4">
          <div className="w-14 h-14 rounded-full bg-white/10 border border-white/20 flex items-center justify-center mx-auto text-white">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <h3 className="font-serif text-xl text-white">Password Updated</h3>
          <p className="text-xs text-white/60 font-sans">
            Your credentials have been updated securely. Redirecting to sign in...
          </p>
          <Link
            href="/login"
            className="inline-block mt-2 text-xs uppercase tracking-widest font-semibold text-white underline"
          >
            Go to Sign In Now →
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-[#BFC3C8] mb-1.5 font-mono">
              New Password *
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-white/40 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? "text" : "password"}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                required
                className="w-full bg-[#121217] border border-white/15 rounded-xl pl-11 pr-10 py-3 text-sm text-white placeholder-white/25 focus:border-white focus:outline-none transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-wider text-[#BFC3C8] mb-1.5 font-mono">
              Confirm New Password *
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-white/40 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat new password"
                required
                className="w-full bg-[#121217] border border-white/15 rounded-xl pl-11 pr-4 py-3 text-sm text-white placeholder-white/25 focus:border-white focus:outline-none transition-colors"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full mt-2 py-3.5 rounded-full bg-white text-black hover:bg-[#BFC3C8] font-semibold text-xs uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_20px_rgba(255,255,255,0.35)] disabled:opacity-50"
          >
            {isLoading ? (
              <span>Updating Passphrase...</span>
            ) : (
              <>
                <span>Save New Password</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </form>
      )}

      <div className="mt-6 flex items-center justify-center gap-2 text-[10px] font-mono text-white/40">
        <ShieldCheck className="w-3.5 h-3.5 text-[#BFC3C8]" />
        <span>Argon2 / Scrypt Memory-Hard Hash Encryption</span>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <main className="min-h-screen bg-[#000000] text-white flex flex-col justify-between">
      <Header />
      <div className="pt-32 pb-20 px-6 flex items-center justify-center">
        <Suspense fallback={<div className="text-center font-serif text-white/50">Loading Security Vault...</div>}>
          <ResetPasswordForm />
        </Suspense>
      </div>
      <Footer />
    </main>
  );
}

