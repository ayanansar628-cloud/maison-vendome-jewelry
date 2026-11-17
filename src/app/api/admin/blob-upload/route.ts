import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/auth";

export async function POST(request: Request): Promise<NextResponse> {
  const body = (await request.json()) as HandleUploadBody;

  try {
    const jsonResponse = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => {
        const admin = await getAuthenticatedAdmin();
        if (!admin) {
          throw new Error("Unauthorized: Only administrators can upload media.");
        }

        return {
          allowedContentTypes: [
            "video/mp4",
            "video/webm",
            "video/quicktime",
            "video/x-m4v",
            "video/ogg",
            "image/jpeg",
            "image/jpg",
            "image/png",
            "image/webp",
            "image/avif",
            "image/gif",
          ],
          maximumSizeInBytes: 500 * 1024 * 1024, // 500 MB limit (bypasses 4.5 MB Vercel Serverless limit)
          tokenPayload: JSON.stringify({
            adminId: admin.id,
            adminEmail: admin.email,
            pathname,
          }),
        };
      },
      onUploadCompleted: async ({ blob }) => {
        console.log("Blob client upload completed successfully:", blob.url);
      },
    });

    return NextResponse.json(jsonResponse);
  } catch (error: any) {
    console.error("Vercel Blob handleUpload error:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to generate upload token." },
      { status: 400 }
    );
  }
}
