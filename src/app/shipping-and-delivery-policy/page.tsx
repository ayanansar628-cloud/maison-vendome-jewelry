import type { Metadata } from "next";
import { PolicyPageLayout, PolicySection } from "@/components/legal/PolicyPageLayout";

export const metadata: Metadata = {
  title: "Shipping and Delivery Policy | BRUIN",
  description:
    "Details on BRUIN's shipping charges (₹99), minimum order value (₹199), dispatch timelines, Partially COD, and pan-India delivery.",
};

const SECTIONS: PolicySection[] = [
  {
    title: "1. Serviceable Locations",
    body: [
      "BRUIN ships across all major cities, towns, and serviceable PIN codes throughout India via trusted national courier partners (including Delhivery, BlueDart, Xpressbees, and DTDC).",
    ],
  },
  {
    title: "2. Minimum Order Value & Shipping Charges",
    body: [
      "• Minimum Order Value: ₹199 (cart product subtotal must be at least ₹199 to place an order).",
      "• Standard Delivery Charge: A flat shipping fee of ₹99 applies per order across India, which includes protective tamper-proof packaging and transit tracking.",
    ],
  },
  {
    title: "3. Order Processing & Dispatch Time",
    body: [
      "All confirmed orders are processed and dispatched within 1 to 2 business days (excluding Sundays and public holidays).",
      "Once your order is shipped, you will receive a tracking ID via email/SMS, and you can track live shipment updates anytime at https://bruin.co.in/track-order.",
    ],
  },
  {
    title: "4. Estimated Delivery Timelines",
    body: [
      "• Metro & Tier-1 Cities: 3 to 5 business days after dispatch.",
      "• Tier-2, Tier-3 & Remote Locations: 5 to 8 business days after dispatch.",
      "Delivery timelines are estimates and may occasionally be affected by weather conditions, regional holidays, or courier operational delays.",
    ],
  },
  {
    title: "5. Cash on Delivery (COD) & Partially COD",
    body: [
      "BRUIN offers both Cash on Delivery (COD) and Partially COD on eligible PIN codes. Our delivery partner will make up to 3 delivery attempts; please ensure your phone number and full address/PIN code are accurate at checkout.",
    ],
  },
];

export default function ShippingAndDeliveryPolicyPage() {
  return (
    <PolicyPageLayout
      eyebrow="Logistics & Transit"
      title="Shipping and Delivery Policy"
      lastUpdated="December 2026"
      intro="Everything you need to know about dispatch timelines, delivery fees, minimum order value, and pan-India order tracking at BRUIN."
      sections={SECTIONS}
    />
  );
}
