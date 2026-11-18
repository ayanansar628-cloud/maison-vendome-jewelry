import { NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/auth";
import { Review } from "@/data/reviews";
import {
  getAllReviews,
  addReviewToDb,
  updateReviewStatusInDb,
  deleteReviewFromDb,
} from "@/lib/db";

export async function GET() {
  try {
    const admin = await getAuthenticatedAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 403 });
    }

    const reviews = await getAllReviews();
    return NextResponse.json({ reviews });
  } catch (error) {
    console.error("Admin Reviews GET Error:", error);
    return NextResponse.json({ error: "Failed to fetch reviews." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const admin = await getAuthenticatedAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 403 });
    }

    const body = await request.json();
    const {
      author,
      location = "Paris, France",
      rating = 5,
      title,
      comment,
      productName,
      productSlug,
      videoSrc,
      posterSrc,
      videoUrl,
      posterUrl,
      verified = true,
      status = "approved",
    } = body;

    const resolvedVideoSrc = videoSrc || videoUrl;
    const resolvedPosterSrc = posterSrc || posterUrl;

    if (!author || typeof author !== "string" || !author.trim()) {
      return NextResponse.json({ error: "Author name is required." }, { status: 400 });
    }
    if (!comment || typeof comment !== "string" || !comment.trim()) {
      return NextResponse.json({ error: "Review text/comment is required." }, { status: 400 });
    }

    const newReview: Review = {
      id: `rev-${Date.now()}`,
      author: author.trim(),
      location: String(location).trim() || "Place Vendôme Client",
      verified: Boolean(verified),
      rating: Math.max(1, Math.min(5, Number(rating) || 5)),
      date: new Date().toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      }),
      title: String(title || "Exceptional Haute Joaillerie Creation").trim(),
      comment: comment.trim(),
      productName: String(productName || "Haute Joaillerie").trim(),
      productSlug: String(productSlug || "all").trim(),
      videoSrc: resolvedVideoSrc ? String(resolvedVideoSrc).trim() : undefined,
      posterSrc: resolvedPosterSrc ? String(resolvedPosterSrc).trim() : undefined,
      helpfulCount: Math.floor(Math.random() * 20) + 5,
      status: status === "pending" ? "pending" : "approved",
    };

    await addReviewToDb(newReview);

    return NextResponse.json({ success: true, review: newReview }, { status: 201 });
  } catch (error) {
    console.error("Admin Reviews POST Error:", error);
    return NextResponse.json({ error: "Failed to create review." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const admin = await getAuthenticatedAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 403 });
    }

    const body = await request.json();
    const { id, status } = body;

    if (!id || (status !== "approved" && status !== "pending")) {
      return NextResponse.json(
        { error: "Valid review ID and status ('approved' or 'pending') required." },
        { status: 400 }
      );
    }

    const updated = await updateReviewStatusInDb(id, status);
    if (!updated) {
      return NextResponse.json({ error: "Review not found." }, { status: 404 });
    }

    return NextResponse.json({ success: true, review: updated });
  } catch (error) {
    console.error("Admin Reviews PATCH Error:", error);
    return NextResponse.json({ error: "Failed to update review." }, { status: 500 });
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
        // Ignore empty body
      }
    }

    if (!id) {
      return NextResponse.json({ error: "Review ID is required." }, { status: 400 });
    }

    const deleted = await deleteReviewFromDb(id);
    if (!deleted) {
      return NextResponse.json({ error: "Review not found." }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Admin Reviews DELETE Error:", error);
    return NextResponse.json({ error: "Failed to delete review." }, { status: 500 });
  }
}

