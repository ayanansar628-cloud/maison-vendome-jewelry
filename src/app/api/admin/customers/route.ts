import { NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/auth";
import {
  getAllCustomers,
  getAllAddresses,
  getAllOrders,
  updateCustomerAdminFields,
} from "@/lib/db";

export async function GET(request: Request) {
  try {
    const admin = await getAuthenticatedAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q")?.toLowerCase().trim();

    const [customers, addresses, orders] = await Promise.all([
      getAllCustomers(),
      getAllAddresses(),
      getAllOrders(),
    ]);

    let enriched = customers.map((c) => {
      const clientOrders = orders.filter((o) => o.customerId === c.id);
      const validOrders = clientOrders.filter((o) => o.orderStatus !== "CANCELLED");
      const totalSpent = validOrders.reduce((sum, o) => sum + o.total, 0);
      const defaultAddress =
        addresses.find((a) => a.customerId === c.id && a.isDefault) ||
        addresses.find((a) => a.customerId === c.id) ||
        null;

      return {
        id: c.id,
        fullName: c.fullName,
        email: c.email,
        mobile: c.mobile,
        role: c.role,
        status: c.status,
        createdAt: c.createdAt,
        lastLoginAt: c.lastLoginAt || null,
        orderCount: clientOrders.length,
        totalSpent,
        lastOrderAt: clientOrders[0]?.createdAt || null,
        defaultAddress: defaultAddress
          ? {
              fullAddress: defaultAddress.fullAddress,
              district: defaultAddress.district,
              state: defaultAddress.state,
              pinCode: defaultAddress.pinCode,
            }
          : null,
      };
    });

    if (query) {
      enriched = enriched.filter(
        (c) =>
          c.fullName.toLowerCase().includes(query) ||
          c.email.toLowerCase().includes(query) ||
          c.mobile.includes(query) ||
          (c.defaultAddress &&
            (c.defaultAddress.pinCode.includes(query) ||
              c.defaultAddress.district.toLowerCase().includes(query) ||
              c.defaultAddress.state.toLowerCase().includes(query)))
      );
    }

    // Sort newest or highest spend first, keeping admins easy to recognize
    enriched.sort((a, b) => b.totalSpent - a.totalSpent || b.orderCount - a.orderCount);

    return NextResponse.json({ customers: enriched });
  } catch (error) {
    console.error("Admin Customers GET Error:", error);
    return NextResponse.json({ error: "Failed to load client directory." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const admin = await getAuthenticatedAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 403 });
    }

    const body = await request.json();
    const { customerId, status } = body;

    if (!customerId) {
      return NextResponse.json({ error: "Customer ID is required." }, { status: 400 });
    }

    if (customerId === admin.id) {
      return NextResponse.json(
        { error: "You cannot suspend your own active administrator account." },
        { status: 400 }
      );
    }

    if (status !== "active" && status !== "suspended") {
      return NextResponse.json(
        { error: "Status must be 'active' or 'suspended'." },
        { status: 400 }
      );
    }

    const updated = await updateCustomerAdminFields(customerId, { status });
    if (!updated) {
      return NextResponse.json({ error: "Client account not found." }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      customer: {
        id: updated.id,
        fullName: updated.fullName,
        email: updated.email,
        role: updated.role,
        status: updated.status,
      },
    });
  } catch (error) {
    console.error("Admin Customers PATCH Error:", error);
    return NextResponse.json({ error: "Failed to update client status." }, { status: 500 });
  }
}

