import type { Metadata } from "next";
import { PolicyPageLayout, PolicySection } from "@/components/legal/PolicyPageLayout";

export const metadata: Metadata = {
  title: "Terms and Conditions | BRUIN",
  description:
    "Official Terms and Conditions governing purchases, minimum order value, payments, and use of bruin.co.in.",
};

const SECTIONS: PolicySection[] = [
  {
    title: "1. Acceptance of Terms",
    body: [
      "Welcome to BRUIN (https://bruin.co.in). By accessing, browsing, or placing an order on our website, you agree to be bound by these Terms and Conditions, along with our Shipping & Delivery Policy, Refund & Cancellation Policy, and Privacy Policy.",
      "If you do not agree with any part of these terms, please refrain from using our services.",
    ],
  },
  {
    title: "2. Eligibility & User Accounts",
    body: [
      "You must be at least 18 years of age or accessing the website under the supervision of a parent or legal guardian to place an order.",
      "You are responsible for maintaining the confidentiality of your BRUIN account credentials (including email/password or Google Sign-In) and for all activities that occur under your account.",
    ],
  },
  {
    title: "3. Products, Pricing & Minimum Order Value",
    body: [
      "All jewellery, rings, pendants, chains, bracelets, and accessories listed on BRUIN are priced in Indian Rupees (INR) unless another display currency is selected. Prices are subject to change without prior notice.",
      "A minimum order value of ₹199 (excluding delivery charges) applies to all orders placed on bruin.co.in. A flat delivery fee of ₹99 applies to standard orders across India unless explicitly waived by an active promotional code.",
      "We strive to display product colours, finishes, and details accurately; however, minor variations may occur due to screen calibration or handcrafted finishing.",
    ],
  },
  {
    title: "4. Orders, Payments & Partially COD",
    body: [
      "BRUIN supports Cash on Delivery (COD), Partially COD, and approved online payment methods at checkout. We reserve the right to verify or cancel any order if fraud, inaccurate pricing, or stock unavailability is detected.",
      "For Partially COD orders, the specified partial advance amount must be paid online to confirm dispatch, with the remaining balance payable in cash/UPI upon delivery.",
    ],
  },
  {
    title: "5. Intellectual Property",
    body: [
      "All logos, brand marks (including BRUIN and Ice Out The Ordinary), product photography, graphics, and website content are the exclusive property of BRUIN and may not be copied, reproduced, or distributed without prior written consent.",
    ],
  },
  {
    title: "6. Limitation of Liability & Governing Law",
    body: [
      "To the maximum extent permitted by applicable law in India, BRUIN shall not be liable for any indirect, incidental, or consequential damages arising from the use of our products or website.",
      "These Terms and Conditions are governed by and construed in accordance with the laws of India, and any disputes shall be subject to the exclusive jurisdiction of competent courts in India.",
    ],
  },
];

export default function TermsAndConditionsPage() {
  return (
    <PolicyPageLayout
      eyebrow="Legal & Compliance"
      title="Terms and Conditions"
      lastUpdated="December 2026"
      intro="Please read these Terms and Conditions carefully before placing an order or using any services offered on https://bruin.co.in."
      sections={SECTIONS}
    />
  );
}
