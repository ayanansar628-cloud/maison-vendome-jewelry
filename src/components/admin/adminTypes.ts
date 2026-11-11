import type { Order, OrderStatus, PaymentStatus, DiscountCoupon, ConciergeRequest, ConciergeStatus } from "@/lib/db";
import type { Review } from "@/data/reviews";

export type { AdminProfile } from "./AdminLoginCard";

export interface AdminOverviewData {
  metrics: {
    totalRevenue: number;
    grossSales: number;
    totalDiscountsGranted: number;
    paidRevenue: number;
    codPendingAmount: number;
    averageOrderValue: number;
    totalOrders: number;
    activeOrdersCount: number;
    cancelledOrdersCount: number;
    deliveredOrdersCount: number;
    pendingFulfillmentCount: number;
    totalCustomers: number;
    totalAccounts: number;
    activeDiscountsCount: number;
    totalDiscountsCount: number;
    totalCouponRedemptions: number;
    pendingReviewsCount: number;
    totalReviewsCount: number;
    newConciergeCount: number;
    totalConciergeCount: number;
    discountedProductsCount: number;
    outOfStockCount: number;
  };
  statusDistribution: Array<{ status: OrderStatus; count: number; value: number }>;
  categoryRevenue: Array<{ category: string; units: number; revenue: number }>;
  topProducts: Array<{
    id: string;
    slug: string;
    name: string;
    category: string;
    price: number;
    discountPercent: number;
    inStock: boolean;
    stockCount?: number | null;
    primaryImage: string;
    unitsSold: number;
    revenue: number;
  }>;
  lowStockProducts: Array<{
    id: string;
    name: string;
    category: string;
    inStock: boolean;
    stockCount: number | null;
    primaryImage: string;
  }>;
  recentOrders: Order[];
  activeCoupons: DiscountCoupon[];
  recentConcierge: ConciergeRequest[];
}

export interface AdminProductRow {
  id: string;
  slug: string;
  name: string;
  category: string;
  collection: string;
  catalogDefaultPrice: number;
  basePrice: number;
  effectivePrice: number;
  discountPercent: number;
  inStock: boolean;
  stockCount: number | null;
  isFeatured: boolean;
  isNew: boolean;
  primaryImage: string;
  unitsSold: number;
  revenue: number;
}

export interface AdminCustomerRow {
  id: string;
  fullName: string;
  email: string;
  mobile: string;
  role: "customer" | "admin";
  status: "active" | "suspended";
  createdAt: string;
  lastLoginAt: string | null;
  orderCount: number;
  totalSpent: number;
  lastOrderAt: string | null;
  defaultAddress: {
    fullAddress: string;
    district: string;
    state: string;
    pinCode: string;
  } | null;
}

export type AdminReviewRow = Review;
export type AdminConciergeRow = ConciergeRequest;
export type AdminOrderRow = Order;
export type AdminDiscountRow = DiscountCoupon;

export const ORDER_STATUS_OPTIONS: OrderStatus[] = [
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

export const PAYMENT_STATUS_OPTIONS: PaymentStatus[] = [
  "PENDING",
  "PAID",
  "REFUNDED",
];

export const CONCIERGE_STATUS_OPTIONS: ConciergeStatus[] = [
  "NEW",
  "CONTACTED",
  "SCHEDULED",
  "COMPLETED",
  "ARCHIVED",
];

export const ORDER_STATUS_BADGES: Record<OrderStatus, string> = {
  "ORDER PLACED": "bg-sky-500/15 text-sky-300 border-sky-500/30",
  CONFIRMED: "bg-indigo-500/15 text-indigo-300 border-indigo-500/30",
  PROCESSING: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  SHIPPED: "bg-violet-500/15 text-violet-300 border-violet-500/30",
  "OUT FOR DELIVERY": "bg-cyan-500/15 text-cyan-300 border-cyan-500/30",
  DELIVERED: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  CANCELLED: "bg-rose-500/15 text-rose-300 border-rose-500/30",
  "DELIVERY FAILED": "bg-red-500/15 text-red-300 border-red-500/30",
  RETURNED: "bg-orange-500/15 text-orange-300 border-orange-500/30",
};

export const PAYMENT_STATUS_BADGES: Record<PaymentStatus, string> = {
  PENDING: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  PAID: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  REFUNDED: "bg-rose-500/15 text-rose-300 border-rose-500/30",
};

export const CONCIERGE_STATUS_BADGES: Record<ConciergeStatus, string> = {
  NEW: "bg-sky-500/15 text-sky-300 border-sky-500/30",
  CONTACTED: "bg-indigo-500/15 text-indigo-300 border-indigo-500/30",
  SCHEDULED: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  COMPLETED: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  ARCHIVED: "bg-white/10 text-white/50 border-white/15",
};

export const CATALOG_CATEGORIES = [
  { value: "all", label: "All Categories" },
  { value: "necklaces", label: "Necklaces & Rivières" },
  { value: "rings", label: "Solitaire & Statement Rings" },
  { value: "earrings", label: "Chandelier & Fine Earrings" },
  { value: "bracelets", label: "Tennis Bracelets" },
  { value: "bangles", label: "Sculpted Bangles & Cuffs" },
  { value: "bridal", label: "Bridal Vault & Sets" },
] as const;
