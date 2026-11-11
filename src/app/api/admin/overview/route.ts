import { NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/auth";
import {
  getAllOrders,
  getAllCustomers,
  getAllDiscounts,
  getEffectiveCatalogProducts,
  getAllReviews,
  getAllConciergeRequests,
  OrderStatus,
} from "@/lib/db";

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

export async function GET() {
  try {
    const admin = await getAuthenticatedAdmin();
    if (!admin) {
      return NextResponse.json(
        { error: "Unauthorized. Administrator credentials required." },
        { status: 403 }
      );
    }

    const [orders, customers, discounts, products, reviews, conciergeRequests] =
      await Promise.all([
        getAllOrders(),
        getAllCustomers(),
        getAllDiscounts(),
        Promise.resolve(getEffectiveCatalogProducts()),
        getAllReviews(),
        getAllConciergeRequests(),
      ]);

    const activeOrders = orders.filter((o) => o.orderStatus !== "CANCELLED");
    const cancelledOrders = orders.filter((o) => o.orderStatus === "CANCELLED");

    const totalRevenue = activeOrders.reduce((sum, o) => sum + o.total, 0);
    const grossSales = activeOrders.reduce((sum, o) => sum + o.subtotal, 0);
    const totalDiscountsGranted = activeOrders.reduce(
      (sum, o) => sum + (o.discount || 0),
      0
    );
    const paidRevenue = activeOrders
      .filter((o) => o.paymentStatus === "PAID")
      .reduce((sum, o) => sum + o.total, 0);
    const codPendingAmount = activeOrders
      .filter((o) => o.paymentStatus === "PENDING")
      .reduce((sum, o) => sum + o.total, 0);
    const averageOrderValue =
      activeOrders.length > 0 ? Math.round(totalRevenue / activeOrders.length) : 0;

    const deliveredOrdersCount = orders.filter(
      (o) => o.orderStatus === "DELIVERED"
    ).length;
    const pendingFulfillmentCount = orders.filter((o) =>
      ["ORDER PLACED", "CONFIRMED", "PROCESSING", "SHIPPED", "OUT FOR DELIVERY"].includes(
        o.orderStatus
      )
    ).length;

    const statusDistribution = ALL_STATUSES.map((status) => {
      const matching = orders.filter((o) => o.orderStatus === status);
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
        const category = canonical?.category || "Haute Joaillerie";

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

    const lowStockProducts = products
      .filter(
        (p) =>
          !p.inStock ||
          (typeof p.stockCount === "number" && p.stockCount <= 3)
      )
      .map((p) => ({
        id: p.id,
        name: p.name,
        category: p.category,
        inStock: p.inStock,
        stockCount: p.stockCount ?? null,
        primaryImage: p.primaryImage,
      }));

    const clientCustomers = customers.filter((c) => c.role !== "admin");
    const activeDiscounts = discounts.filter((d) => d.isActive);
    const totalCouponRedemptions = discounts.reduce(
      (sum, d) => sum + (d.usedCount || 0),
      0
    );
    const pendingReviewsCount = reviews.filter(
      (r) => r.status === "pending"
    ).length;
    const newConciergeCount = conciergeRequests.filter(
      (c) => c.status === "NEW"
    ).length;

    return NextResponse.json({
      metrics: {
        totalRevenue,
        grossSales,
        totalDiscountsGranted,
        paidRevenue,
        codPendingAmount,
        averageOrderValue,
        totalOrders: orders.length,
        activeOrdersCount: activeOrders.length,
        cancelledOrdersCount: cancelledOrders.length,
        deliveredOrdersCount,
        pendingFulfillmentCount,
        totalCustomers: clientCustomers.length,
        totalAccounts: customers.length,
        activeDiscountsCount: activeDiscounts.length,
        totalDiscountsCount: discounts.length,
        totalCouponRedemptions,
        pendingReviewsCount,
        totalReviewsCount: reviews.length,
        newConciergeCount,
        totalConciergeCount: conciergeRequests.length,
        discountedProductsCount: products.filter((p) => p.discountPercent > 0).length,
        outOfStockCount: products.filter((p) => !p.inStock).length,
      },
      statusDistribution,
      categoryRevenue,
      topProducts,
      lowStockProducts,
      recentOrders: orders.slice(0, 6),
      activeCoupons: activeDiscounts.slice(0, 5),
      recentConcierge: conciergeRequests.slice(0, 5),
    });
  } catch (error) {
    console.error("Admin Overview Error:", error);
    return NextResponse.json(
      { error: "Failed to load Maison Vendôme command metrics." },
      { status: 500 }
    );
  }
}
