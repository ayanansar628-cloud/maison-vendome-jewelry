import fs from "fs";
import path from "path";
import { NextResponse } from "next/server";
import { getBundledUploadProductsDir, getUploadProductsDir } from "@/lib/db";

const MIME_MAP: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".gif": "image/gif",
};

export async function GET(
  _request: Request,
  context: { params: Promise<{ filename: string }> }
) {
  try {
    const { filename } = await context.params;
    const safeName = path.basename(filename);
    if (!/^[a-zA-Z0-9._-]+$/.test(safeName)) {
      return NextResponse.json({ error: "Invalid filename." }, { status: 400 });
    }

    const runtimePath = path.join(getUploadProductsDir(), safeName);
    const bundledPath = path.join(getBundledUploadProductsDir(), safeName);
    const filePath = fs.existsSync(runtimePath) ? runtimePath : bundledPath;
    if (!fs.existsSync(filePath)) {
      return NextResponse.json({ error: "Image not found." }, { status: 404 });
    }

    const ext = path.extname(safeName).toLowerCase();
    const contentType = MIME_MAP[ext] || "application/octet-stream";
    const buffer = await fs.promises.readFile(filePath);

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch (error) {
    console.error("Serve Uploaded Product Image Error:", error);
    return NextResponse.json({ error: "Failed to read image." }, { status: 500 });
  }
}

