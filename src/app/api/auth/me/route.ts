import { NextResponse } from "next/server";
import { getAuthenticatedCustomer } from "@/lib/auth";
import { getAddressesByCustomerId, getOrdersByCustomerId, syncDbFromBlob } from "@/lib/db";

export async function GET() {
  try {
    await syncDbFromBlob(true).catch(() => {});
    const customer = await getAuthenticatedCustomer();
    if (!customer || customer.role === "admin") {
      return NextResponse.json(
        { authenticated: false },
        { status: 200, headers: { "Cache-Control": "no-store, no-cache, must-revalidate" } }
      );
    }

    const addresses = await getAddressesByCustomerId(customer.id);
    const orders = await getOrdersByCustomerId(customer.id);

    return NextResponse.json(
      {
        authenticated: true,
        customer: {
          id: customer.id,
          fullName: customer.fullName,
          email: customer.email,
          mobile: customer.mobile,
          role: customer.role,
          marketingOptIn: customer.marketingOptIn !== false,
          createdAt: customer.createdAt,
        },
        addresses,
        orders,
      },
      { headers: { "Cache-Control": "no-store, no-cache, must-revalidate" } }
    );
  } catch (error) {
    console.error("Auth Me Error:", error);
    return NextResponse.json({ error: "Failed to fetch session." }, { status: 500 });
  }
}

