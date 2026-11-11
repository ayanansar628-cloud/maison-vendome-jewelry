"use client";

import React, { useState, useMemo } from "react";
import { Search, Eye, X, Download } from "lucide-react";
import {
  AdminOrderRow,
  ORDER_STATUS_OPTIONS,
  PAYMENT_STATUS_OPTIONS,
  ORDER_STATUS_BADGES,
  PAYMENT_STATUS_BADGES,
  DATE_PRESETS,
  DateRangePreset,
} from "./adminTypes";
import { OrderDetailDrawer } from "./OrderDetailDrawer";

interface AdminOrdersTabProps {
  orders: AdminOrderRow[];
  formatPrice: (usd: number) => string;
  onRefresh: () => void;
  onToast: (msg: string, isError?: boolean) => void;
}

const PAGE_SIZE = 12;

export function AdminOrdersTab({
  orders,
  formatPrice,
  onRefresh,
  onToast,
}: AdminOrdersTabProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [paymentFilter, setPaymentFilter] = useState("ALL");
  const [datePreset, setDatePreset] = useState<DateRangePreset>("all");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [page, setPage] = useState(1);

  const [selectedOrder, setSelectedOrder] = useState<AdminOrderRow | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const now = new Date();
    const todayStart = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());

    return orders.filter((o) => {
      if (statusFilter !== "ALL" && o.orderStatus !== statusFilter) return false;
      if (paymentFilter !== "ALL" && o.paymentStatus !== paymentFilter) return false;

      if (datePreset !== "all") {
        const ts = new Date(o.createdAt).getTime();
        if (datePreset === "today" && ts < todayStart) return false;
        if (datePreset === "yesterday" && (ts < todayStart - 86400000 || ts >= todayStart)) return false;
        if (datePreset === "7d" && ts < todayStart - 6 * 86400000) return false;
        if (datePreset === "30d" && ts < todayStart - 29 * 86400000) return false;
        if (datePreset === "month") {
          const monthStart = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1);
          if (ts < monthStart) return false;
        }
        if (datePreset === "last_month") {
          const mStart = Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1);
          const mEnd = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1);
          if (ts < mStart || ts >= mEnd) return false;
        }
        if (datePreset === "custom") {
          if (fromDate && ts < new Date(`${fromDate}T00:00:00.000Z`).getTime()) return false;
          if (toDate && ts > new Date(`${toDate}T23:59:59.999Z`).getTime()) return false;
        }
      }

      if (q) {
        return (
          o.id.toLowerCase().includes(q) ||
          o.customerName.toLowerCase().includes(q) ||
          o.customerEmail.toLowerCase().includes(q) ||
          o.customerMobile.includes(q) ||
          o.deliveryAddress.pinCode.includes(q) ||
          o.deliveryAddress.district.toLowerCase().includes(q) ||
          (o.trackingNumber && o.trackingNumber.toLowerCase().includes(q)) ||
          (o.promoCode && o.promoCode.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [orders, search, statusFilter, paymentFilter, datePreset, fromDate, toDate]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const visible = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const exportUrl = () => {
    const params = new URLSearchParams({ type: "orders", format: "csv", status: statusFilter, preset: datePreset });
    if (datePreset === "custom") {
      if (fromDate) params.set("from", fromDate);
      if (toDate) params.set("to", toDate);
    }
    return `/api/admin/import-export?${params.toString()}`;
  };

  return (
    <div className="space-y-5">
      {/* Filter Controls */}
      <div className="p-4 rounded-2xl bg-[#0a0a0e] border border-white/12 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2.5 flex-1">
            <div className="relative flex-1 min-w-[200px] max-w-xs">
              <Search className="w-3.5 h-3.5 text-white/40 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Order ID, customer, mobile, tracking..."
                className="w-full bg-black border border-white/15 rounded-xl pl-8 pr-3 py-2 text-xs text-white placeholder-white/35"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="bg-black border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
            >
              <option value="ALL">All Order Statuses</option>
              {ORDER_STATUS_OPTIONS.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>

            <select
              value={paymentFilter}
              onChange={(e) => {
                setPaymentFilter(e.target.value);
                setPage(1);
              }}
              className="bg-black border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
            >
              <option value="ALL">All Payment States</option>
              {PAYMENT_STATUS_OPTIONS.map((ps) => (
                <option key={ps} value={ps}>
                  {ps}
                </option>
              ))}
            </select>

            <select
              value={datePreset}
              onChange={(e) => {
                setDatePreset(e.target.value as DateRangePreset);
                setPage(1);
              }}
              className="bg-black border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
            >
              {DATE_PRESETS.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </select>

            {datePreset === "custom" && (
              <div className="flex items-center gap-1.5">
                <input
                  type="date"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  className="bg-black border border-white/15 rounded-lg px-2.5 py-1.5 text-xs text-white"
                />
                <span className="text-white/40 text-xs">–</span>
                <input
                  type="date"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                  className="bg-black border border-white/15 rounded-lg px-2.5 py-1.5 text-xs text-white"
                />
              </div>
            )}

            {(search || statusFilter !== "ALL" || paymentFilter !== "ALL" || datePreset !== "all") && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setStatusFilter("ALL");
                  setPaymentFilter("ALL");
                  setDatePreset("all");
                  setFromDate("");
                  setToDate("");
                  setPage(1);
                }}
                className="px-2.5 py-1.5 rounded-lg border border-white/15 text-[11px] text-white/70 hover:text-white flex items-center gap-1 cursor-pointer"
              >
                <X className="w-3 h-3" /> Clear Filters
              </button>
            )}
          </div>

          <a
            href={exportUrl()}
            className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs text-white flex items-center gap-1.5 shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </a>
        </div>
      </div>

      {/* Orders Table */}
      <div className="rounded-2xl bg-[#0a0a0e] border border-white/12 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-white/10 text-[10px] uppercase tracking-wider font-mono text-white/50 bg-white/[0.02]">
                <th className="p-3.5">Order ID & Date</th>
                <th className="p-3.5">Customer & Location</th>
                <th className="p-3.5">Items</th>
                <th className="p-3.5">Total & Discount</th>
                <th className="p-3.5">Order Status</th>
                <th className="p-3.5">Payment</th>
                <th className="p-3.5 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8">
              {visible.map((o) => (
                <tr key={o.id} className="hover:bg-white/[0.02]">
                  <td className="p-3.5">
                    <p className="font-mono text-white font-semibold">{o.id}</p>
                    <p className="text-[10px] text-white/45 font-mono">
                      {new Date(o.createdAt).toLocaleDateString()}
                    </p>
                  </td>

                  <td className="p-3.5">
                    <p className="text-white font-medium">{o.customerName}</p>
                    <p className="text-[10px] text-white/50 font-mono">
                      {o.customerMobile} · {o.deliveryAddress.district}, {o.deliveryAddress.pinCode}
                    </p>
                  </td>

                  <td className="p-3.5">
                    <p className="text-white/80 truncate max-w-[200px]">
                      {o.items.map((i) => `${i.name} (x${i.quantity})`).join(", ")}
                    </p>
                    {o.trackingNumber && (
                      <p className="text-[10px] text-sky-300 font-mono">Track: {o.trackingNumber}</p>
                    )}
                  </td>

                  <td className="p-3.5">
                    <p className="font-mono text-white font-semibold">{formatPrice(o.total)}</p>
                    {o.discount && o.discount > 0 ? (
                      <p className="text-[10px] text-emerald-300 font-mono">
                        -{formatPrice(o.discount)} {o.promoCode ? `(${o.promoCode})` : ""}
                      </p>
                    ) : null}
                  </td>

                  <td className="p-3.5">
                    <span
                      className={`px-2 py-0.5 rounded border text-[10px] font-mono whitespace-nowrap ${ORDER_STATUS_BADGES[o.orderStatus]}`}
                    >
                      {o.orderStatus}
                    </span>
                  </td>

                  <td className="p-3.5">
                    <span
                      className={`px-2 py-0.5 rounded border text-[10px] font-mono whitespace-nowrap ${PAYMENT_STATUS_BADGES[o.paymentStatus]}`}
                    >
                      {o.paymentStatus}
                    </span>
                  </td>

                  <td className="p-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => setSelectedOrder(o)}
                      className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white text-white hover:text-black text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Manage</span>
                    </button>
                  </td>
                </tr>
              ))}

              {visible.length === 0 && (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-white/45">
                    No matching orders found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="p-3.5 border-t border-white/10 flex items-center justify-between text-xs text-white/60">
            <span>
              Showing {(currentPage - 1) * PAGE_SIZE + 1}–{Math.min(currentPage * PAGE_SIZE, filtered.length)} of {filtered.length} orders
            </span>
            <div className="flex gap-1.5">
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1 rounded-lg border border-white/15 disabled:opacity-35 cursor-pointer"
              >
                Prev
              </button>
              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="px-3 py-1 rounded-lg border border-white/15 disabled:opacity-35 cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {selectedOrder && (
        <OrderDetailDrawer
          key={selectedOrder.id}
          order={selectedOrder}
          formatPrice={formatPrice}
          onClose={() => setSelectedOrder(null)}
          onUpdated={(msg) => {
            onToast(msg);
            onRefresh();
          }}
          onError={(err) => onToast(err, true)}
        />
      )}
    </div>
  );
}

