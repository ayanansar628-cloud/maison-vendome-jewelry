import { NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/auth";
import {
  getAllCustomers,
  getAllAddresses,
  getAllOrders,
  updateCustomerAdminFields,
  recordAuditLog,
} from "@/lib/db";
import { resolveDateBounds, isWithinResolvedRange } from "@/lib/dateRange";

export async function GET(request: Request) {
  try {
    const admin = await getAuthenticatedAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const customerId = searchParams.get("id")?.trim();
    const query = searchParams.get("q")?.toLowerCase().trim();
    const statusFilter = searchParams.get("status") || "ALL";
    const segment = searchParams.get("segment") || "ALL";
    const sortBy = searchParams.get("sort") || "spent_desc";
    const bounds = resolveDateBounds(
      searchParams.get("preset"),
      searchParams.get("from"),
      searchParams.get("to")
    );

    const [customers, addresses, orders] = await Promise.all([
      getAllCustomers(),
      getAllAddresses(),
      getAllOrders(),
    ]);

    // Single full Customer Profile Dossier (strictly complete DB info)
    if (customerId) {
      const cust = customers.find((c) => c.id === customerId);
      if (!cust) {
        return NextResponse.json({ error: "Customer not found." }, { status: 404 });
      }

      const custAddresses = addresses.filter((a) => a.customerId === cust.id);
      const custOrders = orders
        .filter((o) => o.customerId === cust.id)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

      const validOrders = custOrders.filter((o) => o.orderStatus !== "CANCELLED");
      const deliveredCount = custOrders.filter((o) => o.orderStatus === "DELIVERED").length;
      const cancelledCount = custOrders.filter((o) => o.orderStatus === "CANCELLED").length;
      const pendingCount = custOrders.filter((o) =>
        ["ORDER PLACED", "CONFIRMED", "PROCESSING", "SHIPPED", "OUT FOR DELIVERY"].includes(
          o.orderStatus
        )
      ).length;
      const totalSpent = validOrders.reduce((s, o) => s + o.total, 0);

      return NextResponse.json({
        profile: {
          id: cust.id,
          fullName: cust.fullName,
          email: cust.email,
          mobile: cust.mobile,
          role: cust.role,
          status: cust.status,
          marketingOptIn: cust.marketingOptIn !== false,
          notes: cust.notes || "",
          createdAt: cust.createdAt,
          updatedAt: cust.updatedAt,
          lastLoginAt: cust.lastLoginAt || null,
          addresses: custAddresses,
          summary: {
            totalOrders: custOrders.length,
            deliveredOrders: deliveredCount,
            cancelledOrders: cancelledCount,
            pendingOrders: pendingCount,
            totalSpent,
            lastOrderAt: custOrders[0]?.createdAt || null,
          },
          orders: custOrders,
        },
      });
    }

    const thirtyDaysAgoMs = Date.now() - 30 * 86400000;

    let enriched = customers.map((c) => {
      const clientOrders = orders
        .filter((o) => o.customerId === c.id)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      const validOrders = clientOrders.filter((o) => o.orderStatus !== "CANCELLED");
      const totalSpent = validOrders.reduce((sum, o) => sum + o.total, 0);
      const pendingOrdersCount = clientOrders.filter((o) =>
        ["ORDER PLACED", "CONFIRMED", "PROCESSING", "SHIPPED", "OUT FOR DELIVERY"].includes(
          o.orderStatus
        )
      ).length;
      const deliveredOrdersCount = clientOrders.filter((o) => o.orderStatus === "DELIVERED").length;
      const cancelledOrdersCount = clientOrders.filter((o) => o.orderStatus === "CANCELLED").length;
      const defaultAddress =
        addresses.find((a) => a.customerId === c.id && a.isDefault) ||
        addresses.find((a) => a.customerId === c.id) ||
        null;
      const lastOrderAt = clientOrders[0]?.createdAt || null;

      return {
        id: c.id,
        fullName: c.fullName,
        email: c.email,
        mobile: c.mobile,
        role: c.role,
        status: c.status,
        marketingOptIn: c.marketingOptIn !== false,
        notes: c.notes || "",
        createdAt: c.createdAt,
        lastLoginAt: c.lastLoginAt || null,
        orderCount: clientOrders.length,
        deliveredOrdersCount,
        cancelledOrdersCount,
        pendingOrdersCount,
        totalSpent,
        lastOrderAt,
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

    // Build Customer Insights segments before list filtering (excluding admin accounts)
    const clientPool = enriched.filter((c) => c.role !== "admin");
    const insights = {
      topBySpend: [...clientPool]
        .filter((c) => c.totalSpent > 0)
        .sort((a, b) => b.totalSpent - a.totalSpent)
        .slice(0, 5),
      mostOrders: [...clientPool]
        .filter((c) => c.orderCount > 0)
        .sort((a, b) => b.orderCount - a.orderCount || b.totalSpent - a.totalSpent)
        .slice(0, 5),
      frequentBuyersCount: clientPool.filter((c) => c.orderCount >= 2).length,
      firstTimeBuyersCount: clientPool.filter((c) => c.orderCount === 1).length,
      inactiveRecentCount: clientPool.filter(
        (c) => !c.lastOrderAt || new Date(c.lastOrderAt).getTime() < thirtyDaysAgoMs
      ).length,
      pendingOrdersCount: clientPool.filter((c) => c.pendingOrdersCount > 0).length,
    };

    if (bounds.preset !== "all") {
      enriched = enriched.filter((c) => isWithinResolvedRange(c.createdAt, bounds));
    }

    if (statusFilter !== "ALL") {
      enriched = enriched.filter((c) => c.status === statusFilter);
    }

    if (segment === "frequent") {
      enriched = enriched.filter((c) => c.orderCount >= 2);
    } else if (segment === "first_time") {
      enriched = enriched.filter((c) => c.orderCount === 1);
    } else if (segment === "inactive_30d") {
      enriched = enriched.filter(
        (c) =>
          c.role !== "admin" &&
          (!c.lastOrderAt || new Date(c.lastOrderAt).getTime() < thirtyDaysAgoMs)
      );
    } else if (segment === "with_pending") {
      enriched = enriched.filter((c) => c.pendingOrdersCount > 0);
    } else if (segment === "high_value") {
      enriched = enriched.filter((c) => c.totalSpent >= 10000);
    }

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

    if (sortBy === "orders_desc") {
      enriched.sort((a, b) => b.orderCount - a.orderCount || b.totalSpent - a.totalSpent);
    } else if (sortBy === "newest") {
      enriched.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } else {
      enriched.sort((a, b) => b.totalSpent - a.totalSpent || b.orderCount - a.orderCount);
    }

    return NextResponse.json({ customers: enriched, insights });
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
    const { customerId, status, marketingOptIn, notes } = body;

    if (!customerId) {
      return NextResponse.json({ error: "Customer ID is required." }, { status: 400 });
    }

    const updates: Record<string, unknown> = {};

    if (status !== undefined) {
      if (customerId === admin.id && status !== "active") {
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
      updates.status = status;
    }

    if (marketingOptIn !== undefined) {
      updates.marketingOptIn = Boolean(marketingOptIn);
    }

    if (typeof notes === "string") {
      updates.notes = notes.trim();
    }

    const updated = await updateCustomerAdminFields(customerId, updates);
    if (!updated) {
      return NextResponse.json({ error: "Client account not found." }, { status: 404 });
    }

    await recordAuditLog({
      action: "CUSTOMER_UPDATED",
      entityType: "customer",
      entityId: customerId,
      summary: `Updated customer "${updated.fullName}"`,
      actor: admin.fullName || admin.email,
      details: Object.keys(updates).join(", "),
    }).catch(console.error);

    return NextResponse.json({
      success: true,
      customer: {
        id: updated.id,
        fullName: updated.fullName,
        email: updated.email,
        role: updated.role,
        status: updated.status,
        marketingOptIn: updated.marketingOptIn !== false,
        notes: updated.notes || "",
      },
    });
  } catch (error) {
    console.error("Admin Customers PATCH Error:", error);
    return NextResponse.json({ error: "Failed to update client." }, { status: 500 });
  }
}
