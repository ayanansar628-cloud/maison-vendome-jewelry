import { NextResponse } from "next/server";
import { getAuthenticatedCustomer } from "@/lib/auth";
import { verifyPassword, hashPassword, updateCustomerProfile } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const customer = await getAuthenticatedCustomer();
    if (!customer) {
      return NextResponse.json({ error: "Unauthorized. Please log in." }, { status: 401 });
    }

    const body = await request.json();
    const { currentPassword, newPassword, confirmNewPassword } = body;

    if (!currentPassword || !newPassword) {
      return NextResponse.json(
        { error: "Current password and new password are required." },
        { status: 400 }
      );
    }

    const isMatch = verifyPassword(currentPassword, customer.passwordHash, customer.passwordSalt);
    if (!isMatch) {
      return NextResponse.json(
        { error: "Current password does not match our records." },
        { status: 400 }
      );
    }

    if (newPassword.length < 6) {
      return NextResponse.json(
        { error: "New password must be at least 6 characters in length." },
        { status: 400 }
      );
    }

    if (newPassword !== confirmNewPassword) {
      return NextResponse.json(
        { error: "New passwords do not match." },
        { status: 400 }
      );
    }

    const { hash, salt } = hashPassword(newPassword);
    await updateCustomerProfile(customer.id, {
      passwordHash: hash,
      passwordSalt: salt,
    });

    return NextResponse.json({
      success: true,
      message: "Passphrase has been updated securely.",
    });
  } catch (error) {
    console.error("Change Password Error:", error);
    return NextResponse.json({ error: "Failed to update password." }, { status: 500 });
  }
}

