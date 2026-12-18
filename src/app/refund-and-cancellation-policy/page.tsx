import type { Metadata } from "next";
import { PolicyPageLayout, PolicySection } from "@/components/legal/PolicyPageLayout";

export const metadata: Metadata = {
  title: "Refund and Cancellation Policy | BRUIN",
  description:
    "Read BRUIN's Refund, Return, Exchange, and Order Cancellation Policy for orders placed on bruin.co.in.",
};

const SECTIONS: PolicySection[] = [
  {
    title: "1. Order Cancellation Policy",
    body: [
      "Orders placed on BRUIN (https://bruin.co.in) can be cancelled within 12 hours of order placement or before the order has been dispatched from our warehouse, whichever is earlier.",
      "To request a cancellation, please contact us immediately at support@bruin.co.in with your Order ID (e.g., MV-...) or track your order status at https://bruin.co.in/track-order.",
      "Once an order has been shipped/dispatched, it cannot be cancelled. Repeated refusal of Cash on Delivery (COD) parcels may restrict future COD eligibility.",
    ],
  },
  {
    title: "2. Return & Replacement Eligibility",
    body: [
      "We take utmost care in inspecting and packaging every piece of jewellery before dispatch. Returns or replacements are accepted within 7 days of delivery only under the following conditions:",
      "• You received a damaged, defective, or broken item in transit.",
      "• You received an incorrect item, size, or design different from what you ordered.",
      "To qualify for a return or replacement, a clear, unedited 360-degree unboxing video starting from the sealed parcel label is mandatory, and the product must be unused with all original tags and packaging intact.",
    ],
  },
  {
    title: "3. Non-Returnable Items",
    body: [
      "Due to hygiene and quality standards, pierced earrings/ear accessories, custom-sized items, and products damaged due to customer misuse, water/perfume exposure, or normal wear and tear are not eligible for return.",
    ],
  },
  {
    title: "4. Refund Processing Timeline",
    body: [
      "Once your returned item is received and verified by our quality check team, we will notify you via email/SMS regarding approval.",
      "Approved refunds for prepaid or Partially COD advance payments are processed within 5 to 7 business days back to your original payment method (UPI, Bank Account, Card, or Wallet).",
      "For full COD orders where a refund is approved, the refund will be transferred via UPI or NEFT/IMPS to your verified bank details within 5 to 7 business days. Delivery charges (₹99) are non-refundable unless the return is due to an error on our part.",
    ],
  },
];

export default function RefundAndCancellationPolicyPage() {
  return (
    <PolicyPageLayout
      eyebrow="Returns & Refunds"
      title="Refund and Cancellation Policy"
      lastUpdated="December 2026"
      intro="At BRUIN, we stand behind the quality of our pieces. This policy outlines how cancellations, returns, replacements, and refunds are handled for orders on https://bruin.co.in."
      sections={SECTIONS}
    />
  );
}
