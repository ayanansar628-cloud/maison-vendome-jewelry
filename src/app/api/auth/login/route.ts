import { NextResponse } from "next/server";
import { findCustomerByEmail, verifyPassword } from "@/lib/db";
import { signSessionToken, attachSessionCookie } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email address and password are required." },
        { status: 400 }
      );
    }

    const customer = await findCustomerByEmail(email);
    if (!customer) {
      return NextResponse.json(
        { error: "No account found matching this email address. Please register." },
        { status: 401 }
      );
    }

    if (customer.status !== "active") {
      return NextResponse.json(
        { error: "Your account is currently inactive. Please contact the concierge." },
        { status: 403 }
      );
    }

    const isMatch = verifyPassword(password, customer.passwordHash, customer.passwordSalt);
    if (!isMatch) {
      return NextResponse.json(
        { error: "Incorrect password. Please verify your credentials." },
        { status: 401 }
      );
    }

    // Sign session token
    const token = signSessionToken({
      customerId: customer.id,
      email: customer.email,
      role: customer.role,
    });

    const response = NextResponse.json({
      success: true,
      message: "Authentication successful.",
      customer: {
        id: customer.id,
        fullName: customer.fullName,
        email: customer.email,
        mobile: customer.mobile,
        role: customer.role,
      },
    });

    attachSessionCookie(response, token);

    return response;
  } catch (error) {
    console.error("Login Error:", error);
    return NextResponse.json({ error: "Failed to process login." }, { status: 500 });
  }
}

