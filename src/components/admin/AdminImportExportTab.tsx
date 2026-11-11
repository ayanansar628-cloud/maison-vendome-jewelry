"use client";

import React, { useState } from "react";
import { Download, Upload, FileSpreadsheet, AlertCircle, CheckCircle2 } from "lucide-react";
import { SpreadsheetImportReport } from "./adminTypes";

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
        <div className="p-5 rounded-2xl bg-[#0a0a0e] border border-white/12 space-y-3">
          <div className="flex items-center gap-2 text-white font-serif text-base">
            <FileSpreadsheet className="w-4 h-4 text-[#BFC3C8]" />
            <span>Customers Export</span>
          </div>
          <p className="text-white/55">
            Download UTF-8 CSV compatible with Microsoft Excel and Google Sheets.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <a
              href="/api/admin/import-export?type=customers&format=csv"
              className="px-3.5 py-2 rounded-xl bg-white text-black font-semibold inline-flex items-center gap-1.5 hover:bg-[#BFC3C8]"
            >
              <Download className="w-3.5 h-3.5" /> All Customers CSV
            </a>
            {selectedCustomerIds.length > 0 && (
              <a
                href={`/api/admin/import-export?type=customers&ids=${encodeURIComponent(selectedCustomerIds.join(","))}`}
                className="px-3.5 py-2 rounded-xl border border-white/20 text-white hover:bg-white/10 inline-flex items-center gap-1.5"
              >
                Selected ({selectedCustomerIds.length})
              </a>
            )}
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-[#0a0a0e] border border-white/12 space-y-3">
          <div className="flex items-center gap-2 text-white font-serif text-base">
            <FileSpreadsheet className="w-4 h-4 text-[#BFC3C8]" />
            <span>Orders Export</span>
          </div>
          <p className="text-white/55">
            Export complete or period-scoped orders with item details, discounts, and tracking.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <a
              href="/api/admin/import-export?type=orders&format=csv"
              className="px-3.5 py-2 rounded-xl bg-white text-black font-semibold inline-flex items-center gap-1.5 hover:bg-[#BFC3C8]"
            >
              <Download className="w-3.5 h-3.5" /> All Orders CSV
            </a>
            <a
              href="/api/admin/import-export?type=orders&preset=30d"
              className="px-3.5 py-2 rounded-xl border border-white/20 text-white hover:bg-white/10 inline-flex items-center gap-1.5"
            >
              Last 30 Days
            </a>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-[#0a0a0e] border border-white/12 space-y-3">
          <div className="flex items-center gap-2 text-white font-serif text-base">
            <FileSpreadsheet className="w-4 h-4 text-[#BFC3C8]" />
            <span>Products Catalog Export</span>
          </div>
          <p className="text-white/55">
            Export full SKU catalog, prices, discounts, stock levels, and publish statuses.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <a
              href="/api/admin/import-export?type=products&format=csv"
              className="px-3.5 py-2 rounded-xl bg-white text-black font-semibold inline-flex items-center gap-1.5 hover:bg-[#BFC3C8]"
            >
              <Download className="w-3.5 h-3.5" /> All Products CSV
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

