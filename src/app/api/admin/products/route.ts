import { NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/auth";
import { PRODUCTS } from "@/data/products";
import {
  getEffectiveCatalogProducts,
  getAllOrders,
  upsertProductOverride,
} from "@/lib/db";

export async function GET() {
  try {
    const admin = await getAuthenticatedAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 403 });
    }

    const [catalog, orders] = await Promise.all([
      Promise.resolve(getEffectiveCatalogProducts()),
      getAllOrders(),
    ]);

    const activeOrders = orders.filter((o) => o.orderStatus !== "CANCELLED");
    const salesMap = new Map<string, { unitsSold: number; revenue: number }>();

    for (const order of activeOrders) {
      for (const item of order.items) {
        const prev = salesMap.get(item.productId) || { unitsSold: 0, revenue: 0 };
        prev.unitsSold += item.quantity;
        prev.revenue += item.subtotal;
        salesMap.set(item.productId, prev);
      }
    }

    const products = catalog.map((p) => {
      const canonical = PRODUCTS.find((cp) => cp.id === p.id);
      const stats = salesMap.get(p.id) || { unitsSold: 0, revenue: 0 };
      return {
        id: p.id,
        slug: p.slug,
        name: p.name,
        category: p.category,
        collection: p.collection,
        catalogDefaultPrice: canonical?.price ?? p.basePrice,
        basePrice: p.basePrice,
        effectivePrice: p.price,
        discountPercent: p.discountPercent,
        inStock: p.inStock,
        stockCount: p.stockCount ?? null,
        isFeatured: Boolean(p.isFeatured),
        isNew: Boolean(p.isNew),
        primaryImage: p.primaryImage,
        unitsSold: stats.unitsSold,
        revenue: stats.revenue,
      };
    });

    return NextResponse.json({ products });
  } catch (error) {
    console.error("Admin Products GET Error:", error);
    return NextResponse.json({ error: "Failed to load atelier catalogue." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const admin = await getAuthenticatedAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 403 });
    }

    const body = await request.json();
    const {
      productId,
      discountPercent,
      customPrice,
      inStock,
      stockCount,
      isFeatured,
      isNew,
    } = body;

    if (!productId) {
      return NextResponse.json({ error: "Product ID is required." }, { status: 400 });
    }

    const canonical = PRODUCTS.find((p) => p.id === productId);
    if (!canonical) {
      return NextResponse.json({ error: "Creation not found in atelier catalogue." }, { status: 404 });
    }

    const patch: Record<string, unknown> = {};

    if (discountPercent !== undefined) {
      const pct = Math.max(0, Math.min(80, Math.round(Number(discountPercent) || 0)));
      patch.discountPercent = pct;
    }

    if (customPrice !== undefined) {
      if (customPrice === null || customPrice === "" || Number(customPrice) <= 0) {
        patch.customPrice = undefined;
      } else {
        patch.customPrice = Math.round(Number(customPrice));
      }
    }

    if (inStock !== undefined) {
      patch.inStock = Boolean(inStock);
    }

    if (stockCount !== undefined) {
      if (stockCount === null || stockCount === "") {
        patch.stockCount = undefined;
      } else {
        patch.stockCount = Math.max(0, Math.floor(Number(stockCount) || 0));
      }
    }

    if (isFeatured !== undefined) {
      patch.isFeatured = Boolean(isFeatured);
    }

    if (isNew !== undefined) {
      patch.isNew = Boolean(isNew);
    }

    const override = await upsertProductOverride(productId, patch);
    const updated = getEffectiveCatalogProducts().find((p) => p.id === productId);

    return NextResponse.json({
      success: true,
      override,
      product: updated
        ? {
            id: updated.id,
            catalogDefaultPrice: canonical.price,
            basePrice: updated.basePrice,
            effectivePrice: updated.price,
            discountPercent: updated.discountPercent,
            inStock: updated.inStock,
            stockCount: updated.stockCount ?? null,
            isFeatured: Boolean(updated.isFeatured),
            isNew: Boolean(updated.isNew),
          }
        : null,
    });
  } catch (error) {
    console.error("Admin Products PATCH Error:", error);
    return NextResponse.json({ error: "Failed to update creation settings." }, { status: 500 });
  }
}

