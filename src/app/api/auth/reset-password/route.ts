import { NextResponse } from "next/server";
import { readDb, hashPassword, updateCustomerProfile } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { token, newPassword, confirmPassword } = body;

    if (!token || !newPassword) {
      return NextResponse.json({ error: "Token and new password are required." }, { status: 400 });
    }

    if (newPassword.length < 6) {
      return NextResponse.json({ error: "Password must be at least 6 characters." }, { status: 400 });
    }

    if (newPassword !== confirmPassword) {
      return NextResponse.json({ error: "Passwords do not match." }, { status: 400 });
    }

    const db = readDb();
    const customer = db.customers.find(
      (c) =>
        c.resetToken === token &&
        c.resetTokenExpires &&
        new Date(c.resetTokenExpires).getTime() > Date.now()
    );

    if (!customer) {
      return NextResponse.json(
        { error: "This password recovery link is invalid or has expired." },
        { status: 400 }
      );
    }

    const { hash, salt } = hashPassword(newPassword);

    await updateCustomerProfile(customer.id, {
      passwordHash: hash,
      passwordSalt: salt,
      resetToken: null,
      resetTokenExpires: null,
    });

    return NextResponse.json({
      success: true,
      message: "Your password has been successfully reset. Please log in with your new credentials.",
    });
  } catch (error) {
    console.error("Reset Password Error:", error);
    return NextResponse.json({ error: "Failed to reset password." }, { status: 500 });
  }
}

