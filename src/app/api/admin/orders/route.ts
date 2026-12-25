import { NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/auth";
import {
  getAllOrders,
  getOrderById,
  updateOrderStatus,
  recordAuditLog,
  writeDb,
  syncDbFromBlob,
  OrderStatus,
  PaymentStatus,
  Order,
} from "@/lib/db";
import { resolveDateBounds, isWithinResolvedRange } from "@/lib/dateRange";
import {
  isRazorpayConfigured,
  fetchRecentRazorpayOrders,
  USD_TO_INR,
  DELIVERY_FEE_USD,
} from "@/lib/razorpay-server";

async function reconcilePaidRazorpayOrders(existingOrders: Order[]): Promise<Order[]> {
  if (!isRazorpayConfigured()) return existingOrders;
  try {
    const rzpOrders = await fetchRecentRazorpayOrders(50);
    const knownIds = new Set(
      existingOrders.map((o) => o.razorpayOrderId).filter((id): id is string => Boolean(id))
    );

    const missingPaid: Order[] = [];
    for (const ro of rzpOrders) {
      if (knownIds.has(ro.id)) continue;
      if (ro.status !== "paid" && !(ro.amount_paid && ro.amount_paid > 0)) continue;

      const notes = ro.notes || {};
      const captured = (ro.payments?.items || []).find(
        (p) => p.status === "captured" || p.status === "authorized"
      );
      const paidINR = Math.round((ro.amount_paid || captured?.amount || ro.amount || 0) / 100);
      const totalINR = Number(notes.total_inr) || paidINR;
      const isPartial = notes.payment_mode === "PARTIAL_COD_ADVANCE";
      const balanceDueINR = isPartial ? Math.max(0, totalINR - paidINR) : 0;
      const createdAt = new Date((ro.created_at || Math.floor(Date.now() / 1000)) * 1000).toISOString();
      const itemLabel = notes.items || "BRUIN Razorpay Order";

      missingPaid.push({
        id: ro.receipt || `RZP-${ro.id.slice(-8).toUpperCase()}`,
        customerId: `rzp_cust_${ro.id}`,
        customerName: notes.customer_name || "Razorpay Customer",
        customerEmail: notes.customer_email || captured?.email || "customer@bruin.co.in",
        customerMobile: notes.customer_mobile || String(captured?.contact || "").replace(/\D/g, "").slice(-10),
        items: [
          {
            productId: `rzp-${ro.id}`,
            slug: "",
            name: itemLabel,
            image: "/images/bruin-logo.png",
            price: Number(((totalINR - 99) / USD_TO_INR).toFixed(4)),
            quantity: 1,
            subtotal: Number(((totalINR - 99) / USD_TO_INR).toFixed(4)),
          },
        ],
        subtotal: Number((Math.max(0, totalINR - 99) / USD_TO_INR).toFixed(4)),
        shipping: DELIVERY_FEE_USD,
        giftWrap: false,
        total: Number((totalINR / USD_TO_INR).toFixed(4)),
        deliveryAddress: {
          fullName: notes.customer_name || "Razorpay Customer",
          mobile: notes.customer_mobile || "",
          fullAddress: "Check Razorpay Dashboard / Contact Customer to confirm street address",
          district: "Recovered from Razorpay",
          state: "India",
          pinCode: notes.pincode || "",
        },
        paymentMethod: isPartial ? "PARTIAL_COD" : "RAZORPAY",
        paymentStatus: isPartial ? "PARTIAL" : "PAID",
        razorpayOrderId: ro.id,
        razorpayPaymentId: captured?.id,
        amountPaidINR: paidINR,
        balanceDueINR,
        orderStatus: "CONFIRMED",
        adminNotes: "Auto-synced directly from Razorpay API so no paid order is ever missed.",
        statusTimeline: [
          {
            status: "CONFIRMED",
            timestamp: createdAt,
            note: `Auto-recovered from Razorpay (${captured?.id || ro.id}). Paid ₹${paidINR}.`,
          },
        ],
        createdAt,
        updatedAt: new Date().toISOString(),
      });
    }

    if (missingPaid.length > 0) {
      await writeDb((db) => {
        const dbKnown = new Set(db.orders.map((o) => o.razorpayOrderId).filter(Boolean));
        for (const m of missingPaid) {
          if (!dbKnown.has(m.razorpayOrderId)) {
            db.orders.unshift(m);
          }
        }
      }).catch(() => {});
      return [...missingPaid, ...existingOrders].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    }
    return existingOrders;
  } catch {
    return existingOrders;
  }
}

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

const VALID_PAYMENT_STATUSES: PaymentStatus[] = ["PENDING", "PARTIAL", "PAID", "REFUNDED"];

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
    await syncDbFromBlob(true).catch(() => {});
    const query = searchParams.get("q")?.toLowerCase().trim();
    const status = searchParams.get("status");
    const paymentStatus = searchParams.get("paymentStatus");
    const customerId = searchParams.get("customerId")?.trim();
    const bounds = resolveDateBounds(
      searchParams.get("preset"),
      searchParams.get("from"),
      searchParams.get("to")
    );

    const rawOrders = await getAllOrders();
    const allOrders = await reconcilePaidRazorpayOrders(rawOrders);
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
    }, {
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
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

    await syncDbFromBlob(true).catch(() => {});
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
