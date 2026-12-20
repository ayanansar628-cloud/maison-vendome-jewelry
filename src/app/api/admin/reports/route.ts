import { NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/auth";
import { getAllOrders, getEffectiveCatalogProducts, getAllDiscounts } from "@/lib/db";
import { resolveDateBounds, isWithinResolvedRange } from "@/lib/dateRange";
import { generateCsv } from "@/lib/spreadsheet";

export async function GET(request: Request) {
  try {
    const admin = await getAuthenticatedAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const bounds = resolveDateBounds(
      searchParams.get("preset"),
      searchParams.get("from"),
      searchParams.get("to")
    );
    const paymentFilter = searchParams.get("paymentStatus") || "ALL";
    const statusFilter = searchParams.get("status") || "ALL";
    const categoryFilter = searchParams.get("category") || "ALL";
    const format = searchParams.get("format") || "json";

    const [orders, catalog, discounts] = await Promise.all([
      getAllOrders(),
      Promise.resolve(getEffectiveCatalogProducts({ includeUnpublished: true, includeArchived: true })),
      getAllDiscounts(),
    ]);

    const prodLookup = new Map(catalog.map((p) => [p.id, p]));

    let filteredOrders = orders;
    if (bounds.preset !== "all") {
      filteredOrders = filteredOrders.filter((o) => isWithinResolvedRange(o.createdAt, bounds));
    }
    if (paymentFilter !== "ALL") {
      filteredOrders = filteredOrders.filter((o) => o.paymentStatus === paymentFilter);
    }
    if (statusFilter !== "ALL") {
      filteredOrders = filteredOrders.filter((o) => o.orderStatus === statusFilter);
    }
    if (categoryFilter !== "ALL") {
      filteredOrders = filteredOrders.filter((o) =>
        o.items.some((it) => {
          const matched = prodLookup.get(it.productId) || catalog.find((p) => p.slug === it.slug);
          return matched?.category === categoryFilter;
        })
      );
    }

    const nonCancelled = filteredOrders.filter((o) => o.orderStatus !== "CANCELLED");
    const totalSales = nonCancelled.reduce((s, o) => s + o.total, 0);
    const grossSubtotal = nonCancelled.reduce((s, o) => s + o.subtotal, 0);
    const totalDiscounts = nonCancelled.reduce((s, o) => s + (o.discount || 0), 0);
    const paidSales = nonCancelled.reduce((s, o) => {
      if (o.paymentStatus === "PAID") return s + o.total;
      if (o.paymentStatus === "PARTIAL" && typeof o.amountPaidINR === "number") {
        return s + o.amountPaidINR / 86.5;
      }
      return s;
    }, 0);
    const pendingCodSales = nonCancelled.reduce((s, o) => {
      if (o.paymentStatus === "PENDING") return s + o.total;
      if (o.paymentStatus === "PARTIAL" && typeof o.balanceDueINR === "number") {
        return s + o.balanceDueINR / 86.5;
      }
      return s;
    }, 0);

    // Daily trend breakdown
    const dailyMap = new Map<string, { date: string; orders: number; sales: number }>();
    for (const o of nonCancelled) {
      const day = o.createdAt.slice(0, 10);
      const entry = dailyMap.get(day) || { date: day, orders: 0, sales: 0 };
      entry.orders += 1;
      entry.sales += o.total;
      dailyMap.set(day, entry);
    }
    const dailyBreakdown = Array.from(dailyMap.values()).sort((a, b) =>
      b.date.localeCompare(a.date)
    );

    // Product breakdown
    const productStats = new Map<
      string,
      { productId: string; name: string; category: string; units: number; sales: number }
    >();
    const categoryStats = new Map<
      string,
      { category: string; units: number; sales: number }
    >();

    for (const o of nonCancelled) {
      for (const item of o.items) {
        const prod = prodLookup.get(item.productId) || catalog.find((p) => p.slug === item.slug);
        const cat = prod?.category || "Other";
        if (categoryFilter !== "ALL" && cat !== categoryFilter) continue;

        const pEntry = productStats.get(item.productId) || {
          productId: item.productId,
          name: item.name,
          category: cat,
          units: 0,
          sales: 0,
        };
        pEntry.units += item.quantity;
        pEntry.sales += item.subtotal;
        productStats.set(item.productId, pEntry);

        const cEntry = categoryStats.get(cat) || { category: cat, units: 0, sales: 0 };
        cEntry.units += item.quantity;
        cEntry.sales += item.subtotal;
        categoryStats.set(cat, cEntry);
      }
    }

    if (format === "csv") {
      const headers = [
        "OrderID",
        "Date",
        "CustomerName",
        "CustomerEmail",
        "CustomerMobile",
        "ItemsCount",
        "SubtotalUSD",
        "DiscountUSD",
        "PromoCode",
        "TotalUSD",
        "OrderStatus",
        "PaymentStatus",
        "District",
        "State",
        "PINCode",
      ];
      const csvRows = filteredOrders.map((o) => ({
        OrderID: o.id,
        Date: o.createdAt.slice(0, 10),
        CustomerName: o.customerName,
        CustomerEmail: o.customerEmail,
        CustomerMobile: o.customerMobile,
        ItemsCount: o.items.reduce((s, i) => s + i.quantity, 0),
        SubtotalUSD: o.subtotal,
        DiscountUSD: o.discount || 0,
        PromoCode: o.promoCode || "",
        TotalUSD: o.total,
        OrderStatus: o.orderStatus,
        PaymentStatus: o.paymentStatus,
        District: o.deliveryAddress.district,
        State: o.deliveryAddress.state,
        PINCode: o.deliveryAddress.pinCode,
      }));
      const csvContent = generateCsv(headers, csvRows);
      return new NextResponse(csvContent, {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="sales-report-${new Date().toISOString().slice(0, 10)}.csv"`,
        },
      });
    }

    return NextResponse.json({
      range: bounds,
      summary: {
        ordersCount: filteredOrders.length,
        activeOrdersCount: nonCancelled.length,
        cancelledOrdersCount: filteredOrders.filter((o) => o.orderStatus === "CANCELLED").length,
        deliveredOrdersCount: filteredOrders.filter((o) => o.orderStatus === "DELIVERED").length,
        totalSales,
        grossSubtotal,
        totalDiscounts,
        paidSales,
        pendingCodSales,
        averageOrderValue:
          nonCancelled.length > 0 ? Math.round(totalSales / nonCancelled.length) : 0,
        activeCouponRedemptions: discounts.reduce((s, d) => s + (d.usedCount || 0), 0),
      },
      dailyBreakdown,
      productBreakdown: Array.from(productStats.values()).sort((a, b) => b.sales - a.sales),
      categoryBreakdown: Array.from(categoryStats.values()).sort((a, b) => b.sales - a.sales),
      orders: filteredOrders,
    });
  } catch (error) {
    console.error("Admin Sales Report Error:", error);
    return NextResponse.json({ error: "Failed to compute sales report." }, { status: 500 });
  }
}

