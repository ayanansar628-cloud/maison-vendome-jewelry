import crypto from "crypto";

export const USD_TO_INR = 86.5;
export const DELIVERY_FEE_INR = 99;
export const DELIVERY_FEE_USD = Number((DELIVERY_FEE_INR / USD_TO_INR).toFixed(4));
export const GIFT_WRAP_FEE_INR = 99;
export const GIFT_WRAP_FEE_USD = Number((GIFT_WRAP_FEE_INR / USD_TO_INR).toFixed(4));
export const MIN_ORDER_VALUE_INR = 199;
export const PARTIAL_COD_ADVANCE_INR = 99;

export type CheckoutPaymentOption = "RAZORPAY" | "PARTIAL_COD" | "COD";

export function getRazorpayConfig(): { keyId: string; keySecret: string } {
  const keyId = (
    process.env.RAZORPAY_KEY_ID ||
    process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ||
    ""
  ).trim();
  const keySecret = (process.env.RAZORPAY_KEY_SECRET || "").trim();
  return { keyId, keySecret };
}

export function isRazorpayConfigured(): boolean {
  const { keyId, keySecret } = getRazorpayConfig();
  return Boolean(keyId && keySecret);
}

export function usdToINR(usd: number): number {
  return Math.round(usd * USD_TO_INR);
}

export interface CreateRazorpayOrderParams {
  amountINR: number;
  receipt: string;
  notes?: Record<string, string>;
}

export interface RazorpayOrderResponse {
  id: string;
  entity: string;
  amount: number;
  amount_paid: number;
  amount_due: number;
  currency: string;
  receipt: string;
  status: string;
}

export async function createRazorpayOrderApi(
  params: CreateRazorpayOrderParams
): Promise<RazorpayOrderResponse> {
  const { keyId, keySecret } = getRazorpayConfig();
  if (!keyId || !keySecret) {
    throw new Error("Razorpay API credentials are not configured on the server.");
  }

  const amountPaise = Math.round(params.amountINR * 100);
  if (!Number.isFinite(amountPaise) || amountPaise < 100) {
    throw new Error("Payment amount must be at least ₹1.");
  }

  const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString("base64");

  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      Authorization: `Basic ${authHeader}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount: amountPaise,
      currency: "INR",
      receipt: params.receipt.slice(0, 40),
      notes: params.notes || {},
    }),
    signal: AbortSignal.timeout(8000),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    console.error("Razorpay create order failed:", res.status, errText);
    throw new Error("Unable to initialize Razorpay payment. Please try again.");
  }

  return (await res.json()) as RazorpayOrderResponse;
}

export function verifyRazorpaySignature(params: {
  orderId: string;
  paymentId: string;
  signature: string;
}): boolean {
  const { keySecret } = getRazorpayConfig();
  if (!keySecret) return false;

  const { orderId, paymentId, signature } = params;
  if (!orderId || !paymentId || !signature) return false;

  try {
    const expected = crypto
      .createHmac("sha256", keySecret)
      .update(`${orderId}|${paymentId}`)
      .digest("hex");

    const sigBuf = Buffer.from(signature.trim(), "utf8");
    const expBuf = Buffer.from(expected, "utf8");
    if (sigBuf.length !== expBuf.length) return false;
    return crypto.timingSafeEqual(sigBuf, expBuf);
  } catch {
    return false;
  }
}

export interface RazorpayPaymentDetails {
  id: string;
  order_id: string;
  amount: number;
  currency: string;
  status: string;
  method?: string;
  email?: string;
  contact?: string;
}

export interface RazorpayOrderWithPayments {
  id: string;
  amount: number;
  amount_paid: number;
  amount_due: number;
  currency: string;
  receipt?: string;
  status: string;
  notes?: Record<string, string>;
  created_at: number;
  payments?: {
    items?: RazorpayPaymentDetails[];
  };
}

export async function fetchRecentRazorpayOrders(
  count = 50
): Promise<RazorpayOrderWithPayments[]> {
  const { keyId, keySecret } = getRazorpayConfig();
  if (!keyId || !keySecret) return [];

  try {
    const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
    const res = await fetch(
      `https://api.razorpay.com/v1/orders?count=${Math.min(100, count)}&expand[]=payments`,
      {
        headers: { Authorization: `Basic ${authHeader}` },
        cache: "no-store",
        signal: AbortSignal.timeout(4000),
      }
    );
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data?.items) ? (data.items as RazorpayOrderWithPayments[]) : [];
  } catch {
    return [];
  }
}

export async function fetchRazorpayPayment(
  paymentId: string
): Promise<RazorpayPaymentDetails | null> {
  const { keyId, keySecret } = getRazorpayConfig();
  if (!keyId || !keySecret || !paymentId) return null;

  try {
    const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
    const res = await fetch(
      `https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}`,
      {
        headers: { Authorization: `Basic ${authHeader}` },
        signal: AbortSignal.timeout(5000),
      }
    );
    if (!res.ok) return null;
    return (await res.json()) as RazorpayPaymentDetails;
  } catch {
    return null;
  }
}
