import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import crypto from "crypto";
import { findCustomerById, Customer } from "./db";

export const SESSION_COOKIE_NAME = "mv_session_token";
const SESSION_SECRET = process.env.SESSION_SECRET || "maison-vendome-luxury-secret-key-2026-secure-session";

export interface SessionPayload {
  customerId: string;
  email: string;
  role: "customer" | "admin";
  exp: number; // unix timestamp in seconds
}

export function signSessionToken(payload: Omit<SessionPayload, "exp">, expiresInDays: number = 30): string {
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

    const customer = await findCustomerById(payload.customerId);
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

function shouldUseSecureCookies(): boolean {
  return process.env.COOKIE_SECURE === "true" || Boolean(process.env.VERCEL);
}

export function attachSessionCookie(response: NextResponse, token: string): void {
  const isSecure = shouldUseSecureCookies();
  response.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: token,
    httpOnly: true,
    path: "/",
    sameSite: "lax",
    secure: isSecure,
    maxAge: 30 * 24 * 60 * 60, // 30 days
  });
}

export function clearSessionCookie(response: NextResponse): void {
  const isSecure = shouldUseSecureCookies();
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
