import { NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/auth";
import {
  getAllDiscounts,
  createDiscount,
  updateDiscount,
  deleteDiscount,
  recordAuditLog,
  DiscountType,
} from "@/lib/db";

const CODE_REGEX = /^[A-Z0-9_-]{3,24}$/;

export async function GET() {
  try {
    const admin = await getAuthenticatedAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 403 });
    }

    const discounts = await getAllDiscounts();
    return NextResponse.json({ discounts });
  } catch (error) {
    console.error("Admin Discounts GET Error:", error);
    return NextResponse.json({ error: "Failed to load privilege codes." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const admin = await getAuthenticatedAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 403 });
    }

    const body = await request.json();
    const cleanCode = String(body.code || "").trim().toUpperCase();
    const title = String(body.title || "").trim();
    const type = body.type as DiscountType;
    const value = Number(body.value);

    if (!CODE_REGEX.test(cleanCode)) {
      return NextResponse.json(
        { error: "Coupon code must be 3–24 uppercase letters, numbers, '-' or '_'." },
        { status: 400 }
      );
    }

    if (!title || title.length < 2) {
      return NextResponse.json({ error: "Coupon title is required." }, { status: 400 });
    }

    if (type !== "percentage" && type !== "fixed") {
      return NextResponse.json({ error: "Discount type must be 'percentage' or 'fixed'." }, { status: 400 });
    }

    if (!Number.isFinite(value) || value <= 0) {
      return NextResponse.json({ error: "Discount value must be greater than zero." }, { status: 400 });
    }

    if (type === "percentage" && value > 90) {
      return NextResponse.json(
        { error: "Percentage discounts cannot exceed 90%." },
        { status: 400 }
      );
    }

    const existing = await getAllDiscounts();
    if (existing.some((d) => d.code.toUpperCase() === cleanCode)) {
      return NextResponse.json(
        { error: `Privilege code '${cleanCode}' already exists.` },
        { status: 409 }
      );
    }

    const created = await createDiscount({
      code: cleanCode,
      title,
      description: typeof body.description === "string" ? body.description : undefined,
      type,
      value: type === "percentage" ? Math.round(value) : Number(value.toFixed(4)),
      minOrderValue:
        Number(body.minOrderValue) > 0 ? Number(Number(body.minOrderValue).toFixed(4)) : 0,
      maxDiscountCap:
        body.maxDiscountCap && Number(body.maxDiscountCap) > 0
          ? Number(Number(body.maxDiscountCap).toFixed(4))
          : null,
      appliesTo: typeof body.appliesTo === "string" && body.appliesTo.trim() ? body.appliesTo.trim() : "all",
      productIds: Array.isArray(body.productIds)
        ? body.productIds.map((p: unknown) => String(p).trim()).filter(Boolean)
        : undefined,
      usageLimit:
        body.usageLimit && Number(body.usageLimit) > 0
          ? Math.floor(Number(body.usageLimit))
          : null,
      startsAt: body.startsAt ? String(body.startsAt) : null,
      expiresAt: body.expiresAt ? String(body.expiresAt) : null,
      isActive: body.isActive !== undefined ? Boolean(body.isActive) : true,
    });

    await recordAuditLog({
      action: "DISCOUNT_CREATED",
      entityType: "discount",
      entityId: created.id,
      summary: `Created coupon ${created.code} (${created.type === "percentage" ? `${created.value}%` : `$${created.value}`})`,
      actor: admin.fullName || admin.email,
    }).catch(console.error);

    return NextResponse.json({ success: true, discount: created }, { status: 201 });
  } catch (error) {
    console.error("Admin Discounts POST Error:", error);
    return NextResponse.json({ error: "Failed to create privilege code." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const admin = await getAuthenticatedAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 403 });
    }

    const body = await request.json();
    const { id } = body;
    if (!id) {
      return NextResponse.json({ error: "Discount ID is required." }, { status: 400 });
    }

    const allDiscounts = await getAllDiscounts();
    const target = allDiscounts.find((d) => d.id === id);
    if (!target) {
      return NextResponse.json({ error: "Privilege code not found." }, { status: 404 });
    }

    const patch: Record<string, unknown> = {};

    if (body.code !== undefined) {
      const cleanCode = String(body.code).trim().toUpperCase();
      if (!CODE_REGEX.test(cleanCode)) {
        return NextResponse.json(
          { error: "Coupon code must be 3–24 uppercase characters." },
          { status: 400 }
        );
      }
      if (allDiscounts.some((d) => d.id !== id && d.code.toUpperCase() === cleanCode)) {
        return NextResponse.json(
          { error: `Privilege code '${cleanCode}' already exists.` },
          { status: 409 }
        );
      }
      patch.code = cleanCode;
    }

    if (body.title !== undefined) {
      const t = String(body.title).trim();
      if (!t) {
        return NextResponse.json({ error: "Title cannot be empty." }, { status: 400 });
      }
      patch.title = t;
    }

    if (body.description !== undefined) {
      patch.description = String(body.description).trim() || undefined;
    }

    const effectiveType = (body.type || target.type) as DiscountType;
    if (body.type !== undefined) {
      if (body.type !== "percentage" && body.type !== "fixed") {
        return NextResponse.json({ error: "Invalid discount type." }, { status: 400 });
      }
      patch.type = body.type;
    }

    if (body.value !== undefined) {
      const val = Number(body.value);
      if (!Number.isFinite(val) || val <= 0) {
        return NextResponse.json({ error: "Discount value must be > 0." }, { status: 400 });
      }
      if (effectiveType === "percentage" && val > 90) {
        return NextResponse.json({ error: "Percentage discounts cannot exceed 90%." }, { status: 400 });
      }
      patch.value = effectiveType === "percentage" ? Math.round(val) : Number(val.toFixed(4));
    }

    if (body.minOrderValue !== undefined) {
      patch.minOrderValue = Math.max(0, Number(Number(body.minOrderValue || 0).toFixed(4)));
    }

    if (body.maxDiscountCap !== undefined) {
      patch.maxDiscountCap =
        body.maxDiscountCap && Number(body.maxDiscountCap) > 0
          ? Number(Number(body.maxDiscountCap).toFixed(4))
          : null;
    }

    if (body.appliesTo !== undefined) {
      patch.appliesTo = String(body.appliesTo).trim() || "all";
    }

    if (body.usageLimit !== undefined) {
      patch.usageLimit =
        body.usageLimit && Number(body.usageLimit) > 0
          ? Math.floor(Number(body.usageLimit))
          : null;
    }

    if (body.productIds !== undefined) {
      patch.productIds = Array.isArray(body.productIds)
        ? body.productIds.map((p: unknown) => String(p).trim()).filter(Boolean)
        : [];
    }

    if (body.startsAt !== undefined) {
      patch.startsAt = body.startsAt ? String(body.startsAt) : null;
    }

    if (body.expiresAt !== undefined) {
      patch.expiresAt = body.expiresAt ? String(body.expiresAt) : null;
    }

    if (body.isActive !== undefined) {
      patch.isActive = Boolean(body.isActive);
    }

    const updated = await updateDiscount(id, patch);

    await recordAuditLog({
      action: "DISCOUNT_UPDATED",
      entityType: "discount",
      entityId: id,
      summary: `Updated coupon ${updated?.code || target.code}`,
      actor: admin.fullName || admin.email,
    }).catch(console.error);

    return NextResponse.json({ success: true, discount: updated });
  } catch (error) {
    console.error("Admin Discounts PATCH Error:", error);
    return NextResponse.json({ error: "Failed to update privilege code." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const admin = await getAuthenticatedAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    let id = searchParams.get("id");
    if (!id) {
      try {
        const body = await request.json();
        id = body?.id;
      } catch {
        // Ignore empty JSON body
      }
    }

    if (!id) {
      return NextResponse.json({ error: "Discount ID is required." }, { status: 400 });
    }

    const deleted = await deleteDiscount(id);
    if (!deleted) {
      return NextResponse.json({ error: "Privilege code not found." }, { status: 404 });
    }

    await recordAuditLog({
      action: "DISCOUNT_DELETED",
      entityType: "discount",
      entityId: id,
      summary: `Deleted coupon (${id})`,
      actor: admin.fullName || admin.email,
    }).catch(console.error);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Admin Discounts DELETE Error:", error);
    return NextResponse.json({ error: "Failed to delete privilege code." }, { status: 500 });
  }
}

