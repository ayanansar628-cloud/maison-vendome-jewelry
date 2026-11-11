import { NextResponse } from "next/server";
import { findCustomerByEmail, createCustomer } from "@/lib/db";
import { signSessionToken, attachSessionCookie } from "@/lib/auth";
import { sendEmailNotification } from "@/lib/email";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { fullName, email, mobile, password, confirmPassword } = body;

    // Validation
    if (!fullName || typeof fullName !== "string" || fullName.trim().length < 2) {
      return NextResponse.json({ error: "Please enter your legal full name." }, { status: 400 });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || typeof email !== "string" || !emailRegex.test(email.trim())) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }

    // Indian 10-digit mobile number validation (starts with 6, 7, 8, or 9)
    const mobileDigits = (mobile || "").toString().replace(/\D/g, "");
    if (!mobileDigits || mobileDigits.length !== 10 || !/^[6-9]\d{9}$/.test(mobileDigits)) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit Indian mobile number." },
        { status: 400 }
      );
    }

    if (!password || typeof password !== "string" || password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters in length." },
        { status: 400 }
      );
    }

    if (password !== confirmPassword) {
      return NextResponse.json(
        { error: "Passwords do not match. Please verify your passphrase." },
        { status: 400 }
      );
    }

    // Check duplicate email
    const existing = await findCustomerByEmail(email);
    if (existing) {
      return NextResponse.json(
        {
          error: "An account already exists with this email address. Please log in to your account.",
          code: "ACCOUNT_EXISTS",
        },
        { status: 409 }
      );
    }

    // Create Customer
    const newCustomer = await createCustomer({
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      mobile: mobileDigits,
      password,
    });

    // Create and attach session
    const token = signSessionToken({
      customerId: newCustomer.id,
      email: newCustomer.email,
      role: newCustomer.role,
    });

    const response = NextResponse.json({
      success: true,
      message: "Customer account created successfully.",
      customer: {
        id: newCustomer.id,
        fullName: newCustomer.fullName,
        email: newCustomer.email,
        mobile: newCustomer.mobile,
        role: newCustomer.role,
      },
    });

    attachSessionCookie(response, token);

    // Send welcome notification
    sendEmailNotification({
      to: newCustomer.email,
      recipientName: newCustomer.fullName,
      subject: "Welcome to Maison Vendôme • Private Client Confirmation",
      template: "WELCOME",
      data: {
        customerId: newCustomer.id,
      },
    }).catch(console.error);

    return response;
  } catch (error) {
    console.error("Register Error:", error);
    return NextResponse.json({ error: "Failed to process registration." }, { status: 500 });
  }
}

