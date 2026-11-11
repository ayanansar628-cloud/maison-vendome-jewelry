import { NextResponse } from "next/server";
import { getAllDiscounts, getEffectiveCatalogProducts } from "@/lib/db";

export async function GET() {
  try {
    const [catalog, discounts] = await Promise.all([
      Promise.resolve(getEffectiveCatalogProducts()),
      getAllDiscounts(),
    ]);

    const now = Date.now();
    const publicPromos = discounts
      .filter((d) => {
        if (!d.isActive) return false;
        if (d.expiresAt) {
          const exp = new Date(d.expiresAt).getTime();
          if (!Number.isNaN(exp) && now > exp) return false;
        }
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
      }));

    const productOffers = catalog.map((p) => ({
      id: p.id,
      slug: p.slug,
      basePrice: p.basePrice,
      price: p.price,
      originalPrice: p.originalPrice,
      discountPercent: p.discountPercent,
      inStock: p.inStock,
      stockCount: p.stockCount ?? null,
      isFeatured: Boolean(p.isFeatured),
      isNew: Boolean(p.isNew),
    }));

    return NextResponse.json({
      products: productOffers,
      publicPromos,
    });
  } catch (error) {
    console.error("Public Catalog Offers GET Error:", error);
    return NextResponse.json({ error: "Failed to load catalog offers." }, { status: 500 });
  }
}

