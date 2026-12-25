import { NextResponse } from "next/server";
import { getEffectiveCatalogProducts, validateDiscountCode, syncDbFromBlob } from "@/lib/db";

export async function POST(request: Request) {
  try {
    await syncDbFromBlob().catch(() => {});

    const body = await request.json();
    const { code, items, subtotal } = body;

    const cleanCode = String(code || "").trim();
    if (!cleanCode) {
      return NextResponse.json(
        { valid: false, message: "Please enter a privilege code.", discountAmount: 0 },
        { status: 400 }
      );
    }

    const effectiveCatalog = getEffectiveCatalogProducts();
    let computedSubtotal = 0;
    const mappedItems: Array<{
      productId?: string;
      slug?: string;
      category?: string;
      subtotal: number;
    }> = [];

    if (Array.isArray(items) && items.length > 0) {
      for (const item of items) {
        const prod = effectiveCatalog.find(
          (p) => p.id === item.productId || p.slug === item.slug
        );
        if (!prod) continue;
        const qty = Math.max(1, Math.min(20, Math.floor(Number(item.quantity) || 1)));
        const itemSub = prod.price * qty;
        computedSubtotal += itemSub;
        mappedItems.push({
          productId: prod.id,
          slug: prod.slug,
          category: prod.category,
          subtotal: itemSub,
        });
      }
    }
    if (computedSubtotal === 0 && Number(subtotal) > 0) {
      computedSubtotal = Math.max(0, Number(subtotal) || 0);
    }

    const result = validateDiscountCode({
      code: cleanCode,
      items: mappedItems,
      subtotal: computedSubtotal,
    });

    return NextResponse.json({
      valid: result.valid,
      message: result.message,
      discountAmount: result.discountAmount,
      coupon: result.coupon
        ? {
            code: result.coupon.code,
            title: result.coupon.title,
            description: result.coupon.description,
            type: result.coupon.type,
            value: result.coupon.value,
            minOrderValue: result.coupon.minOrderValue,
            maxDiscountCap: result.coupon.maxDiscountCap,
            appliesTo: result.coupon.appliesTo,
          }
        : null,
    });
  } catch (error) {
    console.error("Discount Validate Error:", error);
    return NextResponse.json(
      { valid: false, message: "Unable to validate privilege code.", discountAmount: 0 },
      { status: 500 }
    );
  }
}

