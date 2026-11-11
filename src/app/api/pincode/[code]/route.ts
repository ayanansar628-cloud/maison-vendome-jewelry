import { NextResponse } from "next/server";

// In-memory cache for ultra-fast response times on repeated lookups
const pincodeCache = new Map<string, { district: string; state: string }>();

export async function GET(
  request: Request,
  context: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await context.params;
    const cleanPin = (code || "").trim().replace(/\D/g, "");

    // Validate 6 digits
    if (!cleanPin || cleanPin.length !== 6 || !/^[1-9]\d{5}$/.test(cleanPin)) {
      return NextResponse.json(
        { error: "Invalid Indian PIN code format. Must be 6 digits starting with 1-9." },
        { status: 400 }
      );
    }

    // Check memory cache
    if (pincodeCache.has(cleanPin)) {
      const cached = pincodeCache.get(cleanPin)!;
      return NextResponse.json({
        success: true,
        district: cached.district,
        state: cached.state,
        cached: true,
      });
    }

    // Call reliable Indian Postal PIN Code API with 4s timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);

    const res = await fetch(`https://api.postalpincode.in/pincode/${cleanPin}`, {
      signal: controller.signal,
      headers: { "User-Agent": "MaisonVendome/1.0" },
    });
    clearTimeout(timeoutId);

    if (!res.ok) {
      return NextResponse.json(
        { error: "PIN code lookup service temporarily unavailable." },
        { status: 502 }
      );
    }

    const data = await res.json();

    if (
      Array.isArray(data) &&
      data[0] &&
      data[0].Status === "Success" &&
      Array.isArray(data[0].PostOffice) &&
      data[0].PostOffice.length > 0
    ) {
      const po = data[0].PostOffice[0];
      const district = po.District || "";
      const state = po.State || "";

      if (district && state) {
        pincodeCache.set(cleanPin, { district, state });
        return NextResponse.json({
          success: true,
          district,
          state,
          postOfficeCount: data[0].PostOffice.length,
        });
      }
    }

    return NextResponse.json(
      { error: "No postal records found for this 6-digit PIN code." },
      { status: 404 }
    );
  } catch (error: any) {
    if (error.name === "AbortError") {
      return NextResponse.json(
        { error: "Postal lookup timed out. Please enter District and State manually." },
        { status: 504 }
      );
    }
    console.error("PIN code lookup error:", error);
    return NextResponse.json(
      { error: "Failed to fetch PIN code data." },
      { status: 500 }
    );
  }
}

