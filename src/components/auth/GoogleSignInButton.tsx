"use client";

import React, { useState, useEffect } from "react";
import { AlertCircle } from "lucide-react";

interface GoogleSignInButtonProps {
  redirectUrl?: string;
  label?: string;
}

const ERROR_MESSAGES: Record<string, string> = {
  not_configured:
    "Google Sign-In requires GOOGLE_CLIENT_ID & GOOGLE_CLIENT_SECRET in environment settings. Please use Email & Password below.",
  cancelled: "Google sign-in was cancelled. You can try again or sign in with email.",
  admin_restricted: "Please use your customer Google account to sign in.",
  unverified_email: "Please use a Google account with a verified email address.",
  token_exchange_failed: "Google sign-in could not be completed. Please try again.",
  profile_fetch_failed: "Could not read your Google profile. Please try again.",
  server_error: "Something went wrong with Google sign-in. Please try again.",
};

export function GoogleSignInButton({
  redirectUrl = "/account",
  label = "Continue with Google",
}: GoogleSignInButtonProps) {
  const [notice, setNotice] = useState<string>("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const err = params.get("googleError");
    if (err && ERROR_MESSAGES[err]) {
      setNotice(ERROR_MESSAGES[err]);
    }
  }, []);

  const handleGoogleClick = async () => {
    setNotice("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/google?check=1");
      const data = await res.json();
      if (!data.configured) {
        setNotice(ERROR_MESSAGES.not_configured);
        setLoading(false);
        return;
      }
      window.location.href = `/api/auth/google?redirect=${encodeURIComponent(redirectUrl)}`;
    } catch {
      setNotice("Unable to reach Google Sign-In right now. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="mt-5">
      <div className="relative flex items-center justify-center my-4">
        <div className="border-t border-white/10 w-full" />
        <span className="bg-[#0B0B0D] px-3 text-[10px] uppercase tracking-[0.2em] text-white/40 whitespace-nowrap">
          Or
        </span>
        <div className="border-t border-white/10 w-full" />
      </div>

      {notice && (
        <div className="mb-3 p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-start gap-2 text-xs text-amber-200">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
          <span>{notice}</span>
        </div>
      )}

      <button
        type="button"
        onClick={handleGoogleClick}
        disabled={loading}
        className="w-full py-3 rounded-full bg-white/5 hover:bg-white/10 border border-white/15 text-white text-xs font-medium tracking-[0.12em] uppercase transition-all flex items-center justify-center gap-3 cursor-pointer disabled:opacity-50"
      >
        <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#EA4335"
            d="M12 10.2v3.9h5.4c-.2 1.3-1.5 3.9-5.4 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.5 14.6 2.5 12 2.5 6.8 2.5 2.5 6.8 2.5 12s4.3 9.5 9.5 9.5c5.5 0 9.1-3.9 9.1-9.3 0-.6-.1-1.1-.2-2H12z"
          />
          <path
            fill="#34A853"
            d="M3.6 7.4l3.2 2.3C7.7 7.6 9.7 6 12 6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.5 14.6 2.5 12 2.5 8.3 2.5 5.1 4.6 3.6 7.4z"
          />
          <path
            fill="#FBBC05"
            d="M12 21.5c2.6 0 4.8-.9 6.4-2.4l-3-2.5c-.8.6-1.9 1-3.4 1-2.6 0-4.8-1.7-5.6-4.1l-3.2 2.5c1.5 3.3 4.8 5.5 8.8 5.5z"
          />
          <path
            fill="#4285F4"
            d="M21.1 12.2c0-.6-.1-1.1-.2-2H12v3.9h5.4c-.3 1.3-1 2.4-2.1 3.1l3 2.5c1.8-1.6 2.8-4.1 2.8-7.5z"
          />
        </svg>
        <span>{loading ? "Connecting to Google..." : label}</span>
      </button>
    </div>
  );
}
