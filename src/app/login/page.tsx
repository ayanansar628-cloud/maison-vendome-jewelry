"use client";

import React, { useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ShieldCheck, Sparkles } from "lucide-react";
import { Header } from "@/components/navigation/Header";
import { Footer } from "@/components/navigation/Footer";
import { GoogleSignInButton } from "@/components/auth/GoogleSignInButton";

function GoogleAuthCard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get("redirect") || "/account";

  useEffect(() => {
    fetch("/api/auth/me", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (data?.authenticated && data?.customer) {
          router.replace(redirectUrl);
        }
      })
      .catch(() => {});
  }, [router, redirectUrl]);

  return (
    <div className="w-full max-w-md mx-auto bg-[#0a0a0e] border border-white/15 rounded-3xl p-8 sm:p-10 shadow-[0_30px_90px_rgba(0,0,0,0.95)] text-center space-y-6">
      <div>
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 text-[10px] uppercase tracking-[0.28em] text-[#BFC3C8] mb-3">
          <Sparkles className="w-3 h-3" />
          <span>BRUIN Account</span>
        </div>
        <h1 className="font-serif text-3xl sm:text-4xl text-white">Sign In or Sign Up</h1>
        <p className="text-xs sm:text-sm text-white/60 mt-2.5 font-sans leading-relaxed">
          Continue with Google to sign in or create your BRUIN account instantly. Your session stays active until you sign out.
        </p>
      </div>

      <GoogleSignInButton redirectUrl={redirectUrl} label="Continue with Google" />

      <div className="pt-4 border-t border-white/10 flex items-center justify-center gap-2 text-[10px] font-mono text-white/45">
        <ShieldCheck className="w-3.5 h-3.5 text-[#BFC3C8]" />
        <span>One-Click Google Access • Stays Signed In Until Logout</span>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <main className="min-h-screen bg-[#000000] text-white flex flex-col justify-between">
      <Header />
      <div className="pt-32 pb-20 px-6 flex items-center justify-center">
        <Suspense fallback={<div className="text-center font-serif text-white/50">Loading...</div>}>
          <GoogleAuthCard />
        </Suspense>
      </div>
      <Footer />
    </main>
  );
}
