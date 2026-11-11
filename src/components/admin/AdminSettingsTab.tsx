"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Save,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Mail,
  MessageSquare,
  ShieldCheck,
  Star,
  Trash2,
  Sparkles,
  FileText,
} from "lucide-react";
import {
  StoreSettings,
  AuditLogEntry,
  MessagingProviderStatus,
  AdminReviewRow,
  AdminConciergeRow,
  CONCIERGE_STATUS_OPTIONS,
  CONCIERGE_STATUS_BADGES,
} from "./adminTypes";
import { ConfirmDialog } from "./ConfirmDialog";

interface AdminSettingsTabProps {
  onToast: (msg: string, isError?: boolean) => void;
  onRefreshParent: () => void;
}

type SettingsSubTab = "store" | "providers" | "audit" | "moderation";

export function AdminSettingsTab({ onToast, onRefreshParent }: AdminSettingsTabProps) {
  const [subTab, setSubTab] = useState<SettingsSubTab>("store");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [storeName, setStoreName] = useState("Maison Vendôme");
  const [contactEmail, setContactEmail] = useState("concierge@maisonvendome.com");
  const [contactPhone, setContactPhone] = useState("+33 1 42 68 55 00");
  const [storeAddress, setStoreAddress] = useState("12 Place Vendôme, 75001 Paris");
  const [announcementBanner, setAnnouncementBanner] = useState("");
  const [defaultCurrency, setDefaultCurrency] = useState<"USD" | "INR" | "EUR" | "GBP">("USD");
  const [codEnabled, setCodEnabled] = useState(true);
  const [lowStockThreshold, setLowStockThreshold] = useState("2");
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);

  const [providerStatus, setProviderStatus] = useState<MessagingProviderStatus | null>(null);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [auditSearch, setAuditSearch] = useState("");

  const [reviews, setReviews] = useState<AdminReviewRow[]>([]);
  const [concierge, setConcierge] = useState<AdminConciergeRow[]>([]);
  const [conciergeNotesDraft, setConciergeNotesDraft] = useState<Record<string, string>>({});

  const [confirmDeleteReview, setConfirmDeleteReview] = useState<AdminReviewRow | null>(null);
  const [confirmDeleteConcierge, setConfirmDeleteConcierge] = useState<AdminConciergeRow | null>(null);
  const [busyAction, setBusyAction] = useState(false);

  const loadAllSettingsData = useCallback(async () => {
    try {
      const [settingsRes, reviewsRes, conciergeRes] = await Promise.all([
        fetch("/api/admin/settings", { cache: "no-store" }),
        fetch("/api/admin/reviews", { cache: "no-store" }),
        fetch("/api/admin/concierge", { cache: "no-store" }),
      ]);

      if (settingsRes.ok) {
        const data = (await settingsRes.json()) as {
          settings: StoreSettings;
          auditLogs: AuditLogEntry[];
          providerStatus: MessagingProviderStatus;
        };
        if (data.settings) {
          setStoreName(data.settings.storeName || "Maison Vendôme");
          setContactEmail(data.settings.contactEmail || "");
          setContactPhone(data.settings.contactPhone || "");
          setStoreAddress(data.settings.storeAddress || "");
          setAnnouncementBanner(data.settings.announcementBanner || "");
          setDefaultCurrency(data.settings.defaultCurrency || "USD");
          setCodEnabled(Boolean(data.settings.codEnabled));
          setLowStockThreshold(String(data.settings.lowStockThreshold ?? 2));
          setUpdatedAt(data.settings.updatedAt || null);
        }
        setProviderStatus(data.providerStatus || null);
        setAuditLogs(Array.isArray(data.auditLogs) ? data.auditLogs : []);
      }

      if (reviewsRes.ok) {
        const revData = await reviewsRes.json();
        setReviews(Array.isArray(revData.reviews) ? revData.reviews : []);
      }

      if (conciergeRes.ok) {
        const concData = await conciergeRes.json();
        const rows: AdminConciergeRow[] = Array.isArray(concData.requests) ? concData.requests : [];
        setConcierge(rows);
        const notesMap: Record<string, string> = {};
        for (const r of rows) {
          notesMap[r.id] = r.notes || "";
        }
        setConciergeNotesDraft(notesMap);
      }
    } catch {
      onToast("Unable to load settings & moderation data.", true);
    } finally {
      setLoading(false);
    }
  }, [onToast]);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/admin/settings", { cache: "no-store" }),
      fetch("/api/admin/reviews", { cache: "no-store" }),
      fetch("/api/admin/concierge", { cache: "no-store" }),
    ])
      .then(async ([settingsRes, reviewsRes, conciergeRes]) => {
        if (!active) return;
        if (settingsRes.ok) {
          const data = (await settingsRes.json()) as {
            settings: StoreSettings;
            auditLogs: AuditLogEntry[];
            providerStatus: MessagingProviderStatus;
          };
          if (!active) return;
          if (data.settings) {
            setStoreName(data.settings.storeName || "Maison Vendôme");
            setContactEmail(data.settings.contactEmail || "");
            setContactPhone(data.settings.contactPhone || "");
            setStoreAddress(data.settings.storeAddress || "");
            setAnnouncementBanner(data.settings.announcementBanner || "");
            setDefaultCurrency(data.settings.defaultCurrency || "USD");
            setCodEnabled(Boolean(data.settings.codEnabled));
            setLowStockThreshold(String(data.settings.lowStockThreshold ?? 2));
            setUpdatedAt(data.settings.updatedAt || null);
          }
          setProviderStatus(data.providerStatus || null);
          setAuditLogs(Array.isArray(data.auditLogs) ? data.auditLogs : []);
        }
        if (reviewsRes.ok) {
          const revData = await reviewsRes.json();
          if (active) setReviews(Array.isArray(revData.reviews) ? revData.reviews : []);
        }
        if (conciergeRes.ok) {
          const concData = await conciergeRes.json();
          if (!active) return;
          const rows: AdminConciergeRow[] = Array.isArray(concData.requests) ? concData.requests : [];
          setConcierge(rows);
          const notesMap: Record<string, string> = {};
          for (const r of rows) {
            notesMap[r.id] = r.notes || "";
          }
          setConciergeNotesDraft(notesMap);
        }
      })
      .catch(() => {
        if (active) onToast("Unable to load settings & moderation data.", true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [onToast]);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!storeName.trim()) {
      onToast("Store name cannot be empty.", true);
      return;
    }
    if (!contactEmail.includes("@")) {
      onToast("Enter a valid contact email.", true);
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          storeName: storeName.trim(),
          contactEmail: contactEmail.trim(),
          contactPhone: contactPhone.trim(),
          storeAddress: storeAddress.trim(),
          announcementBanner: announcementBanner.trim(),
          defaultCurrency,
          codEnabled,
          lowStockThreshold: Number(lowStockThreshold) || 0,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        onToast(data.error || "Failed to update settings.", true);
      } else {
        setUpdatedAt(data.settings?.updatedAt || null);
        onToast("Store settings saved.");
        await loadAllSettingsData();
        onRefreshParent();
      }
    } catch {
      onToast("Network error saving settings.", true);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleReviewStatus = async (review: AdminReviewRow) => {
    const nextStatus = review.status === "approved" ? "pending" : "approved";
    try {
      const res = await fetch("/api/admin/reviews", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: review.id, status: nextStatus }),
      });
      if (!res.ok) {
        const d = await res.json();
        onToast(d.error || "Failed to update review status.", true);
        return;
      }
      onToast(`Review marked as ${nextStatus}.`);
      await loadAllSettingsData();
    } catch {
      onToast("Network error updating review.", true);
    }
  };

  const handleDeleteReview = async () => {
    if (!confirmDeleteReview) return;
    setBusyAction(true);
    try {
      const res = await fetch(`/api/admin/reviews?id=${encodeURIComponent(confirmDeleteReview.id)}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const d = await res.json();
        onToast(d.error || "Failed to delete review.", true);
      } else {
        onToast("Review deleted.");
        setConfirmDeleteReview(null);
        await loadAllSettingsData();
      }
    } catch {
      onToast("Network error deleting review.", true);
    } finally {
      setBusyAction(false);
    }
  };

  const handleUpdateConcierge = async (row: AdminConciergeRow, status?: string) => {
    try {
      const res = await fetch("/api/admin/concierge", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: row.id,
          status: status || row.status,
          notes: conciergeNotesDraft[row.id] ?? row.notes ?? "",
        }),
      });
      if (!res.ok) {
        const d = await res.json();
        onToast(d.error || "Failed to update concierge inquiry.", true);
        return;
      }
      onToast("Concierge inquiry updated.");
      await loadAllSettingsData();
    } catch {
      onToast("Network error updating concierge inquiry.", true);
    }
  };

  const handleDeleteConcierge = async () => {
    if (!confirmDeleteConcierge) return;
    setBusyAction(true);
    try {
      const res = await fetch(
        `/api/admin/concierge?id=${encodeURIComponent(confirmDeleteConcierge.id)}`,
        { method: "DELETE" }
      );
      if (!res.ok) {
        const d = await res.json();
        onToast(d.error || "Failed to delete concierge inquiry.", true);
      } else {
        onToast("Concierge inquiry removed.");
        setConfirmDeleteConcierge(null);
        await loadAllSettingsData();
      }
    } catch {
      onToast("Network error deleting concierge inquiry.", true);
    } finally {
      setBusyAction(false);
    }
  };

  const filteredLogs = auditLogs.filter((entry) => {
    const q = auditSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      entry.action.toLowerCase().includes(q) ||
      entry.summary.toLowerCase().includes(q) ||
      entry.actor.toLowerCase().includes(q) ||
      entry.entityType.toLowerCase().includes(q) ||
      (entry.details || "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl text-white">Settings, Governance &amp; Moderation</h2>
          <p className="text-xs text-white/55 mt-0.5">
            Store configuration, delivery rules, messaging providers, audit trail, and concierge moderation.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadAllSettingsData()}
          className="px-3.5 py-2 rounded-xl border border-white/15 text-xs text-white/75 hover:text-white inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh</span>
        </button>
      </div>

      {/* Sub-tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: "store", label: "Store Configuration" },
            { id: "providers", label: "Messaging Providers" },
            { id: "moderation", label: `Reviews & Concierge (${reviews.length + concierge.length})` },
            { id: "audit", label: `Audit Log (${auditLogs.length})` },
          ] as Array<{ id: SettingsSubTab; label: string }>
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSubTab(tab.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
              subTab === tab.id
                ? "bg-white text-black border-white"
                : "bg-[#09090c] text-white/70 border-white/10 hover:text-white"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="p-10 rounded-2xl bg-[#09090c] border border-white/10 text-center text-xs text-white/50">
          Loading vault governance settings...
        </div>
      ) : (
        <>
          {subTab === "store" && (
            <form
              onSubmit={handleSaveSettings}
              className="rounded-2xl bg-[#09090c] border border-white/10 p-5 sm:p-6 space-y-5 max-w-4xl"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div>
                  <h3 className="font-serif text-lg text-white">Store &amp; Checkout Policy</h3>
                  <p className="text-[11px] text-white/50 mt-0.5">
                    {updatedAt
                      ? `Last saved ${new Date(updatedAt).toLocaleString()}`
                      : "Default Maison Vendôme configuration"}
                  </p>
                </div>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 rounded-xl bg-white text-black text-xs font-semibold hover:bg-[#e5e5e5] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{saving ? "Saving..." : "Save Settings"}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] uppercase tracking-wider text-white/50">Maison / Store Name</label>
                  <input
                    value={storeName}
                    onChange={(e) => setStoreName(e.target.value)}
                    className="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 text-xs text-white focus:outline-none focus:border-white/40"
                  />
                </div>
                <div>
                  <label className="text-[10px] uppercase tracking-wider text-white/50">Concierge Email</label>
                  <input
                    type="email"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    className="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 text-xs text-white focus:outline-none focus:border-white/40"
                  />
                </div>
                <div>
                  <label className="text-[10px] uppercase tracking-wider text-white/50">Direct Phone</label>
                  <input
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    className="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 text-xs text-white focus:outline-none focus:border-white/40"
                  />
                </div>
                <div>
                  <label className="text-[10px] uppercase tracking-wider text-white/50">Boutique Address</label>
                  <input
                    value={storeAddress}
                    onChange={(e) => setStoreAddress(e.target.value)}
                    className="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 text-xs text-white focus:outline-none focus:border-white/40"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] uppercase tracking-wider text-white/50">
                  Live Storefront Announcement Text
                </label>
                <input
                  value={announcementBanner}
                  onChange={(e) => setAnnouncementBanner(e.target.value)}
                  placeholder="Complimentary Insured Delivery & Atelier Consultation"
                  className="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 text-xs text-white focus:outline-none focus:border-white/40"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-white/10">
                <div>
                  <label className="text-[10px] uppercase tracking-wider text-white/50">Default Store Currency</label>
                  <select
                    value={defaultCurrency}
                    onChange={(e) =>
                      setDefaultCurrency(e.target.value as "USD" | "INR" | "EUR" | "GBP")
                    }
                    className="mt-1 w-full px-3 py-2.5 rounded-xl bg-[#111116] border border-white/15 text-xs text-white"
                  >
                    <option value="USD">USD ($)</option>
                    <option value="INR">INR (₹)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="GBP">GBP (£)</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] uppercase tracking-wider text-white/50">Low Stock Warning Threshold</label>
                  <input
                    type="number"
                    min="0"
                    max="50"
                    value={lowStockThreshold}
                    onChange={(e) => setLowStockThreshold(e.target.value)}
                    className="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
                  />
                </div>

                <div className="flex items-end">
                  <label className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.03] border border-white/10 flex items-center justify-between gap-3 cursor-pointer">
                    <span className="text-xs text-white">Cash on Delivery (COD)</span>
                    <input
                      type="checkbox"
                      checked={codEnabled}
                      onChange={(e) => setCodEnabled(e.target.checked)}
                      className="rounded border-white/30 bg-black"
                    />
                  </label>
                </div>
              </div>
            </form>
          )}

          {subTab === "providers" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 max-w-5xl">
              <div className="rounded-2xl bg-[#09090c] border border-white/10 p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-white">
                    <Mail className="w-4 h-4 text-[#BFC3C8]" />
                    <h3 className="font-serif text-lg">Email Dispatch Provider</h3>
                  </div>
                  {providerStatus?.email.configured ? (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      Connected ({providerStatus.email.provider})
                    </span>
                  ) : (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] bg-amber-500/15 border border-amber-500/30 text-amber-200 inline-flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" />
                      Not Configured
                    </span>
                  )}
                </div>

                <p className="text-xs text-white/70 leading-relaxed">
                  {providerStatus?.email.note || "No email provider status detected."}
                </p>

                {providerStatus?.email.sender && (
                  <p className="text-[11px] text-white/55">
                    Sender: <span className="font-mono text-white">{providerStatus.email.sender}</span>
                  </p>
                )}

                <div className="rounded-xl bg-black/50 border border-white/10 p-3 text-[11px] text-white/60 space-y-1">
                  <p className="text-white/80 font-medium">Required Environment Variables:</p>
                  <p className="font-mono">RESEND_API_KEY + EMAIL_FROM</p>
                  <p className="font-mono text-white/45">or EMAIL_WEBHOOK_URL</p>
                </div>
              </div>

              <div className="rounded-2xl bg-[#09090c] border border-white/10 p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-white">
                    <MessageSquare className="w-4 h-4 text-[#BFC3C8]" />
                    <h3 className="font-serif text-lg">WhatsApp Business Cloud API</h3>
                  </div>
                  {providerStatus?.whatsapp.configured ? (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      Connected ({providerStatus.whatsapp.provider})
                    </span>
                  ) : (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] bg-amber-500/15 border border-amber-500/30 text-amber-200 inline-flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" />
                      Not Configured
                    </span>
                  )}
                </div>

                <p className="text-xs text-white/70 leading-relaxed">
                  {providerStatus?.whatsapp.note || "No WhatsApp provider status detected."}
                </p>

                <div className="rounded-xl bg-black/50 border border-white/10 p-3 text-[11px] text-white/60 space-y-1">
                  <p className="text-white/80 font-medium">Required Environment Variables:</p>
                  <p className="font-mono">WHATSAPP_TOKEN + WHATSAPP_PHONE_NUMBER_ID</p>
                  <p className="font-mono text-white/45">or WHATSAPP_WEBHOOK_URL</p>
                </div>
              </div>
            </div>
          )}

          {subTab === "moderation" && (
            <div className="space-y-6">
              {/* Concierge Inquiries */}
              <div className="rounded-2xl bg-[#09090c] border border-white/10 p-5 space-y-4">
                <div className="flex items-center gap-2 text-white">
                  <Sparkles className="w-4 h-4 text-[#BFC3C8]" />
                  <h3 className="font-serif text-lg">VIP Concierge &amp; Bespoke Consultations ({concierge.length})</h3>
                </div>

                {concierge.length === 0 ? (
                  <p className="text-xs text-white/45 py-4 text-center">No concierge inquiries recorded yet.</p>
                ) : (
                  <div className="space-y-3">
                    {concierge.map((req) => (
                      <div
                        key={req.id}
                        className="rounded-xl bg-white/[0.02] border border-white/10 p-4 space-y-3"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <p className="text-sm font-medium text-white">{req.name}</p>
                            <p className="text-[11px] text-white/60">
                              {req.email} • {req.phone} • {req.city}
                            </p>
                            <p className="text-[11px] text-[#BFC3C8] mt-1">
                              Interest: {req.interest}
                              {req.preferredDate ? ` • Preferred Date: ${req.preferredDate}` : ""}
                            </p>
                          </div>

                          <div className="flex items-center gap-2">
                            <span
                              className={`px-2 py-0.5 rounded-full border text-[10px] ${
                                CONCIERGE_STATUS_BADGES[req.status]
                              }`}
                            >
                              {req.status}
                            </span>
                            <select
                              value={req.status}
                              onChange={(e) => void handleUpdateConcierge(req, e.target.value)}
                              className="px-2.5 py-1 rounded-lg bg-[#111116] border border-white/15 text-[11px] text-white"
                            >
                              {CONCIERGE_STATUS_OPTIONS.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteConcierge(req)}
                              className="p-1.5 rounded-lg border border-red-500/25 text-red-300 hover:bg-red-500/15 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-2">
                          <input
                            value={conciergeNotesDraft[req.id] ?? ""}
                            onChange={(e) =>
                              setConciergeNotesDraft((prev) => ({
                                ...prev,
                                [req.id]: e.target.value,
                              }))
                            }
                            placeholder="Internal atelier follow-up notes..."
                            className="flex-1 px-3 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs text-white"
                          />
                          <button
                            type="button"
                            onClick={() => void handleUpdateConcierge(req)}
                            className="px-3 py-1.5 rounded-lg border border-white/15 text-xs text-white/80 hover:text-white cursor-pointer"
                          >
                            Save Note
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Reviews */}
              <div className="rounded-2xl bg-[#09090c] border border-white/10 p-5 space-y-4">
                <div className="flex items-center gap-2 text-white">
                  <Star className="w-4 h-4 text-[#BFC3C8]" />
                  <h3 className="font-serif text-lg">Client Reviews Moderation ({reviews.length})</h3>
                </div>

                {reviews.length === 0 ? (
                  <p className="text-xs text-white/45 py-4 text-center">No client reviews found.</p>
                ) : (
                  <div className="space-y-3">
                    {reviews.map((rev) => (
                      <div
                        key={rev.id}
                        className="rounded-xl bg-white/[0.02] border border-white/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-medium text-white">{rev.author}</span>
                            <span className="text-[11px] text-white/45">{rev.location}</span>
                            <span className="text-[11px] text-amber-300">{"★".repeat(rev.rating)}</span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] border ${
                                rev.status === "approved"
                                  ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                                  : "bg-amber-500/15 text-amber-200 border-amber-500/30"
                              }`}
                            >
                              {rev.status}
                            </span>
                          </div>
                          <p className="text-xs text-white/85 font-medium">{rev.title}</p>
                          <p className="text-[11px] text-white/60 leading-relaxed">{rev.comment}</p>
                          <p className="text-[10px] text-white/40">
                            {rev.productName} • {rev.date}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => void handleToggleReviewStatus(rev)}
                            className="px-3 py-1.5 rounded-lg border border-white/15 text-xs text-white/80 hover:text-white cursor-pointer"
                          >
                            {rev.status === "approved" ? "Set Pending" : "Approve"}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteReview(rev)}
                            className="p-1.5 rounded-lg border border-red-500/25 text-red-300 hover:bg-red-500/15 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {subTab === "audit" && (
            <div className="rounded-2xl bg-[#09090c] border border-white/10 p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-white">
                  <ShieldCheck className="w-4 h-4 text-[#BFC3C8]" />
                  <h3 className="font-serif text-lg">Executive Activity Audit Trail</h3>
                </div>
                <input
                  value={auditSearch}
                  onChange={(e) => setAuditSearch(e.target.value)}
                  placeholder="Filter actions, actors, entities..."
                  className="px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white w-full sm:w-72 focus:outline-none focus:border-white/40"
                />
              </div>

              {filteredLogs.length === 0 ? (
                <div className="py-8 text-center text-xs text-white/45 flex flex-col items-center gap-2">
                  <FileText className="w-6 h-6 text-white/25" />
                  <span>No audit trail entries matching your filter.</span>
                </div>
              ) : (
                <div className="divide-y divide-white/10">
                  {filteredLogs.slice(0, 80).map((entry) => (
                    <div
                      key={entry.id}
                      className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2 py-0.5 rounded bg-white/10 text-white font-mono text-[10px]">
                            {entry.action}
                          </span>
                          <span className="text-[10px] uppercase tracking-wider text-white/45">
                            {entry.entityType}
                          </span>
                          <span className="text-white font-medium">{entry.summary}</span>
                        </div>
                        {entry.details && (
                          <p className="text-[11px] text-white/50 mt-0.5">{entry.details}</p>
                        )}
                      </div>
                      <div className="text-[11px] text-white/45 sm:text-right shrink-0">
                        <p>{entry.actor}</p>
                        <p>{new Date(entry.createdAt).toLocaleString()}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}

      <ConfirmDialog
        open={Boolean(confirmDeleteReview)}
        title="Delete Client Review"
        message={
          confirmDeleteReview
            ? `Permanently delete review by ${confirmDeleteReview.author}?`
            : ""
        }
        confirmLabel="Delete Review"
        busy={busyAction}
        onConfirm={() => void handleDeleteReview()}
        onCancel={() => setConfirmDeleteReview(null)}
      />

      <ConfirmDialog
        open={Boolean(confirmDeleteConcierge)}
        title="Delete Concierge Inquiry"
        message={
          confirmDeleteConcierge
            ? `Remove consultation inquiry from ${confirmDeleteConcierge.name}?`
            : ""
        }
        confirmLabel="Delete Inquiry"
        busy={busyAction}
        onConfirm={() => void handleDeleteConcierge()}
        onCancel={() => setConfirmDeleteConcierge(null)}
      />
    </div>
  );
}

