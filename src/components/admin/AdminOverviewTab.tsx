"use client";

import React from "react";
import Image from "next/image";
import {
  AdminOverviewData,
  DATE_PRESETS,
  DateRangePreset,
  ORDER_STATUS_BADGES,
} from "./adminTypes";
import {
  TrendingUp,
  ShoppingBag,
  Users,
  Gem,
  AlertTriangle,
  Calendar,
  ArrowRight,
  RefreshCw,
} from "lucide-react";

interface AdminOverviewTabProps {
  overview: AdminOverviewData | null;
  preset: DateRangePreset;
  customFrom: string;
  customTo: string;
  onPresetChange: (preset: DateRangePreset) => void;
  onCustomRangeChange: (from: string, to: string) => void;
  onRefresh: () => void;
  onNavigateTab: (tab: "orders" | "products" | "customers" | "reports") => void;
  formatPrice: (usd: number) => string;
  loading?: boolean;
}

export function AdminOverviewTab({
  overview,
  preset,
  customFrom,
  customTo,
  onPresetChange,
  onCustomRangeChange,
  onRefresh,
  onNavigateTab,
  formatPrice,
  loading,
}: AdminOverviewTabProps) {
  if (!overview) {
    return (
      <div className="p-8 rounded-2xl bg-[#0a0a0e] border border-white/10 text-center text-xs text-white/50">
        Loading business command overview...
      </div>
    );
  }

  const m = overview.metrics;

  return (
    <div className="space-y-6">
      {/* Date Range Control Bar */}
      <div className="p-4 rounded-2xl bg-[#0a0a0e] border border-white/12 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-[#BFC3C8] font-medium">
          <Calendar className="w-4 h-4 shrink-0" />
          <span>Overview Reporting Period:</span>
          <span className="text-white font-semibold">{overview.range.label}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap gap-1.5">
            {DATE_PRESETS.map((p) => (
              <button
                key={p.value}
                type="button"
                onClick={() => onPresetChange(p.value)}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-medium transition-all cursor-pointer border ${
                  preset === p.value
                    ? "bg-white text-black border-white font-semibold"
                    : "bg-white/[0.04] text-white/70 border-white/10 hover:text-white"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          {preset === "custom" && (
            <div className="flex items-center gap-2">
              <input
                type="date"
                value={customFrom}
                onChange={(e) => onCustomRangeChange(e.target.value, customTo)}
                className="bg-black border border-white/15 rounded-lg px-2.5 py-1.5 text-xs text-white"
              />
              <span className="text-white/40 text-xs">to</span>
              <input
                type="date"
                value={customTo}
                onChange={(e) => onCustomRangeChange(customFrom, e.target.value)}
                className="bg-black border border-white/15 rounded-lg px-2.5 py-1.5 text-xs text-white"
              />
            </div>
          )}

          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="px-3 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/10 border border-white/15 text-xs text-white flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Primary KPI Grid: Sales, Orders, Customers, Catalog */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-[#0a0a0e] border border-white/12 space-y-2.5">
          <div className="flex items-center justify-between text-white/55">
            <span className="text-[11px] uppercase tracking-wider font-mono">Total Sales</span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="font-serif text-2xl text-white">{formatPrice(m.totalSales)}</p>
          <div className="pt-2 border-t border-white/8 text-[11px] text-white/60 space-y-1">
            <div className="flex justify-between">
              <span>Today&apos;s Sales</span>
              <span className="text-white font-mono">{formatPrice(m.todaySales)}</span>
            </div>
            <div className="flex justify-between">
              <span>This Month</span>
              <span className="text-white font-mono">{formatPrice(m.monthSales)}</span>
            </div>
            {preset !== "all" && (
              <div className="flex justify-between text-emerald-300">
                <span>Selected Period</span>
                <span className="font-mono">{formatPrice(m.rangeSales)}</span>
              </div>
            )}
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-[#0a0a0e] border border-white/12 space-y-2.5">
          <div className="flex items-center justify-between text-white/55">
            <span className="text-[11px] uppercase tracking-wider font-mono">Orders</span>
            <ShoppingBag className="w-4 h-4 text-sky-400" />
          </div>
          <p className="font-serif text-2xl text-white">{m.totalOrders}</p>
          <div className="pt-2 border-t border-white/8 text-[11px] text-white/60 space-y-1">
            <div className="flex justify-between">
              <span>Pending Fulfillment</span>
              <span className="text-amber-300 font-mono">{m.pendingFulfillmentCount}</span>
            </div>
            <div className="flex justify-between">
              <span>Delivered</span>
              <span className="text-emerald-300 font-mono">{m.deliveredOrdersCount}</span>
            </div>
            <div className="flex justify-between">
              <span>Cancelled</span>
              <span className="text-rose-300 font-mono">{m.cancelledOrdersCount}</span>
            </div>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-[#0a0a0e] border border-white/12 space-y-2.5">
          <div className="flex items-center justify-between text-white/55">
            <span className="text-[11px] uppercase tracking-wider font-mono">Customers</span>
            <Users className="w-4 h-4 text-[#BFC3C8]" />
          </div>
          <p className="font-serif text-2xl text-white">{m.totalCustomers}</p>
          <div className="pt-2 border-t border-white/8 text-[11px] text-white/60 space-y-1">
            <div className="flex justify-between">
              <span>New in {preset === "all" ? "Month" : "Range"}</span>
              <span className="text-emerald-300 font-mono">+{m.newCustomers}</span>
            </div>
            <div className="flex justify-between">
              <span>Avg. Order Value</span>
              <span className="text-white font-mono">{formatPrice(m.averageOrderValue)}</span>
            </div>
            <div className="flex justify-between">
              <span>COD Pending Value</span>
              <span className="text-amber-300 font-mono">{formatPrice(m.codPendingAmount)}</span>
            </div>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-[#0a0a0e] border border-white/12 space-y-2.5">
          <div className="flex items-center justify-between text-white/55">
            <span className="text-[11px] uppercase tracking-wider font-mono">Catalog & Stock</span>
            <Gem className="w-4 h-4 text-amber-300" />
          </div>
          <p className="font-serif text-2xl text-white">{m.totalProducts} Pieces</p>
          <div className="pt-2 border-t border-white/8 text-[11px] text-white/60 space-y-1">
            <div className="flex justify-between">
              <span>Available to Order</span>
              <span className="text-emerald-300 font-mono">{m.availableProductsCount}</span>
            </div>
            <div className="flex justify-between">
              <span>Out of Stock / Sold</span>
              <span className="text-rose-300 font-mono">{m.outOfStockCount}</span>
            </div>
            <div className="flex justify-between">
              <span>Active Promos</span>
              <span className="text-white font-mono">{m.activeDiscountsCount}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Middle Row: Order Pipeline & Low Stock Watch */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-5 rounded-2xl bg-[#0a0a0e] border border-white/12 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-serif text-lg text-white">Order Fulfillment Pipeline</h3>
              <p className="text-[11px] text-white/50">Order count and value by status</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab("orders")}
              className="text-xs text-[#BFC3C8] hover:text-white flex items-center gap-1 cursor-pointer"
            >
              <span>Manage Orders</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-2">
            {overview.statusDistribution
              .filter((s) => s.count > 0)
              .map((row) => (
                <div
                  key={row.status}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-white/[0.025] border border-white/8 text-xs"
                >
                  <span
                    className={`px-2 py-0.5 rounded border text-[10px] font-mono ${ORDER_STATUS_BADGES[row.status]}`}
                  >
                    {row.status}
                  </span>
                  <div className="flex items-center gap-4">
                    <span className="font-mono text-white/70">{row.count} orders</span>
                    <span className="font-mono text-white font-semibold">
                      {formatPrice(row.value)}
                    </span>
                  </div>
                </div>
              ))}
            {overview.statusDistribution.every((s) => s.count === 0) && (
              <p className="text-xs text-white/45 py-4 text-center">
                No orders recorded in this selected date range.
              </p>
            )}
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-[#0a0a0e] border border-white/12 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-300" />
              <div>
                <h3 className="font-serif text-lg text-white">Inventory & Low Stock Alerts</h3>
                <p className="text-[11px] text-white/50">Pieces requiring stock or availability update</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab("products")}
              className="text-xs text-[#BFC3C8] hover:text-white flex items-center gap-1 cursor-pointer"
            >
              <span>Catalog</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {overview.lowStockProducts.length === 0 ? (
            <div className="py-8 text-center text-xs text-emerald-300/80 border border-emerald-500/20 rounded-xl bg-emerald-500/5">
              All published creations are in stock above low-stock threshold.
            </div>
          ) : (
            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {overview.lowStockProducts.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-white/[0.025] border border-white/8 text-xs"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="relative w-9 h-9 rounded-lg overflow-hidden border border-white/10 shrink-0">
                      <Image src={p.primaryImage} alt={p.name} fill className="object-cover" sizes="36px" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-white font-medium truncate">{p.name}</p>
                      <p className="text-[10px] text-white/45 capitalize">{p.category}</p>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-red-500/15 border border-red-500/30 text-red-300 font-mono text-[10px] shrink-0">
                    {p.availabilityStatus === "sold"
                      ? "Sold"
                      : !p.inStock
                      ? "Out of Stock"
                      : `${p.stockCount} left`}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Row: Top Selling Pieces & Category Revenue */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-5 rounded-2xl bg-[#0a0a0e] border border-white/12 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-lg text-white">Top Selling Creations</h3>
            <button
              type="button"
              onClick={() => onNavigateTab("reports")}
              className="text-xs text-[#BFC3C8] hover:text-white flex items-center gap-1 cursor-pointer"
            >
              <span>Full Report</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="space-y-2">
            {overview.topProducts.map((tp) => (
              <div
                key={tp.id}
                className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-white/[0.02] border border-white/8 text-xs"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="relative w-9 h-9 rounded-lg overflow-hidden border border-white/10 shrink-0">
                    <Image src={tp.primaryImage} alt={tp.name} fill className="object-cover" sizes="36px" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-white truncate">{tp.name}</p>
                    <p className="text-[10px] text-white/45 font-mono">{tp.unitsSold} units sold</p>
                  </div>
                </div>
                <span className="font-mono text-white font-semibold shrink-0">
                  {formatPrice(tp.revenue)}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-[#0a0a0e] border border-white/12 space-y-4">
          <h3 className="font-serif text-lg text-white">Sales by Category</h3>
          {overview.categoryRevenue.length === 0 ? (
            <p className="text-xs text-white/45 py-6 text-center">No sales in selected period.</p>
          ) : (
            <div className="space-y-2.5">
              {overview.categoryRevenue.map((cat) => (
                <div
                  key={cat.category}
                  className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-white/8 text-xs"
                >
                  <div>
                    <span className="text-white capitalize font-medium">{cat.category}</span>
                    <span className="text-[10px] text-white/45 font-mono ml-2">
                      ({cat.units} units)
                    </span>
                  </div>
                  <span className="font-mono text-white font-semibold">{formatPrice(cat.revenue)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

