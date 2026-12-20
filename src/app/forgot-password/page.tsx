"use client";

import React from "react";
import { ShieldCheck } from "lucide-react";
import { Header } from "@/components/navigation/Header";
import { Footer } from "@/components/navigation/Footer";
import { GoogleSignInButton } from "@/components/auth/GoogleSignInButton";

export default function ForgotPasswordPage() {
  return (
    <main className="min-h-screen bg-[#000000] text-white flex flex-col justify-between">
      <Header />
      <div className="pt-32 pb-20 px-6 flex items-center justify-center">
        <div className="w-full max-w-md mx-auto bg-[#0a0a0e] border border-white/15 rounded-3xl p-8 sm:p-10 shadow-[0_30px_90px_rgba(0,0,0,0.95)] text-center space-y-6">
          <div>
            <div className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 text-[10px] uppercase tracking-[0.28em] text-[#BFC3C8] mb-3">
              <span>Google Access</span>
            </div>
            <h1 className="font-serif text-3xl text-white">No Password Needed</h1>
            <p className="text-xs sm:text-sm text-white/60 mt-2 font-sans leading-relaxed">
              BRUIN uses one-click Google Sign-In. Sign in directly with your Google account to access your profile and orders.
            </p>
          </div>

          <GoogleSignInButton redirectUrl="/account" label="Continue with Google" />

          <div className="pt-4 border-t border-white/10 flex items-center justify-center gap-2 text-[10px] font-mono text-white/40">
            <ShieldCheck className="w-3.5 h-3.5 text-[#BFC3C8]" />
            <span>Stays Signed In Until You Logout</span>
          </div>
        </div>
      </div>
      <Footer />
    </main>
  );
}
