"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Send, AlertTriangle, CheckCircle2, RefreshCw } from "lucide-react";
import {
  AdminProductRow,
  AdminDiscountRow,
  CommunicationLog,
  MessagingProviderStatus,
} from "./adminTypes";
import { ConfirmDialog } from "./ConfirmDialog";

interface MessageTemplate {
  id: string;
  name: string;
  subject: string;
  body: string;
}

interface AdminCommunicationTabProps {
  selectedCustomerIds: string[];
  products: AdminProductRow[];
  discounts: AdminDiscountRow[];
  onToast: (msg: string, isError?: boolean) => void;
}

export function AdminCommunicationTab({
  selectedCustomerIds,
  products,
  discounts,
  onToast,
}: AdminCommunicationTabProps) {
  const [providerStatus, setProviderStatus] = useState<MessagingProviderStatus | null>(null);
  const [templates, setTemplates] = useState<MessageTemplate[]>([]);
  const [logs, setLogs] = useState<CommunicationLog[]>([]);

  const [channel, setChannel] = useState<"email" | "whatsapp">("email");
  const [segment, setSegment] = useState(selectedCustomerIds.length > 0 ? "selected" : "all");
  const [productId, setProductId] = useState(products[0]?.id || "");
  const [discountCode, setDiscountCode] = useState(discounts[0]?.code || "");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const loadConsole = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/communication");
      const data = await res.json();
      if (res.ok) {
        setProviderStatus(data.providerStatus || null);
        setTemplates(data.templates || []);
        setLogs(data.logs || []);
        setSubject((prev) => prev || data.templates?.[0]?.subject || "");
        setBody((prev) => prev || data.templates?.[0]?.body || "");
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/communication")
      .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (!active || !ok) return;
        setProviderStatus(data.providerStatus || null);
        setTemplates(data.templates || []);
        setLogs(data.logs || []);
        if (data.templates?.[0]) {
          setSubject((prev) => prev || data.templates[0].subject);
          setBody((prev) => prev || data.templates[0].body);
        }
      })
      .catch(() => {
        // ignore
      });
    return () => {
      active = false;
    };
  }, []);

  const activeProviderReady =
    channel === "email" ? providerStatus?.email.configured : providerStatus?.whatsapp.configured;

  const applyTemplate = (tpl: MessageTemplate) => {
    setSubject(tpl.subject);
    setBody(tpl.body);
  };

  const handleDispatch = async () => {
    setConfirmOpen(false);
    setSending(true);
    try {
      const res = await fetch("/api/admin/communication", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          channel,
          segment,
          selectedIds: selectedCustomerIds,
          productId,
          discountCode,
          subject,
          body,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        onToast(data.error || "Dispatch failed.", true);
        return;
      }

      const log: CommunicationLog = data.log;
      setProviderStatus(data.providerStatus || providerStatus);
      setLogs((prev) => [log, ...prev]);

      if (log.unconfiguredCount > 0 && log.sentCount === 0) {
        onToast(
          `Provider not configured: 0 ${channel} messages sent. Configure provider env variables first.`,
          true
        );
      } else {
        onToast(
          `Campaign logged: ${log.sentCount} sent, ${log.skippedOptOutCount} opted-out skipped, ${log.skippedDuplicateCount} duplicates prevented.`
        );
      }
    } catch {
      onToast("Network error dispatching campaign.", true);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-5 text-xs">
      {/* Honest Provider Status Banner */}
      {providerStatus && (
        <div
          className={`p-4 rounded-2xl border flex items-start gap-3 ${
            activeProviderReady
              ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-100"
              : "bg-amber-500/10 border-amber-500/30 text-amber-100"
          }`}
        >
          {activeProviderReady ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
          )}
          <div className="space-y-1">
            <p className="font-semibold">
              {channel === "email"
                ? `Email Provider: ${providerStatus.email.configured ? providerStatus.email.provider.toUpperCase() : "Not Configured"}`
                : `WhatsApp Provider: ${providerStatus.whatsapp.configured ? providerStatus.whatsapp.provider.toUpperCase() : "Not Configured"}`}
            </p>
            <p className="text-white/75">
              {channel === "email" ? providerStatus.email.note : providerStatus.whatsapp.note}
            </p>
            <p className="text-white/55 text-[11px]">
              Deliveries are only marked &quot;Sent&quot; after receiving a verified HTTP 2xx provider receipt. Customers who opted out or already received identical campaign content are automatically skipped.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Composer */}
        <div className="lg:col-span-7 p-5 rounded-2xl bg-[#0a0a0e] border border-white/12 space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <h3 className="font-serif text-lg text-white">Compose Customer Message</h3>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => setChannel("email")}
                className={`px-3 py-1 rounded-lg border cursor-pointer ${
                  channel === "email"
                    ? "bg-white text-black border-white font-semibold"
                    : "border-white/15 text-white/65"
                }`}
              >
                Email
              </button>
              <button
                type="button"
                onClick={() => setChannel("whatsapp")}
                className={`px-3 py-1 rounded-lg border cursor-pointer ${
                  channel === "whatsapp"
                    ? "bg-white text-black border-white font-semibold"
                    : "border-white/15 text-white/65"
                }`}
              >
                WhatsApp
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-white/60 mb-1">Target Customer Segment</label>
              <select
                value={segment}
                onChange={(e) => setSegment(e.target.value)}
                className="w-full bg-black border border-white/15 rounded-lg px-3 py-2 text-white"
              >
                <option value="all">All Active Customers</option>
                <option value="selected">
                  Selected Customers ({selectedCustomerIds.length})
                </option>
                <option value="top_customers">Top Spending Customers (Top 20)</option>
                <option value="purchased_product">Purchased Specific Product</option>
                <option value="inactive_recent">Not Ordered Recently (30+ Days)</option>
                <option value="discount_eligible">Eligible for Specific Discount</option>
              </select>
            </div>

            {segment === "purchased_product" && (
              <div>
                <label className="block text-white/60 mb-1">Purchased Product</label>
                <select
                  value={productId}
                  onChange={(e) => setProductId(e.target.value)}
                  className="w-full bg-black border border-white/15 rounded-lg px-3 py-2 text-white"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-white/60 mb-1">Attach Discount Code Placeholder</label>
              <select
                value={discountCode}
                onChange={(e) => setDiscountCode(e.target.value)}
                className="w-full bg-black border border-white/15 rounded-lg px-3 py-2 text-white font-mono"
              >
                <option value="">None</option>
                {discounts.map((d) => (
                  <option key={d.id} value={d.code}>
                    {d.code} — {d.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Template Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-white/50">Load Template:</span>
            {templates.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => applyTemplate(tpl)}
                className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 text-white/80 cursor-pointer"
              >
                {tpl.name}
              </button>
            ))}
          </div>

          <div>
            <label className="block text-white/60 mb-1">Subject / Header *</label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Exclusive Maison Vendôme Invitation"
              className="w-full bg-black border border-white/15 rounded-lg px-3 py-2 text-white"
            />
          </div>

          <div>
            <label className="block text-white/60 mb-1">
              Message Content * <span className="text-white/40">(Variables: {"{{name}}"}, {"{{first_name}}"}, {"{{discount_code}}"})</span>
            </label>
            <textarea
              rows={6}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className="w-full bg-black border border-white/15 rounded-lg px-3 py-2 text-white leading-relaxed"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              disabled={sending || !subject.trim() || !body.trim()}
              onClick={() => setConfirmOpen(true)}
              className="px-5 py-2.5 rounded-xl bg-white text-black hover:bg-[#BFC3C8] font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-45"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{sending ? "Processing..." : `Dispatch via ${channel.toUpperCase()}`}</span>
            </button>
          </div>
        </div>

        {/* Delivery Logs */}
        <div className="lg:col-span-5 p-5 rounded-2xl bg-[#0a0a0e] border border-white/12 space-y-3">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <h3 className="font-serif text-lg text-white">Delivery History Log</h3>
            <button
              type="button"
              onClick={loadConsole}
              className="p-1.5 rounded-lg border border-white/15 text-white/70 hover:text-white cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>

          {logs.length === 0 ? (
            <p className="text-white/45 py-8 text-center">No campaign dispatches logged yet.</p>
          ) : (
            <div className="space-y-2.5 max-h-[500px] overflow-y-auto pr-1">
              {logs.map((log) => (
                <div
                  key={log.id}
                  className="p-3 rounded-xl bg-white/[0.02] border border-white/8 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2 py-0.5 rounded bg-white/10 font-mono text-[10px] uppercase text-white">
                      {log.channel} · {log.segment}
                    </span>
                    <span className="text-[10px] font-mono text-white/45">
                      {new Date(log.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-white font-medium truncate">{log.subject}</p>
                  <div className="flex flex-wrap gap-2 text-[10px] font-mono">
                    <span className="text-white/70">Targeted: {log.totalTargeted}</span>
                    <span className="text-emerald-300">Sent: {log.sentCount}</span>
                    {log.skippedOptOutCount > 0 && (
                      <span className="text-white/50">Opt-out skipped: {log.skippedOptOutCount}</span>
                    )}
                    {log.skippedDuplicateCount > 0 && (
                      <span className="text-amber-300">Duplicates skipped: {log.skippedDuplicateCount}</span>
                    )}
                    {log.unconfiguredCount > 0 && (
                      <span className="text-amber-300">Unconfigured: {log.unconfiguredCount}</span>
                    )}
                    {log.failedCount > 0 && (
                      <span className="text-rose-300">Failed: {log.failedCount}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title={`Dispatch ${channel.toUpperCase()} Campaign`}
        message={
          activeProviderReady
            ? `Send "${subject}" via ${channel.toUpperCase()} to matching opted-in customers in segment "${segment}"?`
            : `No live ${channel.toUpperCase()} provider is configured yet. Proceeding will evaluate audience opt-in & duplicate rules and honestly log "provider_not_configured" with 0 sent.`
        }
        confirmLabel="Confirm Dispatch"
        danger={false}
        busy={sending}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={handleDispatch}
      />
    </div>
  );
}

