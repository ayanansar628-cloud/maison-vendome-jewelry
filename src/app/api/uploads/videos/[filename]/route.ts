import fs from "fs";
import path from "path";
import { NextResponse } from "next/server";
import { getBundledUploadVideosDir, getUploadVideosDir } from "@/lib/db";

const MIME_MAP: Record<string, string> = {
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".mov": "video/quicktime",
  ".m4v": "video/mp4",
  ".ogv": "video/ogg",
};

export async function GET(
  request: Request,
  context: { params: Promise<{ filename: string }> }
) {
  try {
    const { filename } = await context.params;
    const safeName = path.basename(filename);
    if (!/^[a-zA-Z0-9._-]+$/.test(safeName)) {
      return NextResponse.json({ error: "Invalid filename." }, { status: 400 });
    }

    const runtimePath = path.join(getUploadVideosDir(), safeName);
    const bundledPath = path.join(getBundledUploadVideosDir(), safeName);
    const publicPath = path.join(process.cwd(), "public", "videos", safeName);

    let filePath = "";
    if (fs.existsSync(/*turbopackIgnore: true*/ runtimePath)) {
      filePath = runtimePath;
    } else if (fs.existsSync(/*turbopackIgnore: true*/ bundledPath)) {
      filePath = bundledPath;
    } else if (fs.existsSync(/*turbopackIgnore: true*/ publicPath)) {
      filePath = publicPath;
    }

    if (!filePath || !fs.existsSync(/*turbopackIgnore: true*/ filePath)) {
      return NextResponse.json({ error: "Video not found." }, { status: 404 });
    }

    const stat = await fs.promises.stat(/*turbopackIgnore: true*/ filePath);
    const fileSize = stat.size;
    const ext = path.extname(safeName).toLowerCase();
    const contentType = MIME_MAP[ext] || "video/mp4";

    const rangeHeader = request.headers.get("range");

    if (rangeHeader) {
      const parts = rangeHeader.replace(/bytes=/, "").split("-");
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;

      if (start >= fileSize || end >= fileSize) {
        return new NextResponse(null, {
          status: 416,
          headers: {
            "Content-Range": `bytes */${fileSize}`,
          },
        });
      }

      const chunksize = end - start + 1;
      const fileStream = fs.createReadStream(/*turbopackIgnore: true*/ filePath, { start, end });

      const stream = new ReadableStream({
        start(controller) {
          fileStream.on("data", (chunk) => controller.enqueue(chunk));
          fileStream.on("end", () => controller.close());
          fileStream.on("error", (err) => controller.error(err));
        },
      });

      return new NextResponse(stream as any, {
        status: 206,
        headers: {
          "Content-Range": `bytes ${start}-${end}/${fileSize}`,
          "Accept-Ranges": "bytes",
          "Content-Length": String(chunksize),
          "Content-Type": contentType,
          "Cache-Control": "public, max-age=31536000, immutable",
        },
      });
    }

    const buffer = await fs.promises.readFile(/*turbopackIgnore: true*/ filePath);
    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Length": String(fileSize),
        "Content-Type": contentType,
        "Accept-Ranges": "bytes",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch (error) {
    console.error("Serve Uploaded Video Error:", error);
    return NextResponse.json({ error: "Failed to read video." }, { status: 500 });
  }
}
