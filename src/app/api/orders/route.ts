import { NextResponse } from "next/server";
import {
  getEffectiveCatalogProducts,
  validateDiscountCode,
  incrementDiscountUsage,
  upsertProductOverride,
  getStoreSettings,
  findCustomerByEmail,
  createCustomer,
  verifyPassword,
  createOrder,
  saveOrUpdateAddress,
  getOrdersByCustomerId,
  getOrderById,
  readDb,
  syncDbFromBlob,
  OrderItem,
  Customer,
} from "@/lib/db";
import { getAuthenticatedCustomer, signSessionToken, attachSessionCookie } from "@/lib/auth";
import { sendEmailNotification } from "@/lib/email";
import {
  verifyRazorpaySignature,
  fetchRazorpayPayment,
  usdToINR,
  DELIVERY_FEE_INR,
  DELIVERY_FEE_USD,
  MIN_ORDER_VALUE_INR,
  PARTIAL_COD_ADVANCE_INR,
} from "@/lib/razorpay-server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      items,
      fullName,
      email,
      mobile,
      password,
      confirmPassword,
      fullAddress,
      district,
      state,
      pinCode,
      giftWrap = true,
      giftMessage = "",
      promoCode = "",
      paymentMethod = "COD",
      razorpayOrderId = "",
      razorpayPaymentId = "",
      razorpaySignature = "",
    } = body;

    const normalizedPaymentMethod: "COD" | "RAZORPAY" | "PARTIAL_COD" =
      paymentMethod === "RAZORPAY"
        ? "RAZORPAY"
        : paymentMethod === "PARTIAL_COD"
        ? "PARTIAL_COD"
        : "COD";

    // 1. Validate Items & Cart Presence
    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: "Your shopping bag is empty. Please select a jewellery piece." },
        { status: 400 }
      );
    }

    const settings = getStoreSettings();
    if (normalizedPaymentMethod === "COD" && !settings.codEnabled) {
      return NextResponse.json(
        { error: "Cash on Delivery checkout is currently disabled in store settings." },
        { status: 400 }
      );
    }

    // 2. SERVER-SIDE PRICE CALCULATION & INTEGRITY CHECK
    // Never trust client prices! Fetch canonical records from PRODUCTS data.
    const validatedItems: OrderItem[] = [];
    let serverSubtotal = 0;

    const effectiveCatalog = getEffectiveCatalogProducts();
    const stockUpdates: Array<{ productId: string; nextStock: number }> = [];

    for (const item of items) {
      const canonicalProduct = effectiveCatalog.find(
        (p) => p.id === item.productId || p.slug === item.slug
      );

      if (!canonicalProduct) {
        return NextResponse.json(
          { error: `Creation "${item.name || item.productId}" is no longer available in the vault.` },
          { status: 400 }
        );
      }

      if (!canonicalProduct.inStock || canonicalProduct.availabilityStatus === "sold") {
        const msg =
          canonicalProduct.availabilityStatus === "sold"
            ? `"${canonicalProduct.name}" is marked as Sold in the vault.`
            : `"${canonicalProduct.name}" is currently out of stock in the vault.`;
        return NextResponse.json({ error: msg }, { status: 400 });
      }

      const qty = Math.max(1, Math.min(20, Math.floor(Number(item.quantity) || 1)));
      if (
        typeof canonicalProduct.stockCount === "number" &&
        qty > canonicalProduct.stockCount
      ) {
        return NextResponse.json(
          {
            error: `Only ${canonicalProduct.stockCount} piece(s) of "${canonicalProduct.name}" remain available.`,
          },
          { status: 400 }
        );
      }

      if (typeof canonicalProduct.stockCount === "number") {
        stockUpdates.push({
          productId: canonicalProduct.id,
          nextStock: Math.max(0, canonicalProduct.stockCount - qty),
        });
      }

      const verifiedPrice = canonicalProduct.price; // Strict server-side price (including admin overrides)
      const itemSubtotal = verifiedPrice * qty;

      validatedItems.push({
        productId: canonicalProduct.id,
        slug: canonicalProduct.slug,
        name: canonicalProduct.name,
        image: canonicalProduct.primaryImage,
        price: verifiedPrice,
        quantity: qty,
        selectedSize: item.selectedSize || undefined,
        selectedMetal: item.selectedMetal || canonicalProduct.metal,
        subtotal: itemSubtotal,
      });

      serverSubtotal += itemSubtotal;
    }

    // Enforce Minimum Order Value ₹199
    const serverSubtotalINR = usdToINR(serverSubtotal);
    if (serverSubtotalINR < MIN_ORDER_VALUE_INR) {
      return NextResponse.json(
        {
          error: `Minimum order value is ₹${MIN_ORDER_VALUE_INR} (current bag total: ₹${serverSubtotalINR}). Please add more items to proceed.`,
        },
        { status: 400 }
      );
    }

    let serverDiscount = 0;
    let appliedPromoCode: string | undefined = undefined;

    if (typeof promoCode === "string" && promoCode.trim()) {
      const promoCheck = validateDiscountCode({
        code: promoCode,
        items: validatedItems.map((vi) => ({
          productId: vi.productId,
          slug: vi.slug,
          category: effectiveCatalog.find((ep) => ep.id === vi.productId)?.category,
          subtotal: vi.subtotal,
        })),
        subtotal: serverSubtotal,
      });

      if (!promoCheck.valid) {
        return NextResponse.json(
          { error: promoCheck.message || "Invalid privilege code." },
          { status: 400 }
        );
      }

      serverDiscount = promoCheck.discountAmount;
      appliedPromoCode = promoCheck.coupon?.code;
    }

    const serverDiscountINR = usdToINR(serverDiscount);
    const serverTotalINR = Math.max(0, serverSubtotalINR - serverDiscountINR) + DELIVERY_FEE_INR;
    const serverTotal = Math.max(0, serverSubtotal - serverDiscount) + DELIVERY_FEE_USD; // ₹99 delivery charge

    // 2B. VERIFY RAZORPAY PAYMENT SIGNATURE & AMOUNT FOR ONLINE / PARTIAL COD
    let resolvedPaymentStatus: "PENDING" | "PARTIAL" | "PAID" = "PENDING";
    let amountPaidINR = 0;
    let balanceDueINR = serverTotalINR;

    if (normalizedPaymentMethod === "RAZORPAY" || normalizedPaymentMethod === "PARTIAL_COD") {
      if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
        return NextResponse.json(
          { error: "Missing Razorpay payment verification details." },
          { status: 400 }
        );
      }

      const validSig = verifyRazorpaySignature({
        orderId: String(razorpayOrderId),
        paymentId: String(razorpayPaymentId),
        signature: String(razorpaySignature),
      });

      if (!validSig) {
        return NextResponse.json(
          { error: "Payment signature verification failed. Please contact support with your payment ID." },
          { status: 400 }
        );
      }

      // Idempotency guard: if this Razorpay order was already saved, return it directly
      const existingOrder = (readDb().orders || []).find(
        (o) => o.razorpayOrderId && o.razorpayOrderId === String(razorpayOrderId)
      );
      if (existingOrder) {
        return NextResponse.json({
          success: true,
          message: "Order already confirmed.",
          order: existingOrder,
        });
      }

      const expectedChargeINR =
        normalizedPaymentMethod === "PARTIAL_COD" ? PARTIAL_COD_ADVANCE_INR : serverTotalINR;
      const expectedPaise = Math.round(expectedChargeINR * 100);

      // Cross-verify paid amount & order ID directly with Razorpay
      const rzpPayment = await fetchRazorpayPayment(String(razorpayPaymentId));
      if (rzpPayment) {
        if (rzpPayment.order_id !== String(razorpayOrderId)) {
          return NextResponse.json(
            { error: "Razorpay payment does not match this order." },
            { status: 400 }
          );
        }
        if (rzpPayment.currency !== "INR" || rzpPayment.amount < expectedPaise) {
          return NextResponse.json(
            { error: "Razorpay payment amount does not match the order total." },
            { status: 400 }
          );
        }
      }

      if (normalizedPaymentMethod === "RAZORPAY") {
        resolvedPaymentStatus = "PAID";
        amountPaidINR = expectedChargeINR;
        balanceDueINR = 0;
      } else {
        resolvedPaymentStatus = "PARTIAL";
        amountPaidINR = expectedChargeINR;
        balanceDueINR = Math.max(0, serverTotalINR - expectedChargeINR);
      }
    }

    // 3. VALIDATE CUSTOMER DETAILS
    if (!fullName || typeof fullName !== "string" || fullName.trim().length < 2) {
      return NextResponse.json({ error: "Please enter your legal full name." }, { status: 400 });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || typeof email !== "string" || !emailRegex.test(email.trim())) {
      return NextResponse.json({ error: "Please provide a valid email address." }, { status: 400 });
    }

    // Indian 10-digit mobile number validation (must start with 6, 7, 8, or 9)
    const mobileDigits = (mobile || "").toString().replace(/\D/g, "");
    if (!mobileDigits || mobileDigits.length !== 10 || !/^[6-9]\d{9}$/.test(mobileDigits)) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit Indian mobile number." },
        { status: 400 }
      );
    }

    // 4. VALIDATE DELIVERY ADDRESS
    if (!fullAddress || typeof fullAddress !== "string" || fullAddress.trim().length < 5) {
      return NextResponse.json(
        { error: "Please provide your complete street address and apartment/suite number." },
        { status: 400 }
      );
    }

    if (!district || typeof district !== "string" || district.trim().length < 2) {
      return NextResponse.json({ error: "District is required." }, { status: 400 });
    }

    if (!state || typeof state !== "string" || state.trim().length < 2) {
      return NextResponse.json({ error: "State is required." }, { status: 400 });
    }

    // Indian 6-digit PIN code validation (cannot start with 0)
    const pinDigits = (pinCode || "").toString().replace(/\D/g, "");
    if (!pinDigits || pinDigits.length !== 6 || !/^[1-9]\d{5}$/.test(pinDigits)) {
      return NextResponse.json(
        { error: "Please enter a valid 6-digit Indian PIN code." },
        { status: 400 }
      );
    }

    // 5. AUTHENTICATION & ACCOUNT REGISTRATION
    let currentCustomer: Customer | null = await getAuthenticatedCustomer();
    let sessionTokenToAttach: string | null = null;

    if (!currentCustomer) {
      // Customer is not logged in: check if account exists
      const existingCustomer = await findCustomerByEmail(email);

      if (existingCustomer) {
        // Account exists with this email. Check if password was provided to authenticate
        if (!password) {
          return NextResponse.json(
            {
              error: "An account already exists with this email. Please enter your password to authenticate.",
              code: "EXISTING_ACCOUNT_REQUIRES_LOGIN",
            },
            { status: 409 }
          );
        }

        const isMatch = verifyPassword(
          password,
          existingCustomer.passwordHash,
          existingCustomer.passwordSalt
        );

        if (!isMatch) {
          return NextResponse.json(
            {
              error: "An account exists with this email, but the password entered was incorrect.",
              code: "INVALID_PASSWORD",
            },
            { status: 401 }
          );
        }

        currentCustomer = existingCustomer;
        sessionTokenToAttach = signSessionToken({
          customerId: existingCustomer.id,
          email: existingCustomer.email,
          role: existingCustomer.role,
        });
      } else {
        // Create new account
        if (!password || password.length < 6) {
          return NextResponse.json(
            { error: "Please enter a password with at least 6 characters to create your account." },
            { status: 400 }
          );
        }

        if (password !== confirmPassword) {
          return NextResponse.json(
            { error: "Password and Confirm Password do not match." },
            { status: 400 }
          );
        }

        currentCustomer = await createCustomer({
          fullName: fullName.trim(),
          email: email.trim().toLowerCase(),
          mobile: mobileDigits,
          password,
        });

        sessionTokenToAttach = signSessionToken({
          customerId: currentCustomer.id,
          email: currentCustomer.email,
          role: currentCustomer.role,
        });

        // Send Welcome Email
        sendEmailNotification({
          to: currentCustomer.email,
          recipientName: currentCustomer.fullName,
          subject: "Welcome to BRUIN • Private Client Registration",
          template: "WELCOME",
          data: { customerId: currentCustomer.id },
        }).catch(console.error);
      }
    }

    // 6. SAVE CUSTOMER ADDRESS
    await saveOrUpdateAddress(currentCustomer.id, {
      fullName: fullName.trim(),
      mobile: mobileDigits,
      fullAddress: fullAddress.trim(),
      district: district.trim(),
      state: state.trim(),
      pinCode: pinDigits,
      isDefault: true,
    });

    // 7. CREATE ORDER (RAZORPAY / PARTIAL COD / COD)
    const now = new Date().toISOString();
    const timelineNote =
      normalizedPaymentMethod === "RAZORPAY"
        ? `Order confirmed — Paid ₹${amountPaidINR.toLocaleString("en-IN")} online via Razorpay (Payment ID: ${razorpayPaymentId}).`
        : normalizedPaymentMethod === "PARTIAL_COD"
        ? `Order confirmed — Partial COD advance ₹${amountPaidINR.toLocaleString("en-IN")} paid via Razorpay (Payment ID: ${razorpayPaymentId}). Balance ₹${balanceDueINR.toLocaleString("en-IN")} due on delivery.`
        : "Order placed successfully via Cash on Delivery.";

    const createdOrder = await createOrder({
      customerId: currentCustomer.id,
      customerName: fullName.trim(),
      customerEmail: currentCustomer.email,
      customerMobile: mobileDigits,
      items: validatedItems,
      subtotal: serverSubtotal,
      discount: serverDiscount > 0 ? serverDiscount : undefined,
      promoCode: appliedPromoCode,
      shipping: DELIVERY_FEE_USD,
      giftWrap: Boolean(giftWrap),
      giftMessage: giftMessage ? giftMessage.trim() : undefined,
      total: serverTotal,
      deliveryAddress: {
        fullName: fullName.trim(),
        mobile: mobileDigits,
        fullAddress: fullAddress.trim(),
        district: district.trim(),
        state: state.trim(),
        pinCode: pinDigits,
      },
      paymentMethod: normalizedPaymentMethod,
      paymentStatus: resolvedPaymentStatus,
      razorpayOrderId: razorpayOrderId ? String(razorpayOrderId) : undefined,
      razorpayPaymentId: razorpayPaymentId ? String(razorpayPaymentId) : undefined,
      amountPaidINR,
      balanceDueINR,
      orderStatus: normalizedPaymentMethod === "COD" ? "ORDER PLACED" : "CONFIRMED",
      statusTimeline: [
        {
          status: normalizedPaymentMethod === "COD" ? "ORDER PLACED" : "CONFIRMED",
          timestamp: now,
          note: timelineNote,
        },
      ],
    });

    if (appliedPromoCode) {
      await incrementDiscountUsage(appliedPromoCode).catch(console.error);
    }

    for (const su of stockUpdates) {
      await upsertProductOverride(su.productId, {
        stockCount: su.nextStock,
        inStock: su.nextStock > 0,
      }).catch(console.error);
    }

    // 8. DISPATCH ORDER CONFIRMATION EMAIL
    const paymentLabel =
      normalizedPaymentMethod === "RAZORPAY"
        ? "Paid Online (Razorpay)"
        : normalizedPaymentMethod === "PARTIAL_COD"
        ? `Partial COD (₹${amountPaidINR} Paid)`
        : "Cash on Delivery";

    sendEmailNotification({
      to: currentCustomer.email,
      recipientName: fullName.trim(),
      subject: `Order Confirmed: ${createdOrder.id} • ${paymentLabel}`,
      template: "ORDER_CONFIRMED",
      data: {
        orderId: createdOrder.id,
        total: createdOrder.total,
        fullAddress: createdOrder.deliveryAddress.fullAddress,
        district: createdOrder.deliveryAddress.district,
        state: createdOrder.deliveryAddress.state,
        pinCode: createdOrder.deliveryAddress.pinCode,
        mobile: createdOrder.deliveryAddress.mobile,
      },
    }).catch(console.error);

    const response = NextResponse.json({
      success: true,
      message:
        normalizedPaymentMethod === "RAZORPAY"
          ? "Payment verified and order confirmed."
          : normalizedPaymentMethod === "PARTIAL_COD"
          ? "Advance payment verified and Partial COD order confirmed."
          : "Your Cash on Delivery order has been placed.",
      order: createdOrder,
      customer: {
        id: currentCustomer.id,
        fullName: currentCustomer.fullName,
        email: currentCustomer.email,
        mobile: currentCustomer.mobile,
      },
    });

    if (sessionTokenToAttach) {
      attachSessionCookie(response, sessionTokenToAttach);
    }

    return response;
  } catch (error) {
    console.error("Order Creation Error:", error);
    return NextResponse.json({ error: "Failed to place order." }, { status: 500 });
  }
}

