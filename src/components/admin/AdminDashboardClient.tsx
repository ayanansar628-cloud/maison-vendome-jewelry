"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  Gem,
  FolderTree,
  ShoppingBag,
  Users,
  Percent,
  BarChart3,
  Send,
  FileSpreadsheet,
  Settings,
  LogOut,
  ExternalLink,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  X,
  Video,
} from "lucide-react";
import { useCurrency } from "@/context/CurrencyContext";
import type { Currency } from "@/types";
import { AdminLoginCard, AdminProfile } from "./AdminLoginCard";
import {
  AdminTabId,
  AdminOverviewData,
  AdminProductRow,
  CategoryRecord,
  AdminOrderRow,
  AdminCustomerRow,
  CustomerInsightsData,
  AdminDiscountRow,
  DateRangePreset,
} from "./adminTypes";
import { AdminOverviewTab } from "./AdminOverviewTab";
import { AdminProductsTab } from "./AdminProductsTab";
import { AdminCategoriesTab } from "./AdminCategoriesTab";
import { AdminOrdersTab } from "./AdminOrdersTab";
import { AdminCustomersTab } from "./AdminCustomersTab";
import { AdminReviewsTab } from "./AdminReviewsTab";
import { AdminDiscountsTab } from "./AdminDiscountsTab";
import { AdminReportsTab } from "./AdminReportsTab";
import { subscribeToRealtimeUpdates } from "@/lib/syncEvents";
import { AdminCommunicationTab } from "./AdminCommunicationTab";
import { AdminImportExportTab } from "./AdminImportExportTab";
import { AdminSettingsTab } from "./AdminSettingsTab";
import { OrderDetailDrawer } from "./OrderDetailDrawer";

const NAV_ITEMS: Array<{
  id: AdminTabId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "products", label: "Products", icon: Gem },
  { id: "categories", label: "Categories", icon: FolderTree },
  { id: "orders", label: "Orders", icon: ShoppingBag },
  { id: "customers", label: "Customers", icon: Users },
  { id: "reviews", label: "Appraisals & Video", icon: Video },
  { id: "discounts", label: "Discounts", icon: Percent },
  { id: "reports", label: "Sales & Reports", icon: BarChart3 },
  { id: "communication", label: "Communication", icon: Send },
  { id: "import-export", label: "Import / Export", icon: FileSpreadsheet },
  { id: "settings", label: "Settings", icon: Settings },
];

