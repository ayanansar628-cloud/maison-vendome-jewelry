"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  LayoutDashboard,
  PackageCheck,
  Tag,
  Gem,
  Users,
  MessageSquareHeart,
  LogOut,
  RefreshCw,
  ExternalLink,
  Search,
  Plus,
  Copy,
  Check,
  Edit3,
  Trash2,
  Download,
  ShieldCheck,
  AlertTriangle,
  Star,
  CalendarClock,
  SlidersHorizontal,
} from "lucide-react";
import { useCurrency } from "@/context/CurrencyContext";
import { AdminLoginCard } from "./AdminLoginCard";
import {
  OrderDossierModal,
  DiscountFormModal,
  ProductOfferModal,
} from "./AdminModals";
import {
  AdminProfile,
  AdminOverviewData,
  AdminOrderRow,
  AdminDiscountRow,
  AdminProductRow,
  AdminCustomerRow,
  AdminReviewRow,
  AdminConciergeRow,
  ORDER_STATUS_OPTIONS,
  PAYMENT_STATUS_OPTIONS,
  CONCIERGE_STATUS_OPTIONS,
  ORDER_STATUS_BADGES,
  PAYMENT_STATUS_BADGES,
  CONCIERGE_STATUS_BADGES,
  CATALOG_CATEGORIES,
} from "./adminTypes";
import type { ConciergeStatus } from "@/lib/db";

type AdminTab =
  | "overview"
  | "orders"
  | "discounts"
  | "products"
  | "customers"
  | "engagement";

