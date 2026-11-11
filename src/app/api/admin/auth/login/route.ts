import { NextResponse } from "next/server";
import { findCustomerByEmail, verifyPassword, updateCustomerAdminFields } from "@/lib/db";
import { signSessionToken, attachSessionCookie } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: "Administrator email and vault password are required." },
        { status: 400 }
      );
    }

    const customer = await findCustomerByEmail(email);
    if (!customer) {
      return NextResponse.json(
        { error: "Invalid administrator email or password." },
        { status: 401 }
      );
    }

    const isPasswordValid = verifyPassword(
      password,
      customer.passwordHash,
      customer.passwordSalt
    );
    if (!isPasswordValid) {
      return NextResponse.json(
        { error: "Invalid administrator email or password." },
        { status: 401 }
      );
    }

    if (customer.role !== "admin") {
      return NextResponse.json(
        {
          error:
            "Access denied. This vault is restricted to authorized Maison Vendôme administrators.",
        },
        { status: 403 }
      );
    }

    if (customer.status !== "active") {
      return NextResponse.json(
        { error: "This administrator account is currently suspended." },
        { status: 403 }
      );
    }

    await updateCustomerAdminFields(customer.id, {
      lastLoginAt: new Date().toISOString(),
    }).catch(() => null);

    const token = signSessionToken({
      customerId: customer.id,
      email: customer.email,
      role: customer.role,
    });

    const response = NextResponse.json({
      success: true,
      message: "Maison Vendôme Executive Vault unlocked.",
      admin: {
        id: customer.id,
        fullName: customer.fullName,
        email: customer.email,
        mobile: customer.mobile,
        role: customer.role,
        status: customer.status,
      },
    });

    attachSessionCookie(response, token);
    return response;
  } catch (error) {
    console.error("Admin Login Error:", error);
    return NextResponse.json(
      { error: "Failed to sign in to Administration Vault." },
      { status: 500 }
    );
  }
}
