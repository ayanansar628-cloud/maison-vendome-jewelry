import { NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/auth";
import {
  getAllOrders,
  getAllCustomers,
  getAllDiscounts,
  getEffectiveCatalogProducts,
  getStoreSettings,
  OrderStatus,
} from "@/lib/db";
import { resolveDateBounds, isWithinResolvedRange } from "@/lib/dateRange";

const ALL_STATUSES: OrderStatus[] = [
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
    const bounds = resolveDateBounds(
      searchParams.get("preset"),
      searchParams.get("from"),
      searchParams.get("to")
    );

    const [orders, customers, discounts, products, settings] = await Promise.all([
      getAllOrders(),
      getAllCustomers(),
      getAllDiscounts(),
      Promise.resolve(
        getEffectiveCatalogProducts({ includeUnpublished: true, includeArchived: false })
      ),
      Promise.resolve(getStoreSettings()),
    ]);

    const todayBounds = resolveDateBounds("today");
    const monthBounds = resolveDateBounds("month");

    const allNonCancelled = orders.filter((o) => o.orderStatus !== "CANCELLED");
    const totalSalesAllTime = allNonCancelled.reduce((sum, o) => sum + o.total, 0);
    const todaySales = allNonCancelled
      .filter((o) => isWithinResolvedRange(o.createdAt, todayBounds))
      .reduce((sum, o) => sum + o.total, 0);
    const monthSales = allNonCancelled
      .filter((o) => isWithinResolvedRange(o.createdAt, monthBounds))
      .reduce((sum, o) => sum + o.total, 0);

    const scopedOrders =
      bounds.preset === "all"
        ? orders
        : orders.filter((o) => isWithinResolvedRange(o.createdAt, bounds));

    const activeOrders = scopedOrders.filter((o) => o.orderStatus !== "CANCELLED");
    const cancelledOrders = scopedOrders.filter((o) => o.orderStatus === "CANCELLED");

    const rangeSales = activeOrders.reduce((sum, o) => sum + o.total, 0);
    const grossSales = activeOrders.reduce((sum, o) => sum + o.subtotal, 0);
    const totalDiscountsGranted = activeOrders.reduce(
      (sum, o) => sum + (o.discount || 0),
      0
    );
    const paidRevenue = activeOrders.reduce((sum, o) => {
      if (o.paymentStatus === "PAID") return sum + o.total;
      if (o.paymentStatus === "PARTIAL" && typeof o.amountPaidINR === "number") {
        return sum + o.amountPaidINR / 86.5;
      }
      return sum;
    }, 0);
    const codPendingAmount = activeOrders.reduce((sum, o) => {
      if (o.paymentStatus === "PENDING") return sum + o.total;
      if (o.paymentStatus === "PARTIAL" && typeof o.balanceDueINR === "number") {
        return sum + o.balanceDueINR / 86.5;
      }
      return sum;
    }, 0);
    const averageOrderValue =
      activeOrders.length > 0 ? Math.round(rangeSales / activeOrders.length) : 0;

    const deliveredOrdersCount = scopedOrders.filter(
      (o) => o.orderStatus === "DELIVERED"
    ).length;
    const pendingFulfillmentCount = scopedOrders.filter((o) =>
      ["ORDER PLACED", "CONFIRMED", "PROCESSING", "SHIPPED", "OUT FOR DELIVERY"].includes(
        o.orderStatus
      )
    ).length;

    const statusDistribution = ALL_STATUSES.map((status) => {
      const matching = scopedOrders.filter((o) => o.orderStatus === status);
      return {
        status,
        count: matching.length,
        value: matching.reduce((sum, o) => sum + o.total, 0),
      };
    });

    const productLookup = new Map(products.map((p) => [p.id, p]));
    const productSalesMap = new Map<
      string,
      { productId: string; units: number; revenue: number }
    >();
    const categorySalesMap = new Map<
      string,
      { category: string; units: number; revenue: number }
    >();

    for (const order of activeOrders) {
      for (const item of order.items) {
        const canonical =
          productLookup.get(item.productId) ||
          products.find((p) => p.slug === item.slug);
        const category = canonical?.category || "Other";

        const existingProd = productSalesMap.get(item.productId) || {
          productId: item.productId,
          units: 0,
          revenue: 0,
        };
        existingProd.units += item.quantity;
        existingProd.revenue += item.subtotal;
        productSalesMap.set(item.productId, existingProd);

        const existingCat = categorySalesMap.get(category) || {
          category,
          units: 0,
          revenue: 0,
        };
        existingCat.units += item.quantity;
        existingCat.revenue += item.subtotal;
        categorySalesMap.set(category, existingCat);
      }
    }

    const topProducts = products
      .map((p) => {
        const stats = productSalesMap.get(p.id) || { units: 0, revenue: 0 };
        return {
          id: p.id,
          slug: p.slug,
          name: p.name,
          category: p.category,
          price: p.price,
          discountPercent: p.discountPercent,
          inStock: p.inStock,
          stockCount: p.stockCount,
          primaryImage: p.primaryImage,
          unitsSold: stats.units,
          revenue: stats.revenue,
        };
      })
      .sort((a, b) => b.revenue - a.revenue || b.unitsSold - a.unitsSold)
      .slice(0, 6);

    const categoryRevenue = Array.from(categorySalesMap.values()).sort(
      (a, b) => b.revenue - a.revenue
    );

    const threshold = Math.max(1, settings.lowStockThreshold || 2);
    const lowStockProducts = products
      .filter(
        (p) =>
          !p.inStock ||
          p.availabilityStatus === "sold" ||
          (typeof p.stockCount === "number" && p.stockCount <= threshold)
      )
      .map((p) => ({
        id: p.id,
        name: p.name,
        category: p.category,
        inStock: p.inStock,
        availabilityStatus: p.availabilityStatus,
        stockCount: p.stockCount ?? null,
        primaryImage: p.primaryImage,
      }));

    const clientCustomers = customers.filter((c) => c.role !== "admin");
    const newCustomersInRange =
      bounds.preset === "all"
        ? clientCustomers.filter((c) => isWithinResolvedRange(c.createdAt, monthBounds)).length
        : clientCustomers.filter((c) => isWithinResolvedRange(c.createdAt, bounds)).length;

    const availableProductsCount = products.filter(
      (p) => p.published && p.inStock && p.availabilityStatus !== "sold"
    ).length;
    const outOfStockCount = products.filter(
      (p) => !p.inStock || p.availabilityStatus === "out_of_stock" || p.availabilityStatus === "sold"
    ).length;

    const activeDiscounts = discounts.filter((d) => d.isActive);

    return NextResponse.json({
      range: bounds,
      metrics: {
        totalSales: totalSalesAllTime,
        todaySales,
        monthSales,
        rangeSales,
        totalRevenue: rangeSales,
        grossSales,
        totalDiscountsGranted,
        paidRevenue,
        codPendingAmount,
        averageOrderValue,
        totalOrders: scopedOrders.length,
        activeOrdersCount: activeOrders.length,
        cancelledOrdersCount: cancelledOrders.length,
        deliveredOrdersCount,
        pendingFulfillmentCount,
        totalCustomers: clientCustomers.length,
        newCustomers: newCustomersInRange,
        totalProducts: products.length,
        availableProductsCount,
        outOfStockCount,
        discountedProductsCount: products.filter((p) => p.discountPercent > 0).length,
        activeDiscountsCount: activeDiscounts.length,
        totalDiscountsCount: discounts.length,
      },
      statusDistribution,
      categoryRevenue,
      topProducts,
      lowStockProducts,
      recentOrders: scopedOrders.slice(0, 8),
      activeCoupons: activeDiscounts.slice(0, 5),
    });
  } catch (error) {
    console.error("Admin Overview Error:", error);
    return NextResponse.json(
      { error: "Failed to load admin overview metrics." },
      { status: 500 }
    );
  }
}
