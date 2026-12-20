import { NextResponse } from "next/server";
import {
  getEffectiveCatalogProducts,
  validateDiscountCode,
  findCustomerByEmail,
  verifyPassword,
  syncDbFromBlob,
} from "@/lib/db";
import { getAuthenticatedCustomer } from "@/lib/auth";
import {
  createRazorpayOrderApi,
  getRazorpayConfig,
  isRazorpayConfigured,
  usdToINR,
  DELIVERY_FEE_INR,
  MIN_ORDER_VALUE_INR,
  PARTIAL_COD_ADVANCE_INR,
} from "@/lib/razorpay-server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  if (searchParams.get("check") === "1") {
    const { keyId } = getRazorpayConfig();
    return NextResponse.json({
      configured: isRazorpayConfigured(),
      keyId: keyId || null,
    });
  }
  return NextResponse.json({ configured: isRazorpayConfigured() });
}

export async function POST(request: Request) {
  try {
    if (!isRazorpayConfigured()) {
      return NextResponse.json(
        { error: "Razorpay payment gateway is temporarily unavailable. Please try Cash on Delivery." },
        { status: 503 }
      );
    }

    await syncDbFromBlob().catch(() => {});

    const body = await request.json();
    const {
      items,
      promoCode = "",
      paymentOption = "RAZORPAY",
      fullName = "",
      email = "",
      mobile = "",
      password = "",
      confirmPassword = "",
      pinCode = "",
      fullAddress = "",
      district = "",
      state = "",
    } = body;

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: "Your shopping bag is empty. Please add a product first." },
        { status: 400 }
      );
    }

    if (paymentOption !== "RAZORPAY" && paymentOption !== "PARTIAL_COD") {
      return NextResponse.json(
        { error: "Invalid online payment option selected." },
        { status: 400 }
      );
    }

    // Validate basic customer fields before opening Razorpay so payment never succeeds with invalid order data
    if (!String(fullName).trim() || String(fullName).trim().length < 2) {
      return NextResponse.json({ error: "Please enter your full name." }, { status: 400 });
    }
    const emailClean = String(email).trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailClean)) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }
    const mobileDigits = String(mobile).replace(/\D/g, "");
    if (!/^[6-9]\d{9}$/.test(mobileDigits)) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit Indian mobile number." },
        { status: 400 }
      );
    }
    const pinDigits = String(pinCode).replace(/\D/g, "");
    if (!/^[1-9]\d{5}$/.test(pinDigits)) {
      return NextResponse.json({ error: "Please enter a valid 6-digit Indian PIN code." }, { status: 400 });
    }
    if (String(fullAddress).trim().length < 5 || !String(district).trim() || !String(state).trim()) {
      return NextResponse.json(
        { error: "Please complete your full delivery address, district, and state." },
        { status: 400 }
      );
    }

    // Pre-check account authentication BEFORE charging customer!
    const authCustomer = await getAuthenticatedCustomer();
    if (!authCustomer || authCustomer.role === "admin") {
      const existingCustomer = await findCustomerByEmail(emailClean);
      if (existingCustomer) {
        if (!password) {
          return NextResponse.json(
            {
              error: "An account already exists with this email. Please enter your password to continue.",
              code: "EXISTING_ACCOUNT_REQUIRES_LOGIN",
            },
            { status: 409 }
          );
        }
        const ok = verifyPassword(
          String(password),
          existingCustomer.passwordHash,
          existingCustomer.passwordSalt
        );
        if (!ok) {
          return NextResponse.json(
            {
              error: "An account exists with this email, but the password entered was incorrect.",
              code: "INVALID_PASSWORD",
            },
            { status: 401 }
          );
        }
      } else {
        if (!password || String(password).length < 6) {
          return NextResponse.json(
            { error: "Please enter a password with at least 6 characters to create your account." },
            { status: 400 }
          );
        }
        if (String(password) !== String(confirmPassword)) {
          return NextResponse.json(
            { error: "Password and Confirm Password do not match." },
            { status: 400 }
          );
        }
      }
    }

    // Strict server-side canonical catalog pricing
    const effectiveCatalog = getEffectiveCatalogProducts();
    let serverSubtotalUSD = 0;
    const summaryParts: string[] = [];
    const verifiedLineItems: Array<{
      productId: string;
      slug: string;
      category?: string;
      subtotal: number;
    }> = [];

    for (const item of items) {
      const product = effectiveCatalog.find(
        (p) => p.id === item.productId || p.slug === item.slug
      );
      if (!product) {
        return NextResponse.json(
          { error: `Product "${item.name || item.productId}" is no longer available.` },
          { status: 400 }
        );
      }
      if (!product.inStock || product.availabilityStatus === "sold") {
        return NextResponse.json(
          { error: `"${product.name}" is currently out of stock.` },
          { status: 400 }
        );
      }
      const qty = Math.max(1, Math.min(20, Math.floor(Number(item.quantity) || 1)));
      if (typeof product.stockCount === "number" && qty > product.stockCount) {
        return NextResponse.json(
          { error: `Only ${product.stockCount} piece(s) of "${product.name}" remain available.` },
          { status: 400 }
        );
      }

      const lineTotalUSD = product.price * qty;
      serverSubtotalUSD += lineTotalUSD;
      verifiedLineItems.push({
        productId: product.id,
        slug: product.slug,
        category: product.category,
        subtotal: lineTotalUSD,
      });
      summaryParts.push(`${product.name} x${qty}`);
    }

    const subtotalINR = usdToINR(serverSubtotalUSD);
    if (subtotalINR < MIN_ORDER_VALUE_INR) {
      return NextResponse.json(
        {
          error: `Minimum order value is ₹${MIN_ORDER_VALUE_INR} (current bag total: ₹${subtotalINR}). Please add more items.`,
        },
        { status: 400 }
      );
    }

    let discountUSD = 0;
    let appliedPromo = "";
    if (typeof promoCode === "string" && promoCode.trim()) {
      const promoCheck = validateDiscountCode({
        code: promoCode,
        items: verifiedLineItems,
        subtotal: serverSubtotalUSD,
      });
      if (!promoCheck.valid) {
        return NextResponse.json(
          { error: promoCheck.message || "Invalid promo code." },
          { status: 400 }
        );
      }
      discountUSD = promoCheck.discountAmount;
      appliedPromo = promoCheck.coupon?.code || "";
    }

    const discountINR = usdToINR(discountUSD);
    const totalINR = Math.max(0, subtotalINR - discountINR) + DELIVERY_FEE_INR;
    const chargeINR =
      paymentOption === "PARTIAL_COD" ? PARTIAL_COD_ADVANCE_INR : totalINR;
    const balanceDueINR = Math.max(0, totalINR - chargeINR);

    const receipt = `BRUIN-${Date.now().toString(36).toUpperCase()}`;
    const itemSummary = summaryParts.join(", ").slice(0, 240);

    const rzpOrder = await createRazorpayOrderApi({
      amountINR: chargeINR,
      receipt,
      notes: {
        brand: "BRUIN",
        payment_mode: paymentOption === "PARTIAL_COD" ? "PARTIAL_COD_ADVANCE" : "FULL_PREPAID",
        items: itemSummary,
        total_inr: String(totalINR),
        charge_inr: String(chargeINR),
        balance_due_inr: String(balanceDueINR),
        promo_code: appliedPromo || "NONE",
        customer_name: String(fullName).trim().slice(0, 80),
        customer_email: emailClean.slice(0, 80),
        customer_mobile: mobileDigits,
        pincode: pinDigits,
      },
    });

    const { keyId } = getRazorpayConfig();

    return NextResponse.json({
      success: true,
      keyId,
      razorpayOrderId: rzpOrder.id,
      amount: rzpOrder.amount,
      currency: rzpOrder.currency,
      totalINR,
      chargeINR,
      balanceDueINR,
      description:
        paymentOption === "PARTIAL_COD"
          ? `Partial COD Advance (₹99) • ${itemSummary}`.slice(0, 250)
          : itemSummary || "BRUIN Order",
      prefill: {
        name: String(fullName).trim(),
        email: emailClean,
        contact: mobileDigits,
      },
    });
  } catch (error: any) {
    console.error("Razorpay create-order error:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to initiate Razorpay payment." },
      { status: 500 }
    );
  }
}
