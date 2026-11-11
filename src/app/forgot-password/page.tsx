"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Sparkles, Mail, ArrowRight, ShieldCheck, CheckCircle2 } from "lucide-react";
import { Header } from "@/components/navigation/Header";
import { Footer } from "@/components/navigation/Footer";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [debugToken, setDebugToken] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    if (!email.trim()) {
      setErrorMessage("Please enter your registered email address.");
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });

      const data = await res.json();
      setIsLoading(false);

      if (!res.ok) {
        setErrorMessage(data.error || "Failed to process request.");
        return;
      }

      setIsSubmitted(true);
      if (data.debugToken) {
        setDebugToken(data.debugToken);
      }
    } catch {
      setErrorMessage("Network error. Please try again.");
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#000000] text-white flex flex-col justify-between">
      <Header />
      <div className="pt-32 pb-20 px-6 flex items-center justify-center">
        <div className="w-full max-w-md mx-auto bg-[#0a0a0e] border border-white/15 rounded-3xl p-8 sm:p-10 shadow-[0_30px_90px_rgba(0,0,0,0.95)]">
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 text-[10px] uppercase tracking-[0.28em] text-[#BFC3C8] mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Security Vault</span>
            </div>
            <h1 className="font-serif text-3xl text-white">Recover Password</h1>
            <p className="text-xs text-white/50 mt-2 font-sans">
              Enter your registered email to receive a single-use secure reset token.
            </p>
          </div>

          {errorMessage && (
            <div className="mb-6 p-4 rounded-xl bg-red-950/40 border border-red-500/40 text-red-200 text-xs font-sans">
              {errorMessage}
            </div>
          )}

          {isSubmitted ? (
            <div className="text-center space-y-5">
              <div className="w-14 h-14 rounded-full bg-white/10 border border-white/20 flex items-center justify-center mx-auto text-white">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <h3 className="font-serif text-xl text-white">Recovery Link Dispatched</h3>
              <p className="text-xs text-white/60 font-sans leading-relaxed">
                If an account exists with <span className="text-white font-mono">{email}</span>, a secure password reset link has been dispatched.
              </p>

              {debugToken && (
                <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-left text-xs space-y-1">
                  <span className="text-[10px] font-mono text-[#BFC3C8] uppercase block">
                    Atelier Test Token:
                  </span>
                  <Link
                    href={`/reset-password?token=${debugToken}`}
                    className="text-[#E8E8E8] underline font-mono text-[11px] break-all block"
                  >
                    Click to Reset Password Directly →
                  </Link>
                </div>
              )}

              <div className="pt-4 border-t border-white/10">
                <Link
                  href="/login"
                  className="inline-flex items-center gap-2 text-xs uppercase tracking-widest font-semibold text-white hover:text-[#BFC3C8]"
                >
                  <span>Return to Sign In</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-[#BFC3C8] mb-2 font-mono">
                  Registered Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-white/40 absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="client@vendome.com"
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
                  <span>Dispatching Token...</span>
                ) : (
                  <>
                    <span>Send Recovery Link</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>

              <div className="pt-4 text-center">
                <Link
                  href="/login"
                  className="text-xs text-white/50 hover:text-white transition-colors"
                >
                  Remembered your password? Sign In
                </Link>
              </div>
            </form>
          )}

          <div className="mt-6 flex items-center justify-center gap-2 text-[10px] font-mono text-white/40">
            <ShieldCheck className="w-3.5 h-3.5 text-[#BFC3C8]" />
            <span>Time-limited 60-Minute Security Token</span>
          </div>
        </div>
      </div>
      <Footer />
    </main>
  );
}

