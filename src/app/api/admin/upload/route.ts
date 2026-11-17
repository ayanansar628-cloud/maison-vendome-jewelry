import fs from "fs";
import path from "path";
import crypto from "crypto";
import { NextResponse } from "next/server";
import { put as putBlob } from "@vercel/blob";
import { getAuthenticatedAdmin } from "@/lib/auth";
import {
  getUploadProductsDir,
  getBundledUploadProductsDir,
  getUploadVideosDir,
  getBundledUploadVideosDir,
  recordAuditLog,
} from "@/lib/db";

const MAX_IMAGE_SIZE = 15 * 1024 * 1024; // 15 MB
const MAX_VIDEO_SIZE = 100 * 1024 * 1024; // 100 MB

const ALLOWED_IMAGE_MIMES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/gif": "gif",
};

const ALLOWED_VIDEO_MIMES: Record<string, string> = {
  "video/mp4": "mp4",
  "video/webm": "webm",
  "video/quicktime": "mov",
  "video/x-m4v": "m4v",
  "video/ogg": "ogv",
};

function getExtensionFromFileName(name: string): string {
  const ext = path.extname(name).toLowerCase().replace(/^\./, "");
  return ext;
}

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
      return NextResponse.json({ error: "No media file uploaded." }, { status: 400 });
    }

    const imageDir = getUploadProductsDir();
    const bundledImageDir = getBundledUploadProductsDir();
    const videoDir = getUploadVideosDir();
    const bundledVideoDir = getBundledUploadVideosDir();

    await fs.promises.mkdir(imageDir, { recursive: true });
    await fs.promises.mkdir(videoDir, { recursive: true });
    await fs.promises.mkdir(bundledImageDir, { recursive: true }).catch(() => {});
    await fs.promises.mkdir(bundledVideoDir, { recursive: true }).catch(() => {});

    const uploaded: Array<{ url: string; fileName: string; size: number; isVideo: boolean }> = [];

    for (const file of candidates.slice(0, 10)) {
      const mime = (file.type || "").toLowerCase();
      const extFromName = getExtensionFromFileName(file.name);

      let isVideo = false;
      let ext = "";

      if (ALLOWED_VIDEO_MIMES[mime]) {
        isVideo = true;
        ext = ALLOWED_VIDEO_MIMES[mime];
      } else if (ALLOWED_IMAGE_MIMES[mime]) {
        isVideo = false;
        ext = ALLOWED_IMAGE_MIMES[mime];
      } else if (["mp4", "webm", "mov", "m4v"].includes(extFromName)) {
        isVideo = true;
        ext = extFromName;
      } else if (["jpg", "jpeg", "png", "webp", "avif"].includes(extFromName)) {
        isVideo = false;
        ext = extFromName === "jpeg" ? "jpg" : extFromName;
      } else {
        return NextResponse.json(
          {
            error: `Unsupported file type (${mime || extFromName || "unknown"}). Allowed formats: MP4, WebM, MOV, JPG, PNG, WebP.`,
          },
          { status: 400 }
        );
      }

      const maxSize = isVideo ? MAX_VIDEO_SIZE : MAX_IMAGE_SIZE;
      if (file.size > maxSize) {
        return NextResponse.json(
          {
            error: `File "${file.name}" exceeds the ${isVideo ? "100 MB" : "15 MB"} upload limit.`,
          },
          { status: 400 }
        );
      }

      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      const prefix = isVideo ? "review-vid" : "prod";
      const uniqueName = `${prefix}-${Date.now()}-${crypto.randomBytes(4).toString("hex")}.${ext}`;

      let publicUrl = "";
      if (process.env.BLOB_READ_WRITE_TOKEN) {
        try {
          const blob = await putBlob(`uploads/${uniqueName}`, buffer, {
            access: "public",
            contentType: mime || (isVideo ? "video/mp4" : "image/jpeg"),
          });
          publicUrl = blob.url;
        } catch (blobErr) {
          console.warn("Vercel Blob upload warning, falling back to local storage:", blobErr);
        }
      }

      if (isVideo) {
        await fs.promises.writeFile(path.join(videoDir, uniqueName), buffer).catch(() => {});
        await fs.promises.writeFile(path.join(bundledVideoDir, uniqueName), buffer).catch(() => {});

        // If public/videos exists, copy as well for static serving convenience
        const publicVideosDir = path.join(process.cwd(), "public", "videos");
        if (fs.existsSync(publicVideosDir)) {
          await fs.promises.writeFile(path.join(publicVideosDir, uniqueName), buffer).catch(() => {});
        }

        uploaded.push({
          url: publicUrl || `/api/uploads/videos/${uniqueName}`,
          fileName: uniqueName,
          size: file.size,
          isVideo: true,
        });
      } else {
        await fs.promises.writeFile(path.join(imageDir, uniqueName), buffer).catch(() => {});
        await fs.promises.writeFile(path.join(bundledImageDir, uniqueName), buffer).catch(() => {});

        uploaded.push({
          url: publicUrl || `/api/uploads/products/${uniqueName}`,
          fileName: uniqueName,
          size: file.size,
          isVideo: false,
        });
      }
    }

    await recordAuditLog({
      action: "MEDIA_UPLOADED",
      entityType: "product",
      summary: `Uploaded ${uploaded.length} media file(s)`,
      actor: admin.fullName || admin.email,
      details: uploaded.map((u) => u.fileName).join(", "),
    }).catch(console.error);

    return NextResponse.json({
      success: true,
      urls: uploaded.map((u) => u.url),
      files: uploaded,
    });
  } catch (error) {
    console.error("Admin Media Upload Error:", error);
    return NextResponse.json({ error: "Failed to upload media file." }, { status: 500 });
  }
}
