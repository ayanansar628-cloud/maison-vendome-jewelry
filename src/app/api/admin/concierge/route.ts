import { NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/auth";
import {
  getAllConciergeRequests,
  updateConciergeRequest,
  deleteConciergeRequest,
  ConciergeStatus,
} from "@/lib/db";

const VALID_CONCIERGE_STATUSES: ConciergeStatus[] = [
  "NEW",
  "CONTACTED",
  "SCHEDULED",
  "COMPLETED",
  "ARCHIVED",
];

export async function GET() {
  try {
    const admin = await getAuthenticatedAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 403 });
    }

    const requests = await getAllConciergeRequests();
    return NextResponse.json({ requests });
  } catch (error) {
    console.error("Admin Concierge GET Error:", error);
    return NextResponse.json({ error: "Failed to load VIP concierge requests." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const admin = await getAuthenticatedAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 403 });
    }

    const body = await request.json();
    const { id, status, notes } = body;

    if (!id) {
      return NextResponse.json({ error: "Request ID is required." }, { status: 400 });
    }

    const updates: Partial<{ status: ConciergeStatus; notes: string }> = {};
    if (status !== undefined) {
      if (!VALID_CONCIERGE_STATUSES.includes(status)) {
        return NextResponse.json({ error: "Invalid concierge status." }, { status: 400 });
      }
      updates.status = status;
    }

    if (notes !== undefined) {
      updates.notes = String(notes).trim();
    }

    const updated = await updateConciergeRequest(id, updates);
    if (!updated) {
      return NextResponse.json({ error: "Concierge inquiry not found." }, { status: 404 });
    }

    return NextResponse.json({ success: true, request: updated });
  } catch (error) {
    console.error("Admin Concierge PATCH Error:", error);
    return NextResponse.json({ error: "Failed to update concierge inquiry." }, { status: 500 });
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
      return NextResponse.json({ error: "Request ID is required." }, { status: 400 });
    }

    const deleted = await deleteConciergeRequest(id);
    if (!deleted) {
      return NextResponse.json({ error: "Concierge inquiry not found." }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Admin Concierge DELETE Error:", error);
    return NextResponse.json({ error: "Failed to delete concierge inquiry." }, { status: 500 });
  }
}

