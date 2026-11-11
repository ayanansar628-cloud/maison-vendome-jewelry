import { NextResponse } from "next/server";
import { clearSessionCookie } from "@/lib/auth";

export async function POST() {
  const response = NextResponse.json({
    success: true,
    message: "Signed out of the Maison Vendôme Administration Vault.",
  });
  clearSessionCookie(response);
  return response;
}

