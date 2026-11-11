import fs from "fs";
import path from "path";
import crypto from "crypto";
import { NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/auth";
import { recordAuditLog } from "@/lib/db";

const UPLOAD_DIR = path.join(process.cwd(), "data", "uploads", "products");
const MAX_FILE_SIZE = 8 * 1024 * 1024; // 8 MB

const ALLOWED_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/gif": "gif",
};

export async function POST(request: Request) {
  try {
    const admin = await getAuthenticatedAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 403 });
    }

    const formData = await request.formData();
    const files = formData.getAll("files");
    const singleFile = formData.get("file");
    const candidates = [...files, ...(singleFile ? [singleFile] : [])].filter(
      (f): f is File => f instanceof File && f.size > 0
    );

    if (candidates.length === 0) {
      return NextResponse.json({ error: "No image file uploaded." }, { status: 400 });
    }

    await fs.promises.mkdir(UPLOAD_DIR, { recursive: true });
    const uploaded: Array<{ url: string; fileName: string; size: number }> = [];

    for (const file of candidates.slice(0, 8)) {
      const ext = ALLOWED_EXT[file.type.toLowerCase()];
      if (!ext) {
        return NextResponse.json(
          { error: `Unsupported image type (${file.type || "unknown"}). Allowed: JPG, PNG, WebP, AVIF, GIF.` },
          { status: 400 }
        );
      }

      if (file.size > MAX_FILE_SIZE) {
        return NextResponse.json(
          { error: `Image "${file.name}" exceeds 8 MB maximum upload size.` },
          { status: 400 }
        );
      }

      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      const uniqueName = `prod-${Date.now()}-${crypto.randomBytes(4).toString("hex")}.${ext}`;
      await fs.promises.writeFile(path.join(UPLOAD_DIR, uniqueName), buffer);

      uploaded.push({
        url: `/api/uploads/products/${uniqueName}`,
        fileName: uniqueName,
        size: file.size,
      });
    }

    await recordAuditLog({
      action: "PRODUCT_IMAGE_UPLOADED",
      entityType: "product",
      summary: `Uploaded ${uploaded.length} product image(s)`,
      actor: admin.fullName || admin.email,
      details: uploaded.map((u) => u.fileName).join(", "),
    }).catch(console.error);

    return NextResponse.json({
      success: true,
      urls: uploaded.map((u) => u.url),
      files: uploaded,
    });
  } catch (error) {
    console.error("Admin Image Upload Error:", error);
    return NextResponse.json({ error: "Failed to upload product image." }, { status: 500 });
  }
}

