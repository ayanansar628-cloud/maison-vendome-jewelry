import { NextResponse } from "next/server";
import {
  getAllDiscounts,
  getEffectiveCatalogProducts,
  getEffectiveCategories,
  getStoreSettings,
  syncDbFromBlob,
} from "@/lib/db";

function isWithinDateWindow(startsAt?: string | null, expiresAt?: string | null): boolean {
  const now = Date.now();
  if (startsAt) {
    const startMs = /^\d{4}-\d{2}-\d{2}$/.test(startsAt.trim())
      ? new Date(`${startsAt.trim()}T00:00:00.000Z`).getTime()
      : new Date(startsAt).getTime();
    if (!Number.isNaN(startMs) && now < startMs) return false;
  }
  if (expiresAt) {
    const expMs = /^\d{4}-\d{2}-\d{2}$/.test(expiresAt.trim())
      ? new Date(`${expiresAt.trim()}T23:59:59.999Z`).getTime()
      : new Date(expiresAt).getTime();
    if (!Number.isNaN(expMs) && now > expMs) return false;
  }
  return true;
}

export async function GET() {
  try {
    await syncDbFromBlob().catch(() => {});

    const [catalog, categories, discounts, settings] = await Promise.all([
      Promise.resolve(getEffectiveCatalogProducts({ includeUnpublished: false, includeArchived: false })),
      Promise.resolve(getEffectiveCategories({ includeUnpublished: false })),
      getAllDiscounts(),
      Promise.resolve(getStoreSettings()),
    ]);

    const publicPromos = discounts
      .filter((d) => {
        if (!d.isActive) return false;
        if (!isWithinDateWindow(d.startsAt, d.expiresAt)) return false;
        if (d.usageLimit && d.usedCount >= d.usageLimit) return false;
        return true;
      })
      .map((d) => ({
        code: d.code,
        title: d.title,
        description: d.description,
        type: d.type,
        value: d.value,
        minOrderValue: d.minOrderValue,
        appliesTo: d.appliesTo,
        productIds: d.productIds || [],
        startsAt: d.startsAt || null,
        expiresAt: d.expiresAt || null,
      }));

    return NextResponse.json(
      {
        products: catalog,
        categories,
        publicPromos,
        storeSettings: {
          storeName: settings.storeName,
          contactEmail: settings.contactEmail,
          contactPhone: settings.contactPhone,
          storeAddress: settings.storeAddress,
          announcementBanner: settings.announcementBanner,
          defaultCurrency: settings.defaultCurrency,
          codEnabled: settings.codEnabled,
        },
      },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
        },
      }
    );
  } catch (error) {
    console.error("Public Catalog Offers GET Error:", error);
    return NextResponse.json({ error: "Failed to load catalog offers." }, { status: 500 });
  }
}
