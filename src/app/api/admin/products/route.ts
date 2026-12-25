import { NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/auth";
import { PRODUCTS } from "@/data/products";
import {
  getEffectiveCatalogProducts,
  getAllOrders,
  createCatalogProduct,
  upsertProductOverride,
  deleteOrArchiveCatalogProduct,
  recordAuditLog,
  syncDbFromBlob,
  ProductAvailabilityStatus,
} from "@/lib/db";

const VALID_AVAILABILITY = new Set<ProductAvailabilityStatus>([
  "available",
  "out_of_stock",
  "sold",
  "unsold",
]);

export async function GET(request: Request) {
  try {
    const admin = await getAuthenticatedAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 403 });
    }

    await syncDbFromBlob().catch(() => {});

    const { searchParams } = new URL(request.url);
    const includeArchived = searchParams.get("includeArchived") !== "false";

    const [catalog, orders] = await Promise.all([
      Promise.resolve(
        getEffectiveCatalogProducts({
          includeUnpublished: true,
          includeArchived,
        })
      ),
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
        sku: p.sku,
        name: p.name,
        frenchTitle: p.frenchTitle,
        category: p.category,
        collection: p.collection,
        shortDescription: p.shortDescription,
        description: p.description,
        story: p.story,
        catalogDefaultPrice: canonical?.price ?? p.basePrice,
        basePrice: p.basePrice,
        effectivePrice: p.price,
        originalPrice: p.originalPrice ?? null,
        discountPercent: p.discountPercent,
        inStock: p.inStock,
        stockCount: p.stockCount ?? null,
        availabilityStatus: p.availabilityStatus,
        published: p.published,
        archived: p.archived,
        isFeatured: Boolean(p.isFeatured),
        isNew: Boolean(p.isNew),
        isCustom: Boolean(p.isCustom),
        primaryImage: p.primaryImage,
        secondaryImage: p.secondaryImage,
        galleryImages: p.galleryImages,
        metal: p.metal,
        weight: p.weight,
        gemstone: p.gemstone,
        caratWeight: p.caratWeight,
        clarity: p.clarity,
        colorGrade: p.colorGrade,
        cut: p.cut,
        dimensions: p.dimensions,
        certificate: p.certificate,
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

export async function POST(request: Request) {
  try {
    const admin = await getAuthenticatedAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 403 });
    }

    await syncDbFromBlob().catch(() => {});

    const body = await request.json();
    const name = String(body.name || "").trim();
    let price = Number(body.price);

    // If client provided INR price explicitly, convert to base USD preserving exact ₹1 precision
    if (body.priceCurrency === "INR" && Number(body.inrPrice || body.price) > 0) {
      price = Number((Number(body.inrPrice || body.price) / 86.5).toFixed(4));
    } else if (Number.isFinite(price) && price > 0) {
      price = Number(price.toFixed(4));
    }

    let resolvedOriginalPrice: number | undefined = undefined;
    if (body.priceCurrency === "INR" && Number(body.originalInrPrice) > 0) {
      resolvedOriginalPrice = Number((Number(body.originalInrPrice) / 86.5).toFixed(4));
    } else if (body.originalPrice && Number(body.originalPrice) > 0) {
      resolvedOriginalPrice = Number(Number(body.originalPrice).toFixed(4));
    }

    if (name.length < 2) {
      return NextResponse.json({ error: "Product name is required (min 2 characters)." }, { status: 400 });
    }
    if (!Number.isFinite(price) || price <= 0) {
      return NextResponse.json({ error: "Selling price must be greater than zero." }, { status: 400 });
    }

    const description =
      String(body.description || "").trim() ||
      `${name} — Crafted by BRUIN for bold everyday wear and lasting shine.`;
    const category = String(body.category || "rings").trim();

    const images =
      Array.isArray(body.images) && body.images.length > 0
        ? body.images.map((u: unknown) => String(u).trim()).filter(Boolean)
        : typeof body.primaryImage === "string" && body.primaryImage.trim()
        ? [body.primaryImage.trim()]
        : ["/images/products/ring-001-front.jpg"];

    const availRaw = String(body.availabilityStatus || "").trim() as ProductAvailabilityStatus;
    const availabilityStatus = VALID_AVAILABILITY.has(availRaw) ? availRaw : undefined;

    const created = await createCatalogProduct({
      name,
      frenchTitle: typeof body.frenchTitle === "string" ? body.frenchTitle : undefined,
      collection: typeof body.collection === "string" ? body.collection : undefined,
      shortDescription: typeof body.shortDescription === "string" ? body.shortDescription : undefined,
      description,
      story: typeof body.story === "string" ? body.story : undefined,
      category,
      price,
      originalPrice: resolvedOriginalPrice,
      discountPercent: body.discountPercent ? Number(body.discountPercent) : 0,
      sku: typeof body.sku === "string" ? body.sku : undefined,
      stockCount:
        body.stockCount !== undefined && body.stockCount !== null && body.stockCount !== ""
          ? Number(body.stockCount)
          : undefined,
      availabilityStatus,
      published: body.published !== undefined ? Boolean(body.published) : true,
      images,
      metal: typeof body.metal === "string" ? body.metal : undefined,
      weight: typeof body.weight === "string" ? body.weight : undefined,
      gemstone: typeof body.gemstone === "string" ? body.gemstone : undefined,
      caratWeight: typeof body.caratWeight === "string" ? body.caratWeight : undefined,
      clarity: typeof body.clarity === "string" ? body.clarity : undefined,
      colorGrade: typeof body.colorGrade === "string" ? body.colorGrade : undefined,
      cut: typeof body.cut === "string" ? body.cut : undefined,
      dimensions: typeof body.dimensions === "string" ? body.dimensions : undefined,
      certificate: typeof body.certificate === "string" ? body.certificate : undefined,
      isFeatured: Boolean(body.isFeatured),
      isNew: body.isNew !== undefined ? Boolean(body.isNew) : true,
    });

    await recordAuditLog({
      action: "PRODUCT_CREATED",
      entityType: "product",
      entityId: created.id,
      summary: `Added new product "${created.name}" (${created.sku})`,
      actor: admin.fullName || admin.email,
      details: `Category: ${created.category}, Price: $${created.price}, Published: ${created.published}`,
    }).catch(console.error);

    return NextResponse.json({ success: true, product: created }, { status: 201 });
  } catch (error) {
    console.error("Admin Products POST Error:", error);
    return NextResponse.json({ error: "Failed to add product." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const admin = await getAuthenticatedAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 403 });
    }

    const body = await request.json();
    const { productId } = body;

    if (!productId) {
      return NextResponse.json({ error: "Product ID is required." }, { status: 400 });
    }

    const allProducts = getEffectiveCatalogProducts({
      includeUnpublished: true,
      includeArchived: true,
    });
    const existing = allProducts.find((p) => p.id === productId);
    if (!existing) {
      return NextResponse.json({ error: "Creation not found in atelier catalogue." }, { status: 404 });
    }

    const patch: Record<string, unknown> = {};

    const strFields = [
      "name",
      "frenchTitle",
      "collection",
      "shortDescription",
      "description",
      "story",
      "category",
      "sku",
      "primaryImage",
      "secondaryImage",
      "metal",
      "weight",
      "gemstone",
      "caratWeight",
      "clarity",
      "colorGrade",
      "cut",
      "dimensions",
      "certificate",
    ] as const;

    for (const key of strFields) {
      if (typeof body[key] === "string") {
        patch[key] = body[key].trim();
      }
    }

    if (Array.isArray(body.galleryImages)) {
      const cleaned = body.galleryImages.map((u: unknown) => String(u).trim()).filter(Boolean);
      if (cleaned.length > 0) {
        patch.galleryImages = cleaned;
        patch.primaryImage = cleaned[0];
        patch.secondaryImage = cleaned[1] || cleaned[0];
      }
    }

    if (body.discountPercent !== undefined) {
      patch.discountPercent = Math.max(0, Math.min(90, Math.round(Number(body.discountPercent) || 0)));
    }

    if (body.customPrice !== undefined || (body.priceCurrency === "INR" && body.inrPrice !== undefined)) {
      if (body.priceCurrency === "INR" && Number(body.inrPrice) > 0) {
        patch.customPrice = Number((Number(body.inrPrice) / 86.5).toFixed(4));
      } else if (body.customPrice === null || body.customPrice === "" || Number(body.customPrice) <= 0) {
        patch.customPrice = undefined;
      } else {
        patch.customPrice = Number(Number(body.customPrice).toFixed(4));
      }
    }

    if (body.originalPriceOverride !== undefined || (body.priceCurrency === "INR" && body.originalInrPrice !== undefined)) {
      if (body.priceCurrency === "INR" && Number(body.originalInrPrice) > 0) {
        patch.originalPriceOverride = Number((Number(body.originalInrPrice) / 86.5).toFixed(4));
      } else if (
        body.originalPriceOverride === null ||
        body.originalPriceOverride === "" ||
        Number(body.originalPriceOverride) <= 0
      ) {
        patch.originalPriceOverride = undefined;
      } else {
        patch.originalPriceOverride = Number(Number(body.originalPriceOverride).toFixed(4));
      }
    }

    if (body.inStock !== undefined) {
      patch.inStock = Boolean(body.inStock);
    }

    if (body.stockCount !== undefined) {
      if (body.stockCount === null || body.stockCount === "") {
        patch.stockCount = undefined;
      } else {
        patch.stockCount = Math.max(0, Math.floor(Number(body.stockCount) || 0));
      }
    }

    if (typeof body.availabilityStatus === "string" && VALID_AVAILABILITY.has(body.availabilityStatus as ProductAvailabilityStatus)) {
      patch.availabilityStatus = body.availabilityStatus;
    }

    if (body.published !== undefined) patch.published = Boolean(body.published);
    if (body.archived !== undefined) patch.archived = Boolean(body.archived);
    if (body.isFeatured !== undefined) patch.isFeatured = Boolean(body.isFeatured);
    if (body.isNew !== undefined) patch.isNew = Boolean(body.isNew);

    const saved = await upsertProductOverride(productId, patch);

    await recordAuditLog({
      action: "PRODUCT_UPDATED",
      entityType: "product",
      entityId: productId,
      summary: `Updated "${String(patch.name || existing.name)}"`,
      actor: admin.fullName || admin.email,
      details: Object.keys(patch).join(", "),
    }).catch(console.error);

    const updatedProduct =
      getEffectiveCatalogProducts({ includeUnpublished: true, includeArchived: true }).find(
        (p) => p.id === productId
      ) || null;

    return NextResponse.json({ success: true, override: saved, product: updatedProduct });
  } catch (error) {
    console.error("Admin Products PATCH Error:", error);
    return NextResponse.json({ error: "Failed to update product." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const admin = await getAuthenticatedAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    const modeRaw = searchParams.get("mode") || "archive";
    const mode =
      modeRaw === "delete" || modeRaw === "restore" || modeRaw === "archive" ? modeRaw : "archive";

    if (!id) {
      return NextResponse.json({ error: "Product ID is required." }, { status: 400 });
    }

    const res = await deleteOrArchiveCatalogProduct(id, mode);
    if (!res.success) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    await recordAuditLog({
      action: `PRODUCT_${mode.toUpperCase()}`,
      entityType: "product",
      entityId: id,
      summary: `Product ${id} ${mode}d`,
      actor: admin.fullName || admin.email,
    }).catch(console.error);

    return NextResponse.json({ success: true, mode });
  } catch (error) {
    console.error("Admin Products DELETE Error:", error);
    return NextResponse.json({ error: "Failed to modify product archive state." }, { status: 500 });
  }
}
