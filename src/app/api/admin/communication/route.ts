import crypto from "crypto";
import { NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/auth";
import {
  getAllCustomers,
  getAllOrders,
  getAllDiscounts,
  getCommunicationLogs,
  createCommunicationLog,
  recordAuditLog,
  Customer,
} from "@/lib/db";
import {
  getMessagingProviderStatus,
  dispatchPromotionalMessage,
  MessagingChannel,
} from "@/lib/messaging";

const MESSAGE_TEMPLATES = [
  {
    id: "vip_discount",
    name: "Private Privilege Offer",
    subject: "Exclusive Salon Privilege for {{first_name}} · Maison Vendôme",
    body: "Dear {{name}},\n\nAs an esteemed Maison Vendôme patron, you are invited to enjoy a private privilege on selected Haute Joaillerie creations. Present code {{discount_code}} during checkout before the salon window closes.\n\nWarm regards,\nMaison Vendôme Paris",
  },
  {
    id: "new_collection",
    name: "New Haute Joaillerie Unveiling",
    subject: "A Rare Creation Awaits Your Private Inspection",
    body: "Dear {{name}},\n\nOur atelier has unveiled new numbered pieces sculpted in Platinum 950 and 18K Gold. Explore the collection today with complimentary insured Cash on Delivery nationwide.\n\nWarm regards,\nMaison Vendôme Concierge",
  },
  {
    id: "reactivation",
    name: "Collector Reunion Invitation",
    subject: "We Miss Welcoming You to Maison Vendôme, {{first_name}}",
    body: "Dear {{name}},\n\nIt has been a while since your last visit to our digital salon. Discover our newly arrived solitaires, rivières, and bridal parures curated exclusively for collectors.\n\nWarm regards,\nMaison Vendôme Paris",
  },
];

function resolveTargetCustomers(params: {
  segment: string;
  customers: Customer[];
  orders: Awaited<ReturnType<typeof getAllOrders>>;
  selectedIds?: string[];
  productId?: string;
  discountCode?: string;
  discounts: Awaited<ReturnType<typeof getAllDiscounts>>;
}): Customer[] {
  const clientCustomers = params.customers.filter((c) => c.role !== "admin" && c.status === "active");
  const thirtyDaysAgoMs = Date.now() - 30 * 86400000;

  if (params.segment === "selected") {
    const idSet = new Set(params.selectedIds || []);
    return clientCustomers.filter((c) => idSet.has(c.id));
  }

  if (params.segment === "top_customers") {
    const spendMap = new Map<string, number>();
    for (const o of params.orders) {
      if (o.orderStatus === "CANCELLED") continue;
      spendMap.set(o.customerId, (spendMap.get(o.customerId) || 0) + o.total);
    }
    return [...clientCustomers]
      .filter((c) => (spendMap.get(c.id) || 0) > 0)
      .sort((a, b) => (spendMap.get(b.id) || 0) - (spendMap.get(a.id) || 0))
      .slice(0, 20);
  }

  if (params.segment === "purchased_product" && params.productId) {
    const matchingIds = new Set(
      params.orders
        .filter(
          (o) =>
            o.orderStatus !== "CANCELLED" &&
            o.items.some((i) => i.productId === params.productId || i.slug === params.productId)
        )
        .map((o) => o.customerId)
    );
    return clientCustomers.filter((c) => matchingIds.has(c.id));
  }

  if (params.segment === "inactive_recent") {
    return clientCustomers.filter((c) => {
      const custOrders = params.orders.filter((o) => o.customerId === c.id);
      if (custOrders.length === 0) return true;
      const latestMs = Math.max(...custOrders.map((o) => new Date(o.createdAt).getTime()));
      return latestMs < thirtyDaysAgoMs;
    });
  }

  if (params.segment === "discount_eligible") {
    const coupon = params.discounts.find(
      (d) => d.code.toUpperCase() === (params.discountCode || "").toUpperCase()
    );
    if (!coupon) return clientCustomers;
    const spentMap = new Map<string, number>();
    for (const o of params.orders) {
      if (o.orderStatus !== "CANCELLED") {
        spentMap.set(o.customerId, (spentMap.get(o.customerId) || 0) + o.total);
      }
    }
    // Target repeat buyers or opt-in clients who haven't exhausted promo threshold
    return clientCustomers.filter(
      (c) => coupon.minOrderValue <= 0 || (spentMap.get(c.id) || 0) >= coupon.minOrderValue * 0.5 || c.marketingOptIn !== false
    );
  }

  return clientCustomers;
}

export async function GET() {
  try {
    const admin = await getAuthenticatedAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 403 });
    }

    const logs = getCommunicationLogs();
    const providerStatus = getMessagingProviderStatus();

    return NextResponse.json({
      providerStatus,
      templates: MESSAGE_TEMPLATES,
      logs,
    });
  } catch (error) {
    console.error("Admin Communication GET Error:", error);
    return NextResponse.json({ error: "Failed to load communication console." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const admin = await getAuthenticatedAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 403 });
    }

    const body = await request.json();
    const channel = (body.channel === "whatsapp" ? "whatsapp" : "email") as MessagingChannel;
    const segment = String(body.segment || "all");
    const subject = String(body.subject || "").trim();
    const rawMessageBody = String(body.body || "").trim();
    const discountCode = typeof body.discountCode === "string" ? body.discountCode.trim().toUpperCase() : "";
    const productId = typeof body.productId === "string" ? body.productId.trim() : "";
    const selectedIds = Array.isArray(body.selectedIds)
      ? body.selectedIds.map((id: unknown) => String(id))
      : [];

    if (!subject || !rawMessageBody) {
      return NextResponse.json(
        { error: "Message subject and content are required." },
        { status: 400 }
      );
    }

    const messageBody = rawMessageBody.replace(/\{\{\s*discount_code\s*\}\}/gi, discountCode || "MAISON");

    const [customers, orders, discounts] = await Promise.all([
      getAllCustomers(),
      getAllOrders(),
      getAllDiscounts(),
    ]);

    const targets = resolveTargetCustomers({
      segment,
      customers,
      orders,
      selectedIds,
      productId,
      discountCode,
      discounts,
    });

    if (targets.length === 0) {
      return NextResponse.json(
        { error: "No matching active customers found for the selected audience." },
        { status: 400 }
      );
    }

    const contentHash = crypto
      .createHash("sha256")
      .update(`${channel}::${subject}::${messageBody}`)
      .digest("hex")
      .slice(0, 16);

    const priorLogs = getCommunicationLogs();
    const alreadySentSet = new Set<string>();
    for (const log of priorLogs) {
      if (log.contentHash === contentHash) {
        for (const r of log.recipients) {
          if (r.status === "sent") alreadySentSet.add(r.customerId);
        }
      }
    }

    const outcomes = [];
    for (const cust of targets) {
      const outcome = await dispatchPromotionalMessage({
        channel,
        customerId: cust.id,
        name: cust.fullName,
        email: cust.email,
        mobile: cust.mobile,
        marketingOptIn: cust.marketingOptIn !== false,
        subject,
        body: messageBody,
        alreadySentDuplicate: alreadySentSet.has(cust.id),
      });
      outcomes.push(outcome);
    }

    const sentCount = outcomes.filter((o) => o.status === "sent").length;
    const skippedOptOutCount = outcomes.filter((o) => o.status === "skipped_opt_out").length;
    const skippedDuplicateCount = outcomes.filter((o) => o.status === "skipped_duplicate").length;
    const unconfiguredCount = outcomes.filter((o) => o.status === "provider_not_configured").length;
    const failedCount = outcomes.filter(
      (o) => o.status === "failed" || o.status === "skipped_missing_contact"
    ).length;

    const savedLog = await createCommunicationLog({
      channel,
      segment,
      subject,
      body: messageBody,
      contentHash,
      discountCode: discountCode || undefined,
      productId: productId || undefined,
      totalTargeted: targets.length,
      sentCount,
      skippedOptOutCount,
      skippedDuplicateCount,
      failedCount,
      unconfiguredCount,
      recipients: outcomes,
      createdBy: admin.fullName || admin.email,
    });

    await recordAuditLog({
      action: "CAMPAIGN_DISPATCH_ATTEMPT",
      entityType: "communication",
      entityId: savedLog.id,
      summary: `${channel.toUpperCase()} campaign "${subject.slice(0, 40)}" -> ${sentCount} sent / ${targets.length} targeted`,
      actor: admin.fullName || admin.email,
      details:
        unconfiguredCount > 0
          ? "Provider not configured (0 messages sent)"
          : `Opt-out skipped: ${skippedOptOutCount}, Duplicates skipped: ${skippedDuplicateCount}, Failed: ${failedCount}`,
    }).catch(console.error);

    return NextResponse.json({
      success: true,
      log: savedLog,
      providerStatus: getMessagingProviderStatus(),
    });
  } catch (error) {
    console.error("Admin Communication POST Error:", error);
    return NextResponse.json({ error: "Failed to process communication campaign." }, { status: 500 });
  }
}

