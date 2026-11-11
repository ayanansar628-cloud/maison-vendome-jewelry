import { NextResponse } from "next/server";
import { getAuthenticatedCustomer } from "@/lib/auth";
import { getAllOrders, getOrderById, updateOrderStatus, OrderStatus, PaymentStatus } from "@/lib/db";
import { sendEmailNotification } from "@/lib/email";

export async function GET(request: Request) {
  try {
    const customer = await getAuthenticatedCustomer();
    if (!customer || customer.role !== "admin") {
      return NextResponse.json(
        { error: "Access denied. Administrator privilege required." },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q")?.toLowerCase().trim();
    const status = searchParams.get("status");

    let orders = await getAllOrders();

    if (query) {
      orders = orders.filter(
        (o) =>
          o.id.toLowerCase().includes(query) ||
          o.customerName.toLowerCase().includes(query) ||
          o.customerEmail.toLowerCase().includes(query) ||
          o.customerMobile.includes(query)
      );
    }

    if (status && status !== "ALL") {
      orders = orders.filter((o) => o.orderStatus === status);
    }

    return NextResponse.json({ orders });
  } catch (error) {
    console.error("Admin Orders GET Error:", error);
    return NextResponse.json({ error: "Failed to fetch orders." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const customer = await getAuthenticatedCustomer();
    if (!customer || customer.role !== "admin") {
      return NextResponse.json(
        { error: "Access denied. Administrator privilege required." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { orderId, orderStatus, paymentStatus, note } = body;

    if (!orderId) {
      return NextResponse.json({ error: "Order ID is required." }, { status: 400 });
    }

    const currentOrder = await getOrderById(orderId);
    if (!currentOrder) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    const statusNote =
      note ||
      `Order status updated to ${orderStatus} by Maison Vendôme Atelier Director.`;

    const updated = await updateOrderStatus(
      orderId,
      orderStatus as OrderStatus,
      statusNote,
      customer.fullName,
      paymentStatus as PaymentStatus | undefined
    );

    // Send email notification for important status changes
    if (updated) {
      sendEmailNotification({
        to: updated.customerEmail,
        recipientName: updated.customerName,
        subject: `Order Update: ${updated.id} • ${orderStatus}`,
        template: "ORDER_STATUS_UPDATE",
        data: {
          orderId: updated.id,
          status: orderStatus,
          note: statusNote,
        },
      }).catch(console.error);
    }

    return NextResponse.json({
      success: true,
      message: `Order ${orderId} updated to ${orderStatus}.`,
      order: updated,
    });
  } catch (error) {
    console.error("Admin Orders PATCH Error:", error);
    return NextResponse.json({ error: "Failed to update order status." }, { status: 500 });
  }
}