function csvEscape(val: unknown): string {
  const str = String(val ?? "");
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

async function fetchAdminDatasets() {
  const [ovRes, ordRes, discRes, prodRes, custRes, revRes, concRes] =
    await Promise.all([
      fetch("/api/admin/overview"),
      fetch("/api/admin/orders"),
      fetch("/api/admin/discounts"),
      fetch("/api/admin/products"),
      fetch("/api/admin/customers"),
      fetch("/api/admin/reviews"),
      fetch("/api/admin/concierge"),
    ]);

  if (ovRes.status === 403 || ordRes.status === 403) {
    return { unauthorized: true as const };
  }

  const [ovData, ordData, discData, prodData, custData, revData, concData] =
    await Promise.all([
      ovRes.json(),
      ordRes.json(),
      discRes.json(),
      prodRes.json(),
      custRes.json(),
      revRes.json(),
      concRes.json(),
    ]);

  return {
    unauthorized: false as const,
    overview: ovRes.ok ? (ovData as AdminOverviewData) : null,
    orders: ordRes.ok ? ((ordData.orders || []) as AdminOrderRow[]) : null,
    discounts: discRes.ok ? ((discData.discounts || []) as AdminDiscountRow[]) : null,
    products: prodRes.ok ? ((prodData.products || []) as AdminProductRow[]) : null,
    customers: custRes.ok ? ((custData.customers || []) as AdminCustomerRow[]) : null,
    reviews: revRes.ok ? ((revData.reviews || []) as AdminReviewRow[]) : null,
    concierge: concRes.ok ? ((concData.requests || []) as AdminConciergeRow[]) : null,
  };
}

export function AdminDashboardClient() {
  const { currency, setCurrency, formatPrice } = useCurrency();

  const [authChecking, setAuthChecking] = useState(true);
  const [admin, setAdmin] = useState<AdminProfile | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [toast, setToast] = useState<string>("");

  // Dataset states
  const [overview, setOverview] = useState<AdminOverviewData | null>(null);
  const [orders, setOrders] = useState<AdminOrderRow[]>([]);
  const [discounts, setDiscounts] = useState<AdminDiscountRow[]>([]);
  const [products, setProducts] = useState<AdminProductRow[]>([]);
  const [customers, setCustomers] = useState<AdminCustomerRow[]>([]);
  const [reviews, setReviews] = useState<AdminReviewRow[]>([]);
  const [concierge, setConcierge] = useState<AdminConciergeRow[]>([]);

  // Order tab filters
  const [orderSearch, setOrderSearch] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState("ALL");
  const [orderPaymentFilter, setOrderPaymentFilter] = useState("ALL");
  const [orderCustomerFilter, setOrderCustomerFilter] = useState<{
    id: string;
    name: string;
  } | null>(null);

  // Discount tab state
  const [discountFilter, setDiscountFilter] = useState<"ALL" | "ACTIVE" | "PAUSED">("ALL");
  const [copiedCode, setCopiedCode] = useState("");
  const [confirmDeleteDiscountId, setConfirmDeleteDiscountId] = useState<string | null>(null);

  // Product tab state
  const [productSearch, setProductSearch] = useState("");
  const [productCategoryFilter, setProductCategoryFilter] = useState("all");
  const [productQuickFilter, setProductQuickFilter] = useState<"ALL" | "DISCOUNTED" | "OUT_OF_STOCK">("ALL");

  // Customer tab state
  const [customerSearch, setCustomerSearch] = useState("");

  // Engagement tab state
  const [reviewFilter, setReviewFilter] = useState<"ALL" | "approved" | "pending">("ALL");
  const [confirmDeleteReviewId, setConfirmDeleteReviewId] = useState<string | null>(null);
  const [conciergeFilter, setConciergeFilter] = useState<string>("ALL");
  const [confirmDeleteConciergeId, setConfirmDeleteConciergeId] = useState<string | null>(null);
  const [conciergeNotesDraft, setConciergeNotesDraft] = useState<Record<string, string>>({});

  // Modals
  const [selectedOrder, setSelectedOrder] = useState<AdminOrderRow | null>(null);
  const [discountModalOpen, setDiscountModalOpen] = useState(false);
  const [editingDiscount, setEditingDiscount] = useState<AdminDiscountRow | null>(null);
  const [editingProduct, setEditingProduct] = useState<AdminProductRow | null>(null);
  const [nowTimestamp, setNowTimestamp] = useState(0);

  const showToast = useCallback((message: string) => {
    setToast(message);
    setTimeout(() => {
      setToast((prev) => (prev === message ? "" : prev));
    }, 3600);
  }, []);

  const applyDatasets = useCallback(
    (result: Awaited<ReturnType<typeof fetchAdminDatasets>>) => {
      if (result.unauthorized) {
        setAdmin(null);
        return;
      }
      setNowTimestamp(Date.now());
      if (result.overview) setOverview(result.overview);
      if (result.orders) setOrders(result.orders);
      if (result.discounts) setDiscounts(result.discounts);
      if (result.products) setProducts(result.products);
      if (result.customers) setCustomers(result.customers);
      if (result.reviews) setReviews(result.reviews);
      if (result.concierge) {
        setConcierge(result.concierge);
        const notesInit: Record<string, string> = {};
        for (const r of result.concierge) {
          notesInit[r.id] = r.notes || "";
        }
        setConciergeNotesDraft(notesInit);
      }
    },
    []
  );

  const loadAllData = useCallback(async () => {
    try {
      const result = await fetchAdminDatasets();
      applyDatasets(result);
    } catch {
      showToast("Could not refresh one or more admin datasets.");
    } finally {
      setIsRefreshing(false);
    }
  }, [applyDatasets, showToast]);

  const handleManualRefresh = useCallback(() => {
    setIsRefreshing(true);
    void loadAllData();
  }, [loadAllData]);

  const refreshOverviewAndLists = useCallback(async () => {
    await loadAllData();
  }, [loadAllData]);

  useEffect(() => {
    const checkSession = async () => {
      try {
        const res = await fetch("/api/admin/auth/me");
        const data = await res.json();
        if (res.ok && data.authenticated && data.admin) {
          setAdmin(data.admin);
        } else {
          setAdmin(null);
        }
      } catch {
        setAdmin(null);
      } finally {
        setAuthChecking(false);
      }
    };
    void checkSession();
  }, []);

  useEffect(() => {
    if (!admin) return;
    let cancelled = false;
    const initDashboard = async () => {
      try {
        const result = await fetchAdminDatasets();
        if (!cancelled) applyDatasets(result);
      } catch {
        if (!cancelled) showToast("Could not refresh one or more admin datasets.");
      }
    };
    void initDashboard();
    return () => {
      cancelled = true;
    };
  }, [admin, applyDatasets, showToast]);

  const handleLogout = async () => {
    await fetch("/api/admin/auth/logout", { method: "POST" }).catch(() => null);
    setAdmin(null);
    setOverview(null);
  };

  // Filtered collections
  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((o) => {
      if (orderCustomerFilter && o.customerId !== orderCustomerFilter.id) return false;
      if (orderStatusFilter !== "ALL" && o.orderStatus !== orderStatusFilter) return false;
      if (orderPaymentFilter !== "ALL" && o.paymentStatus !== orderPaymentFilter) return false;
      if (!q) return true;
      return (
        o.id.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.customerEmail.toLowerCase().includes(q) ||
        o.customerMobile.includes(q) ||
        o.deliveryAddress.pinCode.includes(q) ||
        o.deliveryAddress.district.toLowerCase().includes(q) ||
        o.deliveryAddress.state.toLowerCase().includes(q) ||
        (o.promoCode && o.promoCode.toLowerCase().includes(q)) ||
        (o.trackingNumber && o.trackingNumber.toLowerCase().includes(q)) ||
        o.items.some((item) => item.name.toLowerCase().includes(q))
      );
    });
  }, [orders, orderSearch, orderStatusFilter, orderPaymentFilter, orderCustomerFilter]);

  const filteredDiscounts = useMemo(() => {
    return discounts.filter((d) => {
      if (discountFilter === "ACTIVE") return d.isActive;
      if (discountFilter === "PAUSED") return !d.isActive;
      return true;
    });
  }, [discounts, discountFilter]);

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    return products.filter((p) => {
      if (productCategoryFilter !== "all" && p.category !== productCategoryFilter) return false;
      if (productQuickFilter === "DISCOUNTED" && p.discountPercent <= 0) return false;
      if (productQuickFilter === "OUT_OF_STOCK" && p.inStock) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.collection.toLowerCase().includes(q)
      );
    });
  }, [products, productSearch, productCategoryFilter, productQuickFilter]);

  const filteredCustomers = useMemo(() => {
    const q = customerSearch.trim().toLowerCase();
    return customers.filter((c) => {
      if (!q) return true;
      return (
        c.fullName.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.mobile.includes(q) ||
        Boolean(
          c.defaultAddress &&
            (c.defaultAddress.pinCode.includes(q) ||
              c.defaultAddress.district.toLowerCase().includes(q) ||
              c.defaultAddress.state.toLowerCase().includes(q))
        )
      );
    });
  }, [customers, customerSearch]);

  const filteredReviews = useMemo(() => {
    return reviews.filter((r) => {
      if (reviewFilter !== "ALL" && r.status !== reviewFilter) return false;
      return true;
    });
  }, [reviews, reviewFilter]);

  const filteredConcierge = useMemo(() => {
    return concierge.filter((c) => {
      if (conciergeFilter !== "ALL" && c.status !== conciergeFilter) return false;
      return true;
    });
  }, [concierge, conciergeFilter]);

  // Action Handlers
  const handleExportOrdersCsv = () => {
    const headers = [
      "Order ID",
      "Created At",
      "Client Name",
      "Client Email",
      "Mobile",
      "Address",
      "District",
      "State",
      "PIN Code",
      "Items",
      "Subtotal (USD)",
      "Promo Code",
      "Discount (USD)",
      "Total (USD)",
      "Order Status",
      "Payment Status",
      "Courier Partner",
      "Tracking Number",
    ];
    const rows = filteredOrders.map((o) => [
      o.id,
      o.createdAt,
      o.customerName,
      o.customerEmail,
      o.customerMobile,
      o.deliveryAddress.fullAddress,
      o.deliveryAddress.district,
      o.deliveryAddress.state,
      o.deliveryAddress.pinCode,
      o.items.map((i) => `${i.name} x${i.quantity}`).join("; "),
      o.subtotal,
      o.promoCode || "",
      o.discount || 0,
      o.total,
      o.orderStatus,
      o.paymentStatus,
      o.courierPartner || "",
      o.trackingNumber || "",
    ]);

    const csvContent = [
      headers.map(csvEscape).join(","),
      ...rows.map((r) => r.map(csvEscape).join(",")),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `maison-vendome-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast(`Exported ${filteredOrders.length} orders to CSV`);
  };

  const handleToggleDiscountActive = async (coupon: AdminDiscountRow) => {
    const res = await fetch("/api/admin/discounts", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: coupon.id, isActive: !coupon.isActive }),
    });
    const data = await res.json();
    if (res.ok && data.discount) {
      setDiscounts((prev) =>
        prev.map((d) => (d.id === coupon.id ? data.discount : d))
      );
      showToast(
        `${coupon.code} ${data.discount.isActive ? "activated" : "paused"}`
      );
      refreshOverviewAndLists();
    } else {
      showToast(data.error || "Unable to update privilege code.");
    }
  };

  const handleDeleteDiscount = async (id: string) => {
    const res = await fetch(`/api/admin/discounts?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setDiscounts((prev) => prev.filter((d) => d.id !== id));
      setConfirmDeleteDiscountId(null);
      showToast("Privilege code deleted");
      refreshOverviewAndLists();
    }
  };

  const handleQuickStockToggle = async (product: AdminProductRow) => {
    const res = await fetch("/api/admin/products", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productId: product.id,
        inStock: !product.inStock,
      }),
    });
    const data = await res.json();
    if (res.ok && data.product) {
      setProducts((prev) =>
        prev.map((p) => (p.id === product.id ? { ...p, ...data.product } : p))
      );
      showToast(
        `${product.name} marked ${data.product.inStock ? "In Stock" : "Out of Stock"}`
      );
      refreshOverviewAndLists();
    }
  };

  const handleToggleCustomerStatus = async (customer: AdminCustomerRow) => {
    const nextStatus = customer.status === "active" ? "suspended" : "active";
    const res = await fetch("/api/admin/customers", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ customerId: customer.id, status: nextStatus }),
    });
    const data = await res.json();
    if (res.ok) {
      setCustomers((prev) =>
        prev.map((c) => (c.id === customer.id ? { ...c, status: nextStatus } : c))
      );
      showToast(`${customer.fullName} account marked ${nextStatus}`);
    } else {
      showToast(data.error || "Could not update client account status.");
    }
  };

  const handleToggleReviewStatus = async (review: AdminReviewRow) => {
    const nextStatus = review.status === "approved" ? "pending" : "approved";
    const res = await fetch("/api/admin/reviews", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: review.id, status: nextStatus }),
    });
    const data = await res.json();
    if (res.ok && data.review) {
      setReviews((prev) =>
        prev.map((r) => (r.id === review.id ? data.review : r))
      );
      showToast(`Review ${nextStatus}`);
      refreshOverviewAndLists();
    }
  };

  const handleDeleteReview = async (id: string) => {
    const res = await fetch(`/api/admin/reviews?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setReviews((prev) => prev.filter((r) => r.id !== id));
      setConfirmDeleteReviewId(null);
      showToast("Review deleted");
      refreshOverviewAndLists();
    }
  };

  const handleUpdateConcierge = async (
    id: string,
    updates: { status?: ConciergeStatus; notes?: string }
  ) => {
    const res = await fetch("/api/admin/concierge", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...updates }),
    });
    const data = await res.json();
    if (res.ok && data.request) {
      setConcierge((prev) => prev.map((c) => (c.id === id ? data.request : c)));
      showToast("Concierge inquiry updated");
      refreshOverviewAndLists();
    }
  };

  const handleDeleteConcierge = async (id: string) => {
    const res = await fetch(`/api/admin/concierge?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setConcierge((prev) => prev.filter((c) => c.id !== id));
      setConfirmDeleteConciergeId(null);
      showToast("Concierge inquiry removed");
      refreshOverviewAndLists();
    }
  };

  if (authChecking) {
    return (
      <div className="min-h-screen bg-[#040406] text-white flex flex-col items-center justify-center gap-3">
        <ShieldCheck className="w-8 h-8 text-[#BFC3C8] animate-pulse" />
        <p className="text-xs font-mono uppercase tracking-[0.25em] text-white/55">
          Verifying Maison Vendôme Vault Session...
        </p>
      </div>
    );
  }

  if (!admin) {
    return <AdminLoginCard onSuccess={(profile) => setAdmin(profile)} />;
  }

  const navItems: Array<{
    id: AdminTab;
    label: string;
    icon: React.ReactNode;
    badge?: number;
  }> = [
    {
      id: "overview",
      label: "Overview",
      icon: <LayoutDashboard className="w-4 h-4" />,
    },
    {
      id: "orders",
      label: "Orders",
      icon: <PackageCheck className="w-4 h-4" />,
      badge: overview?.metrics.pendingFulfillmentCount || orders.length,
    },
    {
      id: "discounts",
      label: "Discounts",
      icon: <Tag className="w-4 h-4" />,
      badge: overview?.metrics.activeDiscountsCount,
    },
    {
      id: "products",
      label: "Catalogue",
      icon: <Gem className="w-4 h-4" />,
      badge: products.length,
    },
    {
      id: "customers",
      label: "Clients",
      icon: <Users className="w-4 h-4" />,
      badge: overview?.metrics.totalCustomers,
    },
    {
      id: "engagement",
      label: "Reviews & VIP",
      icon: <MessageSquareHeart className="w-4 h-4" />,
      badge:
        (overview?.metrics.pendingReviewsCount || 0) +
          (overview?.metrics.newConciergeCount || 0) ||
        undefined,
    },
  ];

  const maxStatusCount = Math.max(
    1,
    ...(overview?.statusDistribution.map((s) => s.count) || [1])
  );

  return (
    <div className="min-h-screen bg-[#040406] text-white flex flex-col">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 px-4 py-3 rounded-2xl bg-[#14141a] border border-white/20 text-xs font-sans text-white shadow-[0_12px_40px_rgba(0,0,0,0.85)] flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400" />
          <span>{toast}</span>
        </div>
      )}

      {/* Top Executive Bar */}
      <header className="sticky top-0 z-30 bg-[#07070a]/95 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-white/[0.06] border border-white/15 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-4 h-4 text-[#BFC3C8]" />
            </div>
            <div className="min-w-0">
              <p className="text-[9px] font-mono uppercase tracking-[0.25em] text-[#BFC3C8] truncate">
                Maison Vendôme • Executive Vault
              </p>
              <h1 className="font-serif text-base sm:text-lg text-white leading-tight truncate">
                Administration & Operations
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Currency Switcher */}
            <div className="inline-flex rounded-full bg-white/[0.05] border border-white/15 p-0.5 text-[10px] font-mono">
              <button
                type="button"
                onClick={() => setCurrency("USD")}
                className={`px-2.5 py-1 rounded-full transition-colors cursor-pointer ${
                  currency === "USD" ? "bg-white text-black font-bold" : "text-white/60 hover:text-white"
                }`}
              >
                $ USD
              </button>
              <button
                type="button"
                onClick={() => setCurrency("INR")}
                className={`px-2.5 py-1 rounded-full transition-colors cursor-pointer ${
                  currency === "INR" ? "bg-white text-black font-bold" : "text-white/60 hover:text-white"
                }`}
              >
                ₹ INR
              </button>
            </div>

            <button
              type="button"
              onClick={handleManualRefresh}
              disabled={isRefreshing}
              title="Refresh all datasets"
              className="p-2 rounded-full bg-white/[0.05] hover:bg-white/15 border border-white/15 text-white/75 hover:text-white cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin" : ""}`} />
            </button>

            <Link
              href="/"
              target="_blank"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.05] hover:bg-white/15 border border-white/15 text-[11px] font-mono text-white/80 hover:text-white"
            >
              <span>Storefront</span>
              <ExternalLink className="w-3 h-3" />
            </Link>

            <div className="hidden md:flex flex-col text-right px-2">
              <span className="text-xs font-medium text-white leading-tight">{admin.fullName}</span>
              <span className="text-[10px] font-mono text-white/45">{admin.email}</span>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-[11px] font-mono text-rose-200 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>

        {/* Mobile Horizontal Tab Navigation (< lg) */}
        <div className="lg:hidden border-t border-white/10 px-4 py-2 overflow-x-auto no-scrollbar flex items-center gap-2">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                  active
                    ? "bg-white text-black border-white"
                    : "bg-white/[0.04] text-white/70 border-white/10"
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span
                    className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
                      active ? "bg-black/15 text-black" : "bg-white/15 text-white"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Responsive Workspace */}
      <div className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8 grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-6 lg:gap-8">
        {/* Desktop Sidebar (>= lg) */}
        <aside className="hidden lg:flex flex-col gap-2 sticky top-24 h-fit">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-xs font-medium border transition-all cursor-pointer ${
                  active
                    ? "bg-white text-black border-white shadow-[0_6px_25px_rgba(255,255,255,0.16)]"
                    : "bg-white/[0.03] hover:bg-white/[0.07] text-white/75 border-white/10"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  {item.icon}
                  <span>{item.label}</span>
                </span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-mono ${
                      active ? "bg-black/15 text-black font-bold" : "bg-white/10 text-[#BFC3C8]"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}

          <div className="mt-4 p-4 rounded-2xl bg-white/[0.02] border border-white/10 space-y-2">
            <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#BFC3C8]">
              Quick Actions
            </p>
            <button
              type="button"
              onClick={() => {
                setEditingDiscount(null);
                setDiscountModalOpen(true);
              }}
              className="w-full py-2 px-3 rounded-xl bg-white/[0.07] hover:bg-white/15 border border-white/15 text-xs text-white flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Discount Coupon</span>
            </button>
            <Link
              href="/admin/orders"
              className="w-full py-2 px-3 rounded-xl bg-transparent hover:bg-white/[0.05] border border-white/10 text-[11px] font-mono text-white/65 hover:text-white flex items-center justify-center gap-1.5"
            >
              <span>Dedicated Orders Desk</span>
              <ExternalLink className="w-3 h-3" />
            </Link>
          </div>
        </aside>

        {/* Active Tab Viewport */}
        <main className="min-w-0 space-y-6">
          {/* ==========================================================
              1. OVERVIEW TAB
          ========================================================== */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                <div>
                  <p className="text-[10px] font-mono uppercase tracking-[0.25em] text-[#BFC3C8]">
                    Real-Time Atelier Performance
                  </p>
                  <h2 className="font-serif text-2xl sm:text-3xl text-white mt-0.5">
                    Executive Command Overview
                  </h2>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingDiscount(null);
                      setDiscountModalOpen(true);
                    }}
                    className="px-4 py-2 rounded-full bg-white text-black hover:bg-[#BFC3C8] text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Create Discount</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("orders")}
                    className="px-4 py-2 rounded-full border border-white/20 hover:border-white text-xs text-white uppercase tracking-wider cursor-pointer"
                  >
                    Manage Orders
                  </button>
                </div>
              </div>

              {/* 4 KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="rounded-2xl bg-[#0a0a0e] border border-white/10 p-5 space-y-2">
                  <p className="text-[10px] font-mono uppercase tracking-wider text-white/50">
                    Net Active Revenue
                  </p>
                  <p className="text-2xl sm:text-3xl font-mono font-bold text-white">
                    {formatPrice(overview?.metrics.totalRevenue || 0)}
                  </p>
                  <p className="text-[11px] text-white/55">
                    Gross: {formatPrice(overview?.metrics.grossSales || 0)} • Discounts:{" "}
                    <span className="text-emerald-400">
                      -{formatPrice(overview?.metrics.totalDiscountsGranted || 0)}
                    </span>
                  </p>
                </div>

                <div className="rounded-2xl bg-[#0a0a0e] border border-white/10 p-5 space-y-2">
                  <p className="text-[10px] font-mono uppercase tracking-wider text-white/50">
                    Orders & Fulfillment
                  </p>
                  <p className="text-2xl sm:text-3xl font-mono font-bold text-white">
                    {overview?.metrics.totalOrders ?? orders.length}
                  </p>
                  <p className="text-[11px] text-white/55">
                    <span className="text-amber-300">
                      {overview?.metrics.pendingFulfillmentCount || 0} In Progress
                    </span>{" "}
                    •{" "}
                    <span className="text-emerald-400">
                      {overview?.metrics.deliveredOrdersCount || 0} Delivered
                    </span>
                  </p>
                </div>

                <div className="rounded-2xl bg-[#0a0a0e] border border-white/10 p-5 space-y-2">
                  <p className="text-[10px] font-mono uppercase tracking-wider text-white/50">
                    COD Collection & AOV
                  </p>
                  <p className="text-2xl sm:text-3xl font-mono font-bold text-white">
                    {formatPrice(overview?.metrics.codPendingAmount || 0)}
                  </p>
                  <p className="text-[11px] text-white/55">
                    COD Pending • Paid: {formatPrice(overview?.metrics.paidRevenue || 0)} • AOV:{" "}
                    {formatPrice(overview?.metrics.averageOrderValue || 0)}
                  </p>
                </div>

                <div className="rounded-2xl bg-[#0a0a0e] border border-white/10 p-5 space-y-2">
                  <p className="text-[10px] font-mono uppercase tracking-wider text-white/50">
                    Privileges & Clients
                  </p>
                  <p className="text-2xl sm:text-3xl font-mono font-bold text-white">
                    {overview?.metrics.totalCustomers || 0}{" "}
                    <span className="text-sm font-normal text-white/50">Clients</span>
                  </p>
                  <p className="text-[11px] text-white/55">
                    {overview?.metrics.activeDiscountsCount || 0} Active Coupons (
                    {overview?.metrics.totalCouponRedemptions || 0} uses) •{" "}
                    {overview?.metrics.discountedProductsCount || 0} Item Offers
                  </p>
                </div>
              </div>

              {/* Pipeline + Category + Alerts Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Order Status Pipeline */}
                <div className="lg:col-span-7 rounded-2xl bg-[#0a0a0e] border border-white/10 p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif text-lg text-white">
                      Acquisition Status Pipeline
                    </h3>
                    <button
                      onClick={() => setActiveTab("orders")}
                      className="text-[11px] font-mono text-[#BFC3C8] hover:text-white cursor-pointer"
                    >
                      Open All Orders →
                    </button>
                  </div>
                  <div className="space-y-3">
                    {(overview?.statusDistribution || []).map((row) => {
                      const pct = Math.round((row.count / maxStatusCount) * 100);
                      return (
                        <button
                          key={row.status}
                          type="button"
                          onClick={() => {
                            setOrderStatusFilter(row.status);
                            setOrderCustomerFilter(null);
                            setActiveTab("orders");
                          }}
                          className="w-full text-left group cursor-pointer"
                        >
                          <div className="flex items-center justify-between text-xs mb-1">
                            <span className="font-mono text-white/80 group-hover:text-white">
                              {row.status} ({row.count})
                            </span>
                            <span className="font-mono text-white/55">
                              {formatPrice(row.value)}
                            </span>
                          </div>
                          <div className="h-2 rounded-full bg-white/5 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-[#BFC3C8] to-white transition-all"
                              style={{ width: `${row.count > 0 ? Math.max(6, pct) : 0}%` }}
                            />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Stock & Moderation Queue */}
                <div className="lg:col-span-5 rounded-2xl bg-[#0a0a0e] border border-white/10 p-5 space-y-4">
                  <h3 className="font-serif text-lg text-white">Vault Alerts & Attention</h3>
                  <div className="space-y-2.5 text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        setReviewFilter("pending");
                        setActiveTab("engagement");
                      }}
                      className="w-full p-3 rounded-xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/10 flex items-center justify-between cursor-pointer"
                    >
                      <span className="flex items-center gap-2 text-white/80">
                        <Star className="w-4 h-4 text-amber-300" /> Pending Review Moderation
                      </span>
                      <span className="font-mono font-bold text-white">
                        {overview?.metrics.pendingReviewsCount || 0}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setConciergeFilter("NEW");
                        setActiveTab("engagement");
                      }}
                      className="w-full p-3 rounded-xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/10 flex items-center justify-between cursor-pointer"
                    >
                      <span className="flex items-center gap-2 text-white/80">
                        <CalendarClock className="w-4 h-4 text-sky-300" /> New VIP Salon Requests
                      </span>
                      <span className="font-mono font-bold text-white">
                        {overview?.metrics.newConciergeCount || 0}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setProductQuickFilter("OUT_OF_STOCK");
                        setActiveTab("products");
                      }}
                      className="w-full p-3 rounded-xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/10 flex items-center justify-between cursor-pointer"
                    >
                      <span className="flex items-center gap-2 text-white/80">
                        <AlertTriangle className="w-4 h-4 text-rose-400" /> Out of Stock / Low Stock Creations
                      </span>
                      <span className="font-mono font-bold text-white">
                        {overview?.lowStockProducts.length || 0}
                      </span>
                    </button>
                  </div>

                  {overview && overview.categoryRevenue.length > 0 && (
                    <div className="pt-3 border-t border-white/10 space-y-2">
                      <p className="text-[10px] font-mono uppercase tracking-wider text-white/50">
                        Category Demand
                      </p>
                      <div className="space-y-1.5">
                        {overview.categoryRevenue.slice(0, 4).map((cat) => (
                          <div
                            key={cat.category}
                            className="flex items-center justify-between text-xs"
                          >
                            <span className="uppercase font-mono text-white/75">
                              {cat.category} ({cat.units})
                            </span>
                            <span className="font-mono text-white">
                              {formatPrice(cat.revenue)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Recent Orders + Top Creations */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                <div className="xl:col-span-7 rounded-2xl bg-[#0a0a0e] border border-white/10 p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif text-lg text-white">Recent Acquisitions</h3>
                    <button
                      onClick={() => setActiveTab("orders")}
                      className="text-[11px] font-mono text-[#BFC3C8] hover:text-white cursor-pointer"
                    >
                      View All →
                    </button>
                  </div>
                  <div className="divide-y divide-white/10">
                    {(overview?.recentOrders || orders.slice(0, 6)).map((order) => (
                      <div
                        key={order.id}
                        className="py-3 flex flex-wrap items-center justify-between gap-3"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-bold text-white">
                              {order.id}
                            </span>
                            <span
                              className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${
                                ORDER_STATUS_BADGES[order.orderStatus]
                              }`}
                            >
                              {order.orderStatus}
                            </span>
                            {order.promoCode && (
                              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-300">
                                {order.promoCode}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-white/60 mt-0.5">
                            {order.customerName} • {order.deliveryAddress.district},{" "}
                            {order.deliveryAddress.pinCode}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-mono text-xs font-bold text-white">
                            {formatPrice(order.total)}
                          </span>
                          <button
                            onClick={() => setSelectedOrder(order)}
                            className="px-3 py-1 rounded-full bg-white/10 hover:bg-white text-white hover:text-black text-[10px] font-mono uppercase tracking-wider transition-colors cursor-pointer"
                          >
                            Inspect
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="xl:col-span-5 rounded-2xl bg-[#0a0a0e] border border-white/10 p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif text-lg text-white">Top Performing Masterworks</h3>
                    <button
                      onClick={() => setActiveTab("products")}
                      className="text-[11px] font-mono text-[#BFC3C8] hover:text-white cursor-pointer"
                    >
                      Catalogue →
                    </button>
                  </div>
                  <div className="space-y-3">
                    {(overview?.topProducts || []).map((prod) => (
                      <div key={prod.id} className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="relative w-10 h-10 rounded-lg overflow-hidden bg-black border border-white/10 shrink-0">
                            <Image
                              src={prod.primaryImage}
                              alt={prod.name}
                              fill
                              sizes="40px"
                              className="object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-medium text-white truncate">
                              {prod.name}
                            </p>
                            <p className="text-[10px] font-mono text-white/45">
                              {prod.unitsSold} sold • {formatPrice(prod.price)}
                            </p>
                          </div>
                        </div>
                        <span className="font-mono text-xs text-[#BFC3C8] shrink-0">
                          {formatPrice(prod.revenue)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==========================================================
              2. ORDERS & FULFILLMENT TAB
          ========================================================== */}
          {activeTab === "orders" && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                <div>
                  <p className="text-[10px] font-mono uppercase tracking-[0.25em] text-[#BFC3C8]">
                    Full Client Acquisition Ledger
                  </p>
                  <h2 className="font-serif text-2xl sm:text-3xl text-white mt-0.5">
                    Orders & Armored Fulfillment ({filteredOrders.length})
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={handleExportOrdersCsv}
                  className="px-4 py-2 rounded-full bg-white/10 hover:bg-white hover:text-black border border-white/15 text-xs font-mono uppercase tracking-wider inline-flex items-center gap-2 transition-colors cursor-pointer w-fit"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export CSV</span>
                </button>
              </div>

              {orderCustomerFilter && (
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#BFC3C8]/15 border border-[#BFC3C8]/30 text-xs text-white">
                  <span>Filtered to Client: {orderCustomerFilter.name}</span>
                  <button
                    onClick={() => setOrderCustomerFilter(null)}
                    className="text-white/60 hover:text-white font-mono cursor-pointer"
                  >
                    × Clear
                  </button>
                </div>
              )}

              {/* Search & Status Filters */}
              <div className="space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                  <div className="md:col-span-8 relative">
                    <Search className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={orderSearch}
                      onChange={(e) => setOrderSearch(e.target.value)}
                      placeholder="Search Order ID, client, phone, PIN code, promo code, tracking, creation..."
                      className="w-full bg-[#0a0a0e] border border-white/15 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-white/35 focus:border-[#BFC3C8] focus:outline-none"
                    />
                  </div>
                  <div className="md:col-span-4">
                    <select
                      value={orderPaymentFilter}
                      onChange={(e) => setOrderPaymentFilter(e.target.value)}
                      className="w-full bg-[#0a0a0e] border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white focus:border-[#BFC3C8] focus:outline-none"
                    >
                      <option value="ALL">All Payment States</option>
                      {PAYMENT_STATUS_OPTIONS.map((pst) => (
                        <option key={pst} value={pst}>
                          COD Payment: {pst}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {["ALL", ...ORDER_STATUS_OPTIONS].map((st) => {
                    const count =
                      st === "ALL"
                        ? orders.length
                        : orders.filter((o) => o.orderStatus === st).length;
                    return (
                      <button
                        key={st}
                        onClick={() => setOrderStatusFilter(st)}
                        className={`px-3 py-1.5 rounded-full text-[11px] font-mono border transition-colors cursor-pointer ${
                          orderStatusFilter === st
                            ? "bg-white text-black border-white font-semibold"
                            : "bg-white/[0.04] text-white/70 border-white/10 hover:text-white"
                        }`}
                      >
                        {st} ({count})
                      </button>
                    );
                  })}
                </div>
              </div>

              {filteredOrders.length === 0 ? (
                <div className="py-16 text-center rounded-2xl bg-[#0a0a0e] border border-white/10 text-xs text-white/50">
                  No orders match the current filters.
                </div>
              ) : (
                <>
                  {/* Desktop Table (>= lg) */}
                  <div className="hidden lg:block rounded-2xl bg-[#0a0a0e] border border-white/10 overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-white/10 bg-white/[0.02] text-[10px] font-mono uppercase tracking-wider text-white/50">
                            <th className="py-3.5 px-4">Order ID</th>
                            <th className="py-3.5 px-4">Client & Address</th>
                            <th className="py-3.5 px-4">Creations</th>
                            <th className="py-3.5 px-4">Discount & Total</th>
                            <th className="py-3.5 px-4">Status & Logistics</th>
                            <th className="py-3.5 px-4 text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10 text-xs">
                          {filteredOrders.map((order) => (
                            <tr key={order.id} className="hover:bg-white/[0.02]">
                              <td className="py-3.5 px-4 font-mono">
                                <span className="font-bold text-white block">{order.id}</span>
                                <span className="text-[10px] text-white/45">
                                  {new Date(order.createdAt).toLocaleDateString()}
                                </span>
                              </td>
                              <td className="py-3.5 px-4">
                                <p className="font-medium text-white">{order.customerName}</p>
                                <p className="text-[11px] text-white/55">
                                  +91 {order.customerMobile} • {order.deliveryAddress.district} (
                                  {order.deliveryAddress.pinCode})
                                </p>
                              </td>
                              <td className="py-3.5 px-4 text-white/80 max-w-[220px]">
                                <p className="truncate">
                                  {order.items.map((i) => `${i.name} (×${i.quantity})`).join(", ")}
                                </p>
                                <p className="text-[10px] font-mono text-white/40">
                                  {order.items.reduce((s, i) => s + i.quantity, 0)} piece(s)
                                </p>
                              </td>
                              <td className="py-3.5 px-4 font-mono">
                                <p className="font-bold text-white">{formatPrice(order.total)}</p>
                                {order.discount && order.discount > 0 ? (
                                  <p className="text-[10px] text-emerald-400">
                                    {order.promoCode || "VIP"} (-{formatPrice(order.discount)})
                                  </p>
                                ) : (
                                  <span className="text-[10px] text-white/40">No discount</span>
                                )}
                              </td>
                              <td className="py-3.5 px-4">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span
                                    className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${
                                      ORDER_STATUS_BADGES[order.orderStatus]
                                    }`}
                                  >
                                    {order.orderStatus}
                                  </span>
                                  <span
                                    className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${
                                      PAYMENT_STATUS_BADGES[order.paymentStatus]
                                    }`}
                                  >
                                    {order.paymentStatus}
                                  </span>
                                </div>
                                {order.trackingNumber && (
                                  <p className="text-[10px] font-mono text-white/50 mt-1">
                                    AWB: {order.trackingNumber}
                                  </p>
                                )}
                              </td>
                              <td className="py-3.5 px-4 text-right">
                                <button
                                  onClick={() => setSelectedOrder(order)}
                                  className="px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white text-white hover:text-black text-[10px] font-mono uppercase tracking-wider transition-colors cursor-pointer"
                                >
                                  Manage Dossier
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Mobile Cards (< lg) */}
                  <div className="lg:hidden space-y-3">
                    {filteredOrders.map((order) => (
                      <div
                        key={order.id}
                        className="rounded-2xl bg-[#0a0a0e] border border-white/10 p-4 space-y-3 text-xs"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="font-mono font-bold text-white block">
                              {order.id}
                            </span>
                            <span className="text-[10px] font-mono text-white/45">
                              {new Date(order.createdAt).toLocaleString()}
                            </span>
                          </div>
                          <div className="flex flex-col items-end gap-1">
                            <span
                              className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${
                                ORDER_STATUS_BADGES[order.orderStatus]
                              }`}
                            >
                              {order.orderStatus}
                            </span>
                            <span
                              className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${
                                PAYMENT_STATUS_BADGES[order.paymentStatus]
                              }`}
                            >
                              COD: {order.paymentStatus}
                            </span>
                          </div>
                        </div>

                        <div className="text-white/75">
                          <p className="font-medium text-white">{order.customerName}</p>
                          <p className="text-[11px] text-white/55">
                            +91 {order.customerMobile} • {order.deliveryAddress.district},{" "}
                            {order.deliveryAddress.state} {order.deliveryAddress.pinCode}
                          </p>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-white/10">
                          <div>
                            <p className="font-mono font-bold text-sm text-white">
                              {formatPrice(order.total)}
                            </p>
                            {order.discount && order.discount > 0 ? (
                              <p className="text-[10px] font-mono text-emerald-400">
                                {order.promoCode}: -{formatPrice(order.discount)}
                              </p>
                            ) : null}
                          </div>
                          <button
                            onClick={() => setSelectedOrder(order)}
                            className="px-4 py-2 rounded-full bg-white text-black text-[11px] font-semibold uppercase tracking-wider cursor-pointer"
                          >
                            Manage Dossier
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          {/* ==========================================================
              3. DISCOUNTS & PRIVILEGE CODES TAB
          ========================================================== */}
          {activeTab === "discounts" && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                <div>
                  <p className="text-[10px] font-mono uppercase tracking-[0.25em] text-[#BFC3C8]">
                    Live Cart & Checkout Promotions
                  </p>
                  <h2 className="font-serif text-2xl sm:text-3xl text-white mt-0.5">
                    Privilege Codes & Discounts ({filteredDiscounts.length})
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEditingDiscount(null);
                    setDiscountModalOpen(true);
                  }}
                  className="px-5 py-2.5 rounded-full bg-white text-black hover:bg-[#BFC3C8] text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer w-fit"
                >
                  <Plus className="w-4 h-4" />
                  <span>Create Privilege Code</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {(["ALL", "ACTIVE", "PAUSED"] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setDiscountFilter(tab)}
                    className={`px-3.5 py-1.5 rounded-full text-[11px] font-mono border cursor-pointer ${
                      discountFilter === tab
                        ? "bg-white text-black border-white font-semibold"
                        : "bg-white/[0.04] text-white/70 border-white/10 hover:text-white"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredDiscounts.map((coupon) => {
                  const isExpired = Boolean(
                    coupon.expiresAt &&
                      nowTimestamp > 0 &&
                      new Date(coupon.expiresAt).getTime() < nowTimestamp
                  );
                  return (
                    <div
                      key={coupon.id}
                      className={`rounded-2xl bg-[#0a0a0e] border p-5 space-y-4 ${
                        coupon.isActive && !isExpired
                          ? "border-white/15"
                          : "border-white/10 opacity-75"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-sm font-bold tracking-wider px-3 py-1 rounded-lg bg-white/10 border border-white/15 text-white">
                              {coupon.code}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard?.writeText(coupon.code);
                                setCopiedCode(coupon.code);
                                setTimeout(() => setCopiedCode(""), 1800);
                              }}
                              className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-white/60 hover:text-white cursor-pointer"
                              title="Copy code"
                            >
                              {copiedCode === coupon.code ? (
                                <Check className="w-3.5 h-3.5 text-emerald-400" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                            <span
                              className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${
                                isExpired
                                  ? "bg-rose-500/15 text-rose-300 border-rose-500/30"
                                  : coupon.isActive
                                  ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                                  : "bg-white/10 text-white/55 border-white/15"
                              }`}
                            >
                              {isExpired ? "EXPIRED" : coupon.isActive ? "ACTIVE" : "PAUSED"}
                            </span>
                          </div>
                          <h4 className="font-serif text-lg text-white pt-1">{coupon.title}</h4>
                          {coupon.description && (
                            <p className="text-xs text-white/55">{coupon.description}</p>
                          )}
                        </div>

                        <div className="text-right shrink-0">
                          <span className="font-mono text-lg font-bold text-[#E8E8E8] block">
                            {coupon.type === "percentage"
                              ? `${coupon.value}% OFF`
                              : `${formatPrice(coupon.value)} OFF`}
                          </span>
                          <span className="text-[10px] font-mono uppercase text-white/45">
                            {coupon.appliesTo === "all"
                              ? "All Collections"
                              : `${coupon.appliesTo} Only`}
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-2 pt-3 border-t border-white/10 text-[11px] font-mono">
                        <div>
                          <span className="text-white/40 block text-[10px]">Min Order</span>
                          <span className="text-white/85">
                            {coupon.minOrderValue > 0
                              ? formatPrice(coupon.minOrderValue)
                              : "None"}
                          </span>
                        </div>
                        <div>
                          <span className="text-white/40 block text-[10px]">Redemptions</span>
                          <span className="text-white/85">
                            {coupon.usedCount}
                            {coupon.usageLimit ? ` / ${coupon.usageLimit}` : " / ∞"}
                          </span>
                        </div>
                        <div>
                          <span className="text-white/40 block text-[10px]">Expires</span>
                          <span className="text-white/85">
                            {coupon.expiresAt
                              ? new Date(coupon.expiresAt).toLocaleDateString()
                              : "No Expiry"}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() => handleToggleDiscountActive(coupon)}
                          className={`px-3.5 py-1.5 rounded-full text-[11px] font-mono border cursor-pointer ${
                            coupon.isActive
                              ? "border-amber-500/35 text-amber-300 bg-amber-500/10 hover:bg-amber-500/20"
                              : "border-emerald-500/35 text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/20"
                          }`}
                        >
                          {coupon.isActive ? "Pause Code" : "Activate Code"}
                        </button>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingDiscount(coupon);
                              setDiscountModalOpen(true);
                            }}
                            className="p-2 rounded-full bg-white/5 hover:bg-white/15 border border-white/10 text-white/75 hover:text-white cursor-pointer"
                            title="Edit coupon"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>

                          {confirmDeleteDiscountId === coupon.id ? (
                            <button
                              type="button"
                              onClick={() => handleDeleteDiscount(coupon.id)}
                              className="px-3 py-1.5 rounded-full bg-rose-500 text-white text-[10px] font-mono uppercase cursor-pointer"
                            >
                              Confirm Delete
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteDiscountId(coupon.id)}
                              className="p-2 rounded-full bg-rose-500/10 hover:bg-rose-500/25 border border-rose-500/25 text-rose-300 cursor-pointer"
                              title="Delete coupon"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ==========================================================
              4. CATALOGUE, DIRECT ITEM DISCOUNTS & STOCK TAB
          ========================================================== */}
          {activeTab === "products" && (
            <div className="space-y-5">
              <div>
                <p className="text-[10px] font-mono uppercase tracking-[0.25em] text-[#BFC3C8]">
                  Live Vault Pricing, Item-Level Discounts & Stock Controls
                </p>
                <h2 className="font-serif text-2xl sm:text-3xl text-white mt-0.5">
                  Haute Joaillerie Catalogue ({filteredProducts.length})
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                <div className="md:col-span-5 relative">
                  <Search className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    placeholder="Search creation name or collection..."
                    className="w-full bg-[#0a0a0e] border border-white/15 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white focus:border-[#BFC3C8] focus:outline-none"
                  />
                </div>
                <div className="md:col-span-4">
                  <select
                    value={productCategoryFilter}
                    onChange={(e) => setProductCategoryFilter(e.target.value)}
                    className="w-full bg-[#0a0a0e] border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white focus:border-[#BFC3C8] focus:outline-none"
                  >
                    {CATALOG_CATEGORIES.map((cat) => (
                      <option key={cat.value} value={cat.value}>
                        {cat.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="md:col-span-3">
                  <select
                    value={productQuickFilter}
                    onChange={(e) =>
                      setProductQuickFilter(
                        e.target.value as "ALL" | "DISCOUNTED" | "OUT_OF_STOCK"
                      )
                    }
                    className="w-full bg-[#0a0a0e] border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white focus:border-[#BFC3C8] focus:outline-none"
                  >
                    <option value="ALL">All Availability</option>
                    <option value="DISCOUNTED">Discounted Only</option>
                    <option value="OUT_OF_STOCK">Out of Stock Only</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {filteredProducts.map((prod) => (
                  <div
                    key={prod.id}
                    className="rounded-2xl bg-[#0a0a0e] border border-white/10 p-4 flex flex-col justify-between gap-4"
                  >
                    <div className="flex gap-3.5">
                      <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-black border border-white/15 shrink-0">
                        <Image
                          src={prod.primaryImage}
                          alt={prod.name}
                          fill
                          sizes="80px"
                          className="object-cover"
                        />
                        {prod.discountPercent > 0 && (
                          <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-emerald-500 text-black font-mono text-[9px] font-bold">
                            -{prod.discountPercent}%
                          </span>
                        )}
                      </div>
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[10px] font-mono uppercase text-[#BFC3C8]">
                            {prod.category}
                          </span>
                          <span
                            className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${
                              prod.inStock
                                ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                                : "bg-rose-500/15 text-rose-300 border-rose-500/30"
                            }`}
                          >
                            {prod.inStock ? "In Stock" : "Sold Out"}
                          </span>
                        </div>
                        <h4 className="font-serif text-base text-white leading-snug line-clamp-2">
                          {prod.name}
                        </h4>
                        <div className="flex items-baseline gap-2">
                          <span className="font-mono text-sm font-bold text-white">
                            {formatPrice(prod.effectivePrice)}
                          </span>
                          {prod.discountPercent > 0 && (
                            <span className="font-mono text-[11px] text-white/40 line-through">
                              {formatPrice(prod.basePrice)}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 pt-3 border-t border-white/10 text-[11px] font-mono">
                      <div>
                        <span className="text-white/40 block text-[10px]">Units Sold</span>
                        <span className="text-white">{prod.unitsSold}</span>
                      </div>
                      <div>
                        <span className="text-white/40 block text-[10px]">Revenue</span>
                        <span className="text-white">{formatPrice(prod.revenue)}</span>
                      </div>
                      <div>
                        <span className="text-white/40 block text-[10px]">Vault Stock</span>
                        <span className="text-white">
                          {prod.stockCount !== null ? `${prod.stockCount} pcs` : "Made to Order"}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => handleQuickStockToggle(prod)}
                        className="px-3 py-1.5 rounded-full border border-white/15 hover:border-white text-[11px] font-mono text-white/75 hover:text-white cursor-pointer"
                      >
                        {prod.inStock ? "Mark Sold Out" : "Restore Stock"}
                      </button>

                      <button
                        type="button"
                        onClick={() => setEditingProduct(prod)}
                        className="px-3.5 py-1.5 rounded-full bg-white text-black hover:bg-[#BFC3C8] text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <SlidersHorizontal className="w-3.5 h-3.5" />
                        <span>Offer & Stock</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ==========================================================
              5. CUSTOMERS DIRECTORY TAB
          ========================================================== */}
          {activeTab === "customers" && (
            <div className="space-y-5">
              <div>
                <p className="text-[10px] font-mono uppercase tracking-[0.25em] text-[#BFC3C8]">
                  Private Client Registry & Lifetime Metrics
                </p>
                <h2 className="font-serif text-2xl sm:text-3xl text-white mt-0.5">
                  Clientele Directory ({filteredCustomers.length})
                </h2>
              </div>

              <div className="relative max-w-xl">
                <Search className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={customerSearch}
                  onChange={(e) => setCustomerSearch(e.target.value)}
                  placeholder="Search client name, email, mobile, PIN code, city..."
                  className="w-full bg-[#0a0a0e] border border-white/15 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white focus:border-[#BFC3C8] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredCustomers.map((client) => (
                  <div
                    key={client.id}
                    className="rounded-2xl bg-[#0a0a0e] border border-white/10 p-5 space-y-4 text-xs"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="font-serif text-lg text-white">{client.fullName}</h4>
                          <span
                            className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded-full border ${
                              client.role === "admin"
                                ? "bg-indigo-500/15 text-indigo-300 border-indigo-500/30"
                                : "bg-white/10 text-white/70 border-white/15"
                            }`}
                          >
                            {client.role}
                          </span>
                          <span
                            className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded-full border ${
                              client.status === "active"
                                ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                                : "bg-rose-500/15 text-rose-300 border-rose-500/30"
                            }`}
                          >
                            {client.status}
                          </span>
                        </div>
                        <p className="text-white/60 mt-1">{client.email}</p>
                        <p className="font-mono text-[11px] text-white/50">+91 {client.mobile}</p>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="text-[10px] font-mono text-white/40 block">
                          Lifetime Spend
                        </span>
                        <span className="font-mono text-base font-bold text-white">
                          {formatPrice(client.totalSpent)}
                        </span>
                        <span className="block text-[10px] font-mono text-[#BFC3C8]">
                          {client.orderCount} Order{client.orderCount === 1 ? "" : "s"}
                        </span>
                      </div>
                    </div>

                    {client.defaultAddress && (
                      <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10 text-[11px] text-white/65">
                        <span className="font-mono text-[10px] uppercase text-white/40 block mb-0.5">
                          Default Delivery Vault Address
                        </span>
                        {client.defaultAddress.fullAddress}, {client.defaultAddress.district},{" "}
                        {client.defaultAddress.state} — {client.defaultAddress.pinCode}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10">
                      <span className="text-[10px] font-mono text-white/40">
                        Joined {new Date(client.createdAt).toLocaleDateString()}
                      </span>
                      <div className="flex items-center gap-2">
                        {client.orderCount > 0 && (
                          <button
                            type="button"
                            onClick={() => {
                              setOrderCustomerFilter({
                                id: client.id,
                                name: client.fullName,
                              });
                              setOrderStatusFilter("ALL");
                              setActiveTab("orders");
                            }}
                            className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white text-white hover:text-black text-[10px] font-mono uppercase cursor-pointer"
                          >
                            View Orders
                          </button>
                        )}
                        {client.id !== admin.id && (
                          <button
                            type="button"
                            onClick={() => handleToggleCustomerStatus(client)}
                            className={`px-3 py-1.5 rounded-full border text-[10px] font-mono uppercase cursor-pointer ${
                              client.status === "active"
                                ? "border-rose-500/35 text-rose-300 bg-rose-500/10 hover:bg-rose-500/20"
                                : "border-emerald-500/35 text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/20"
                            }`}
                          >
                            {client.status === "active" ? "Suspend" : "Activate"}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ==========================================================
              6. REVIEWS & VIP SALON CONCIERGE TAB
          ========================================================== */}
          {activeTab === "engagement" && (
            <div className="space-y-8">
              {/* VIP Concierge Inbox */}
              <section className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-mono uppercase tracking-[0.25em] text-[#BFC3C8]">
                      Homepage Salon Appointment Requests
                    </p>
                    <h2 className="font-serif text-2xl sm:text-3xl text-white mt-0.5">
                      VIP Salon Concierge Inbox ({filteredConcierge.length})
                    </h2>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {["ALL", ...CONCIERGE_STATUS_OPTIONS].map((st) => (
                      <button
                        key={st}
                        onClick={() => setConciergeFilter(st)}
                        className={`px-3 py-1 rounded-full text-[10px] font-mono border cursor-pointer ${
                          conciergeFilter === st
                            ? "bg-white text-black border-white font-semibold"
                            : "bg-white/[0.04] text-white/65 border-white/10"
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>

                {filteredConcierge.length === 0 ? (
                  <div className="p-8 rounded-2xl bg-[#0a0a0e] border border-white/10 text-center text-xs text-white/50">
                    No concierge inquiries in this view.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filteredConcierge.map((req) => (
                      <div
                        key={req.id}
                        className="rounded-2xl bg-[#0a0a0e] border border-white/10 p-5 space-y-3 text-xs"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h4 className="font-serif text-lg text-white">{req.name}</h4>
                            <p className="text-white/60">
                              {req.email} • <span className="font-mono">{req.phone}</span>
                            </p>
                          </div>
                          <span
                            className={`text-[10px] font-mono px-2.5 py-0.5 rounded-full border ${
                              CONCIERGE_STATUS_BADGES[req.status]
                            }`}
                          >
                            {req.status}
                          </span>
                        </div>

                        <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10 space-y-1">
                          <p className="text-white/85">
                            <span className="text-white/45 font-mono text-[10px]">Salon: </span>
                            {req.city}
                          </p>
                          <p className="text-white/85">
                            <span className="text-white/45 font-mono text-[10px]">Interest: </span>
                            {req.interest}
                          </p>
                          {req.preferredDate && (
                            <p className="text-[#BFC3C8] font-mono text-[11px]">
                              Preferred Date: {req.preferredDate}
                            </p>
                          )}
                        </div>

                        <div className="space-y-2">
                          <input
                            type="text"
                            value={conciergeNotesDraft[req.id] ?? req.notes ?? ""}
                            onChange={(e) =>
                              setConciergeNotesDraft((prev) => ({
                                ...prev,
                                [req.id]: e.target.value,
                              }))
                            }
                            placeholder="Internal salon ambassador note..."
                            className="w-full bg-black border border-white/15 rounded-xl px-3 py-2 text-xs text-white focus:border-[#BFC3C8] focus:outline-none"
                          />
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <select
                                value={req.status}
                                onChange={(e) =>
                                  handleUpdateConcierge(req.id, {
                                    status: e.target.value as ConciergeStatus,
                                  })
                                }
                                className="bg-black border border-white/15 rounded-full px-3 py-1.5 text-[11px] font-mono text-white"
                              >
                                {CONCIERGE_STATUS_OPTIONS.map((st) => (
                                  <option key={st} value={st}>
                                    {st}
                                  </option>
                                ))}
                              </select>
                              <button
                                type="button"
                                onClick={() =>
                                  handleUpdateConcierge(req.id, {
                                    notes: conciergeNotesDraft[req.id] ?? "",
                                  })
                                }
                                className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white hover:text-black text-[10px] font-mono uppercase cursor-pointer"
                              >
                                Save Note
                              </button>
                            </div>

                            {confirmDeleteConciergeId === req.id ? (
                              <button
                                type="button"
                                onClick={() => handleDeleteConcierge(req.id)}
                                className="px-3 py-1.5 rounded-full bg-rose-500 text-white text-[10px] font-mono uppercase cursor-pointer"
                              >
                                Confirm Remove
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteConciergeId(req.id)}
                                className="p-2 rounded-full bg-rose-500/10 hover:bg-rose-500/25 border border-rose-500/25 text-rose-300 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* Client Reviews Moderation */}
              <section className="space-y-4 pt-4 border-t border-white/10">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-mono uppercase tracking-[0.25em] text-[#BFC3C8]">
                      Verified Collector Feedback
                    </p>
                    <h2 className="font-serif text-2xl sm:text-3xl text-white mt-0.5">
                      Reviews Moderation ({filteredReviews.length})
                    </h2>
                  </div>

                  <div className="flex gap-1.5">
                    {(["ALL", "approved", "pending"] as const).map((tab) => (
                      <button
                        key={tab}
                        onClick={() => setReviewFilter(tab)}
                        className={`px-3 py-1 rounded-full text-[10px] font-mono uppercase border cursor-pointer ${
                          reviewFilter === tab
                            ? "bg-white text-black border-white font-semibold"
                            : "bg-white/[0.04] text-white/65 border-white/10"
                        }`}
                      >
                        {tab}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  {filteredReviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="rounded-2xl bg-[#0a0a0e] border border-white/10 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs"
                    >
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-white">{rev.author}</span>
                          {rev.productName && (
                            <span className="text-[10px] font-mono text-[#BFC3C8]">
                              • {rev.productName}
                            </span>
                          )}
                          <span className="text-[11px] font-mono text-amber-300">
                            {"★".repeat(Math.round(rev.rating))} ({rev.rating}/5)
                          </span>
                          <span
                            className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded-full border ${
                              rev.status === "approved"
                                ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                                : "bg-amber-500/15 text-amber-300 border-amber-500/30"
                            }`}
                          >
                            {rev.status}
                          </span>
                        </div>
                        <p className="font-serif text-sm text-[#E8E8E8]">{rev.title}</p>
                        <p className="text-white/65 leading-relaxed">{rev.comment}</p>
                        <p className="text-[10px] font-mono text-white/40">
                          {rev.location || "Private Salon"} • {rev.date}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleToggleReviewStatus(rev)}
                          className={`px-3.5 py-1.5 rounded-full border text-[10px] font-mono uppercase cursor-pointer ${
                            rev.status === "approved"
                              ? "border-amber-500/35 text-amber-300 bg-amber-500/10 hover:bg-amber-500/20"
                              : "border-emerald-500/35 text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/20"
                          }`}
                        >
                          {rev.status === "approved" ? "Set Pending" : "Approve Review"}
                        </button>

                        {confirmDeleteReviewId === rev.id ? (
                          <button
                            type="button"
                            onClick={() => handleDeleteReview(rev.id)}
                            className="px-3 py-1.5 rounded-full bg-rose-500 text-white text-[10px] font-mono uppercase cursor-pointer"
                          >
                            Confirm
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteReviewId(rev.id)}
                            className="p-2 rounded-full bg-rose-500/10 hover:bg-rose-500/25 border border-rose-500/25 text-rose-300 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}
        </main>
      </div>

      {/* Modals */}
      {selectedOrder && (
        <OrderDossierModal
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
          onUpdated={(updated) => {
            setOrders((prev) =>
              prev.map((o) => (o.id === updated.id ? updated : o))
            );
            refreshOverviewAndLists();
          }}
          onToast={showToast}
        />
      )}

      {discountModalOpen && (
        <DiscountFormModal
          initialCoupon={editingDiscount}
          onClose={() => {
            setDiscountModalOpen(false);
            setEditingDiscount(null);
          }}
          onSaved={(saved, isEdit) => {
            setDiscounts((prev) =>
              isEdit
                ? prev.map((d) => (d.id === saved.id ? saved : d))
                : [saved, ...prev]
            );
            refreshOverviewAndLists();
          }}
          onToast={showToast}
        />
      )}

      {editingProduct && (
        <ProductOfferModal
          product={editingProduct}
          onClose={() => setEditingProduct(null)}
          onUpdated={(updated) => {
            setProducts((prev) =>
              prev.map((p) => (p.id === updated.id ? updated : p))
            );
            refreshOverviewAndLists();
          }}
          onToast={showToast}
        />
      )}
    </div>
  );
}
