import type { Metadata } from "next";
import { PolicyPageLayout, PolicySection } from "@/components/legal/PolicyPageLayout";

export const metadata: Metadata = {
  title: "Privacy Policy | BRUIN",
  description:
    "How BRUIN collects, uses, and protects your personal information on bruin.co.in.",
};

const SECTIONS: PolicySection[] = [
  {
    title: "1. Information We Collect",
    body: [
      "When you register, sign in (including via Google Sign-In), or place an order on BRUIN (https://bruin.co.in), we collect information necessary to fulfill your order and maintain your account, including your full name, email address, 10-digit mobile number, and delivery address/PIN code.",
    ],
  },
  {
    title: "2. How We Use Your Information",
    body: [
      "• To process, pack, ship, and deliver your orders accurately.",
      "• To send order confirmations, tracking updates, and respond to customer support queries.",
      "• To authenticate your account securely and prevent fraudulent transactions.",
      "We never sell, rent, or trade your personal data to third-party marketers.",
    ],
  },
  {
    title: "3. Data Security & Cookies",
    body: [
      "We use HTTPS encryption and HTTP-only signed session cookies to keep your login session secure. Payment details processed via integrated payment gateways are handled directly over PCI-DSS compliant encrypted channels.",
    ],
  },
  {
    title: "4. Contact for Privacy Requests",
    body: [
      "If you would like to update or delete your account information, please email us at support@bruin.co.in.",
    ],
  },
];

export default function PrivacyPolicyPage() {
  return (
    <PolicyPageLayout
      eyebrow="Data Protection"
      title="Privacy Policy"
      lastUpdated="December 2026"
      intro="Your privacy matters to us. This Privacy Policy explains how BRUIN collects, stores, and safeguards your personal information when you shop at https://bruin.co.in."
      sections={SECTIONS}
    />
  );
}
