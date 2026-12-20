import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import crypto from "crypto";
import { findCustomerById, ensureGoogleCustomerFromSession, Customer } from "./db";

export const SESSION_COOKIE_NAME = "mv_session_token";
const SESSION_SECRET = process.env.SESSION_SECRET || "maison-vendome-luxury-secret-key-2026-secure-session";
const PERSISTENT_COOKIE_DAYS = 400; // Maximum browser persistent cookie lifetime until explicit logout

export interface SessionPayload {
  customerId: string;
  email: string;
  fullName?: string;
  role: "customer" | "admin";
  exp: number; // unix timestamp in seconds
}

export function signSessionToken(
  payload: Omit<SessionPayload, "exp">,
  expiresInDays: number = PERSISTENT_COOKIE_DAYS
): string {
  const exp = Math.floor(Date.now() / 1000) + expiresInDays * 24 * 60 * 60;
  const fullPayload: SessionPayload = { ...payload, exp };

  const data = Buffer.from(JSON.stringify(fullPayload)).toString("base64url");
  const signature = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(data)
    .digest("base64url");

  return `${data}.${signature}`;
}

export function verifySessionToken(token: string): SessionPayload | null {
  try {
    const [data, signature] = token.split(".");
    if (!data || !signature) return null;

    const expectedSig = crypto
      .createHmac("sha256", SESSION_SECRET)
      .update(data)
      .digest("base64url");

    if (
      !crypto.timingSafeEqual(
        Buffer.from(signature, "utf-8"),
        Buffer.from(expectedSig, "utf-8")
      )
    ) {
      return null;
    }

    const payload: SessionPayload = JSON.parse(
      Buffer.from(data, "base64url").toString("utf-8")
    );

    // Check expiration
    if (Date.now() / 1000 > payload.exp) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}

export async function getAuthenticatedCustomer(): Promise<Customer | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!token) return null;

    const payload = verifySessionToken(token);
    if (!payload) return null;

    let customer = await findCustomerById(payload.customerId);
    if (!customer && payload.role === "customer" && payload.email) {
      customer = await ensureGoogleCustomerFromSession({
        id: payload.customerId,
        email: payload.email,
        fullName: payload.fullName,
      }).catch(() => null);
    }
    if (!customer || customer.status !== "active") return null;

    return customer;
  } catch {
    return null;
  }
}

export async function getAuthenticatedAdmin(): Promise<Customer | null> {
  const customer = await getAuthenticatedCustomer();
  if (!customer || customer.role !== "admin") return null;
  return customer;
}

function shouldUseSecureCookies(request?: NextRequest): boolean {
  if (process.env.COOKIE_SECURE === "true" || Boolean(process.env.VERCEL)) return true;
  if (request) {
    const proto = request.headers.get("x-forwarded-proto") || request.nextUrl?.protocol;
    if (proto?.startsWith("https")) return true;
  }
  return false;
}

export function attachSessionCookie(
  response: NextResponse,
  token: string,
  request?: NextRequest
): void {
  const isSecure = shouldUseSecureCookies(request);
  response.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: token,
    httpOnly: true,
    path: "/",
    sameSite: "lax",
    secure: isSecure,
    maxAge: PERSISTENT_COOKIE_DAYS * 24 * 60 * 60, // Persistent until explicit Sign Out
  });
}

export function clearSessionCookie(response: NextResponse, request?: NextRequest): void {
  const isSecure = shouldUseSecureCookies(request);
  response.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: "",
    httpOnly: true,
    path: "/",
    sameSite: "lax",
    secure: isSecure,
    maxAge: 0,
  });
}