export async function GET(request: Request) {
  try {
    await syncDbFromBlob().catch(() => { });
    const { searchParams } = new URL(request.url);
    const orderId = searchParams.get("orderId");
    const email = searchParams.get("email");

    // 1. Order lookup by Order ID (used by /track-order, /order-success/[orderId])
    if (orderId && orderId.trim()) {
      const order = await getOrderById(orderId.trim());
      if (!order) {
        return NextResponse.json(
          { error: "No matching order found for this Order ID." },
          { status: 404 }
        );
      }

      // If email provided, verify it matches
      if (email && email.trim()) {
        if (order.customerEmail.toLowerCase() !== email.trim().toLowerCase()) {
          return NextResponse.json(
            { error: "Order ID and email address do not match." },
            { status: 404 }
          );
        }
      }

      // If authenticated as a different customer, prevent cross-tenant access
      const customer = await getAuthenticatedCustomer();
      if (customer && customer.role !== "admin" && order.customerId && order.customerId !== customer.id) {
        return NextResponse.json({ error: "Order not found." }, { status: 404 });
      }

      return NextResponse.json(
        { order },
        { headers: { "Cache-Control": "no-store, no-cache, must-revalidate" } }
      );
    }

    // 2. Authenticated customer order history lookup
    const customer = await getAuthenticatedCustomer();
    if (!customer) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const orders = await getOrdersByCustomerId(customer.id);
    return NextResponse.json(
      { orders },
      { headers: { "Cache-Control": "no-store, no-cache, must-revalidate" } }
    );
  } catch (error) {
    console.error("Fetch Orders Error:", error);
    return NextResponse.json({ error: "Failed to fetch orders." }, { status: 500 });
  }
}

