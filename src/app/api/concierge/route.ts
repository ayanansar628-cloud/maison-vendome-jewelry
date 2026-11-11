import { NextResponse } from "next/server";
import { createConciergeRequest } from "@/lib/db";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      name,
      email,
      phone,
      city,
      interest,
      preferredDate,
      notes,
    } = body;

    if (!name || String(name).trim().length < 2) {
      return NextResponse.json(
        { error: "Please enter your full name." },
        { status: 400 }
      );
    }

    if (!email || !EMAIL_REGEX.test(String(email).trim())) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const phoneDigits = String(phone || "").replace(/\D/g, "");
    if (phoneDigits.length < 7 || phoneDigits.length > 15) {
      return NextResponse.json(
        { error: "Please enter a valid contact telephone number." },
        { status: 400 }
      );
    }

    if (!city || String(city).trim().length < 2) {
      return NextResponse.json(
        { error: "Please enter your preferred salon city." },
        { status: 400 }
      );
    }

    const saved = await createConciergeRequest({
      name: String(name),
      email: String(email),
      phone: String(phone),
      city: String(city),
      interest: interest ? String(interest) : "Bespoke High Jewellery Consultation",
      preferredDate: preferredDate ? String(preferredDate) : undefined,
      notes: notes ? String(notes) : undefined,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Your private salon request has been registered with our Concierge.",
        request: saved,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Concierge Request POST Error:", error);
    return NextResponse.json(
      { error: "Unable to submit your private consultation request." },
      { status: 500 }
    );
  }
}

