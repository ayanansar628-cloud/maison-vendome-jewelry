import { NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/auth";
import {
  getEffectiveCategories,
  createCategoryRecord,
  updateCategoryRecord,
  deleteCategoryRecord,
  recordAuditLog,
  syncDbFromBlob,
} from "@/lib/db";

export async function GET() {
  try {
    const admin = await getAuthenticatedAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 403 });
    }

    await syncDbFromBlob().catch(() => {});
    const categories = getEffectiveCategories({ includeUnpublished: true });
    return NextResponse.json({ categories });
  } catch (error) {
    console.error("Admin Categories GET Error:", error);
    return NextResponse.json({ error: "Failed to load categories." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const admin = await getAuthenticatedAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 403 });
    }

    const body = await request.json();
    const name = String(body.name || "").trim();
    if (name.length < 2) {
      return NextResponse.json({ error: "Category name must be at least 2 characters." }, { status: 400 });
    }

    const created = await createCategoryRecord({
      name,
      slug: body.slug ? String(body.slug) : undefined,
      frenchName: body.frenchName ? String(body.frenchName) : undefined,
      subtitle: body.subtitle ? String(body.subtitle) : undefined,
      description: body.description ? String(body.description) : undefined,
      image: body.image ? String(body.image) : undefined,
      published: body.published !== undefined ? Boolean(body.published) : true,
    });

    await recordAuditLog({
      action: "CATEGORY_CREATED",
      entityType: "category",
      entityId: created.id,
      summary: `Created category "${created.name}" (${created.slug})`,
      actor: admin.fullName || admin.email,
    }).catch(console.error);

    return NextResponse.json({ success: true, category: created }, { status: 201 });
  } catch (error) {
    console.error("Admin Categories POST Error:", error);
    return NextResponse.json({ error: "Failed to create category." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const admin = await getAuthenticatedAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 403 });
    }

    const body = await request.json();
    const targetId = String(body.id || body.slug || "").trim();
    if (!targetId) {
      return NextResponse.json({ error: "Category ID or slug is required." }, { status: 400 });
    }

    const updates: Record<string, unknown> = {};
    if (typeof body.name === "string" && body.name.trim()) updates.name = body.name.trim();
    if (typeof body.frenchName === "string") updates.frenchName = body.frenchName.trim();
    if (typeof body.subtitle === "string") updates.subtitle = body.subtitle.trim();
    if (typeof body.description === "string") updates.description = body.description.trim();
    if (typeof body.image === "string" && body.image.trim()) updates.image = body.image.trim();
    if (body.published !== undefined) updates.published = Boolean(body.published);
    if (body.sortOrder !== undefined && Number.isFinite(Number(body.sortOrder))) {
      updates.sortOrder = Math.floor(Number(body.sortOrder));
    }

    const updated = await updateCategoryRecord(targetId, updates);
    if (!updated) {
      return NextResponse.json({ error: "Category not found." }, { status: 404 });
    }

    await recordAuditLog({
      action: "CATEGORY_UPDATED",
      entityType: "category",
      entityId: updated.id,
      summary: `Updated category "${updated.name}" (${updated.published ? "Published" : "Hidden"})`,
      actor: admin.fullName || admin.email,
    }).catch(console.error);

    return NextResponse.json({ success: true, category: updated });
  } catch (error) {
    console.error("Admin Categories PATCH Error:", error);
    return NextResponse.json({ error: "Failed to update category." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const admin = await getAuthenticatedAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id") || searchParams.get("slug");
    if (!id) {
      return NextResponse.json({ error: "Category ID is required." }, { status: 400 });
    }

    const deleted = await deleteCategoryRecord(id);
    if (!deleted) {
      return NextResponse.json({ error: "Category not found." }, { status: 404 });
    }

    await recordAuditLog({
      action: "CATEGORY_DELETED",
      entityType: "category",
      entityId: id,
      summary: `Removed category (${id})`,
      actor: admin.fullName || admin.email,
    }).catch(console.error);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Admin Categories DELETE Error:", error);
    return NextResponse.json({ error: "Failed to delete category." }, { status: 500 });
  }
}

