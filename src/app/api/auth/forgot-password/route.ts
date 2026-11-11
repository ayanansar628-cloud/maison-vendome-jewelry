import { NextResponse } from "next/server";
import crypto from "crypto";
import { findCustomerByEmail, updateCustomerProfile } from "@/lib/db";
import { sendEmailNotification } from "@/lib/email";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email } = body;

    if (!email) {
      return NextResponse.json({ error: "Please enter your registered email address." }, { status: 400 });
    }

    const customer = await findCustomerByEmail(email);
    // Generic message to prevent email enumeration attacks
    if (!customer) {
      return NextResponse.json({
        success: true,
        message: "If an account exists with this email, a recovery link has been dispatched.",
      });
    }

    // Generate single-use secure random token valid for 60 minutes
    const resetToken = crypto.randomBytes(32).toString("hex");
    const resetTokenExpires = new Date(Date.now() + 60 * 60 * 1000).toISOString();

    await updateCustomerProfile(customer.id, {
      resetToken,
      resetTokenExpires,
    });

    const resetUrl = `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/reset-password?token=${resetToken}`;

    // Send notification
    await sendEmailNotification({
      to: customer.email,
      recipientName: customer.fullName,
      subject: "Password Reset Request • Maison Vendôme",
      template: "PASSWORD_RESET",
      data: {
        resetUrl,
      },
    });

    return NextResponse.json({
      success: true,
      message: "If an account exists with this email, a recovery link has been dispatched.",
      debugToken: process.env.NODE_ENV !== "production" ? resetToken : undefined,
    });
  } catch (error) {
    console.error("Forgot Password Error:", error);
    return NextResponse.json({ error: "Failed to process password recovery." }, { status: 500 });
  }
}

