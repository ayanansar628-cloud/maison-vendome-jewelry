"use client";

import React, { useState, useMemo } from "react";
import {
  Search,
  Eye,
  X,
  Download,
  Send,
  Crown,
  Users,
  ShoppingBag,
} from "lucide-react";
import {
  AdminCustomerRow,
  CustomerInsightsData,
  CustomerFullProfile,
} from "./adminTypes";
import { CustomerProfilePanel } from "./CustomerProfilePanel";

interface AdminCustomersTabProps {
  customers: AdminCustomerRow[];
  insights: CustomerInsightsData | null;
  selectedCustomerIds: string[];
  onToggleSelectCustomer: (id: string) => void;
  onSetSelectedCustomers: (ids: string[]) => void;
  onMessageSelected: () => void;
  onOpenOrderById: (orderId: string) => void;
  formatPrice: (usd: number) => string;
  onRefresh: () => void;
  onToast: (msg: string, isError?: boolean) => void;
}

const PAGE_SIZE = 12;

export function AdminCustomersTab({
  customers,
  insights,
  selectedCustomerIds,
  onToggleSelectCustomer,
  onSetSelectedCustomers,
  onMessageSelected,
  onOpenOrderById,
  formatPrice,
  onRefresh,
  onToast,
}: AdminCustomersTabProps) {
  const [search, setSearch] = useState("");
  const [segment, setSegment] = useState("all");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [sortBy, setSortBy] = useState<"spent" | "orders" | "newest">("spent");
  const [page, setPage] = useState(1);

  const [profileLoading, setProfileLoading] = useState(false);
  const [activeProfile, setActiveProfile] = useState<CustomerFullProfile | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const thirtyDaysAgoMs = new Date("2026-10-12T00:00:00Z").getTime();

    const rows = customers.filter((c) => {
      if (statusFilter !== "ALL" && c.status !== statusFilter) return false;
      if (segment === "frequent" && c.orderCount < 2) return false;
      if (segment === "first_time" && c.orderCount !== 1) return false;
      if (segment === "pending" && c.pendingOrdersCount <= 0) return false;
      if (segment === "high_value" && c.totalSpent < 10000) return false;
      if (
        segment === "inactive" &&
        c.lastOrderAt &&
        new Date(c.lastOrderAt).getTime() >= thirtyDaysAgoMs
      ) {
        return false;
      }

      if (q) {
        return (
          c.fullName.toLowerCase().includes(q) ||
          c.email.toLowerCase().includes(q) ||
          c.mobile.includes(q) ||
          (c.defaultAddress &&
            (c.defaultAddress.district.toLowerCase().includes(q) ||
              c.defaultAddress.state.toLowerCase().includes(q) ||
              c.defaultAddress.pinCode.includes(q)))
        );
      }
      return true;
    });

    if (sortBy === "orders") {
      rows.sort((a, b) => b.orderCount - a.orderCount || b.totalSpent - a.totalSpent);
    } else if (sortBy === "newest") {
      rows.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } else {
      rows.sort((a, b) => b.totalSpent - a.totalSpent || b.orderCount - a.orderCount);
    }

    return rows;
  }, [customers, search, segment, statusFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const visible = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const openCustomerProfile = async (customerId: string) => {
    setProfileLoading(true);
    try {
      const res = await fetch(`/api/admin/customers?id=${encodeURIComponent(customerId)}`);
      const data = await res.json();
      if (!res.ok || !data.profile) {
        onToast(data.error || "Unable to load customer profile.", true);
        setProfileLoading(false);
        return;
      }
      setActiveProfile(data.profile);
    } catch {
      onToast("Network error loading customer profile.", true);
    } finally {
      setProfileLoading(false);
    }
  };

  const allVisibleSelected =
    visible.length > 0 && visible.every((c) => selectedCustomerIds.includes(c.id));

  const handleToggleAllVisible = () => {
    if (allVisibleSelected) {
      const visibleIds = new Set(visible.map((c) => c.id));
      onSetSelectedCustomers(selectedCustomerIds.filter((id) => !visibleIds.has(id)));
    } else {
      const next = new Set(selectedCustomerIds);
      visible.forEach((c) => next.add(c.id));
      onSetSelectedCustomers(Array.from(next));
    }
  };

  const exportUrl =
    selectedCustomerIds.length > 0
      ? `/api/admin/import-export?type=customers&ids=${encodeURIComponent(selectedCustomerIds.join(","))}`
      : `/api/admin/import-export?type=customers`;

  return (
    <div className="space-y-5">
      {/* Top Customer Insights Bar */}
      {insights && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-[#0a0a0e] border border-white/12 space-y-3">
            <div className="flex items-center gap-2 text-xs text-[#BFC3C8] font-medium">
              <Crown className="w-4 h-4 text-amber-300" />
              <span>Highest Spending Patrons</span>
            </div>
            <div className="space-y-1.5">
              {insights.topBySpend.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => openCustomerProfile(c.id)}
                  className="w-full flex items-center justify-between p-2 rounded-xl bg-white/[0.02] hover:bg-white/[0.06] text-xs cursor-pointer"
                >
                  <span className="text-white truncate">{c.fullName}</span>
                  <span className="font-mono text-emerald-300 font-semibold">
                    {formatPrice(c.totalSpent)} ({c.orderCount} orders)
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#0a0a0e] border border-white/12 space-y-3">
            <div className="flex items-center gap-2 text-xs text-[#BFC3C8] font-medium">
              <ShoppingBag className="w-4 h-4 text-sky-300" />
              <span>Customer Segment Snapshot</span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => setSegment("frequent")}
                className="p-2.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/8 text-left cursor-pointer"
              >
                <span className="text-white/50 block text-[10px] uppercase font-mono">
                  Frequent Buyers (2+)
                </span>
                <span className="text-white font-mono text-base font-semibold">
                  {insights.frequentBuyersCount}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setSegment("first_time")}
                className="p-2.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/8 text-left cursor-pointer"
              >
                <span className="text-white/50 block text-[10px] uppercase font-mono">
                  First-Time Buyers
                </span>
                <span className="text-white font-mono text-base font-semibold">
                  {insights.firstTimeBuyersCount}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setSegment("pending")}
                className="p-2.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/8 text-left cursor-pointer"
              >
                <span className="text-white/50 block text-[10px] uppercase font-mono">
                  Pending Active Orders
                </span>
                <span className="text-amber-300 font-mono text-base font-semibold">
                  {insights.pendingOrdersCount}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setSegment("inactive")}
                className="p-2.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/8 text-left cursor-pointer"
              >
                <span className="text-white/50 block text-[10px] uppercase font-mono">
                  Inactive / No Recent Order
                </span>
                <span className="text-white/80 font-mono text-base font-semibold">
                  {insights.inactiveRecentCount}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Search, Filters & Batch Actions */}
      <div className="p-4 rounded-2xl bg-[#0a0a0e] border border-white/12 flex flex-wrap items-center justify-between gap-3">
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
              placeholder="Search name, email, mobile, PIN..."
              className="w-full bg-black border border-white/15 rounded-xl pl-8 pr-3 py-2 text-xs text-white placeholder-white/35"
            />
          </div>

          <select
            value={segment}
            onChange={(e) => {
              setSegment(e.target.value);
              setPage(1);
            }}
            className="bg-black border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
          >
            <option value="all">All Customers</option>
            <option value="high_value">Highest Spend ($10k+)</option>
            <option value="frequent">Frequent Buyers (2+ Orders)</option>
            <option value="first_time">First-Time Buyers</option>
            <option value="pending">With Pending Orders</option>
            <option value="inactive">Not Ordered Recently</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="bg-black border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
          >
            <option value="ALL">All Status</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as "spent" | "orders" | "newest")}
            className="bg-black border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
          >
            <option value="spent">Sort: Highest Spending</option>
            <option value="orders">Sort: Most Orders</option>
            <option value="newest">Sort: Newest Registered</option>
          </select>

          {(search || segment !== "all" || statusFilter !== "ALL") && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setSegment("all");
                setStatusFilter("ALL");
                setPage(1);
              }}
              className="px-2.5 py-1.5 rounded-lg border border-white/15 text-[11px] text-white/70 hover:text-white flex items-center gap-1 cursor-pointer"
            >
              <X className="w-3 h-3" /> Clear
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {selectedCustomerIds.length > 0 && (
            <button
              type="button"
              onClick={onMessageSelected}
              className="px-3.5 py-2 rounded-xl bg-white text-black font-semibold text-xs flex items-center gap-1.5 cursor-pointer hover:bg-[#BFC3C8]"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Message Selected ({selectedCustomerIds.length})</span>
            </button>
          )}

          <a
            href={exportUrl}
            className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs text-white flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>
              {selectedCustomerIds.length > 0
                ? `Export Selected (${selectedCustomerIds.length})`
                : "Export All CSV"}
            </span>
          </a>
        </div>
      </div>

      {/* Customers Directory Table */}
      <div className="rounded-2xl bg-[#0a0a0e] border border-white/12 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-white/10 text-[10px] uppercase tracking-wider font-mono text-white/50 bg-white/[0.02]">
                <th className="p-3.5 w-9">
                  <input
                    type="checkbox"
                    checked={allVisibleSelected}
                    onChange={handleToggleAllVisible}
                    aria-label="Select visible customers"
                  />
                </th>
                <th className="p-3.5">Customer</th>
                <th className="p-3.5">Contact</th>
                <th className="p-3.5">Orders</th>
                <th className="p-3.5">Total Spent</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-right">Profile</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8">
              {visible.map((c) => (
                <tr key={c.id} className="hover:bg-white/[0.02]">
                  <td className="p-3.5">
                    <input
                      type="checkbox"
                      checked={selectedCustomerIds.includes(c.id)}
                      onChange={() => onToggleSelectCustomer(c.id)}
                      aria-label={`Select ${c.fullName}`}
                    />
                  </td>
                  <td className="p-3.5">
                    <button
                      type="button"
                      onClick={() => openCustomerProfile(c.id)}
                      className="text-left group cursor-pointer"
                    >
                      <p className="text-white font-medium group-hover:underline">
                        {c.fullName}
                        {c.role === "admin" && (
                          <span className="ml-2 text-[9px] font-mono px-1.5 py-0.5 rounded bg-white/10 text-[#BFC3C8]">
                            ADMIN
                          </span>
                        )}
                      </p>
                      <p className="text-[10px] text-white/45 font-mono">
                        Joined {new Date(c.createdAt).toLocaleDateString()}
                      </p>
                    </button>
                  </td>
                  <td className="p-3.5">
                    <p className="font-mono text-white/80">{c.email}</p>
                    <p className="text-[10px] text-white/45 font-mono">+91 {c.mobile}</p>
                  </td>
                  <td className="p-3.5">
                    <p className="font-mono text-white">{c.orderCount} total</p>
                    {c.pendingOrdersCount > 0 && (
                      <p className="text-[10px] text-amber-300 font-mono">
                        {c.pendingOrdersCount} pending
                      </p>
                    )}
                  </td>
                  <td className="p-3.5 font-mono text-white font-semibold">
                    {formatPrice(c.totalSpent)}
                  </td>
                  <td className="p-3.5">
                    <span
                      className={`px-2 py-0.5 rounded border text-[10px] font-mono ${
                        c.status === "active"
                          ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                          : "bg-rose-500/15 text-rose-300 border-rose-500/30"
                      }`}
                    >
                      {c.status}
                    </span>
                  </td>
                  <td className="p-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => openCustomerProfile(c.id)}
                      className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white text-white hover:text-black text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>View Profile</span>
                    </button>
                  </td>
                </tr>
              ))}

              {visible.length === 0 && (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-white/45">
                    <Users className="w-6 h-6 mx-auto mb-2 opacity-40" />
                    No matching customer records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="p-3.5 border-t border-white/10 flex items-center justify-between text-xs text-white/60">
            <span>
              Showing {(currentPage - 1) * PAGE_SIZE + 1}–{Math.min(currentPage * PAGE_SIZE, filtered.length)} of {filtered.length} customers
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

      {(activeProfile || profileLoading) && (
        <CustomerProfilePanel
          key={activeProfile?.id || "loading"}
          profile={activeProfile}
          loading={profileLoading}
          formatPrice={formatPrice}
          onClose={() => {
            setActiveProfile(null);
            setProfileLoading(false);
          }}
          onUpdated={(msg) => {
            onToast(msg);
            if (activeProfile) void openCustomerProfile(activeProfile.id);
            onRefresh();
          }}
          onError={(err) => onToast(err, true)}
          onOpenOrderById={(ordId) => {
            setActiveProfile(null);
            onOpenOrderById(ordId);
          }}
        />
      )}
    </div>
  );
}

