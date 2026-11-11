import { NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/auth";
import {
  getAllOrders,
  getOrderById,
  updateOrderStatus,
  recordAuditLog,
  OrderStatus,
  PaymentStatus,
} from "@/lib/db";
import { resolveDateBounds, isWithinResolvedRange } from "@/lib/dateRange";

const VALID_STATUSES: OrderStatus[] = [
  "ORDER PLACED",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "OUT FOR DELIVERY",
  "DELIVERED",
  "CANCELLED",
  "DELIVERY FAILED",
  "RETURNED",
];

const VALID_PAYMENT_STATUSES: PaymentStatus[] = ["PENDING", "PAID", "REFUNDED"];

export async function GET(request: Request) {
  try {
    const admin = await getAuthenticatedAdmin();
    if (!admin) {
      return NextResponse.json(
        { error: "Unauthorized. Administrator credentials required." },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q")?.toLowerCase().trim();
    const status = searchParams.get("status");
    const paymentStatus = searchParams.get("paymentStatus");
    const customerId = searchParams.get("customerId")?.trim();
    const bounds = resolveDateBounds(
      searchParams.get("preset"),
      searchParams.get("from"),
      searchParams.get("to")
    );

    const allOrders = await getAllOrders();
    let orders = allOrders;

    if (customerId) {
      orders = orders.filter((o) => o.customerId === customerId);
    }

    if (bounds.preset !== "all") {
      orders = orders.filter((o) => isWithinResolvedRange(o.createdAt, bounds));
    }

    if (status && status !== "ALL") {
      orders = orders.filter((o) => o.orderStatus === status);
    }

    if (paymentStatus && paymentStatus !== "ALL") {
      orders = orders.filter((o) => o.paymentStatus === paymentStatus);
    }

    if (query) {
      orders = orders.filter(
        (o) =>
          o.id.toLowerCase().includes(query) ||
          o.customerName.toLowerCase().includes(query) ||
          o.customerEmail.toLowerCase().includes(query) ||
          o.customerMobile.includes(query) ||
          o.deliveryAddress.pinCode.includes(query) ||
          o.deliveryAddress.district.toLowerCase().includes(query) ||
          o.deliveryAddress.state.toLowerCase().includes(query) ||
          (o.promoCode && o.promoCode.toLowerCase().includes(query)) ||
          (o.trackingNumber && o.trackingNumber.toLowerCase().includes(query)) ||
          o.items.some((item) => item.name.toLowerCase().includes(query))
      );
    }

    return NextResponse.json({
      orders,
      counts: {
        total: allOrders.length,
        placed: allOrders.filter((o) => o.orderStatus === "ORDER PLACED").length,
        confirmed: allOrders.filter((o) => o.orderStatus === "CONFIRMED").length,
        processing: allOrders.filter((o) => o.orderStatus === "PROCESSING").length,
        shipped: allOrders.filter((o) => o.orderStatus === "SHIPPED").length,
        outForDelivery: allOrders.filter((o) => o.orderStatus === "OUT FOR DELIVERY").length,
        delivered: allOrders.filter((o) => o.orderStatus === "DELIVERED").length,
        cancelled: allOrders.filter((o) => o.orderStatus === "CANCELLED").length,
      },
    });
  } catch (error) {
    console.error("Admin Fetch Orders Error:", error);
    return NextResponse.json({ error: "Failed to fetch orders." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const admin = await getAuthenticatedAdmin();
    if (!admin) {
      return NextResponse.json(
        { error: "Unauthorized. Administrator credentials required." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const {
      orderId,
      orderStatus,
      paymentStatus,
      note,
      courierPartner,
      trackingNumber,
      trackingUrl,
      adminNotes,
      deliveryAddress,
    } = body;

    if (!orderId) {
      return NextResponse.json({ error: "Order ID is required." }, { status: 400 });
    }

    const existing = await getOrderById(orderId);
    if (!existing) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    const nextStatus = (orderStatus || existing.orderStatus) as OrderStatus;
    if (!VALID_STATUSES.includes(nextStatus)) {
      return NextResponse.json({ error: "Invalid order status." }, { status: 400 });
    }

    if (paymentStatus && !VALID_PAYMENT_STATUSES.includes(paymentStatus)) {
      return NextResponse.json({ error: "Invalid payment status." }, { status: 400 });
    }

    if (typeof trackingUrl === "string" && trackingUrl.trim()) {
      const cleanUrl = trackingUrl.trim();
      if (!/^https?:\/\/\S+$/i.test(cleanUrl)) {
        return NextResponse.json(
          { error: "Tracking URL must be a valid link starting with https:// or http://." },
          { status: 400 }
        );
      }
    }

    if (deliveryAddress && typeof deliveryAddress === "object") {
      if (deliveryAddress.pinCode && !/^\d{6}$/.test(String(deliveryAddress.pinCode).trim())) {
        return NextResponse.json(
          { error: "Delivery PIN Code must be exactly 6 digits." },
          { status: 400 }
        );
      }
      if (deliveryAddress.mobile && !/^[6-9]\d{9}$/.test(String(deliveryAddress.mobile).replace(/\D/g, ""))) {
        return NextResponse.json(
          { error: "Delivery mobile must be a valid 10-digit Indian mobile number." },
          { status: 400 }
        );
      }
    }

    const awbChanged =
      typeof trackingNumber === "string" &&
      trackingNumber.trim() !== (existing.trackingNumber || "");
    const statusChanged = nextStatus !== existing.orderStatus;

    const statusNote =
      typeof note === "string" && note.trim()
        ? note.trim()
        : awbChanged && !statusChanged && trackingNumber.trim()
        ? `AWB Tracking updated (${trackingNumber.trim()}${
            typeof courierPartner === "string" && courierPartner.trim()
              ? ` · ${courierPartner.trim()}`
              : existing.courierPartner
              ? ` · ${existing.courierPartner}`
              : ""
          })`
        : `Order updated to ${nextStatus} by ${admin.fullName}`;

    const updated = await updateOrderStatus(
      orderId,
      nextStatus,
      statusNote,
      admin.fullName,
      paymentStatus as PaymentStatus | undefined,
      {
        courierPartner: typeof courierPartner === "string" ? courierPartner : undefined,
        trackingNumber: typeof trackingNumber === "string" ? trackingNumber : undefined,
        trackingUrl: typeof trackingUrl === "string" ? trackingUrl : undefined,
        adminNotes: typeof adminNotes === "string" ? adminNotes : undefined,
        deliveryAddress:
          deliveryAddress && typeof deliveryAddress === "object" ? deliveryAddress : undefined,
      }
    );

    await recordAuditLog({
      action: "ORDER_UPDATED",
      entityType: "order",
      entityId: orderId,
      summary: `Order ${orderId} updated -> ${nextStatus} (${paymentStatus || existing.paymentStatus})`,
      actor: admin.fullName || admin.email,
      details: statusNote,
    }).catch(console.error);

    return NextResponse.json({
      success: true,
      order: updated,
    });
  } catch (error) {
    console.error("Admin Update Order Error:", error);
    return NextResponse.json({ error: "Failed to update order." }, { status: 500 });
  }
}