export function AdminDashboardClient() {
  const { currency, setCurrency, formatPrice } = useCurrency();

  const [authChecking, setAuthChecking] = useState(true);
  const [admin, setAdmin] = useState<AdminProfile | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTabId>("overview");

  const [preset, setPreset] = useState<DateRangePreset>("all");
  const [customFrom, setCustomFrom] = useState("");
  const [customTo, setCustomTo] = useState("");
  const [overviewLoading, setOverviewLoading] = useState(false);

  const [overview, setOverview] = useState<AdminOverviewData | null>(null);
  const [products, setProducts] = useState<AdminProductRow[]>([]);
  const [categories, setCategories] = useState<CategoryRecord[]>([]);
  const [orders, setOrders] = useState<AdminOrderRow[]>([]);
  const [customers, setCustomers] = useState<AdminCustomerRow[]>([]);
  const [insights, setInsights] = useState<CustomerInsightsData | null>(null);
  const [discounts, setDiscounts] = useState<AdminDiscountRow[]>([]);

  const [selectedCustomerIds, setSelectedCustomerIds] = useState<string[]>([]);
  const [inspectingOrderId, setInspectingOrderId] = useState<string | null>(null);

  const [toast, setToast] = useState<{ msg: string; isError: boolean } | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((msg: string, isError = false) => {
    setToast({ msg, isError });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 4200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const fetchOverview = useCallback(
    async (nextPreset: DateRangePreset, fromVal: string, toVal: string) => {
      const qs = new URLSearchParams();
      qs.set("preset", nextPreset);
      if (nextPreset === "custom" && fromVal) qs.set("from", fromVal);
      if (nextPreset === "custom" && toVal) qs.set("to", toVal);
      const res = await fetch(`/api/admin/overview?${qs.toString()}`, { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as AdminOverviewData;
        setOverview(data);
      }
    },
    []
  );

  const loadAllWorkspaceData = useCallback(
    async (p: DateRangePreset = preset, f: string = customFrom, t: string = customTo) => {
      setOverviewLoading(true);
      try {
        const qs = new URLSearchParams({ preset: p });
        if (p === "custom" && f) qs.set("from", f);
        if (p === "custom" && t) qs.set("to", t);

        const [ovRes, prodRes, catRes, ordRes, custRes, discRes] = await Promise.all([
          fetch(`/api/admin/overview?${qs.toString()}`, { cache: "no-store" }),
          fetch("/api/admin/products?includeArchived=true", { cache: "no-store" }),
          fetch("/api/admin/categories", { cache: "no-store" }),
          fetch("/api/admin/orders", { cache: "no-store" }),
          fetch("/api/admin/customers", { cache: "no-store" }),
          fetch("/api/admin/discounts", { cache: "no-store" }),
        ]);

        if (ovRes.ok) {
          setOverview((await ovRes.json()) as AdminOverviewData);
        }
        if (prodRes.ok) {
          const pd = await prodRes.json();
          setProducts(Array.isArray(pd.products) ? pd.products : []);
        }
        if (catRes.ok) {
          const cd = await catRes.json();
          setCategories(Array.isArray(cd.categories) ? cd.categories : []);
        }
        if (ordRes.ok) {
          const od = await ordRes.json();
          setOrders(Array.isArray(od.orders) ? od.orders : []);
        }
        if (custRes.ok) {
          const cud = await custRes.json();
          setCustomers(Array.isArray(cud.customers) ? cud.customers : []);
          setInsights(cud.insights || null);
        }
        if (discRes.ok) {
          const dd = await discRes.json();
          setDiscounts(Array.isArray(dd.discounts) ? dd.discounts : []);
        }
      } catch {
        showToast("Failed to synchronize vault workspace data.", true);
      } finally {
        setOverviewLoading(false);
      }
    },
    [preset, customFrom, customTo, showToast]
  );

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/admin/auth/me", { cache: "no-store" });
        const data = await res.json();
        if (active && data?.authenticated && data.admin) {
          setAdmin(data.admin);
        }
      } catch {
        // Unauthenticated
      } finally {
        if (active) setAuthChecking(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!admin) return;
    let active = true;
    const qs = new URLSearchParams({ preset: "all" });
    Promise.all([
      fetch(`/api/admin/overview?${qs.toString()}`, { cache: "no-store" }),
      fetch("/api/admin/products?includeArchived=true", { cache: "no-store" }),
      fetch("/api/admin/categories", { cache: "no-store" }),
      fetch("/api/admin/orders", { cache: "no-store" }),
      fetch("/api/admin/customers", { cache: "no-store" }),
      fetch("/api/admin/discounts", { cache: "no-store" }),
    ])
      .then(async ([ovRes, prodRes, catRes, ordRes, custRes, discRes]) => {
        if (!active) return;
        if (ovRes.ok) setOverview((await ovRes.json()) as AdminOverviewData);
        if (prodRes.ok) {
          const pd = await prodRes.json();
          if (active) setProducts(Array.isArray(pd.products) ? pd.products : []);
        }
        if (catRes.ok) {
          const cd = await catRes.json();
          if (active) setCategories(Array.isArray(cd.categories) ? cd.categories : []);
        }
        if (ordRes.ok) {
          const od = await ordRes.json();
          if (active) setOrders(Array.isArray(od.orders) ? od.orders : []);
        }
        if (custRes.ok) {
          const cud = await custRes.json();
          if (active) {
            setCustomers(Array.isArray(cud.customers) ? cud.customers : []);
            setInsights(cud.insights || null);
          }
        }
        if (discRes.ok) {
          const dd = await discRes.json();
          if (active) setDiscounts(Array.isArray(dd.discounts) ? dd.discounts : []);
        }
      })
      .catch(() => {
        if (active) showToast("Failed to synchronize vault workspace data.", true);
      });
    return () => {
      active = false;
    };
  }, [admin, showToast]);

  // Real-time synchronization across admin tabs without manual refresh
  useEffect(() => {
    if (!admin) return;
    const unsubscribe = subscribeToRealtimeUpdates(() => {
      void loadAllWorkspaceData();
    });
    return () => unsubscribe();
  }, [admin, loadAllWorkspaceData]);

  const handlePresetChange = async (nextPreset: DateRangePreset) => {
    setPreset(nextPreset);
    setOverviewLoading(true);
    try {
      await fetchOverview(nextPreset, customFrom, customTo);
    } finally {
      setOverviewLoading(false);
    }
  };

  const handleCustomRangeChange = async (fromVal: string, toVal: string) => {
    setCustomFrom(fromVal);
    setCustomTo(toVal);
    if (preset === "custom" && fromVal && toVal) {
      setOverviewLoading(true);
      try {
        await fetchOverview("custom", fromVal, toVal);
      } finally {
        setOverviewLoading(false);
      }
    }
  };

  const handleToggleSelectCustomer = (id: string) => {
    setSelectedCustomerIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSignOut = async () => {
    try {
      await fetch("/api/admin/auth/logout", { method: "POST" });
    } catch {
      // Ignore error
    }
    setAdmin(null);
    setOverview(null);
    setProducts([]);
    setCategories([]);
    setOrders([]);
    setCustomers([]);
    setDiscounts([]);
    setSelectedCustomerIds([]);
  };

  const inspectingOrder = inspectingOrderId
    ? orders.find((o) => o.id === inspectingOrderId) || null
    : null;

  if (authChecking) {
    return (
      <div className="min-h-screen bg-[#040406] text-white flex items-center justify-center font-serif text-base text-white/60">
        Verifying Executive Vault Session...
      </div>
    );
  }

  if (!admin) {
    return <AdminLoginCard onSuccess={(profile) => setAdmin(profile)} />;
  }

  const pendingOrdersCount = orders.filter(
    (o) =>
      o.orderStatus === "ORDER PLACED" ||
      o.orderStatus === "CONFIRMED" ||
      o.orderStatus === "PROCESSING"
  ).length;

  return (
    <div className="min-h-screen bg-[#040406] text-white flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col border-r border-white/10 bg-[#07070a] sticky top-0 h-screen">
        <div className="p-5 border-b border-white/10">
          <p className="text-[10px] tracking-[0.28em] uppercase text-[#BFC3C8]/75">
            Place Vendôme
          </p>
          <h1 className="font-serif text-xl text-white mt-0.5">Executive Vault</h1>
          <p className="text-[11px] text-white/45 mt-0.5 truncate">{admin.email}</p>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            const badge =
              item.id === "orders" && pendingOrdersCount > 0
                ? String(pendingOrdersCount)
                : item.id === "communication" && selectedCustomerIds.length > 0
                ? String(selectedCustomerIds.length)
                : item.id === "products" && products.length > 0
                ? String(products.length)
                : null;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-medium flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                  active
                    ? "bg-white text-black"
                    : "text-white/70 hover:text-white hover:bg-white/[0.06]"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {badge && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                      active ? "bg-black/15 text-black" : "bg-white/10 text-white/80"
                    }`}
                  >
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/10 space-y-2">
          <Link
            href="/"
            target="_blank"
            className="w-full px-3.5 py-2 rounded-xl border border-white/10 text-xs text-white/75 hover:text-white hover:border-white/25 flex items-center justify-between"
          >
            <span>Open Storefront</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
          <button
            type="button"
            onClick={() => void handleSignOut()}
            className="w-full px-3.5 py-2 rounded-xl border border-white/10 text-xs text-red-300/85 hover:text-red-200 hover:bg-red-500/10 flex items-center justify-between cursor-pointer"
          >
            <span>Sign Out</span>
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-[#040406]/90 backdrop-blur-md border-b border-white/10 px-4 sm:px-6 lg:px-8 py-3.5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="lg:hidden">
                <p className="text-[9px] uppercase tracking-[0.22em] text-white/45">Maison Vendôme</p>
                <h1 className="font-serif text-lg text-white leading-tight">Executive Vault</h1>
              </div>
              <div className="hidden lg:block">
                <span className="text-[11px] uppercase tracking-widest text-white/45">
                  Admin Workspace • {NAV_ITEMS.find((n) => n.id === activeTab)?.label}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value as Currency)}
                aria-label="Admin display currency"
                className="px-2.5 py-1.5 rounded-xl bg-[#0e0e13] border border-white/15 text-xs text-white cursor-pointer"
              >
                <option value="USD">USD ($)</option>
                <option value="INR">INR (₹)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
                <option value="JPY">JPY (¥)</option>
              </select>

              <button
                type="button"
                onClick={() => void loadAllWorkspaceData()}
                className="px-3 py-1.5 rounded-xl border border-white/15 text-xs text-white/80 hover:text-white inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${overviewLoading ? "animate-spin" : ""}`} />
                <span className="hidden sm:inline">Sync</span>
              </button>

              <Link
                href="/"
                target="_blank"
                className="lg:hidden px-3 py-1.5 rounded-xl border border-white/15 text-xs text-white/80 hover:text-white inline-flex items-center gap-1"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Store</span>
              </Link>

              <button
                type="button"
                onClick={() => void handleSignOut()}
                className="lg:hidden px-3 py-1.5 rounded-xl border border-red-500/25 text-xs text-red-300 cursor-pointer"
              >
                Sign Out
              </button>
            </div>
          </div>

          {/* Mobile / Tablet Navigation Bar */}
          <nav className="lg:hidden flex gap-1.5 overflow-x-auto pt-3 pb-1 -mx-1 px-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`px-3 py-1.5 rounded-xl text-[11px] font-medium whitespace-nowrap inline-flex items-center gap-1.5 border transition-colors cursor-pointer shrink-0 ${
                    active
                      ? "bg-white text-black border-white"
                      : "bg-[#09090c] text-white/70 border-white/10"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </header>

        {/* Active Section Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1600px] w-full mx-auto">
          {activeTab === "overview" && (
            <AdminOverviewTab
              overview={overview}
              preset={preset}
              customFrom={customFrom}
              customTo={customTo}
              onPresetChange={(p) => void handlePresetChange(p)}
              onCustomRangeChange={(f, t) => void handleCustomRangeChange(f, t)}
              onRefresh={() => void loadAllWorkspaceData()}
              onNavigateTab={(tab) => setActiveTab(tab)}
              formatPrice={formatPrice}
              loading={overviewLoading}
            />
          )}

          {activeTab === "products" && (
            <AdminProductsTab
              products={products}
              categories={categories}
              formatPrice={formatPrice}
              onRefresh={() => void loadAllWorkspaceData()}
              onToast={showToast}
            />
          )}

          {activeTab === "categories" && (
            <AdminCategoriesTab
              categories={categories}
              onRefresh={() => void loadAllWorkspaceData()}
              onToast={showToast}
            />
          )}

          {activeTab === "orders" && (
            <AdminOrdersTab
              orders={orders}
              formatPrice={formatPrice}
              onRefresh={() => void loadAllWorkspaceData()}
              onToast={showToast}
            />
          )}

          {activeTab === "customers" && (
            <AdminCustomersTab
              customers={customers}
              insights={insights}
              selectedCustomerIds={selectedCustomerIds}
              onToggleSelectCustomer={handleToggleSelectCustomer}
              onSetSelectedCustomers={setSelectedCustomerIds}
              onMessageSelected={() => setActiveTab("communication")}
              onOpenOrderById={(orderId) => setInspectingOrderId(orderId)}
              formatPrice={formatPrice}
              onRefresh={() => void loadAllWorkspaceData()}
              onToast={showToast}
            />
          )}

          {activeTab === "reviews" && (
            <AdminReviewsTab
              products={products}
              onToast={showToast}
            />
          )}

          {activeTab === "discounts" && (
            <AdminDiscountsTab
              discounts={discounts}
              categories={categories}
              products={products}
              formatPrice={formatPrice}
              onRefresh={() => void loadAllWorkspaceData()}
              onToast={showToast}
            />
          )}

          {activeTab === "reports" && (
            <AdminReportsTab
              categories={categories}
              formatPrice={formatPrice}
              onToast={showToast}
            />
          )}

          {activeTab === "communication" && (
            <AdminCommunicationTab
              selectedCustomerIds={selectedCustomerIds}
              products={products}
              discounts={discounts}
              onToast={showToast}
            />
          )}

          {activeTab === "import-export" && (
            <AdminImportExportTab
              selectedCustomerIds={selectedCustomerIds}
              onRefresh={() => void loadAllWorkspaceData()}
              onToast={showToast}
            />
          )}

          {activeTab === "settings" && (
            <AdminSettingsTab
              onToast={showToast}
              onRefreshParent={() => void loadAllWorkspaceData()}
            />
          )}
        </main>
      </div>

      {/* Cross-tab Order Detail Drawer (opened from Customer Dossier) */}
      {inspectingOrder && (
        <OrderDetailDrawer
          key={inspectingOrder.id}
          order={inspectingOrder}
          formatPrice={formatPrice}
          onClose={() => setInspectingOrderId(null)}
          onUpdated={(msg) => {
            showToast(msg);
            void loadAllWorkspaceData();
          }}
          onError={(err) => showToast(err, true)}
        />
      )}

      {/* Floating Toast Alert */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-[80] max-w-sm rounded-2xl border px-4 py-3 shadow-2xl flex items-center gap-2.5 text-xs ${
            toast.isError
              ? "bg-[#1a0a0d] border-red-500/40 text-red-200"
              : "bg-[#0d1512] border-emerald-500/40 text-emerald-200"
          }`}
        >
          {toast.isError ? (
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          )}
          <span className="flex-1">{toast.msg}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="text-white/50 hover:text-white cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
