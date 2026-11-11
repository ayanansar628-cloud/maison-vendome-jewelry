"use client";

import React, { useState } from "react";
import { Download, Upload, FileSpreadsheet, AlertCircle, CheckCircle2 } from "lucide-react";
import {
  SpreadsheetImportReport,
  ORDER_STATUS_OPTIONS,
  ORDER_STATUS_LABELS,
  PAYMENT_STATUS_OPTIONS,
  DATE_PRESETS,
  DateRangePreset,
} from "./adminTypes";

interface AdminImportExportTabProps {
  selectedCustomerIds: string[];
  onRefresh: () => void;
  onToast: (msg: string, isError?: boolean) => void;
}

export function AdminImportExportTab({
  selectedCustomerIds,
  onRefresh,
  onToast,
}: AdminImportExportTabProps) {
  const [customerFile, setCustomerFile] = useState<File | null>(null);
  const [updateExistingCustomers, setUpdateExistingCustomers] = useState(true);
  const [productFile, setProductFile] = useState<File | null>(null);
  const [importingType, setImportingType] = useState<"customers" | "products" | null>(null);
  const [lastReport, setLastReport] = useState<{
    type: string;
    fileType: string;
    report: SpreadsheetImportReport;
  } | null>(null);

  // Customer Export Filters
  const [custPreset, setCustPreset] = useState<DateRangePreset>("all");
  const [custFrom, setCustFrom] = useState("");
  const [custTo, setCustTo] = useState("");
  const [custStatus, setCustStatus] = useState("ALL");
  const [custMarketing, setCustMarketing] = useState("ALL");

  // Order Export Filters
  const [orderPreset, setOrderPreset] = useState<DateRangePreset>("all");
  const [orderFrom, setOrderFrom] = useState("");
  const [orderTo, setOrderTo] = useState("");
  const [orderStatus, setOrderStatus] = useState("ALL");
  const [orderPayment, setOrderPayment] = useState("ALL");

  const customerExportHref = (onlySelected = false) => {
    const params = new URLSearchParams({
      type: "customers",
      format: "csv",
      preset: custPreset,
      status: custStatus,
      marketing: custMarketing,
    });
    if (custPreset === "custom") {
      if (custFrom) params.set("from", custFrom);
      if (custTo) params.set("to", custTo);
    }
    if (onlySelected && selectedCustomerIds.length > 0) {
      params.set("ids", selectedCustomerIds.join(","));
    }
    return `/api/admin/import-export?${params.toString()}`;
  };

  const orderExportHref = () => {
    const params = new URLSearchParams({
      type: "orders",
      format: "csv",
      preset: orderPreset,
      status: orderStatus,
      paymentStatus: orderPayment,
    });
    if (orderPreset === "custom") {
      if (orderFrom) params.set("from", orderFrom);
      if (orderTo) params.set("to", orderTo);
    }
    return `/api/admin/import-export?${params.toString()}`;
  };

  const handleImport = async (type: "customers" | "products", file: File | null) => {
    if (!file) {
      onToast("Please choose a .csv or .xlsx file first.", true);
      return;
    }

    setImportingType(type);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("type", type);
      formData.append("updateExisting", String(updateExistingCustomers));

      const res = await fetch("/api/admin/import-export", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        onToast(data.error || "Import failed.", true);
        return;
      }

      setLastReport({
        type: data.type,
        fileType: data.fileType,
        report: data.report,
      });
      onToast(
        `Import processed: ${data.report.created} created, ${data.report.updated} updated, ${data.report.failed.length} failed.`
      );
      onRefresh();
    } catch {
      onToast("Network error during spreadsheet import.", true);
    } finally {
      setImportingType(null);
    }
  };

  return (
    <div className="space-y-6 text-xs">
      {/* Export Panels */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-[#0a0a0e] border border-white/12 flex flex-col justify-between space-y-3">
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-white font-serif text-base">
              <FileSpreadsheet className="w-4 h-4 text-[#BFC3C8]" />
              <span>Export Customers</span>
            </div>
            <p className="text-white/55">
              Download customer names, emails, mobiles, registration dates, order spend, and addresses.
            </p>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={custPreset}
                onChange={(e) => setCustPreset(e.target.value as DateRangePreset)}
                aria-label="Customer registration date filter"
                className="bg-black border border-white/15 rounded-lg px-2 py-1.5 text-[11px] text-white"
              >
                {DATE_PRESETS.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
              <select
                value={custStatus}
                onChange={(e) => setCustStatus(e.target.value)}
                aria-label="Customer status filter"
                className="bg-black border border-white/15 rounded-lg px-2 py-1.5 text-[11px] text-white"
              >
                <option value="ALL">All Accounts</option>
                <option value="active">Active Only</option>
                <option value="suspended">Suspended Only</option>
              </select>
            </div>
            {custPreset === "custom" && (
              <div className="flex items-center gap-1.5">
                <input
                  type="date"
                  value={custFrom}
                  onChange={(e) => setCustFrom(e.target.value)}
                  className="flex-1 bg-black border border-white/15 rounded-lg px-2 py-1 text-[11px] text-white"
                />
                <input
                  type="date"
                  value={custTo}
                  onChange={(e) => setCustTo(e.target.value)}
                  className="flex-1 bg-black border border-white/15 rounded-lg px-2 py-1 text-[11px] text-white"
                />
              </div>
            )}
            <select
              value={custMarketing}
              onChange={(e) => setCustMarketing(e.target.value)}
              aria-label="Customer marketing opt-in filter"
              className="w-full bg-black border border-white/15 rounded-lg px-2 py-1.5 text-[11px] text-white"
            >
              <option value="ALL">All Preferences</option>
              <option value="opt_in">Marketing Opted-In</option>
              <option value="opt_out">Opted-Out Only</option>
            </select>
          </div>
          <div className="flex flex-wrap gap-2 pt-1">
            <a
              href={customerExportHref(false)}
              className="px-3.5 py-2 rounded-xl bg-white text-black font-semibold inline-flex items-center gap-1.5 hover:bg-[#BFC3C8]"
            >
              <Download className="w-3.5 h-3.5" /> Export Customers
            </a>
            {selectedCustomerIds.length > 0 && (
              <a
                href={customerExportHref(true)}
                className="px-3.5 py-2 rounded-xl border border-white/20 text-white hover:bg-white/10 inline-flex items-center gap-1.5"
              >
                Selected ({selectedCustomerIds.length})
              </a>
            )}
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-[#0a0a0e] border border-white/12 flex flex-col justify-between space-y-3">
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-white font-serif text-base">
              <FileSpreadsheet className="w-4 h-4 text-[#BFC3C8]" />
              <span>Export Orders</span>
            </div>
            <p className="text-white/55">
              Download Order IDs, products, amounts, AWB numbers, couriers, payment &amp; delivery statuses.
            </p>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={orderPreset}
                onChange={(e) => setOrderPreset(e.target.value as DateRangePreset)}
                aria-label="Order date range filter"
                className="bg-black border border-white/15 rounded-lg px-2 py-1.5 text-[11px] text-white"
              >
                {DATE_PRESETS.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
              <select
                value={orderPayment}
                onChange={(e) => setOrderPayment(e.target.value)}
                aria-label="Order payment filter"
                className="bg-black border border-white/15 rounded-lg px-2 py-1.5 text-[11px] text-white"
              >
                <option value="ALL">All Payments</option>
                {PAYMENT_STATUS_OPTIONS.map((ps) => (
                  <option key={ps} value={ps}>
                    {ps}
                  </option>
                ))}
              </select>
            </div>
            {orderPreset === "custom" && (
              <div className="flex items-center gap-1.5">
                <input
                  type="date"
                  value={orderFrom}
                  onChange={(e) => setOrderFrom(e.target.value)}
                  className="flex-1 bg-black border border-white/15 rounded-lg px-2 py-1 text-[11px] text-white"
                />
                <input
                  type="date"
                  value={orderTo}
                  onChange={(e) => setOrderTo(e.target.value)}
                  className="flex-1 bg-black border border-white/15 rounded-lg px-2 py-1 text-[11px] text-white"
                />
              </div>
            )}
            <select
              value={orderStatus}
              onChange={(e) => setOrderStatus(e.target.value)}
              aria-label="Order delivery status filter"
              className="w-full bg-black border border-white/15 rounded-lg px-2 py-1.5 text-[11px] text-white"
            >
              <option value="ALL">All Delivery Statuses</option>
              {ORDER_STATUS_OPTIONS.map((st) => (
                <option key={st} value={st}>
                  {ORDER_STATUS_LABELS[st] || st}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-wrap gap-2 pt-1">
            <a
              href={orderExportHref()}
              className="px-3.5 py-2 rounded-xl bg-white text-black font-semibold inline-flex items-center gap-1.5 hover:bg-[#BFC3C8]"
            >
              <Download className="w-3.5 h-3.5" /> Export Orders
            </a>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-[#0a0a0e] border border-white/12 flex flex-col justify-between space-y-3">
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-white font-serif text-base">
              <FileSpreadsheet className="w-4 h-4 text-[#BFC3C8]" />
              <span>Export Products</span>
            </div>
            <p className="text-white/55">
              Export full SKU catalog, prices, discounts, stock levels, availability, and publish statuses.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 pt-1">
            <a
              href="/api/admin/import-export?type=products&format=csv"
              className="px-3.5 py-2 rounded-xl bg-white text-black font-semibold inline-flex items-center gap-1.5 hover:bg-[#BFC3C8]"
            >
              <Download className="w-3.5 h-3.5" /> Export Products
            </a>
          </div>
        </div>
      </div>

      {/* Import Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Import Customers */}
        <div className="p-5 rounded-2xl bg-[#0a0a0e] border border-white/12 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-serif text-lg text-white">Import Customers (.CSV / .XLSX)</h3>
              <p className="text-white/50 text-[11px]">
                Columns: FullName, Email, Mobile, MarketingOptIn, Status, FullAddress, District, State, PINCode
              </p>
            </div>
            <a
              href="/api/admin/import-export?type=customers&format=template"
              className="px-3 py-1.5 rounded-lg border border-white/15 text-[#BFC3C8] hover:text-white shrink-0"
            >
              Sample CSV
            </a>
          </div>

          <input
            type="file"
            accept=".csv,.xlsx"
            onChange={(e) => setCustomerFile(e.target.files?.[0] || null)}
            className="block w-full text-white/75 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:bg-white/10 file:text-white file:text-xs hover:file:bg-white/20 cursor-pointer"
          />

          <label className="flex items-center gap-2 cursor-pointer text-white/80">
            <input
              type="checkbox"
              checked={updateExistingCustomers}
              onChange={(e) => setUpdateExistingCustomers(e.target.checked)}
            />
            <span>Update matching customer records by Email if already registered</span>
          </label>

          <button
            type="button"
            disabled={importingType === "customers" || !customerFile}
            onClick={() => handleImport("customers", customerFile)}
            className="px-4 py-2.5 rounded-xl bg-white text-black font-semibold flex items-center gap-1.5 cursor-pointer hover:bg-[#BFC3C8] disabled:opacity-45"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>{importingType === "customers" ? "Importing..." : "Validate & Import Customers"}</span>
          </button>
        </div>

        {/* Import Products */}
        <div className="p-5 rounded-2xl bg-[#0a0a0e] border border-white/12 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-serif text-lg text-white">Import Products (.CSV / .XLSX)</h3>
              <p className="text-white/50 text-[11px]">
                Columns: Name, SKU, Category, PriceUSD, OriginalPriceUSD, DiscountPercent, StockCount, Published
              </p>
            </div>
            <a
              href="/api/admin/import-export?type=products&format=template"
              className="px-3 py-1.5 rounded-lg border border-white/15 text-[#BFC3C8] hover:text-white shrink-0"
            >
              Sample CSV
            </a>
          </div>

          <input
            type="file"
            accept=".csv,.xlsx"
            onChange={(e) => setProductFile(e.target.files?.[0] || null)}
            className="block w-full text-white/75 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:bg-white/10 file:text-white file:text-xs hover:file:bg-white/20 cursor-pointer"
          />

          <p className="text-white/50 text-[11px]">
            Existing products matching SKU or Name are updated cleanly with new price/discount/stock values; new rows become custom catalog pieces.
          </p>

          <button
            type="button"
            disabled={importingType === "products" || !productFile}
            onClick={() => handleImport("products", productFile)}
            className="px-4 py-2.5 rounded-xl bg-white text-black font-semibold flex items-center gap-1.5 cursor-pointer hover:bg-[#BFC3C8] disabled:opacity-45"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>{importingType === "products" ? "Importing..." : "Validate & Import Products"}</span>
          </button>
        </div>
      </div>

      {/* Validation & Processing Report */}
      {lastReport && (
        <div className="p-5 rounded-2xl bg-[#0a0a0e] border border-white/15 space-y-3">
          <div className="flex items-center gap-2 text-white font-serif text-base">
            <CheckCircle2 className="w-4 h-4 text-emerald-300" />
            <span>
              Last Import Result ({lastReport.type.toUpperCase()} · {lastReport.fileType.toUpperCase()})
            </span>
          </div>

          <div className="flex flex-wrap gap-3 font-mono text-[11px]">
            <span className="px-3 py-1 rounded-lg bg-white/5 border border-white/10 text-white">
              Rows Read: {lastReport.report.totalRows}
            </span>
            <span className="px-3 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300">
              Created: {lastReport.report.created}
            </span>
            <span className="px-3 py-1 rounded-lg bg-sky-500/15 border border-sky-500/30 text-sky-300">
              Updated: {lastReport.report.updated}
            </span>
            <span className="px-3 py-1 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-300">
              Skipped Duplicates: {lastReport.report.skippedDuplicates}
            </span>
            <span className="px-3 py-1 rounded-lg bg-rose-500/15 border border-rose-500/30 text-rose-300">
              Failed Validation: {lastReport.report.failed.length}
            </span>
          </div>

          {lastReport.report.failed.length > 0 && (
            <div className="mt-2 p-3 rounded-xl bg-rose-500/10 border border-rose-500/25 space-y-1 max-h-48 overflow-y-auto">
              <div className="flex items-center gap-1.5 text-rose-300 font-semibold">
                <AlertCircle className="w-3.5 h-3.5" />
                <span>Row Validation Errors</span>
              </div>
              {lastReport.report.failed.map((err, idx) => (
                <p key={idx} className="font-mono text-[11px] text-rose-200">
                  Row {err.row} ({err.identifier}): {err.reason}
                </p>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

