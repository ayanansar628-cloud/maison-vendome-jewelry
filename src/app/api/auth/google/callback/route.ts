import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { findCustomerByEmail, createCustomer } from "@/lib/db";
import { signSessionToken, attachSessionCookie } from "@/lib/auth";

function getSafeRedirect(raw: string | undefined): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) return "/account";
  return raw;
}

function getCanonicalOrigin(rawOrigin: string): string {
  if (rawOrigin === "https://www.bruin.co.in" || rawOrigin === "http://www.bruin.co.in") {
    return "https://bruin.co.in";
  }
  return rawOrigin;
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const origin = getCanonicalOrigin(request.nextUrl.origin);
  const code = searchParams.get("code");
  const rawState = searchParams.get("state");
  const oauthError = searchParams.get("error");

  let redirectPath = "/account";
  if (rawState) {
    try {
      const parsed = JSON.parse(Buffer.from(rawState, "base64url").toString("utf-8")) as {
        redirect?: string;
      };
      redirectPath = getSafeRedirect(parsed.redirect);
    } catch {
      redirectPath = "/account";
    }
  }

  const loginRedirect = (errCode: string) => {
    const url = new URL("/login", origin);
    url.searchParams.set("googleError", errCode);
    if (redirectPath !== "/account") url.searchParams.set("redirect", redirectPath);
    return NextResponse.redirect(url);
  };

  if (oauthError || !code) {
    return loginRedirect("cancelled");
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    return loginRedirect("not_configured");
  }

  try {
    const callbackUri = `${origin}/api/auth/google/callback`;
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: callbackUri,
        grant_type: "authorization_code",
      }),
    });

    if (!tokenRes.ok) {
      return loginRedirect("token_exchange_failed");
    }

    const tokenData = (await tokenRes.json()) as { access_token?: string };
    if (!tokenData.access_token) {
      return loginRedirect("token_exchange_failed");
    }

    const userRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });

    if (!userRes.ok) {
      return loginRedirect("profile_fetch_failed");
    }

    const profile = (await userRes.json()) as {
      email?: string;
      email_verified?: boolean;
      name?: string;
    };

    const email = (profile.email || "").trim().toLowerCase();
    if (!email || profile.email_verified === false) {
      return loginRedirect("unverified_email");
    }

    let customer = await findCustomerByEmail(email);
    if (customer && customer.role === "admin") {
      return loginRedirect("admin_restricted");
    }

    if (!customer) {
      const displayName = (profile.name || email.split("@")[0] || "BRUIN Client").trim();
      customer = await createCustomer({
        fullName: displayName,
        email,
        mobile: "",
        password: crypto.randomBytes(24).toString("hex"),
      });
    }

    const sessionToken = signSessionToken({
      customerId: customer.id,
      email: customer.email,
      fullName: customer.fullName,
      role: customer.role,
    });

    const response = NextResponse.redirect(new URL(redirectPath, origin));
    attachSessionCookie(response, sessionToken, request);
    return response;
  } catch (err) {
    console.error("Google OAuth callback error:", err);
    return loginRedirect("server_error");
  }
}
