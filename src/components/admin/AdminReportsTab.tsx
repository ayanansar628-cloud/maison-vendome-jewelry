"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Download, RefreshCw, X } from "lucide-react";
import {
  CategoryRecord,
  DATE_PRESETS,
  DateRangePreset,
  ORDER_STATUS_OPTIONS,
  PAYMENT_STATUS_OPTIONS,
} from "./adminTypes";

interface ReportPayload {
  range: { label: string };
  summary: {
    ordersCount: number;
    activeOrdersCount: number;
    cancelledOrdersCount: number;
    deliveredOrdersCount: number;
    totalSales: number;
    grossSubtotal: number;
    totalDiscounts: number;
    paidSales: number;
    pendingCodSales: number;
    averageOrderValue: number;
  };
  dailyBreakdown: Array<{ date: string; orders: number; sales: number }>;
  productBreakdown: Array<{ productId: string; name: string; category: string; units: number; sales: number }>;
  categoryBreakdown: Array<{ category: string; units: number; sales: number }>;
}

interface AdminReportsTabProps {
  categories: CategoryRecord[];
  formatPrice: (usd: number) => string;
  onToast: (msg: string, isError?: boolean) => void;
}

export function AdminReportsTab({
  categories,
  formatPrice,
  onToast,
}: AdminReportsTabProps) {
  const [preset, setPreset] = useState<DateRangePreset>("all");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [paymentFilter, setPaymentFilter] = useState("ALL");
  const [categoryFilter, setCategoryFilter] = useState("ALL");

  const [report, setReport] = useState<ReportPayload | null>(null);
  const [loading, setLoading] = useState(true);

  const loadReport = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        preset,
        status: statusFilter,
        paymentStatus: paymentFilter,
        category: categoryFilter,
      });
      if (preset === "custom") {
        if (fromDate) params.set("from", fromDate);
        if (toDate) params.set("to", toDate);
      }
      const res = await fetch(`/api/admin/reports?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) {
        onToast(data.error || "Failed to load report.", true);
        return;
      }
      setReport(data);
    } catch {
      onToast("Network error generating report.", true);
    } finally {
      setLoading(false);
    }
  }, [preset, fromDate, toDate, statusFilter, paymentFilter, categoryFilter, onToast]);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({
      preset,
      status: statusFilter,
      paymentStatus: paymentFilter,
      category: categoryFilter,
    });
    if (preset === "custom") {
      if (fromDate) params.set("from", fromDate);
      if (toDate) params.set("to", toDate);
    }
    fetch(`/api/admin/reports?${params.toString()}`)
      .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (!active) return;
        if (!ok) {
          onToast(data.error || "Failed to load report.", true);
          return;
        }
        setReport(data);
      })
      .catch(() => {
        if (active) onToast("Network error generating report.", true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [preset, fromDate, toDate, statusFilter, paymentFilter, categoryFilter, onToast]);

  const csvUrl = () => {
    const params = new URLSearchParams({
      preset,
      status: statusFilter,
      paymentStatus: paymentFilter,
      category: categoryFilter,
      format: "csv",
    });
    if (preset === "custom") {
      if (fromDate) params.set("from", fromDate);
      if (toDate) params.set("to", toDate);
    }
    return `/api/admin/reports?${params.toString()}`;
  };

  return (
    <div className="space-y-5">
      {/* Report Filters */}
      <div className="p-4 rounded-2xl bg-[#0a0a0e] border border-white/12 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={preset}
            onChange={(e) => setPreset(e.target.value as DateRangePreset)}
            className="bg-black border border-white/15 rounded-xl px-3 py-2 text-white"
          >
            {DATE_PRESETS.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>

          {preset === "custom" && (
            <>
              <input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="bg-black border border-white/15 rounded-xl px-2.5 py-2 text-white"
              />
              <span className="text-white/40">to</span>
              <input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="bg-black border border-white/15 rounded-xl px-2.5 py-2 text-white"
              />
            </>
          )}

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-black border border-white/15 rounded-xl px-3 py-2 text-white"
          >
            <option value="ALL">All Statuses</option>
            {ORDER_STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            value={paymentFilter}
            onChange={(e) => setPaymentFilter(e.target.value)}
            className="bg-black border border-white/15 rounded-xl px-3 py-2 text-white"
          >
            <option value="ALL">All Payments</option>
            {PAYMENT_STATUS_OPTIONS.map((ps) => (
              <option key={ps} value={ps}>
                {ps}
              </option>
            ))}
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="bg-black border border-white/15 rounded-xl px-3 py-2 text-white"
          >
            <option value="ALL">All Categories</option>
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>

          {(preset !== "all" || statusFilter !== "ALL" || paymentFilter !== "ALL" || categoryFilter !== "ALL") && (
            <button
              type="button"
              onClick={() => {
                setPreset("all");
                setFromDate("");
                setToDate("");
                setStatusFilter("ALL");
                setPaymentFilter("ALL");
                setCategoryFilter("ALL");
              }}
              className="px-2.5 py-1.5 rounded-lg border border-white/15 text-white/70 hover:text-white flex items-center gap-1 cursor-pointer"
            >
              <X className="w-3 h-3" /> Reset
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadReport}
            disabled={loading}
            className="px-3 py-2 rounded-xl border border-white/15 text-white flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
          <a
            href={csvUrl()}
            className="px-4 py-2 rounded-xl bg-white text-black font-semibold flex items-center gap-1.5 hover:bg-[#BFC3C8]"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Report CSV</span>
          </a>
        </div>
      </div>

      {report && (
        <>
          {/* Metrics Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
            <div className="p-4 rounded-2xl bg-[#0a0a0e] border border-white/12">
              <p className="text-[10px] uppercase font-mono text-white/50">Net Sales ({report.range.label})</p>
              <p className="font-serif text-xl text-white mt-1">
                {formatPrice(report.summary.totalSales)}
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-[#0a0a0e] border border-white/12">
              <p className="text-[10px] uppercase font-mono text-white/50">Active Orders</p>
              <p className="font-serif text-xl text-white mt-1">
                {report.summary.activeOrdersCount}
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-[#0a0a0e] border border-white/12">
              <p className="text-[10px] uppercase font-mono text-white/50">Paid Revenue</p>
              <p className="font-serif text-xl text-emerald-300 mt-1">
                {formatPrice(report.summary.paidSales)}
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-[#0a0a0e] border border-white/12">
              <p className="text-[10px] uppercase font-mono text-white/50">Pending COD</p>
              <p className="font-serif text-xl text-amber-300 mt-1">
                {formatPrice(report.summary.pendingCodSales)}
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-[#0a0a0e] border border-white/12">
              <p className="text-[10px] uppercase font-mono text-white/50">Discounts Granted</p>
              <p className="font-serif text-xl text-white mt-1">
                {formatPrice(report.summary.totalDiscounts)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 text-xs">
            {/* Daily Breakdown */}
            <div className="p-5 rounded-2xl bg-[#0a0a0e] border border-white/12 space-y-3">
              <h4 className="font-serif text-base text-white">Daily Revenue Breakdown</h4>
              {report.dailyBreakdown.length === 0 ? (
                <p className="text-white/45 py-4">No orders match these filters.</p>
              ) : (
                <div className="space-y-1.5 max-h-72 overflow-y-auto pr-1">
                  {report.dailyBreakdown.map((day) => (
                    <div
                      key={day.date}
                      className="flex justify-between p-2.5 rounded-xl bg-white/[0.02] border border-white/8"
                    >
                      <span className="font-mono text-white">{day.date}</span>
                      <span className="text-white/60 font-mono">{day.orders} orders</span>
                      <span className="font-mono text-white font-semibold">
                        {formatPrice(day.sales)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Product Performance Breakdown */}
            <div className="p-5 rounded-2xl bg-[#0a0a0e] border border-white/12 space-y-3">
              <h4 className="font-serif text-base text-white">Sales by Product</h4>
              {report.productBreakdown.length === 0 ? (
                <p className="text-white/45 py-4">No product sales in filtered range.</p>
              ) : (
                <div className="space-y-1.5 max-h-72 overflow-y-auto pr-1">
                  {report.productBreakdown.map((row) => (
                    <div
                      key={row.productId}
                      className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-white/[0.02] border border-white/8"
                    >
                      <div className="min-w-0">
                        <p className="text-white truncate">{row.name}</p>
                        <p className="text-[10px] text-white/45 capitalize font-mono">
                          {row.category} · {row.units} units
                        </p>
                      </div>
                      <span className="font-mono text-white font-semibold shrink-0">
                        {formatPrice(row.sales)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

