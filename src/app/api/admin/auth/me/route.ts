import { NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/auth";

export async function GET() {
  try {
    const admin = await getAuthenticatedAdmin();
    if (!admin) {
      return NextResponse.json({ authenticated: false, admin: null }, { status: 200 });
    }

    return NextResponse.json({
      authenticated: true,
      admin: {
        id: admin.id,
        fullName: admin.fullName,
        email: admin.email,
        mobile: admin.mobile,
        role: admin.role,
        status: admin.status,
        createdAt: admin.createdAt,
        lastLoginAt: admin.lastLoginAt,
      },
    });
  } catch (error) {
    console.error("Admin Auth Check Error:", error);
    return NextResponse.json({ error: "Failed to verify administrator session." }, { status: 500 });
  }
}

