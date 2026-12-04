import { NextResponse } from "next/server";
import { Review, getReviewsStats } from "@/data/reviews";
import { getAllReviews, addReviewToDb } from "@/lib/db";
import { getAuthenticatedCustomer } from "@/lib/auth";

export async function GET() {
  try {
    const reviews = await getAllReviews();
    const stats = getReviewsStats(reviews);
    return NextResponse.json({
      reviews,
      stats,
    });
  } catch (error) {
    console.error("Reviews GET error:", error);
    return NextResponse.json({ error: "Failed to load reviews." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const customer = await getAuthenticatedCustomer();
    if (!customer || customer.role === "admin") {
      return NextResponse.json(
        { error: "Please log in to your customer account to submit a review." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const {
      author,
      location = "Verified Buyer",
      rating,
      title,
      comment,
      productName = "BRUIN Creation",
      productSlug = "bruin-creation",
      image,
    } = body;

    const finalAuthor = (customer.fullName || author || "").trim();

    // Validation
    if (!finalAuthor || finalAuthor.length < 2) {
      return NextResponse.json(
        { error: "Please provide a valid client name." },
        { status: 400 }
      );
    }

    if (!rating || typeof rating !== "number" || rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: "Rating must be between 1 and 5 stars." },
        { status: 400 }
      );
    }

    if (!title || typeof title !== "string" || title.trim().length < 3) {
      return NextResponse.json(
        { error: "Please provide an appraisal headline." },
        { status: 400 }
      );
    }

    if (!comment || typeof comment !== "string" || comment.trim().length < 10) {
      return NextResponse.json(
        { error: "Appraisal commentary must be at least 10 characters." },
        { status: 400 }
      );
    }

    const newReview: Review = {
      id: `rev-${Date.now()}`,
      author: finalAuthor,
      location: location.trim() || "Private Client",
      verified: true,
      rating: Math.round(rating),
      date: new Date().toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      }),
      title: title.trim(),
      comment: comment.trim(),
      productName: productName.trim(),
      productSlug: productSlug.trim(),
      image: image || undefined,
      helpfulCount: 0,
      // Status marked approved so verified appraisals are visible immediately
      status: "approved",
    };

    await addReviewToDb(newReview);

    return NextResponse.json({
      success: true,
      message:
        "Your appraisal has been received with gratitude and submitted for BRUIN curator review.",
      review: newReview,
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to process appraisal submission." },
      { status: 500 }
    );
  }
}

