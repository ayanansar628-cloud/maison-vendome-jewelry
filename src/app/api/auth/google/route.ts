import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { findCustomerByEmail, createCustomer } from "@/lib/db";
import { signSessionToken, attachSessionCookie } from "@/lib/auth";

function getSafeRedirect(raw: string | null): string {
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
  const redirect = getSafeRedirect(searchParams.get("redirect"));
  const clientId = process.env.GOOGLE_CLIENT_ID;

  if (searchParams.get("check") === "1") {
    return NextResponse.json({ configured: Boolean(clientId) });
  }

  if (!clientId) {
    const fallback = new URL("/login", origin);
    fallback.searchParams.set("googleError", "not_configured");
    if (redirect !== "/account") fallback.searchParams.set("redirect", redirect);
    return NextResponse.redirect(fallback);
  }

  const callbackUri = `${origin}/api/auth/google/callback`;
  const state = Buffer.from(JSON.stringify({ redirect })).toString("base64url");

  const authUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  authUrl.searchParams.set("client_id", clientId);
  authUrl.searchParams.set("redirect_uri", callbackUri);
  authUrl.searchParams.set("response_type", "code");
  authUrl.searchParams.set("scope", "openid email profile");
  authUrl.searchParams.set("prompt", "select_account");
  authUrl.searchParams.set("state", state);

  return NextResponse.redirect(authUrl.toString());
}

export async function POST(request: NextRequest) {
  try {
    const clientId = process.env.GOOGLE_CLIENT_ID;
    if (!clientId) {
      return NextResponse.json(
        { error: "Google Sign-In is not configured yet. Please sign in with email & password." },
        { status: 503 }
      );
    }

    const body = await request.json();
    const credential = typeof body?.credential === "string" ? body.credential.trim() : "";
    if (!credential) {
      return NextResponse.json({ error: "Missing Google credential token." }, { status: 400 });
    }

    const tokenRes = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`
    );
    if (!tokenRes.ok) {
      return NextResponse.json({ error: "Invalid Google token." }, { status: 401 });
    }

    const payload = (await tokenRes.json()) as {
      aud?: string;
      email?: string;
      email_verified?: string | boolean;
      name?: string;
    };

    if (payload.aud !== clientId) {
      return NextResponse.json({ error: "Google token audience mismatch." }, { status: 401 });
    }

    const email = (payload.email || "").trim().toLowerCase();
    const isVerified = payload.email_verified === true || payload.email_verified === "true";
    if (!email || !isVerified) {
      return NextResponse.json({ error: "Verified Google email is required." }, { status: 400 });
    }

    let customer = await findCustomerByEmail(email);
    if (customer && customer.role === "admin") {
      return NextResponse.json(
        { error: "Administrator accounts cannot sign in via customer Google login." },
        { status: 403 }
      );
    }

    if (!customer) {
      const displayName = (payload.name || email.split("@")[0] || "BRUIN Client").trim();
      customer = await createCustomer({
        fullName: displayName,
        email,
        mobile: "",
        password: crypto.randomBytes(24).toString("hex"),
      });
    }

    const token = signSessionToken({
      customerId: customer.id,
      email: customer.email,
      fullName: customer.fullName,
      role: customer.role,
    });

    const response = NextResponse.json({
      success: true,
      customer: {
        id: customer.id,
        fullName: customer.fullName,
        email: customer.email,
        mobile: customer.mobile,
        role: customer.role,
      },
    });

    attachSessionCookie(response, token, request);
    return response;
  } catch (err) {
    console.error("Google POST auth error:", err);
    return NextResponse.json({ error: "Failed to authenticate with Google." }, { status: 500 });
  }
}
