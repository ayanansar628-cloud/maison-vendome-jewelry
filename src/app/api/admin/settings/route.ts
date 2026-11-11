import { NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/auth";
import {
  getStoreSettings,
  updateStoreSettings,
  getAuditLogs,
  recordAuditLog,
} from "@/lib/db";
import { getMessagingProviderStatus } from "@/lib/messaging";

export async function GET() {
  try {
    const admin = await getAuthenticatedAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 403 });
    }

    const [settings, auditLogs, providerStatus] = await Promise.all([
      Promise.resolve(getStoreSettings()),
      Promise.resolve(getAuditLogs()),
      Promise.resolve(getMessagingProviderStatus()),
    ]);

    return NextResponse.json({
      settings,
      auditLogs,
      providerStatus,
    });
  } catch (error) {
    console.error("Admin Settings GET Error:", error);
    return NextResponse.json({ error: "Failed to load store settings." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const admin = await getAuthenticatedAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 403 });
    }

    const body = await request.json();
    const patch: Record<string, unknown> = {};

    if (typeof body.storeName === "string" && body.storeName.trim()) {
      patch.storeName = body.storeName.trim();
    }
    if (typeof body.contactEmail === "string" && body.contactEmail.includes("@")) {
      patch.contactEmail = body.contactEmail.trim();
    }
    if (typeof body.contactPhone === "string" && body.contactPhone.trim()) {
      patch.contactPhone = body.contactPhone.trim();
    }
    if (typeof body.storeAddress === "string" && body.storeAddress.trim()) {
      patch.storeAddress = body.storeAddress.trim();
    }
    if (typeof body.announcementBanner === "string") {
      patch.announcementBanner = body.announcementBanner.trim();
    }
    if (
      body.defaultCurrency === "USD" ||
      body.defaultCurrency === "INR" ||
      body.defaultCurrency === "EUR" ||
      body.defaultCurrency === "GBP"
    ) {
      patch.defaultCurrency = body.defaultCurrency;
    }
    if (body.codEnabled !== undefined) {
      patch.codEnabled = Boolean(body.codEnabled);
    }
    if (body.lowStockThreshold !== undefined && Number.isFinite(Number(body.lowStockThreshold))) {
      patch.lowStockThreshold = Math.max(0, Math.min(50, Math.floor(Number(body.lowStockThreshold))));
    }

    const updated = await updateStoreSettings(patch);

    await recordAuditLog({
      action: "SETTINGS_UPDATED",
      entityType: "settings",
      summary: "Updated Maison Vendôme store settings",
      actor: admin.fullName || admin.email,
      details: Object.keys(patch).join(", "),
    }).catch(console.error);

    return NextResponse.json({ success: true, settings: updated });
  } catch (error) {
    console.error("Admin Settings PATCH Error:", error);
    return NextResponse.json({ error: "Failed to save store settings." }, { status: 500 });
  }
}

