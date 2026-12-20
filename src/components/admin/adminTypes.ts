import type {
  Order,
  OrderStatus,
  PaymentStatus,
  DiscountCoupon,
  ConciergeRequest,
  ConciergeStatus,
  CategoryRecord,
  CommunicationLog,
  AuditLogEntry,
  StoreSettings,
  ProductAvailabilityStatus,
  SpreadsheetImportReport,
} from "@/lib/db";
import type { Review } from "@/data/reviews";
import type { MessagingProviderStatus } from "@/lib/messaging";
import type { DateRangePreset } from "@/lib/dateRange";

export type { AdminProfile } from "./AdminLoginCard";
export type {
  CategoryRecord,
  CommunicationLog,
  AuditLogEntry,
  StoreSettings,
  ProductAvailabilityStatus,
  SpreadsheetImportReport,
  MessagingProviderStatus,
  DateRangePreset,
};

export type AdminTabId =
  | "overview"
  | "products"
  | "categories"
  | "orders"
  | "customers"
  | "reviews"
  | "discounts"
  | "reports"
  | "communication"
  | "import-export"
  | "settings";

export interface AdminOverviewData {
  range: {
    preset: DateRangePreset;
    fromIso: string | null;
    toIso: string | null;
    label: string;
  };
  metrics: {
    totalSales: number;
    todaySales: number;
    monthSales: number;
    rangeSales: number;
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
    newCustomers: number;
    totalProducts: number;
    availableProductsCount: number;
    outOfStockCount: number;
    discountedProductsCount: number;
    activeDiscountsCount: number;
    totalDiscountsCount: number;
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
    availabilityStatus: ProductAvailabilityStatus;
    stockCount: number | null;
    primaryImage: string;
  }>;
  recentOrders: Order[];
  activeCoupons: DiscountCoupon[];
}

export interface AdminProductRow {
  id: string;
  slug: string;
  sku: string;
  name: string;
  frenchTitle: string;
  category: string;
  collection: string;
  shortDescription: string;
  description: string;
  story: string;
  catalogDefaultPrice: number;
  basePrice: number;
  effectivePrice: number;
  originalPrice: number | null;
  discountPercent: number;
  inStock: boolean;
  stockCount: number | null;
  availabilityStatus: ProductAvailabilityStatus;
  published: boolean;
  archived: boolean;
  isFeatured: boolean;
  isNew: boolean;
  isCustom: boolean;
  primaryImage: string;
  secondaryImage: string;
  galleryImages: string[];
  metal: string;
  weight: string;
  gemstone: string;
  caratWeight: string;
  clarity: string;
  colorGrade: string;
  cut: string;
  dimensions: string;
  certificate: string;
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
  marketingOptIn: boolean;
  notes: string;
  createdAt: string;
  lastLoginAt: string | null;
  orderCount: number;
  deliveredOrdersCount: number;
  cancelledOrdersCount: number;
  pendingOrdersCount: number;
  totalSpent: number;
  lastOrderAt: string | null;
  defaultAddress: {
    fullAddress: string;
    district: string;
    state: string;
    pinCode: string;
  } | null;
}

export interface CustomerInsightsData {
  topBySpend: AdminCustomerRow[];
  mostOrders: AdminCustomerRow[];
  frequentBuyersCount: number;
  firstTimeBuyersCount: number;
  inactiveRecentCount: number;
  pendingOrdersCount: number;
}

export interface CustomerFullProfile {
  id: string;
  fullName: string;
  email: string;
  mobile: string;
  role: "customer" | "admin";
  status: "active" | "suspended";
  marketingOptIn: boolean;
  notes: string;
  createdAt: string;
  updatedAt: string;
  lastLoginAt: string | null;
  addresses: Array<{
    id: string;
    fullName: string;
    mobile: string;
    fullAddress: string;
    district: string;
    state: string;
    pinCode: string;
    isDefault: boolean;
  }>;
  summary: {
    totalOrders: number;
    deliveredOrders: number;
    cancelledOrders: number;
    pendingOrders: number;
    totalSpent: number;
    lastOrderAt: string | null;
  };
  orders: Order[];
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

export const QUICK_ORDER_STATUS_OPTIONS: OrderStatus[] = [
  "ORDER PLACED",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "OUT FOR DELIVERY",
  "DELIVERED",
  "CANCELLED",
];

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  "ORDER PLACED": "Order Placed",
  CONFIRMED: "Order Confirmed",
  PROCESSING: "Processing",
  SHIPPED: "Shipped",
  "OUT FOR DELIVERY": "Out for Delivery",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
  "DELIVERY FAILED": "Delivery Failed",
  RETURNED: "Returned",
};

export const PAYMENT_STATUS_OPTIONS: PaymentStatus[] = [
  "PENDING",
  "PARTIAL",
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
  PARTIAL: "bg-sky-500/15 text-sky-300 border-sky-500/30",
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

export const AVAILABILITY_BADGES: Record<ProductAvailabilityStatus, { label: string; cls: string }> = {
  available: { label: "Available", cls: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30" },
  unsold: { label: "Unsold", cls: "bg-sky-500/15 text-sky-300 border-sky-500/30" },
  out_of_stock: { label: "Out of Stock", cls: "bg-red-500/15 text-red-300 border-red-500/30" },
  sold: { label: "Sold", cls: "bg-amber-500/15 text-amber-300 border-amber-500/30" },
};

export const DATE_PRESETS: Array<{ value: DateRangePreset; label: string }> = [
  { value: "all", label: "All Time" },
  { value: "today", label: "Today" },
  { value: "yesterday", label: "Yesterday" },
  { value: "7d", label: "Last 7 Days" },
  { value: "30d", label: "Last 30 Days" },
  { value: "month", label: "This Month" },
  { value: "last_month", label: "Last Month" },
  { value: "custom", label: "Custom Range" },
];
